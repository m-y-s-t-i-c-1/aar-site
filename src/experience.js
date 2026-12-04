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
