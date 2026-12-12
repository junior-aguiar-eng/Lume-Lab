/* LUME Lab — UI/grafo: motor de camadas compartilhado por árvore de decisão, organograma e fluxograma; mapa de correlação normativa. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, UI = L.ui, h = UI.h, svg = UI.svg, clear = UI.clear;

  /* ---------- layout em camadas ---------- */
  UI.layoutLayers = function (nodes, edges, o) {
    o = o || {};
    var W = o.w || 176, H = o.h || 58, gx = o.gx || 28, gy = o.gy || 56, i, j, layer = {}, par = {}, chi = {}, byId = {};
    nodes.forEach(function (n) { layer[n.id] = 0; par[n.id] = []; chi[n.id] = []; byId[n.id] = n; });
    edges.forEach(function (e) { if (byId[e.f] && byId[e.t]) { par[e.t].push(e.f); chi[e.f].push(e.t); } });
    for (i = 0; i < nodes.length + 1; i++) {
      var moved = false;
      edges.forEach(function (e) { if (byId[e.f] && byId[e.t] && layer[e.t] < layer[e.f] + 1) { layer[e.t] = layer[e.f] + 1; moved = true; } });
      if (!moved) break;
    }
    var max = 0; nodes.forEach(function (n) { if (layer[n.id] > max) max = layer[n.id]; });
    var groups = []; for (i = 0; i <= max; i++) groups.push([]);
    nodes.forEach(function (n) { groups[layer[n.id]].push(n.id); });
    function idx(l, id) { return groups[l].indexOf(id); }
    function bary(ids, l, ref, dir) {
      var key = {};
      ids.forEach(function (id) { var rs = (dir < 0 ? par : chi)[id].map(function (x) { return idx(ref, x); }).filter(function (x) { return x >= 0; }); key[id] = rs.length ? rs.reduce(function (a, b) { return a + b; }, 0) / rs.length : idx(l, id); });
      return ids.map(function (id, k) { return { id: id, k: key[id], o: k }; }).sort(function (a, b) { return a.k - b.k || a.o - b.o; }).map(function (x) { return x.id; });
    }
    for (var pass = 0; pass < 3; pass++) {
      for (i = 1; i <= max; i++) groups[i] = bary(groups[i], i, i - 1, -1);
      for (i = max - 1; i >= 0; i--) groups[i] = bary(groups[i], i, i + 1, 1);
    }
    for (i = 1; i <= max; i++) groups[i] = bary(groups[i], i, i - 1, -1);  /* v0.2.16: passada final de cima para baixo, para os filhos ficarem sob o próprio pai */
    var widest = 0; groups.forEach(function (g) { widest = Math.max(widest, g.length); });
    var totalW = Math.max(W, widest * W + (widest - 1) * gx), pos = {};
    groups.forEach(function (g, l) {
      var lw = g.length * W + (g.length - 1) * gx, x0 = (totalW - lw) / 2;
      g.forEach(function (id, k) { pos[id] = { x: x0 + k * (W + gx), y: l * (H + gy), l: l }; });
    });
    return { pos: pos, w: totalW, h: (max + 1) * H + max * gy, nodeW: W, nodeH: H };
  };

  function edgePath(a, b, lay) {
    var x1 = a.x + lay.nodeW / 2, y1 = a.y + lay.nodeH, x2 = b.x + lay.nodeW / 2, y2 = b.y, dy = Math.max(24, (y2 - y1) / 2);
    return { d: 'M' + x1 + ' ' + y1 + ' C' + x1 + ' ' + (y1 + dy) + ' ' + x2 + ' ' + (y2 - dy) + ' ' + x2 + ' ' + y2, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 };
  }

  /* núcleo compartilhado: renderiza grafo em camadas e devolve update(). cfg: nodes, edges, mode 'path'|'active' */
  function graphView(ctx, nodes, edges, mode) {
    var store = ctx.store, mod = ctx.mod, host = ctx.host, lay = UI.layoutLayers(nodes, edges), sel = null, userSel = false, ctl = null, ctlVar = null, infoNode = null;
    var wrap = h('div', { class: 'gwrap', tabindex: '0', role: 'group', 'aria-label': 'Diagrama' }), stage = h('div', { class: 'gstage', style: { width: lay.w + 'px', height: lay.h + 'px' } });
    var svgEl = svg('svg', { class: 'gedges', width: lay.w, height: lay.h, viewBox: '0 0 ' + lay.w + ' ' + lay.h, 'aria-hidden': 'true' });
    var defs = svg('defs', {}, svg('marker', { id: 'ar-' + mod.id.replace(/\W/g, ''), viewBox: '0 0 10 10', refX: '9', refY: '5', markerUnits: 'userSpaceOnUse', markerWidth: '10', markerHeight: '10', orient: 'auto-start-reverse' }, svg('path', { d: 'M0 0 L10 5 L0 10 z', class: 'arrow' })));
    svgEl.appendChild(defs);
    var edgeEls = edges.map(function (e) {
      var a = lay.pos[e.f], b = lay.pos[e.t]; if (!a || !b) return null;
      var p = edgePath(a, b, lay);
      var path = svg('path', { d: p.d, class: 'gedge', 'marker-end': 'url(#ar-' + mod.id.replace(/\W/g, '') + ')' });
      var lab = e.l ? svg('text', { x: p.mx, y: p.my, class: 'glabel', 'text-anchor': 'middle', text: e.l }) : null;
      svgEl.appendChild(path); if (lab) svgEl.appendChild(lab);
      return { e: e, path: path, lab: lab };
    }).filter(Boolean);
    var nodeEls = {};
    nodes.forEach(function (n) {
      var p = lay.pos[n.id];
      var el = h('button', { type: 'button', class: 'gnode kind-' + (n.kind || 'q'), 'data-id': n.id, style: { left: p.x + 'px', top: p.y + 'px', width: lay.nodeW + 'px', height: lay.nodeH + 'px' }, on: { click: function () { sel = n.id; userSel = true; update(); } } },
        h('span', { class: 'gl', text: n.label }), n.sub ? h('span', { class: 'gs', text: n.sub }) : null, h('span', { class: 'ga' }));
      nodeEls[n.id] = el; stage.appendChild(el);
    });
    stage.insertBefore(svgEl, stage.firstChild); wrap.appendChild(stage);
    var info = h('div', { class: 'ginfo', 'aria-live': 'polite' });
    var alt = h('p', { class: 'sr', 'aria-live': 'polite' }); /* alternativa textual do estado do grafo */
    var guided = ctx.cfg.guided, trail = h('nav', { class: 'scenario-trail', 'aria-label': 'Etapas do caminho atual' }), answers = h('div');
    if (guided) host.append(trail, info, answers, wrap, alt);
    else host.append(wrap, alt, info);
    var byId = {}; nodes.forEach(function (n) { byId[n.id] = n; });

    /* contraste: nós acionados (ou no caminho) pela leitura literal, para marcar o ramo que só existe pela aplicação */
    function acionadosLei(env) {
      var on = {};
      if (mode !== 'path') { nodes.forEach(function (n) { if (n.a !== undefined && UI.contraste.ev(n.a, env)) on[n.id] = 1; }); return on; }
      var hasParent = {}, q, act = edgeEls.map(function (x) { return x.e.w === undefined ? true : !!UI.contraste.ev(x.e.w, env); });
      edges.forEach(function (e) { hasParent[e.t] = 1; });
      q = nodes.filter(function (n) { return !hasParent[n.id]; }).map(function (n) { return n.id; });
      q.forEach(function (id) { on[id] = 1; });
      while (q.length) { var cur = q.shift(); edgeEls.forEach(function (x, k) { if (x.e.f === cur && act[k] && !on[x.e.t]) { on[x.e.t] = 1; q.push(x.e.t); } }); }
      return on;
    }
    function marcarContraste(isOn) {
      var lit = UI.contraste ? UI.contraste.envLei(store) : null, so = [];
      if (!lit) return;
      var litOn = acionadosLei(lit);
      nodes.forEach(function (n) {
        var a = !!isOn(n), b = !!litOn[n.id]; if (a === b || (mode !== 'path' && n.a === undefined)) return;
        var lado = a ? 'aplicacao' : 'lei', el = nodeEls[n.id];
        el.classList.add('ct', 'ct-' + lado);
        el.setAttribute('aria-label', el.getAttribute('aria-label') + (a ? ' — só pela jurisprudência' : ' — pela letra da lei'));
        if (a) so.push(n.label);
      });
      if (so.length) alt.textContent += ' Só pela jurisprudência: ' + so.join('; ') + '.';
    }

    function update() {
      var env = store.result.env, active = {}, onPath = {}, i;
      edgeEls.forEach(function (x) { active[edgeEls.indexOf(x)] = x.e.w === undefined ? true : !!L.dsl.ev(x.e.w, env); });
      var last = null;
      if (mode === 'path') {
        var hasParent = {}; edges.forEach(function (e) { hasParent[e.t] = 1; });
        var q = nodes.filter(function (n) { return !hasParent[n.id]; }).map(function (n) { return n.id; }); q.forEach(function (id) { onPath[id] = 1; });
        var edgeOn = {}, visited = [];
        while (q.length) {
          var cur = q.shift(); last = cur; visited.push(byId[cur]);
          edgeEls.forEach(function (x, k) { if (x.e.f === cur && active[k]) { edgeOn[k] = 1; if (!onPath[x.e.t]) { onPath[x.e.t] = 1; q.push(x.e.t); } } });
        }
        edgeEls.forEach(function (x, k) { x.path.setAttribute('class', 'gedge' + (edgeOn[k] ? ' on' : active[k] ? ' act' : '')); if (x.lab) x.lab.setAttribute('class', 'glabel' + (edgeOn[k] ? ' on' : '')); });
        var endOn = nodes.filter(function (n) { return n.kind === 'end' && onPath[n.id]; });
        nodes.forEach(function (n) {
          var el = nodeEls[n.id], cls = 'gnode kind-' + (n.kind || 'q') + (onPath[n.id] ? ' on' : ' off') + (n.kind === 'end' && onPath[n.id] ? ' result' : '') + (sel === n.id ? ' sel' : '');
          el.setAttribute('class', cls); el.setAttribute('aria-current', n.kind === 'end' && onPath[n.id] ? 'true' : 'false');
          el.setAttribute('aria-label', n.label + (onPath[n.id] ? (n.kind === 'end' ? ' — desfecho do cenário atual' : ' — no caminho do cenário atual') : ' — fora do caminho'));
          var an = el.querySelector('.ga');
          if (n.ask) { var v = mod.vars.filter(function (x) { return x.id === n.ask; })[0]; an.textContent = v ? (store.result.visible[v.id] ? UI.optLabel(v, env[v.id]) : 'não se aplica') : ''; } else an.textContent = '';
        });
        if (!userSel || !byId[sel]) sel = guided ? nodes[0].id : endOn.length ? endOn[0].id : last;
        if (guided) {
          clear(trail);
          trail.appendChild(h('ol', {}, visited.map(function (n) {
            return h('li', {}, h('button', { type: 'button', class: 'btn', text: n.label,
              'aria-current': n.id === sel ? 'step' : null, on: { click: function () {
                sel = n.id; userSel = true; update(); info.querySelector('h3').focus();
              } } }));
          })));
        }
        alt.textContent = 'Caminho do cenário atual: ' + visited.map(function (n) { return n.label; }).join(' → ') + '.';
        marcarContraste(function (n) { return onPath[n.id]; });
      } else {
        nodes.forEach(function (n) {
          var on = n.a === undefined ? null : !!L.dsl.ev(n.a, env);
          nodeEls[n.id].setAttribute('class', 'gnode kind-' + (n.kind || 'q') + (on === true ? ' on result' : on === false ? ' off' : '') + (sel === n.id ? ' sel' : ''));
          nodeEls[n.id].setAttribute('aria-label', n.label + (on === true ? ' — acionado no cenário atual' : on === false ? ' — não acionado' : ''));
        });
        var act = nodes.filter(function (n) { return n.a !== undefined && L.dsl.ev(n.a, env); }).map(function (n) { return n.label; });
        alt.textContent = act.length ? 'Acionados no cenário atual: ' + act.join('; ') + '.' : 'Nenhum nó acionado no cenário atual.';
        marcarContraste(function (n) { return n.a !== undefined && L.dsl.ev(n.a, env); });
        edgeEls.forEach(function (x) { var on = x.e.f && byId[x.e.t] && byId[x.e.t].a !== undefined && !!L.dsl.ev(byId[x.e.t].a, env); x.path.setAttribute('class', 'gedge' + (on ? ' on' : '')); });
        if (!sel) sel = nodes[0].id;
      }
      var n = byId[sel]; if (!n) return;
      var hasCtl = n.ask ? mod.vars.filter(function (x) { return x.id === n.ask; })[0] : null;
      if (infoNode !== sel || (hasCtl && !(ctl && info.contains(ctl.el)))) {
        infoNode = sel; clear(info);
        info.appendChild(h('div', { class: 'ginfo-in' },
          h('h3', { text: n.label, tabindex: guided ? '-1' : null }), n.text ? h('p', { class: 'node-explanation', text: U.tpl(n.text, env) }) : n.sub ? h('p', { text: n.sub }) : null, UI.basisChips(n.b || []),
          hasCtl ? (ctl = UI.control(hasCtl, store), ctlVar = hasCtl.id, h('div', { class: 'ginfo-q' }, h('p', { class: 'muted', text: 'Altere a resposta desta pergunta e veja o caminho mudar:' }), ctl.el)) : (ctl = null, ctlVar = null, null),
          hasCtl ? h('p', { class: 'muted ginfo-na', hidden: true, text: 'Esta variável não se aplica ao cenário atual e não afeta o caminho.' }) : null));
      } else {
        /* mantém o controle (e o foco) e só atualiza o texto */
        var hd = info.querySelector('h3'); hd.textContent = n.label;
      }
      var explanation = info.querySelector('.node-explanation');
      if (explanation) explanation.textContent = U.tpl(n.text, env);
      if (hasCtl && ctl) { ctl.sync(env[hasCtl.id], true); var na = info.querySelector('.ginfo-na'); if (na) na.hidden = store.result.visible[hasCtl.id]; }
      if (guided) {
        clear(answers);
        var alternatives = edgeEls.filter(function (x) { return x.e.f === sel; });
        if (alternatives.length) answers.appendChild(h('ul', { class: 'scenario-branches', 'aria-label': 'Respostas possíveis desta pergunta' }, alternatives.map(function (x) {
          var e = x.e, chosen = !!(onPath[e.f] && active[edgeEls.indexOf(x)]);
          return h('li', { class: chosen ? 'chosen' : '' },
            h('strong', { text: e.l + ' · ' + byId[e.t].label }),
            chosen ? h('small', { class: 'branch-current', text: 'Resposta do cenário' }) : null,
            h('p', { text: e.text || byId[e.t].text || '' }), UI.basisChips(e.b || byId[e.t].b || []),
            h('div', { class: 'acoes-estudo' },
            e.state && onPath[e.f] ? h('button', { type: 'button', class: 'btn', text: 'Testar: ' + e.l, on: { click: function () {
              ctx.store.setMany(e.state); info.querySelector('h3').focus();
            } } }) : null,
            h('button', { type: 'button', class: 'btn ghost', text: 'Ver etapa: ' + e.l, on: { click: function () {
              sel = e.t; userSel = true; update(); info.querySelector('h3').focus();
            } } })));
        })));
      }
    }
    ctx.sub(update); update();
  }

  UI.defComponent('tree', {
    meta: { nome: 'Árvore de decisão e fluxograma', funcao: 'Grafo de perguntas e desfechos. O caminho percorrido pelo cenário atual fica destacado e cada pergunta pode ser respondida no próprio nó.', config: ['nodes[{id,label,kind,ask,text,b}]', 'edges[{f,t,l,w}]'], mecanismo: 'árvore de decisão, fluxograma processual' },
    render: function (ctx) {
      if (ctx.cfg.summary) UI.scenarioResult(ctx, ctx.cfg.summary);
      graphView(ctx, ctx.cfg.nodes, ctx.cfg.edges, 'path');
    }
  });

  UI.defComponent('organogram', {
    meta: { nome: 'Organograma interativo', funcao: 'Hierarquia de conceitos ou classes. Os nós que o cenário atual aciona ficam realçados.', config: ['root{id,label,sub,a,b,children[]}'], mecanismo: 'organograma de classes e institutos' },
    render: function (ctx) {
      var nodes = [], edges = [];
      (function walk(n, parent) { nodes.push({ id: n.id, label: n.label, sub: n.sub, a: n.a, b: n.b, kind: 'q', text: n.sub }); if (parent) edges.push({ f: parent, t: n.id }); (n.children || []).forEach(function (c) { walk(c, n.id); }); })(ctx.cfg.root, null);
      graphView(ctx, nodes, edges, 'active');
    }
  });

  /* ---------- mapa de correlação normativa ---------- */
  var EK = { fundamenta: 'fundamenta', remete: 'remete a', interpreta: 'interpreta', procedimento: 'dá o procedimento de', altera: 'altera a redação de', limita: 'limita a aplicação de', especial: 'prevalece, por especialidade, sobre' };
  var EKR = { fundamenta: 'fundamentado por ', interpreta: 'interpretado por ', procedimento: 'processado conforme ', altera: 'alterado por ', limita: 'limitado por ', especial: 'afastado, por especialidade, por ', remete: 'referido por ' };
  UI.defComponent('map', {
    meta: { nome: 'Mapa de correlação normativa', funcao: 'Liga Constituição, direito material, processo, legislação especial e jurisprudência. Itens acionados pelo cenário ficam realçados; as ligações têm tipo.', config: ['cols[]', 'items[{id,col,label,b,a}]', 'edges[{f,t,k}] — k: fundamenta, remete, interpreta, procedimento, altera, limita, especial'], mecanismo: 'mapa de correlação normativa' },
    render: function (ctx) {
      var cfg = ctx.cfg, store = ctx.store, host = ctx.host, itemEls = {}, sel = null;
      if (cfg.summary) UI.scenarioResult(ctx, cfg.summary);
      var cols = h('div', { class: 'mapcols' }), overlay = svg('svg', { class: 'mapsvg', 'aria-hidden': 'true' }), inner = h('div', { class: 'mapin' }, overlay, cols), box = h('div', { class: 'mapbox' }, inner), info = h('div', { class: 'ginfo', 'aria-live': 'polite' });
      var mk = svg('defs', {}, svg('marker', { id: 'mk-' + ctx.mod.id.replace(/\W/g, ''), viewBox: '0 0 10 10', refX: '9', refY: '5', markerUnits: 'userSpaceOnUse', markerWidth: '9', markerHeight: '9', orient: 'auto' }, svg('path', { d: 'M0 0 L10 5 L0 10 z', class: 'arrow' })));
      overlay.appendChild(mk);
      cfg.cols.filter(function (c) { return cfg.items.some(function (i) { return i.col === c.id; }); }).forEach(function (c) {
        var col = h('div', { class: 'mapcol' }, h('h3', { text: c.label }));
        cfg.items.filter(function (i) { return i.col === c.id; }).forEach(function (i) {
          var el = h('button', { type: 'button', class: 'mapitem', 'data-id': i.id, on: { click: function () {
            sel = i.id;
            update();
            if (cfg.abrirReferencia) UI.openNorma(i.b);
          }, mouseenter: function () { draw(i.id); }, mouseleave: function () { draw(sel); }, focus: function () { draw(i.id); }, blur: function () { draw(sel); } } }, i.label);
          itemEls[i.id] = el; col.appendChild(el);
        });
        cols.appendChild(col);
      });
      var legend = h('ul', { class: 'maplegend' }, Object.keys(EK).filter(function (k) { return cfg.edges.some(function (e) { return e.k === k; }); }).map(function (k) { return h('li', {}, svg('svg', { class: 'sw-svg', width: '34', height: '8', viewBox: '0 0 34 8', 'aria-hidden': 'true' }, svg('line', { x1: '1', y1: '4', x2: '33', y2: '4', class: 'medge on k-' + k })), EK[k]); })); /* amostra com o mesmo traço da ligação */
      var only = h('input', { type: 'checkbox', on: { change: function () { update(); } } });
      if (cfg.editor) {
        box.classList.add('mapbox-explorar');
        host.append(h('label', { class: 'toggle-line' }, only, 'Mostrar só as normas acionadas pelo cenário'), legend, info, box);
      } else host.append(legend, box, info);
      var active = {};
      function draw(focus) {
        var br = inner.getBoundingClientRect(); if (!br.width) return;
        overlay.setAttribute('width', br.width); overlay.setAttribute('height', br.height); overlay.setAttribute('viewBox', '0 0 ' + br.width + ' ' + br.height);
        Array.prototype.slice.call(overlay.querySelectorAll('.medge')).forEach(function (n) { overlay.removeChild(n); });
        var colIdx = {}; cfg.cols.forEach(function (c, i) { colIdx[c.id] = i; });
        var itemById = {}; cfg.items.forEach(function (i) { itemById[i.id] = i; });
        cfg.edges.forEach(function (e) {
          var A = itemEls[e.f], B = itemEls[e.t]; if (!A || !B || A.hidden || B.hidden) return;
          var a = A.getBoundingClientRect(), b = B.getBoundingClientRect(), ia = itemById[e.f], ib = itemById[e.t], ca = colIdx[ia.col], cb = colIdx[ib.col], x1, y1 = a.top - br.top + a.height / 2, x2, y2 = b.top - br.top + b.height / 2, d;
          if (ca === cb) { x1 = a.right - br.left; x2 = b.right - br.left; d = 'M' + x1 + ' ' + y1 + ' C' + (x1 + 34) + ' ' + y1 + ' ' + (x2 + 34) + ' ' + y2 + ' ' + x2 + ' ' + y2; }
          else if (ca < cb) { x1 = a.right - br.left; x2 = b.left - br.left; var m = (x1 + x2) / 2; d = 'M' + x1 + ' ' + y1 + ' C' + m + ' ' + y1 + ' ' + m + ' ' + y2 + ' ' + x2 + ' ' + y2; }
          else { x1 = a.left - br.left; x2 = b.right - br.left; var m2 = (x1 + x2) / 2; d = 'M' + x1 + ' ' + y1 + ' C' + m2 + ' ' + y1 + ' ' + m2 + ' ' + y2 + ' ' + x2 + ' ' + y2; }
          var both = active[e.f] && active[e.t], touch = focus && (e.f === focus || e.t === focus);
          overlay.appendChild(svg('path', { d: d, class: 'medge k-' + e.k + (both ? ' on' : '') + (touch ? ' hot' : '') + (focus && !touch ? ' dim' : ''), 'marker-end': 'url(#mk-' + ctx.mod.id.replace(/\W/g, '') + ')' }));
        });
      }
      function update() {
        var env = store.result.env;
        cfg.items.forEach(function (i) { active[i.id] = i.a === undefined ? false : !!L.dsl.ev(i.a, env); });
        if (only.checked && sel && !active[sel]) sel = null;
        cfg.items.forEach(function (i) {
          var el = itemEls[i.id], on = active[i.id];
          el.hidden = only.checked && !on;
          el.setAttribute('aria-label', i.label + (on ? ' — acionado no cenário atual' : ''));
          el.className = 'mapitem' + (on ? ' on' : '') + (sel === i.id ? ' sel' : '');
          el.setAttribute('aria-pressed', sel === i.id ? 'true' : 'false');
        });
        clear(info);
        var it = cfg.items.filter(function (i) { return i.id === sel; })[0];
        if (it) {
          var rel = cfg.edges.filter(function (e) { return e.f === it.id || e.t === it.id; }).map(function (e) { var o = cfg.items.filter(function (x) { return x.id === (e.f === it.id ? e.t : e.f); })[0]; return o ? (e.f === it.id ? 'este item ' + EK[e.k] + ' ' : 'é ' + EKR[e.k]) + o.label : null; }).filter(Boolean);
          var lits = cfg.abrirReferencia ? [] : [].concat(it.b || []).map(function (b) { return { b: b, ks: UI.textosDe ? UI.textosDe(b) : [] }; }).filter(function (x) { return x.ks.length; });
          var temLei = L.leiSeca && L.leiSeca[ctx.mod.id];
          info.appendChild(h('div', { class: 'ginfo-in' }, h('h3', { text: it.label }), h('p', { class: 'muted', text: active[it.id] ? 'Acionado pelo cenário atual.' : 'Não acionado pelo cenário atual.' }),
            it.text ? h('p', { text: U.tpl(it.text, env) }) : null, cfg.abrirReferencia ? null : UI.basisChips([].concat(it.b || [])), rel.length ? h('ul', { class: 'rel' }, rel.map(function (t) { return h('li', { text: t.charAt(0).toUpperCase() + t.slice(1) + '.' }); })) : null,
            lits.length ? h('div', { class: 'map-lit' }, lits.map(function (x) { return x.ks.map(function (k) { var t = L.textos[k]; return h('blockquote', { class: 'map-q' }, h('p', { class: 'map-qt', text: t.rot + (t.sigla ? ' do ' + t.sigla : '') }), t.partes.slice(0, 6).map(function (p) { return h('p', {}, p.rot ? h('strong', { text: p.rot + ' ' }) : null, p.txt); }), t.partes.length > 6 ? h('p', { class: 'muted', text: '…' }) : null); }); }),
              temLei ? h('p', {}, h('button', { type: 'button', class: 'btn', on: { click: function () { UI.openLeiSeca(ctx.mod.id, lits[0].ks[0], lits[0].b); } } }, 'Ler no contexto do instituto')) : null) : null));
        } else info.appendChild(h('div', { class: 'ginfo-in muted' }, 'Selecione um item para ver a norma e suas ligações. Itens realçados são os acionados pelo cenário atual.'));
        draw(sel);
      }
      ctx.sub(update);
      update();
      if (G.ResizeObserver) { var ro = new ResizeObserver(function () { draw(sel); }); ro.observe(inner); ctx.onDispose(function () { ro.disconnect(); }); }
      setTimeout(function () { draw(sel); }, 60);
    }
  });
})(window);
