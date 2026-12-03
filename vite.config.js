import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';

const SITE_URL = (process.env.SITE_URL || 'https://m-y-s-t-i-c-1.github.io').replace(/\/$/, '');
const BASE = process.env.BASE_PATH || (process.env.SITE_URL ? '/' : '/aar-site/');

const pages = readdirSync('.').filter(f => f.endsWith('.html'));
const OG = SITE_URL + BASE + 'og.jpg';
const pageUrl = f => SITE_URL + BASE + (f === 'index.html' ? '' : f);

const LINKS = [
  ['01', 'About', './#top', 'index.html'],
  ['02', 'Experience', 'experience.html', 'experience.html'],
  ['03', 'Projects', 'projects.html', 'projects.html'],
  ['04', 'Insights', 'insights.html', 'insights.html'],
  ['05', 'Contact', 'contact.html', 'contact.html'],
];

const SPEC = JSON.stringify({
  prefetch: [{ where: { selector_matches: '.bar a, .menu a, .foot a:not([data-top])' }, eagerness: 'eager' }],
  prerender: [{ where: { selector_matches: '.bar a, .menu a' }, eagerness: 'moderate' }],
});

const BOOT = `<style>
html{background:#0d0c0b}
@view-transition{navigation:auto}
::view-transition-old(root),
::view-transition-new(root){
  animation-duration:.72s;
  animation-timing-function:cubic-bezier(.76,0,.24,1);
}
::view-transition-old(root){animation-name:vt-out;z-index:2}
::view-transition-new(root){animation-name:vt-in;z-index:1}
@keyframes vt-out{to{transform:translateY(-100%)}}
@keyframes vt-in{from{transform:translateY(100%)}}
@media (prefers-reduced-motion:reduce){
  ::view-transition-old(root),
  ::view-transition-new(root){animation-duration:.01s!important}
}
</style>
<script type="speculationrules">${SPEC}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400&family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
<script>(function(){var d=document.documentElement;d.classList.add('js');try{var s=sessionStorage;if(d.hasAttribute('data-home')&&!s.getItem('aar-seen')){d.classList.add('loading');s.setItem('aar-seen','1')}}catch(e){}setTimeout(function(){d.classList.remove('loading')},6000)})()</script>`;

const navHtml = file => {
  const skip = file === 'index.html' ? '#top' : '#main';
  const cur = file === 'insight.html' ? 'insights.html' : file;
  const links = LINKS.map(([n, label, href, page]) => `<a href="${href}"${page === cur ? ' aria-current="page"' : ''}><i>${n}</i>${label}</a>`).join('');
  const big = LINKS.map(([n, label, href]) => `<a href="${href}"><i>${n}</i>${label}</a>`).join('');
  return `<a class="skip" href="${skip}">Skip to content</a>
<div class="rail" aria-hidden="true"><i></i></div>
<header class="bar"><nav class="nav" aria-label="Primary">${links}</nav><a class="logo" href="./" aria-label="Ali Rizvi, home"><b></b>A.R.</a><button class="burger" type="button" aria-expanded="false" aria-controls="menu"><span></span><span></span><span class="sr">Menu</span></button></header>
<div class="menu" id="menu"><nav aria-label="Menu">${big}</nav><p class="mono">Boston, MA</p></div>`;
};

const FOOT = `<footer class="foot"><div class="foot-row"><a class="foot-logo" href="./">A.R.<i>.</i></a><span>Boston, MA — <b data-clock>--:--</b></span><span class="foot-soc"><a href="https://www.linkedin.com/in/aliiirizvi" target="_blank" rel="noopener">LinkedIn</a><a href="https://www.instagram.com/alliiey" target="_blank" rel="noopener">Instagram</a></span><a href="#top" data-top>Back to top <span aria-hidden="true">↑</span></a><span>© <span data-year>2026</span></span></div></footer>`;

const seo = () => ({
  name: 'seo',
  transformIndexHtml(html, ctx) {
    const file = ctx.filename ? ctx.filename.split(/[\\/]/).pop() : 'index.html';
    return html
      .replace('<meta property="og:image" content="__OG__">', '<meta property="og:image" content="__OG__">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="Ali Rizvi">\n<meta name="twitter:image" content="__OG__">')
      .replaceAll('__OG__', OG)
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