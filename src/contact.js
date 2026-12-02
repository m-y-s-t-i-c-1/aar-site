import './page.css';
import { sanity, esc } from './data.js';

const DEFAULT_LINKEDIN = 'https://www.linkedin.com/in/aliiirizvi';
const s = (await sanity(`*[_type == "siteSettings"][0]{email, linkedin}`)) || {};
const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : null);
const safeMail = m => (/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(m || '') ? m : null);

const rows = [];
const mail = safeMail(s.email);
if (mail) rows.push({ label: 'Email', text: mail, href: `mailto:${mail}` });
rows.push({ label: 'LinkedIn', text: 'linkedin.com/in/aliiirizvi', href: safeUrl(s.linkedin) || DEFAULT_LINKEDIN, ext: true });

document.getElementById('links').innerHTML = rows.map(r =>
  `<li><a href="${esc(r.href)}"${r.ext ? ' target="_blank" rel="noopener"' : ''}><span>${esc(r.label)}</span><b>${esc(r.text)}</b></a></li>`).join('');
