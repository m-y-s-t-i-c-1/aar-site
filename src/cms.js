// Citeste continutul din Sanity (dataset public, prin CDN). Daca nu exista continut
// sau cererea esueaza, ramane textul static din index.html.
const PROJECT_ID = 'zozapanu';
const DATASET = 'production';
const API = `https://${PROJECT_ID}.apicdn.sanity.io/v2025-01-01/data/query/${DATASET}`;

const QUERY = `{
  "settings": *[_type == "siteSettings"][0]{name, statement},
  "projects": *[_type == "project"] | order(order asc){title, role, result, color1, color2, "img": image.asset->url}
}`;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeColor = c => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : null);

export async function applyCms() {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 3500);
    const res = await fetch(`${API}?query=${encodeURIComponent(QUERY)}`, { signal: ctl.signal });
    clearTimeout(t);
    if (!res.ok) return;
    const { result } = await res.json();
    if (!result) return;

    const st = document.querySelector('.statement');
    if (st && result.settings?.statement) st.textContent = result.settings.statement;

    const list = document.querySelector('.rows');
    if (list && result.projects?.length) {
      list.innerHTML = result.projects.map(p => {
        const c1 = safeColor(p.color1) || '#3a3530', c2 = safeColor(p.color2) || '#141210';
        const bg = p.img ? `;background:url('${esc(p.img)}?w=1400&auto=format') center/cover` : '';
        return `<li class="row"><div class="info"><h3>${esc(p.title)}</h3><p>${esc(p.role)}${p.role && p.result ? '<br>' : ''}${esc(p.result)}</p></div><div class="shot" style="--c1:${c1};--c2:${c2}${bg}"></div></li>`;
      }).join('');
    }
  } catch { /* ramane continutul static */ }
}
