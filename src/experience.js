import { gsap, ScrollTrigger, getLenis, initShell, reveal, esc, paint, reduce } from './shell.js';
import { JOBS, loadJobs, cached } from './content.js';

initShell();
const el = document.getElementById('xp');

function render(items) {
  el.innerHTML = items.map((j, i) => `<li class="xrow${i === 0 ? ' open' : ''}" data-reveal style="--i:${i}">
    <button class="xhead" type="button" aria-expanded="${i === 0}" aria-controls="xb${i}">
      <span class="xwhen"><i>${String(i + 1).padStart(2, '0')}</i><b>${esc(j.when)}</b></span>
      <span class="xtitle"><span class="xco">${esc(j.company)}</span><span class="xrole mono">${esc(j.role)}${j.location ? ' — ' + esc(j.location) : ''}</span></span>
      ${j.metric ? `<span class="xmetric"><b>${esc(j.metric.value)}</b><small>${esc(j.metric.label)}</small></span>` : '<span class="xmetric"></span>'}
      <span class="xplus" aria-hidden="true"></span>
    </button>
    <div class="xbody" id="xb${i}"><div class="xin"><ul>${(j.bullets || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul></div></div>
  </li>`).join('');
  reveal(el);
}
render(cached('jobs') || JOBS);

el.addEventListener('click', e => {
  const head = e.target.closest('.xhead'); if (!head) return;
  const row = head.parentElement, open = !row.classList.contains('open');
  el.querySelectorAll('.xrow.open').forEach(r => { r.classList.remove('open'); r.querySelector('.xhead').setAttribute('aria-expanded', 'false'); });
  if (open) { row.classList.add('open'); head.setAttribute('aria-expanded', 'true'); }
});

loadJobs().then(list => list && render(list));

/* ---------- In the room: 2 randuri, rotire ciclica in sensuri opuse ---------- */
(function gallery() {
  const sec = document.getElementById('events');
  if (!sec) return;
  const rows = [...sec.querySelectorAll('.ev-row')];

  // numerotare continua 01–08 (inainte de duplicare)
  let n = 0;
  sec.querySelectorAll('.ev-fr figcaption').forEach(c => c.insertAdjacentHTML('afterbegin', `<i class="ev-n">${String(++n).padStart(2, '0')}</i>`));

  if (reduce) return; // ramane derulabil manual, fara miscare

  sec.classList.add('ev-js');
  const R = rows.map((row, ri) => {
    const track = row.querySelector('.ev-track');
    [...track.children].forEach(f => {          // duplicat doar pentru bucla fara cusatura
      const c = f.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.querySelector('.ev-img')?.removeAttribute('role');
      track.appendChild(c);
    });
    paint(track);
    return { row, track, imgs: [...track.querySelectorAll('.ev-img')], dir: ri % 2 ? 1 : -1, x: 0, k: 1, hover: false, vis: false, W: 1, lefts: [] };
  });

  const measure = () => R.forEach((r, ri) => {
    r.W = r.track.scrollWidth / 2;
    r.lefts = [...r.track.children].map(el => el.offsetLeft);
    if (!r.init) { r.x = -r.W * (ri ? 0.62 : 0.08); r.init = true; }
  });
  measure();
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);

  R.forEach(r => {
    r.row.addEventListener('pointerenter', () => (r.hover = true));
    r.row.addEventListener('pointerleave', () => (r.hover = false));
    new IntersectionObserver(([e]) => (r.vis = e.isIntersecting), { rootMargin: '200px' }).observe(r.row);
  });

  let last = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(now - last, 50) / 16.67; last = now;
    const vel = getLenis()?.velocity || 0;           // scroll-ul accelereaza (si inverseaza) miscarea
    R.forEach(r => {
      if (!r.vis) return;
      r.k += ((r.hover ? 0 : 1) - r.k) * 0.06 * dt;    // incetinire fina la hover
      r.x += r.dir * (0.55 * r.k + vel * 0.12) * dt;
      r.x = ((r.x % r.W) - r.W) % r.W;                  // x mereu in (-W, 0]
      r.track.style.transform = `translate3d(${r.x}px,0,0)`;
      const vw = r.row.clientWidth;
      r.imgs.forEach((img, i) => {                      // parallax interior in functie de pozitie
        const cx = r.lefts[i] + r.x + img.offsetWidth / 2;
        const p = Math.max(-1, Math.min(1, (cx - vw / 2) / vw));
        img.style.setProperty('--px', (p * -9).toFixed(2) + '%');
      });
    });
  });

  // intrare: randurile se deschid cu clip-path, pe scroll
  R.forEach((r, i) => gsap.fromTo(r.row, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
    scrollTrigger: { trigger: r.row, start: 'top 95%', end: 'top 55%', scrub: true } }));
  ScrollTrigger.refresh();
})();
