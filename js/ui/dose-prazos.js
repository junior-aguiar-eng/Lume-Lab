(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h, fmt = L.util.fmtDate;
  function p(texto) { return h('p', { text: texto }); }
  function btn(texto, click) { return h('button', { class: 'btn', type: 'button', text: texto, on: { click: click } }); }
  UI.doseDatas = function (ctx) {
    var c = ctx.c;
    function data(label, obj, key) {
      return h('label', { class: 'ctl' }, label, h('input', { type: 'date', min: '1900-01-01', max: '2199-12-31', value: obj[key] || '',
        on: { input: function (e) { obj[key] = e.target.value; ctx.atualizar(); } } }));
    }
    var box = h('section', { class: 'case' }, h('h2', { text: 'Prescrição · Crime ' + (ctx.i + 1) }),
      p('O cálculo usa a pena deste crime antes do concurso. A cronologia é independente para cada fato.'));
    var o = c.processo;
    var excluir = o || c.processoSalvo ? UI.excluir('Excluir simulação de prazos',
      'Apaga as datas e suspensões do painel de prescrição do crime ' + (ctx.i + 1) + '. As datas do fato e da sentença, os demais crimes e a cópia A ficam preservados.', function () {
        delete c.processo;
        delete c.processoSalvo;
        ctx.desenhar();
        document.querySelector('#dose-etapa-5 .btn').focus();
      }) : null;
    if (!o) {
      box.append(h('div', { class: 'dose-grupo' }, btn(c.processoSalvo ? 'Retomar simulação de prazos' : 'Simular prazos deste crime', function () {
        c.processo = c.processoSalvo || { denuncia: '', ref: c.dataSentenca, pausas: [] };
        delete c.processoSalvo;
        ctx.desenhar();
      }), excluir));
      return box;
    }
    box.append(p('Use a data do fato e a publicação da sentença informadas no início. Para este exercício, o prazo começa na consumação.'),
      data('Recebimento da denúncia ou queixa', o, 'denuncia'), data('Pronúncia, se houver', o, 'pronuncia'),
      data('Confirmação da pronúncia, se houver', o, 'confirmacao'), data('Acórdão condenatório, se houver', o, 'acordao'),
      data('Data de referência', o, 'ref'),
      h('label', { class: 'ctl' }, 'Máximo ajustado em meses (se houver causas)', h('input', { type: 'number', min: 0.01, max: 2400, step: 'any', value: o.maximo || '',
        on: { input: function (e) { o.maximo = e.target.value ? Number(e.target.value) : null; ctx.atualizar(); } } })),
      h('label', { class: 'opt' }, h('input', { type: 'checkbox', checked: o.estavel, on: { change: function (e) { o.estavel = e.target.checked; ctx.atualizar(); } } }), 'Pena estabilizada para a acusação'),
      h('h3', { text: 'Pretensão executória' }), p('Opcional. Somente para condenação não extinta, sem início da execução, trânsito para acusação após 12/11/2020 e sem eventos posteriores que alterem o curso do prazo. O trânsito bilateral implica estabilização.'),
      data('Trânsito para a acusação', o, 'acusacao'), data('Trânsito para ambas as partes', o, 'transito'),
      h('h3', { text: 'Suspensões reconhecidas' }), p('Informe apenas o período juridicamente computável até a retomada, já limitado quando necessário. Não repita dias. Para o art. 366 do CPP, confira o teto da Súmula 415.'),
      UI.basisChips(['cp116','cpp366','stj-sum415']));
    (o.pausas || []).forEach(function (pausa, i) {
      box.append(data('Início da suspensão ' + (i + 1), pausa, 'inicio'), data('Retomada ' + (i + 1), pausa, 'fim'),
        btn('Excluir suspensão ' + (i + 1), function () { o.pausas.splice(i, 1); ctx.desenhar(); }));
    });
    box.append(h('div', { class: 'dose-grupo' }, btn('Adicionar suspensão', function () { o.pausas.push({ inicio: '', fim: '' }); ctx.desenhar(); }),
      btn('Pausar simulação de prazos', function () { c.processoSalvo = o; delete c.processo; ctx.desenhar(); }), excluir));
    return box;
  };
  UI.doseDatasResumo = function (ctx) {
    var box = h('section', { class: 'case' }, h('h2', { text: 'Linha do tempo · Prescrição' }));
    ctx.r.itens.forEach(function (x, i) {
      var t = x.prazos;
      box.append(h('h3', { text: 'Crime ' + (i + 1) }));
      if (!t || t.erro) { box.append(p(t ? t.erro : 'Ative a simulação para este crime.')); return; }
      box.append(p('Máximo de ' + t.maximo + ' meses. ' + (t.metade ? 'Prazos reduzidos pela metade.' : 'Sem redução etária.')));
      t.linhas.forEach(function (l) {
        box.append(h('div', { class: 'dose-marco' + (l.venceu && !l.superado ? ' dose-alerta' : '') },
          h('strong', { text: l.nome }), p(fmt(l.inicio) + ' a ' + fmt(l.fim)),
          p(l.superado ? 'Trecho posterior ao primeiro prazo superado.' :
            l.etapa + ' · ' + l.meses + ' meses' + (l.terco ? ' (inclui 1/3 pela reincidência)' : '') +
            (l.pausa ? ' + ' + l.pausa + ' dias suspensos' : '') + ' · Último dia ' + fmt(l.limite) + (l.venceu ? ' · Prazo superado' : ''))));
      });
      box.append(p(t.primeiro ? 'Revise a prescrição no trecho ' + t.primeiro.nome + '. Um ato posterior não recupera prazo já esgotado.' : 'Sem prazo superado pelos dados informados.'));
    });
    box.append(p('Inclui o dia inicial. Cada interrupção válida reinicia o prazo. Confirme a extensão dos marcos a outros crimes conexos e os respectivos efeitos antes de preencher cada cronologia.'),
      UI.basisChips(['cp109','cp110','cp112','cp115','cp117','cp119','stf-dose788']));
    return box;
  };
})(window);
