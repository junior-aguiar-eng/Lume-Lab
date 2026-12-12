/* LUME Lab — páginas de infraestrutura (2/2): validação editorial, testes, padrões examinados, limitações. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, UI = L.ui, h = UI.h, clear = UI.clear, table = UI.table;
  function mods() { return L.registry.order.map(L.registry.get, L.registry); }
  function code(t) { return h('code', { text: t }); }
  function list(items) { return h('ul', {}, items.map(function (t) { return h('li', { text: t }); })); }

  /* ---------- Validação editorial ---------- */
  UI.infra('infra-validacao', 'Validação editorial', function (host) {
    var p = UI.page(host, 'Validação jurídica e editorial', 'Toda afirmação do laboratório aponta uma norma. Cada norma tem um estado de validação, e a interface não esconde os que ainda estão pendentes.');
    p.appendChild(h('h2', { text: 'Estratégia' }));
    p.appendChild(table(['Nível', 'O que garante', 'Quem faz', 'Estado atual'], [
      ['1. Auditoria estática', 'Variável indefinida, norma inexistente, tipo de proveniência inválido, regra que nunca dispara, invariante violada.', 'Automática, a cada abertura desta página e na página de testes.', 'Ativa'],
      ['2. Conferência em fonte oficial', 'Redação da síntese comparada com o texto vigente (Planalto) ou com o enunciado no portal do tribunal; data e fonte ficam gravadas na norma.', 'Pessoa ou rotina de consulta, com data.', 'Feita para ' + Object.keys(L.normas).filter(function (k) { return L.normas[k].st === 'conferida'; }).length + ' de ' + Object.keys(L.normas).length + ' normas. As demais trazem o motivo da pendência.'],
      ['3. Validação por editor jurídico', 'Revisão do enunciado simplificado, do enquadramento e das exceções, com responsável e versão.', 'Editor jurídico do LUME.', 'Nenhuma norma validada ainda.'],
      ['4. Revalidação por gatilho', 'Nova lei, súmula, tema ou informativo que toque a norma volta o status para “a validar”.', 'Rotina editorial.', 'Proposto; não implementado.']
    ]));
    p.appendChild(h('p', {}, 'Campos gravados hoje em cada norma: ', code('ref'), ', ', code('sint'), ', ', code('tipo'), ', ', code('st'), ', ', code('conf'), ' (data), ', code('fonte'), ', ', code('url'), ' e ', code('pend'), ' (motivo da pendência). Faltam, para a migração ao LUME: ', code('texto vigente'), ', ', code('responsável'), ', ', code('vigência'), ' e ', code('superada por'), '.'));
    p.appendChild(h('p', { class: 'muted', text: '“Conferida” significa que a síntese foi comparada com a fonte oficial na data indicada. Não significa validação editorial: nenhuma norma recebeu esse status, porque ele depende de revisão humana.' }));

    var filter = 'todas', rowsHost = h('div'), sumHost = h('div');
    var statsRows = [];
    mods().forEach(function (m) { var v = L.validate(m, { cap: 1200 }); statsRows.push({ m: m, v: v }); });
    function renderStats() {
      clear(sumHost);
      sumHost.appendChild(h('h2', { text: 'Auditoria por laboratório' }));
      sumHost.appendChild(table(['Laboratório', 'Normas usadas', 'A validar', 'Conferidas', 'Validadas', 'Erros', 'Avisos', 'Resultados indeterminados', 'Mensagens fora do modelo'],
        statsRows.map(function (x) { var v = x.v; return [h('a', { href: '#' + L.registry.route(x.m.id), text: x.m.titulo }), String(v.nNormas), String(v.normas.pendente), String(v.normas.conferida), String(v.normas.validada), h('span', { class: v.errors.length + v.inv.length + v.bad.length ? 'status-bad' : 'status-ok', text: String(v.errors.length + v.inv.length + v.bad.length) }), String(v.warns.length), v.sweep.indet + ' de ' + v.sweep.ran, v.sweep.foraModelo + ' de ' + v.sweep.ran]; })));
    }
    function renderQueue() {
      clear(rowsHost);
      var used = {};
      mods().forEach(function (m) { (m.rules || []).forEach(function (r) { (r.say || []).forEach(function (s) { (s.b || []).forEach(function (n) { (used[n] = used[n] || {})[m.id] = m.titulo; }); }); }); });
      var ids = Object.keys(used).filter(function (id) { return L.normas[id] && (filter === 'todas' || L.status(L.normas[id]) === filter); }).sort(function (a, b) { var ra = L.status(L.normas[a]) === 'pendente' ? 0 : 1, rb = L.status(L.normas[b]) === 'pendente' ? 0 : 1; return ra - rb || L.normas[a].ref.localeCompare(L.normas[b].ref); });
      rowsHost.appendChild(h('p', { class: 'muted', text: ids.length + ' norma(s) exibida(s).' }));
      rowsHost.appendChild(table(['Norma', 'Tipo', 'Status', 'Usada em', 'Fonte ou motivo da pendência'], ids.map(function (id) {
        var n = L.normas[id];
        return [h('button', { type: 'button', class: 'chip', on: { click: function () { UI.openNorma(id); } } }, n.ref), n.tipo, UI.statusTag(L.status(n)), Object.keys(used[id]).map(function (k) { return used[id][k]; }).join('; '), n.st === 'conferida' ? (n.url ? h('a', { href: n.url, target: '_blank', rel: 'noopener', text: n.fonte + ' (' + U.fmtDate(n.conf) + ')' }) : (n.fonte || '—')) : (n.pend || '—')];
      })));
    }
    UI.refresh2 = function () { renderStats(); renderQueue(); };
    p.appendChild(sumHost);
    p.appendChild(h('h2', { text: 'Fila editorial' }));
    var sel = h('select', { 'aria-label': 'Filtrar por status', on: { change: function () { filter = sel.value; renderQueue(); } } }, [['todas', 'Todas'], ['pendente', 'A validar'], ['conferida', 'Conferidas'], ['validada', 'Validadas']].map(function (o) { return h('option', { value: o[0], text: o[1] }); }));
    p.appendChild(h('div', { class: 'actions' }, h('label', {}, 'Status: ', sel), h('button', { type: 'button', class: 'btn', on: { click: function () { var lines = []; Object.keys(L.normas).forEach(function (id) { var n = L.normas[id]; if (L.status(n) === 'pendente') lines.push(n.ref + ' | ' + n.tipo + ' | ' + (n.pend || '') + ' | ' + n.sint); }); UI.copy(lines.join('\n')); } } }, 'Copiar lista de normas a validar')));
    p.appendChild(rowsHost);
    renderStats(); renderQueue();
  });

  /* ---------- Testes ---------- */
  function loadScript(src, cb) { if (document.querySelector('script[data-src="' + src + '"]')) return cb(); var el = document.createElement('script'); el.src = src; el.setAttribute('data-src', src); el.onload = function () { cb(); }; el.onerror = function () { cb(new Error('não carregou ' + src)); }; document.head.appendChild(el); }
  UI.infra('infra-testes', 'Testes', function (host) {
    var p = UI.page(host, 'Testes das regras implementadas', 'Quatro camadas, cada uma com um alcance diferente. Tudo roda aqui, no navegador, com os mesmos arquivos do executor de linha de comando.');
    p.appendChild(table(['Camada', 'O que prova', 'O que não prova'], [
      ['Unitários do núcleo', 'Operadores, datas, motor, validador e calculadoras se comportam como especificado, inclusive recusando entradas inválidas.', 'Que as regras jurídicas estejam certas.'],
      ['Casos jurídicos', 'Cada caso foi escrito a partir da lei ou de julgado conferido, com valores esperados e mensagens que devem ou não aparecer.', 'Cobertura de toda a matéria; só o que foi escrito.'],
      ['Varredura e invariantes', 'Nenhuma combinação de entradas quebra o motor, nenhuma visão lê valor indefinido, invariantes valem em todos os cenários varridos.', 'Que o resultado de cada cenário esteja certo.'],
      ['Regressão de referência', 'Nenhum comportamento mudou desde a última referência revisada.', 'Que a referência esteja certa: ela fotografa o comportamento.']
    ]));
    var out = h('div', { 'aria-live': 'polite' }), mutOut = h('div', { 'aria-live': 'polite' });
    function runAll() {
      clear(out); var t0 = performance.now(), tot = 0, okc = 0, scen = 0, bad = 0, rows = [], det = [], u = L.unitSuite ? L.unitSuite() : [], uok = u.filter(function (x) { return x.ok; }).length, cond = 0, condT = 0, refN = 0, refD = 0;
      mods().forEach(function (m) {
        var cs = L.runCases(m), v = L.validate(m, { cap: 1500 }), pass = cs.filter(function (c) { return c.ok; }).length, ref = L.compararReferencia ? L.compararReferencia(m) : { ausente: true, diffs: [] }, probs = v.errors.length + v.bad.length + v.inv.length + ref.diffs.length;
        tot += cs.length; okc += pass; scen += v.sweep.ran; bad += (cs.length - pass) + probs; cond += v.cobertura.regrasCond; condT += v.cobertura.regrasCondTestadas; if (!ref.ausente) { refN += ref.n; refD += ref.diffs.length; }
        rows.push([h('a', { href: '#' + L.registry.route(m.id), text: m.titulo }), pass + ' de ' + cs.length, v.cobertura.regrasCondTestadas + ' de ' + v.cobertura.regrasCond, v.sweep.ran + (v.sweep.sampled ? ' de ' + v.sweep.total.toLocaleString('pt-BR') + ' (amostra)' : ''), String(v.invariantes), ref.ausente ? 'não carregada' : (ref.n - ref.diffs.length) + ' de ' + ref.n, h('span', { class: probs || pass < cs.length ? 'status-bad' : 'status-ok', text: probs || pass < cs.length ? (probs + cs.length - pass) + ' problema(s)' : 'ok' })]);
        det.push(h('details', { class: 'fail' }, h('summary', {}, m.titulo + ' — ' + cs.length + ' casos'), h('ul', {}, cs.map(function (c) { return h('li', {}, h('span', { class: c.ok ? 'status-ok' : 'status-bad', text: c.ok ? '✓ ' : '✗ ' }), c.n, c.ok ? null : h('div', { class: 'status-bad', text: c.fails.join('; ') })); })),
          v.cobertura.naoTestadas.length ? h('p', { class: 'muted', text: 'Regras condicionais sem caso próprio (cobertas só pela varredura): ' + v.cobertura.naoTestadas.join(', ') + '.' }) : null,
          v.inv.length ? h('p', { class: 'status-bad', text: 'Invariantes violadas: ' + v.inv.map(function (i) { return i.t; }).join('; ') }) : null, v.errors.length ? h('p', { class: 'status-bad', text: v.errors.join('; ') }) : null,
          ref.diffs.length ? h('p', { class: 'status-bad', text: ref.diffs.length + ' cenário(s) diferentes da referência.' }) : null));
      });
      bad += u.length - uok;
      var ms = Math.round(performance.now() - t0);
      out.appendChild(h('div', { class: 'sumbox' }, h('div', {}, h('b', { text: uok + ' de ' + u.length }), 'unitários'), h('div', {}, h('b', { text: okc + ' de ' + tot }), 'casos jurídicos'), h('div', {}, h('b', { text: condT + ' de ' + cond }), 'regras condicionais com caso'), h('div', {}, h('b', { text: refN ? (refN - refD) + ' de ' + refN : '—' }), 'cenários de referência'), h('div', {}, h('b', { class: bad ? 'status-bad' : 'status-ok', text: bad ? String(bad) : 'nenhum' }), 'problemas'), h('div', {}, h('b', { text: ms + ' ms' }), 'tempo')));
      if (u.length - uok) out.appendChild(h('ul', { class: 'status-bad' }, u.filter(function (x) { return !x.ok; }).map(function (x) { return h('li', { text: x.g + ' › ' + x.n + ': ' + x.err }); })));
      out.appendChild(table(['Laboratório', 'Casos', 'Regras com caso', 'Varredura', 'Invariantes', 'Referência', 'Resultado'], rows));
      out.appendChild(h('details', {}, h('summary', { text: 'Unitários do núcleo (' + u.length + ')' }), h('ul', {}, u.map(function (x) { return h('li', {}, h('span', { class: x.ok ? 'status-ok' : 'status-bad', text: x.ok ? '✓ ' : '✗ ' }), x.g + ' › ' + x.n); }))));
      out.appendChild(h('h2', { text: 'Casos por laboratório' })); det.forEach(function (d) { out.appendChild(d); });
    }
    function runMut() {
      clear(mutOut); mutOut.appendChild(h('p', { class: 'muted', text: 'Gerando e testando mutantes…' }));
      function go(src) {
        setTimeout(function () {
          var r = L.mutationRun({ calcSource: src || null }); clear(mutOut);
          mutOut.appendChild(h('p', {}, h('strong', { text: r.killed + ' de ' + r.total + ' mutantes detectados pelos casos jurídicos (' + Math.round(100 * r.killed / r.total) + '%). ' }), r.killedRef + ' (' + Math.round(100 * r.killedRef / r.total) + '%) somando a regressão de referência.' + (src ? '' : ' Mutantes de calculadora não rodaram: o código-fonte não pôde ser lido aqui; use o executor do Node.')));
          mutOut.appendChild(table(['Laboratório', 'Detectados pelos casos', 'Com referência', 'Exemplos de sobreviventes'], r.porModulo.map(function (x) { return [x.id, x.killed + ' de ' + x.total, x.killedRef + ' de ' + x.total, x.vivosRef.slice(0, 3).join(' · ') || '—']; }).concat(src ? [['calculadoras', r.calc.killed + ' de ' + r.calc.total, r.calc.killed + ' de ' + r.calc.total, r.calc.vivos.join(' · ') || '—']] : [])));
          mutOut.appendChild(h('p', { class: 'muted', text: 'Sobrevivente não é defeito por si: pode ser mutante equivalente (por exemplo, a variável alterada está oculta naquela fase) ou texto de rótulo que nenhum caso confere. A lista orienta onde escrever o próximo caso.' }));
        }, 30);
      }
      if (typeof fetch === 'function' && location.protocol !== 'file:') fetch('js/domain/calc.js').then(function (r) { return r.ok ? r.text() : null; }).then(go, function () { go(null); }); else go(null);
    }
    p.appendChild(h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn primary', on: { click: runAll } }, 'Executar novamente')));
    p.appendChild(out);
    p.appendChild(h('h2', { text: 'Teste de mutação' }));
    p.appendChild(h('p', { text: 'Para saber se os testes percebem um erro, o laboratório estraga as regras de propósito: troca “maior que” por “maior ou igual”, “e” por “ou”, desloca limiares e valores de tabela, inverte ramos; e altera pontos do código das calculadoras (fronteiras do art. 109, recesso do art. 220, 140 dias da Súm. 635…). Cada versão estragada é um mutante; ele é detectado se algum teste falhar.' }));
    p.appendChild(h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn', on: { click: runMut } }, 'Rodar teste de mutação')));
    p.appendChild(mutOut);
    p.appendChild(h('p', {}, 'Linha de comando: ', code('node js/tests/run.js'), ' (tudo), ', code('node js/tests/run.js --mutacao'), ', ', code('node js/tests/run.js civil.sucessoes'), ' (um módulo) e ', code('node js/tests/run.js --gerar-referencia'), ' (só depois de revisar uma mudança intencional). Testes de interface: ', code('python3 tests/ui_smoke.py'), ' (requer Playwright; opcional).'));
    out.appendChild(h('p', { class: 'muted', text: 'Carregando a referência…' }));
    loadScript('js/tests/referencia.js', function () { runAll(); });
  });

  /* ---------- Padrões examinados ---------- */
  UI.infra('infra-padroes', 'Padrões examinados', function (host) {
    var p = UI.page(host, 'Padrões de interação examinados', 'Solução de outros campos que serviu, serviu em parte ou foi descartada. Descrição de padrões gerais, sem reprodução de produto específico.');
    p.appendChild(h('div', { class: 'indet' }, h('strong', { text: 'Limites desta pesquisa. ' }), 'Os mecanismos de “Explore” citados no pedido não estavam acessíveis nesta sessão e não foram consultados nem reconstruídos de memória. O artefato de referência, um cartão tridimensional de aniversário, não tem equivalente jurídico; só o padrão de painel “como funciona” foi aproveitado.'));
    var A = 'Adotado', B = 'Adaptado', D = 'Descartado';
    p.appendChild(table(['Padrão', 'Origem', 'Decisão', 'Como entrou, ou por que não'], [
      ['Controles deslizantes com resposta imediata', 'Simulações interativas de ciências', A, 'Base do simulador: toda variável altera o resultado na hora, com o bloco “O que mudou”.'],
      ['Tabela de cenários cruzados', 'Planilhas, análise “e se”', A, 'Combinador de duas variáveis, com a célula atual marcada e clicável.'],
      ['Análise de sensibilidade', 'Modelagem quantitativa', B, '“Variáveis decisivas”: testa cada variável isolada e informa se muda o resultado. Não há otimização, porque direito não tem função objetivo.'],
      ['Algoritmo de apoio à decisão', 'Fluxogramas clínicos de triagem', B, 'Árvore com caminho destacado e pergunta respondível no nó. Descartado o escore numérico somado, porque requisitos jurídicos não se somam.'],
      ['Entrevista em etapas', 'Programas de declaração de imposto', B, 'Variáveis que só aparecem quando relevantes (showWhen), para manter baixa a carga cognitiva.'],
      ['Grafo com realce de caminho', 'Visualizadores de histórico de versões e de dependências', B, 'Mapa de correlação normativa com ligações tipadas e realce do que o cenário aciona.'],
      ['Notação de processo completa', 'Modelagem de processos de negócio', D, 'Custo de leitura alto para o aluno. Ficou o fluxo simples de perguntas e desfechos.'],
      ['Repetição espaçada', 'Aplicativos de cartões de memória', B, 'Recordação ativa e registro de acertos. O agendamento espaçado real fica fora: pertence a uma esteira de estudo, não ao laboratório.'],
      ['Explicação explorável', 'Texto com variáveis embutidas', A, 'Microcasos com controles dentro da frase e desfecho em linha.'],
      ['Arrastar parâmetro em gráfico', 'Calculadoras gráficas', A, 'Marcos da linha do tempo arrastáveis, também por teclado.'],
      ['Pontos, sequências, ranking', 'Gamificação', D, 'Superficial para o objetivo e contrária ao pedido. A recompensa é entender a causalidade.'],
      ['Painel “como funciona”', 'Artefato de referência fornecido', B, 'Quadro “O que fazer” no topo de cada página, com a orientação geral, e dica própria no topo de cada visão.']
    ].map(function (r) { return [r[0], r[1], h('span', { class: 'pill ' + (r[2] === A ? 'st-ok' : r[2] === B ? 'st-int' : 'st-moot'), text: r[2] }), r[3]]; })));
  });

  /* ---------- Limitações ---------- */
  UI.infra('infra-limitacoes', 'Limitações', function (host) {
    var p = UI.page(host, 'Limitações remanescentes', 'O que a versão 0.2.0 não faz, não garante ou simplifica. Limitação deliberada do protótipo não é defeito; quando o modelo não cobre uma hipótese, ele avisa em vez de calcular.');
    var nc = Object.keys(L.normas).filter(function (k) { return L.normas[k].st === 'conferida'; }).length, nt = Object.keys(L.normas).length;
    p.appendChild(h('h2', { text: 'Jurídicas e editoriais' }));
    p.appendChild(list([
      nc + ' de ' + nt + ' normas foram conferidas em fonte oficial. Consulte a data em cada ficha. Nenhuma está validada editorialmente: isso depende de revisão humana.',
      'A conferência foi feita por leitura assistida das páginas oficiais (Planalto, STF, STJ), que compara a síntese com o texto da página. Ela localiza divergências, mas não substitui a leitura integral pelo editor antes da validação.',
      'As sínteses continuam sendo paráfrases do laboratório, não o texto oficial.',
      'Pendências com motivo registrado (v0.2.1): três orientações do STF cujos precedentes representativos foram localizados só em fontes secundárias; seis posições doutrinárias, agora com autores identificados quando possível; o julgamento da Corte Especial do STJ sobre o art. 304 do CPC, iniciado em 5/8/2026 e sem desfecho localizado; e a nota sobre o estatuto estadual.',
      'Ficam como resultado indeterminado, e não como número: participação final nos aquestos, quota do cônjuge com descendentes por estirpe e fração da continuidade delitiva específica.',
      'Fica fora do modelo, com aviso: a reserva de ¼ quando o cônjuge concorre com quatro ou mais netos (o laboratório não pergunta se ele é ascendente deles).',
      'Lei 15.160/2025: o corte temporal usa a data do fato informada. Crimes permanentes ou continuados que atravessem 4/7/2025 exigem exame próprio.',
      'Prazos processuais: só fins de semana e o recesso de 20/12 a 20/01. Feriados nacionais, locais e pontos facultativos não entram.',
      'Recomeço da prescrição civil interrompida dentro de um processo: a lei manda contar do último ato do processo; o modelo conta da data informada e avisa.',
      'Processo disciplinar: o estatuto estadual aplicável a servidor militar não foi incorporado; os prazos penais emprestados pelo art. 142, §2º, são contados como os demais prazos do laboratório disciplinar (exclui o dia do começo), escolha que não foi validada.',
      'Verifique se houve mudanças legislativas ou jurisprudenciais após a data indicada em cada ficha.'
    ]));
    p.appendChild(h('h2', { text: 'Técnicas' }));
    p.appendChild(list([
      'A linguagem de regras é deliberadamente pequena: sem recursão, laços ou lógica temporal. O que exige isso fica nas calculadoras, que são código e não configuração.',
      'A varredura é amostrada em três laboratórios (sucessões, prisão preventiva e prescrição penal). Amostra não prova ausência de erro.',
      'O teste de mutação detecta 82% dos mutantes só com os casos jurídicos e 99% somando a regressão de referência. Os sete sobreviventes foram classificados um a um como equivalentes (docs/MUTANTES-v0.2.1.md).',
      'Datas fora do domínio 1900–2199 são recusadas. O limite cobre qualquer fato, prazo ou referência útil nos laboratórios e evita a leitura de anos 0–99 pelo calendário nativo.',
      'A regressão de referência fotografa o comportamento atual. Uma mudança legítima exige revisar e regenerar a referência; ela não diz se o comportamento está certo.',
      'O progresso continua no armazenamento do navegador. Um cenário salvo na v0.1.0 com valor hoje inválido aparece como entrada inválida, sem correção silenciosa.',
      'Acessibilidade: auditoria automatizada (axe-core, WCAG 2 A/AA e boas práticas) sem violações em todas as abas, nos temas claro e escuro; grafos têm alternativa textual do caminho e do estado dos nós. Não houve teste com leitor de tela real nem com usuários.',
      'Ponto flutuante: frações do concurso de crimes são calculadas em sexagésimos, sem resíduo; na partilha, as quotas são exatas até a precisão do ponto flutuante, e os testes usam tolerância de 10⁻⁹.',
      'Os testes de interface usam Playwright e rodam fora do navegador do aluno, como ferramenta de desenvolvimento.'
    ]));
    p.appendChild(h('h2', { text: 'Pedagógicas' }));
    p.appendChild(list([
      'O laboratório mostra consequências de cenários, mas não substitui a leitura do texto legal nem do acórdão. O risco de tratar o resultado do modelo como verdade jurídica permanece.',
      'Em vários pontos o aluno informa fatos que seriam objeto de prova ou de valoração, como “perigo contemporâneo” ou “fundamentação concreta”. O modelo confia no que ele marca.',
      '“O que mudou” mostra a variável alterada, as consequências e as regras que entraram e saíram, com a base de cada uma. Não reconstrói a cadeia completa entre regras intermediárias.',
      'A recordação ativa é de múltipla escolha. Não treina redação nem argumentação.',
      'Não há sequenciamento adaptativo nem diagnóstico de lacunas. Onze institutos são demonstração de arquitetura, não cobertura de matéria. Não se mediu aprendizado com estudantes.'
    ]));
  });

  /* ---------- Versão 0.2.0 ---------- */
  UI.infra('infra-versao', 'Versões 0.2.x', function (host) {
    var p = UI.page(host, 'LUME Lab v0.2.0 — consolidação', 'Mesmo escopo da v0.1.0: onze laboratórios, os mesmos componentes e a mesma arquitetura. O que mudou foi a confiabilidade do núcleo, das regras e dos testes.');
    p.appendChild(h('h2', { text: 'Atualização 0.2.9 — casos práticos e calculadora de partilha' }));
    p.appendChild(h('p', { text: 'Recordação ativa com casos práticos nos onze laboratórios, calculadora de partilha em Sucessão legítima e correções de mérito no PAD, na prescrição civil, nos recursos e no erro de proibição. O PAD com datas fora de ordem deixou de afirmar conclusão.' }));
    p.appendChild(h('h2', { text: 'Atualização 0.2.8 — lei seca do instituto (piloto)' }));
    p.appendChild(h('p', { text: 'Sucessão legítima ganhou texto oficial por dispositivo, gerado do normas.leg.br, e uma lei seca do instituto no painel lateral, com recorte explícito, realce do cenário, remissões e histórico de redação. Os demais laboratórios seguem sem texto literal por enquanto.' }));
    p.appendChild(h('h2', { text: 'Atualização 0.2.7 — página inicial' }));
    p.appendChild(h('p', { text: 'Início voltado ao candidato, com exemplo interativo e números calculados da própria base. Corrigido o clique na trilha dos interruptores, que não alternava o valor desde a v0.2.0.' }));
    p.appendChild(h('h2', { text: 'Atualização 0.2.6 — mapas nas prescrições' }));
    p.appendChild(h('p', { text: 'Prescrição da pretensão punitiva e Prescrição e decadência ganharam mapa de correlação normativa, com três tipos novos de ligação: altera a redação de, limita a aplicação de e prevalece por especialidade. Regras e resultados não mudaram.' }));
    p.appendChild(h('h2', { text: 'Atualização 0.2.3 — correção temporal' }));
    p.appendChild(h('p', { text: 'Dia da semana e dias úteis passam a ser corretos também antes de 1970; prazos cujo ano intermediário sai de 1900–2199 são recusados em vez de lidos de forma errada. Cinco das dezesseis referências conferidas sem endereço ganharam URL; as onze restantes dizem na própria fonte por que não têm. Resultados dos 616 cenários de referência inalterados.' }));
    p.appendChild(h('h2', { text: 'Atualização 0.2.2 — interface' }));
    p.appendChild(h('p', { text: 'O painel de variáveis passou a ser uma faixa horizontal acima do resultado, sem rolagem própria, e o menu lateral pode ser recolhido em telas largas. Regras, normas, cálculos e resultados não mudaram: os 278 testes e os 616 cenários de referência continuam idênticos.' }));
    p.appendChild(h('h2', { text: 'Atualização 0.2.1 — estabilização' }));
    p.appendChild(table(['Indicador', 'v0.2.0', 'v0.2.1'], [
      ['Testes no Node', '250 (40 unitários + 210 casos)', '278 (46 unitários + 232 casos)'],
      ['Regras condicionais com caso próprio', '129 de 135', '135 de 135'],
      ['Mutantes detectados (casos / com referência)', '439 (74%) / 562 (94%) de 597', '491 (82%) / 590 (99%) de 597; os 7 restantes são equivalentes'],
      ['Teste de interface', 'informativo, sem asserções', '240 verificações objetivas; reprova com código 1 (testado por sabotagem)'],
      ['Acessibilidade (axe-core, todas as abas, 2 temas)', 'não medido', '0 violações'],
      ['Normas conferidas / pendentes', '144 / 18 de 162', '152 / 11 de 163'],
      ['Domínio temporal', 'implícito; addDays aceitava texto', '1900–2199 explícito; entradas temporais validadas'],
      ['Executor de testes', 'aceitava módulo inexistente e ausência de referência', 'falha com código 2 ou 1'],
      ['Resultados condicionais', 'não distinguidos', 'marcados quando dependem de premissa valorativa']
    ]));
    p.appendChild(h('p', {}, 'Detalhes: ', h('a', { href: 'docs/RELATORIO-v0.2.1.md', target: '_blank', text: 'relatório da v0.2.1' }), ' e ', h('a', { href: 'docs/MUTANTES-v0.2.1.md', target: '_blank', text: 'classificação dos mutantes' }), '.'));
    p.appendChild(h('h2', { text: 'Comparação objetiva (v0.1.0 → v0.2.0)' }));
    p.appendChild(table(['Indicador', 'v0.1.0', 'v0.2.0'], [
      ['Laboratórios e visões', '11 laboratórios, 9 tipos de visão', 'os mesmos 11 e 9 (escopo inalterado)'],
      ['Semântica da DSL', 'tolerante: divisão por zero = 0, indefinida = 0, data inexistente normalizada', 'estrita: erro explícito, entrada inválida recusada antes do cálculo'],
      ['Testes automatizados', '124 casos', '40 unitários + 210 casos jurídicos (6 negativos, 28 com mensagens proibidas) + 616 cenários de referência'],
      ['Teste de mutação (só casos escritos)', '319 de 554 (58%)', '439 de 597 (74%); 94% com a referência'],
      ['Regras condicionais com caso próprio', 'não medido', '129 de 135'],
      ['Normas conferidas em fonte oficial', '16 de 159', Object.keys(L.normas).filter(function (k) { return L.normas[k].st === 'conferida'; }).length + ' de ' + Object.keys(L.normas).length + ', com data, fonte e link'],
      ['Pendências com motivo registrado', '0', '18'],
      ['Defeitos silenciosos encontrados e corrigidos', '—', '18 (ver abaixo)'],
      ['Correções jurídicas', '—', '13 (ver abaixo)'],
      ['Executor de testes distribuído', 'não', 'js/tests/run.js, sem dependências']
    ]));
    p.appendChild(h('h2', { text: 'Auditoria: defeitos efetivos encontrados' }));
    p.appendChild(table(['#', 'Onde', 'Defeito', 'Efeito na v0.1.0', 'Correção'], [
      ['D1', 'DSL', 'Divisão por zero devolvia 0', 'resultado aparentemente válido', 'erro explícito'],
      ['D2', 'DSL', 'Soma e produto tratavam indefinido ou texto como 0', 'cálculo com dado ausente', 'operandos numéricos exigidos'],
      ['D3', 'Datas', '30/02 virava 02/03; data vazia virava NaN', 'prazo calculado sobre data inexistente', 'isDate estrito; dn lança erro'],
      ['D4', 'DSL', 'min() = Infinity; cat de indefinido = "undefined"; comparação com indefinido = falso', 'textos e decisões corrompidos', 'aridade e tipos verificados'],
      ['D5', 'DSL', 'map sem chave devolvia null', 'resultado vazio sem aviso', 'erro, salvo padrão declarado'],
      ['D6', 'Motor e interface', 'Sem validação de entrada; número fora do limite era cortado ao sair do campo; data apagada mantinha o valor antigo com o campo em branco', 'tela mostrava um cenário e calculava outro', 'entrada recusada, campo marcado, nenhum resultado exibido'],
      ['D7', 'Motor', 'Resultado oculto era avaliado assim mesmo', 'leitura de valor indefinido', 'oculto não é avaliado'],
      ['D8', 'Recordação', 'Perguntas de prescrição civil e de prisão preventiva comparavam com identificador de resultado inexistente', 'a resposta certa nunca era aceita', 'valores derivados declarados nas regras'],
      ['D9', 'Textos', 'Explicações e microcasos citavam {acao}, {motivo}, {espTxt} e {situ}, que não existiam no ambiente', 'aparecia “—” no lugar do conteúdo', 'idem'],
      ['D10', 'Árvore da invalidade', 'Aresta lia prazo decadencial inexistente para negócio nulo', 'caminho decidido por valor indefinido', 'condição protegida'],
      ['D11', 'Concurso de crimes', '60 meses + 2/3 = 99,999…', 'risco em comparações de fronteira', 'frações em sexagésimos'],
      ['D12', 'Prescrição civil', 'Interrupção anterior ao termo inicial e suspensão com datas invertidas eram descartadas em silêncio', 'resultado sem explicação', 'sinalização explícita'],
      ['D13', 'Prescrição penal', 'Suspensão com datas invertidas não era acusada', 'idem', 'ordem cronológica verificada'],
      ['D14', 'Processo disciplinar', 'Decisão anterior à instauração não era acusada', 'idem', 'idem'],
      ['D15', 'Dias úteis', 'Laço parava após 2.000 dias e devolvia data errada', 'prazo falso', 'erro explícito'],
      ['D16', 'Partilha', 'Divisão por zero possível em combinação impossível', 'NaN em quinhões', 'guarda explícita'],
      ['D17', 'Configuração', 'Prazo passado como objeto solto, fora da gramática', 'forma não verificável', '["lit", …]'],
      ['D18', 'Distribuição', 'Executor de testes citado na documentação não foi publicado', 'testes não reproduzíveis por terceiros', 'publicado e documentado']
    ]));
    p.appendChild(h('p', { class: 'muted', text: 'Limitações deliberadas (não são defeitos e continuam): DSL sem laços, calculadoras em código, feriados fora do modelo, persistência local, resultados indeterminados exibidos como faixa.' }));
    p.appendChild(h('h2', { text: 'Correções jurídicas' }));
    p.appendChild(table(['#', 'Laboratório ou norma', 'Antes', 'Depois', 'Fonte'], [
      ['J1', 'Prescrição penal (CP, art. 115)', 'Redução pela metade para todo menor de 21 ou maior de 70', 'Vedada se o crime envolve violência sexual contra a mulher e o fato é de 4/7/2025 em diante; fato anterior mantém a redução (CF, art. 5º, XL)', 'Lei 15.160/2025; CP compilado'],
      ['J2', 'Concurso de crimes', 'Frações do continuado como parâmetro a conferir', 'Fundamento na Súmula 659 do STJ; tabela do concurso formal identificada como prática sem súmula', 'STJ, Súm. 659'],
      ['J3', 'Prescrição civil (CC, art. 202)', 'Recomeço sempre da data do ato', 'Ressalva do último ato do processo (parágrafo único), com aviso de simplificação', 'CC compilado'],
      ['J4', 'Prescrição civil (CPC, art. 240)', '“Com a citação, retroage”', 'Interrupção pelo despacho que ordena a citação, retroativa à propositura', 'CPC'],
      ['J5', 'CP, art. 116', 'Síntese sem os incisos III e IV', 'Embargos ou recursos inadmissíveis e ANPP incluídos', 'CP compilado'],
      ['J6', 'CP, art. 117', 'Sem as ressalvas dos §§1º e 2º', 'Ressalvas incluídas', 'CP compilado'],
      ['J7', 'CC, art. 198, I', '“absolutamente incapazes”', 'Incapazes do art. 3º (menores de 16)', 'CC compilado'],
      ['J8', 'CPC, art. 305', 'Texto legal misturado com inferência', 'Separação entre o texto e a remissão do art. 304 ao art. 303', 'CPC'],
      ['J9', 'CPC, art. 1.029, §5º', 'Pedido sempre ao tribunal competente', 'Destinatário conforme o momento processual', 'CPC'],
      ['J10', 'Lei 8.112, art. 152', 'Prorrogação automática', 'Prorrogação “quando as circunstâncias o exigirem”', 'Lei 8.112 consolidada'],
      ['J11', 'CPP, art. 313', 'Sem o §2º', 'Vedação da preventiva como antecipação de pena incluída', 'CPP compilado'],
      ['J12', 'Sucessão legítima', 'Quota por cabeça com quatro ou mais netos, sem aviso', 'Limitação explícita: reserva de ¼ depende de o cônjuge ser ascendente dos netos', 'CC, art. 1.832'],
      ['J13', 'Base normativa', 'Status sem fonte, data nem motivo', 'Fonte, link, data de conferência e motivo da pendência em cada norma', '—']
    ]));
    p.appendChild(h('h2', { text: 'Refinamento pedagógico e de interface' }));
    p.appendChild(list([
      '“O que mudou” passou a dizer qual variável foi alterada, qual consequência mudou, que regras passaram a incidir e quais deixaram de incidir, cada uma com seu tipo de proveniência e sua base.',
      'Quando a mudança não altera nada, o bloco diz isso: o fato não é decisivo naquele cenário.',
      'Entrada inválida bloqueia resultados em todas as visões, explica o motivo no próprio campo e oferece restaurar o padrão.',
      'Perguntas de recordação e microcasos que estavam quebrados (D8 e D9) voltaram a funcionar.',
      'A gaveta de norma mostra a fonte oficial, a data da conferência ou o motivo da pendência.',
      'A grade de combinações deixou de prometer “levar ao laboratório”: o clique adota o cenário, e a faixa de resultados atualiza.'
    ]));
    p.appendChild(h('p', {}, 'Documentos: ', h('a', { href: 'docs/RELATORIO-v0.2.0.md', target: '_blank', text: 'relatório completo' }), ', ', h('a', { href: 'docs/DSL.md', target: '_blank', text: 'gramática e contratos' }), ', ', h('a', { href: 'docs/README.md', target: '_blank', text: 'estrutura e execução' }), ', ', h('a', { href: 'docs/CHANGELOG.md', target: '_blank', text: 'registro de alterações' }), '.'));
  });

})(window);
