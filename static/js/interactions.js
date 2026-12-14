/* =========================================================
   interactions.js
   1) DRINK  : drag it (only inside its own little area) and it shakes,
               tilts and wobbles like a real cup.
   2) MOUSE  : drag it on the mousepad. Its movement moves a virtual
               cursor inside the laptop screen (like a real mouse).
               The cursor can never leave the screen.
   Tap the mouse (no drag) = click whatever is under the cursor.
   ========================================================= */
(() => {
    'use strict';

    /* ---------- CONFIG ---------- */
    const CFG = {
        screen: '.screen',        // inner laptop screen (inside .lid)
        drink: '#drink',          // the whole .scene.stuff block
        pad: '#mousepad',         // invisible zone where the mouse may move
        mouse: '#mouse',          // the draggable mouse

        // Drink
        drinkLimit: { x: 36, y: 26 },   // max px it can move away from its home spot
        drinkReturnHome: true,          // springs back when you let go

        // Mouse
        sensX: 7,                 // cursor px per mouse px (horizontal)
        sensY: 12,                // cursor px per mouse px (vertical: the pad is short)
        padInset: 2,              // keep the mouse this far from the zone edges (px)
        recenterOnRelease: true,  // mouse glides back to its spot, like lifting a real mouse
        catEyesFollow: true,      // the cat's eyes follow the virtual cursor too
    };

    const $ = (s) => document.querySelector(s);
    const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* =========================================================
       1) DRINK
       ========================================================= */
    function initDrink() {
        const el = $(CFG.drink);
        if (!el) return;

        const L = CFG.drinkLimit;
        let x = 0, y = 0;                 // offset from home
        let ang = 0, angV = 0;            // tilt + its velocity (spring)
        let sq = 0, sqV = 0;              // squash/stretch + velocity (spring)
        let vx = 0, vy = 0, shake = 0;    // pointer velocity + smoothed shake energy
        let dragging = false;
        let startPX = 0, startPY = 0, startX = 0, startY = 0, lastPX = 0, lastPY = 0;
        let raf = 0, t = 0;

        el.addEventListener('dragstart', (e) => e.preventDefault());

        el.addEventListener('pointerdown', (e) => {
            if (e.button > 0) return;
            dragging = true;
            el.setPointerCapture(e.pointerId);
            startPX = lastPX = e.clientX;
            startPY = lastPY = e.clientY;
            startX = x; startY = y;
            el.classList.add('is-dragging');
            if (!raf) raf = requestAnimationFrame(tick);
        });

        el.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            // velocity comes from the RAW pointer so shaking still works
            // even while the drink is pinned against its limit
            vx = e.clientX - lastPX;
            vy = e.clientY - lastPY;
            lastPX = e.clientX; lastPY = e.clientY;

            x = clamp(startX + (e.clientX - startPX), -L.x, L.x);
            y = clamp(startY + (e.clientY - startPY), -L.y, L.y);
        });

        const release = () => {
            dragging = false;
            el.classList.remove('is-dragging');
        };
        el.addEventListener('pointerup', release);
        el.addEventListener('pointercancel', release);

        function tick() {
            t += 1;
            vx *= 0.85; vy *= 0.85;                       // velocity fades when you stop

            const speed = Math.hypot(vx, vy);
            shake = shake * 0.88 + speed * 0.12;          // shake energy
            const s = clamp(shake / 14, 0, 1);            // 0..1
            el.style.setProperty('--shake', s.toFixed(3));
            el.classList.toggle('is-shaking', s > 0.2);

            // tilt spring (underdamped = it wobbles like sloshing liquid)
            const targetAng = dragging && !calm ? clamp(vx * 1.6 + (x / L.x) * 6, -28, 28) : 0;
            angV += (targetAng - ang) * 0.2;
            angV *= 0.8;
            ang += angV;

            // squash & stretch from up/down shaking
            const targetSq = dragging && !calm ? clamp(vy * 0.012, -0.15, 0.15) : 0;
            sqV += (targetSq - sq) * 0.25;
            sqV *= 0.75;
            sq += sqV;

            // spring back home
            if (!dragging && CFG.drinkReturnHome) {
                x += (0 - x) * 0.15;
                y += (0 - y) * 0.15;
            }

            const jitter = calm ? 0 : Math.sin(t * 1.7) * s * 3;   // tiny buzz while shaking hard

            el.style.transform =
                `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) ` +
                `rotate(${(ang + jitter).toFixed(2)}deg) ` +
                `scale(${(1 - sq * 0.6).toFixed(3)}, ${(1 + sq).toFixed(3)})`;

            const settled = !dragging &&
                Math.abs(ang) < 0.05 && Math.abs(angV) < 0.05 &&
                Math.abs(sq) < 0.002 && Math.abs(sqV) < 0.002 &&
                shake < 0.05 &&
                (!CFG.drinkReturnHome || (Math.abs(x) < 0.1 && Math.abs(y) < 0.1));

            if (settled) {
                el.style.transform = CFG.drinkReturnHome ? '' : `translate3d(${x}px, ${y}px, 0)`;
                el.style.setProperty('--shake', 0);
                el.classList.remove('is-shaking');
                raf = 0;
                return;
            }
            raf = requestAnimationFrame(tick);
        }
    }

    /* =========================================================
       2) MOUSE -> VIRTUAL CURSOR
       ========================================================= */
    function initMouse() {
        const screen = $(CFG.screen);
        const pad = $(CFG.pad);
        const mouse = $(CFG.mouse);
        if (!screen || !pad || !mouse) return;

        if (getComputedStyle(screen).position === 'static') screen.style.position = 'relative';

        /* --- build the virtual cursor --- */
        const CW = 16, CH = 22;
        const cursor = document.createElement('div');
        cursor.className = 'virtual-cursor';
        cursor.setAttribute('aria-hidden', 'true');
        cursor.innerHTML =
            '<svg width="16" height="22" viewBox="0 0 16 22">' +
            '<path d="M1.5 1.5 L1.5 17 L5.6 13.2 L8.6 20 L11.2 18.9 L8.3 12.3 L14 12.3 Z"/></svg>';
        screen.appendChild(cursor);

        let cx = screen.clientWidth * 0.5;
        let cy = screen.clientHeight * 0.55;
        let hoverEl = null;
        const CLICKABLE = 'a, button, [role="button"], input, textarea, label, summary';

        function render() {
            // the WHOLE arrow stays inside the screen
            cx = clamp(cx, 0, Math.max(0, screen.clientWidth - CW));
            cy = clamp(cy, 0, Math.max(0, screen.clientHeight - CH));
            cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        }

        function pointOnPage() {
            const r = screen.getBoundingClientRect();
            return { x: r.left + cx + 2, y: r.top + cy + 2 };
        }

        function underCursor() {
            const p = pointOnPage();
            const el = document.elementFromPoint(p.x, p.y);
            return el && el !== screen && screen.contains(el) ? el : null;
        }

        function updateHover() {
            const el = underCursor();
            const target = el && el.closest(CLICKABLE);
            if (target !== hoverEl) {
                if (hoverEl) hoverEl.classList.remove('vc-hover');
                if (target) target.classList.add('vc-hover');
                hoverEl = target;
            }
        }

        // let the cat's eyes (eyes.js) follow the virtual cursor
        function tellCat() {
            if (!CFG.catEyesFollow) return;
            const p = pointOnPage();
            document.dispatchEvent(new PointerEvent('pointermove', {
                clientX: p.x, clientY: p.y, bubbles: true,
            }));
        }

        render();
        window.addEventListener('resize', render);

        /* --- dragging the mouse --- */
        let mx = 0, my = 0;               // mouse offset from its home spot
        let dragging = false, moved = 0, lim = null;
        let startPX = 0, startPY = 0, startMX = 0, startMY = 0;
        let tilt = 0, raf = 0, recenterRaf = 0;

        mouse.addEventListener('dragstart', (e) => e.preventDefault());

        function limits() {
            const p = pad.getBoundingClientRect();
            const m = mouse.getBoundingClientRect();
            const hw = mouse.offsetWidth / 2;
            const hh = mouse.offsetHeight / 2;
            const homeX = m.left + m.width / 2 - mx;       // centre at home (offset removed)
            const homeY = m.top + m.height / 2 - my;
            const i = CFG.padInset;
            let minX = p.left + i + hw - homeX, maxX = p.right - i - hw - homeX;
            let minY = p.top + i + hh - homeY, maxY = p.bottom - i - hh - homeY;
            if (minX > maxX) minX = maxX = 0;
            if (minY > maxY) minY = maxY = 0;
            return { minX, maxX, minY, maxY };
        }

        function paint() {
            mouse.style.transform =
                `translate3d(${mx.toFixed(2)}px, ${my.toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
        }

        mouse.addEventListener('pointerdown', (e) => {
            if (e.button > 0) return;
            cancelAnimationFrame(recenterRaf);
            dragging = true;
            moved = 0;
            mouse.setPointerCapture(e.pointerId);
            startPX = e.clientX; startPY = e.clientY;
            startMX = mx; startMY = my;
            lim = limits();
            mouse.classList.add('is-dragging');
            cursor.classList.add('is-down');
            if (!raf) raf = requestAnimationFrame(loop);
        });

        mouse.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            e.stopPropagation();          // keep eyes.js from resetting the cat's eyes

            const dxp = e.clientX - startPX;
            const dyp = e.clientY - startPY;
            moved = Math.max(moved, Math.hypot(dxp, dyp));

            // the mouse stays inside the pad zone
            const nx = clamp(startMX + dxp, lim.minX, lim.maxX);
            const ny = clamp(startMY + dyp, lim.minY, lim.maxY);

            // only the REAL mouse movement (after clamping) moves the cursor,
            // so pushing against the pad edge stops the cursor, like a real mouse
            const ax = nx - mx;
            const ay = ny - my;
            mx = nx; my = ny;

            cx += ax * CFG.sensX;
            cy += ay * CFG.sensY;
            render();
            updateHover();
            tellCat();

            tilt = calm ? 0 : clamp(ax * 1.2, -12, 12);
        });

        function end(cancelled) {
            if (!dragging) return;
            dragging = false;
            mouse.classList.remove('is-dragging');
            cursor.classList.remove('is-down');

            // a tap (not a drag) = click on whatever the cursor is over
            if (!cancelled && moved < 5) {
                const el = underCursor();
                if (el) (el.closest(CLICKABLE) || el).click();
            }
            if (CFG.recenterOnRelease) recenter();
        }
        mouse.addEventListener('pointerup', () => end(false));
        mouse.addEventListener('pointercancel', () => end(true));

        // glide the mouse back home WITHOUT moving the cursor
        function recenter() {
            const step = () => {
                mx += (0 - mx) * 0.18;
                my += (0 - my) * 0.18;
                if (Math.abs(mx) < 0.2 && Math.abs(my) < 0.2) { mx = my = 0; paint(); return; }
                paint();
                recenterRaf = requestAnimationFrame(step);
            };
            recenterRaf = requestAnimationFrame(step);
        }

        // the mouse leans a little while moving, then settles
        function loop() {
            tilt *= 0.85;
            paint();
            raf = (dragging || Math.abs(tilt) > 0.05) ? requestAnimationFrame(loop) : 0;
        }
    }

    function init() {
        initDrink();
        initMouse();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();