import { gsap, ScrollTrigger, getLenis, initShell, reveal, esc, paint, reduce } from './shell.js';
import { JOBS, loadJobs, cached } from './content.js';

initShell();
const el = document.getElementById('xp');

let spy;
function render(items) {
  el.innerHTML = items.map((j, i) => `<article class="lr${i === 0 ? ' on' : ''}" data-reveal style="--i:${i % 3}">
    <p class="lr-w">${esc(j.when)}${j.location ? `<small>${esc(j.location)}</small>` : ''}</p>
    <div><h2 class="lr-c">${esc(j.company)}</h2><span class="lr-r">${esc(j.role)}</span>
      ${j.metric ? `<p class="lr-m"><b>${esc(j.metric.value)}</b><span>${esc(j.metric.label)}</span></p>` : ''}</div>
    <ul>${(j.bullets || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul>
  </article>`).join('');
  reveal(el);
  spy?.disconnect();
  if ('IntersectionObserver' in window) {                   // randul din mijlocul ecranului se aprinde (lime)
    spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.querySelectorAll('.lr.on').forEach(x => x.classList.remove('on')); e.target.classList.add('on'); } }), { rootMargin: '-45% 0px -45% 0px' });
    el.querySelectorAll('.lr').forEach(r => spy.observe(r));
  }
  ScrollTrigger.refresh();
}
render(cached('jobs') || JOBS);
loadJobs().then(list => list && render(list));

/* ---------- In the room: carusel cilindric 3D (drag + scroll + inertie) ---------- */
(function cylinder() {
  const sec = document.getElementById('events'), stage = document.getElementById('evcyl'), ring = document.getElementById('evring');
  if (!sec || !stage || !ring) return;
  const items = [...ring.querySelectorAll('.ev-fr')];
  items.forEach((f, i) => f.querySelector('figcaption')?.insertAdjacentHTML('afterbegin', `<i class="ev-n">${String(i + 1).padStart(2, '0')}</i>`));
  paint(ring);
  sec.classList.add('ev-js');

  const n = items.length, step = 360 / n;
  let R = 600, rot = 0, vel = 0, drag = false, lastX = 0, vis = false;
  const layout = () => {
    const w = items[0].offsetWidth || 240;
    R = (w * 1.12) / 2 / Math.tan(Math.PI / n);
    items.forEach((f, i) => f.style.transform = `translate(-50%,-62%) rotateY(${i * step}deg) translateZ(${R}px)`);
  };
  layout();
  addEventListener('resize', layout);
  document.fonts?.ready.then(layout);
  new IntersectionObserver(([e]) => (vis = e.isIntersecting), { rootMargin: '200px' }).observe(stage);

  stage.addEventListener('pointerdown', e => { drag = true; lastX = e.clientX; vel = 0; stage.setPointerCapture?.(e.pointerId); });
  stage.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; rot += dx * 0.28; vel = dx * 0.28; });
  const up = () => (drag = false);
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

  gsap.ticker.add(() => {
    if (!vis) return;
    if (!drag) {
      const sv = getLenis()?.velocity || 0;
      rot += vel + (reduce ? 0 : 0.08 + sv * 0.06);
      vel *= 0.94;
    }
    ring.style.transform = `translateZ(${-R}px) rotateY(${rot}deg)`;
    items.forEach((f, i) => {
      const a = ((((i * step + rot) % 360) + 540) % 360) - 180;       // -180..180, 0 = in fata
      const k = Math.cos(a * Math.PI / 180);
      f.style.opacity = (0.25 + 0.75 * Math.max(0, k)).toFixed(3);
    });
  });

  if (!reduce) gsap.fromTo(stage, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
    scrollTrigger: { trigger: stage, start: 'top 95%', end: 'top 50%', scrub: true } });
  ScrollTrigger.refresh();
})();
