/* LUME Lab — UI/núcleo: helper de DOM, proveniência, gaveta de norma, controles de variável.
   Nenhuma regra jurídica vive aqui: tudo vem do módulo (configuração) e do motor. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, UI = L.ui = L.ui || {};
  UI.components = {}; UI.stores = {}; UI.tabs = {};

  /* ---------- DOM ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag), i, k;
    attrs = attrs || {};
    for (k in attrs) {
      if (!U.has(attrs, k) || attrs[k] === undefined || attrs[k] === null || attrs[k] === false) continue;
      var v = attrs[k];
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style' && typeof v === 'object') { for (var s in v) el.style[s] = v[s]; }
      else if (k === 'on') { for (var ev in v) el.addEventListener(ev, v[ev]); }
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'hidden' || k === 'selected' || k === 'open') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(typeof c === 'object' && c.nodeType ? c : document.createTextNode(String(c)));
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  var NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs) {
    var el = document.createElementNS(NS, tag), k;
    attrs = attrs || {};
    for (k in attrs) if (U.has(attrs, k) && attrs[k] !== undefined && attrs[k] !== null) {
      if (k === 'text') el.textContent = attrs[k]; else if (k === 'on') { for (var ev in attrs.on) el.addEventListener(ev, attrs.on[ev]); } else el.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  UI.h = h; UI.svg = svg; UI.clear = clear;
  // O diálogo pertence à tela que pediu a exclusão. Sair da rota também o descarta.
  UI.excluir = function (nome, aviso, confirmar) {
    return h('button', { type: 'button', class: 'btn ghost', text: nome, on: { click: function (ev) {
      var origem = ev.currentTarget;
      var caixa = h('dialog', { class: 'exclusao', 'aria-label': nome, 'aria-describedby': 'aviso-exclusao',
        on: { close: function () { caixa.remove(); } } },
        h('h2', { text: nome + '?' }), h('p', { id: 'aviso-exclusao', text: aviso }),
        h('div', { class: 'acoes-estudo' },
          h('button', { type: 'button', class: 'btn', autofocus: true, text: 'Cancelar',
            on: { click: function () { caixa.close(); } } }),
          h('button', { type: 'button', class: 'btn primary', text: 'Confirmar exclusão',
            on: { click: function () { caixa.close(); confirmar(); } } })));
      origem.parentElement.appendChild(caixa);
      caixa.showModal();
    } } });
  };


  /* ---------- proveniência ---------- */
  UI.KIND = {
    lei: { l: 'Regra legal', g: '§' }, excecao: { l: 'Exceção normativa', g: '≠' }, juris: { l: 'Interpretação jurisprudencial', g: '⚖' },
    doutrina: { l: 'Divergência doutrinária', g: '¶' }, controversia: { l: 'Controvérsia interpretativa', g: '⇄' }, simpl: { l: 'Simplificação pedagógica', g: '≈' }
  };
  UI.STATUS = {
    pendente: { l: 'a validar', g: '○', d: 'Redigida pelo laboratório e ainda não conferida em fonte oficial ou por editor. Trate como hipótese de trabalho.' },
    conferida: { l: 'conferida', g: '◐', d: 'Conferida em fonte pública. Ainda sem validação editorial.' },
    validada: { l: 'validada', g: '●', d: 'Validada por editor responsável.' },
    'sem-base': { l: 'sem base', g: '–', d: 'A mensagem não aponta norma.' }
  };
  UI.kindTag = function (k) {
    var m = UI.KIND[k] || { l: k, g: '?' };
    return h('span', { class: 'tag kind k-' + k, title: m.l }, h('span', { class: 'g', 'aria-hidden': 'true', text: m.g }), m.l);
  };
  /* Modo editor: selos de conferência, motivo da pendência, notas editoriais (n.ed) e avisos say.ed.
     O site publicado é sempre a visão do estudante; no ambiente de desenvolvimento, ?aluno na URL mostra essa visão. */
  if (/[?&]aluno(?:[=&]|$)/.test((G.location && G.location.search) || '')) L.publico = true;
  UI.editor = function () { return !L.publico; };
  /* Para o estudante: só a fonte oficial e a data da consulta, e apenas de normas já conferidas. */
  UI.fonteOficial = function (n, cls) {
    if (!n || L.status(n) === 'pendente' || !(n.url || n.fonte)) return null;
    var nome = n.fonte || n.ref;
    return h('p', { class: cls || 'dw-src' }, 'Fonte oficial: ', n.url ? h('a', { href: n.url, target: '_blank', rel: 'noopener', text: nome }) : nome, n.conf ? ' · consulta em ' + U.fmtDate(n.conf) + '.' : '.');
  };
  UI.statusTag = function (st) {
    if (!UI.editor()) return null;
    var m = UI.STATUS[st] || UI.STATUS.pendente;
    return h('span', { class: 'tag st st-' + st, title: m.d }, h('span', { class: 'g', 'aria-hidden': 'true', text: m.g }), m.l);
  };
  UI.basisChips = function (ids, opts) {
    ids = ids || [];
    if (!ids.length) return h('span', { class: 'basis none', text: 'sem base normativa' });
    return h('span', { class: 'basis' }, ids.map(function (id) {
      var n = L.normas[id], st = n ? L.status(n) : 'sem-base';
      if (!UI.editor()) return h('button', { type: 'button', class: 'chip', title: n ? n.ref : id, on: { click: function (e) { e.stopPropagation(); UI.openNorma(id); } } }, n ? n.ref : id);
      return h('button', { type: 'button', class: 'chip st-' + st, title: (n ? n.ref : id) + ' — ' + UI.STATUS[st].l, on: { click: function (e) { e.stopPropagation(); UI.openNorma(id); } } },
        h('span', { class: 'g', 'aria-hidden': 'true', text: UI.STATUS[st].g }), n ? n.ref : id);
    }));
  };

  /* ---------- faixas de ações: o botão focado por teclado fica inteiro à vista ----------
     Com rolagem horizontal, o navegador não rola a faixa quando o botão focado já aparece em parte. */
  document.addEventListener('focusin', function (e) {
    var t = e.target, faixa = t && t.closest ? t.closest('.acoes-estudo, .mare-acoes') : null;
    if (!faixa || faixa === t || faixa.scrollWidth <= faixa.clientWidth) return;
    var a = t.getBoundingClientRect(), f = faixa.getBoundingClientRect(), folga = 6;
    if (a.left < f.left + folga) faixa.scrollLeft -= f.left + folga - a.left;
    else if (a.right > f.right - folga) faixa.scrollLeft += a.right - (f.right - folga);
  });

  /* ---------- gaveta de norma ---------- */
  var drawer, lastFocus;
  function ensureDrawer() {
    if (drawer) return drawer;
    drawer = h('div', { class: 'drawer', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dw-t', hidden: true });
    document.body.appendChild(drawer);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) UI.closeNorma(); });
    return drawer;
  }
  UI.closeNorma = function () { if (!drawer) return; drawer.hidden = true; document.body.classList.remove('has-drawer'); if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); };

  /* ---------- texto literal e lei seca (v0.2.8) ---------- */
  var DOCK = '(min-width: 1360px)';
  function docked() { return !!(G.matchMedia && G.matchMedia(DOCK).matches); }
  function modAtual() { var r = (location.hash || '').slice(1); return L.registry.byRoute ? L.registry.byRoute(r) : null; }
  function textosDe(id) { return ((L.normaTexto || {})[id] || []).filter(function (k) { return L.textos && L.textos[k]; }); }
  UI.textosDe = textosDe;
  function citadosNoCenario(mod) {
    var out = {}; if (!mod || !UI.stores || !UI.stores[mod.id]) return out;
    var r = UI.stores[mod.id].result; if (!r || r.invalid) return out;
    r.msgs.forEach(function (m) { (m.b || []).forEach(function (b) { textosDe(b).forEach(function (k) { out[k] = 1; }); }); });
    return out;
  }
  function interpretes(mod, chave) {
    var out = {}; (mod && mod.views || []).filter(function (v) { return v.type === 'map'; }).forEach(function (v) {
      var it = {}; v.items.forEach(function (i) { it[i.id] = i; });
      v.edges.forEach(function (e) { if (e.k !== 'interpreta') return; var dest = [].concat(it[e.t].b || []), src = [].concat(it[e.f].b || []);
        if (dest.some(function (b) { return textosDe(b).indexOf(chave) >= 0; })) src.forEach(function (b) { out[b] = 1; }); });
    });
    return Object.keys(out);
  }
  /* remissões: "art. 1.829", "arts. 1.836 e 1.837" viram links quando o dispositivo está no mesmo diploma e tem texto */
  function comRemissoes(txt, sigla, aoClicar) {
    var frag = document.createDocumentFragment(), re = /\b(arts?\.\s*)((?:\d\.)?\d{1,3}(?:\s*(?:,|e)\s*(?:\d\.)?\d{1,3})*)/gi, last = 0, m;
    var pref = { CC: 'cc:', CF: 'cf:', CPC: 'cpc:' }[sigla];
    while ((m = re.exec(txt))) {
      frag.appendChild(document.createTextNode(txt.slice(last, m.index) + m[1]));
      var nums = m[2], parts = nums.split(/(\s*(?:,|e)\s*)/);
      parts.forEach(function (p) {
        var k = pref ? pref + p.replace(/\./g, '') : null;
        if (k && /^\d/.test(p) && L.textos[k]) frag.appendChild(h('a', { href: '#', class: 'remis', 'data-k': k, on: { click: function (e) { e.preventDefault(); aoClicar(k); } } }, p));
        else frag.appendChild(document.createTextNode(p));
      });
      last = m.index + m[0].length;
    }
    frag.appendChild(document.createTextNode(txt.slice(last)));
    return frag;
  }
  function blocoTexto(k, o) {
    o = o || {}; var t = L.textos[k];
    /* contraste: na lei seca, o quadro recolhido substitui a linha "Interpretado por" e a incorpora sem duplicatas */
    var ct = o.contraste && UI.contraste ? UI.contraste.quadroTexto(k, o.interp) : null;
    var art = h('article', { class: 'lit' + (o.citado ? ' cit' : ''), id: o.anchor ? 'ls-' + k.replace(/[^a-z0-9]/gi, '-') : null, 'data-k': k },
      h('h4', { class: 'lit-t' }, h('span', { text: t.rot }), o.citado ? h('span', { class: 'tag now', text: 'citado no cenário do laboratório' }) : null, o.mostraDip ? h('span', { class: 'lit-dip', text: t.dip }) : null),
      t.nota ? h('p', { class: 'lit-nota' }, h('strong', { text: 'Atenção: ' }), t.nota.replace(/^Nota do laboratório: /, '')) : null,
      t.partes.map(function (p) {
        return h('div', { class: 'lit-p' + (p.id === 'cpt' || p.id === 'tese' ? ' cpt' : '') },
          h('p', {}, p.rot ? h('span', { class: 'lit-r', text: p.rot + ' ' }) : null, comRemissoes(p.txt, t.sigla, o.irPara || function (x) { UI.openLeiSeca(null, x); })),
          p.hist ? h('details', { class: 'lit-h' }, h('summary', { text: 'Redação vigente desde ' + U.fmtDate(p.desde) + ' — ver histórico' }),
            h('ol', {}, p.hist.map(function (v) { return h('li', {}, h('span', { class: 'lit-hd', text: U.fmtDate(v.data) + ' · ' + v.tipo + (v.por ? ' (' + v.por + ')' : '') }), h('span', { text: v.txt })); }))) : null);
      }),
      ct ? ct : o.interp && o.interp.length ? h('p', { class: 'lit-i' }, 'Interpretado por: ', o.interp.map(function (b) { return UI.basisChips([b]); })) : null,
      h('p', { class: 'lit-src' }, 'Fonte: ', t.url ? h('a', { href: t.url, target: '_blank', rel: 'noopener', text: t.fonte }) : t.fonte, '. Conferido em ' + U.fmtDate(t.conf) + '.'));
    return art;
  }
  function moldura(titulo, eyebrow, abas, ativa, conteudo) {
    var d = ensureDrawer(); clear(d);
    var dk = docked(); d.setAttribute('aria-modal', dk ? 'false' : 'true'); d.classList.toggle('docked', dk);
    var tl = abas.length > 1 ? h('div', { class: 'dw-tabs', role: 'tablist', 'aria-label': 'Conteúdo do painel' }, abas.map(function (a) {
      return h('button', { type: 'button', role: 'tab', id: 'dwt-' + a.id, 'aria-selected': a.id === ativa ? 'true' : 'false', tabindex: a.id === ativa ? '0' : '-1', class: a.id === ativa ? 'on' : '', on: { click: a.abrir } }, a.l);
    })) : null;
    d.appendChild(h('div', { class: 'dw-body' },
      h('div', { class: 'dw-top' }, h('p', { class: 'eyebrow', text: eyebrow }), h('button', { type: 'button', class: 'btn ghost dw-close', 'aria-label': 'Fechar painel', on: { click: UI.closeNorma } }, 'Fechar ✕')),
      h('h2', { id: 'dw-t', text: titulo }), tl, h('div', { class: 'dw-panel', role: tl ? 'tabpanel' : null, 'aria-labelledby': tl ? 'dwt-' + ativa : null }, conteudo)));
    d.hidden = false; document.body.classList.add('has-drawer');
    return d;
  }
  function abasPara(id, mod) {
    var a = [{ id: 'norma', l: 'Norma', abrir: function () { UI.openNorma(id, { keepFocus: true }); } }];
    if (mod && L.leiSeca && L.leiSeca[mod.id]) a.push({ id: 'lei', l: 'Lei seca do instituto', abrir: function () { UI.openLeiSeca(mod.id, null, id); } });
    return a;
  }

  UI.openLeiSeca = function (modId, chave, voltarPara) {
    var mod = modId ? L.registry.get(modId) : modAtual(); if (!mod || !L.leiSeca || !L.leiSeca[mod.id]) return;
    if (!drawer || drawer.hidden) lastFocus = document.activeElement;
    var cfg = L.leiSeca[mod.id], cit = citadosNoCenario(mod), nCit = Object.keys(cit).filter(function (k) { return cfg.blocos.some(function (b) { return b.itens.indexOf(k) >= 0; }); }).length;
    var lista, irPara = function (k) { var el = lista.querySelector('[data-k="' + k + '"]'); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('pulse'); setTimeout(function () { el.classList.remove('pulse'); }, 1400); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); } };
    function secao(b, i) {
      var tipo = b.tipo || 'lei';
      if (i && (cfg.blocos[i - 1].tipo || 'lei') === tipo) return null;
      return h('h3', {}, tipo === 'juris' ? 'Jurisprudência ' : 'Legislação ', UI.kindTag(tipo));
    }
    var sumario = h('nav', { class: 'ls-sum', 'aria-label': 'Sumário da lei seca' }, h('ol', {}, cfg.blocos.map(function (b, i) { return h('li', {}, secao(b, i), h('a', { href: '#', on: { click: function (e) { e.preventDefault(); var el = lista.querySelector('#lsb-' + i); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } } }, b.t)); })));
    lista = h('div', { class: 'ls-lista' }, cfg.blocos.map(function (b, i) {
      return h('section', { class: 'ls-b', id: 'lsb-' + i, 'aria-labelledby': 'lsbt-' + i }, secao(b, i), h('h3', { id: 'lsbt-' + i, text: b.t }),
        b.itens.filter(function (k) { return L.textos[k]; }).map(function (k) { return blocoTexto(k, { anchor: true, citado: !!cit[k], interp: interpretes(mod, k), contraste: true, irPara: function (x) { irPara(x); } }); }));
    }));
    var abas = voltarPara ? abasPara(voltarPara, mod) : [{ id: 'lei', l: 'Lei seca do instituto', abrir: function () {} }];
    var d = moldura(cfg.titulo, 'Texto oficial · ' + mod.titulo, abas, 'lei', [
      h('p', { class: 'ls-crit' }, h('strong', { text: 'Critério do recorte: ' }), cfg.criterio),
      h('p', { class: 'ls-cen', text: nCit ? nCit + ' referências em destaque no cenário do laboratório.' : 'Nenhuma referência em destaque no cenário do laboratório.' }),
      sumario, lista]);
    if (chave) setTimeout(function () { irPara(chave); }, 30);
    else { var c = d.querySelector('.dw-close'); if (c) c.focus(); }
  };

  // O catálogo já está completo na primeira consulta. Guardar só o resumo de estudo.
  var fichas;
  function usosDaFonte(id) {
    if (!fichas) fichas = L.criarUsosFicha(UI.casos);
    var usos = fichas[id];
    if (!usos) return null;

    function destino(rota, titulo, papel) {
      return h('li', {}, h('a', { href: '#' + rota, text: titulo, on: { click: UI.closeNorma } }),
        papel ? h('span', { class: 'muted', text: papel }) : null);
    }
    function laboratorio(u) {
      var papeis = [];
      if (u.regra && u.exercicio) papeis.push('Regra e exercício');
      else if (u.regra || u.exercicio) papeis.push(u.regra ? 'Regra' : 'Exercício');
      if (u.lei) papeis.push('Contraste na leitura literal');
      if (u.aplicacao) papeis.push('Contraste na aplicação');
      if (u.evolucao) papeis.push('Evolução normativa');
      return destino(L.registry.route(u.modulo), L.registry.get(u.modulo).titulo, papeis.join(' · '));
    }
    function historia(casoId) {
      var caso = UI.casos.porId.get(casoId);
      return destino(caso.rota, caso.titulo);
    }
    function grupo(classe, titulo, itens, render) {
      if (!itens.length) return null;
      return h('details', { class: classe, open: itens.length <= 3 },
        h('summary', { text: titulo + ' (' + itens.length + ')' }), h('ul', {}, itens.map(render)));
    }
    return h('section', { class: 'dw-uses', 'aria-labelledby': 'dw-usos' },
      h('h3', { id: 'dw-usos', class: 'dw-sec', text: 'Usada em' }),
      grupo('dw-labs', 'Laboratórios', usos.laboratorios, laboratorio),
      grupo('dw-casos', 'Casos integrados', usos.casos, historia));
  }

  UI.openNorma = function (id, o) {
    o = o || {}; var n = L.normas[id], mod = modAtual();
    if (!o.keepFocus && (!drawer || drawer.hidden)) lastFocus = document.activeElement;
    if (!n) { moldura('Norma não encontrada', 'Norma', [], 'norma', h('p', { text: id })); return; }
    var st = L.status(n), ed = UI.editor();
    var sel = h('select', { 'aria-label': 'Status editorial local', on: { change: function () { if (sel.value === n.st) delete L.overrides[id]; else L.overrides[id] = sel.value; UI.openNorma(id, { keepFocus: true }); if (UI.refresh) UI.refresh(); } } },
      ['pendente', 'conferida', 'validada'].map(function (s) { return h('option', { value: s, selected: s === st, text: UI.STATUS[s].l }); }));
    var lits = textosDe(id), temLei = mod && L.leiSeca && L.leiSeca[mod.id];
    var d = moldura(n.ref, n.tipo === 'lei' ? 'Norma' : n.tipo === 'doutrina' ? 'Doutrina ou orientação' : 'Jurisprudência ou súmula', abasPara(id, mod), 'norma', [
      lits.length ? h('section', { class: 'dw-lit', 'aria-label': 'Texto oficial' }, h('h3', { class: 'dw-sec', text: 'Texto oficial' }), lits.map(function (k) {
        return h('div', {}, blocoTexto(k, { interp: [], irPara: function (x) { if (temLei) UI.openLeiSeca(mod.id, x, id); } }),
          temLei && L.leiSeca[mod.id].blocos.some(function (b) { return b.itens.indexOf(k) >= 0; }) ? h('p', { class: 'dw-ctx' }, h('button', { type: 'button', class: 'btn', on: { click: function () { UI.openLeiSeca(mod.id, k, id); } } }, 'Ler no contexto do instituto')) : null);
      })) : null,
      h('section', { class: 'dw-sin', 'aria-label': 'Síntese do laboratório' }, lits.length ? h('h3', { class: 'dw-sec', text: 'Síntese do laboratório' }) : null,
        h('p', { class: 'dw-sint', text: n.sint }),
        ed ? h('div', { class: 'dw-row' }, UI.statusTag(st), n.st !== st ? h('span', { class: 'tag', text: 'status alterado localmente' }) : null) : null,
        ed ? h('p', { class: 'muted', text: UI.STATUS[st].d }) : null,
        n.obs ? h('p', { class: 'note', text: n.obs }) : null,
        !ed ? UI.fonteOficial(n) : n.conf ? h('p', { class: 'dw-src' }, 'Conferida em ' + U.fmtDate(n.conf) + ' — ', n.url ? h('a', { href: n.url, target: '_blank', rel: 'noopener', text: n.fonte }) : n.fonte + '.') : null,
        ed && n.st === 'pendente' && n.pend ? h('p', { class: 'note' }, h('strong', { text: 'Por que está pendente: ' }), n.pend) : null,
        ed && n.ed ? h('p', { class: 'note' }, h('strong', { text: 'Nota editorial: ' }), n.ed) : null,
        h('p', { class: 'warn-note', text: lits.length ? 'A síntese é uma paráfrase do laboratório; o texto oficial está acima.' : 'A síntese acima é uma paráfrase do laboratório, não o texto oficial. Confira a fonte antes de citar.' }),
        UI.site || !ed ? null : h('label', { class: 'dw-ed' }, 'Status editorial (sobreposição local deste navegador)', sel),
        UI.contraste ? UI.contraste.fichaNorma(id) : null,
        usosDaFonte(id))]);
    var c = d.querySelector(o.keepFocus ? '[role=tab][aria-selected=true]' : '.dw-close'); if (c) c.focus();
  };

  /* ---------- controles de variável ---------- */
  UI.optLabel = function (v, val) {
    if (v.type === 'select') { var o = v.options.filter(function (x) { return x.v === val; })[0]; return o ? o.l : String(val); }
    if (v.type === 'bool') return val ? 'sim' : 'não';
    if (v.type === 'date') return U.fmtDate(val);
    return String(val).replace('.', ',');
  };
  /* compact: controle em linha para microcasos e painéis de árvore */
  UI.control = function (v, store, compact) {
    var id = 'v-' + v.id + '-' + Math.random().toString(36).slice(2, 7), input, sync, out, body;
    var label = h('label', { for: id, class: 'ctl-l', text: v.label });
    if (v.type === 'select') {
      if (!compact && v.options.length <= 3) {
        var name = 'r-' + id, radios = v.options.map(function (o, i) {
          return h('label', { class: 'seg' }, h('input', { type: 'radio', name: name, value: o.v, on: { change: function () { store.set(v.id, o.v); } } }), h('span', { text: o.l }));
        });
        body = h('div', { class: 'segs', role: 'radiogroup', 'aria-label': v.label }, radios);
        label = h('span', { class: 'ctl-l', id: id, text: v.label }); body.setAttribute('aria-labelledby', id);
        sync = function (val) { radios.forEach(function (r) { r.firstChild.checked = r.firstChild.value === String(val); }); };
      } else {
        input = h('select', { id: id, on: { change: function () { var o = v.options[input.selectedIndex]; store.set(v.id, o.v); } } }, v.options.map(function (o) { return h('option', { value: o.v, text: o.l }); }));
        body = input; sync = function (val) { for (var i = 0; i < v.options.length; i++) if (v.options[i].v === val) input.selectedIndex = i; };
      }
    } else if (v.type === 'bool') {
      input = h('input', { type: 'checkbox', id: id, role: 'switch', on: { change: function () { store.set(v.id, input.checked); } } });
      body = h('span', { class: 'switch' }, input, h('span', { class: 'track', 'aria-hidden': 'true' }), h('span', { class: 'sw-t', text: '' }));
      var swt = body.lastChild;
      sync = function (val) { input.checked = !!val; swt.textContent = val ? 'sim' : 'não'; };
      label = h('span', { class: 'ctl-l', id: id + '-l', text: v.label, on: { click: function () { input.click(); } } });
      input.setAttribute('aria-labelledby', id + '-l');
    } else if (v.type === 'date') {
      input = h('input', { type: 'date', id: id, on: { change: function () { store.set(v.id, input.value); /* vazio ou incompleto: o motor recusa e explica */ } } });
      body = input; sync = function (val) { if (input.value !== val) input.value = val; };
    } else { /* int | num */
      var step = v.step || 1, range = null;
      input = h('input', { type: 'number', id: id, min: v.min, max: v.max, step: step, on: { input: function () { var x = parseFloat(String(input.value).replace(',', '.')); store.set(v.id, isNaN(x) ? null : x); /* sem correção silenciosa: fora dos limites, o motor recusa e explica */ } } });
      if (!compact && v.min !== undefined && v.max !== undefined && v.max - v.min <= 1000) {
        range = h('input', { type: 'range', min: v.min, max: v.max, step: step, 'aria-label': v.label + ' (controle deslizante)', on: { input: function () { store.set(v.id, parseFloat(range.value)); } } });
      }
      body = h('span', { class: 'numw' }, range, input);
      sync = function (val) { if (typeof val === 'number' && parseFloat(input.value) !== val) input.value = val; if (range && typeof val === 'number') range.value = val; };
    }
    if (compact && input && !input.getAttribute('aria-label') && !input.getAttribute('aria-labelledby')) input.setAttribute('aria-label', v.label);
    var tagEl = h('span', { class: 'sens', hidden: true }), errId = id + '-err', errEl = h('p', { class: 'ctl-err', id: errId, role: 'alert', hidden: true });
    var el = h('div', { class: 'ctl' + (compact ? ' compact' : ''), 'data-var': v.id }, label, body, v.help && !compact ? h('p', { class: 'help', text: v.help }) : null, errEl, tagEl);
    var focusables = [input].concat(body && body.querySelectorAll ? Array.prototype.slice.call(body.querySelectorAll('input,select')) : []).filter(Boolean);
    return {
      el: el, v: v,
      sync: function (val, visible) { sync(val); el.hidden = !visible; },
      err: function (msg) {
        errEl.hidden = !msg; errEl.textContent = msg || ''; el.classList.toggle('invalid', !!msg);
        focusables.forEach(function (f) { if (msg) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', errId); } else { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); } });
      },
      mark: function (m) { tagEl.hidden = !m; if (m) { tagEl.textContent = m.decisive ? 'decisiva para o resultado' : 'não altera o resultado'; tagEl.className = 'sens ' + (m.decisive ? 'dec' : 'neu'); } }
    };
  };

  /* Controles persistentes nas visões que compartilham o cenário do laboratório. */
  UI.scenarioEditor = function (ctx, cfg) {
    var box = h('section', { class: 'scenario-editor', 'aria-label': 'Editar cenário' }), groups = [];
    box.appendChild(h('h3', { text: 'Cenário atual' }));
    if (cfg.presets) {
      box.appendChild(h('div', { class: 'scenario-presets', role: 'group', 'aria-label': 'Exemplos para testar' }, cfg.presets.map(function (p) {
        return h('button', { type: 'button', class: 'btn', text: p.label, on: { click: function () { ctx.store.setMany(p.state); } } });
      })));
    }
    cfg.groups.forEach(function (g, i) {
      var controls = g.vars.map(function (id) {
        return UI.control(ctx.mod.vars.find(function (v) { return v.id === id; }), ctx.store, true);
      });
      var grid = h('div', { class: 'scenario-fields' }, controls.map(function (c) { return c.el; }));
      box.appendChild(h('details', { open: i === 0 }, h('summary', { text: g.label }), grid));
      groups.push(controls);
    });
    function sync() {
      var r = ctx.store.result;
      groups.forEach(function (controls) { controls.forEach(function (c) {
        var state = ctx.store.state;
        c.sync(U.has(state, c.v.id) ? state[c.v.id] : c.v.def, r.visible[c.v.id] !== false);
        var error = r.errors.find(function (e) { return e.var === c.v.id; });
        c.err(error && error.msg);
      }); });
    }
    ctx.onDispose(ctx.store.subscribe(sync)); sync();
    ctx.host.appendChild(box);
  };

  UI.scenarioResult = function (ctx, cfg) {
    var box = h('section', { class: 'scenario-result', 'aria-label': cfg.title || 'Resultado do cenário' }), ctAbertos = {};
    function update() {
      var r = ctx.store.result, env = r.env, ct = UI.contraste ? UI.contraste.alvos(ctx.store) : null;
      clear(box);
      box.appendChild(h('h3', { text: cfg.title || 'Resultado do cenário' }));
      (cfg.results || []).forEach(function (id) {
        var item = r.results.find(function (x) { return x.id === id && !x.hidden; });
        if (item) box.appendChild(h('p', {}, h('strong', { text: item.def.label + ' · ' }), UI.fmtResult(item),
          item.cond ? h('small', { class: 'scenario-condition', text: item.def.cond }) : null));
        if (item && ct && ct.by[id]) box.appendChild(UI.contraste.painel(ct.by[id], ct.divs, ctAbertos));
      });
      var steps = cfg.memory && env[cfg.memory];
      if (steps && steps.length) box.appendChild(h('ol', { class: 'scenario-steps' }, steps.map(function (s) {
        return h('li', {}, h('strong', { text: s.title }), h('p', { text: s.text }), UI.basisChips(s.b));
      })));
      (cfg.rules || []).forEach(function (id) {
        r.msgs.filter(function (m) { return m.rule === id; }).forEach(function (m) {
          box.appendChild(h('p', {}, h('strong', { text: m.t + ' · ' }), m.x, ' ', UI.basisChips(m.b)));
        });
      });
      if (cfg.link && (!cfg.link.when || L.dsl.ev(cfg.link.when, env))) {
        box.appendChild(h('a', { class: 'btn', href: cfg.link.href, text: cfg.link.text }));
      }
      if (cfg.shares && env.quinhoes.length && !['vacante', 'colaterais4'].includes(env.classe)) {
        box.appendChild(h('details', {}, h('summary', { text: 'Quinhões individuais' }), h('ul', {}, env.quinhoes.map(function (q) {
          return h('li', { text: q.label + ' · ' + U.frac(q.share) + ' (' + U.pct(q.share) + ')' });
        }))));
      }
    }
    ctx.host.appendChild(box); ctx.sub(update); update();
  };

  /* ---------- utilitários de view ---------- */
  UI.evalOn = function (store, expr) { return L.dsl.ev(expr, store.result.env); };
  UI.distinct = function (mod, resId) {
    mod._pred = mod._pred || {};
    if (mod._pred[resId]) return mod._pred[resId];
    var cnt = {}, en = L.enumerate(mod, 500);
    en.states.forEach(function (st) {
      var r = L.engine.run(mod, st).results.filter(function (x) { return x.id === resId; })[0];
      if (r && !r.hidden && r.value !== null && r.value !== undefined) { var k = String(r.value); cnt[k] = (cnt[k] || 0) + 1; }
    });
    return (mod._pred[resId] = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }));
  };
  UI.fmtResult = function (r) { return U.fmt(r.value, r.def.fmt); };
  UI.signature = function (store) { return JSON.stringify(store.state); };
  UI.toast = function (msg) {
    var t = h('div', { class: 'toast', role: 'status', text: msg }); document.body.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 300); }, 1800);
  };
  UI.copy = function (text) {
    function fallback() { var ta = h('textarea', { style: { position: 'fixed', left: '-9999px' } }); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); UI.toast('Copiado'); } catch (e) { UI.toast('Não foi possível copiar'); } document.body.removeChild(ta); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { UI.toast('Copiado'); }, fallback); else fallback(); } catch (e) { fallback(); }
  };
  UI.defComponent = function (type, def) { UI.components[type] = def; };
  /* Estado inválido: entradas recusadas ou erro do motor. Nunca exibe resultado parcial. */
  UI.invalidBox = function (r, mod) {
    var lab = {}; (mod.vars || []).forEach(function (v) { lab[v.id] = v.label; });
    return h('div', { class: 'invalid-box', role: 'alert' },
      h('strong', { text: r.errors.some(function (e) { return e.kind === 'motor'; }) ? 'O motor não conseguiu calcular este cenário.' : r.errors.some(function (e) { return e.kind === 'limite'; }) ? 'Este cenário ultrapassa o limite de datas do laboratório.' : 'Corrija as entradas para ver o resultado.' }),
      h('ul', {}, r.errors.map(function (e) { return h('li', { text: e.kind === 'motor' ? 'Erro interno em ' + e.where + ': ' + e.msg + '. Isto indica defeito de configuração; registre o cenário.' : e.kind === 'limite' ? 'Uma data calculada a partir das entradas passa do intervalo que o laboratório representa (1900 a 2199). Use datas anteriores para ver o resultado.' : (lab[e.var] || e.var) + ': ' + e.msg + '.' }); })),
      h('p', { class: 'muted', text: 'Nenhum resultado é exibido enquanto houver dado inválido, para não sugerir uma conclusão que o modelo não sustenta.' }));
  };
})(window);
