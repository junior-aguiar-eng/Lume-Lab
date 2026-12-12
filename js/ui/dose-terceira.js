(function (G) {
  'use strict';
  var L = G.LUME, D = L.dose, UI = L.ui, h = UI.h;
  var moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function reais(v) { return moeda.format(v / 100); }
  function nota(t) { return h('p', { class: 'muted', text: t }); }
  function grupo() { return h('div', { class: 'dose-grupo' }, Array.from(arguments)); }
  function btn(t, fn) { return h('button', { type: 'button', class: 'btn', text: t, on: { click: fn } }); }
  UI.doseTerceira = function (ctx) {
    var c = ctx.c, sec = h('section', { class: 'case' }), extras = h('div'), multa = h('div');
    function lista(nome, valor, op, set) {
      return h('label', { class: 'ctl' }, nome, h('select', { 'aria-label': nome, on: { change: function (e) {
        set(e.target.value); ctx.atualizar();
      } } }, op.map(function (x) { return h('option', { value: x[0], text: x[1], selected: valor === x[0] }); })));
    }
    function frac(nome, valor, op, set) {
      return lista(nome, valor, op.map(function (v) { return [v, v === '0' ? 'Nenhuma' : v]; }), set);
    }
    function check(nome, valor, set) {
      return h('label', { class: 'opt' }, h('input', { type: 'checkbox', checked: !!valor, on: { change: function (e) {
        set(e.target.checked); ctx.atualizar();
      } } }), nome);
    }
    function campo(nome, obj, k, min, max, passo) {
      return h('label', { class: 'ctl' }, nome, h('input', {
        type: min ? 'number' : 'text', min: min, max: max, step: passo, maxlength: 360, value: obj[k],
        on: { input: function (e) {
          obj[k] = min ? (e.target.value === '' ? null : e.target.valueAsNumber) : e.target.value; ctx.atualizar();
        } }
      }));
    }
    function causas() {
      extras.replaceChildren();
      var arr = c.causas || [], tipos = Object.keys(D.tiposCausa).map(function (k) { return [k, D.tiposCausa[k].nome]; });
      arr.forEach(function (x, i) {
        var def = D.tiposCausa[x.tipo], n = i + 1;
        extras.append(grupo(lista('Causa ' + n, x.tipo, tipos, function (v) {
          x.tipo = v;
          if (!D.tiposCausa[v].op.includes(x.fracao)) x.fracao = D.tiposCausa[v].op[0];
          causas();
        }), frac('Fração ' + n, x.fracao, def.op, function (v) { x.fracao = v; })));
        if (!def.art && !def.especial) extras.append(lista('Origem ' + n, x.parte,
          [['especial', 'Parte Especial'], ['geral', 'Parte Geral']], function (v) { x.parte = v; causas(); }));
        if (def.dica) extras.append(nota(def.dica));
        if (def.art) extras.append(UI.basisChips(['cp' + def.art]));
        extras.append(campo('Fundamento e justificativa ' + n, x, 'fundamento'),
          btn('Retirar causa ' + n, function () { arr.splice(i, 1); causas(); ctx.atualizar(); }));
      });
      if (arr.length < 8) extras.append(grupo(btn('Adicionar causa', function () {
        c.causas = arr;
        arr.push({ tipo: 'mais', parte: 'especial', fracao: '1/3', fundamento: '' });
        causas(); ctx.atualizar();
      })));
      function especiais(mais) {
        return arr.filter(function (x) {
          var d = D.tiposCausa[x.tipo];
          return !!d.mais === mais && (d.especial || (!d.art && x.parte === 'especial'));
        }).length;
      }
      if (especiais(true) > 1) extras.append(check('Limitar aumentos da Parte Especial', c.limitaMais, function (v) { c.limitaMais = v; }));
      if (especiais(false) > 1) extras.append(check('Limitar diminuições da Parte Especial', c.limitaMenos, function (v) { c.limitaMenos = v; }));
      if (especiais(true) > 1 || especiais(false) > 1) extras.append(nota('Ao limitar, prevalece a maior fração de cada grupo da Parte Especial. As demais causas continuam incidindo.'));
    }
    function pecuniaria() {
      var m = c.multa;
      multa.replaceChildren(check('Aplicar multa neste crime', m, function (v) {
        c.multa = v ? { dias: 10, salario: null, cota: 1, fator: 1, economia: '' } : null;
        pecuniaria();
      }));
      if (!m) return;
      multa.append(nota('Regime comum do Código Penal. Informe os dias-multa já individualizados e o salário vigente na data do fato. O valor de cada dia vai de 1/30 a 150/30 do salário.'),
        grupo(campo('Dias-multa', m, 'dias', 10, 360, 1), campo('Salário mínimo ao tempo do fato (R$)', m, 'salario', 0.01, 1000000, 0.01)),
        campo('Valor diário em trigésimos do salário', m, 'cota', 1, 150, 1),
        campo('Situação econômica e fundamento do valor', m, 'economia'),
        check('Mesmo a multa máxima seria ineficaz pela situação econômica', m.ineficaz, function (v) {
          m.ineficaz = v; if (!v) m.fator = 1; pecuniaria();
        }));
      if (m.ineficaz) multa.append(campo('Fator excepcional de 1 a 3', m, 'fator', 1, 3, 0.01));
      multa.append(UI.basisChips(['cp49', 'cp60', 'cp72']));
    }
    sec.append(h('h2', { text: '3ª fase · Causas de aumento e diminuição' }),
      nota('Use as frações rápidas para uma simulação simples. Elas sempre se acumulam com as causas cadastradas abaixo. Evite repetir o mesmo fato.'),
      grupo(frac('Aumento', c.aumento, D.fracoes, function (v) { c.aumento = v; }),
        frac('Diminuição', c.reducao, D.fracoes, function (v) { c.reducao = v; })),
      h('h3', { text: 'Causas individualizadas' }),
      nota('Identifique a base legal e confira se as causas podem coexistir. Para comparar a cumulação e a limitação do art. 68, cadastre duas causas da Parte Especial de mesmo sinal.'),
      extras, UI.basisChips(['cp68', 'cp11']), h('h3', { text: 'Pena de multa' }), multa);
    causas(); pecuniaria();
    return sec;
  };
  UI.doseMultaResumo = function (ctx) {
    var r = ctx.r && ctx.r.multas;
    if (!r || (!r.itens.length && !r.avisos.length)) return null;
    var sec = h('section', { class: 'case' }, h('h2', { text: 'Memória da multa' }));
    r.itens.forEach(function (x) {
      sec.append(h('p', {}, h('strong', { text: 'Crime ' + (x.indice + 1) + ' · ' + reais(x.valor) })),
        nota(x.dias + ' dias-multa × (' + reais(x.salario) + ' × ' + x.cota + '/30) × ' + x.fator.toLocaleString('pt-BR') + '.'));
    });
    if (r.total !== null) {
      if (r.continuidade) sec.append(nota('Maior multa × (1 + ' + r.fracao + '/60).'));
      else if (ctx.s.crimes.length > 1) sec.append(nota('Somam-se as multas individuais cadastradas, inclusive no concurso formal.'));
      sec.append(h('div', { class: 'dose-linha' }, 'Total nominal', h('strong', { text: reais(r.total) })));
    }
    r.avisos.forEach(function (t) { sec.append(h('p', { class: 'dose-alerta', text: t })); });
    sec.append(nota('Valores nominais sem atualização monetária. O arredondamento em centavos ocorre após a multiplicação.'),
      UI.basisChips(r.continuidade ? ['cp49', 'cp60', 'cp71'] : ['cp49', 'cp60', 'cp72']));
    return sec;
  };
})(window);
