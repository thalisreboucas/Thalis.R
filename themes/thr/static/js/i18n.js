/* idioma da página: pt (padrão) ou en. tr('texto pt', 'text en') devolve o do idioma atual. */
(function () {
  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  window.THR_EN = en;
  window.THR_LOC = en ? 'en-US' : 'pt-BR';
  window.tr = function (pt, enTxt) { return en ? enTxt : pt; };
})();
/* e-mail montado no navegador a partir de data-em + data-ed, para robôs de spam não o lerem no HTML (inclui as telas guardadas em <template>) */
(function () {
  function fill(root) { root.querySelectorAll('[data-em]').forEach(function (el) { el.textContent = el.dataset.em + '@' + el.dataset.ed; }); }
  function run() { fill(document); document.querySelectorAll('template').forEach(function (t) { fill(t.content); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
