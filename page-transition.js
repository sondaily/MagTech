(() => {
    const revealSelector = [
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'p', 'a', 'button', 'label', 'li', 'span',
        'strong', 'em', 'small', 'blockquote', 'figcaption', 'img'
    ].join(',');
    const isEmbedded = window.parent !== window;
    const readyFrames = new WeakSet();
    const pendingFrames = new WeakSet();
    const revealedFrames = new WeakSet();

    function revealContent(root) {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const candidates = Array.from(root.querySelectorAll(revealSelector));
        const candidateSet = new Set(candidates);
        const targets = candidates.filter((element) => {
            if (element.closest('nav, footer, .train-experience, .viewer-container, .mp-orb-nav')) return false;
            const parentTarget = element.parentElement?.closest(revealSelector);
            return !parentTarget || !candidateSet.has(parentTarget);
        });

        targets.forEach((element, index) => {
            if (element.dataset.pageTransitionRevealed === 'true') return;
            element.dataset.pageTransitionRevealed = 'true';

            if (typeof element.animate !== 'function') return;
            const animation = element.animate([
                { translate: '0 14px', filter: 'blur(5px)' },
                { translate: '0 0', filter: 'blur(0)' }
            ], {
                duration: 500,
                delay: index * 80,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'both'
            });

            animation.finished.then(() => animation.cancel()).catch(() => {});
        });
    }

    function sendReveal(frame) {
        if (revealedFrames.has(frame)) return;
        if (!readyFrames.has(frame)) {
            pendingFrames.add(frame);
            frame.contentWindow?.postMessage({ type: 'page-transition:ready-check' }, '*');
            return;
        }

        revealedFrames.add(frame);
        frame.contentWindow?.postMessage({ type: 'page-transition:reveal' }, '*');
    }

    if (isEmbedded) {
        window.addEventListener('message', (event) => {
            if (event.source !== window.parent) return;
            if (event.data?.type === 'page-transition:ready-check') {
                window.parent.postMessage({ type: 'page-transition:ready' }, '*');
            } else if (event.data?.type === 'page-transition:reveal') {
                revealContent(document);
            }
        });
        window.parent.postMessage({ type: 'page-transition:ready' }, '*');
        return;
    }

    const contentFrames = Array.from(
        document.querySelectorAll('.history-experience iframe')
    );
    window.addEventListener('message', (event) => {
        const frame = contentFrames.find((candidate) => candidate.contentWindow === event.source);
        if (!frame || event.data?.type !== 'page-transition:ready') return;

        readyFrames.add(frame);
        if (pendingFrames.has(frame)) sendReveal(frame);
    });

    contentFrames.forEach((frame) => {
        frame.addEventListener('load', () => {
            readyFrames.delete?.(frame);
            frame.contentWindow?.postMessage({ type: 'page-transition:ready-check' }, '*');
        });
        frame.contentWindow?.postMessage({ type: 'page-transition:ready-check' }, '*');
    });

    const sections = Array.from(document.querySelectorAll('main > section'));
    if (sections.length === 0) {
        revealContent(document);
        return;
    }

    function revealSection(section) {
        if (section.classList.contains('train-experience') ||
            section.dataset.pageTransitionRevealed === 'true') return;

        section.dataset.pageTransitionRevealed = 'true';
        revealContent(section);
        if (section.classList.contains('history-experience')) {
            section.querySelectorAll('iframe').forEach(sendReveal);
        }
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                revealSection(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.08 });

        sections.forEach((section) => {
            if (!section.classList.contains('train-experience')) observer.observe(section);
        });
    } else {
        const revealVisibleSections = () => sections.forEach((section) => {
            const rect = section.getBoundingClientRect();
            if (rect.bottom > 0 && rect.top < window.innerHeight) revealSection(section);
        });
        window.addEventListener('scroll', revealVisibleSections, { passive: true });
        window.addEventListener('resize', revealVisibleSections);
        revealVisibleSections();
    }
})();
