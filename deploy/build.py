#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Build the shared-hosting upload set for kkkmkw97's Web Sanctuary.

    python deploy/build.py [--out DIR] [--password PW]

Produces (default: .deploy/ inside the repository, git-ignored):

    public_html/   the static site (+ host .htaccess)
    app/           Passenger/WSGI backend (passenger_wsgi.py + api/server.py)
    data/          private runtime data: admin.json (random password unless given),
                   messages.json, counter.txt

Layout on the host (panel "Create Domain" -> document root .../public_html):

    <domain>/public_html/      <- document root (upload public_html/* here)
    <domain>/app/              <- Application Root for the Python app (Startup File: passenger_wsgi.py, URL path: /api)
    <domain>/data/             <- private, must be writable by the app
"""

from __future__ import annotations

import argparse
import json
import re
import secrets
import shutil
import string
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "api"))

PAGES = ["index.html", "articles.html", "article.html", "about.html", "contact.html",
         "links.html", "sitemap.html", "404.html", "admin.html"]
DIRS = ["css", "js", "content", "badges", "bgm", "media", "vectorImages"]
ROOT_FILES = ["articles.json", "rss.xml"]


def copy_tree(src: Path, dst: Path) -> int:
    n = 0
    for item in src.rglob("*"):
        if item.is_file() and "__pycache__" not in item.parts:
            target = dst / item.relative_to(src)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(item, target)
            n += 1
    return n


def main() -> int:
    parser = argparse.ArgumentParser(description="Build the hosting upload set.")
    parser.add_argument("--out", default=str(ROOT / ".deploy"))
    parser.add_argument("--password", help="administrator password (random if omitted)")
    parser.add_argument("--username", default="admin")
    parser.add_argument("--counter", default=str((ROOT / "data" / "counter.txt").read_text(encoding="utf-8").strip() if (ROOT / "data" / "counter.txt").is_file() else "1361"))
    args = parser.parse_args()

    out = Path(args.out).resolve()
    if out.exists():
        shutil.rmtree(out)
    pub, app, data = out / "public_html", out / "app", out / "data"
    for d in (pub, app / "api", data):
        d.mkdir(parents=True)

    count = 0
    for name in PAGES + ROOT_FILES:
        shutil.copy2(ROOT / name, pub / name); count += 1
    for name in DIRS:
        count += copy_tree(ROOT / name, pub / name)
    shutil.copy2(ROOT / "deploy" / "host.htaccess", pub / ".htaccess"); count += 1

    shutil.copy2(ROOT / "api" / "passenger_wsgi.py", app / "passenger_wsgi.py")
    shutil.copy2(ROOT / "api" / "server.py", app / "api" / "server.py")

    # private runtime data
    import server as backend  # noqa: E402  (reuse the real hashing code)
    password = args.password or "".join(secrets.choice(string.ascii_letters + string.digits) for _ in range(20))
    record = backend.hash_password(password)
    record["username"] = args.username
    (data / "admin.json").write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    (data / "messages.json").write_text("[]", encoding="utf-8")
    (data / "counter.txt").write_text(str(int(re.sub(r"\D", "", args.counter) or 0)), encoding="utf-8")
    (out / "ADMIN_PASSWORD.txt").write_text(f"username: {args.username}\npassword: {password}\n", encoding="utf-8")

    print(f"built {count} site files + backend into {out}")
    print(f"administrator username: {args.username} (password written to {out / 'ADMIN_PASSWORD.txt'})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
