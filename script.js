const panels = [...document.querySelectorAll('.panel')];
let index = 0;
let locked = false;
const deck = document.getElementById('deck');
const bar = document.querySelector('.progress span');
const nav = document.querySelector('.side-nav');

panels.forEach((p, i) => {
  const b = document.createElement('button');
  b.title = p.dataset.title || `Section ${i + 1}`;
  b.addEventListener('click', () => go(i));
  nav.appendChild(b);
});
const navBtns = [...nav.children];

function go(i) {
  if (i < 0 || i >= panels.length || locked) return;
  index = i;
  locked = true;
  deck.style.transform = `translateY(-${index * 100}vh)`;
  update();
  setTimeout(() => locked = false, 780);
}

function update() {
  panels.forEach((p, i) => p.classList.toggle('active', i === index));
  navBtns.forEach((b, i) => b.classList.toggle('active', i === index));
  bar.style.width = `${((index + 1) / panels.length) * 100}%`;
  document.body.classList.toggle('on-title', index === 0);
}

window.addEventListener('wheel', e => {
  if (innerWidth <= 850) return;
  e.preventDefault();
  if (Math.abs(e.deltaY) < 12) return;
  go(index + (e.deltaY > 0 ? 1 : -1));
}, { passive: false });

window.addEventListener('keydown', e => {
  if (['ArrowDown', 'PageDown', ' '].includes(e.key)) go(index + 1);
  if (['ArrowUp', 'PageUp'].includes(e.key)) go(index - 1);
});

let y0 = null;
window.addEventListener('touchstart', e => y0 = e.touches[0].clientY, { passive: true });
window.addEventListener('touchend', e => {
  if (y0 === null || innerWidth <= 850) return;
  const dy = y0 - e.changedTouches[0].clientY;
  if (Math.abs(dy) > 45) go(index + (dy > 0 ? 1 : -1));
  y0 = null;
}, { passive: true });

function participantClass(name) {
  return 'participant-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function setupParticipants() {
  const view = document.querySelector('.participant-view');
  const dots = document.querySelector('.participant-dots');
  let pIndex = 0;

  PARTICIPANTS.forEach((p, i) => {
    const [name, image, bio] = p;
    const card = document.createElement('article');
    card.className = `participant-card ${participantClass(name)}`;
    card.innerHTML = `
      <div class="participant-media" style="--participant-bg: url('${image}')">
        <img src="${image}" alt="${name}">
      </div>
      <div class="participant-copy">
        <h2>${name}</h2>
        <p>${bio}</p>
      </div>`;
    view.appendChild(card);

    const d = document.createElement('button');
    d.addEventListener('click', () => show(i));
    dots.appendChild(d);
  });

  const cards = [...view.children];
  const dotBtns = [...dots.children];

  function show(i) {
    pIndex = (i + PARTICIPANTS.length) % PARTICIPANTS.length;
    cards.forEach((c, n) => c.classList.toggle('active', n === pIndex));
    dotBtns.forEach((d, n) => d.classList.toggle('active', n === pIndex));
  }

  document.querySelector('.part-btn.prev').onclick = () => show(pIndex - 1);
  document.querySelector('.part-btn.next').onclick = () => show(pIndex + 1);
  show(0);
}

function setupGallery() {
  const wrap = document.querySelector('.gallery-wrap');
  const count = document.querySelector('.gallery-count');
  let g = 0;

  EXTRA_IMAGES.forEach((src, i) => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = `Extra gallery image ${i + 1}`;
    wrap.appendChild(img);
  });

  const imgs = [...wrap.children];

  function show(i) {
    g = (i + imgs.length) % imgs.length;
    imgs.forEach((im, n) => im.classList.toggle('active', n === g));
    count.textContent = `${String(g + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
  }

  document.querySelector('.gallery-prev').onclick = () => show(g - 1);
  document.querySelector('.gallery-next').onclick = () => show(g + 1);
  wrap.addEventListener('click', () => show(g + 1));
  show(0);
}

// Always start on the actual Counterforts title artwork when opened or refreshed.
window.addEventListener('pageshow', () => {
  index = 0;
  deck.style.transform = 'translateY(0)';
  update();
});

setupParticipants();
setupGallery();
update();
