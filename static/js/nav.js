// Smooth page changes: when you click a link on the site, only the page content is swapped.
// The header, music player, snow and lights stay put, so the music never gets cut.
// If anything goes wrong, it falls back to a normal page load.
(() => {
    if (!window.fetch || !window.history || !window.DOMParser) return;
    if (!document.querySelector('main') || !document.querySelector('footer.foot')) return;

    const KEEP = /\/js\/(script|nav)\.js/;            // these stay loaded, everything else re-runs
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cache = new Map();                           // pages fetched on hover, used once
    let current = location.pathname + location.search;
    let token = 0;

    const fetchPage = url => fetch(url, { credentials: 'same-origin' }).then(res => {
        if (!(res.headers.get('content-type') || '').includes('text/html')) throw new Error('not html');
        return res.text();
    });

    const canSwap = (a, e) => {
        if (!a || a.target && a.target !== '_self' || a.hasAttribute('download')) return false;
        if (a.hasAttribute('data-no-swap')) return false;
        if (!/^https?:$/.test(a.protocol) || a.origin !== location.origin) return false;
        if (a.pathname.startsWith('/static/')) return false;
        if (a.pathname === location.pathname && a.search === location.search) return false; // same page or #hash
        return true;
    };

    function swap(doc) {
        document.title = doc.title;

        // styles that the new page needs (for example contact-modal.css)
        const have = new Set([...document.querySelectorAll('link[rel="stylesheet"]')].map(l => l.href));
        doc.querySelectorAll('link[rel="stylesheet"]').forEach(l => {
            if (!have.has(l.href)) document.head.appendChild(document.importNode(l, true));
        });

        // menu: highlight the new current page, close the mobile menu
        const oldNav = document.querySelector('header nav');
        const newNav = doc.querySelector('header nav');
        if (oldNav && newNav) oldNav.innerHTML = newNav.innerHTML;
        const menu = document.querySelector('#menu'), btn = document.querySelector('.menu-btn');
        if (menu) menu.classList.remove('open');
        if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu'); }

        // swap <main> and the "Let's make something together" box (everything up to the footer)
        const oldMain = document.querySelector('main');
        const footer = document.querySelector('footer.foot');
        while (oldMain.nextSibling && oldMain.nextSibling !== footer) oldMain.nextSibling.remove();
        const newMain = document.importNode(doc.querySelector('main'), true);
        oldMain.replaceWith(newMain);
        for (let n = doc.querySelector('main').nextSibling; n && !(n.matches && n.matches('footer.foot')); n = n.nextSibling) {
            if (n.nodeType === 1 && n.tagName === 'SCRIPT') continue;
            footer.before(document.importNode(n, true));
        }
        if (!calm) newMain.animate(
            [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
            { duration: 260, easing: 'ease-out' });

        // run this page's own scripts again (contact form, laptop toys, cat eyes...)
        doc.querySelectorAll('body script[src]').forEach(old => {
            if (KEEP.test(old.getAttribute('src'))) return;
            const s = document.createElement('script');
            s.async = false;
            s.src = old.src;
            s.onload = () => s.remove();
            document.body.appendChild(s);
        });
        if (window.initPage) window.initPage();
    }

    async function go(url, push) {
        const me = ++token;
        try {
            const html = await (cache.get(url) || fetchPage(url));
            cache.delete(url);
            if (me !== token) return;                  // a newer click won
            const doc = new DOMParser().parseFromString(html, 'text/html');
            if (!doc.querySelector('main')) throw new Error('no main');
            const u = new URL(url, location.href);
            if (push) history.pushState({}, '', u.href);
            current = u.pathname + u.search;
            swap(doc);
            const target = u.hash && document.getElementById(decodeURIComponent(u.hash.slice(1)));
            if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
        } catch (err) {
            if (me === token) location.href = url;     // fall back to a normal page load
        }
    }

    document.addEventListener('click', e => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target.closest && e.target.closest('a[href]');
        if (!canSwap(a, e)) return;
        e.preventDefault();
        go(a.href, true);
    });

    // load the page a little earlier when the mouse is over a link (feels faster)
    const warm = e => {
        const a = e.target.closest && e.target.closest('a[href]');
        if (!canSwap(a, e) || cache.has(a.href)) return;
        cache.set(a.href, fetchPage(a.href));
        cache.get(a.href).catch(() => cache.delete(a.href));
    };
    document.addEventListener('mouseover', warm, { passive: true });
    document.addEventListener('touchstart', warm, { passive: true });

    // back / forward buttons
    window.addEventListener('popstate', () => {
        if (location.pathname + location.search === current) return;   // only the #hash changed
        go(location.href, false);
    });
})();