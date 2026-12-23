/* thr · navegação entre os pôsteres, transições GSAP, Lenis e widgets ao vivo. */
{
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOBILE = () => window.matchMedia('(max-width: 900px)').matches;
  const D = s => (RM ? 0 : s);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  const VIEWS = [
    { id: 'home', n: '01', t: 'Home', shape: 'network', ds: tr('Esfera em rede', 'Networked sphere') },
    { id: 'sobre', n: '02', t: tr('Sobre', 'About'), shape: 'gauss', ds: tr('Superfície gaussiana', 'Gaussian surface') },
    { id: 'projetos', n: '03', t: tr('Projetos', 'Projects'), shape: 'candles', ds: tr('Série temporal · 34 candles', 'Time series · 34 candles') },
    { id: 'stack', n: '04', t: 'Skills', shape: 'lorenz', ds: 'σ 10 · ρ 28 · β 8/3' },
    { id: 'trajetoria', n: '05', t: tr('Trajetória', 'Journey'), shape: 'helix', ds: tr('Hélice temporal · 5 marcos', 'Time helix · 5 milestones') },
    { id: 'contato', n: '06', t: tr('Contato', 'Contact'), shape: 'sphere', ds: tr('Globo · Fortaleza em brasa', 'Globe · Fortaleza glowing') }
  ];
  const EXTRA = [{ href: 'post/', t: 'Blog' }, { href: tr('livro/', '/livro/'), t: tr('Livro', 'Book (PT)') }, { href: 'cv/', t: tr('Currículo', 'Résumé') }];
  const grid = $('#grid');
  let cur = -1, busy = false, cleanups = [], lenisList = [];

  /* ---------- menu (painel do Zonar) ---------- */
  const mlist = $('#mlist'), menu = $('#menu'), mbtn = $('#menuBtn');
  const MENU = VIEWS.filter(v => v.id !== 'trajetoria');
  mlist.innerHTML = MENU.map((v, k) => `<button data-go="${v.id}" aria-current="false"><span><span class="n">0${k + 1}.</span><span class="t">${v.t}</span></span><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F2F2F0" stroke-width="2.5" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`).join('') + EXTRA.map((x, k) => `<a href="${x.href}"><span><span class="n">0${MENU.length + 1 + k}.</span><span class="t">${x.t}</span></span><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F2F2F0" stroke-width="2.5" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a>`).join('');
  let mOpen = false;
  if (window.thrMenuFx) thrMenuFx(mlist);
  function setMenu(open) {
    if (open === mOpen) return; mOpen = open; mbtn.setAttribute('aria-expanded', open);
    const bars = mbtn.querySelectorAll('rect');
    if (open) {
      menu.hidden = false;
      gsap.fromTo('#menu .mbg', { opacity: 0 }, { opacity: 1, duration: D(0.5) });
      // menu em etapas: painel desliza da direita, rodapé sobe, linha vertical cresce, links entram da direita
      gsap.set('#menu .mpanel', { clipPath: 'inset(0 0 0% 0)' });
      gsap.fromTo('#menu .mpanel', { xPercent: 100 }, { xPercent: 0, duration: D(0.6), ease: 'expo.inOut' });
      gsap.fromTo('#menu .mfoot', { yPercent: 110 }, { yPercent: 0, duration: D(0.6), delay: D(0.3), ease: 'expo.inOut' });
      gsap.fromTo('#menu .mline', { scaleY: 0 }, { scaleY: 1, duration: D(1.1), delay: D(0.3), ease: 'expo.inOut' });
      gsap.fromTo('#mlist button, #mlist a', { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: D(0.8), stagger: D(0.05), delay: D(0.6), ease: 'expo.inOut' });
      if (window.thrScramble) setTimeout(() => thrScramble($('#menu .mword'), 900), RM ? 0 : 350);
      gsap.to(bars[0], { attr: { x: 1, y: 8, width: 26 }, rotation: 45, svgOrigin: '14 9', duration: D(0.3) });
      gsap.to(bars[1], { opacity: 0, duration: D(0.2) });
      gsap.to(bars[2], { attr: { x: 1, y: 8, width: 26 }, rotation: -45, svgOrigin: '14 9', duration: D(0.3) });
    } else {
      gsap.to('#mlist button, #mlist a', { x: 50, opacity: 0, duration: D(0.3), ease: 'expo.in' });
      gsap.to('#menu .mline', { scaleY: 0, duration: D(0.3), ease: 'expo.in' });
      gsap.to('#menu .mfoot', { yPercent: 110, duration: D(0.3), ease: 'expo.in' });
      gsap.to('#menu .mpanel', { xPercent: 100, duration: D(0.45), delay: D(0.2), ease: 'expo.inOut' });
      gsap.to('#menu .mbg', { opacity: 0, duration: D(0.4), onComplete: () => (menu.hidden = true) });
      gsap.to(bars[0], { attr: { x: 6, y: 0, width: 22 }, rotation: 0, svgOrigin: '14 9', duration: D(0.3) });
      gsap.to(bars[1], { opacity: 1, duration: D(0.3) });
      gsap.to(bars[2], { attr: { x: 10, y: 16, width: 18 }, rotation: 0, svgOrigin: '14 9', duration: D(0.3) });
    }
  }
  mbtn.addEventListener('click', () => setMenu(!mOpen));
  menu.addEventListener('click', e => { if (e.target.closest('[data-close]')) setMenu(false); });

  /* ---------- fundo animado: fórmulas flutuando + paralaxe ---------- */
  const FORMULAS = ['e^{iπ} + 1 = 0', '∫ e^{−x²} dx = √π', 'P(A|B) = P(B|A)P(A)/P(B)', 'σ² = E[(X − μ)²]', 'β̂ = (XᵀX)⁻¹Xᵀy', 'x̄ ~ N(μ, σ²/n)', '∇·E = ρ/ε₀', 'ΔxΔp ≥ ħ/2', 'Σ 1/n² = π²/6', 'f(x) = 1/√(2π) e^{−x²/2}', 'H(X) = −Σ p log p', 'dx/dt = σ(y − x)'];
  function floaters(fl, count, x0 = 5) {
    const tws = [], list = FORMULAS.slice().sort(() => Math.random() - 0.5).slice(0, count);
    list.forEach((t, k) => {
      const sp = document.createElement('span'); sp.textContent = t; fl.appendChild(sp);
      const g = k % 3 === 0; if (g) sp.classList.add('gf');
      gsap.set(sp, { left: (x0 + Math.random() * (90 - x0)) + '%', top: (Math.random() * 100) + '%', opacity: RM ? 0.8 : 0, rotation: g ? -12 + Math.random() * 24 : 0 });
      if (RM) return;
      const loop = () => tws.push(gsap.fromTo(sp, { y: 40, left: (x0 + Math.random() * (90 - x0)) + '%', top: (10 + Math.random() * 80) + '%' }, { y: -120, duration: 9 + Math.random() * 6, ease: 'none', onComplete: loop, keyframes: { opacity: [0, 0.9, 0.9, 0] } }));
      tws.push(gsap.delayedCall(k * 0.9, loop));
    });
    return () => tws.forEach(t => t.kill());
  }
  function parallax(root) {
    const layers = [...root.querySelectorAll('[data-depth]')].map(l => ({ d: +l.dataset.depth, x: gsap.quickTo(l, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(l, 'y', { duration: 1.2, ease: 'power3' }) }));
    const pm = e => { const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5; layers.forEach(l => { l.x(-mx * l.d * 2); l.y(-my * l.d * 2); }); };
    if (!RM) window.addEventListener('pointermove', pm);
    return () => window.removeEventListener('pointermove', pm);
  }
  const GLYPHS = [
    '<svg class="hb-g" viewBox="0 0 200 200"><circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="62"/><path d="M100 4L183 148H17z"/><path d="M100 196L17 52h166z"/><circle cx="100" cy="100" r="6"/><path d="M100 0v200M0 100h200"/></svg>',
    '<svg class="hb-g" viewBox="0 0 200 200"><circle cx="100" cy="100" r="90"/><path d="M10 100h180M100 10v180"/><circle cx="100" cy="100" r="30"/><circle cx="100" cy="10" r="5"/><circle cx="100" cy="190" r="5"/><circle cx="10" cy="100" r="5"/><circle cx="190" cy="100" r="5"/></svg>',
    '<svg class="hb-g" viewBox="0 0 200 200"><g transform="translate(100 100)"><ellipse rx="96" ry="40"/><ellipse rx="96" ry="40" transform="rotate(60)"/><ellipse rx="96" ry="40" transform="rotate(120)"/><circle r="8"/></g></svg>'
  ];

  /* relevo topográfico animado (curvas de nível por marching squares sobre ruído) */
  const NZ = (() => { const p = new Uint8Array(512); for (let i = 0; i < 256; i++) p[i] = i; for (let i = 255; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 256; i++) p[i + 256] = p[i];
    const f = t => t * t * (3 - 2 * t), h = (x, y, z) => p[p[p[x & 255] + (y & 255)] + (z & 255)] / 255;
    return (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = f(x - X), v = f(y - Y), w = f(z - Z);
      const l = (a, b, t) => a + (b - a) * t;
      return l(l(l(h(X, Y, Z), h(X + 1, Y, Z), u), l(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v), l(l(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), l(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w); }; })();
  function topo(cv, opt = {}) {
    // curvas de nível nítidas (resolução de tela), muitas linhas finas, uma a cada 5 mais forte e uma linha de destaque em brasa
    if (!cv) return () => {};
    const ctx = cv.getContext('2d'), cell = opt.cell || 10, levels = opt.levels || 24, dpr = Math.min(2, window.devicePixelRatio || 1);
    const acc = opt.accent || null, accL = Math.round(levels * 0.62);
    let alive = true, t = Math.random() * 10, last = 0;
    const draw = now => {
      if (!alive) return;
      if (now - last > (opt.every || 110) || !last) {
        last = now;
        const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) { requestAnimationFrame(draw); return; }
        if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const nx = Math.ceil(w / cell) + 1, ny = Math.ceil(h / cell) + 1, F = new Float32Array(nx * ny), sc = opt.scale || 0.0075;
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * cell * sc, y = j * cell * sc; F[j * nx + i] = NZ(x, y, t) * 0.6 + NZ(x * 2.03, y * 2.03, t * 1.2) * 0.28 + NZ(x * 4.1, y * 4.1, t) * 0.12; }
        ctx.clearRect(0, 0, w, h); ctx.lineJoin = ctx.lineCap = 'round';
        for (let L = 1; L < levels; L++) {
          const th = 0.18 + 0.64 * L / levels; ctx.beginPath();
          const strong = L % 5 === 0, isAcc = acc && L === accL;
          ctx.strokeStyle = isAcc ? acc : strong ? (opt.hi || 'rgba(242,242,240,.32)') : (opt.lo || 'rgba(242,242,240,.12)');
          ctx.lineWidth = isAcc ? 1.3 : strong ? 1.2 : 0.7;
          for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
            const a = F[j * nx + i], b = F[j * nx + i + 1], c = F[(j + 1) * nx + i + 1], d = F[(j + 1) * nx + i];
            const k = (a > th ? 8 : 0) | (b > th ? 4 : 0) | (c > th ? 2 : 0) | (d > th ? 1 : 0);
            if (k === 0 || k === 15) continue;
            const x = i * cell, y = j * cell, ip = (p, q) => (th - p) / (q - p);
            const T = [x + cell * ip(a, b), y], R = [x + cell, y + cell * ip(b, c)], B = [x + cell * ip(d, c), y + cell], Lf = [x, y + cell * ip(a, d)];
            const seg = (P, Q) => { ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); };
            switch (k) { case 1: case 14: seg(Lf, B); break; case 2: case 13: seg(B, R); break; case 3: case 12: seg(Lf, R); break; case 4: case 11: seg(T, R); break; case 5: seg(Lf, T); seg(B, R); break; case 6: case 9: seg(T, B); break; case 7: case 8: seg(Lf, T); break; case 10: seg(T, R); seg(Lf, B); break; }
          }
          ctx.stroke();
        }
        t += RM ? 0 : (opt.speed || 0.0045);
      }
      if (!RM) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    return () => (alive = false);
  }
  /* padrões de fundo: malha, pontos em onda, leque de linhas, grade em perspectiva, buraco de minhoca, texto radial e anel */
  const PWORDS = THR_EN ? ['STATISTICS', 'PROBABILITY', 'R', 'PYTHON', 'SQL', 'POWER BI', 'MACHINE LEARNING', 'REGRESSION', 'INFERENCE', 'SHINY', 'DATA', 'BAYES', 'MONTE CARLO', 'TIME SERIES', 'CLUSTER', 'ETL', 'API', 'RPA', 'DAX', 'GAUSS', 'POISSON', 'MARKOV', 'LORENZ', 'ENTROPY'] : ['ESTATÍSTICA', 'PROBABILIDADE', 'R', 'PYTHON', 'SQL', 'POWER BI', 'MACHINE LEARNING', 'REGRESSÃO', 'INFERÊNCIA', 'SHINY', 'DADOS', 'BAYES', 'MONTE CARLO', 'SÉRIES TEMPORAIS', 'CLUSTER', 'ETL', 'API', 'RPA', 'DAX', 'GAUSS', 'POISSON', 'MARKOV', 'LORENZ', 'ENTROPIA'];
  function pattern(cv) {
    if (!cv) return { set() {}, stop() {} };
    const ctx = cv.getContext('2d'); let alive = true, name = null, w = 0, h = 0, last = 0, seed = [];
    const C = a => `rgba(242,242,240,${Math.min(1, a * 1.7)})`;
    const mkSeed = () => {
      const r = Math.random; seed = [];
      if (name === 'fan') { for (let k = 0; k < 340; k++) { const side = k % 2 ? 1 : -1, col = Math.floor(r() * 9), row = Math.floor(r() * 46); seed.push({ x: 0.70 + side * (0.1 + col * 0.026), y: 0.05 + row * 0.019, p: r() * 6.28 }); } }
      if (name === 'funnel' || name === 'grid3d') { for (let k = 0; k < 260; k++) seed.push({ x: r(), y: r(), s: r() * 1.6 + 0.3, p: r() * 6.28 }); }
      if (name === 'ring') { for (let k = 0; k < 2600; k++) { const an = r() * 6.283, band = r() < 0.55; const rr = band ? 1 + (r() - 0.5) * 0.22 : 1 + Math.abs(randn2()) * 0.9; seed.push({ an, rr, d: band ? 0 : (r() - 0.5) * 2.2, a: r() }); } }
      if (name === 'radial') { for (let ring = 0; ring < 7; ring++) { let an = r() * 6.28; while (an < 6.28 * 2.2) { const word = PWORDS[Math.floor(r() * PWORDS.length)]; seed.push({ ring, an, word }); an += 0.05 + word.length * 0.016 / (1 + ring * 0.25); } } }
    };
    const randn2 = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
    const D = {
      mesh(t) { // malha em wireframe deformada por ruído
        const step = 22, nx = Math.ceil(w / step) + 3, ny = Math.ceil(h / step) + 3, P = [];
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i - 1) * step, y = (j - 1) * step, n1 = NZ(i * 0.09, j * 0.09, t * 0.25), n2 = NZ(i * 0.09 + 31, j * 0.09 + 17, t * 0.25); P.push([x + (n1 - 0.5) * 70, y + (n2 - 0.5) * 70 - n1 * 30, n1]); }
        ctx.lineWidth = 0.9;
        for (let j = 0; j < ny; j++) { ctx.beginPath(); for (let i = 0; i < nx; i++) { const q = P[j * nx + i]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.strokeStyle = C(0.13 + 0.12 * P[j * nx + (nx >> 1)][2]); ctx.stroke(); }
        for (let i = 0; i < nx; i++) { ctx.beginPath(); for (let j = 0; j < ny; j++) { const q = P[j * nx + i]; j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.strokeStyle = C(0.13); ctx.stroke(); }
      },
      dots(t) { // meio-tom em ondas
        const g = 11; ctx.fillStyle = C(0.55);
        for (let y = 0; y < h + g; y += g) { ctx.beginPath(); for (let x = 0; x < w + g; x += g) { const v = NZ(x * 0.004, y * 0.006, t * 0.3), wv = Math.sin(y * 0.02 + v * 9 + t) * 4, r = Math.max(0.25, Math.pow(v, 2.4) * 4.2); ctx.moveTo(x + wv + r, y); ctx.arc(x + wv, y, r, 0, 6.283); } ctx.fill(); }
      },
      fan(t) { // leque de linhas retas ligando pontos a um foco
        const fx = w * (0.70 + 0.02 * Math.sin(t * 0.3)), fy = h * (0.76 + 0.02 * Math.cos(t * 0.23));
        ctx.lineWidth = 0.6; ctx.strokeStyle = C(0.07); ctx.beginPath();
        for (const p of seed) { const x = p.x * w, y = p.y * h; ctx.moveTo(fx, fy); ctx.lineTo(x, y); }
        ctx.stroke(); ctx.fillStyle = C(0.75);
        for (const p of seed) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.4 + p.p); ctx.fillRect(p.x * w - 1.2, p.y * h - 1.2, 2.4, 2.4); }
        ctx.globalAlpha = 1;
      },
      grid3d(t) { // túnel de grade em perspectiva
        const cx = w * 0.70, cy = h * 0.45, N = 14; ctx.lineWidth = 0.7;
        for (let k = 0; k < N; k++) { const d = ((k + (t * 0.35) % 1) / N), s = Math.pow(d, 2.2), rw = w * 1.4 * s, rh = h * 1.4 * s; ctx.strokeStyle = C(0.08 + 0.3 * d); ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh); }
        ctx.strokeStyle = C(0.12); ctx.beginPath();
        for (let k = -8; k <= 8; k++) { const ex = cx + k * w * 0.12, ey = cy + k * h * 0.12; ctx.moveTo(cx, cy); ctx.lineTo(ex, -10); ctx.moveTo(cx, cy); ctx.lineTo(ex, h + 10); ctx.moveTo(cx, cy); ctx.lineTo(-10, ey); ctx.moveTo(cx, cy); ctx.lineTo(w + 10, ey); }
        ctx.stroke(); ctx.strokeStyle = C(0.22); ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();
        ctx.fillStyle = C(0.8); for (const p of seed) { ctx.globalAlpha = Math.max(0, Math.sin(t * 2 + p.p)) * 0.8; ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.s, 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1;
      },
      funnel(t) { // buraco de minhoca: elipses afunilando para um ponto
        const sx = w * 0.7, sy = h * 0.78, N = 26, M = 22; ctx.lineWidth = 0.8;
        const ring = (u) => { const e = Math.pow(u, 1.7); return { x: sx + (w * 0.15 - sx) * e * 0.6, y: sy + (h * 0.2 - sy) * e * 0.6, rx: 20 + e * w * 0.95, ry: 12 + e * h * 0.8 }; };
        for (let k = 0; k < N; k++) { const u = ((k + (t * 0.25) % 1) / N), g = ring(u); ctx.strokeStyle = C(0.06 + 0.3 * u); ctx.beginPath(); ctx.ellipse(g.x, g.y, g.rx, g.ry, -0.5, 0, 6.283); ctx.stroke(); }
        ctx.strokeStyle = C(0.16);
        for (let m = 0; m < M; m++) { const a = m / M * 6.283 + t * 0.05; ctx.beginPath(); for (let k = 0; k <= 30; k++) { const g = ring(k / 30), ca = Math.cos(a), sa = Math.sin(a), x = g.x + g.rx * ca * Math.cos(-0.5) - g.ry * sa * Math.sin(-0.5), y = g.y + g.rx * ca * Math.sin(-0.5) + g.ry * sa * Math.cos(-0.5); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
        ctx.fillStyle = C(0.6); for (const p of seed) { ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t + p.p)); ctx.fillRect(p.x * w, p.y * h, p.s * 0.8, p.s * 0.8); } ctx.globalAlpha = 1;
      },
      radial(t) { // texto em círculos e barras radiais
        const cx = w * 0.82, cy = h * 0.88, R0 = Math.min(w, h) * 0.22;
        ctx.font = "600 10px 'Space Mono', monospace"; ctx.fillStyle = C(0.32); ctx.textBaseline = 'middle';
        for (const p of seed) { const R = R0 + 46 + p.ring * 34, an = p.an + t * 0.02 * (p.ring % 2 ? 1 : -1); ctx.save(); ctx.translate(cx + Math.cos(an) * R, cy + Math.sin(an) * R); ctx.rotate(an + Math.PI / 2); ctx.fillText(p.word, 0, 0); ctx.restore(); }
        ctx.strokeStyle = C(0.35); ctx.lineWidth = 1; ctx.beginPath();
        for (let k = 0; k < 160; k++) { const an = k / 160 * 6.283, v = NZ(k * 0.15, t * 0.6, 3), r1 = R0 * 0.45, r2 = r1 + v * v * R0 * 0.75; ctx.moveTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); ctx.lineTo(cx + Math.cos(an) * r2, cy + Math.sin(an) * r2); }
        ctx.stroke(); ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.arc(cx, cy, R0 + 22, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
      },
      ring(t) { // anel de partículas, tipo eclipse
        const cx = w * 0.68, cy = h * 0.48, R = Math.min(w, h) * 0.26, rot = -0.6;
        ctx.fillStyle = C(0.8);
        for (const p of seed) { const an = p.an + t * 0.04, x0 = Math.cos(an) * R * p.rr, y0 = Math.sin(an) * R * p.rr, dx = p.d * R * Math.cos(rot), dy = p.d * R * Math.sin(rot); ctx.globalAlpha = (p.d ? 0.25 : 0.7) * (0.6 + 0.4 * Math.sin(t * 2 + p.a * 20)); ctx.fillRect(cx + x0 + dx * (1 + 0.2 * Math.sin(t * 0.5)), cy + y0 + dy, 1.4, 1.4); }
        ctx.globalAlpha = 1;
      }
    };
    const draw = now => {
      if (!alive) return;
      if (name && (now - last > 40 || !last)) {
        last = now;
        if (cv.clientWidth !== w || cv.clientHeight !== h) { w = cv.width = cv.clientWidth; h = cv.height = cv.clientHeight; }
        if (w && h) { ctx.clearRect(0, 0, w, h); D[name](RM ? 0 : now / 1000); }
      }
      if (!RM || !last) requestAnimationFrame(draw); else requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    return {
      set(n) {
        if (n === name) return;
        const apply = () => { name = n; if (!n && w) ctx.clearRect(0, 0, w, h); mkSeed(); last = 0; };
        if (!name || !window.gsap) { apply(); return; }
        gsap.to(cv, { opacity: 0, duration: D_(0.35), onComplete: () => { apply(); gsap.to(cv, { opacity: 1, duration: D_(0.7) }); } });
      },
      stop() { alive = false; }
    };
  }
  const D_ = s => (RM ? 0 : s);
  /* rede de pontos se movendo, ligados por linhas retas */
  function plexus(cv) {
    if (!cv) return () => {};
    const ctx = cv.getContext('2d'); let alive = true, P = [], w = 0, h = 0;
    const mouse = { x: -9999, y: -9999 };
    const init = () => { w = cv.width = cv.clientWidth; h = cv.height = cv.clientHeight; const n = Math.round(Math.min(110, (w * h) / 11000)); P = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 })); };
    const mv = e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    window.addEventListener('pointermove', mv);
    const D2 = 150 * 150;
    const draw = () => {
      if (!alive) return;
      if (!cv.parentElement.classList.contains('fx-plexus') && w) { ctx.clearRect(0, 0, w, h); requestAnimationFrame(draw); return; }
      if (cv.clientWidth !== w || cv.clientHeight !== h) init();
      ctx.clearRect(0, 0, w, h);
      for (const p of P) { if (!RM) { p.x += p.vx; p.y += p.vy; } if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; }
      ctx.lineWidth = 1;
      for (let a = 0; a < P.length; a++) {
        const p = P[a];
        for (let b = a + 1; b < P.length; b++) { const q = P[b], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy; if (d < D2) { ctx.strokeStyle = `rgba(242,242,240,${(1 - d / D2) * 0.32})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
        const mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
        if (md < 200 * 200) { ctx.strokeStyle = `rgba(242,242,240,${(1 - md / 40000) * 0.5})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      ctx.fillStyle = 'rgba(242,242,240,.75)';
      for (const p of P) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283); ctx.fill(); }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    return () => { alive = false; window.removeEventListener('pointermove', mv); };
  }
  function wave(cv) {
    const ctx = cv.getContext('2d'); let alive = true, t = 0;
    const draw = () => {
      if (!alive) return;
      const w = cv.clientWidth, h = cv.clientHeight, pr = Math.min(devicePixelRatio, 2);
      if (cv.width !== w * pr) { cv.width = w * pr; cv.height = h * pr; }
      ctx.setTransform(pr, 0, 0, pr, 0, 0); ctx.clearRect(0, 0, w, h);
      const cols = 46, rows = 7;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = 8 + (c / (cols - 1)) * (w - 16), amp = (h * 0.32) * (0.4 + r / rows), y = h * 0.62 - r * 4 - Math.abs(Math.sin(c * 0.22 + t + r * 0.4) * Math.sin(c * 0.07 - t * 0.6)) * amp;
        ctx.fillStyle = `rgba(242,242,240,${0.25 + 0.6 * (r / rows)})`; ctx.fillRect(x, y, 1.6, 1.6);
      }
      t += 0.04; if (!RM) requestAnimationFrame(draw);
    };
    draw(); return () => (alive = false);
  }

  /* ---------- texto embaralhado ---------- */
  const GLY = '01#%&*+=<>/\\|ΣπλΔ∫∂';
  function scramble(el, dur = 0.9) {
    if (RM || !el) return;
    const nodes = [];
    const walk = n => { n.childNodes.forEach(c => { if (c.nodeType === 3 && c.textContent.trim()) nodes.push({ c, t: c.textContent }); else if (c.nodeType === 1) walk(c); }); };
    walk(el);
    const o = { p: 0 };
    gsap.to(o, { p: 1, duration: dur, ease: 'power2.out', onUpdate: () => {
      nodes.forEach(({ c, t }) => { const k = Math.floor(t.length * o.p); let s = t.slice(0, k); for (let i = k; i < t.length; i++) s += t[i] === ' ' ? ' ' : GLY[(Math.random() * GLY.length) | 0]; c.textContent = s; });
    }, onComplete: () => nodes.forEach(({ c, t }) => (c.textContent = t)) });
  }

  /* ---------- widgets ---------- */
  const W = {
    hero(el) {
      const S = [
        { k: tr('Olá, eu sou', 'Hi, I\'m'), t: 'Thalis<br><span class="ol">Rebouças</span>', e: 'Thalis', d: tr('Formado em Estatística, cientista de dados e data hacker. Entendo um pouco de programação e dados.', 'Statistics graduate, data scientist and data hacker. I know a thing or two about programming and data.'), shape: 'network', bg: 'full', pat: null, vw: 'Data hacker', type: { k: 'none' } },
        { k: tr('Análise de dados', 'Data analysis'), t: tr('Estatística<br><span class="ol">aplicada</span>', 'Applied<br><span class="ol">statistics</span>'), e: tr('Dados', 'Data'), d: tr('Probabilidade, programação e análise de dados para entender o que está acontecendo e como os dados se comportam.', 'Probability, programming and data analysis to understand what is going on and how the data behaves.'), shape: 'gauss', bg: 'left', pat: 'dots', vw: tr('Probabilidade', 'Probability'), type: { k: 'stack', t: THR_EN ? ['ST', 'AT', 'S'] : ['ES', 'TA', 'T'], side: 'l' } },
        { k: 'Machine learning', t: tr('Ensinar<br><span class="ol">padrões</span>', 'Teaching<br><span class="ol">patterns</span>'), e: 'Neural', d: tr('Modelagem estatística para ensinar padrões ao computador, com R e Python, em projetos acadêmicos e para empresas.', 'Statistical modelling that teaches computers to find patterns, in R and Python, for academic projects and companies.'), shape: 'brain', bg: 'none', pat: 'fan', vw: tr('Redes neurais', 'Neural networks'), type: { k: 'vw' } },
        { k: tr('Machine learning · R e Python', 'Machine learning · R and Python'), t: tr('Modelos e<br><span class="ol">dashboards</span>', 'Models and<br><span class="ol">dashboards</span>'), e: tr('Modelos', 'Models'), vert: true, d: tr('Machine learning em projetos para empresas, dashboards dinâmicos e RPA para tarefas repetitivas.', 'Machine learning in business projects, dynamic dashboards and RPA for repetitive tasks.'), shape: 'lorenz', bg: 'left', pat: 'grid3d', vw: 'Dashboards', type: { k: 'stack', t: ['DA', 'SH', 'BI'], side: 'r' } }
      ];
      const pat = pattern(el.querySelector('[data-pat]'));
      const bgEl = el.querySelector('.hz-bg'), icons = [...el.querySelectorAll('.hz-ic>*')], bars = [...el.querySelectorAll('.hz-glx i')];
      const setFx = s => {
        const topos = bgEl.querySelectorAll('[data-topo], .pw:has(.tilt)');
        gsap.to(topos, { opacity: 0, duration: D(0.35), onComplete: () => {
          bgEl.classList.remove('bg-full', 'bg-none', 'bg-left', 'bg-right'); bgEl.classList.add('bg-' + s.bg);
          gsap.set(topos, { clearProps: 'opacity' });
        } });
        bgEl.classList.toggle('fx-plexus', !!s.plexus);
        if (pat) pat.set(s.pat || null);
        icons.forEach(ic => ic.classList.toggle('on', (ic.dataset.s || '').split(' ').includes(String(i))));
        const ty = q('type'), tk = (s.type || {}).k || 'vw';
        if (ty) {
          ty.className = 'hz-type t-' + tk + (s.type && s.type.side ? ' s-' + s.type.side : '');
          if (tk === 'run') { const t = s.type.t.repeat(3); ty.innerHTML = `<div class="tr1"><span>${t}</span><span>${t}</span></div><div class="tr2"><span>${t}</span><span>${t}</span></div>`; }
          else if (tk === 'stack') ty.innerHTML = s.type.t.map(w => `<span>${w}</span>`).join('');
          else ty.innerHTML = '';
          if (tk !== 'vw') gsap.fromTo(ty.children, { opacity: 0, x: tk === 'stack' ? (s.type.side === 'r' ? 80 : -80) : 0 }, { opacity: 1, x: 0, duration: D(1.2), ease: 'expo.out', stagger: 0.08 });
        }
        el.classList.toggle('no-vw', tk !== 'vw');
        document.dispatchEvent(new CustomEvent('thr:slide', { detail: { i, n: S.length, s, next: S[(i + 1) % S.length], el } }));
        const hb = el.querySelector('.hz-txt .btn'); if (hb) hb.classList.toggle('b-hollow', i % 2 === 1);
        const vw = q('vw'); if (vw) { vw.innerHTML = `<span>${s.vw}</span><span class="ol">${s.vw}</span>`; gsap.fromTo(vw.children, { yPercent: -18, opacity: 0 }, { yPercent: 0, opacity: 1, duration: D(1.2), ease: 'expo.out', stagger: 0.1 }); }
      };
      const placeVW = instant => { // a palavra em pé acompanha o texto do slide
        const vw = q('vw'), t = q('title'), d = q('desc'); if (!vw || !t) return;
        const hr = el.getBoundingClientRect(), tr = t.getBoundingClientRect(), dr = d ? d.getBoundingClientRect() : tr, vr = vw.getBoundingClientRect();
        let x = el.classList.contains('vmode') ? tr.left - hr.left - vr.width - 10 : Math.max(tr.right, dr.right) - hr.left + 24;
        x = Math.max(0, Math.min(hr.width - vr.width, x));
        gsap.to(vw, { left: x, duration: instant ? 0 : D(1.1), ease: 'expo.out' });
      };
      window.addEventListener('resize', () => placeVW(true));
      const glitch = (n = 8) => {
        if (RM) return;
        el.classList.remove('glx'); void el.offsetWidth; el.classList.add('glx'); setTimeout(() => el.classList.remove('glx'), 480);
        let k = 0; const tick = () => {
          bars.forEach(b => { const on = Math.random() < 0.55; b.style.cssText = on ? `top:${Math.random() * 100}%;height:${1 + Math.random() * 12}px;opacity:${0.12 + Math.random() * 0.4};transform:translateX(${(Math.random() - 0.5) * 60}px)` : 'opacity:0'; });
          if (++k < n) setTimeout(tick, 45 + Math.random() * 40); else bars.forEach(b => (b.style.opacity = 0));
        }; tick();
      };
      const q = k => el.querySelector(`[data-h=${k}]`), dots = el.querySelectorAll('.hz-dots i');
      let i = 0, id;
      const show = (n, first) => {
        i = (n + S.length) % S.length; const s = S[i];
        dots.forEach((d, k) => d.classList.toggle('on', k === i));
        setFx(s);
        if (first) return;
        SCENE.morph(s.shape); glitch(s.glitch ? 12 : 7);
        gsap.to([q('title'), q('desc')], { y: -40, opacity: 0, duration: D(0.35), ease: 'power2.in', stagger: 0.05, onComplete: () => {
          const vt = !!s.vert && innerWidth > 900; el.querySelector('.hz-txt').classList.toggle('is-vert', vt); el.classList.toggle('vmode', vt); q('title').innerHTML = vt ? `<span class="vtx">${s.t}</span>` : s.t; q('desc').textContent = s.d; q('kick').textContent = s.k; q('num').textContent = '0' + (i + 1);
          q('echo').innerHTML = `<span class="ol">${s.e}</span><span class="sd">${s.e}</span><span class="ol">${s.e}</span>`;
          gsap.fromTo([q('title'), q('desc')], { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: D(0.8), ease: 'expo.out', stagger: 0.08 });
          gsap.fromTo(q('echo').children, { xPercent: 12, opacity: 0 }, { xPercent: 0, opacity: 1, duration: D(1.1), ease: 'expo.out', stagger: 0.08 });
          scramble(q('kick'), 0.6);
          requestAnimationFrame(() => placeVW());
        } });
      };
      let paused = false;
      const tring = document.getElementById('ztimer'), TL = 87.96; let tw = null;
      const auto = () => { // timer: o anel do canto engrossa e preenche; cheio, passa de slide
        clearInterval(id); if (tw) tw.kill(); tw = null;
        if (RM) return;
        if (!tring) { if (!paused) id = setInterval(() => show(i + 1), 7000); return; }
        gsap.set(tring, { strokeDashoffset: TL, strokeWidth: 1.5 });
        tw = gsap.timeline({ onComplete: () => { show(i + 1); auto(); } })
          .to(tring, { strokeDashoffset: 0, duration: 7, ease: 'none' })
          .to(tring, { strokeWidth: 4, duration: 7, ease: 'power1.in' }, 0);
        if (paused) tw.pause();
      };
      el.querySelector('[data-hp]').addEventListener('click', () => { show(i - 1); auto(); });
      el.querySelector('[data-hn]').addEventListener('click', () => { show(i + 1); auto(); });
      const pb = el.querySelector('[data-hpause]');
      if (pb) pb.addEventListener('click', () => { paused = !paused; pb.setAttribute('aria-pressed', paused); pb.setAttribute('aria-label', paused ? tr('Continuar os slides', 'Resume the slides') : tr('Pausar os slides', 'Pause the slides')); el.classList.toggle('paused', paused); if (tw) paused ? tw.pause() : tw.resume(); else auto(); });
      show(0, true); auto();
      setTimeout(() => placeVW(true), 60);
      const c6 = plexus(el.querySelector('[data-plexus]'));
      const gid = setInterval(() => { if (S[i].glitch || Math.random() < 0.35) glitch(S[i].glitch ? 10 : 5); }, 3200);
      const c1 = floaters(el.querySelector('.hb-f'), 5, 46), c2 = parallax(el.querySelector('.hz-bg')), c3 = topo(el.querySelector('[data-topo]'), { lo: 'rgba(242,242,240,.1)', hi: 'rgba(242,242,240,.3)' }), c4 = wave(el.querySelector('[data-wave]')), c5 = topo(el.querySelector('[data-topo2]'), { cell: 16, levels: 16, accent: null, lo: 'rgba(242,242,240,.18)', hi: 'rgba(242,242,240,.45)', scale: 0.009, speed: 0.016 });
      return () => { clearInterval(id); clearInterval(gid); if (tw) tw.kill(); if (tring) gsap.set(tring, { strokeDashoffset: TL }); pat.stop(); c1(); c2(); c3(); c4(); c5(); c6(); };
    },
    bgfx(el) {
      const w = el.dataset.words.repeat(3);
      el.innerHTML = `<div class="hz-bg" aria-hidden="true">${el.dataset.pat ? '<canvas class="pat" data-pat></canvas>' : ''}<canvas class="topo" data-topo></canvas><div class="pw" data-depth="8"><canvas class="topo tilt" data-topo2></canvas></div><div class="pw" data-depth="12"><div class="hb-marq hb-m1"><span>${w}</span><span>${w}</span></div></div><div class="pw" data-depth="18"><div class="hb-marq hb-m2"><span>${w}</span><span>${w}</span></div></div><div class="hb-dots" data-depth="8"></div><div class="pw" data-depth="24" style="left:auto;right:6%;top:10%;width:170px;height:170px">${GLYPHS[(Math.random() * 3) | 0]}</div><div class="pw" data-depth="14" style="left:40%;top:60%;width:130px;height:130px">${GLYPHS[(Math.random() * 3) | 0]}</div><div class="hb-f" data-depth="12"></div><div class="hb-scan"></div></div>`;
      el.querySelectorAll('.pw .hb-g').forEach(g => (g.style.cssText = 'position:absolute;inset:0;width:100%'));
      const c1 = floaters(el.querySelector('.hb-f'), 6), c2 = parallax(el), c3 = topo(el.querySelector('[data-topo]'), { lo: 'rgba(242,242,240,.06)', hi: 'rgba(242,242,240,.16)', levels: 12 }), c4 = topo(el.querySelector('[data-topo2]'), { cell: 16, levels: 16, accent: null, lo: 'rgba(242,242,240,.16)', hi: 'rgba(242,242,240,.42)', scale: 0.009, speed: 0.016 });
      const pt = el.dataset.pat ? pattern(el.querySelector('[data-pat]')) : null; if (pt) pt.set(el.dataset.pat);
      return () => { c1(); c2(); c3(); c4(); if (pt) pt.stop(); };
    },
    keys(el) { // teclado digitando: estatística, normal, indicadores, programação...
      const W = THR_EN ? ['STATISTICS', 'NORMAL', 'KPIS', 'PROGRAMMING', 'REGRESSION', 'BAYES', 'DASHBOARDS', 'PYTHON', 'MONTE CARLO'] : ['ESTATÍSTICA', 'NORMAL', 'INDICADORES', 'PROGRAMAÇÃO', 'REGRESSÃO', 'BAYES', 'DASHBOARDS', 'PYTHON', 'MONTE CARLO'];
      const box = el.querySelector('.kw') || el; let alive = true, w = 0, tid;
      const wait = ms => new Promise(r => (tid = setTimeout(r, ms)));
      const mk = (ch, acc) => { const k = document.createElement('span'); k.className = 'key' + (ch === ' ' ? ' sp' : '') + (acc ? ' gr' : ''); k.textContent = ch === ' ' ? '' : ch; return k; };
      const accent = () => new Set(); // sem degradê: as teclas piscam em laranja ao serem pressionadas
      const loop = async () => {
        if (RM) return;
        await wait(1800);
        while (alive) {
          // apaga da direita para a esquerda
          while (alive && box.lastElementChild) { const k = box.lastElementChild; k.classList.add('dn'); await wait(45); k.remove(); }
          w = (w + 1) % W.length; const word = W[w], acc = accent(word);
          await wait(260);
          for (let i = 0; i < word.length && alive; i++) { const k = mk(word[i], acc.has(i)); box.appendChild(k); k.classList.add('dn'); setTimeout(() => k.classList.remove('dn'), 260); await wait(word[i] === ' ' ? 90 : 120 + Math.random() * 70); }
          await wait(2200);
        }
      };
      loop();
      return () => { alive = false; clearTimeout(tid); };
    },
    car(el) {
      const c = el.querySelector('.car'), step = () => c.querySelector('.pc').offsetWidth + 18;
      el.querySelector('[data-cp]').addEventListener('click', () => c.scrollBy({ left: -step(), behavior: 'smooth' }));
      el.querySelector('[data-cn]').addEventListener('click', () => c.scrollBy({ left: step(), behavior: 'smooth' }));

      gsap.fromTo(c.children, { x: 120, opacity: 0 }, { x: 0, opacity: 1, duration: D(1), ease: 'expo.out', stagger: D(0.07), delay: D(0.2) });
      const p = document.querySelector('.circ path'); if (p) { const L = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: D(1.4), ease: 'power2.inOut', delay: D(0.6) }); }
    },
    rings(el) {
      el.querySelectorAll('.rg').forEach((r, k) => {
        const c = r.querySelector('.p'), v = +c.dataset.v, b = r.querySelector('b'), dec = v % 1 ? 1 : 0, o = { v: 0 };
        gsap.to(c, { strokeDashoffset: 263.9 * (1 - v / 100), duration: D(1.8), ease: 'expo.out', delay: D(0.3 + k * 0.08) });
        gsap.to(o, { v, duration: D(1.8), ease: 'expo.out', delay: D(0.3 + k * 0.08), onUpdate: () => (b.textContent = o.v.toLocaleString(THR_LOC, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + '%') });
      });
    },
    tline(el) {
      const T = [
        { y: '2012', t: tr('Ensino fundamental e médio', 'Primary and secondary school'), o: tr('Colégio Militar de Fortaleza · até 2017', 'Fortaleza Military School · until 2017'), d: tr('Além das matérias regulares, formação cívico-militar e instrumentos musicais na banda filarmônica do CMF.', 'Besides the regular subjects, civic-military training and musical instruments in the school philharmonic band.') },
        { y: '2019', t: tr('Bacharelado em Estatística', 'B.Sc. in Statistics'), o: tr('Universidade Federal do Ceará · 2019–2025 · concluído', 'Federal University of Ceará · 2019–2025 · completed'), d: tr('Onde me apaixonei por estatística e probabilidade, ao entender como elas modelam praticamente tudo no mundo.', 'Where I fell in love with statistics and probability, once I saw how they model almost everything in the world.') },
        { y: '2019', t: tr('Presidente · Diretor de Projetos · Trainee', 'President · Projects Director · Trainee'), o: tr('GAUSS, Empresa Júnior de Estatística (UFC) · jun/2019–jan/2022', 'GAUSS, Statistics Junior Enterprise (UFC) · Jun 2019–Jan 2022'), d: tr('Gestão de equipes e projetos de consultoria. Análises exploratórias, inferenciais, preditivas e de correlação para pesquisas de mestrado, doutorado e empresas.', 'Managed teams and consulting projects. Exploratory, inferential, predictive and correlation analyses for master’s and PhD research and for companies.') },
        { y: '2022', t: tr('Consultor de Negócios', 'Business Consultant'), o: tr('Liberdata Consultoria Empresarial · jan/2022–set/2023', 'Liberdata Business Consulting · Jan 2022–Sep 2023'), d: tr('Estruturei a área de Inteligência de Mercado e criei a área de Ciência de Dados. Análises financeiras, comerciais, logísticas e de custos, com dashboards em Power BI.', 'Set up the Market Intelligence function and created the Data Science team. Financial, sales, logistics and cost analyses, with Power BI dashboards.') },
        { y: '2023', t: tr('Analista de Dados (Pleno)', 'Data Analyst (Mid-level)'), o: tr('PWR Gestão · Tecnologia & Dados · set/2023–hoje', 'PWR Gestão · Technology & Data · Sep 2023–present'), d: tr('Estruturei a área de Tecnologia & Dados do zero: dashboards em Power BI, ETL em Python sobre APIs REST, RPA e agentes de IA conectados ao Power BI via MCP.', 'Built the Technology & Data function from scratch: Power BI dashboards, Python ETL over REST APIs, RPA and AI agents connected to Power BI via MCP.') }
      ];
      const det = grid.querySelector('[data-tld]'), q = k => det.querySelector(`[data-tl=${k}]`), bs = [...el.querySelectorAll('button')], fill = el.querySelector('.tlx-fill');
      let i = -1, id;
      const sel = (n, first) => {
        if (n === i) return; i = (n + T.length) % T.length; const t = T[i];
        bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
        const b = bs[i]; gsap.to(fill, { width: b.offsetLeft + b.offsetWidth / 2, duration: D(0.8), ease: 'expo.inOut' });
        const put = () => { q('y').innerHTML = `<span class="ol">${t.y}</span><span>${t.y}</span>`; q('t').textContent = t.t; q('o').textContent = t.o; q('d').textContent = t.d; };
        if (first) return put();
        gsap.to(det.children, { y: -20, opacity: 0, duration: D(0.25), stagger: 0.03, onComplete: () => { put(); gsap.fromTo(det.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: D(0.6), ease: 'expo.out', stagger: 0.05 }); scramble(q('o'), 0.5); } });
      };
      const auto = () => { clearInterval(id); if (!RM) id = setInterval(() => sel(i + 1), 6000); };
      bs.forEach((b, k) => b.addEventListener('click', () => { sel(k); auto(); }));
      sel(4, true); auto();
      return () => clearInterval(id);
    },
    donut(el) { thrDonut(el); },
    dist(el) { return window.thrDist ? thrDist(el) : null; },
    scatter(el) { return window.thrScatter ? thrScatter(el) : null; },
    skills(el) {
      el.querySelectorAll('.num').forEach((n, k) => {
        const to = +n.dataset.to, dec = to % 1 ? 1 : 0, o = { v: 0 };
        gsap.to(o, { v: to, duration: D(1.6), ease: 'expo.out', delay: D(0.3 + k * 0.08), onUpdate: () => (n.textContent = o.v.toLocaleString(THR_LOC, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + '%') });
      });
    },
    walk(cv) {
      const ctx = cv.getContext('2d'); let alive = true; const pts = []; let v = 0;
      for (let i = 0; i < 160; i++) { v += (Math.random() - 0.5); pts.push(v); }
      const draw = () => {
        if (!alive) return;
        const w = cv.clientWidth, h = cv.clientHeight, pr = Math.min(devicePixelRatio, 2);
        if (cv.width !== w * pr) { cv.width = w * pr; cv.height = h * pr; }
        ctx.setTransform(pr, 0, 0, pr, 0, 0); ctx.clearRect(0, 0, w, h);
        v += (Math.random() - 0.5); pts.push(v); pts.shift();
        const mn = Math.min(...pts), mx = Math.max(...pts), sy = y => h - 8 - ((y - mn) / (mx - mn || 1)) * (h - 16);
        ctx.strokeStyle = '#262626'; ctx.lineWidth = 1; for (let g = 1; g < 4; g++) { ctx.beginPath(); ctx.moveTo(0, (h / 4) * g); ctx.lineTo(w, (h / 4) * g); ctx.stroke(); }
        ctx.strokeStyle = '#F2F2F0'; ctx.lineWidth = 1.5; ctx.beginPath();
        pts.forEach((p, i) => { const x = (i / (pts.length - 1)) * w; i ? ctx.lineTo(x, sy(p)) : ctx.moveTo(x, sy(p)); }); ctx.stroke();
        if (!RM) setTimeout(() => requestAnimationFrame(draw), 60);
      };
      draw(); return () => (alive = false);
    },
    filter(el) {
      el.addEventListener('click', e => {
        const b = e.target.closest('button[data-f]'); if (!b) return;
        el.querySelectorAll('button[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b));
        const f = b.dataset.f;
        $$('a.proj', grid).forEach(p => gsap.to(p, { opacity: f === '*' || (p.dataset.tags || '').includes('|' + f + '|') ? 1 : 0.15, duration: D(0.4) }));
      });
    },
    senna(el) { // frase do Senna: carro desenhado em SVG, texto datilografado e "WIN" em grafite
      const q = el.querySelector('.sn-q'), g = el.querySelector('.sn-g'); let alive = true, tid;
      const lines = q.dataset.q.split('|'); q.textContent = '';
      const done = () => { g.classList.add('on'); if (window.gsap) gsap.fromTo(g, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: D(0.9), ease: 'steps(10)' }); };
      if (window.gsap && !RM) gsap.fromTo(el.querySelector('.sn-car'), { xPercent: -120, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.2, ease: 'expo.out', delay: 0.3 });
      if (RM) { q.innerHTML = lines.join('<br>'); done(); }
      else {
        let li = 0, ci = 0; const html = () => lines.slice(0, li).join('<br>') + (li ? '<br>' : '') + (lines[li] || '').slice(0, ci);
        const type = () => { if (!alive) return; if (li >= lines.length) return done();
          ci++; if (ci > lines[li].length) { li++; ci = 0; tid = setTimeout(type, 420); } else tid = setTimeout(type, 38 + Math.random() * 50); q.innerHTML = html(); };
        tid = setTimeout(type, 1300);
      }
      return () => { alive = false; clearTimeout(tid); };
    },
    graf(el) {
      const t = el.querySelector('.gf-t'), dr = el.querySelector('.gf-drip'), ar = el.querySelector('.gf-arrow path');
      gsap.fromTo(t, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: D(1.1), ease: 'steps(14)', delay: D(0.9) });
      const L = ar.getTotalLength(); gsap.fromTo(ar, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: D(0.7), ease: 'power2.out', delay: D(1.8) });
      gsap.fromTo(dr, { scaleY: 0 }, { scaleY: 1, duration: D(2.4), ease: 'power1.in', delay: D(2) });
      gsap.fromTo(el.querySelector('.gf-halo'), { opacity: 0 }, { opacity: 0.35, duration: D(1.2), delay: D(0.9) });
      if (!RM) el.addEventListener('mouseenter', () => gsap.fromTo(el, { rotate: -8 }, { rotate: -4, duration: 0.5, ease: 'elastic.out(1.2,0.3)', yoyo: true, repeat: 1 }));
    },
    form(el) {
      el.addEventListener('submit', e => {
        e.preventDefault();
        const msg = el.querySelector('[data-msg]');
        if (!el.nome.value.trim() || !/.+@.+\..+/.test(el.email.value)) { msg.textContent = tr('Preencha nome e um e-mail válido', 'Please fill in your name and a valid e-mail'); return; }
        msg.textContent = tr('O envio será ligado ao formulário do site. Por enquanto, use o e-mail acima.', 'Sending will be wired to the site form soon. For now, please use the e-mail above.'); scramble(msg, 0.6);
      });
    }
  };

  function initWidgets() {
    $$('.graf', grid).forEach(g => W.graf(g));
    $$('[data-w]', grid).forEach(el => { const f = W[el.dataset.w]; if (f) { const c = f(el); if (typeof c === 'function') cleanups.push(c); } });
    $$('[data-lenis]', grid).forEach(w => { if (MOBILE()) return; lenisList.push(new Lenis({ wrapper: w, content: w.firstElementChild, smoothWheel: true, lerp: 0.09 })); });
    $$('.ds', grid).forEach(d => (d.textContent = VIEWS[cur].ds));
  }

  function viewportRect() { const vp = $('.vpzone', grid) || $('.vpt', grid); return vp ? vp.getBoundingClientRect() : null; }
  // celular: sem área 3D visível na tela (ela fica escondida em algumas telas), o canvas some em vez de aparecer solto atrás dos blocos
  function syncGL() { const c = document.getElementById('gl'); if (!c) return; const r = viewportRect(); c.style.opacity = MOBILE() && (!r || !r.width) ? '0' : ''; }

  function setChrome(i) {
    const v = VIEWS[i];
    $$('button', mlist).forEach(b => b.setAttribute('aria-current', b.dataset.go === VIEWS[i].id));
    $$('#zdots button').forEach(b => b.setAttribute('aria-current', b.dataset.go === v.id)); const tag = $('#ztag'); if (window.thrTagSwap) thrTagSwap(tag, v.t); else { tag.textContent = v.t; scramble(tag, 0.5); }
    document.title = (i ? v.t + ' · ' : '') + 'Thalis Rebouças · thr';
  }

  function go(id, first) {
    const i = VIEWS.findIndex(v => v.id === id);
    if (i < 0 || i === cur || busy) return;
    busy = true;
    if (!first) document.dispatchEvent(new CustomEvent('thr:go', { detail: { id } }));
    const dir = i > cur ? 1 : -1;
    const old = $$('.tile', grid);
    const enter = () => {
      cleanups.forEach(c => c()); cleanups = [];
      lenisList.forEach(l => l.destroy()); lenisList = [];
      grid.innerHTML = ''; grid.appendChild($('#v-' + id).content.cloneNode(true));
      cur = i; setChrome(i);
      if (history.replaceState) history.replaceState(null, '', '#' + id);
      SCENE.morph(VIEWS[i].shape);
      SCENE.focus(viewportRect(), first); syncGL();
      const tiles = $$('.tile', grid);
      gsap.fromTo(tiles, { clipPath: dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: D(0.8), ease: 'expo.out', stagger: D(0.06), clearProps: 'clipPath' });
      gsap.fromTo($$('.an', grid), { yPercent: 40 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: D(1), ease: 'expo.out', stagger: D(0.04), delay: D(0.1) });
      gsap.fromTo($$('.tile p, .tile .lb, .pill, .btn', grid), { opacity: 0 }, { opacity: 1, duration: D(0.6), stagger: D(0.01), delay: D(0.3), onComplete: () => (busy = false) });
      initWidgets();
      document.dispatchEvent(new CustomEvent('thr:rendered'));
      if (MOBILE() && !first) { if (window.lenis) window.lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0); }
      if (RM) busy = false;
      setTimeout(() => (busy = false), 1600);
    };
    if (!old.length) return enter();
    gsap.to(old, { clipPath: dir > 0 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)', duration: D(0.45), ease: 'expo.in', stagger: D(0.03), onComplete: enter });
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); setMenu(false); go(g.dataset.go); } });
  $('#prev').addEventListener('click', () => go(VIEWS[(cur + VIEWS.length - 1) % VIEWS.length].id));
  $('#next').addEventListener('click', () => go(VIEWS[(cur + 1) % VIEWS.length].id));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') return setMenu(false);
    if (e.target.closest('input,textarea')) return;
    if (e.key >= '1' && e.key <= '6') go(VIEWS[+e.key - 1].id);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') $('#next').click();
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') $('#prev').click();
  });
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => SCENE.focus(viewportRect(), true), 150); });

  /* logo: alterna entre thr e o símbolo */
  { const lg = $('[data-lg]'), a = lg.querySelector('.lg1'), b = lg.querySelector('.lg2');
    gsap.set([a, b], { xPercent: -50, yPercent: -50 }); gsap.set(b, { yPercent: 120, opacity: 0 });
    if (!RM) gsap.timeline({ repeat: -1, repeatDelay: 2.6, delay: 3 })
      .to(a, { yPercent: -170, opacity: 0, duration: 0.6, ease: 'expo.in' })
      .fromTo(b, { yPercent: 120, opacity: 0 }, { yPercent: -50, opacity: 1, duration: 0.8, ease: 'expo.out' })
      .to(b, { yPercent: -170, opacity: 0, duration: 0.6, ease: 'expo.in', delay: 2.6 })
      .fromTo(a, { yPercent: 120, opacity: 0, rotate: -90 }, { yPercent: -50, opacity: 1, rotate: 0, duration: 0.8, ease: 'expo.out' }); }

  /* celular: o 3D acompanha a rolagem nativa */
  window.addEventListener('scroll', () => { if (MOBILE() && !window.lenis) SCENE.focus(viewportRect(), true); }, { passive: true });
  window.addEventListener('resize', () => syncGL());

  /* celular: no fim da página, puxar para cima abre a próxima tela; no topo, puxar para baixo volta */
  { let sy = null, atEnd = false, atTop = false, lockM = false;
    const ends = () => { const h = document.documentElement; return [scrollY <= 4, scrollY + innerHeight >= h.scrollHeight - 40]; };
    window.addEventListener('touchstart', e => { if (!MOBILE() || mOpen) return; sy = e.touches[0].clientY; [atTop, atEnd] = ends(); }, { passive: true });
    window.addEventListener('touchend', e => {
      if (!MOBILE() || sy === null || mOpen || busy || lockM) { sy = null; return; }
      const dy = sy - e.changedTouches[0].clientY; sy = null;
      const [t2, e2] = ends(); let n = -1;
      if (dy > 90 && atEnd && e2) n = cur + 1; else if (dy < -110 && atTop && t2 && cur > 0) n = cur - 1;
      if (n >= 0 && n < VIEWS.length) { lockM = true; go(VIEWS[n].id); setTimeout(() => (lockM = false), 1200); }
    }, { passive: true });
  }

  /* celular: cartão "próxima tela" no fim de cada tela */
  document.addEventListener('thr:rendered', () => {
    if (!MOBILE()) return;
    const n = VIEWS[(cur + 1) % VIEWS.length], last = cur === VIEWS.length - 1;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mnext'; b.dataset.go = n.id;
    b.innerHTML = '<span class="lb">' + (last ? window.tr('Voltar ao início', 'Back to start') : window.tr('Próxima', 'Next') + ' · ' + String((cur + 2)).padStart(2, '0')) + '</span><b class="an">' + n.t + '</b><i aria-hidden="true">' + (last ? '↑' : '↓') + '</i><em class="lb">' + window.tr('ou puxe para cima', 'or pull up') + '</em>';
    grid.appendChild(b);
  });

  /* rolar para baixo/cima troca de tela (desktop) */
  { let acc = 0, lock = false;
    window.addEventListener('wheel', e => {
      if (MOBILE() || mOpen || busy) return;
      const sc = e.target.closest('[data-lenis]');
      if (sc) { const atEnd = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2, atTop = sc.scrollTop <= 0; if ((e.deltaY > 0 && !atEnd) || (e.deltaY < 0 && !atTop)) return; }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (lock) return;
      acc += e.deltaY;
      if (Math.abs(acc) > 70) {
        const n = cur + (acc > 0 ? 1 : -1); acc = 0;
        if (n >= 0 && n < VIEWS.length) { lock = true; go(VIEWS[n].id); setTimeout(() => (lock = false), 1400); }
        else if (n >= VIEWS.length) { const g = $('.graf', grid); if (g) { lock = true; gsap.fromTo(g, { y: 0 }, { y: -18, duration: 0.25, yoyo: true, repeat: 3, ease: 'power2.out', onComplete: () => (lock = false) }); } }
      }
    }, { passive: true });
    let ty = null;
    window.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
    window.addEventListener('touchend', e => { if (!MOBILE() && ty !== null) { const dy = ty - e.changedTouches[0].clientY; if (Math.abs(dy) > 60) { const n = cur + (dy > 0 ? 1 : -1); if (n >= 0 && n < VIEWS.length) go(VIEWS[n].id); } } ty = null; }, { passive: true });
  }

  /* cursor quadrado (só com mouse) */
  const cur2 = $('.cur');
  if (window.matchMedia('(pointer: fine)').matches && !RM) {
    const qx = gsap.quickTo(cur2, 'x', { duration: 0.25, ease: 'power3' }), qy = gsap.quickTo(cur2, 'y', { duration: 0.25, ease: 'power3' });
    window.addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); cur2.style.opacity = 1; });
    document.addEventListener('pointerover', e => { const h = e.target.closest('a,button,input'); gsap.to(cur2, { scale: h ? 2 : 1, rotate: h ? 45 : 0, duration: 0.3 }); });
  }

  /* Lenis: página inteira no celular, tiles roláveis no desktop */
  if (MOBILE() && window.matchMedia('(pointer: fine)').matches) { // no toque, a rolagem nativa do aparelho é mais confiável
    window.lenis = new Lenis({ lerp: 0.1 });
    window.lenis.on('scroll', () => SCENE.focus(viewportRect(), true));
    const raf = t => { window.lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
  const rafTiles = t => { lenisList.forEach(l => l.raf(t)); requestAnimationFrame(rafTiles); }; requestAnimationFrame(rafTiles);

  /* preloader */
  const start = VIEWS.some(v => v.id === location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  const pc = { v: 0 }, pcn = $('#pcn'), pcb = $('#pcb'), asc = $('#asc'), AF = window.THR_ASCII || [];
  { const d = new Date(), el = $('#ldDate'); if (el) el.textContent = [d.getDate(), d.getMonth() + 1, d.getFullYear() % 100].map(n => String(n).padStart(2, '0')).join('.'); }
  let af = 0, aid = null;
  if (asc && AF.length) { asc.textContent = AF[0]; if (!RM) aid = setInterval(() => { af = (af + 1) % AF.length; asc.textContent = AF[af]; }, 120); }
  const asciiOut = done => { // dissolve o urso em caracteres aleatórios
    if (!asc || RM) return done();
    clearInterval(aid); const base = asc.textContent, CH = '01#%&@$*+=-:. '; let k = 0;
    const id = setInterval(() => { k++; const p = k / 10; asc.textContent = base.replace(/[^\n ]/g, () => (Math.random() < p ? ' ' : CH[(Math.random() * CH.length) | 0])); if (k >= 10) { clearInterval(id); done(); } }, 45);
  };
  gsap.to(pc, { v: 100, duration: D(2.2), ease: 'power2.inOut', onUpdate: () => { pcn.textContent = String(Math.round(pc.v)).padStart(3, '0'); pcb.style.width = pc.v + '%'; },
    onComplete: () => asciiOut(() => {
      go(start, true);
      gsap.to('#pre', { clipPath: 'inset(0 0 100% 0)', duration: D(0.9), ease: 'expo.inOut', onComplete: () => $('#pre').remove() });
      gsap.from('.top > *, .zrail > *', { opacity: 0, y: -10, duration: D(0.6), stagger: D(0.03), delay: D(0.3), ease: 'power3.out' });
    }) });
}
