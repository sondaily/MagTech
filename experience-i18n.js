window.initExperienceI18n = function initExperienceI18n(translations, onLanguageChange) {
    const expectedParentOrigin = document.referrer
        ? new URL(document.referrer).origin
        : null;

    function applyLanguage(lang) {
        const language = lang === 'en' ? 'en' : 'zh';
        const dict = translations[language] || translations.zh;
        document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN';

        if (dict.title) {
            document.title = dict.title;
        }

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const value = dict[el.dataset.i18n];
            if (value !== undefined) {
                el.innerHTML = value;
            }
        });

        document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
            const value = dict[el.dataset.i18nAria];
            if (value !== undefined) {
                el.setAttribute('aria-label', value);
            }
        });

        document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
            const value = dict[el.dataset.i18nAlt];
            if (value !== undefined) {
                el.setAttribute('alt', value);
            }
        });

        document.querySelectorAll('[data-i18n-title]').forEach((el) => {
            const value = dict[el.dataset.i18nTitle];
            if (value !== undefined) {
                el.setAttribute('title', value);
            }
        });

        if (typeof onLanguageChange === 'function') {
            onLanguageChange(language, dict);
        }
    }

    applyLanguage(localStorage.getItem('lang') || 'zh');

    window.addEventListener('message', (event) => {
        const originMatches = !expectedParentOrigin
            || expectedParentOrigin === 'null'
            || event.origin === expectedParentOrigin
            || (window.location.origin !== 'null' && event.origin === window.location.origin);
        if (
            event.source !== window.parent
            || !originMatches
            || event.data?.type !== 'site:language-change'
            || !['zh', 'en'].includes(event.data.lang)
        ) {
            return;
        }

        applyLanguage(event.data.lang);
    });

    if (window.parent && window.parent !== window) {
        const targetOrigin = window.location.origin === 'null' ? '*' : window.location.origin;
        window.parent.postMessage({ type: 'site:language-request' }, targetOrigin);
    }

    return applyLanguage;
};
