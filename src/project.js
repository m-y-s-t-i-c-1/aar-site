import { initShell, reveal, esc, paint } from './shell.js';
import { findProject, CATS } from './content.js';

initShell();

const el = document.getElementById('case');
const slug = new URLSearchParams(location.search).get('slug');
const p = slug && findProject(slug);

if (!p) {
  el.innerHTML = `<a class="back mono" href="projects.html">← Projects</a>
    <h1 class="case-h">Not found</h1>
    <p class="ins-empty">This project does not exist (yet).</p>`;
} else {
  document.title = `${p.title} · Ali Rizvi`;
  if (p.summary) document.querySelector('meta[name="description"]')?.setAttribute('content', p.summary);

  const cat = CATS[p.cat] || p.cat || '';
  const c1 = p.color1 || '#3a3530', c2 = p.color2 || '#141210';
  const metrics = (p.metrics || []).map((m, i) => `<div style="--i:${i}"><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`).join('');
  const steps = (p.approach || []).map((t, i) => `<li style="--i:${i}"><span class="step-n mono">0${i + 1}</span><p>${esc(t)}</p></li>`).join('');
  const tools = (p.tools || []).map(t => `<li>${esc(t)}</li>`).join('');

  el.innerHTML = `
    <a class="back mono" href="projects.html">← All projects</a>
    <p class="eyebrow">${esc(cat)}</p>
    <h1 class="case-h">${esc(p.title)}</h1>
    <p class="case-meta mono">${[p.role, p.result].filter(Boolean).map(esc).join(' <span aria-hidden="true">·</span> ')}</p>

    <div class="case-hero" data-reveal>
      <div class="case-hero-img" role="img" aria-label="${esc(p.alt || p.title)}" style="--c1:${c1};--c2:${c2}" ${p.img ? `data-img="${esc(p.img)}"` : ''}></div>
      ${metrics ? `<dl class="case-metrics">${metrics}</dl>` : ''}
    </div>

    ${p.brief ? `<section class="case-sec" data-reveal>
      <p class="eyebrow">Brief</p>
      <p class="case-lede">${esc(p.brief)}</p>
    </section>` : ''}

    ${steps ? `<section class="case-sec" data-reveal>
      <p class="eyebrow">Approach</p>
      <ol class="case-steps">${steps}</ol>
    </section>` : ''}

    ${p.outcome ? `<section class="case-sec case-result-sec" data-reveal>
      <p class="eyebrow">Outcome</p>
      <p class="case-result">${esc(p.outcome)}</p>
    </section>` : ''}

    ${tools ? `<aside class="case-tools" data-reveal>
      <p class="eyebrow">Tools</p>
      <ul class="pills">${tools}</ul>
    </aside>` : ''}

    <a class="case-next mag" href="projects.html">
      <span class="mono">Back to</span>
      <b>All projects</b>
      <span class="ring" aria-hidden="true">↗</span>
    </a>`;

  paint(el);
  reveal();
}