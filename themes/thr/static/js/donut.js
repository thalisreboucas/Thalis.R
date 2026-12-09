/* thr · gráfico de rosca (donut) em SVG, animado com GSAP */
window.thrDonut = function (el) {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const now = new Date();
  const data = JSON.parse(el.dataset.donut).map(d => {
    let v = d.v;
    if (typeof v === 'string' && v.startsWith('since:')) { const [y, m] = v.slice(6).split('-').map(Number); v = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m) + 1; }
    return { l: d.l, v: +v };
  });
  const total = data.reduce((a, d) => a + d.v, 0), C = 2 * Math.PI * 46;
  const COLS = ['#D2652F', '#F2F2F0', '#B4B4B4', '#8A8A8A', '#646464', '#454545', '#2E2E2E'];
  let acc = 0, segs = '';
  data.forEach((d, i) => {
    const len = (d.v / total) * C, gap = data.length > 1 ? 1.6 : 0;
    segs += `<circle cx="60" cy="60" r="46" fill="none" stroke="${COLS[i % COLS.length]}" stroke-width="14" stroke-dasharray="0 ${C}" data-len="${Math.max(0, len - gap)}" data-off="${-acc}" stroke-dashoffset="${-acc}"/>`;
    acc += len;
  });
  const fmt = el.dataset.fmt === 'anos' ? (total / 12).toLocaleString(THR_LOC, { maximumFractionDigits: 1 }) : total;
  el.innerHTML = `<div class="dn-fig"><svg viewBox="0 0 120 120" role="img" aria-label="${el.dataset.title || tr('Gráfico de rosca', 'Donut chart')}"><circle cx="60" cy="60" r="46" fill="none" stroke="#1B1B1B" stroke-width="14"/>${segs}</svg><div class="dn-c"><b class="an">${fmt}</b><span class="lb">${el.dataset.unit || ''}</span></div></div>
    <ul class="dn-lg">${data.map((d, i) => `<li><i style="background:${COLS[i % COLS.length]}"></i><span>${d.l}</span><b>${el.dataset.fmt === 'anos' ? (d.v / 12).toLocaleString(THR_LOC, { maximumFractionDigits: 1 }) + tr(' a', ' y') : d.v}</b></li>`).join('')}</ul>`;
  const cs = el.querySelectorAll('circle[data-len]');
  cs.forEach((c, i) => {
    const L = +c.dataset.len;
    if (RM || !window.gsap) { c.setAttribute('stroke-dasharray', `${L} ${C}`); return; }
    const o = { l: 0 };
    gsap.to(o, { l: L, duration: 1.1, delay: 0.3 + i * 0.12, ease: 'expo.out', onUpdate: () => c.setAttribute('stroke-dasharray', `${o.l} ${C}`) });
  });
};
