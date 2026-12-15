window.initTouchOrbitGuard = function initTouchOrbitGuard(controls, canvas) {
    if (!controls || !canvas) return null;

    const mediaQuery = window.matchMedia('(hover: none) and (pointer: coarse)');
    if (!mediaQuery.matches) return null;

    const LABELS = {
        zh: {
            locked: '触摸旋转 3D',
            unlocked: '完成旋转 · 恢复滚动',
            lockedAria: '解锁 3D 模型触摸旋转',
            unlockedAria: '锁定 3D 模型并恢复页面滚动'
        },
        en: {
            locked: 'Rotate 3D',
            unlocked: 'Done · Scroll Page',
            lockedAria: 'Enable 3D touch rotation',
            unlockedAria: 'Lock 3D rotation and resume page scrolling'
        }
    };

    const style = document.createElement('style');
    style.textContent = `
        html,
        body {
            touch-action: pan-y;
        }

        .touch-orbit-toggle {
            position: fixed;
            right: 14px;
            bottom: 64px;
            z-index: 9999;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 0.55rem 1rem;
            border: none !important;
            border-radius: 999px;
            background: rgba(3, 43, 134, 0.86) !important;
            color: #ffffff !important;
            font-family: 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            font-size: 0.85rem;
            font-weight: 600;
            line-height: 1.2;
            letter-spacing: 0.02em;
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            cursor: pointer;
            user-select: none;
            -webkit-user-select: none;
            touch-action: manipulation;
            transition: background 0.25s ease, transform 0.2s ease;
        }

        .touch-orbit-toggle.is-active {
            background: rgba(8, 190, 223, 0.94) !important;
        }

        .touch-orbit-toggle:active {
            transform: scale(0.96);
        }

        .touch-orbit-toggle svg {
            width: 15px;
            height: 15px;
            flex-shrink: 0;
        }
    `;
    document.head.appendChild(style);

    const ICON_ROTATE =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>';
    const ICON_LOCK =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'touch-orbit-toggle';
    document.body.appendChild(button);

    let interactive = false;

    function getCurrentLang() {
        const docLang = (document.documentElement.lang || '').toLowerCase();
        if (docLang.startsWith('en')) return 'en';
        if (docLang.startsWith('zh')) return 'zh';
        return localStorage.getItem('lang') === 'en' ? 'en' : 'zh';
    }

    function updateButtonLabel() {
        const dict = LABELS[getCurrentLang()] || LABELS.zh;
        button.innerHTML = `${interactive ? ICON_LOCK : ICON_ROTATE}<span>${
            interactive ? dict.unlocked : dict.locked
        }</span>`;
        button.setAttribute('aria-label', interactive ? dict.unlockedAria : dict.lockedAria);
        button.setAttribute('aria-pressed', String(interactive));
    }

    function setInteractive(enabled) {
        interactive = Boolean(enabled);
        controls.enabled = interactive;
        canvas.style.pointerEvents = interactive ? 'auto' : 'none';
        canvas.style.touchAction = interactive ? 'none' : 'pan-y';
        button.classList.toggle('is-active', interactive);
        updateButtonLabel();
    }

    button.addEventListener('click', (event) => {
        event.stopPropagation();
        setInteractive(!interactive);
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && interactive) {
            setInteractive(false);
        }
    });

    const langObserver = new MutationObserver(updateButtonLabel);
    langObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
    });

    window.addEventListener('storage', (event) => {
        if (event.key === 'lang') {
            updateButtonLabel();
        }
    });

    setInteractive(false);

    return { setInteractive };
};
