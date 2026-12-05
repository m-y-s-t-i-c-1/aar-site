// Zbor prin pozele de la evenimente: sectiune sticky, camera inainteaza pe axa Z odata cu scrollul.
// Fara dependinte. La prefers-reduced-motion ramane grila statica din CSS.
export function initFly(root, { reduce }) {
  if (!root || reduce) return;
  const shots = [...root.querySelectorAll('.fly-shot')];
  const intro = root.querySelector('.fly-intro');
  const GAP = 1000, LEAD = 2400;               // distanta dintre poze / pana la prima
  const SIDE = [[-1, -.2], [1, .15], [-1, .2], [1, -.18]];
  root.classList.add('on');
  let cur = -1, target = 0, raf = 0;

  const measure = () => {
    const r = root.getBoundingClientRect();
    target = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    if (!raf) raf = requestAnimationFrame(frame);
  };

  function frame() {
    raf = 0;
    cur = cur < 0 ? target : cur + (target - cur) * .14;
    if (Math.abs(target - cur) < .0004) cur = target;
    let cam = cur * (LEAD + GAP * (shots.length - 1));
    if (cam > LEAD) {                           // camera "se opreste" scurt in dreptul fiecarei poze
      const u = (cam - LEAD) / GAP, f = Math.floor(u), k = u - f;
      cam = LEAD + GAP * (f + k * k * (3 - 2 * k));
    }
    const narrow = innerWidth < 700;
    shots.forEach((el, i) => {
      const z = cam - LEAD - i * GAP;          // 0 = in planul ecranului, negativ = departe
      const o = Math.min(1, cur * 12) * Math.min(1, Math.max(0, (z + 3200) / 1600)) * Math.min(1, Math.max(0, (420 - z) / 280));
      el.style.visibility = o > .01 ? 'visible' : 'hidden';
      if (o <= .01) return;
      const [sx, sy] = SIDE[i % SIDE.length];
      const pass = Math.max(0, z + 150) / 570;  // cand ajunge aproape, se da la o parte
      const x = sx * (innerWidth * (narrow ? .05 : .23) + pass * innerWidth * .28);
      const y = sy * innerHeight * (narrow ? .2 : .08);
      el.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${(-sx * (7 + pass * 20)).toFixed(2)}deg)`;
      el.style.opacity = o.toFixed(3);
      el.style.zIndex = String(100 - i);
      el.style.setProperty('--cap', Math.min(1, Math.max(0, 1 - Math.abs(z + 80) / 520)).toFixed(3));
    });
    intro.style.opacity = Math.max(0, 1 - cur * 9).toFixed(3);
    intro.style.transform = `scale(${(1 + cur * 2.2).toFixed(3)})`;
    if (cur !== target) raf = requestAnimationFrame(frame);
  }

  addEventListener('scroll', measure, { passive: true });
  addEventListener('resize', measure);
  measure();
}
