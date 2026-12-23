/* thr · fundo em túnel (wormhole) de linhas, só no slide de fundo vazio (slide 03) */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cv = null, alive = false, on = false;
  function draw(now) {
    if (!alive) return;
    if (on && cv && cv.isConnected) {
      const w = cv.clientWidth, h = cv.clientHeight, pr = Math.min(devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr)) { cv.width = Math.round(w * pr); cv.height = Math.round(h * pr); }
      const ctx = cv.getContext('2d'); ctx.setTransform(pr, 0, 0, pr, 0, 0); ctx.clearRect(0, 0, w, h);
      const t = RM ? 0 : now / 1000, M = Math.max(w, h);
      const mx = w * 0.66 + Math.sin(t * 0.21) * w * 0.02, my = h * 0.46 + Math.cos(t * 0.17) * h * 0.03;
      const ox = w * 0.5, oy = h * 0.5, R0 = M * 0.95, r1 = M * 0.035;
      const P = u => { const k = Math.pow(1 - u, 2.4), s = Math.pow(u, 0.55); return { x: ox + (mx - ox) * s, y: oy + (my - oy) * s, r: r1 + (R0 - r1) * k }; };
      const a = (u, base) => `rgba(242,242,240,${(base * (0.35 + 0.65 * Math.min(1, u * 2.2))) * (1 - Math.pow(u, 6))})`;
      const tw = u => u * 1.6 + t * 0.05;
      ctx.lineWidth = 0.8;
      const K = 26, ph = (t * 0.06) % 1;
      for (let k = 0; k < K; k++) {
        const u = (k + ph) / K, p = P(u);
        ctx.strokeStyle = a(u, 0.2); ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.86, -0.35, 0, 6.283); ctx.stroke();
      }
      const S = 36;
      for (let j = 0; j < S; j++) {
        const th = j / S * 6.283; let prev = null;
        for (let i = 0; i <= 60; i++) {
          const u = i / 60, p = P(u), an = th + tw(u), c = Math.cos(-0.35), s = Math.sin(-0.35);
          const ex = Math.cos(an) * p.r, ey = Math.sin(an) * p.r * 0.86;
          const x = p.x + ex * c - ey * s, y = p.y + ex * s + ey * c;
          if (prev) { ctx.strokeStyle = a(u, 0.17); ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(x, y); ctx.stroke(); }
          prev = [x, y];
        }
      }
    }
    setTimeout(() => requestAnimationFrame(draw), 40);
  }
  function attach(hero) {
    const bg = hero && hero.querySelector('.hz-bg'); if (!bg) return;
    cv = bg.querySelector('canvas.tunnel');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'tunnel'; bg.prepend(cv); }
    if (!alive) { alive = true; requestAnimationFrame(draw); }
  }
  document.addEventListener('thr:slide', e => {
    const d = e.detail || {}; if (d.el) attach(d.el);
    on = !!(d.s && d.s.bg === 'none');
    if (cv) cv.classList.toggle('on', on);
  });
  document.addEventListener('thr:go', () => { on = false; if (cv) cv.classList.remove('on'); });
})();
