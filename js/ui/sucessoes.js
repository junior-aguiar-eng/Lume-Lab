/* Laboratório-mãe de Sucessões (v0.2.14): página de entrada e página própria das calculadoras. */
(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h;
  var FAM = L.registry.familias.filter(function (f) { return f.id === 'sucessoes'; })[0];

  var CALCS = [
    { id: 'partilha', nome: 'Partilha', titulo: 'Partilha com valores', pergunta: 'Quanto cabe a cada herdeiro, bem a bem?',
      temas: 'Meação por regime de bens, concorrência do cônjuge, representação, renúncia, indignidade e deserdação.',
      make: function () { return UI.consultaPartilha(L.registry.get('civil.sucessoes')); } },
    { id: 'legitima', nome: 'Legítima', titulo: 'Legítima e parte disponível', pergunta: 'Quanto o testamento e as doações podem tirar dos herdeiros necessários?',
      temas: 'Base de cálculo, colação e seu valor, doações inoficiosas, igualação das legítimas e redução das disposições testamentárias.',
      make: function () { return UI.consultaLegitima(); } },
    { id: 'prazos', nome: 'Prazos', titulo: 'Prazos sucessórios', pergunta: 'Até quando cada direito pode ser exercido?',
      temas: 'Inventário, aceitação e renúncia, exclusão, testamento, partilha, petição de herança, sonegados e herança jacente.',
      make: function () { return UI.consultaPrazos(); } },
    { id: 'colaterais', nome: 'Colaterais', titulo: 'Partilha na 4ª classe', pergunta: 'Quanto herdam irmãos, sobrinhos, tios e primos?',
      temas: 'Preferência por grau, sobrinhos por representação ou por direito próprio, quinhões individuais e rateio em reais.',
      make: function () { return UI.consultaColaterais(); } }
  ];
  UI.calcSucessoes = CALCS;
  UI.atalhosDoInstituto = function (mod) {
    var atalhos = (mod.calculadoras || []).map(function (id) { return CALCS.find(function (c) { return c.id === id; }); }).filter(Boolean);
    if (!atalhos.length) return null;
    return h('nav', { class: 'atalhos-instituto', 'aria-label': 'Calculadoras deste instituto' }, atalhos.map(function (c) {
      return h('a', { class: 'btn', href: '#' + FAM.ferramentas + '/' + c.id, text: c.titulo });
    }));
  };

  function cabecalho(host, titulo, sub, migalha) {
    host.appendChild(h('header', { class: 'mod-head' }, migalha, h('h1', { text: titulo }), h('p', { class: 'sub', text: sub })));
  }
  var area = function () { return (L.registry.areas.filter(function (a) { return a.id === FAM.area; })[0] || {}).nome || ''; };

  /* ---------- página de entrada ---------- */
  UI.pages[FAM.rota] = { titulo: FAM.nome, render: function (host) {
    var page = h('div', { class: 'page fam' });
    cabecalho(page, FAM.nome, FAM.sub, h('p', { class: 'crumb', text: area() }));
    page.appendChild(h('section', { 'aria-labelledby': 'fam-sub' }, h('h2', { id: 'fam-sub', text: 'Sublaboratórios' }),
      h('ul', { class: 'labcards' }, FAM.modulos.map(function (id) {
        var m = L.registry.get(id); if (!m) return null;
        var mecs = []; (m.views || []).forEach(function (v) { if (v.type !== 'simulator' && mecs.indexOf(v.title) < 0) mecs.push(v.title); });
        return h('li', {}, h('a', { href: '#' + L.registry.route(id), class: 'labcard' },
          h('span', { class: 'lc-q', text: m.sub }), h('span', { class: 'lc-t', text: m.titulo }),
          h('span', { class: 'lc-m' }, mecs.map(function (t) { return h('span', { class: 'mech', text: t }); }))));
      }))));
    page.appendChild(h('section', { class: 'demo' },
      h('a', { class: 'labcard case', href: '#' + FAM.caso },
        h('span', { class: 'lc-q', text: 'Caso integrado · Quatro etapas e duas variações' }),
        h('span', { class: 'lc-t', text: 'O arquivo da Maré' }),
        h('span', { class: 'lc-d', text: 'Helena deixou R$ 240 mil para preservar a memória do bairro. A família pode cumprir o testamento por inteiro?' }))));
    page.appendChild(h('section', { class: 'fam-calc', 'aria-labelledby': 'fam-calc' }, h('h2', { id: 'fam-calc', text: 'Calculadoras de sucessões' }),
      h('p', { class: 'fam-lead', text: 'Ferramentas com valores e datas do seu caso, comuns a todos os sublaboratórios. Cada resultado mostra o fundamento, a natureza da afirmação e a fonte.' }),
      h('ul', { class: 'labcards' }, CALCS.map(function (c) {
        return h('li', {}, h('a', { href: '#' + FAM.ferramentas + '/' + c.id, class: 'labcard tool' },
          h('span', { class: 'lc-q', text: c.pergunta }), h('span', { class: 'lc-t', text: c.titulo }), h('span', { class: 'lc-d', text: c.temas })));
      }))));
    host.appendChild(page);
  } };

  /* ---------- página das calculadoras ---------- */
  UI.pages[FAM.ferramentas] = { titulo: 'Calculadoras de sucessões', aceitaArg: true, render: function (host, inicial) {
    var page = h('div', { class: 'page fam-tools' });
    cabecalho(page, 'Calculadoras de sucessões', 'Partilha, legítima, prazos e colaterais com os dados do seu caso. Nada é enviado: os cálculos rodam no navegador.',
      h('p', { class: 'crumb' }, area() + ' › ', h('a', { href: '#' + FAM.rota, text: FAM.nome })));
    var tl = h('div', { class: 'tabs cs-tabs', role: 'tablist', 'aria-label': 'Calculadoras' }), panels = {};
    function abrir(id, foco) {
      CALCS.forEach(function (c) {
        var on = c.id === id, b = tl.querySelector('[data-calc="' + c.id + '"]');
        b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; b.classList.toggle('on', on);
        if (on && !panels[c.id].firstChild) panels[c.id].append(h('h2', { class: 'sr', text: 'Calculadora de ' + c.nome.toLowerCase() }), h('p', { class: 'cs-temas' }, h('strong', { text: 'Abrange: ' }), c.temas), c.make());
        panels[c.id].hidden = !on;
      });
      try { G.history.replaceState(null, '', '#' + FAM.ferramentas + '/' + id); } catch (e) { /* sem history: o endereço só não acompanha a aba */ }
      if (foco) tl.querySelector('[data-calc="' + id + '"]').focus();
    }
    CALCS.forEach(function (c, i) {
      tl.appendChild(h('button', { type: 'button', role: 'tab', id: 'calc-t-' + c.id, 'data-calc': c.id, 'aria-controls': 'calc-p-' + c.id, text: c.nome, on: {
        click: function () { abrir(c.id); },
        keydown: function (e) {
          var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key], n;
          if (e.key === 'Home') n = CALCS[0]; else if (e.key === 'End') n = CALCS[CALCS.length - 1]; else if (k) n = CALCS[(i + k + CALCS.length) % CALCS.length]; else return;
          e.preventDefault(); abrir(n.id, true);
        } } }));
      panels[c.id] = h('div', { role: 'tabpanel', id: 'calc-p-' + c.id, 'aria-labelledby': 'calc-t-' + c.id, class: 'cs-panel', hidden: true });
    });
    page.appendChild(tl);
    CALCS.forEach(function (c) { page.appendChild(panels[c.id]); });
    host.appendChild(page);
    abrir(CALCS.some(function (c) { return c.id === inicial; }) ? inicial : 'partilha');
  } };
})(window);
