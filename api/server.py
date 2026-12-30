#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
kkkmkw97's Web Sanctuary - local backend (Python standard library only)

Run directly:
    python api/server.py --port 8080
or through serve.py, which optionally places Apache in front of it.

JSON API (same origin, prefix /api):
    GET    api/health                       -> {ok, server}
    GET    api/session                      -> {authenticated, username}
    POST   api/login {username, password}   -> {authenticated, username} | 401 | 429
    POST   api/logout                       -> {ok}
    GET    api/counter[?peek=1]             -> {count}
    GET    api/bgm                          -> {files: [...]}
    GET    api/youtube-playlist             -> {ok, url, playlistId, title, autoplay}
    GET    api/guestbook                    -> {messages: [...]}
    POST   api/guestbook {name, mood, body} -> {message}                 (public)
    DELETE api/guestbook/<id>               -> {ok}                       (admin)
    GET    api/articles                     -> [articles]                 (public)
    GET    api/articles/<id>/content        -> {content: {en, ja, zh-TW}} (admin)
    POST   api/articles {...}               -> {ok, article}              (admin)
    DELETE api/articles/<id>                -> {ok, deleted}              (admin)
    POST   api/rss/rebuild                  -> {ok}                       (admin)

Only authenticated administrators may create, update or delete content.
When run standalone it also serves the static site (falls back to 404.html).
"""

from __future__ import annotations

import argparse
import hashlib
import hmac
import json
import os
import re
import secrets
import sys
import threading
import time
from datetime import datetime, timezone
from email.utils import format_datetime
from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse
from xml.sax.saxutils import escape as xml_escape

# --------------------------------------------------------------------------- #
# Paths & constants
# --------------------------------------------------------------------------- #
# Shared-hosting (Passenger/WSGI) overrides: SANCTUARY_ROOT points at the public
# document root (articles.json, content/, bgm/, rss.xml) and SANCTUARY_DATA at a
# private, writable directory outside the document root (admin.json, messages, counter).
ROOT = Path(os.environ.get("SANCTUARY_ROOT") or Path(__file__).resolve().parent.parent)
DATA_DIR = Path(os.environ.get("SANCTUARY_DATA") or (ROOT / "data"))
CONTENT_DIR = ROOT / "content"
BGM_DIR = ROOT / "bgm"
ARTICLES_FILE = ROOT / "articles.json"
RSS_FILE = ROOT / "rss.xml"
ADMIN_FILE = DATA_DIR / "admin.json"
MESSAGES_FILE = DATA_DIR / "messages.json"
COUNTER_FILE = DATA_DIR / "counter.txt"

SITE_TITLE = "kkkmkw97's Web Sanctuary"
SITE_DESCRIPTION = "Personal web sanctuary - discrete mathematics, algorithms and C++ notes."
SESSION_COOKIE = "sanctuary_session"
SESSION_TTL_SECONDS = 8 * 3600
MAX_BODY_BYTES = 5 * 1024 * 1024
ID_PATTERN = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")
EXTRA_LANGS = ("ja", "zh-TW")
BGM_EXTENSIONS = {".mp3", ".ogg", ".wav", ".flac", ".m4a", ".aac", ".mid", ".midi"}
MIDI_EXTENSIONS = {".mid", ".midi"}

EXTRA_MIME = {
    ".md": "text/markdown; charset=utf-8",
    ".markdown": "text/markdown; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
    ".rss": "application/rss+xml; charset=utf-8",
    ".svg": "image/svg+xml",
    ".mid": "audio/midi",
    ".midi": "audio/midi",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
    ".flac": "audio/flac",
    ".m4a": "audio/mp4",
    ".aac": "audio/aac",
    ".txt": "text/plain; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".jsonl": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json",
    ".gif": "image/gif",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".bmp": "image/bmp",
    ".ico": "image/x-icon",
}

# Paths never served as static files.
PRIVATE_SEGMENTS = {".git", ".server", "data", "api", "node_modules", "__pycache__"}
PRIVATE_SUFFIXES = {".py", ".pyc", ".conf", ".log", ".htaccess", ".toml", ".yml", ".yaml"}

_lock = threading.RLock()

# --------------------------------------------------------------------------- #
# Generic helpers
# --------------------------------------------------------------------------- #


def _now() -> float:
    return time.time()


def ensure_dirs() -> None:
    for d in (DATA_DIR, CONTENT_DIR, BGM_DIR):
        d.mkdir(parents=True, exist_ok=True)


def atomic_write(path: Path, text: str) -> None:
    """Write text to path atomically (temp file + replace)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    with open(tmp, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    os.replace(tmp, path)


def read_json(path: Path, default):
    try:
        if not path.is_file():
            return default
        with open(path, "r", encoding="utf-8") as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return default


def write_json(path: Path, data) -> None:
    atomic_write(path, json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def clamp_str(value, limit: int, default: str = "") -> str:
    if value is None:
        return default
    if not isinstance(value, str):
        value = str(value)
    value = value.replace("\x00", "").strip()
    return value[:limit] if value else default


def today_iso() -> str:
    return datetime.now(timezone.utc).date().isoformat()


def parse_front_matter(text: str) -> tuple[dict, str]:
    """Minimal YAML-ish front matter: key: value lines between --- markers."""
    meta: dict = {}
    body = text
    if text.startswith("---"):
        end = text.find("\n---", 3)
        if end != -1:
            head = text[text.find("\n") + 1:end]
            body = text[end + 4:].lstrip("\n")
            for line in head.splitlines():
                if ":" not in line:
                    continue
                key, _, raw = line.partition(":")
                raw = raw.strip()
                if raw.startswith("[") and raw.endswith("]"):
                    try:
                        value = json.loads(raw.replace("'", '"'))
                    except ValueError:
                        value = [p.strip().strip("\"'") for p in raw[1:-1].split(",") if p.strip()]
                else:
                    value = raw.strip("\"'")
                meta[key.strip().lower()] = value
    return meta, body


def build_front_matter(meta: dict) -> str:
    def fmt(v) -> str:
        if isinstance(v, list):
            return json.dumps(v, ensure_ascii=False)
        return str(v)

    lines = ["---"]
    for key in ("title", "date", "category", "tags", "summary"):
        if key in meta and meta[key] not in (None, "", []):
            lines.append(f"{key}: {fmt(meta[key])}")
    lines.append("---")
    return "\n".join(lines) + "\n\n"


# --------------------------------------------------------------------------- #
# Passwords (PBKDF2) & sessions
# --------------------------------------------------------------------------- #
PBKDF2_ITERATIONS = 200_000


def hash_password(password: str, salt: bytes | None = None) -> dict:
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ITERATIONS)
    return {
        "algorithm": "pbkdf2_sha256",
        "iterations": PBKDF2_ITERATIONS,
        "salt": salt.hex(),
        "hash": digest.hex(),
        "updated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }


def set_admin_password(username: str, password: str) -> None:
    ensure_dirs()
    record = hash_password(password)
    record["username"] = username
    write_json(ADMIN_FILE, record)


def has_admin() -> bool:
    return ADMIN_FILE.is_file()


def verify_admin(username: str, password: str) -> bool:
    record = read_json(ADMIN_FILE, None)
    if not isinstance(record, dict) or not record.get("hash") or not record.get("salt"):
        return False
    if not hmac.compare_digest(clamp_str(record.get("username"), 64), username):
        return False
    try:
        salt = bytes.fromhex(record["salt"])
        expected = bytes.fromhex(record["hash"])
    except ValueError:
        return False
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, int(record.get("iterations") or PBKDF2_ITERATIONS))
    return hmac.compare_digest(digest, expected)


class SessionStore:
    """In-memory session store with sliding expiry. Single-process by design."""

    def __init__(self) -> None:
        self._sessions: dict[str, tuple[str, float]] = {}
        self._lock = threading.Lock()

    def create(self, username: str) -> str:
        token = secrets.token_urlsafe(32)
        with self._lock:
            self._gc()
            self._sessions[token] = (username, _now() + SESSION_TTL_SECONDS)
        return token

    def get(self, token: str | None) -> str | None:
        if not token:
            return None
        with self._lock:
            entry = self._sessions.get(token)
            if not entry:
                return None
            username, expires = entry
            if expires < _now():
                del self._sessions[token]
                return None
            self._sessions[token] = (username, _now() + SESSION_TTL_SECONDS)
            return username

    def drop(self, token: str | None) -> None:
        if not token:
            return
        with self._lock:
            self._sessions.pop(token, None)

    def _gc(self) -> None:
        now = _now()
        for tok in [t for t, (_, exp) in self._sessions.items() if exp < now]:
            del self._sessions[tok]


class LoginLimiter:
    """Locks an address for a while after repeated failed logins."""

    MAX_FAILURES = 5
    LOCK_SECONDS = 60

    def __init__(self) -> None:
        self._fails: dict[str, list] = {}
        self._lock = threading.Lock()

    def check(self, addr: str) -> int:
        """Return seconds to wait before retrying (0 when allowed)."""
        with self._lock:
            fails, locked_until = self._fails.get(addr, [0, 0.0])
            remaining = int(locked_until - _now())
            return max(0, remaining)

    def record_failure(self, addr: str) -> int:
        with self._lock:
            fails, locked_until = self._fails.get(addr, [0, 0.0])
            fails += 1
            if fails >= self.MAX_FAILURES:
                locked_until = _now() + self.LOCK_SECONDS
                fails = 0
            self._fails[addr] = [fails, locked_until]
            return max(0, int(locked_until - _now()))

    def record_success(self, addr: str) -> None:
        with self._lock:
            self._fails.pop(addr, None)


SESSIONS = SessionStore()
LIMITER = LoginLimiter()

# --------------------------------------------------------------------------- #
# Content: articles / guestbook / counter / bgm / rss
# --------------------------------------------------------------------------- #


def load_articles() -> list:
    data = read_json(ARTICLES_FILE, [])
    return data if isinstance(data, list) else []


def save_articles(articles: list) -> None:
    write_json(ARTICLES_FILE, articles)


def content_paths(article_id: str) -> dict[str, Path]:
    paths = {"en": CONTENT_DIR / f"{article_id}.md"}
    for lang in EXTRA_LANGS:
        paths[lang] = CONTENT_DIR / f"{article_id}.{lang}.md"
    return paths


def read_article_content(article_id: str) -> dict[str, str | None]:
    result: dict[str, str | None] = {}
    for lang, path in content_paths(article_id).items():
        if path.is_file():
            try:
                _, body = parse_front_matter(path.read_text(encoding="utf-8"))
                result[lang] = body
            except OSError:
                result[lang] = None
        else:
            result[lang] = None
    return result


def validate_article_payload(payload: dict) -> tuple[dict | None, str | None]:
    """Normalise a publish payload. Returns (clean, error)."""
    if not isinstance(payload, dict):
        return None, "Payload must be a JSON object."

    article_id = clamp_str(payload.get("id"), 64).lower()
    title = clamp_str(payload.get("title"), 200)
    category = clamp_str(payload.get("category"), 64)
    content = payload.get("content") if isinstance(payload.get("content"), dict) else {}
    body_en = content.get("en") if isinstance(content.get("en"), str) else ""

    if not ID_PATTERN.match(article_id):
        return None, "Invalid id: use 1-64 lowercase letters, digits or dashes."
    if not title:
        return None, "Title is required."
    if not category:
        return None, "Category is required."
    if not body_en.strip():
        return None, "English content is required."

    raw_tags = payload.get("tags")
    if isinstance(raw_tags, str):
        raw_tags = [p.strip() for p in raw_tags.split(",")]
    tags = [clamp_str(t, 40) for t in (raw_tags or []) if clamp_str(t, 40)][:20]

    date = clamp_str(payload.get("date"), 32, today_iso())
    if not re.match(r"^\d{4}-\d{2}-\d{2}$", date):
        date = today_iso()

    summary = clamp_str(payload.get("summary"), 500)
    if not summary:
        summary = clamp_str(re.sub(r"[#*`\n]+", " ", body_en)[:150].strip(), 150)

    clean_content: dict[str, str] = {}
    if len(body_en.encode("utf-8")) > MAX_BODY_BYTES // 2:
        return None, "Content is too large."
    clean_content["en"] = body_en.replace("\r\n", "\n")

    i18n: dict[str, dict] = {}
    raw_i18n = payload.get("i18n") if isinstance(payload.get("i18n"), dict) else {}
    for lang in EXTRA_LANGS:
        meta = raw_i18n.get(lang) if isinstance(raw_i18n.get(lang), dict) else {}
        local = {
            "title": clamp_str(meta.get("title"), 200),
            "summary": clamp_str(meta.get("summary"), 500),
            "category": clamp_str(meta.get("category"), 64),
        }
        if local["title"] or local["summary"] or local["category"]:
            i18n[lang] = local
        text = content.get(lang)
        if isinstance(text, str) and text.strip():
            if len(text.encode("utf-8")) > MAX_BODY_BYTES // 2:
                return None, f"{lang} content is too large."
            clean_content[lang] = text.replace("\r\n", "\n")

    article = {
        "id": article_id,
        "title": title,
        "date": date,
        "category": category,
        "tags": tags,
        "summary": summary,
        "type": "markdown",
        "file": f"content/{article_id}.md",
    }
    if i18n:
        article["i18n"] = i18n
    return {"article": article, "content": clean_content}, None


def upsert_article(clean: dict) -> dict:
    article = clean["article"]
    content = clean["content"]
    article_id = article["id"]
    paths = content_paths(article_id)

    # English: front matter + body
    en_meta = {
        "title": article["title"],
        "date": article["date"],
        "category": article["category"],
        "tags": article["tags"],
        "summary": article["summary"],
    }
    atomic_write(paths["en"], build_front_matter(en_meta) + content["en"].rstrip() + "\n")

    # Translations: localized front matter when available; drop stale variants
    for lang in EXTRA_LANGS:
        meta = article.get("i18n", {}).get(lang, {})
        text = content.get(lang)
        if text:
            local_meta = {
                "title": meta.get("title") or article["title"],
                "date": article["date"],
                "category": meta.get("category") or article["category"],
                "tags": article["tags"],
                "summary": meta.get("summary") or article["summary"],
            }
            atomic_write(paths[lang], build_front_matter(local_meta) + text.rstrip() + "\n")
        elif paths[lang].is_file():
            try:
                paths[lang].unlink()
            except OSError:
                pass

    with _lock:
        articles = load_articles()
        index = next((i for i, a in enumerate(articles) if a.get("id") == article_id), None)
        if index is None:
            articles.insert(0, article)
        else:
            articles[index] = article
        save_articles(articles)
    rebuild_rss(articles)
    return article


def delete_article(article_id: str) -> dict | None:
    with _lock:
        articles = load_articles()
        index = next((i for i, a in enumerate(articles) if a.get("id") == article_id), None)
        if index is None:
            return None
        deleted = articles.pop(index)
        save_articles(articles)
        rebuild_rss(articles)
    for path in content_paths(article_id).values():
        if path.is_file():
            try:
                path.unlink()
            except OSError:
                pass
    return deleted


def rebuild_rss(articles: list | None = None) -> None:
    articles = load_articles() if articles is None else articles
    items = []
    for a in articles:
        title = a.get("title", "")
        link = f"./article.html?post={a.get('id', '')}"
        try:
            d = datetime.strptime(a.get("date", ""), "%Y-%m-%d").replace(tzinfo=timezone.utc)
            pub = format_datetime(d)
        except ValueError:
            pub = format_datetime(datetime.now(timezone.utc))
        items.append(
            "    <item>\n"
            f"      <title>{xml_escape(title)}</title>\n"
            f"      <link>{xml_escape(link)}</link>\n"
            f"      <guid isPermaLink=\"false\">{xml_escape(link)}</guid>\n"
            f"      <pubDate>{pub}</pubDate>\n"
            f"      <category>{xml_escape(a.get('category', ''))}</category>\n"
            f"      <description><![CDATA[{xml_escape(a.get('summary', ''))}]]></description>\n"
            "    </item>"
        )
    last_build = format_datetime(datetime.now(timezone.utc))
    rss = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n'
        "  <channel>\n"
        f"    <title>{xml_escape(SITE_TITLE)}</title>\n"
        '    <link>./</link>\n'
        f"    <description>{xml_escape(SITE_DESCRIPTION)}</description>\n"
        '    <language>en</language>\n'
        f"    <lastBuildDate>{last_build}</lastBuildDate>\n"
        '    <atom:link href="./rss.xml" rel="self" type="application/rss+xml" />\n'
        '    <image>\n'
        '      <url>./vectorImages/kkkmkw97-blog-icon.svg</url>\n'
        f"      <title>{xml_escape(SITE_TITLE)}</title>\n"
        '      <link>./</link>\n'
        "    </image>\n\n" + "\n\n".join(items) + "\n  </channel>\n</rss>\n"
    )
    atomic_write(RSS_FILE, rss)


def load_messages() -> list:
    data = read_json(MESSAGES_FILE, [])
    return data if isinstance(data, list) else []


def add_message(name: str, mood: str, body: str) -> dict:
    message = {
        "id": "msg-" + datetime.now().strftime("%Y%m%d%H%M%S") + "-" + secrets.token_hex(2),
        "name": name,
        "mood": mood,
        "body": body,
        "date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    }
    with _lock:
        messages = load_messages()
        messages.insert(0, message)
        write_json(MESSAGES_FILE, messages[:200])
    return message


def delete_message(message_id: str) -> bool:
    with _lock:
        messages = load_messages()
        kept = [m for m in messages if m.get("id") != message_id]
        if len(kept) == len(messages):
            return False
        write_json(MESSAGES_FILE, kept)
    return True


def bump_counter(peek: bool = False) -> int:
    with _lock:
        count = 0
        try:
            count = int(COUNTER_FILE.read_text(encoding="utf-8").strip() or "0")
        except (OSError, ValueError):
            count = 0
        if not peek:
            count += 1
            try:
                atomic_write(COUNTER_FILE, str(count))
            except OSError:
                pass
        return count


def list_bgm() -> list[dict]:
    files: list[dict] = []
    if not BGM_DIR.is_dir():
        return files
    for entry in sorted(BGM_DIR.iterdir(), key=lambda p: p.name.lower()):
        if not entry.is_file() or entry.suffix.lower() not in BGM_EXTENSIONS:
            continue
        files.append({
            "name": entry.name,
            "path": "bgm/" + entry.name,   # browsers percent-encode automatically
            "display": entry.stem,
            "type": "midi" if entry.suffix.lower() in MIDI_EXTENSIONS else "audio",
            "size": entry.stat().st_size,
        })
    return files


# --------------------------------------------------------------------------- #
# YouTube playlist (bgm/playlist.json)
# --------------------------------------------------------------------------- #
PLAYLIST_FILE = BGM_DIR / "playlist.json"
PLAYLIST_ID_RE = re.compile(r"^(OLAK5uy_|RDCLAK5uy_|PL|UU|LL|FL)[A-Za-z0-9_-]{8,}$")
_yt_cache: dict = {"url": None, "data": None, "ts": 0.0}


def load_playlist_config() -> dict:
    cfg = read_json(PLAYLIST_FILE, {})
    return cfg if isinstance(cfg, dict) else {}


def resolve_youtube_playlist(url: str) -> dict:
    """Resolve a music.youtube.com album page (MPREb_...) to its embeddable playlist id.

    Playlist ids are returned as-is. Results are cached for a day and written back
    into bgm/playlist.json so static hosting can use them too.
    """
    url = clamp_str(url, 500)
    m = re.search(r"/browse/(MPREb_[A-Za-z0-9_-]+)", url)
    if not m:
        if PLAYLIST_ID_RE.match(url.strip()):
            return {"playlistId": url.strip(), "title": None}
        raise ValueError("Not a resolvable YouTube playlist or album URL")

    now = time.time()
    if _yt_cache["url"] == url and now - _yt_cache["ts"] < 86400 and _yt_cache["data"]:
        return _yt_cache["data"]

    import urllib.request
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        "Cookie": "SOCS=CAI; CONSENT=YES+cb;",
    }
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=15) as resp:
        html = resp.read().decode("utf-8", "replace")
    ids = sorted(set(re.findall(r"OLAK5uy_[A-Za-z0-9_-]+", html)))
    title = re.search(r'<meta property="og:title" content="([^"]+)"', html)
    data = {"playlistId": ids[0] if ids else None, "title": title.group(1) if title else None}
    if data["playlistId"]:
        _yt_cache.update(url=url, data=data, ts=now)
        cfg = load_playlist_config()
        cfg.update({k: v for k, v in data.items() if v})
        write_json(PLAYLIST_FILE, cfg)
    return data


def youtube_playlist_info() -> dict:
    cfg = load_playlist_config()
    url = clamp_str(cfg.get("url"), 500)
    playlist_id = clamp_str(cfg.get("playlistId"), 200)
    if not playlist_id and url:
        data = resolve_youtube_playlist(url)
        playlist_id = clamp_str(data.get("playlistId"), 200)
        if data.get("title") and not cfg.get("title"):
            cfg["title"] = data["title"]
    return {
        "ok": bool(playlist_id),
        "url": url,
        "playlistId": playlist_id or None,
        "title": clamp_str(cfg.get("title"), 200),
        "autoplay": cfg.get("autoplay", True) is not False,
    }


# --------------------------------------------------------------------------- #
# HTTP handler
# --------------------------------------------------------------------------- #


class SanctuaryHandler(BaseHTTPRequestHandler):
    server_version = "Sanctuary/2.0"
    sys_version = ""
    protocol_version = "HTTP/1.1"

    # ----------------------------------------------------------------- utils
    def log_message(self, fmt, *args):  # noqa: N802 - stdlib signature
        sys.stderr.write("[%s] %s %s\n" % (self.log_date_time_string(), self.address_string(), fmt % args))

    def _headers(self, status: int, extra: dict | None = None) -> None:
        self.send_response(status)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", "same-origin")
        for key, value in (extra or {}).items():
            self.send_header(key, value)
        self.end_headers()

    def _send_json(self, payload, status: int = 200, headers: dict | None = None) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        head = dict(headers or {})
        head.setdefault("Cache-Control", "no-store")
        head["Content-Type"] = "application/json; charset=utf-8"
        head["Content-Length"] = str(len(body))  # required for HTTP/1.1 keep-alive
        self._headers(status, head)
        if self.command != "HEAD":
            self.wfile.write(body)

    def _error(self, status: int, message: str) -> None:
        self._send_json({"ok": False, "error": message}, status)

    def _read_json(self):
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0:
            return {}
        if length > MAX_BODY_BYTES:
            raise ValueError("Request body too large")
        raw = self.rfile.read(length)
        data = json.loads(raw.decode("utf-8"))
        if not isinstance(data, dict):
            raise ValueError("JSON object expected")
        return data

    def _cookie_token(self) -> str | None:
        raw = self.headers.get("Cookie")
        if not raw:
            return None
        cookie = SimpleCookie()
        try:
            cookie.load(raw)
        except Exception:
            return None
        morsel = cookie.get(SESSION_COOKIE)
        return morsel.value if morsel else None

    def _current_user(self) -> str | None:
        return SESSIONS.get(self._cookie_token())

    def _require_admin(self) -> str | None:
        user = self._current_user()
        if not user:
            self._error(401, "Administrator login required")
        return user

    # ----------------------------------------------------------------- verbs
    def do_GET(self):  # noqa: N802
        self._route("GET")

    def do_HEAD(self):  # noqa: N802
        self._route("GET")

    def do_POST(self):  # noqa: N802
        self._route("POST")

    def do_DELETE(self):  # noqa: N802
        self._route("DELETE")

    def _route(self, method: str) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        try:
            if path.startswith("/api/"):
                self._api(method, path, parsed)
            else:
                self._static(method, path)
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as exc:  # last-resort guard: never leak a traceback to the client
            self.log_message("error: %r", exc)
            try:
                self._error(500, "Internal server error")
            except Exception:
                pass

    # ------------------------------------------------------------------ api
    def _api(self, method: str, path: str, parsed) -> None:
        route = path[len("/api/"):].strip("/")
        parts = [p for p in route.split("/") if p]
        query = dict(pair.split("=", 1) if "=" in pair else (pair, "") for pair in parsed.query.split("&") if pair)
        label = os.environ.get("SANCTUARY_SERVER_LABEL", "Python")

        if route == "health" and method == "GET":
            return self._send_json({"ok": True, "server": label})

        if route == "session" and method == "GET":
            user = self._current_user()
            return self._send_json({"authenticated": bool(user), "username": user})

        if route == "login" and method == "POST":
            addr = self.address_string()
            wait = LIMITER.check(addr)
            if wait:
                return self._send_json({"ok": False, "error": "Too many attempts", "retryAfter": wait}, 429)
            data = self._read_json()
            username = clamp_str(data.get("username"), 64)
            password = data.get("password") if isinstance(data.get("password"), str) else ""
            if not (username and password and verify_admin(username, password)):
                retry = LIMITER.record_failure(addr)
                return self._send_json({"ok": False, "error": "Invalid credentials", "retryAfter": retry}, 401)
            LIMITER.record_success(addr)
            token = SESSIONS.create(username)
            cookie = f"{SESSION_COOKIE}={token}; Path=/; HttpOnly; SameSite=Strict; Max-Age={SESSION_TTL_SECONDS}"
            return self._send_json({"ok": True, "authenticated": True, "username": username}, 200, {"Set-Cookie": cookie})

        if route == "logout" and method == "POST":
            SESSIONS.drop(self._cookie_token())
            cookie = f"{SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0"
            return self._send_json({"ok": True}, 200, {"Set-Cookie": cookie})

        if route == "counter" and method == "GET":
            return self._send_json({"ok": True, "count": bump_counter(peek=query.get("peek") == "1")})

        if route == "bgm" and method == "GET":
            files = list_bgm()
            return self._send_json({"ok": True, "count": len(files), "directory": "bgm/", "files": files})

        if route == "youtube-playlist" and method == "GET":
            try:
                return self._send_json(youtube_playlist_info())
            except Exception as exc:  # offline / unresolvable page
                return self._error(502, f"Could not resolve the YouTube playlist: {exc}")

        if route == "guestbook" and method == "GET":
            messages = load_messages()
            return self._send_json({"ok": True, "count": len(messages), "messages": messages})

        if route == "guestbook" and method == "POST":
            data = self._read_json()
            name = clamp_str(data.get("name"), 32, "Anonymous")
            mood = clamp_str(data.get("mood"), 16, "")
            body = clamp_str(data.get("body"), 500)
            if not body:
                return self._error(400, "Message body is required")
            message = add_message(name, mood, body)
            return self._send_json({"ok": True, "message": message}, 201)

        if route == "rss/rebuild" and method == "POST":
            if not self._require_admin():
                return None
            rebuild_rss()
            return self._send_json({"ok": True})

        if parts and parts[0] == "guestbook" and len(parts) == 2 and method == "DELETE":
            if not self._require_admin():
                return None
            ok = delete_message(parts[1])
            return self._send_json({"ok": ok}) if ok else self._error(404, "Message not found")

        if route == "articles" and method == "GET":
            return self._send_json(load_articles())

        if route == "articles" and method == "POST":
            if not self._require_admin():
                return None
            clean, error = validate_article_payload(self._read_json())
            if error:
                return self._error(400, error)
            article = upsert_article(clean)
            return self._send_json({"ok": True, "article": article})

        if parts and parts[0] == "articles" and len(parts) >= 2:
            article_id = parts[1]
            if method == "GET" and len(parts) == 3 and parts[2] == "content":
                if not self._require_admin():
                    return None
                if not ID_PATTERN.match(article_id):
                    return self._error(400, "Invalid article id")
                content = read_article_content(article_id)
                if content["en"] is None:
                    return self._error(404, "Article not found")
                return self._send_json({"ok": True, "id": article_id, "content": content})
            if method == "DELETE" and len(parts) == 2:
                if not self._require_admin():
                    return None
                deleted = delete_article(article_id) if ID_PATTERN.match(article_id) else None
                if not deleted:
                    return self._error(404, "Article not found")
                return self._send_json({"ok": True, "deleted": deleted})

        return self._error(404, "Unknown API endpoint")

    # --------------------------------------------------------------- static
    def _static(self, method: str, path: str) -> None:
        if method != "GET":
            return self._error(405, "Method not allowed")

        # Pretty URL: /post/<id> -> article.html?post=<id>
        match = re.match(r"^/post/([a-z0-9][a-z0-9-]{0,63})/?$", path)
        if match:
            return self._serve_file(ROOT / "article.html")

        if path in ("/", ""):
            path = "/index.html"
        rel = path.lstrip("/")
        target = (ROOT / rel).resolve()

        # Refuse anything outside the site root or in private locations.
        if ROOT not in target.parents and target != ROOT:
            return self._serve_404()
        for part in target.relative_to(ROOT).parts[:-1]:
            if part in PRIVATE_SEGMENTS or part.startswith("."):
                return self._serve_404()
        name = target.name
        if name.startswith(".") or target.suffix.lower() in PRIVATE_SUFFIXES:
            return self._serve_404()
        if not target.is_file():
            return self._serve_404()

        return self._serve_file(target)

    def _serve_file(self, target: Path, status: int = 200) -> None:
        try:
            data = target.read_bytes()
        except OSError:
            return self._serve_404()
        mime = EXTRA_MIME.get(target.suffix.lower(), "application/octet-stream")
        self._headers(status, {"Content-Type": mime, "Content-Length": str(len(data)), "Cache-Control": "no-cache"})
        if self.command != "HEAD":
            self.wfile.write(data)

    def _serve_404(self) -> None:
        page = ROOT / "404.html"
        if page.is_file():
            return self._serve_file(page, status=404)
        body = b"<!DOCTYPE html><html><body><h1>404 Not Found</h1></body></html>"
        self._headers(404, {"Content-Type": "text/html; charset=utf-8", "Content-Length": str(len(body))})
        if self.command != "HEAD":
            self.wfile.write(body)


# --------------------------------------------------------------------------- #
# Server bootstrap
# --------------------------------------------------------------------------- #


class SanctuaryServer(ThreadingHTTPServer):
    daemon_threads = True
    # On Windows SO_REUSEADDR would allow a second process to bind the same port
    # silently; keep the loud "address already in use" failure there.
    allow_reuse_address = os.name != "nt"


def make_server(host: str, port: int) -> SanctuaryServer:
    ensure_dirs()
    return SanctuaryServer((host, port), SanctuaryHandler)


def start_background(host: str, port: int) -> tuple[SanctuaryServer, threading.Thread]:
    """Start the backend in a daemon thread (used by serve.py behind Apache)."""
    server = make_server(host, port)
    thread = threading.Thread(target=server.serve_forever, name="sanctuary-api", daemon=True)
    thread.start()
    return server, thread


def _env_int(name: str, default: int) -> int:
    try:
        return int(str(os.environ.get(name, "")).strip() or default)
    except ValueError:
        return default


def main(argv: list[str] | None = None, quiet: bool = False) -> int:
    """Run the standalone server. serve.py passes quiet=True (it prints its own banner)."""
    parser = argparse.ArgumentParser(description="Run the kkkmkw97 web sanctuary backend (static + API).")
    parser.add_argument("--port", type=int, default=_env_int("PORT", 8080))
    parser.add_argument("--bind", default=os.environ.get("BIND") or "127.0.0.1")
    args = parser.parse_args(argv)

    ensure_dirs()
    try:
        sys.stdout.reconfigure(line_buffering=True, errors='replace')
        sys.stderr.reconfigure(line_buffering=True, errors='replace')
    except Exception:
        pass
    try:
        server = make_server(args.bind, args.port)
    except OSError as exc:
        print(f"[ERROR] Could not bind {args.bind}:{args.port}: {exc}", file=sys.stderr)
        return 1

    if not quiet:
        print("=" * 60)
        print("  kkkmkw97's Web Sanctuary - Python server")
        print(f"  http://{args.bind}:{args.port}/")
        print("=" * 60)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[INFO] Server stopped.")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
