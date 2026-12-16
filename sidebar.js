(() => {
    'use strict';

    const CHAPTERS = [
        { id: 'hero-top', index: '01', zhTitle: '序幕与愿景', enTitle: 'Vision & Intro', zhDesc: '铁轨上的专属座舱，告别固定时刻表', enDesc: 'Private pods on existing rails, zero timetables' },
        { id: 'sec-history', index: '02', zhTitle: '传统轨道局限', enTitle: 'Limits of Rail', zhDesc: '为什么公共列车的固定班次难以满足个人出行', enDesc: 'Why fixed-timetable public rail falls short' },
        { id: 'train-experience-chetou', index: '03', zhTitle: '既有铁轨兼容', enTitle: 'Existing Tracks', zhDesc: '直接复用既有铁路网，免推倒重建', enDesc: 'Retrofit existing rail networks without rebuilding' },
        { id: 'model-showcase', index: '04', zhTitle: '3D 涂装定制', enTitle: '3D Livery Studio', zhDesc: '实时交互定制车身主漆与专属腰线色彩', enDesc: 'Real-time 3D exterior body and accent finish' },
        { id: 'train-experience-up', index: '05', zhTitle: '分布式气垫悬浮', enTitle: 'Air-Cushion Lift', zhDesc: '多点气垫均匀承托离轨，告别钢轮摩擦震动', enDesc: 'Distributed air lift with zero steel-wheel drag' },
        { id: 'sec-formation', index: '06', zhTitle: '按需灵活编组', enTitle: 'Flexible Coupling', zhDesc: '单舱独享、双舱联行或三舱编组动态切换', enDesc: 'Single, dual, or triple pods coupled on demand' },
        { id: 'sec-seat', index: '07', zhTitle: '私密座舱空间', enTitle: 'Private Cabin', zhDesc: '人体工学私密座椅与静谧环绕座舱 3D 展示', enDesc: 'Ergonomic seating and private interior 3D showcase' },
        { id: 'train-experience-explosion', index: '08', zhTitle: '结构爆炸拆解', enTitle: 'Exploded View', zhDesc: '滚动驱动整车核心机械与悬浮模组透视', enDesc: 'Scroll-driven 3D structural breakdown' },
        { id: 'sec-carousel', index: '09', zhTitle: '涂装轮播与资产', enTitle: 'Liveries & Asset', zhDesc: '既是座舱乘客，也可成为接入网络的拥有者', enDesc: 'Own a pod and earn returns across the network' }
    ];

    const NAV_I18N = {
        zh: {
            chapters: '章节预览',
            chaptersTitle: '章节快速预览',
            chaptersSub: '点击直达任意体验区块',
            nav3d: '3D 定制',
            navLev: '气垫悬浮',
            ride: '沉浸叫车',
            contact: '联系我们',
            contactSub: '合作交流或产品咨询',
            contactIntro: '对 MagPod 轨道出行方案感兴趣？随时在此留言，我们会尽快回复。',
            namePh: '您的称呼',
            emailPh: '电子邮箱',
            msgPh: '想了解的内容或建议…',
            sendBtn: '发送消息',
            directMail: '业务与合作邮箱',
            langShort: 'EN'
        },
        en: {
            chapters: 'Chapters',
            chaptersTitle: 'Quick Chapters',
            chaptersSub: 'Jump directly to any section',
            nav3d: '3D Studio',
            navLev: 'Levitation',
            ride: 'Book Ride',
            contact: 'Contact',
            contactSub: 'Inquiries & partnerships',
            contactIntro: 'Interested in MagPod? Drop us a note right here from any section.',
            namePh: 'Your Name',
            emailPh: 'Email Address',
            msgPh: 'What would you like to know…',
            sendBtn: 'Send Message',
            directMail: 'Business Inquiries',
            langShort: '中文'
        }
    };

    const navRoot = document.getElementById('mp-orb-nav');
    const orbTrigger = document.getElementById('mp-orb-trigger');
    const chaptersBtn = document.getElementById('mp-chapters-btn');
    const contactBtn = document.getElementById('mp-contact-btn');
    const dropPanel = document.getElementById('mp-drop-panel');
    const dropClose = document.getElementById('mp-drop-close');
    const dropTitle = document.getElementById('mp-drop-title');
    const dropSub = document.getElementById('mp-drop-sub');
    const viewChapters = document.getElementById('mp-panel-chapters');
    const viewContact = document.getElementById('mp-panel-contact');
    const chapterList = document.getElementById('mp-chapter-list');

    if (!navRoot || !orbTrigger || !dropPanel) return;

    let currentLang = localStorage.getItem('lang') === 'en' ? 'en' : 'zh';
    let activePanel = null; // 'chapters' | 'contact' | null
    let currentSectionId = 'hero-top';
    let collapseTimer = null;
    let panelCloseTimer = null;
    let touchPinned = false;

    const dict = () => NAV_I18N[currentLang] || NAV_I18N.zh;
    const isTouchLike = () => window.matchMedia('(hover: none), (max-width: 820px)').matches;
    const isTypingInForm = () => {
        const el = document.activeElement;
        return Boolean(el && dropPanel.contains(el) && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'));
    };

    function cancelTimers() {
        if (collapseTimer) {
            clearTimeout(collapseTimer);
            collapseTimer = null;
        }
        if (panelCloseTimer) {
            clearTimeout(panelCloseTimer);
            panelCloseTimer = null;
        }
    }

    function expandBar() {
        cancelTimers();
        navRoot.classList.add('is-expanded');
    }

    function scheduleCollapse(delay = 240) {
        cancelTimers();
        if (touchPinned || isTypingInForm()) return;
        collapseTimer = setTimeout(() => {
            if (!touchPinned && !isTypingInForm()) {
                closePanel();
                navRoot.classList.remove('is-expanded');
            }
        }, delay);
    }

    function schedulePanelClose(delay = 180) {
        if (panelCloseTimer) clearTimeout(panelCloseTimer);
        if (touchPinned || isTypingInForm()) return;
        panelCloseTimer = setTimeout(() => {
            if (!isTypingInForm()) closePanel();
        }, delay);
    }

    function syncDropHead() {
        const d = dict();
        if (activePanel === 'contact') {
            dropTitle.textContent = d.contact;
            dropSub.textContent = d.contactSub;
        } else {
            dropTitle.textContent = d.chaptersTitle;
            dropSub.textContent = d.chaptersSub;
        }
    }

    function openPanel(mode, { allowToggle = false } = {}) {
        cancelTimers();
        if (activePanel === mode) {
            if (allowToggle) closePanel();
            return;
        }
        const wasOpen = Boolean(activePanel);
        activePanel = mode;
        expandBar();
        dropPanel.classList.add('is-open');
        viewChapters.classList.toggle('is-active', mode === 'chapters');
        viewContact.classList.toggle('is-active', mode === 'contact');
        chaptersBtn.classList.toggle('is-active', mode === 'chapters');
        contactBtn.classList.toggle('is-active', mode === 'contact');
        syncDropHead();

        if (wasOpen) {
            dropPanel.classList.remove('is-bouncing');
            void dropPanel.offsetWidth;
            dropPanel.classList.add('is-bouncing');
        }
    }

    function closePanel() {
        activePanel = null;
        dropPanel.classList.remove('is-open', 'is-bouncing');
        chaptersBtn.classList.remove('is-active');
        contactBtn.classList.remove('is-active');
    }

    function scrollToSection(id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        closePanel();
        touchPinned = false;
        scheduleCollapse(300);
    }

    function renderChapters() {
        chapterList.innerHTML = '';
        CHAPTERS.forEach((ch) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `mp-chapter-card${ch.id === currentSectionId ? ' is-current' : ''}`;
            btn.dataset.target = ch.id;
            btn.innerHTML = `
                <span class="mp-ch-index">${ch.index}</span>
                <span class="mp-ch-content">
                    <span class="mp-ch-title">${currentLang === 'en' ? ch.enTitle : ch.zhTitle}</span>
                    <span class="mp-ch-desc">${currentLang === 'en' ? ch.enDesc : ch.zhDesc}</span>
                </span>
            `;
            btn.addEventListener('click', () => scrollToSection(ch.id));
            chapterList.appendChild(btn);
        });
    }

    function updateCurrentSection(sectionId) {
        currentSectionId = sectionId;
        navRoot.querySelectorAll('.mp-nav-btn[data-scroll]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.scroll === sectionId);
        });
        chapterList.querySelectorAll('.mp-chapter-card').forEach((card) => {
            card.classList.toggle('is-current', card.dataset.target === sectionId);
        });
    }

    function applyNavLang(lang) {
        currentLang = lang === 'en' ? 'en' : 'zh';
        const d = dict();

        navRoot.querySelectorAll('[data-sb]').forEach((el) => {
            const key = el.dataset.sb;
            if (!d[key]) return;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = d[key];
            } else {
                el.textContent = d[key];
            }
        });

        syncDropHead();
        renderChapters();
    }

    // 桌面端：Hover 流光球横向展开，移出后丝滑收回（副面板打开时保持展开）
    navRoot.addEventListener('mouseenter', () => {
        if (!isTouchLike()) expandBar();
    });
    navRoot.addEventListener('mouseleave', () => {
        if (!isTouchLike()) scheduleCollapse(220);
    });

    // 键盘焦点支持
    navRoot.addEventListener('focusin', expandBar);
    navRoot.addEventListener('focusout', (e) => {
        if (!navRoot.contains(e.relatedTarget)) {
            scheduleCollapse(180);
        }
    });

    // 点击流光球：移动端切换展开/收起；桌面端平滑回到顶部
    orbTrigger.addEventListener('click', () => {
        if (isTouchLike()) {
            const willExpand = !navRoot.classList.contains('is-expanded');
            touchPinned = willExpand;
            if (willExpand) {
                expandBar();
            } else {
                closePanel();
                navRoot.classList.remove('is-expanded');
            }
        } else {
            closePanel();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    // 桌面端：Hover 列表项直接弹出下拉副面板（无需点击），移到副面板保持打开
    chaptersBtn.addEventListener('mouseenter', () => {
        if (!isTouchLike()) openPanel('chapters');
    });
    contactBtn.addEventListener('mouseenter', () => {
        if (!isTouchLike()) openPanel('contact');
    });
    dropPanel.addEventListener('mouseenter', () => {
        if (!isTouchLike()) cancelTimers();
    });

    // 悬停到不含下拉面板的导航项时柔和收起副面板
    navRoot.querySelectorAll('.mp-nav-btn').forEach((btn) => {
        if (btn === chaptersBtn || btn === contactBtn) return;
        btn.addEventListener('mouseenter', () => {
            if (!isTouchLike() && activePanel) schedulePanelClose(160);
        });
    });

    // 触屏或主动点击仍可切换开关
    chaptersBtn.addEventListener('click', () => openPanel('chapters', { allowToggle: true }));
    contactBtn.addEventListener('click', () => openPanel('contact', { allowToggle: true }));
    dropClose.addEventListener('click', () => {
        if (document.activeElement && dropPanel.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        closePanel();
        if (!isTouchLike()) scheduleCollapse(260);
    });

    navRoot.querySelectorAll('.mp-nav-btn[data-scroll]').forEach((btn) => {
        btn.addEventListener('click', () => scrollToSection(btn.dataset.scroll));
    });

    // 点击页面空白处收起副面板与移动端展开态
    document.addEventListener('click', (e) => {
        if (navRoot.contains(e.target)) return;
        closePanel();
        if (touchPinned) {
            touchPinned = false;
            navRoot.classList.remove('is-expanded');
        } else {
            scheduleCollapse(120);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closePanel();
            touchPinned = false;
            navRoot.classList.remove('is-expanded');
        }
    });

    // Scroll-Spy 实时高亮
    const trackedIds = [
        'hero-top',
        'train-experience-xumu',
        'sec-history',
        'train-experience-chetou',
        'sec-back1',
        'model-showcase',
        'train-experience-up',
        'train-experience-move',
        'sec-formation',
        'sec-seat',
        'sec-chenei',
        'train-experience-explosion',
        'sec-carousel'
    ];
    const trackedSections = trackedIds.map((id) => document.getElementById(id)).filter(Boolean);

    let spyTick = false;
    function runSpy() {
        const probeY = window.innerHeight * 0.36;
        let matched = trackedSections[0]?.id || 'hero-top';
        for (const sec of trackedSections) {
            const rect = sec.getBoundingClientRect();
            if (rect.top <= probeY && rect.bottom > probeY * 0.4) {
                matched = sec.id;
            }
        }
        if (matched !== currentSectionId) {
            updateCurrentSection(matched);
        }
    }

    window.addEventListener(
        'scroll',
        () => {
            if (spyTick) return;
            spyTick = true;
            requestAnimationFrame(() => {
                runSpy();
                spyTick = false;
            });
        },
        { passive: true }
    );

    window.addEventListener('site:language-change', (e) => {
        applyNavLang(e.detail?.lang || 'zh');
    });

    applyNavLang(currentLang);
    updateCurrentSection('hero-top');
    runSpy();
})();
