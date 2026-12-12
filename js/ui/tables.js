/* LUME Lab — UI/tabelas: matriz comparativa dinâmica e combinador de cenários. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, UI = L.ui, h = UI.h, clear = UI.clear;

  UI.defComponent('comparison', {
    meta: { nome: 'Matriz comparativa dinâmica', funcao: 'Compara institutos lado a lado. A coluna que corresponde ao cenário atual é realçada, e é possível ver só o que diverge.', config: ['items[{id,label,a}]', 'rows[{l,v:{itemId:texto},b}]'], mecanismo: 'matriz de comparação de institutos semelhantes' },
    render: function (ctx) {
      var cfg = ctx.cfg, store = ctx.store, only = false, host = ctx.host, tbl = h('div', { class: 'cmp-wrap' });
      var count = h('p', { class: 'muted', role: 'status' });
      if (cfg.summary) UI.scenarioResult(ctx, cfg.summary);
      host.appendChild(h('div', { class: 'cmp-bar' }, h('label', { class: 'toggle-line' }, h('input', { type: 'checkbox', on: { change: function (e) { only = e.target.checked; update(); } } }), h('span', { text: 'Mostrar só o que diverge entre as colunas' }))));
      if (cfg.editor) host.appendChild(count);
      host.appendChild(tbl);
      function update() {
        var env = store.result.env, act = {};
        cfg.items.forEach(function (i) { act[i.id] = i.a === undefined ? false : !!L.dsl.ev(i.a, env); });
        /* contraste: coluna que só a aplicação (ou só a letra da lei) aciona no cenário atual */
        var lit = UI.contraste ? UI.contraste.envLei(store) : null, ctLado = {};
        if (lit) cfg.items.forEach(function (i) { if (i.a === undefined) return; var b = !!UI.contraste.ev(i.a, lit); if (b !== act[i.id]) ctLado[i.id] = act[i.id] ? 'aplicacao' : 'lei'; });
        var rows = cfg.rows.filter(function (r) { if (!only) return true; var vals = cfg.items.map(function (i) { return r.v[i.id] || ''; }); return vals.some(function (x) { return x !== vals[0]; }); });
        count.textContent = only ? rows.length + ' de ' + cfg.rows.length + ' aspectos têm diferenças entre as colunas.' : cfg.rows.length + ' aspectos em comparação.';
        clear(tbl);
        tbl.appendChild(h('table', { class: 'tbl cmp' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, h('span', { class: 'sr', text: 'Aspecto' })),
          cfg.items.map(function (i) {
            var label = i.state ? h('button', { type: 'button', class: 'btn cmp-choice', 'data-item': i.id, 'aria-pressed': String(act[i.id]),
              text: i.label, on: { click: function () {
                store.setMany(i.state);
                tbl.querySelector('[data-item="' + i.id + '"]').focus({ preventScroll: true });
              } } }) : i.label;
            return h('th', { scope: 'col', class: act[i.id] ? 'on' : '' }, label,
              act[i.id] ? h('span', { class: 'tag now', text: 'cenário atual' }) : null, ctLado[i.id] ? UI.contraste.marca(ctLado[i.id]) : null);
          }), h('th', { scope: 'col', text: 'Base' }))),
          h('tbody', {}, rows.length ? rows.map(function (r) {
            return h('tr', {}, h('th', { scope: 'row', text: r.l }), cfg.items.map(function (i) { return h('td', { class: act[i.id] ? 'on' : '', text: r.v[i.id] || '—' }); }), h('td', {}, UI.basisChips(r.b)));
          }) : h('tr', {}, h('td', { colspan: cfg.items.length + 2, class: 'muted', text: 'Nenhuma linha diverge.' })))));
      }
      ctx.sub(update); update();
    }
  });

  UI.defComponent('combiner', {
    meta: { nome: 'Combinador de cenários', funcao: 'Grade de duas variáveis com o resultado de cada combinação. Clicar em uma célula leva o cenário para ela.', config: ['rows{var}', 'cols{var,vals}', 'cell{expr,fmt,zeroWhen,indetWhen}'], mecanismo: 'combinador de cenários' },
    render: function (ctx) {
      var cfg = ctx.cfg, store = ctx.store, mod = ctx.mod, host = ctx.host;
      var grid = h('div', { class: 'grid-wrap' }), note = h('p', { class: 'muted' }), intro = h('p', { class: 'muted' });
      var profile = null;
      if (cfg.profiles) {
        profile = h('select', { on: { change: function () { store.setMany(cfg.profiles[profile.selectedIndex].state || {}); } } },
          cfg.profiles.map(function (p) { return h('option', { value: p.id, text: p.label }); }));
        var match = cfg.profiles.findIndex(function (p) { return p.a && L.dsl.ev(p.a, store.result.env); });
        profile.selectedIndex = match < 0 ? 0 : match;
        host.appendChild(h('label', { class: 'matrix-profile' }, h('span', { text: 'Comparar hipóteses' }), profile));
      }
      if (profile) host.appendChild(h('p', { class: 'muted', text: 'Selecionar uma hipótese carrega um exemplo. Cada célula altera as duas variáveis da tabela.' }));
      host.append(intro, grid, note);
      if (cfg.summary) UI.scenarioResult(ctx, cfg.summary);
      function getAxis(axis) {
        var v = mod.vars.find(function (item) { return item.id === axis.var; });
        var vals = axis.vals || (v.type === 'select' ? v.options.map(function (o) { return o.v; }) : [false, true]);
        return { v: v, vals: vals };
      }
      function update() {
        var p = profile ? cfg.profiles[profile.selectedIndex] : cfg, row = getAxis(p.rows), col = getAxis(p.cols);
        var vr = row.v, vc = col.v, rv = row.vals, cv = col.vals, formula = p.cell || cfg.cell;
        intro.textContent = p.note || cfg.note || '';
        var st = store.state, r0 = store.result, cells = [], max = 0;
        var focused = grid.contains(document.activeElement) ? document.activeElement.getAttribute('data-cell') : null;
        rv.forEach(function (rr) { cv.forEach(function (cc) {
          var s2 = U.clone(st); s2[vr.id] = rr; s2[vc.id] = cc;
          var rc = L.engine.run(mod, s2), env = rc.env, c = { r: rr, c: cc, now: r0.env[vr.id] === rr && r0.env[vc.id] === cc };
          if (rc.invalid) { c.t = 'erro'; c.k = 'zero'; c.err = true; }
          else if (formula.indetWhen !== undefined && L.dsl.ev(formula.indetWhen, env)) { c.t = 'indet.'; c.k = 'indet'; }
          else if (formula.zeroWhen !== undefined && L.dsl.ev(formula.zeroWhen, env)) { c.t = '—'; c.k = 'zero'; }
          else { var val = L.dsl.ev(formula.expr, env); c.val = val; c.t = U.fmt(val, formula.fmt); c.k = 'v'; if (typeof val === 'number' && val > max) max = val; }
          cells.push(c);
        }); });
        clear(grid);
        var t = h('table', { class: 'tbl combo' }, h('caption', { class: 'sr', text: 'Combinações de ' + vr.label + ' e ' + vc.label }),
          h('thead', {}, h('tr', {}, h('th', { scope: 'col', class: 'corner' }, h('span', { class: 'ax-r', text: vr.label }), h('span', { class: 'ax-c', text: vc.label + ' →' })), cv.map(function (c) { return h('th', { scope: 'col', text: UI.optLabel(vc, c) }); }))),
          h('tbody', {}, rv.map(function (rr) {
            return h('tr', {}, h('th', { scope: 'row', text: UI.optLabel(vr, rr) }), cv.map(function (cc) {
              var c = cells.filter(function (x) { return x.r === rr && x.c === cc; })[0], a = typeof c.val === 'number' && max > 0 ? Math.min(1, c.val / max) * 0.42 /* teto que mantém contraste AA do texto nos dois temas */ : 0;
              return h('td', {}, h('button', { type: 'button', class: 'cell k-' + c.k + (c.now ? ' now' : ''), 'data-cell': rv.indexOf(rr) + '-' + cv.indexOf(cc), style: a ? { background: 'color-mix(in srgb, var(--accent) ' + Math.round(a * 100) + '%, var(--surface))' } : null, 'aria-label': UI.optLabel(vr, rr) + ', ' + UI.optLabel(vc, cc) + ': ' + c.t, 'aria-current': c.now ? 'true' : 'false', on: { click: function () { var o = {}; o[vr.id] = rr; o[vc.id] = cc; store.setMany(o); } } }, c.t));
            }));
          })));
        grid.appendChild(t);
        if (focused) {
          var button = grid.querySelector('[data-cell="' + focused + '"]');
          if (button) button.focus({ preventScroll: true });
        }
        var hid = []; if (!r0.visible[vr.id]) hid.push(vr.label); if (!r0.visible[vc.id]) hid.push(vc.label);
        note.textContent = hid.length ? 'Atenção: ' + hid.join(' e ') + ' não se aplica ao cenário atual, então a grade pode não variar nesse eixo.' : '';
      }
      ctx.sub(update); update();
    }
  });
})(window);
