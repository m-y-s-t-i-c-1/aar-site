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
    brief: 'Support platform growth through market research, onboarding analysis and messaging tests.',
    approach: [
      'Conducted market research and customer segmentation',
      'Analyzed user feedback and onboarding journeys to identify UX improvements and conversion opportunities',
      'Tested and iterated marketing messaging across outreach and digital channels to improve engagement and acquisition',
    ],
    outcome: 'Supported platform growth from 150 to 2,000+ users.',
    metrics: [{ value: '2,000+', label: 'Platform users' }],
  },
  {
    title: 'Elite Home Fitness', slug: 'elite-home-fitness', cat: 'growth',
    role: 'B2B Marketing and Communication Intern, 2025',
    result: '80+ qualified partnership leads across Greater Boston',
    summary: 'Targeted outreach with Apollo.io and grassroots marketing across three metropolitan regions to validate demand and support expansion into New York and Connecticut.',
    tools: ['Apollo.io', 'B2B outreach'], color1: '#3a2a26', color2: '#120f0e', img: 'img/elite-home-fitness.svg',
    brief: 'Generate B2B partnership leads in Greater Boston and support expansion into New York and Connecticut.',
    approach: [
      'Generated 80+ qualified B2B partnership leads across Greater Boston using Apollo.io and targeted outreach',
      'Supported expansion into New York and Connecticut through grassroots marketing and outreach to 250+ prospective partners',
      'Tested hyperlocal marketing strategies across three metropolitan regions to validate demand',
    ],
    outcome: '80+ qualified B2B partnership leads and outreach to 250+ prospective partners.',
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
    brief: 'Launch and scale a consumer digital product.',
    approach: [
      'Iterated on user feedback, engagement patterns and feature adoption',
      'Used Luau, Google Analytics and user feedback analysis',
    ],
    outcome: 'Launched and scaled the product to 4,100+ users.',
    metrics: [{ value: '4,100+', label: 'Users' }],
  },
  {
    title: 'Mastercard (Forage)', slug: 'mastercard-forage', cat: 'data',
    role: 'Advisors & Consulting Services Job Simulation',
    result: 'Forage job simulation',
    summary: 'Analyzed retail promotion performance data and designed a sustainability-aligned optimization strategy to improve in-store promotional effectiveness.',
    tools: ['Excel', 'Data analysis'], color1: '#5a1a14', color2: '#160c0a', img: 'img/mastercard.svg',
    brief: 'Advisors & Consulting Services Job Simulation on Forage.',
    approach: [
      'Analyzed retail promotion performance data',
      'Designed a sustainability-aligned optimization strategy to improve in-store promotional effectiveness',
    ],
    outcome: 'Optimization strategy for in-store promotional effectiveness.',
    metrics: [],
  },
];

/* Insights: note din evenimentele la care a fost (textul din postarile lui LinkedIn). Articolele din Sanity apar deasupra. */
export const NOTES = [
  { date: 'Dec 2026', place: 'Cambridge, MA', title: 'Startup pitch night at Industry Lab', body: 'An evening with Startup Valley, hearing founders pitch ideas from private air travel to GPS-free drone navigation and hospital drug shortages.', quote: 'The interesting part is how each company plans to commercialize, differentiate and challenge an existing market.', tags: 'Startups, AI' },
  { date: 'Nov 2026', place: 'Boston, MA', title: 'The Health Reset: who can we trust?', body: 'A day with voices from healthcare, science, journalism and policy, hosted by A Starting Point at The Charles Hotel, on what being healthy means amid conflicting advice on nutrition, supplements and wellness.', quote: 'Information is easier than ever to generate. Telling the credible from the false is the harder problem.', tags: 'Healthcare, AI' },
  { date: 'Nov 2026', place: 'Cambridge, MA', title: 'Boston ETA happy hour with the Search Fund Coalition', body: 'A founder dinner followed by the HBS and Boston ETA happy hour. Topics ranged from SBA lending to space medicine research, AI travel platforms and the job market.', quote: 'What I enjoyed most was how naturally the conversation moved between completely different industries.', tags: 'Entrepreneurship, Search funds' },
  { date: 'Nov 2026', place: 'Boston, MA', title: 'TechCrunch Founder Summit 2026', body: 'One day at SoWa Power Station across AI, venture capital, cybersecurity, finance and marketing, from living neurons paired with AI models to identity for AI agents and how brands get recommended by AI.', quote: 'Came for the sessions, stayed for the people.', tags: 'Startups, Venture capital, AI' },
  { date: 'Oct 2026', place: 'Cambridge, MA', title: 'Physical AI at MIT', body: 'The Imagination in Action summit, Minds in Motion: robotic dogs, automated checkout, wearable exoskeletons and the business questions behind each.', quote: 'The next frontier of AI is about enabling machines to interact with, navigate and transform the physical world.', tags: 'Robotics, Physical AI' },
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
  { role: 'Business Strategy and Growth Intern', company: 'ZM Enterprises', location: 'Prayagraj, India', when: 'Jan 2022 – Jul 2022', metric: { value: '30–35%', label: 'more inquiries & conversions (est.)' }, bullets: [
    'Conducted market and competitor analysis across 5+ customer segments to improve sales targeting',
    'Supported client acquisition initiatives, contributing to an estimated 30–35% increase in inquiries and conversions',
    'Created and delivered 20+ client-facing pitch decks supporting negotiations and pipeline growth'] },
  { role: 'Business Management Intern', company: 'GAIN9', location: 'Navi Mumbai, India', when: 'Jun 2021 – Sep 2021', metric: { value: '20–25%', label: 'efficiency gains (est.)' }, bullets: [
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

/* Contact: email (daca exista in Sanity) + linkuri sociale, ca randuri .ct */
const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : null);
const safeMail = m => (/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(m || '') ? m : null);
const handle = u => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '').replace(/^(linkedin\.com\/in\/|instagram\.com\/)/i, '');
export function fillContact(s) {
  const a = document.getElementById('cta-mail'), box = document.getElementById('cta-links');
  const mail = safeMail(s.email) || 'rizv.ali@northeastern.edu';
  if (a) { a.href = `mailto:${mail}`; a.querySelector('.cta-t').textContent = mail; }
  if (box) {
    const rows = [['LinkedIn', safeUrl(s.linkedin) || 'https://www.linkedin.com/in/aliiirizvi'], ['Instagram', safeUrl(s.instagram) || 'https://www.instagram.com/alliiey'], ['GitHub', safeUrl(s.github)], ['X', safeUrl(s.x)]].filter(r => r[1]);
    box.replaceChildren(...rows.map(([label, href]) => {
      const l = document.createElement('a'), b = document.createElement('b'), sp = document.createElement('span');
      l.href = href; l.target = '_blank'; l.rel = 'noopener'; l.dataset.boost = ''; l.dataset.cursor = 'Open';
      b.textContent = label; sp.textContent = handle(href); l.append(b, sp); return l;
    }));
  }
}
