/* ===== Configuration ===== */
const images = [
  { src: 'https://picsum.photos/id/1018/1600/1000', title: 'Mountain Lake' },
  { src: 'https://picsum.photos/id/1025/1600/1000', title: 'Majestic Eagle' },
  { src: 'https://picsum.photos/id/1035/1600/1000', title: 'Forest Path' },
  { src: 'https://picsum.photos/id/1041/1600/1000', title: 'Desert Dunes' },
  { src: 'https://picsum.photos/id/1043/1600/1000', title: 'Coastal Cliffs' }
];
const AUTOPLAY_INTERVAL = 3500;
/* ========================== */

const viewport = document.getElementById('viewport');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const playPauseBtn = document.getElementById('playPauseBtn');
const indexInput = document.getElementById('indexInput');
const dotsContainer = document.getElementById('dots');
const captionEl = document.getElementById('caption');
const counterEl = document.getElementById('counter');
const thumbsContainer = document.getElementById('thumbs');

let current = 0;
let slides = [];
let autoplay = false;
let autoplayTimer = null;

function loopIndex(i) {
  const n = images.length;
  return ((i % n) + n) % n;
}

function renderSlides() {
  viewport.innerHTML = '';
  slides = [];
  images.forEach((imgObj, i) => {
    const s = document.createElement('div');
    s.className = 'slide';
    s.style.opacity = '0';
    s.style.transform = 'translateX(0%)';
    const image = document.createElement('img');
    image.dataset.index = i;
    image.alt = imgObj.title || `Slide ${i+1}`;
    image.loading = 'lazy';
    image.src = imgObj.src;
    s.appendChild(image);
    viewport.appendChild(s);
    slides.push(s);
  });
  updateUI();
}

function updateUI() {
  const n = images.length;
  const prev = loopIndex(current - 1);
  const next = loopIndex(current + 1);

  slides.forEach((s, i) => {
    if (i === current) {
      s.style.opacity = '1';
      s.style.transform = 'translateX(0%)';
      s.style.zIndex = '3';
    } else if (i === prev) {
      s.style.opacity = '0';
      s.style.transform = 'translateX(-18%)';
    } else if (i === next) {
      s.style.opacity = '0';
      s.style.transform = 'translateX(18%)';
    } else {
      s.style.opacity = '0';
    }
  });

  captionEl.textContent = images[current].title || '';
  counterEl.textContent = `${current + 1} / ${n}`;

  dotsContainer.innerHTML = '';
  images.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === current ? ' active' : '');
    dot.dataset.index = i;
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  thumbsContainer.innerHTML = '';
  images.forEach((imgObj, i) => {
    const t = document.createElement('img');
    t.className = 'thumb' + (i === current ? ' active' : '');
    t.src = imgObj.src;
    t.alt = imgObj.title || `Thumbnail ${i+1}`;
    t.dataset.index = i;
    t.addEventListener('click', () => goTo(i));
    thumbsContainer.appendChild(t);
  });

  indexInput.value = current + 1;
}

function prev() { goTo(loopIndex(current - 1)); }
function nextSlide() { goTo(loopIndex(current + 1)); }
function goTo(i) {
  current = loopIndex(i);
  updateUI();
  resetAutoplayTimer();
}

function startAutoplay() {
  if (autoplay) return;
  autoplay = true;
  playPauseBtn.textContent = 'Pause';
  autoplayTimer = setInterval(nextSlide, AUTOPLAY_INTERVAL);
}

function stopAutoplay() {
  autoplay = false;
  playPauseBtn.textContent = 'Play';
  clearInterval(autoplayTimer);
  autoplayTimer = null;
}

function toggleAutoplay() {
  if (autoplay) stopAutoplay(); else startAutoplay();
}

function resetAutoplayTimer() {
  if (!autoplay) return;
  clearInterval(autoplayTimer);
  autoplayTimer = setInterval(nextSlide, AUTOPLAY_INTERVAL);
}

viewport.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') prev();
  if (e.key === 'ArrowRight') nextSlide();
});

prevBtn.addEventListener('click', prev);
nextBtn.addEventListener('click', nextSlide);
playPauseBtn.addEventListener('click', toggleAutoplay);

indexInput.addEventListener('change', (e) => {
  let v = parseInt(e.target.value, 10);
  if (isNaN(v)) { e.target.value = current + 1; return; }
  goTo(v - 1);
});

let touchStartX = null;
viewport.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });

viewport.addEventListener('touchend', (e) => {
  if (touchStartX === null) return;
  const dx = (e.changedTouches[0].clientX - touchStartX);
  if (Math.abs(dx) > 40) {
    if (dx > 0) prev(); else nextSlide();
  }
  touchStartX = null;
});

renderSlides();
viewport.addEventListener('click', () => viewport.focus());
