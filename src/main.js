import { gsap, ScrollTrigger, initShell, tones, setBar, setBg, paint, reveal, esc, reduce, coarse, BASE } from './shell.js';
import { initLiquid } from './liquid.js';
import { PROJECTS, CATS, loadProjects, loadSettings, cached } from './content.js';

const html = document.documentElement;
const ready = initShell();
const pad = n => String(n).padStart(2, '0');
const toSlug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slugOf = p => p.slug || toSlug(p.title);

/* ───────── 1) HERO: liquid reveal full-fluid ───────── */
const hero = document.getElementById('hero');
const liquid = initLiquid(document.getElementById('hero-frame'), document.getElementById('reveal'), { base: BASE, reduce, coarse, events: hero });
addEventListener('resize', liquid.size);
let heroVisible = true;
new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(hero);
(function loop(now) { requestAnimationFrame(loop); if (heroVisible) liquid.draw(now); })(0);
document.getElementById('hint').textContent = coarse ? 'Drag to reveal' : 'Move to reveal';

const nameIn = gsap.utils.toArray('.name .m > span');
if (!reduce) gsap.set(nameIn, { yPercent: 112 });
ready.then(() => {
  liquid.intro();
  if (!reduce) {
    gsap.to(nameIn, { yPercent: 0, duration: 1.5, stagger: 0.16, ease: 'power4.out' });
    gsap.from('.hero-meta > *, .hero-tag', { opacity: 0, y: 14, duration: 1, stagger: 0.08, delay: 0.4, ease: 'power3.out' });
  }
});
if (!reduce) {
  gsap.to('.name .m:first-of-type', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.name .m:last-of-type', { xPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#hero-frame', { yPercent: -7, scale: 1.05, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
}

/* ───────── interludiu: Growth / Strategy / & AI, dezvaluite succesiv la scroll ───────── */
(function interlude() {
  const sec = document.getElementById('inter');
  if (!sec || reduce) return;
  const ls = gsap.utils.toArray('.inter-l', sec);
  html.classList.add('inter-js');
  gsap.set(ls, { clipPath: 'inset(100% 0 0 0)', yPercent: 24, scale: .86 });
  const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: '+=260%', scrub: .5, pin: true, anticipatePin: 1, refreshPriority: 10 } });
  ls.forEach((l, i) => {
    tl.to(l, { clipPath: 'inset(0% 0 0 0)', yPercent: 0, scale: 1, duration: 1, ease: 'power2.out' });
    if (i < ls.length - 1) tl.to(l, { clipPath: 'inset(0 0 100% 0)', yPercent: -20, scale: 1.06, duration: .7, ease: 'power2.in' }, '+=.25');
  });
  tl.to({}, { duration: .35 });
  ScrollTrigger.sort();
  requestAnimationFrame(() => ScrollTrigger.refresh());
})();


/* ───────── GENIE: cadrele se scurg dintr-un punct (ca o sticla) si se strang la loc, scroll-scrub ───────── */
(function genie() {
  const sec = document.getElementById('gen');
  if (!sec) return;
  const fr = gsap.utils.toArray('.gen-f', sec), cap = document.getElementById('gcap');
  const caps = ['GAI World — Boston', 'TechCrunch Founder Summit — Boston', 'Between sessions — Boston'];
  if (reduce || fr.length < 2) { sec.classList.add('static'); return; }
  // 6 puncte: stanga-sus, dreapta-sus, dreapta-mijloc, dreapta-jos, stanga-jos, stanga-mijloc
  const P = a => `polygon(${a.map(([x, y]) => `${x}% ${y}%`).join(',')})`;
  const dot = y => P([[47, y], [53, y], [53, y], [53, y], [47, y], [47, y]]);
  const neck = P([[40, 0], [60, 0], [56, 52], [100, 100], [0, 100], [44, 52]]);
  const full = P([[0, 0], [100, 0], [100, 50], [100, 100], [0, 100], [0, 50]]);
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + fr.length * innerHeight * 0.9, pin: true, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true } });
  fr.forEach((f, i) => {
    const t = i * 2.4, img = f.firstElementChild;
    gsap.set(f, { clipPath: dot(100) });
    tl.call(() => { cap.textContent = caps[i] || ''; }, null, t)
      .fromTo(f, { clipPath: dot(100), skewX: 0 }, { clipPath: neck, skewX: i % 2 ? -7 : 7, duration: .8, ease: 'power2.in' }, t)
      .fromTo(img, { scaleY: 1.35, yPercent: 14 }, { scaleY: 1, yPercent: 0, duration: 1.4, ease: 'power3.out' }, t)
      .to(f, { clipPath: full, skewX: 0, duration: .7, ease: 'power3.out' }, t + .8)
      .to({}, { duration: .5 })
      .to(f, { clipPath: dot(0), skewX: i % 2 ? 6 : -6, duration: .9, ease: 'power2.inOut' }, t + 2);
    tl.to(img, { scaleY: 1.3, yPercent: -12, duration: .9, ease: 'power2.inOut' }, t + 2);
  });
})();
