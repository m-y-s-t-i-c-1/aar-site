import './site.css';
import { initShell } from './shell.js';

// 404.html e servit de pe orice cale, deci linkurile se refac din base.
const base = import.meta.env.BASE_URL;
document.querySelectorAll('a[href]').forEach(a => {
  const h = a.getAttribute('href');
  if (h === './') a.setAttribute('href', base);
  else if (h.startsWith('./#')) a.setAttribute('href', base + h.slice(2));
  else if (/^[a-z-]+\.html$/.test(h)) a.setAttribute('href', base + h);
});
initShell();
