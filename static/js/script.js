// Pet the cat
const pet = document.querySelector('.pet');
if (pet) {
    const lines = ['Purrr…', 'Meow! Check my work below.', 'She approves this design.'];
    let n = 0;
    pet.addEventListener('click', () => {
        const cat = document.querySelector('.cat');
        cat.classList.remove('happy');
        void cat.getBoundingClientRect(); // restart the animation
        cat.classList.add('happy');
        document.querySelector('.purr').textContent = lines[n++ % lines.length];
    });
}

// Next illustration
const shot = document.querySelector('#shot');
if (shot) {
    const list = shot.dataset.list.split(' ');
    let i = 0;
    document.querySelector('#next').addEventListener('click', () => {
        i = (i + 1) % list.length;
        shot.src = list[i];
    });
}
// Highlight the nav link of the section on screen (landing page only)
const sections = ['home', 'work', 'about', 'contact'].map(id => document.getElementById(id));
if (sections.every(Boolean)) {
    const links = document.querySelectorAll('.nav nav a');
    const setActive = () => {
        let current = 'home';
        sections.forEach(sec => {
            if (sec.getBoundingClientRect().top <= window.innerHeight * 0.4) current = sec.id;
        });
        links.forEach(a => a.classList.toggle('on', a.dataset.section === current));
    };
    window.addEventListener('scroll', setActive, { passive: true });
    window.addEventListener('resize', setActive);
    setActive();
}

// "View all projects" opens a glass modal (without JavaScript it goes to /works)
const modal = document.querySelector('#all-works');
if (modal) {
    document.querySelector('#open-works').addEventListener('click', event => {
        event.preventDefault();
        modal.showModal();
    });
    modal.querySelector('.close').addEventListener('click', () => modal.close());
    // clicking the blurred area outside the box closes it
    modal.addEventListener('click', event => {
        if (event.target === modal) modal.close();
    });
}