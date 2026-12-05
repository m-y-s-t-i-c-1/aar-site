// Portretul din hero se destrama in particule pe masura ce derulezi (referinta igloo.inc).
// Canvas 2D, fara three.js: sampleaza portrait.jpg in blocuri, fiecare cu intarziere si directie proprii.
export function initDissolve(hero, frame, { base, reduce, coarse, gsap, ScrollTrigger }) {
  if (reduce) return;
  const cv = document.createElement('canvas');
  cv.className = 'dissolve';
  cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, frame.nextSibling);
  const g = cv.getContext('2d');
  let W = 0, H = 0, S = 10, P = [], ready = false, img = null, p = 0, gray = null;

  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();

  function build() {
    const r = frame.getBoundingClientRect();
    W = cv.width = Math.round(hero.clientWidth); H = cv.height = Math.round(hero.clientHeight);
    S = coarse ? 14 : Math.max(8, Math.round(W / 150));
    P = [];
    if (!img) return;
    const t = document.createElement('canvas'); t.width = W; t.height = H;
    const c = t.getContext('2d', { willReadFrequently: true });
    const k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k;
    c.drawImage(img, (W - w) / 2, (H - h) * 0.08, w, h);
    const id = c.getImageData(0, 0, W, H), d = id.data;
    // varianta gri-calda neteda (aceeasi formula ca in shader), desenata ca baza; celulele plecate se sterg din ea
    for (let i = 0; i < d.length; i += 4) {
      const l = Math.pow((.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]) / 255, 1.1) * .97 * 255;
      d[i] = l; d[i + 1] = l * 1.015; d[i + 2] = l * 1.03; d[i] = l * .97; d[i + 3] = 255;
    }
    gray = document.createElement('canvas'); gray.width = W; gray.height = H;
    gray.getContext('2d').putImageData(id, 0, 0);
    for (let y = 0; y < H; y += S) for (let x = 0; x < W; x += S) {
      const i = ((y + (S >> 1)) * W + x + (S >> 1)) * 4, v = d[i] | 0;
      // val de dezintegrare: pleaca de sus-dreapta spre stanga-jos
      const diag = (1 - x / W) * .6 + (y / H) * .4;
      P.push({ x, y, c: `rgb(${v},${d[i + 1]},${d[i + 2]})`, dl: diag * .72 + rnd() * .07, vx: .25 + rnd() * .75, vy: -(rnd() * .9 + .1), s: rnd() });
    }
    ready = true; draw();
  }

  function draw() {
    if (!ready) return;
    g.clearRect(0, 0, W, H);
    if (p <= .001) { cv.style.display = 'none'; frame.style.opacity = 1; return; }
    cv.style.display = 'block';
    cv.style.opacity = String(Math.min(1, p / .035));
    frame.style.opacity = p > .035 ? '0' : '1';
    g.globalAlpha = 1;
    g.drawImage(gray, 0, 0);
    const fly = [];
    for (let i = 0; i < P.length; i++) {
      const q = P[i], t = Math.min(1, Math.max(0, (p - q.dl * .85) / .3));
      if (t <= 0) continue;
      g.clearRect(q.x, q.y, S, S);
      if (t < 1) fly.push(q, t);
    }
    for (let i = 0; i < fly.length; i += 2) {
      const q = fly[i], t = fly[i + 1], e = Math.pow(t, 1.7);
      g.globalAlpha = 1 - t * t;
      g.fillStyle = q.c;
      const sz = S * (1 - t * .45);
      g.fillRect(q.x + e * q.vx * W * .2, q.y + e * q.vy * H * .17 + t * 14 * q.s, sz, sz);
    }
    g.globalAlpha = 1;
  }

  const im = new Image();
  im.onload = () => { img = im; build(); };
  im.src = base + 'img/portrait.jpg';
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 200); });

  ScrollTrigger.create({
    trigger: hero, start: () => innerHeight * .05, end: () => innerHeight * .9, scrub: true,
    onUpdate: s => { p = s.progress; draw(); },
    onLeaveBack: () => { p = 0; draw(); },
  });
}
