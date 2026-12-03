import { gsap, ScrollTrigger, initShell, getLenis, setBg, paint, reveal, esc, reduce, coarse, BASE } from './shell.js';
import { initLiquid } from './liquid.js';
import { PROJECTS, loadProjects, loadSettings, cached } from './content.js';

const ready = initShell();
const mobileNative = matchMedia('(max-width: 860px), (prefers-reduced-motion: reduce)');

const toSlug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slugOf = p => p.slug || toSlug(p.title);

/* ---------- 0) MARQUEE kinetic intre .about si .work ---------- */
(function injectMarquee() {
  const work = document.getElementById('work');
  if (!work || reduce) return;
  const words = ['Growth', 'Strategy', 'AI', 'Equestrian', 'Boston', 'MBA', 'Rider'];
  const seq = words.map(w => `<span>${w}</span><span class="msep" aria-hidden="true">◆</span>`).join('');
  const m = document.createElement('div');
  m.className = 'marquee';
  m.setAttribute('aria-hidden', 'true');
  m.innerHTML = `<div class="marquee-inner">${seq}${seq}</div>`;
  work.parentNode.insertBefore(m, work);
})();

/* ---------- 0b) EQUESTRIAN — imbogatire vizuala ---------- */
(function enhanceEquestrian() {
  const equ = document.getElementById('equestrian');
  if (!equ || equ.querySelector('.equ-watermark')) return;
  const wm = document.createElement('span');
  wm.className = 'equ-watermark';
  wm.setAttribute('aria-hidden', 'true');
  wm.textContent = 'E/W';
  equ.insertBefore(wm, equ.firstChild);
  const grid = equ.querySelector('.equ-grid');
  if (grid) {
    const ribbon = document.createElement('span');
    ribbon.className = 'equ-ribbon';
    ribbon.setAttribute('aria-hidden', 'true');
    grid.appendChild(ribbon);
  }
  const copy = equ.querySelector('.equ-copy');
  const p = copy?.querySelector('.equ-p');
  if (copy && p && !copy.querySelector('.equ-pull')) {
    const pull = document.createElement('p');
    pull.className = 'equ-pull';
    pull.setAttribute('aria-hidden', 'true');
    pull.innerHTML = '<em>Two</em> disciplines.<br><span>One</span> goal.';
    copy.insertBefore(pull, p.nextSibling);
  }
})();

/* ---------- 1) HERO: liquid reveal ---------- */
const hero = document.getElementById('hero');
const liquid = initLiquid(document.getElementById('hero-frame'), document.getElementById('reveal'), { base: BASE, reduce, coarse, events: hero });
addEventListener('resize', liquid.size);
let heroVisible = true;
new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(hero);
(function loop(now) { requestAnimationFrame(loop); if (heroVisible) liquid.draw(now); })(0);

const nameParts = gsap.utils.toArray('.name .m > span');
if (reduce) gsap.set(nameParts, { opacity: 1 });
else gsap.fromTo(nameParts, { yPercent: 112, opacity: 1 }, { yPercent: 0, duration: 1.4, stagger: 0.16, ease: 'power4.out', paused: true, id: 'nameIn' });
ready.then(() => gsap.getById?.('nameIn')?.play());
gsap.fromTo('.hero-meta > *', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, delay: 0.2, ease: 'power3.out', paused: true, id: 'metaIn' });
ready.then(() => gsap.getById('metaIn')?.play());

/* ---------- 2) ABOUT: statement scrub ---------- */
const HL = /(Artificial Intelligence|Northeastern|MBA)/g;
const st = document.getElementById('statement');
let wordTween;
function statement(text) {
  wordTween?.scrollTrigger?.kill(); wordTween?.kill();
  let on = false;
  st.innerHTML = text.replace(HL, '\u0001$1\u0002').split(' ').map(t => {
    if (t.includes('\u0001')) on = true;
    const w = `<span class="w${on ? ' hl' : ''}">${esc(t.replace(/[\u0001\u0002]/g, ''))}</span>`;
    if (t.includes('\u0002')) on = false;
    return w;
  }).join(' ');
  if (reduce) return;
  wordTween = gsap.fromTo(st.querySelectorAll('.w'), { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: st, start: 'top 82%', end: 'bottom 50%', scrub: true } });
}
statement(st.textContent);

/* ---------- 3) WORK: showcase orizontal (slide → project.html?slug=...) ---------- */
const track = document.getElementById('track'), hs = document.getElementById('hscroll');
const pbar = document.getElementById('pbar'), cur = document.getElementById('cur'), tot = document.getElementById('tot');
let slides = cached('projects') || PROJECTS;
function renderSlides(list) {
  slides = list;
  track.innerHTML = list.map((p, i) => `<a class="slide" href="project.html?slug=${encodeURIComponent(slugOf(p))}" data-cursor="${mobileNative.matches ? '' : 'View'}" aria-label="${esc(p.title)}, open case study">
    <div class="slide-img" role="img" aria-label="${esc(p.alt || p.title)}" style="--c1:${p.color1 || '#3a3530'};--c2:${p.color2 || '#141210'}" ${p.img ? `data-img="${esc(p.img)}"` : ''}></div>
    <span class="slide-n">${String(i + 1).padStart(2, '0')}</span>
    <h3 class="slide-t">${esc(p.title)}</h3>
    <p class="slide-d mono">${[p.role, p.result].filter(Boolean).map(esc).join('<br>')}</p></a>`).join('');
  paint(track); tot.textContent = String(list.length).padStart(2, '0');
  progress(0);
}
function progress(p) {
  const n = slides.length;
  pbar.style.transform = `scaleX(${Math.max(0.04, p)})`;
  cur.textContent = String(Math.min(n, Math.round(p * (n - 1)) + 1)).padStart(2, '0');
}
renderSlides(slides);

const mm = gsap.matchMedia();
mm.add('(min-width: 861px) and (prefers-reduced-motion: no-preference)', () => {
  const dist = () => Math.max(0, track.scrollWidth - hs.clientWidth);
  const tween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: {
    trigger: '#work', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
    onUpdate: self => progress(self.progress) } });
  const st = tween.scrollTrigger;
  const go = i => getLenis()?.scrollTo(st.start + (i / Math.max(1, slides.length - 1)) * (st.end - st.start), { duration: 1.2 });
  const idx = () => Math.round(st.progress * (slides.length - 1));
  const prev = () => go(Math.max(0, idx() - 1)), next = () => go(Math.min(slides.length - 1, idx() + 1));
  document.getElementById('prev').onclick = prev; document.getElementById('next').onclick = next;
  let down = false, sx = 0, s0 = 0, moved = 0;
  const onDown = e => { down = true; sx = e.clientX; s0 = scrollY; moved = 0; };
  const onMove = e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); getLenis()?.scrollTo(s0 - dx * 1.5, { immediate: true }); };
  const onUp = () => (down = false);
  const noClick = e => { if (moved > 6) { e.preventDefault(); moved = 0; } };
  track.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp);
  track.addEventListener('click', noClick, true); track.addEventListener('dragstart', e => e.preventDefault());
  return () => { removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); track.removeEventListener('pointerdown', onDown); track.removeEventListener('click', noClick, true); };
});
mm.add('(max-width: 860px), (prefers-reduced-motion: reduce)', () => {
  const onScroll = () => progress(hs.scrollWidth > hs.clientWidth ? hs.scrollLeft / (hs.scrollWidth - hs.clientWidth) : 0);
  hs.addEventListener('scroll', onScroll, { passive: true });
  const step = d => hs.scrollBy({ left: d * (hs.clientWidth * 0.8), behavior: 'smooth' });
  document.getElementById('prev').onclick = () => step(-1); document.getElementById('next').onclick = () => step(1);
  return () => hs.removeEventListener('scroll', onScroll);
});

/* ---------- 4) EQUESTRIAN parallax ---------- */
if (!reduce) {
  const figures = gsap.utils.toArray('.equ-fr');
  const copy = document.querySelector('.equ-copy');
  const pull = document.querySelector('.equ-pull');
  const watermark = document.querySelector('.equ-watermark');
  figures.forEach((el, i) => {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 45%', scrub: true } });
    gsap.fromTo(el.querySelector('.equ-img'), { yPercent: -8, scale: 1.14 }, { yPercent: 8, scale: 1.14, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    const dir = i === 0 ? -1 : 1;
    gsap.fromTo(el, { rotate: dir * 2.5, yPercent: dir * 4 }, { rotate: 0, yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 40%', scrub: 1 } });
  });
  if (copy) gsap.fromTo(copy, { yPercent: 4 }, { yPercent: -4, ease: 'none',
    scrollTrigger: { trigger: copy, start: 'top bottom', end: 'bottom top', scrub: true } });
  if (pull) gsap.fromTo(pull, { scale: 0.94, opacity: 0.4 }, { scale: 1, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: pull, start: 'top 90%', end: 'top 40%', scrub: true } });
  if (watermark) gsap.fromTo(watermark, { xPercent: -3 }, { xPercent: 3, ease: 'none',
    scrollTrigger: { trigger: '#equestrian', start: 'top bottom', end: 'bottom top', scrub: 2 } });
}

/* ---------- 5) EVENTS: clip-path reveal + parallax pe poze ---------- */
if (!reduce) {
  gsap.utils.toArray('.ev-fr').forEach(el => {
    const img = el.querySelector('.ev-img');
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 60%', scrub: true } });
    gsap.fromTo(img, { scale: 1.18, yPercent: -4 }, { scale: 1.02, yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

reveal();

/* ---------- Sanity ---------- */
loadSettings().then(s => { if (s.statement) statement(s.statement); ScrollTrigger.refresh(); });
loadProjects().then(list => { if (list) { renderSlides(list); ScrollTrigger.refresh(); } });