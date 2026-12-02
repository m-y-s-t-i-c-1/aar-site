import './page.css';
import { sanity, esc, fmtDate } from './data.js';

const list = document.getElementById('ins');
const items = await sanity(`*[_type == "article" && defined(slug.current)] | order(publishedAt desc){title, "slug": slug.current, publishedAt, excerpt, "cover": cover.asset->url, "alt": cover.alt}`);

list.innerHTML = items?.length
  ? items.map((a, i) => `<li style="--i:${i}"><a href="insight.html?slug=${encodeURIComponent(a.slug)}">
      <time datetime="${esc(a.publishedAt || '')}">${esc(fmtDate(a.publishedAt))}</time>
      <div><h2>${esc(a.title)}</h2>${a.excerpt ? `<p>${esc(a.excerpt)}</p>` : ''}</div>
      ${a.cover ? `<img src="${esc(a.cover)}?w=600&auto=format" alt="${esc(a.alt || '')}" loading="lazy">` : '<span></span>'}
    </a></li>`).join('')
  : '<li><p class="ins-empty">Articles are coming soon.</p></li>';
