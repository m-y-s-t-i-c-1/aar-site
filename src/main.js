import { gsap, ScrollTrigger, initShell, reduce, coarse, BASE } from './shell.js';
import { initLiquid } from './liquid.js';
import { initDissolve } from './dissolve.js';

const ready = initShell();

/* ───────── 1) HERO: liquid cursor reveal (referinta Lando Norris / OFF+BRAND) ───────── */
const hero = document.getElementById('hero');
const liquid = initLiquid(document.getElementById('hero-frame'), document.getElementById('reveal'), { base: BASE, reduce, coarse, events: hero });
addEventListener('resize', liquid.size);
let heroVisible = true;
new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(hero);
(function loop(now) { requestAnimationFrame(loop); if (heroVisible) liquid.draw(now); })(0);
document.getElementById('hint').textContent = coarse ? 'Drag to reveal' : 'Move to reveal';

initDissolve(hero, document.getElementById('hero-frame'), { base: BASE, reduce, coarse, gsap, ScrollTrigger });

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

