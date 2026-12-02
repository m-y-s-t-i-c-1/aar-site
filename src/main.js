import './site.css';
import { gsap, ScrollTrigger, initShell, getLenis, setBg, paint, reveal, glow, esc, reduce, coarse, BASE } from './shell.js';
import { initLiquid } from './liquid.js';
import { PROJECTS, loadProjects, loadSettings, fillContact } from './content.js';

const ready = initShell();
const mobileNative = matchMedia('(max-width: 860px), (prefers-reduced-motion: reduce)');

/* ---------- 1) HERO: liquid reveal pe tot ecranul ---------- */
const hero = document.getElementById('hero');
const liquid = initLiquid(hero, document.getElementById('reveal'), { base: BASE, reduce, coarse });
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

/* ---------- 2) ABOUT: fraza se aprinde cuvant cu cuvant, termenii cheie in rosu ---------- */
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

/* ---------- 3) WORK: showcase orizontal (pin pe desktop, swipe nativ pe mobil) ---------- */
const track = document.getElementById('track'), hs = document.getElementById('hscroll');
const pbar = document.getElementById('pbar'), cur = document.getElementById('cur'), tot = document.getElementById('tot');
let slides = PROJECTS;
function renderSlides(list) {
  slides = list;
  track.innerHTML = list.map((p, i) => `<a class="slide" href="projects.html" data-cursor="${mobileNative.matches ? '' : 'View'}" aria-label="${esc(p.title)}, see projects">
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
renderSlides(PROJECTS);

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
  // trage cu mouse-ul: deplaseaza scroll-ul, deci si showcase-ul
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

/* ---------- 4) EQUESTRIAN: clip-path reveal + parallax usor ---------- */
if (!reduce) {
  gsap.utils.toArray('.equ-fr').forEach((el, i) => {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 45%', scrub: true } });
    gsap.fromTo(el.querySelector('.equ-img'), { yPercent: -8, scale: 1.12 }, { yPercent: 8, scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- 5) CONTACT ---------- */
glow(document.querySelector('.cta'));
reveal();

/* ---------- continut din Sanity (peste cel implicit, fara sa blocheze pagina) ---------- */
loadSettings().then(s => {
  if (s.statement) statement(s.statement);
  fillContact(s);
  ScrollTrigger.refresh();
});
loadProjects().then(list => { if (list) { renderSlides(list); ScrollTrigger.refresh(); } });
