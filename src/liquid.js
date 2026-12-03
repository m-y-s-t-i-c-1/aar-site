// Liquid reveal pe WebGL: metaballs din ultimele N puncte ale cursorului.
// A = portret, B = echitatie. Auto-reveal la load. Touch drag pe mobil.
const N = 24;
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D A,B;uniform float asp;uniform vec3 P[${N}];
void main(){
  vec2 p=v*vec2(1.,asp);float f=0.;vec2 g=vec2(0.);
  for(int i=0;i<${N};i++){vec2 d=p-P[i].xy;float t=max(0.,1.-dot(d,d)/(P[i].z*P[i].z+1e-4));t*=t;f+=t;g+=d*t;}
  float e=smoothstep(.38,.5,f);
  float ring=smoothstep(.12,.4,f)*(1.-e);
  vec2 o=normalize(g+vec2(1e-3))*.03*ring;
  vec3 c=mix(texture2D(A,v).rgb,texture2D(B,v+o).rgb,e);
  c+=vec3(.7,.09,.16)*smoothstep(.3,.42,f)*(1.-smoothstep(.42,.55,f))*.7;
  gl_FragColor=vec4(c,1.);}`;

export function initLiquid(frame, cv, { base, reduce, coarse, events }) {
  const ev = events || frame;
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  const la = document.createElement('canvas'), lb = document.createElement('canvas');
  let W = 1, H = 1, dirty = true;
  const im = { a: null, b: null };
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  Promise.all([load(base + 'img/portrait.jpg'), load(base + 'img/equestrian.jpg')]).then(([a, b]) => { im.a = a; im.b = b; dirty = true; });

  function paint(c, img, label, c1, c2, fy = .5) {
    const g = c.getContext('2d');
    if (img) {
      const s = Math.max(W / img.width, H / img.height), w = img.width * s, h = img.height * s;
      g.drawImage(img, (W - w) / 2, (H - h) * fy, w, h); return;
    }
    const gr = g.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
    const r = frame.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
    cv.width = la.width = lb.width = W; cv.height = la.height = lb.height = H;
    if (gl) gl.viewport(0, 0, W, H);
    pt.x = pt.tx = W / 2; pt.y = pt.ty = H / 2;
    dirty = true;
  }
  const pt = { x: 0, y: 0, tx: 0, ty: 0 };
  let last = -1e5, head = 0;
  const pts = new Float32Array(N * 3), out = new Float32Array(N * 3);
  const push = (x, y, r) => { pts[head * 3] = x; pts[head * 3 + 1] = y; pts[head * 3 + 2] = r; head = (head + 1) % N; };

  if (!gl) { size(); return { draw() { if (dirty) { paint(cv, im.a, 'portrait.jpg', '#3a3632', '#14110f', .08); dirty = false; } }, size }; }

  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uP = gl.getUniformLocation(pr, 'P'), uAsp = gl.getUniformLocation(pr, 'asp');
  const mk = unit => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  mk(0); mk(1);
  gl.uniform1i(gl.getUniformLocation(pr, 'A'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'B'), 1);
  const up = (unit, c) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };

  // ---- Pointer + Touch ----
  let userStarted = false;
  const grab = (cx, cy) => {
    const r = frame.getBoundingClientRect(), k = W / r.width;
    pt.tx = (cx - r.left) * k; pt.ty = (cy - r.top) * k;
    last = performance.now();
    userStarted = true;
  };
  ev.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') grab(e.clientX, e.clientY); }, { passive: true });

  // Touch: drag pe mobil muta metaballs
  ev.addEventListener('touchstart', e => {
    if (e.touches.length) grab(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  ev.addEventListener('touchmove', e => {
    if (e.touches.length) grab(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  size();

  // ---- Auto-reveal la load ----
  const revealStart = performance.now();
  let revealed = reduce;

  function draw(now) {
    if (dirty) {
      paint(la, im.a, 'portrait.jpg', '#3a3632', '#14110f', .08);
      paint(lb, im.b, 'equestrian.jpg', '#c4202e', '#2a0b10', .2);
      up(0, la); up(1, lb); dirty = false;
    }

    const idle = reduce || now - last > 2500;
    const t = now / 1000;
    let radiusBoost = 0;

    if (!revealed) {
      const elapsed = now - revealStart;
      if (userStarted) { revealed = true; }
      else if (elapsed < 2200) {
        const p = elapsed / 2200;
        const e = 1 - Math.pow(1 - p, 3);
        pt.tx = W * (0.08 + 0.84 * e);
        pt.ty = H * (0.48 + Math.sin(e * Math.PI * 2.5) * 0.16);
        last = now;
        radiusBoost = W * 0.05 * (1 - p);
      } else {
        revealed = true;
        last = now - 3000;
      }
    } else if (idle) {
      pt.tx = W / 2 + Math.cos(t * 0.7) * W * 0.3;
      pt.ty = H / 2 + Math.sin(t * 0.9) * H * 0.26;
    }

    const px = pt.x, py = pt.y;
    pt.x += (pt.tx - pt.x) * 0.14; pt.y += (pt.ty - pt.y) * 0.14;
    const sp = Math.hypot(pt.x - px, pt.y - py) / W;
    for (let i = 0; i < N; i++) pts[i * 3 + 2] *= 0.92;
    push(pt.x, pt.y, W * (0.1 + Math.min(sp * 3, 0.06) + radiusBoost + (idle ? 0.03 * Math.sin(t * 2.5) : 0)));
    if (idle && revealed) push(W / 2 + Math.cos(t * 0.5 + 2) * W * 0.32, H / 2 + Math.sin(t * 0.8 + 1) * H * 0.28, W * (0.09 + 0.025 * Math.sin(t * 3 + 1)));
    for (let i = 0; i < N * 3; i++) out[i] = pts[i] / W;
    gl.uniform3fv(uP, out); gl.uniform1f(uAsp, H / W);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return { draw, size };
}