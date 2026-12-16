const i18n = {
    zh: {
        meta: {
            title: "MagPod — 随来随走的轨道出行新方式",
            description: "MagPod 基于现有铁轨与分布式气垫悬浮系统，打造随来随走、私密专属的新一代轨道出行方案。"
        },
        nav: {
            home: "首页",
            tech: "技术原理",
            benefits: "核心优势",
            apps: "应用场景",
            contact: "联系我们"
        },
        hero: {
            title: "你的时间，由你掌控。你的出行，由你选择",
            description: "MagPod —— 铁轨上的专属座舱。无需等车，随来随走。",
            cta: "沉浸体验手机叫车",
            ctaSub: "成都 ↔ 重庆 · 随来随走"
        },
        sections: {
            xumuTitle: "MagPod 动态展示",
            history: "传统轨道出行的局限",
            chetou: "车头与既有铁轨展示",
            back1: "MagPod 视觉与核心指标",
            showcase: "3D 模型展示与个性化外观",
            modelTitle: "MagPod 3D 外观模型展示",
            panelAria: "个性化外观配色面板",
            bodyAria: "车身主漆颜色选择",
            waistlineAria: "车身腰线颜色选择",
            upTitle: "分布式气垫悬浮系统展示",
            move: "平稳运行展示",
            moveTitle: "分布式气垫悬浮动态行驶展示",
            formation: "按需编组",
            seat: "私密座舱展示",
            seatTitle: "私密座舱模型展示",
            explosion: "车辆结构爆炸动画",
            carousel: "涂装轮播与资产展示"
        },
        contact: {
            title: "联系我们",
            namePlaceholder: "您的称呼",
            emailPlaceholder: "电子邮箱",
            messagePlaceholder: "想了解的内容或建议...",
            submit: "发送消息",
            infoDesc1: "对 MagPod 的未来出行方案感兴趣？无论你是好奇的体验者，还是关注城市轨道创新的伙伴，欢迎随时与我们交流。",
            business: "业务咨询"
        },
        customizer: {
            title: "个性化外观",
            bodyTitle: "车身主漆",
            waistlineTitle: "车身腰线",
            reset: "恢复默认"
        },
        footer: {
            privacy: "隐私政策",
            cookie: "Cookie 政策",
            top: "回到顶部 ↑",
            copyright: "© 2026 MAGTECH. All rights reserved."
        }
    },
    en: {
        meta: {
            title: "MagPod — On-Demand Rail Mobility",
            description: "Built on existing rails with a distributed air-cushion levitation system, MagPod brings private, on-demand rail travel to everyone."
        },
        nav: {
            home: "Home",
            tech: "Technology",
            benefits: "Advantages",
            apps: "Applications",
            contact: "Contact"
        },
        hero: {
            title: "Your Time. Your Ride. On Your Terms.",
            description: "MagPod — Your private pod on existing rails. No timetables, ready whenever you are.",
            cta: "Try Mobile Booking",
            ctaSub: "Chengdu ↔ Chongqing · On Demand"
        },
        sections: {
            xumuTitle: "MagPod Dynamic Showcase",
            history: "The Limits of Conventional Rail",
            chetou: "Train Nose & Existing Track Showcase",
            back1: "MagPod Showcase & Key Metrics",
            showcase: "3D Model Showcase & Personalization",
            modelTitle: "MagPod 3D Exterior Viewer",
            panelAria: "Exterior Color Personalization Panel",
            bodyAria: "Body Finish Color Selection",
            waistlineAria: "Accent Line Color Selection",
            upTitle: "Distributed Air-Cushion Levitation Showcase",
            move: "Smooth Ride Showcase",
            moveTitle: "Distributed Air-Cushion Levitation Motion Sequence",
            formation: "Flexible Coupling",
            seat: "Private Cabin Showcase",
            seatTitle: "Private Cabin 3D Showcase",
            explosion: "Vehicle Structure Exploded Animation",
            carousel: "Livery Carousel & Ownership"
        },
        contact: {
            title: "Get in Touch",
            namePlaceholder: "Your Name",
            emailPlaceholder: "Email Address",
            messagePlaceholder: "Tell us what you'd like to know...",
            submit: "Send Message",
            infoDesc1: "Curious about the future of on-demand rail travel? Whether you're an enthusiast or exploring mobility partnerships, we'd love to hear from you.",
            business: "Business Inquiries"
        },
        customizer: {
            title: "Personalize Your Pod",
            bodyTitle: "Body Finish",
            waistlineTitle: "Accent Line",
            reset: "Reset Colors"
        },
        footer: {
            privacy: "Privacy Policy",
            cookie: "Cookie Policy",
            top: "Back to Top ↑",
            copyright: "© 2026 MAGTECH. All rights reserved."
        }
    }
};

let currentLang = localStorage.getItem("lang") || "zh";

function getTranslationValue(lang, path) {
    const keys = path.split(".");
    let value = i18n[lang];
    keys.forEach((k) => {
        value = value?.[k];
    });
    return value;
}

function postLanguageToFrame(frame, lang) {
    if (!frame?.getAttribute("src") || !frame.contentWindow) return;
    try {
        const frameUrl = new URL(frame.src, window.location.href);
        if (frameUrl.origin !== window.location.origin) return;
        const targetOrigin = window.location.origin === "null" ? "*" : window.location.origin;
        frame.contentWindow.postMessage({ type: "site:language-change", lang }, targetOrigin);
    } catch {
        // Ignore invalid or cross-origin frame URLs.
    }
}

function setLanguage(lang) {
    currentLang = lang === "en" ? "en" : "zh";
    localStorage.setItem("lang", currentLang);
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";

    document.title = i18n[currentLang].meta.title;
    const descriptionMeta = document.querySelector('meta[name="description"]');
    if (descriptionMeta) {
        descriptionMeta.setAttribute("content", i18n[currentLang].meta.description);
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
        const text = getTranslationValue(currentLang, el.dataset.i18n);
        if (text) {
            if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
                el.placeholder = text;
            } else {
                el.innerHTML = text;
            }
        }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
        const text = getTranslationValue(currentLang, el.dataset.i18nAria);
        if (text) {
            el.setAttribute("aria-label", text);
        }
    });

    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
        const text = getTranslationValue(currentLang, el.dataset.i18nTitle);
        if (text) {
            el.setAttribute("title", text);
        }
    });

    const langBtnText = document.getElementById("lang-btn-text");
    const langBtn = document.getElementById("lang-btn");
    if (langBtnText) {
        langBtnText.textContent = currentLang === "zh" ? "EN" : "中文";
    } else if (langBtn) {
        langBtn.innerText = currentLang === "zh" ? "EN" : "中文";
    }

    const viewerFrame = document.getElementById("model-viewer-frame");
    if (viewerFrame && viewerFrame.contentWindow) {
        viewerFrame.contentWindow.postMessage({ type: "GET_MODEL_STATE" }, "*");
    }

    document.querySelectorAll("iframe").forEach((frame) => {
        postLanguageToFrame(frame, currentLang);
    });

    window.dispatchEvent(new CustomEvent("site:language-change", { detail: { lang: currentLang } }));
}

window.addEventListener("message", (event) => {
    if (event.data?.type !== "site:language-request" || !event.source) return;
    if (window.location.origin !== "null" && event.origin !== window.location.origin) return;
    const targetOrigin = window.location.origin === "null" ? "*" : window.location.origin;
    event.source.postMessage({ type: "site:language-change", lang: currentLang }, targetOrigin);
});

document.querySelectorAll("iframe").forEach((frame) => {
    frame.addEventListener("load", () => {
        postLanguageToFrame(frame, currentLang);
    });
});

const langBtnEl = document.getElementById("lang-btn");
if (langBtnEl) {
    langBtnEl.addEventListener("click", () => {
        setLanguage(currentLang === "zh" ? "en" : "zh");
    });
}

setLanguage(currentLang);
