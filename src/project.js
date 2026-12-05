import { initShell, reveal, esc, paint, tones, ScrollTrigger } from './shell.js';
import { findProject, CATS, PROJECTS, cached } from './content.js';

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
  document.querySelector('link[rel=canonical]')?.setAttribute('href', location.origin + location.pathname + '?slug=' + encodeURIComponent(slug));
  if (p.summary) document.querySelector('meta[name="description"]')?.setAttribute('content', p.summary);

  const cat = CATS[p.cat] || p.cat || '';
  const list = cached('projects') || PROJECTS;
  const slugOf = x => x.slug || String(x.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const metrics = (p.metrics || []).map((m, i) => `<div style="--i:${i}"><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`).join('');
  const steps = (p.approach || []).map((t, i) => `<li style="--i:${i}"><span class="step-n mono">0${i + 1}</span><p>${esc(t)}</p></li>`).join('');
  const tools = (p.tools || []).map(t => `<li>${esc(t)}</li>`).join('');

  el.innerHTML = `
    <a class="back mono" href="projects.html">← All projects</a>
    <h1 class="case-h">${esc(p.title)}</h1>
    <p class="case-meta mono">${[cat, p.role].filter(Boolean).map(esc).join('<br>')}</p>

    <div class="case-hero t${Math.max(0, (list.findIndex(x => slugOf(x) === slug))) % 4}" data-reveal>
      ${/^https?:\/\//i.test(p.img || '') ? `<div class="case-hero-img" role="img" aria-label="${esc(p.alt || p.title)}" data-img="${esc(p.img)}"></div>` : ''}
      ${metrics ? `<dl class="case-metrics">${metrics}</dl>` : ''}
    </div>

    ${p.brief ? `<section class="case-sec" data-reveal>
      <h2 class="case-k">Brief</h2>
      <p class="case-lede">${esc(p.brief)}</p>
    </section>` : ''}

    ${steps ? `<section class="case-sec" data-reveal>
      <h2 class="case-k">Approach</h2>
      <ol class="case-steps">${steps}</ol>
    </section>` : ''}

    ${p.outcome ? `<section class="case-sec case-result-sec" data-reveal>
      <h2 class="case-k">Outcome</h2>
      <p class="case-result">${esc(p.outcome)}</p>
    </section>` : ''}

    ${tools ? `<aside class="case-tools" data-reveal>
      <h2 class="case-k">Tools</h2>
      <ul class="pills">${tools}</ul>
    </aside>` : ''}

    <a class="case-next" href="projects.html" data-tone="dark">
      <span class="mono">Back to</span>
      <b>All projects</b>
      <span class="ring" aria-hidden="true">↗</span>
    </a>`;

  paint(el);
  reveal();
  requestAnimationFrame(() => { tones(); ScrollTrigger.refresh(); });
}
if (!p) { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.append(m); }
