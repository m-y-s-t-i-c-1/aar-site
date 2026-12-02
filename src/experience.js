import './page.css';

const PROJECT_ID = 'zozapanu';
const DATASET = 'production';
const API = `https://${PROJECT_ID}.apicdn.sanity.io/v2025-01-01/data/query/${DATASET}`;
const QUERY = `*[_type == "experience"] | order(start desc){role, company, location, start, end, bullets}`;

// Continut implicit (din CV), folosit cat timp nu exista nimic publicat in Sanity.
const FALLBACK = [
  { role: 'Growth and Marketing Intern', company: 'Gift Card Guard', location: 'Boston, MA', when: 'Jan 2026 – May 2026', bullets: [
    'Conducted market research and customer segmentation, supporting platform growth from 150 to 2,000+ users',
    'Analyzed user feedback and onboarding journeys to identify UX improvements and conversion opportunities',
    'Tested and iterated marketing messaging across outreach and digital channels to improve engagement and acquisition'] },
  { role: 'B2B Marketing and Communication Intern', company: 'Elite Home Fitness', location: 'Boston, MA', when: 'Feb 2025 – May 2025', bullets: [
    'Generated 80+ qualified B2B partnership leads across Greater Boston using Apollo.io and targeted outreach strategies',
    'Supported expansion into New York and Connecticut through grassroots marketing and outreach to 250+ prospective partners',
    'Tested hyperlocal marketing strategies across three metropolitan regions to validate demand'] },
  { role: 'Business Strategy and Growth Intern', company: 'ZM Enterprises', location: 'Prayagraj, India', when: 'Jan 2022 – Jul 2022', bullets: [
    'Conducted market and competitor analysis across 5+ customer segments to improve sales targeting',
    'Supported client acquisition initiatives, contributing to an estimated 30–35% increase in inquiries and conversions',
    'Created and delivered 20+ client-facing pitch decks supporting negotiations and pipeline growth'] },
  { role: 'Business Management Intern', company: 'GAIN9', location: 'Navi Mumbai, India', when: 'Jun 2021 – Sep 2021', bullets: [
    'Coordinated daily operations and cross-functional initiatives to streamline business workflows',
    'Analyzed workflows and coordination processes, contributing to estimated 20–25% improvements in efficiency',
    'Tracked KPIs and prepared progress reports to improve management visibility and decision-making'] },
];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mfmt = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const month = d => (d ? mfmt.format(new Date(d)) : '');
const range = (s, e) => `${month(s)} – ${e ? month(e) : 'Present'}`;

function render(items) {
  document.getElementById('xp').innerHTML = items.map((j, i) => `
    <li class="job" style="--i:${i}">
      <p class="when">${esc(j.when)}</p>
      <div>
        <h2>${esc(j.role)}</h2>
        <p class="at">${esc(j.company)}${j.location ? ' · ' + esc(j.location) : ''}</p>
        <ul>${(j.bullets || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul>
      </div>
    </li>`).join('');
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
    if (result?.length) render(result.map(j => ({ ...j, when: range(j.start, j.end) })));
  } catch { /* ramane continutul implicit */ }
})();
