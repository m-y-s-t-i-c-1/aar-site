import { gsap, ScrollTrigger, getLenis, initShell, reveal, esc, paint, reduce } from './shell.js';
import { JOBS, loadJobs, cached } from './content.js';

initShell();
const el = document.getElementById('xp');

/* randuri editoriale: data, firma uriasa, cifra-cheie, bullet-uri; fiecare se dezvaluie cu clip-path la scroll */
function render(items) {
  el.innerHTML = items.map((j, i) => `<li class="xrow" data-reveal>
    <p class="xdate">${esc(j.when)}${j.location ? '<br>' + esc(j.location) : ''}</p>
    <div class="xmain">
      ${j.metric ? `<span class="xmt">${esc(j.metric.value)}<i>${esc(j.metric.label)}</i></span>` : ''}
      <h3>${esc(j.company)}</h3>
      <p class="xro">${esc(j.role)}</p>
      <ul>${(j.bullets || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul>
    </div></li>`).join('');
  reveal(el); requestAnimationFrame(() => ScrollTrigger.refresh());
}
render(cached('jobs') || JOBS);
loadJobs().then(list => list && render(list));
