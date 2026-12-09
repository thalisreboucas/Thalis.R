/* thr · efeitos de tela (adaptados do Zonar e do Solonick) */
(() => {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = s => (RM ? 0 : s);
  const pad = n => String(n).padStart(2, '0');

  /* 4 · nome da página no topo: o antigo sobe e some, o novo entra de baixo */
  window.thrTagSwap = (tag, txt) => {
    if (!tag) return;
    if (!tag.querySelector('.tw')) { tag.innerHTML = `<span class="tw"><span class="tt">${tag.textContent}</span></span>`; }
    const w = tag.querySelector('.tw'), old = w.querySelector('.tt');
    if (old && old.textContent === txt) return;
    const nu = document.createElement('span'); nu.className = 'tt'; nu.textContent = txt; w.appendChild(nu);
    if (!window.gsap || RM) { if (old) old.remove(); return; }
    if (old) gsap.to(old, { yPercent: -120, opacity: 0, duration: 0.5, ease: 'expo.in', onComplete: () => old.remove() });
    gsap.fromTo(nu, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, delay: 0.35, ease: 'expo.out' });
  };

  /* 5 · anel girando no centro enquanto a próxima página entra */
  const ring = document.createElement('div'); ring.className = 'pv-ring'; ring.innerHTML = '<i></i>';
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(ring));
  document.addEventListener('thr:go', () => {
    if (!window.gsap) return;
    gsap.killTweensOf(ring);
    gsap.timeline().fromTo(ring, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: D(0.25) }).to(ring, { opacity: 0, scale: 0.6, duration: D(0.3), delay: D(0.55) });
  });

  /* 8, 9, 10 · tela inicial: número vazado, palavra cortada, ponto na linha */
  const lastWord = t => t.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).pop().replace(/[^\wÀ-ú]/g, '');
  document.addEventListener('thr:slide', e => {
    const { i, n, next, s, el } = e.detail; const bg = el.querySelector('.hz-bg');
    let big = el.querySelector('.pv-big'), cut = el.querySelector('.pv-cut');
    if (!big) {
      big = document.createElement('div'); big.className = 'pv-big an'; el.appendChild(big);
      cut = document.createElement('div'); cut.className = 'pv-cut an'; el.appendChild(cut);
    }
    const sw = (node, html, dy) => {
      if (!window.gsap || RM) { node.innerHTML = html; return; }
      gsap.to(node, { yPercent: -dy, opacity: 0, duration: 0.45, ease: 'expo.in', onComplete: () => { node.innerHTML = html; gsap.fromTo(node, { yPercent: dy, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.out' }); } });
    };
    sw(big, pad(i + 1), 30);
    sw(cut, lastWord(s.t), 20);
    // 10 · o ponto corre pela linha até a posição do slide
    const dot = el.querySelector('.hz-cline b');
    if (dot && window.gsap) gsap.to(dot, { left: `calc(${(i / Math.max(1, n - 1)) * 100}% - 4px)`, duration: D(1.1), ease: 'expo.inOut' });
  });

  /* 12 · linhas verticais finas com traços correndo para baixo (fundo de todas as telas) */
  document.addEventListener('DOMContentLoaded', () => {
    const L = document.createElement('div'); L.className = 'pv-lines'; L.setAttribute('aria-hidden', 'true');
    for (let k = 0; k < 6; k++) { const c = document.createElement('i'); c.style.left = (12 + k * 15) + '%'; const b = document.createElement('b'); b.style.animationDelay = (-Math.random() * 9).toFixed(2) + 's'; b.style.animationDuration = (6 + Math.random() * 6).toFixed(2) + 's'; if (k % 2) b.classList.add('br'); c.appendChild(b); L.appendChild(c); }
    document.body.prepend(L);
  });
})();
