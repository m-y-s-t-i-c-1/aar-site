// Mic renderer pentru Portable Text (blocuri, liste, linkuri, imagini). Fara dependinte.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeHref = h => (/^(https?:|mailto:|\/|#)/i.test(h || '') ? h : '#');
const DECOR = { strong: 'strong', em: 'em', code: 'code', underline: 'u' };

function inline(block) {
  const defs = Object.fromEntries((block.markDefs || []).map(d => [d._key, d]));
  return (block.children || []).map(ch => {
    if (ch._type !== 'span') return '';
    let html = esc(ch.text).replace(/\n/g, '<br>');
    for (const m of ch.marks || []) {
      if (DECOR[m]) html = `<${DECOR[m]}>${html}</${DECOR[m]}>`;
      else if (defs[m]?._type === 'link') html = `<a href="${esc(safeHref(defs[m].href))}" rel="noopener">${html}</a>`;
    }
    return html;
  }).join('');
}

export function renderBlocks(blocks = []) {
  let out = '', list = null;
  const close = () => { if (list) { out += `</${list}>`; list = null; } };
  for (const b of blocks) {
    if (b._type === 'image') {
      close();
      if (b.url) out += `<figure><img src="${esc(b.url)}?w=1600&auto=format" alt="${esc(b.alt || '')}" loading="lazy"></figure>`;
      continue;
    }
    if (b._type !== 'block') continue;
    if (b.listItem) {
      const tag = b.listItem === 'number' ? 'ol' : 'ul';
      if (list !== tag) { close(); out += `<${tag}>`; list = tag; }
      out += `<li>${inline(b)}</li>`;
      continue;
    }
    close();
    const tag = { h2: 'h2', h3: 'h3', h4: 'h4', blockquote: 'blockquote' }[b.style] || 'p';
    out += `<${tag}>${inline(b)}</${tag}>`;
  }
  close();
  return out;
}
