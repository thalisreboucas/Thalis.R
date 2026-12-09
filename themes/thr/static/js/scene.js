/* thr · cena WebGL persistente: uma nuvem de pontos que muda de forma a cada seção. */
(function () {
  const canvas = document.getElementById('gl');
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = window.innerWidth < 900 ? 9000 : 15000;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x080808, 1);
  const PR = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(PR);

  const scene = new THREE.Scene();
  const FOV = 40;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  // gerador determinístico, para cada forma sair sempre igual
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  const SHAPES = {
    galaxy(r) {
      const a = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        let x, y, z;
        if (i < N * 0.14) { // núcleo
          const s = 0.42; x = gauss(r) * s; y = gauss(r) * s * 0.55; z = gauss(r) * s;
        } else {
          const arm = i % 3, rad = Math.pow(r(), 1.5) * 3.6 + 0.25;
          const ang = arm * (2 * Math.PI / 3) + rad * 1.55 + gauss(r) * (0.32 / (0.6 + rad * 0.4));
          x = Math.cos(ang) * rad + gauss(r) * 0.06; z = Math.sin(ang) * rad + gauss(r) * 0.06;
          y = gauss(r) * 0.09 * (1.4 - rad / 4);
        }
        a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z;
      }
      return a;
    },
    gauss(r) {
      const a = new Float32Array(N * 3);
      const f = (x, z) => 2.1 * Math.exp(-((x - 0.3) ** 2 + (z + 0.2) ** 2) / 0.85) + 1.0 * Math.exp(-((x + 1.7) ** 2 + (z - 0.9) ** 2) / 0.55) + 0.65 * Math.exp(-((x - 2.0) ** 2 + (z - 1.3) ** 2) / 0.4) + 0.12 * Math.sin(x * 3.1) * Math.cos(z * 2.7);
      const cols = Math.round(Math.sqrt(N * 1.2)), rows = Math.ceil(N / cols);
      for (let i = 0; i < N; i++) {
        const cx = i % cols, cz = Math.floor(i / cols);
        const x = (cx / (cols - 1) - 0.5) * 7.4 + (r() - 0.5) * 0.03;
        const z = (cz / (rows - 1) - 0.5) * 5.2 + (r() - 0.5) * 0.03;
        a[i * 3] = x; a[i * 3 + 1] = f(x, z) - 1.0 + gauss(r) * 0.015; a[i * 3 + 2] = z;
      }
      return a;
    },
    candles(r) {
      const a = new Float32Array(N * 3);
      const C = 34, cs = []; let p = 0;
      for (let k = 0; k < C; k++) {
        const o = p, c = p + gauss(r) * 0.55 + (k < 12 ? 0.18 : k < 20 ? -0.12 : 0.1);
        const h = Math.max(o, c) + r() * 0.35, l = Math.min(o, c) - r() * 0.35;
        cs.push({ o, c, h, l }); p = c;
      }
      let mn = Infinity, mx = -Infinity; cs.forEach(q => { mn = Math.min(mn, q.l); mx = Math.max(mx, q.h); });
      const sy = v => ((v - mn) / (mx - mn) - 0.5) * 4.6;
      for (let i = 0; i < N; i++) {
        const k = i % C, q = cs[k], x = (k / (C - 1) - 0.5) * 7.2;
        const t = r(); let px, py, pz;
        if (t < 0.72) { px = x + (r() - 0.5) * 0.12; py = sy(Math.min(q.o, q.c) + r() * Math.abs(q.c - q.o)); pz = (r() - 0.5) * 0.12; }
        else if (t < 0.86) { px = x + gauss(r) * 0.006; py = sy(q.l + r() * (q.h - q.l)); pz = gauss(r) * 0.006; }
        else { px = (r() - 0.5) * 7.6; py = (r() - 0.5) * 5; pz = (r() - 0.5) * 1.6; }
        a[i * 3] = px; a[i * 3 + 1] = py; a[i * 3 + 2] = pz;
      }
      return a;
    },
    lorenz() {
      const a = new Float32Array(N * 3);
      let x = 0.1, y = 0, z = 0; const s = 10, R = 28, b = 8 / 3, dt = 0.0032;
      for (let i = 0; i < 600; i++) { const dx = s * (y - x), dy = x * (R - z) - y, dz = x * y - b * z; x += dx * dt; y += dy * dt; z += dz * dt; }
      for (let i = 0; i < N; i++) {
        for (let k = 0; k < 1; k++) { const dx = s * (y - x), dy = x * (R - z) - y, dz = x * y - b * z; x += dx * dt; y += dy * dt; z += dz * dt; }
        a[i * 3] = x * 0.13; a[i * 3 + 1] = (z - 24) * 0.13; a[i * 3 + 2] = y * 0.13;
      }
      return a;
    },
    helix(r) {
      const a = new Float32Array(N * 3);
      const marks = [-3.1, -1.3, -0.2, 1.4, 3.0];
      for (let i = 0; i < N; i++) {
        const t = r(); let x, y, z;
        if (t < 0.7) { const u = r(), s = (i % 2) * Math.PI; x = (u - 0.5) * 7.4; const an = x * 2.1 + s; y = Math.cos(an) * 0.8 + gauss(r) * 0.03; z = Math.sin(an) * 0.8 + gauss(r) * 0.03; }
        else if (t < 0.8) { const k = Math.floor(r() * 46), xx = (k / 45 - 0.5) * 7.4, an = xx * 2.1, w = r() * 2 - 1; x = xx; y = Math.cos(an) * 0.8 * w; z = Math.sin(an) * 0.8 * w; }
        else { const m = marks[Math.floor(r() * 5)], an = r() * Math.PI * 2, rr = 1.35 + gauss(r) * 0.03; x = m + gauss(r) * 0.01; y = Math.cos(an) * rr; z = Math.sin(an) * rr; }
        a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z;
      }
      return a;
    },
    network(r) {
      const a = new Float32Array(N * 3), R = 2.7, ga = Math.PI * (3 - Math.sqrt(5));
      const n1 = Math.floor(N * 0.5), n2 = Math.floor(N * 0.72);
      for (let i = 0; i < N; i++) {
        let x, y, z;
        if (i < n1) { const yy = 1 - (i / (n1 - 1)) * 2, rr = Math.sqrt(1 - yy * yy), th = ga * i, j = 1 + gauss(r) * 0.012; x = Math.cos(th) * rr * R * j; y = yy * R * j; z = Math.sin(th) * rr * R * j; }
        else if (i < n2) { const u = Math.cbrt(r()) * R * 0.98, th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1); x = u * Math.sin(ph) * Math.cos(th); y = u * Math.cos(ph); z = u * Math.sin(ph) * Math.sin(th); }
        else { const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), t = r(); x = t * R * Math.sin(ph) * Math.cos(th); y = t * R * Math.cos(ph); z = t * R * Math.sin(ph) * Math.sin(th); }
        a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z;
      }
      return a;
    },
    brain(r) {
      // cérebro de pontinhos: dois hemisférios com giros (sulcos vazios), cerebelo e tronco
      const a = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const t = r(); let x, y, z;
        if (t < 0.84) {
          let ex, ey, ez, g, tries = 0;
          do { const u = r() * 2 - 1, th = r() * Math.PI * 2, rr = Math.sqrt(1 - u * u); ex = rr * Math.cos(th); ey = u; ez = rr * Math.sin(th);
            g = Math.sin(7.5 * ey + 2.2 * Math.sin(4.5 * ez + 1.3 * ex)) * Math.cos(5.5 * ez + 1.8 * Math.sin(3.5 * ey)); tries++; } while (g < -0.15 && tries < 12);
          const side = ex >= 0 ? 1 : -1, bump = 1 + 0.06 * g;
          const sh = 0.9 + 0.1 * r();
          x = (Math.abs(ex) * 1.08 * bump * sh + 0.09) * side; y = ey * 1.45 * bump * sh; z = ez * 2.25 * bump * sh;
          if (y < 0) y *= 0.72; // base mais achatada
          if (ez > 0.2 && y < -0.2) y -= 0.25 * (ez - 0.2); // lobo temporal
        } else if (t < 0.95) {
          const u = r() * 2 - 1, th = r() * Math.PI * 2, rr = Math.sqrt(1 - u * u), f = 1 + 0.06 * Math.sin(34 * u);
          x = rr * Math.cos(th) * 1.25 * f; y = u * 0.5 * f - 1.0; z = rr * Math.sin(th) * 0.75 * f - 1.75;
        } else {
          const h = r(), an = r() * Math.PI * 2, rr = 0.3 * (1 - h * 0.3) * Math.sqrt(r());
          x = Math.cos(an) * rr; y = -0.9 - h * 1.5; z = Math.sin(an) * rr - 0.85 + h * 0.15;
        }
        a[i * 3] = x; a[i * 3 + 1] = y + 0.4; a[i * 3 + 2] = z;
      }
      return a;
    },
    blackhole(r) {
      // buraco negro: disco de acreção em espiral, anel de fótons e sombra vazia no centro
      const a = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const t = r(); let x, y, z;
        if (t < 0.7) {
          const rr = 1.25 + Math.pow(r(), 1.8) * 2.6, arm = Math.floor(r() * 3), an = arm * 2.094 + Math.log(rr) * 3.2 + gauss(r) * (0.35 + rr * 0.06);
          x = Math.cos(an) * rr; z = Math.sin(an) * rr; y = gauss(r) * 0.025 * rr;
        } else if (t < 0.88) {
          const an = r() * Math.PI * 2, rr = 1.12 + gauss(r) * 0.03;
          x = Math.cos(an) * rr; y = Math.sin(an) * rr; z = gauss(r) * 0.02; // anel de fótons (visto de frente)
        } else if (t < 0.96) {
          const an = r() * Math.PI, rr = 1.35 + r() * 0.9; // disco lenteado por cima da sombra
          x = Math.cos(an) * rr; y = Math.sin(an) * rr * 0.55 + 0.05; z = -0.4;
        } else {
          const h = (r() - 0.5) * 7, w = gauss(r) * 0.04 * (1 + Math.abs(h) * 0.25);
          x = w; y = h; z = gauss(r) * 0.04; // jatos polares finos
        }
        a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z;
      }
      return a;
    },
    sphere(r) {
      const a = new Float32Array(N * 3), R = 2.5, ga = Math.PI * (3 - Math.sqrt(5));
      const n1 = Math.floor(N * 0.62), n2 = Math.floor(N * 0.18);
      for (let i = 0; i < N; i++) {
        let x, y, z;
        if (i < n1) { const yy = 1 - (i / (n1 - 1)) * 2, rr = Math.sqrt(1 - yy * yy), th = ga * i; x = Math.cos(th) * rr * R; y = yy * R; z = Math.sin(th) * rr * R; }
        else if (i < n1 + n2) { const lat = (Math.floor(r() * 9) - 4) * 0.3, lon = r() * Math.PI * 2; x = Math.cos(lat) * Math.cos(lon) * R * 1.002; y = Math.sin(lat) * R; z = Math.cos(lat) * Math.sin(lon) * R * 1.002; }
        else { const an = r() * Math.PI * 2, rr = 3.5 + gauss(r) * 0.05; x = Math.cos(an) * rr; y = gauss(r) * 0.02; z = Math.sin(an) * rr; const tl = 0.35, yy = y * Math.cos(tl) - z * Math.sin(tl); z = y * Math.sin(tl) + z * Math.cos(tl); y = yy; }
        a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z;
      }
      return a;
    }
  };

  // faíscas (brasa): poucos pontos, sempre nos "números que importam"
  const SPARK = {
    galaxy: i => i < 6,
    gauss: () => false,
    candles: () => false,
    lorenz: () => false,
    helix: () => false,
    sphere: () => false,
    brain: () => false,
    blackhole: () => false
  };
  const SPARK_POS = {
    blackhole: [[1.12, 0, 0], [-1.12, 0, 0], [0, 1.12, 0]],
    gauss: [[0.3, 1.12, -0.2]],
    candles: null,
    sphere: (() => { const R = 2.5, la = -3.73 * Math.PI / 180, lo = (-38.52 + 90) * Math.PI / 180; return [[Math.cos(la) * Math.cos(lo) * R, Math.sin(la) * R, Math.cos(la) * Math.sin(lo) * R]]; })(),
  };

  const cache = {};
  function getShape(name) {
    if (!cache[name]) {
      const arr = SHAPES[name](rng(name.length * 7919 + 13));
      if (name === 'candles') { // marca as duas máximas, como no gráfico de referência
        let best = [-1, -1], bv = [-Infinity, -Infinity];
        for (let i = 0; i < N; i++) { const y = arr[i * 3 + 1]; if (Math.abs(arr[i * 3 + 2]) < 0.07 && y > bv[0]) { bv[1] = bv[0]; best[1] = best[0]; bv[0] = y; best[0] = i; } }
        SPARK_POS.candles = [[arr[best[0] * 3], arr[best[0] * 3 + 1] + 0.18, 0]];
      }
      cache[name] = arr;
    }
    return cache[name];
  }

  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3), from = new Float32Array(N * 3);
  const rnd = new Float32Array(N), spark = new Float32Array(N);
  const rr = rng(42);
  for (let i = 0; i < N; i++) rnd[i] = rr();
  for (let i = 0; i < 40; i++) spark[i] = 1; // os 40 primeiros pontos podem virar faísca
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
  geo.setAttribute('aSpark', new THREE.BufferAttribute(spark, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uSize: { value: 2.6 }, uPR: { value: PR }, uSparkOn: { value: 1 }, uCamZ: { value: 11 } },
    vertexShader: `
      attribute float aRand; attribute float aSpark;
      uniform float uTime; uniform float uSize; uniform float uPR; uniform float uSparkOn; uniform float uCamZ;
      varying float vA; varying float vS;
      void main(){
        vec3 p = position;
        p += 0.022 * vec3(sin(uTime*.7 + aRand*40.), cos(uTime*.6 + aRand*31.), sin(uTime*.5 + aRand*23.));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float s = aSpark * uSparkOn;
        gl_PointSize = uSize * uPR * (0.55 + aRand*0.9 + step(.9, s)*3.2) * (uCamZ / -mv.z);
        vA = clamp(1.3 - (-mv.z - uCamZ + 2.) / 6., .3, 1.) * (.65 + .35*sin(uTime*1.3 + aRand*70.));
        vS = step(.01, s);
      }`,
    fragmentShader: `
      varying float vA; varying float vS;
      void main(){
        float d = length(gl_PointCoord - .5);
        if (d > .5) discard;
        float a = smoothstep(.5, .05, d);
        vec3 c = mix(vec3(.949,.949,.941), vec3(.824,.396,.184), vS);
        gl_FragColor = vec4(c, a * vA * mix(.95, 1.5, vS));
      }`
  });
  const pts = new THREE.Points(geo, mat);
  const group = new THREE.Group(); group.add(pts); scene.add(group);

  // rede de conexões (só aparece na esfera em rede)
  const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  let lines = null;
  function buildLines() {
    const t = getShape('network'), r = rng(7), L = [], C = [];
    const W = [0.95, 0.95, 0.94], Rd = [0.82, 0.4, 0.18];
    const push = (i, j) => { L.push(t[i*3], t[i*3+1], t[i*3+2], t[j*3], t[j*3+1], t[j*3+2]); const red = inRed(t[i*3], t[i*3+1], t[i*3+2]) || inRed(t[j*3], t[j*3+1], t[j*3+2]); const c = red ? Rd : W; C.push(...c, ...c); };
    const n1 = Math.floor(N * 0.5);
    for (let k = 0; k < 420; k++) { const i = Math.floor(r() * n1); L.push(0, 0, 0, t[i*3], t[i*3+1], t[i*3+2]); const c = inRed(t[i*3], t[i*3+1], t[i*3+2]) ? Rd : W; C.push(...c, ...c); }
    for (let k = 0; k < 1400; k++) { const i = Math.floor(r() * n1), j = Math.min(n1 - 1, i + 1 + Math.floor(r() * 60)); push(i, j); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    lines = new THREE.LineSegments(g, lineMat); group.add(lines);
  }

  // pose por forma: inclinação, giro automático, escala
  const POSE = {
    galaxy: { rx: 0.95, rz: -0.25, spin: 0.06, scale: 1 },
    network: { rx: 0.15, rz: 0.1, spin: 0.07, scale: 1 },
    gauss: { rx: 0.42, rz: 0, spin: 0.05, scale: 1.05 },
    candles: { rx: 0.05, rz: 0, spin: 0.0, scale: 1.05 },
    lorenz: { rx: 0.1, rz: 0, spin: 0.12, scale: 1.05 },
    helix: { rx: 0.25, rz: 0.12, spin: 0.0, scale: 1 },
    sphere: { rx: 0.2, rz: 0.05, spin: 0.1, scale: 1 },
    brain: { rx: 0.38, rz: 0.08, spin: 0.18, scale: 1.08 },
    blackhole: { rx: 0.32, rz: -0.18, spin: 0.0, scale: 1 }
  };
  const S = { p: 1, rx: 0.95, rz: -0.25, spin: 0.06, scale: 1, cx: 0, cy: 0, fit: 420, shape: null, target: null, sparkIdx: [] };

  const inRed = (x, y, z) => x + 0.55 * z - 0.8 * y > 2.85;
  function placeSparks(name) {
    // coloca os 40 pontos-faísca no lugar certo da forma de destino (ou esconde dentro da massa)
    const tgt = S.target; const sp = SPARK_POS[name];
    spark.fill(0);
    if (name === 'network') for (let i = 40; i < N; i++) if (inRed(tgt[i * 3], tgt[i * 3 + 1], tgt[i * 3 + 2])) spark[i] = 0.5;
    for (let i = 0; i < 40; i++) {
      if (name === 'galaxy' && i < 6) continue; // núcleo da galáxia já recebe as faíscas
      if (sp && i < 14) { const q = sp[i % sp.length]; tgt[i * 3] = q[0] + (Math.random() - .5) * 0.06; tgt[i * 3 + 1] = q[1] + (Math.random() - .5) * 0.06; tgt[i * 3 + 2] = q[2] + (Math.random() - .5) * 0.06; spark[i] = 1; }
      else spark[i] = 0;
    }
    if (name === 'galaxy') for (let i = 0; i < 6; i++) spark[i] = 1;
    geo.attributes.aSpark.needsUpdate = true;
  }

  function morph(name) {
    if (S.shape === name) return;
    const first = !S.shape;
    S.shape = name; from.set(pos);
    S.target = new Float32Array(getShape(name));
    placeSparks(name);
    const P = POSE[name];
    if (name === 'network' && !lines) buildLines();
    gsap.to(lineMat, { opacity: name === 'network' ? 0.16 : 0, duration: RM ? 0 : name === 'network' ? 1.2 : 0.4, delay: RM || first ? 0 : name === 'network' ? 1.6 : 0 });
    if (first || RM) { pos.set(S.target); geo.attributes.position.needsUpdate = true; S.p = 1; Object.assign(S, { rx: P.rx, rz: P.rz, spin: P.spin, scale: P.scale }); return; }
    S.p = 0;
    gsap.to(S, { p: 1, duration: 2.2, ease: 'expo.inOut' });
    gsap.to(S, { rx: P.rx, rz: P.rz, spin: P.spin, scale: P.scale, duration: 2.2, ease: 'expo.inOut' });
  }

  // enquadra a forma dentro do retângulo do viewport (tile transparente)
  function focus(rect, instant) {
    const W = window.innerWidth, H = window.innerHeight;
    const cx = rect ? rect.left + rect.width / 2 : W / 2, cy = rect ? rect.top + rect.height / 2 : H / 2;
    const fit = rect ? Math.min(rect.width, rect.height * 1.25) : Math.min(W, H);
    const d = instant || RM ? 0 : 1.6;
    gsap.to(S, { cx: cx - W / 2, cy: cy - H / 2, fit, duration: d, ease: 'expo.inOut' });
  }

  function resize() {
    const W = window.innerWidth, H = window.innerHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize); resize();

  // mouse: parallax leve + arrastar para girar
  const M = { x: 0, y: 0, tx: 0, ty: 0, drag: false, lx: 0, rot: 0, vrot: 0 };
  window.addEventListener('pointermove', e => {
    M.tx = (e.clientX / window.innerWidth - 0.5); M.ty = (e.clientY / window.innerHeight - 0.5);
    if (M.drag) { M.vrot = (e.clientX - M.lx) * 0.006; M.lx = e.clientX; }
  });
  window.addEventListener('pointerdown', e => { if (e.target.closest('.vp') && !e.target.closest('a,button')) { M.drag = true; M.lx = e.clientX; } });
  window.addEventListener('pointerup', () => { M.drag = false; });

  const clock = new THREE.Clock(); let fpsT = 0, fpsN = 0; const fpsEl = document.getElementById('fps');
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    mat.uniforms.uTime.value = RM ? 0 : t;
    if (S.p < 1 && S.target) {
      const tg = S.target;
      for (let i = 0; i < N; i++) {
        let k = (S.p * 1.45 - rnd[i] * 0.45); k = k < 0 ? 0 : k > 1 ? 1 : k; k = k * k * (3 - 2 * k);
        const j = i * 3;
        pos[j] = from[j] + (tg[j] - from[j]) * k; pos[j + 1] = from[j + 1] + (tg[j + 1] - from[j + 1]) * k; pos[j + 2] = from[j + 2] + (tg[j + 2] - from[j + 2]) * k;
      }
      geo.attributes.position.needsUpdate = true;
    } else if (S.target && S._done !== S.shape) { pos.set(S.target); geo.attributes.position.needsUpdate = true; S._done = S.shape; }
    M.x += (M.tx - M.x) * 0.05; M.y += (M.ty - M.y) * 0.05;
    M.rot += M.vrot; M.vrot *= 0.93;
    if (!RM) M.rot += S.spin * dt;
    group.rotation.set(S.rx + M.y * 0.25, M.rot + M.x * 0.45, S.rz);
    group.scale.setScalar(S.scale);
    // distância da câmera para a forma (raio ~3.8) ocupar o viewport
    const W = window.innerWidth, H = window.innerHeight;
    const z = 3.9 * H / (S.fit * Math.tan(FOV * Math.PI / 360));
    camera.position.z = Math.max(6, Math.min(40, z)); mat.uniforms.uCamZ.value = camera.position.z;
    camera.setViewOffset(W, H, -S.cx, -S.cy, W, H);
    renderer.render(scene, camera);
    fpsN++; fpsT += dt; if (fpsT > 0.5) { if (fpsEl) fpsEl.textContent = Math.round(fpsN / fpsT); fpsN = 0; fpsT = 0; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.SCENE = { morph, focus, N };
})();
