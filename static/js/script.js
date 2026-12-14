// Mobile menu
const btn = document.querySelector('.menu-btn');
const menu = document.querySelector('#menu');
if (btn && menu) {
    btn.addEventListener('click', () => {
        const open = menu.classList.toggle('open');
        btn.setAttribute('aria-expanded', open);
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    const closeMenu = () => {
        menu.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Open menu');
    };
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 760) closeMenu(); });
}

// Feed the cat: she grows a little and gets a nicer outfit each time
function initCat() {
    const cat = document.querySelector('.cat');
    if (cat) {
        const catBtn = document.querySelector('.cat-btn');
        const feedBtn = document.querySelector('.pet');
        const purr = document.querySelector('.purr');
        const buddy = document.querySelector('.buddy');
        const pieces = cat.querySelectorAll('.o');
        const bits = ['</>', '{ }', '();', '=>', 'git', '<div>'];
        const lines = [
            'Yum, a <div>! Here is a cozy scarf.',
            'Semicolons! Now I can read your code.',
            'Clean commits. I deserve a beret.',
            'Fully dressed! Even my owl came.',
        ];
        const MAX = lines.length;
        let level = 0;

        const dress = () => {
            catBtn.style.setProperty('--grow', 1 + level * 0.07);
            pieces.forEach(el => el.classList.toggle('on', Number(el.dataset.min) <= level));
        };

        const flyBit = () => {
            const bit = document.createElement('span');
            bit.className = 'bit';
            bit.textContent = bits[Math.floor(Math.random() * bits.length)];
            const startX = feedBtn.offsetLeft + 10;
            bit.style.left = startX + 'px';
            bit.style.top = feedBtn.offsetTop - 6 + 'px';
            const startY = feedBtn.offsetTop - 6;
            bit.style.setProperty('--dx', (catBtn.offsetLeft + catBtn.offsetWidth / 2 - startX) + 'px');
            bit.style.setProperty('--dy', (catBtn.offsetTop + catBtn.offsetHeight * 0.55 - startY) + 'px');
            buddy.appendChild(bit);
            bit.addEventListener('animationend', () => bit.remove());
        };

        const feed = () => {
            flyBit();
            level = level >= MAX ? 0 : level + 1;
            purr.textContent = level === 0 ? 'Back to basics. Feed me codes again.' : lines[level - 1];
            cat.classList.remove('happy');
            void cat.getBoundingClientRect(); // restart the animation
            cat.classList.add('happy');
            dress();
        };

        feedBtn.addEventListener('click', feed);
        catBtn.addEventListener('click', feed);
    }
}

// Scroll reveal: content floats up as it enters the screen
function initReveal() {
    const revealTargets = document.querySelectorAll([
        '.hero-text > *', '.buddy', '.marquee', '.h2', '.card', '.center',
        '.page-title > *', '.copy > *', '.about-img', '.honours h2', '.rows li',
        '.case-head > *', '.case-row', '.case > p', '.cta > *',
        '.contact-img', '.contact h1', '.contact > div > p', '.contact form > *',
    ].join(','));

    if ('IntersectionObserver' in window && revealTargets.length) {
        const count = new Map();               // stagger siblings a little
        revealTargets.forEach(el => {
            const n = count.get(el.parentElement) || 0;
            count.set(el.parentElement, n + 1);
            el.classList.add('reveal');
            el.style.setProperty('--d', (n % 4) * 0.09 + 's');
        });
        const done = el => {                   // give normal hover transitions back
            el.classList.remove('reveal', 'in');
            el.style.removeProperty('--d');
        };
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                el.classList.add('in');
                io.unobserve(el);
                setTimeout(() => done(el), 1400);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        revealTargets.forEach(el => io.observe(el));
    } else {
        document.documentElement.classList.remove('js');   // never leave content hidden
    }
}

// Page content setup. nav.js calls this again after it swaps in a new page.
window.initPage = () => { initCat(); initReveal(); };
window.initPage();

// Theme toggle: light is the default, dark is the Christmas theme
const root = document.documentElement;
const themeBtn = document.querySelector('.theme-btn');
const snow = document.querySelector('#snow');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
let snowing = false;

// One snowflake drawn once on a small canvas, then stamped many times (fast and crisp)
function makeFlake(kind) {
    const S = 64, R = 26;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    g.translate(S / 2, S / 2);
    g.strokeStyle = g.fillStyle = '#fff';
    g.lineCap = 'round';
    g.lineWidth = kind === 2 ? 3 : 4;
    g.shadowColor = 'rgba(255,255,255,.8)';
    g.shadowBlur = 4;
    for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate(i * Math.PI / 3);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -R);
        if (kind === 0) {                 // fern: two pairs of branches
            for (const k of [0.45, 0.72]) {
                const y = -R * k, b = R * 0.3;
                g.moveTo(0, y); g.lineTo(-b, y - b);
                g.moveTo(0, y); g.lineTo(b, y - b);
            }
        } else if (kind === 1) {          // star: one pair of branches
            const y = -R * 0.6, b = R * 0.28;
            g.moveTo(0, y); g.lineTo(-b, y - b);
            g.moveTo(0, y); g.lineTo(b, y - b);
        } else {                          // plain: a short cross bar
            g.moveTo(-R * 0.18, -R * 0.7);
            g.lineTo(R * 0.18, -R * 0.7);
        }
        g.stroke();
        g.restore();
    }
    g.beginPath();
    g.arc(0, 0, 3.5, 0, Math.PI * 2);
    g.fill();
    return c;
}

let snowRun = 0;

// Snowflake sprites: drawn once, then stamped many times (fast and crisp)
function makeFlake(kind) {
    const R = 24;                                   // sprite radius in CSS px
    const dpr = window.devicePixelRatio || 1;
    const c = document.createElement('canvas');
    c.width = c.height = Math.ceil(R * 2 * dpr);
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.translate(R, R);
    g.strokeStyle = '#fff';
    g.fillStyle = '#fff';
    g.lineCap = 'round';
    g.shadowColor = 'rgba(255,255,255,.7)';
    g.shadowBlur = 3;
    const L = R - 4;                                // arm length
    for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate(i * Math.PI / 3);
        g.lineWidth = kind === 0 ? 2.2 : 1.8;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); g.stroke();
        g.lineWidth = 1.5;
        // little branches on each arm
        const spots = kind === 0 ? [] : kind === 1 ? [0.55] : [0.4, 0.68];
        for (const s of spots) {
            const y = -L * s, len = L * (kind === 1 ? 0.32 : 0.28 + (0.68 - s) * 0.3);
            g.beginPath();
            g.moveTo(0, y); g.lineTo(len * 0.8, y - len * 0.7);
            g.moveTo(0, y); g.lineTo(-len * 0.8, y - len * 0.7);
            g.stroke();
        }
        if (kind === 0) {                           // tiny diamond tip
            g.beginPath(); g.arc(0, -L, 1.6, 0, Math.PI * 2); g.fill();
        }
        g.restore();
    }
    g.beginPath(); g.arc(0, 0, kind === 2 ? 2.4 : 1.8, 0, Math.PI * 2); g.fill();
    return c;
}

function startSnow() {
    if (snowing || !snow || calm.matches) return;
    snowing = true;
    const g = snow.getContext('2d');
    const sprites = [makeFlake(0), makeFlake(1), makeFlake(2)];
    let w = 0, h = 0, flakes = [], last = performance.now(), time = 0;

    const spawn = (fromTop) => {
        const depth = Math.random();                // 0 = far, 1 = near
        return {
            x: Math.random() * w,
            y: fromTop ? -30 : Math.random() * h,
            size: 9 + depth * 20,                   // flake width in px
            fall: 22 + depth * 48,                  // px per second: slow and dreamy
            alpha: 0.35 + depth * 0.6,
            sway: 8 + Math.random() * 22,
            freq: 0.35 + Math.random() * 0.6,
            phase: Math.random() * Math.PI * 2,
            rot: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.9,      // radians per second
            img: sprites[Math.floor(Math.random() * 3)],
            drift: 0,
        };
    };

    const fit = () => {
        const dpr = window.devicePixelRatio || 1;
        w = window.innerWidth;
        h = window.innerHeight;
        snow.width = w * dpr;
        snow.height = h * dpr;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.min(80, Math.round(w / 18));
        flakes = Array.from({ length: n }, () => spawn(false));
    };
    fit();
    window.addEventListener('resize', fit);

    const tick = (now) => {
        if (!snowing) { window.removeEventListener('resize', fit); g.clearRect(0, 0, w, h); return; }
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        time += dt;
        const wind = Math.sin(time * 0.25) * 14;    // soft breeze that comes and goes
        g.clearRect(0, 0, w, h);
        for (const f of flakes) {
            f.y += f.fall * dt;
            f.drift += wind * (0.4 + f.size / 30) * dt;
            f.rot += f.spin * dt;
            const x = f.x + f.drift + Math.sin(time * f.freq + f.phase) * f.sway;
            if (f.y > h + 30 || x < -40 || x > w + 40) Object.assign(f, spawn(true));
            g.save();
            g.globalAlpha = f.alpha;
            g.translate(x, f.y);
            g.rotate(f.rot);
            g.drawImage(f.img, -f.size / 2, -f.size / 2, f.size, f.size);
            g.restore();
        }
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

function stopSnow() { snowing = false; }

function setTheme(mode, save) {
    const dark = mode === 'dark';
    if (dark) root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    if (themeBtn) {
        themeBtn.setAttribute('aria-pressed', dark);
        themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark Christmas theme');
    }
    if (save) { try { localStorage.setItem('theme', mode); } catch (e) { } }
    dark ? startSnow() : stopSnow();
}

setTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
}

// Music player: play/pause, spinning CD, and resume on the next page
{
    const box = document.querySelector('.music');
    if (box) {
        const audio = box.querySelector('audio');
        const playBtn = box.querySelector('.play-btn');
        const load = key => { try { return sessionStorage.getItem(key); } catch (e) { return null; } };
        const save = (key, value) => { try { sessionStorage.setItem(key, value); } catch (e) { } };

        const show = playing => {
            box.classList.toggle('playing', playing);
            playBtn.textContent = playing ? '\u275A\u275A' : '\u25B6\uFE0E';
            playBtn.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
        };

        audio.addEventListener('play', () => show(true));
        audio.addEventListener('pause', () => show(false));
        audio.addEventListener('error', () => {
            box.querySelector('small').textContent = 'MP3 file not found';
        });

        playBtn.addEventListener('click', () => {
            if (audio.paused) {
                save('music', 'on');
                audio.play().catch(() => show(false));
            } else {
                save('music', 'off');
                audio.pause();
            }
        });

        // Remember where the song is (while it plays, and when leaving the page)
        const remember = () => {
            save('musicTime', audio.currentTime);
            save('musicSavedAt', Date.now());
        };
        audio.addEventListener('timeupdate', remember);
        window.addEventListener('pagehide', remember);

        // Resume on the new page: jump to the saved spot, plus the time the page took to load,
        // so the song continues almost without a gap instead of restarting or repeating a bit.
        const wasPlaying = load('music') === 'on';
        let resumeAt = Number(load('musicTime')) || 0;
        if (wasPlaying) resumeAt += Math.max(0, (Date.now() - Number(load('musicSavedAt') || Date.now())) / 1000);

        const resume = () => {
            if (audio.duration) resumeAt %= audio.duration;   // song loops
            audio.currentTime = resumeAt;
            if (!wasPlaying) return;
            audio.play().catch(() => {
                // The browser blocked autoplay: start on the visitor's first click, key or touch
                show(false);
                const go = () => audio.play().catch(() => { });
                ['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
                    document.addEventListener(ev, go, { once: true, passive: true }));
            });
        };

        // Set the time only after the file info is loaded (setting it earlier gets ignored)
        if (audio.readyState >= 1) resume();
        else audio.addEventListener('loadedmetadata', resume, { once: true });
    }
}