import { initShell, esc } from './shell.js';
import { sanity, fmtDate } from './data.js';
import { renderBlocks } from './ptext.js';

initShell();
const el = document.getElementById('art');
const slug = new URLSearchParams(location.search).get('slug');

const a = slug && await sanity(
  `*[_type == "article" && slug.current == $slug][0]{
    title, publishedAt, excerpt, category,
    "chars": length(pt::text(body)),
    "cover": cover.asset->url, "alt": cover.alt,
    body[]{..., _type == "image" => {"_type": "image", "url": asset->url, alt}}
  }`,
  { slug }
);

if (!a) {
  el.innerHTML = `
    <a class="back mono" href="insights.html">← Insights</a>
    <p class="eyebrow">Not found</p>
    <h1>This article does not exist<br><em>or is not published yet.</em></h1>
    <p class="ins-empty">Try again later — or return to the index.</p>`;
} else {
  document.title = `${a.title} · Ali Rizvi`;
  document.querySelector('link[rel=canonical]')?.setAttribute('href', location.origin + location.pathname + '?slug=' + encodeURIComponent(slug));
  if (a.excerpt) document.querySelector('meta[name="description"]')?.setAttribute('content', a.excerpt);

  // OG image din cover, dacă există
  if (a.cover) {
    document.querySelector('meta[property="og:image"]')?.setAttribute('content', a.cover);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', a.cover);
  }

  const mins = a.chars ? Math.max(1, Math.round(a.chars / 5 / 200)) : 0;

  el.innerHTML = `
    <a class="back mono" href="insights.html">← Insights</a>
    ${a.category ? `<p class="eyebrow">${esc(a.category)}</p>` : ''}
    <h1>${esc(a.title)}</h1>
    <p class="art-m mono">
      <time datetime="${esc(a.publishedAt || '')}">${esc(fmtDate(a.publishedAt))}</time>
      ${mins ? ` <span aria-hidden="true">·</span> ${mins} min read` : ''}
    </p>
    <div class="body">${renderBlocks(a.body)}</div>`;
}
if (!a) { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.append(m); }
