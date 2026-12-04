// Liquid reveal cu simulare reala de fluid pe GPU (Navier-Stokes, WebGL2).
// Cursorul "picteaza" un camp de viteza + cerneala; cerneala devine masca prin care se vede
// imaginea B (echitatie) peste A (portret), cu margine de sticla care refracta si dara care se subtiaza.
// Returneaza null daca WebGL2 / texturile half-float nu sunt disponibile (apelantul trece pe liquid.js).
const SIM = 128, DYE = 512;            // latura mica a retelelor (desktop)
const SIM_LO = 80, DYE_LO = 320;       // mobil
const PRESSURE = 0.8, ITER = 18, CURL = 8, VEL_DISS = 0.9, DYE_DISS = 1.7;
const FORCE = 2400, RADIUS = 0.0065;

const VS = `#version 300 es
in vec2 a;out vec2 vUv,vL,vR,vT,vB;uniform vec2 texel;
void main(){vUv=a*.5+.5;vL=vUv-vec2(texel.x,0.);vR=vUv+vec2(texel.x,0.);vT=vUv+vec2(0.,texel.y);vB=vUv-vec2(0.,texel.y);gl_Position=vec4(a,0.,1.);}`;
const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 vUv,vL,vR,vT,vB;out vec4 o;
`;
const FS = {
  splat: `uniform sampler2D uTarget;uniform float aspect,radius;uniform vec3 color;uniform vec2 point;
void main(){vec2 p=vUv-point;p.x*=aspect;vec3 s=exp(-dot(p,p)/radius)*color;o=vec4(texture(uTarget,vUv).xyz+s,1.);}`,
  adv: `uniform sampler2D uVelocity,uSource;uniform float dt,diss;
void main(){vec2 c=vUv-dt*texture(uVelocity,vUv).xy*texel;o=texture(uSource,c)/(1.+diss*dt);}`,
  div: `uniform sampler2D uVelocity;
void main(){float L=texture(uVelocity,vL).x,R=texture(uVelocity,vR).x,T=texture(uVelocity,vT).y,B=texture(uVelocity,vB).y;vec2 C=texture(uVelocity,vUv).xy;
if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;o=vec4(.5*(R-L+T-B),0.,0.,1.);}`,
  curl: `uniform sampler2D uVelocity;
void main(){float L=texture(uVelocity,vL).y,R=texture(uVelocity,vR).y,T=texture(uVelocity,vT).x,B=texture(uVelocity,vB).x;o=vec4(.5*(R-L-T+B),0.,0.,1.);}`,
  vort: `uniform sampler2D uVelocity,uCurl;uniform float curl,dt;
void main(){float L=texture(uCurl,vL).x,R=texture(uCurl,vR).x,T=texture(uCurl,vT).x,B=texture(uCurl,vB).x,C=texture(uCurl,vUv).x;
vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=curl*C;f.y*=-1.;
vec2 v=texture(uVelocity,vUv).xy+f*dt;o=vec4(clamp(v,-1000.,1000.),0.,1.);}`,
  pres: `uniform sampler2D uPressure,uDivergence;
void main(){float L=texture(uPressure,vL).x,R=texture(uPressure,vR).x,T=texture(uPressure,vT).x,B=texture(uPressure,vB).x;
o=vec4((L+R+B+T-texture(uDivergence,vUv).x)*.25,0.,0.,1.);}`,
  clear: `uniform sampler2D uTexture;uniform float value;void main(){o=value*texture(uTexture,vUv);}`,
  grad: `uniform sampler2D uPressure,uVelocity;
void main(){float L=texture(uPressure,vL).x,R=texture(uPressure,vR).x,T=texture(uPressure,vT).x,B=texture(uPressure,vB).x;
vec2 v=texture(uVelocity,vUv).xy-vec2(R-L,T-B);o=vec4(v,0.,1.);}`,
  show: `uniform sampler2D uDye,uVel,uA,uB;uniform vec2 uRes,uDT;uniform float ra,rb,uFocus;
vec3 bgc(vec2 s){float g=exp(-pow(length((s-vec2(.5,.52))*vec2(uRes.x/uRes.y,1.))*1.5,2.));return mix(vec3(.051,.047,.043),vec3(.2,.04,.07),g*.6);}
void main(){
  vec2 s=vUv;
  float imgW=ra*uRes.y/uRes.x;
  float u=(s.x-uFocus)/imgW+.5,v=s.y;
  float d=texture(uDye,s).r;
  vec2 e=uDT*2.;
  vec2 g=vec2(texture(uDye,s+vec2(e.x,0.)).r-texture(uDye,s-vec2(e.x,0.)).r,texture(uDye,s+vec2(0.,e.y)).r-texture(uDye,s-vec2(0.,e.y)).r);
  float m=smoothstep(.3,.58,d);
  float rim=smoothstep(.05,.28,d)*(1.-smoothstep(.5,.95,d));
  vec2 vel=clamp(texture(uVel,s).xy,-400.,400.);
  vec2 off=-g*.16*rim;
  vec2 uvA=vec2(u,v)-vel*.00004;
  vec2 uvB=vec2((u-.5)*(ra/rb)+.5,v)+off-vel*.00008;
  vec3 A=texture(uA,uvA).rgb*.82;
  vec3 B=vec3(texture(uB,uvB+off*.3).r,texture(uB,uvB).g,texture(uB,uvB-off*.3).b);
  vec3 col=mix(A,B,m);
  float spec=pow(clamp(dot(normalize(vec3(-g*20.,1.)),normalize(vec3(-.4,.6,.7))),0.,1.),22.)*rim;
  col+=spec*.6+vec3(.72,.09,.16)*rim*.24;
  float fx=smoothstep(0.,.2,u)*(1.-smoothstep(.8,1.,u));
  col=mix(bgc(s),col,fx);
  float vg=smoothstep(1.15,.35,length((s-.5)*vec2(uRes.x/uRes.y,1.)));
  o=vec4(col*mix(.78,1.,vg),1.);}`,
};

export function initFluid(frame, cv, { base, reduce, coarse, events }) {
  // sonda pe un canvas temporar: nu blocam contextul canvasului real daca nu merge
  const probe = document.createElement('canvas').getContext('webgl2');
  if (!probe || !probe.getExtension('EXT_color_buffer_float')) return null;

  const ev = events || frame;
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;

  const sh = (t, src) => {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const vs = sh(gl.VERTEX_SHADER, VS);
  const prog = fs => {
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HEAD + fs));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u };
  };
  // 'texel' e declarat in VS; fragmentul de advectie il foloseste si el
  FS.adv = 'uniform vec2 texel;' + FS.adv;
  const P = {}; for (const k in FS) P[k] = prog(FS[k]);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);

  const fbo = (w, h) => {
    const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, f, w, h, tx: 1 / w, ty: 1 / h, at(i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex); return i; } };
  };
  const dbl = (w, h) => { let a = fbo(w, h), b = fbo(w, h); return { get r() { return a; }, get w() { return b; }, swap() { [a, b] = [b, a]; } }; };

  let W = 2, H = 2, vel, dye, pres, div, crl;
  const res = b => { const asp = W / H; return asp < 1 ? [b, Math.round(b / asp)] : [Math.round(b * asp), b]; };
  const use = pr => { gl.useProgram(pr.p); return pr.u; };
  const blit = t => {
    if (t) { gl.viewport(0, 0, t.w, t.h); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); }
    else { gl.viewport(0, 0, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  function size() {
    const r = frame.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.75);
    W = cv.width = Math.max(2, Math.round(r.width * dpr)); H = cv.height = Math.max(2, Math.round(r.height * dpr));
    const [sw, shh] = res(coarse ? SIM_LO : SIM), [dw, dh] = res(coarse ? DYE_LO : DYE);
    vel = dbl(sw, shh); pres = dbl(sw, shh); div = fbo(sw, shh); crl = fbo(sw, shh); dye = dbl(dw, dh);
  }

  // texturi imagine
  const tex = { A: null, B: null }, dim = { A: 0.75, B: 0.75 };
  const load = (k, src) => new Promise(ok => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      tex[k] = t; dim[k] = im.naturalWidth / im.naturalHeight; ok();
    };
    im.onerror = ok; im.src = base + src;
  });
  load('A', 'img/portrait.jpg'); load('B', 'img/equestrian.jpg');

  function splat(x, y, dx, dy, rad, amt) {
    const u = use(P.splat);
    gl.uniform1f(u.aspect, W / H); gl.uniform2f(u.point, x, y); gl.uniform1f(u.radius, rad);
    gl.uniform1i(u.uTarget, vel.r.at(0)); gl.uniform3f(u.color, dx, dy, 0); blit(vel.w); vel.swap();
    gl.uniform1i(u.uTarget, dye.r.at(0)); gl.uniform3f(u.color, amt, amt, amt); blit(dye.w); dye.swap();
  }

  function step(dt) {
    let u = use(P.curl); gl.uniform2f(u.texel, vel.r.tx, vel.r.ty); gl.uniform1i(u.uVelocity, vel.r.at(0)); blit(crl);
    u = use(P.vort); gl.uniform2f(u.texel, vel.r.tx, vel.r.ty); gl.uniform1i(u.uVelocity, vel.r.at(0)); gl.uniform1i(u.uCurl, crl.at(1));
    gl.uniform1f(u.curl, CURL); gl.uniform1f(u.dt, dt); blit(vel.w); vel.swap();
    u = use(P.div); gl.uniform2f(u.texel, vel.r.tx, vel.r.ty); gl.uniform1i(u.uVelocity, vel.r.at(0)); blit(div);
    u = use(P.clear); gl.uniform1i(u.uTexture, pres.r.at(0)); gl.uniform1f(u.value, PRESSURE); blit(pres.w); pres.swap();
    u = use(P.pres); gl.uniform2f(u.texel, vel.r.tx, vel.r.ty); gl.uniform1i(u.uDivergence, div.at(0));
    for (let i = 0; i < ITER; i++) { gl.uniform1i(u.uPressure, pres.r.at(1)); blit(pres.w); pres.swap(); }
    u = use(P.grad); gl.uniform2f(u.texel, vel.r.tx, vel.r.ty); gl.uniform1i(u.uPressure, pres.r.at(0)); gl.uniform1i(u.uVelocity, vel.r.at(1)); blit(vel.w); vel.swap();
    u = use(P.adv); gl.uniform2f(u.texel, vel.r.tx, vel.r.ty); gl.uniform1f(u.dt, dt);
    gl.uniform1i(u.uVelocity, vel.r.at(0)); gl.uniform1i(u.uSource, vel.r.at(1)); gl.uniform1f(u.diss, VEL_DISS); blit(vel.w); vel.swap();
    gl.uniform1i(u.uVelocity, vel.r.at(0)); gl.uniform1i(u.uSource, dye.r.at(1)); gl.uniform1f(u.diss, DYE_DISS); blit(dye.w); dye.swap();
  }

  // input: mouse / touch / autopilot
  let px = -1, py = -1, lastIn = -1e9, hasPrev = false; const moves = [];
  const feed = (cx, cy) => {
    const r = frame.getBoundingClientRect(), x = (cx - r.left) / r.width, y = 1 - (cy - r.top) / r.height;
    if (hasPrev) moves.push({ x, y, dx: x - px, dy: y - py });
    px = x; py = y; hasPrev = true; lastIn = performance.now();
  };
  if (!reduce) {
    ev.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') feed(e.clientX, e.clientY); }, { passive: true });
    ev.addEventListener('pointerleave', () => (hasPrev = false));
    ev.addEventListener('touchstart', e => { hasPrev = false; feed(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    ev.addEventListener('touchmove', e => feed(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  }
  let ax = 0.5, ay = 0.5;
  function autopilot(t) {
    const nx = 0.5 + 0.16 * Math.sin(t * 0.0006) + 0.05 * Math.sin(t * 0.0015), ny = 0.5 + 0.14 * Math.sin(t * 0.0010 + 1.2);
    moves.push({ x: nx, y: ny, dx: nx - ax, dy: ny - ay }); ax = nx; ay = ny;
  }

  let last = performance.now();
  function draw(now) {
    if (!tex.A || !tex.B) return;
    const dt = Math.min((now - last) / 1000 || 0.016, 0.0167); last = now;
    if (!reduce) {
      if (now - lastIn > 2600) autopilot(now);
      for (const m of moves.splice(0)) {
        const dist = Math.hypot(m.dx * (W / H), m.dy), n = Math.min(10, Math.max(1, Math.ceil(dist / 0.018)));
        const speed = Math.min(dist * 25, 1.6), rad = RADIUS * (0.9 + speed * 1.1);
        for (let i = 1; i <= n; i++) splat(m.x - m.dx * (1 - i / n), m.y - m.dy * (1 - i / n), (m.dx / n) * FORCE, (m.dy / n) * FORCE, rad, 0.55 / Math.sqrt(n));
      }
      step(dt);
    }
    const u = use(P.show);
    gl.uniform1i(u.uDye, dye.r.at(0)); gl.uniform1i(u.uVel, vel.r.at(1));
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.A); gl.uniform1i(u.uA, 2);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tex.B); gl.uniform1i(u.uB, 3);
    gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uDT, dye.r.tx, dye.r.ty); gl.uniform1f(u.ra, dim.A); gl.uniform1f(u.rb, dim.B);
    gl.uniform1f(u.uFocus, 0.5);
    blit(null);
  }

  size();
  return { draw, size };
}
