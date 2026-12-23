/* thr · páginas internas: menu, logo, cursor, Lenis, revelação, relevo, filtros e rosca */
{
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = s => (RM ? 0 : s);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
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

  /* menu */
  const menu = $('#menu'), mbtn = $('#menuBtn'); let mOpen = false;
  function setMenu(open) {
    if (open === mOpen) return; mOpen = open; mbtn.setAttribute('aria-expanded', open);
    const bars = mbtn.querySelectorAll('rect');
    if (open) {
      menu.hidden = false;
      gsap.fromTo('#menu .mbg', { opacity: 0 }, { opacity: 1, duration: D(0.4) });
      gsap.fromTo('#menu .mpanel', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: D(0.6), ease: 'expo.out' });
      gsap.fromTo('#menu .mlist a', { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: D(0.5), stagger: D(0.05), delay: D(0.15), ease: 'power3.out' });
      gsap.to(bars[0], { attr: { x: 1, y: 8, width: 26 }, rotation: 45, svgOrigin: '14 9', duration: D(0.3) });
      gsap.to(bars[1], { opacity: 0, duration: D(0.2) });
      gsap.to(bars[2], { attr: { x: 1, y: 8, width: 26 }, rotation: -45, svgOrigin: '14 9', duration: D(0.3) });
    } else {
      gsap.to('#menu .mpanel', { clipPath: 'inset(0 0 100% 0)', duration: D(0.4), ease: 'expo.in' });
      gsap.to('#menu .mbg', { opacity: 0, duration: D(0.4), onComplete: () => (menu.hidden = true) });
      gsap.to(bars[0], { attr: { x: 6, y: 0, width: 22 }, rotation: 0, svgOrigin: '14 9', duration: D(0.3) });
      gsap.to(bars[1], { opacity: 1, duration: D(0.3) });
      gsap.to(bars[2], { attr: { x: 10, y: 16, width: 18 }, rotation: 0, svgOrigin: '14 9', duration: D(0.3) });
    }
  }
  if (mbtn && menu) {
    mbtn.addEventListener('click', () => setMenu(!mOpen));
    menu.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }

  /* letras embaralhando nos itens do menu */
  if (window.thrMenuFx) thrMenuFx($('#menu .mlist'));

  /* gráficos: distribuições e dispersão */
  $$('[data-chart=dist]').forEach(el => window.thrDist && thrDist(el));
  $$('[data-chart=scatter]').forEach(el => window.thrScatter && thrScatter(el));

  /* logo: alterna entre símbolo e thr */
  { const lg = $('[data-lg]');
    if (lg) { const a = lg.querySelector('.lg1'), b = lg.querySelector('.lg2');
      gsap.set([a, b], { xPercent: -50, yPercent: -50 }); gsap.set(b, { yPercent: 120, opacity: 0 });
      if (!RM) gsap.timeline({ repeat: -1, repeatDelay: 2.6, delay: 3 })
        .to(a, { yPercent: -170, opacity: 0, duration: 0.6, ease: 'expo.in' })
        .fromTo(b, { yPercent: 120, opacity: 0 }, { yPercent: -50, opacity: 1, duration: 0.8, ease: 'expo.out' })
        .to(b, { yPercent: -170, opacity: 0, duration: 0.6, ease: 'expo.in', delay: 2.6 })
        .fromTo(a, { yPercent: 120, opacity: 0, rotate: -90 }, { yPercent: -50, opacity: 1, rotate: 0, duration: 0.8, ease: 'expo.out' }); } }

  /* cursor */
  const cur = $('.cur');
  if (cur && window.matchMedia('(pointer: fine)').matches && !RM) {
    const qx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
    window.addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); cur.style.opacity = 1; });
    document.addEventListener('pointerover', e => { const h = e.target.closest('a,button,input'); gsap.to(cur, { scale: h ? 2 : 1, rotate: h ? 45 : 0, duration: 0.3 }); });
  }

  /* Lenis + progresso */
  let lenis = null;
  if (!RM && window.Lenis && window.matchMedia('(pointer: fine)').matches) { lenis = new Lenis({ lerp: 0.1 }); const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  const pct = $('#pgpct');
  const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; if (pct) pct.textContent = Math.round(h > 0 ? (scrollY / h) * 100 : 0) + '%'; };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const toTop = () => (lenis ? lenis.scrollTo(0, { duration: 1.4 }) : scrollTo({ top: 0, behavior: 'smooth' }));
  $$('#toTop,[data-top]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); toTop(); }));

  /* relevo */
  $$('[data-topo]').forEach(cv => topo(cv, { lo: 'rgba(242,242,240,.1)', hi: 'rgba(242,242,240,.26)', scale: 0.0055 }));

  /* entrada do título */
  gsap.from('.ph-in > *', { y: 40, opacity: 0, duration: D(0.9), stagger: D(0.08), ease: 'expo.out', delay: 0.1 });

  /* revelação ao rolar */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    gsap.fromTo(e.target, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: D(0.8), ease: 'expo.out' });
    $$('[data-donut]', e.target).forEach(d => { if (!d.dataset.done && window.thrDonut) { d.dataset.done = 1; thrDonut(d); } });
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-rv]').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) { $$('[data-donut]', el).forEach(d => { d.dataset.done = 1; window.thrDonut && thrDonut(d); }); } else { gsap.set(el, { opacity: 0 }); io.observe(el); } });
  $$('[data-donut]').forEach(d => { if (!d.dataset.done && !d.closest('[data-rv]') && window.thrDonut) { d.dataset.done = 1; thrDonut(d); } });

  /* filtro do blog */
  const bar = $('[data-filter]');
  if (bar) {
    const cards = $$('.pcard[data-tags]'), cnt = $('[data-count]', bar);
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-f]'); if (!b) return;
      $$('[data-f]', bar).forEach(x => x.setAttribute('aria-pressed', x === b));
      const f = b.dataset.f; let n = 0;
      cards.forEach(c => { const on = f === '*' || (c.dataset.tags || '').includes('|' + f + '|'); c.hidden = !on; if (on) { n++; gsap.fromTo(c, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: D(0.5), ease: 'expo.out' }); } });
      if (cnt) cnt.textContent = n;
    });
  }

  /* código: rótulo de linguagem + realce */
  $$('.prose pre').forEach(pre => {
    const code = pre.querySelector('code') || pre;
    let lang = (pre.className.match(/\b(r|python|py|bash|sql|js|javascript|yaml|json)\b/i) || code.className.match(/language-(\w+)/) || [])[1];
    if (lang) { lang = lang.toLowerCase() === 'py' ? 'python' : lang.toLowerCase(); pre.dataset.lang = lang; code.classList.add('language-' + lang); }
    if (window.hljs && lang && pre.className) { try { hljs.highlightElement(code); } catch (e) {} }
  });
}
