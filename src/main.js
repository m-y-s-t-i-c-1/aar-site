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

/* ───────── 2) MANIFEST: cuvinte care se aprind la scroll + chips foto ───────── */
const st = document.getElementById('statement');
const DEFAULT = 'I’m an [AI MBA] candidate in Boston, working on [growth and strategy] for startups {a} — and off the clock, an [IHSA Regionals champion] in the saddle {b}';
const CHIPS = { a: 'img/portrait.jpg', b: 'img/equestrian.jpg' };
let wordTween;
function statement(src) {
  wordTween?.scrollTrigger?.kill(); wordTween?.kill();
  st.innerHTML = src.split(/(\[[^\]]+\]|\{[ab]\})/).filter(Boolean).map(part => {
    if (part[0] === '{') return `<span class="w chip" data-img="${CHIPS[part[1]]}" aria-hidden="true"></span>`;
    const hl = part[0] === '[', txt = hl ? part.slice(1, -1) : part;
    return txt.split(/\s+/).filter(Boolean).map(w => `<span class="w${hl ? ' hl' : ''}">${esc(w)}</span>`).join(' ') + ' ';
  }).join('');
  paint(st);
  const words = st.querySelectorAll('.w');
  if (reduce) return words.forEach(w => (w.style.opacity = 1));
  wordTween = gsap.fromTo(words, { opacity: 0.13 }, { opacity: 1, stagger: 0.12, ease: 'none',
    scrollTrigger: { trigger: st, start: 'top 82%', end: 'bottom 55%', scrub: true } });
}
statement(DEFAULT);

/* ───────── 3) WORK: panouri care se deschid cu clip-path peste cel anterior ───────── */
const work = document.getElementById('work'), stack = document.getElementById('stack');
const cur = document.getElementById('cur'), tot = document.getElementById('tot'), wlink = document.getElementById('wlink');
let slides = cached('projects') || PROJECTS, tl;
const real = u => /^https?:\/\//i.test(u || '');
const bigOf = p => p.metrics?.[0]?.value || p.tools?.[0]?.split(' ')[0] || '↗';
const labOf = p => p.metrics?.[0]?.label || '';
const toneOf = i => ([0, 3].includes(i % 4) ? 'light' : 'dark');

function build(list) {
  tl?.scrollTrigger?.kill(true); tl?.kill();
  gsap.set(stack, { clearProps: 'all' });
  slides = list;
  stack.innerHTML = list.map((p, i) => `<article class="wp t${i % 4}" data-i="${i}">
    ${real(p.img) ? `<div class="wp-bg" role="img" aria-label="${esc(p.alt || p.title)}" style="background-image:url('${esc(p.img)}')"></div>` : ''}
    <p class="wp-n mono">${pad(i + 1)} — ${esc(CATS[p.cat] || p.cat || '')}</p>
    <p class="wp-big d" aria-hidden="true">${esc(bigOf(p))}</p><p class="wp-bl mono">${esc(labOf(p))}</p>
    <h3 class="wp-t d">${esc(p.title)}</h3>
    <p class="wp-r mono">${[p.role, p.result].filter(Boolean).map(esc).join(' · ')}</p></article>`).join('');
  tot.textContent = pad(list.length);
  wire();
}

function wire() {
  const n = slides.length, els = [...stack.children];
  const set = i => {
    cur.textContent = pad(i + 1);
    wlink.href = `project.html?slug=${encodeURIComponent(slugOf(slides[i]))}`;
    wlink.setAttribute('aria-label', `Open case study: ${slides[i].title}`);
    work.className = `work on-${i % 4}`;
    els.forEach((e, k) => e.setAttribute('aria-hidden', String(k !== i)));
    setBar(toneOf(i));
  };
  if (reduce || n < 2) {              // fara miscare: panourile se aseaza una sub alta
    work.classList.add('static'); els.forEach(e => gsap.set(e, { clearProps: 'all' }));
    wlink.hidden = n < 1; set(0); return;
  }
  els.forEach((e, i) => { if (i) { gsap.set(e, { clipPath: 'inset(100% 0% 0% 0%)' }); gsap.set(e.querySelector('.wp-big'), { yPercent: 35 }); } });
  tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
    trigger: work, start: 'top top', end: () => '+=' + (n - 1) * innerHeight * 1.1, pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: s => set(Math.round(s.progress * (n - 1))),
    onToggle: s => s.isActive && set(Math.round(s.progress * (n - 1))),
  } });
  els.forEach((e, i) => {
    if (!i) return;
    tl.to(e, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, i - 1);
    tl.to(e.querySelector('.wp-big'), { yPercent: 0, duration: 1 }, i - 1);
    tl.to(els[i - 1].querySelector('.wp-t'), { yPercent: -14, duration: 1 }, i - 1);
  });
  set(0);
}
build(slides);

/* ───────── 4) RIDER: marquee outline + cadre cu clip-path ───────── */
if (!reduce) {
  gsap.fromTo('#rmq', { xPercent: 0 }, { xPercent: -42, ease: 'none', scrollTrigger: { trigger: '#equestrian', start: 'top bottom', end: 'bottom top', scrub: true } });
  [['#fa', 'inset(100% 0% 0% 0%)', 1], ['#fb', 'inset(0% 0% 100% 0%)', -1]].forEach(([sel, from, dir]) => {
    gsap.fromTo(sel, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: sel, start: 'top 95%', end: 'top 45%', scrub: true } });
    gsap.fromTo(sel + ' > div', { yPercent: -7 * dir }, { yPercent: 7 * dir, ease: 'none', scrollTrigger: { trigger: sel, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.fromTo('.outro-t', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: '.outro', start: 'top 75%', end: 'top 15%', scrub: true } });
}
paint(); reveal();
tones();
document.fonts?.ready.then(() => ScrollTrigger.refresh());

/* ───────── Sanity ───────── */
loadSettings().then(s => { if (s.statement && !/^Ali Rizvi is studying/i.test(s.statement)) { statement(s.statement.replace(/(Artificial Intelligence|Northeastern|MBA)/g, '[$1]')); ScrollTrigger.refresh(); } });
loadProjects().then(list => { if (list) { build(list); ScrollTrigger.refresh(); } });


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
