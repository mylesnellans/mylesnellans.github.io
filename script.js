// Footer year
const yr = document.getElementById('yr');
if (yr) yr.textContent = new Date().getFullYear();

// Highlight the current page in the nav
const here = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav nav a').forEach(a => {
  if (a.getAttribute('href') === here) a.classList.add('active');
});

// Lightbox: click any photo in the main content to view it full size
const lb = document.getElementById('lightbox');
if (lb) {
  document.querySelectorAll('main img:not(.avatar):not(.explore-card img)').forEach(img => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => {
      lb.querySelector('img').src = img.src;
      lb.querySelector('img').alt = img.alt;
      const cap = img.closest('figure')?.querySelector('figcaption');
      lb.querySelector('p').textContent = cap ? cap.textContent : img.alt;
      lb.hidden = false;
    });
  });
  lb.addEventListener('click', () => lb.hidden = true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });
}

// ---------- Scroll animations ----------
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Reading-progress bar along the top
const bar = document.createElement('div');
bar.className = 'scroll-progress';
document.body.appendChild(bar);

// Elements that fade/slide in as they scroll into view
const revealTargets = [
  ['.hero .avatar', 'reveal-left'],
  ['.hero > div', 'reveal-right'],
  ['.page-header .wrap', 'reveal'],
  ['h2', 'reveal'],
  ['.two-col > *', 'reveal'],
  ['.project', 'reveal'],
  ['.project-num, .project-meta, .project-index a', 'reveal-left'],
  ['.project-body > *', 'reveal'],
  ['.explore-card', 'reveal-zoom'],
  ['.outreach-card', 'reveal'],
  ['.gallery figure', 'reveal-zoom'],
  ['h3.sub, .pubs li', 'reveal-left'],
  ['.contact-list li', 'reveal-left'],
];

if (!reduceMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('motion');
  revealTargets.forEach(([sel, cls]) => {
    const els = document.querySelectorAll(sel);
    els.forEach((el, i) => {
      el.classList.add(cls);
      // stagger siblings in grids/lists so they cascade in
      const sibIndex = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.transitionDelay = `${Math.min(sibIndex, 6) * 90}ms`;
    });
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom').forEach(el => io.observe(el));
}

// Per-frame scroll effects: progress bar, header shadow, gentle parallax
const nav = document.querySelector('.nav');
const parallax = reduceMotion ? [] : document.querySelectorAll('.project img, .project-body img, .side-photo img, .outreach-card img');
let ticking = false;
function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (nav) nav.classList.toggle('scrolled', y > 10);
  parallax.forEach(img => {
    const r = img.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const offset = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1
    img.style.objectPosition = `50% ${50 + offset * 18}%`; // drift the crop, no overflow
  });
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();
