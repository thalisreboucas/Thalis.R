/* thr · efeitos compartilhados: letras embaralhando no menu, distribuições de probabilidade e dispersão */
(() => {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const f2 = (v, d = 2) => (THR_EN ? v.toFixed(d) : v.toFixed(d).replace('.', ','));

  /* ---------- letras e números aleatórios até formar a palavra ---------- */
  const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&$@';
  window.thrScramble = function (el, dur = 520) {
    if (!el || RM) return;
    const txt = el.dataset.txt || (el.dataset.txt = el.textContent);
    clearInterval(el._scr);
    const t0 = performance.now();
    el.classList.add('scr');
    el._scr = setInterval(() => {
      const p = Math.min(1, (performance.now() - t0) / dur), k = Math.floor(txt.length * p);
      let s = txt.slice(0, k);
      for (let i = k; i < txt.length; i++) s += txt[i] === ' ' ? ' ' : CH[(Math.random() * CH.length) | 0];
      el.textContent = s;
      if (p >= 1) { clearInterval(el._scr); el.textContent = txt; el.classList.remove('scr'); }
    }, 28);
  };
  window.thrMenuFx = function (root) {
    if (!root) return;
    const menu = root.closest('#menu'), bg = menu && menu.querySelector('.mbg');
    if (bg && !menu.querySelector('.mclose')) {
      const c = document.createElement('div'); c.className = 'mclose'; c.setAttribute('aria-hidden', 'true'); c.textContent = 'Fechar'; menu.appendChild(c);
      const mv = e => { c.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`; };
      bg.addEventListener('pointerenter', e => { mv(e); c.classList.add('on'); document.body.classList.add('m-close'); });
      bg.addEventListener('pointermove', mv);
      const off = () => { c.classList.remove('on'); document.body.classList.remove('m-close'); };
      bg.addEventListener('pointerleave', off); bg.addEventListener('click', off);
      new MutationObserver(() => { if (menu.hidden) off(); }).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
    }
    root.addEventListener('pointerover', e => {
      const it = e.target.closest('a,button'); if (!it || !root.contains(it) || it._on) return;
      it._on = true; thrScramble(it.querySelector('.t'));
    });
    root.addEventListener('pointerout', e => { const it = e.target.closest('a,button'); if (it && !it.contains(e.relatedTarget)) it._on = false; });
    root.addEventListener('focusin', e => { const it = e.target.closest('a,button'); if (it) thrScramble(it.querySelector('.t')); });
  };

  /* ---------- funções de densidade e massa ---------- */
  const lg = x => { // log-gama (Lanczos)
    const g = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lg(1 - x);
    x -= 1; let a = 0.99999999999980993; const t = x + 7.5;
    for (let i = 0; i < 8; i++) a += g[i] / (x + i + 1);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  };
  const lf = n => lg(n + 1);
  const DISTS = [
    { n: 'Normal', p: 'μ = 0 · σ = 1', f: 'f(x) = e^(−x²/2) / √(2π)', a: -4, b: 4, m: 0, v: 1, pdf: x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) },
    { n: tr('t de Student', 'Student\'s t'), p: 'ν = 3', f: 'f(t) ∝ (1 + t²/ν)^−(ν+1)/2', a: -4, b: 4, m: 0, v: 3, pdf: x => Math.exp(lg(2) - lg(1.5)) / Math.sqrt(3 * Math.PI) * Math.pow(1 + x * x / 3, -2) },
    { n: tr('Exponencial', 'Exponential'), p: 'λ = 1', f: 'f(x) = λ e^(−λx)', a: 0, b: 6, m: 1, v: 1, pdf: x => Math.exp(-x) },
    { n: tr('Gama', 'Gamma'), p: 'k = 3 · θ = 1', f: 'f(x) = x^(k−1) e^(−x/θ) / Γ(k)θᵏ', a: 0, b: 10, m: 3, v: 3, pdf: x => x <= 0 ? 0 : Math.exp(2 * Math.log(x) - x - lg(3)) },
    { n: 'Beta', p: 'α = 2 · β = 5', f: 'f(x) ∝ x^(α−1)(1−x)^(β−1)', a: 0, b: 1, m: 2 / 7, v: 10 / 392, pdf: x => x <= 0 || x >= 1 ? 0 : Math.exp(lg(7) - lg(2) - lg(5) + Math.log(x) + 4 * Math.log(1 - x)) },
    { n: 'Poisson', p: 'λ = 4', f: 'P(X = k) = λᵏ e^(−λ) / k!', a: -0.5, b: 12.5, m: 4, v: 4, disc: true, pmf: k => Math.exp(k * Math.log(4) - 4 - lf(k)) },
    { n: 'Binomial', p: 'n = 12 · p = 0,4', f: 'P(X = k) = C(n,k) pᵏ (1−p)^(n−k)', a: -0.5, b: 12.5, m: 4.8, v: 2.88, disc: true, pmf: k => Math.exp(lf(12) - lf(k) - lf(12 - k) + k * Math.log(0.4) + (12 - k) * Math.log(0.6)) }
  ];
  const N = 121;
  const curve = d => {
    const ys = [];
    for (let i = 0; i < N; i++) { const x = d.a + (d.b - d.a) * i / (N - 1); ys.push(d.disc ? d.pmf(Math.min(12, Math.max(0, Math.round(x)))) : d.pdf(x)); }
    const mx = Math.max(...ys); return ys.map(y => y / mx);
  };

  window.thrDist = function (el, opt = {}) {
    if (!el) return () => {};
    const W = 400, H = 230, L = 14, R = 386, T = 22, B = 196;
    el.innerHTML = `<div class="ch-h"><span class="lb k ch-n"></span><span class="lb mut ch-p"></span></div><svg class="ch-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img"></svg><div class="ch-f"><span class="ch-fx"></span><span class="lb mut ch-mv"></span></div><div class="ch-tabs"></div>`;
    const svg = el.querySelector('svg'), q = s => el.querySelector(s);
    for (let i = 0; i <= 4; i++) mk('line', { x1: L, x2: R, y1: T + (B - T) * i / 4, y2: T + (B - T) * i / 4, class: 'ch-grid' }, svg);
    mk('line', { x1: L, x2: R, y1: B, y2: B, class: 'ch-ax' }, svg);
    const area = mk('path', { class: 'ch-area' }, svg), line = mk('path', { class: 'ch-line' }, svg);
    const mean = mk('line', { y1: T - 6, y2: B, class: 'ch-mean' }, svg), mlab = mk('text', { y: T - 9, class: 'ch-mlab' }, svg); mlab.textContent = 'E[X]';
    const stems = mk('g', { class: 'ch-stems' }, svg);
    const ta = mk('text', { x: L, y: B + 18, class: 'ch-tick' }, svg), tb = mk('text', { x: R, y: B + 18, class: 'ch-tick', 'text-anchor': 'end' }, svg);
    const tabs = q('.ch-tabs');
    DISTS.forEach((d, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = d.n; b.onclick = () => { show(i); restart(); }; tabs.appendChild(b); });
    let cur = curve(DISTS[0]), idx = -1, timer;
    const X = i => L + (R - L) * i / (N - 1), Y = v => B - (B - T) * v * 0.94;
    const draw = ys => {
      let p = '';
      ys.forEach((v, i) => { p += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); });
      line.setAttribute('d', p); area.setAttribute('d', p + `L${R} ${B}L${L} ${B}Z`);
    };
    function show(i) {
      idx = i; const d = DISTS[i], target = curve(d);
      q('.ch-n').textContent = d.n; q('.ch-p').textContent = d.p; q('.ch-fx').textContent = d.f;
      q('.ch-mv').textContent = `E[X] = ${f2(d.m)} · Var = ${f2(d.v)}`;
      ta.textContent = d.disc ? '0' : f2(d.a, d.a % 1 ? 1 : 0); tb.textContent = d.disc ? '12' : f2(d.b, d.b % 1 ? 1 : 0);
      [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      svg.setAttribute('aria-label', tr(`Distribuição ${d.n}, ${d.p}`, `${d.n} distribution, ${d.p}`));
      const mx = L + (R - L) * (d.m - d.a) / (d.b - d.a);
      stems.innerHTML = '';
      if (d.disc) { const mxp = Math.max(...Array.from({ length: 13 }, (_, k) => d.pmf(k))); for (let k = 0; k <= 12; k++) { const x = L + (R - L) * (k - d.a) / (d.b - d.a), y = Y(d.pmf(k) / mxp); mk('line', { x1: x, x2: x, y1: B, y2: y }, stems); mk('circle', { cx: x, cy: y, r: 3.2 }, stems); } }
      const from = cur.slice(), o = { t: 0 };
      if (window.gsap && !RM) {
        gsap.to(mean, { attr: { x1: mx, x2: mx }, duration: 0.9, ease: 'expo.out' }); gsap.to(mlab, { attr: { x: mx + 4 }, duration: 0.9, ease: 'expo.out' });
        gsap.fromTo(stems, { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.5 });
        gsap.to(o, { t: 1, duration: 1.1, ease: 'expo.inOut', onUpdate: () => { cur = from.map((v, k) => v + (target[k] - v) * o.t); draw(cur); } });
      } else { cur = target; draw(cur); mean.setAttribute('x1', mx); mean.setAttribute('x2', mx); mlab.setAttribute('x', mx + 4); }
    }
    const restart = () => { clearInterval(timer); if (!RM) timer = setInterval(() => show((idx + 1) % DISTS.length), opt.every || 3600); };
    draw(cur.map(() => 0)); show(opt.start || 0); restart();
    return () => clearInterval(timer);
  };

  /* ---------- regressão: linear, logística e séries temporais ---------- */
  const randn = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const LIN = [
    { n: tr('Correlação forte positiva', 'Strong positive correlation'), gen: x => 0.85 * x + 0.5 * randn() },
    { n: tr('Correlação negativa', 'Negative correlation'), gen: x => -0.65 * x + 0.75 * randn() },
    { n: tr('Com outliers', 'With outliers'), gen: (x, i) => (i % 17 === 3 ? -2.6 + 0.3 * randn() : 0.9 * x + 0.35 * randn()) },
    { n: tr('Quase sem correlação', 'Almost no correlation'), gen: () => randn() }
  ];
  const MODES = [{ id: 'lin', t: 'Linear' }, { id: 'log', t: tr('Logística', 'Logistic') }, { id: 'ts', t: tr('Séries temporais', 'Time series') }];
  window.thrScatter = function (el, opt = {}) {
    if (!el) return () => {};
    const W = 400, H = 260, L = 16, R = 384, T = 16, B = 236, n = opt.n || 70;
    el.innerHTML = `<div class="ch-h"><span class="lb k ch-n"></span><span class="lb mut ch-r"></span></div><svg class="ch-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img"></svg><div class="ch-f"><span class="ch-fx"></span><span class="lb mut ch-mv"></span></div><div class="ch-tabs"></div>`;
    const svg = el.querySelector('svg'), q = s => el.querySelector(s), go = () => window.gsap && !RM;
    for (let i = 0; i <= 4; i++) { mk('line', { x1: L, x2: R, y1: T + (B - T) * i / 4, y2: T + (B - T) * i / 4, class: 'ch-grid' }, svg); mk('line', { y1: T, y2: B, x1: L + (R - L) * i / 4, x2: L + (R - L) * i / 4, class: 'ch-grid' }, svg); }
    const band = mk('path', { class: 'ch-band' }, svg), half = mk('line', { class: 'ch-half', x1: L, x2: R }, svg), cut = mk('line', { class: 'ch-half', y1: T, y2: B }, svg);
    const res = mk('g', { class: 'ch-res' }, svg), tsl = mk('path', { class: 'ch-tsl' }, svg), dots = mk('g', { class: 'ch-dots' }, svg);
    const fit = mk('line', { class: 'ch-fit', x1: L, x2: R, y1: (T + B) / 2, y2: (T + B) / 2 }, svg), curve = mk('path', { class: 'ch-curve' }, svg), fc = mk('path', { class: 'ch-fc' }, svg);
    const xs = Array.from({ length: n }, () => Math.max(-2.4, Math.min(2.4, randn() * 1.05)));
    const P = xs.map(() => mk('circle', { r: 3.4, cx: (L + R) / 2, cy: (T + B) / 2 }, dots));
    const RL = xs.map(() => mk('line', {}, res));
    const tabs = q('.ch-tabs');
    MODES.forEach((m, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = m.t; b.onclick = e => { e.stopPropagation(); show(k); restart(); }; tabs.appendChild(b); });
    const sx = x => L + (R - L) * (x + 2.6) / 5.2;
    const fade = (els, on) => els.forEach(e => (go() ? gsap.to(e, { opacity: on ? 1 : 0, duration: 0.6, delay: on ? 0.5 : 0 }) : (e.style.opacity = on ? 1 : 0)));
    const moveDots = (pts, rad) => P.forEach((c, j) => { const [cx, cy] = pts[j]; const r = rad ? rad[j] : 3.4; if (go()) gsap.to(c, { attr: { cx, cy, r }, duration: 1, delay: j * 0.006, ease: 'expo.inOut' }); else { c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r); } });
    const moveRes = (seg) => RL.forEach((l, j) => { const [x1, y1, y2] = seg ? seg[j] : [0, 0, 0]; const a = { x1, x2: x1, y1, y2 }; if (go()) gsap.to(l, { attr: a, opacity: seg ? 1 : 0, duration: 1, delay: j * 0.006, ease: 'expo.inOut' }); else { for (const k in a) l.setAttribute(k, a[k]); l.style.opacity = seg ? 1 : 0; } });
    let mode = -1, lk = -1, timer;
    function linear() {
      lk = (lk + 1) % LIN.length; const s = LIN[lk], sy = y => B - (B - T) * (y + 3) / 6;
      const ys = xs.map((x, j) => Math.max(-2.9, Math.min(2.9, s.gen(x, j))));
      const mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
      let sxy = 0, sxx = 0, syy = 0; xs.forEach((x, j) => { sxy += (x - mx) * (ys[j] - my); sxx += (x - mx) ** 2; syy += (ys[j] - my) ** 2; });
      const b1 = sxy / sxx, b0 = my - b1 * mx, r = sxy / Math.sqrt(sxx * syy);
      q('.ch-n').textContent = tr('Regressão linear · ', 'Linear regression · ') + s.n; q('.ch-r').textContent = `r = ${f2(r)} · R² = ${f2(r * r)}`;
      q('.ch-fx').textContent = `ŷ = ${f2(b0)} ${b1 < 0 ? '−' : '+'} ${f2(Math.abs(b1))}x`; q('.ch-mv').textContent = tr(`n = ${n} · MQO · clique para trocar`, `n = ${n} · OLS · click to switch`);
      moveDots(xs.map((x, j) => [sx(x), sy(ys[j])]));
      P.forEach((c, j) => c.classList.toggle('o', Math.abs(ys[j] - (b0 + b1 * xs[j])) > 1.6));
      moveRes(xs.map((x, j) => [sx(x), sy(ys[j]), sy(b0 + b1 * x)]));
      const yA = sy(b0 + b1 * -2.6), yB = sy(b0 + b1 * 2.6);
      if (go()) gsap.to(fit, { attr: { y1: yA, y2: yB }, opacity: 1, duration: 1.1, delay: 0.25, ease: 'expo.inOut' }); else { fit.setAttribute('y1', yA); fit.setAttribute('y2', yB); fit.style.opacity = 1; }
      fade([curve, band, fc, tsl, half, cut], false);
      svg.setAttribute('aria-label', tr(`Regressão linear: ${s.n}, r = ${f2(r)}`, `Linear regression: ${s.n}, r = ${f2(r)}`));
    }
    function logistic() {
      const tb0 = (Math.random() - 0.5) * 0.8, tb1 = 1.6 + Math.random() * 1.6;
      const ys = xs.map(x => (Math.random() < 1 / (1 + Math.exp(-(tb0 + tb1 * x))) ? 1 : 0));
      let b0 = 0, b1 = 0; // Newton-Raphson (IRLS) em 1 variável
      for (let it = 0; it < 25; it++) {
        let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0;
        xs.forEach((x, j) => { const p = 1 / (1 + Math.exp(-(b0 + b1 * x))), w = p * (1 - p) + 1e-9, e = ys[j] - p; g0 += e; g1 += e * x; h00 += w; h01 += w * x; h11 += w * x * x; });
        const det = h00 * h11 - h01 * h01; if (Math.abs(det) < 1e-9) break;
        b0 += (h11 * g0 - h01 * g1) / det; b1 += (h00 * g1 - h01 * g0) / det;
        b1 = Math.max(-12, Math.min(12, b1)); b0 = Math.max(-12, Math.min(12, b0));
      }
      const sy = p => B - 14 - (B - T - 28) * p;
      const prob = x => 1 / (1 + Math.exp(-(b0 + b1 * x)));
      let acc = 0; xs.forEach((x, j) => { if ((prob(x) >= 0.5 ? 1 : 0) === ys[j]) acc++; });
      q('.ch-n').textContent = tr('Regressão logística · classe 0 ou 1', 'Logistic regression · class 0 or 1'); q('.ch-r').textContent = tr(`Acurácia = ${f2(acc / n * 100, 0)}% · corte 0,5`, `Accuracy = ${f2(acc / n * 100, 0)}% · cutoff 0.5`);
      q('.ch-fx').textContent = `P(y=1) = 1 / (1 + e^−(${f2(b0)} ${b1 < 0 ? '−' : '+'} ${f2(Math.abs(b1))}x))`; q('.ch-mv').textContent = tr(`n = ${n} · máxima verossimilhança`, `n = ${n} · maximum likelihood`);
      moveDots(xs.map((x, j) => [sx(x), sy(ys[j]) + (Math.random() - 0.5) * 12]));
      P.forEach((c, j) => c.classList.toggle('o', (prob(xs[j]) >= 0.5 ? 1 : 0) !== ys[j]));
      moveRes(null);
      let d = ''; for (let k = 0; k <= 80; k++) { const x = -2.6 + 5.2 * k / 80; d += (k ? 'L' : 'M') + sx(x).toFixed(1) + ' ' + sy(prob(x)).toFixed(1); }
      curve.setAttribute('d', d);
      half.setAttribute('y1', sy(0.5)); half.setAttribute('y2', sy(0.5));
      const xc = -b0 / b1; cut.setAttribute('x1', sx(xc)); cut.setAttribute('x2', sx(xc));
      if (go()) { const Lc = curve.getTotalLength(); gsap.fromTo(curve, { strokeDasharray: Lc, strokeDashoffset: Lc, opacity: 1 }, { strokeDashoffset: 0, duration: 1.4, delay: 0.4, ease: 'power2.inOut' }); gsap.to(fit, { opacity: 0, duration: 0.4 }); } else { curve.style.opacity = 1; fit.style.opacity = 0; }
      fade([half, cut], true); fade([band, fc, tsl], false);
      svg.setAttribute('aria-label', tr(`Regressão logística com acurácia de ${Math.round(acc / n * 100)}%`, `Logistic regression with ${Math.round(acc / n * 100)}% accuracy`));
    }
    function series() {
      const m = 58, h = 12, per = 12, tot = m + h, a0 = -1.4, trd = 0.034 + Math.random() * 0.02, amp = 0.55 + Math.random() * 0.3;
      let e = 0; const ys = [];
      for (let t = 0; t < m; t++) { e = 0.55 * e + 0.22 * randn(); ys.push(a0 + trd * t + amp * Math.sin(2 * Math.PI * t / per) + e); }
      // ajuste: tendência linear + média sazonal dos resíduos
      const mt = (m - 1) / 2, my = ys.reduce((p, c) => p + c) / m; let sty = 0, stt = 0; ys.forEach((y, t) => { sty += (t - mt) * (y - my); stt += (t - mt) ** 2; });
      const b = sty / stt, a = my - b * mt, S = Array(per).fill(0), C = Array(per).fill(0);
      ys.forEach((y, t) => { S[t % per] += y - (a + b * t); C[t % per]++; });
      const sea = S.map((v, k) => v / C[k]), fitv = t => a + b * t + sea[t % per];
      let sse = 0; ys.forEach((y, t) => (sse += (y - fitv(t)) ** 2)); const sd = Math.sqrt(sse / (m - per - 2));
      const tx = t => L + (R - L) * t / (tot - 1), sy = y => B - (B - T) * (y + 3) / 6;
      const pts = xs.map((_, j) => (j < m ? [tx(j), sy(ys[j])] : [tx(m - 1), sy(ys[m - 1])]));
      moveDots(pts, xs.map((_, j) => (j < m ? 2.4 : 0)));
      P.forEach(c => c.classList.remove('o'));
      moveRes(null);
      let dl = ''; ys.forEach((y, t) => (dl += (t ? 'L' : 'M') + tx(t).toFixed(1) + ' ' + sy(y).toFixed(1))); tsl.setAttribute('d', dl);
      let df = `M${tx(m - 1).toFixed(1)} ${sy(ys[m - 1]).toFixed(1)}`, up = '', lo = '';
      for (let t = m; t < tot; t++) { const f = fitv(t), w = 1.96 * sd * Math.sqrt(1 + (t - m + 1) / per); df += `L${tx(t).toFixed(1)} ${sy(f).toFixed(1)}`; up += `${t === m ? 'M' : 'L'}${tx(t).toFixed(1)} ${sy(f + w).toFixed(1)}`; lo = `L${tx(t).toFixed(1)} ${sy(f - w).toFixed(1)}` + lo; }
      fc.setAttribute('d', df); band.setAttribute('d', up + lo + 'Z');
      q('.ch-n').textContent = tr('Série temporal · tendência + sazonalidade', 'Time series · trend + seasonality'); q('.ch-r').textContent = tr(`Previsão h = ${h} · IC 95%`, `Forecast h = ${h} · 95% CI`);
      q('.ch-fx').textContent = `ŷₜ = ${f2(a)} + ${f2(b, 3)}t + sₜ`; q('.ch-mv').textContent = tr(`${m} observações · período ${per}`, `${m} observations · period ${per}`);
      if (go()) { gsap.to(fit, { opacity: 0, duration: 0.4 }); gsap.to(curve, { opacity: 0, duration: 0.4 }); const Lt = tsl.getTotalLength(); gsap.fromTo(tsl, { strokeDasharray: Lt, strokeDashoffset: Lt, opacity: 1 }, { strokeDashoffset: 0, duration: 1.6, delay: 0.3, ease: 'power2.inOut' }); } else { fit.style.opacity = 0; curve.style.opacity = 0; tsl.style.opacity = 1; }
      fade([band, fc], true); fade([half, cut], false);
      svg.setAttribute('aria-label', tr('Série temporal com tendência, sazonalidade e previsão de 12 períodos', 'Time series with trend, seasonality and a 12-period forecast'));
    }
    function show(k) {
      mode = k; [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === k));
      [linear, logistic, series][k]();
    }
    const restart = () => { clearInterval(timer); if (!RM) timer = setInterval(() => show((mode + 1) % MODES.length), opt.every || 5200); };
    [fit, curve, band, fc, tsl, half, cut].forEach(e => (e.style.opacity = 0));
    show(opt.start || 0); restart();
    el.addEventListener("click", () => { show(mode); restart(); });
    return () => clearInterval(timer);
  };
})();
