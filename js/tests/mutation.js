/* LUME Lab — teste de mutação.
   Pergunta: se alguém alterar uma regra ou um cálculo por engano, os casos de teste percebem?
   1) Mutantes de configuração: troca de comparador (gt↔ge, lt↔le, eq↔ne), and↔or, retirada de 'not',
      deslocamento de limiares numéricos e de valores de tabelas 'map', inversão de ramos de 'if';
      nas regras com leitura literal (lei), também a retirada da substituição e mutações das expressões de lei.
   2) Mutantes de cálculo: alterações textuais pontuais no código de js/domain/calc.js (fronteiras, frações, prazos).
   Um mutante é "detectado" quando ao menos um caso de teste do módulo falha ou lança erro.
   Sobreviventes não são necessariamente defeitos: podem ser equivalentes ou apontar caso de teste faltante. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util;
  var SWAP = { gt: 'ge', ge: 'gt', lt: 'le', le: 'lt', eq: 'ne', ne: 'eq', and: 'or', or: 'and' };

  function clone(x) { return x === undefined ? x : JSON.parse(JSON.stringify(x)); }
  /* Gera mutações de uma expressão: lista de {desc, expr} com uma única alteração cada. */
  function mutateExpr(x, path) {
    var out = [];
    if (typeof x === 'number') { out.push({ desc: path + ': ' + x + '→' + (x + 1), expr: x + 1 }); if (x !== 0) out.push({ desc: path + ': ' + x + '→' + (x - 1), expr: x - 1 }); return out; }
    if (!Array.isArray(x)) return out;
    var op = x[0];
    if (op === 'lit') return out;
    if (SWAP[op] && x.length === 3 || (op === 'and' || op === 'or')) { var y = clone(x); y[0] = SWAP[op]; out.push({ desc: path + ': ' + op + '→' + SWAP[op], expr: y }); }
    if (op === 'not') out.push({ desc: path + ': remove not', expr: clone(x[1]) });
    if (op === 'if' && x.length === 4) { var z = clone(x); z[2] = clone(x[3]); z[3] = clone(x[2]); out.push({ desc: path + ': inverte ramos do if', expr: z }); }
    if (op === 'map') {
      var tab = x[2], keys = Object.keys(tab);
      keys.forEach(function (k) {
        var v = tab[k], alt;
        if (typeof v === 'number') alt = v === 0 ? 1 : v * 1.5;
        else { var others = keys.map(function (q) { return tab[q]; }).filter(function (w) { return JSON.stringify(w) !== JSON.stringify(v) && typeof w === typeof v; }); if (!others.length) return; alt = others[0]; }
        var m = clone(x); m[2][k] = alt; out.push({ desc: path + ': map[' + k + '] ' + JSON.stringify(v) + '→' + JSON.stringify(alt), expr: m });
      });
      mutateExpr(x[1], path + '.chave').forEach(function (s) { var m = clone(x); m[1] = s.expr; out.push({ desc: s.desc, expr: m }); });
      return out;
    }
    if (op === 'step') return out;
    for (var i = 1; i < x.length; i++) {
      if (op === 'sumf' || op === 'count') { if (i > 1) break; }
      mutateExpr(x[i], path + '[' + i + ']').forEach(function (s) { var m = clone(x); m[i] = s.expr; out.push({ desc: s.desc, expr: m }); });
    }
    return out;
  }
  /* Mutantes de um módulo, aplicados às regras (when e set). */
  function moduleMutants(mod) {
    var list = [];
    (mod.rules || []).forEach(function (r, ri) {
      if (r.when !== undefined) mutateExpr(r.when, r.id + '.when').forEach(function (s) { list.push({ desc: s.desc, apply: function (m) { m.rules[ri].when = s.expr; } }); });
      if (r.set) Object.keys(r.set).forEach(function (k) { mutateExpr(r.set[k], r.id + '.set.' + k).forEach(function (s) { list.push({ desc: s.desc, apply: function (m) { m.rules[ri].set[k] = s.expr; } }); }); });
      /* contraste: retirar a leitura literal precisa ser percebido pelos casos com tests[].lei */
      if (r.lei) {
        list.push({ desc: r.id + ': remove a leitura literal (lei)', apply: function (m) { delete m.rules[ri].lei; } });
        Object.keys(r.lei).forEach(function (k) { if (r.lei[k] !== null) mutateExpr(r.lei[k], r.id + '.lei.' + k).forEach(function (s) { list.push({ desc: s.desc, apply: function (m) { m.rules[ri].lei[k] = s.expr; } }); }); });
      }
    });
    return list;
  }
  /* Mutantes do código das calculadoras: [descrição, trecho original, trecho alterado]. Cada trecho deve ocorrer uma vez. */
  var CALC = [
    ['art. 109: fronteira de 12 anos incluída no prazo de 20', 'p > 12 ? 20', 'p >= 12 ? 20'],
    ['art. 109: pena de exatamente 1 ano vai para 3 anos', 'p >= 1 ? 4 : 3', 'p > 1 ? 4 : 3'],
    ['CP, art. 10: dia do começo deixa de ser incluído', "a.mode === 'penal' ? U.addDays(end, -1) : end", 'end'],
    ['art. 115: redução etária ignora a Lei 15.160/2025', 'half = etaria && !e.reducaoVedada', 'half = etaria'],
    ['art. 115: maior de 70 reduz antes da sentença', '(e.maior70 && ph >= 2)', '(e.maior70)'],
    ['CPP, art. 366: suspensão sem o limite da Súm. 415', 'pause = Math.min(over, cap)', 'pause = over'],
    ['art. 110, §1º: pena concreta usada antes da sentença', 'useCon = !!(e.transitoAcusacao && ph >= 2)', 'useCon = !!(e.transitoAcusacao && ph >= 1)'],
    ['CC, art. 207/208: suspensão passa a valer na decadência', "admiteSusp = e.suspensao && (!dec || e.causaSusp === 'incapaz')", 'admiteSusp = e.suspensao'],
    ['CC, art. 207: interrupção passa a valer na decadência', 'efInt = !dec && e.interrompe && !intAntes', 'efInt = e.interrompe && !intAntes'],
    ['Súm. 635: interrupção de 141 dias', 'fim140 = U.addDays(e.dataInstauracao, 140)', 'fim140 = U.addDays(e.dataInstauracao, 141)'],
    ['Súm. 635: decisão no 140º dia tratada como fora', 'if (!dec || ate > fim140)', 'if (!dec || ate >= fim140)'],
    ['CPC, art. 219: sábado contado como dia útil', "if (d === 0 || d === 6) return 'fds'", "if (d === 0) return 'fds'"],
    ['CPC, art. 220: recesso começa em 21/12', "md >= '12-20'", "md >= '12-21'"],
    ['CPC, art. 220: recesso termina em 19/01', "md <= '01-20'", "md < '01-20'"],
    ['CC, art. 1.841: bilateral herda o mesmo que unilateral', "2 / tot, 'col'", "1 / tot, 'col'"],
    ['CC, art. 1.837: um terço também com um só genitor', 'e.pais === 2 ? 1 / 3 : 1 / 2', 'e.pais >= 1 ? 1 / 3 : 1 / 2'],
    ['CC, art. 1.832: reserva de um quinto', 'var quota = e.reserva ? 0.25', 'var quota = e.reserva ? 0.2'],
    ['Comunhão parcial: quota sobre o total, e não só sobre particulares', "cs = e.regimeEf === 'comunhao_parcial' ? quota * e.pctPart / 100 : quota", 'cs = quota'],
    ['CC, art. 1.836, §2º: linhas sem divisão por metade', 'ls = rest / lines', 'ls = rest']
  ];

  function killedBy(mod) {
    try { return L.runCases(mod).some(function (c) { return !c.ok; }); } catch (e) { return true; /* exceção também denuncia o mutante */ }
  }
  function killedByRef(mod) { var c = L.compararReferencia ? L.compararReferencia(mod) : { diffs: [] }; return c.diffs.length > 0; }
  function unitFails() { return L.unitSuite ? L.unitSuite().some(function (x) { return !x.ok; }) : false; }
  L.mutationRun = function (o) {
    o = o || {};
    var mods = L.registry.order.filter(function (id) { return !o.only || id === o.only; }).map(function (id) { return L.registry.get(id); });
    var total = 0, killed = 0, killedRef = 0, porModulo = [];
    mods.forEach(function (orig) {
      var ms = moduleMutants(orig), cap = o.cap || 400, rnd = U.seed(11);
      if (ms.length > cap) { ms = ms.map(function (m) { return { m: m, k: rnd() }; }).sort(function (a, b) { return a.k - b.k; }).slice(0, cap).map(function (x) { return x.m; }); }
      var k = 0, kr = 0, vivos = [], vivosRef = [];
      ms.forEach(function (mu) {
        var m = clone(orig); mu.apply(m);
        var byCase = killedBy(m), byRef = byCase || killedByRef(m);
        if (byCase) k++; else vivos.push(mu.desc);
        if (byRef) kr++; else vivosRef.push(mu.desc);
      });
      total += ms.length; killed += k; killedRef += kr;
      porModulo.push({ id: orig.id, total: ms.length, killed: k, killedRef: kr, vivos: vivos, vivosRef: vivosRef });
    });
    var calc = { total: 0, killed: 0, vivos: [], indisponivel: !o.calcSource };
    if (o.calcSource && !o.only) {
      var src = o.calcSource;
      CALC.forEach(function (c) {
        var n = src.split(c[1]).length - 1;
        if (n !== 1) { calc.vivos.push('(mutante inválido: trecho encontrado ' + n + ' vez(es)) ' + c[0]); return; }
        calc.total++;
        var dead = false;
        try {
          (new Function(src.replace(c[1], c[2])))();
          dead = mods.some(killedBy) || unitFails();
        } catch (e) { dead = true; }
        finally { (new Function(src))(); }
        if (dead) calc.killed++; else calc.vivos.push(c[0]);
      });
      total += calc.total; killed += calc.killed; killedRef += calc.killed;
    }
    return { total: total, killed: killed, killedRef: killedRef, porModulo: porModulo, calc: calc };
  };
  L.mutationCalcList = CALC;
  L.mutantesDoModulo = moduleMutants;
  L.mutanteDetectado = killedBy;
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- Regressão de referência ----------
   Fotografia do comportamento atual (regras disparadas e resultados) em cenários fixos: os casos de teste de cada módulo
   e uma amostra determinística da varredura. Serve para detectar QUALQUER mudança de comportamento; não atesta correção
   jurídica. Atualize com: node js/tests/run.js --gerar-referencia (depois de revisar a mudança). */
(function (G) {
  'use strict';
  var L = G.LUME;
  function scenarios(mod) {
    var out = (mod.tests || []).filter(function (t) { return !t.invalid; }).map(function (t) { return t.s || {}; });
    return out.concat(L.enumerate(mod, 40).states);
  }
  function snap(mod, st) {
    var r = L.engine.run(mod, st, { strict: true });
    if (r.invalid) return { invalid: true };
    var res = {}; r.results.forEach(function (x) { if (!x.hidden && x.def.type !== 'dist') res[x.id] = x.value; });
    var q = r.env.quinhoes ? r.env.quinhoes.map(function (x) { return x.id + ':' + Math.round(x.share * 1e9) / 1e9; }) : undefined;
    return { msgs: r.msgs.map(function (m) { return m.rule + '/' + m.k; }), res: res, q: q };
  }
  L.gerarReferencia = function () {
    var out = {};
    L.registry.order.forEach(function (id) { var m = L.registry.get(id); out[id] = scenarios(m).map(function (s) { return { s: s, o: snap(m, s) }; }); });
    return out;
  };
  L.compararReferencia = function (mod) {
    var ref = L.referencia && L.referencia[mod.id]; if (!ref) return { ausente: true, diffs: [] };
    var diffs = [];
    ref.forEach(function (x) {
      var got; try { got = snap(mod, x.s); } catch (e) { got = { erro: e.message }; }
      if (JSON.stringify(got) !== JSON.stringify(x.o)) diffs.push({ s: x.s, esperado: x.o, obtido: got });
    });
    return { ausente: false, n: ref.length, diffs: diffs };
  };
})(typeof window !== 'undefined' ? window : globalThis);
