import { initShell, esc, reduce } from './shell.js';
import { initGenie } from './genie.js';
import { PROJECTS, CATS, loadProjects, cached } from './content.js';

initShell();
initGenie(document.querySelectorAll('.gn'), { reduce });
const cyl = document.getElementById('cyl'), stage = document.getElementById('stage'), pn = document.getElementById('pn'), pd = document.getElementById('pd');
let vel = 0, lx = 0, lt = 0;
let items = cached('projects') || PROJECTS, ang = 0, n = items.length, N = n, step = 90, sx = 0, sa = 0, down = false, moved = 0;

const toSlug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slugOf = p => p.slug || toSlug(p.title);
const real = u => /^https?:\/\//i.test(u || '');
const bigOf = p => p.metrics?.[0]?.value || p.tools?.[0]?.split(' ')[0] || '↗';
const mod = (i, m) => ((i % m) + m) % m;

function render() {
  n = items.length;
  // cu putine proiecte cilindrul ar fi un cub (vecinii se vad doar pe muchie): repetam fetele pana avem min. 8 sloturi
  N = n < 8 ? n * Math.ceil(8 / n) : n; step = 360 / N;
  const w = parseFloat(getComputedStyle(stage).getPropertyValue('--w')) || 300;
  stage.style.setProperty('--R', Math.max(w * 0.9, (w * 1.08) / 2 / Math.tan(Math.PI / N)) + 'px');
  cyl.style.setProperty('--a', step + 'deg');
  cyl.innerHTML = Array.from({ length: N }, (_, i) => [items[i % n], i]).map(([p, i]) => `<article class="pc t${i % 4}" style="--i:${i};--m:'${esc(bigOf(p)).replace(/'/g, '')}'"><div class="fl">
    <div class="ft"${real(p.img) ? ` style="background-image:linear-gradient(rgba(10,6,8,.45),rgba(10,6,8,.7)),url('${esc(p.img)}')"` : ''}><h3>${esc(p.title)}</h3><p>${esc(p.result || p.summary || '')}</p><em>${esc(CATS[p.cat] || p.cat || '')}</em></div>
    <div class="bk"><p>${esc(p.summary || p.brief || '')}</p></div></div></article>`).join('');
  go(cur(), true);
}
const cur = () => Math.round(-ang / step);
function go(i, quiet) {
  ang = -i * step; cyl.style.transform = `rotateY(${ang}deg)`;
  const slot = mod(i, N);
  cyl.querySelectorAll('.pc').forEach((c, j) => { const dd = Math.min(mod(j - slot, N), mod(slot - j, N)); c.style.setProperty('--d', Math.min(dd, 2)); c.classList.toggle('front', dd === 0); });
  const k = slot % n; pn.textContent = `${k + 1} / ${n}`;
  const p = items[k], set = () => {
    document.getElementById('pt').textContent = p.title;
    document.getElementById('pl').textContent = p.role || CATS[p.cat] || '';
    document.getElementById('pp').textContent = p.summary || p.brief || '';
    document.getElementById('po').href = 'project.html?slug=' + encodeURIComponent(slugOf(p));
    pd.style.opacity = 1;
  };
  if (quiet) return set();
  pd.style.opacity = 0; setTimeout(set, 220);
}

document.getElementById('pv').onclick = () => go(cur() - 1);
document.getElementById('nx').onclick = () => go(cur() + 1);
stage.addEventListener('pointerdown', e => { down = true; sx = lx = e.clientX; lt = performance.now(); vel = 0; sa = ang; moved = 0; });
addEventListener('pointermove', e => {
  if (!down) return;
  const d = e.clientX - sx; moved = Math.max(moved, Math.abs(d));
  if (moved > 6) { cyl.classList.add('drag'); ang = sa + d * 0.35; cyl.style.transform = `rotateY(${ang}deg)`; }
  const now = performance.now(), dt = Math.max(1, now - lt);
  vel = vel * .6 + ((e.clientX - lx) * 0.35 / dt) * .4; lx = e.clientX; lt = now;
});
addEventListener('pointerup', e => {
  if (!down) return; down = false; cyl.classList.remove('drag');
  if (moved < 6) { const c = e.target.closest?.('.pc'); if (c) c.classList.toggle('flip'); go(cur()); return; }
  // inertie: flick-ul impinge cilindrul mai departe (max ~1 card), apoi se aseaza pe cel mai apropiat
  const fling = Math.max(-.6 * step, Math.min(.6 * step, vel * 140));
  go(Math.round(-(ang + fling) / step));
});
stage.addEventListener('pointermove', e => {
  if (down) return;
  const c = cyl.querySelector('.pc.front:not(.flip) .ft'); if (!c) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if (x < -.1 || x > 1.1 || y < -.1 || y > 1.1) return tiltOff();
  c.style.setProperty('--ry', ((x - .5) * 14).toFixed(2) + 'deg');
  c.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg');
  c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
  c.classList.add('tilt');
});
const tiltOff = () => cyl.querySelectorAll('.ft.tilt').forEach(c => { c.classList.remove('tilt'); c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
stage.addEventListener('pointerleave', tiltOff);
addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(cur() - 1); if (e.key === 'ArrowRight') go(cur() + 1); });
addEventListener('resize', () => render());
render();
loadProjects().then(list => { if (list) { items = list; render(); } });
