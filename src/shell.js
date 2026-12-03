// Comun tuturor paginilor: scroll lin (Lenis), cursor, tranzitii intre pagini,
// meniu mobil, ceas Boston, reveal la scroll, butoane magnetice, footer gigantic,
// VELOCITY SKEW (titlurile se inclina pe scroll).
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
  root.querySelectorAll('.equ-fr:not([data-cursor])').forEach(el => (el.dataset.cursor = 'Drag'));
  root.querySelectorAll('.case-next:not([data-cursor])').forEach(el => (el.dataset.cursor = 'Back'));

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
  const items = [...document.querySelectorAll('.mag')];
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
    if (currentPath === targetPath && url.search === location.search && url.hash) {
      e.preventDefault();
      setMenu(false);
      const t = url.hash !== '#top' ? document.querySelector(url.hash) : null;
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

/* ─── FOOTER GIGANTIC OUTLINED ─── */
function bigFoot() {
  const foot = document.querySelector('.foot');
  if (!foot || foot.querySelector('.foot-big')) return;
  const big = document.createElement('div');
  big.className = 'foot-big';
  big.setAttribute('aria-hidden', 'true');
  big.innerHTML = 'Ali<span>Rizvi</span>';
  foot.insertBefore(big, foot.firstChild);
}

function extendMagnetic() {
  document.querySelectorAll('.lnk, .pn, .case-next').forEach(el => el.classList.add('mag'));
}

/* ─── VELOCITY SKEW ───
   Pe scroll rapid, titlurile se inclina usor pe Y (±2.5deg max).
   Scris ca CSS var --skew pe <html>, aplicat in CSS pe titluri. */
function velocitySkew() {
  if (reduce) return;
  let rawVel = 0;
  let smooth = 0;
  if (lenis) {
    lenis.on('scroll', ({ velocity }) => { rawVel = velocity; });
  } else {
    // fallback fara Lenis
    let lastY = scrollY;
    addEventListener('scroll', () => {
      const dy = scrollY - lastY; lastY = scrollY;
      rawVel = dy;
    }, { passive: true });
  }
  gsap.ticker.add(() => {
    // decay exponential + smoothing
    rawVel *= 0.85;
    smooth += (rawVel - smooth) * 0.2;
    const skew = Math.max(-2.5, Math.min(2.5, smooth * 0.035));
    html.style.setProperty('--skew', skew.toFixed(2) + 'deg');
    // intensitate pentru efecte secundare (ex. imagine blur)
    html.style.setProperty('--vel', Math.min(1, Math.abs(smooth) * 0.01).toFixed(2));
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
  paint(); reveal();
  bigFoot();
  extendMagnetic();
  velocitySkew();
  document.querySelectorAll('[data-year]').forEach(e => (e.textContent = new Date().getFullYear()));
  const clocks = [...document.querySelectorAll('[data-clock]')];
  if (clocks.length) {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'America/New_York' });
    const tick = () => clocks.forEach(c => (c.textContent = f.format(new Date())));
    tick(); setInterval(tick, 20000);
  }
  cursor(); magnetic(); links();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return intro();
}