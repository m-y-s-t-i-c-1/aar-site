/* Particle disintegration (referinta Igloo): portretul se aduna din particule,
   se imprastie la click/hold si respinge particulele langa cursor. */
import * as THREE from 'three';
import { gsap, ScrollTrigger } from './shell.js';

export async function particlePortrait(host, src, { reduce = false } = {}) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const coarse_ = matchMedia('(pointer: coarse)').matches, gw = coarse_ ? 100 : 140, gh = Math.round(gw * img.height / img.width);
  const cv = document.createElement('canvas'); cv.width = gw; cv.height = gh;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0, gw, gh);
  const px = cx.getImageData(0, 0, gw, gh).data;

  const home = [], rnd = [], col = [], size = [];
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const i = (y * gw + x) * 4, r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
    const l = .2126 * r + .7152 * g + .0722 * b;
    if (l < .1 && Math.random() < .7) continue;                     // goleste fundalul intunecat
    home.push((x - gw / 2), -(y - gh / 2), (l - .5) * 14);
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 520;
    rnd.push(Math.cos(a) * d, Math.sin(a) * d * .8 + 60, (Math.random() - .5) * 400);
    { const k = Math.min(1, Math.max(0, (l - .08) * 1.35)); col.push(.016 + (.84 - .016) * k, .125 + (1 - .125) * k, .10 + (.235 - .10) * k); }
    size.push(.8 + Math.random() * 1.1);
  }

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse_ ? 1.25 : 1.75));
  host.append(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';

  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1000, 1000);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(home, 3));
  geo.setAttribute('aHome', new THREE.Float32BufferAttribute(home, 3));
  geo.setAttribute('aRnd', new THREE.Float32BufferAttribute(rnd, 3));
  geo.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uDis: { value: 1 }, uT: { value: 0 }, uM: { value: new THREE.Vector2(9999, 9999) }, uMA: { value: 0 }, uR: { value: 18 }, uPx: { value: 1 }, uS: { value: 1 } },
    vertexShader: `attribute vec3 aHome; attribute vec3 aRnd; attribute vec3 aCol; attribute float aSize;
      uniform float uDis,uT,uMA,uR,uPx,uS; uniform vec2 uM; varying vec3 vC;
      void main(){
        vec3 p=aHome*uS; vec2 d=p.xy-uM; float l=length(d); float f=smoothstep(uR*uS,0.,l)*uMA;
        p.xy+=normalize(d+1e-4)*f*uR*uS*1.1; p.z+=f*40.;
        float e=uDis*uDis*(3.-2.*uDis);
        p+=aRnd*e; p.y+=sin(uT*.7+aRnd.x*.02)*1.4*uS;
        vC=aCol; gl_PointSize=aSize*uPx*uS*(1.+f*.7); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `varying vec3 vC; void main(){ vec2 c=gl_PointCoord-.5; if(dot(c,c)>.25) discard; gl_FragColor=vec4(vC,1.); }`,
  });
  scene.add(new THREE.Points(geo, mat));

  let W = 1, H = 1;
  const size_ = () => {
    const r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    cam.left = -W / 2; cam.right = W / 2; cam.top = H / 2; cam.bottom = -H / 2; cam.updateProjectionMatrix();
    mat.uniforms.uS.value = Math.min(W / gw, H / gh) * .96;
    mat.uniforms.uPx.value = renderer.getPixelRatio();
  };
  size_(); addEventListener('resize', size_);

  const U = mat.uniforms;
  host.addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect(); U.uM.value.set(e.clientX - r.left - W / 2, -(e.clientY - r.top - H / 2)); gsap.to(U.uMA, { value: 1, duration: .3, overwrite: true });
  });
  host.addEventListener('pointerleave', () => gsap.to(U.uMA, { value: 0, duration: .6, overwrite: true }));
  const burst = () => gsap.timeline().to(U.uDis, { value: 1, duration: .9, ease: 'power3.out' }).to(U.uDis, { value: 0, duration: 2.2, ease: 'expo.out' }, '+=.35');
  host.addEventListener('pointerdown', burst);

  let vis = false;
  new IntersectionObserver(([e]) => { const was = vis; vis = e.isIntersecting; if (vis && !was) gsap.to(U.uDis, { value: 0, duration: reduce ? .01 : 2.8, ease: 'expo.out', overwrite: true }); }).observe(host);

  gsap.ticker.add((t) => { if (!vis || document.hidden) return; U.uT.value = t; renderer.render(scene, cam); });
  return { burst };
}
