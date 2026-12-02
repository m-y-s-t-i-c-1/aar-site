import './page.css';

const PROJECT_ID = 'zozapanu';
const DATASET = 'production';
const API = `https://${PROJECT_ID}.apicdn.sanity.io/v2025-01-01/data/query/${DATASET}`;
const QUERY = `*[_type == "project"] | order(order asc){title, role, result, summary, tools, color1, color2, "img": image.asset->url, "alt": image.alt}`;

// Continut implicit (din CV). Pentru proiectele din Sanity fara Summary/Tools se completeaza de aici, dupa titlu.
const FALLBACK = [
  { title: 'Gift Card Guard', role: 'Growth and Marketing Intern, 2026', result: 'Platform growth from 150 to 2,000+ users',
    summary: 'Market research, customer segmentation and onboarding analysis that supported platform growth from 150 to 2,000+ users.',
    tools: ['Market Research', 'User Feedback Analysis'], color1: '#7a1220', color2: '#1b0c0e' },
  { title: 'Elite Home Fitness', role: 'B2B Marketing and Communication Intern, 2025', result: '80+ qualified partnership leads across Greater Boston',
    summary: 'Targeted outreach with Apollo.io and grassroots marketing across three metropolitan regions to validate demand and support expansion into New York and Connecticut.',
    tools: ['Apollo.io', 'B2B Outreach'], color1: '#3a3530', color2: '#141210' },
  { title: 'Zeushood', role: 'Digital product launch and growth', result: 'Scaled to 4,100+ users',
    summary: 'Launched and scaled a consumer digital product by iterating on user feedback, engagement patterns, and feature adoption.',
    tools: ['Luau', 'Google Analytics', 'User Feedback Analysis'], color1: '#b3162a', color2: '#2a0e13' },
  { title: 'Mastercard (Forage)', role: 'Advisors & Consulting Services Job Simulation', result: 'Forage job simulation',
    summary: 'Analyzed retail promotion performance data and designed a sustainability-aligned optimization strategy to improve in-store promotional effectiveness.',
    tools: ['Excel', 'Data Analysis'], color1: '#5a1a14', color2: '#160c0a' },
];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeColor = c => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : null);
const key = t => String(t || '').trim().toLowerCase();

function render(items) {
  document.getElementById('pj').innerHTML = items.map((p, i) => {
    const c1 = safeColor(p.color1) || '#3a3530', c2 = safeColor(p.color2) || '#141210';
    const bg = p.img ? `;background:url('${esc(p.img)}?w=1400&auto=format') center/cover` : '';
    const meta = [p.role, p.result].filter(Boolean).map(esc).join('<br>');
    return `<li class="proj" style="--i:${i}">
      <div>
        <p class="num">${String(i + 1).padStart(2, '0')}</p>
        <h2>${esc(p.title)}</h2>
        ${meta ? `<p class="meta-l">${meta}</p>` : ''}
        ${p.summary ? `<p class="sum">${esc(p.summary)}</p>` : ''}
        ${p.tools?.length ? `<ul class="tags">${p.tools.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      </div>
      <div class="pic" role="img" aria-label="${esc(p.alt || p.title)}" style="--c1:${c1};--c2:${c2}${bg}"></div>
    </li>`;
  }).join('');
}

render(FALLBACK);

(async () => {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 3500);
    const res = await fetch(`${API}?query=${encodeURIComponent(QUERY)}`, { signal: ctl.signal });
    clearTimeout(t);
    if (!res.ok) return;
    const { result } = await res.json();
    if (!result?.length) return;
    const fb = Object.fromEntries(FALLBACK.map(p => [key(p.title), p]));
    render(result.map(p => {
      const d = fb[key(p.title)] || {};
      return { ...p, summary: p.summary || d.summary, tools: p.tools?.length ? p.tools : d.tools };
    }));
  } catch { /* ramane continutul implicit */ }
})();
