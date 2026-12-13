// The cat's eyes follow the cursor while it is inside the laptop frame.
// Outside the frame, the eyes look straight ahead again.
(() => {
    const cat = document.querySelector('.cat');
    const frame = document.querySelector('.lid');
    if (!cat || !frame) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const dots = cat.querySelectorAll('.eyes circle'); // iris, pupil and shine of both eyes
    const MAX_X = 4;     // how far the eyes can move (SVG units)
    const MAX_Y = 4.5;
    const REACH = 260;   // distance (px) at which the eyes are fully turned

    const look = (x, y) => {
        dots.forEach(d => { d.style.transform = `translate(${x}px, ${y}px)`; });
    };

    const onMove = e => {
        const f = frame.getBoundingClientRect();
        const inside = e.clientX >= f.left && e.clientX <= f.right &&
            e.clientY >= f.top && e.clientY <= f.bottom;
        if (!inside) { look(0, 0); return; }

        // centre of the cat's eyes on screen (eyes sit near x=130, y=112 in a 260x250 drawing)
        const c = cat.getBoundingClientRect();
        const ex = c.left + c.width * (130 / 260);
        const ey = c.top + c.height * (112 / 250);
        const dx = e.clientX - ex;
        const dy = e.clientY - ey;
        const dist = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, dist / REACH);
        look((dx / dist) * MAX_X * k, (dy / dist) * MAX_Y * k);
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', () => look(0, 0));
    window.addEventListener('blur', () => look(0, 0));
})();