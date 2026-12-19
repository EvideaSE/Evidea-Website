/* ======================================================================
   EVIDEA SITE: language, theme and contact, shared by the content pages.

   Swedish is the default and lives in each page's markup, so it has one
   home. The English for the shared header and footer is in SHARED_EN
   below. The English for a page's own text is in that page, in
   window.EVIDEA_EN. When you change a Swedish text, change its English
   twin too.

   Order of preference: ?lang= in the address, then the visitor's earlier
   choice (the same one the start page stores), then Swedish.
   ====================================================================== */
(() => {
    const CONTACT_EMAIL = 'konrad@konradpersson.se';
    const STORAGE_KEY = 'evidea.language';

    const SHARED_EN = {
        skip: 'Skip to content',
        home: 'Evidea, to the start page',
        nav_label: 'Main menu',
        nav_start: 'Start',
        nav_about: 'About Evidea',
        nav_article: 'Article',
        nav_brand: 'Brand',
        language_label: 'Choose language',
        language_changed: 'Language changed to English.',
        theme_label: 'Choose colour mode',
        theme_light: 'Light',
        theme_dark: 'Dark',
        tagline: 'From claim to source',
        footer_about: 'An open platform in the making for neutral, source-verified knowledge about pregnancy and birth.',
        footer_pages: 'Pages',
        footer_contact: 'Contact',
        footer_contact_link: 'Write to us',
        footer_status: 'Evidea is in development.',
        contact_subject: 'A conversation about Evidea',
        og_locale: 'en_GB'
    };
    const SV_ONLY = {
        language_changed: 'Språket har ändrats till svenska.',
        contact_subject: 'Ett samtal om Evidea',
        og_locale: 'sv_SE'
    };

    const meta = (sel) => document.querySelector(sel);
    const setMeta = (sel, value) => { const el = meta(sel); if (el && value) el.content = value; };

    // Capture the Swedish that is already in the page.
    const SV = Object.assign({ title: document.title }, SV_ONLY);
    const description = meta('meta[name="description"]');
    if (description) SV.description = description.content;
    document.querySelectorAll('[data-i18n]').forEach(el => { SV[el.dataset.i18n] = el.textContent; });
    document.querySelectorAll('[data-i18n-html]').forEach(el => { SV[el.dataset.i18nHtml] = el.innerHTML; });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { SV[el.dataset.i18nAria] = el.getAttribute('aria-label'); });

    const DICT = { sv: SV, en: Object.assign({}, SHARED_EN, window.EVIDEA_EN || {}) };
    let currentLang = 'sv';

    const valid = (v) => (typeof v === 'string' && Object.hasOwn(DICT, v.trim().toLowerCase().slice(0, 2))) ? v.trim().toLowerCase().slice(0, 2) : null;
    const stored = () => { try { return valid(localStorage.getItem(STORAGE_KEY)); } catch { return null; } };

    function render(lang, announce) {
        const t = DICT[lang];
        // A text without an English twin stays in Swedish instead of going blank.
        const text = (key) => (key in t ? t[key] : SV[key]);
        currentLang = lang;
        document.documentElement.lang = lang;
        document.title = text('title');
        setMeta('meta[name="description"]', text('description'));
        setMeta('meta[property="og:title"]', text('title'));
        setMeta('meta[property="og:description"]', text('description'));
        setMeta('meta[property="og:locale"]', text('og_locale'));
        document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = text(el.dataset.i18n); });
        document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = text(el.dataset.i18nHtml); });
        document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', text(el.dataset.i18nAria)); });
        document.querySelectorAll('[data-contact]').forEach(el => { el.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(text('contact_subject'))}`; });
        document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
        const live = document.getElementById('language-announcement');
        if (announce && live) live.textContent = text('language_changed');
    }

    function syncUrl(lang) {
        try {
            const url = new URL(location.href);
            if (lang === 'sv') url.searchParams.delete('lang'); else url.searchParams.set('lang', lang);
            history.replaceState(null, '', url);
        } catch { /* file:// and locked-down browsers: the page works without it */ }
    }

    document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
        const lang = b.dataset.lang;
        if (lang === currentLang) return;
        render(lang, true);
        try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* optional */ }
        syncUrl(lang);
    }));

    /* Theme. The site is light whatever the device prefers. Dark shows only after
       the visitor picks it in the footer, and the choice is remembered. Each page
       also reads the stored choice in its <head>, so a dark page never flashes light. */
    const THEME_KEY = 'evidea.theme';
    const THEME_COLOR = { light: '#FBF7EF', dark: '#0E141A' };
    function applyTheme(theme) {
        if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
        else delete document.documentElement.dataset.theme;
        setMeta('meta[name="color-scheme"]', theme);
        setMeta('meta[name="theme-color"]', THEME_COLOR[theme]);
        document.querySelectorAll('[data-theme-choice]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeChoice === theme)));
    }
    document.querySelectorAll('[data-theme-choice]').forEach(b => b.addEventListener('click', () => {
        const theme = b.dataset.themeChoice === 'dark' ? 'dark' : 'light';
        applyTheme(theme);
        try { if (theme === 'dark') localStorage.setItem(THEME_KEY, 'dark'); else localStorage.removeItem(THEME_KEY); } catch { /* optional */ }
    }));
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

    let requested = null;
    try { requested = valid(new URL(location.href).searchParams.get('lang')); } catch { /* ignore */ }
    const initial = requested || stored() || 'sv';
    render(initial, false);
    syncUrl(initial);
})();
