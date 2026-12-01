import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;

/* ceas Boston */
const clockEl = document.getElementById('clock');
const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'America/New_York' });
const tick = () => (clockEl.textContent = fmt.format(new Date()));
tick(); setInterval(tick, 30000);

/* scroll lin */
if (!reduce) {
  const lenis = new Lenis();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* intrare: numele urcă linie cu linie (singurul moment orchestrat la încărcare) */
if (!reduce) gsap.from('.ln i', { yPercent: 105, duration: 1.3, stagger: 0.14, ease: 'power4.out', delay: 0.15 });

/* ---- liquid reveal: portret (A) -> echitație (B), pe Canvas ----
   Pune pozele în public/img/portrait.jpg și public/img/equestrian.jpg.
   Până atunci apar placeholdere. */
const frame = document.getElementById('frame');
const cv = document.getElementById('reveal'), ctx = cv.getContext('2d');
const trail = document.createElement('canvas'), tctx = trail.getContext('2d');
const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
let W = 1, H = 1, dpr = 1;
const imgs = { a: null, b: null };
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
Promise.all([load(BASE + 'img/portrait.jpg'), load(BASE + 'img/equestrian.jpg')]).then(([a, b]) => { imgs.a = a; imgs.b = b; });

function paint(g, img, label, c1, c2) {
  if (img) {
    const s = Math.max(W / img.width, H / img.height), w = img.width * s, h = img.height * s;
    g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); return;
  }
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(239,232,220,.55)'; g.textAlign = 'center';
  g.font = `${13 * dpr}px "JetBrains Mono",monospace`; g.fillText(label, W / 2, H / 2);
}
function size() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  const r = frame.getBoundingClientRect();
  W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
  [cv, trail, layer].forEach(c => { c.width = W; c.height = H; });
}
size(); addEventListener('resize', size);

const p = { x: 0, y: 0, tx: 0, ty: 0 };
let lastMove = -1e5;
p.x = p.tx = W / 2; p.y = p.ty = H / 2;
frame.addEventListener('pointermove', e => {
  const r = frame.getBoundingClientRect();
  p.tx = (e.clientX - r.left) * dpr; p.ty = (e.clientY - r.top) * dpr;
  lastMove = performance.now();
});

function drawReveal(now) {
  // dacă nu se atinge nimic, blobul se plimbă singur (pe mobil nu există hover)
  if (reduce || now - lastMove > 2500) {
    const t = now / 1000;
    p.tx = W / 2 + Math.cos(t * 0.7) * W * 0.28; p.ty = H / 2 + Math.sin(t * 0.9) * H * 0.24;
  }
  const px = p.x, py = p.y;
  p.x += (p.tx - p.x) * 0.14; p.y += (p.ty - p.y) * 0.14;
  const speed = Math.hypot(p.x - px, p.y - py);
  const r = W * (coarse ? 0.2 : 0.16) + Math.min(speed * 2.2, W * 0.08);

  tctx.globalCompositeOperation = 'destination-out';
  tctx.fillStyle = 'rgba(0,0,0,.05)'; tctx.fillRect(0, 0, W, H);
  tctx.globalCompositeOperation = 'source-over';
  const steps = Math.max(1, Math.ceil(speed / (r * 0.25)));
  for (let i = 1; i <= steps; i++) {
    const x = px + (p.x - px) * i / steps, y = py + (p.y - py) * i / steps;
    const g = tctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.6, 'rgba(255,255,255,.92)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    tctx.fillStyle = g; tctx.beginPath(); tctx.arc(x, y, r, 0, 7); tctx.fill();
  }
  ctx.clearRect(0, 0, W, H);
  paint(ctx, imgs.a, 'portrait.jpg (professional)', '#2a2623', '#141210');
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, W, H);
  paint(lctx, imgs.b, 'equestrian.jpg', '#7a1220', '#1b0c0e');
  lctx.globalCompositeOperation = 'destination-in'; lctx.drawImage(trail, 0, 0);
  ctx.drawImage(layer, 0, 0);
}

/* ---- obiect 3D (torus knot), reacționează la pointer ---- */
const hero = document.getElementById('hero');
const kc = document.getElementById('knot');
const renderer = new THREE.WebGLRenderer({ canvas: kc, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 50); cam.position.z = 7;
const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.1, 0.38, 220, 32, 2, 3),
  new THREE.MeshPhysicalMaterial({ color: 0x100e0d, metalness: 0.35, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12 })
);
scene.add(knot);
const key = new THREE.DirectionalLight(0xefe8dc, 2.4); key.position.set(3, 4, 5);
const rim = new THREE.PointLight(0xc4162a, 70, 22); rim.position.set(-3, 1, -2);
scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.3));
function sizeKnot() {
  const w = hero.clientWidth, h = hero.clientHeight;
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  const wide = w / h > 1;
  knot.position.set(wide ? 0.6 : 0, wide ? -0.2 : 1.3, 0);
  knot.scale.setScalar(wide ? 1.15 : 0.8);
}
sizeKnot(); addEventListener('resize', sizeKnot);
const m = { x: 0, y: 0 };
hero.addEventListener('pointermove', e => {
  const r = hero.getBoundingClientRect();
  m.x = ((e.clientX - r.left) / r.width - 0.5) * 2; m.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
});

let visible = true;
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);
function loop(now) {
  requestAnimationFrame(loop);
  if (!visible) return;
  drawReveal(now);
  const t = reduce ? 0 : now / 1000;
  knot.rotation.y += (m.x * 0.9 + t * 0.15 - knot.rotation.y) * 0.04;
  knot.rotation.x += (m.y * 0.6 + 0.4 - knot.rotation.x) * 0.04;
  renderer.render(scene, cam);
}
requestAnimationFrame(loop);

/* ---- scroll: textul din capitol se aprinde cuvânt cu cuvânt ---- */
const st = document.querySelector('.statement');
if (!reduce) {
  st.innerHTML = st.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  gsap.fromTo('.w', { opacity: 0.15 }, { opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 45%', scrub: true } });
}
