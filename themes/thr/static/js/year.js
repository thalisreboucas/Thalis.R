/* thr · ano automático: troca MMXXVI e THR-2026 pelo ano atual em toda página */
(() => {
  const Y = new Date().getFullYear();
  if (Y === 2026) return;
  const roman = n => [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
  const R = roman(Y);
  const fix = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const t = n.nodeValue;
      if (/\bMMXXVI\b|THR-2026/.test(t)) n.nodeValue = t.replace(/\bMMXXVI\b/g, R).replace(/THR-2026/g, 'THR-' + Y);
    }
  };
  const run = () => fix(document.body);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  let q = 0;
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; run(); }); }).observe(document.documentElement, { childList: true, subtree: true });
})();
