import { gsap, ScrollTrigger, initShell, reduce, coarse, BASE } from './shell.js';
import { initLiquid } from './liquid.js';

const ready = initShell();

/* ───────── 1) HERO: liquid cursor reveal (referinta Lando Norris / OFF+BRAND) ───────── */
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
    gsap.to(nameIn, { yPercent: 0, duration: 1.4, ease: 'power4.out' });
    gsap.from('.tag, .hint', { opacity: 0, y: 14, duration: 1, stagger: 0.1, delay: 0.5, ease: 'power3.out' });
  }
});
if (!reduce) gsap.to('#hero-frame', { yPercent: -7, scale: 1.05, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

/* ───────── 2) Text care se citeste pe masura ce derulezi ───────── */
const about = document.getElementById('about');
if (about && !reduce) {
  ScrollTrigger.create({ trigger: about, start: 'top 85%', end: 'bottom 30%', onUpdate: self => about.style.setProperty('--p', (self.progress * 135 - 15).toFixed(1) + '%') });
  about.style.setProperty('--p', '-15%');
}

/* ───────── 3) GENIE: cadrele se scurg dintr-un punct si se strang la loc, scroll-scrub (referinta Synchronized) ───────── */
(function genie() {
  const sec = document.getElementById('gen');
  if (!sec) return;
  const fr = gsap.utils.toArray('.gen-f', sec), cap = document.getElementById('gcap');
  const caps = ['GAI World, Boston', 'TechCrunch Founder Summit, Boston', 'Between sessions, Boston'];
  if (reduce || fr.length < 2) { sec.classList.add('static'); return; }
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
