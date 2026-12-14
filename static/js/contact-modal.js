// Contact form: confirm -> sending (cute loading card) -> sent / error.
// The form is sent in the background (fetch), so the visitor stays on the page.
(() => {
    const form = document.getElementById('contact-form');
    const overlay = document.getElementById('send-modal');
    if (!form || !overlay) return;

    const card = overlay.querySelector('.modal-card');
    const views = overlay.querySelectorAll('.modal-view');
    const loadingText = document.getElementById('loading-text');
    const errorText = document.getElementById('error-text');
    const TIMEOUT_MS = 45000;                       // give up after 45 seconds
    const ENDPOINT = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
    let busy = false;                               // true while sending
    let lastFocus = null;
    let slowTimer = null;

    const show = name => {
        views.forEach(v => { v.hidden = v.dataset.view !== name; });
        overlay.dataset.state = name;
        const first = overlay.querySelector(`[data-view="${name}"] .btn:last-child`);
        (first || card).focus({ preventScroll: true });
    };

    const open = name => {
        lastFocus = document.activeElement;
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        show(name);
    };

    const close = () => {
        if (busy) return;                           // can't close while sending
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        if (lastFocus) lastFocus.focus({ preventScroll: true });
    };

    // 1) Click "Send message": ask first
    form.addEventListener('submit', e => {
        e.preventDefault();
        if (busy) return;
        if (!form.checkValidity()) { form.reportValidity(); return; }
        const d = new FormData(form);
        document.getElementById('confirm-name').textContent =
            `${d.get('first_name')} ${d.get('last_name')}`.trim();
        document.getElementById('confirm-email').textContent = d.get('email');
        open('confirm');
    });

    // 2) Really send
    async function send() {
        busy = true;
        show('loading');
        loadingText.textContent = 'Delivering it to April\u2019s inbox.';
        slowTimer = setTimeout(() => {
            loadingText.textContent = 'Still sending\u2026 thank you for waiting \u2661';
        }, 5000);

        const data = Object.fromEntries(new FormData(form));
        delete data._next;                          // only needed for the no-JS fallback

        const ctrl = new AbortController();
        const killer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
        try {
            // Spam trap filled in? Pretend it worked, send nothing.
            if (data._honey) throw { fake: true };

            const res = await fetch(ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(data),
                signal: ctrl.signal,
            });
            const out = await res.json().catch(() => ({}));
            if (!res.ok || !(out.success === true || out.success === 'true')) {
                throw new Error(out.message || 'Request failed');
            }
            form.reset();
            busy = false;
            show('success');
        } catch (err) {
            busy = false;
            if (err && err.fake) {
                form.reset();
                show('success');
            } else {
                errorText.textContent = err && err.name === 'AbortError'
                    ? 'It is taking too long. Please check your internet and try again. Your message is still in the form.'
                    : 'Something went wrong. Your message is still in the form, so nothing is lost.';
                show('error');
            }
        } finally {
            clearTimeout(killer);
            clearTimeout(slowTimer);
        }
    }

    overlay.addEventListener('click', e => {
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (act === 'confirm' || act === 'retry') send();
        else if (act === 'cancel' || act === 'close') close();
        else if (e.target === overlay) close();     // click outside the card
    });

    document.addEventListener('keydown', e => {
        if (!overlay.classList.contains('open')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'Tab') {                      // keep Tab inside the pop-up
            const items = [...card.querySelectorAll('.modal-view:not([hidden]) button')];
            if (!items.length) { e.preventDefault(); return; }
            const a = items[0], z = items[items.length - 1];
            if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
            else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
        }
    });
})();