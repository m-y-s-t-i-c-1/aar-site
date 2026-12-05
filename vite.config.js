import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';

const SITE_URL = (process.env.SITE_URL || 'https://m-y-s-t-i-c-1.github.io').replace(/\/$/, '');
const BASE = process.env.BASE_PATH || (process.env.SITE_URL ? '/' : '/aar-site/');

const pages = readdirSync('.').filter(f => f.endsWith('.html'));
const OG = SITE_URL + BASE + 'og.jpg';
const pageUrl = f => SITE_URL + BASE + (f === 'index.html' ? '' : f);

const LINKS = [
  ['Home', './', 'index.html'],
  ['Experience', 'experience.html', 'experience.html'],
  ['Projects', 'projects.html', 'projects.html'],
  ['Insights', 'insights.html', 'insights.html'],
  ['Contact', 'contact.html', 'contact.html'],
];

const SPEC = JSON.stringify({
  prefetch: [{ where: { selector_matches: '.rail a, .foot a:not([data-top])' }, eagerness: 'eager' }],
  prerender: [{ where: { selector_matches: '.rail a' }, eagerness: 'moderate' }],
});

const BOOT = `<style>
html{background:#0a3b2d}
@view-transition{navigation:auto}
::view-transition-old(root){animation:vt-out .7s cubic-bezier(.77,0,.18,1) both}
::view-transition-new(root){animation:vt-in .7s cubic-bezier(.77,0,.18,1) both;z-index:2}
@keyframes vt-out{to{transform:translateX(-10vw);opacity:.3}}
@keyframes vt-in{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}
@media (prefers-reduced-motion:reduce){
  ::view-transition-old(root),
  ::view-transition-new(root){animation-duration:.01s!important}
}
</style>
<script type="speculationrules">${SPEC}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..800&family=Big+Shoulders+Display:wght@600..900&display=swap" rel="stylesheet">
<script>(function(){var d=document.documentElement;d.classList.add('js');try{var s=sessionStorage;if(d.hasAttribute('data-home')&&!s.getItem('aar-seen')){d.classList.add('loading');s.setItem('aar-seen','1')}}catch(e){}setTimeout(function(){d.classList.remove('loading')},6000)})()</script>`;

const navHtml = file => {
  const skip = file === 'index.html' ? '#top' : '#main';
  const cur = file === 'insight.html' ? 'insights.html' : file === 'project.html' ? 'projects.html' : file;
  const items = LINKS.map(([label, href, page]) => `<a href="${href}"${page === cur ? ' aria-current="page"' : ''}><span>${label}</span></a>`).join('');
  return `<a class="skip" href="${skip}">Skip to content</a>
<aside class="rail"><a class="logo" href="./" aria-label="Ali Rizvi, home">AR</a><nav aria-label="Main">${items}</nav><p class="rail-t" aria-hidden="true">BOS<b data-clock>--:--</b></p></aside>`;
};

const FOOT = `<footer class="foot"><a class="foot-hi" href="contact.html" data-cursor="Write"><span class="foot-k">Have a project in mind?</span><span class="foot-big">Let’s talk<i aria-hidden="true">↗</i></span></a><div class="foot-row"><p>© <span data-year></span> Ali Rizvi</p><p>Boston, MA · <b data-clock>--:--</b></p><ul><li><a href="https://www.linkedin.com/in/aliiirizvi" target="_blank" rel="noopener">LinkedIn</a></li><li><a href="https://www.instagram.com/alliiey" target="_blank" rel="noopener">Instagram</a></li><li><a href="#top" data-top>Back to top ↑</a></li></ul></div></footer>`;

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
    const urls = pages.filter(f => !['insight.html', 'project.html', '404.html'].includes(f)).map(f => `  <url><loc>${pageUrl(f)}</loc><lastmod>${today}</lastmod></url>`).join('\n');
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` });
    this.emitFile({ type: 'asset', fileName: 'robots.txt',
      source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}${BASE}sitemap.xml\n` });
  },
});

export default defineConfig({
  base: BASE,
  plugins: [seo()],
  build: { target: 'esnext', rollupOptions: { input: Object.fromEntries(pages.map(f => [f.replace('.html', ''), f])), output: { manualChunks: id => (id.includes('node_modules/three') ? 'three' : undefined) } }, chunkSizeWarningLimit: 700 },
});