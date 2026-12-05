import { initShell, reveal, esc, reduce } from './shell.js';
import { initFly } from './fly.js';
import { sanity, fmtDate } from './data.js';
import { NOTES, cached, remember } from './content.js';

initShell();
initFly(document.getElementById('fly'), { reduce });
const more = document.getElementById('ins-more'), list = document.getElementById('ins-list');

list.innerHTML = NOTES.map(n => `<article class="irow" data-reveal><small class="xdate">${esc(n.date)}<br>${esc(n.place)}</small>
  <div><h3>${esc(n.title)}</h3><p class="tk">${esc(n.quote)}</p><p class="tx">${esc(n.body)}</p><p class="tg">${esc(n.tags)}</p></div></article>`).join('');
reveal(list);

/* articole scrise din dashboard (Sanity): apar deasupra notelor; daca nu exista, sectiunea ramane ascunsa */
const Q = `*[_type == "article" && defined(slug.current)] | order(publishedAt desc){title, "slug": slug.current, publishedAt, excerpt, category}`;
function show(items) {
  more.hidden = !items?.length;
  if (!items?.length) return;
  more.innerHTML = items.map(a => `<a href="insight.html?slug=${encodeURIComponent(a.slug)}" data-reveal><span>${esc(a.title)}</span><small>${esc([a.category, fmtDate(a.publishedAt)].filter(Boolean).join(' · '))}</small></a>`).join('');
  reveal(more);
}
const old = cached('articles'); if (old?.length) show(old);
sanity(Q).then(r => { if (r?.length) { if (JSON.stringify(r) !== JSON.stringify(old)) { remember('articles', r); show(r); } } else { remember('articles', []); show([]); } });
