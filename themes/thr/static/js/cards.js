/* thr · caixa de baixo da capa: um cartão diferente por slide
   01 espiral de pontos · 02 "variância" (estilo erosion) · 03 anel de texto (estilo blessing) · 04 pôster "tudo" */
(() => {
  const EN = !!window.THR_EN;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let box = null, stop = null;

  /* ruído suave para o meio-tom */
  const P = new Uint8Array(512); { const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
  const fade = t => t * t * (3 - 2 * t);
  const h2 = (x, y) => P[(P[x & 255] + y) & 255] / 255;
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = fade(x - xi), yf = fade(y - yi); const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1, y * 2.1) * 0.3 + vn(x * 4.3, y * 4.3) * 0.15;

  function loop(fn, every) {
    let alive = true, last = 0;
    const tick = now => { if (!alive) return; if (now - last >= (every || 0)) { last = now; fn(now / 1000); } if (!RM) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    return () => (alive = false);
  }
  function fit(cv) {
    const w = cv.clientWidth, h = cv.clientHeight, pr = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr)) { cv.width = Math.round(w * pr); cv.height = Math.round(h * pr); }
    const ctx = cv.getContext('2d'); ctx.setTransform(pr, 0, 0, pr, 0, 0); return { ctx, w, h };
  }

  /* 01 · espiral: duas galáxias de pontos com ruído gaussiano, girando em 3D */
  function spiral(el) {
    el.innerHTML = `<canvas></canvas><span class="cd-l">fig. 01 — ${EN ? 'log spiral' : 'espiral log'}</span><span class="cd-r">r = a·e<sup>bθ</sup> + ε</span>`;
    const cv = el.querySelector('canvas'), N = 1700, pts = [];
    const g = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
    for (let i = 0; i < N; i++) {
      const arm = i % 2, r = Math.pow(Math.random(), 0.65), th = arm * Math.PI + Math.log(0.04 + r) * 2.6 + g() * 0.16 * (1.1 - r);
      pts.push([r * Math.cos(th), g() * 0.05 * (1.2 - r), r * Math.sin(th), 0.5 + Math.random() * 0.5]);
    }
    return loop(t => {
      const { ctx, w, h } = fit(cv); ctx.clearRect(0, 0, w, h);
      const a = t * 0.22, ca = Math.cos(a), sa = Math.sin(a), tl = 1.08, ct = Math.cos(tl), st = Math.sin(tl), S = Math.min(w * 0.46, h * 1.05), cx = w / 2, cy = h * 0.53;
      for (const [x, y, z, b] of pts) {
        const x1 = x * ca - z * sa, z1 = x * sa + z * ca, y2 = y * ct - z1 * st, z2 = y * st + z1 * ct, k = 2.4 / (2.4 + z2);
        const px = cx + x1 * S * k, py = cy + y2 * S * k * 0.9, d = (1 - z2) * 0.5;
        ctx.fillStyle = `rgba(242,242,240,${(0.18 + 0.7 * d) * b})`; const s = 0.7 + 1.3 * d * k; ctx.fillRect(px, py, s, s);
      }
    }, 33);
  }

  /* 02 · "variância 028": título macio, texto, cabeça com o sino e faixa em meio-tom */
  function erosion(el) {
    el.innerHTML = `<div class="ce-top"><b class="ce-t">${EN ? 'variance' : 'variância'}</b><sup>028</sup>
      <svg class="ce-head" viewBox="0 0 80 88"><path d="M58 86V69c11-6 17-18 15-33C71 18 58 6 40 6 22 6 10 18 10 32v6L4 48l6 2-1 6 3 2-2 4c0 6 4 8 12 7h4v17"/><circle cx="43" cy="35" r="17"/><path d="M28 42c5 0 6-3 8-9s3-11 7-11 5 5 7 11 3 9 8 9"/><path d="M27 42h32" opacity=".55"/></svg></div>
      <p class="ce-p">${EN
        ? 'It is not a single event but the slow sum of small deviations. Every observation carries noise, every mean hides a spread. Variance reveals the invisible: how far the world drifts from what we expect, one sample at a time.'
        : 'Não é um evento isolado, mas a soma lenta de pequenos desvios. Cada observação carrega ruído, cada média esconde uma dispersão. A variância revela o invisível: o quanto o mundo se afasta do esperado, uma amostra de cada vez.'}</p>
      <div class="ce-img"><canvas></canvas></div>`;
    const cv = el.querySelector('canvas');
    return loop(t => {
      const { ctx, w, h } = fit(cv); ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#f2f2f0';
      const c = 3.2;
      for (let y = 0; y < h; y += c) for (let x = 0; x < w; x += c) {
        let v = fbm(x * 0.022 + t * 0.12, y * 0.05 - t * 0.04) ; v = (v - 0.36) * 3.4;
        if (v <= 0.05) continue;
        if (v >= 0.95) { ctx.fillRect(x, y, c, c); continue; }
        const r = c * 0.62 * Math.sqrt(v); ctx.beginPath(); ctx.arc(x + c / 2, y + c / 2, r, 0, 6.283); ctx.fill();
      }
    }, 90);
  }

  /* 03 · anel de letras girando em 3D, com o verso espelhado (estilo blessing) */
  const eight = (cls) => `<svg class="${cls}" viewBox="-50 -30 100 60">${[1, .8, .6, .42, .26].map(s => `<path d="${(() => { let d = ''; for (let i = 0; i <= 64; i++) { const a = i / 64 * 6.283, q = 1 + Math.sin(a) ** 2; d += (i ? 'L' : 'M') + (46 * s * Math.cos(a) / q).toFixed(2) + ' ' + (46 * s * Math.sin(a) * Math.cos(a) / q).toFixed(2); } return d + 'Z'; })()}"/>`).join('')}</svg>`;
  function ring(el) {
    const word = (EN ? 'PROBABILITY ✱ ' : 'PROBABILIDADE ✱ ').split('');
    const n = word.length;
    el.innerHTML = `<div class="cb-sc"><div class="cb-rg">${word.map((ch, i) => `<span style="transform:rotateY(${(i * 360 / n).toFixed(2)}deg) translateZ(var(--R))">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</div></div>
      ${eight('cb-8 a')}${eight('cb-8 b')}
      <span class="cb-d">p &lt; ${EN ? "0.05" : "0,05"}<br>n = ${EN ? "15,000" : "15.000"}</span><span class="cb-d2">${(() => { const d = new Date(), z = v => String(v).padStart(2, "0"); return z(d.getDate()) + "·" + z(d.getMonth() + 1) + "·" + d.getFullYear() + "<br>" + z(d.getHours()) + ":" + z(d.getMinutes()); })()}</span>
      <div class="cb-ft"><span class="ol">${EN ? 'THE' : 'INTERVALO'}</span> <b>95</b><span class="ol">${EN ? '% INTERVAL' : '%'}</span></div>`;
    const rg = el.querySelector('.cb-rg');
    if (RM) return () => {};
    let a = 0;
    return loop(() => { a = (a + 0.55) % 360; rg.style.transform = `rotateX(-16deg) rotateZ(-30deg) rotateY(${a}deg)`; }, 16);
  }

  /* 04 · pôster "tudo é aleatório" (estilo everything): três blocos iguais */
  function poster(el) {
    el.innerHTML = `<div class="cp-hd"><span>${EN ? 'EVERY' : 'TU'}</span><span>MMXXVI</span><span>${EN ? 'THING' : 'DO'}</span></div>
      <svg class="cp-t" viewBox="0 0 300 34" preserveAspectRatio="none"><text x="0" y="31" textLength="300" lengthAdjust="spacingAndGlyphs">${EN ? 'EVERYTHING' : 'TUDO'}</text></svg>
      <div class="cp-bd">
        <div class="cp-b cp-mb"><svg preserveAspectRatio="none"><rect width="100%" height="100%" filter="url(#marble)"/></svg></div>
        <div class="cp-b cp-vt"><b>${EN ? 'IS RANDOM' : 'É ALEATÓRIO'}</b><svg viewBox="0 0 30 18"><path d="M1 16c5 0 7-3 9-8s3-7 5-7 3 2 5 7 4 8 9 8"/><path d="M1 16h28" opacity=".5"/></svg></div>
        <div class="cp-b"><canvas></canvas></div>
      </div>`;
    const cv = el.querySelector('canvas');
    return loop(t => {
      const { ctx, w, h } = fit(cv); ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#f2f2f0';
      const cols = 8, rows = 10, ph = (t * 0.3) % 1, hz = h * 0.12;
      for (let r = -1; r < rows; r++) {
        const f = k => hz + (h - hz) * Math.pow(Math.max(0, (k + ph) / rows), 1.8);
        const y0 = f(r), y1 = f(r + 1), s0 = 0.25 + 0.75 * (y0 - hz) / (h - hz), s1 = 0.25 + 0.75 * (y1 - hz) / (h - hz);
        for (let c = 0; c < cols; c++) {
          if ((c + r + 100) % 2) continue;
          const X = (u, sc) => w / 2 + (u - 0.5) * w * 1.6 * sc;
          const u0 = c / cols, u1 = (c + 1) / cols;
          ctx.beginPath(); ctx.moveTo(X(u0, s0), y0); ctx.lineTo(X(u1, s0), y0); ctx.lineTo(X(u1, s1), y1); ctx.lineTo(X(u0, s1), y1); ctx.closePath(); ctx.fill();
        }
      }
    }, 50);
  }

  /* 04 · a onda de pontos original */
  function wave(el) {
    el.innerHTML = '<canvas></canvas>';
    const cv = el.querySelector('canvas'); let t = 0;
    return loop(() => {
      const { ctx, w, h } = fit(cv); ctx.clearRect(0, 0, w, h);
      const cols = 46, rows = 7;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = 8 + (c / (cols - 1)) * (w - 16), amp = (h * 0.32) * (0.4 + r / rows), y = h * 0.62 - r * 4 - Math.abs(Math.sin(c * 0.22 + t + r * 0.4) * Math.sin(c * 0.07 - t * 0.6)) * amp;
        ctx.fillStyle = `rgba(242,242,240,${0.25 + 0.6 * (r / rows)})`; ctx.fillRect(x, y, 1.6, 1.6);
      }
      t += 0.04;
    }, 16);
  }

  /* 03 · pôster da lua: lua em meio-tom girando devagar */
  function moon(el) {
    const ph = [4, 9, 14, null, -14, -9, -4].map(dx => `<svg viewBox="-10 -10 20 20"><circle r="9" fill="#f2f2f0"/>${dx === null ? '' : `<circle cx="${dx}" r="9" fill="#1f2224"/>`}</svg>`).join('');
    el.innerHTML = `<div class="cm-in"><div class="cm-img"><canvas></canvas></div><div class="cm-tx">
      <b class="cm-t">${EN ? 'MOON' : 'LUA'}</b><span class="cm-s">${EN ? 'SATELLITE' : 'SATÉLITE'} - #01</span>
      <p>${EN ? 'The Moon is Earth’s only natural satellite, the fifth largest in the Solar System.' : 'A Lua é o único satélite natural da Terra e o quinto maior do Sistema Solar.'}</p>
      <span class="cm-d">${EN ? 'EARTH TO MOON - 384,400 KM' : 'TERRA À LUA - 384.400 KM'}</span><div class="cm-ph">${ph}</div></div></div>
      <div class="cm-ft"><i></i><span>${EN ? 'NEVER STOP EXPLORING' : 'NUNCA PARE DE EXPLORAR'}</span><i></i></div>`;
    const cv = el.querySelector('canvas');
    return loop(t => {
      const { ctx, w, h } = fit(cv); ctx.fillStyle = '#1f2224'; ctx.fillRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.44, cx = w / 2, cy = h / 2, c = 1.3, rot = t * 0.02;
      for (let y = -R; y < R; y += c) for (let x = -R; x < R; x += c) {
        const d2 = (x * x + y * y) / (R * R); if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2), lon = Math.atan2(x / R, z) + rot, lat = y / R;
        let v = fbm(lon * 2.2 + 7, lat * 2.4 + 3), cr = vn(lon * 9, lat * 9);
        let b = 0.8 + (v - 0.47) * 3.6 + (cr > 0.82 ? 0.4 : 0) - (cr < 0.1 ? 0.3 : 0);
        b = b * (0.7 + 0.3 * z);
        if (b <= 0.12) continue;
        ctx.fillStyle = `rgba(242,242,240,${Math.min(1, b)})`;
        const r = c * 0.55 * Math.min(1, Math.sqrt(b) + 0.1); ctx.fillRect(cx + x, cy + y, r * 1.6, r * 1.6);
      }
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx + 1.5, cy + 1.5, R + 1, 0.2, 2.4); ctx.stroke();
    }, 140);
  }

  const MAKERS = [spiral, erosion, moon, wave];
  function show(i) {
    if (!box) return;
    if (stop) stop(); stop = null;
    let el = box.querySelector('.cd');
    if (!el) { el = document.createElement('div'); el.className = 'cd'; box.appendChild(el); }
    const k = ((i % 4) + 4) % 4;
    box.className = box.className.replace(/\bk-\d\b/g, '').trim() + ' k-' + k;
    el.style.opacity = 0;
    stop = MAKERS[k](el);
    requestAnimationFrame(() => { el.style.opacity = 1; });
  }
  document.addEventListener('thr:slide', e => {
    const d = e.detail || {};
    if (d.el) box = d.el.querySelector('.hx-wave');
    if (box && getComputedStyle(box).display !== 'none') show(d.i || 0);
  });
  document.addEventListener('thr:go', () => { if (stop) stop(); stop = null; box = null; });
})();
