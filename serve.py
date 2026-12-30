#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
kkkmkw97's Web Sanctuary - local launcher (Python + Apache)

    python serve.py                      # Apache on http://127.0.0.1:8080 (if installed), else Python
    python serve.py --port 9000          # different port
    python serve.py --apache C:/Apache24/bin/httpd.exe
    python serve.py --no-apache          # force the pure-Python server
    python serve.py --no-browser         # do not open a browser
    python serve.py --set-password       # (re)set the administrator password and exit

How it works
------------
• Apache mode  : the launcher starts the Python backend (api/server.py) on a
                 private loopback port, writes an httpd.conf into .server/, and
                 runs Apache in the foreground on --port. Apache serves the
                 static site and proxies /api/* to the backend, so sessions,
                 publishing and the guestbook all work from a single origin.
• Python mode  : no Apache? The same backend serves the static files too.

Only an authenticated administrator can publish, edit or delete articles.
On first run you are asked to create that password (PBKDF2-hashed in
data/admin.json). Set ADMIN_PASSWORD in the environment for unattended runs.
"""

from __future__ import annotations

import argparse
import getpass
import os
import secrets
import shutil
import socket
import subprocess
import sys
import threading
import time
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RUN_DIR = ROOT / ".server"
sys.path.insert(0, str(ROOT / "api"))

DEFAULT_PORT = 8080
WINDOWS_HTTPD_CANDIDATES = [
    r"C:\Apache24\bin\httpd.exe",
    r"C:\Apache2.4\bin\httpd.exe",
    r"C:\xampp\apache\bin\httpd.exe",
    r"C:\wamp64\bin\apache\apache2.4\bin\httpd.exe",
    r"C:\wamp\bin\apache\apache2.4\bin\httpd.exe",
    r"C:\Program Files\Apache Software Foundation\Apache2.4\bin\httpd.exe",
    r"C:\Program Files (x86)\Apache Software Foundation\Apache2.4\bin\httpd.exe",
]
UNIX_HTTPD_CANDIDATES = [
    "/usr/sbin/httpd", "/usr/local/apache2/bin/httpd", "/opt/homebrew/bin/httpd",
    "/usr/local/bin/httpd", "/usr/sbin/apache2", "/usr/local/sbin/httpd",
]

REQUIRED_MODULES = ["authz_core", "mime", "dir", "proxy", "proxy_http"]
APACHE_MIME_TYPES = [
    (".md", "text/markdown"), (".json", "application/json"), (".svg", "image/svg+xml"),
    (".mid", "audio/midi"), (".midi", "audio/midi"), (".mp3", "audio/mpeg"), (".ogg", "audio/ogg"),
    (".wav", "audio/wav"), (".flac", "audio/flac"), (".m4a", "audio/mp4"), (".aac", "audio/aac"),
    (".bmp", "image/bmp"), (".xml", "application/xml"), (".rss", "application/rss+xml"), (".webmanifest", "application/manifest+json"),
]


def env_int(name: str, default: int) -> int:
    try:
        return int(str(os.environ.get(name, "")).strip() or default)
    except ValueError:
        print(f"[WARN] Ignoring invalid {name}={os.environ.get(name)!r}; using {default}.", file=sys.stderr)
        return default


# --------------------------------------------------------------------------- #
# Administrator password
# --------------------------------------------------------------------------- #
def _prompt_new_password() -> str | None:
    for _ in range(3):
        first = getpass.getpass("New administrator password (min 6 chars): ")
        if len(first) < 6:
            print("[WARN] Password must be at least 6 characters.")
            continue
        second = getpass.getpass("Repeat password: ")
        if first != second:
            print("[WARN] Passwords do not match.")
            continue
        return first
    return None


def ensure_admin(server, username: str, force: bool) -> bool:
    """Create or reset the administrator record. Returns True when one exists."""
    if not force and server.has_admin():
        return True

    password = os.environ.get("ADMIN_PASSWORD") if not force else None
    generated = False
    if password is None:
        if sys.stdin.isatty():
            print("\n[SETUP] Create the administrator account for the Admin Studio.")
            password = _prompt_new_password()
            if password is None:
                print("[ERROR] Password not set.")
                return False
        else:
            password = secrets.token_urlsafe(12)
            generated = True

    server.set_admin_password(username, password)
    if generated:
        print("\n" + "=" * 60)
        print("  Generated administrator password (shown only once):")
        print(f"      username: {username}")
        print(f"      password: {password}")
        print("  Store it now, or reset later with:  python serve.py --set-password")
        print("=" * 60 + "\n")
    else:
        print(f"[OK] Administrator password saved for '{username}' (data/admin.json).")
    return True


# --------------------------------------------------------------------------- #
# Apache discovery & configuration
# --------------------------------------------------------------------------- #
def find_httpd(explicit: str | None) -> Path | None:
    candidates: list[Path] = []
    if explicit:
        candidates.append(Path(explicit))
    env = os.environ.get("APACHE_HTTPD")
    if env:
        candidates.append(Path(env))
    for name in ("httpd", "httpd.exe", "apache2", "apachectl"):
        found = shutil.which(name)
        if found:
            candidates.append(Path(found))
    candidates.extend(Path(p) for p in (WINDOWS_HTTPD_CANDIDATES if os.name == "nt" else UNIX_HTTPD_CANDIDATES))
    for c in candidates:
        if c.is_file():
            return c.resolve()
    return None


def apache_root(httpd: Path) -> Path:
    # .../bin/httpd(.exe) -> server root is the parent of bin/
    parent = httpd.parent
    return parent.parent if parent.name.lower() == "bin" else parent


def module_available(root: Path, name: str) -> bool:
    return (root / "modules" / f"mod_{name}.so").is_file()


def pick_mpm(root: Path) -> str | None:
    """Name of the MPM module to load, or None when the MPM is built into httpd.

    Windows builds (Apache Lounge, XAMPP, WAMP) compile mpm_winnt statically into
    httpd.exe, so there is no mod_mpm_winnt.so to load.
    """
    if os.name == "nt":
        return None
    for mpm in ("mpm_event", "mpm_worker", "mpm_prefork"):
        if module_available(root, mpm):
            return mpm
    raise RuntimeError("No MPM module (mod_mpm_event/worker/prefork.so) found in " + str(root / "modules"))


def write_httpd_conf(root: Path, site: Path, run_dir: Path, host: str, port: int, api_port: int) -> tuple[Path, list[str]]:
    """Generate a self-contained httpd.conf. Returns (conf path, warnings)."""
    warnings: list[str] = []
    mpm = pick_mpm(root)  # None on Windows: the MPM is compiled into httpd.exe
    missing = [m for m in REQUIRED_MODULES if not module_available(root, m)]
    if missing:
        raise RuntimeError("Required Apache modules missing: " + ", ".join(f"mod_{m}.so" for m in missing))

    optional = [m for m in ("unixd", "log_config", "headers") if module_available(root, m)]
    has_rewrite = module_available(root, "rewrite")
    if not has_rewrite:
        warnings.append("mod_rewrite.so not found - pretty /post/<id> URLs disabled.")

    def q(p: Path) -> str:
        return '"' + p.as_posix() + '"'

    lines = [
        "# Generated by serve.py - do not edit; it is rewritten on every launch.",
        f"ServerRoot {q(root)}",
        f"DefaultRuntimeDir {q(run_dir)}",
        f"PidFile {q(run_dir / 'httpd.pid')}",
        f"ErrorLog {q(run_dir / 'error.log')}",
        "LogLevel warn",
        "",
        f"Listen {host}:{port}",
        f"ServerName {('localhost' if host in ('127.0.0.1', '0.0.0.0', '') else host)}:{port}",
        "",
    ]
    if mpm:
        lines.append(f"LoadModule {mpm}_module modules/mod_{mpm}.so")
    lines += [f"LoadModule {m}_module modules/mod_{m}.so" for m in ["authz_core", "mime", "dir"] + optional + ["proxy", "proxy_http"]]
    if has_rewrite:
        lines.append("LoadModule rewrite_module modules/mod_rewrite.so")
    if "log_config" in optional:
        lines.append(f'CustomLog {q(run_dir / "access.log")} common')

    mime_types = root / "conf" / "mime.types"
    if mime_types.is_file():
        lines += ["", f"TypesConfig {q(mime_types)}"]
    lines += ["", "AddDefaultCharset UTF-8"]
    lines += [f"AddType {mime} {ext}" for ext, mime in APACHE_MIME_TYPES]

    def deny_dir(path: Path) -> str:
        return f'<Directory {q(path)}>\n    Require all denied\n</Directory>'

    lines += [
        "",
        f"DocumentRoot {q(site)}",
        f"<Directory {q(site)}>",
        "    Options -Indexes +FollowSymLinks",
        "    AllowOverride None",
        "    DirectoryIndex index.html",
        "    Require all granted",
        "</Directory>",
        "",
        "# Never serve private locations",
        *[deny_dir(site / d) for d in ("data", "api", ".server", ".git")],
        '<FilesMatch "^\\.">',
        "    Require all denied",
        "</FilesMatch>",
        '<FilesMatch "\\.(py|pyc|conf|log|toml|yml|yaml|sql|bak)$">',
        "    Require all denied",
        "</FilesMatch>",
        "",
        "# Backend: /api/* -> Python",
        "ProxyRequests Off",
        f"ProxyPass /api/ http://127.0.0.1:{api_port}/api/",
        f"ProxyPassReverse /api/ http://127.0.0.1:{api_port}/api/",
    ]
    if has_rewrite:
        lines += [
            "",
            "# Pretty article URLs",
            "RewriteEngine On",
            "RewriteRule ^/post/([a-z0-9][a-z0-9-]*)/?$ /article.html?post=$1 [PT,QSA,L]",
        ]
    lines += [
        "",
        "ErrorDocument 404 /404.html",
        "ErrorDocument 403 /404.html",
        "",
    ]

    run_dir.mkdir(parents=True, exist_ok=True)
    conf = run_dir / "httpd.conf"
    conf.write_text("\n".join(lines), encoding="utf-8")
    return conf, warnings


def port_is_free(host: str, port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if os.name != "nt":
            # Unix: ignore TIME_WAIT leftovers, but a LISTENING socket still blocks the bind.
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        # Windows: SO_REUSEADDR would let us bind a port that is already in use, so don't.
        try:
            s.bind((host, port))
            return True
        except OSError:
            return False


def find_free_port(host: str, start: int, attempts: int = 50) -> int | None:
    for candidate in range(start, min(start + attempts, 65536)):
        if port_is_free(host, candidate):
            return candidate
    return None


def port_owner(port: int) -> str:
    """Best-effort description of the process listening on *port* ('' if unknown)."""
    try:
        if os.name == "nt":
            out = subprocess.run(["netstat", "-ano", "-p", "TCP"], capture_output=True, text=True, timeout=5).stdout
            for line in out.splitlines():
                parts = line.split()
                if len(parts) >= 5 and parts[0].upper() == "TCP" and parts[1].endswith(f":{port}") and parts[3].upper() == "LISTENING":
                    pid = parts[4]
                    break
            else:
                return ""
            try:
                name = subprocess.run(["tasklist", "/FI", f"PID eq {pid}", "/FO", "CSV", "/NH"], capture_output=True, text=True, timeout=5).stdout.split(",")[0].strip('" \r\n')
            except Exception:
                name = "?"
            return f" (PID {pid}{', ' + name if name and name != '?' else ''})"
        for cmd in (["lsof", "-nP", f"-iTCP:{port}", "-sTCP:LISTEN", "-t"], ["ss", "-ltnp", f"sport = :{port}"]):
            try:
                out = subprocess.run(cmd, capture_output=True, text=True, timeout=5).stdout.strip()
                pid = out.splitlines()[0].split()[0] if out else ""
                if pid and pid.isdigit():
                    return f" (PID {pid})"
            except Exception:
                continue
    except Exception:
        pass
    return ""


# --------------------------------------------------------------------------- #
# Modes
# --------------------------------------------------------------------------- #
def open_browser_later(url: str) -> None:
    def _open() -> None:
        time.sleep(1.2)
        try:
            webbrowser.open(url)
        except Exception:
            pass
    threading.Thread(target=_open, daemon=True).start()


def run_apache_mode(server, httpd: Path, host: str, port: int, open_browser: bool) -> int:
    root = apache_root(httpd)
    os.environ["SANCTUARY_SERVER_LABEL"] = "Apache"

    # Backend on a private loopback port (chosen by the OS).
    api_server, api_thread = server.start_background("127.0.0.1", 0)
    api_port = api_server.server_address[1]
    url = f"http://127.0.0.1:{port}/"

    try:
        conf, warnings = write_httpd_conf(root, ROOT, RUN_DIR, host, port, api_port)
    except RuntimeError as exc:
        print(f"[WARN] Apache cannot be used: {exc}")
        api_server.shutdown()
        return -1
    for w in warnings:
        print(f"[WARN] {w}")

    print("=" * 60)
    print("  kkkmkw97's Web Sanctuary - Apache + Python")
    print(f"  Site:    {url}")
    print(f"  Admin:   {url}admin.html")
    print(f"  Apache:  {httpd}")
    print(f"  Config:  {conf}")
    print(f"  API:     http://127.0.0.1:{api_port}/api/ (proxied)")
    print("  Press Ctrl+C to stop.")
    print("=" * 60)

    if open_browser:
        open_browser_later(url)

    cmd = [str(httpd), "-f", str(conf)]
    if os.name != "nt":
        cmd.append("-D")
        cmd.append("FOREGROUND")

    proc = None
    try:
        proc = subprocess.Popen(cmd)
        rc = proc.wait()
        if rc != 0:
            print(f"\n[ERROR] Apache exited with code {rc}. See {RUN_DIR / 'error.log'}")
            log = RUN_DIR / "error.log"
            if log.is_file():
                tail = log.read_text(encoding="utf-8", errors="replace").splitlines()[-15:]
                for line in tail:
                    print("    " + line)
            return rc or 1
        return 0
    except KeyboardInterrupt:
        print("\n[INFO] Stopping Apache...")
        return 0
    finally:
        if proc and proc.poll() is None:
            if os.name == "nt":
                proc.terminate()
            else:
                proc.send_signal(2)  # SIGINT == graceful stop
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                proc.kill()
        api_server.shutdown()
        api_server.server_close()
        print("[INFO] Server stopped.")


def run_python_mode(server, host: str, port: int, open_browser: bool) -> int:
    os.environ["SANCTUARY_SERVER_LABEL"] = "Python"
    url = f"http://127.0.0.1:{port}/"
    print("=" * 60)
    print("  kkkmkw97's Web Sanctuary - Python server")
    print(f"  Site:    {url}")
    print(f"  Admin:   {url}admin.html")
    print("  Press Ctrl+C to stop.")
    print("=" * 60)
    if open_browser:
        open_browser_later(url)
    return server.main(["--port", str(port), "--bind", host], quiet=True)


# --------------------------------------------------------------------------- #
# Entry point
# --------------------------------------------------------------------------- #
def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Launch kkkmkw97's Web Sanctuary locally (Apache + Python).")
    parser.add_argument("--port", type=int, default=env_int("PORT", DEFAULT_PORT),
                        help=f"Port to listen on (default {DEFAULT_PORT}; env PORT)")
    parser.add_argument("--bind", default="127.0.0.1", help="Interface to bind (default 127.0.0.1)")
    parser.add_argument("--apache", metavar="PATH", help="Path to httpd/apache2 binary")
    parser.add_argument("--no-apache", action="store_true", help="Force the pure-Python server even if Apache exists")
    parser.add_argument("--no-browser", action="store_true", help="Do not open the browser")
    parser.add_argument("--set-password", action="store_true", help="(Re)set the administrator password and exit")
    parser.add_argument("--username", default=os.environ.get("ADMIN_USERNAME", "admin"), help="Administrator username")
    args = parser.parse_args(argv)
    given = argv if argv is not None else sys.argv[1:]
    args.port_explicit = any(a == "--port" or a.startswith("--port=") for a in given) or bool(os.environ.get("PORT"))
    try:  # keep banners visible when stdout is piped / redirected
        sys.stdout.reconfigure(line_buffering=True, errors='replace')
        sys.stderr.reconfigure(line_buffering=True, errors='replace')
    except Exception:
        pass

    if not (1 <= args.port <= 65535):
        print("[ERROR] --port must be between 1 and 65535.", file=sys.stderr)
        return 2

    # Import lazily so --help works even if the api package has an issue.
    import server as api_server  # noqa: E402  (api/server.py)
    api_server.ensure_dirs()

    if args.set_password:
        if not ensure_admin(api_server, args.username, force=True):
            return 1
        print("[OK] Done. Start the site with:  python serve.py")
        return 0
    if not ensure_admin(api_server, args.username, force=False):
        return 1

    if not port_is_free(args.bind, args.port):
        owner = port_owner(args.port)
        if args.port_explicit:
            print(f"[ERROR] Port {args.port} is already in use{owner}.", file=sys.stderr)
            print(f"        Free it, or choose another port:  python serve.py --port {args.port + 1}", file=sys.stderr)
            return 1
        alternative = find_free_port(args.bind, args.port + 1)
        if alternative is None:
            print(f"[ERROR] No free port found from {args.port} upwards.", file=sys.stderr)
            return 1
        print(f"[WARN] Default port {args.port} is already in use{owner}.")
        print(f"       Using port {alternative} instead - pin it with:  python serve.py --port {alternative}\n")
        args.port = alternative

    httpd = None if args.no_apache else find_httpd(args.apache)
    open_browser = not args.no_browser

    if httpd is None:
        if not args.no_apache:
            print("[WARN] Apache (httpd) not found - using the Python server instead.")
            print("       Install Apache or point to it with --apache PATH / APACHE_HTTPD.")
        return run_python_mode(api_server, args.bind, args.port, open_browser)

    rc = run_apache_mode(api_server, httpd, args.bind, args.port, open_browser)
    if rc == -1:
        print("[INFO] Falling back to the Python server.")
        return run_python_mode(api_server, args.bind, args.port, open_browser)
    return rc


if __name__ == "__main__":
    sys.exit(main())
