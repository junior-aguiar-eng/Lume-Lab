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
    tree: 'Na árvore, o caminho do cenário atual fica em destaque. Clique em uma pergunta para respondê-la ali mesmo.',
    combiner: 'Na grade, cada célula é um cenário. Clique para adotá-lo: a faixa de resultados e o laboratório passam a usá-lo.',
    comparison: 'Na matriz, a coluna do cenário atual é realçada. Marque “só o que diverge” para ir direto à diferença.',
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
    var how = h('details', { class: 'how' }, h('summary', { text: 'Como explorar este laboratório' }),
      h('ol', {}, h('li', { text: 'Mude uma variável por vez. O que depende dela muda na hora.' }), h('li', { text: 'Leia os fundamentos: cada um diz se é regra legal, exceção, jurisprudência, doutrina ou simplificação.' }),
        h('li', { text: 'Abra a norma indicada para ver a síntese e o estado de validação.' }),
        views.filter(function (v, i, a) { return VIEW_HELP[v.type] && a.map(function (x) { return x.type; }).indexOf(v.type) === i && v.type !== 'simulator'; }).map(function (v) { return h('li', { text: v.rounds ? 'Na recordação ativa, leia o caso e responda sobre o desfecho e o fundamento antes de conferir.' : VIEW_HELP[v.type] }); })));
    var fam = L.registry.familiaDe(mod.id);
    var crumb = fam ? h('p', { class: 'crumb' }, (area ? area.nome : '') + ' › ', h('a', { href: '#' + fam.rota, text: fam.nome })) : h('p', { class: 'crumb', text: area ? area.nome : '' });
    host.appendChild(h('header', { class: 'mod-head' }, crumb, h('h1', { text: mod.titulo }), h('p', { class: 'sub', text: mod.sub }), h('p', { class: 'oque' }, h('strong', { text: 'O que fazer: ' }), mod.oque), h('div', { class: 'mh-row' }, opts.noHow ? null : how, L.leiSeca && L.leiSeca[mod.id] && !opts.noHow ? h('button', { type: 'button', class: 'btn ls-btn', on: { click: function () { UI.openLeiSeca(mod.id); } } }, 'Lei seca do instituto') : null,
      mod.id === 'penal.concurso' && !opts.noHow ? h('a', { class: 'btn', href: '#penal-dosimetria', text: 'Dosar cada crime' }) : null,
      fam && fam.ferramentas && UI.pages[fam.ferramentas] && !opts.noHow ? h('a', { class: 'btn ls-btn', href: '#' + fam.ferramentas, text: UI.pages[fam.ferramentas].titulo }) : null),
      fam && !opts.noHow && UI.atalhosDoInstituto ? UI.atalhosDoInstituto(mod) : null));
    host.appendChild(tabs); host.appendChild(strip); host.appendChild(panel);

    function renderStrip() {
      clear(strip);
      if (practiceCases && views.some(function (v) { return v.id === tabId && v.rounds; })) {
        strip.appendChild(h('strong', { text: 'Cenário do laboratório' }));
      }
      var r = store.result, keys = mod.key || [];
      if (r.invalid) { strip.appendChild(h('span', { class: 'tag fm', text: 'entrada inválida: sem resultado' })); strip.hidden = tabId === views[0].id && views[0].type === 'simulator'; return; }
      keys.forEach(function (id) { var x = r.results.filter(function (q) { return q.id === id; })[0]; if (x && !x.hidden) strip.appendChild(h('span', { class: 'sk' + (x.cond ? ' cond' : '') }, h('span', { class: 'skl', text: x.def.label }), h('span', { class: 'skv', text: UI.fmtResult(x) + (x.cond ? ' (condicional)' : '') }))); });
      if (r.env.indet) strip.appendChild(h('span', { class: 'tag fm', text: 'indeterminado no modelo' }));
      strip.appendChild(h('span', { class: 'sk-sp' }));
      strip.appendChild(h('button', { type: 'button', class: 'btn ghost', on: { click: function () { store.reset(); } } }, 'Restaurar padrão'));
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
      if (mod) { UI.renderLab(mod, main); document.title = mod.titulo + ' · LUME Lab'; }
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
  function focoNoTitulo() { var t = main.querySelector('h1'); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } }
  UI.refresh = function () { if (current) { var y = G.scrollY; route(); G.scrollTo(0, y); } };
  UI.go = function (r, tab) { if (tab) { var m = L.registry.byRoute(r); if (m) UI.tabs[m.id] = tab; } if (location.hash === '#' + r) route(); else location.hash = '#' + r; };

  /* ---------- página inicial (v0.2.7: versão comercial) ---------- */
  var PERGUNTA = {
    'civil.sucessoes': 'Quem herda, e com quanto fica o cônjuge?', 'civil.prescricao': 'A pretensão ainda pode ser exigida?', 'civil.invalidade': 'O negócio é nulo ou anulável, e até quando?',
    'pc.tutelas': 'Cabe tutela provisória, e ela se estabiliza?', 'pc.recursos': 'Qual é o recurso, e quando vence o prazo?',
    'penal.concurso': 'Como se somam as penas de vários crimes?', 'penal.prescricao': 'A pretensão punitiva já prescreveu?', 'penal.erro': 'O erro exclui o dolo ou a culpabilidade?',
    'pp.cautelares': 'Cabe prisão preventiva neste caso?', 'ca.controle': 'Qual ação de controle cabe, e quem pode propor?', 'ca.pad': 'A punição disciplinar ainda é possível?'
  };
  var DEMO = { mod: 'civil.sucessoes', state: { vinculo: 'casado', regime: 'separacao_obrigatoria', causaObrig: 'maior70', afastadaVontade: false, filhos: 2 },
    caso: { id: 'demo', titulo: 'Tema 1.236 do STF em um caso', partes: ['Carlos casou-se com Helena aos 72 anos, no regime da separação obrigatória. Ele morreu e deixou ', { v: 'filhos' }, ' filhos. Em vida, os dois afastaram aquele regime por escritura pública: ', { v: 'afastadaVontade' }, '. Helena concorre com os filhos? ', { t: '{concorreTxt}' }, '. Quinhão dela: ', { t: '{conjShare|frac}' }, '.'], pergunta: 'Ligue e desligue a escritura pública, ou mude o número de filhos, e veja o desfecho mudar.' } };

  UI.renderHome = function (host) {
    var mods = L.registry.order.map(L.registry.get, L.registry);
    var mechs = {}, totalRules = 0, totalCases = 0;
    mods.forEach(function (m) { (m.views || []).forEach(function (v) { (mechs[m.id] = mechs[m.id] || {})[v.type] = 1; }); totalRules += (m.rules || []).length; totalCases += (m.tests || []).length; });
    var ids = Object.keys(L.normas || {}), conf = ids.filter(function (k) { return L.normas[k].st !== 'pendente'; }), comUrl = conf.filter(function (k) { return !!L.normas[k].url; });
    var demoSec;
    var page = h('div', { class: 'page home' },
      h('header', { class: 'hero' },
        h('p', { class: 'eyebrow', text: 'Para quem se prepara para a magistratura e o ENAM' }),
        h('h1', { text: 'Estude a lei mudando os fatos' }),
        h('p', { class: 'lead', text: 'Troque um fato do caso e veja na hora o que muda no resultado, e por quê. Cada conclusão mostra se vem da lei, de uma exceção, da jurisprudência ou da doutrina, com a fonte indicada.' }),
        h('div', { class: 'actions' },
          h('a', { class: 'btn primary', href: '#civil-sucessoes', text: 'Experimentar um laboratório' }),
          h('button', { type: 'button', class: 'btn', on: { click: function () { if (demoSec) { demoSec.scrollIntoView({ behavior: 'smooth', block: 'start' }); var f = demoSec.querySelector('input, select'); if (f) f.focus({ preventScroll: true }); } } } }, 'Ver um exemplo agora'))),
      demoSec = h('section', { class: 'demo', 'aria-labelledby': 'demo-t' }, h('h2', { id: 'demo-t', text: 'Um exemplo em dez segundos' }), h('div', { class: 'demo-in' })),
      h('section', { class: 'steps', 'aria-labelledby': 'como-t' }, h('h2', { class: 'sr', id: 'como-t', text: 'Como funciona' }), [['1', 'Mude um fato', 'O regime de bens, a data de um ato, a idade do réu ou o número de crimes.'], ['2', 'Observe a consequência', 'O resultado, a linha do tempo, a árvore e o mapa de normas se ajustam juntos.'], ['3', 'Confira o fundamento', 'Cada afirmação diz sua natureza e mostra a norma, com a fonte e a data da conferência.']].map(function (x) { return h('div', { class: 'step' }, h('span', { class: 'num', text: x[0] }), h('div', {}, h('h3', { text: x[1] }), h('p', { text: x[2] }))); })),
      h('section', { class: 'trust', 'aria-labelledby': 'trust-t' }, h('h2', { id: 'trust-t', text: 'Rastreável do começo ao fim' }),
        h('p', { class: 'trust-lead', text: 'O diferencial não é dar a resposta. É mostrar de onde ela vem. Cada fundamento indica a norma que o sustenta, e cada norma informa se foi conferida, quando e em qual fonte.' }),
        h('ul', { class: 'stats' },
          [[mods.length, 'laboratórios interativos'], [conf.length + ' de ' + ids.length, 'normas conferidas em fonte'], [comUrl.length, 'com link para a fonte oficial'], [totalCases, 'casos jurídicos testados automaticamente']].map(function (x) { return h('li', {}, h('strong', { text: String(x[0]) }), h('span', { text: x[1] })); }))),
      h('section', { class: 'labs', 'aria-labelledby': 'labs-t' }, h('h2', { id: 'labs-t', text: 'Os laboratórios' }),
        L.registry.areas.map(function (a) {
          var ms = mods.filter(function (m) { return m.area === a.id; }); if (!ms.length) return null;
          return h('div', { class: 'area' }, h('h3', { class: 'area-t', text: a.nome }), h('ul', { class: 'labcards' }, a.id === 'penal' ? h('li', {}, h('a', { href: '#penal-dosimetria', class: 'labcard tool' },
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
      h('p', { class: 'muted foot-note' }, 'Material de estudo. As sínteses das normas são paráfrases pedagógicas; antes de citar lei ou precedente, confira a fonte indicada em cada norma. ' + totalRules + ' regras declarativas, ' + L.registry.order.length + ' laboratórios, versão ' + L.version + '.'));
    host.appendChild(page);
    /* demonstração: loja própria, sem persistência, para não alterar o laboratório do usuário */
    var dm = L.registry.get(DEMO.mod);
    if (dm && UI.components.microcase) {
      var st = L.createStore(dm, { persist: false }), list = [];
      Object.keys(DEMO.state).forEach(function (k) { st.set(k, DEMO.state[k]); });
      var shell = Object.create(dm); shell.cases = [DEMO.caso];
      try { UI.components.microcase.render(UI.makeCtx(demoSec.querySelector('.demo-in'), shell, st, { type: 'microcase' }, list)); } catch (e) { demoSec.querySelector('.demo-in').appendChild(h('p', { class: 'muted', text: 'Exemplo indisponível.' })); }
      disposers.push(function () { list.forEach(function (f) { try { f(); } catch (e) { /* ignora */ } }); });
      demoSec.querySelector('.demo-in').appendChild(h('p', { class: 'demo-go' }, h('a', { href: '#civil-sucessoes', text: 'Abrir o laboratório completo de Sucessão legítima' })));
    }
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
