export const API = 'https://zozapanu.apicdn.sanity.io/v2025-01-01/data/query/production';
export async function sanity(query, params = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 4000);
  try {
    const qs = new URLSearchParams({ query });
    for (const [k, v] of Object.entries(params)) qs.set('$' + k, JSON.stringify(v));
    const res = await fetch(`${API}?${qs}`, { signal: ctl.signal });
    if (!res.ok) return null;
    return (await res.json()).result ?? null;
  } catch { return null; } finally { clearTimeout(t); }
}
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const df = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
export const fmtDate = d => (d ? df.format(new Date(d)) : '');
