# kkkmkw97's Web Sanctuary

Personal web sanctuary in a 2008 Web 1.0 style — discrete mathematics, algorithms and C++ notes.
Default language is **English**, with **日本語** and **繁體中文** available from the language switcher in the top bar.

The layout is desktop-only on purpose: a fixed 980px table layout like the original, with no
responsive/mobile rules (the removed responsive CSS and viewport snippets are kept in `_archived/`).

## Run locally (Python + Apache)

```bash
python serve.py                 # http://127.0.0.1:8080
python serve.py --port 9000     # different port
python serve.py --no-apache     # force the pure-Python server
python serve.py --no-browser    # do not open a browser
python serve.py --set-password  # (re)set the administrator password
```

The launcher works in two modes:

| Mode | When | What happens |
|------|------|--------------|
| **Apache + Python** | an `httpd` binary is found (`--apache PATH`, `APACHE_HTTPD`, `PATH`, or common install dirs) | Apache serves the static site on `--port`; a generated `.server/httpd.conf` proxies `/api/*` to the Python backend on a private loopback port |
| **Python only** | no Apache installed, or `--no-apache` | `api/server.py` serves both the site and `/api/*` |

Both modes are identical from the browser's point of view: one origin, same cookies.

On first run you are asked to create the administrator password (stored as PBKDF2 in `data/admin.json`).
For unattended runs set `ADMIN_PASSWORD` (and optionally `ADMIN_USERNAME`) in the environment.

Only that administrator can publish, edit or delete articles or moderate the guestbook.

## Deploy statically (GitHub Pages)

Push the repository as is. Everything that does not need a backend keeps working:
articles, categories, search, the Markdown reader (with MathJax), RSS, the sitemap
and the BGM player for tracks you link directly. The counter falls back to
`localStorage`; the guestbook and the Admin Studio show a "needs the local server" notice.

## BGM player

The home-page player merges two sources behind one set of controls:

- **YouTube playlist** — configured in `bgm/playlist.json`. Put a `music.youtube.com` album (`browse/MPREb_…`)
  or playlist URL in `url`; the embedded player needs the playlist id (`OLAK5uy_…` / `PL…` / `RDCLAK5uy_…`) in
  `playlistId`. If it is missing, the local server resolves it once (`/api/youtube-playlist`) and writes it back,
  so static hosting can use it too. The playlist is selected automatically when the page opens. Browsers block
  unmuted autoplay before the first click, so when that happens the player shows a "press PLAY" hint and the
  first click starts it.
- **Local tracks** — files in `bgm/` (listed via `/api/bgm`), plus the local-file and URL inputs; MIDI files
  are synthesised in the browser.

## Deploy to shared hosting (AdminBolt / cPanel-style, Apache or LiteSpeed)

```bash
python deploy/build.py          # -> .deploy/ with public_html/, app/ (Passenger WSGI) and data/
```

Upload `.deploy/public_html/*` to the domain's document root, `.deploy/app/` next to it and
`.deploy/data/` (private, writable) beside it. In the panel's **Applications → New Application**
pick Runtime *Python*, Application Root `<domain>/app`, Startup File `passenger_wsgi.py`,
URL path `/api`. Apache keeps serving the static site; Passenger runs the same backend
(`api/passenger_wsgi.py` wraps `api/server.py`), so the guestbook, counter, BGM listing and the
admin-only Admin Studio all work on the host. The generated administrator password is printed by
`build.py` (and stored in `.deploy/ADMIN_PASSWORD.txt`, never uploaded).

## Writing articles

Articles are Markdown files in `content/`:

```
content/<id>.md          English (required)
content/<id>.ja.md       Japanese (optional)
content/<id>.zh-TW.md    Traditional Chinese (optional)
```

`articles.json` is the index; each entry may carry an `i18n` block with a translated
`title`, `summary` and `category`. Missing translations fall back to English.

Use the **Admin Studio** (`/admin.html`) to write, import, edit and delete articles — it
writes these files, updates the index and regenerates `rss.xml` for you.

## Project layout

```
├── index.html            Home: profile, counter, BGM player, filters, latest posts
├── articles.html         Archive by year and category
├── article.html          Markdown reader (?post=<id>, or /post/<id>)
├── about.html            Webmaster profile and site history
├── contact.html          Contact and guestbook
├── links.html            Links and webring
├── sitemap.html          Site map (generated from articles.json)
├── 404.html
├── admin.html            Admin Studio (login required for any write operation)
├── css/style.css         Single stylesheet
├── js/i18n.js            Translations (en / ja / zh-TW) + language switcher
├── js/app.js             Shared front-end logic
├── js/admin.js           Admin Studio logic
├── api/server.py         Backend: sessions, articles, guestbook, counter, BGM, RSS
├── serve.py              Launcher: Apache + Python, configurable port
├── content/              Markdown articles (+ per-language variants)
├── articles.json         Article index (public)
├── rss.xml               RSS 2.0 feed (regenerated by the backend)
├── data/                 Runtime: admin.json, messages.json, counter.txt
├── bgm/                  Audio / MIDI tracks + playlist.json (YouTube playlist)
├── badges/               88x31 GIF badge pool (random picks on Links / About / Contact)
├── media/                Site logo (logo.gif) and desktop screenshot
├── vectorImages/         Retro cursor (and the original icon, no longer used)
├── _archived/            Removed mobile/responsive adaptation, kept for reference
```

## API overview

All endpoints are JSON under `/api/`. Reads are public except where noted.

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/api/health` | – | `{ok, server}` |
| GET | `/api/session` | – | Current session |
| POST | `/api/login` | – | Login (rate-limited, HttpOnly session cookie) |
| POST | `/api/logout` | – | Logout |
| GET | `/api/counter` | – | Increment and read the hit counter |
| GET | `/api/bgm` | – | List tracks in `bgm/` |
| GET | `/api/youtube-playlist` | – | Resolve `bgm/playlist.json` to an embeddable playlist id |
| GET / POST | `/api/guestbook` | – | Read / post messages |
| DELETE | `/api/guestbook/<id>` | admin | Delete a message |
| GET | `/api/articles` | – | Article index |
| GET | `/api/articles/<id>/content` | admin | Raw Markdown per language |
| POST | `/api/articles` | admin | Create or update an article |
| DELETE | `/api/articles/<id>` | admin | Delete an article and its files |
| POST | `/api/rss/rebuild` | admin | Regenerate `rss.xml` |

## Contact

- GitHub: <https://github.com/kkkmkw97>
- Guestbook: `/contact.html` (requires the local server)
