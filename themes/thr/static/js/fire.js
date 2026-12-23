/* thr · painel da capa: mármore nos slides 1 e 3, fogo em caracteres (ASCII) nos slides 2 e 4.
   O fogo usa a propagação clássica do "Doom fire": cada célula herda o calor da célula de baixo,
   perdendo um pouco e sendo empurrada pelo vento para a direita; o calor vira um caractere. */
(() => {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CH = ' .:-=+*cs#%@$';
  let panel = null, cv = null, ctx = null, W = 0, H = 0, cols = 0, rows = 0, heat = null, on = false, raf = 0, last = 0, t = 0;
  const CELL = 5;

  function setup() {
    panel = document.querySelector('.hero .hx-panel'); if (!panel) return false;
    cv = panel.querySelector('canvas.fire');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'fire'; panel.insertBefore(cv, panel.querySelector('.lb')); }
    ctx = cv.getContext('2d'); size(); return true;
  }
  function size() {
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = panel.clientWidth; H = panel.clientHeight; if (!W || !H) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / CELL) + 2; rows = Math.ceil(H / CELL) + 2; heat = new Float32Array(cols * rows);
  }
  // ruído suave (value noise 3D) para desenhar línguas de fogo que sobem na diagonal e se retorcem
  const P = new Uint8Array(512); for (let i = 0; i < 256; i++) P[i] = i; for (let i = 255; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [P[i], P[j]] = [P[j], P[i]]; } for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const fade = v => v * v * (3 - 2 * v), hh = (x, y, z) => P[P[P[x & 255] + (y & 255)] + (z & 255)] / 255;
  const NZ = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z), l = (a, b, k) => a + (b - a) * k;
    return l(l(l(hh(X, Y, Z), hh(X + 1, Y, Z), u), l(hh(X, Y + 1, Z), hh(X + 1, Y + 1, Z), u), v), l(l(hh(X, Y, Z + 1), hh(X + 1, Y, Z + 1), u), l(hh(X, Y + 1, Z + 1), hh(X + 1, Y + 1, Z + 1), u), v), w); };
  function step() {
    t += 0.045;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const fy = y / rows, fx = x / cols;
      // coordenadas que sobem com o tempo e inclinam para a direita (vento)
      const sx = x * 0.11 + (rows - y) * 0.06, sy = y * 0.085 + t * 1.4;
      let n = NZ(sx, sy, t * 0.35) * 0.55 + NZ(sx * 2.2, sy * 2.2, t * 0.6) * 0.3 + NZ(sx * 4.7, sy * 4.7, t) * 0.15;
      // a chama nasce embaixo e à esquerda e se apaga no alto à direita
      const mask = Math.min(1, Math.max(0, (fy * 1.25 + (1 - fx) * 0.35) - 0.25));
      let v = (n - 0.4) * 3.8 * mask;
      heat[y * cols + x] = v > 0 ? Math.min(1, v) : 0;
    }
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.font = '600 ' + (CELL + 1) + 'px "Space Mono", monospace'; ctx.textBaseline = 'top';
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = heat[y * cols + x]; if (v < 0.05) continue;
      const ci = Math.min(CH.length - 1, Math.floor(v * CH.length));
      const g = Math.round(130 + 125 * Math.min(1, v * 1.2));
      ctx.fillStyle = 'rgba(' + g + ',' + g + ',' + (g - 4) + ',' + Math.min(1, 0.45 + v * 0.8) + ')';
      ctx.fillText(CH[ci], x * CELL - CELL, y * CELL - CELL);
    }
  }
  function loop(now) {
    if (!on) return;
    if (now - last > 55) { last = now; step(); draw(); }
    raf = requestAnimationFrame(loop);
  }
  function show(fire) {
    if (!panel && !setup()) return;
    panel.classList.toggle('is-fire', fire);
    if (fire && !on) {
      size(); if (!W || !heat) return;
      on = true;
      step(); draw();
      if (!RM) raf = requestAnimationFrame(loop);
    } else if (!fire && on) { on = false; cancelAnimationFrame(raf); }
  }

  document.addEventListener('thr:slide', e => { const d = e.detail || {}; if (d.el) { panel = d.el.querySelector('.hx-panel'); cv = null; setup(); } show((d.i || 0) % 2 === 1); });
  document.addEventListener('thr:go', () => { on = false; cancelAnimationFrame(raf); panel = null; });
  window.addEventListener('resize', () => { if (on) size(); });
})();
