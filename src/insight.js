import './page.css';
import { sanity, esc, fmtDate } from './data.js';
import { renderBlocks } from './ptext.js';

const el = document.getElementById('art');
const slug = new URLSearchParams(location.search).get('slug');
const a = slug && await sanity(`*[_type == "article" && slug.current == $slug][0]{title, publishedAt, excerpt, "cover": cover.asset->url, "alt": cover.alt, body[]{..., _type == "image" => {"_type": "image", "url": asset->url, alt}}}`, { slug });

if (!a) {
  el.innerHTML = `<a class="back" href="insights.html">← Insights</a><h1>Not found</h1><p class="ins-empty">This article does not exist or is not published yet.</p>`;
} else {
  document.title = `${a.title} · Ali Abbas Rizvi`;
  if (a.excerpt) document.querySelector('meta[name="description"]')?.setAttribute('content', a.excerpt);
  el.innerHTML = `<a class="back" href="insights.html">← Insights</a>
    <h1>${esc(a.title)}</h1>
    <time datetime="${esc(a.publishedAt || '')}">${esc(fmtDate(a.publishedAt))}</time>
    <div class="body">${renderBlocks(a.body)}</div>`;
}
