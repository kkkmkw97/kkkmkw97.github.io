/* ==========================================================================
   kkkmkw97's Web Sanctuary — i18n (English / 日本語 / 繁體中文)
   - Default language: English (<html lang="en">)
   - Persists choice in localStorage; honours ?lang=xx and navigator.language
   - Static text:   data-i18n="key"            -> textContent
                    data-i18n-html="key"        -> innerHTML (trusted strings only)
                    data-i18n-placeholder="key" -> placeholder
                    data-i18n-title="key"       -> title / aria-label
   - Dynamic text:  I18N.t("key", {name: value})
   - Re-render:     I18N.onChange(() => renderAgain())
   ========================================================================== */
(function () {
    'use strict';

    const DEFAULT_LANG = 'en';
    const STORAGE_KEY = 'sanctuary.lang';
    const LANGS = [
        { code: 'en', label: 'EN' },
        { code: 'ja', label: '日本語' },
        { code: 'zh-TW', label: '繁體中文' }
    ];

    const STRINGS = {
        /* ==================================================================== */
        /* ENGLISH (default)                                                     */
        /* ==================================================================== */
        en: {
            'lang.label': 'LANG:',
            'nav.home': '[ HOME ]',
            'nav.articles': '[ ARTICLES ]',
            'nav.markdown': '[ MARKDOWN READER ]',
            'nav.about': '[ ABOUT ME ]',
            'nav.contact': '[ CONTACT ]',
            'nav.links': '[ LINKS ]',
            'nav.admin': '[ ADMIN STUDIO ]',

            'marquee.main': '★*ﾟ*☆*ﾟ*★ Welcome to kkkmkw97\'s personal web sanctuary! Since 2024.03.14 ★ NOW: discrete mathematics & competitive programming ★ No recurrence is unsolvable…☆ (*/ω＼*) ★*ﾟ*☆*ﾟ*★',
            'marquee.sub': '[SYSTEM NOTICE] Hosted on {server}',

            'title.home': '†*:.｡. kkkmkw97\'s web sanctuary .｡.:*†',
            'title.articles': '†*:.｡. Articles Navigator .｡.:*† kkkmkw97\'s Diary',
            'title.article': '†*:.｡. kkkmkw97\'s Diary Reader .｡.:*†',
            'title.about': '†*:.｡. ABOUT ME .｡.:*† kkkmkw97\'s Sanctuary',
            'title.contact': '†*:.｡. Contact & Guestbook .｡.:*† kkkmkw97\'s Sanctuary',
            'title.links': '†*:.｡. Links & Webring .｡.:*† kkkmkw97\'s Sanctuary',
            'title.sitemap': '†*:.｡. Site Map .｡.:*† kkkmkw97\'s Sanctuary',
            'title.404': '†*:.｡. 404 Not Found .｡.:*† kkkmkw97\'s Sanctuary',
            'title.admin': '†*:.｡. Admin Studio .｡.:*† kkkmkw97\'s Diary',

            'footer.quote': '† Waiting for you at the boundary between darkness and mathematics. Reality is just a bad trip †',
            'footer.server': '✦ Best viewed with Internet Explorer 6.0 at 1024x768 resolution • Hosted on {server} ✦',
            'footer.copyright': 'Copyright (c) 2024–{year} kkkmkw97. All rights reserved.',
            'footer.sitemap': 'Site Map',
            'footer.links': 'Links',
            'footer.rss': 'RSS',
            'footer.contact': 'Guestbook',
            'footer.github': 'GitHub',
            'footer.admin': 'Admin Studio',

            /* Home */
            'hero.eyebrow': '†*:.｡. kkkmkw97\'s Web Sanctuary .｡.:*†',
            'hero.title': '✞ kkkmkw97\'s Sanctuary ✞',
            'hero.sub': '── discrete mathematics · algorithms · C++ ──',

            'profile.header': '★ PROFILE ★',
            'profile.name': 'Name',
            'profile.nameValue': 'kkkmkw97',
            'profile.role': 'Role',
            'profile.roleValue': 'Software engineering student',
            'profile.blood': 'Blood type',
            'profile.bloodValue': 'O',
            'profile.focus': 'Focus',
            'profile.focusValue': 'Discrete mathematics · combinatorics',
            'profile.motto': 'Motto',
            'profile.mottoValue': 'The spacious, mysterious, and adorable Internet, is the permanent home for me.',

            'counter.header': '★ WEB COUNTER ★',
            'counter.since': 'SINCE 2024.03.14',
            'counter.kiriban': 'Hit a round number? Tell the guestbook!',
            'counter.loading': '……',
            'counter.syncing': '>> Syncing counter…',
            'counter.synced': '● Server counter (HIT #{count})',
            'counter.local': '○ Local counter (HIT #{count})',

            'bgm.header': '♪ BGM PLAYER (AUDIO & MIDI) ♪',
            'bgm.stopped': '[STOPPED] ♪ Pick a track from the bgm/ folder ♪',
            'bgm.loading': '♪ Loading the bgm/ folder…',
            'bgm.empty': '♪ The bgm/ folder is empty ♪',
            'bgm.select': '♪ Select a track ♪',
            'bgm.loaded': '{count} tracks available',
            'bgm.error': 'BGM listing needs the local server (python serve.py)',
            'bgm.loading': '[LOADING] ♪ {name} ♪',
            'bgm.ready': '[READY] ♪ {name} ♪',
            'bgm.readyMidi': '[READY MIDI] ♪ {name} ♪',
            'bgm.playing': '[PLAYING] ♪ {name} ♪',
            'bgm.playingMidi': '[PLAYING MIDI] ♪ {name} ♪',
            'bgm.paused': '[PAUSED] ♪ {name} ♪',
            'bgm.midiUnsupported': '[ERROR] MIDI synthesizer not loaded (CDN unreachable)',
            'bgm.loadFailed': '[ERROR] Could not load {name}',
            'bgm.localLabel': 'Pick a local MP3/WAV/MIDI:',
            'bgm.urlLabel': 'Or paste a remote audio/MIDI URL:',
            'bgm.urlPlaceholder': 'https://.../music.mid',
            'bgm.load': 'Load',
            'bgm.enterUrl': 'Please enter a valid audio or MIDI URL!',
            'bgm.youtubeLoading': 'Loading YouTube player…',
            'bgm.youtubeAutoplayBlocked': 'Autoplay is blocked by the browser - press PLAY to start the playlist.',
            'bgm.youtubeError': 'YouTube playback error ({code}).',
            'bgm.youtubeUnavailable': 'YouTube player could not be loaded (CDN unreachable?).',
            'bgm.youtubeNoId': 'YouTube playlist id missing - set playlistId in bgm/playlist.json.',
            'bgm.localNeedsServer': 'Local tracks need the local server (python serve.py)',
            'bgm.parseFailed': 'Could not parse the MIDI file: {error}',

            'badges.header': '✦ 88x31 BADGES ✦',

            'fortune.header': '★ TODAY\'S FORTUNE ★',
            'fortune.calculating': 'Calculating…',
            'fortune.list': [
                { rank: 'Great Blessing', color: '#ff3385', advice: 'A flash of insight about matrix exponentiation will strike today.' },
                { rank: 'Middle Blessing', color: '#ff8ad6', advice: 'A recurrence to solve — brew a coffee first.' },
                { rank: 'Small Blessing', color: '#b266ff', advice: 'A fine day to prove one theorem.' },
                { rank: 'Blessing', color: '#7dffbf', advice: 'Your code will simply work today.' },
                { rank: 'Future Blessing', color: '#ffff00', advice: 'Debugging may take longer than expected.' },
                { rank: 'Curse', color: '#ff6666', advice: 'Go to bed early today. Don\'t push it.' }
            ],

            'linkpolicy.header': '✦ LINK POLICY ✦',
            'linkpolicy.text': 'This site is link-free. No report needed — link any page you like. Banner: 88x31.',
            'linkpolicy.goto': '→ Links page',

            'news.header': '★ NEWS & UPDATES ★',

            'filter.all': '★ All ({count})',
            'filter.searchPlaceholder': 'Search articles…',
            'filter.noResults': 'No articles match your filter.',
            'filter.reset': 'Reset',
            'post.readMore': '[ Read more >> ]',
            'post.date': 'Date: {date}',
            'post.entryNo': '† Entry #{n} †',
            'post.loading': 'Summoning articles…',
            'post.loadError': 'Could not load the article index (articles.json).',
            'post.empty': 'No articles yet.',
            'post.noSummary': '(no summary)',

            /* Articles page */
            'articles.title': '★ Articles Navigator ★',
            'articles.desc': 'Every article of the sanctuary, by year and category ✦',
            'articles.statsTitle': 'ARCHIVE STATISTICS',
            'articles.stats': '<b>{total}</b> articles · {cats}',
            'articles.statCat': '{cat}: {n}',
            'articles.year': '{year} ({count})',
            'articles.unknownYear': 'Unknown year',

            /* Reader */
            'reader.loading': 'Loading article…',
            'reader.notFoundTitle': 'Article not found',
            'reader.notFoundBody': 'Could not load: {path}',
            'reader.backHome': '← Back to home',
            'reader.older': '← OLDER',
            'reader.newer': 'NEWER →',
            'reader.olderEmpty': 'This is the oldest article',
            'reader.newerEmpty': 'This is the newest article',
            'reader.related': '✦ RELATED POSTS ✦',
            'reader.listTitle': '★ ALL ARTICLES ★',
            'reader.untitled': 'Untitled',
            'reader.uncategorized': 'Uncategorized',
            'reader.fallbackNotice': 'This article has no {lang} translation yet — showing the English original.',

            /* About */
            'about.eyebrow': '† PROFILE & SPECIFICATION †',
            'about.avatarLabel': 'kkkmkw97 (Avatar)',
            'about.avatarRole': 'Webmaster',
            'about.title': '★ ABOUT THE MASTER ★',
            'about.quote': '「Every negative number can be saved — flip it and add one.」',
            'about.profile.header': '■ Profile',
            'about.profile.handle': 'Handle',
            'about.profile.handleValue': 'kkkmkw97',
            'about.profile.role': 'Role',
            'about.profile.roleValue': 'Software engineering student (science-type otaku)',
            'about.profile.blood': 'Blood type / sign',
            'about.profile.bloodValue': 'O / Virgo ♍',
            'about.profile.age': 'Age',
            'about.profile.ageValue': 'Forever 17',
            'about.desktop.header': '■ My desktop',
            'about.desktop.text': 'A ThinkPad on a stand covered in stickers, an external keyboard and a well-loved mouse pad, a tower of textbooks waiting to be read, and a warm lamp for late-night problem solving.',
            'about.profile.focus': 'Research interests',
            'about.profile.focusValue': 'Discrete mathematics, combinatorics, linear recurrences, complexity theory, C++20',
            'about.profile.motto': 'Favourite words',
            'about.profile.mottoValue': 'The spacious, mysterious, and adorable Internet, is the permanent home for me.',
            'about.profile.location': 'Habitat',
            'about.profile.locationValue': 'The boundary of cyberspace / a late-night terminal emulator',
            'about.history.header': '■ Site chronology',
            'about.history': [
                { date: '2024.03.14', text: 'The sanctuary opens on Pi Day with nothing but a simple option menu. The design is borrowed from 2008 - the year the webmaster was born.' },
                { date: '2024.06.01', text: 'A hit counter appears in the sidebar. It reads 1,337 before anyone has visited.' },
                { date: '2025.03.14', text: 'First mathematics notes: generating functions and matrix exponentiation, written after 2 a.m. and never proofread by daylight.' },
                { date: '2025.11.20', text: 'The BGM player starts on its own at 3:14 in the morning. It has not been switched off since.' },
                { date: '2026.03.14', text: 'C++ memory management article published. The webmaster claims the smart pointers were already there.' },
                { date: '2026.12.30', text: 'Rebuilt as kkkmkw97.github.io: English by default, with Japanese and Traditional Chinese beside it. The 2024 option menu is still here, somewhere.' }
            ],
            'about.link.header': '■ Link policy & banner',
            'about.link.freeTitle': 'Linking',
            'about.link.freeText': 'This site is completely link-free. Link any page without asking. Mutual links welcome — drop a note in the guestbook.',
            'about.link.bannerTitle': '88x31 badges',
            'about.link.bannerNote': 'Random picks from the classic 88x31 GIF collection — they live in the badges/ folder of this site.',
            'about.link.disclaimerTitle': 'Disclaimer',
            'about.link.disclaimerText': 'Formulas and code are checked carefully, but no liability is accepted for bugs or wrong answers. Republishing without permission is prohibited.',

            /* Contact */
            'contact.title': '★ Contact ★',
            'contact.quote': '「Welcome to the sanctuary. Kiriban reports, mutual links, math questions — anything goes.」',
            'contact.master.header': '★ CONTACT ★',
            'contact.github': 'GitHub',
            'contact.kiriban': 'Kiriban',
            'contact.kiribanText': 'Hit a round number? Leave a note!',
            'contact.mutual.header': '✦ Mutual links ✦',
            'contact.mutual.text': 'This site is link-free. Mutual links welcome — take a banner below.',
            'contact.bannerNote': 'Banner size: 88x31 · hotlinking allowed',
            'contact.updates.header': '✦ Latest articles ✦',
            'gb.title': '◆ Guestbook',
            'gb.name': 'Name',
            'gb.namePlaceholder': 'Anonymous',
            'gb.mood': 'Mood',
            'gb.moods': [
                { value: '(*/ω＼*)', label: '(*/ω＼*) shy' },
                { value: '(｡♥‿♥｡)', label: '(｡♥‿♥｡) love' },
                { value: '(✿◠‿◠)', label: '(✿◠‿◠) happy' },
                { value: '(；一_一)', label: '(；一_一) thinking' },
                { value: '(╯°□°）╯', label: '(╯°□°）╯ shocked' },
                { value: '(´；ω；`)', label: '(´；ω；`) moved' }
            ],
            'gb.body': 'Message',
            'gb.bodyPlaceholder': 'Hello! Leave a message, a math question, or a mutual-link request…',
            'gb.submit': '◆ Submit',
            'gb.loading': 'Loading guestbook…',
            'gb.empty': 'No messages yet — be the first!',
            'gb.submitted': 'Message posted. Thanks for visiting!',
            'gb.errorEmpty': 'Please enter a message.',
            'gb.errorSubmit': 'Could not submit: {error}',
            'gb.unavailableTitle': 'Guestbook needs the local server',
            'gb.unavailableBody': 'You are viewing the static site (e.g. GitHub Pages). Start it with python serve.py to post messages.',

            /* Links */
            'links.title': '★ Links & Webring ★',
            'links.desc': 'Recommended links & webring ✦',
            'links.banner.header': '★ 88x31 BADGES ★',
            'links.banner.text': 'Random picks from the classic 88x31 GIF collection',
            'links.policy.header': '✦ Link policy ✦',
            'links.policy.free': 'Completely link-free',
            'links.policy.freeText': 'No need to ask before or after. Link any page freely.',
            'links.policy.mutual': 'Want a mutual link? Visit the guestbook.',
            'links.policy.note': 'Hotlinking allowed · 88x31 recommended',
            'links.contact.header': '✦ Webmaster ✦',
            'links.section.math': '■ Mathematics & competitive programming',
            'links.section.touhou': '■ Touhou & doujin',
            'links.section.web': '■ Web 1.0 heritage',
            'links.section.mutual': '■ Mutual links',
            'links.mutualEmpty': 'No mutual links yet… Want your site here?',
            'links.mutualCTA': '→ Guestbook',
            'links.items': [
                { section: 'math', name: 'AtCoder', url: 'https://atcoder.jp/', desc: 'Japanese competitive programming contests' },
                { section: 'math', name: 'Codeforces', url: 'https://codeforces.com/', desc: 'International algorithm contests' },
                { section: 'math', name: 'OEIS', url: 'https://oeis.org/', desc: 'The encyclopaedia of integer sequences' },
                { section: 'math', name: 'Generating function - Wikipedia', url: 'https://en.wikipedia.org/wiki/Generating_function', desc: 'Introduction to generating functions' },
                { section: 'touhou', name: 'Touhou Project', url: 'https://touhou-project.news/', desc: 'ZUN\'s Touhou Project' },
                { section: 'touhou', name: 'pixiv', url: 'https://www.pixiv.net/', desc: 'Illustration and manga community' },
                { section: 'touhou', name: 'VGMdb', url: 'https://vgmdb.net/', desc: 'Game and doujin music database' },
                { section: 'web', name: 'Neocities', url: 'https://neocities.org/', desc: 'Retro personal-site hosting' },
                { section: 'web', name: 'Internet Archive', url: 'https://archive.org/', desc: 'Wayback Machine' },
                { section: 'web', name: '88x31 GIF Collection', url: 'https://cyber.dabamos.de/88x31/', desc: 'Retro badge archive' }
            ],

            /* Sitemap */
            'sitemap.title': '★ Site Map ★',
            'sitemap.desc': 'Every page of this sanctuary ✦',
            'sitemap.main.header': '■ Main pages',
            'sitemap.main': [
                { key: 'home', href: './index.html' },
                { key: 'articles', href: './articles.html' },
                { key: 'reader', href: './article.html' },
                { key: 'about', href: './about.html' },
                { key: 'contact', href: './contact.html' },
                { key: 'links', href: './links.html' },
                { key: 'admin', href: './admin.html' }
            ],
            'sitemap.mainDesc.home': 'Latest articles, filters, BGM player, counter',
            'sitemap.mainDesc.articles': 'All articles by year and category',
            'sitemap.mainDesc.reader': 'Markdown article reader',
            'sitemap.mainDesc.about': 'Webmaster profile and site history',
            'sitemap.mainDesc.contact': 'Contact and guestbook',
            'sitemap.mainDesc.links': 'Recommended links and webring',
            'sitemap.mainDesc.admin': 'Article management (admin only)',
            'sitemap.feeds.header': '■ Feeds & data',
            'sitemap.feeds': [
                { name: 'RSS 2.0', href: './rss.xml', desc: 'Subscribe to new articles' },
                { name: 'articles.json', href: './articles.json', desc: 'Article index' }
            ],
            'sitemap.categories.header': '■ Categories',
            'sitemap.latest.header': '■ Latest articles',
            'sitemap.info.header': '■ Site info',
            'sitemap.info.name': 'Site',
            'sitemap.info.nameValue': 'kkkmkw97\'s Web Sanctuary',
            'sitemap.info.admin': 'Webmaster',
            'sitemap.info.adminValue': 'kkkmkw97',
            'sitemap.info.since': 'Opened',
            'sitemap.info.sinceValue': '2024.03.14',
            'sitemap.info.server': 'Server',
            'sitemap.info.serverValue': '{server}',
            'sitemap.info.langs': 'Languages',
            'sitemap.info.langsValue': 'English · 日本語 · 繁體中文',
            'sitemap.loading': 'Loading…',
            'sitemap.empty': 'Nothing yet.',
            'sitemap.error': 'Could not load the article index.',
            'sitemap.updated': 'Last updated: {date}',

            /* 404 */
            'notfound.sub': '† PAGE NOT FOUND †',
            'notfound.body': 'This page does not exist. The URL may be mistyped, or the page has moved.',
            'notfound.home': '← Home',
            'notfound.sitemap': 'Site Map',
            'notfound.suggestions': '✦ Looking for one of these? ✦',
            'notfound.suggestionsLinks': [
                { href: './articles.html', label: 'Articles' },
                { href: './contact.html', label: 'Guestbook' },
                { href: './rss.xml', label: 'RSS' },
                { href: './sitemap.html', label: 'Site Map' }
            ],

            /* Admin */
            'admin.header': '★ ADMIN STUDIO ★',
            'admin.sub': 'Write, import and manage articles',
            'admin.mode.checking': 'Checking backend…',
            'admin.mode.online': '● <b>Server mode</b> — /api is reachable. Publishing and management available.',
            'admin.mode.offline': '○ <b>Static mode</b> — no /api backend detected. Start the site with <code>python serve.py</code> to publish.',
            'admin.login.header': '■ Administrator login',
            'admin.login.user': 'Username',
            'admin.login.pass': 'Password',
            'admin.login.submit': 'Log in',
            'admin.login.error': 'Wrong username or password.',
            'admin.login.locked': 'Too many attempts. Try again in {seconds}s.',
            'admin.login.hint': 'Set or reset the password with <code>python serve.py --set-password</code>.',
            'admin.logout': 'Log out',
            'admin.welcome': 'Signed in as <b>{user}</b>',
            'admin.tabs.write': 'Write',
            'admin.tabs.import': 'Import',
            'admin.tabs.manage': 'Manage',
            'admin.tabs.guestbook': '◆ Guestbook',
            'admin.tabs.export': 'Export',
            'admin.write.header': 'Markdown article',
            'admin.write.new': '■ New article',
            'admin.write.edit': '■ Editing: {title}',
            'admin.f.id': 'ID (slug)',
            'admin.f.idHint': 'Lowercase letters, digits and dashes. Used in the URL.',
            'admin.f.title': 'Title *',
            'admin.f.category': 'Category *',
            'admin.f.tags': 'Tags',
            'admin.f.tagsHint': 'Comma separated',
            'admin.f.date': 'Date',
            'admin.f.summary': 'Summary',
            'admin.f.summaryHint': 'Shown on the home page. Empty = first 150 characters.',
            'admin.f.content': 'Markdown (LaTeX $…$ supported) *',
            'admin.f.preview': 'Live preview',
            'admin.f.previewPlaceholder': 'Type Markdown on the left to preview it here…',
            'admin.f.lang': '{lang} version',
            'admin.f.langHint': 'Optional — falls back to English when empty.',
            'admin.f.insertLink': 'Insert link to',
            'admin.f.insertLinkBtn': '+ Insert',
            'admin.f.insertLinkDone': 'Link to "{title}" inserted.',
            'admin.f.insertLinkPick': '— pick an article —',
            'admin.publish': 'Publish',
            'admin.update': 'Save changes',
            'admin.clear': 'New / clear form',
            'admin.publish.success': 'Published "{title}".',
            'admin.publish.error': 'Publishing failed: {error}',
            'admin.networkError': 'Network error — is the server running?',
            'admin.import.header': 'Import a Markdown file',
            'admin.import.file': 'File (.md)',
            'admin.import.hint': 'Front matter (title / date / category / tags / summary) is read automatically. Nothing is saved until you press Publish.',
            'admin.import.button': 'Read file',
            'admin.import.success': 'Loaded "{name}" into the form.',
            'admin.import.noFile': 'Choose a .md file first.',
            'admin.import.error': 'Could not read the file: {error}',
            'admin.manage.header': '■ Articles ({count})',
            'admin.manage.search': 'Search title / summary / category…',
            'admin.manage.all': 'All categories',
            'admin.manage.refresh': 'Refresh',
            'admin.manage.empty': 'No articles match.',
            'admin.manage.edit': 'Edit',
            'admin.manage.view': 'View',
            'admin.manage.delete': '× Delete',
            'admin.manage.confirmDelete': 'Delete "{title}" and its files?',
            'admin.manage.deleted': 'Article deleted.',
            'admin.manage.error': 'Request failed: {error}',
            'admin.manage.noSummary': '(no summary)',
            'admin.guestbook.header': '■ Guestbook moderation ({count})',
            'admin.guestbook.empty': 'No messages to moderate.',
            'admin.guestbook.delete': '× Delete',
            'admin.guestbook.confirmDelete': 'Delete this message?',
            'admin.guestbook.deleted': 'Message deleted.',
            'admin.export.header': 'Article index & feeds',
            'admin.export.text': 'articles.json (copy or download for backup):',
            'admin.export.download': 'Download articles.json',
            'admin.export.copy': 'Copy',
            'admin.export.copied': 'Copied to clipboard.',
            'admin.export.rss': 'Regenerate rss.xml',
            'admin.export.rssDone': 'rss.xml regenerated.',
            'admin.categories': ['Algorithms', 'Mathematics', 'Computer Science', 'Notes', 'Life'],
            'admin.langNames.en': 'English',
            'admin.langNames.ja': 'Japanese',
            'admin.langNames.zh-TW': 'Traditional Chinese',

            'server.apache': 'Apache HTTP Server',
            'server.python': 'Python',
            'server.static': 'Static (GitHub Pages)',

            'langName.en': 'English',
            'langName.ja': 'Japanese',
            'langName.zh-TW': 'Traditional Chinese'
        },

        /* ==================================================================== */
        /* 日本語                                                                  */
        /* ==================================================================== */
        ja: {
            'lang.label': '言語:',
            'nav.home': '[ HOME ]',
            'nav.articles': '[ ARTICLES ]',
            'nav.markdown': '[ MARKDOWN READER ]',
            'nav.about': '[ ABOUT ME ]',
            'nav.contact': '[ CONTACT ]',
            'nav.links': '[ LINKS ]',
            'nav.admin': '[ ADMIN STUDIO ]',

            'marquee.main': '★*ﾟ*☆*ﾟ*★ ようこそ kkkmkw97の個人電脳結界へ！Since 2024.03.14 ★ NOW主攻：離散数学＆アルゴリズム競技 ★ 解けない漸化式はない…☆ (*/ω＼*) ★*ﾟ*☆*ﾟ*★',
            'marquee.sub': '[SYSTEM NOTICE] {server} 托管中',

            'title.home': '†*:.｡. kkkmkw97の電脳結界 .｡.:*†',
            'title.articles': '†*:.｡. 記事ナビゲーター .｡.:*† kkkmkw97の日記',
            'title.article': '†*:.｡. kkkmkw97 日記リーダー .｡.:*†',
            'title.about': '†*:.｡. 自己紹介 .｡.:*† kkkmkw97の結界',
            'title.contact': '†*:.｡. 連絡掲示板 .｡.:*† kkkmkw97の結界',
            'title.links': '†*:.｡. リンク集 .｡.:*† kkkmkw97の結界',
            'title.sitemap': '†*:.｡. サイトマップ .｡.:*† kkkmkw97の結界',
            'title.404': '†*:.｡. 404 Not Found .｡.:*† kkkmkw97の結界',
            'title.admin': '†*:.｡. 管理室 .｡.:*† kkkmkw97の日記',

            'footer.quote': '† 闇と数学の境界線で待ってるよ。現実はただのバッドトリップ †',
            'footer.server': '✦ Internet Explorer 6.0 ・ 1024x768 推奨 • {server} で稼働中 ✦',
            'footer.copyright': 'Copyright (c) 2024–{year} kkkmkw97. All rights reserved.',
            'footer.sitemap': 'サイトマップ',
            'footer.links': 'リンク集',
            'footer.rss': 'RSS',
            'footer.contact': '掲示板',
            'footer.github': 'GitHub',
            'footer.admin': '管理室',

            'hero.eyebrow': '†*:.｡. kkkmkw97\'s Web Sanctuary .｡.:*†',
            'hero.title': '✞ kkkmkw97\'s Sanctuary ✞',
            'hero.sub': '── 離散数学 · アルゴリズム · C++ ──',

            'profile.header': '★ PROFILE ★',
            'profile.name': '名前',
            'profile.nameValue': 'kkkmkw97',
            'profile.role': '身分',
            'profile.roleValue': 'ソフトウェア工学科の学生',
            'profile.blood': '血液型',
            'profile.bloodValue': 'O型',
            'profile.focus': '専攻',
            'profile.focusValue': '離散数学 · 組合せ数学',
            'profile.motto': '好きな言葉',
            'profile.mottoValue': '広大で、神秘的で、愛すべきインターネットは、私の永遠の居場所だ。',

            'counter.header': '★ WEB COUNTER ★',
            'counter.since': 'SINCE 2024.03.14',
            'counter.kiriban': 'キリ番を踏んだら掲示板へ！',
            'counter.loading': '……',
            'counter.syncing': '>> カウンター同期中…',
            'counter.synced': '● サーバーカウンター (HIT #{count})',
            'counter.local': '○ ローカルカウンター (HIT #{count})',

            'bgm.header': '♪ BGM PLAYER (AUDIO & MIDI) ♪',
            'bgm.stopped': '[STOPPED] ♪ bgm/ フォルダから曲を選んでね ♪',
            'bgm.loading': '♪ bgm/ フォルダを読み込み中…',
            'bgm.empty': '♪ bgm/ フォルダは空です ♪',
            'bgm.select': '♪ 曲を選択 ♪',
            'bgm.loaded': '{count} 曲',
            'bgm.error': 'BGM 一覧にはローカルサーバー (python serve.py) が必要です',
            'bgm.loading': '[LOADING] ♪ {name} ♪',
            'bgm.ready': '[READY] ♪ {name} ♪',
            'bgm.readyMidi': '[READY MIDI] ♪ {name} ♪',
            'bgm.playing': '[PLAYING] ♪ {name} ♪',
            'bgm.playingMidi': '[PLAYING MIDI] ♪ {name} ♪',
            'bgm.paused': '[PAUSED] ♪ {name} ♪',
            'bgm.midiUnsupported': '[ERROR] MIDI シンセサイザーを読み込めませんでした (CDN に接続不可)',
            'bgm.loadFailed': '[ERROR] {name} を読み込めませんでした',
            'bgm.localLabel': 'ローカルの MP3/WAV/MIDI を選択：',
            'bgm.urlLabel': 'またはリモートの音声/MIDI URL を貼り付け：',
            'bgm.urlPlaceholder': 'https://.../music.mid',
            'bgm.load': '読み込む',
            'bgm.enterUrl': '有効な音声または MIDI の URL を入力してください！',
            'bgm.youtubeLoading': 'YouTube プレイヤーを読み込み中…',
            'bgm.youtubeAutoplayBlocked': 'ブラウザが自動再生をブロックしました — PLAY を押して再生してください。',
            'bgm.youtubeError': 'YouTube 再生エラー ({code})。',
            'bgm.youtubeUnavailable': 'YouTube プレイヤーを読み込めませんでした (CDN に接続不可?)。',
            'bgm.youtubeNoId': 'YouTube プレイリスト ID がありません — bgm/playlist.json の playlistId を設定してください。',
            'bgm.localNeedsServer': 'ローカル曲にはローカルサーバー (python serve.py) が必要です',
            'bgm.parseFailed': 'MIDI ファイルを解析できませんでした: {error}',

            'badges.header': '✦ 88x31 BADGES ✦',

            'fortune.header': '★ 今日の運勢 ★',
            'fortune.calculating': '計算中…',
            'fortune.list': [
                { rank: '大吉', color: '#ff3385', advice: '行列累乗の閃きが降りてくる日' },
                { rank: '中吉', color: '#ff8ad6', advice: '漸化式が解ける。先にコーヒーを淹れよう' },
                { rank: '小吉', color: '#b266ff', advice: '一つ定理を証明するのに良い日' },
                { rank: '吉', color: '#7dffbf', advice: 'コードがすんなり進む予感' },
                { rank: '末吉', color: '#ffff00', advice: 'デバッグに時間がかかるかも' },
                { rank: '凶', color: '#ff6666', advice: '今日は早めに寝よう。無理しないで' }
            ],

            'linkpolicy.header': '✦ LINK POLICY ✦',
            'linkpolicy.text': '当サイトはリンクフリーです。報告不要でどのページへも自由にリンクOK。バナーは 88x31。',
            'linkpolicy.goto': '→ リンク集へ',

            'news.header': '★ NEWS & UPDATES ★ 更新情報',

            'filter.all': '★ 全部 ({count})',
            'filter.searchPlaceholder': '記事を検索…',
            'filter.noResults': '条件に一致する記事はありません。',
            'filter.reset': 'リセット',
            'post.readMore': '[ 続きを読む >> ]',
            'post.date': '日付: {date}',
            'post.entryNo': '† Entry #{n} †',
            'post.loading': '記事を召喚中…',
            'post.loadError': '記事索引 (articles.json) を読み込めませんでした。',
            'post.empty': 'まだ記事はありません。',
            'post.noSummary': '（要約なし）',

            'articles.title': '★ Articles Navigator [記事一覧] ★',
            'articles.desc': '結界の全記事を年別・カテゴリ別に ✦',
            'articles.statsTitle': 'ARCHIVE STATISTICS',
            'articles.stats': '全 <b>{total}</b> 記事 · {cats}',
            'articles.statCat': '{cat}: {n}',
            'articles.year': '{year} 年 ({count})',
            'articles.unknownYear': '年不明',

            'reader.loading': '記事を読み込み中…',
            'reader.notFoundTitle': '記事が見つかりません',
            'reader.notFoundBody': '読み込めませんでした: {path}',
            'reader.backHome': '← ホームへ戻る',
            'reader.older': '← 前の記事',
            'reader.newer': '次の記事 →',
            'reader.olderEmpty': 'これが一番古い記事です',
            'reader.newerEmpty': 'これが最新の記事です',
            'reader.related': '✦ 関連記事 ✦',
            'reader.listTitle': '★ 全記事一覧 ★',
            'reader.untitled': '無題',
            'reader.uncategorized': '未分類',
            'reader.fallbackNotice': 'この記事の{lang}版はまだありません。英語の原文を表示しています。',

            'about.eyebrow': '† PROFILE & SPECIFICATION †',
            'about.avatarLabel': 'kkkmkw97 (Avatar)',
            'about.avatarRole': '管理人',
            'about.title': '★ 管理人自己紹介 (ABOUT THE MASTER) ★',
            'about.quote': '「どんな負の数も、ひっくり返して1を足せば救われる。」',
            'about.profile.header': '■ プロフィール',
            'about.profile.handle': 'ハンドルネーム',
            'about.profile.handleValue': 'kkkmkw97',
            'about.profile.role': '身分 / 属性',
            'about.profile.roleValue': 'ソフトウェア工学科の学生（理系オタク）',
            'about.profile.blood': '血液型 / 星座',
            'about.profile.bloodValue': 'O型 / 乙女座 ♍',
            'about.profile.age': '年齢',
            'about.profile.ageValue': '永遠の17歳',
            'about.desktop.header': '■ 私のデスク',
            'about.desktop.text': 'シールだらけのスタンド上の ThinkPad、外付けキーボードと使い込んだマウスパッド、読みかけの専門書の山、そして夜遅くの問題演習に欠かせない温かいライト。',
            'about.profile.focus': '研究専攻',
            'about.profile.focusValue': '離散数学、組合せ数学、線形漸化式、計算量理論、C++20',
            'about.profile.motto': '好きな言葉',
            'about.profile.mottoValue': '「広大で、神秘的で、愛すべきインターネットは、私の永遠の居場所だ。」',
            'about.profile.location': '生息地',
            'about.profile.locationValue': '電脳空間の境界線 / 深夜の端末エミュレータ',
            'about.history.header': '■ サイトの沿革',
            'about.history': [
                { date: '2024.03.14', text: '円周率の日に、シンプルなオプションメニューだけを携えて結界が開かれる。デザインは2008年——管理人が生まれた年のものを拝借した。' },
                { date: '2024.06.01', text: 'サイドバーに訪問カウンターが現れる。誰も来ていないのに、表示は1,337だった。' },
                { date: '2025.03.14', text: '最初の数学ノート：母関数と行列累乗。午前2時以降に書かれ、昼間に校正されたことはない。' },
                { date: '2025.11.20', text: '午前3時14分、BGMプレイヤーがひとりでに鳴り始める。それ以来、止まったことがない。' },
                { date: '2026.03.14', text: 'C++メモリ管理の記事を公開。管理人は「スマートポインタは最初からそこにあった」と主張している。' },
                { date: '2026.12.30', text: 'kkkmkw97.github.io として再構築。英語を標準に、日本語と繁體中文を並べる。2024年のオプションメニューは、今もどこかにいる。' }
            ],
            'about.link.header': '■ リンク規約＆バナー',
            'about.link.freeTitle': 'リンクについて',
            'about.link.freeText': '当サイトは完全リンクフリーです。どのページへも事前・事後の連絡なしにリンクして構いません。相互リンク大歓迎 — 掲示板へどうぞ。',
            'about.link.bannerTitle': '88x31 バッジ',
            'about.link.bannerNote': '定番 88x31 GIF コレクションからランダム表示 — 本サイトの badges/ フォルダにあります。',
            'about.link.disclaimerTitle': '免責事項',
            'about.link.disclaimerText': '数式とコードの正確性には細心の注意を払っていますが、バグや誤答の責任は負いかねます。無断転載を禁じます。',

            'contact.title': '★ 連絡掲示板 ★',
            'contact.quote': '「辺境の電脳結界へようこそ。キリ番報告・相互リンク・数学相談、何でもどうぞ。」',
            'contact.master.header': '★ 管理人連絡先 ★',
            'contact.github': 'GitHub',
            'contact.kiriban': 'キリ番',
            'contact.kiribanText': 'キリ番を踏んだらここで報告してね！',
            'contact.mutual.header': '✦ 相互リンクについて ✦',
            'contact.mutual.text': '当サイトは完全リンクフリーです。相互リンク大歓迎 — 下のバナーをお持ち帰りください。',
            'contact.bannerNote': 'バナーサイズ: 88x31 · 直リンク可',
            'contact.updates.header': '✦ 最新記事 ✦',
            'gb.title': '◆ ゲストブック',
            'gb.name': '名前',
            'gb.namePlaceholder': '匿名',
            'gb.mood': '気分',
            'gb.moods': [
                { value: '(*/ω＼*)', label: '(*/ω＼*) 照れ' },
                { value: '(｡♥‿♥｡)', label: '(｡♥‿♥｡) 好き' },
                { value: '(✿◠‿◠)', label: '(✿◠‿◠) 嬉しい' },
                { value: '(；一_一)', label: '(；一_一) 思案' },
                { value: '(╯°□°）╯', label: '(╯°□°）╯ 驚き' },
                { value: '(´；ω；`)', label: '(´；ω；`) 感動' }
            ],
            'gb.body': '書き込み',
            'gb.bodyPlaceholder': 'こんにちは！メッセージや数学の質問、相互リンク申請など自由に…',
            'gb.submit': '◆ 書き込む',
            'gb.loading': '掲示板を読み込み中…',
            'gb.empty': 'まだ書き込みがありません。最初の一人になろう！',
            'gb.submitted': '書き込みました！来てくれてありがとう！',
            'gb.errorEmpty': 'メッセージを入力してください。',
            'gb.errorSubmit': '書き込めませんでした: {error}',
            'gb.unavailableTitle': '掲示板にはローカルサーバーが必要です',
            'gb.unavailableBody': '現在は静的サイト（例: GitHub Pages）を表示しています。python serve.py で起動すると書き込めます。',

            'links.title': '★ リンク集 ★',
            'links.desc': '管理人おすすめリンク＆相互リンク ✦',
            'links.banner.header': '★ 88x31 BADGES ★',
            'links.banner.text': '定番 88x31 GIF コレクションからランダム表示',
            'links.policy.header': '✦ リンク規約 ✦',
            'links.policy.free': '完全リンクフリー',
            'links.policy.freeText': '事前・事後の連絡不要。どのページへも自由にリンクしてください。',
            'links.policy.mutual': '相互リンク希望の方は掲示板へ。',
            'links.policy.note': '直リンク可 · 88x31 推奨',
            'links.contact.header': '✦ 管理人 ✦',
            'links.section.math': '■ 数学＆競技プログラミング',
            'links.section.touhou': '■ 東方＆二次創作',
            'links.section.web': '■ Web 1.0 遺産',
            'links.section.mutual': '■ 相互リンク',
            'links.mutualEmpty': 'まだ相互リンクのお相手はいません…あなたのサイトをここに掲載しませんか？',
            'links.mutualCTA': '→ 掲示板へ',
            'links.items': [
                { section: 'math', name: 'AtCoder', url: 'https://atcoder.jp/', desc: '日本の競技プログラミングコンテスト' },
                { section: 'math', name: 'Codeforces', url: 'https://codeforces.com/', desc: '国際アルゴリズムコンテスト' },
                { section: 'math', name: 'OEIS', url: 'https://oeis.org/', desc: '整数数列の百科事典' },
                { section: 'math', name: '母関数 - Wikipedia', url: 'https://en.wikipedia.org/wiki/Generating_function', desc: '母関数入門' },
                { section: 'touhou', name: 'Touhou Project 公式', url: 'https://touhou-project.news/', desc: 'ZUN の東方Project' },
                { section: 'touhou', name: 'pixiv', url: 'https://www.pixiv.net/', desc: 'イラスト・マンガ投稿コミュニティ' },
                { section: 'touhou', name: 'VGMdb', url: 'https://vgmdb.net/', desc: 'ゲーム音楽・同人音楽データベース' },
                { section: 'web', name: 'Neocities', url: 'https://neocities.org/', desc: 'レトロ個人サイトのホスティング' },
                { section: 'web', name: 'Internet Archive', url: 'https://archive.org/', desc: 'インターネットアーカイブ' },
                { section: 'web', name: '88x31 GIF collection', url: 'https://cyber.dabamos.de/88x31/', desc: 'レトロバッジコレクション' }
            ],

            'sitemap.title': '★ サイトマップ ★',
            'sitemap.desc': 'この電脳結界の全ページ ✦',
            'sitemap.main.header': '■ メインページ',
            'sitemap.feeds.header': '■ フィード＆データ',
            'sitemap.feeds': [
                { name: 'RSS 2.0', href: './rss.xml', desc: '新着記事を購読' },
                { name: 'articles.json', href: './articles.json', desc: '記事索引' }
            ],
            'sitemap.categories.header': '■ カテゴリ',
            'sitemap.latest.header': '■ 最新記事',
            'sitemap.info.header': '■ サイト情報',
            'sitemap.info.name': 'サイト名',
            'sitemap.info.nameValue': 'kkkmkw97 の Web Sanctuary',
            'sitemap.info.admin': '管理人',
            'sitemap.info.adminValue': 'kkkmkw97',
            'sitemap.info.since': '開設日',
            'sitemap.info.sinceValue': '2024.03.14',
            'sitemap.info.server': 'サーバー',
            'sitemap.info.serverValue': '{server}',
            'sitemap.info.langs': '言語',
            'sitemap.info.langsValue': 'English · 日本語 · 繁體中文',
            'sitemap.loading': '読み込み中…',
            'sitemap.empty': 'まだありません。',
            'sitemap.error': '記事索引を読み込めませんでした。',
            'sitemap.updated': '最終更新: {date}',
            'sitemap.mainDesc.home': '最新記事、カテゴリ絞り込み、BGM プレイヤー、カウンター',
            'sitemap.mainDesc.articles': '全記事を年別・カテゴリ別に',
            'sitemap.mainDesc.reader': 'Markdown 記事リーダー',
            'sitemap.mainDesc.about': '管理人のプロフィールと沿革',
            'sitemap.mainDesc.contact': '連絡先とゲストブック',
            'sitemap.mainDesc.links': 'おすすめリンクと相互リンク',
            'sitemap.mainDesc.admin': '記事管理（管理者のみ）',

            'notfound.sub': '† PAGE NOT FOUND †',
            'notfound.body': 'このページは存在しません。URL の入力ミスか、ページが移動した可能性があります。',
            'notfound.home': '← ホームへ',
            'notfound.sitemap': 'サイトマップ',
            'notfound.suggestions': '✦ これを探していますか？ ✦',
            'notfound.suggestionsLinks': [
                { href: './articles.html', label: '記事一覧' },
                { href: './contact.html', label: '掲示板' },
                { href: './rss.xml', label: 'RSS' },
                { href: './sitemap.html', label: 'サイトマップ' }
            ],

            'admin.header': '★ 管理室 ★',
            'admin.sub': '記事の執筆・インポート・管理',
            'admin.mode.checking': 'バックエンドを確認中…',
            'admin.mode.online': '● <b>サーバーモード</b> — /api に接続できました。公開・管理が可能です。',
            'admin.mode.offline': '○ <b>静的モード</b> — /api バックエンドが見つかりません。<code>python serve.py</code> で起動してください。',
            'admin.login.header': '■ 管理者ログイン',
            'admin.login.user': 'ユーザー名',
            'admin.login.pass': 'パスワード',
            'admin.login.submit': 'ログイン',
            'admin.login.error': 'ユーザー名またはパスワードが違います。',
            'admin.login.locked': '試行回数が多すぎます。{seconds} 秒後にやり直してください。',
            'admin.login.hint': 'パスワードの設定・リセットは <code>python serve.py --set-password</code>。',
            'admin.logout': 'ログアウト',
            'admin.welcome': '<b>{user}</b> としてサインイン中',
            'admin.tabs.write': '執筆',
            'admin.tabs.import': 'インポート',
            'admin.tabs.manage': '管理',
            'admin.tabs.guestbook': '◆ 掲示板',
            'admin.tabs.export': 'エクスポート',
            'admin.write.header': 'Markdown 記事',
            'admin.write.new': '■ 新しい記事',
            'admin.write.edit': '■ 編集中: {title}',
            'admin.f.id': 'ID (スラッグ)',
            'admin.f.idHint': '小文字英数字とハイフン。URL に使われます。',
            'admin.f.title': 'タイトル *',
            'admin.f.category': 'カテゴリ *',
            'admin.f.tags': 'タグ',
            'admin.f.tagsHint': 'カンマ区切り',
            'admin.f.date': '日付',
            'admin.f.summary': '要約',
            'admin.f.summaryHint': 'ホームに表示されます。空欄なら先頭150文字。',
            'admin.f.content': 'Markdown (LaTeX $…$ 対応) *',
            'admin.f.preview': 'ライブプレビュー',
            'admin.f.previewPlaceholder': '左に Markdown を入力するとここにプレビューされます…',
            'admin.f.lang': '{lang}版',
            'admin.f.langHint': '任意 — 空欄なら英語版を表示。',
            'admin.f.insertLink': 'リンクを挿入',
            'admin.f.insertLinkBtn': '+ 挿入',
            'admin.f.insertLinkDone': '「{title}」へのリンクを挿入しました。',
            'admin.f.insertLinkPick': '— 記事を選択 —',
            'admin.publish': '公開',
            'admin.update': '変更を保存',
            'admin.clear': '新規 / フォームをクリア',
            'admin.publish.success': '「{title}」を公開しました。',
            'admin.publish.error': '公開に失敗: {error}',
            'admin.networkError': 'ネットワークエラー — サーバーは起動していますか？',
            'admin.import.header': 'Markdown ファイルをインポート',
            'admin.import.file': 'ファイル (.md)',
            'admin.import.hint': 'フロントマター (title / date / category / tags / summary) を自動読み込みします。公開を押すまで保存されません。',
            'admin.import.button': 'ファイルを読む',
            'admin.import.success': '「{name}」をフォームに読み込みました。',
            'admin.import.noFile': '先に .md ファイルを選んでください。',
            'admin.import.error': 'ファイルを読めませんでした: {error}',
            'admin.manage.header': '■ 記事 ({count})',
            'admin.manage.search': 'タイトル / 要約 / カテゴリで検索…',
            'admin.manage.all': '全カテゴリ',
            'admin.manage.refresh': '更新',
            'admin.manage.empty': '該当する記事はありません。',
            'admin.manage.edit': '編集',
            'admin.manage.view': '表示',
            'admin.manage.delete': '× 削除',
            'admin.manage.confirmDelete': '「{title}」とそのファイルを削除しますか？',
            'admin.manage.deleted': '記事を削除しました。',
            'admin.manage.error': 'リクエスト失敗: {error}',
            'admin.manage.noSummary': '（要約なし）',
            'admin.guestbook.header': '■ 掲示板の管理 ({count})',
            'admin.guestbook.empty': '管理対象のメッセージはありません。',
            'admin.guestbook.delete': '× 削除',
            'admin.guestbook.confirmDelete': 'このメッセージを削除しますか？',
            'admin.guestbook.deleted': 'メッセージを削除しました。',
            'admin.export.header': '記事索引＆フィード',
            'admin.export.text': 'articles.json (バックアップ用にコピーまたはダウンロード):',
            'admin.export.download': 'articles.json をダウンロード',
            'admin.export.copy': 'コピー',
            'admin.export.copied': 'クリップボードにコピーしました。',
            'admin.export.rss': 'rss.xml を再生成',
            'admin.export.rssDone': 'rss.xml を再生成しました。',
            'admin.categories': ['アルゴリズム', '数学', 'コンピュータ', 'ノート', '日常'],
            'admin.langNames.en': '英語',
            'admin.langNames.ja': '日本語',
            'admin.langNames.zh-TW': '繁體字中国語',

            'server.apache': 'Apache HTTP Server',
            'server.python': 'Python',
            'server.static': '静的 (GitHub Pages)',

            'langName.en': '英語',
            'langName.ja': '日本語',
            'langName.zh-TW': '繁體字中国語'
        },

        /* ==================================================================== */
        /* 繁體中文                                                                */
        /* ==================================================================== */
        'zh-TW': {
            'lang.label': '語言:',
            'nav.home': '[ HOME ]',
            'nav.articles': '[ ARTICLES ]',
            'nav.markdown': '[ MARKDOWN READER ]',
            'nav.about': '[ ABOUT ME ]',
            'nav.contact': '[ CONTACT ]',
            'nav.links': '[ LINKS ]',
            'nav.admin': '[ ADMIN STUDIO ]',

            'marquee.main': '★*ﾟ*☆*ﾟ*★ 歡迎來到 kkkmkw97的個人電腦結界！Since 2024.03.14 ★ NOW主攻：離散數學＆演算法競賽 ★ 沒有解不開的遞迴式…☆ (*/ω＼*) ★*ﾟ*☆*ﾟ*★',
            'marquee.sub': '[SYSTEM NOTICE] {server} 托管中',

            'title.home': '†*:.｡. kkkmkw97的電腦結界 .｡.:*†',
            'title.articles': '†*:.｡. 文章導引 .｡.:*† kkkmkw97的日記',
            'title.article': '†*:.｡. kkkmkw97 日記閱讀器 .｡.:*†',
            'title.about': '†*:.｡. 自己紹介 .｡.:*† kkkmkw97的結界',
            'title.contact': '†*:.｡. 連絡板 .｡.:*† kkkmkw97的結界',
            'title.links': '†*:.｡. 連結集 .｡.:*† kkkmkw97的結界',
            'title.sitemap': '†*:.｡. 網站地圖 .｡.:*† kkkmkw97的結界',
            'title.404': '†*:.｡. 404 Not Found .｡.:*† kkkmkw97的結界',
            'title.admin': '†*:.｡. 管理室 .｡.:*† kkkmkw97的日記',

            'footer.quote': '† 在黑暗與數學的交界線上等著你。現實不過是一場壞旅程 †',
            'footer.server': '✦ 建議使用 Internet Explorer 6.0 ・ 1024x768 • 由 {server} 托管 ✦',
            'footer.copyright': 'Copyright (c) 2024–{year} kkkmkw97. All rights reserved.',
            'footer.sitemap': '網站地圖',
            'footer.links': '連結集',
            'footer.rss': 'RSS',
            'footer.contact': '連絡板',
            'footer.github': 'GitHub',
            'footer.admin': '管理室',

            'hero.eyebrow': '†*:.｡. kkkmkw97\'s Web Sanctuary .｡.:*†',
            'hero.title': '✞ kkkmkw97\'s Sanctuary ✞',
            'hero.sub': '── 離散數學 · 演算法 · C++ ──',

            'profile.header': '★ PROFILE ★',
            'profile.name': '名稱',
            'profile.nameValue': 'kkkmkw97',
            'profile.role': '身分',
            'profile.roleValue': '軟體工程系學生',
            'profile.blood': '血型',
            'profile.bloodValue': 'O型',
            'profile.focus': '專攻',
            'profile.focusValue': '離散數學 · 組合數學',
            'profile.motto': '座右銘',
            'profile.mottoValue': '寬廣、神秘又可愛的網際網路，是我永遠的家。',

            'counter.header': '★ WEB COUNTER ★',
            'counter.since': 'SINCE 2024.03.14',
            'counter.kiriban': '踩到整數番請到連絡板留言！',
            'counter.loading': '……',
            'counter.syncing': '>> 正在同步計數器…',
            'counter.synced': '● 伺服器計數器 (HIT #{count})',
            'counter.local': '○ 本機計數器 (HIT #{count})',

            'bgm.header': '♪ BGM PLAYER (音訊與 MIDI) ♪',
            'bgm.stopped': '[STOPPED] ♪ 請從 bgm/ 資料夾選擇曲目 ♪',
            'bgm.loading': '♪ 正在讀取 bgm/ 資料夾…',
            'bgm.empty': '♪ bgm/ 資料夾是空的 ♪',
            'bgm.select': '♪ 選擇曲目 ♪',
            'bgm.loaded': '共 {count} 首曲目',
            'bgm.error': 'BGM 清單需要本機伺服器 (python serve.py)',
            'bgm.loading': '[LOADING] ♪ {name} ♪',
            'bgm.ready': '[READY] ♪ {name} ♪',
            'bgm.readyMidi': '[READY MIDI] ♪ {name} ♪',
            'bgm.playing': '[PLAYING] ♪ {name} ♪',
            'bgm.playingMidi': '[PLAYING MIDI] ♪ {name} ♪',
            'bgm.paused': '[PAUSED] ♪ {name} ♪',
            'bgm.midiUnsupported': '[ERROR] MIDI 合成器未載入 (無法連線 CDN)',
            'bgm.loadFailed': '[ERROR] 無法載入 {name}',
            'bgm.localLabel': '選擇本機 MP3/WAV/MIDI：',
            'bgm.urlLabel': '或貼上遠端音訊/MIDI URL：',
            'bgm.urlPlaceholder': 'https://.../music.mid',
            'bgm.load': '載入',
            'bgm.enterUrl': '請先輸入音訊或 MIDI 的有效 URL！',
            'bgm.youtubeLoading': '正在載入 YouTube 播放器…',
            'bgm.youtubeAutoplayBlocked': '瀏覽器封鎖了自動播放 — 請按 PLAY 開始播放。',
            'bgm.youtubeError': 'YouTube 播放錯誤 ({code})。',
            'bgm.youtubeUnavailable': '無法載入 YouTube 播放器 (無法連線 CDN?)。',
            'bgm.youtubeNoId': '缺少 YouTube 播放清單 ID — 請在 bgm/playlist.json 設定 playlistId。',
            'bgm.localNeedsServer': '本機曲目需要本機伺服器 (python serve.py)',
            'bgm.parseFailed': '無法解析 MIDI 檔案: {error}',

            'badges.header': '✦ 88x31 BADGES ✦',

            'fortune.header': '★ 今日運勢 ★',
            'fortune.calculating': '計算中…',
            'fortune.list': [
                { rank: '大吉', color: '#ff3385', advice: '矩陣快速冪的靈感會降臨的一天' },
                { rank: '中吉', color: '#ff8ad6', advice: '遞迴式解得開，先沖杯咖啡吧' },
                { rank: '小吉', color: '#b266ff', advice: '適合證明一條定理的好日子' },
                { rank: '吉', color: '#7dffbf', advice: '程式碼會意外順利' },
                { rank: '末吉', color: '#ffff00', advice: '除錯可能比預期花時間' },
                { rank: '凶', color: '#ff6666', advice: '今天早點睡，別勉強' }
            ],

            'linkpolicy.header': '✦ LINK POLICY ✦',
            'linkpolicy.text': '本站完全自由連結，无需告知，任何頁面都可以隨意連結。橫幅：88x31。',
            'linkpolicy.goto': '→ 前往連結集',

            'news.header': '★ NEWS & UPDATES ★ 更新情報',

            'filter.all': '★ 全部 ({count})',
            'filter.searchPlaceholder': '搜尋文章…',
            'filter.noResults': '沒有符合條件的文章。',
            'filter.reset': '重設',
            'post.readMore': '[ 閱讀全文 >> ]',
            'post.date': '日期: {date}',
            'post.entryNo': '† Entry #{n} †',
            'post.loading': '正在召喚文章…',
            'post.loadError': '無法讀取文章索引 (articles.json)。',
            'post.empty': '目前還沒有文章。',
            'post.noSummary': '（無摘要）',

            'articles.title': '★ Articles Navigator [文章引導] ★',
            'articles.desc': '結界的全部文章，依年份與分類 ✦',
            'articles.statsTitle': 'ARCHIVE STATISTICS',
            'articles.stats': '共 <b>{total}</b> 篇 · {cats}',
            'articles.statCat': '{cat}: {n} 篇',
            'articles.year': '{year} 年 ({count})',
            'articles.unknownYear': '年份未知',

            'reader.loading': '正在載入文章…',
            'reader.notFoundTitle': '找不到文章',
            'reader.notFoundBody': '無法讀取: {path}',
            'reader.backHome': '← 返回首頁',
            'reader.older': '← 較舊',
            'reader.newer': '較新 →',
            'reader.olderEmpty': '這是最舊的一篇',
            'reader.newerEmpty': '這是最新的一篇',
            'reader.related': '✦ 相關文章 ✦',
            'reader.listTitle': '★ 全部文章 ★',
            'reader.untitled': '未命名',
            'reader.uncategorized': '未分類',
            'reader.fallbackNotice': '這篇文章尚無{lang}版，目前顯示英文原文。',

            'about.eyebrow': '† PROFILE & SPECIFICATION †',
            'about.avatarLabel': 'kkkmkw97 (Avatar)',
            'about.avatarRole': '管理人',
            'about.title': '★ 管理人自己紹介 (ABOUT THE MASTER) ★',
            'about.quote': '「任何負數，反轉後加一就能得救。」',
            'about.profile.header': '■ 基本資料',
            'about.profile.handle': '名號',
            'about.profile.handleValue': 'kkkmkw97',
            'about.profile.role': '身分 / 屬性',
            'about.profile.roleValue': '軟體工程系學生（理系宅）',
            'about.profile.blood': '血型 / 星座',
            'about.profile.bloodValue': 'O型 / 處女座 ♍',
            'about.profile.age': '年齡',
            'about.profile.ageValue': '永遠的十七歲',
            'about.desktop.header': '■ 我的桌面',
            'about.desktop.text': '貼滿貼紙、架高的 ThinkPad，外接鍵盤和用慣的滑鼠墊，一疊等著翻閱的課本，以及深夜解題必備的暖色檯燈。',
            'about.profile.focus': '研究專攻',
            'about.profile.focusValue': '離散數學、組合數學、線性遞迴、計算量理論、C++20',
            'about.profile.motto': '喜歡的話',
            'about.profile.mottoValue': '「寬廣、神秘又可愛的網際網路，是我永遠的家。」',
            'about.profile.location': '出沒地',
            'about.profile.locationValue': '電腦空間的交界線 / 深夜的終端機模擬器',
            'about.history.header': '■ 網站沿革',
            'about.history': [
                { date: '2024.03.14', text: '圓周率日，結界開啟，只有一個簡單的選單。設計是從2008年——站長出生的那一年——借來的。' },
                { date: '2024.06.01', text: '側欄出現了訪客計數器。還沒有任何人來過，數字卻已經是1,337。' },
                { date: '2025.03.14', text: '第一篇數學筆記：生成函數與矩陣快速冪。凌晨兩點後寫成，從未在白天校對過。' },
                { date: '2025.11.20', text: '凌晨3點14分，BGM 播放器自己響了起來。從那之後就沒有停過。' },
                { date: '2026.03.14', text: '發表 C++ 記憶體管理文章。站長堅稱那些智慧指標本來就在那裡。' },
                { date: '2026.12.30', text: '以 kkkmkw97.github.io 重新打造：英文為主，旁邊配上日文與繁體中文。2024年的那個選單，如今仍在某處。' }
            ],
            'about.link.header': '■ 連結規約＆橫幅',
            'about.link.freeTitle': '關於連結',
            'about.link.freeText': '本站完全自由連結。任何頁面都不需事先或事後告知即可連結。歡迎互相連結 — 請到連絡板留言。',
            'about.link.bannerTitle': '88x31 徽章',
            'about.link.bannerNote': '從經典 88x31 GIF 合集隨機挑選 — 皆放在本站的 badges/ 資料夾。',
            'about.link.disclaimerTitle': '免責聲明',
            'about.link.disclaimerText': '公式與程式碼皆經過仔細確認，但不對錯誤或誤答負責。禁止未經許可轉載。',

            'contact.title': '★ 連絡板 ★',
            'contact.quote': '「歡迎來到邊境的電腦結界。整數番回報、互惠連結、數學問題，什麼都可以。」',
            'contact.master.header': '★ 站長聯絡方式 ★',
            'contact.github': 'GitHub',
            'contact.kiriban': '整數番',
            'contact.kiribanText': '踩到整數番請在這裡留言！',
            'contact.mutual.header': '✦ 關於互惠連結 ✦',
            'contact.mutual.text': '本站完全自由連結。歡迎互惠連結 — 請取用下方橫幅。',
            'contact.bannerNote': '橫幅尺寸: 88x31 · 允許直接連結',
            'contact.updates.header': '✦ 最新文章 ✦',
            'gb.title': '◆ 留言板',
            'gb.name': '名稱',
            'gb.namePlaceholder': '匿名訪客',
            'gb.mood': '心情',
            'gb.moods': [
                { value: '(*/ω＼*)', label: '(*/ω＼*) 害羞' },
                { value: '(｡♥‿♥｡)', label: '(｡♥‿♥｡) 喜歡' },
                { value: '(✿◠‿◠)', label: '(✿◠‿◠) 開心' },
                { value: '(；一_一)', label: '(；一_一) 沉思' },
                { value: '(╯°□°）╯', label: '(╯°□°）╯ 驚訝' },
                { value: '(´；ω；`)', label: '(´；ω；`) 感動' }
            ],
            'gb.body': '留言',
            'gb.bodyPlaceholder': '你好！歡迎留下任何話語、數學問題或互惠連結申請…',
            'gb.submit': '◆ 送出留言',
            'gb.loading': '正在載入留言板…',
            'gb.empty': '還沒有留言，成為第一位訪客吧！',
            'gb.submitted': '留言送出成功！謝謝你的到訪！',
            'gb.errorEmpty': '請輸入留言內容。',
            'gb.errorSubmit': '送出失敗: {error}',
            'gb.unavailableTitle': '留言板需要本機伺服器',
            'gb.unavailableBody': '你正在瀏覽靜態網站（例如 GitHub Pages）。以 python serve.py 啟動後即可留言。',

            'links.title': '★ 連結集 ★',
            'links.desc': '站長推薦連結＆互惠連結 ✦',
            'links.banner.header': '★ 88x31 BADGES ★',
            'links.banner.text': '從經典 88x31 GIF 合集隨機挑選',
            'links.policy.header': '✦ 連結規約 ✦',
            'links.policy.free': '完全自由連結',
            'links.policy.freeText': '不需事先或事後告知。任何頁面都可以自由連結。',
            'links.policy.mutual': '想互惠連結請到連絡板。',
            'links.policy.note': '允許直接連結 · 建議 88x31',
            'links.contact.header': '✦ 站長 ✦',
            'links.section.math': '■ 數學＆程式設計競賽',
            'links.section.touhou': '■ 東方＆二次創作',
            'links.section.web': '■ Web 1.0 遺產',
            'links.section.mutual': '■ 互惠連結',
            'links.mutualEmpty': '還沒有互惠連結的夥伴…要不要把你的網站放在這裡？',
            'links.mutualCTA': '→ 前往連絡板',
            'links.items': [
                { section: 'math', name: 'AtCoder', url: 'https://atcoder.jp/', desc: '日本的程式設計競賽平台' },
                { section: 'math', name: 'Codeforces', url: 'https://codeforces.com/', desc: '國際演算法競賽' },
                { section: 'math', name: 'OEIS', url: 'https://oeis.org/', desc: '整數數列大全' },
                { section: 'math', name: '生成函數 - 維基百科', url: 'https://en.wikipedia.org/wiki/Generating_function', desc: '生成函數入門' },
                { section: 'touhou', name: 'Touhou Project 公式', url: 'https://touhou-project.news/', desc: 'ZUN 的東方Project' },
                { section: 'touhou', name: 'pixiv', url: 'https://www.pixiv.net/', desc: '插畫與漫畫創作社群' },
                { section: 'touhou', name: 'VGMdb', url: 'https://vgmdb.net/', desc: '遊戲音樂與同人音樂資料庫' },
                { section: 'web', name: 'Neocities', url: 'https://neocities.org/', desc: '復古個人網站托管' },
                { section: 'web', name: 'Internet Archive', url: 'https://archive.org/', desc: '網路時光機' },
                { section: 'web', name: '88x31 GIF collection', url: 'https://cyber.dabamos.de/88x31/', desc: '復古徽章集' }
            ],

            'sitemap.title': '★ 網站地圖 ★',
            'sitemap.desc': '這座電腦結界的所有頁面 ✦',
            'sitemap.main.header': '■ 主要頁面',
            'sitemap.feeds.header': '■ 訂閱＆資料',
            'sitemap.feeds': [
                { name: 'RSS 2.0', href: './rss.xml', desc: '訂閱最新文章' },
                { name: 'articles.json', href: './articles.json', desc: '文章索引' }
            ],
            'sitemap.categories.header': '■ 分類',
            'sitemap.latest.header': '■ 最新文章',
            'sitemap.info.header': '■ 網站資訊',
            'sitemap.info.name': '網站名稱',
            'sitemap.info.nameValue': 'kkkmkw97 的 Web Sanctuary',
            'sitemap.info.admin': '站長',
            'sitemap.info.adminValue': 'kkkmkw97',
            'sitemap.info.since': '開站日',
            'sitemap.info.sinceValue': '2024.03.14',
            'sitemap.info.server': '伺服器',
            'sitemap.info.serverValue': '{server}',
            'sitemap.info.langs': '語言',
            'sitemap.info.langsValue': 'English · 日本語 · 繁體中文',
            'sitemap.loading': '載入中…',
            'sitemap.empty': '目前沒有內容。',
            'sitemap.error': '無法讀取文章索引。',
            'sitemap.updated': '最後更新: {date}',
            'sitemap.mainDesc.home': '最新文章、分類篩選、BGM 播放器、計數器',
            'sitemap.mainDesc.articles': '所有文章依年份與分類排列',
            'sitemap.mainDesc.reader': 'Markdown 文章閱讀器',
            'sitemap.mainDesc.about': '站長簡介與網站沿革',
            'sitemap.mainDesc.contact': '聯絡方式與留言板',
            'sitemap.mainDesc.links': '推薦連結與互惠連結',
            'sitemap.mainDesc.admin': '文章管理（僅限管理員）',

            'notfound.sub': '† PAGE NOT FOUND †',
            'notfound.body': '這個頁面不存在。可能是 URL 打錯，或者頁面已經搬家。',
            'notfound.home': '← 返回首頁',
            'notfound.sitemap': '網站地圖',
            'notfound.suggestions': '✦ 也許你在找這些？ ✦',
            'notfound.suggestionsLinks': [
                { href: './articles.html', label: '文章一覽' },
                { href: './contact.html', label: '連絡板' },
                { href: './rss.xml', label: 'RSS' },
                { href: './sitemap.html', label: '網站地圖' }
            ],

            'admin.header': '★ 管理室 ★',
            'admin.sub': '撰寫、匯入與管理文章',
            'admin.mode.checking': '正在檢查後端…',
            'admin.mode.online': '● <b>伺服器模式</b> — 已連接 /api，可發佈與管理。',
            'admin.mode.offline': '○ <b>靜態模式</b> — 未偵測到 /api 後端。請以 <code>python serve.py</code> 啟動。',
            'admin.login.header': '■ 管理員登入',
            'admin.login.user': '使用者名稱',
            'admin.login.pass': '密碼',
            'admin.login.submit': '登入',
            'admin.login.error': '使用者名稱或密碼錯誤。',
            'admin.login.locked': '嘗試次數過多。請於 {seconds} 秒後再試。',
            'admin.login.hint': '設定或重設密碼: <code>python serve.py --set-password</code>。',
            'admin.logout': '登出',
            'admin.welcome': '已以 <b>{user}</b> 登入',
            'admin.tabs.write': '撰寫',
            'admin.tabs.import': '匯入',
            'admin.tabs.manage': '管理',
            'admin.tabs.guestbook': '◆ 留言板',
            'admin.tabs.export': '匯出',
            'admin.write.header': 'Markdown 文章',
            'admin.write.new': '■ 新文章',
            'admin.write.edit': '■ 編輯中: {title}',
            'admin.f.id': 'ID (slug)',
            'admin.f.idHint': '小寫英數字與連字號。用於網址。',
            'admin.f.title': '標題 *',
            'admin.f.category': '分類 *',
            'admin.f.tags': '標籤',
            'admin.f.tagsHint': '以逗號分隔',
            'admin.f.date': '日期',
            'admin.f.summary': '摘要',
            'admin.f.summaryHint': '顯示於首頁。留空則取前 150 字。',
            'admin.f.content': 'Markdown (支援 LaTeX $…$) *',
            'admin.f.preview': '即時預覽',
            'admin.f.previewPlaceholder': '在左側輸入 Markdown 即可在此預覽…',
            'admin.f.lang': '{lang}版',
            'admin.f.langHint': '選填 — 留空則顯示英文版。',
            'admin.f.insertLink': '插入連結至',
            'admin.f.insertLinkBtn': '+ 插入',
            'admin.f.insertLinkDone': '已插入「{title}」的連結。',
            'admin.f.insertLinkPick': '— 選擇文章 —',
            'admin.publish': '發佈',
            'admin.update': '儲存變更',
            'admin.clear': '新篇 / 清空表單',
            'admin.publish.success': '已發佈「{title}」。',
            'admin.publish.error': '發佈失敗: {error}',
            'admin.networkError': '網路錯誤 — 伺服器有啟動嗎？',
            'admin.import.header': '匯入 Markdown 檔案',
            'admin.import.file': '檔案 (.md)',
            'admin.import.hint': '自動讀取 Front Matter (title / date / category / tags / summary)。按下發佈前不會儲存。',
            'admin.import.button': '讀取檔案',
            'admin.import.success': '已將「{name}」載入表單。',
            'admin.import.noFile': '請先選擇 .md 檔案。',
            'admin.import.error': '無法讀取檔案: {error}',
            'admin.manage.header': '■ 文章 ({count})',
            'admin.manage.search': '搜尋標題 / 摘要 / 分類…',
            'admin.manage.all': '全部分類',
            'admin.manage.refresh': '重新整理',
            'admin.manage.empty': '沒有符合的文章。',
            'admin.manage.edit': '編輯',
            'admin.manage.view': '檢視',
            'admin.manage.delete': '× 刪除',
            'admin.manage.confirmDelete': '確定刪除「{title}」及其檔案？',
            'admin.manage.deleted': '文章已刪除。',
            'admin.manage.error': '請求失敗: {error}',
            'admin.manage.noSummary': '（無摘要）',
            'admin.guestbook.header': '■ 留言板管理 ({count})',
            'admin.guestbook.empty': '沒有需要管理的留言。',
            'admin.guestbook.delete': '× 刪除',
            'admin.guestbook.confirmDelete': '確定刪除這則留言？',
            'admin.guestbook.deleted': '留言已刪除。',
            'admin.export.header': '文章索引＆訂閱',
            'admin.export.text': 'articles.json (可複製或下載備份):',
            'admin.export.download': '下載 articles.json',
            'admin.export.copy': '複製',
            'admin.export.copied': '已複製到剪貼簿。',
            'admin.export.rss': '重新產生 rss.xml',
            'admin.export.rssDone': 'rss.xml 已重新產生。',
            'admin.categories': ['演算法', '數學', '電腦', '筆記', '生活'],
            'admin.langNames.en': '英文',
            'admin.langNames.ja': '日文',
            'admin.langNames.zh-TW': '繁體中文',

            'server.apache': 'Apache HTTP Server',
            'server.python': 'Python',
            'server.static': '靜態 (GitHub Pages)',

            'langName.en': '英文',
            'langName.ja': '日文',
            'langName.zh-TW': '繁體中文'
        }
    };

    /* -------------------------------------------------------------------- */
    /* State                                                                 */
    /* -------------------------------------------------------------------- */
    let currentLang = detectInitialLanguage();
    const listeners = [];

    function isSupported(code) {
        return LANGS.some(l => l.code === code);
    }

    function detectInitialLanguage() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored && isSupported(stored)) return stored;
        } catch (e) { /* storage unavailable */ }

        const fromUrl = new URLSearchParams(window.location.search).get('lang');
        if (fromUrl && isSupported(fromUrl)) return fromUrl;

        const nav = (Array.isArray(navigator.languages) && navigator.languages[0]) || navigator.language || '';
        const lower = nav.toLowerCase();
        if (lower === 'zh-tw' || lower === 'zh-hk' || lower === 'zh-hant' || lower.startsWith('zh-hant')) return 'zh-TW';
        if (lower.startsWith('ja')) return 'ja';
        return DEFAULT_LANG;
    }

    function getLang() {
        return currentLang;
    }

    function interpolate(template, params) {
        if (typeof template !== 'string') return template;
        const all = Object.assign({ year: String(new Date().getFullYear()) }, params || {});
        return template.replace(/\{(\w+)\}/g, (m, key) => (key in all ? String(all[key]) : m));
    }

    /**
     * Translate a key. Returns the key itself when missing.
     * Non-string values (arrays/objects) are returned as-is.
     */
    function t(key, params) {
        const table = STRINGS[currentLang] || {};
        const fallback = STRINGS[DEFAULT_LANG];
        let value = key in table ? table[key] : (key in fallback ? fallback[key] : undefined);
        if (value === undefined) return key;
        return interpolate(value, params);
    }

    function table() {
        return STRINGS[currentLang] || STRINGS[DEFAULT_LANG];
    }

    function langName(code) {
        return t('langName.' + code);
    }

    /**
     * Localised metadata for an article record (title / summary / category).
     * Falls back to the English base fields.
     */
    function localize(article) {
        const override = (article && article.i18n && article.i18n[currentLang]) || {};
        return {
            title: override.title || article.title,
            summary: override.summary || article.summary || '',
            category: override.category || article.category || t('reader.uncategorized')
        };
    }

    /**
     * Resolve the markdown path for an article in the current language.
     * English uses the base path; other languages use `<id>.<lang>.md` when present.
     */
    function contentPath(article) {
        const base = article.file || ('content/' + article.id + '.md');
        if (currentLang === DEFAULT_LANG) return base;
        return base.replace(/\.md$/, '.' + currentLang + '.md');
    }

    function setLang(code) {
        if (!isSupported(code) || code === currentLang) return;
        currentLang = code;
        try { localStorage.setItem(STORAGE_KEY, code); } catch (e) { /* ignore */ }
        apply();
        listeners.forEach(cb => { try { cb(code); } catch (err) { console.error(err); } });
    }

    function onChange(cb) {
        if (typeof cb === 'function') listeners.push(cb);
    }

    /** Parse optional data-i18n-params='{"key":"value"}' on an element. */
    function elementParams(el) {
        const raw = el.getAttribute('data-i18n-params');
        if (!raw) return null;
        try { return JSON.parse(raw); } catch (e) { return null; }
    }

    /** Apply translations to all annotated elements and update the switcher. */
    function apply() {
        document.documentElement.lang = currentLang;
        document.documentElement.setAttribute('data-lang', currentLang);

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const value = t(el.getAttribute('data-i18n'), elementParams(el));
            if (typeof value === 'string') el.textContent = value;
        });
        document.querySelectorAll('[data-i18n-html]').forEach(el => {
            const value = t(el.getAttribute('data-i18n-html'));
            if (typeof value === 'string') el.innerHTML = value;
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const value = t(el.getAttribute('data-i18n-placeholder'));
            if (typeof value === 'string') el.setAttribute('placeholder', value);
        });
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            const value = t(el.getAttribute('data-i18n-title'));
            if (typeof value === 'string') el.setAttribute('title', value);
        });
        document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
            const value = t(el.getAttribute('data-i18n-aria-label'));
            if (typeof value === 'string') el.setAttribute('aria-label', value);
        });
        document.querySelectorAll('.lang-btn[data-lang]').forEach(btn => {
            const active = btn.getAttribute('data-lang') === currentLang;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }

    /* Switcher clicks are delegated so every page works without extra wiring. */
    document.addEventListener('click', (e) => {
        const btn = e.target.closest && e.target.closest('.lang-btn[data-lang]');
        if (!btn) return;
        e.preventDefault();
        setLang(btn.getAttribute('data-lang'));
    });

    /* Set the document language immediately to avoid a flash of the wrong one. */
    document.documentElement.lang = currentLang;
    document.documentElement.setAttribute('data-lang', currentLang);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', apply, { once: true });
    } else {
        apply();
    }

    window.I18N = {
        LANGS,
        DEFAULT_LANG,
        getLang,
        setLang,
        t,
        table,
        langName,
        localize,
        contentPath,
        onChange,
        apply,
        interpolate
    };
})();
