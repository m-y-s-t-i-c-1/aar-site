import { initShell, reveal, esc } from './shell.js';
import { JOBS, loadJobs, cached } from './content.js';

initShell();
const el = document.getElementById('xp');

function render(items) {
  el.innerHTML = items.map((j, i) => `<li class="xrow${i === 0 ? ' open' : ''}" data-reveal style="--i:${i}">
    <button class="xhead" type="button" aria-expanded="${i === 0}" aria-controls="xb${i}">
      <span class="xnum"><b>${String(i + 1).padStart(2, '0')}</b><small>${esc(j.when)}</small></span>
      <span class="xtitle"><em>${esc(j.role)}</em><small>— ${esc(j.company)}${j.location ? ', ' + esc(j.location) : ''}</small></span>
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
