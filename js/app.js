/* ==========================================================================
   kkkmkw97's Web Sanctuary - Shared Retro Web 1.0 Utilities
   Apache / Python / static-hosting compatible.

   Two modes:
     • Server mode (python serve.py): /api/* provides counter, guestbook,
       BGM listing and article management.
     • Static mode (GitHub Pages): article index & markdown come from static
       files; counter falls back to localStorage; guestbook / admin show a notice.
   ========================================================================== */

(function () {
    'use strict';

    const I18N = window.I18N;
    const t = (key, params) => I18N.t(key, params);

    /* -------------------------------------------------------------------- */
    /* State                                                                 */
    /* -------------------------------------------------------------------- */
    const state = {
        backend: null,          // null = unknown, true = /api reachable, false = static
        serverLabel: 'static',  // 'apache' | 'python' | 'static'
        articles: null,         // cached, sorted newest-first
        articlesFromApi: false
    };

    const relocalizeHandlers = [];
    const counterState = { kind: null, count: 0, statusEl: null };

    /* -------------------------------------------------------------------- */
    /* Utilities                                                             */
    /* -------------------------------------------------------------------- */
    function escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function safeUrl(url) {
        const str = String(url || '').trim();
        if (/^(https?:|mailto:)/i.test(str)) return str;
        if (str.startsWith('/') || str.startsWith('./') || str.startsWith('../') || !str.includes(':')) return str;
        return '#';
    }

    async function fetchJson(url, options) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), (options && options.timeout) || 6000);
        try {
            const res = await fetch(url, Object.assign({}, options, { signal: controller.signal }));
            const text = await res.text();
            let data = null;
            try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
            return { ok: res.ok && data !== null, status: res.status, data };
        } catch (err) {
            return { ok: false, status: 0, data: null, error: err };
        } finally {
            clearTimeout(timer);
        }
    }

    /** Call the backend. Resolves to {ok, status, data}. */
    async function api(path, options) {
        const opts = Object.assign({ cache: 'no-store' }, options || {});
        if (opts.body && typeof opts.body !== 'string' && !(opts.body instanceof FormData)) {
            opts.headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
            opts.body = JSON.stringify(opts.body);
        }
        return fetchJson(path, opts);
    }

    /** Probe once whether /api is reachable; remember the result. */
    async function probeBackend() {
        if (state.backend !== null) return state.backend;
        const result = await fetchJson('api/health', { timeout: 2500 });
        state.backend = result.ok;
        state.serverLabel = result.ok && result.data && result.data.server === 'Apache' ? 'apache' : (result.ok ? 'python' : 'static');
        renderServerLabels();
        return result.ok;
    }

    /** Update every element that interpolates {server} (footer, marquee, sitemap). */
    function renderServerLabels() {
        const label = t('server.' + state.serverLabel);
        document.querySelectorAll('[data-i18n-params]').forEach(el => {
            let params = {};
            try { params = JSON.parse(el.getAttribute('data-i18n-params') || '{}'); } catch (e) { params = {}; }
            if (Object.prototype.hasOwnProperty.call(params, 'server')) {
                params.server = label;
                el.setAttribute('data-i18n-params', JSON.stringify(params));
            }
        });
        I18N.apply();
    }

    /* -------------------------------------------------------------------- */
    /* Articles                                                              */
    /* -------------------------------------------------------------------- */
    function sortArticles(list) {
        return (list || []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    }

    async function loadArticles() {
        if (state.articles) return state.articles;
        let list = null;
        if (await probeBackend()) {
            const result = await api('api/articles');
            if (result.ok && Array.isArray(result.data)) {
                list = result.data;
                state.articlesFromApi = true;
            }
        }
        if (list === null) {
            const result = await fetchJson('articles.json');
            if (result.ok && Array.isArray(result.data)) list = result.data;
        }
        state.articles = sortArticles(list || []);
        return state.articles;
    }

    function invalidateArticles() {
        state.articles = null;
    }

    /** Localised view of an article for the current language. */
    function localize(article) {
        const meta = I18N.localize(article);
        return Object.assign({}, article, meta, {
            id: article.id,
            date: article.date,
            tags: Array.isArray(article.tags) ? article.tags : [],
            url: postUrl(article)
        });
    }

    function postUrl(article) {
        return 'article.html?post=' + encodeURIComponent(article.id);
    }

    function onRelocalize(fn) {
        relocalizeHandlers.push(fn);
    }

    function getArticleById(id) {
        return (state.articles || []).find(a => a.id === id) || null;
    }

    /* -------------------------------------------------------------------- */
    /* Rendering: post list & filters                                        */
    /* -------------------------------------------------------------------- */
    function renderPostEntry(post, index, opts) {
        const options = opts || {};
        const tags = (post.tags || []).map(tag => '<span style="margin-left: 6px;">#' + escapeHtml(tag) + '</span>').join('');
        const footer = options.footer === false ? '' : `
                <div class="post-footer">
                    <span style="float: left; font-size: 11px; color: #b266ff;">${escapeHtml(t('post.entryNo', { n: index + 1 }))}</span>
                    <a href="${escapeHtml(post.url)}" class="read-more-link">${escapeHtml(t('post.readMore'))}</a>
                </div>`;
        return `
            <div class="post-entry">
                <div class="post-header">
                    <a href="${escapeHtml(post.url)}" class="post-title-link">◆ ${escapeHtml(post.title)}</a>
                    <div class="post-meta">
                        <a href="articles.html?category=${encodeURIComponent(post.category)}" class="category-tag" data-cat="${escapeHtml(post.category)}">♡ ${escapeHtml(post.category)}</a>
                        <span>${escapeHtml(t('post.date', { date: post.date }))}</span>
                        ${tags}
                    </div>
                </div>
                <div class="post-summary">${escapeHtml(post.summary || t('post.noSummary'))}</div>${footer}
            </div>`;
    }

    function categoryCounts(articles) {
        const counts = new Map();
        articles.forEach(a => counts.set(a.category, (counts.get(a.category) || 0) + 1));
        return counts;
    }

    function renderCategoryPills(container, articles, current) {
        const counts = categoryCounts(articles);
        let html = `<button type="button" class="filter-btn ${current === 'ALL' ? 'active' : ''}" data-cat="ALL">${escapeHtml(t('filter.all', { count: articles.length }))}</button>`;
        counts.forEach((n, cat) => {
            html += `<button type="button" class="filter-btn ${current === cat ? 'active' : ''}" data-cat="${escapeHtml(cat)}">♡ ${escapeHtml(cat)} (${n})</button>`;
        });
        container.innerHTML = html;
    }

    function matchesSearch(article, query) {
        if (!query) return true;
        const haystack = [article.title, article.summary, article.category]
            .concat(article.tags || [])
            .join('\n')
            .toLowerCase();
        return haystack.includes(query);
    }

    function filterArticles(articles, category, query) {
        return articles.filter(a => (category === 'ALL' || a.category === category) && matchesSearch(a, query));
    }

    function renderEmpty(container) {
        container.innerHTML = `
            <div class="post-entry empty-state">
                <p>(TwT) ${escapeHtml(t('filter.noResults'))}</p>
                <button type="button" class="filter-btn mt-10" data-cat="ALL">${escapeHtml(t('filter.reset'))}</button>
            </div>`;
    }

    function setUrlCategory(category) {
        const url = new URL(window.location.href);
        if (category && category !== 'ALL') url.searchParams.set('category', category);
        else url.searchParams.delete('category');
        window.history.replaceState({}, '', url);
    }

    /**
     * Wire a filter bar (category pills + search box) to a renderer.
     * opts: { articles, pills, search, onFilter(category, query, filtered) }
     * Idempotent: calling again with new articles reuses the existing listeners.
     */
    function setupFilterBar(opts) {
        const pills = opts.pills;
        if (pills.__filterBar) {
            const existing = pills.__filterBar;
            existing.setArticles(opts.articles);
            existing.onFilter = opts.onFilter;
            existing.rerun();
            return existing;
        }

        const ctx = { articles: opts.articles, onFilter: opts.onFilter };
        let category = 'ALL';
        let query = '';
        const params = new URLSearchParams(window.location.search);
        const fromUrl = params.get('category');
        if (fromUrl && ctx.articles.some(a => a.category === fromUrl)) category = fromUrl;

        const run = () => {
            renderCategoryPills(pills, ctx.articles, category);
            const filtered = filterArticles(ctx.articles, category, query);
            ctx.onFilter(category, query, filtered);
        };

        pills.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-cat]');
            if (!btn) return;
            category = btn.getAttribute('data-cat');
            setUrlCategory(category);
            run();
        });

        opts.search.addEventListener('input', () => {
            query = opts.search.value.trim().toLowerCase();
            run();
        });

        opts.search.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                opts.search.value = '';
                query = '';
                run();
            }
        });

        // Category tags anywhere on the page (inside rendered post entries too)
        // filter in place instead of navigating.
        document.addEventListener('click', (e) => {
            const tag = e.target.closest('.category-tag[data-cat]');
            if (!tag) return;
            e.preventDefault();
            category = tag.getAttribute('data-cat');
            setUrlCategory(category);
            run();
        });

        const controller = {
            rerun: run,
            setArticles(list) { ctx.articles = list; },
            set onFilter(fn) { ctx.onFilter = fn; },
            get onFilter() { return ctx.onFilter; },
            setCategory(c) { category = c; run(); }
        };
        pills.__filterBar = controller;
        run();
        return controller;
    }

    /** "NEWS & UPDATES" style list: <li><b>date:</b> title</li> from the newest articles. */
    function renderNewsList(container, articles, limit) {
        const items = (articles || []).slice(0, limit || 4);
        container.innerHTML = items.length
            ? items.map(a => `<li><b>${escapeHtml(a.date)}:</b> <a href="${escapeHtml(a.url)}">${escapeHtml(a.title)}</a></li>`).join('')
            : `<li class="muted">${escapeHtml(t('post.empty'))}</li>`;
    }

    /* -------------------------------------------------------------------- */
    /* 88x31 badges (local GIF pool, random pick per page load)             */
    /* -------------------------------------------------------------------- */
    const BADGE_POOL = [
        '4x3_fade', 'adobe_svg', '2001', 'archlinux', 'discord_now', 'knbutton',
        'firefoxnow', 'netscape47', 'chrome', 'iexplorer', 'msiemoz',
        'debian-powered', 'fedora', 'linux_mint', 'gnu-linux', 'gnome', 'pwsuse',
        'vim', 'emacs', 'neovim',
        'apache-powered', 'php_powered', 'mysql-88x31', 'gpl3', 'github', 'gitea',
        'valid-html401', 'valid-css', 'valid-rss', 'valid-atom', 'dhtml', 'css3', 'html3',
        'geocities', 'geocities-official', 'geocities_japan', 'retrosite', 'web11badge', 'y2k',
        '800x600', '800x600_blue', '256_monitor_button', 'anybestviewed', 'bestviewed16bit',
        'winamp', 'winamp2', 'mp3-button', 'midimusic', '8bit', 'cresmidi',
        'notepad', 'built_with_microsoft_notepad', 'madewithnotepad2', 'made_with_windows',
        'pixelwizard', 'radio-pixel-88x31'
    ];

    function badgeAlt(name) {
        return name.replace(/[_\-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) + ' badge';
    }

    function badgeImg(name) {
        return `<img src="./badges/${name}.gif" class="badge-img" alt="${escapeHtml(badgeAlt(name))}" width="88" height="31">`;
    }

    /** Fill every [data-badges="N"] element with N different random badges from the pool. */
    function initBadges(root) {
        (root || document).querySelectorAll('[data-badges]').forEach(el => {
            const count = Math.min(parseInt(el.getAttribute('data-badges'), 10) || 3, BADGE_POOL.length);
            const pool = BADGE_POOL.slice();
            for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
            }
            el.innerHTML = pool.slice(0, count).map(badgeImg).join('');
        });
    }

    /* -------------------------------------------------------------------- */
    /* Navigation                                                            */
    /* -------------------------------------------------------------------- */
    function highlightNav() {
        const path = window.location.pathname.toLowerCase();
        let file = path.substring(path.lastIndexOf('/') + 1) || 'index.html';
        // Pretty URL /post/<id> is served by article.html.
        if (/^\/post\/[^/]+\/?$/.test(path)) file = 'article.html';
        document.querySelectorAll('.retro-nav-link').forEach(link => {
            const href = (link.getAttribute('href') || '').toLowerCase();
            const target = href.substring(href.lastIndexOf('/') + 1).split('?')[0];
            if (target === file || (file === '' && target === 'index.html')) link.classList.add('active');
        });
    }

    /* -------------------------------------------------------------------- */
    /* Visitor counter                                                       */
    /* -------------------------------------------------------------------- */
    function pad6(n) {
        return String(n).padStart(6, '0');
    }

    async function loadCounter(counterEl, statusEl) {
        if (!counterEl) return;
        counterState.statusEl = statusEl;
        counterEl.textContent = t('counter.loading');
        if (statusEl) statusEl.textContent = t('counter.syncing');

        if (await probeBackend()) {
            const result = await api('api/counter');
            if (result.ok && result.data && Number.isFinite(result.data.count)) {
                const count = result.data.count;
                counterEl.textContent = pad6(count);
                counterState.kind = 'synced';
                counterState.count = count;
                if (statusEl) statusEl.textContent = t('counter.synced', { count });
                try { localStorage.setItem('sanctuary.counter', String(count)); } catch (e) { /* ignore */ }
                return;
            }
        }

        let local = 0;
        try { local = parseInt(localStorage.getItem('sanctuary.counter') || '0', 10) || 0; } catch (e) { local = 0; }
        local += 1;
        try { localStorage.setItem('sanctuary.counter', String(local)); } catch (e) { /* ignore */ }
        counterEl.textContent = pad6(local);
        counterState.kind = 'local';
        counterState.count = local;
        if (statusEl) statusEl.textContent = t('counter.local', { count: local });
    }

    function retranslateCounter() {
        if (counterState.kind && counterState.statusEl) {
            counterState.statusEl.textContent = t('counter.' + counterState.kind, { count: counterState.count });
        }
    }

    /* -------------------------------------------------------------------- */
    /* BGM player: YouTube playlist + local tracks (HTML5 audio / MIDI)     */
    /* -------------------------------------------------------------------- */
    function isMidiName(name) {
        return /\.(mid|midi)(\?.*)?$/i.test(String(name || ''));
    }

    /** Load the YouTube IFrame API once, on demand. Resolves to window.YT. */
    let ytApiPromise = null;
    function loadYouTubeApi() {
        if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
        if (ytApiPromise) return ytApiPromise;
        ytApiPromise = new Promise((resolve, reject) => {
            const previous = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => {
                if (typeof previous === 'function') previous();
                resolve(window.YT);
            };
            const script = document.createElement('script');
            script.src = 'https://www.youtube.com/iframe_api';
            script.async = true;
            script.onerror = () => { ytApiPromise = null; reject(new Error('iframe_api')); };
            document.head.appendChild(script);
            setTimeout(() => {
                if (!(window.YT && window.YT.Player)) { ytApiPromise = null; reject(new Error('timeout')); }
            }, 15000);
        });
        return ytApiPromise;
    }

    /** bgm/playlist.json — the YouTube playlist config. Resolves the id through the server when needed. */
    async function loadPlaylistConfig() {
        const result = await fetchJson('bgm/playlist.json');
        if (!result.ok || !result.data || typeof result.data !== 'object') return null;
        const cfg = result.data;
        if (cfg.playlistId) return cfg;
        if (!cfg.url) return null;
        // Album page (MPREb_...) without a playlist id: ask the local server to resolve it.
        const resolved = await api('api/youtube-playlist');
        if (resolved.ok && resolved.data && resolved.data.playlistId) {
            return Object.assign({}, cfg, { playlistId: resolved.data.playlistId, title: resolved.data.title || cfg.title });
        }
        return Object.assign({ unresolvable: true }, cfg);
    }

    function initBgmPlayer(els) {
        const select = els.select, status = els.status, display = els.display, time = els.time, cd = els.cd;
        const audio = els.audio;
        let synth = null;
        try {
            if (window.WebAudioTinySynth) synth = new window.WebAudioTinySynth({ quality: 1, voices: 32 });
        } catch (e) { synth = null; }

        let current = null;   // { path, name, type: 'youtube' | 'audio' | 'midi' }
        let playing = false;
        let trackCount = 0;
        let loadedMidiPath = null;   // dropdown/URL track already parsed into the synthesizer
        let midiLoadSeq = 0;         // ignores stale loads after the user switched tracks

        /* WebAudioTinySynth.loadMIDIUrl() is fire-and-forget (no callback, playMIDI() is a no-op
           until a song is parsed), so fetch the file ourselves and parse it with loadMIDI(). */
        async function loadMidiInto(url) {
            const seq = ++midiLoadSeq;
            const res = await fetch(url, { cache: 'no-store' });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const buffer = await res.arrayBuffer();
            if (seq !== midiLoadSeq) return false;      // a newer track was selected meanwhile
            synth.loadMIDI(buffer);
            loadedMidiPath = url;
            return true;
        }

        function midiFailed(name) {
            playing = false; setSpin(false);
            say('bgm.loadFailed', { name });
        }

        /* ---- YouTube state ---- */
        let playlist = null;        // config from bgm/playlist.json
        let yt = null;              // YT.Player
        let ytReady = false;
        let ytBlocked = false;
        let ytTimer = null;
        let midiTimer = null;

        /* Screen text: short strings are printed, long ones scroll in a <marquee>. */
        const say = (key, params) => {
            const text = t(key, params);
            if (text.length > 32) {
                display.innerHTML = '<marquee behavior="scroll" scrollamount="3" scrolldelay="60">' + escapeHtml(text) + '</marquee>';
            } else {
                display.textContent = text;
            }
        };
        const shorten = (name, max) => {
            const str = String(name || '');
            return str.length > max ? str.slice(0, max - 1).replace(/\s+$/, '') + '\u2026' : str;
        };
        const trackNames = {};   // option value -> full display name
        const setSpin = (on) => { if (cd) cd.style.opacity = on ? '1.0' : '0.4'; };

        function reset(statusKey, params) {
            playing = false;
            stopMidiTimer();
            setSpin(false);
            if (time) time.textContent = '00:00 / 00:00';
            say(statusKey, params);
        }

        function fmt(seconds) {
            const s = Math.max(0, Math.floor(seconds || 0));
            return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
        }

        function stopYtTimer() {
            if (ytTimer) { clearInterval(ytTimer); ytTimer = null; }
        }

        /* MIDI position: WebAudioTinySynth counts ticks; convert to seconds with the song's tempo/timebase. */
        function midiStatus() {
            if (!synth || !synth.song) return null;
            if (typeof synth.getPlayStatus === 'function') return synth.getPlayStatus();
            return { play: synth.playing, maxTick: synth.maxTick, curTick: synth.playTick };
        }

        function midiSeconds(tick) {
            const song = synth.song || {};
            return Math.max(0, Math.round((tick || 0) * 4 * 60 / (song.timebase || 480) / (song.tempo || 120)));
        }

        function stopMidiTimer() {
            if (midiTimer) { clearInterval(midiTimer); midiTimer = null; }
        }

        function startMidiTimer() {
            stopMidiTimer();
            midiTimer = setInterval(() => {
                if (!current || current.type !== 'midi') { stopMidiTimer(); return; }
                const st = midiStatus();
                if (!st) return;
                if (st.play) {
                    if (time) time.textContent = fmt(midiSeconds(st.curTick)) + ' / ' + fmt(midiSeconds(st.maxTick));
                } else if (playing) {
                    reset('bgm.stopped');            // the synthesizer reached the end by itself
                }
            }, 500);
        }

        function startYtTimer() {
            stopYtTimer();
            ytTimer = setInterval(() => {
                if (!yt || !ytReady || typeof yt.getCurrentTime !== 'function') return;
                try {
                    time.textContent = fmt(yt.getCurrentTime()) + ' / ' + fmt(yt.getDuration());
                } catch (e) { /* ignore */ }
            }, 1000);
        }

        /* ---- YouTube source ---- */
        /* Start the playlist again if playVideo() did not take (e.g. after autoplay was blocked). */
        function ytKick() {
            if (!yt || !ytReady) return;
            try { yt.playVideo(); } catch (e) { return; }
            setTimeout(() => {
                if (!yt || !ytReady || !current || current.type !== 'youtube') return;
                const st = yt.getPlayerState();
                if (st !== 1 && st !== 3) {            // not PLAYING / BUFFERING
                    try { yt.loadPlaylist({ listType: 'playlist', list: playlist.playlistId }); } catch (e) { /* ignore */ }
                }
            }, 1500);
        }

        async function ensureYouTube(autoplay) {
            const host = els.ytPlayer;
            if (!host) { say('bgm.youtubeUnavailable'); return; }
            host.style.display = 'block';
            if (yt && ytReady) {
                if (autoplay) ytKick();
                return;
            }
            if (yt && typeof yt.destroy === 'function') { try { yt.destroy(); } catch (e) { /* ignore */ } }
            host.innerHTML = '<div id="ytPlayerInner"></div>';
            say('bgm.youtubeLoading', { name: playlist.title || 'YouTube' });
            let YT;
            try {
                YT = await loadYouTubeApi();
            } catch (e) {
                say('bgm.youtubeUnavailable');
                return;
            }
            ytReady = false;
            ytBlocked = false;
            yt = new YT.Player('ytPlayerInner', {
                width: '100%',
                height: 200,
                playerVars: {
                    listType: 'playlist',
                    list: playlist.playlistId,
                    autoplay: autoplay ? 1 : 0,
                    controls: 1,
                    rel: 0,
                    loop: 1
                },
                events: {
                    onReady: (event) => {
                        ytReady = true;
                        if (typeof yt.setVolume === 'function') yt.setVolume(els.vol.value);
                        if (autoplay) ytKick();
                    },
                    onStateChange: (event) => {
                        const S = YT.PlayerState;
                        const title = (yt && yt.getVideoData && yt.getVideoData().title) || playlist.title || 'YouTube';
                        if (event.data === S.PLAYING) {
                            playing = true; setSpin(true); say('bgm.playing', { name: title }); startYtTimer();
                        } else if (event.data === S.PAUSED) {
                            playing = false; setSpin(false); say('bgm.paused', { name: title }); stopYtTimer();
                        } else if (event.data === S.ENDED) {
                            reset('bgm.stopped'); stopYtTimer();
                        } else if (event.data === S.BUFFERING) {
                            say('bgm.youtubeLoading', { name: title });
                        }
                    },
                    onAutoplayBlocked: () => {
                        ytBlocked = true;
                        status.textContent = t('bgm.youtubeAutoplayBlocked');
                    },
                    onError: (event) => {
                        say('bgm.youtubeError', { code: event.data });
                    }
                }
            });
        }

        function hideYouTube() {
            stopYtTimer();
            /* Pause rather than stop: the playlist stays loaded, so re-entering YouTube mode can resume. */
            if (yt && ytReady) {
                try { yt.pauseVideo(); } catch (e) { /* ignore */ }
            }
            if (els.ytPlayer) els.ytPlayer.style.display = 'none';
        }

        /* ---- track list ---- */
        async function loadList() {
            select.disabled = true;
            select.innerHTML = '<option value="">' + escapeHtml(t('bgm.loading')) + '</option>';

            playlist = await loadPlaylistConfig();
            let html = '';
            if (playlist && playlist.playlistId) {
                const ytValue = 'youtube|' + playlist.playlistId;
                trackNames[ytValue] = (playlist.title || 'YouTube playlist') + ' (YouTube)';
                html += `<option value="${escapeHtml(ytValue)}">▶ ${escapeHtml(shorten(playlist.title || 'YouTube playlist', 26))} (YouTube)</option>`;
            }
            let localCount = 0;
            let serverOk = await probeBackend();
            let files = [];
            if (serverOk) {
                const result = await api('api/bgm');
                files = result.ok && result.data && Array.isArray(result.data.files) ? result.data.files : [];
            }
            localCount = files.length;
            trackCount = localCount;
            if (files.length) {
                html += `<option value="">${escapeHtml(t('bgm.select'))}</option>` + files.map(f => {
                    const value = `${f.path}|${f.type}`;
                    trackNames[value] = f.display;
                    return `<option value="${escapeHtml(value)}">${f.type === 'midi' ? '♫' : '♪'} ${escapeHtml(shorten(f.display, 30))}</option>`;
                }).join('');
            } else {
                html += `<option value="">${escapeHtml(t('bgm.select'))}</option>`;
            }
            select.innerHTML = html;
            select.disabled = false;

            if (playlist && playlist.playlistId) {
                // Default: the YouTube playlist, started automatically when the page opens.
                select.value = 'youtube|' + playlist.playlistId;
                current = { path: playlist.url || '', name: playlist.title || 'YouTube playlist', type: 'youtube' };
                say('bgm.ready', { name: current.name });
                status.textContent = localCount
                    ? t('bgm.loaded', { count: localCount }) + ' + YouTube'
                    : (serverOk ? t('bgm.empty') : t('bgm.localNeedsServer'));
                ensureYouTube(playlist.autoplay !== false);
                return;
            }
            if (!files.length) {
                select.innerHTML = `<option value="">${escapeHtml(t('bgm.select'))}</option>`;
                status.textContent = serverOk ? t('bgm.empty') : t('bgm.error');
                if (playlist && playlist.unresolvable) status.textContent = t('bgm.youtubeNoId');
            } else {
                status.textContent = t('bgm.loaded', { count: localCount });
            }
            reset('bgm.stopped');
        }

        function stopAll() {
            if (current && current.type === 'youtube') hideYouTube();
            if (current && current.type === 'audio') {
                audio.pause();
                audio.currentTime = 0;
            } else if (current && current.type === 'midi' && synth) {
                synth.stopMIDI();
            }
            reset('bgm.stopped');
        }

        function selectTrack() {
            const value = select.value;
            stopAll();
            if (!value) { current = null; return; }
            const [path, type] = value.split('|');
            // YouTube option value is "youtube|<playlistId>" -> the marker is the FIRST part.
            if (path === 'youtube') {
                if (!playlist || !playlist.playlistId) { say('bgm.youtubeNoId'); return; }
                current = { path: playlist.url || '', name: playlist.title || 'YouTube playlist', type: 'youtube' };
                say('bgm.ready', { name: current.name });
                ensureYouTube(true);
                return;
            }
            const text = trackNames[value] || select.options[select.selectedIndex].text.replace(/^[♪♫▶]\s*/, '');
            current = { path, type, name: text };
            if (type === 'midi' && !synth) { say('bgm.midiUnsupported'); return; }
            if (type === 'audio') {
                audio.src = path;
                say('bgm.ready', { name: current.name });
                return;
            }
            if (loadedMidiPath === path) { say('bgm.readyMidi', { name: current.name }); return; }
            say('bgm.loading', { name: current.name });
            loadMidiInto(path).then((ok) => {
                if (ok && current && current.path === path) say('bgm.readyMidi', { name: current.name });
            }).catch(() => midiFailed(current ? current.name : path));
        }

        function play() {
            if (!current) { reset('bgm.stopped'); return; }
            if (current.type === 'youtube') {
                ensureYouTube(true);
                ytKick();
                return;
            }
            if (current.type === 'audio') {
                audio.play().then(() => {
                    playing = true; setSpin(true); say('bgm.playing', { name: current.name });
                }).catch(() => say('bgm.loadFailed', { name: current.name }));
            } else if (synth) {
                const start = () => { synth.playMIDI(); playing = true; setSpin(true); say('bgm.playingMidi', { name: current.name }); startMidiTimer(); };
                const path = current.path;
                if (loadedMidiPath === path) { start(); return; }
                say('bgm.loading', { name: current.name });
                loadMidiInto(path).then((ok) => { if (ok && current && current.path === path) start(); })
                    .catch(() => midiFailed(current.name));
            } else {
                say('bgm.midiUnsupported');
            }
        }

        function pause() {
            if (!current) return;
            if (current.type === 'youtube') {
                if (yt && ytReady) { yt.pauseVideo(); }
                return;
            }
            if (current.type === 'audio') audio.pause();
            else if (synth) synth.stopMIDI();
            stopMidiTimer();
            playing = false; setSpin(false); say('bgm.paused', { name: current.name });
        }

        function stop() {
            if (!current) { reset('bgm.stopped'); return; }
            if (current.type === 'youtube') {
                if (yt && ytReady) { yt.stopVideo(); }
                reset('bgm.stopped');
                return;
            }
            if (current.type === 'audio') {
                audio.pause();
                audio.currentTime = 0;
            } else if (synth) {
                synth.stopMIDI();
            }
            reset('bgm.stopped');
        }

        function setVolume(value) {
            const vol = Math.min(1, Math.max(0, Number(value) / 100));
            audio.volume = vol;
            if (synth && synth.setMasterVol) synth.setMasterVol(vol);
            if (yt && ytReady && typeof yt.setVolume === 'function') { try { yt.setVolume(Math.round(vol * 100)); } catch (e) { /* ignore */ } }
        }

        /* Local file (MP3/WAV/... or MIDI) */
        function loadLocal(event) {
            const file = event.target.files && event.target.files[0];
            if (!file) return;
            stopAll();
            select.value = '';
            current = { path: URL.createObjectURL(file), name: file.name, type: isMidiName(file.name) ? 'midi' : 'audio' };
            if (current.type === 'midi') {
                if (!synth) { say('bgm.midiUnsupported'); return; }
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        midiLoadSeq++;
                        synth.loadMIDI(e.target.result);
                        loadedMidiPath = current.path;
                        say('bgm.readyMidi', { name: current.name });
                        play();
                    } catch (err) {
                        window.alert(t('bgm.parseFailed', { error: err.message }));
                    }
                };
                reader.readAsArrayBuffer(file);
            } else {
                audio.src = current.path;
                say('bgm.ready', { name: current.name });
                play();
            }
        }

        /* Remote URL */
        function loadUrl() {
            const url = (els.urlInput.value || '').trim();
            if (!url) { window.alert(t('bgm.enterUrl')); return; }
            stopAll();
            select.value = '';
            current = { path: url, name: url.substring(url.lastIndexOf('/') + 1) || 'Remote Track', type: isMidiName(url) ? 'midi' : 'audio' };
            if (current.type === 'midi') {
                if (!synth) { say('bgm.midiUnsupported'); return; }
                say('bgm.loading', { name: current.name });
                loadMidiInto(url).then((ok) => { if (ok && current && current.path === url) { say('bgm.readyMidi', { name: current.name }); play(); } })
                    .catch(() => midiFailed(current.name));
            } else {
                audio.src = url;
                say('bgm.ready', { name: current.name });
                play();
            }
        }

        select.addEventListener('change', selectTrack);
        els.playBtn.addEventListener('click', play);
        els.pauseBtn.addEventListener('click', pause);
        els.stopBtn.addEventListener('click', stop);
        els.vol.addEventListener('input', () => setVolume(els.vol.value));
        if (els.localInput) els.localInput.addEventListener('change', loadLocal);
        if (els.urlBtn) els.urlBtn.addEventListener('click', loadUrl);
        if (els.urlInput) els.urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); loadUrl(); } });
        audio.addEventListener('timeupdate', () => {
            if (current && current.type === 'audio' && time) {
                time.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
            }
        });
        audio.addEventListener('ended', () => { reset('bgm.stopped'); });
        audio.addEventListener('error', () => { if (current && current.type === 'audio') say('bgm.loadFailed', { name: current.name }); });

        setVolume(els.vol.value);
        reset('bgm.stopped');
        loadList();
        I18N.onChange(() => {
            if (current && current.type === 'youtube' && ytBlocked) status.textContent = t('bgm.youtubeAutoplayBlocked');
            else if (!playing && !current) say('bgm.stopped');
        });
    }

    /* -------------------------------------------------------------------- */
    /* Daily fortune (deterministic per day)                                 */
    /* -------------------------------------------------------------------- */
    function renderFortune(rankEl, adviceEl) {
        const list = t('fortune.list');
        const today = new Date().toDateString();
        let hash = 0;
        for (let i = 0; i < today.length; i++) hash = ((hash << 5) - hash + today.charCodeAt(i)) | 0;
        const fortune = list[Math.abs(hash) % list.length];
        rankEl.textContent = fortune.rank;
        rankEl.style.color = fortune.color;
        adviceEl.textContent = fortune.advice;
    }

    /* -------------------------------------------------------------------- */
    /* Guestbook (public view)                                               */
    /* -------------------------------------------------------------------- */
    function renderGuestbookEntries(container, messages) {
        if (!messages.length) {
            container.innerHTML = `<div class="guestbook-entry empty-state">${escapeHtml(t('gb.empty'))}</div>`;
            return;
        }
        container.innerHTML = messages.map((m, i) => `
            <div class="guestbook-entry">
                <div class="guestbook-entry-header">
                    <span style="color: #ff3385;">No.${messages.length - i}</span>
                    <span style="margin-left: 12px;">${escapeHtml(t('gb.name'))}：${escapeHtml(m.name)}</span>
                    <span style="margin-left: 12px; color: #7dffbf;">${escapeHtml(m.mood)}</span>
                    <span class="gb-date">${escapeHtml(m.date)}</span>
                </div>
                <div class="guestbook-entry-body">${escapeHtml(m.body)}</div>
            </div>`).join('');
    }

    async function loadGuestbook(container) {
        container.innerHTML = `<p class="status-line">${escapeHtml(t('gb.loading'))}</p>`;
        if (!(await probeBackend())) {
            container.innerHTML = `
                <div class="guestbook-entry" style="text-align:center;">
                    <p class="accent">※ ${escapeHtml(t('gb.unavailableTitle'))}</p>
                    <p class="small">${escapeHtml(t('gb.unavailableBody'))}</p>
                </div>`;
            return false;
        }
        const result = await api('api/guestbook');
        if (result.ok && result.data && Array.isArray(result.data.messages)) {
            renderGuestbookEntries(container, result.data.messages);
            return true;
        }
        container.innerHTML = `<p class="status-line">${escapeHtml(t('gb.errorSubmit', { error: result.status }))}</p>`;
        return false;
    }

    async function submitGuestbook(payload) {
        const result = await api('api/guestbook', { method: 'POST', body: payload });
        if (!result.ok) {
            const error = result.data && result.data.error ? result.data.error : ('HTTP ' + result.status);
            return { ok: false, error };
        }
        return { ok: true, message: result.data.message };
    }

    /* -------------------------------------------------------------------- */
    /* Markdown helpers (shared by reader & admin)                           */
    /* -------------------------------------------------------------------- */
    function parseFrontMatter(text) {
        const metadata = {};
        let body = String(text || '');
        if (body.startsWith('---')) {
            const end = body.indexOf('\n---', 3);
            if (end !== -1) {
                const raw = body.substring(body.indexOf('\n') + 1, end).trim();
                body = body.substring(end + 4).replace(/^\s*\n/, '');
                raw.split('\n').forEach(line => {
                    const idx = line.indexOf(':');
                    if (idx === -1) return;
                    const key = line.substring(0, idx).trim().toLowerCase();
                    let value = line.substring(idx + 1).trim();
                    if (value.startsWith('[') && value.endsWith(']')) {
                        try { value = JSON.parse(value.replace(/'/g, '"')); }
                        catch (e) { value = value.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean); }
                    } else {
                        value = value.replace(/^["']|["']$/g, '');
                    }
                    metadata[key] = value;
                });
            }
        }
        return { metadata, body };
    }

    function configureMarked() {
        if (!window.marked || !window.marked.setOptions) return;
        window.marked.setOptions({ gfm: true, breaks: false });
    }

    function typesetMath(container) {
        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise([container]).catch(() => { /* ignore */ });
        }
    }

    /* -------------------------------------------------------------------- */
    /* Boot                                                                  */
    /* -------------------------------------------------------------------- */
    function init() {
        highlightNav();
        initBadges();
        onRelocalize(retranslateCounter);
        probeBackend().then(() => relocalizeHandlers.forEach(fn => fn()));
        I18N.onChange(() => relocalizeHandlers.forEach(fn => fn()));
    }

    window.App = {
        state,
        t,
        escapeHtml,
        safeUrl,
        fetchJson,
        api,
        probeBackend,
        loadArticles,
        invalidateArticles,
        localize,
        postUrl,
        getArticleById,
        onRelocalize,
        renderPostEntry,
        renderCategoryPills,
        renderEmpty,
        renderNewsList,
        initBadges,
        BADGE_POOL,
        setupFilterBar,
        highlightNav,
        loadCounter,
        initBgmPlayer,
        renderFortune,
        renderGuestbookEntries,
        loadGuestbook,
        submitGuestbook,
        parseFrontMatter,
        configureMarked,
        typesetMath
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
