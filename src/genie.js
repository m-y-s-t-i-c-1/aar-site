// Genie scroll: fiecare card se "toarna" dintr-un gat ingust de jos si se deschide la dreptunghi.
export function initGenie(cards, { reduce }) {
  if (reduce || !cards.length) return;
  const N = 14;
  const list = [...cards].map(a => ({ a, body: a.firstElementChild, p: -1 }));
  const smooth = t => t * t * (3 - 2 * t);
  function shape(p) {
    const L = [], R = [];
    for (let i = 0; i <= N; i++) {
      const y = i / N;                          // 0 = sus, 1 = jos
      const open = smooth(Math.min(1, Math.max(0, p * 1.9 - y * .9)));
      const inset = (1 - open) * (6 + 38 * smooth(y));
      L.push(`${inset.toFixed(2)}% ${(y * 100).toFixed(2)}%`);
      R.unshift(`${(100 - inset).toFixed(2)}% ${(y * 100).toFixed(2)}%`);
    }
    return `polygon(${L.concat(R).join(',')})`;
  }
  let raf = 0;
  function frame() {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    for (const c of list) {
      const top = c.a.getBoundingClientRect().top;   // pe <a>, care nu e transformat
      let p = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight * .65)));
      if (scrollY >= max - 2 || c.a.matches(':focus-visible')) p = 1;
      if (Math.abs(p - c.p) < .002) continue;
      c.p = p;
      c.body.style.clipPath = p >= 1 ? 'none' : shape(p);
      c.body.style.transform = p >= 1 ? 'none' : `translateY(${((1 - p) * 3.5).toFixed(2)}rem) scaleY(${(1 + (1 - p) * .16).toFixed(3)})`;
    }
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  cards.forEach(a => { a.addEventListener('focus', ask); a.addEventListener('blur', ask); });
  frame();
}
