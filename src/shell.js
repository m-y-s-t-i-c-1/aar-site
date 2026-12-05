import "@fontsource/big-shoulders-display/latin-800";
import "@fontsource/big-shoulders-display/latin-900";
import "@fontsource/hanken-grotesk/latin-400";
import "@fontsource/hanken-grotesk/latin-500";
import "@fontsource/hanken-grotesk/latin-700";
// Comun tuturor paginilor (v3): scroll lin (Lenis), cursor, meniu overlay, ceas Boston,
// reveal la scroll, butoane magnetice, ton de bara (light/dark) dupa sectiune, loader.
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

/* Imagini: gradient fallback → imagine incarcata async (nu crapa daca lipseste) */
const GRAD = 'linear-gradient(135deg,var(--c1,#3a3530),var(--c2,#141210))';
export function setBg(el, src) {
  if (!src) { el.style.backgroundImage = GRAD; return; }
  const u = /^(https?:)?\/\//.test(src) ? src : BASE + src.replace(/^\//, '');
  el.style.backgroundImage = GRAD;
  el.style.backgroundSize = 'cover';
  el.style.backgroundPosition = 'center';
  const img = new Image();
  img.onload = () => { el.style.backgroundImage = `url("${u}"), ${GRAD}`; };
  img.onerror = () => {};
  img.src = u;
}
export const paint = (root = document) => root.querySelectorAll('[data-img]').forEach(el => setBg(el, el.dataset.img));

/* Reveal + cursor labels auto */
let io;
export function reveal(root = document) {
  root.querySelectorAll('.xhead:not([data-cursor])').forEach(el => (el.dataset.cursor = 'Open'));
  root.querySelectorAll('.card:not([data-cursor])').forEach(el => (el.dataset.cursor = 'View'));
  root.querySelectorAll('.icard:not([data-cursor])').forEach(el => (el.dataset.cursor = 'Read'));
  root.querySelectorAll('.ins-more a:not([data-cursor])').forEach(el => (el.dataset.cursor = 'Read'));
  root.querySelectorAll('.case-next:not([data-cursor])').forEach(el => (el.dataset.cursor = 'Back'));
  root.querySelectorAll('.ev-row:not([data-cursor])').forEach(el => (el.dataset.cursor = 'Drag'));

  const els = root.querySelectorAll('[data-reveal]:not(.in)');
  if (reduce || !('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  io ||= new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => io.observe(e));
}

/* pata rosie care urmareste cursorul */
export function glow(el) {
  if (!el || !fine || reduce) return;
  let tx = 0.4, ty = 0.45, x = tx, y = ty, on = false;
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; });
  new IntersectionObserver(([e]) => (on = e.isIntersecting)).observe(el);
  gsap.ticker.add(() => {
    if (!on) return;
    x += (tx - x) * 0.07; y += (ty - y) * 0.07;
    el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
  });
}

function cursor() {
  if (!fine || reduce) return;
  html.classList.add('has-cursor');
  const c = document.createElement('div');
  c.className = 'cursor'; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<i class="dot"></i><i class="ring"><span class="lbl"></span></i>';
  document.body.append(c);
  const dot = c.querySelector('.dot'), ring = c.querySelector('.ring'), lbl = c.querySelector('.lbl');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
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

function magnetic() {
  if (!fine || reduce) return;
  const items = [...document.querySelectorAll('.mag, .orb')];
  if (!items.length) return;
  addEventListener('pointermove', e => {
    for (const el of items) {
      if (el.hidden) continue;
      const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy, near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.75;
      gsap.to(el, { x: near ? dx * 0.25 : 0, y: near ? dy * 0.35 : 0, duration: near ? 0.35 : 0.8, ease: near ? 'power3.out' : 'elastic.out(1,.4)', overwrite: 'auto' });
    }
  }, { passive: true });
}

/* ─── NAVIGARE + MENIU MOBIL ─── */
function links() {
  const burger = document.querySelector('.burger');
  const setMenu = open => {
    html.classList.toggle('menu-open', open);
    burger?.setAttribute('aria-expanded', open);
    open ? lenis?.stop() : lenis?.start();
  };
  burger?.addEventListener('click', () => setMenu(!html.classList.contains('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const norm = p => {
    let n = p.replace(/\/index\.html$/, '/').replace(/\/+$/, '');
    return n || '/';
  };

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    let url;
    try { url = new URL(a.href, location.href); } catch { return; }
    if (url.origin !== location.origin) return;
    const currentPath = norm(location.pathname);
    const targetPath = norm(url.pathname);
    if (currentPath === targetPath && url.search === location.search) {
      e.preventDefault();
      setMenu(false);
      const t = url.hash && url.hash !== '#top' ? document.querySelector(url.hash) : null;
      if (lenis) lenis.scrollTo(t || 0);
      else (t || document.body).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    setMenu(false);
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

  addEventListener('pageshow', e => { if (e.persisted) { html.classList.remove('menu-open'); lenis?.start(); } });
}

function extendMagnetic() {
  document.querySelectorAll('.lnk').forEach(el => el.classList.add('mag'));
}

/* ─── TON BARA: textul barei se schimba (ink/bone) dupa sectiunea de sub ea ─── */
export function tones() {
  const set = v => html.setAttribute('data-bar', v);
  document.querySelectorAll('[data-tone]:not([data-tone="work"])').forEach(el => {
    ScrollTrigger.create({ trigger: el, start: 'top 40px', end: 'bottom 40px', onToggle: self => self.isActive && set(el.dataset.tone) });
  });
}
export const setBar = v => html.setAttribute('data-bar', v);


/* ─── HYPERSPACE: tunel de linii in footer, accelereaza cand ajungi la capatul paginii ─── */
function tunnel() {
  const foot = document.querySelector('.foot');
  if (!foot || reduce) return;
  const cv = document.createElement('canvas');
  cv.className = 'foot-tunnel'; cv.setAttribute('aria-hidden', 'true');
  foot.prepend(cv);
  const g = cv.getContext('2d');
  const N = 140, st = Array.from({ length: N }, () => ({ a: Math.random() * Math.PI * 2, z: Math.random(), s: 0.4 + Math.random() * 0.6 }));
  let W = 1, H = 1, vis = false, p = 0, sp = 0;
  const size = () => { const r = foot.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); W = cv.width = Math.round(r.width * d); H = cv.height = Math.round(r.height * d); };
  size(); addEventListener('resize', size);
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(foot);
  gsap.ticker.add(() => {
    if (!vis) return;
    const r = foot.getBoundingClientRect();
    const tgt = Math.max(0, Math.min(1, (innerHeight - r.top) / Math.max(1, r.height)));   // 0..1 cat din footer e vizibil
    p += (tgt - p) * 0.08;
    const v = Math.abs(getLenis()?.velocity || 0);
    sp += ((p * p * 0.022 + Math.min(v, 30) * 0.0006) - sp) * 0.1;
    g.fillStyle = 'rgba(11,11,10,.28)'; g.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.46, maxR = Math.hypot(W, H) / 2;
    g.lineCap = 'round';
    for (const s of st) {
      const z0 = s.z; s.z -= sp * s.s; if (s.z <= 0.02) { s.z = 1; s.a = Math.random() * Math.PI * 2; }
      const r0 = (1 / (z0 + 0.05)) * 0.02 * maxR * 3, r1 = (1 / (s.z + 0.05)) * 0.02 * maxR * 3;
      const c = Math.cos(s.a), si = Math.sin(s.a);
      g.strokeStyle = `rgba(${Math.round(43 + (1 - s.z) * 190)},${Math.round(60 + (1 - s.z) * 180)},255,${(0.15 + (1 - s.z) * 0.85) * Math.min(1, p * 1.4)})`;
      g.lineWidth = (0.6 + (1 - s.z) * 2.2) * (W / 1400 + 0.4);
      g.beginPath(); g.moveTo(cx + c * r0, cy + si * r0); g.lineTo(cx + c * r1, cy + si * r1); g.stroke();
    }
  });
}

/* ─── Fallback View Transitions: cortina de tranzitie unde browserul nu are tranzitii cross-document ─── */
function pageCurtain() {
  if (reduce || 'CSSViewTransitionRule' in window) return;
  const pt = document.createElement('div'); pt.className = 'pt'; pt.setAttribute('aria-hidden', 'true');
  document.body.append(pt);
  const KEY = 'aar-pt';
  try {
    if (sessionStorage.getItem(KEY) && !html.classList.contains('loading')) {
      sessionStorage.removeItem(KEY);
      gsap.set(pt, { clipPath: 'inset(0% 0 0 0)' });
      gsap.to(pt, { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'power4.inOut', delay: .05, onComplete: () => gsap.set(pt, { clipPath: 'inset(100% 0 0 0)' }) });
    }
  } catch {}
  addEventListener('pageshow', e => { if (e.persisted) gsap.set(pt, { clipPath: 'inset(100% 0 0 0)' }); });
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self' || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault();
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    gsap.fromTo(pt, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .6, ease: 'power4.inOut', onComplete: () => { location.href = u.href; } });
  });
}

/* ─── LOADER ─── */
function intro() {
  return new Promise(res => {
    const loader = document.querySelector('.loader');
    if (html.classList.contains('loading') && loader) {
      const n = document.getElementById('ld-n'), o = { v: 0 };
      gsap.to(o, {
        v: 100,
        duration: reduce ? 0.2 : 1.4,
        ease: 'power2.inOut',
        onUpdate: () => (n.textContent = String(Math.round(o.v)).padStart(3, '0')),
        onComplete() {
          gsap.to(loader, {
            yPercent: -100,
            duration: reduce ? 0.2 : 0.9,
            ease: 'power4.inOut',
            onComplete() { html.classList.remove('loading'); gsap.set(loader, { clearProps: 'all' }); }
          });
          gsap.delayedCall(reduce ? 0 : 0.45, res);
        }
      });
    } else res();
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
  setBar(document.body.classList.contains('dark') ? 'dark' : 'light');
  paint(); reveal();
  extendMagnetic();
  document.querySelectorAll('[data-year]').forEach(e => (e.textContent = new Date().getFullYear()));
  const clocks = [...document.querySelectorAll('[data-clock]')];
  if (clocks.length) {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'America/New_York' });
    const tick = () => clocks.forEach(c => (c.textContent = f.format(new Date())));
    tick(); setInterval(tick, 20000);
  }
  cursor(); magnetic(); links(); tunnel(); pageCurtain();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  if (!html.hasAttribute('data-home')) requestAnimationFrame(() => { tones(); ScrollTrigger.refresh(); });
  return intro();
}