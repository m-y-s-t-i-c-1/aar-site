// Liquid reveal v3 (WebGL).
// Cursorul/degetul deseneaza un trail moale intr-o masca mica (canvas 2D, decay pe cadru).
// Shaderul pragul masca dupa un zgomot fbm (margine "lichida"), deplaseaza imaginea B dupa
// gradientul mastii (refractie + split RGB) si adauga un rim lime.
// A = portret (duotone verde->lime), B = calarie (alb-negru contrastat).
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS = `
precision mediump float;
varying vec2 v;uniform sampler2D A,B,M;uniform float t,asp,px;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return .55*n(p)+.3*n(p*2.03+7.)+.15*n(p*4.1+3.);}
void main(){
  vec2 uv=v;
  float m=texture2D(M,uv).r;
  vec2 d=vec2(px,px*asp);
  float gx=texture2D(M,uv+vec2(d.x,0.)).r-texture2D(M,uv-vec2(d.x,0.)).r;
  float gy=texture2D(M,uv+vec2(0.,d.y)).r-texture2D(M,uv-vec2(0.,d.y)).r;
  float w=fbm(uv*vec2(5.5,5.5*asp)+vec2(t*.09,-t*.06))-.5;
  float mw=m+w*.55*smoothstep(.03,.4,m);
  float e=smoothstep(.47,.53,mw);
  float ring=smoothstep(.34,.47,mw)*(1.-smoothstep(.5,.62,mw));
  vec3 a=texture2D(A,uv).rgb;
  float l=smoothstep(.04,.96,pow(dot(a,vec3(.299,.587,.114)),1.05));
  vec3 ga=mix(vec3(.016,.125,.10),vec3(.84,1.,.235),l);          // duotone verde de circuit -> lime
  vec2 o=vec2(gx,gy)*.42;
  vec3 b=vec3(texture2D(B,uv+o*1.08).r,texture2D(B,uv+o).g,texture2D(B,uv+o*.94).b);
  float lb=smoothstep(.03,.97,dot(b,vec3(.299,.587,.114)));
  vec3 bw=mix(vec3(lb),b,.12);                                    // B ramane alb-negru, cu franjuri de refractie
  vec3 c=mix(ga,bw,e);
  c+=vec3(.84,1.,.235)*ring*.9;
  c+=(h(uv*900.+fract(t))-.5)*.04;
  gl_FragColor=vec4(c,1.);
}`;

const MW = 300; // latimea mastii

export function initLiquid(frame, cv, { base, reduce, coarse, events }) {
  const ev = events || frame;
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  const la = document.createElement('canvas'), lb = document.createElement('canvas');
  const mk = document.createElement('canvas'), mx = mk.getContext('2d');
  let W = 1, H = 1, MH = 1, dirty = true;
  const im = { a: null, b: null };
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  Promise.all([load(base + 'img/portrait.jpg'), load(base + 'img/equestrian.jpg')]).then(([a, b]) => { im.a = a; im.b = b; dirty = true; });

  function paint(c, img, c1, c2, fy) {
    const g = c.getContext('2d');
    if (img) {
      const s = Math.max(W / img.width, H / img.height), w = img.width * s, h = img.height * s;
      g.drawImage(img, (W - w) / 2, (H - h) * fy, w, h); return;
    }
    const gr = g.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }

  const pt = { x: .5, y: .5, tx: .5, ty: .5 };   // normalizat 0..1 in cadru
  let lastInput = -1e5, introAt = -1, started = false, px0 = .5, py0 = .5;

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
    const r = frame.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
    cv.width = la.width = lb.width = W; cv.height = la.height = lb.height = H;
    MH = Math.max(1, Math.round(MW * H / W));
    mk.width = MW; mk.height = MH;
    mx.fillStyle = '#000'; mx.fillRect(0, 0, MW, MH);
    if (gl) gl.viewport(0, 0, W, H);
    dirty = true;
  }

  const grab = (cx, cy) => {
    const r = frame.getBoundingClientRect();
    pt.tx = (cx - r.left) / r.width; pt.ty = (cy - r.top) / r.height;
    lastInput = performance.now(); started = true;
  };
  ev.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') grab(e.clientX, e.clientY); }, { passive: true });
  ev.addEventListener('touchstart', e => { if (e.touches.length) grab(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  ev.addEventListener('touchmove', e => { if (e.touches.length) grab(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });

  function stamp(x, y, r) {
    const gx = x * MW, gy = y * MH, rr = r * MW;
    const g = mx.createRadialGradient(gx, gy, 0, gx, gy, rr);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    mx.fillStyle = g; mx.fillRect(gx - rr, gy - rr, rr * 2, rr * 2);
  }

  if (!gl) {
    size();
    return { draw() { if (dirty) { paint(cv, im.a, '#3a3632', '#14110f', .08); dirty = false; } }, size, intro() {} };
  }

  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const tex = unit => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  tex(0); tex(1); tex(2);
  gl.uniform1i(U('A'), 0); gl.uniform1i(U('B'), 1); gl.uniform1i(U('M'), 2);
  const up = (unit, c) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };

  size();
  px0 = pt.x; py0 = pt.y;

  function draw(now) {
    if (dirty) {
      paint(la, im.a, '#3a3632', '#14110f', .08);
      paint(lb, im.b, '#c4202e', '#2a0b10', .2);
      up(0, la); up(1, lb); dirty = false;
    }
    const t = now / 1000;
    const idle = now - lastInput > 2200;

    // 1) intro: o maturare dintr-o parte in alta, dupa ce dispare loaderul
    if (introAt >= 0 && now - introAt < 2400 && lastInput < introAt) {
      const p = (now - introAt) / 2400, e = 1 - Math.pow(1 - p, 3);
      pt.tx = .08 + .84 * e; pt.ty = .5 + Math.sin(e * Math.PI * 2.4) * .2; lastInput = now - 2100;
    } else if (idle && started && !reduce) {
      // 2) idle (si mereu pe touch fara deget): blob-ul pluteste singur
      pt.tx = .5 + Math.cos(t * .6) * .3; pt.ty = .5 + Math.sin(t * .8) * .28;
    }

    const ox = pt.x, oy = pt.y;
    const k = coarse && idle ? .06 : .2;
    pt.x += (pt.tx - ox) * k; pt.y += (pt.ty - oy) * k;
    const dist = Math.hypot(pt.x - px0, (pt.y - py0) * (H / W));
    const speed = Math.min(dist, .05);
    const r = .15 + speed * 3.6 + (idle ? .02 * Math.sin(t * 2.2) : 0);

    // fade
    mx.fillStyle = reduce ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,.022)'; mx.fillRect(0, 0, MW, MH);
    if (started || introAt >= 0) {
      const steps = Math.max(1, Math.ceil(dist / (r * .3)));
      for (let i = 1; i <= steps; i++) stamp(px0 + (pt.x - px0) * i / steps, py0 + (pt.y - py0) * i / steps, r);
    }
    px0 = pt.x; py0 = pt.y;

    up(2, mk);
    gl.uniform1f(U('t'), t); gl.uniform1f(U('asp'), H / W); gl.uniform1f(U('px'), 3 / MW);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  return {
    draw, size,
    intro() { introAt = performance.now(); started = true; if (reduce) { pt.tx = pt.x = .5; pt.ty = pt.y = .42; } },
  };
}
