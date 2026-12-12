/* LUME Lab — páginas de infraestrutura (1/2): arquitetura, modelo de configuração, biblioteca de componentes, inventário. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, UI = L.ui, h = UI.h, clear = UI.clear;
  UI.infra = function (id, titulo, fn) { UI.pages[id] = { titulo: titulo, render: fn }; UI.infraOrder.push(id); };
  UI.page = function (host, title, lead) { var p = h('div', { class: 'page' }, h('p', { class: 'eyebrow', text: 'Infraestrutura' }), h('h1', { text: title }), lead ? h('p', { class: 'lead', text: lead }) : null); host.appendChild(p); return p; };
  function table(head, rows, cls) {
    return h('div', { class: 'cmp-wrap', tabindex: '0' }, h('table', { class: 'tbl ' + (cls || '') }, h('thead', {}, h('tr', {}, head.map(function (t) { return h('th', { scope: 'col', text: t }); }))), h('tbody', {}, rows.map(function (r) { return h('tr', {}, r.map(function (c, i) { return i === 0 ? h('th', { scope: 'row' }, c) : h('td', {}, c); })); }))));
  }
  UI.table = table;
  function mods() { return L.registry.order.map(L.registry.get, L.registry); }
  function code(t) { return h('code', { text: t }); }

  /* ---------- 1. Arquitetura ---------- */
  UI.infra('infra-arquitetura', 'Arquitetura', function (host) {
    var p = UI.page(host, 'Arquitetura técnica', 'O que o jurista decide fica em configuração e em dados. O que o computador desenha fica nos componentes. Os dois só se encontram pelo motor.');
    var layers = [
      ['Apresentação e interação', 'Roteador, abas, gaveta de norma, estilos.', ['index.html', 'js/ui/shell.js', 'js/ui/core.js', 'css/lab.css']],
      ['Biblioteca de componentes', 'Simulador, árvore, linha do tempo, comparação, combinador, organograma, mapa, recordação, microcaso. Cada um recebe o módulo e o estado, e não conhece nenhuma regra jurídica.', ['js/ui/simulator.js', 'js/ui/contraste.js', 'js/ui/graph.js', 'js/ui/timeline.js', 'js/ui/tables.js', 'js/ui/recall.js']],
      ['Motor de regras jurídicas', 'Linguagem declarativa de expressões e regras em ordem. Calcula resultados e mensagens a partir de variáveis. Roda no navegador e no Node.', ['js/kernel.js']],
      ['Calculadoras de domínio', 'Aritmética e contagem de tempo, chamadas por nome pelas regras. Não decidem questão jurídica.', ['js/domain/calc.js']],
      ['Dados normativos e referências', 'Cada norma ou julgado tem id, referência, síntese, tipo e status de validação.', ['js/data/normas.js']],
      ['Configuração dos microecossistemas', 'Um arquivo por laboratório: variáveis, regras, resultados, visões, perguntas e testes.', ['js/modules/*/*.js']],
      ['Estado e cenários', 'Estado das variáveis, cenários A e B, diferença entre execuções.', ['L.createStore em js/kernel.js']],
      ['Feedback pedagógico', 'Mensagens com proveniência, previsão antes do resultado, recordação ativa, o que mudou.', ['campos say, predict e recall dos módulos', 'js/ui/simulator.js', 'js/ui/recall.js']],
      ['Validação jurídica e editorial', 'Auditoria estática, varredura de cenários, invariantes, status por norma e fila editorial.', ['L.validate', 'L.status', 'páginas Validação e Testes']],
      ['Persistência de progresso', 'Estado e acertos guardados no navegador, com tratamento de falha.', ['localStorage em L.createStore']],
      ['Testes', 'Unitários do núcleo, casos jurídicos por módulo, regressão de referência e teste de mutação. Os mesmos arquivos rodam no Node e na página Testes.', ['js/tests/run.js', 'js/tests/unit.js', 'js/tests/mutation.js', 'js/tests/referencia.js']]
    ];
    p.appendChild(h('div', { class: 'layers' }, layers.map(function (l, i) { return h('div', { class: 'layer' }, h('h3', {}, (i + 1) + '. ' + l[0]), h('div', {}, h('p', { text: l[1] }), h('p', {}, l[2].map(function (f) { return [code(f), ' ']; })))); })));
    p.appendChild(h('h2', { text: 'Regra de separação' }));
    p.appendChild(h('p', { text: 'Nenhum componente visual contém regra jurídica. Um laboratório novo é uma composição: escolhe componentes existentes e fornece configuração, regras e dados. Para provar, a página “Modelo de configuração” registra em tempo de execução um módulo escrito só em JSON, sem tocar em nenhum arquivo de componente.' }));
    p.appendChild(h('p', { text: 'Há uma exceção declarada: as calculadoras. Contar prazo em dias úteis ou repartir quinhões é aritmética que a DSL não expressa bem. Elas ficam isoladas, são puras e têm testes. A decisão sobre qual prazo ou qual regra incide permanece na regra declarativa.' }));

    /* rastreio interativo */
    p.appendChild(h('h2', { text: 'Rastrear uma alteração pelas camadas' }));
    var selMod = h('select', { 'aria-label': 'Laboratório' }, mods().map(function (m) { return h('option', { value: m.id, text: m.titulo }); })), selVar = h('select', { 'aria-label': 'Variável' }), selVal = h('select', { 'aria-label': 'Novo valor' }), out = h('div', { class: 'trace', 'aria-live': 'polite' });
    function opts(v) { return v.type === 'select' ? v.options.map(function (o) { return { v: o.v, l: o.l }; }) : v.type === 'bool' ? [{ v: true, l: 'sim' }, { v: false, l: 'não' }] : v.type === 'int' ? (function () { var a = []; for (var i = v.min; i <= v.max && a.length < 12; i++) a.push({ v: i, l: String(i) }); return a; })() : (v.probe || [v.min, v.def, v.max]).map(function (x) { return { v: x, l: UI.optLabel(v, x) }; }); }
    function fillVars() { var m = L.registry.get(selMod.value); clear(selVar); m.vars.forEach(function (v) { selVar.appendChild(h('option', { value: v.id, text: v.label })); }); fillVals(); }
    function fillVals() { var m = L.registry.get(selMod.value), v = m.vars.filter(function (x) { return x.id === selVar.value; })[0]; clear(selVal); opts(v).forEach(function (o, i) { selVal.appendChild(h('option', { value: i, text: o.l })); }); selVal.selectedIndex = Math.min(1, selVal.options.length - 1); }
    selMod.addEventListener('change', fillVars); selVar.addEventListener('change', fillVals);
    function run() {
      var m = L.registry.get(selMod.value), v = m.vars.filter(function (x) { return x.id === selVar.value; })[0], o = opts(v)[+selVal.value], st = L.createStore(m, { persist: false });
      var before = st.result; st.set(v.id, o.v); var df = st.diff(), after = st.result;
      clear(out);
      out.appendChild(h('ol', {},
        h('li', {}, h('strong', { text: 'Apresentação: ' }), 'o controle de “' + v.label + '” chama ', code('store.set("' + v.id + '", ' + JSON.stringify(o.v) + ')'), '.'),
        h('li', {}, h('strong', { text: 'Estado: ' }), 'o store guarda o novo valor e pede uma nova execução. ' + (after.visible[v.id] ? '' : 'Esta variável está oculta no cenário atual, então o motor a ignora.')),
        h('li', {}, h('strong', { text: 'Motor: ' }), after.fired.length + ' regras dispararam; ' + (df.added.length ? 'entraram ' + df.added.join(', ') + '. ' : 'nenhuma regra nova entrou. ') + (df.removed.length ? 'saíram ' + df.removed.join(', ') + '.' : 'nenhuma saiu.')),
        h('li', {}, h('strong', { text: 'Resultados: ' }), df.res.length ? df.res.map(function (c) { return c.label + ' (' + U.fmt(c.from, c.fmt) + ' → ' + U.fmt(c.to, c.fmt) + ')'; }).join('; ') + '.' : 'nenhum resultado exibido mudou.'),
        h('li', {}, h('strong', { text: 'Componentes: ' }), 'o simulador, a linha do tempo, a árvore e as demais visões assinam o store e se redesenham a partir do mesmo resultado. Nenhuma delas recalcula regra.')));
      if (!df.res.length) out.appendChild(h('p', { class: 'muted', text: 'Escolher uma variável que não altera o resultado é parte do aprendizado: a página do simulador marca essas variáveis como “não altera o resultado”.' }));
    }
    p.appendChild(h('div', { class: 'cols2' }, h('div', {}, h('label', { class: 'ctl-l', text: 'Laboratório' }), selMod, h('label', { class: 'ctl-l', text: 'Variável' }), selVar, h('label', { class: 'ctl-l', text: 'Novo valor' }), selVal, h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn primary', on: { click: run } }, 'Rastrear'))), out));
    fillVars(); run();
  });

  /* ---------- 2. Modelo de configuração + playground ---------- */
  UI.infra('infra-modelo', 'Modelo de configuração', function (host) {
    var p = UI.page(host, 'Modelo de configuração', 'Um instituto novo entra como um objeto de configuração. Edite o JSON abaixo, aplique, e o laboratório novo aparece funcionando, sem alterar nenhum componente.');
    var sample = L.registry.get('penal.erro'), pure = false, orig = '';
    try { orig = JSON.stringify(sample, null, 2); pure = JSON.stringify(JSON.parse(orig)) === JSON.stringify(sample); } catch (e) { pure = false; }
    var fields = [
      ['id, area, titulo, sub, oque', 'Identificação e a instrução operacional de uma linha que aparece no topo do laboratório.'],
      ['vars[]', 'Variáveis: id, label, type (select, bool, int, num, date), def, options, min, max, step, probe, showWhen, help. showWhen é uma expressão e só pode usar variáveis declaradas antes.'],
      ['rules[]', 'Regras em ordem: when (condição), call e with (calculadora), set (valores derivados) e say (mensagens com tipo de proveniência, título, texto e normas).'],
      ['results[]', 'Resultados exibidos: kpi, row ou dist, com expr, fmt e hideWhen.'],
      ['key, predict', 'Resultados-chave para a faixa fixa e para a comparação A/B; pergunta de previsão antes do resultado.'],
      ['invariants[]', 'Propriedades que devem valer em todos os cenários varridos. A violação aparece como erro na validação.'],
      ['views[]', 'Visões do laboratório: simulator, timeline, tree, combiner, comparison, organogram, map, recall, microcase.'],
      ['recall[], cases[]', 'Perguntas de recordação ativa e microcasos com variáveis embutidas no texto.'],
      ['tests[]', 'Casos de teste: estado inicial (s), valores esperados (e), regras cuja mensagem deve aparecer (msgs) ou não aparecer (nomsgs), e casos negativos (invalid: id da variável que deve ser recusada).']
    ];
    p.appendChild(h('h2', { text: 'Campos de um módulo' }));
    p.appendChild(table(['Campo', 'Função'], fields.map(function (f) { return [code(f[0]), f[1]]; })));
    p.appendChild(h('h2', { text: 'Linguagem das regras' }));
    p.appendChild(h('p', {}, 'Expressões são listas JSON: ', code('["if", ["gt", "$penaMaxAnos", 4], "admite", "não admite"]'), '. Texto que começa com ', code('$'), ' é referência a variável; qualquer outro texto, número, booleano ou null é literal.'));
    p.appendChild(h('p', { text: 'A semântica é estrita desde a v0.2.0. Referência a nome inexistente, operando do tipo errado, aridade errada, divisão por zero, resultado não finito, chave de tabela ausente e condição não booleana interrompem a execução com erro explícito. Nada vira zero ou falso em silêncio. O validador faz a mesma verificação de forma estática, antes de executar.' }));
    p.appendChild(table(['Operador', 'Forma', 'Resultado', 'Erro quando'], L.dsl.OPS.map(function (op) { var d = L.dsl.DOC[op]; return [code(op), code(d[0]), d[1], d[2]]; })));
    p.appendChild(h('p', { class: 'muted' }, 'Entradas também são verificadas: opção inexistente, número fora de mínimo e máximo, número não inteiro em campo inteiro e data inexistente (como 31/04) são recusados antes de qualquer cálculo. Documentação completa em ', h('a', { href: 'docs/DSL.md', target: '_blank', text: 'docs/DSL.md' }), '.'));
    p.appendChild(h('h2', { text: 'Como acrescentar um instituto' }));
    p.appendChild(h('ol', {}, [
      'Cadastre as normas em js/data/normas.js, com status “a validar”.',
      'Escreva as variáveis e as regras. Cada mensagem declara o tipo de proveniência e a norma que a sustenta.',
      'Escolha as visões. Se precisar de contagem de tempo ou de repartição, use uma calculadora existente ou registre outra, pura, com a lista do que ela fornece.',
      'Escreva os casos de teste a partir da lei e de exemplos que você mesmo conferiu.',
      'Rode a validação. Ela acusa variável indefinida, norma inexistente, regra que nunca dispara e invariante violada.',
      'Inclua o arquivo no index.html. O menu, a página inicial, o inventário e a página de testes o descobrem sozinhos.'
    ].map(function (t) { return h('li', { text: t }); })));

    p.appendChild(h('h2', { text: 'Playground' }));
    p.appendChild(h('p', { class: 'muted', text: pure ? 'A amostra abaixo é o módulo “Erro de tipo e erro de proibição”, escrito só em dados. Confirmado: ele sobrevive a uma ida e volta por JSON, sem funções.' : 'A amostra não passou na verificação de ida e volta por JSON.' }));
    var ta = h('textarea', { class: 'code', spellcheck: 'false', 'aria-label': 'Configuração do módulo em JSON' }); ta.value = orig;
    var res = h('div', { class: 'trace', 'aria-live': 'polite' }), lab = h('div', { class: 'playlab' }), handle = null;
    function apply() {
      clear(res); if (handle) { handle.dispose(); handle = null; } clear(lab);
      var m;
      try { m = JSON.parse(ta.value); } catch (e) { res.appendChild(h('p', { class: 'status-bad', text: 'JSON inválido: ' + e.message })); return; }
      m.id = 'playground'; m.area = m.area || 'penal'; m.views = m.views || [{ id: 'lab', type: 'simulator', title: 'Laboratório' }];
      var v, cs;
      try { v = L.validate(m, { cap: 1500 }); cs = L.runCases(m); } catch (e) { res.appendChild(h('p', { class: 'status-bad', text: 'A configuração quebrou o motor: ' + e.message })); return; }
      var passed = cs.filter(function (c) { return c.ok; }).length, bad = v.errors.length + v.bad.length + v.inv.length + (cs.length - passed);
      res.appendChild(h('p', { class: bad ? 'status-bad' : 'status-ok', text: bad ? 'Há ' + bad + ' problema(s).' : 'Configuração válida.' }));
      res.appendChild(h('p', {}, 'Cenários varridos: ' + v.sweep.ran + '. Casos de teste: ' + passed + ' de ' + cs.length + '. Invariantes: ' + v.invariantes + '. Normas usadas: ' + v.nNormas + '.'));
      v.errors.concat(v.bad.map(function (b) { return 'Exceção: ' + b.err; }), v.inv.map(function (i) { return 'Invariante violada: ' + i.t; }), cs.filter(function (c) { return !c.ok; }).map(function (c) { return 'Teste “' + c.n + '”: ' + c.fails.join('; '); })).forEach(function (e) { res.appendChild(h('p', { class: 'status-bad', text: e })); });
      v.warns.forEach(function (w) { res.appendChild(h('p', { class: 'muted', text: 'Aviso: ' + w })); });
      if (v.errors.length || v.bad.length) return;
      try { handle = UI.renderLab(m, lab, { store: L.createStore(m, { persist: false }), manualDispose: true, noHow: true }); } catch (e) { res.appendChild(h('p', { class: 'status-bad', text: 'Falha ao montar o laboratório: ' + e.message })); }
    }
    UI.onDisposePage(function () { if (handle) handle.dispose(); });
    p.appendChild(ta);
    p.appendChild(h('div', { class: 'actions acoes-estudo' }, h('button', { type: 'button', class: 'btn primary', on: { click: apply } }, 'Aplicar configuração'), h('button', { type: 'button', class: 'btn', on: { click: function () { ta.value = orig; apply(); } } }, 'Restaurar amostra'), h('button', { type: 'button', class: 'btn', on: { click: function () { UI.copy(ta.value); } } }, 'Copiar JSON')));
    p.appendChild(h('p', { class: 'muted', text: 'Experimente trocar o texto de uma mensagem, mudar o padrão de uma variável ou citar uma norma que não existe e ver a validação reagir.' }));
    p.appendChild(res); p.appendChild(lab);
    apply();
  });

  /* ---------- 3. Biblioteca de componentes ---------- */
  UI.infra('infra-componentes', 'Biblioteca de componentes', function (host) {
    var p = UI.page(host, 'Biblioteca de componentes', 'Dez peças reutilizáveis. Cada laboratório as compõe por configuração.');
    var use = {};
    mods().forEach(function (m) { (m.views || []).forEach(function (v) { (use[v.type] = use[v.type] || []).push({ m: m, v: v }); }); });
    var rows = Object.keys(UI.components).map(function (t) {
      var c = UI.components[t].meta || {}, u = use[t] || [];
      return [h('span', {}, h('strong', { text: c.nome || t }), h('br'), code(t)), h('span', {}, c.funcao || ''), h('span', {}, (c.config || []).map(function (x) { return [code(x), ' ']; })),
        h('span', {}, u.length ? u.slice(0, 4).map(function (x) { return h('a', { href: '#' + L.registry.route(x.m.id), class: 'chip', on: { click: function () { UI.tabs[x.m.id] = x.v.id; } }, text: x.m.titulo }); }) : 'ainda sem uso', u.length > 4 ? ' +' + (u.length - 4) : null)];
    });
    p.appendChild(table(['Componente', 'Função', 'Configuração', 'Usado em'], rows));
    p.appendChild(h('h2', { text: 'Contrato comum' }));
    p.appendChild(h('p', {}, 'Todo componente expõe ', code('meta'), ' (nome, função, campos de configuração) e ', code('render(ctx)'), '. O contexto traz o elemento de destino, o módulo, o store, a configuração da visão, ', code('sub'), ' para assinar mudanças e ', code('onDispose'), ' para limpar. Nada além disso. É por esse contrato que a página de inventário se monta sozinha.'));
    p.appendChild(h('h2', { text: 'Mecanismos além dos pedidos' }));
    p.appendChild(table(['Mecanismo', 'Por que entrou'], [
      ['Variáveis decisivas', 'Mostra quais variáveis, trocadas uma de cada vez, alteram o resultado. Ensina a separar o fato relevante do irrelevante, que é o núcleo do raciocínio jurídico.'],
      ['Previsão antes do resultado', 'O aluno aposta e só depois vê o resultado e os fundamentos. Transforma a manipulação em hipótese, e não em tentativa e erro.'],
      ['Cenários A e B', 'Guardar dois cenários e compará-los lado a lado, com a lista de variáveis que diferem, sustenta a comparação entre institutos próximos.'],
      ['Marcos arrastáveis', 'Mover a data do fato, da denúncia ou de “hoje” na linha do tempo mostra o instante exato em que o prazo vira.'],
      ['Gaveta de norma com status editorial', 'Torna visível, em cada afirmação, o estado de validação da base. É a forma honesta de expor um protótipo cujas normas ainda não foram revisadas.'],
      ['Hipóteses fora do modelo e resultado indeterminado', 'Quando o direito não oferece resposta única, o laboratório mostra faixa ou controvérsia, em vez de um número falsamente preciso.']
    ]));
  });

  /* ---------- 4. Inventário ---------- */
  UI.infra('infra-inventario', 'Inventário', function (host) {
    var p = UI.page(host, 'Inventário de componentes e módulos', 'Gerado a partir do que está carregado agora, sem lista manual.');
    var rows = mods().map(function (m) {
      var msgs = 0, norms = {}; (m.rules || []).forEach(function (r) { (r.say || []).forEach(function (s) { msgs++; (s.b || []).forEach(function (n) { norms[n] = 1; }); }); });
      return [h('a', { href: '#' + L.registry.route(m.id), text: m.titulo }), String(m.vars.length), String((m.rules || []).length), String(msgs), String((m.results || []).length), (m.views || []).map(function (v) { return v.type; }).join(', '), String((m.tests || []).length), String(Object.keys(norms).length)];
    });
    p.appendChild(h('h2', { text: 'Microecossistemas' }));
    p.appendChild(table(['Laboratório', 'Variáveis', 'Regras', 'Mensagens', 'Resultados', 'Visões', 'Testes', 'Normas'], rows));
    var cal = [];
    Object.keys(L.calc).forEach(function (k) {
      var users = mods().filter(function (m) { return (m.rules || []).some(function (r) { return r.call === k; }); }).map(function (m) { return m.titulo; });
      cal.push([code(k), (L.calcMeta[k] && L.calcMeta[k].provides || []).join(', ') || '—', users.join('; ') || 'uso interno de outras calculadoras']);
    });
    p.appendChild(h('h2', { text: 'Calculadoras de domínio' }));
    p.appendChild(table(['Nome', 'Fornece', 'Usada por'], cal));
    var ns = Object.keys(L.normas).map(function (k) { return L.normas[k]; }), by = {};
    ns.forEach(function (n) { var k = n.tipo + '|' + L.status(n); by[k] = (by[k] || 0) + 1; });
    var tipos = ['lei', 'sumula', 'juris', 'doutrina'], sts = ['pendente', 'conferida', 'validada'];
    p.appendChild(h('h2', { text: 'Normas e referências' }));
    p.appendChild(table(['Tipo'].concat(sts.map(function (s) { return UI.STATUS[s].l; }), ['Total']), tipos.map(function (t) { var tot = 0; var r = [t === 'lei' ? 'Texto legal' : t === 'sumula' ? 'Súmula' : t === 'juris' ? 'Jurisprudência' : 'Doutrina ou orientação']; sts.forEach(function (s) { var n = by[t + '|' + s] || 0; tot += n; r.push(String(n)); }); r.push(String(tot)); return r; })));
    p.appendChild(h('h2', { text: 'Componentes de interface' }));
    p.appendChild(h('p', {}, Object.keys(UI.components).map(function (k) { return [code(k), ' ']; })));
  });
})(window);
