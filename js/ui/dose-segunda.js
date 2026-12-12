(function (G) {
  'use strict';
  var L = G.LUME, D = L.dose, UI = L.ui;
  UI.doseSegunda = function (ctx) {
    var s = ctx.s, c = ctx.c, h = ctx.h, cronologia = Array.isArray(s.historico);
    function p(t) { return h('p', { class: 'muted', text: t }); }
    function check(label, valor, set, disabled) {
      return h('label', { class: 'opt' }, h('input', { type: 'checkbox', checked: !!valor, disabled: disabled,
        on: { change: function (e) { set(e.target.checked); atualizar(); } } }), label);
    }
    function lista(label, key, valores) {
      return h('label', { class: 'ctl' }, label, h('select', { 'aria-label': label,
        on: { change: function (e) { c[key] = e.target.value; atualizar(); } } },
        Object.keys(valores).map(function (v) { return h('option', { text: valores[v], value: v, selected: c[key] === v }); })));
    }
    function grupo(titulo, key) {
      return h('details', {}, h('summary', { text: titulo }), Object.keys(D[key]).map(function (k) {
        return check(k + ' · ' + D[key][k], (c[key] || []).includes(k), function (on) {
          c[key] = (c[key] || []).filter(function (x) { return x !== k; });
          if (on) c[key].push(k);
        });
      }));
    }
    var restrita = check('O fato confessado tem pena menor ou envolve excludente de tipicidade, ilicitude ou culpabilidade', c.confReducao, function (v) { c.confReducao = v; });
    var serviu = check('A confissão serviu à apuração dos fatos', c.ajudou, function (v) { c.ajudou = v; });
    var painelConf = h('div', {}, lista('Modalidade da confissão', 'modalidadeConf', { plena: 'Plena', parcial: 'Parcial', qualificada: 'Qualificada' }),
      restrita, check('Houve retratação', c.retratou, function (v) { c.retratou = v; }), serviu,
      p('O uso na fundamentação da condenação é dispensável. O conteúdo admitido e a retratação podem alterar o peso. Confira a modulação para fatos até 16/09/2025.'),
      UI.basisChips(['stj-sum545', 'stj-t1194']));
    var saldos = { '0': 'Automático · hipótese ilustrativa', neutro: 'Compensação integral motivada' };
    ['+', '-'].forEach(function (sinal) {
      [12, 8, 6, 5, 4, 3].forEach(function (d) { saldos[sinal + '1/' + d] = (sinal === '+' ? 'Agravar' : 'Atenuar') + ' em 1/' + d; });
    });
    function exibir() {
      painelConf.hidden = !c.confessa;
      restrita.style.display = !c.modalidadeConf || c.modalidadeConf === 'plena' ? 'none' : '';
      serviu.style.display = c.retratou ? '' : 'none';
    }
    function atualizar() { exibir(); ctx.atualizar(); }
    exibir();
    return h('section', { class: 'case' }, h('h2', { text: '2ª fase · Agravantes e atenuantes' }),
      check('Reincidência simples em crime doloso (todos os fatos)', !cronologia && s.reincidente, function (v) { s.reincidente = v; }, cronologia),
      cronologia ? p('A cronologia determina a reincidência por crime e substitui a marcação manual.') : null,
      check('Confissão espontânea perante a autoridade', c.confessa, function (v) { c.confessa = v; }), painelConf,
      p('Selecione apenas fatos reconhecidos e distintos dos que já integram o tipo, a qualificadora ou outra fase. A idade vem dos dados do caso.'),
      grupo('Art. 61, II · Demais agravantes', 'art61'), grupo('Art. 62 · Concurso de pessoas', 'art62'),
      grupo('Arts. 65 e 66 · Demais atenuantes', 'art65'),
      lista('Saldo após ponderação', 'ajuste', saldos),
      p('Em confronto sem resposta automática, escolha um saldo. A preponderância depende da natureza das circunstâncias. Nenhuma fração é obrigatória.'),
      h('label', { class: 'ctl' }, 'Justificativa da ponderação', h('textarea', { rows: 2, maxlength: 1200, value: c.notaSegunda || '', on: {
        input: function (e) { c.notaSegunda = e.target.value; atualizar(); }
      } })), UI.basisChips(['cp61', 'cp62', 'cp65', 'cp66', 'cp67', 'lei15159', 'lei15160', 'stj-t585', 'stj-sum231']));
  };
})(window);
