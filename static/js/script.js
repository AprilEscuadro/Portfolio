// Mobile menu
const btn = document.querySelector('.menu-btn');
const menu = document.querySelector('#menu');
if (btn && menu) {
    btn.addEventListener('click', () => {
        const open = menu.classList.toggle('open');
        btn.setAttribute('aria-expanded', open);
    });
}

// Feed the cat: she grows a little and gets a nicer outfit each time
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

// Scroll reveal: content floats up as it enters the screen
const revealTargets = document.querySelectorAll([
    '.hero-text > *', '.buddy', '.marquee', '.h2', '.card', '.center',
    '.page-title > *', '.copy > *', '.about-img', '.honours h2', '.rows li',
    '.case-head > *', '.case-row', '.case > p',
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