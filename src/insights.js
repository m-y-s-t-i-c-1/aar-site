import { initShell, reveal, paint, esc } from './shell.js';
import { sanity, fmtDate } from './data.js';
import { cached, remember } from './content.js';

initShell();
const feat = document.getElementById('ins-feat');
const side = document.getElementById('ins-side');
const more = document.getElementById('ins-more');
const empty = document.getElementById('ins-empty');
const wrap = document.getElementById('ins-wrap');

const Q = `*[_type == "article" && defined(slug.current)] | order(publishedAt desc){title, "slug": slug.current, publishedAt, excerpt, category, "chars": length(pt::text(body)), "cover": cover.asset->url, "alt": cover.alt}`;

/* Watermark „04" în spatele head-ului (injectat, aria-hidden) */
(function watermark() {
  if (!wrap || wrap.querySelector('.ins-watermark')) return;
  const wm = document.createElement('span');
  wm.className = 'ins-watermark';
  wm.setAttribute('aria-hidden', 'true');
  wm.textContent = '04';
  wrap.insertBefore(wm, wrap.firstChild);
})();

const mins = a => (a.chars ? Math.max(1, Math.round(a.chars / 5 / 200)) : 0);
const meta = a => [fmtDate(a.publishedAt), mins(a) && `${mins(a)} min read`].filter(Boolean).map(esc).join(' <span aria-hidden="true">·</span> ');

const card = (a, big, i) => `<a class="icard${big ? ' big' : ''}" data-reveal style="--i:${i}" href="insight.html?slug=${encodeURIComponent(a.slug)}" data-cursor="Read">
  <div class="icard-img" role="img" aria-label="${esc(a.alt || a.title)}" style="--c1:${['#7a1220', '#3a2a26', '#5a1a14', '#b3162a'][i % 4]};--c2:#140c0c" ${a.cover ? `data-img="${esc(a.cover)}"` : ''}></div>
  <div class="icard-t">
    ${a.category ? `<p class="icard-c mono">${esc(a.category)}</p>` : ''}
    <h2>${esc(a.title)}</h2>
    ${big && a.excerpt ? `<p class="icard-x">${esc(a.excerpt)}</p>` : ''}
    <p class="icard-m mono">${meta(a)}</p>
    <span class="icard-r mono">Read <span aria-hidden="true">↗</span></span>
  </div></a>`;

function show(items) {
  const hasItems = items?.length > 0;
  if (empty) empty.hidden = hasItems;
  if (more) more.hidden = !hasItems;
  wrap?.classList.toggle('is-empty', !hasItems);

  if (!hasItems) {
    if (feat) feat.innerHTML = '';
    if (side) side.innerHTML = '';
    if (more) more.innerHTML = '';
    return;
  }

  feat.innerHTML = card(items[0], true, 0);
  side.innerHTML = items.slice(1, 4).map((a, i) => card(a, false, i + 1)).join('');
  more.innerHTML = items.slice(4).map(a => `<li data-reveal>
    <a href="insight.html?slug=${encodeURIComponent(a.slug)}" data-cursor="Read">
      <time datetime="${esc(a.publishedAt || '')}" class="mono">${esc(fmtDate(a.publishedAt))}</time>
      <h2>${esc(a.title)}</h2>
      <span class="mono">Read ↗</span>
    </a></li>`).join('');
  paint();
  reveal();
}

const old = cached('articles');
if (old?.length) show(old);

sanity(Q).then(r => {
  if (r?.length) {
    if (JSON.stringify(r) !== JSON.stringify(old)) {
      remember('articles', r);
      show(r);
    }
  } else {
    // niciun articol → empty state editorial (nu „loading…")
    show([]);
  }
});