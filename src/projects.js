import { gsap, ScrollTrigger, initShell, reveal, esc, reduce } from './shell.js';
import { PROJECTS, CATS, loadProjects, cached } from './content.js';

initShell();
const grid = document.getElementById('pj'), bar = document.getElementById('filters');
let items = cached('projects') || PROJECTS, filter = 'all';

const toSlug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slugOf = p => p.slug || toSlug(p.title);

const real = u => /^https?:\/\//i.test(u || '');
const bigOf = p => p.metrics?.[0]?.value || p.tools?.[0]?.split(' ')[0] || '↗';

function render() {
  grid.innerHTML = items.map((p, i) => `<li class="tile t${i % 4}" data-cat="${esc(p.cat)}" data-reveal style="--i:${i % 2}" data-cursor="Flip">
    <div class="tile-in">
      <div class="tile-f">
        <span class="tag"><span>P${i + 1} · ${esc(CATS[p.cat] || p.cat || '')}</span><span>${esc(p.role || '')}</span></span>
        <span class="big d" aria-hidden="true">${esc(bigOf(p))}</span>
        <span><h2>${esc(p.title)}</h2><span class="flipk"><span>${esc(p.result || '')}</span><span aria-hidden="true">↻</span></span></span>
      </div>
      <div class="tile-b">
        <h2>${esc(p.title)}</h2>
        ${p.summary ? `<p class="sum">${esc(p.summary)}</p>` : ''}
        ${p.tools?.length ? `<ul class="pills">${p.tools.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <a class="tile-open" href="project.html?slug=${encodeURIComponent(slugOf(p))}" aria-label="${esc(p.title)}, open case study"><span>Open case study</span><span aria-hidden="true">↗</span></a>
      </div>
    </div></li>`).join('');
  reveal(grid); apply(false); genie();
  const cats = ['all', ...new Set(items.map(p => p.cat))];
  bar.innerHTML = '<span class="mono f-l">Filter</span>' + cats.map(c => `<button type="button" class="f${c === filter ? ' on' : ''}" data-f="${esc(c)}" aria-pressed="${c === filter}">${c === 'all' ? 'All' : esc(CATS[c] || c)}</button>`).join('');
}
grid.addEventListener('click', e => {           // touch: tap pe tile il rastoarna (linkul din spate ramane clicabil)
  if (e.target.closest('.tile-open')) return;
  e.target.closest('.tile')?.classList.toggle('flipped');
});
/* Genie scroll (referinta Synchronized): cardul intra "tras" dintr-un punct jos si se deschide pe masura ce urci */
function genie() {
  ScrollTrigger.getAll().filter(t => t.vars.id === 'genie').forEach(t => t.kill());
  if (reduce) return;
  const from = 'polygon(40% 0%,60% 0%,100% 100%,0% 100%)', to = 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)';
  [...grid.children].forEach(li => gsap.fromTo(li, { clipPath: from, y: 90 }, {
    clipPath: to, y: 0, ease: 'none',
    scrollTrigger: { id: 'genie', trigger: li, start: 'top 105%', end: 'top 52%', scrub: true },
  }));
}
function apply(animate) {
  const cards = [...grid.children];
  cards.forEach(c => (c.hidden = filter !== 'all' && c.dataset.cat !== filter));
  if (animate && !reduce) gsap.fromTo(cards.filter(c => !c.hidden), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out', clearProps: 'transform' });
}
bar.addEventListener('click', e => {
  const b = e.target.closest('.f'); if (!b) return;
  filter = b.dataset.f;
  bar.querySelectorAll('.f').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
  apply(true);
  ScrollTrigger.refresh();
});
render();
loadProjects().then(list => { if (list) { items = list; render(); } });
/* Object click momentum (three.js incarcat doar aici) */
const orb = document.getElementById('orb3d');
if (orb) import('./fx-orb.js').then(m => m.initOrb(orb, { reduce })).catch(() => {});
