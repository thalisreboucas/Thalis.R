/* idioma da página: pt (padrão) ou en. tr('texto pt', 'text en') devolve o do idioma atual. */
(function () {
  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  window.THR_EN = en;
  window.THR_LOC = en ? 'en-US' : 'pt-BR';
  window.tr = function (pt, enTxt) { return en ? enTxt : pt; };
})();
