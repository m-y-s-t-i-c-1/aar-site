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

const seo = () => ({
  name: 'seo',
  transformIndexHtml(html, ctx) {
    const file = ctx.filename ? ctx.filename.split(/[\\/]/).pop() : 'index.html';
    return html.replaceAll('__SITE_URL__', SITE_URL).replaceAll('__CANONICAL__', pageUrl(file));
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
