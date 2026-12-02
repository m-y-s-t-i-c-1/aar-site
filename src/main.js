import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { initLiquid } from './liquid.js';
import { applyCms } from './cms.js';
await applyCms();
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

/* intrare: numele urca linie cu linie */
if (!reduce) gsap.from('.ln i', { yPercent: 105, duration: 1.3, stagger: 0.14, ease: 'power4.out', delay: 0.15 });

/* 1) liquid reveal (WebGL, vezi liquid.js) */
const liquid = initLiquid(document.getElementById('frame'), document.getElementById('reveal'), { base: BASE, reduce, coarse });
addEventListener('resize', liquid.size);

/* obiect 3D, usor pe telefon */
const hero = document.getElementById('hero');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('knot'), alpha: true, antialias: !coarse });
renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 50); cam.position.z = 7;
const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.1, 0.38, coarse ? 110 : 220, coarse ? 14 : 32, 2, 3),
  new THREE.MeshPhysicalMaterial({ color: 0x100e0d, metalness: 0.55, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.6 })
);
scene.add(knot);
const key = new THREE.DirectionalLight(0xefe8dc, 2.4); key.position.set(3, 4, 5);
const rim = new THREE.PointLight(0xc4162a, 70, 22); rim.position.set(-3, 1, -2);
scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.3));
function sizeKnot() {
  const w = hero.clientWidth, h = hero.clientHeight;
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  const wide = w / h > 1;
  knot.position.set(wide ? 1.3 : 0.55, wide ? -0.1 : 1.65, 0);
  knot.scale.setScalar(wide ? 0.75 : 0.4);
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
  liquid.draw(now);
  const t = reduce ? 0 : now / 1000;
  knot.rotation.y += (m.x * 0.9 + t * 0.15 - knot.rotation.y) * 0.04;
  knot.rotation.x += (m.y * 0.6 + 0.4 - knot.rotation.x) * 0.04;
  renderer.render(scene, cam);
}
requestAnimationFrame(loop);

/* 2) scroll cinematic + 3) clip-path reveal */
const small = matchMedia('(max-width: 760px)').matches;
if (!reduce) {
  const st = document.querySelector('.statement');
  st.innerHTML = st.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  gsap.fromTo('.w', { opacity: 0.15 }, { opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 45%', scrub: true } });

  gsap.utils.toArray('.shot').forEach(el => gsap.fromTo(el,
    { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 40%', scrub: true } }));

  gsap.timeline({ scrollTrigger: { trigger: '#off', start: 'top top', end: '+=130%', pin: true, scrub: 1, anticipatePin: 1 } })
    .fromTo('.off-bg', { clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(150% at 50% 60%)', ease: 'power2.inOut', duration: 1 })
    .fromTo('.off-h', { xPercent: small ? 12 : 25 }, { xPercent: small ? 0 : -18, ease: 'none', duration: 1.6 }, 0);
}
document.fonts.ready.then(() => ScrollTrigger.refresh());
