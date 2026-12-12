const i18n = {
    zh: {
        meta: {
            title: "重新定义轨道出行",
            description: "基于现有铁轨的悬浮运行方案，让交通更高效、更环保、更经济。"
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
            description: "MAGPOD"
        },
        sections: {
            xumuTitle: "磁悬浮列车动态展示",
            history: "发展历史",
            chetou: "车头与轨道展示",
            back1: "列车背景展示",
            showcase: "3D 模型展示与涂装定制",
            modelTitle: "change_color.glb 3D 模型展示",
            panelAria: "模型颜色控制面板",
            bodyAria: "车身主漆颜色选择",
            waistlineAria: "车身腰线颜色选择",
            upTitle: "磁悬浮列车动态展示",
            move: "列车移动展示",
            moveTitle: "列车移动序列帧展示",
            formation: "编组",
            seat: "座椅展示",
            seatTitle: "座椅模型展示",
            explosion: "列车爆炸动画",
            carousel: "列车涂装轮播"
        },
        contact: {
            title: "联系我们",
            submit: "发送消息",
            infoDesc1: "MagPod 是一项极具颠覆性且极其灵活的创新，可应用于多个领域。",
            business: "业务咨询"
        },
        customizer: {
            title: "涂装配色控制",

            bodyTitle: "车身主漆",
            waistlineTitle: "车身腰线",
            reset: "恢复默认配色"
        },
        footer: {
            privacy: "隐私政策",
            cookie: "Cookie 政策",
            top: "回到顶部 ↑",
            copyright: "© 2026 magtech. All rights reserved."
        }
    },
    en: {
        meta: {
            title: "Redefining Rail Mobility",
            description: "A levitation transit solution built on existing rails—making transportation more efficient, eco-friendly, and economical."
        },
        nav: {
            home: "Home",
            tech: "Technology",
            benefits: "Advantages",
            apps: "Applications",
            contact: "Contact"
        },
        hero: {
            title: "Your Time. Your Choice.",
            description: "MAGPOD"
        },
        sections: {
            xumuTitle: "MagLev Train Dynamic Showcase",
            history: "Development History",
            chetou: "Train Nose & Track Showcase",
            back1: "Train Background Showcase",
            showcase: "3D Model Showcase & Livery Customization",
            modelTitle: "change_color.glb 3D Model Viewer",
            panelAria: "Model Color Control Panel",
            bodyAria: "Body Paint Color Selection",
            waistlineAria: "Waistline Color Selection",
            upTitle: "Air-Cushion High-Speed Showcase",
            move: "Train Motion Showcase",
            moveTitle: "Train Motion Frame Sequence",
            formation: "Train Formation",
            seat: "Seating Showcase",
            seatTitle: "Seating Model Showcase",
            explosion: "Train Exploded View Animation",
            carousel: "Train Livery Carousel"
        },
        contact: {
            title: "Contact Us",
            submit: "Send Message",
            infoDesc1: "MagPod is a disruptive and highly flexible innovation applicable across multiple fields.",
            business: "Business Inquiries"
        },
        customizer: {
            title: "Livery Color Control",

            bodyTitle: "Body Paint",
            waistlineTitle: "Waistline",
            reset: "Reset Default Colors"
        },
        footer: {
            privacy: "Privacy Policy",
            cookie: "Cookie Policy",
            top: "Back to Top ↑",
            copyright: "© 2026 magtech. All rights reserved."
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
    if (!frame?.contentWindow) return;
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

    document.getElementById("lang-btn").innerText = currentLang === "zh" ? "EN" : "中文";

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

document.getElementById("lang-btn").addEventListener("click", () => {
    setLanguage(currentLang === "zh" ? "en" : "zh");
});

setLanguage(currentLang);
