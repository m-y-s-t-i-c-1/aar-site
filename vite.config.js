import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';

// Setari (variabile de mediu, optionale):
//   SITE_URL  = domeniul final, ex. https://aliabbasrizvi.com  (fara slash la final)
//   BASE_PATH = '/' pentru domeniu propriu, '/aar-site/' pentru github.io (implicit)
const SITE_URL = (process.env.SITE_URL || 'https://m-y-s-t-i-c-1.github.io').replace(/\/$/, '');
const BASE = process.env.BASE_PATH || (process.env.SITE_URL ? '/' : '/aar-site/');

// toate fisierele .html din radacina devin pagini (multi-page)
const pages = readdirSync('.').filter(f => f.endsWith('.html'));
const pageUrl = f => SITE_URL + BASE + (f === 'index.html' ? '' : f);

// Bucati comune de HTML (nav, footer, boot), injectate la build in fiecare pagina.
// In fisierele .html scrii doar <!--BOOT-->, <!--NAV--> si <!--FOOT-->.
const LINKS = [
  ['01', 'About', './#about', null],
  ['02', 'Experience', 'experience.html', 'experience.html'],
  ['03', 'Projects', 'projects.html', 'projects.html'],
  ['04', 'Insights', 'insights.html', 'insights.html'],
  ['05', 'Contact', 'contact.html', 'contact.html'],
];

// paginile din meniu se incarca din timp (prefetch imediat, prerender la hover), deci click-ul e instant
const SPEC = JSON.stringify({
  prefetch: [{ where: { selector_matches: '.bar a, .menu a, .foot a:not([data-top])' }, eagerness: 'eager' }],
  prerender: [{ where: { selector_matches: '.bar a, .menu a' }, eagerness: 'moderate' }],
});

const BOOT = `<style>html{background:#0d0c0b}@view-transition{navigation:auto}::view-transition-old(root),::view-transition-new(root){animation-duration:.18s}</style>
<script type="speculationrules">${SPEC}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<script>(function(){var d=document.documentElement;d.classList.add('js');try{var s=sessionStorage;if(d.hasAttribute('data-home')&&!s.getItem('aar-seen')){d.classList.add('loading');s.setItem('aar-seen','1')}}catch(e){}setTimeout(function(){d.classList.remove('loading')},6000)})()</script>`;

const navHtml = file => {
  const cur = file === 'insight.html' ? 'insights.html' : file;
  const links = LINKS.map(([n, label, href, page]) => `<a href="${href}"${page === cur ? ' aria-current="page"' : ''}><i>${n}</i>${label}</a>`).join('');
  const big = LINKS.map(([n, label, href]) => `<a href="${href}"><i>${n}</i>${label}</a>`).join('');
  return `<div class="rail" aria-hidden="true"><i></i></div>
<header class="bar"><nav class="nav" aria-label="Primary">${links}</nav><a class="logo" href="./" aria-label="Ali Abbas Rizvi, home"><b></b>A.A.R.</a><button class="burger" type="button" aria-expanded="false" aria-controls="menu"><span></span><span></span><span class="sr">Menu</span></button></header>
<div class="menu" id="menu"><nav aria-label="Menu">${big}</nav><p class="mono">Boston, MA</p></div>`;
};

const FOOT = `<footer class="foot"><div class="foot-row"><a class="foot-logo" href="./">A.A.R.<i>.</i></a><span>Boston, MA — <b data-clock>--:--</b></span><a href="#top" data-top>Back to top <span aria-hidden="true">↑</span></a><span>© <span data-year>2026</span></span></div><p class="foot-name" aria-hidden="true">Ali Abbas Rizvi</p></footer>`;

const seo = () => ({
  name: 'seo',
  transformIndexHtml(html, ctx) {
    const file = ctx.filename ? ctx.filename.split(/[\\/]/).pop() : 'index.html';
    return html
      .replace('<!--BOOT-->', BOOT).replace('<!--NAV-->', navHtml(file)).replace('<!--FOOT-->', FOOT)
      .replaceAll('__SITE_URL__', SITE_URL).replaceAll('__CANONICAL__', pageUrl(file));
  },
  generateBundle() {
    const today = new Date().toISOString().slice(0, 10);
    const urls = pages.filter(f => !['insight.html', '404.html'].includes(f)).map(f => `  <url><loc>${pageUrl(f)}</loc><lastmod>${today}</lastmod></url>`).join('\n');
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` });
    this.emitFile({ type: 'asset', fileName: 'robots.txt',
      source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}${BASE}sitemap.xml\n` });
  },
});

export default defineConfig({
  base: BASE,
  plugins: [seo()],
  build: { target: 'esnext', rollupOptions: { input: Object.fromEntries(pages.map(f => [f.replace('.html', ''), f])) } },
});
