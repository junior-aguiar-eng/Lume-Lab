(function (G) {
  'use strict';
  var UI = G.LUME.ui, h = UI.h;
  UI.doseEfeitos = function (ctx) {
    var s = ctx.s;
    function check(k, label) {
      return h('label', { class: 'opt' }, h('input', { type: 'checkbox', checked: !!s[k], on: { change: function (e) {
        s[k] = e.target.checked; ctx.atualizar();
      } } }), label);
    }
    function escolha(k, label) {
      return h('label', { class: 'ctl' }, label, h('select', { 'aria-label': label, on: { change: function (e) {
        s[k] = e.target.value; ctx.atualizar();
      } } }, [['', 'A avaliar'], ['sim', 'Sim'], ['nao', 'Não']].map(function (pair) {
        return h('option', { value: pair[0], text: pair[1], selected: s[k] === pair[0] });
      })));
    }
    return h('section', { class: 'case' }, h('h2', { text: 'Regime e benefícios' }),
      h('p', { class: 'muted', text: 'As respostas valem para a condenação inteira. Altere um requisito e acompanhe os motivos de cada conclusão.' }),
      h('h3', { text: '1 · Regime inicial' }),
      h('label', { class: 'ctl' }, 'Detração em dias já reconhecidos', h('input', { type: 'number', min: 0, step: 1, value: s.detracao || 0,
        on: { input: function (e) { s.detracao = e.target.valueAsNumber; ctx.atualizar(); } } })),
      h('p', { class: 'muted', text: 'Informe a custódia computável uma única vez. A equivalência de 30 dias por mês é didática. Confira o calendário real antes de aplicar os limites.' }),
      check('rigorAbstrato', 'Testar regime mais severo só pela gravidade abstrata'),
      h('h3', { text: '2 · Substituição' }),
      escolha('suficiente', 'As restritivas são suficientes no caso?'),
      check('vedaSub', 'Há vedação legal específica à substituição'),
      h('details', {}, h('summary', { text: 'Se houver reincidência dolosa' }),
        Array.isArray(s.historico) ? h('p', { text: 'A identidade do crime é apurada pelo histórico.' }) : check('mesmoCrime', 'Reincidência no mesmo crime'),
        escolha('recomendavel', 'A medida é socialmente recomendável?'),
        check('soMulta', 'Todas as condenações geradoras da reincidência impuseram apenas multa (art. 77, § 1º)')),
      h('h3', { text: '3 · Suspensão da execução da pena' }),
      check('especial', 'Razões de saúde justificam o sursis humanitário (idade já considerada pelos dados do fato)'),
      escolha('favoravel', 'O prognóstico do art. 77, II, é favorável?'),
      check('vedaSursis', 'Há vedação legal específica ao sursis'),
      h('details', {}, h('summary', { text: 'Testar condições do sursis especial' }),
        check('reparou', 'Dano reparado ou impossibilidade demonstrada'),
        check('inteiramente', 'Circunstâncias do art. 59 inteiramente favoráveis')));
  };
  UI.doseEfeitosResumo = function (ctx) {
    var e = ctx.r.efeitos;
    function ramo(titulo, passos, conclusao, texto, fontes) {
      return h('div', {}, h('h3', { text: titulo }), h('ol', {}, passos.map(function (passo) { return h('li', { text: passo }); })),
        h('p', {}, h('strong', { text: conclusao })), texto ? h('p', { text: texto }) : null, UI.basisChips(fontes));
    }
    return h('section', { class: 'case' }, h('h2', { text: 'Efeitos em tese' }),
      ramo('Regime inicial', e.caminho, e.regime, null, ['cp33', 'cp42', 'cpp387', 'stj-sum269', 'stj-sum440', 'stf-sum718', 'stf-sum719']),
      ramo('Substituição', e.trilha, e.substituicao, e.modalidades, ['cp43', 'cp44', 'cp46', 'cp69']),
      ramo('Suspensão da pena', ['A detração não diminui a pena aplicada para fins dos arts. 44 e 77.',
        'O sursis da pena é subsidiário à substituição. O prazo de prova e as condições do primeiro ano são questões distintas.'], e.sursis, e.condicoes, ['cp77', 'cp78']));
  };
})(window);
