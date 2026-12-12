(function (G) {
  'use strict';
  var L = G.LUME = G.LUME || {};
  L.h = {
    O: function (a) { return a.map(function (x) { return { v: x[0], l: x[1] }; }); },
    regimes: [['comunhao_parcial', 'Comunhão parcial'], ['comunhao_universal', 'Comunhão universal'], ['separacao_convencional', 'Separação convencional'], ['separacao_obrigatoria', 'Separação obrigatória'], ['participacao_final', 'Participação final nos aquestos']]
  };
})(typeof window !== 'undefined' ? window : globalThis);
