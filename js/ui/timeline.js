/* LUME Lab — UI/linha do tempo: trechos de contagem, marcos arrastáveis (mouse, toque e teclado) ligados às variáveis de data. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, UI = L.ui, h = UI.h, svg = UI.svg, clear = UI.clear;
  var ST = { ok: 'Decorrido sem consumar', aberta: 'Em curso', prescrita: 'Consumado', moot: 'Prejudicado', int: 'Interrupção' };

  function ticks(d0, d1) {
    var out = [], span = d1 - d0, y0 = +U.fromDn(d0).slice(0, 4), y1 = +U.fromDn(d1).slice(0, 4), y, m;
    if (span > 365 * 3) { var stp = span > 365 * 14 ? 2 : 1; for (y = y0; y <= y1 + 1; y += stp) out.push({ d: U.dn(y + '-01-01'), t: String(y), major: true }); }
    else if (span > 200) { for (y = y0; y <= y1 + 1; y++) for (m = 1; m <= 12; m += 3) out.push({ d: U.dn(y + '-' + (m < 10 ? '0' : '') + m + '-01'), t: (m === 1 ? String(y) : (m < 10 ? '0' : '') + m + '/' + String(y).slice(2)), major: m === 1 }); }
    else { var cur = d0 - (d0 + 4) % 7 + 1; for (; cur <= d1; cur += 14) out.push({ d: cur, t: U.fmtDate(U.fromDn(cur)).slice(0, 5), major: false }); }
    return out.filter(function (t) { return t.d >= d0 && t.d <= d1; });
  }

  UI.defComponent('timeline', {
    meta: { nome: 'Linha do tempo dinâmica', funcao: 'Trechos de prazo e marcos temporais. Arrastar um marco altera a variável de data correspondente e recalcula tudo.', config: ['bars (nome do resultado)', 'marks (nome do resultado)'], mecanismo: 'linha do tempo dinâmica, relógios de prazo' },
    render: function (ctx) {
      var store = ctx.store, host = ctx.host, cfg = ctx.cfg, W = 980, PAD = 36, frozen = null, focusId = null, drag = null;
      var box = h('div', { class: 'tl' }), table = h('div', { class: 'tl-table' }), hint = h('p', { class: 'muted', text: 'Arraste um marco (círculo no alto) ou use as setas do teclado: uma seta move um dia; Shift, trinta dias; Page Up e Page Down, um ano.' });
      host.appendChild(hint); host.appendChild(box); host.appendChild(table);

      function domain(bars, marks) {
        if (frozen) return frozen;
        var ds = [];
        bars.forEach(function (b) { ds.push(U.dn(b.from), U.dn(b.to), U.dn(b.last)); });
        marks.forEach(function (m) { ds.push(U.dn(m.date)); });
        var lo = Math.min.apply(null, ds), hi = Math.max.apply(null, ds), pad = Math.max(10, Math.round((hi - lo) * 0.04));
        return { d0: lo - pad, d1: hi + pad };
      }

      function render() {
        var r = store.result, env = r.env, bars = env[cfg.bars] || [], marks = env[cfg.marks] || [], dom = domain(bars, marks), d0 = dom.d0, d1 = dom.d1, span = Math.max(1, d1 - d0);
        function X(d) { return PAD + (U.dn(d) - d0) / span * (W - 2 * PAD); }
        function toDate(px) { return U.fromDn(Math.round(d0 + (px - PAD) / (W - 2 * PAD) * span)); }
        var rowH = 46, top = 124, H = top + bars.length * rowH + 40;
        var s = svg('svg', { class: 'tl-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'Linha do tempo com ' + bars.length + ' trechos e ' + marks.length + ' marcos' });
        var axisY = H - 24;
        ticks(d0, d1).forEach(function (t) {
          var x = PAD + (t.d - d0) / span * (W - 2 * PAD);
          s.appendChild(svg('line', { x1: x, x2: x, y1: top - 10, y2: axisY, class: 'tl-grid' + (t.major ? ' major' : '') }));
          s.appendChild(svg('text', { x: x, y: axisY + 16, class: 'tl-tick', 'text-anchor': 'middle', text: t.t }));
        });
        s.appendChild(svg('line', { x1: PAD, x2: W - PAD, y1: axisY, y2: axisY, class: 'tl-axis' }));
        bars.forEach(function (b, i) {
          var y = top + i * rowH, x1 = X(b.from), x2 = Math.max(x1 + 2, X(b.to)), lastX = X(b.last);
          s.appendChild(svg('text', { x: Math.max(PAD, x1), y: y - 6, class: 'tl-bl', text: b.label }));
          s.appendChild(svg('rect', { x: x1, y: y, width: Math.max(2, x2 - x1), height: 18, rx: 4, class: 'tl-bar st-' + b.status + (b.open ? ' open' : '') }));
          if (b.kind !== 'int') {
            s.appendChild(svg('line', { x1: lastX, x2: lastX, y1: y - 3, y2: y + 22, class: 'tl-last' + (b.over ? ' over' : '') }));
            var late = lastX > W - 190; s.appendChild(svg('text', { x: late ? lastX - 5 : lastX + 5, y: y + 34, class: 'tl-lt', 'text-anchor': late ? 'end' : 'start', text: 'último dia ' + U.fmtDate(b.last) }));
          }
          if (b.pause) s.appendChild(svg('text', { x: x1 + 4, y: y + 13, class: 'tl-in', text: '+' + b.pause + ' d suspensos' }));
        });
        var ordered = marks.slice().sort(function (a, b) { return U.dn(a.date) - U.dn(b.date); });
        ordered.forEach(function (m, i) {
          var x = X(m.date), vis = m.v ? r.visible[m.v] !== false : false, ty = 40 + (i % 3) * 26;
          s.appendChild(svg('line', { x1: x, x2: x, y1: ty + 6, y2: axisY, class: 'tl-mark' + (m.id === 'ref' ? ' ref' : '') }));
          var ga = { class: 'tl-handle' + (vis ? ' drag' : ''), tabindex: vis ? '0' : '-1', role: vis ? 'slider' : 'img', 'data-mark': m.id, 'aria-label': m.label + (vis ? '' : ': ' + U.fmtDate(m.date)) };
          if (vis) { ga['aria-valuetext'] = U.fmtDate(m.date); ga['aria-valuenow'] = U.dn(m.date); ga['aria-valuemin'] = U.dn(U.MIN_DATE); ga['aria-valuemax'] = U.dn(U.MAX_DATE); ga['aria-orientation'] = 'horizontal'; }
          var g = svg('g', ga);
          g.appendChild(svg('circle', { cx: x, cy: ty, r: 7, class: 'tl-dot' }));
          var anc = x > W - 130 ? 'end' : x < 130 ? 'start' : 'middle';
          g.appendChild(svg('text', { x: x, y: ty - 21, 'text-anchor': anc, class: 'tl-ml', text: m.label }));
          g.appendChild(svg('text', { x: x, y: ty - 10, 'text-anchor': anc, class: 'tl-md', text: U.fmtDate(m.date) }));
          if (vis) {
            g.addEventListener('pointerdown', function (e) {
              e.preventDefault(); frozen = { d0: d0, d1: d1 };
              var rect = s.getBoundingClientRect(), sc = W / rect.width;
              drag = { v: m.v, sc: sc, left: rect.left };
              focusId = m.id;
              function mv(ev) { var px = (ev.clientX - drag.left) * drag.sc; var nd = toDate(Math.max(PAD, Math.min(W - PAD, px))); if (nd !== store.result.env[drag.v]) store.set(drag.v, nd); }
              function up() { G.removeEventListener('pointermove', mv); G.removeEventListener('pointerup', up); G.removeEventListener('pointercancel', up); drag = null; frozen = null; render(); }
              G.addEventListener('pointermove', mv); G.addEventListener('pointerup', up); G.addEventListener('pointercancel', up);
            });
            g.addEventListener('keydown', function (e) {
              var step = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1, PageDown: -365, PageUp: 365 }[e.key];
              if (step === undefined) return; e.preventDefault();
              if (e.shiftKey && Math.abs(step) === 1) step *= 30;
              focusId = m.id; store.set(m.v, U.addDays(m.date, step));
            });
          }
          s.appendChild(g);
        });
        clear(box); box.appendChild(s);
        if (focusId) { var f = s.querySelector('[data-mark="' + focusId + '"]'); if (f && f.getAttribute('tabindex') === '0') f.focus(); }
        /* tabela equivalente (acessível) */
        clear(table);
        table.appendChild(h('table', { class: 'tbl' }, h('caption', { class: 'sr', text: 'Trechos da linha do tempo' }),
          h('thead', {}, h('tr', {}, ['Trecho', 'Prazo', 'Último dia', 'Situação', 'Base'].map(function (t) { return h('th', { scope: 'col', text: t }); }))),
          h('tbody', {}, bars.map(function (b) {
            return h('tr', { class: 'st-' + b.status }, h('th', { scope: 'row', text: b.label }), h('td', { text: b.kind === 'int' ? b.termTxt : b.termTxt || '—' }), h('td', { text: b.kind === 'int' ? U.fmtDate(b.to) + ' (fim da interrupção)' : U.fmtDate(b.last) }),
              h('td', {}, h('span', { class: 'pill st-' + b.status, text: ST[b.status] || b.status }), b.note ? h('span', { class: 'muted block', text: b.note }) : null), h('td', {}, UI.basisChips(b.basis)));
          }))));
      }
      ctx.sub(function () { if (!drag) render(); else render(); });
      render();
    }
  });
})(window);
