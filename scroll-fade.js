(() => {
    const fadeTargets = [
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'p', 'a', 'button', 'label', 'li', 'span',
        'strong', 'em', 'small', 'blockquote', 'figcaption', 'img'
    ].join(',');
    let frameRequested = false;
    const isEmbedded = window.parent !== window;

    function opacityAt(position) {
        if (position <= 0.3) return Math.max(0, position / 0.3);
        if (position <= 0.7) return 1;
        return Math.max(0, (1 - position) / 0.3);
    }

    function updateDocument(doc, viewportTop, scaleY, viewportHeight) {
        const targets = Array.from(doc.querySelectorAll(fadeTargets));
        const targetSet = new Set(targets);

        targets.forEach((element) => {
            if (element.closest('nav, footer, .page-position-indicator, .mp-orb-nav')) return;

            // Avoid multiplying opacity when semantic text elements are nested.
            if (element.parentElement?.closest(fadeTargets) &&
                targetSet.has(element.parentElement.closest(fadeTargets))) {
                return;
            }

            const rect = element.getBoundingClientRect();
            const centerY = viewportTop + (rect.top + rect.height / 2) * scaleY;
            const opacity = opacityAt(centerY / viewportHeight);
            element.style.opacity = opacity.toFixed(3);
        });
    }

    function updateFrames(viewportHeight) {
        document.querySelectorAll('.history-experience iframe').forEach((frame) => {
            const frameTop = frame.getBoundingClientRect().top;
            const scaleY = frame.clientHeight
                ? frame.getBoundingClientRect().height / frame.clientHeight
                : 1;
            frame.contentWindow?.postMessage({
                type: 'scroll-fade:viewport',
                frameTop,
                scaleY,
                viewportHeight
            }, '*');
        });
    }

    function update() {
        frameRequested = false;
        if (isEmbedded) return;

        const viewportHeight = window.innerHeight;
        if (!viewportHeight) return;

        updateDocument(document, 0, 1, viewportHeight);
        updateFrames(viewportHeight);
    }

    function scheduleUpdate() {
        if (frameRequested) return;
        frameRequested = true;
        requestAnimationFrame(update);
    }

    if (isEmbedded) {
        window.addEventListener('message', (event) => {
            if (event.source !== window.parent ||
                event.data?.type !== 'scroll-fade:viewport') return;

            const { frameTop, scaleY, viewportHeight } = event.data;
            if (!Number.isFinite(frameTop) || !Number.isFinite(scaleY) ||
                !Number.isFinite(viewportHeight) || viewportHeight <= 0) return;

            updateDocument(document, frameTop, scaleY, viewportHeight);
        });
    } else {
        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate);
        document.querySelectorAll('.history-experience iframe').forEach((frame) => {
            frame.addEventListener('load', scheduleUpdate);
        });
        scheduleUpdate();
    }
})();
