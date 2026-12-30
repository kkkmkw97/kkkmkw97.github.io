/* ==========================================================================
   kkkmkw97's Web Sanctuary — Admin Studio logic
   Every write operation goes through /api/* which enforces an authenticated
   administrator session (HttpOnly cookie). In static mode the studio only
   shows a notice: nothing can be published without the local server.
   ========================================================================== */
(function () {
    'use strict';

    const App = window.App;
    const I18N = window.I18N;
    const { t, escapeHtml, api, probeBackend, loadArticles, invalidateArticles, parseFrontMatter, configureMarked, typesetMath } = App;

    const EXTRA_LANGS = ['ja', 'zh-TW'];

    const els = {};
    let articles = [];
    let editingId = null;
    let idTouched = false;
    let authenticated = false;
    let adminUser = 'admin';

    configureMarked();

    /* -------------------------------------------------------------------- */
    /* Helpers                                                               */
    /* -------------------------------------------------------------------- */
    function $(id) { return document.getElementById(id); }

    function cache() {
        ['modeNotice', 'loginPanel', 'loginForm', 'loginUser', 'loginPass', 'loginError', 'loginBtn', 'studio', 'welcomeLine', 'logoutBtn',
            'writeHeading', 'writeForm', 'fTitle', 'fId', 'fCategory', 'fTags', 'fDate', 'fSummary', 'fContent', 'previewBox', 'publishBtn',
            'clearBtn', 'downloadBtn', 'linkPicker', 'insertLinkBtn', 'importFile', 'importBtn', 'manageHeading', 'manageSearch',
            'manageCategory', 'refreshBtn', 'articlesGrid', 'gbHeading', 'gbManageList', 'jsonViewer', 'downloadJsonBtn', 'copyJsonBtn',
            'rebuildRssBtn', 'statusToast'].forEach(id => { els[id] = $(id); });
    }

    function showStatus(text, isError) {
        const toast = els.statusToast;
        toast.textContent = text;
        toast.className = 'status-msg ' + (isError ? 'status-error' : 'status-success');
        toast.style.display = 'block';
        clearTimeout(showStatus._timer);
        showStatus._timer = setTimeout(() => { toast.style.display = 'none'; }, 4500);
    }

    function slugify(text) {
        const slug = String(text || '').trim().toLowerCase()
            .replace(/['’]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 64);
        return slug || ('post-' + Date.now());
    }

    function today() {
        return new Date().toISOString().split('T')[0];
    }

    function parseTags(value) {
        return String(value || '').split(',').map(s => s.trim()).filter(Boolean);
    }

    /** Set a translated string with interpolation params and remember them for re-apply. */
    function setHTML(el, key, params) {
        if (!el) return;
        if (params) el.setAttribute('data-i18n-params', JSON.stringify(params));
        else el.removeAttribute('data-i18n-params');
        el.textContent = t(key, params);
    }

    function switchTab(name) {
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === 'tab-' + name));
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === name));
        if (name === 'manage') renderManage();
        if (name === 'guestbook') renderGuestbookAdmin();
        if (name === 'export') renderExport();
    }

    function download(filename, text, mime) {
        const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
    }

    /* -------------------------------------------------------------------- */
    /* Session & mode                                                        */
    /* -------------------------------------------------------------------- */
    function setMode(backendOk, authed) {
        const notice = els.modeNotice;
        notice.classList.toggle('warn', !backendOk);
        notice.innerHTML = backendOk ? t('admin.mode.online') : t('admin.mode.offline');
        notice.setAttribute('data-i18n-html', backendOk ? 'admin.mode.online' : 'admin.mode.offline');
        els.loginPanel.classList.toggle('hidden', !backendOk || authed);
        els.studio.classList.toggle('hidden', !authed);
        if (authed) {
            els.welcomeLine.innerHTML = t('admin.welcome', { user: adminUser });
            els.welcomeLine.setAttribute('data-i18n-html', 'admin.welcome');
            els.welcomeLine.setAttribute('data-i18n-params', JSON.stringify({ user: adminUser }));
            refreshArticles();
        }
    }

    async function refreshSession() {
        if (!(await probeBackend())) { setMode(false, false); return; }
        const result = await api('api/session');
        const ok = !!(result.ok && result.data && result.data.authenticated);
        authenticated = ok;
        if (ok) adminUser = result.data.username || 'admin';
        setMode(true, ok);
    }

    async function onLogin(e) {
        e.preventDefault();
        els.loginError.textContent = '';
        els.loginBtn.disabled = true;
        const result = await api('api/login', {
            method: 'POST',
            body: { username: els.loginUser.value.trim(), password: els.loginPass.value }
        });
        els.loginBtn.disabled = false;
        if (result.ok && result.data && result.data.authenticated) {
            adminUser = result.data.username || 'admin';
            els.loginPass.value = '';
            authenticated = true;
            setMode(true, true);
        } else if (result.status === 429 && result.data && result.data.retryAfter) {
            els.loginError.textContent = t('admin.login.locked', { seconds: result.data.retryAfter });
        } else {
            els.loginError.textContent = t('admin.login.error');
        }
    }

    async function onLogout() {
        await api('api/logout', { method: 'POST' });
        authenticated = false;
        setMode(true, false);
    }

    /* -------------------------------------------------------------------- */
    /* Articles                                                              */
    /* -------------------------------------------------------------------- */
    async function refreshArticles() {
        invalidateArticles();
        articles = await loadArticles();
        populateSuggestions();
        populateLinkPicker();
        renderManage();
        renderExport();
    }

    function allCategories() {
        const set = new Set(t('admin.categories') || []);
        articles.forEach(a => set.add(a.category));
        return Array.from(set);
    }

    function populateSuggestions() {
        const cats = allCategories();
        $('categorySuggestions').innerHTML = cats.map(c => `<option value="${escapeHtml(c)}"></option>`).join('');
        const tags = new Set();
        articles.forEach(a => (a.tags || []).forEach(tag => tags.add(tag)));
        $('tagSuggestions').innerHTML = Array.from(tags).map(tag => `<option value="${escapeHtml(tag)}"></option>`).join('');
        const sel = els.manageCategory;
        const current = sel.value || 'ALL';
        sel.innerHTML = `<option value="ALL">${escapeHtml(t('admin.manage.all'))}</option>` +
            cats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
        sel.value = cats.includes(current) ? current : 'ALL';
    }

    function populateLinkPicker() {
        els.linkPicker.innerHTML = `<option value="">${escapeHtml(t('admin.f.insertLinkPick'))}</option>` +
            articles.map(a => `<option value="${escapeHtml(a.id)}">[${escapeHtml(a.category)}] ${escapeHtml(a.title)}</option>`).join('');
    }

    /* -------------------------------------------------------------------- */
    /* Write form                                                            */
    /* -------------------------------------------------------------------- */
    function langField(lang, field) {
        return document.querySelector('[data-lang-field="' + lang + '.' + field + '"]');
    }

    function clearForm() {
        els.writeForm.reset();
        editingId = null;
        idTouched = false;
        els.fId.value = '';
        els.fDate.value = today();
        EXTRA_LANGS.forEach(lang => ['title', 'summary', 'category', 'content'].forEach(f => { const el = langField(lang, f); if (el) el.value = ''; }));
        setHTML(els.writeHeading, 'admin.write.new');
        setHTML(els.publishBtn, 'admin.publish');
        updatePreview();
    }

    function fillForm(article, content) {
        clearForm();
        editingId = article.id;
        idTouched = true;
        els.fId.value = article.id;
        els.fTitle.value = article.title || '';
        els.fCategory.value = article.category || '';
        els.fTags.value = (article.tags || []).join(', ');
        els.fDate.value = article.date || today();
        els.fSummary.value = article.summary || '';
        els.fContent.value = (content && content.en) || '';
        EXTRA_LANGS.forEach(lang => {
            const meta = (article.i18n && article.i18n[lang]) || {};
            const put = (f, v) => { const el = langField(lang, f); if (el) el.value = v || ''; };
            put('title', meta.title);
            put('summary', meta.summary);
            put('category', meta.category);
            put('content', content ? content[lang] : '');
        });
        setHTML(els.writeHeading, 'admin.write.edit', { title: article.title });
        setHTML(els.publishBtn, 'admin.update');
        updatePreview();
        switchTab('write');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function collectPayload() {
        const title = els.fTitle.value.trim();
        const category = els.fCategory.value.trim();
        const content = els.fContent.value;
        if (!title) { showStatus(t('admin.f.title'), true); return null; }
        if (!category) { showStatus(t('admin.f.category'), true); return null; }
        if (!content.trim()) { showStatus(t('admin.f.content'), true); return null; }

        const id = els.fId.value.trim().toLowerCase() || slugify(title);
        if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)) { showStatus(t('admin.f.idHint'), true); return null; }

        const payload = {
            id,
            title,
            category,
            tags: parseTags(els.fTags.value),
            date: els.fDate.value || today(),
            summary: els.fSummary.value.trim(),
            content: { en: content },
            i18n: {}
        };
        EXTRA_LANGS.forEach(lang => {
            const val = (f) => { const el = langField(lang, f); return el ? el.value.trim() : ''; };
            const meta = { title: val('title'), summary: val('summary'), category: val('category') };
            if (meta.title || meta.summary || meta.category) payload.i18n[lang] = meta;
            const body = val('content');
            if (body) payload.content[lang] = body;
        });
        return payload;
    }

    function buildMarkdown(payload) {
        return [
            '---',
            'title: '+ payload.title,
            'date: '+ payload.date,
            'category: '+ payload.category,
            'tags: '+ JSON.stringify(payload.tags),
            'summary: '+ (payload.summary || payload.content.en.replace(/[#*`\n]/g, ' ').slice(0, 150).trim()),
            '---',
            '',
            payload.content.en,
            ''
        ].join('\n');
    }

    function updatePreview() {
        const text = els.fContent.value;
        if (!text.trim()) {
            els.previewBox.innerHTML = '<p style="color: #777;">' + escapeHtml(t('admin.f.previewPlaceholder')) + '</p>';
            return;
        }
        els.previewBox.innerHTML = window.marked ? window.marked.parse(text) : '<pre>' + escapeHtml(text) + '</pre>';
        typesetMath(els.previewBox);
    }

    async function onPublish(e) {
        e.preventDefault();
        if (!authenticated) { showStatus(t('admin.mode.offline'), true); return; }
        const payload = collectPayload();
        if (!payload) return;
        els.publishBtn.disabled = true;
        const result = await api('api/articles', { method: 'POST', body: payload });
        els.publishBtn.disabled = false;
        if (result.ok && result.data && result.data.ok) {
            showStatus(t('admin.publish.success', { title: result.data.article.title }));
            clearForm();
            await refreshArticles();
        } else if (result.status === 401 || result.status === 403) {
            authenticated = false;
            setMode(true, false);
        } else {
            showStatus(t('admin.publish.error', { error: (result.data && result.data.error) || ('HTTP ' + result.status) }), true);
        }
    }

    function onTitleInput() {
        if (!idTouched) els.fId.value = slugify(els.fTitle.value);
    }

    function onInsertLink() {
        const id = els.linkPicker.value;
        const article = articles.find(a => a.id === id);
        if (!article) return;
        const snippet = '\n>  **' + article.title + '** → [' + article.title + '](article.html?post=' + encodeURIComponent(article.id) + ')\n';
        const ta = els.fContent;
        const start = ta.selectionStart, end = ta.selectionEnd;
        ta.value = ta.value.slice(0, start) + snippet + ta.value.slice(end);
        ta.focus();
        ta.selectionStart = ta.selectionEnd = start + snippet.length;
        updatePreview();
        showStatus(t('admin.f.insertLinkDone', { title: article.title }));
    }

    /* -------------------------------------------------------------------- */
    /* Import                                                                */
    /* -------------------------------------------------------------------- */
    function onImport() {
        const file = els.importFile.files && els.importFile.files[0];
        if (!file) { showStatus(t('admin.import.noFile'), true); return; }
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const { metadata, body } = parseFrontMatter(String(reader.result || ''));
                clearForm();
                els.fTitle.value = metadata.title || file.name.replace(/\.[^.]+$/, '');
                els.fId.value = slugify(els.fTitle.value);
                els.fCategory.value = metadata.category || '';
                els.fTags.value = Array.isArray(metadata.tags) ? metadata.tags.join(', ') : (metadata.tags || '');
                els.fDate.value = metadata.date || today();
                els.fSummary.value = metadata.summary || '';
                els.fContent.value = body;
                idTouched = true;
                updatePreview();
                switchTab('write');
                showStatus(t('admin.import.success', { name: file.name }));
            } catch (err) {
                showStatus(t('admin.import.error', { error: err.message }), true);
            }
        };
        reader.onerror = () => showStatus(t('admin.import.error', { error: 'read error' }), true);
        reader.readAsText(file);
    }

    /* -------------------------------------------------------------------- */
    /* Manage                                                                */
    /* -------------------------------------------------------------------- */
    function renderManage() {
        if (!els.articlesGrid || !authenticated) return;
        const q = els.manageSearch.value.trim().toLowerCase();
        const cat = els.manageCategory.value || 'ALL';
        const list = articles.filter(a => {
            const meta = I18N.localize(a);
            return (cat === 'ALL' || a.category === cat) &&
                (!q || [meta.title, meta.summary, a.category].concat(a.tags || []).join('\n').toLowerCase().includes(q));
        });
        setHTML(els.manageHeading, 'admin.manage.header', { count: list.length });
        if (!list.length) {
            els.articlesGrid.innerHTML = '<p class="empty-state muted">' + escapeHtml(t('admin.manage.empty')) + '</p>';
            return;
        }
        els.articlesGrid.innerHTML = list.map(a => {
            const meta = I18N.localize(a);
            const flags = (a.i18n && a.i18n.ja ? ' · JA' : '') + (a.i18n && a.i18n['zh-TW'] ? ' · 中文' : '');
            return `
                <div class="article-item">
                    <div class="article-item-title">◆ ${escapeHtml(meta.title)}</div>
                    <div class="article-item-meta">♡ ${escapeHtml(meta.category)} · ${escapeHtml(a.date)} · ${escapeHtml(a.id)}${escapeHtml(flags)}</div>
                    <p class="small mb-10">${escapeHtml(meta.summary || t('admin.manage.noSummary'))}</p>
                    <div class="article-item-actions">
                        <a href="article.html?post=${encodeURIComponent(a.id)}" target="_blank" rel="noopener" class="read-more-link small"> ${escapeHtml(t('admin.manage.view'))}</a>
                        <button type="button" class="btn-retro-secondary btn-retro-small" data-action="edit" data-id="${escapeHtml(a.id)}"> ${escapeHtml(t('admin.manage.edit'))}</button>
                        <button type="button" class="btn-retro-danger" data-action="delete" data-id="${escapeHtml(a.id)}">× ${escapeHtml(t('admin.manage.delete'))}</button>
                    </div>
                </div>`;
        }).join('');
    }

    async function onManageClick(e) {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const id = btn.getAttribute('data-id');
        const article = articles.find(a => a.id === id);
        if (!article) return;

        if (btn.getAttribute('data-action') === 'edit') {
            const result = await api('api/articles/' + encodeURIComponent(id) + '/content');
            if (result.ok && result.data) fillForm(article, result.data.content || {});
            else showStatus(t('admin.manage.error', { error: (result.data && result.data.error) || ('HTTP ' + result.status) }), true);
            return;
        }

        if (!window.confirm(t('admin.manage.confirmDelete', { title: I18N.localize(article).title }))) return;
        const result = await api('api/articles/' + encodeURIComponent(id), { method: 'DELETE' });
        if (result.ok && result.data && result.data.ok) {
            showStatus(t('admin.manage.deleted'));
            if (editingId === id) clearForm();
            await refreshArticles();
        } else {
            showStatus(t('admin.manage.error', { error: (result.data && result.data.error) || ('HTTP ' + result.status) }), true);
        }
    }

    /* -------------------------------------------------------------------- */
    /* Guestbook moderation                                                  */
    /* -------------------------------------------------------------------- */
    async function renderGuestbookAdmin() {
        if (!authenticated) return;
        const result = await api('api/guestbook');
        const messages = result.ok && result.data && Array.isArray(result.data.messages) ? result.data.messages : [];
        setHTML(els.gbHeading, 'admin.guestbook.header', { count: messages.length });
        if (!messages.length) {
            els.gbManageList.innerHTML = '<p class="empty-state muted">' + escapeHtml(t('admin.guestbook.empty')) + '</p>';
            return;
        }
        els.gbManageList.innerHTML = messages.map(m => `
            <div class="guestbook-entry">
                <div class="guestbook-entry-header">
                    <span class="accent">${escapeHtml(m.id)}</span>
                    <span>${escapeHtml(m.name)}</span>
                    <span class="secondary">${escapeHtml(m.mood)}</span>
                    <span class="gb-date">${escapeHtml(m.date)}</span>
                </div>
                <div class="guestbook-entry-body">${escapeHtml(m.body)}</div>
                <div class="article-item-actions">
                    <button type="button" class="btn-retro-danger" data-gb-delete="${escapeHtml(m.id)}">× ${escapeHtml(t('admin.guestbook.delete'))}</button>
                </div>
            </div>`).join('');
    }

    async function onGuestbookClick(e) {
        const btn = e.target.closest('[data-gb-delete]');
        if (!btn) return;
        if (!window.confirm(t('admin.guestbook.confirmDelete'))) return;
        const id = btn.getAttribute('data-gb-delete');
        const result = await api('api/guestbook/' + encodeURIComponent(id), { method: 'DELETE' });
        if (result.ok && result.data && result.data.ok) {
            showStatus(t('admin.guestbook.deleted'));
            renderGuestbookAdmin();
        } else {
            showStatus(t('admin.manage.error', { error: (result.data && result.data.error) || ('HTTP ' + result.status) }), true);
        }
    }

    /* -------------------------------------------------------------------- */
    /* Export                                                                */
    /* -------------------------------------------------------------------- */
    function renderExport() {
        if (els.jsonViewer && authenticated) els.jsonViewer.value = JSON.stringify(articles, null, 2);
    }

    async function onCopyJson() {
        try {
            await navigator.clipboard.writeText(els.jsonViewer.value);
        } catch (e) {
            els.jsonViewer.select();
            if (document.execCommand) document.execCommand('copy');
        }
        showStatus(t('admin.export.copied'));
    }

    async function onRebuildRss() {
        const result = await api('api/rss/rebuild', { method: 'POST' });
        if (result.ok && result.data && result.data.ok) showStatus(t('admin.export.rssDone'));
        else showStatus(t('admin.manage.error', { error: (result.data && result.data.error) || ('HTTP ' + result.status) }), true);
    }

    /* -------------------------------------------------------------------- */
    /* Relocalisation                                                        */
    /* -------------------------------------------------------------------- */
    function onLanguageChange() {
        if (!authenticated) return;
        populateSuggestions();
        populateLinkPicker();
        renderManage();
        renderExport();
        if (editingId) {
            const article = articles.find(a => a.id === editingId);
            if (article) setHTML(els.writeHeading, 'admin.write.edit', { title: article.title });
        }
        document.querySelectorAll('[data-lang-fieldset]').forEach(fs => {
            const lang = fs.getAttribute('data-lang-fieldset');
            const legend = fs.querySelector('legend');
            if (!legend) return;
            const params = { lang: t('admin.langNames.' + lang) };
            legend.setAttribute('data-i18n-params', JSON.stringify(params));
            legend.textContent = t('admin.f.lang', params);
        });
    }

    /* -------------------------------------------------------------------- */
    /* Boot                                                                  */
    /* -------------------------------------------------------------------- */
    function bindEvents() {
        els.loginForm.addEventListener('submit', onLogin);
        els.logoutBtn.addEventListener('click', onLogout);

        els.writeForm.addEventListener('submit', onPublish);
        els.fContent.addEventListener('input', updatePreview);
        els.fTitle.addEventListener('input', onTitleInput);
        els.fId.addEventListener('input', () => { idTouched = true; });
        els.clearBtn.addEventListener('click', () => { clearForm(); switchTab('write'); });
        els.downloadBtn.addEventListener('click', () => {
            const payload = collectPayload();
            if (payload) download(payload.id + '.md', buildMarkdown(payload), 'text/markdown;charset=utf-8');
        });
        els.insertLinkBtn.addEventListener('click', onInsertLink);

        els.importBtn.addEventListener('click', onImport);

        els.articlesGrid.addEventListener('click', onManageClick);
        els.manageSearch.addEventListener('input', renderManage);
        els.manageCategory.addEventListener('change', renderManage);
        els.refreshBtn.addEventListener('click', async () => { await refreshArticles(); showStatus(t('admin.manage.refresh')); });

        els.gbManageList.addEventListener('click', onGuestbookClick);

        els.downloadJsonBtn.addEventListener('click', () => download('articles.json', els.jsonViewer.value, 'application/json;charset=utf-8'));
        els.copyJsonBtn.addEventListener('click', onCopyJson);
        els.rebuildRssBtn.addEventListener('click', onRebuildRss);

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
        });

        App.onRelocalize(onLanguageChange);
    }

    function init() {
        cache();
        bindEvents();
        configureMarked();   // marked.min.js loads after this file in <head>
        els.fDate.value = today();
        updatePreview();
        refreshSession();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
