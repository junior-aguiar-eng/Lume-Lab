/* LUME Lab — UI/casca: roteador por hash, barra lateral retrátil, página de laboratório (abas de views), início. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, UI = L.ui, h = UI.h, clear = UI.clear;
  var disposers = [], main, side, current = null;

  UI.pages = {}; /* id -> {titulo, render(host)} para páginas de infraestrutura */
  UI.infraOrder = [];

  function dispose() { disposers.forEach(function (f) { try { f(); } catch (e) { /* ignora */ } }); disposers = []; }
  UI.onDisposePage = function (f) { disposers.push(f); };
  var SELF_INVALID = { simulator: 1, microcase: 1, colaterais: 1 }; /* componentes que exibem o próprio estado de erro */
  UI.makeCtx = function (host, mod, store, cfg, list) {
    var dead = false; list.push(function () { dead = true; });
    return { host: host, mod: mod, store: store, cfg: cfg, sub: function (f) { list.push(store.subscribe(function (s) { if (dead) return; if (s.result.invalid && !SELF_INVALID[cfg.type]) return; f(s); })); }, onDispose: function (f) { list.push(f); } };
  };
  UI.storeFor = function (mod) { return UI.stores[mod.id] || (UI.stores[mod.id] = L.createStore(mod, { persist: true })); };

  var VIEW_HELP = {
    simulator: 'No laboratório, altere uma variável por vez e observe o bloco “O que mudou”. Ative “Mostrar variáveis decisivas” para saber quais fatos realmente mudam o resultado.',
    timeline: 'Na linha do tempo, arraste os marcos ou use as setas do teclado. Mover “hoje” mostra o instante em que o prazo se consuma.',
    tree: 'Na árvore, o caminho do cenário atual fica em destaque. Selecione uma pergunta e teste uma resposta para ver o caminho mudar.',
    combiner: 'Na grade, cada célula é um cenário. Clique para adotá-lo: a faixa de resultados e o laboratório passam a usá-lo.',
    comparison: 'Na matriz, a coluna do cenário atual é realçada. Marque “Mostrar só o que diverge” para ocultar as linhas iguais.',
    organogram: 'No organograma, os nós acionados pelo cenário atual aparecem realçados.',
    map: 'No mapa, passe o mouse ou foque um item para ver suas ligações. A cor do traço indica o tipo da relação.',
    recall: 'Na recordação ativa, responda antes de abrir o fundamento. Sorteie cenários para treinar.',
    microcase: 'Nos microcasos, troque um fato dentro do próprio texto e leia o novo desfecho.'
  };
  var VIEW_NAME = { simulator: 'Laboratório', timeline: 'Linha do tempo', tree: 'Árvore', combiner: 'Grade', comparison: 'Comparação', organogram: 'Organograma', map: 'Mapa', recall: 'Recordação', microcase: 'Microcasos' };

  UI.renderLab = function (mod, host, opts) {
    opts = opts || {};
    var store = opts.store || UI.storeFor(mod), local = [], views = mod.views || [{ id: 'lab', type: 'simulator', title: 'Laboratório' }], tabId = (opts.tab || UI.tabs[mod.id] || views[0].id);
    if (!views.some(function (v) { return v.id === tabId; })) tabId = views[0].id;
    var area = L.registry.areas.filter(function (a) { return a.id === mod.area; })[0];
    var tabs = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Visões do laboratório' }), panel = h('div', { class: 'panel', role: 'tabpanel', tabindex: '-1' }), strip = h('div', { class: 'strip' });
    var fam = L.registry.familiaDe(mod.id);
    var crumb = fam ? h('p', { class: 'crumb' }, (area ? area.nome : '') + ' › ', h('a', { href: '#' + fam.rota, text: fam.nome })) : h('p', { class: 'crumb', text: area ? area.nome : '' });
    host.appendChild(h('header', { class: 'mod-head' }, crumb, h('h1', { text: mod.titulo }), h('p', { class: 'sub', text: mod.sub }), opts.guia || h('div', { class: 'oque' }, h('p', {}, h('strong', { text: 'O que fazer: ' }), mod.oque), h('p', { class: 'oque-dica', text: 'Mude um dado por vez e veja o que muda. Cada conclusão diz se vem da lei, de uma exceção, da jurisprudência ou de controvérsia, e a norma indicada abre o texto e a fonte.' })), h('div', { class: 'mh-row' }, L.leiSeca && L.leiSeca[mod.id] && !opts.noHow ? h('button', { type: 'button', class: 'btn ls-btn', on: { click: function () { UI.openLeiSeca(mod.id); } } }, 'Lei seca do instituto') : null,
      mod.id === 'penal.concurso' && !opts.noHow ? h('a', { class: 'btn', href: '#penal-dosimetria', text: 'Dosar cada crime' }) : null,
      fam && fam.ferramentas && UI.pages[fam.ferramentas] && !opts.noHow ? h('a', { class: 'btn ls-btn', href: '#' + fam.ferramentas, text: UI.pages[fam.ferramentas].titulo }) : null)));
    host.appendChild(tabs); host.appendChild(strip); host.appendChild(panel);

    function renderStrip() {
      clear(strip);
      // O cadastro nominativo explica sua relação com a vocação no próprio painel.
      if (views.some(function (v) { return v.id === tabId && v.type === 'colaterais'; })) {
        strip.hidden = true;
        return;
      }
      if (practiceCases && views.some(function (v) { return v.id === tabId && v.rounds; })) {
        strip.appendChild(h('strong', { text: 'Cenário do laboratório' }));
      }
      var r = store.result, keys = mod.key || [];
      if (r.invalid) { strip.appendChild(h('span', { class: 'tag fm', text: 'entrada inválida: sem resultado' })); strip.hidden = tabId === views[0].id && views[0].type === 'simulator'; return; }
      keys.forEach(function (id) { var x = r.results.filter(function (q) { return q.id === id; })[0]; if (x && !x.hidden) strip.appendChild(h('span', { class: 'sk' + (x.cond ? ' cond' : '') }, h('span', { class: 'skl', text: x.def.label }), h('span', { class: 'skv', text: UI.fmtResult(x) + (x.cond ? ' (condicional)' : '') }))); });
      var ctTag = UI.contraste ? UI.contraste.tag(store) : null; if (ctTag) strip.appendChild(ctTag);
      if (r.env.indet) strip.appendChild(h('span', { class: 'tag fm', text: 'indeterminado no modelo' }));
      strip.appendChild(h('span', { class: 'sk-sp' }));
      if (!opts.guia) strip.appendChild(h('button', { type: 'button', class: 'btn ghost', on: { click: function () { store.reset(); } } }, 'Restaurar padrão'));
      strip.hidden = tabId === views[0].id && views[0].type === 'simulator';
    }
    var practiceCases = false;
    var stripUnsub = store.subscribe(renderStrip);

    function select(id, focus) {
      tabId = id; UI.tabs[mod.id] = id;
      local.forEach(function (f) { try { f(); } catch (e) { /* ignora */ } }); local = [];
      Array.prototype.slice.call(tabs.children).forEach(function (b) { var on = b.getAttribute('data-id') === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; b.classList.toggle('on', on); if (on) panel.setAttribute('aria-labelledby', b.id); });
      clear(panel);
      var view = views.filter(function (v) { return v.id === id; })[0], comp = UI.components[view.type];
      if (!comp) panel.appendChild(h('p', { class: 'muted', text: 'Componente não disponível: ' + view.type }));
      else {
        if (view.type !== 'simulator' && view.title) panel.appendChild(h('h2', { class: 'view-t', text: view.title }));
        var dica = view.rounds ? 'Na recordação ativa, escolha entre o cenário do laboratório e os casos práticos, e responda antes de abrir o fundamento.' : VIEW_HELP[view.type];
        if (dica) panel.appendChild(h('p', { class: 'view-hint', text: dica }));
        if (view.rounds) {
          var mode = h('select', { 'aria-label': 'Modo de recordação', on: { change: function () {
            practiceCases = mode.value === 'cases';
            select(id);
            panel.querySelector('select').focus();
          } } }, h('option', { value: 'scenario', text: 'Cenário do laboratório' }),
            h('option', { value: 'cases', text: 'Casos práticos' }));
          mode.value = practiceCases ? 'cases' : 'scenario';
          panel.appendChild(h('label', { class: 'recall-mode' }, h('span', { text: 'Modo de recordação' }), mode));
          if (!practiceCases) view = Object.assign({}, view, { rounds: null });
        }
        if (view.editor) {
          UI.scenarioEditor(UI.makeCtx(panel, mod, store, view, local), view.editor);
          var errorHost = h('div'), scenarioBody = h('div', { class: 'scenario-body' }), mounted = false;
          panel.append(errorHost, scenarioBody);
          var scenarioCtx = UI.makeCtx(scenarioBody, mod, store, view, local);
          function syncScenario() {
            var result = store.result;
            clear(errorHost);
            scenarioBody.hidden = !!result.invalid;
            if (result.invalid) {
              errorHost.appendChild(UI.invalidBox(result, mod));
              return;
            }
            if (mounted) return;
            mounted = true;
            try { comp.render(scenarioCtx); }
            catch (e) { scenarioBody.appendChild(h('div', { class: 'error', role: 'alert', text: 'Erro ao montar esta visão: ' + e.message })); if (G.console) console.error(e); }
          }
          local.push(store.subscribe(syncScenario)); syncScenario();
          renderStrip();
          if (focus) panel.focus();
          return;
        }
        var ctx = UI.makeCtx(panel, mod, store, view, local), wasInvalid = !!store.result.invalid;
        local.push(store.subscribe(function (s) { if (!view.rounds && !SELF_INVALID[view.type] && !!s.result.invalid !== wasInvalid) setTimeout(function () { if (tabId === id) select(id); }, 0); }));
        if (wasInvalid && !view.rounds && !SELF_INVALID[view.type]) { panel.appendChild(UI.invalidBox(store.result, mod)); panel.appendChild(h('p', {}, h('button', { type: 'button', class: 'btn', on: { click: function () { select(views[0].id, true); } } }, 'Ir ao laboratório para corrigir'), ' ', h('button', { type: 'button', class: 'btn ghost', on: { click: function () { store.reset(); } } }, 'Restaurar padrão'))); }
        else try { comp.render(ctx); } catch (e) { panel.appendChild(h('div', { class: 'error', role: 'alert' }, 'Erro ao montar esta visão: ' + e.message)); if (G.console) console.error(e); }
      }
      renderStrip();
      if (focus) panel.focus();
    }
    views.forEach(function (v, i) {
      var b = h('button', { type: 'button', role: 'tab', id: 'tab-' + mod.id.replace(/\W/g, '') + '-' + v.id, 'data-id': v.id, 'aria-selected': 'false', on: { click: function () { select(v.id); }, keydown: function (e) {
        var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key], n;
        if (e.key === 'Home') n = views[0]; else if (e.key === 'End') n = views[views.length - 1]; else if (k) n = views[(i + k + views.length) % views.length]; else return;
        e.preventDefault(); select(n.id); tabs.querySelector('[data-id="' + n.id + '"]').focus(); } } }, v.title || VIEW_NAME[v.type] || v.id);
      tabs.appendChild(b);
    });
    select(tabId);
    /* v0.2.12: o painel de resultado fixo começa abaixo da barra de abas, qualquer que seja o número de linhas dela */
    if (UI._tabsRO) UI._tabsRO.disconnect();
    if (G.ResizeObserver) { UI._tabsRO = new G.ResizeObserver(function () { document.documentElement.style.setProperty('--tabs-h', Math.ceil(tabs.getBoundingClientRect().height) + 'px'); }); UI._tabsRO.observe(tabs); }
    var off = function () { stripUnsub(); local.forEach(function (f) { try { f(); } catch (e) { /* ignora */ } }); local = []; };
    if (!opts.manualDispose) disposers.push(off);
    return { dispose: off, select: select };
  };

  /* ---------- barra lateral e roteamento ---------- */
  function buildSide() {
    clear(side);
    var tg = h('button', { type: 'button', class: 'side-tg', id: 'side-tg', 'aria-controls': 'side-nav', on: { click: function () { setCollapsed(!document.body.classList.contains('side-collapsed'), true); } } }, h('span', { class: 'side-tg-i', 'aria-hidden': 'true' }));
    side.appendChild(h('div', { class: 'side-head' }, h('a', { class: 'brand', href: '#home' }, h('span', { class: 'lume-dot', 'aria-hidden': 'true' }), h('strong', { text: 'LUME Lab' }), h('small', { class: 'ver', title: 'versão ' + L.version, text: 'v' + L.version }), h('small', { class: 'tagline', text: 'Laboratório Jurídico Interativo' })), tg));
    var nav = h('nav', { 'aria-label': 'Laboratórios', id: 'side-nav' });
    nav.appendChild(h('a', { href: '#home', class: 'nav-i', 'data-r': 'home', text: 'Início' }));
    L.registry.areas.forEach(function (a) {
      var mods = L.registry.order.map(L.registry.get, L.registry).filter(function (m) { return m.area === a.id; });
      if (!mods.length) return;
      nav.appendChild(h('p', { class: 'nav-h', text: a.nome }));
      if (a.id === 'penal') nav.appendChild(h('a', { href: '#penal-dosimetria', class: 'nav-i', 'data-r': 'penal-dosimetria', text: 'Dosimetria da pena' }));
      var feitas = {};
      mods.forEach(function (m) {
        var f = L.registry.familiaDe(m.id);
        if (!f) { nav.appendChild(h('a', { href: '#' + L.registry.route(m.id), class: 'nav-i', 'data-r': L.registry.route(m.id), text: m.titulo })); return; }
        if (feitas[f.id]) return; feitas[f.id] = 1;
        nav.appendChild(h('a', { href: '#' + f.rota, class: 'nav-i nav-fam', 'data-r': f.rota, text: f.nome }));
        var sub = h('div', { class: 'nav-sub', role: 'group', 'aria-label': f.nome });
        f.modulos.forEach(function (id) { var mm = L.registry.get(id); if (mm) sub.appendChild(h('a', { href: '#' + L.registry.route(id), class: 'nav-i', 'data-r': L.registry.route(id), text: mm.titulo })); });
        if (f.caso && UI.pages[f.caso]) sub.appendChild(h("a", { href: "#" + f.caso, class: "nav-i nav-tool", "data-r": f.caso, text: "Caso integrado" }));
        if (f.ferramentas && UI.pages[f.ferramentas]) sub.appendChild(h('a', { href: '#' + f.ferramentas, class: 'nav-i nav-tool', 'data-r': f.ferramentas, text: UI.pages[f.ferramentas].titulo }));
        nav.appendChild(sub);
      });
    });
    nav.appendChild(h('p', { class: 'nav-h', text: 'Sobre o projeto' }));
    UI.infraOrder.forEach(function (id) { nav.appendChild(h('a', { href: '#' + id, class: 'nav-i', 'data-r': id, text: UI.pages[id].titulo })); });
    side.appendChild(nav);
  }
  /* menu lateral retrátil (telas largas); em telas estreitas continua a gaveta do botão Menu */
  var SIDE_KEY = 'lume.lab.menuLateral';
  function setCollapsed(c, save) {
    document.body.classList.toggle('side-collapsed', c);
    var tg = document.getElementById('side-tg');
    if (tg) { tg.setAttribute('aria-expanded', c ? 'false' : 'true'); tg.setAttribute('aria-label', c ? 'Expandir menu lateral' : 'Recolher menu lateral'); tg.title = c ? 'Expandir menu lateral' : 'Recolher menu lateral'; }
    if (save) { try { G.localStorage.setItem(SIDE_KEY, c ? 'recolhido' : 'aberto'); } catch (e) { /* armazenamento indisponível */ } }
  }
  function savedCollapsed() { try { return G.localStorage.getItem(SIDE_KEY) === 'recolhido'; } catch (e) { return false; } }
  function route() {
    var r = (location.hash || '#home').slice(1) || 'home';
    var partes = r.split('/'), base = partes[0], arg = partes[1] || null;  /* v0.2.14: páginas aceitam um argumento (#pagina/aba) */
    if (UI.closeNorma && current !== null && current !== r) UI.closeNorma();
    dispose(); current = r;
    Array.prototype.slice.call(side.querySelectorAll('.nav-i')).forEach(function (a) { var on = a.getAttribute('data-r') === r; a.classList.toggle('on', on || a.getAttribute('data-r') === base); if (on || a.getAttribute('data-r') === base) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    clear(main);
    var mod = L.registry.byRoute(r);
    try {
      var visita = UI.visitaMare && UI.visitaMare(mod);
      if (mod) { UI.renderLab(visita ? visita.store.mod : mod, main, visita); document.title = mod.titulo + ' · LUME Lab'; }
      else if (UI.pages[r]) { UI.pages[r].render(main); document.title = UI.pages[r].titulo + ' · LUME Lab'; }
      else if (arg && UI.pages[base] && UI.pages[base].aceitaArg) { UI.pages[base].render(main, arg); document.title = UI.pages[base].titulo + ' · LUME Lab'; }
      else if (r === 'home') { UI.renderHome(main); document.title = 'LUME Lab · Laboratório Jurídico Interativo'; }
      else { main.appendChild(h('div', { class: 'page' }, h('h1', { text: 'Página não encontrada' }), h('p', {}, h('a', { href: '#home', text: 'Voltar ao início' })))); }
    } catch (e) { main.appendChild(h('div', { class: 'error', role: 'alert' }, 'Erro ao montar a página: ' + e.message)); if (G.console) console.error(e); }
    if (UI.site) main.prepend(h('div', { class: 'lab-aviso' }, 'LUME Lab · Estudo experimental com casos fictícios. ', h('a', { href: '#sobre-lab', text: 'Fontes e limites' })));
    main.scrollTop = 0; G.scrollTo(0, 0);
    setNav(false);
  }
  function setNav(open, devolverFoco) {
    var was = document.body.classList.contains('nav-open');
    document.body.classList.toggle('nav-open', open);
    var mb = document.getElementById('menu');
    if (mb) { mb.setAttribute('aria-expanded', open ? 'true' : 'false'); mb.setAttribute('aria-label', open ? 'Fechar navegação' : 'Abrir navegação'); if (was && !open && devolverFoco) mb.focus(); }
  }
  function focoNoTitulo() {
    var retorno = main.querySelector('[data-retomar]');
    if (retorno) { retorno.focus(); return; }
    var t = main.querySelector('h1');
    if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  }
  UI.refresh = function () { if (current) { var y = G.scrollY; route(); G.scrollTo(0, y); } };
  UI.go = function (r, tab) { if (tab) { var m = L.registry.byRoute(r); if (m) UI.tabs[m.id] = tab; } if (location.hash === '#' + r) route(); else location.hash = '#' + r; };

  /* ---------- página inicial (v0.2.7: versão comercial) ---------- */
  var PERGUNTA = {
    'civil.sucessoes': 'Quem herda, e com quanto fica o cônjuge?', 'civil.prescricao': 'A pretensão ainda pode ser exigida?', 'civil.invalidade': 'O negócio é nulo ou anulável, e até quando?',
    'pc.tutelas': 'Cabe tutela provisória, e ela se estabiliza?', 'pc.recursos': 'Qual é o recurso, e quando vence o prazo?',
    'penal.concurso': 'Como se somam as penas de vários crimes?', 'penal.prescricao': 'A pretensão punitiva já prescreveu?', 'penal.erro': 'O erro exclui o dolo ou a culpabilidade?',
    'pp.cautelares': 'Cabe prisão preventiva neste caso?', 'ca.controle': 'Qual ação de controle cabe, e quem pode propor?', 'ca.pad': 'A punição disciplinar ainda é possível?',
    'civil.sucessaogeral': 'Quem pode herdar, como aceita ou renuncia e quando é excluído?', 'civil.testamentaria': 'O testamento vale, e até onde vai a vontade do testador?',
    'civil.inventario': 'O inventário pode ir ao cartório, e como se desfaz a partilha?'
  };
  var DEMO = { mod: 'civil.sucessoes', state: { vinculo: 'casado', regime: 'separacao_obrigatoria', causaObrig: 'maior70', afastadaVontade: false, filhos: 2 },
    caso: { id: 'demo', titulo: 'Tema 1.236 do STF em um caso', partes: ['Carlos casou-se com Helena aos 72 anos, no regime da separação obrigatória. Ele morreu e deixou ', { v: 'filhos' }, ' filhos. Em vida, os dois afastaram aquele regime por escritura pública: ', { v: 'afastadaVontade' }, '. Helena concorre com os filhos? ', { t: '{concorreTxt}' }, '. Quinhão dela: ', { t: '{conjShare|frac}' }, '.'], pergunta: 'Ligue e desligue a escritura pública, ou mude o número de filhos, e veja o desfecho mudar.' } };

  var FERRAMENTA = {
    simulator: 'Variáveis do caso, resultado com fundamentos, cenários A e B e previsão antes da resposta.',
    tree: 'O caminho de decisão passo a passo, com o ramo do caso destacado.',
    timeline: 'Prazos e marcos em escala, com o dia exato de vencimento.',
    comparison: 'Institutos lado a lado, com a coluna do caso em destaque.',
    combiner: 'Todas as combinações de fatos numa grade, para ver o padrão de uma vez.',
    organogram: 'A estrutura do instituto em hierarquia.',
    map: 'A rede de normas que se remetem, limitam ou excepcionam.',
    recall: 'Casos práticos e perguntas sobre o cenário, com correção comentada.',
    microcase: 'Casos curtos com os fatos editáveis dentro do próprio texto.'
  };
  var NATUREZA = {
    lei: 'O que o texto legal diz.', excecao: 'Quando a própria lei abre uma saída.', juris: 'Como os tribunais leem a regra, com o precedente.',
    controversia: 'Onde a resposta depende de interpretação ainda disputada.', doutrina: 'Posição de doutrina, sem pretensão de verdade única.', simpl: 'O recorte que o modelo fez para caber no laboratório.'
  };
  function prioridade(m) { var foco = (m.b || []).some(function (id) { return id === 'stf-t1236' || id === 'cc1641'; }) ? -10 : 0; return foco + { juris: 0, excecao: 1, controversia: 2, lei: 3, doutrina: 4, simpl: 5 }[m.k]; }

  UI.renderHome = function (host) {
    var mods = L.registry.order.map(L.registry.get, L.registry);
    var mechs = {}, usoMec = {}, totalRules = 0, totalCases = 0;
    mods.forEach(function (m) {
      (m.views || []).forEach(function (v) { (mechs[m.id] = mechs[m.id] || {})[v.type] = 1; });
      Object.keys(mechs[m.id] || {}).forEach(function (t) { usoMec[t] = (usoMec[t] || 0) + 1; });
      totalRules += (m.rules || []).length; totalCases += (m.tests || []).length;
    });
    var ids = Object.keys(L.normas || {}), conf = ids.filter(function (k) { return L.normas[k].st !== 'pendente'; });
    var nTextos = Object.keys(L.textos || {}).length, nLeiSeca = Object.keys(L.leiSeca || {}).length;
    var areas = L.registry.areas.filter(function (a) { return mods.some(function (m) { return m.area === a.id; }); });
    var fam = (L.registry.familias || [])[0];
    var demoSec, labsSec;
    function irLabs(e) { if (e) e.preventDefault(); labsSec.scrollIntoView({ behavior: 'smooth', block: 'start' }); var a = labsSec.querySelector('a'); if (a) a.focus({ preventScroll: true }); }

    var page = h('div', { class: 'page home' },
      /* 1. abertura com o produto funcionando */
      h('section', { class: 'hm-hero', 'aria-labelledby': 'hm-h1' },
        h('div', { class: 'hm-copy hero' },
          h('p', { class: 'eyebrow', text: 'Laboratório jurídico interativo · Magistratura e ENAM' }),
          h('h1', { id: 'hm-h1', text: 'Mude o fato. Veja o direito responder.' }),
          h('p', { class: 'lead', text: 'Laboratórios que simulam institutos jurídicos de verdade. Você altera um dado do caso e vê, na hora, o resultado, o caminho da decisão e o fundamento, com a natureza de cada afirmação e a fonte oficial conferida.' }),
          h('div', { class: 'actions' },
            h('a', { class: 'btn primary lg', href: fam ? '#' + fam.rota : '#civil-sucessoes', text: 'Começar por Sucessões' }),
            h('a', { class: 'btn lg', href: '#hm-labs', on: { click: irLabs }, text: 'Ver os ' + mods.length + ' laboratórios' })),
          h('ul', { class: 'hm-proof' },
            h('li', {}, h('strong', { text: mods.length + ' laboratórios' }), ' em ' + areas.length + ' áreas'),
            h('li', {}, h('strong', { text: conf.length + ' normas' }), ' conferidas em fonte oficial'),
            h('li', {}, h('strong', { text: 'Sem cadastro' }), ', direto no navegador'))),
        demoSec = h('section', { class: 'hm-product demo', 'aria-labelledby': 'demo-t' },
          h('div', { class: 'hm-bar' }, h('span', { class: 'hm-live', text: 'Ao vivo' }), h('h2', { id: 'demo-t', text: 'Experimente: Tema 1.236 do STF' })),
          h('div', { class: 'demo-in' }),
          h('div', { class: 'hm-fund' }, h('p', { class: 'hm-k', text: 'Fundamentos deste cenário' }), h('ul', { class: 'msgs hm-msgs' })),
          h('p', { class: 'demo-go' }, h('a', { href: '#civil-sucessoes', text: 'Abrir o laboratório completo de Sucessão legítima' })))),

      /* 2. números verificáveis */
      h('section', { class: 'hm-band trust', 'aria-labelledby': 'trust-t' },
        h('h2', { class: 'sr', id: 'trust-t', text: 'O LUME Lab em números' }),
        h('ul', { class: 'stats' },
          [[mods.length, 'laboratórios interativos'], [conf.length + ' de ' + ids.length, 'normas conferidas em fonte oficial'], [totalCases, 'casos jurídicos testados automaticamente'], [nTextos, 'dispositivos com texto literal vigente']]
            .map(function (x) { return h('li', {}, h('strong', { text: String(x[0]) }), h('span', { text: x[1] })); })),
        h('p', { class: 'hm-src' }, 'Fontes: normas.leg.br (Congresso Nacional), Planalto, Câmara dos Deputados, STF, STJ (Portal de Dados Abertos), CJF e CNJ. Cada norma informa a fonte e a data da conferência.')),

      /* 3. como se estuda */
      h('section', { class: 'hm-sec hm-how', 'aria-labelledby': 'como-t' },
        h('div', { class: 'hm-head' }, h('p', { class: 'eyebrow', text: 'Método' }), h('h2', { id: 'como-t', text: 'Do fato à norma em três movimentos' })),
        h('ol', { class: 'hm-steps' }, [
          ['Mude um fato', 'O regime de bens, a data de um ato, a idade do testador, o número de crimes. Cada variável é um dado que a lei considera relevante.'],
          ['Observe a consequência', 'Resultado, linha do tempo, árvore de decisão e mapa de normas se ajustam juntos, e o laboratório marca o que mudou.'],
          ['Confira o fundamento', 'Cada afirmação mostra se vem da lei, de exceção, de jurisprudência ou de controvérsia, e abre o texto literal da norma.']
        ].map(function (x, i) { return h('li', { class: 'hm-step' }, h('span', { class: 'num', 'aria-hidden': 'true', text: String(i + 1) }), h('h3', { text: x[0] }), h('p', { text: x[1] })); }))),

      /* 4. proveniência */
      h('section', { class: 'hm-sec hm-prov', 'aria-labelledby': 'prov-t' },
        h('div', { class: 'hm-prov-txt' },
          h('p', { class: 'eyebrow', text: 'Rastreabilidade' }),
          h('h2', { id: 'prov-t', text: 'Cada resposta diz de onde vem' }),
          h('p', { text: 'O diferencial não é dar a resposta, é mostrar a origem dela. O laboratório separa o que é texto de lei do que é leitura dos tribunais ou ponto ainda em disputa, e nunca apresenta uma controvérsia como conclusão fechada.' }),
          h('p', { class: 'muted', text: 'Cada norma também traz seu estado: a validar, conferida em fonte oficial ou validada por editor.' }),
          h('div', { class: 'hm-status' }, ['pendente', 'conferida', 'validada'].map(function (st) { return UI.statusTag(st); }))),
        h('ul', { class: 'hm-kinds' }, Object.keys(UI.KIND).map(function (k) { return h('li', { class: 'k-' + k }, UI.kindTag(k), h('span', { text: NATUREZA[k] })); }))),

      /* 5. ferramentas */
      h('section', { class: 'hm-sec', 'aria-labelledby': 'tools-t' },
        h('div', { class: 'hm-head' }, h('p', { class: 'eyebrow', text: 'Ferramentas' }), h('h2', { id: 'tools-t', text: 'Um instituto, várias formas de enxergar' }),
          h('p', { class: 'hm-sub', text: 'Cada laboratório combina as visões que fazem sentido para o instituto. Todas leem o mesmo cenário.' })),
        h('ul', { class: 'hm-tools' },
          Object.keys(FERRAMENTA).filter(function (t) { return usoMec[t]; }).sort(function (a, b) { return usoMec[b] - usoMec[a]; }).map(function (t) {
            return h('li', {}, h('h3', { text: t === 'simulator' ? 'Simulador' : (VIEW_NAME[t] === 'Árvore' ? 'Árvore de decisão' : VIEW_NAME[t] === 'Recordação' ? 'Recordação ativa' : VIEW_NAME[t]) }), h('p', { text: FERRAMENTA[t] }), h('span', { class: 'hm-n', text: 'em ' + usoMec[t] + (usoMec[t] === 1 ? ' laboratório' : ' laboratórios') }));
          }).concat(nLeiSeca ? [h('li', {}, h('h3', { text: 'Lei seca do instituto' }), h('p', { text: 'Os artigos que o laboratório usa, em texto literal vigente, com o histórico de redação quando houver.' }), h('span', { class: 'hm-n', text: 'em ' + nLeiSeca + ' laboratórios' }))] : []))),

      /* 6. destaque: família de Sucessões */
      fam ? h('section', { class: 'hm-flag', 'aria-labelledby': 'flag-t' },
        h('div', { class: 'hm-flag-txt' },
          h('p', { class: 'eyebrow', text: 'Em destaque' }),
          h('h2', { id: 'flag-t', text: 'Sucessões, do óbito à partilha' }),
          h('p', { text: 'A família mais completa do LUME Lab: ' + fam.modulos.length + ' sublaboratórios, ' + (UI.calcSucessoes || []).length + ' calculadoras' + (fam.caso && UI.pages[fam.caso] ? ' e um caso integrado' : '') + ' cobrem quem herda, quanto cabe a cada um, o que o testamento pode dispor e como se faz e se desfaz a partilha.' }),
          h('a', { class: 'btn primary', href: '#' + fam.rota, text: 'Conhecer a família Sucessões' })),
        h('ul', { class: 'hm-flag-list' }, fam.modulos.map(function (id) {
          var m = L.registry.get(id); if (!m) return null;
          return h('li', {}, h('a', { href: '#' + L.registry.route(id) }, h('strong', { text: m.titulo }), h('span', { text: PERGUNTA[id] || m.sub })));
        }).concat(fam.caso && UI.pages[fam.caso] ? [h('li', { class: 'tool' }, h('a', { href: '#' + fam.caso }, h('strong', { text: 'Caso integrado: ' + UI.pages[fam.caso].titulo }), h('span', { text: 'Quatro etapas e duas variações sobre um mesmo testamento' })))] : []))) : null,

      /* 7. catálogo */
      labsSec = h('section', { class: 'hm-sec labs', id: 'hm-labs', 'aria-labelledby': 'labs-t', tabindex: '-1' },
        h('div', { class: 'hm-head' }, h('p', { class: 'eyebrow', text: 'Catálogo' }), h('h2', { id: 'labs-t', text: 'Os laboratórios' }),
          h('p', { class: 'hm-sub', text: mods.length + ' laboratórios em ' + areas.length + ' áreas, organizados pela pergunta que cada um responde.' })),
        areas.map(function (a) {
          var ms = mods.filter(function (m) { return m.area === a.id; });
          return h('div', { class: 'area' }, h('h3', { class: 'area-t' }, a.nome, h('span', { class: 'area-n', text: String(ms.length) })), h('ul', { class: 'labcards' }, a.id === 'penal' ? h('li', {}, h('a', { href: '#penal-dosimetria', class: 'labcard tool' },
            h('span', { class: 'lc-q', text: 'Como cada fase altera a pena e o regime inicial?' }),
            h('span', { class: 'lc-t', text: 'Dosimetria da pena' }), h('span', { class: 'lc-d', text: 'Cálculo trifásico · Concurso · Comparação A/B' }))) : null, ms.map(function (m) {
            return h('li', {}, h('a', { href: '#' + L.registry.route(m.id), class: 'labcard' },
              h('span', { class: 'lc-q', text: PERGUNTA[m.id] || m.sub }), h('span', { class: 'lc-t', text: m.titulo }),
              h('span', { class: 'lc-m' }, Object.keys(mechs[m.id] || {}).filter(function (t) { return t !== 'simulator'; }).map(function (t) { return h('span', { class: 'mech', text: VIEW_NAME[t] || t }); }))));
          }).concat(L.registry.familias.filter(function (f) { return f.area === a.id && f.ferramentas && UI.pages[f.ferramentas]; }).map(function (f) {
            return h('li', {}, h('a', { href: '#' + f.ferramentas, class: 'labcard tool' }, h('span', { class: 'lc-q', text: 'Quanto cabe a cada um, o que o testamento pode dispor e até quando agir?' }),
              h('span', { class: 'lc-t', text: UI.pages[f.ferramentas].titulo }), h('span', { class: 'lc-m' }, (UI.calcSucessoes || []).map(function (c) { return h('span', { class: 'mech', text: c.nome }); }))));
          }))));
        })),

      /* 8. chamada final */
      h('section', { class: 'hm-cta', 'aria-labelledby': 'cta-t' },
        h('h2', { id: 'cta-t', text: 'Escolha um instituto e teste um caso' }),
        h('p', { text: 'Sem cadastro e sem instalação. O progresso fica salvo neste navegador.' }),
        h('div', { class: 'actions' }, h('a', { class: 'btn primary lg', href: fam ? '#' + fam.rota : '#civil-sucessoes', text: 'Começar por Sucessões' }), h('a', { class: 'btn lg', href: '#hm-labs', on: { click: irLabs }, text: 'Ver o catálogo' }))),
      h('p', { class: 'muted foot-note' }, 'Material de estudo. As sínteses das normas são paráfrases pedagógicas; antes de citar lei ou precedente, confira a fonte indicada em cada norma. ' + totalRules + ' regras declarativas, ' + L.registry.order.length + ' laboratórios, versão ' + L.version + '.'));
    host.appendChild(page);

    /* demonstração: loja própria, sem persistência, para não alterar o laboratório do usuário */
    var dm = L.registry.get(DEMO.mod), din = demoSec.querySelector('.demo-in'), msgsHost = demoSec.querySelector('.hm-msgs');
    if (dm && UI.components.microcase) {
      var st = L.createStore(dm, { persist: false }), list = [];
      Object.keys(DEMO.state).forEach(function (k) { st.set(k, DEMO.state[k]); });
      var shell = Object.create(dm); shell.cases = [DEMO.caso];
      try { UI.components.microcase.render(UI.makeCtx(din, shell, st, { type: 'microcase' }, list)); } catch (e) { din.appendChild(h('p', { class: 'muted', text: 'Exemplo indisponível.' })); }
      var fund = function (s) {
        UI.clear(msgsHost);
        var ms = ((s && s.result && s.result.msgs) || []).slice().sort(function (a, b) { return prioridade(a) - prioridade(b); }).slice(0, 2);
        ms.forEach(function (m) {
          msgsHost.appendChild(h('li', { class: 'msg k-' + m.k }, h('div', { class: 'msg-h' }, UI.kindTag(m.k)), h('h3', { class: 'msg-t', text: m.t }), UI.basisChips(m.b)));
        });
      };
      list.push(st.subscribe(fund)); fund(st);
      disposers.push(function () { list.forEach(function (f) { try { f(); } catch (e) { /* ignora */ } }); });
    } else demoSec.hidden = true;
  };

  UI.boot = function () {
    side = document.getElementById('side'); main = document.getElementById('main');
    buildSide(); setCollapsed(savedCollapsed(), false);
    var mb = document.getElementById('menu'); mb.setAttribute('aria-controls', 'side'); mb.setAttribute('aria-expanded', 'false');
    mb.addEventListener('click', function () { setNav(!document.body.classList.contains('nav-open')); });
    document.getElementById('scrim').addEventListener('click', function () { setNav(false, true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { e.preventDefault(); setNav(false, true); } });
    G.addEventListener('hashchange', function () { route(); focoNoTitulo(); });
    route();
  };
})(window);
