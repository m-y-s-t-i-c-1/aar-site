/* Object click momentum (referinta Lusion): obiect 3D cu inertie.
   Click/drag il lovesc, se invarte cu moment unghiular care se stinge singur. */
import * as THREE from 'three';
import { gsap } from './shell.js';

export function initOrb(host, { reduce = false } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  host.append(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y';

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1, .1, 50); cam.position.z = 7;
  scene.add(new THREE.AmbientLight(0xffffff, .55));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc41e2d, 2.2); rim.position.set(-4, -2, -3); scene.add(rim);

  const mesh = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.15, .38, 220, 28, 2, 3),
    new THREE.MeshStandardMaterial({ color: 0xc41e2d, roughness: .32, metalness: .15 })
  );
  scene.add(mesh);

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const w = new THREE.Vector3(.004, .006, 0);            // viteza unghiulara (rad/frame)
  let s = 1, sv = 0, drag = false, lx = 0, ly = 0, vis = false;

  const size = () => { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  const hit = e => {
    const r = host.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const h = ray.intersectObject(mesh)[0];
    return h ? { dx: ndc.x, dy: ndc.y } : null;
  };

  host.addEventListener('pointerdown', e => {
    const h = hit(e); if (!h) return;
    drag = true; lx = e.clientX; ly = e.clientY; host.setPointerCapture?.(e.pointerId);
    w.x += -h.dy * .09; w.y += h.dx * .09 + .05; sv += .09;      // impuls la click, in functie de unde lovesti
  });
  host.addEventListener('pointermove', e => {
    if (!drag) { host.style.cursor = hit(e) ? 'grab' : ''; return; }
    w.y += (e.clientX - lx) * .0016; w.x += (e.clientY - ly) * .0016; lx = e.clientX; ly = e.clientY;
  });
  const up = () => (drag = false);
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);

  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(host);
  const axis = new THREE.Vector3(), q = new THREE.Quaternion();
  gsap.ticker.add(() => {
    if (!vis || document.hidden) return;
    const sp = w.length();
    if (sp > 1e-5) { axis.copy(w).normalize(); q.setFromAxisAngle(axis, sp); mesh.quaternion.premultiply(q); }
    const base = reduce ? 0 : .0045;
    w.multiplyScalar(.968);
    if (!reduce && w.length() < base) w.y += (base - w.length()) * .05;     // revine la o rotatie lenta
    sv += (1 - s) * .18; sv *= .82; s += sv; mesh.scale.setScalar(s);       // spring pe scara
    renderer.render(scene, cam);
  });
  return { mesh };
}
