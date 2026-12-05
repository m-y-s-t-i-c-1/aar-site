// Comun tuturor paginilor (v7 "Pit Wall"): scroll lin (Lenis), cursor patrat, ceas Boston,
// reveal la scroll, luminile de start (loader), tunel hyperspace in footer, cortina de tranzitie.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
export { esc } from './data.js';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export const BASE = import.meta.env.BASE_URL;
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const coarse = matchMedia('(pointer: coarse)').matches;

const html = document.documentElement;
let lenis = null;
export const getLenis = () => lenis;

/* Imagini: gradient fallback → imagine incarcata async */
const GRAD = 'linear-gradient(135deg,var(--g2,#135a42),var(--g0,#04201a))';
export function setBg(el, src) {
  if (!src) { el.style.backgroundImage = GRAD; return; }
  const u = /^(https?:)?\/\//.test(src) ? src : BASE + src.replace(/^\//, '');
  el.style.backgroundImage = GRAD;
  el.style.backgroundSize = 'cover';
  el.style.backgroundPosition = 'center';
  const img = new Image();
  img.onload = () => { el.style.backgroundImage = `url("${u}"), ${GRAD}`; };
  img.src = u;
}
export const paint = (root = document) => root.querySelectorAll('[data-img]').forEach(el => setBg(el, el.dataset.img));

/* Reveal + etichete de cursor automate */
let io;
export function reveal(root = document) {
  const lab = (sel, t) => root.querySelectorAll(`${sel}:not([data-cursor])`).forEach(el => (el.dataset.cursor = t));
  lab('.row', 'Open'); lab('.tile', 'Flip'); lab('.icard', 'Read'); lab('.ins-more a', 'Read'); lab('.case-next', 'Back'); lab('.ev-cyl', 'Drag');
  const els = root.querySelectorAll('[data-reveal]:not(.in)');
  if (reduce || !('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  io ||= new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => io.observe(e));
}

/* compat: paginile vechi apelau glow()/tones()/setBar() */
export const glow = () => {};
export const tones = () => {};
export const setBar = () => {};

function cursor() {
  if (!fine || reduce) return;
  html.classList.add('has-cursor');
  const c = document.createElement('div');
  c.className = 'cursor'; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<i class="dot"></i><i class="ring"><span class="lbl"></span></i>';
  document.body.append(c);
  const dot = c.querySelector('.dot'), ring = c.querySelector('.ring'), lbl = c.querySelector('.lbl');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.06 }), dy = gsap.quickTo(dot, 'y', { duration: 0.06 });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.3, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.3, ease: 'power3' });
  addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
  document.addEventListener('pointerover', e => {
    const t = e.target.closest?.('[data-cursor],a,button');
    c.classList.toggle('hot', !!t);
    const l = t?.dataset?.cursor;
    c.classList.toggle('lab', !!l); lbl.textContent = l || '';
  });
  document.addEventListener('pointerleave', () => c.classList.add('gone'));
  document.addEventListener('pointerenter', () => c.classList.remove('gone'));
}

/* ─── NAVIGARE: ancore interne lin + prefetch ─── */
function links() {
  const norm = p => p.replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/';
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    let url; try { url = new URL(a.href, location.href); } catch { return; }
    if (url.origin !== location.origin) return;
    if (norm(location.pathname) === norm(url.pathname) && url.search === location.search) {
      e.preventDefault();
      const t = url.hash && url.hash !== '#top' ? document.querySelector(url.hash) : null;
      if (lenis) lenis.scrollTo(t || 0); else (t || document.body).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
  });
  const warm = new Set();
  const prefetch = e => {
    const a = e.target.closest?.('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname === location.pathname || warm.has(u.pathname)) return;
    warm.add(u.pathname);
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.href; document.head.append(l);
  };
  document.addEventListener('pointerover', prefetch);
  document.addEventListener('touchstart', prefetch, { passive: true });
}

/* ─── HYPERSPACE (referinta Josh Puckett): tunel de linii in footer ─── */
function tunnel() {
  const foot = document.querySelector('.foot');
  if (!foot || reduce) return;
  const cv = document.createElement('canvas');
  cv.className = 'foot-tunnel'; cv.setAttribute('aria-hidden', 'true');
  foot.prepend(cv);
  const g = cv.getContext('2d');
  const st = Array.from({ length: 150 }, () => ({ a: Math.random() * Math.PI * 2, z: Math.random(), s: 0.4 + Math.random() * 0.6 }));
  let W = 1, H = 1, vis = false, p = 0, sp = 0;
  const size = () => { const r = foot.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); W = cv.width = Math.round(r.width * d); H = cv.height = Math.round(r.height * d); };
  size(); addEventListener('resize', size);
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(foot);
  gsap.ticker.add(() => {
    if (!vis) return;
    const r = foot.getBoundingClientRect();
    const tgt = Math.max(0, Math.min(1, (innerHeight - r.top) / Math.max(1, r.height)));
    p += (tgt - p) * 0.08;
    const v = Math.abs(lenis?.velocity || 0);
    sp += ((p * p * 0.022 + Math.min(v, 30) * 0.0006) - sp) * 0.1;
    g.fillStyle = 'rgba(4,32,26,.3)'; g.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.46, maxR = Math.hypot(W, H) / 2;
    g.lineCap = 'butt';
    for (const s of st) {
      const z0 = s.z; s.z -= sp * s.s; if (s.z <= 0.02) { s.z = 1; s.a = Math.random() * Math.PI * 2; }
      const r0 = (1 / (z0 + 0.05)) * 0.02 * maxR * 3, r1 = (1 / (s.z + 0.05)) * 0.02 * maxR * 3;
      const c = Math.cos(s.a), si = Math.sin(s.a), k = 1 - s.z;
      g.strokeStyle = `rgba(${Math.round(214 + k * 29)},255,${Math.round(60 + k * 170)},${(0.15 + k * 0.85) * Math.min(1, p * 1.4)})`;
      g.lineWidth = (0.8 + k * 2.4) * (W / 1400 + 0.4);
      g.beginPath(); g.moveTo(cx + c * r0, cy + si * r0); g.lineTo(cx + c * r1, cy + si * r1); g.stroke();
    }
  });
}

/* ─── fallback View Transitions (Firefox/Safari vechi): cortina lime pe orizontala ─── */
function pageCurtain() {
  if (reduce || 'CSSViewTransitionRule' in window) return;
  const pt = document.createElement('div'); pt.className = 'pt'; pt.setAttribute('aria-hidden', 'true');
  document.body.append(pt);
  const KEY = 'aar-pt';
  try {
    if (sessionStorage.getItem(KEY) && !html.classList.contains('loading')) {
      sessionStorage.removeItem(KEY);
      gsap.set(pt, { clipPath: 'inset(0 0 0 0)' });
      gsap.to(pt, { clipPath: 'inset(0 100% 0 0)', duration: .75, ease: 'power4.inOut', delay: .05, onComplete: () => gsap.set(pt, { clipPath: 'inset(0 0 0 100%)' }) });
    }
  } catch {}
  addEventListener('pageshow', e => { if (e.persisted) gsap.set(pt, { clipPath: 'inset(0 0 0 100%)' }); });
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault();
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    gsap.fromTo(pt, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)', duration: .55, ease: 'power4.inOut', onComplete: () => { location.href = u.href; } });
  });
}

/* ─── LOADER: cinci lumini de start, apoi „lights out" ─── */
function intro() {
  return new Promise(res => {
    const loader = document.querySelector('.loader');
    if (!html.classList.contains('loading') || !loader) return res();
    if (reduce) { html.classList.remove('loading'); return res(); }
    const lights = [...loader.querySelectorAll('.lights i')], t = document.getElementById('ld-t');
    gsap.set(loader, { clipPath: 'inset(0 0 0 0)' });
    const tl = gsap.timeline();
    lights.forEach((l, i) => tl.call(() => l.classList.add('on'), null, 0.25 + i * 0.3));
    const out = 0.25 + lights.length * 0.3 + 0.55;
    tl.call(() => { lights.forEach(l => l.classList.remove('on')); if (t) t.textContent = 'Lights out'; }, null, out)
      .to(loader, { clipPath: 'inset(0 0 0 100%)', duration: 0.85, ease: 'power4.inOut',
        onComplete() { html.classList.remove('loading'); gsap.set(loader, { clearProps: 'all' }); } }, out + 0.35)
      .call(res, null, out + 0.85);
  });
}

/* ─── INIT ─── */
export function initShell() {
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  paint(); reveal();
  document.querySelectorAll('[data-year]').forEach(e => (e.textContent = new Date().getFullYear()));
  const clocks = [...document.querySelectorAll('[data-clock]')];
  if (clocks.length) {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'America/New_York' });
    const tick = () => clocks.forEach(c => (c.textContent = f.format(new Date())));
    tick(); setInterval(tick, 20000);
  }
  cursor(); links(); tunnel(); pageCurtain();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return intro();
}
