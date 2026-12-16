/* LUME Lab — UI/contraste: sinal discreto e painel recolhido quando a aplicação muda o desfecho que a letra da lei daria.
   Lê só o que o motor já calculou (store.contraste e store.resultLei); módulo sem divergências não exibe nada. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, UI = L.ui, h = UI.h;

  var SITUACAO = {
    inconstitucional: 'dispositivo declarado inconstitucional',
    'interpretacao-conforme': 'interpretação conforme',
    ampliacao: 'a aplicação amplia a letra',
    restricao: 'a aplicação restringe a letra',
    integracao: 'lacuna integrada pela jurisprudência',
    controvertida: 'questão controvertida'
  };
  var SINAL = 'lei e aplicação divergem';

  function uniq(arr) { var o = []; arr.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function tem(divs, sit) { return divs.some(function (d) { return d.situacao === sit; }); }

  /* Avalia uma expressão sem derrubar a visão: na leitura literal, um valor pode faltar onde a aplicação o tem. */
  function ev(expr, env) { try { return L.dsl.ev(expr, env); } catch (e) { return undefined; } }

  /* Divergências disparadas pelo cenário atual, ou null. */
  function disparadas(store) {
    var c = store && store.contraste;
    return c && c.divs && c.divs.length ? c : null;
  }

  /* Ambiente da leitura literal, para marcar colunas e ramos que só existem pela aplicação. */
  function envLei(store) {
    var c = disparadas(store), lei = store && store.resultLei;
    return c && c.ok && lei && !lei.invalid ? lei.env : null;
  }

  /* Resultados que mudam entre as leituras, por id. Se a leitura literal falhar, os resultados-chave ficam sem resposta. */
  function alvos(store) {
    var c = disparadas(store); if (!c) return null;
    var by = {}, r = store.result;
    var tipo = {}; (store.mod.results || []).forEach(function (d) { tipo[d.id] = d.type; });
    /* distribuições (barras) não recebem painel: a diferença aparece nos resultados escalares */
    if (c.ok) c.res.forEach(function (x) { if (tipo[x.id] !== 'dist') by[x.id] = x; });
    else {
      var keys = store.mod.key || r.results.filter(function (x) { return x.def.type !== 'dist'; }).map(function (x) { return x.id; });
      r.results.forEach(function (x) { if (keys.indexOf(x.id) >= 0 && !x.hidden) by[x.id] = { id: x.id, label: x.def.label, fmt: x.def.fmt, aplicacao: x.value, lei: null, ocultoAplicacao: false, ocultoLei: false, semResposta: true }; });
    }
    if (!Object.keys(by).length) return null;
    return { by: by, divs: c.divs.map(function (d) {
      if (!d.hipotese) return d;
      return Object.assign({}, d, { hipotese: c.ok ? U.tpl(d.hipotese, store.resultLei.env) : null });
    }) };
  }

  function valor(v, fmt, oculto) { return oculto || v === null || v === undefined ? null : U.fmt(v, fmt); }

  /* Painel recolhido: "O que a lei diz?", "Como se aplica na prática?" e uma linha por divergência. */
  function doResultado(divs, id) {
    return divs.filter(function (d) { return !d.resultados || d.resultados.indexOf(id) >= 0; });
  }
  function painel(alvo, divs, abertos) {
    divs = doResultado(divs, alvo.id);
    var lit = valor(alvo.lei, alvo.fmt, alvo.ocultoLei), apl = valor(alvo.aplicacao, alvo.fmt, alvo.ocultoAplicacao);
    var leiTxt, dHip = divs.find(function (d) { return d.hipotese; });
    if (tem(divs, 'integracao')) {
      leiTxt = [h('span', { text: dHip && alvo.semResposta ? dHip.hipotese : 'A lei não resolve expressamente.' })];
      if (dHip && lit !== null) leiTxt.push(' ', h('span', { text: dHip.hipotese + ' · ' + lit }));
    }
    else if (lit === null) leiTxt = [h('span', { text: 'A letra do dispositivo não dá resposta neste cenário.' })];
    else if (tem(divs, 'inconstitucional')) leiTxt = [h('s', { text: lit }), h('span', { text: ' Não se aplica: o dispositivo foi declarado inconstitucional.' })];
    else leiTxt = [h('span', { text: dHip ? dHip.hipotese + ' · ' + lit : lit })];
    var aplTxt = apl === null ? 'Sem resultado pela aplicação neste cenário.' : apl;
    if (tem(divs, 'controvertida')) aplTxt = 'Há interpretações divergentes. Resultado adotado pelo laboratório: ' + aplTxt + '.';
    var d = h('details', { class: 'contraste', 'data-ct': alvo.id, open: !!(abertos && abertos[alvo.id]) },
      h('summary', {}, h('span', { class: 'g', 'aria-hidden': 'true', text: '⚖' }), h('span', { text: SINAL }),
        h('span', { class: 'sr', text: ' em ' + alvo.label })),
      h('div', { class: 'ct-body' },
        h('p', { class: 'ct-q ct-lei' }, h('strong', { text: 'O que a lei diz?' }), leiTxt, ' ', UI.basisChips(uniq([].concat.apply([], divs.map(function (x) { return x.lei || []; }))))),
        h('p', { class: 'ct-q ct-apl' }, h('strong', { text: 'Como se aplica na prática?' }), h('span', { text: aplTxt }), ' ', UI.basisChips(uniq([].concat.apply([], divs.map(function (x) { return x.aplicacao || []; }))))),
        divs.map(function (x) {
          return h('p', { class: 'ct-why' }, h('span', { text: x.porque + ' ' }), h('span', { class: 'ct-sit', text: SITUACAO[x.situacao] || x.situacao }), ' ', UI.statusTag(x.st));
        })));
    d.addEventListener('toggle', function () { if (abertos) abertos[alvo.id] = d.open; });
    return d;
  }

  /* Rótulo da faixa de resultados das demais visões. */
  function tag(store) {
    var a = alvos(store); if (!a) return null;
    var det = Object.keys(a.by).map(function (id) {
      var x = a.by[id], hip = doResultado(a.divs, id).find(function (d) { return d.hipotese; });
      if (hip && x.semResposta) return x.label + ' · ' + hip.hipotese;
      return x.label + (hip ? ' · ' + hip.hipotese + ' · ' : ': pela letra da lei, ') + (valor(x.lei, x.fmt, x.ocultoLei) || 'sem resposta');
    }).join('; ');
    return h('span', { class: 'tag ct', title: det, 'data-ct-tag': '' },
      h('span', { class: 'g', 'aria-hidden': 'true', text: '⚖' }), SINAL, h('span', { class: 'sr', text: '. ' + det + '.' }));
  }

  /* Marca de coluna ou ramo: só pela aplicação, ou só pela letra. */
  function marca(lado) {
    return h('span', { class: 'tag ct', text: lado === 'lei' ? '⚖ pela letra da lei' : '⚖ só na aplicação' });
  }

  /* Aviso do filtro de fundamentos: a jurisprudência foi escondida, mas o resultado depende dela. */
  function aviso(store, ocultos, resHost) {
    var a = alvos(store); if (!a || !ocultos.length) return null;
    var nomes = ocultos.map(function (k) { return (UI.KIND[k] || { l: k }).l.toLowerCase(); }).join(' e ');
    return h('li', { class: 'ct-aviso', role: 'note' },
      h('span', { text: 'Você ocultou ' + nomes + ', mas o resultado deste cenário depende da interpretação ou norma aplicada. ' }),
      h('button', { type: 'button', class: 'btn ghost', on: { click: function () {
        var d = resHost.querySelector('details.contraste'); if (!d) return;
        d.open = true; var s = d.querySelector('summary'); s.focus(); if (s.scrollIntoView) s.scrollIntoView({ block: 'nearest' });
      } } }, 'Ver o contraste'));
  }

  /* ---------- lei seca e ficha da norma (C3) ---------- */
  function todas() { var idx = L.divergencias || {}; return Object.keys(idx).map(function (id) { return idx[id]; }); }

  /* Divergências que afetam o dispositivo k: declaradas em `textos` ou pelas normas da leitura literal ligadas ao texto. */
  function doTexto(k) {
    return todas().filter(function (d) {
      if ((d.textos || []).indexOf(k) >= 0) return true;
      return (d.lei || []).some(function (n) { return ((L.normaTexto || {})[n] || []).indexOf(k) >= 0; });
    });
  }

  /* Divergências em que a norma participa, separadas pelo papel. */
  function daNorma(id) {
    var o = { lei: [], aplicacao: [] };
    todas().forEach(function (d) {
      if ((d.lei || []).indexOf(id) >= 0) o.lei.push(d);
      if ((d.aplicacao || []).indexOf(id) >= 0) o.aplicacao.push(d);
    });
    return o;
  }

  function linkModulo(d) {
    var m = L.registry.get(d.modulo); if (!m) return null;
    return h('a', { class: 'ct-mod', href: '#' + L.registry.route(m.id), on: { click: function () { if (UI.closeNorma) UI.closeNorma(); } } }, 'Ver no laboratório: ' + m.titulo);
  }

  /* Quadro recolhido do artigo na lei seca. `interp` traz as ligações `interpreta` dos mapas: entram como fonte adicional,
     sem repetir o que a divergência já cita. Sem divergência, devolve null e a lei seca segue como antes. */
  function quadroTexto(k, interp) {
    var divs = doTexto(k); if (!divs.length) return null;
    var citadas = {}; divs.forEach(function (d) { (d.aplicacao || []).forEach(function (n) { citadas[n] = 1; }); });
    var extra = (interp || []).filter(function (n) { return !citadas[n]; });
    var sits = uniq(divs.map(function (d) { return SITUACAO[d.situacao] || d.situacao; }));
    return h('details', { class: 'contraste ct-lit', 'data-ct-texto': k },
      h('summary', {}, h('span', { class: 'g', 'aria-hidden': 'true', text: '⚖' }), h('span', { text: 'Como se aplica na prática?' }),
        h('span', { class: 'ct-sit', text: ' · ' + sits.join('; ') })),
      h('div', { class: 'ct-body' },
        divs.map(function (d) {
          return h('div', { class: 'ct-item', 'data-div': d.id },
            h('p', { class: 'ct-q' }, d.situacao === 'inconstitucional' ? h('strong', { text: 'Este texto não se aplica: foi declarado inconstitucional.' }) : null,
              h('span', { text: d.porque + ' ' }), UI.basisChips(d.aplicacao || [])),
            h('p', { class: 'ct-why' }, divs.length > 1 ? h('span', { class: 'ct-sit', text: (SITUACAO[d.situacao] || d.situacao) + ' ' }) : null, UI.statusTag(d.st), ' ', linkModulo(d)));
        }),
        extra.length ? h('p', { class: 'ct-why' }, 'Também interpretado por: ', UI.basisChips(extra)) : null));
  }

  /* Seção da ficha da norma: divergências em que ela é leitura literal ou aplicação. */
  function fichaNorma(id) {
    var o = daNorma(id); if (!o.lei.length && !o.aplicacao.length) return null;
    function grupo(titulo, arr) {
      if (!arr.length) return null;
      return [h('h4', { text: titulo }), h('ul', {}, arr.map(function (d) {
        return h('li', { 'data-div': d.id }, h('span', { text: d.porque + ' ' }), h('span', { class: 'ct-sit', text: SITUACAO[d.situacao] || d.situacao }), ' ', UI.statusTag(d.st), ' ',
          h('span', { class: 'muted', text: L.registry.get(d.modulo).titulo }));
      }))];
    }
    return h('section', { class: 'dw-ct', 'aria-label': 'Contraste entre lei e aplicação' },
      h('h3', { class: 'dw-sec' }, h('span', { 'aria-hidden': 'true', text: '⚖ ' }), 'Contraste entre lei e aplicação'),
      grupo('Como leitura literal (o que a lei diz)', o.lei),
      grupo('Como aplicação', o.aplicacao));
  }

  UI.contraste = { ev: ev, envLei: envLei, alvos: alvos, painel: painel, tag: tag, marca: marca, aviso: aviso, SITUACAO: SITUACAO,
    doTexto: doTexto, daNorma: daNorma, quadroTexto: quadroTexto, fichaNorma: fichaNorma };
})(window);
