document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const navLinks = document.getElementById('nav-links');
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
            }
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });
}

const PRESET_COLORS = [
    { hex: '#0d0d0d', labelZh: '曜石黑 #0d0d0d', labelEn: 'Obsidian Black #0d0d0d' },
    { hex: '#020c47', labelZh: '深海蓝 #020c47', labelEn: 'Deep Sea Blue #020c47' },
    { hex: '#6a1e3b', labelZh: '酒红 #6a1e3b', labelEn: 'Burgundy #6a1e3b' },
    { hex: '#ff8614', labelZh: '活力橙 #ff8614', labelEn: 'Vibrant Orange #ff8614' },
    { hex: '#f4f1ea', labelZh: '云母白 #f4f1ea', labelEn: 'Mica White #f4f1ea' }
];

const SELECTION_BINDINGS = [
    { selection: 'SEL_Body', materialName: 'M_Body_Paint' },
    { selection: 'SEL_Waistline', materialName: 'M_Waistline' }
];

function initColorControlPanel() {
    const iframe = document.getElementById('model-viewer-frame');
    const statusEl = document.getElementById('model-read-status');
    const resetBtn = document.getElementById('reset-colors-btn');
    if (!iframe) return;

    const initialColors = {};
    let modelReady = false;

    const updateSelectionUI = (selection, hexColor) => {
        const container = document.getElementById(`swatches-${selection}`);
        const hexLabel = document.getElementById(`hex-${selection}`);
        const normalized = hexColor ? hexColor.toLowerCase() : '';

        if (hexLabel) {
            hexLabel.textContent = normalized ? normalized.toUpperCase() : '--';
        }
        if (!container) return;

        container.querySelectorAll('.color-swatch-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.color === normalized);
        });
    };

    const setControlsEnabled = (selection, enabled) => {
        const container = document.getElementById(`swatches-${selection}`);
        if (!container) return;
        container.querySelectorAll('.color-swatch-btn').forEach((btn) => {
            btn.disabled = !enabled;
        });
    };

    const applySelectionColor = (selection, hexColor) => {
        const normalized = hexColor.replace(/^#o/i, '#0').toLowerCase();
        updateSelectionUI(selection, normalized);
        if (iframe.contentWindow) {
            iframe.contentWindow.postMessage({
                type: 'SET_SELECTION_COLOR',
                selection,
                color: normalized
            }, '*');
        }
    };

    const getColorLabel = (colorItem, lang) => (lang === 'en' ? colorItem.labelEn : colorItem.labelZh);

    const updateSwatchLabels = (lang) => {
        SELECTION_BINDINGS.forEach(({ selection }) => {
            const container = document.getElementById(`swatches-${selection}`);
            if (!container) return;
            container.querySelectorAll('.color-swatch-btn').forEach((btn, idx) => {
                const colorItem = PRESET_COLORS[idx];
                if (!colorItem) return;
                const label = getColorLabel(colorItem, lang);
                btn.title = label;
                btn.setAttribute('aria-label', `${selection} ${label}`);
            });
        });
    };

    const initialLang = localStorage.getItem('lang') || 'zh';

    SELECTION_BINDINGS.forEach(({ selection }) => {
        const container = document.getElementById(`swatches-${selection}`);
        if (!container) return;

        container.innerHTML = '';
        PRESET_COLORS.forEach((colorItem) => {
            const { hex } = colorItem;
            const label = getColorLabel(colorItem, initialLang);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'color-swatch-btn';
            btn.dataset.selection = selection;
            btn.dataset.color = hex.toLowerCase();
            btn.title = label;
            btn.setAttribute('aria-label', `${selection} ${label}`);
            btn.style.setProperty('--swatch-color', hex);
            btn.disabled = true;

            btn.addEventListener('click', () => {
                if (!modelReady) return;
                applySelectionColor(selection, hex);
            });
            container.appendChild(btn);
        });
    });

    window.addEventListener('site:language-change', (event) => {
        updateSwatchLabels(event.detail?.lang || 'zh');
    });

    if (resetBtn) {
        resetBtn.disabled = true;
        resetBtn.addEventListener('click', () => {
            if (!modelReady || !iframe.contentWindow) return;
            iframe.contentWindow.postMessage({ type: 'RESET_COLORS' }, '*');
            SELECTION_BINDINGS.forEach(({ selection }) => {
                updateSelectionUI(selection, initialColors[selection] || '');
            });
        });
    }

    window.addEventListener('message', (event) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;

        if (data.type === 'MODEL_READY' && data.selections) {
            modelReady = true;
            if (resetBtn) resetBtn.disabled = false;

            const readyNames = [];
            SELECTION_BINDINGS.forEach(({ selection, materialName }) => {
                const info = data.selections[selection];
                const matched = Boolean(info && info.matchedCount > 0);
                setControlsEnabled(selection, matched);
                if (matched) {
                    initialColors[selection] = info.initialColor || '';
                    updateSelectionUI(selection, info.initialColor || '');
                    readyNames.push(`${selection}(${materialName})`);
                }
            });

            if (statusEl) {
                const lang = localStorage.getItem('lang') || 'zh';
                statusEl.textContent = readyNames.length > 0
                    ? (lang === 'en'
                        ? `Loaded: ${readyNames.join(', ')}`
                        : `已读取: ${readyNames.join('、')}`)
                    : (lang === 'en'
                        ? 'No matching selection materials found in GLB'
                        : '未在模型中检测到对应选集材质');
            }
        } else if (data.type === 'MODEL_ERROR') {
            if (statusEl) {
                const lang = localStorage.getItem('lang') || 'zh';
                statusEl.textContent = data.message || (lang === 'en' ? 'Failed to load GLB model' : 'GLB 模型加载失败');
            }
        }
    });

    const requestState = () => {
        if (iframe.contentWindow) {
            iframe.contentWindow.postMessage({ type: 'GET_MODEL_STATE' }, '*');
        }
    };
    iframe.addEventListener('load', requestState);
    requestState();
}

initColorControlPanel();

const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const lang = localStorage.getItem('lang') || 'zh';
        const isEn = lang === 'en';
        const formData = new FormData(contactForm);
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.textContent;

        submitBtn.disabled = true;
        submitBtn.textContent = isEn ? 'Sending...' : '发送中...';

        try {
            const response = await fetch(contactForm.action, {
                method: contactForm.method,
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                alert(isEn ? 'Message sent successfully!' : '消息发送成功！');
                contactForm.reset();
            } else {
                alert(isEn ? 'Failed to send. Please try again later.' : '发送失败，请稍后再试。');
            }
        } catch (error) {
            alert(isEn ? 'An error occurred. Please check your network connection.' : '发生错误，请检查网络连接。');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    });
}


