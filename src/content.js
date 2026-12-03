// Continut: valori implicite (din CV) + Sanity peste ele. Pagina se randeaza imediat cu
// valorile implicite; daca Sanity raspunde, se inlocuieste.
import { sanity } from './data.js';

const toSlug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROJECTS = [
  {
    title: 'Gift Card Guard', slug: 'gift-card-guard', cat: 'growth',
    role: 'Growth and Marketing Intern, 2026',
    result: 'Platform growth from 150 to 2,000+ users',
    summary: 'Market research, customer segmentation and onboarding analysis that supported platform growth from 150 to 2,000+ users.',
    tools: ['Market research', 'User feedback analysis'], color1: '#7a1220', color2: '#1b0c0e', img: 'img/gift-card-guard.svg',
    brief: 'Support platform growth by mapping the customer base, auditing the onboarding journey, and testing outreach messaging across channels.',
    approach: [
      'Conducted market research and customer segmentation to define priority cohorts for outreach and product focus',
      'Analyzed user feedback and onboarding journeys to identify UX friction and conversion opportunities',
      'Tested and iterated marketing messaging across outreach and digital channels to improve engagement and acquisition',
    ],
    outcome: 'Platform grew from 150 to 2,000+ users. The onboarding audit surfaced conversion friction points that informed the next product and marketing roadmap.',
    metrics: [
      { value: '2,000+', label: 'Platform users' },
      { value: '13×', label: 'Growth from 150' },
    ],
  },
  {
    title: 'Elite Home Fitness', slug: 'elite-home-fitness', cat: 'growth',
    role: 'B2B Marketing and Communication Intern, 2025',
    result: '80+ qualified partnership leads across Greater Boston',
    summary: 'Targeted outreach with Apollo.io and grassroots marketing across three metropolitan regions to validate demand and support expansion into New York and Connecticut.',
    tools: ['Apollo.io', 'B2B outreach'], color1: '#3a2a26', color2: '#120f0e', img: 'img/elite-home-fitness.svg',
    brief: 'Build a qualified B2B pipeline across Greater Boston and validate demand ahead of expansion into New York and Connecticut.',
    approach: [
      'Built targeted prospect lists in Apollo.io and ran outbound sequences to reach decision-makers',
      'Supported expansion into New York and Connecticut through grassroots marketing and direct outreach to 250+ prospective partners',
      'Tested hyperlocal marketing strategies across three metropolitan regions to validate demand before scaling spend',
    ],
    outcome: '80+ qualified B2B partnership leads generated across Greater Boston. Expansion pipeline opened in NY and CT with validated demand signals.',
    metrics: [
      { value: '80+', label: 'Qualified B2B leads' },
      { value: '250+', label: 'Prospects reached' },
    ],
  },
  {
    title: 'Zeushood', slug: 'zeushood', cat: 'product',
    role: 'Digital product launch and growth',
    result: 'Scaled to 4,100+ users',
    summary: 'Launched and scaled a consumer digital product by iterating on user feedback, engagement patterns, and feature adoption.',
    tools: ['Luau', 'Google Analytics', 'User feedback analysis'], color1: '#b3162a', color2: '#2a0e13', img: 'img/zeushood.svg',
    brief: 'Launch a consumer digital product and iterate toward scale using live engagement data and user feedback.',
    approach: [
      'Built and launched the core product experience in Luau with a low-friction onboarding flow',
      'Tracked engagement patterns and feature adoption in Google Analytics to guide the iteration cycle',
      'Iterated on user feedback loops to refine features and improve retention',
    ],
    outcome: 'Product scaled to 4,100+ users. Feature-adoption data informed the roadmap for retention improvements.',
    metrics: [
      { value: '4,100+', label: 'Users scaled' },
    ],
  },
  {
    title: 'Mastercard (Forage)', slug: 'mastercard-forage', cat: 'data',
    role: 'Advisors & Consulting Services Job Simulation',
    result: 'Forage job simulation',
    summary: 'Analyzed retail promotion performance data and designed a sustainability-aligned optimization strategy to improve in-store promotional effectiveness.',
    tools: ['Excel', 'Data analysis'], color1: '#5a1a14', color2: '#160c0a', img: 'img/mastercard.svg',
    brief: 'Complete the Advisors & Consulting Services Job Simulation on Forage, focused on retail promotion performance and sustainability.',
    approach: [
      'Analyzed retail promotion performance data in Excel to identify efficiency patterns',
      'Designed a sustainability-aligned optimization strategy to improve in-store promotional effectiveness',
    ],
    outcome: 'Delivered a strategic recommendation that connected promotional efficiency with sustainability goals.',
    metrics: [],
  },
];
export const CATS = { growth: 'Growth', product: 'Digital products', data: 'Data & analysis' };

export const JOBS = [
  { role: 'Growth and Marketing Intern', company: 'Gift Card Guard', location: 'Boston, MA', when: 'Jan 2026 – May 2026', metric: { value: '2,000+', label: 'platform users' }, bullets: [
    'Conducted market research and customer segmentation, supporting platform growth from 150 to 2,000+ users',
    'Analyzed user feedback and onboarding journeys to identify UX improvements and conversion opportunities',
    'Tested and iterated marketing messaging across outreach and digital channels to improve engagement and acquisition'] },
  { role: 'B2B Marketing and Communication Intern', company: 'Elite Home Fitness', location: 'Boston, MA', when: 'Feb 2025 – May 2025', metric: { value: '80+', label: 'qualified B2B leads' }, bullets: [
    'Generated 80+ qualified B2B partnership leads across Greater Boston using Apollo.io and targeted outreach strategies',
    'Supported expansion into New York and Connecticut through grassroots marketing and outreach to 250+ prospective partners',
    'Tested hyperlocal marketing strategies across three metropolitan regions to validate demand'] },
  { role: 'Business Strategy and Growth Intern', company: 'ZM Enterprises', location: 'Prayagraj, India', when: 'Jan 2022 – Jul 2022', metric: { value: '20+', label: 'client pitch decks' }, bullets: [
    'Conducted market and competitor analysis across 5+ customer segments to improve sales targeting',
    'Supported client acquisition initiatives, contributing to an estimated 30–35% increase in inquiries and conversions',
    'Created and delivered 20+ client-facing pitch decks supporting negotiations and pipeline growth'] },
  { role: 'Business Management Intern', company: 'GAIN9', location: 'Navi Mumbai, India', when: 'Jun 2021 – Sep 2021', bullets: [
    'Coordinated daily operations and cross-functional initiatives to streamline business workflows',
    'Analyzed workflows and coordination processes, contributing to estimated 20–25% improvements in efficiency',
    'Tracked KPIs and prepared progress reports to improve management visibility and decision-making'] },
];

/* ultima valoare de la Sanity: pagina porneste direct cu ea si se re-randeaza doar daca s-a schimbat ceva */
export const cached = k => { try { return JSON.parse(localStorage.getItem('aar:' + k)); } catch { return null; } };
export const remember = (k, v) => { try { localStorage.setItem('aar:' + k, JSON.stringify(v)); } catch {} return v; };
const changed = (k, v) => JSON.stringify(v) !== JSON.stringify(cached(k));

const key = t => String(t || '').trim().toLowerCase();
const mfmt = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const month = d => (d ? mfmt.format(new Date(d)) : '');

/* Gaseste un proiect dupa slug, din cache sau fallback */
export function findProject(slug) {
  const list = cached('projects') || PROJECTS;
  return list.find(p => (p.slug || toSlug(p.title)) === slug)
      || PROJECTS.find(p => p.slug === slug);
}

export async function loadProjects() {
  const r = await sanity(`*[_type == "project"] | order(order asc){title, role, result, summary, tools, color1, color2, "img": image.asset->url, "alt": image.alt}`);
  if (!r?.length) return null;
  const fb = Object.fromEntries(PROJECTS.map(p => [key(p.title), p]));
  const out = r.map(p => {
    const d = fb[key(p.title)] || {};
    return {
      ...d, // pastreaza brief, approach, outcome, metrics, slug, cat
      ...Object.fromEntries(Object.entries(p).filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length))),
      slug: d.slug || toSlug(p.title),
      cat: d.cat || 'growth',
      img: p.img || d.img,
    };
  });
  return changed('projects', out) ? remember('projects', out) : null;
}

export async function loadJobs() {
  const r = await sanity(`*[_type == "experience"] | order(start desc){role, company, location, start, end, bullets}`);
  if (!r?.length) return null;
  const fb = Object.fromEntries(JOBS.map(j => [key(j.company), j]));
  const out = r.map(j => ({ ...j, when: `${month(j.start)} – ${j.end ? month(j.end) : 'Present'}`, metric: fb[key(j.company)]?.metric }));
  return changed('jobs', out) ? remember('jobs', out) : null;
}

export const loadSettings = async () => (await sanity(`*[_type == "siteSettings"][0]{name, statement, email, linkedin, instagram, github, x}`)) || {};

/* Contact: email (daca exista in Sanity) + linkuri sociale. */
const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : null);
const safeMail = m => (/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(m || '') ? m : null);
export function fillContact(s) {
  const a = document.getElementById('cta-mail'), ul = document.getElementById('cta-links');
  const mail = safeMail(s.email);
  if (a && mail) { a.href = `mailto:${mail}`; a.removeAttribute('target'); a.removeAttribute('rel'); a.querySelector('.cta-t').textContent = mail; a.hidden = false; }
  if (ul) {
    const rows = [['LinkedIn', safeUrl(s.linkedin) || 'https://www.linkedin.com/in/aliiirizvi'], ['Instagram', safeUrl(s.instagram) || 'https://www.instagram.com/alliiey'], ['GitHub', safeUrl(s.github)], ['X', safeUrl(s.x)]].filter(r => r[1]);
    ul.replaceChildren(...rows.map(([label, href]) => {
      const li = document.createElement('li'), l = document.createElement('a');
      l.href = href; l.target = '_blank'; l.rel = 'noopener'; l.textContent = label; li.append(l); return li;
    }));
  }
}