// Comun tuturor paginilor: scroll lin (Lenis), cursor, tranzitii intre pagini,
// meniu mobil, ceas Boston, reveal la scroll, butoane magnetice.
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

/* imagini: gradient (--c1/--c2) ca fallback pana vin pozele clientului */
const GRAD = 'linear-gradient(135deg,var(--c1,#3a3530),var(--c2,#141210))';
export function setBg(el, src) {
  if (!src) return;
  const u = /^(https?:)?\/\//.test(src) ? src : BASE + src.replace(/^\//, '');
  el.style.backgroundImage = `url("${u}"), ${GRAD}`;
  el.style.backgroundSize = 'cover';
  el.style.backgroundPosition = 'center';
}
export const paint = (root = document) => root.querySelectorAll('[data-img]').forEach(el => setBg(el, el.dataset.img));

/* reveal la scroll: [data-reveal] primeste .in cand intra in ecran */
let io;
export function reveal(root = document) {
  const els = root.querySelectorAll('[data-reveal]:not(.in)');
  if (reduce || !('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  io ||= new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => io.observe(e));
}

/* pata rosie care urmareste cursorul in sectiuni (--mx / --my) */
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

function links(wipe) {
  const burger = document.querySelector('.burger');
  const setMenu = open => {
    html.classList.toggle('menu-open', open);
    burger?.setAttribute('aria-expanded', open);
    open ? lenis?.stop() : lenis?.start();
  };
  burger?.addEventListener('click', () => setMenu(!html.classList.contains('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return;
    if (u.pathname === location.pathname && u.search === location.search) {
      // aceeasi pagina: scroll lin la ancora / sus
      e.preventDefault(); setMenu(false);
      const t = u.hash && u.hash !== '#top' ? document.querySelector(u.hash) : null;
      if (lenis) lenis.scrollTo(t || 0, { offset: t ? 0 : 0 }); else (t || document.body).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    if (reduce) return;
    e.preventDefault(); setMenu(false);
    try { sessionStorage.setItem('aar-wipe', '1'); } catch {}
    gsap.fromTo(wipe, { yPercent: 100 }, { yPercent: 0, duration: 0.35, ease: 'power3.inOut', onComplete: () => (location.href = a.href) });
  });
  // incarca pagina urmatoare din timp, cand cursorul trece peste link (sau degetul atinge)
  const warm = new Set();
  const prefetch = e => {
    const a = e.target.closest?.('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname === location.pathname || warm.has(u.pathname)) return;
    warm.add(u.pathname);
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.href; document.head.append(l);
  };
  document.addEventListener('pointerover', prefetch); document.addEventListener('touchstart', prefetch, { passive: true });
  // butonul Back din browser (bfcache): scoate panoul
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    try { sessionStorage.removeItem('aar-wipe'); } catch {}
    html.classList.remove('wiping', 'menu-open'); gsap.set(wipe, { clearProps: 'transform' }); lenis?.start();
  });
}

/* intrare: panou rosu care urca (intre pagini) sau loader cu numarator (prima vizita pe home) */
// panoul ramane peste pagina pana sunt gata fonturile (max 1.5s), ca sa nu se vada schimbarea de font
const FACES = ['400 1em "Bodoni Moda"', 'italic 400 1em "Bodoni Moda"', '400 1em "JetBrains Mono"'];
const fontsReady = () => (!document.fonts?.load || FACES.every(f => document.fonts.check(f)))
  ? Promise.resolve()
  : Promise.race([Promise.all(FACES.map(f => document.fonts.load(f))).catch(() => {}), new Promise(r => setTimeout(r, 600))]);

function intro(wipe) {
  return new Promise(res => {
    const loader = document.querySelector('.loader');
    if (html.classList.contains('wiping')) {
      try { sessionStorage.removeItem('aar-wipe'); } catch {}
      gsap.set(wipe, { yPercent: 0 });
      fontsReady().then(() => {
        gsap.to(wipe, { yPercent: -100, duration: 0.55, ease: 'power3.inOut', onComplete() { html.classList.remove('wiping'); gsap.set(wipe, { clearProps: 'transform' }); } });
        gsap.delayedCall(0.2, res);
      });
    } else if (html.classList.contains('loading') && loader) {
      const n = document.getElementById('ld-n'), o = { v: 0 };
      gsap.to(o, { v: 100, duration: reduce ? 0.2 : 1.4, ease: 'power2.inOut', onUpdate: () => (n.textContent = String(Math.round(o.v)).padStart(3, '0')),
        onComplete() {
          gsap.to(loader, { yPercent: -100, duration: reduce ? 0.2 : 0.9, ease: 'power4.inOut', onComplete() { html.classList.remove('loading'); gsap.set(loader, { clearProps: 'all' }); } });
          gsap.delayedCall(reduce ? 0 : 0.45, res);
        } });
    } else res();
  });
}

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
  const wipe = document.querySelector('.wipe');
  cursor(); magnetic(); links(wipe);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return intro(wipe);
}
