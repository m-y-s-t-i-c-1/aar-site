import { gsap, ScrollTrigger, getLenis, initShell, paint, reveal, esc, reduce, coarse, BASE } from './shell.js';
import { initLiquid } from './liquid.js';
import { PROJECTS, CATS, loadProjects, loadSettings, cached } from './content.js';

const ready = initShell();
const pad = n => String(n).padStart(2, '0');
const toSlug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slugOf = p => p.slug || toSlug(p.title);

/* ───────── 1) HERO: liquid reveal full-screen (duotone -> alb/negru) ───────── */
const hero = document.getElementById('hero');
const liquid = initLiquid(document.getElementById('hero-frame'), document.getElementById('reveal'), { base: BASE, reduce, coarse, events: hero });
addEventListener('resize', liquid.size);
let heroVisible = true;
new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(hero);
(function loop(now) { requestAnimationFrame(loop); if (heroVisible) liquid.draw(now); })(0);
document.getElementById('hint').textContent = coarse ? 'Drag to reveal' : 'Move to reveal';

/* numele ocupa exact latimea disponibila */
const nameEl = document.getElementById('name'), nameSpan = nameEl.firstElementChild;
function fitName() {
  nameEl.style.fontSize = '100px';
  const w = nameSpan.getBoundingClientRect().width || 1, cw = nameEl.clientWidth - 2;
  nameEl.style.fontSize = (100 * cw / w).toFixed(2) + 'px';
}
fitName(); addEventListener('resize', fitName); document.fonts?.ready.then(() => { fitName(); ScrollTrigger.refresh(); });

if (!reduce) gsap.set(nameSpan, { yPercent: 105 });
ready.then(() => {
  liquid.intro();
  if (!reduce) {
    gsap.to(nameSpan, { yPercent: 0, duration: 1.3, ease: 'power4.out' });
    gsap.from('.hero-strip > *, .hero-foot > *', { opacity: 0, y: -12, duration: .8, stagger: .07, delay: .3, ease: 'power3.out' });
  }
});
if (!reduce) gsap.to('#hero-frame', { yPercent: 8, scale: 1.06, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

/* ───────── 2) STATEMENT: cuvintele se aprind la scroll ───────── */
const stmt = document.getElementById('stmt-t');
let stTrig;
function words() {
  stTrig?.kill();
  const walk = (node, out) => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) frag.append(t); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.append(s); out.push(s); } });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n, out);
    });
  };
  const ws = []; walk(stmt, ws);
  if (reduce) return ws.forEach(w => w.classList.add('on'));
  stTrig = ScrollTrigger.create({ trigger: stmt, start: 'top 80%', end: 'bottom 55%', scrub: true,
    onUpdate: s => { const k = Math.round(s.progress * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < k)); } });
}
words();
loadSettings().then(s => {
  if (s?.statement && s.statement.trim()) { stmt.textContent = s.statement.trim(); words(); }
});

/* ───────── 3) CIFRE: numaratoare la intrare in ecran ───────── */
document.querySelectorAll('[data-count]').forEach(b => {
  const to = +b.dataset.count, suf = b.dataset.suffix || '';
  if (reduce) return;
  b.textContent = '0' + suf;
  ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter() {
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => (b.textContent = Math.round(o.v).toLocaleString('en-US') + suf) });
  } });
});

/* ───────── 4) WORK: tabel de proiecte cu previzualizare la cursor ───────── */
const sheet = document.getElementById('sheet'), peek = document.getElementById('peek');
const bigOf = p => p.metrics?.[0]?.value || p.tools?.[0]?.split(' ')[0] || '↗';
function renderWork(list) {
  sheet.innerHTML = list.map((p, i) => `<a class="row" data-reveal style="--i:${i}" data-i="${i}" href="project.html?slug=${encodeURIComponent(slugOf(p))}" data-cursor="Open">
    <span class="row-p">P${i + 1}</span><span class="row-t">${esc(p.title)}</span>
    <span class="row-m">${[p.role, p.result].filter(Boolean).map(esc).join('<br>')}</span><span class="row-a" aria-hidden="true">↗</span></a>`).join('');
  reveal(sheet);
  if (coarse) return;
  const mx = gsap.quickTo(peek, 'x', { duration: .45, ease: 'power3' }), my = gsap.quickTo(peek, 'y', { duration: .45, ease: 'power3' });
  sheet.onpointermove = e => { mx(e.clientX + 28); my(e.clientY - peek.offsetHeight * .5); };
  sheet.querySelectorAll('.row').forEach(r => {
    r.onpointerenter = () => {
      const p = list[+r.dataset.i];
      peek.className = `peek t${+r.dataset.i % 4} on`;
      peek.querySelector('b').textContent = bigOf(p);
      peek.querySelector('span').textContent = p.result || p.title;
    };
    r.onpointerleave = () => peek.classList.remove('on');
  });
}
renderWork(cached('projects') || PROJECTS);
loadProjects().then(list => list && renderWork(list));

/* ───────── 5) BANDA: marquee legat de viteza de scroll ───────── */
const band = document.getElementById('band');
if (band && !reduce) {
  let x = 0, half = 1;
  const measure = () => (half = band.scrollWidth / 2);
  measure(); document.fonts?.ready.then(measure); addEventListener('resize', measure);
  let bv = false; new IntersectionObserver(([e]) => (bv = e.isIntersecting)).observe(band);
  gsap.ticker.add(() => {
    if (!bv) return;
    x -= 1.1 + Math.abs(getLenis()?.velocity || 0) * .35;
    if (x <= -half) x += half;
    band.style.transform = `translate3d(${x}px,0,0)`;
  });
}

/* ───────── 6) RIDER: cadre cu wipe + paralaxa ───────── */
if (!reduce) {
  document.querySelectorAll('.rd-fr').forEach(f => {
    gsap.fromTo(f, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 85%', end: 'top 25%', scrub: true } });
    gsap.fromTo(f.firstElementChild, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}
paint();
