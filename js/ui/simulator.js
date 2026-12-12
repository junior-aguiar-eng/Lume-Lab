/* LUME Lab — UI/simulador: variáveis, resultados com proveniência, "o que mudou", cenários A/B, variáveis decisivas, modo hipótese. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, UI = L.ui, h = UI.h, clear = UI.clear;

  function renderDist(r, env) {
    var items = r.value || [];
    if (!items.length) return null;
    return h('div', { class: 'res dist' }, h('h3', { text: r.def.label }),
      h('ul', { class: 'bars', 'aria-label': r.def.label }, items.map(function (q) {
        return h('li', { class: 'bar-row kind-' + (q.kind || 'x') },
          h('span', { class: 'bl', text: q.label }),
          h('span', { class: 'bt', 'aria-hidden': 'true' }, h('span', { class: 'bf', style: { width: Math.max(0.5, q.share * 100) + '%' } })),
          h('span', { class: 'bv', text: U.frac(q.share) + ' · ' + U.pct(q.share) }));
      })));
  }

  /* ct: contraste do cenário (UI.contraste.alvos) e painéis abertos nesta visita; null quando não há divergência disparada. */
  function renderResults(host, res, env, masked, ct) {
    clear(host);
    var usados = {};
    function pn(id) { if (!ct || !ct.by[id]) return null; usados[id] = 1; return UI.contraste.painel(ct.by[id], ct.divs, ct.abertos); }
    var kp = res.filter(function (r) { return r.def.type === 'kpi' && !r.hidden; }), rows = res.filter(function (r) { return r.def.type === 'row' && !r.hidden; }), ds = res.filter(function (r) { return r.def.type === 'dist' && !r.hidden; });
    if (masked) { host.appendChild(h('div', { class: 'masked', text: 'Resultado oculto até você registrar a previsão.' })); return; }
    var nCond = res.filter(function (r) { return r.cond; }).length;
    if (env.indet) host.appendChild(h('div', { class: 'indet', role: 'note' }, h('strong', { text: 'Resultado indeterminado no modelo. ' }), 'A questão depende de controvérsia ou de fato que o laboratório não decide. Aparece uma faixa, e não um número.'));
    if (kp.length) host.appendChild(h('div', { class: 'kpis' }, kp.map(function (r) { return h('div', { class: 'kpi' + (r.cond ? ' cond' : ''), 'data-res': r.id }, h('span', { class: 'kl', text: r.def.label }), h('span', { class: 'kv', text: UI.fmtResult(r) }), r.cond ? h('span', { class: 'kcond' }, h('strong', { text: 'Condicional: ' }), r.def.cond) : null, pn(r.id)); })));
    var dl = rows.length ? host.appendChild(h('dl', { class: 'rows' }, rows.map(function (r) { return [h('dt', { text: r.def.label }), h('dd', { 'data-res': r.id }, UI.fmtResult(r), pn(r.id))]; }))) : null;
    /* resultado que só a leitura literal mostra: entra como linha, sem valor na aplicação */
    var solo = ct ? Object.keys(ct.by).filter(function (id) { return !usados[id]; }) : [];
    if (solo.length && !dl) dl = host.appendChild(h('dl', { class: 'rows' }));
    solo.forEach(function (id) { dl.appendChild(h('dt', { class: 'ct-solo', text: ct.by[id].label })); dl.appendChild(h('dd', { class: 'ct-solo', 'data-res': id }, h('span', { class: 'muted', text: 'não se aplica neste cenário' }), pn(id))); });
    ds.forEach(function (r) { var n = renderDist(r, env); if (n) host.appendChild(n); });
    if (nCond && !env.indet) host.appendChild(h('p', { class: 'muted cond-note', text: 'Resultado marcado como condicional: decorre de premissas que você afirmou (fato provado, valoração do juiz). O modelo não decide se elas estão presentes no caso real.' }));
  }

  function msgCard(m) {
    return h('li', { class: 'msg tone-' + m.tone + ' k-' + m.k },
      h('div', { class: 'msg-h' }, UI.kindTag(m.k), m.fm ? h('span', { class: 'tag fm', title: 'Hipótese que o modelo não resolve' }, 'fora do modelo') : null),
      h('h3', { class: 'msg-t', text: m.t }), m.x ? h('p', { text: m.x }) : null, UI.basisChips(m.b));
  }

  UI.defComponent('simulator', {
    meta: { nome: 'Simulador de variáveis', funcao: 'Altera variáveis juridicamente relevantes e mostra consequências, fundamentos e proveniência.', config: ['vars', 'rules', 'results', 'key', 'predict'], mecanismo: 'simulador jurídico, cenários A/B, variáveis decisivas, previsão antes do resultado' },
    render: function (ctx) {
      var store = ctx.store, mod = ctx.mod, host = ctx.host;
      var ctls = {}, ctlHost = h('div', { class: 'ctls' }), resHost = h('div', { class: 'results', 'aria-live': 'polite' }), diffHost = h('div', { class: 'diff' }), msgHost = h('ul', { class: 'msgs' }), filterHost = h('div', { class: 'filters', role: 'group', 'aria-label': 'Filtrar fundamentos por tipo' });
      var predOn = false, pred = null, sensOn = false, hidden = {}, ctAbertos = {};
      mod.vars.forEach(function (v) { var c = UI.control(v, store); ctls[v.id] = c; ctlHost.appendChild(c.el); });

      /* barra de ações */
      var actions = h('div', { class: 'actions' },
        mod.casoMare ? null : h('button', { type: 'button', class: 'btn', on: { click: function () { store.reset(); } } }, 'Restaurar padrão'),
        h('button', { type: 'button', class: 'btn', on: { click: function () { store.randomize(); } } }, 'Sortear cenário'),
        h('button', { type: 'button', class: 'btn', on: { click: function () { UI.copy(summary()); } } }, 'Copiar resumo'));
      var sensBtn = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', on: { click: function () { sensOn = !sensOn; sensBtn.setAttribute('aria-pressed', sensOn); sensBtn.classList.toggle('on', sensOn); update(); } } }, 'Mostrar variáveis decisivas');
      actions.appendChild(sensBtn);
      var sensList = h('div', { class: 'sens-list', hidden: true });

      /* previsão */
      var predBox = h('div', { class: 'predict', hidden: true });
      var predToggle = null;
      if (mod.predict) {
        predToggle = h('label', { class: 'toggle-line' }, h('input', { type: 'checkbox', on: { change: function (e) { predOn = e.target.checked; pred = null; update(); } } }), h('span', { text: 'Prever antes de ver o resultado' }));
      }

      /* A/B */
      var ab = h('details', { class: 'ab' }, h('summary', { text: 'Comparar cenários A e B' }), h('div', { class: 'ab-body' }));
      function renderAB() {
        var body = ab.lastChild; clear(body);
        var sn = store.snaps;
        body.appendChild(h('div', { class: 'acoes-estudo' },
          ['A', 'B'].map(function (slot) {
            return [h('button', { type: 'button', class: 'btn', 'data-guardar': slot, on: { click: function () { store.snapshot(slot); ab.open = true; } } }, 'Guardar atual como ' + slot),
              sn[slot] ? h('button', { type: 'button', class: 'btn ghost', on: { click: function () { store.loadSnap(slot); } } }, 'Carregar ' + slot) : null,
              sn[slot] ? UI.excluir('Excluir cenário ' + slot, 'Só a cópia guardada em ' + slot + ' será apagada. As variáveis atuais e o outro cenário continuam disponíveis.', function () {
                store.clearSnap(slot);
                body.querySelector('[data-guardar=' + slot + ']').focus();
              }) : null];
          })));
        if (!sn.A && !sn.B) { body.appendChild(h('p', { class: 'muted', text: 'Guarde o cenário atual em A, altere variáveis, guarde em B e compare lado a lado.' })); return; }
        var keys = mod.key || (mod.results || []).filter(function (d) { return d.type !== 'dist'; }).map(function (d) { return d.id; });
        function cell(snap, id) { if (!snap) return '—'; var r = snap.result.results.filter(function (x) { return x.id === id; })[0]; return !r || r.hidden ? '—' : UI.fmtResult(r); }
        var cur = store.result;
        function curCell(id) { var r = cur.results.filter(function (x) { return x.id === id; })[0]; return !r || r.hidden ? '—' : UI.fmtResult(r); }
        body.appendChild(h('table', { class: 'tbl ab-t' }, h('thead', {}, h('tr', {}, h('th', { text: 'Resultado' }), h('th', { text: 'A' }), h('th', { text: 'B' }), h('th', { text: 'Atual' }))),
          h('tbody', {}, keys.map(function (id) {
            var def = mod.results.filter(function (d) { return d.id === id; })[0];
            return h('tr', {}, h('th', { scope: 'row', text: def ? def.label : id }), h('td', { text: cell(sn.A, id) }), h('td', { text: cell(sn.B, id) }), h('td', { text: curCell(id) }));
          }))));
        if (sn.A && sn.B) {
          var dv = mod.vars.filter(function (v) { return JSON.stringify(sn.A.result.env[v.id]) !== JSON.stringify(sn.B.result.env[v.id]) && sn.A.result.visible[v.id]; });
          body.appendChild(h('p', { class: 'muted' }, dv.length ? 'Variáveis que diferem entre A e B: ' : 'A e B têm as mesmas variáveis.', dv.length ? dv.map(function (v) { return v.label + ' (' + UI.optLabel(v, sn.A.result.env[v.id]) + ' → ' + UI.optLabel(v, sn.B.result.env[v.id]) + ')'; }).join('; ') + '.' : null));
        }
      }

      function summary() {
        var r = store.result, lines = [mod.titulo, ''];
        mod.vars.forEach(function (v) { if (r.visible[v.id]) lines.push(v.label + ': ' + UI.optLabel(v, r.env[v.id])); });
        lines.push('');
        r.results.forEach(function (x) { if (!x.hidden && x.def.type !== 'dist') lines.push(x.def.label + ': ' + UI.fmtResult(x)); });
        lines.push('', 'Gerado pelo LUME Lab (protótipo). Fundamentos pendentes de validação editorial não devem ser citados sem conferência.');
        return lines.join('\n');
      }

      function renderPred(r) {
        var d = mod.predict, resObj = r.results.filter(function (x) { return x.id === d.result; })[0], truth = resObj && !resObj.hidden ? String(resObj.value) : null;
        clear(predBox);
        if (!predOn || truth === null) { predBox.hidden = true; return false; }
        predBox.hidden = false;
        var opts = UI.distinct(mod, d.result);
        if (opts.indexOf(truth) < 0) opts = opts.concat([truth]);
        if (pred && pred.sig !== UI.signature(store)) pred = null;
        var chave = 'predict:' + mod.id;
        var excluir = store.progress[chave] ? UI.excluir('Excluir histórico de previsões',
          'Apaga as previsões deste laboratório e libera uma nova resposta. A recordação ativa e os cenários ficam preservados.', function () {
            pred = null;
            store.clearProgress([chave]);
            predBox.querySelector('input').focus();
          }) : null;
        if (!pred) {
          var name = 'pr-' + Math.random().toString(36).slice(2, 6), chosen = null;
          var btn = h('button', { type: 'button', class: 'btn primary', disabled: true, on: { click: function () { pred = { sig: UI.signature(store), guess: chosen, ok: chosen === truth, truth: truth }; store.track('predict:' + mod.id, pred.ok); } } }, 'Conferir previsão');
          predBox.appendChild(h('fieldset', {}, h('legend', { text: d.pergunta }), opts.map(function (o) {
            return h('label', { class: 'opt' }, h('input', { type: 'radio', name: name, on: { change: function () { chosen = o; btn.disabled = false; } } }), h('span', { text: o }));
          })));
          predBox.appendChild(h('div', { class: 'acoes-estudo' }, btn, excluir));
          return true;
        }
        predBox.appendChild(h('div', { class: 'pred-out ' + (pred.ok ? 'ok' : 'no'), role: 'status' },
          h('strong', { text: pred.ok ? 'Previsão correta.' : 'Previsão diferente do resultado.' }), ' Você previu “' + pred.guess + '”. O modelo resulta em “' + pred.truth + '”.'));
        if (excluir) predBox.appendChild(excluir);
        return false;
      }

      /* "O que mudou": causa (variável), consequência (resultado), regras que entraram e saíram, com a base de cada uma. */
      function renderDiff(df) {
        var box = h('div', { class: 'diff-in' }, h('strong', { text: 'O que mudou' }));
        box.appendChild(h('p', { class: 'dline' }, h('span', { class: 'dk', text: 'Você alterou' }), df.vars.map(function (c, i) {
          return h('span', { class: 'chg' }, c.label + ': ', h('span', { class: 'from', text: c.from === undefined ? 'não se aplicava' : UI.optLabel(c.v, c.from) }), ' → ', h('span', { class: 'to', text: c.to === undefined ? 'deixou de se aplicar' : UI.optLabel(c.v, c.to) }));
        })));
        if (df.res.length) box.appendChild(h('p', { class: 'dline' }, h('span', { class: 'dk', text: 'Consequência' }), df.res.map(function (c, i) {
          return h('span', { class: 'chg' }, c.label + ': ', h('span', { class: 'from', text: U.fmt(c.from, c.fmt) }), ' → ', h('span', { class: 'to', text: U.fmt(c.to, c.fmt) }));
        })));
        function lst(title, arr, cls) {
          if (!arr.length) return null;
          return h('div', { class: 'dline' }, h('span', { class: 'dk', text: title }), h('ul', { class: 'dmsgs ' + cls }, arr.map(function (m) {
            return h('li', {}, UI.kindTag(m.k), h('span', { class: 'dt', text: m.t }), m.b && m.b.length ? h('span', { class: 'dbase' }, UI.basisChips(m.b)) : null);
          })));
        }
        var inn = lst('Passou a incidir', df.msgsIn, 'in'), out = lst('Deixou de incidir', df.msgsOut, 'out');
        if (inn) box.appendChild(inn); if (out) box.appendChild(out);
        return box;
      }

      function update() {
        var r = store.result, env = r.env, i, errBy = {};
        (r.errors || []).forEach(function (e) { if (e.var) errBy[e.var] = e.msg; });
        mod.vars.forEach(function (v) { ctls[v.id].sync(env[v.id], r.visible[v.id]); ctls[v.id].err(errBy[v.id]); });
        if (r.invalid) {
          mod.vars.forEach(function (v) { ctls[v.id].mark(null); }); sensList.hidden = true; predBox.hidden = true;
          clear(resHost); resHost.appendChild(UI.invalidBox(r, mod)); clear(diffHost); clear(msgHost); clear(filterHost);
          msgHost.appendChild(h('li', { class: 'muted', text: 'Os fundamentos voltam quando o cenário for válido.' }));
          renderAB(); return;
        }
        /* variáveis decisivas */
        if (sensOn) {
          var s = L.sensitivity(mod, store.state), by = {};
          s.forEach(function (x) { by[x.id] = x; });
          mod.vars.forEach(function (v) { ctls[v.id].mark(by[v.id]); });
          sensList.hidden = false; clear(sensList);
          var dec = s.filter(function (x) { return x.decisive; });
          sensList.appendChild(h('p', { class: 'muted' }, dec.length ? 'Variáveis que mudam o resultado a partir deste cenário (uma de cada vez): ' + dec.map(function (x) { return x.label; }).join('; ') + '.' : 'Nenhuma variável isolada muda o resultado a partir deste cenário.'));
        } else { mod.vars.forEach(function (v) { ctls[v.id].mark(null); }); sensList.hidden = true; }
        /* previsão */
        var masked = predToggle ? renderPred(r) : false;
        var ct = UI.contraste && !masked ? UI.contraste.alvos(store) : null;
        if (ct) ct.abertos = ctAbertos;
        renderResults(resHost, r.results, env, masked, ct);
        /* o que mudou */
        clear(diffHost);
        if (!masked) {
          var df = store.diff();
          if (df.vars && df.vars.length && (df.res.length || df.msgsIn.length || df.msgsOut.length)) diffHost.appendChild(renderDiff(df));
          else if (df.vars && df.vars.length) diffHost.appendChild(h('div', { class: 'diff-in quiet' }, h('strong', { text: 'O que mudou' }), h('p', { class: 'muted', text: 'Você alterou ' + df.vars.map(function (c) { return c.label.toLowerCase(); }).join(', ') + '. Nenhum resultado nem fundamento mudou: neste cenário, esse fato não é decisivo.' })));
        }
        /* fundamentos */
        clear(msgHost); clear(filterHost);
        if (masked) { msgHost.appendChild(h('li', { class: 'masked', text: 'Os fundamentos aparecem depois da previsão.' })); }
        else {
          var counts = {}; r.msgs.forEach(function (m) { counts[m.k] = (counts[m.k] || 0) + 1; });
          Object.keys(UI.KIND).forEach(function (k) {
            if (!counts[k]) return;
            filterHost.appendChild(h('label', { class: 'fchip k-' + k }, h('input', { type: 'checkbox', checked: !hidden[k], on: { change: function (e) { hidden[k] = !e.target.checked; update(); } } }), UI.KIND[k].g + ' ' + UI.KIND[k].l + ' (' + counts[k] + ')'));
          });
          var shown = r.msgs.filter(function (m) { return !hidden[m.k]; });
          var ctAviso = ct ? UI.contraste.aviso(store, ['juris', 'controversia'].filter(function (k) { return hidden[k] && counts[k]; }), resHost) : null;
          if (ctAviso) msgHost.appendChild(ctAviso);
          if (!shown.length) msgHost.appendChild(h('li', { class: 'muted', text: 'Nenhum fundamento para exibir neste cenário.' }));
          shown.forEach(function (m) { msgHost.appendChild(msgCard(m)); });
        }
        renderAB();
      }

      host.appendChild(h('div', { class: 'sim' },
        h('section', { class: 'sim-in', 'aria-label': 'Variáveis' }, h('div', { class: 'sim-bar' }, h('h2', { text: 'Variáveis' }), actions), sensList, ctlHost, h('div', { class: 'sim-extra' }, predToggle, ab)),
        h('section', { class: 'sim-out', 'aria-label': 'Resultado' },
          h('div', { class: 'so-a' }, h('h2', { text: 'Resultado' }), predBox, resHost, diffHost),
          h('div', { class: 'so-b' }, h('h2', { class: 'sub', text: 'Fundamentos' }), filterHost, msgHost,
            h('p', { class: 'legend muted' }, 'Cada fundamento mostra a natureza da afirmação e o estado de validação da norma que a sustenta. Clique em uma norma para ver a síntese, o status e onde ela é usada.')))));
      ctx.sub(update); update();
    }
  });
})(window);
