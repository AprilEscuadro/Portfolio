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