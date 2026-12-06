const i18n = {
    zh: {
        meta: {
            title: "常轨磁悬浮技术 - 开启交通新纪元",
            description: "基于现有铁轨的磁悬浮技术方案，让交通更高效、更环保、更经济。"
        },
        nav: {
            home: "首页",
            tech: "技术原理",
            benefits: "核心优势",
            apps: "应用场景",
            contact: "联系我们"
        },
        hero: {
            title: "标题占位文字",
            description: "正文占位文字"
        },
        contact: {
            title: "联系我们",
            submit: "发送消息",
            infoDesc1: "MegPod 是一项极具颠覆性且极其灵活的创新，可应用于多个领域。",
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
            title: "MegPod - New Era of Transportation",
            description: "MegPod technology based on existing rails, making transportation more efficient, eco-friendly, and economical."
        },
        nav: {
            home: "Home",
            tech: "Technology",
            benefits: "Advantages",
            apps: "Applications",
            contact: "Contact"
        },
        hero: {
            title: "Title placeholder",
            description: "Body placeholder text"
        },
        contact: {
            title: "Contact Us",
            submit: "Send Message",
            infoDesc1: "MegPod is a disruptive and extremely flexible innovation applicable to multiple fields.",
            business: "Business Inquiries"
        },
        customizer: {
            title: "Color Customizer",
            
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

function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";

    document.title = i18n[lang].meta.title;
    document.querySelector('meta[name="description"]').setAttribute("content", i18n[lang].meta.description);

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const keys = el.dataset.i18n.split(".");
        let text = i18n[lang];
        keys.forEach(k => text = text?.[k]);

        if (text) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = text;
            } else {
                el.innerHTML = text;
            }
        }
    });

    document.getElementById("lang-btn").innerText = lang === "zh" ? "EN" : "中文";

    const viewerFrame = document.getElementById("model-viewer-frame");
    if (viewerFrame && viewerFrame.contentWindow) {
        viewerFrame.contentWindow.postMessage({ type: "GET_MODEL_STATE" }, "*");
    }

    const back1Frame = document.getElementById("back1-frame");
    if (back1Frame && back1Frame.contentWindow) {
        back1Frame.contentWindow.postMessage({ type: "site:language-change", lang }, window.location.origin);
    }
}

document.getElementById("lang-btn").addEventListener("click", () => {
    setLanguage(currentLang === "zh" ? "en" : "zh");
});

setLanguage(currentLang);
