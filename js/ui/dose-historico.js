(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h, D = L.dose, U = L.util;
  function p(texto) { return h('p', { text: texto }); }
  function btn(texto, fn) { return h('button', { type: 'button', class: 'btn', text: texto, on: { click: fn } }); }
  UI.doseHistorico = function (ctx) {
    var s = ctx.s, c = ctx.c, ativo = Array.isArray(s.historico);
    function campo(obj, key, label, tipo, redesenhar) {
      var attrs = { 'aria-label': label, on: { change: function (e) {
        obj[key] = tipo === 'checkbox' ? e.target.checked : e.target.value;
        if (redesenhar) ctx.desenhar(); else ctx.atualizar();
      } } };
      if (typeof tipo === 'object') return h('label', { class: 'ctl' }, label,
        h('select', attrs, Object.keys(tipo).map(function (k) { return h('option', { value: k, text: tipo[k], selected: k === obj[key] }); })));
      attrs.type = tipo;
      if (tipo === 'checkbox') {
        attrs.checked = !!obj[key];
        return h('label', { class: 'opt' }, h('input', attrs), label);
      }
      if (tipo === 'date') { attrs.min = U.MIN_DATE; attrs.max = U.MAX_DATE; }
      else attrs.maxlength = 60;
      attrs.value = obj[key] || '';
      return h('label', { class: 'ctl' }, label, h('input', attrs));
    }
    var raiz = h('div');
    var vetores = h('details', { open: !!c.provasAbertas, on: { toggle: function (e) { c.provasAbertas = e.target.open; } } },
      h('summary', { text: 'Revisar os oito vetores do art. 59' }),
      p('Para testar a fundamentação, classifique a prova de cada vetor marcado. Os alertas preservam a conta para que você compare o efeito de desmarcá-lo.'));
    c.provas = c.provas || {};
    Object.keys(D.provasVetores).forEach(function (v) {
      vetores.append(h('h3', { text: v }), p(D.provasVetores[v]));
      if (v !== 'Antecedentes' || !ativo) vetores.append(campo(c.provas, v, 'Suporte · ' + v, {
        livre: 'Ainda não avaliado', concreto: 'Fato concreto e autônomo', inerente: 'Elemento inerente ao tipo',
        repetido: 'Já usado em outra etapa', insuficiente: 'Sem prova suficiente' }));
    });
    vetores.append(h('h3', { text: 'Comportamento da vítima' }), p('A contribuição da vítima pode favorecer o réu. Sua ausência é neutra. O modelo não aplica desconto aritmético automático.'),
      campo(c.provas, 'vitima', 'Contribuição da vítima', { neutra: 'Ausente ou não demonstrada', favoravel: 'Presente e relevante' }));
    raiz.append(vetores, h('h3', { text: 'Antecedentes e reincidência' }),
      btn(ativo ? 'Voltar à seleção manual' : 'Usar histórico de condenações', function () {
        if (ativo) { s.historicoSalvo = s.historico; delete s.historico; }
        else s.historico = s.historicoSalvo || [];
        ctx.desenhar();
      }));
    if (!ativo) return raiz;
    raiz.append(p('Os registros valem para o réu inteiro. Cada crime usa sua própria data do fato. Uma condenação só entra em uma fase por crime. Deixe a extinção em branco apenas se a pena ainda estiver em curso.'),
      p('O modelo pressupõe trânsito conhecido ao sentenciar. A depuração não impede por si só o exame motivado dos antecedentes.'));
    s.historico.forEach(function (t, i) {
      var item = h('div', { class: 'case', role: 'group', 'aria-label': 'Registro ' + (i + 1) },
        h('h3', { text: 'Registro ' + (i + 1) }),
        campo(t, 'identificador', 'Referência fictícia', 'text'),
        campo(t, 'tipo', 'Natureza anterior', D.tipoAnterior, true),
        campo(t, 'fato', 'Data do fato anterior', 'date'));
      if (['doloso', 'culposo'].includes(t.tipo)) {
        item.append(campo(t, 'transito', 'Trânsito em julgado', 'date'),
          campo(t, 'fim', 'Cumprimento ou extinção da pena', 'date'),
          campo(t, 'prova', 'Início da prova sem revogação, se houver', 'date'),
          p('Preencha a prova só para suspensão ou livramento condicional sem revogação.'),
          campo(t, 'exterior', 'Condenação estrangeira', 'checkbox', true));
        if (t.exterior) item.append(campo(t, 'equivalente', 'Equivalência e trânsito confirmados', 'checkbox'));
        item.append(campo(t, 'mesmoCrime', 'Mesmo crime em todos os fatos julgados', 'checkbox'),
          campo(t, 'uso', 'Destinação do título', { reincidencia: 'Reincidência, se cabível', antecedente: 'Reservar para antecedentes' }));
      }
      item.append(btn('Remover registro ' + (i + 1), function () { s.historico.splice(i, 1); ctx.desenhar(); }));
      raiz.append(item);
    });
    raiz.append(btn('Adicionar registro', function () { s.historico.push({ tipo: 'doloso', uso: 'reincidencia' }); ctx.desenhar(); }));
    return raiz;
  };
  UI.doseHistoricoResumo = function (ctx) {
    var s = ctx.s, c = ctx.c, caixa = h('div');
    if (c.provas && c.provas.vitima === 'favoravel') caixa.append(p('Comportamento favorável da vítima. Explique sua repercussão no critério adotado para a pena-base.'));
    if (!Array.isArray(s.historico)) return caixa;
    var info = D.historico(s, c);
    caixa.append(h('h3', { text: 'Linha do tempo · Crime ' + (ctx.i + 1) }),
      p('Títulos para reincidência — ' + info.reincidencias + '. Antecedentes negativos — ' + (info.antecedentes ? 'um vetor.' : 'nenhum vetor.')));
    info.linhas.forEach(function (l, i) {
      var t = s.historico[i];
      caixa.append(h('strong', { text: (t.identificador || l.titulo) + ' · ' + l.uso }),
        h('ol', {}, l.marcos.sort(function (a, b) { return a.data.localeCompare(b.data); }).map(function (m) {
          return h('li', { text: U.fmtDate(m.data) + ' · ' + m.nome });
        })), p(l.texto));
    });
    caixa.append(UI.basisChips(['cp63', 'cp64', 'stj-sum241', 'stj-sum444', 'stf-t150']));
    return caixa;
  };
})(window);
