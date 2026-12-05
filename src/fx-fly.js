/* 3D page flythrough (referinta Shopify Editions): camera zboara printr-un tunel de panouri,
   condusa de scroll. Textul panourilor vine din lista HTML existenta (fallback fara WebGL). */
import * as THREE from 'three';
import { gsap, ScrollTrigger } from './shell.js';

const INK = '#04201a', BONE = '#f3f3ec', SIG = '#d6ff3c', SADDLE = '#135a42';

function panelTexture(group, text, sub, tone, i) {
  const W = 1024, H = 640, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const [bg, fg] = tone === 0 ? [INK, SIG] : tone === 1 ? [SIG, INK] : tone === 2 ? [SADDLE, BONE] : [BONE, INK];
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = fg; g.globalAlpha = .7; g.font = '700 28px Archivo, Arial, sans-serif'; g.fillText(group.toUpperCase(), 56, 86);
  g.globalAlpha = 1; g.font = '900 130px "Big Shoulders Display", Impact, sans-serif';
  // wrap
  const words = text.split(' '); let line = '', y = 250; const lines = [];
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > W - 112 && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line);
  const fs = lines.length > 3 ? 96 : lines.length > 2 ? 120 : 150; g.font = `900 ${fs}px "Big Shoulders Display", Impact, sans-serif`;
  y = 180 + fs * .9; lines.slice(0, 4).forEach((l, k) => g.fillText(l.toUpperCase(), 56, y + k * fs * .9));
  if (sub) { g.globalAlpha = .75; g.font = '600 30px Archivo, Arial, sans-serif'; g.fillText(sub, 56, H - 56); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

export async function initFly(host, items, { reduce = false } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return null; }
  await Promise.all([document.fonts?.load('900 120px "Big Shoulders Display"'), document.fonts?.load('700 30px Archivo')].filter(Boolean)).catch(() => {});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  host.append(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';

  document.documentElement.classList.add('fly-on'); host.parentElement.removeAttribute('aria-hidden');   // sectiunea trebuie sa fie vizibila inainte de masuratori/pin
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a3b2d, 6, 34);
  const cam = new THREE.PerspectiveCamera(58, 1, .1, 80);
  const SP = 5.2, N = items.length;
  const planes = items.map((it, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.125),
      new THREE.MeshBasicMaterial({ map: panelTexture(it.group, it.text, it.sub, it.tone, i), transparent: true, fog: true }));
    const side = i % 2 ? 1 : -1;
    m.position.set(side * (1.55 + (i % 3) * .35), (i % 3 - 1) * .55, -i * SP - 4);
    m.rotation.y = -side * .38; m.rotation.z = side * .03;
    scene.add(m); return m;
  });
  // linii de fuga: rama discreta in tunel
  const lg = new THREE.BufferGeometry(), pts = [];
  for (let k = 0; k < 90; k++) { const a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 5, z = -Math.random() * (N * SP + 10); pts.push(Math.cos(a) * r, Math.sin(a) * r, z, Math.cos(a) * r, Math.sin(a) * r, z - 1.6); }
  lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xd6ff3c, transparent: true, opacity: .4 })));

  const size = () => { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);

  const total = N * SP + 4;
  const st = { p: 0, mx: 0, my: 0, tmx: 0, tmy: 0, vis: false };
  host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); st.tmx = ((e.clientX - r.left) / r.width - .5) * 2; st.tmy = ((e.clientY - r.top) / r.height - .5) * 2; });
  new IntersectionObserver(([e]) => (st.vis = e.isIntersecting)).observe(host);

  ScrollTrigger.create({ trigger: host.parentElement, start: 'top top', end: () => '+=' + Math.round(innerHeight * (N * .75 + 1)), pin: host.parentElement, scrub: true, refreshPriority: 10, anticipatePin: 1,
    onUpdate: s => { st.target = s.progress; }, invalidateOnRefresh: true });
  st.target = 0;

  gsap.ticker.add(() => {
    if (!st.vis) return;
    st.p += ((st.target ?? 0) - st.p) * (reduce ? 1 : .07);
    st.mx += (st.tmx - st.mx) * .06; st.my += (st.tmy - st.my) * .06;
    const z = -st.p * (total - 6);
    cam.position.set(st.mx * .5 + Math.sin(st.p * 9) * .18, -st.my * .3 + Math.cos(st.p * 7) * .1, z + 2);
    cam.rotation.set(st.my * .04, -st.mx * .08, Math.sin(st.p * 6) * .02);
    planes.forEach((m, i) => { const d = m.position.z - cam.position.z; m.material.opacity = Math.max(0, Math.min(1, 1 + (d + 1.2) * .6, 1 + (-d - 24) * -.08)); });
    renderer.render(scene, cam);
  });
  return true;
}
