/* LUME Lab — testes unitários do núcleo (DSL, datas, motor, calculadoras).
   Mesmo arquivo roda no Node (js/tests/run.js) e no navegador (página Testes). Sem dependências. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, ev = L.dsl.ev;
  var T = [];
  function t(grupo, nome, fn) { T.push({ g: grupo, n: nome, fn: fn }); }
  function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || '') + ' esperado ' + JSON.stringify(b) + ', obtido ' + JSON.stringify(a)); }
  function near(a, b) { if (typeof a !== 'number' || Math.abs(a - b) > 1e-12) throw new Error('esperado ' + b + ', obtido ' + a); }
  function throws(fn, kind, re) {
    try { fn(); } catch (e) {
      if (kind && e.kind !== kind) throw new Error('erro de tipo ' + e.kind + ' (esperado ' + kind + '): ' + e.message);
      if (re && !re.test(e.message)) throw new Error('mensagem inesperada: ' + e.message);
      return;
    }
    throw new Error('deveria lançar erro' + (kind ? ' (' + kind + ')' : ''));
  }
  var E = { n: 3, z: 0, s: 'abc', b: true, f: false, nul: null, lst: [{ v: 2, k: 'x' }, { v: 5, k: 'y' }, { v: 1, k: 'x' }], d1: '2024-02-29', d2: '2025-01-01' };

  t('Fontes', 'origens agrupadas inclusive em exercícios de microcasos', function () {
    var rodada = { id: 'c1', basis: ['a', 'b'] };
    var fontes = L.fontesDoModulo({ id: 'x', rules: [{ id: 'r', say: [{ b: ['a'] }, { b: ['a'] }] }],
      views: [{ rounds: [rodada] }, { caseGroups: [[rodada], [{ id: 'c2', basis: ['b'] }]] }] });
    eq(fontes.a, { modulo: 'x', regras: ['r'], exercicios: ['c1'] });
    eq(fontes.b, { modulo: 'x', regras: [], exercicios: ['c1', 'c2'] });
  });
  t('Fontes', 'índice cobre todas as mensagens e exercícios sem repetir laboratórios', function () {
    var pares = new Set();
    L.registry.order.forEach(function (id) {
      var m = L.registry.get(id);
      function conferir(origem, item, n) {
        var usos = (L.usosPorNorma[n] || []).filter(function (u) { return u.modulo === id; });
        eq(usos.length, 1, id + '/' + n);
        eq(usos[0][origem].includes(item), true, id + '/' + item + '/' + n);
        pares.add(id + '/' + n);
      }
      m.rules.forEach(function (r) {
        (r.say || []).forEach(function (s) { (s.b || []).forEach(conferir.bind(null, 'regras', r.id)); });
      });
      m.views.forEach(function (v) {
        (v.rounds || []).concat((v.caseGroups || []).flat()).forEach(function (c) {
          c.basis.forEach(conferir.bind(null, 'exercicios', c.id));
        });
      });
    });
    Object.keys(L.usosPorNorma).forEach(function (n) {
      eq(!!L.normas[n], true, n);
      L.usosPorNorma[n].forEach(function (uso) { eq(pares.delete(uso.modulo + '/' + n), true, n); });
    });
    eq(pares.size, 0);
  });

  /* ---------- DSL: casos positivos ---------- */
  t('DSL', 'literais e referências', function () { eq(ev(5, E), 5); eq(ev('texto', E), 'texto'); eq(ev('$n', E), 3); eq(ev(['lit', '$n'], E), '$n'); eq(ev('$nul', E), null); });
  t('DSL', 'lógicos com curto-circuito', function () {
    eq(ev(['and', '$b', '$f'], E), false); eq(ev(['or', '$f', '$b'], E), true); eq(ev(['not', '$f'], E), true);
    eq(ev(['and', '$f', '$naoExiste'], E), false, 'and não avalia o resto');
    eq(ev(['or', '$b', '$naoExiste'], E), true, 'or não avalia o resto');
  });
  t('DSL', 'if com e sem senão', function () { eq(ev(['if', '$b', 1, 2], E), 1); eq(ev(['if', '$f', 1, 2], E), 2); eq(ev(['if', '$f', 1], E), null); eq(ev(['if', '$b', 1, '$naoExiste'], E), 1); });
  t('DSL', 'comparações numéricas e de datas ISO', function () {
    eq(ev(['gt', 3, 2], E), true); eq(ev(['ge', 2, 2], E), true); eq(ev(['lt', 2, 3], E), true); eq(ev(['le', 3, 2], E), false);
    eq(ev(['lt', '$d1', '$d2'], E), true); eq(ev(['eq', '$s', 'abc'], E), true); eq(ev(['ne', 1, '1'], E), true);
  });
  t('DSL', 'pertinência', function () { eq(ev(['in', '$s', 'x', 'abc'], E), true); eq(ev(['in', 4, 1, 2], E), false); });
  t('DSL', 'aritmética exata', function () {
    eq(ev(['add', 1, 2, 3], E), 6); eq(ev(['sub', 5, 7], E), -2); eq(ev(['mul', 2, 3, 4], E), 24); near(ev(['div', 1, 3], E), 1 / 3);
    eq(ev(['min', 4, 2, 9], E), 2); eq(ev(['max', 4, 2, 9], E), 9); eq(ev(['floor', 2.7], E), 2); eq(ev(['ceil', 2.1], E), 3); eq(ev(['round', 2.5], E), 3); eq(ev(['abs', -4], E), 4);
    eq(ev(['between', 3, 1, 3], E), true); eq(ev(['between', 4, 1, 3], E), false);
  });
  t('DSL', 'map e step', function () {
    eq(ev(['map', '$s', { abc: 1 }], E), 1); eq(ev(['map', 'zz', { abc: 1 }, 9], E), 9); eq(ev(['map', 2, { 2: 'dois' }], E), 'dois');
    var tab = [[12, 20], [8, 16], [4, 12], [2, 8], [1, 4, 'ge']];
    eq(ev(['step', 12, tab, 3], E), 16, 'pena 12 → 16 anos'); eq(ev(['step', 12.5, tab, 3], E), 20); eq(ev(['step', 1, tab, 3], E), 4); eq(ev(['step', 0.5, tab, 3], E), 3);
  });
  t('DSL', 'texto e listas', function () { eq(ev(['cat', 'a', 1, true], E), 'a1true'); eq(ev(['sumf', '$lst', 'v'], E), 8); eq(ev(['len', '$lst'], E), 3); eq(ev(['len', '$s'], E), 3); eq(ev(['count', '$lst', 'k', 'x'], E), 2); });

  /* ---------- DSL: casos negativos ---------- */
  t('DSL negativo', 'divisão por zero lança erro', function () { throws(function () { ev(['div', 1, 0], E); }, 'dsl', /divisão por zero/); throws(function () { ev(['div', 1, '$z'], E); }, 'dsl'); });
  t('DSL negativo', 'referência indefinida lança erro', function () { throws(function () { ev('$naoExiste', E); }, 'ref'); throws(function () { ev(['add', '$naoExiste', 1], E); }, 'ref'); throws(function () { ev('$u', { u: undefined }); }, 'ref'); });
  t('DSL negativo', 'aritmética recusa não números', function () {
    throws(function () { ev(['add', 'a', 1], E); }, 'dsl'); throws(function () { ev(['mul', '$nul', 2], E); }, 'dsl'); throws(function () { ev(['sub', true, 1], E); }, 'dsl');
    throws(function () { ev(['floor', '2'], E); }, 'dsl'); throws(function () { ev(['between', '2', 1, 3], E); }, 'dsl');
  });
  t('DSL negativo', 'resultado não finito lança erro', function () { throws(function () { ev(['mul', 1e308, 10], E); }, 'dsl', /não finito/); });
  t('DSL negativo', 'comparação de tipos mistos lança erro', function () { throws(function () { ev(['gt', 2, '1'], E); }, 'dsl'); throws(function () { ev(['lt', '$nul', 1], E); }, 'dsl'); });
  t('DSL negativo', 'condição não booleana lança erro', function () { throws(function () { ev(['if', 1, 'a', 'b'], E); }, 'dsl'); throws(function () { ev(['and', '$n'], E); }, 'dsl'); throws(function () { ev(['not', 's'], E); }, 'dsl'); });
  t('DSL negativo', 'aridade e operador desconhecido', function () {
    throws(function () { ev(['sub', 1], E); }, 'dsl', /aridade/); throws(function () { ev(['not', true, false], E); }, 'dsl', /aridade/);
    throws(function () { ev(['min'], E); }, 'dsl', /aridade/); throws(function () { ev(['pow', 2, 2], E); }, 'dsl', /desconhecido/);
  });
  t('DSL negativo', 'map sem chave e sem padrão; step sem faixa', function () { throws(function () { ev(['map', 'zz', { a: 1 }], E); }, 'dsl', /ausente/); throws(function () { ev(['step', 0, [[1, 'x']]], E); }, 'dsl'); });
  t('DSL negativo', 'cat recusa nulo e objetos; listas exigem listas', function () { throws(function () { ev(['cat', 'a', '$nul'], E); }, 'dsl'); throws(function () { ev(['sumf', '$n', 'v'], E); }, 'dsl'); });
  t('DSL', 'todo operador tem documentação e aridade', function () { L.dsl.OPS.forEach(function (op) { if (!L.dsl.DOC[op]) throw new Error('sem documentação: ' + op); }); eq(Object.keys(L.dsl.DOC).length, L.dsl.OPS.length); });
  t('DSL estático', 'check acusa forma inválida sem executar', function () {
    eq(L.dsl.check(['add', 1, 2]).length, 0);
    eq(L.dsl.check(['xor', 1, 2]).length, 1); eq(L.dsl.check(['div', 1]).length, 1); eq(L.dsl.check({ y: 4 }).length, 1);
    eq(L.dsl.check(['map', '$a', [1, 2]]).length, 1); eq(L.dsl.check(['step', '$a', [['x', 1]]]).length, 1);
  });

  /* ---------- Datas ---------- */
  t('Datas', 'isDate recusa datas inexistentes e formatos inválidos', function () {
    eq(U.isDate('2024-02-29'), true); eq(U.isDate('2023-02-29'), false); eq(U.isDate('2026-04-31'), false); eq(U.isDate('2026-13-01'), false);
    eq(U.isDate('2026-00-10'), false); eq(U.isDate('2026-1-5'), false); eq(U.isDate(''), false); eq(U.isDate(null), false); eq(U.isDate(20260101), false); eq(U.isDate('1900-02-29'), false); eq(U.isDate('2000-02-29'), true);
  });
  t('Datas', 'dn lança erro em data inválida (não normaliza)', function () { throws(function () { U.dn('2026-02-30'); }, 'data'); throws(function () { U.dn(''); }, 'data'); });
  t('Datas', 'diferença de dias atravessa ano bissexto', function () { eq(U.diffDays('2024-02-28', '2024-03-01'), 2); eq(U.diffDays('2023-02-28', '2023-03-01'), 1); eq(U.diffDays('2024-01-01', '2025-01-01'), 366); });
  t('Datas', 'addTerm: dia correspondente e "imediato" do CC, art. 132, §3º', function () {
    eq(U.addTerm('2024-02-29', { y: 1 }), '2025-03-01'); eq(U.addTerm('2024-02-29', { y: 4 }), '2028-02-29');
    eq(U.addTerm('2026-01-31', { m: 1 }), '2026-03-01'); eq(U.addTerm('2026-03-31', { m: 1 }), '2026-05-01'); eq(U.addTerm('2026-12-10', { m: 18 }), '2028-06-10'); eq(U.addTerm('2026-12-10', { d: 30 }), '2027-01-09');
  });
  t('Datas', 'addTerm recusa prazo fracionário e data inválida', function () { throws(function () { U.addTerm('2026-01-01', { y: 1.5 }); }, 'calc'); throws(function () { U.addTerm('2026-02-31', { y: 1 }); }, 'data'); });
  t('Datas', 'domínio temporal 1900–2199 e anos abaixo de 100', function () {
    eq(U.isDate('1900-01-01'), true); eq(U.isDate('2199-12-31'), true); eq(U.isDate('1899-12-31'), false); eq(U.isDate('2200-01-01'), false);
    eq(U.isDate('0050-01-01'), false); eq(U.isDate('0004-02-29'), false); eq(U.isDate('2100-02-29'), false, '2100 não é bissexto');
    throws(function () { U.dn('0099-01-01'); }, 'data'); throws(function () { U.addDays('2199-12-31', 1); }, 'data'); throws(function () { U.addDays('1900-01-01', -1); }, 'data');
  });
  t('Datas', 'addDays exige inteiro (regressão: "5" era concatenado e dava o ano 2530)', function () {
    eq(U.addDays('2026-01-01', 5), '2026-01-06'); eq(U.addDays('2024-02-28', 1), '2024-02-29'); eq(U.addDays('2026-01-01', -1), '2025-12-31');
    throws(function () { U.addDays('2026-01-01', '5'); }, 'calc'); throws(function () { U.addDays('2026-01-01', 1.5); }, 'calc'); throws(function () { U.addDays('2026-01-01', NaN); }, 'calc'); throws(function () { U.addDays('2026-01-01'); }, 'calc');
  });
  t('Datas', 'fromDn recusa número de dia inválido', function () { throws(function () { U.fromDn(1.5); }, 'data'); throws(function () { U.fromDn(-1e9); }, 'data'); throws(function () { U.fromDn('10'); }, 'data'); eq(U.fromDn(U.dn('2026-12-10')), '2026-12-10'); });
  t('Datas', 'dia da semana', function () { eq(U.wd('2026-12-10'), 4); eq(U.wd('2026-12-13'), 0); });
  t('Datas', 'v0.2.3 · dia da semana antes de 1970 normalizado para 0–6', function () {
    eq(U.wd('1969-12-31'), 3); eq(U.wd('1969-12-27'), 6); eq(U.wd('1969-01-04'), 6); eq(U.wd('1964-03-31'), 2); eq(U.wd('1950-06-15'), 4);
    eq(U.wd('1900-01-01'), 1, 'limite inferior: segunda-feira'); eq(U.wd('1900-01-06'), 6); eq(U.wd('2199-12-31'), 2, 'limite superior: terça-feira');
    for (var n = U.dn('1900-01-01'); n <= U.dn('1900-03-01'); n++) { var w = U.wdn(n); if (w < 0 || w > 6 || Math.round(w) !== w) throw new Error('wdn fora de 0–6 em ' + U.fromDn(n) + ': ' + w); }
  });
  t('Datas', 'v0.2.3 · dias úteis antes de 1970 pulam sábado e domingo', function () {
    var r = L.calc.diasUteis({ start: '1969-01-03', n: 5 }); /* sexta-feira */
    eq(r.fim, '1969-01-10', 'cinco dias úteis após sexta, 3/1/1969'); eq(r.fdsDias, 2); eq(r.corridos, 7); eq(r.fimUtil, true);
    var r2 = L.calc.diasUteis({ start: '1900-01-05', n: 1 }); eq(r2.fim, '1900-01-08', 'limite inferior: sexta para segunda');
    eq(L.calc.diasUteis({ start: '2026-12-11', n: 1 }).fim, '2026-12-14', 'controle pós-1970 inalterado');
  });
  t('Datas', 'v0.2.3 · addTerm recusa ano intermediário fora do domínio', function () {
    throws(function () { U.addTerm('2000-01-15', { y: -1950 }); }, 'data'); /* ano 50: Date.UTC leria 1950 */
    throws(function () { U.addTerm('1950-03-10', { y: -1900 }); }, 'data'); /* ano 50 */
    throws(function () { U.addTerm('2150-06-15', { y: 60, d: -30000 }); }, 'data'); /* 2210 intermediário, embora o resultado caísse no domínio */
    throws(function () { U.addTerm('1900-01-10', { m: -1, d: 40 }); }, 'data'); /* 1899 intermediário */
    throws(function () { U.addTerm('2199-12-10', { m: 1 }); }, 'data');
    eq(U.addTerm('1900-01-31', { m: 1 }), '1900-03-01', 'limite inferior: 1900 não é bissexto, dia inexistente vai ao imediato');
    eq(U.addTerm('2199-11-30', { m: 1 }), '2199-12-30', 'limite superior');
    eq(U.addTerm('1969-12-31', { y: 1 }), '1970-12-31'); eq(U.addTerm('1960-02-29', { y: 4 }), '1964-02-29'); eq(U.addTerm('2020-05-10', { y: 3 }), '2023-05-10');
  });

  /* ---------- Formatação ---------- */
  t('Formatação', 'valores ausentes ou não finitos viram traço', function () { eq(U.fmt(NaN, 'int'), '—'); eq(U.fmt(Infinity, 'num'), '—'); eq(U.fmt(null, 'pct'), '—'); eq(U.fmtDate('2026-02-30'), '—'); });
  t('Formatação', 'frações exatas', function () { eq(U.frac(1 / 6), '1/6'); eq(U.frac(5 / 12), '5/12'); eq(U.frac(0.25), '1/4'); eq(U.frac(1), '1'); eq(U.pct(1 / 3), '33,3%'); });

  /* ---------- Calculadoras ---------- */
  t('Cálculo penal', 'tabela do art. 109 nas fronteiras', function () {
    var f = L.calc.termoPenal;
    eq([f(0.99), f(1), f(2), f(2.01), f(4), f(4.01), f(8), f(8.01), f(12), f(12.01)], [3, 4, 4, 8, 8, 12, 12, 16, 16, 20]);
  });
  t('Cálculo', 'span: civil exclui o dia do começo; penal o inclui (CP, art. 10)', function () {
    eq(L.calc.span({ start: '2020-05-10', term: { y: 3 }, ref: '2023-05-10', mode: 'civil' }).last, '2023-05-10');
    eq(L.calc.span({ start: '2020-05-10', term: { y: 3 }, ref: '2023-05-10', mode: 'penal' }).last, '2023-05-09');
    eq(L.calc.span({ start: '2020-05-10', term: { y: 3 }, ref: '2023-05-10', mode: 'civil' }).over, false);
    eq(L.calc.span({ start: '2020-05-10', term: { y: 3 }, ref: '2023-05-11', mode: 'civil' }).over, true);
  });
  t('Cálculo', 'dias úteis: fim de semana e recesso de 20/12 a 20/01 (CPC, arts. 219 e 220)', function () {
    var a = L.calc.diasUteis({ start: '2026-12-04', n: 15, recesso: true });
    eq(a.fim, '2027-01-27'); eq(a.recDias, 23);
    eq(L.calc.diasUteis({ start: '2026-11-06', n: 5, recesso: false }).fim, '2026-11-13');
    eq(L.calc.diasUteis({ start: '2027-12-17', n: 1, recesso: true }).fim, '2028-01-21', 'segunda 20/12/2027 já está no recesso');
    throws(function () { L.calc.diasUteis({ start: '2026-11-06', n: -1 }); }, 'calc'); throws(function () { L.calc.diasUteis({ start: '2026-11-06', n: 1.5 }); }, 'calc');
  });
  t('Cálculo', 'partilha conserva 100% da herança', function () {
    function sum(q) { return q.reduce(function (s, x) { return s + x.share; }, 0); }
    var base = { vinculo: 'casado', filhos: 0, premortos: 0, netos: 0, netosPorPremorto: 1, pais: 0, avosPat: 0, avosMat: 0, irmaosG: 0, irmaosU: 0, concDesc: false, concAsc: false, reserva: false, regimeEf: 'separacao_convencional', pctPart: 50 };
    function P(o) { var e = {}; for (var k in base) e[k] = base[k]; for (var k2 in o) e[k2] = o[k2]; return L.calc.partilha({}, e); }
    near(sum(P({ classe: 'descendentes', filhos: 3, concDesc: true }).quinhoes), 1);
    near(sum(P({ classe: 'descendentes', filhos: 1, premortos: 2, netosPorPremorto: 3 }).quinhoes), 1);
    near(sum(P({ classe: 'ascendentes', avosPat: 2, avosMat: 1, concAsc: true }).quinhoes), 1);
    near(sum(P({ classe: 'colaterais', irmaosG: 2, irmaosU: 3 }).quinhoes), 1);
    var c = P({ classe: 'colaterais', irmaosG: 1, irmaosU: 1 }).quinhoes; near(c[0].share, 2 / 3); near(c[1].share, 1 / 3);
  });
  t('Cálculo', 'partilha recusa combinação impossível em vez de dividir por zero', function () {
    var e = { vinculo: 'casado', classe: 'colaterais', irmaosG: 0, irmaosU: 0 }; throws(function () { L.calc.partilha({}, e); }, 'calc');
    var e2 = { vinculo: 'casado', classe: 'ascendentes', pais: 0, avosPat: 0, avosMat: 0, concAsc: false }; throws(function () { L.calc.partilha({}, e2); }, 'calc');
  });

  /* Catálogo: o registro é a única lista de laboratórios. */
  t('Catálogo', 'IDs e rotas sobrevivem à reclassificação e à reordenação', function () {
    var r = L.registry, original = r.get('civil.invalidade');
    var m = Object.assign({}, original, { titulo: 'Outro título', assuntos: ['prazos'] });
    var copia = Object.assign({}, r, { modules: Object.assign({}, r.modules, { [m.id]: m }),
      order: r.order.slice().reverse(), familias: [{ id: 'outra', area: 'pc', rota: 'outra', modulos: [] }].concat(r.familias) });
    var c = L.criarCatalogo(copia);
    eq(c.destaque.id, 'sucessoes');
    eq(c.porAssunto.get('prazos').includes(m), true);
    eq(c.porArea.get('civil').includes(m), true);
    eq(c.porRota.get('civil-invalidade') === m, true);
    eq(c.porRota.size, r.order.length);
    var anterior = JSON.stringify({ state: { defeito: 'simulacao' }, progress: { tentativa: { n: 1, ok: 1 } } });
    var estudo = L.createStore(m, { storage: { getItem: function (k) { return k === 'lume.lab.civil.invalidade' ? anterior : null; } } });
    eq(estudo.value('defeito'), 'simulacao');
    eq(estudo.progress.tentativa.n, 1);
  });
  t('Catálogo', 'cada destino resolve o próprio módulo, inclusive sem família nem caso', function () {
    var r = L.registry, c = r.catalogo();
    r.order.forEach(function (id) {
      var m = r.get(id);
      eq(r.byRoute(r.route(id)) === m, true, id);
      eq(c.porArea.get(m.area).includes(m), true, id);
    });
    eq(c.porAssunto.get('prazos').some(function (m) { return m.area === 'pc'; }), true);
    eq(r.byRoute('rota-inexistente'), null);
    var livre = Object.assign({}, r, { familias: [], destaque: null });
    eq(L.criarCatalogo(livre).porRota.size, r.order.length);
  });
  t('Catálogo', 'rejeita identidade, classificação ou destino ambíguo', function () {
    var r = L.registry;
    function recusar(alteracao, erro) {
      throws(function () { L.criarCatalogo(Object.assign({}, r, alteracao)); }, null, erro);
    }
    recusar({ order: r.order.concat(r.order[0]) }, /duplicado/);
    recusar({ route: function () { return 'mesma'; } }, /Rota duplicada/);
    recusar({ order: ['ausente'] }, /ausente/);
    recusar({ assuntos: {} }, /Assunto inválido/);
    recusar({ destaque: 'ausente' }, /Destaque/);
    recusar({ familias: [{ id: 'f', area: 'pc', modulos: [] }] }, /Destino ausente/);
    recusar({ familias: [{ id: 'f', area: 'pc', rota: 'f', modulos: ['pc.ausente'] }] }, /Destino/);
    throws(function () { L.criarCatalogo(r, {}); }, null, /Página ausente/);
    throws(function () { L.criarCatalogo(r, { 'civil-inventario': {} }); }, null, /Rota duplicada/);
  });

  /* ---------- Motor ---------- */
  var MINI = {
    id: 'teste.mini', vars: [
      { id: 'a', label: 'A', type: 'int', def: 2, min: 0, max: 10 },
      { id: 'b', label: 'B', type: 'num', def: 1, min: 0, max: 5 },
      { id: 'on', label: 'On', type: 'bool', def: false },
      { id: 'd', label: 'D', type: 'date', def: '2026-01-01' },
      { id: 's', label: 'S', type: 'select', def: 'x', options: [{ v: 'x', l: 'X' }, { v: 'y', l: 'Y' }] }
    ],
    rules: [{ id: 'r1', set: { q: ['div', '$a', '$b'] } }, { id: 'r2', when: '$on', set: { extra: 1 } }, { id: 'r3', say: [{ k: 'simpl', t: 'q={q}' }] }],
    results: [{ id: 'q', label: 'Q', expr: '$q', type: 'kpi' }, { id: 'ex', label: 'Ex', expr: '$extra', type: 'row', hideWhen: ['not', '$on'] }]
  };
  t('Motor', 'notBefore: início informado após o fim padrão bloqueia só datas visíveis', function () {
    var mod = Object.assign({}, MINI, { vars: MINI.vars.concat([
      { id: 'fim', label: 'Fim', type: 'date', def: '2026-01-02', notBefore: 'd', showWhen: '$on' }
    ]) });
    var r = L.engine.run(mod, { on: true, d: '2026-01-03' }, { strict: true });
    eq(r.errors[0].kind, 'entrada'); eq(r.errors[0].var, 'fim'); eq(r.results.length, 0); eq(r.msgs.length, 0);
    eq(L.engine.run(mod, { on: false, d: '2026-01-03' }).ok, true);
    eq(L.engine.run(mod, { on: true, d: '2026-01-02' }).ok, true);
    mod.vars[mod.vars.length - 1].notBefore = 'a';
    eq(L.validate(mod).errors.some(function (msg) { return msg.includes('notBefore'); }), true);
  });
  t('Motor', 'execução normal', function () { var r = L.engine.run(MINI, {}); eq(r.ok, true); eq(r.env.q, 2); eq(r.results[1].hidden, true); eq(r.results[1].value, null); });
  t('Motor', 'resultado oculto não é avaliado (sem ler valor indefinido)', function () { var r = L.engine.run(MINI, { on: false }); eq(r.ok, true); });
  t('Motor', 'Tema 988 exige prolação histórica até a intimação', function () {
    var mod = L.registry.get('pc.recursos');
    var s = { decisao: 'int_fora_rol', inutilidade: true, dataIntimacao: '2018-12-17' };
    function bloqueia() {
      var r = L.engine.run(mod, s);
      eq(r.errors[0].kind, 'entrada'); eq(r.errors[0].var, 'dataProlacao'); eq(r.results.length, 0);
    }
    bloqueia();
    s.dataProlacao = '2018-12-18'; bloqueia();
    s.dataIntimacao = '2019-01-21'; s.marco988 = 'historico'; s.dataProlacao = ''; bloqueia();
    s.decisao = 'int_tutela'; eq(L.engine.run(mod, s).env.recurso, 'agravo');
  });

  t('Motor', 'entrada fora dos limites é recusada sem calcular', function () {
    var r = L.engine.run(MINI, { a: 11 }); eq(r.invalid, true); eq(r.errors[0].var, 'a'); eq(r.results.length, 0); eq(r.msgs.length, 0);
    eq(L.engine.run(MINI, { a: 1.5 }).errors[0].var, 'a'); eq(L.engine.run(MINI, { b: NaN }).errors[0].var, 'b'); eq(L.engine.run(MINI, { b: '2' }).errors[0].var, 'b');
    eq(L.engine.run(MINI, { d: '2026-02-30' }).errors[0].var, 'd'); eq(L.engine.run(MINI, { s: 'z' }).errors[0].var, 's'); eq(L.engine.run(MINI, { on: 'sim' }).errors[0].var, 'on');
  });
  t('Motor', 'erro de cálculo vira estado inválido, e não resultado zero', function () { var r = L.engine.run(MINI, { b: 0 }); eq(r.invalid, true); eq(r.errors[0].kind, 'motor'); eq(/divisão por zero/.test(r.errors[0].msg), true); });
  /* v0.2.13 · calculadoras de sucessão (js/domain/sucessao.js) */
  (function () {
    var S = L.suc; if (!S) return;
    var R = 100; /* centavos por real */
    function base(extra) { var o = { abertura: '2024-05-10', herdeiros: { classe: 'descendentes', nDesc: 2 }, bens: 1000000 * R, dividas: 100000 * R, funeral: 0 }; for (var k in extra) o[k] = extra[k]; return o; }
    function conf(r) { eq(r.conferencia.entradas, r.conferencia.saidas); }
    t('Sucessão', 'legítima: dívidas abatidas, colação na indisponível, legado reduzido ao disponível', function () {
      var r = S.legitima({ abertura: '2024-05-10', herdeiros: { classe: 'descendentes', nDesc: 2 }, bens: 500000 * R, dividas: 100000 * R,
        doacoes: [{ donatario: 'd1', valorAto: 80000 * R, valorAbertura: 80000 * R }], legados: [{ nome: 'Terceiro', valor: 250000 * R }] });
      eq(r.legitima, 280000 * R); eq(r.disponivelMorte, 200000 * R); eq(r.disposicoes[0].reducao, 50000 * R);
      eq(r.herdeiros[0].recebeLeg, 60000 * R); eq(r.herdeiros[1].recebeLeg, 140000 * R); conf(r);
    });
    t('Sucessão', 'legítima: centavo ímpar fica na legítima', function () { var r = S.legitima(base({ bens: 90000001, dividas: 0 })); eq(r.legitimaExistente, 45000001); eq(r.disponivelMorte, 45000000); conf(r); });
    t('Sucessão', 'colação acima da quota: excesso vai à disponível e o que passa dela é reduzido', function () {
      var r = S.legitima(base({ doacoes: [{ donatario: 'd1', valorAto: 1, valorAbertura: 1500000 * R, data: '2010-01-01' }] }));
      eq(r.legitima, 1950000 * R); eq(r.herdeiros[0].excessoSobreQuota, 525000 * R); eq(r.herdeiros[0].inoficioso, 75000 * R);
      eq(r.herdeiros[1].recebeLeg, 975000 * R); eq(r.disponivelTestamento, 0); conf(r);
    });
    t('Sucessão', 'doação a terceiro: excesso aferido no momento da liberalidade volta ao monte', function () {
      var r = S.legitima(base({ doacoes: [{ donatario: 'terceiro', valorAto: 600000 * R, data: '2015-01-01', patrimonioNaData: 1000000 * R }] }));
      eq(r.voltaMonte, 100000 * R); eq(r.legitima, 450000 * R); conf(r);
      var r2 = S.legitima(base({ doacoes: [{ donatario: 'terceiro', valorAto: 600000 * R, data: '2015-01-01', patrimonioNaData: 1000000 * R, haviaNecessario: false }] }));
      eq(r2.voltaMonte, 0);
    });
    t('Sucessão', 'dispensa de colação, gasto ordinário e doação dos dois cônjuges', function () {
      var r = S.legitima(base({ doacoes: [{ donatario: 'd1', valorAto: 100000 * R, valorAbertura: 100000 * R, dispensa: true, data: '2020-01-01', patrimonioNaData: 800000 * R }] }));
      eq(r.colacao, 0); eq(r.voltaMonte, 0); eq(r.herdeiros[0].quotaLeg, r.herdeiros[1].quotaLeg);
      eq(S.legitima(base({ doacoes: [{ donatario: 'd1', valorAto: 50000 * R, natureza: 'ordinaria' }] })).colacao, 0);
      eq(S.legitima(base({ doacoes: [{ donatario: 'd1', valorAto: 50000 * R, valorAbertura: 80000 * R, ambosConjuges: true }] })).colacao, 40000 * R);
    });
    t('Sucessão', 'valor da colação segue a lei vigente na abertura (STJ, critério temporal)', function () {
      var d = { donatario: 'd1', valorAto: 10000 * R, valorAtoCorrigido: 30000 * R, valorAbertura: 90000 * R, alienado: false, valorAlienacaoCorrigido: 50000 * R };
      eq(S.legitima(base({ abertura: '2001-06-01', doacoes: [d] })).colacao, 90000 * R);
      eq(S.legitima(base({ abertura: '2010-06-01', doacoes: [d] })).colacao, 30000 * R);
      eq(S.legitima(base({ abertura: '2016-03-17', doacoes: [d] })).colacao, 30000 * R);
      eq(S.legitima(base({ abertura: '2016-03-18', doacoes: [d] })).colacao, 90000 * R);
      var al = Object.assign({}, d, { alienado: true }); eq(S.legitima(base({ doacoes: [al] })).colacao, 50000 * R);
      throws(function () { S.legitima(base({ doacoes: [{ donatario: 'd1', valorAto: 1 }] })); });
      throws(function () { S.legitima(base({ doacoes: [{ donatario: 'd1', valorAto: 1, valorAbertura: 1, data: '2030-01-01' }] })); });
    });
    t('Sucessão', 'redução testamentária: quotas instituídas antes dos legados; preferência por último', function () {
      var r = S.legitima(base({ instituidos: [{ nome: 'X', pct: 40 }, { nome: 'Y', pct: 20, preferencia: true }], legados: [{ nome: 'L', valor: 50000 * R }] }));
      eq(r.excessoTestamento, 140000 * R); eq(r.disposicoes.map(function (d) { return d.reducao; }), [140000 * R, 0, 0]); conf(r);
      var r2 = S.legitima(base({ instituidos: [{ nome: 'X', pct: 10 }], legados: [{ nome: 'L1', valor: 400000 * R }, { nome: 'L2', valor: 200000 * R }] }));
      eq(r2.disposicoes.map(function (d) { return d.reducao; }), [90000 * R, 100000 * R, 50000 * R]); conf(r2);
      var r3 = S.legitima(base({ legados: [{ nome: 'L', valor: 100000 * R }] })); eq(r3.sobraDisponivel, 350000 * R); conf(r3);
    });
    t('Sucessão', 'quota testamentária alta conserva os centavos sem arredondar para cima', function () {
      var r = S.legitima(base({ bens: 99999999999990, dividas: 0, funeral: 0, herdeiros: { classe: 'nenhum' }, instituidos: [{ pct: 90.01 }] }));
      eq(r.disposicoes[0].valor, 90009999999990); conf(r);
      throws(function () { S.legitima(base({ instituidos: [{ pct: 0.001 }] })); }, null, /duas casas/);
      throws(function () { S.legitima(base({ doacoes: [{ valorAto: 1, donatario: '', data: '2023-01-01' }] })); }, null, /donatário/);
    });
    t('Sucessão', 'sem herdeiro necessário não há legítima; herança insolvente não paga legado', function () {
      var r = S.legitima(base({ herdeiros: { classe: 'nenhum' }, legados: [{ nome: 'L', valor: 950000 * R }] }));
      eq(r.legitima, 0); eq(r.disponivelTestamento, 900000 * R); eq(r.disposicoes[0].reducao, 50000 * R); conf(r);
      var r2 = S.legitima(base({ dividas: 2000000 * R, legados: [{ nome: 'L', valor: 1000 }] })); eq(r2.insolvente, true); eq(r2.efetivoTestamento, 0); conf(r2);
    });
    t('Sucessão', 'frações dos herdeiros necessários (CC 1.832, 1.836, 1.837 e 1.838)', function () {
      function fr(cfg) { return S.fracoesNecessarios(cfg).herdeiros.map(function (h) { return h.num + '/' + h.den; }); }
      eq(fr({ classe: 'desc_conjuge', nDesc: 5, conjugeAscendente: true }), ['1/4', '3/20', '3/20', '3/20', '3/20', '3/20']);
      eq(fr({ classe: 'desc_conjuge', nDesc: 5, conjugeAscendente: false }), ['1/6', '5/30', '5/30', '5/30', '5/30', '5/30']);
      eq(fr({ classe: 'desc_conjuge', nDesc: 3, conjugeAscendente: true }), ['1/4', '3/12', '3/12', '3/12']);
      eq(fr({ classe: 'asc_conjuge', ascendentes: 'ambos_pais' }), ['1/3', '1/3', '1/3']);
      eq(fr({ classe: 'asc_conjuge', ascendentes: 'um_pai' }), ['1/2', '1/2']);
      eq(fr({ classe: 'ascendentes', ascendentes: 'ambos_pais' }), ['1/2', '1/2']);
      eq(fr({ classe: 'conjuge' }), ['1/1']); eq(fr({ classe: 'nenhum' }), []);
      throws(function () { S.fracoesNecessarios({ classe: 'descendentes', nDesc: 0 }); });
    });
    t('Sucessão', 'legítima: conservação de valores em 400 cenários aleatórios', function () {
      var seed = 7; function rnd(n) { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); }
      var classes = ['descendentes', 'desc_conjuge', 'ascendentes', 'asc_conjuge', 'conjuge', 'nenhum'];
      for (var i = 0; i < 400; i++) {
        var c = classes[rnd(6)], n = 1 + rnd(5), h = { classe: c, nDesc: n, conjugeAscendente: !!rnd(2), ascendentes: ['ambos_pais', 'um_pai', 'grau2'][rnd(3)] };
        var ids = S.fracoesNecessarios(h).herdeiros.map(function (x) { return x.id; }).concat(['terceiro', 'neto_nao_herdeiro']);
        var doacoes = []; for (var k = rnd(4); k > 0; k--) { var v = 1 + rnd(5e7); doacoes.push({ donatario: ids[rnd(ids.length)], valorAto: v, valorAbertura: v + rnd(1e7), dispensa: !rnd(3), data: '20' + (10 + rnd(10)) + '-01-01', patrimonioNaData: v + rnd(1e8), natureza: rnd(8) ? 'comum' : 'ordinaria' }); }
        var r = S.legitima({ abertura: '2024-01-01', herdeiros: h, bens: rnd(2e8), dividas: rnd(5e7), funeral: rnd(1e6), doacoes: doacoes,
          instituidos: rnd(2) ? [{ nome: 'I', pct: 1 + rnd(99), preferencia: !rnd(3) }] : [], legados: rnd(2) ? [{ nome: 'L', valor: rnd(1e8) }, { nome: 'M', valor: rnd(1e7), preferencia: !rnd(2) }] : [] });
        if (r.conferencia.entradas !== r.conferencia.saidas) throw new Error('conservação falhou no cenário ' + i + ': ' + JSON.stringify(r.conferencia));
        r.herdeiros.forEach(function (x) { if (x.recebeLeg < 0 || x.sobra < 0 || x.inoficioso < 0) throw new Error('valor negativo no cenário ' + i); });
        r.disposicoes.forEach(function (d) { if (d.reducao < 0 || d.reducao > d.valor) throw new Error('redução fora dos limites no cenário ' + i); });
      }
    });
    function fam(r) { return r.familia.map(function (x) { return (x.vivo ? 'V:' : 'R:') + x.pessoas.join('+'); }).join(' | '); }
    t('Sucessão', 'situações: renunciante não é representado; indigno e deserdado são', function () {
      eq(fam(S.situacoes([{ nome: 'A', situacao: 'renunciante', netos: ['a1'] }, { nome: 'B', situacao: 'vivo' }])), 'V:B');
      eq(fam(S.situacoes([{ nome: 'A', situacao: 'indigno', netos: ['a1', 'a2'] }, { nome: 'B', situacao: 'vivo' }])), 'V:B | R:a1 (ramo de A)+a2 (ramo de A)');
      eq(fam(S.situacoes([{ nome: 'A', situacao: 'deserdado', netos: ['a1'] }, { nome: 'B', situacao: 'vivo' }])), 'V:B | R:a1 (ramo de A)');
      eq(S.situacoes([{ nome: 'A', situacao: 'deserdado', netos: ['a1'] }, { nome: 'B', situacao: 'vivo' }]).fund.some(function (f) { return f.kind === 'controversia' && /deserda/i.test(f.etapa); }), true);
      eq(fam(S.situacoes([{ nome: 'A', situacao: 'renunciante', netos: ['a1'] }, { nome: 'B', situacao: 'premorto', netos: ['b1'] }])), 'R:b1 (ramo de B)');
    });
    t('Sucessão', 'situações: todos renunciam (netos por direito próprio) ou não sobra descendente', function () {
      var r = S.situacoes([{ nome: 'A', situacao: 'renunciante', comum: true, netos: ['a1'] }, { nome: 'B', situacao: 'renunciante', comum: true, netos: ['b1', 'b2'] }]);
      eq(r.modo, 'netos_cabeca'); eq(r.familia.length, 3); eq(r.familia.every(function (x) { return x.origem === 'direito_proprio' && x.pessoas.length === 1; }), true);
      eq(S.situacoes([{ nome: 'A', situacao: 'renunciante' }, { nome: 'B', situacao: 'premorto' }]).semDescendentes, true);
      eq(S.situacoes([{ nome: 'A', situacao: 'indigno', netos: ['a1'] }, { nome: 'B', situacao: 'premorto', netos: ['b1', 'b2'] }]).modo, 'netos_cabeca');
      throws(function () { S.situacoes([{ nome: 'A', situacao: 'ausente' }]); });
    });
    t('Sucessão', 'vocação e cadastro usam as mesmas frações e pesos para irmãos vivos', function () {
      for (var g = 0; g <= 3; g++) for (var u = 0; u <= 3; u++) {
        if (!g && !u) continue;
        var env = { classe: 'colaterais', irmaosG: g, irmaosU: u };
        var simples = L.calc.partilha({}, env);
        var detalhado = S.colaterais({ irmaos: S.irmaosDaVocacao(env) });
        eq(detalhado.quotas.length, g + u);
        eq(detalhado.somaPesos.split(' = ')[1], String(2 * g + u));
        detalhado.quotas.forEach(function (q, i) {
          near(q.num / q.den, simples.quinhoes[i].share);
          near(q.num / q.den, (i < g ? 2 : 1) / (2 * g + u));
        });
      }
      eq(S.irmaosDaVocacao({ classe: 'ascendentes', irmaosG: 1 }), []);
      eq(S.irmaosDaVocacao({ classe: 'colaterais4' }), []);
    });
    t('Sucessão', 'família de Ana: representação, cabeça, preferência e centavo residual', function () {
      var ana = { nome: 'Ana', bilateral: true, filhos: null };
      var bruno = { nome: 'Bruno', bilateral: true, filhos: ['Lia', 'Rui'] };
      function conferir(irmaos, tios, modo, valores, fora) {
        var r = S.colaterais({ irmaos: irmaos, tios: tios, primos: ['Paulo'], total: 12000000 });
        eq(r.modo, modo);
        eq(r.quotas.map(function (q) { return [q.nome, q.valor]; }), valores);
        eq(r.excluidos.map(function (p) { return p.nome; }), fora);
        eq(r.quotas.reduce(function (s, q) { return s + q.valor; }, 0), 12000000);
      }
      conferir([ana, bruno], ['Teresa'], 'representacao', [['Ana', 6000000], ['Lia', 3000000], ['Rui', 3000000]], ['Teresa', 'Paulo']);
      conferir([bruno], ['Teresa'], 'sobrinhos', [['Lia', 6000000], ['Rui', 6000000]], ['Teresa', 'Paulo']);
      conferir([], ['Teresa'], 'tios', [['Teresa', 12000000]], ['Paulo']);
      conferir([], [], 'quarto-grau', [['Paulo', 12000000]], []);
      ana.bilateral = false;
      conferir([ana, bruno], [], 'representacao', [['Ana', 4000000], ['Lia', 4000000], ['Rui', 4000000]], ['Paulo']);
      var centavos = S.colaterais({ irmaos: [ana, bruno], total: 12000001 });
      eq(centavos.quotas.map(function (q) { return q.valor; }), [4000001, 4000000, 4000000]);
    });
    t('Sucessão', 'colaterais: irmãos e estirpes têm pesos próprios, com rateio exato de centavos', function () {
      var r = S.colaterais({ total: 100, irmaos: [
        { nome: 'Ana', bilateral: true, filhos: null }, { nome: 'Bruno', bilateral: false, filhos: null },
        { nome: 'Caio', bilateral: true, filhos: ['A', 'B', 'C'] }, { nome: 'Dora', bilateral: false, filhos: ['D', 'E'] }
      ], tios: ['Teresa'], primos: ['Paulo'] });
      eq(r.modo, 'representacao');
      eq(r.quotas.map(function (q) { return [q.nome, q.num, q.den, q.valor]; }), [
        ['Ana', 1, 3, 34], ['Bruno', 1, 6, 17], ['A', 1, 9, 11], ['B', 1, 9, 11], ['C', 1, 9, 11], ['D', 1, 12, 8], ['E', 1, 12, 8]
      ]);
      eq(r.excluidos.map(function (p) { return p.nome; }), ['Teresa', 'Paulo']);
      eq(r.fund[0].normas.includes('cc1853'), true);
    });
    t('Sucessão', 'colaterais: só sobrinhos sucedem por cabeça e têm preferência sobre tios', function () {
      var irmaos = [{ nome: 'A', bilateral: true, filhos: ['A1', 'A2', 'A3'] }, { nome: 'B', bilateral: true, filhos: ['B1'] }];
      var r = S.colaterais({ irmaos: irmaos, tios: ['Tio'] });
      eq(r.modo, 'sobrinhos'); eq(r.quotas.map(function (q) { return [q.num, q.den]; }), [[1, 4], [1, 4], [1, 4], [1, 4]]);
      irmaos[1].bilateral = false;
      r = S.colaterais({ irmaos: irmaos, tios: ['Tio'] });
      eq(r.quotas.map(function (q) { return [q.num, q.den]; }), [[2, 7], [2, 7], [2, 7], [1, 7]]);
      eq(r.excluidos[0].nome, 'Tio');
    });
    t('Sucessão', 'colaterais: tios preferem o 4º grau e parentes do 4º grau herdam por cabeça', function () {
      var r = S.colaterais({ tios: ['T1', 'T2'], primos: ['P1'], outrosQuartoGrau: ['S1'] });
      eq(r.modo, 'tios'); eq(r.quotas.map(function (q) { return [q.nome, q.num, q.den]; }), [['T1', 1, 2], ['T2', 1, 2]]);
      eq(r.excluidos.map(function (q) { return q.nome; }), ['P1', 'S1']);
      r = S.colaterais({ primos: ['P1', 'P2'], outrosQuartoGrau: ['S1'] });
      eq(r.modo, 'quarto-grau'); eq(r.quotas.map(function (q) { return [q.nome, q.num, q.den]; }), [['P1', 1, 3], ['P2', 1, 3], ['S1', 1, 3]]);
      eq(S.colaterais({}).modo, 'sem-colaterais');
      throws(function () { S.colaterais({ irmaos: [{ nome: 'B', bilateral: true, filhos: [] }] }); }, null, /ao menos um filho/);
    });
    function pz(r, id) { return r.prazos.filter(function (p) { return p.id === id; })[0]; }
    t('Sucessão', 'prazos: contagem do art. 132 e suspensão de 141 dias do RJET', function () {
      var r = S.prazos({ datas: { obito: '2015-06-10', cessao: '2023-01-10' }, referencia: '2026-12-11' });
      eq(pz(r, 'peticao-heranca').fim, '2025-10-29'); eq(pz(r, 'peticao-heranca').suspensao, 141); eq(pz(r, 'peticao-heranca').estado, 'encerrado');
      eq(pz(r, 'preferencia').fim, '2023-07-09'); eq(pz(r, 'preferencia').suspensao, 0);
      eq(pz(r, 'inventario-abertura').fim, '2015-08-10'); eq(pz(r, 'interpelacao').fim, '2015-06-30');
      eq(pz(r, 'deserdacao').falta, 'aberturaTestamento');
      var sem = S.prazos({ datas: { obito: '2015-06-10' }, referencia: '2026-12-11', rjet: false }); eq(pz(sem, 'peticao-heranca').fim, '2025-06-10');
    });
    t('Sucessão', 'prazos: inventário de sucessão aberta na pandemia, ano bissexto e incapaz', function () {
      var r = S.prazos({ datas: { obito: '2020-03-20' }, referencia: '2026-12-11' });
      eq(pz(r, 'inventario-abertura').fim, '2020-12-30'); eq(pz(r, 'inventario-fim').fim, '2021-12-30');
      eq(pz(S.prazos({ datas: { obito: '2020-02-29' }, referencia: '2026-12-11' }), 'indignidade').fim, '2024-07-19');
      var inc = S.prazos({ datas: { obito: '2015-01-10' }, referencia: '2026-12-11', nascimentoTitular: '2010-05-05' });
      eq(pz(inc, 'indignidade').inicio, '2026-05-05'); eq(pz(inc, 'indignidade').fim, '2030-05-05'); eq(pz(inc, 'indignidade').estado, 'em-curso');
      eq(pz(inc, 'preferencia').falta, 'cessao');
      throws(function () { S.prazos({ datas: { obito: '2027-01-01' }, referencia: '2026-12-11' }); });
      throws(function () { S.prazos({ datas: { obito: '2026-02-30' }, referencia: '2026-12-11' }); });
    });
    t('Sucessão', 'prazos: laboratórios e calculadora coincidem com e sem a Lei 14.010/2020', function () {
      var ref = '2026-12-11';
      var datas = ['2010-05-10', '2016-06-12', '2019-12-01', '2020-02-01', '2020-03-15', '2020-06-11', '2020-06-12', '2020-07-01', '2020-10-29', '2020-10-30', '2020-10-31', '2024-03-10'];
      var pares = [ /* [módulo, estado, valor do laboratório, item da calculadora, dado da calculadora] */
        ['civil.sucessaogeral', function (d) { return { indigno: true, acao: 'nao', dataObito: d, referencia: ref }; }, 'exc_last', 'indignidade', 'obito'],
        ['civil.sucessaogeral', function (d) { return { ato: 'renuncia', credores: 'prejudicados', ciencia: d, habilitacao: ref }; }, 'cred_last', 'credores-renunciante', 'cienciaRenuncia'],
        ['civil.sucessaogeral', function (d) { return { cessao: 'quota', dataCessao: d, referencia: ref }; }, 'pref_last', 'preferencia', 'cessao'],
        ['civil.testamentaria', function (d) { return { deserda: true, registro: d, dataProva: ref }; }, 'des_last', 'deserdacao', 'aberturaTestamento'],
        ['civil.testamentaria', function (d) { return { registro: d, referencia: ref }; }, 'val_last', 'testamento-validade', 'registroTestamento'],
        ['civil.inventario', function (d) { return { dataObito: d, dataPedido: ref }; }, 'abert_last', 'inventario-abertura', 'obito'],
        ['civil.inventario', function (d) { return { ataque: 'vicio', marco: d, dataAcao: ref }; }, 'anul_last', 'partilha-erro', 'partilhaAmigavel'],
        ['civil.inventario', function (d) { return { ataque: 'preterido', dataObito: d, dataAcao: ref }; }, 'pet_last', 'peticao-heranca', 'obito']
      ];
      var comSuspensao = 0;
      pares.forEach(function (p) {
        datas.forEach(function (d) {
          var r = L.engine.run(L.registry.get(p[0]), p[1](d), { strict: true }), o = {}; o[p[4]] = d;
          var c = pz(S.prazos({ datas: o, referencia: ref }), p[3]);
          eq(r.env[p[2]], c.fim, p[0] + ' ' + p[2] + ' em ' + d);
          if (c.fim !== pz(S.prazos({ datas: o, referencia: ref, rjet: false }), p[3]).fim) comSuspensao++;
        });
      });
      eq(comSuspensao > 30, true, 'a grade precisa exercitar a suspensão: ' + comSuspensao);
    });
    t('Sucessão', 'prazos: petição de herança anterior a 2003 segue o art. 2.028 no laboratório e na calculadora', function () {
      var ref = '2026-12-11', inv = L.registry.get('civil.inventario');
      var grade = [ /* [óbito, último dia, regra] */
        ['1983-01-11', '2003-01-11', 'antigo'], ['1990-12-31', '2010-12-31', 'antigo'], ['1993-01-10', '2013-01-10', 'antigo'],
        ['1993-01-11', '2013-01-11', 'novo'], ['1993-01-12', '2013-01-11', 'novo'], ['2002-12-31', '2013-01-11', 'novo'],
        ['2003-01-10', '2013-01-11', 'novo'], ['2003-01-11', '2013-01-11', ''], ['2003-01-12', '2013-01-12', '']
      ];
      grade.forEach(function (g) {
        var r = L.engine.run(inv, { ataque: 'preterido', dataObito: g[0], dataAcao: ref }, { strict: true });
        eq(r.env.pet_last, g[1], 'laboratório em ' + g[0]); eq(r.env.pet_transicao, g[2], 'regra em ' + g[0]); eq(r.env.pet_diasRjet, 0, 'sem RJET em ' + g[0]);
        eq(pz(S.prazos({ datas: { obito: g[0] }, referencia: ref }), 'peticao-heranca').fim, g[1], 'calculadora em ' + g[0]);
        eq(L.cc2028.aplicar(g[0], { y: 10 }, 20).regra, g[2]);
      });
      eq(L.calc.prazoSuc({ start: '1993-01-10', term: { y: 1 }, ref: ref }).transicao, '', 'sem prazo antigo, sem transição');
      eq(L.calc.prazoSuc({ start: '2020-03-15', term: { m: 2 }, ref: ref, regime: 'art16', antigo: 20 }).last, '2020-12-30', 'art. 16 ignora a transição');
      eq(L.calc.prazoSuc({ start: '2012-01-10', term: { y: 10 }, ref: ref, antigo: 20 }).last, '2022-05-31', 'RJET preservado depois de 2003');
    });
    t('Sucessão', 'prazos: fatos futuros e adiamento até os 16 anos não estão em curso', function () {
      var r = S.prazos({ datas: { obito: '2020-01-10', cessao: '2027-01-01' }, referencia: '2026-12-11', nascimentoTitular: '2016-08-10' });
      eq(pz(r, 'preferencia').estado, 'nao-iniciado'); eq(pz(r, 'preferencia').fim, undefined);
      eq(pz(r, 'indignidade').estado, 'nao-iniciado'); eq(pz(r, 'indignidade').inicio, '2032-08-10');
    });
    t('Sucessão', 'prazos: RJET exclui o dia inicial do prazo e reserva usa dias úteis', function () {
      eq(S.rjet('2020-10-30', '2020-11-29'), { fim: '2020-11-29', dias: 0 });
      eq(S.rjet('2020-10-29', '2020-11-28'), { fim: '2020-11-29', dias: 1 });
      var r = S.prazos({ datas: { intimacaoReserva: '2026-11-30' }, referencia: '2026-12-11' });
      eq(pz(r, 'tutela-inventario').fim, '2027-02-11');
    });
    t('Sucessão', 'prazos: transição do CC/1916 (art. 2.028) nas pretensões decenais', function () {
      eq(pz(S.prazos({ datas: { registroDoacao: '1990-01-01' }, referencia: '2026-12-11' }), 'inoficiosa').fim, '2010-01-01');
      eq(pz(S.prazos({ datas: { registroDoacao: '1998-05-05' }, referencia: '2026-12-11' }), 'inoficiosa').fim, '2013-01-11');
      eq(pz(S.prazos({ datas: { obito: '2002-06-01' }, referencia: '2026-12-11' }), 'peticao-heranca').fim, '2013-01-11');
      eq(pz(S.prazos({ datas: { obito: '2003-06-01' }, referencia: '2026-12-11' }), 'peticao-heranca').fim, '2013-06-01');
    });
    t('Sucessão', 'art. 2.028: o resumo mostra a duração e o início efetivos nas três pretensões', function () {
      [
        ['1991-06-01', '20 anos', '1991-06-01', '2011-06-01'],
        ['1993-01-11', '10 anos', '2003-01-11', '2013-01-11'],
        ['1995-07-28', '10 anos', '2003-01-11', '2013-01-11'],
        ['2003-01-11', '10 anos', '2003-01-11', '2013-01-11'],
        ['2015-06-10', '10 anos', '2015-06-10', '2025-10-29']
      ].forEach(function (g) {
        var datas = { obito: g[0], encerramentoInventario: g[0], registroDoacao: g[0] };
        var r = S.prazos({ datas: datas, referencia: '2026-12-12' });
        ['peticao-heranca', 'sonegados', 'inoficiosa'].forEach(function (id) {
          var p = pz(r, id), caso = id + ' em ' + g[0];
          eq(p.rotulo, g[1], caso); eq(p.inicio, g[2], caso); eq(p.fim, g[3], caso);
        });
      });
    });
    t('Sucessão', 'prazos: todas as normas citadas existem na base', function () {
      S.CATALOGO.forEach(function (c) { c.normas.forEach(function (id) { if (!L.normas[id]) throw new Error(c.id + ' cita norma inexistente ' + id); }); });
    });
  })();
  /* v0.2.12 */
  t('Motor', 'campo numérico vazio em qualquer laboratório é erro de entrada, nunca erro interno', function () {
    L.registry.order.map(L.registry.get, L.registry).forEach(function (m) {
      var vis = L.engine.run(m, {}).visible;
      m.vars.forEach(function (v) {
        if ((v.type !== 'int' && v.type !== 'num') || !vis[v.id]) return;
        [null, NaN].forEach(function (bad) {
          var st = {}; st[v.id] = bad; var r = L.engine.run(m, st);
          if (!r.invalid) throw new Error(m.id + '.' + v.id + ' vazio foi aceito');
          if (r.errors.some(function (e) { return e.kind === 'motor'; })) throw new Error(m.id + '.' + v.id + ' vazio gerou erro interno: ' + r.errors[0].msg);
        });
      });
    });
  });
  t('Motor', 'sucessão: filhos vazio aponta a variável, sem ler a condição de exibição dependente', function () {
    var r = L.engine.run(L.registry.get('civil.sucessoes'), { filhos: null }); eq(r.invalid, true); eq(r.errors.length, 1); eq(r.errors[0].kind, 'entrada'); eq(r.errors[0].var, 'filhos');
  });
  t('Motor', 'data calculada além de 2199 é limite do domínio, nunca erro interno', function () {
    var n = 0;
    L.registry.order.map(L.registry.get, L.registry).forEach(function (m) {
      m.vars.forEach(function (v) {
        if (v.type !== 'date') return;
        ['2199-12-31', '2195-12-28', '1900-01-01'].forEach(function (d) {
          var st = {}; st[v.id] = d; var r = L.engine.run(m, st);
          if (r.errors && r.errors.some(function (e) { return e.kind === 'motor'; })) throw new Error(m.id + '.' + v.id + '=' + d + ' gerou erro interno: ' + r.errors[0].msg);
          if (r.errors && r.errors.some(function (e) { return e.kind === 'limite'; })) n++;
        });
      });
    });
    if (!n) throw new Error('nenhum cenário de limite exercitado');
  });
  t('Motor', 'modo estrito relança o erro', function () { throws(function () { L.engine.run(MINI, { b: 0 }, { strict: true }); }, 'dsl'); });
  t('Motor', 'variável oculta usa o padrão, não o valor guardado', function () {
    var M2 = { id: 'm2', vars: [{ id: 'on', label: 'On', type: 'bool', def: false }, { id: 'n', label: 'N', type: 'int', def: 1, min: 0, max: 3, showWhen: '$on' }], rules: [], results: [] };
    eq(L.engine.run(M2, { on: false, n: 3 }).env.n, 1); eq(L.engine.run(M2, { on: true, n: 3 }).env.n, 3);
    eq(L.engine.run(M2, { on: false, n: 99 }).invalid, false, 'valor inválido em variável oculta não bloqueia');
  });
  t('Validador', 'acusa padrão inválido, referência indefinida e definição condicional', function () {
    var bad = { id: 'bad', vars: [{ id: 'a', label: 'A', type: 'int', def: 20, min: 0, max: 10 }], rules: [{ id: 'r', when: ['gt', '$a', 1], set: { z: 1 } }], results: [{ id: 'z', label: 'Z', expr: '$z', type: 'kpi' }, { id: 'w', label: 'W', expr: '$w', type: 'kpi' }] };
    var v = L.validate(bad, { cap: 10 });
    eq(v.errors.some(function (e) { return /Padrão de "a"/.test(e); }), true);
    eq(v.errors.some(function (e) { return /Resultado w/.test(e); }), true);
    eq(v.warns.some(function (e) { return /definida só quando a regra r/.test(e); }), true);
  });
  t('Store', 'diff aponta regras que entraram e saíram', function () {
    var st = L.createStore(MINI, { persist: false }); st.set('on', true); var d = st.diff();
    eq(d.added, ['r2']); eq(d.removed, []); st.set('on', false); eq(st.diff().removed, ['r2']);
    st.set('b', 0); eq(st.result.invalid, true); eq(st.diff().invalid, true);
  });
  t('Store', 'gravação local corrompida recomeça vazia sem quebrar a tela', function () {
    var mem = {}, chave = 'lume.lab.' + MINI.id;
    var fake = { getItem: function (k) { return U.has(mem, k) ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); } };
    ['{"state":"x","progress":"y"}', '{"state":[1,2],"progress":[3]}', 'null', '"texto"', '7', '{corrompido'].forEach(function (raw) {
      mem[chave] = raw;
      var st = L.createStore(MINI, { storage: fake });
      eq([st.state, st.progress, st.result.ok], [{}, {}, true], raw);
      st.track('teste.mini:q1', true); st.set('on', true);
      eq([st.progress['teste.mini:q1'], st.state.on], [{ ok: 1, n: 1 }, true], raw + ' depois de responder');
      eq(JSON.parse(mem[chave]).state, { on: true }, raw + ' regravado');
    });
    mem[chave] = JSON.stringify({ state: { on: true }, progress: { a: 5, b: { ok: 1, n: 2 }, c: { ok: 0, n: 'x' }, d: null } });
    var st = L.createStore(MINI, { storage: fake });
    eq([st.state, st.progress], [{ on: true }, { b: { ok: 1, n: 2 } }], 'preserva o que é válido e descarta o resto');
    st.track('a', false); eq(st.progress.a, { ok: 0, n: 1 });
  });
  t('Store', 'variáveis decisivas: faixa inteira longa usa extremos, padrão e sondagens', function () {
    var m = L.registry.get('civil.inventario'), runs = 0, run = L.engine.run;
    L.engine.run = function () { runs++; return run.apply(this, arguments); };
    try { var s = L.sensitivity(m, { consenso: false, valorSM: 800 }); } finally { L.engine.run = run; }
    eq(runs < 500, true, 'execuções do motor: ' + runs);
    var v = s.filter(function (x) { return x.id === 'valorSM'; })[0];
    eq(!!(v && v.decisive), true, 'o limite de mil salários continua decisivo');
    var mod = Object.assign({}, MINI, { vars: MINI.vars.map(function (x) { return x.id === 'a' ? Object.assign({}, x, { max: 150 }) : x; }) });
    runs = 0; L.engine.run = function () { runs++; return run.apply(this, arguments); };
    try { L.sensitivity(mod, {}); } finally { L.engine.run = run; }
    eq(runs >= 151, true, 'faixa curta continua percorrida por inteiro: ' + runs);
  });

  t('Motor', 'data fora do domínio é recusada como entrada', function () { var r = L.engine.run(MINI, { d: '1850-01-01' }); eq(r.invalid, true); eq(r.errors[0].var, 'd'); });
  t('Coerência', 'resultados que dependem de premissa valorativa são marcados como condicionais', function () {
    function res(id, st, rid) { var r = L.engine.run(L.registry.get(id), st, { strict: true }); return r.results.filter(function (x) { return x.id === rid; })[0]; }
    eq(res('pp.cautelares', {}, 'decisao').cond, true);
    eq(res('pc.tutelas', {}, 'resultado').cond, true); eq(res('pc.tutelas', { natureza: 'evidencia' }, 'resultado').cond, false);
    eq(res('pc.tutelas', { reacao: 'contestacao', corrente: 'a' }, 'estab').cond, true); eq(res('pc.tutelas', { reacao: 'agravo' }, 'estab').cond, false);
    eq(res('civil.sucessoes', { separadoFato2: true, semCulpa: true }, 'concorreTxt').cond, true); eq(res('civil.sucessoes', {}, 'concorreTxt').cond, false);
    eq(res('penal.erro', { natureza: 'pessoa' }, 'consequencia').cond, false); eq(res('penal.erro', {}, 'consequencia').cond, true);
    eq(res('civil.prescricao', {}, 'situ').cond, false, 'resultado determinado não é condicional');
  });
  t('Mapas', 'v0.2.6 · mapas de correlação íntegros: colunas, normas, ligações e tipos', function () {
    var KINDS = { fundamenta: 1, remete: 1, interpreta: 1, procedimento: 1, altera: 1, limita: 1, especial: 1 }, n = 0;
    L.registry.order.map(L.registry.get, L.registry).forEach(function (m) {
      (m.views || []).filter(function (v) { return v.type === 'map'; }).forEach(function (v) {
        n++; var cols = {}, items = {};
        v.cols.forEach(function (c) { cols[c.id] = 1; });
        v.items.forEach(function (it) {
          if (items[it.id]) throw new Error(m.id + ': item duplicado ' + it.id); items[it.id] = 1;
          if (!cols[it.col]) throw new Error(m.id + ': coluna inexistente ' + it.col);
          [].concat(it.b || []).forEach(function (b) { if (!L.normas[b]) throw new Error(m.id + ': norma inexistente ' + b); });
          if (!it.b) throw new Error(m.id + ': item sem norma ' + it.id);
        });
        v.edges.forEach(function (e) {
          if (!items[e.f] || !items[e.t]) throw new Error(m.id + ': ligação com item inexistente ' + e.f + '→' + e.t);
          if (!KINDS[e.k]) throw new Error(m.id + ': tipo de ligação desconhecido ' + e.k);
          if (e.f === e.t) throw new Error(m.id + ': ligação de um item com ele mesmo');
        });
      });
    });
    eq(n, 4, 'mapas em sucessão, controle de constitucionalidade, prescrição penal e prescrição civil');
  });
  t('Controle e PAD', 'preservam estudos anteriores e exigem os novos fatos expressos', function () {
    function anterior(id, state) {
      var storage = { getItem: function () { return JSON.stringify({ state: state, progress: { anterior: { ok: 1, n: 2 } } }); } };
      var store = L.createStore(L.registry.get(id), { storage: storage });
      eq(store.progress.anterior.n, 2);
      return store.result.env;
    }
    eq(anterior('ca.controle', { legitimado: 'especial' }).indet, true);
    eq(anterior('ca.controle', { momento: 'revogada' }).ressalva, true);
    var antigo = anterior('ca.controle', { ato: 'lei_estadual', momento: 'revogada', revogacao: 'integral', legitimado: 'universal' });
    eq([antigo.leg, antigo.situ], ['universal', 'Ação prejudicada']);
    var pad = anterior('ca.pad', { dataCiencia: '2025-12-10', referencia: '2026-04-10', instaurado: false, penalidade: 'advertencia' });
    eq([pad.inicio, pad.duasCiencias, pad.limite], ['2025-12-10', false, '2026-06-08']);
  });
  t('Prisão preventiva', 'curadoria dos três contrastes e das fichas de iniciativa e pedido', function () {
    var ds = L.registry.get('pp.cautelares').divergencias;
    eq(ds.map(function (d) { return [d.id, d.situacao, d.st]; }), [
      ['caut-revisao', 'interpretacao-conforme', 'validada'], ['caut-iniciativa', 'restricao', 'validada'], ['caut-pedido', 'controvertida', 'validada']
    ]);
    ['lmp20', 'cpp282', 'stj-rhc145225', 'stj-hc1093285', 'stj-hc1095343', 'stj-hc1116419'].forEach(function (id) {
      var ficha = L.normas[id];
      eq([ficha.st, ficha.conf, !!ficha.pend], ['conferida', '2026-12-18', false], id);
      eq(ficha.url.indexOf('https://'), 0, id);
    });
    eq(L.normas.cpp282.ref, 'CPP, art. 282, §§ 2º, 4º e 6º');
  });
  t('Prisão preventiva', 'a explicação de ofício pressupõe ausência de qualquer iniciativa cautelar', function () {
    var m = L.registry.get('pp.cautelares');
    function aviso(s) {
      return L.engine.run(m, s, { strict: true }).msgs.find(function (msg) { return msg.rule === 'm-prov'; });
    }
    [true, false].forEach(function (lmp) {
      var msg = aviso({ provocacao: 'deOficio', mariaPenha: lmp });
      eq(msg.x.includes('nenhum legitimado pediu medida cautelar'), true);
      eq(msg.x.includes('não apresentou representação'), true);
    });
    ['representacao', 'requerimento', 'alternativas'].forEach(function (p) { eq(!!aviso({ provocacao: p }), false); });
    eq(!!aviso({ exame: 'manutencao', provocacao: 'deOficio' }), false);
  });
  t('Controle', 'curadoria distingue o estado dos contrastes e o das fichas do STF', function () {
    var ds = L.registry.get('ca.controle').divergencias;
    eq(ds.map(function (d) { return [d.id, d.situacao, d.st]; }), [
      ['ctl-pertinencia', 'restricao', 'validada'], ['ctl-recepcao', 'restricao', 'validada'], ['ctl-revogacao', 'integracao', 'validada']
    ]);
    ['stf-pertinencia', 'stf-recepcao', 'stf-perda-objeto'].forEach(function (id) {
      var ficha = L.normas[id];
      eq(ficha.st, 'conferida', id);
      eq(!!ficha.pend, false, id);
      eq(ficha.url.indexOf('https://jurisprudencia.stf.jus.br/'), 0);
    });
    eq(/ADI 2\/DF.*403/.test(L.normas['stf-recepcao'].ed), true);
  });
  t('PAD', 'a pergunta de retomada exige instauração tempestiva até a data consultada', function () {
    var m = L.registry.get('ca.pad'), q = m.recall.find(function (item) { return item.id === 'q-140'; });
    function visivel(s) { return L.dsl.ev(q.when, L.engine.run(m, s, { strict: true }).env); }
    eq(visivel({ referencia: '2019-05-31' }), false);
    eq(visivel({ penalidade: 'advertencia', dataInstauracao: '2019-09-01' }), false);
    eq(visivel({ referencia: '2019-06-01' }), true);
  });
  t('Lei seca', 'artigos centrais de Controle e PAD e redação dos pontos de contraste', function () {
    function trecho(id, chave, texto) {
      var blocos = L.leiSeca[id].blocos;
      eq(blocos.some(function (b) { return b.itens.indexOf(chave) >= 0; }), true, chave);
      eq(L.textos[chave].partes.some(function (p) { return p.txt.includes(texto); }), true, texto);
    }
    trecho('ca.controle', 'cf:102', 'lei ou ato normativo federal ou estadual');
    trecho('ca.controle', 'cf:103', 'confederação sindical');
    trecho('ca.controle', 'lei9868:2', 'confederação sindical');
    trecho('ca.controle', 'lei9868:14', 'controvérsia judicial relevante');
    trecho('ca.pad', 'l8112:142', 'data em que o fato se tornou conhecido');
    trecho('ca.pad', 'l8112:142', 'até a decisão final');
  });
  t('Lei seca', 'CPC · retroação, cautelares, intimação e efeito suspensivo', function () {
    function conferir(modulo, art, trechos) {
      var id = 'cpc' + art, chave = 'cpc:' + art, ficha = L.normas[id], texto = L.textos[chave];
      eq(L.usosPorNorma[id].some(function (u) { return u.modulo === modulo; }), true, id);
      eq(L.normaTexto[id].join(), chave);
      eq(ficha.url, texto.url);
      eq(ficha.conf, texto.conf);
      eq(new Set(texto.partes.map(function (p) { return p.id; })).size, texto.partes.length, chave);
      Object.keys(trechos).forEach(function (parte) {
        eq(texto.partes.find(function (p) { return p.id === parte; }).txt.includes(trechos[parte]), true, chave + '/' + parte);
      });
    }
    conferir('civil.prescricao', 240, { par4: '§ 1º aplica-se à decadência' });
    conferir('civil.prescricao', 312, { cpt: 'quando a petição inicial for protocolada' });
    conferir('pc.tutelas', 297, { cpt: 'efetivação da tutela provisória' });
    conferir('pc.tutelas', 301, { cpt: 'qualquer outra medida idônea' });
    conferir('pc.recursos', 995, { par1u: 'probabilidade de provimento do recurso' });
    conferir('pc.recursos', 1003, { cpt: 'intimados da decisão', par1: 'intimados em audiência', par5: '15 (quinze) dias' });
  });
  t('Lei seca', 'Caso Maré e colaterais abrem os artigos correspondentes', function () {
    [1659, 1660, 1842, 1843, 1853].forEach(function (art) {
      eq((L.normaTexto['cc' + art] || []).join(), 'cc:' + art);
    });
  });
  t('Lei seca', 'v0.2.8 · textos literais íntegros e lei seca coerente com a base', function () {
    var T = L.textos || {}, NT = L.normaTexto || {}, LS = L.leiSeca || {}, n = 0;
    Object.keys(T).forEach(function (k) { var x = T[k]; n++;
      if (!x.rot || !x.fonte || !x.conf || !x.partes || !x.partes.length) throw new Error('texto incompleto: ' + k);
      if (!U.isDate(x.conf)) throw new Error('data de conferência inválida: ' + k);
      x.partes.forEach(function (p) { if (!p.txt || /<[a-z]/i.test(p.txt)) throw new Error('parte vazia ou com marcação: ' + k + '/' + p.id);
        if (p.hist) { if (p.hist.length < 2) throw new Error('histórico com uma só versão: ' + k);
          for (var i = 1; i < p.hist.length; i++) if (p.hist[i].data < p.hist[i - 1].data) throw new Error('histórico fora de ordem: ' + k);
          if (p.hist[p.hist.length - 1].txt !== p.txt) throw new Error('texto vigente difere da última versão do histórico: ' + k); } }); });
    Object.keys(NT).forEach(function (id) { if (!L.normas[id]) throw new Error('normaTexto aponta norma inexistente: ' + id); NT[id].forEach(function (k) { if (!T[k]) throw new Error('normaTexto aponta texto inexistente: ' + k); }); });
    Object.keys(LS).forEach(function (mid) { if (!L.registry.get(mid)) throw new Error('lei seca de laboratório inexistente: ' + mid); var vistos = {};
      LS[mid].blocos.forEach(function (b) { b.itens.forEach(function (k) { if (!T[k]) throw new Error('lei seca sem texto: ' + k); if (vistos[k]) throw new Error('dispositivo repetido na lei seca: ' + k); vistos[k] = 1; }); }); });
    /* toda norma legal que o laboratório cita tem texto literal e está no recorte */
    var m = L.registry.get('civil.sucessoes'), cit = {};
    (m.rules || []).forEach(function (r) { (r.say || []).forEach(function (s) { (s.b || []).forEach(function (b) { cit[b] = 1; }); }); });
    var rec = {}; LS['civil.sucessoes'].blocos.forEach(function (b) { b.itens.forEach(function (k) { rec[k] = 1; }); });
    Object.keys(cit).filter(function (b) { return L.normas[b] && L.normas[b].tipo === 'lei'; }).forEach(function (b) {
      if (!NT[b]) throw new Error('norma legal citada em Sucessão sem texto literal: ' + b);
      NT[b].forEach(function (k) { if (!rec[k]) throw new Error('texto citado fora do recorte da lei seca: ' + k); }); });
    eq(T['cc:1641'].partes.filter(function (p) { return p.hist; }).length, 1, 'art. 1.641, II, tem histórico (Lei 12.344/2010)');
    if (!/70 \(setenta\)/.test(T['cc:1641'].partes[2].txt)) throw new Error('art. 1.641, II, deveria estar na redação vigente (70 anos)');
    if (n < 30) throw new Error('poucos textos: ' + n);
  });
  t('Validador', 'condWhen sem texto cond é erro', function () { var v = L.validate({ id: 'x', vars: [{ id: 'a', label: 'A', type: 'bool', def: false }], rules: [], results: [{ id: 'r', label: 'R', expr: '$a', type: 'kpi', condWhen: '$a' }] }, { cap: 4 }); eq(v.errors.some(function (e) { return /condWhen sem texto/.test(e); }), true); });
  t('Recordação', 'casos práticos: gabaritos únicos, fundamentos e textos válidos', function () {
    L.registry.order.forEach(function (id) {
      var mod = L.registry.get(id);
      mod.views.filter(function (view) { return view.type === 'recall'; }).forEach(function (view) {
        if (!view.rounds || !view.rounds.length) throw new Error(id + ': casos práticos ausentes');
        var ids = new Set();
        view.rounds.forEach(function (round) {
          var prefix = id + '/' + round.id;
          if (!round.id || ids.has(round.id)) throw new Error(prefix + ': identificador ausente ou duplicado');
          ids.add(round.id);
          var result = L.engine.run(mod, round.state, { strict: true });
          if (result.invalid) throw new Error(prefix + ': fatos inválidos');
          [round.outcome, round].forEach(function (question) {
            var truth = L.dsl.ev(question.correct, result.env);
            eq(question.options.filter(function (o) { return o.v === truth; }).length, 1, prefix + ': gabarito');
            eq(new Set(question.options.map(function (o) { return o.v; })).size, question.options.length, prefix + ': opções');
          });
          eq(round.options.length, 4, prefix + ': teses');
          var fields = [round.facts, round.issue, round.rule, round.explanation, round.conclusion];
          round.options.forEach(function (o) {
            if (o.v !== L.dsl.ev(round.correct, result.env)) fields.push(o.feedback);
          });
          fields.forEach(function (field) {
            if (!field) throw new Error(prefix + ': texto ausente');
            Object.keys(U.tplRefs(field, {})).forEach(function (key) {
              if (result.env[key] === undefined) throw new Error(prefix + ': referência indefinida ' + key);
            });
          });
          if (!round.basis.length || round.basis.some(function (b) { return !L.normas[b]; })) throw new Error(prefix + ': base normativa inválida');
        });
      });
    });
  });
  function dose(p, extra) {
    return L.dose.calcular(Object.assign({ crimes: [Object.assign(L.dose.novo(), p)] }, extra));
  }
  t('Dosimetria', 'Dois critérios de base e ajuste livre', function () {
    var c = { vetores: ['Motivos', 'Consequências'] };
    eq(dose(c).total, 1260);
    c.criterio = 'minimo'; eq(dose(c).total, 960);
    c.criterio = 'livre'; c.meses = 80; eq(dose(c).total, 2880);
  });
  t('Dosimetria', 'Piso e teto só nas duas primeiras fases', function () {
    eq(dose({ confessa: true, reducao: '1/3' }).total, 480);
    eq(dose({ max: 24, aumento: '1/2' }, { reincidente: true }).total, 1080);
  });
  t('Dosimetria', 'Compensação e cálculo sem truncamento prematuro', function () {
    eq(dose({ confessa: true }, { reincidente: true }).itens[0].ajuste, '0');
    eq(dose({ min: 1, max: 2, vetores: ['Motivos'], aumento: '1/2', reducao: '1/3' }).total, 33);
    eq(dose({ min: 1, max: 2, vetores: ['Motivos'], aumento: '1/2' }).total, 50);
  });
  t('Dosimetria', 'Concurso de crimes desiguais e cúmulo benéfico', function () {
    var crimes = [L.dose.novo(), Object.assign(L.dose.novo(), { min: 1 })];
    var r = dose({}, { crimes: crimes, tipo: 'formal_proprio' });
    eq([r.exasperada, r.total], [840, 750]);
    eq(r.itens.map(function (x) { return x.prazo; }), [4, 3]);
    eq(dose({}, { crimes: crimes, tipo: 'formal_improprio' }).total, 750);
  });
  t('Dosimetria', 'Concurso coincide com o laboratório para penas iguais', function () {
    ['material', 'formal_proprio', 'formal_improprio', 'continuado'].forEach(function (tipo) {
      for (var n = 2; n <= 8; n++) {
        var ref = L.engine.run(L.registry.get('penal.concurso'), { especie: tipo, nCrimes: n, penaGrave: 24, penaDemais: 24 });
        eq(dose({}, { crimes: Array.from({ length: n }, L.dose.novo), tipo: tipo }).total, Math.round(ref.env.penaFinal * 30));
      }
    });
  });
  t('Dosimetria', 'Limites de regime e substituição', function () {
    eq(dose({ min: 48 }).regime.startsWith('Aberto'), true);
    eq(dose({ min: 96 }).regime.startsWith('Semiaberto'), true);
    eq(dose({ min: 96, aumento: '1/6' }).regime.startsWith('Fechado'), true);
    eq(dose({ violencia: true }).substituicao.includes('violência'), true);
  });
  t('Dosimetria', 'Entradas inconsistentes', function () {
    throws(function () { dose({ min: 100 }); });
    throws(function () { dose({ vetores: ['Motivos', 'Motivos'] }); });
    throws(function () { dose({ reducao: '3/2' }); });
  });
  t('Dosimetria', 'Prescrição individual, sem acréscimo do concurso', function () {
    var c = L.dose.novo();
    c.processo = { denuncia: '2024-04-10', estavel: true, ref: '2030-03-10' };
    var r = dose({}, { crimes: [c,c], tipo: 'material' });
    eq(r.total, 1440);
    eq(r.itens[0].prazos.primeiro.etapa, 'Intercorrente');
    eq(r.itens[0].prazos.primeiro.limite, '2030-03-09');
    c.processo.estavel = false;
    eq(dose(c).itens[0].prazos.primeiro, null);
  });
  t('Dosimetria', 'Retroativa e suspensões sucessivas, sem reviver prazo esgotado', function () {
    var c = { dataSentenca: '2029-03-01', processo: { denuncia: '2024-05-01', ref: '2029-04-01', estavel: true,
      pausas: [{ inicio: '2028-05-01', fim: '2028-12-01' }] } };
    eq(dose(c).itens[0].prazos.primeiro.etapa, 'Retroativa');
    c.processo.pausas.push({ inicio: '2025-01-01', fim: '2026-01-01' });
    eq(dose(c).itens[0].prazos.primeiro, null);
    c.processo.pausas.push({ inicio: '2025-02-01', fim: '2025-03-01' });
    eq(!!dose(c).itens[0].prazos.erro, true);
  });
  t('Dosimetria', 'Executória, termo bilateral e aumento exclusivo para reincidente', function () {
    var c = { confessa: true, processo: { denuncia: '2024-04-01', acusacao: '2026-03-15', transito: '2026-04-01', ref: '2031-08-01' } };
    var x = dose(c, { reincidente: true }).itens[0];
    eq(x.prazos.primeiro.etapa, 'Executória');
    eq(x.prazos.primeiro.meses, 64);
    eq(x.prazos.linhas[1].meses, 48);
    eq(x.prazos.primeiro.limite, '2031-07-31');
  });
  t('Dosimetria', 'Lei 15.160 e necessidade de máximo ajustado', function () {
    var c = { menor21: true, violSexMulher: true, dataFato: '2025-07-03', processo: { denuncia: '2025-08-01', ref: '2026-04-01' } };
    eq(dose(c).itens[0].prazos.metade, true);
    c.dataFato = '2025-07-04';
    eq(dose(c).itens[0].prazos.metade, false);
    c.aumento = '1/3';
    eq(!!dose(c).itens[0].prazos.erro, true);
  });
  t('Dosimetria', 'Continuidade específica respeita a soma e exige pressupostos', function () {
    var c = Object.assign(L.dose.novo(), { violencia: true });
    var s = { crimes: [c,c], tipo: 'especifico', fracEspecial: '120' };
    throws(function () { dose({}, s); });
    s.vitimasDistintas = true;
    var r = dose({}, s);
    eq([r.total, r.exasperada], [1440, 2160]);
  });
  /* ---------- contraste entre lei e jurisprudência (fase C1) ----------
     Módulo de exemplo, fora do registro: valida o motor e os contratos, não uma classificação jurídica. */
  (function () {
    function divMod() {
      return {
        id: 'teste.contraste',
        vars: [
          { id: 'testamento', label: 'Testamento', type: 'select', def: 'nao', options: [{ v: 'nao', l: 'Não' }, { v: 'sim', l: 'Sim' }] },
          { id: 'autorizacao', label: 'Autorização', type: 'bool', def: true }
        ],
        divergencias: [{ id: 'fx-escritura', situacao: 'ampliacao', lei: ['cpc610'], aplicacao: ['stj-resp1808767'], textos: ['cpc:610'], porque: 'Exemplo técnico.', st: 'pendente' }],
        rules: [
          { id: 'via', div: 'fx-escritura', set: { ok: ['or', ['eq', '$testamento', 'nao'], '$autorizacao'] }, lei: { ok: ['eq', '$testamento', 'nao'] } },
          { id: 'textos', set: { viaTxt: ['if', '$ok', 'Escritura', 'Judicial'] } }
        ],
        results: [{ id: 'via', label: 'Via', expr: '$viaTxt', type: 'kpi' }],
        tests: [{ n: 'testamento autorizado', s: { testamento: 'sim' }, e: { viaTxt: 'Escritura' }, lei: { viaTxt: 'Judicial' } }]
      };
    }
    function erros(m) { return L.validate(m, { cap: 50 }).errors; }
    function temErro(m, re) { return erros(m).some(function (e) { return re.test(e); }); }
    t('Contraste', 'leitura literal substitui só as chaves marcadas', function () {
      var M = divMod(), a = L.engine.run(M, { testamento: 'sim' }), b = L.engine.run(M, { testamento: 'sim' }, { leitura: 'lei' });
      eq([a.env.viaTxt, a.leitura, a.divs], ['Escritura', 'aplicacao', []]);
      eq([b.env.viaTxt, b.leitura, b.divs], ['Judicial', 'lei', ['fx-escritura']]);
      eq(L.engine.run(M, { testamento: 'sim' }, { leitura: 'aplicacao' }).env.viaTxt, 'Escritura');
    });
    t('Contraste', 'divergência só dispara quando a substituição muda o valor', function () {
      var b = L.engine.run(divMod(), { testamento: 'nao' }, { leitura: 'lei' });
      eq([b.env.viaTxt, b.divs], ['Escritura', []]);
    });
    t('Contraste', 'leitura desconhecida é erro de configuração', function () { throws(function () { L.engine.run(divMod(), {}, { leitura: 'seca' }); }, 'config'); });
    t('Contraste', 'sem divergência disparada, as duas leituras coincidem em todos os módulos', function () {
      var disparos = 0;
      L.registry.order.forEach(function (id) {
        var m = L.registry.get(id), tem = !!(m.divergencias && m.divergencias.length);
        L.enumerate(m, 25).states.forEach(function (st) {
          var a = L.engine.run(m, st), b = L.engine.run(m, st, { leitura: 'lei' });
          if (!tem) eq(b.divs, [], id + ' sem divergências declaradas');
          if (b.divs.length) { disparos++; return; }
          eq(JSON.stringify([b.env, b.msgs, b.results.map(function (r) { return [r.value, r.hidden]; })]), JSON.stringify([a.env, a.msgs, a.results.map(function (r) { return [r.value, r.hidden]; })]), id);
        });
      });
      eq(disparos > 0, true, 'a amostra precisa disparar alguma divergência do piloto');
    });
    t('Contraste', 'store calcula as duas leituras só com divergências', function () {
      var st = L.createStore(divMod(), { persist: false });
      eq([st.contraste.ok, st.contraste.res, st.contraste.divs], [true, [], []], 'cenário sem diferença');
      st.set('testamento', 'sim');
      var c = st.contraste;
      eq([st.result.env.viaTxt, st.resultLei.env.viaTxt], ['Escritura', 'Judicial']);
      eq(c.res.map(function (x) { return [x.id, x.aplicacao, x.lei, x.semResposta]; }), [['via', 'Escritura', 'Judicial', false]]);
      eq(c.divs.map(function (d) { return [d.id, d.situacao]; }), [['fx-escritura', 'ampliacao']]);
      var sm = L.createStore(MINI, { persist: false });
      eq([sm.resultLei, sm.contraste], [null, null]);
    });
    t('Contraste', 'integração: a leitura literal pode não ter resposta', function () {
      var M = divMod(); M.divergencias[0].situacao = 'integracao'; M.rules[1].set.viaTxt = ['if', ['eq', '$ok', null], null, ['if', '$ok', 'Escritura', 'Judicial']]; M.rules[0].lei.ok = null;
      var st = L.createStore(M, { persist: false });
      eq(st.contraste.res.map(function (x) { return [x.lei, x.semResposta]; }), [[null, true]]);
    });
    t('Contraste', 'falha da leitura literal não bloqueia a aplicação', function () {
      var M = divMod(); M.rules[0].lei.ok = ['gt', ['div', 1, 0], 0];
      var st = L.createStore(M, { persist: false });
      eq([st.result.ok, st.result.env.viaTxt, st.contraste.ok, st.contraste.erro[0].kind], [true, 'Escritura', false, 'motor']);
    });
    t('Contraste', 'contratos do validador', function () {
      eq(erros(divMod()), [], 'módulo de exemplo válido');
      var m;
      m = divMod(); m.rules[0].div = 'outra'; eq(temErro(m, /divergência "outra" não declarada/), true);
      m = divMod(); m.rules[0].lei = { inexistente: true }; eq(temErro(m, /lei\.inexistente não existe em set/), true);
      m = divMod(); delete m.rules[0].div; eq(temErro(m, /lei sem div/), true);
      m = divMod(); m.rules[0].lei.ok = ['eq', '$naoDeclarada', 1]; eq(temErro(m, /lei\.ok usa "naoDeclarada" indefinida/), true);
      m = divMod(); delete m.rules[0].div; delete m.rules[0].lei; eq(temErro(m, /nenhuma regra a usa/), true);
      m = divMod(); m.divergencias[0].situacao = 'revogada'; eq(temErro(m, /situação inválida/), true);
      m = divMod(); m.divergencias[0].st = 'aprovada'; eq(temErro(m, /estado inválido/), true);
      m = divMod(); m.divergencias[0].aplicacao = ['norma-que-nao-existe']; eq(temErro(m, /norma "norma-que-nao-existe" inexistente/), true);
      m = divMod(); m.divergencias[0].textos = ['cpc:99999']; eq(temErro(m, /texto literal "cpc:99999" inexistente/), true);
      m = divMod(); m.divergencias[0].resultados = ['desconhecido']; eq(temErro(m, /IDs de resultados/), true);
      m = divMod(); m.divergencias[0].hipotese = 'Texto'; eq(temErro(m, /hipótese exige/), true);
      m = divMod(); m.divergencias[0].situacao = 'integracao'; m.divergencias[0].hipotese = '{ausente|meses}'; eq(temErro(m, /variável indefinida: ausente/), true);
      m = divMod(); m.divergencias[0].porque = ''; eq(temErro(m, /falta a razão/), true);
      m = divMod(); m.divergencias.push(JSON.parse(JSON.stringify(m.divergencias[0]))); eq(temErro(m, /Divergência duplicada/), true);
    });
    t('Contraste', 'cada divergência exige caso em que as duas leituras diferem', function () {
      var m = divMod(); delete m.tests[0].lei; eq(temErro(m, /falta caso de teste/), true);
      m = divMod(); m.tests[0].s = { testamento: 'nao' }; m.tests[0].e = { viaTxt: 'Escritura' }; m.tests[0].lei = { viaTxt: 'Escritura' };
      eq(temErro(m, /falta caso de teste/), true, 'caso em que a divergência não dispara');
    });
    t('Contraste', 'casos verificam a leitura literal', function () {
      eq(L.runCases(divMod())[0].ok, true);
      var m = divMod(); m.tests[0].lei.viaTxt = 'Escritura';
      eq(L.runCases(m)[0].fails, ['leitura literal · viaTxt: esperado "Escritura", obtido "Judicial"']);
    });
    t('Contraste', 'retirar a leitura literal é mutante detectado', function () {
      var M = divMod(), mu = L.mutantesDoModulo(M).filter(function (x) { return /remove a leitura literal/.test(x.desc); });
      eq(mu.length, 1);
      var c = JSON.parse(JSON.stringify(M)); mu[0].apply(c);
      eq(L.mutanteDetectado(c), true);
      eq(L.mutantesDoModulo(M).some(function (x) { return /via\.lei\.ok/.test(x.desc); }), true, 'mutações da expressão literal');
    });
    /* ---------- recordação ativa do contraste (C5) ---------- */
    function recMod() {
      var m = divMod();
      m.recall = [
        { id: 'q-via', q: 'Qual a via?', opts: [{ v: 'Escritura', l: 'Escritura' }, { v: 'Judicial', l: 'Judicial' }], correct: '$viaTxt' },
        { id: 'q-via-lei', leitura: 'lei', div: 'fx-escritura', par: 'q-via', q: 'Pela letra, qual a via?', opts: [{ v: 'Escritura', l: 'Escritura' }, { v: 'Judicial', l: 'Judicial' }], correct: '$viaTxt', expl: '{viaTxt}.' }
      ];
      return m;
    }
    function avisos(m) { return L.validate(m, { cap: 50 }).warns; }
    t('Contraste', 'recordação: contratos das perguntas de contraste', function () {
      eq(erros(recMod()), [], 'par válido');
      eq(avisos(recMod()), [], 'a pergunta literal aparece na varredura');
      var m;
      m = recMod(); m.recall[1].div = 'outra'; eq(temErro(m, /Recordação q-via-lei: divergência "outra" não declarada/), true);
      m = recMod(); delete m.recall[1].div; eq(temErro(m, /leitura literal sem div/), true);
      m = recMod(); m.recall[1].leitura = 'seca'; eq(temErro(m, /leitura desconhecida seca/), true);
      m = recMod(); m.recall[1].par = 'q-x'; eq(temErro(m, /par aponta pergunta inexistente q-x/), true);
      m = recMod(); m.recall[0].par = 'q-via-lei'; eq(temErro(m, /Recordação q-via: par só cabe na pergunta da leitura literal/), true);
      m = recMod(); m.recall.push({ id: 'q-outra', leitura: 'lei', div: 'fx-escritura', par: 'q-via-lei', q: 'x', opts: [{ v: 'Judicial', l: 'J' }], correct: 'Judicial' });
      eq(temErro(m, /par aponta outra pergunta da leitura literal/), true);
    });
    t('Contraste', 'recordação: resposta literal é conferida na leitura literal', function () {
      function falha(m, re) { return L.validate(m, { cap: 50 }).bad.some(function (b) { return re.test(b.err); }); }
      var m = recMod(); m.recall[1].opts = [{ v: 'Escritura', l: 'Escritura' }];
      eq(falha(m, /recordação q-via-lei: resposta correta "Judicial" não está entre as alternativas/), true);
      m = recMod(); m.recall[1].expl = '{naoExiste}';
      eq(falha(m, /recordação q-via-lei: texto usa valor indefinido: naoExiste/), true);
      m = recMod(); m.recall[1].expl = ['if', ['eq', '$viaTxt', 'Judicial'], '{viaTxt}', '{naoExiste}'];
      eq(falha(m, /texto usa valor indefinido/), false, 'só interpola a explicação escolhida na leitura da pergunta');
      m.recall[1].expl[2] = '{naoExiste}';
      eq(falha(m, /texto usa valor indefinido: naoExiste/), true);
      m.recall[1].expl[2] = 140;
      eq(falha(m, /a explicação deve produzir texto/), true);
      m.recall[1].expl = ['if', true];
      eq(temErro(m, /aridade inválida/), true);
      m = recMod(); m.recall[1].q = 'Pela letra, {outroNaoExiste}?';
      eq(falha(m, /texto usa valor indefinido: outroNaoExiste/), true, 'o enunciado também é conferido');
      m = recMod(); m.recall[1].when = ['eq', '$testamento', 'nao'];
      eq(avisos(m).some(function (w) { return /Pergunta de contraste "q-via-lei" nunca apareceu/.test(w); }), true, 'pergunta que nunca aparece');
    });
    t('Contraste', 'recordação: cada divergência tem par literal que contrasta em algum cenário', function () {
      var porDiv = {};
      L.registry.order.forEach(function (id) {
        var m = L.registry.get(id), recall = m.recall || [];
        if (!(m.divergencias || []).length) return;
        var estados = L.cenariosContraste(m);
        recall.filter(function (q) { return q.leitura === 'lei'; }).forEach(function (q) {
          var par = recall.filter(function (x) { return x.id === q.par; })[0];
          eq(!!par, true, id + '/' + q.id + ' tem par');
          var contrasta = estados.some(function (st) {
            var a = L.engine.run(m, st), b = L.engine.run(m, st, { leitura: 'lei' });
            if (a.invalid || b.invalid || b.divs.indexOf(q.div) < 0) return false;
            if (q.when !== undefined && !L.dsl.ev(q.when, b.env)) return false;
            if (par.when !== undefined && !L.dsl.ev(par.when, a.env)) return false;
            if (par.div !== undefined && b.divs.indexOf(par.div) < 0) return false;
            return String(L.dsl.ev(q.correct, b.env)) !== String(L.dsl.ev(par.correct, a.env));
          });
          eq(contrasta, true, id + '/' + q.id + ' contrasta com ' + q.par);
          porDiv[q.div] = 1;
        });
      });
      eq(Object.keys(porDiv).sort(), Object.keys(L.divergencias).sort(), 'todas as divergências têm pergunta de contraste');
    });
    t('Contraste', 'Concurso · teto, continuidade específica e limite individual', function () {
      var m = L.registry.get('penal.concurso');
      function conferir(s, ids) {
        var apl = L.engine.run(m, s), lei = L.engine.run(m, s, { leitura: 'lei' });
        eq(lei.divs, ids);
        eq(L.contraste(m, apl, lei).res.map(function (x) { return x.id; }),
          ids.map(function (id) { return id === 'con-suspensao' ? 'sursis' : 'penaFinal'; }));
      }
      conferir({ especie: 'formal_proprio', nCrimes: 2, penaGrave: 60, penaDemais: 6 }, ['con-suspensao']);
      conferir({ especie: 'formal_proprio', nCrimes: 2, penaGrave: 60, penaDemais: 10, penaMinima: 13 }, []);
      conferir({ especie: 'continuado', especifico: true }, ['con-suspensao']);
      conferir({ especie: 'continuado', nCrimes: 7, penaMinima: 10 }, ['con-continuidade', 'con-suspensao']);
      conferir({ especie: 'formal_improprio', penaMinima: 13 }, []);
      conferir({ especie: 'formal_proprio', penaMinima: 13 }, ['con-formal']);
    });
    t('Contraste', 'recordação: respostas das duas leituras nos casos de referência', function () {
      function resp(modId, qid, st) {
        var m = L.registry.get(modId), q = m.recall.filter(function (x) { return x.id === qid; })[0];
        var r = L.engine.run(m, st, q.leitura === 'lei' ? { leitura: 'lei' } : undefined);
        return String(L.dsl.ev(q.correct, r.env));
      }
      var casos = [
        ['ca.controle', { legitimado: 'confederacao', pertinencia: 'ausente' }, 'q-pert-lei', 'sim', 'q-pert', 'nao'],
        ['ca.controle', { momento: 'anterior_cf88' }, 'q-ant-lei', 'sim', 'q-ant', 'nao'],
        ['ca.controle', { ato: 'lei_estadual', legitimado: 'pgr', momento: 'revogada', revogacao: 'integral' }, 'q-prej-lei', 'lacuna', 'q-prej', 'sim'],
        ['ca.pad', { instaurado: false, cienciaChefia: true, dataChefia: '2018-08-10' }, 'q-ciencia-lei', 'aberto', 'q-ciencia', 'competente'],
        ['ca.pad', {}, 'q-interrupcao-lei', 'interrompido', 'q-interrupcao', 'integral'],
        ['penal.concurso', {}, 'q-formal-lei', 'faixa', 'q-formal', 'valor'],
        ['penal.concurso', { especie: 'continuado' }, 'q-cont-lei', 'faixa', 'q-cont', 'valor'],
        ['penal.concurso', { especie: 'material', nCrimes: 2, penaMinima: 8 }, 'q-limite-lei', 'aberto', 'q-limite', 'nao'],
        ['pc.recursos', { decisao: 'int_fora_rol', inutilidade: true }, 'q-rec-lei', 'preliminar', 'q-rec', 'agravo'],
        ['pc.tutelas', { reacao: 'contestacao' }, 'q-estab-lei', 'sim', 'q-estab', 'nao'],
        ['civil.prescricao', { pretensao: 'contratual' }, 'q-pciv-lei', '3', 'q-pciv', '10'],
        ['civil.invalidade', { defeito: 'fraude' }, 'q-efeito-lei', 'acervo', 'q-efeito', 'relativa'],
        ['civil.invalidade', { defeito: 'fraude', casoFraude: 'registro' }, 'q-marco-lei', 'celebracao', 'q-marco', 'registro'],
        ['civil.testamentaria', { forma: 'particular', testemunhas: 2 }, 'q-val-lei', 'nao', 'q-val', 'depende'],
        ['civil.sucessaogeral', { indigno: true, infracional: true }, 'q-indig-lei', 'nao', 'q-indig', 'sim'],
        ['civil.inventario', { testamento: 'sim' }, 'q-via-lei-test', 'nao', 'q-via', 'sim'],
        ['civil.inventario', { consenso: false, ordem: 'fundada' }, 'q-ordem-lei', 'nao', 'q-ordem', 'sim'],
        ['civil.inventario', { consenso: false, ataque: 'preterido' }, 'q-ataque-lei', 'rescisoria', 'q-ataque', 'peticao'],
        ['civil.inventario', { incapaz: true }, 'q-via-lei-inc', 'nao', 'q-via', 'sim'],
        ['civil.sucessoes', { filhos: 2, pctPart: 50 }, 'q-base-lei', 'aberta', 'q-base', 'part'],
        ['civil.sucessoes', { regime: 'separacao_obrigatoria', causaObrig: 'maior70', afastadaVontade: true }, 'q-conc-lei', 'Não concorre', 'q-conc', 'Concorre'],
        ['civil.sucessoes', { vinculo: 'companheiro' }, 'q-1790-lei', 'onerosos', 'q-1790-hoje', 'conjuge'],
        ['civil.sucessoes', { vinculo: 'companheiro', filhos: 0, pais: 1 }, 'q-1790-lei', 'terco', 'q-1790-hoje', 'conjuge']
      ];
      casos.forEach(function (c) { eq([resp(c[0], c[2], c[1]), resp(c[0], c[4], c[1])], [c[3], c[5]], c[0] + ' ' + JSON.stringify(c[1])); });
    });
    t('Sucessões', 'habitação indica a fonte própria de cada vínculo', function () {
      var m = L.registry.get('civil.sucessoes');
      function bases(vinculo) {
        return L.engine.run(m, { vinculo: vinculo }).msgs.filter(function (x) { return x.rule === 'm-hab'; }).map(function (x) { return x.b; });
      }
      eq(bases('casado'), [['cc1831']]);
      eq(bases('companheiro'), [['l9278-7']]);
      eq(bases('solteiro'), []);
    });
    t('Contraste', 'PCIV-1 mantém o caso e recalcula os marcos nas duas leituras', function () {
      var m = L.registry.get('civil.prescricao');
      function simular(pretensao, leitura) {
        return L.engine.run(m, { pretensao: pretensao, dataInicio: '2022-03-10', referencia: '2026-12-12' }, { leitura: leitura });
      }
      var a = simular('contratual', 'aplicacao'), l = simular('contratual', 'lei');
      eq([a.env.tlBars[0].last, l.env.tlBars[0].last], ['2032-03-10', '2025-03-10']);
      eq(l.msgs.filter(function (x) { return x.rule === 'pz-contratual'; })[0].b, ['cc206-3-v']);
      ['divida', 'extracontratual', 'geral'].forEach(function (tipo) { eq(simular(tipo, 'lei').divs, [], tipo); });
    });
    t('Contraste', 'Controle e PAD isolam o resultado e ignoram valores ocultos', function () {
      function conferir(mod, estado, divergencia, resultados) {
        var m = L.registry.get('ca.' + mod);
        var a = L.engine.run(m, estado, { strict: true }), b = L.engine.run(m, estado, { strict: true, leitura: 'lei' });
        var contraste = L.contraste(m, a, b);
        eq(contraste.ok, true);
        eq(b.divs, divergencia ? [divergencia] : []);
        eq(contraste.res.map(function (r) { return r.id; }).sort(), resultados || []);
      }
      conferir('controle', { legitimado: 'confederacao', pertinencia: 'ausente' }, 'ctl-pertinencia', ['situ']);
      conferir('controle', { momento: 'anterior_cf88', pertinencia: 'ausente' }, 'ctl-recepcao', ['adi']);
      var revogada = { ato: 'lei_estadual', legitimado: 'pgr', momento: 'revogada', revogacao: 'integral' };
      conferir('controle', revogada, 'ctl-revogacao', ['situ']);
      ['universal', 'especial', 'confederacao', 'nenhum'].forEach(function (legitimado) {
        conferir('controle', Object.assign({}, revogada, { legitimado: legitimado }));
      });
      conferir('controle', Object.assign({}, revogada, { ato: 'lei_federal' }));
      conferir('controle', Object.assign({}, revogada, { parametro: 'ce' }));
      conferir('controle', Object.assign({}, revogada, { revogacao: 'ressalva' }));
      conferir('controle', { momento: 'revogada' });
      conferir('controle', { momento: 'anterior_cf88', ato: 'lei_municipal' });
      conferir('controle', { momento: 'anterior_cf88', ato: 'lei_estadual', parametro: 'ce' });
      conferir('controle', { via: 'difusa', momento: 'revogada', revogacao: 'integral' });
      conferir('pad', { instaurado: false, cienciaChefia: true, dataChefia: '2019-02-09' }, 'pad-ciencia', ['inicio', 'limite', 'situ']);
      conferir('pad', { instaurado: false, cienciaChefia: true, dataChefia: '2019-02-10' });
      conferir('pad', { cienciaChefia: true, dataChefia: '2019-02-09' }, 'pad-interrupcao', ['limite', 'ret', 'situ']);
      conferir('pad', { crime: true });
      conferir('pad', { decidido: true });
      conferir('pad', { penalidade: 'advertencia', dataInstauracao: '2019-09-01' });
    });
    t('Contraste', 'índice global de divergências', function () {
      eq(Object.keys(L.divergencias).sort().map(function (k) { return k + '@' + L.divergencias[k].modulo; }),
        ['caut-iniciativa@pp.cautelares', 'caut-pedido@pp.cautelares', 'caut-revisao@pp.cautelares', 'con-continuidade@penal.concurso', 'con-formal@penal.concurso', 'con-suspensao@penal.concurso', 'ctl-pertinencia@ca.controle', 'ctl-recepcao@ca.controle', 'ctl-revogacao@ca.controle', 'ger-ato-infracional@civil.sucessaogeral', 'inv-incapaz-escritura@civil.inventario', 'inv-ordem-fundada@civil.inventario', 'inv-preterido-julgada@civil.inventario', 'inv-testamento-escritura@civil.inventario', 'pad-ciencia@ca.pad', 'pad-interrupcao@ca.pad', 'pauliana-efeitos@civil.invalidade', 'pauliana-registro@civil.invalidade', 'pciv-reparacao-contratual@civil.prescricao', 'rec-agravo-urgente@pc.recursos', 'suc-companheiro-1790@civil.sucessoes', 'suc-maior70-1641@civil.sucessoes', 'suc-parcial-base@civil.sucessoes', 'test-testemunhas-minimo@civil.testamentaria', 'tut-contestacao@pc.tutelas'], 'divergências do piloto (C4) e da expansão (C5)');
      var idx = L.indexarDivergencias(divMod(), {});
      eq([idx['fx-escritura'].modulo, idx['fx-escritura'].situacao], ['teste.contraste', 'ampliacao']);
      throws(function () { L.indexarDivergencias(divMod(), idx); }, undefined, /Divergência duplicada/);
    });
  })();

  /* ---------- linhas do tempo normativas (L1) ---------- */
  (function () {
    var LN = L.linhas;
    function ctx() {
      return { normas: L.normas, modulos: L.registry.order, divergencias: Object.keys(L.divergencias) };
    }
    function base() {
      return { id: 'x', modulo: 'civil.sucessoes', marco: 'abertura', pergunta: 'p', faixas: [
        { de: '2003-01-11', ate: '2017-05-09', k: 'lei', rot: 'a', normas: ['cc1790'] },
        { de: '2017-05-10', ate: null, k: 'juris', rot: 'b', normas: ['stf-t809'],
          mod: { marco: 'partilha', ate: '2018-01-01', k: 'lei', rot: 'c', normas: ['cc1790'] } }] };
    }
    function erros(alterar) { var l = base(); alterar(l); return LN.validar(l, ctx()).join(' | '); }
    t('Linhas', 'todas as linhas cadastradas cumprem o contrato', function () {
      eq(LN.dados.length > 0, true, 'há linhas');
      LN.dados.forEach(function (l) { eq(LN.validar(l, ctx()), [], l.id); });
      var ids = LN.dados.map(function (l) { return l.id; });
      eq(ids.filter(function (id, i) { return ids.indexOf(id) !== i; }), [], 'ids únicos');
      eq(LN.dados.every(function (l) { return l.curadoria === 'pendente'; }), true, 'curadoria pendente até a revisão humana');
    });
    t('Linhas', 'validador recusa lacuna, sobreposição, marco fora da lista e fonte inexistente', function () {
      eq(LN.validar(base(), ctx()), [], 'base válida');
      eq(/lacuna/.test(erros(function (l) { l.faixas[1].de = '2017-05-11'; })), true, 'lacuna');
      eq(/lacuna/.test(erros(function (l) { l.faixas[1].de = '2017-05-09'; })), true, 'sobreposição');
      eq(/lista fechada/.test(erros(function (l) { l.marco = 'morte'; })), true, 'marco');
      eq(/inexistente nao-existe/.test(erros(function (l) { l.faixas[0].normas = ['nao-existe']; })), true, 'norma');
      eq(/sem fonte/.test(erros(function (l) { l.faixas[0].normas = []; })), true, 'faixa sem fonte');
      eq(erros(function (l) { l.faixas[0] = { de: '2003-01-11', ate: '2017-05-09', k: 'fora', rot: 'fora' }; }), '', 'fora dispensa fonte');
      eq(/aberta/.test(erros(function (l) { l.faixas[1].ate = '2020-01-01'; })), true, 'última faixa aberta');
      eq(/início inválido/.test(erros(function (l) { l.faixas[0].de = '2003-02-30'; })), true, 'data impossível');
      eq(/contraste inexistente/.test(erros(function (l) { l.contraste = ['S-9']; })), true, 'contraste');
      eq(/módulo inexistente/.test(erros(function (l) { l.modulo = 'civil.nada'; })), true, 'módulo');
      eq(/repete o marco/.test(erros(function (l) { l.faixas[1].mod.marco = 'abertura'; })), true, 'modulação repete o marco');
      eq(/modulação sem fonte/.test(erros(function (l) { l.faixas[1].mod.normas = []; })), true, 'modulação sem fonte');
    });
    t('Linhas', 'resolver: faixas, bordas, recorte e data futura', function () {
      var l = base();
      eq(LN.resolver(l, { abertura: '2017-05-09' }).rot, 'a', 'último dia da faixa');
      eq(LN.resolver(l, { abertura: '2017-05-10' }).rot, 'b', 'primeiro dia da seguinte');
      var fora = LN.resolver(l, { abertura: '1990-01-01' });
      eq([fora.k, fora.faixa, /não significa ausência de regra/.test(fora.avisos[0])], ['fora', null, true]);
      eq(LN.resolver(l, {}).k, 'sem-data');
      eq(/Data futura/.test(LN.resolver(l, { abertura: '2030-01-01' }, '2026-12-13').avisos.join()), true);
    });
    t('Linhas', 'resolver: modulação pelo segundo marco', function () {
      var l = base();
      eq([LN.resolver(l, { abertura: '2017-06-01' }).modulada, LN.resolver(l, { abertura: '2017-06-01' }).rot], [false, 'b'], 'sem segunda data');
      var m = LN.resolver(l, { abertura: '2017-06-01', partilha: '2018-01-01' });
      eq([m.modulada, m.k, m.rot, m.normas], [true, 'lei', 'c', ['cc1790']], 'partilha no corte');
      eq(LN.resolver(l, { abertura: '2017-06-01', partilha: '2018-01-02' }).modulada, false, 'partilha depois do corte');
      var inv = LN.resolver(l, { abertura: '2017-06-01', partilha: '2017-01-01' });
      eq([inv.modulada, /não pode ser anterior/.test(inv.avisos.join())], [false, true], 'partilha anterior à abertura');
    });
    t('Linhas', 'conferência herdada das normas, sem estado próprio', function () {
      eq(LN.conferencia(['stf-t809', 'stf-t498'], L.normas), 'conferida');
      eq(LN.conferencia(['stf-t809', 'stj-ce304'], L.normas), 'pendente');
      eq(LN.dados.some(function (l) { return 'st' in l || (l.faixas || []).some(function (f) { return 'st' in f; }); }), false, 'linha não declara conferência');
    });
    t('Linhas', 'Sucessão legítima: marcos e correções do piloto (P-1 a P-5)', function () {
      function r(id, datas) { return LN.resolver(LN.dados.filter(function (l) { return l.id === id; })[0], datas, '2026-12-13'); }
      eq(LN.porModulo('civil.sucessoes').length, 7);
      eq(LN.marcosDe(LN.porModulo('civil.sucessoes')), ['celebracao', 'abertura', 'julgamento', 'partilha']);
      /* P-1: casamento de 2008 lê a regra dos 60 anos, qualquer que seja a abertura. */
      eq(r('suc-idade-separacao', { celebracao: '2008-06-14', abertura: '2020-03-02' }).rot, 'Pessoa maior de 60 anos');
      /* P-2: a Lei 12.344/2010 vigora desde 10/12/2010. */
      eq([r('suc-idade-separacao', { celebracao: '2010-12-09' }).rot, r('suc-idade-separacao', { celebracao: '2010-12-10' }).rot], ['Pessoa maior de 60 anos', 'Pessoa maior de 70 anos']);
      /* P-3: o Tema 1.236 é pergunta própria, lida na celebração. */
      eq([r('suc-separacao-afastavel', { celebracao: '2024-01-31' }).k, r('suc-separacao-afastavel', { celebracao: '2024-02-01' }).k], ['lei', 'juris']);
      /* P-4 e P-5: companheiro lê a abertura e a modulação lê a partilha. */
      eq(r('suc-companheiro', { abertura: '2002-05-01' }).normas, ['l8971-2', 'l9278-7']);
      eq(r('suc-companheiro', { abertura: '2010-05-01', partilha: '2016-08-01' }).normas, ['cc1790', 'stf-t809']);
      eq(r('suc-companheiro', { abertura: '2010-05-01', partilha: '2017-05-10' }).modulada, false);
      eq(r('suc-companheiro', { abertura: '1990-05-01' }).k, 'fora');
      eq(r('suc-lei-vocacao', { abertura: '2003-01-10' }).rot, 'CC/1916');
      eq([r('suc-sep-convencional', { julgamento: '2012-01-01' }).k, r('suc-sep-convencional', { julgamento: '2015-04-22' }).normas[0], r('suc-sep-convencional', { julgamento: '2015-04-21' }).normas[0]], ['sup', 'stj-resp1382170', 'stj-resp1472945']);
    });
    t('Linhas', 'Inventário: lavratura como marco, norma administrativa e vigências da Lei 11.441 e das Resoluções 571 e 695', function () {
      function r(id, ato) { return LN.resolver(LN.dados.filter(function (l) { return l.id === id; })[0], { ato: ato }, '2026-12-14'); }
      eq(LN.porModulo('civil.inventario').map(function (l) { return l.id; }), ['inv-escritura', 'inv-testamento', 'inv-incapaz', 'inv-itcmd']);
      eq(LN.marcosDe(LN.porModulo('civil.inventario')), ['ato']);
      eq([r('inv-escritura', '2007-01-04').k, r('inv-escritura', '2007-01-05').normas], ['fora', ['lei11441']], 'Lei 11.441 vigora desde o DOU de 5/1/2007');
      eq(r('inv-escritura', '2016-03-18').normas, ['cpc610']);
      eq([r('inv-testamento', '2019-10-14').k, r('inv-testamento', '2019-10-15').k, r('inv-testamento', '2024-08-30').k], ['lei', 'juris', 'adm']);
      eq([r('inv-incapaz', '2024-08-29').k, r('inv-incapaz', '2024-08-30').k], ['lei', 'controv'], 'Res. 571 vigora desde 30/8/2024');
      eq([r('inv-itcmd', '2026-08-27').normas, r('inv-itcmd', '2026-08-28').normas], [['cnj-res35-15-orig'], ['cnj-res35-15', 'cnj-res695']], 'Res. 695 vigora desde 28/8/2026');
      eq(LN.ESTADOS.adm, 'Norma administrativa');
    });
    t('Linhas', 'Prescrição civil: corte do art. 2.028 igual ao do laboratório e Lei 14.010 como intervalo', function () {
      function l(id) { return LN.dados.filter(function (x) { return x.id === id; })[0]; }
      var c = l('pciv-cc2028'), iv = l('pciv-rjet');
      /* As faixas reproduzem o corte de L.cc2028 para 20 anos (CC/1916) e 3 anos (CC/2002). */
      ['1983-01-11', '1993-01-10', '1993-01-11', '2003-01-10', '2003-01-11'].forEach(function (d) {
        var regra = L.cc2028.aplicar(d, { y: 3 }, 20).regra, f = LN.resolver(c, { fato: d }).faixa;
        eq(f === c.faixas[0] ? 'antigo' : f === c.faixas[1] ? 'novo' : '', regra, d);
      });
      eq(LN.resolver(c, { fato: '1983-01-10' }).k, 'fora');
      function r(fato, ato) { return LN.resolver(iv, { fato: fato, ato: ato }); }
      eq([r('2019-03-10', '2024-01-01').dias, /suspenso de 12\/06\/2020 a 30\/10\/2020/.test(r('2019-03-10', '2024-01-01').rot)], [141, true], 'curso inteiro');
      eq(r('2020-10-29', '2024-01-01').dias, 1, 'nasce dentro do período: mesmo saldo do laboratório');
      eq(/impedido/.test(r('2020-10-29', '2024-01-01').rot), true);
      eq(r('2019-03-10', '2020-07-01').dias, 20, 'ajuizamento dentro do período');
      eq([r('2020-11-01', '2024-01-01').dias, /começou depois/.test(r('2020-11-01', '2024-01-01').rot)], [0, true]);
      eq([r('2018-01-01', '2020-06-11').dias, /terminou antes/.test(r('2018-01-01', '2020-06-11').rot)], [0, true]);
      eq(r('2021-01-01', '2020-01-01').k, 'sem-data', 'fim antes do início');
      eq(/ainda corria/.test(r('2019-03-10', '2024-01-01').avisos.join()), true);
      eq(LN.marcosDe(LN.porModulo('civil.prescricao')), ['fato', 'ato', 'julgamento']);
      var ruim = JSON.parse(JSON.stringify(iv)); ruim.fim = 'fato'; ruim.intervalo.normas = [];
      eq(LN.validar(ruim, ctx()).join(' | ').match(/repete o inicial|intervalo sem fonte/g).length, 2);
      eq(LN.resolver(l('pciv-contratual'), { julgamento: '2019-05-15' }).normas[0], 'stj-eresp1281594');
    });
    t('Linhas', 'Recursos e Tutelas: Enunciados 2 e 3, modulação do Tema 988 igual à do laboratório e estabilização sem desfecho', function () {
      function l(id) { return LN.dados.filter(function (x) { return x.id === id; })[0]; }
      function r(id, datas) { return LN.resolver(l(id), datas, '2026-12-14'); }
      eq(LN.porModulo('pc.recursos').map(function (x) { return x.id; }), ['rec-codigo', 'rec-agravo-fora-rol']);
      eq([r('rec-codigo', { ato: '2016-03-17' }).normas, r('rec-codigo', { ato: '2016-03-18' }).normas], [['stj-ea2'], ['stj-ea3']], 'corte dos Enunciados administrativos');
      eq(r('rec-codigo', { ato: '2015-03-16' }).k, 'fora');
      /* A faixa do Tema 988 começa no dia seguinte ao último em que o laboratório marca o caso como histórico. */
      var mod = L.registry.get('pc.recursos');
      ['2018-12-19', '2018-12-20'].forEach(function (d) {
        var h = L.engine.run(mod, { decisao: 'int_fora_rol', inutilidade: true, dataIntimacao: '2019-01-10', marco988: 'historico', dataProlacao: d }).env.historico;
        eq(r('rec-agravo-fora-rol', { ato: d }).k, h ? 'lei' : 'juris', d);
      });
      eq(LN.marcosDe(LN.porModulo('pc.tutelas')), ['julgamento']);
      eq([r('tut-estabilizacao', { julgamento: '2018-12-03' }).k, r('tut-estabilizacao', { julgamento: '2018-12-04' }).k, r('tut-estabilizacao', { julgamento: '2019-10-03' }).k], ['lei', 'juris', 'controv']);
      eq(LN.conferencia(r('tut-estabilizacao', { julgamento: '2026-12-14' }).normas, L.normas), 'pendente', 'Corte Especial sem desfecho conferido');
    });
    t('Linhas', 'Prisão preventiva: vigências das Leis 12.403 e 13.964, conversão do flagrante e revisão nonagesimal', function () {
      function l(id) { return LN.dados.filter(function (x) { return x.id === id; })[0]; }
      function r(id, datas) { return LN.resolver(l(id), datas, '2026-12-14'); }
      eq(LN.porModulo('pp.cautelares').map(function (x) { return x.id; }), ['prev-oficio', 'prev-conversao', 'prev-revisao']);
      eq(LN.marcosDe(LN.porModulo('pp.cautelares')), ['ato', 'julgamento']);
      /* LC 95/1998, art. 8º, § 1º: DOU 5/5/2011 + 60 dias → 4/7/2011; DOU 24/12/2019 + 30 dias → 23/1/2020. */
      eq([r('prev-oficio', { ato: '2011-07-03' }).normas[0], r('prev-oficio', { ato: '2011-07-04' }).normas[0]], ['cpp311-5349', 'cpp311-12403']);
      eq([r('prev-oficio', { ato: '2020-01-22' }).normas[0], r('prev-oficio', { ato: '2020-01-23' }).normas[0]], ['cpp311-12403', 'cpp311']);
      eq(r('prev-conversao', { ato: '2011-07-03' }).k, 'fora');
      eq(['2020-01-23', '2021-02-24', '2024-12-11'].map(function (d) { return r('prev-conversao', { ato: d }).k; }), ['controv', 'juris', 'juris']);
      eq(r('prev-conversao', { ato: '2025-01-10' }).normas[0], 'stj-sum676');
      eq([r('prev-revisao', { julgamento: '2022-03-07' }).k, r('prev-revisao', { julgamento: '2022-03-08' }).normas[0]], ['lei', 'stf-adi6581']);
    });
    t('Linhas', 'Prescrição penal: Lei 12.234 pelo fato, Lei 15.160 pelo fato e HC 176.473 pelo exame', function () {
      function l(id) { return LN.dados.filter(function (x) { return x.id === id; })[0]; }
      function r(id, datas) { return LN.resolver(l(id), datas, '2026-12-16'); }
      eq(LN.porModulo('penal.prescricao').map(function (x) { return x.id; }), ['pres-retroativa', 'pres-prazo-minimo', 'pres-reducao-etaria', 'pres-acordao']);
      eq(LN.marcosDe(LN.porModulo('penal.prescricao')), ['fato', 'julgamento']);
      /* DOU de 6/5/2010, vigência na publicação: mesmo corte do laboratório de dosimetria (dataFato < 2010-05-06). */
      eq([r('pres-retroativa', { fato: '2010-05-05' }).normas[0], r('pres-retroativa', { fato: '2010-05-06' }).normas[0]], ['cp110-2-7209', 'cp110']);
      eq([r('pres-prazo-minimo', { fato: '2010-05-05' }).rot, r('pres-prazo-minimo', { fato: '2010-05-06' }).rot], ['Dois anos', 'Três anos']);
      /* Mesmo corte do laboratório: fatoPos15160 = dataFato >= 2025-07-04. */
      eq([r('pres-reducao-etaria', { fato: '2025-07-03' }).normas[1], r('pres-reducao-etaria', { fato: '2025-07-04' }).normas[1]], ['cf5-xl', 'lei15160']);
      eq(r('pres-acordao', { julgamento: '2007-11-29' }).k, 'fora');
      eq([r('pres-acordao', { julgamento: '2020-04-26' }).k, r('pres-acordao', { julgamento: '2020-04-27' }).k], ['controv', 'juris']);
      ['pres-retroativa', 'pres-prazo-minimo', 'pres-reducao-etaria', 'pres-acordao'].forEach(function (id) { eq(LN.validar(l(id), { normas: L.normas }), [], id); });
    });
  })();
  L.unitSuite = function () {
    var out = [];
    T.forEach(function (x) { try { x.fn(); out.push({ g: x.g, n: x.n, ok: true }); } catch (e) { out.push({ g: x.g, n: x.n, ok: false, err: e.message }); } });
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
