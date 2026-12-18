/* LUME Lab — kernel: utilitários, DSL de regras, motor, store, registro, validador.
   Sem DOM. Roda no navegador e no Node (testes). */
(function (G) {
  'use strict';
  var L = G.LUME = G.LUME || {};
  L.version = '0.2.72';
  L.calc = L.calc || {};
  L.calcMeta = L.calcMeta || {};
  L.normas = L.normas || {};
  function LumeError(kind, msg, extra) { var e = new Error(msg); e.name = 'LumeError'; e.kind = kind; if (extra) for (var k in extra) e[k] = extra[k]; return e; }
  L.LumeError = LumeError;
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* ---------- util ---------- */
  var U = L.util = {
    has: has,
    clone: function (o) { return o === undefined ? o : JSON.parse(JSON.stringify(o)); },
    /* Domínio temporal suportado: 1900-01-01 a 2199-12-31. Cobre qualquer fato, prazo ou referência útil nos laboratórios
       e afasta o mapeamento de anos 0–99 feito por Date.UTC (que leria 0050 como 1950). */
    MIN_DATE: '1900-01-01', MAX_DATE: '2199-12-31',
    leap: function (y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; },
    isDate: function (s) { /* data ISO AAAA-MM-DD existente no calendário gregoriano, dentro do domínio */
      if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
      var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
      if (y < 1900 || y > 2199 || m < 1 || m > 12 || d < 1) return false;
      return d <= [31, U.leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
    },
    dn: function (s) { if (!U.isDate(s)) throw new L.LumeError('data', 'Data inválida, inexistente ou fora do domínio 1900–2199: ' + JSON.stringify(s)); return Math.floor(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5); },
    fromDn: function (n) {
      if (typeof n !== 'number' || !isFinite(n) || Math.round(n) !== n) throw new L.LumeError('data', 'Número de dia inválido: ' + JSON.stringify(n));
      var d = new Date(n * 864e5), out = d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
      if (!U.isDate(out)) throw new L.LumeError('data', 'Data resultante fora do domínio 1900–2199: ' + out);
      return out;
    },
    addDays: function (s, n) { if (typeof n !== 'number' || !isFinite(n) || Math.round(n) !== n) throw new L.LumeError('calc', 'addDays exige número inteiro de dias, recebido ' + JSON.stringify(n)); return U.fromDn(U.dn(s) + n); },
    diffDays: function (a, b) { return U.dn(b) - U.dn(a); },
    wd: function (s) { return U.wdn(U.dn(s)); }, /* 0=domingo */
    wdn: function (n) { return (((n + 4) % 7) + 7) % 7; }, /* dia da semana do número de dia; normalizado para 0–6 também antes de 1970 (n negativo) */
    addTerm: function (s, t) { /* t: {y,m,d}; dia inexistente -> dia imediato (CC 132 §3º) */
      U.dn(s); t = t || {};
      ['y', 'm', 'd'].forEach(function (k) { if (t[k] !== undefined && !(typeof t[k] === 'number' && isFinite(t[k]) && Math.round(t[k]) === t[k])) throw new L.LumeError('calc', 'Prazo com ' + k + ' não inteiro: ' + JSON.stringify(t[k])); });
      var y = +s.slice(0, 4), m = +s.slice(5, 7) - 1, d = +s.slice(8, 10);
      var tm = m + (t.m || 0) + 12 * (t.y || 0), ty = y + Math.floor(tm / 12); tm = ((tm % 12) + 12) % 12;
      if (ty < 1900 || ty > 2199) throw new L.LumeError('data', 'Prazo leva a ano intermediário fora do domínio 1900–2199: ' + ty); /* evita que Date.UTC leia 0–99 como 1900–1999 */
      var last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
      var base = d <= last ? Date.UTC(ty, tm, d) : Date.UTC(ty, tm + 1, 1);
      return U.fromDn(Math.floor(base / 864e5) + (t.d || 0));
    },
    fmtDate: function (s) { if (!s || !U.isDate(s)) return '—'; var p = String(s).split('-'); return p[2] + '/' + p[1] + '/' + p[0]; },
    meses: function (m) {
      if (m === null || m === undefined || isNaN(m)) return '—';
      var tot = Math.round(m * 30), a = Math.floor(tot / 360), r = tot - a * 360, me = Math.floor(r / 30), di = r - me * 30, out = [];
      if (a) out.push(a + (a === 1 ? ' ano' : ' anos'));
      if (me) out.push(me + (me === 1 ? ' mês' : ' meses'));
      if (di) out.push(di + (di === 1 ? ' dia' : ' dias'));
      return out.length ? out.join(', ') : '0';
    },
    pct: function (v) { return (Math.round(v * 1000) / 10).toString().replace('.', ',') + '%'; },
    frac: function (v) {
      if (v === null || v === undefined || isNaN(v)) return '—';
      if (Math.abs(v) < 1e-12) return '0';
      for (var d = 1; d <= 240; d++) { var n = Math.round(v * d); if (Math.abs(v - n / d) < 1e-9) return d === 1 ? String(n) : n + '/' + d; }
      return U.pct(v);
    },
    fmt: function (v, f) {
      if (v === undefined || v === null) return '—';
      if (typeof v === 'number' && !isFinite(v)) return '—';
      switch (f) {
        case 'int': return String(Math.round(v));
        case 'num': return (Math.round(v * 100) / 100).toString().replace('.', ',');
        case 'pct': return U.pct(v);
        case 'frac': return U.frac(v);
        case 'date': return U.fmtDate(v);
        case 'meses': return U.meses(v);
        case 'bool': return v ? 'sim' : 'não';
        default: return String(v);
      }
    },
    tpl: function (s, env) {
      return String(s).replace(/\{([A-Za-z0-9_]+)(?:\|([a-z]+))?\}/g, function (_, k, f) { return U.fmt(env[k], f); });
    },
    refs: function (x, out) {
      out = out || {};
      if (typeof x === 'string') { if (x.charAt(0) === '$') out[x.slice(1)] = 1; }
      else if (Array.isArray(x)) { if (x[0] === 'map') { U.refs(x[1], out); if (x.length > 3) U.refs(x[3], out); } else if (x[0] === 'lit') { /* nada */ } else for (var i = 1; i < x.length; i++) U.refs(x[i], out); }
      return out;
    },
    tplRefs: function (s, out) { String(s || '').replace(/\{([A-Za-z0-9_]+)(?:\|[a-z]+)?\}/g, function (_, k) { out[k] = 1; return ''; }); return out; },
    seed: function (n) { var s = n >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  };

  /* ---------- DSL ----------
     Gramática: expr := literal (número, booleano, null, texto sem '$') | '$id' (referência) | [op, ...args].
     Semântica estrita (v0.2.0): referência a nome inexistente, tipo errado, aridade errada, divisão por zero
     e resultado não finito lançam LumeError('dsl'); nada é convertido em zero silenciosamente. */
  var ARITY = { lit: [1, 1], and: [1, Infinity], or: [1, Infinity], not: [1, 1], if: [2, 3], eq: [2, 2], ne: [2, 2], gt: [2, 2], ge: [2, 2], lt: [2, 2], le: [2, 2], in: [2, Infinity], add: [2, Infinity], sub: [2, 2], mul: [2, Infinity], div: [2, 2], min: [1, Infinity], max: [1, Infinity], floor: [1, 1], ceil: [1, 1], round: [1, 1], abs: [1, 1], between: [3, 3], map: [2, 3], step: [2, 3], cat: [1, Infinity], sumf: [2, 2], len: [1, 1], count: [3, 3] };
  var OPS = Object.keys(ARITY);
  function D(msg, x) { return LumeError('dsl', msg + ' em ' + short(x)); }
  function short(x) { var t = JSON.stringify(x); return t && t.length > 90 ? t.slice(0, 87) + '…' : t; }
  function num(v, x) { if (typeof v !== 'number' || !isFinite(v)) throw D('operando numérico esperado, recebido ' + JSON.stringify(v), x); return v; }
  function bool(v, x) { if (typeof v !== 'boolean') throw D('condição booleana esperada, recebido ' + JSON.stringify(v), x); return v; }
  function scal(v, x) { if (v === undefined || (typeof v === 'number' && !isFinite(v)) || (v !== null && typeof v === 'object')) throw D('valor escalar esperado, recebido ' + JSON.stringify(v), x); return v; }
  function ord(a, b, x) { if (!((typeof a === 'number' && typeof b === 'number' && isFinite(a) && isFinite(b)) || (typeof a === 'string' && typeof b === 'string'))) throw D('comparação exige dois números ou dois textos, recebido ' + JSON.stringify(a) + ' e ' + JSON.stringify(b), x); }
  function fin(r, x) { if (!isFinite(r)) throw D('resultado não finito', x); return r; }
  function arr(v, x) { if (!Array.isArray(v)) throw D('lista esperada, recebido ' + JSON.stringify(v), x); return v; }
  function check(x, errs, where) { /* verificação estática: operador, aridade e forma */
    errs = errs || []; where = where || '';
    if (Array.isArray(x)) {
      var op = x[0], ar = ARITY[op];
      if (!ar) { errs.push(where + 'operador desconhecido ' + JSON.stringify(op)); return errs; }
      var n = x.length - 1;
      if (n < ar[0] || n > ar[1]) errs.push(where + 'aridade inválida de "' + op + '": ' + n + ' argumento(s)');
      if (op === 'lit') return errs;
      if (op === 'map') { check(x[1], errs, where); if (!x[2] || typeof x[2] !== 'object' || Array.isArray(x[2])) errs.push(where + 'map exige tabela objeto'); if (n > 2) check(x[3], errs, where); return errs; }
      if (op === 'step') { check(x[1], errs, where); if (!Array.isArray(x[2]) || x[2].some(function (t) { return !Array.isArray(t) || typeof t[0] !== 'number' || (t[2] !== undefined && t[2] !== 'gt' && t[2] !== 'ge'); })) errs.push(where + 'step exige lista [[limite, valor, "gt"|"ge"]]'); if (n > 2) check(x[3], errs, where); return errs; }
      if (op === 'sumf' || op === 'count') { check(x[1], errs, where); if (typeof x[2] !== 'string') errs.push(where + op + ' exige nome de campo'); return errs; }
      for (var i = 1; i < x.length; i++) check(x[i], errs, where);
    } else if (x !== null && typeof x === 'object') errs.push(where + 'objeto solto não é expressão');
    else if (typeof x === 'number' && !isFinite(x)) errs.push(where + 'literal não finito');
    return errs;
  }
  function ev(x, env) {
    if (typeof x === 'string') {
      if (x.charAt(0) !== '$') return x;
      var nm = x.slice(1);
      if (!has(env, nm) || env[nm] === undefined) throw LumeError('ref', 'Referência indefinida: ' + x, { ref: nm });
      return env[nm];
    }
    if (!Array.isArray(x)) return x;
    var op = x[0], ar = ARITY[op], i, a, b, r, n = x.length - 1;
    if (!ar) throw D('operador desconhecido ' + JSON.stringify(op), x);
    if (n < ar[0] || n > ar[1]) throw D('aridade inválida (' + n + ')', x);
    switch (op) {
      case 'lit': return x[1];
      case 'and': for (i = 1; i < x.length; i++) if (!bool(ev(x[i], env), x)) return false; return true;
      case 'or': for (i = 1; i < x.length; i++) if (bool(ev(x[i], env), x)) return true; return false;
      case 'not': return !bool(ev(x[1], env), x);
      case 'if': return bool(ev(x[1], env), x) ? ev(x[2], env) : (n > 2 ? ev(x[3], env) : null);
      case 'eq': return scal(ev(x[1], env), x) === scal(ev(x[2], env), x);
      case 'ne': return scal(ev(x[1], env), x) !== scal(ev(x[2], env), x);
      case 'gt': a = ev(x[1], env); b = ev(x[2], env); ord(a, b, x); return a > b;
      case 'ge': a = ev(x[1], env); b = ev(x[2], env); ord(a, b, x); return a >= b;
      case 'lt': a = ev(x[1], env); b = ev(x[2], env); ord(a, b, x); return a < b;
      case 'le': a = ev(x[1], env); b = ev(x[2], env); ord(a, b, x); return a <= b;
      case 'in': a = scal(ev(x[1], env), x); for (i = 2; i < x.length; i++) if (scal(ev(x[i], env), x) === a) return true; return false;
      case 'add': r = 0; for (i = 1; i < x.length; i++) r += num(ev(x[i], env), x); return fin(r, x);
      case 'sub': return fin(num(ev(x[1], env), x) - num(ev(x[2], env), x), x);
      case 'mul': r = 1; for (i = 1; i < x.length; i++) r *= num(ev(x[i], env), x); return fin(r, x);
      case 'div': a = num(ev(x[1], env), x); b = num(ev(x[2], env), x); if (b === 0) throw D('divisão por zero', x); return fin(a / b, x);
      case 'min': case 'max': a = []; for (i = 1; i < x.length; i++) a.push(num(ev(x[i], env), x)); return Math[op].apply(null, a);
      case 'floor': case 'ceil': case 'round': case 'abs': return Math[op](num(ev(x[1], env), x));
      case 'between': a = num(ev(x[1], env), x); return a >= num(ev(x[2], env), x) && a <= num(ev(x[3], env), x);
      case 'map':
        a = scal(ev(x[1], env), x);
        if (a !== null && has(x[2], String(a))) return x[2][a];
        if (n > 2) return ev(x[3], env);
        throw D('chave ' + JSON.stringify(a) + ' ausente da tabela e sem valor padrão', x);
      case 'step': /* ['step', v, [[limite, valor, 'gt'|'ge'], ...], padrão] — primeira faixa satisfeita vence */
        a = num(ev(x[1], env), x);
        for (i = 0; i < x[2].length; i++) { var t = x[2][i]; if (t[2] === 'ge' ? a >= t[0] : a > t[0]) return t[1]; }
        if (n > 2) return ev(x[3], env);
        throw D('nenhuma faixa satisfeita e sem valor padrão', x);
      case 'cat': r = ''; for (i = 1; i < x.length; i++) { a = ev(x[i], env); if (a === null || typeof a === 'object' || a === undefined || (typeof a === 'number' && !isFinite(a))) throw D('cat recebeu ' + JSON.stringify(a), x); r += a; } return r;
      case 'sumf': a = arr(ev(x[1], env), x); r = 0; for (i = 0; i < a.length; i++) r += num(a[i][x[2]], x); return fin(r, x);
      case 'len': a = ev(x[1], env); if (typeof a !== 'string') arr(a, x); return a.length;
      case 'count': a = arr(ev(x[1], env), x); r = 0; for (i = 0; i < a.length; i++) if (a[i][x[2]] === x[3]) r++; return r;
    }
  }
  /* Catálogo dos operadores: assinatura, tipos e erros. É a fonte da documentação (página Modelo de configuração e docs/DSL.md). */
  var DOC = {
    lit: ['["lit", x]', 'devolve x sem avaliar (inclusive textos com $ e objetos)', '—'],
    and: ['["and", c1, c2, …]', 'verdadeiro se todas forem; curto-circuito', 'condição não booleana'],
    or: ['["or", c1, c2, …]', 'verdadeiro se alguma for; curto-circuito', 'condição não booleana'],
    not: ['["not", c]', 'negação', 'condição não booleana'],
    if: ['["if", c, a, b?]', 'a se c, senão b (ou null se b faltar); só o ramo escolhido é avaliado', 'condição não booleana'],
    eq: ['["eq", a, b]', 'igualdade estrita entre escalares', 'operando indefinido, não finito ou objeto'],
    ne: ['["ne", a, b]', 'desigualdade estrita entre escalares', 'idem'],
    gt: ['["gt", a, b]', 'a > b; dois números ou dois textos (datas ISO comparam como texto)', 'tipos mistos, nulo ou não finito'],
    ge: ['["ge", a, b]', 'a ≥ b', 'idem'], lt: ['["lt", a, b]', 'a < b', 'idem'], le: ['["le", a, b]', 'a ≤ b', 'idem'],
    in: ['["in", x, v1, v2, …]', 'x é igual a algum vi', 'operando não escalar'],
    add: ['["add", a, b, …]', 'soma', 'operando não numérico; resultado não finito'],
    sub: ['["sub", a, b]', 'a − b', 'idem'],
    mul: ['["mul", a, b, …]', 'produto', 'idem'],
    div: ['["div", a, b]', 'a ÷ b', 'b = 0 (divisão por zero); operando não numérico'],
    min: ['["min", a, …]', 'menor valor', 'operando não numérico'], max: ['["max", a, …]', 'maior valor', 'operando não numérico'],
    floor: ['["floor", a]', 'arredonda para baixo', 'não numérico'], ceil: ['["ceil", a]', 'arredonda para cima', 'não numérico'],
    round: ['["round", a]', 'arredonda ao inteiro mais próximo (0,5 para cima)', 'não numérico'], abs: ['["abs", a]', 'valor absoluto', 'não numérico'],
    between: ['["between", x, min, max]', 'min ≤ x ≤ max, limites incluídos', 'não numérico'],
    map: ['["map", chave, {tabela}, padrão?]', 'valor da tabela para a chave; os valores da tabela são literais', 'chave ausente sem padrão'],
    step: ['["step", x, [[limite, valor, "gt"|"ge"], …], padrão?]', 'primeira faixa satisfeita (x > limite, ou ≥ com "ge")', 'x não numérico; nenhuma faixa sem padrão'],
    cat: ['["cat", a, b, …]', 'concatena textos e números', 'nulo, objeto ou não finito'],
    sumf: ['["sumf", lista, "campo"]', 'soma do campo numérico nos itens da lista', 'não é lista; campo não numérico'],
    len: ['["len", x]', 'tamanho de lista ou texto', 'não é lista nem texto'],
    count: ['["count", lista, "campo", valor]', 'quantos itens têm campo igual a valor', 'não é lista']
  };
  function explicacao(expl, env) {
    if (expl === undefined) return '';
    var texto = Array.isArray(expl) ? ev(expl, env) : expl;
    if (typeof texto !== 'string') throw D('a explicação deve produzir texto', expl);
    return texto;
  }
  L.dsl = { ev: ev, explicacao: explicacao, OPS: OPS, ARITY: ARITY, check: check, DOC: DOC };

  /* ---------- motor ---------- */
  function statusOf(b) {
    if (!b || !b.length) return 'sem-base';
    var rank = 3, i, n;
    for (i = 0; i < b.length; i++) {
      n = L.normas[b[i]];
      if (!n) return 'sem-base';
      var st = L.status ? L.status(n) : n.st;
      rank = Math.min(rank, st === 'validada' ? 3 : st === 'conferida' ? 2 : 1);
    }
    return rank === 3 ? 'validada' : rank === 2 ? 'conferida' : 'pendente';
  }
  L.statusOf = statusOf;

  /* Valida um valor de entrada contra a declaração da variável. Devolve null se válido ou a mensagem de erro. */
  function checkInput(v, val) {
    switch (v.type) {
      case 'select': return v.options.some(function (o) { return o.v === val; }) ? null : 'opção inexistente ' + JSON.stringify(val);
      case 'bool': return typeof val === 'boolean' ? null : 'esperado sim/não';
      case 'int': case 'num':
        if (typeof val !== 'number' || !isFinite(val)) return 'número ausente ou inválido';
        if (v.type === 'int' && Math.round(val) !== val) return 'esperado número inteiro';
        if (v.min !== undefined && val < v.min) return 'abaixo do mínimo admitido (' + v.min + ')';
        if (v.max !== undefined && val > v.max) return 'acima do máximo admitido (' + v.max + ')';
        return null;
      case 'date':
        if (!U.isDate(val)) return 'data ausente, incompleta, inexistente ou fora de 1900–2199';
        if (v.minDate && val < v.minDate) return 'anterior a ' + U.fmtDate(v.minDate);
        if (v.maxDate && val > v.maxDate) return 'posterior a ' + U.fmtDate(v.maxDate);
        return null;
      default: return 'tipo de variável desconhecido: ' + v.type;
    }
  }
  L.checkInput = checkInput;

  function failed(env, visible, errors) {
    return { ok: false, invalid: true, errors: errors, env: env, visible: visible, fired: [], msgs: [], results: [] };
  }
  L.engine = {
    /* run(mod, state[, {strict, leitura}]) — com strict, erros de configuração/motor são relançados (uso em testes).
       Com leitura: 'lei', as regras com `lei` usam essas expressões no lugar das chaves de `set` (leitura literal);
       `divs` lista as divergências cuja substituição mudou algum valor no cenário. Sem a opção, nada muda. */
    run: function (mod, state, opts) {
      state = state || {}; opts = opts || {};
      if (opts.leitura !== undefined && opts.leitura !== 'lei' && opts.leitura !== 'aplicacao') throw LumeError('config', 'Leitura desconhecida: ' + opts.leitura);
      var literal = opts.leitura === 'lei', divs = [];
      var env = {}, visible = {}, i, k, v, fired = [], msgs = [], errors = [], cur = 'variáveis';
      try {
        for (i = 0; i < mod.vars.length; i++) {
          v = mod.vars[i]; cur = 'showWhen de ' + v.id;
          if (!v.showWhen) visible[v.id] = true;
          else if (!errors.length) visible[v.id] = bool(ev(v.showWhen, env), v.showWhen);
          else {
            /* v0.2.12: com entrada já recusada, a condição de exibição pode depender dela; a falha é consequência
               do dado inválido, e não defeito de configuração. A variável fica oculta e só o erro de entrada é mostrado. */
            try { visible[v.id] = bool(ev(v.showWhen, env), v.showWhen); } catch (e2) { if (!e2 || e2.name !== 'LumeError') throw e2; visible[v.id] = false; env[v.id] = v.def; continue; }
          }
          var use = visible[v.id] && has(state, v.id), val = use ? state[v.id] : v.def;
          var pedirData = v.type === 'date' && v.def === '' && v.showWhen && val === '';
          var bad = pedirData ? (visible[v.id] ? 'Informe a data para calcular.' : null) : checkInput(v, val);
          if (bad) errors.push({ kind: use || pedirData ? 'entrada' : 'config', var: v.id, label: v.label, msg: bad });
          else if (!errors.length && visible[v.id] && v.notBefore && visible[v.notBefore] && val < env[v.notBefore]) {
            var anterior = mod.vars.find(function (item) { return item.id === v.notBefore; });
            errors.push({ kind: use || has(state, v.notBefore) ? 'entrada' : 'config', var: v.id, label: v.label,
              msg: 'Resultado inconclusivo. Informe uma data igual ou posterior a “' + anterior.label + '” (' + U.fmtDate(env[v.notBefore]) + ')' });
          }
          if (!errors.length && visible[v.id] && v.notAfter && visible[v.notAfter] && val > env[v.notAfter]) {
            var limite = mod.vars.find(function (item) { return item.id === v.notAfter; });
            errors.push({ kind: use || has(state, v.notAfter) ? 'entrada' : 'config', var: v.id, label: v.label,
              msg: 'Informe uma data igual ou anterior a “' + limite.label + '” (' + U.fmtDate(env[v.notAfter]) + ')' });
          }
          env[v.id] = val;
        }
        if (errors.length) { if (opts.strict && errors.some(function (e) { return e.kind === 'config'; })) throw LumeError('config', errors.map(function (e) { return e.var + ': ' + e.msg; }).join('; ')); return failed(env, visible, errors); }
        (mod.rules || []).forEach(function (r) {
          cur = 'regra ' + r.id;
          if (r.when !== undefined && !bool(ev(r.when, env), r.when)) return;
          if (r.call) {
            var fn = L.calc[r.call]; if (!fn) throw LumeError('config', 'Cálculo não registrado: ' + r.call);
            var args = {}, wk = r.with || {};
            for (k in wk) if (has(wk, k)) args[k] = ev(wk[k], env);
            var out = fn(args, env, mod), pre = r.out ? r.out + '_' : '';
            for (k in out) if (has(out, k)) {
              if (typeof out[k] === 'number' && !isFinite(out[k])) throw LumeError('calc', 'Cálculo ' + r.call + ' devolveu valor não finito em ' + k);
              env[pre + k] = out[k];
            }
          }
          if (r.set) for (k in r.set) if (has(r.set, k)) {
            cur = 'regra ' + r.id + ', set.' + k;
            if (literal && r.lei && has(r.lei, k)) {
              cur = 'regra ' + r.id + ', lei.' + k;
              var lv = r.lei[k] === null ? null : ev(r.lei[k], env), av;
              try { av = ev(r.set[k], env); } catch (e3) { if (!e3 || e3.name !== 'LumeError') throw e3; av = undefined; }
              if (r.div && JSON.stringify(lv) !== JSON.stringify(av) && divs.indexOf(r.div) < 0) divs.push(r.div);
              env[k] = lv;
            } else env[k] = ev(r.set[k], env);
          }
          fired.push(r.id);
          (r.say || []).forEach(function (s, j) {
            cur = 'regra ' + r.id + ', mensagem ' + j;
            if (s.when !== undefined && !bool(ev(s.when, env), s.when)) return;
            if (s.ed && L.publico && !opts.strict) return;  /* aviso editorial: só no modo editor */
            var miss = Object.keys(U.tplRefs(s.x, U.tplRefs(s.t, {}))).filter(function (q) { return !has(env, q) || env[q] === undefined; });
            if (miss.length) throw LumeError('ref', 'Texto usa valor indefinido: ' + miss.join(', '));
            msgs.push({ rule: r.id, k: s.k, tone: s.tone || 'info', t: U.tpl(s.t, env), x: U.tpl(s.x || '', env), b: s.b || [], st: statusOf(s.b), fm: !!s.fm });
          });
        });
        var results = (mod.results || []).map(function (d) {
          cur = 'resultado ' + d.id;
          var hide = d.hideWhen !== undefined && bool(ev(d.hideWhen, env), d.hideWhen);
          var val = hide ? null : d.type === 'dist' ? ev('$' + d.var, env) : ev(d.expr, env);
          if (typeof val === 'number' && !isFinite(val)) throw LumeError('dsl', 'Resultado não finito');
          /* resultado condicional: depende de premissa valorativa marcada pelo aluno (cond) — sempre, ou quando condWhen for verdadeiro */
          var cond = !hide && d.cond ? (d.condWhen === undefined || bool(ev(d.condWhen, env), d.condWhen)) : false;
          return { id: d.id, def: d, value: val, hidden: hide, cond: cond };
        });
        return { ok: true, invalid: false, errors: [], env: env, visible: visible, fired: fired, msgs: msgs, results: results, leitura: literal ? 'lei' : 'aplicacao', divs: divs };
      } catch (e) {
        if (opts.strict || !e || e.name !== 'LumeError') throw e;
        /* v0.2.12: data calculada fora de 1900–2199 decorre do cenário escolhido (limite do domínio), não de defeito do motor. */
        if (e.kind === 'data') return failed(env, visible, [{ kind: 'limite', where: cur, msg: e.message, code: e.kind }]);
        return failed(env, visible, [{ kind: 'motor', where: cur, msg: e.message, code: e.kind }]);
      }
    },
    ev: ev
  };

  /* ---------- contraste entre lei e jurisprudência ----------
     Compara a aplicação (leitura padrão) com a leitura literal. Devolve null se a aplicação for inválida;
     se só a leitura literal falhar, o erro fica no contraste e a aplicação segue intacta. */
  L.SITUACOES = ['inconstitucional', 'interpretacao-conforme', 'ampliacao', 'restricao', 'integracao', 'controvertida'];
  L.contraste = function (mod, apl, lei) {
    if (!apl || apl.invalid) return null;
    var decl = {}; (mod.divergencias || []).forEach(function (d) { decl[d.id] = d; });
    var divs = ((lei && lei.divs) || []).map(function (id) { return decl[id]; }).filter(Boolean);
    if (!lei || lei.invalid) return { ok: false, erro: lei ? lei.errors : [{ kind: 'motor', msg: 'leitura literal ausente' }], res: [], divs: divs };
    var res = [];
    apl.results.forEach(function (r, i) {
      var q = lei.results[i], a = r.hidden ? null : r.value, b = q.hidden ? null : q.value;
      if (r.hidden === q.hidden && JSON.stringify(a) === JSON.stringify(b)) return;
      res.push({ id: r.id, label: r.def.label, fmt: r.def.fmt, aplicacao: a, lei: b, ocultoAplicacao: r.hidden, ocultoLei: q.hidden, semResposta: !q.hidden && b === null });
    });
    return { ok: true, res: res, divs: divs };
  };

  /* ---------- store ---------- */
  L.createStore = function (mod, opts) {
    opts = opts || {};
    var key = 'lume.lab.' + mod.id, state = {}, subs = [], last, prev = null, snaps = { A: null, B: null }, progress = {}, ls = null;
    var temDiv = !!(mod.divergencias && mod.divergencias.length), lastLei = null, contraste = null;
    /* opts.storage: armazenamento com getItem/setItem, para os testes simularem gravações antigas ou corrompidas */
    try { ls = opts.persist === false ? null : opts.storage || (typeof localStorage !== 'undefined' ? localStorage : null); } catch (e) { ls = null; }
    function load() {
      if (!ls) return;
      try { var raw = ls.getItem(key); if (raw) { var o = JSON.parse(raw); state = objeto(o && o.state); progress = placar(objeto(o && o.progress)); } } catch (e) { /* ignora */ }
    }
    /* Gravação corrompida ou de outra versão (texto, lista, null): recomeça vazia em vez de quebrar a tela. */
    function objeto(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
    function placar(p) {
      Object.keys(p).forEach(function (k) { var x = p[k]; if (!x || typeof x !== 'object' || !isFinite(x.n) || !isFinite(x.ok)) delete p[k]; });
      return p;
    }
    function save() { if (!ls) return; try { ls.setItem(key, JSON.stringify({ state: state, progress: progress })); } catch (e) { /* ignora */ } }
    function compute() {
      prev = last; last = L.engine.run(mod, state);
      if (!temDiv) return; /* módulo sem divergências: uma só execução, como antes */
      try { lastLei = L.engine.run(mod, state, { leitura: 'lei' }); }
      catch (e) { lastLei = { ok: false, invalid: true, errors: [{ kind: 'motor', where: 'leitura literal', msg: String(e && e.message || e) }], env: {}, visible: {}, fired: [], msgs: [], results: [], divs: [] }; }
      contraste = L.contraste(mod, last, lastLei);
    }
    function emit() { save(); subs.slice().forEach(function (f) { f(s); }); }
    var s = {
      mod: mod,
      get state() { return state; },
      get result() { return last; },
      get resultLei() { return lastLei; },
      get contraste() { return contraste; },
      get prev() { return prev; },
      get progress() { return progress; },
      get snaps() { return snaps; },
      value: function (id) { return last.env[id]; },
      set: function (id, val) { state[id] = val; compute(); emit(); },
      setMany: function (o) { for (var k in o) if (has(o, k)) state[k] = o[k]; compute(); emit(); },
      reset: function () { state = {}; compute(); emit(); },
      replace: function (o) { state = U.clone(o || {}); compute(); emit(); },
      randomize: function (rnd) {
        rnd = rnd || Math.random;
        var o = {};
        mod.vars.forEach(function (v) {
          if (v.type === 'select') o[v.id] = v.options[Math.floor(rnd() * v.options.length)].v;
          else if (v.type === 'bool') o[v.id] = rnd() < 0.5;
          else if (v.type === 'int') o[v.id] = v.min + Math.floor(rnd() * (v.max - v.min + 1));
        });
        state = o; compute(); emit();
      },
      snapshot: function (slot) { snaps[slot] = { state: U.clone(state), result: last }; emit(); },
      clearSnap: function (slot) { snaps[slot] = null; emit(); },
      loadSnap: function (slot) { if (snaps[slot]) { state = U.clone(snaps[slot].state); compute(); emit(); } },
      subscribe: function (f) { subs.push(f); return function () { subs = subs.filter(function (g) { return g !== f; }); }; },
      clearProgress: function (ids) {
        ids.forEach(function (id) { delete progress[id]; });
        emit();
      },
      track: function (id, ok) { var p = progress[id] || (progress[id] = { ok: 0, n: 0 }); p.n++; if (ok) p.ok++; emit(); },
      run: function (st, o) { return L.engine.run(mod, st, o); },
      diff: function () {
        if (!prev || prev.invalid || last.invalid) return { res: [], added: [], removed: [], invalid: !!last.invalid };
        var res = [];
        last.results.forEach(function (r, i) {
          var p = prev.results[i];
          if (r.def.type === 'dist' || r.hidden) return;
          var a = JSON.stringify(p && p.value), b = JSON.stringify(r.value);
          if (a !== b) res.push({ id: r.id, label: r.def.label, from: p && p.value, to: r.value, fmt: r.def.fmt });
        });
        var added = last.fired.filter(function (x) { return prev.fired.indexOf(x) < 0; }),
          removed = prev.fired.filter(function (x) { return last.fired.indexOf(x) < 0; });
        /* variáveis alteradas (só as visíveis em algum dos dois cenários) e mensagens que entraram ou saíram */
        var vars = mod.vars.filter(function (v) { return (last.visible[v.id] || prev.visible[v.id]) && (JSON.stringify(last.env[v.id]) !== JSON.stringify(prev.env[v.id]) || last.visible[v.id] !== prev.visible[v.id]); })
          .map(function (v) { return { id: v.id, label: v.label, from: prev.visible[v.id] ? prev.env[v.id] : undefined, to: last.visible[v.id] ? last.env[v.id] : undefined, v: v }; });
        function key(m) { return m.rule + '|' + m.t; }
        var pk = {}, lk = {}; prev.msgs.forEach(function (m) { pk[key(m)] = 1; }); last.msgs.forEach(function (m) { lk[key(m)] = 1; });
        var msgsIn = last.msgs.filter(function (m) { return !pk[key(m)]; }), msgsOut = prev.msgs.filter(function (m) { return !lk[key(m)]; });
        return { res: res, added: added, removed: removed, vars: vars, msgsIn: msgsIn, msgsOut: msgsOut };
      }
    };
    load(); compute();
    return s;
  };

  /* ---------- registro ---------- */
  /* Índice global das divergências (para a lei seca): id → cópia da declaração com o módulo de origem. */
  L.divergencias = {};
  L.indexarDivergencias = function (mod, idx) {
    (mod.divergencias || []).forEach(function (d) {
      if (has(idx, d.id)) throw new Error('Divergência duplicada: ' + d.id + ' (' + idx[d.id].modulo + ' e ' + mod.id + ')');
      var c = { modulo: mod.id }; for (var k in d) if (has(d, k)) c[k] = d[k]; idx[d.id] = c;
    });
    return idx;
  };
  /* Um vínculo por norma e módulo, inclusive quando a mesma fonte aparece
     em várias mensagens, rodadas ou grupos. IDs preservam o caminho da revisão. */
  L.usosPorNorma = Object.create(null);
  L.fontesDoModulo = function (mod) {
    var usos = Object.create(null);
    function incluir(fontes, origem, id) {
      (fontes || []).forEach(function (n) {
        if (!usos[n]) usos[n] = { modulo: mod.id, regras: [], exercicios: [] };
        if (!usos[n][origem].includes(id)) usos[n][origem].push(id);
      });
    }
    (mod.rules || []).forEach(function (r) {
      (r.say || []).forEach(function (s) { incluir(s.b, 'regras', r.id); });
    });
    function exercicio(c) { incluir(c.basis, 'exercicios', c.id); }
    (mod.views || []).forEach(function (v) {
      (v.rounds || []).forEach(exercicio);
      (v.caseGroups || []).forEach(function (grupo) { grupo.forEach(exercicio); });
    });
    return usos;
  };

  L.registry = {
    modules: {}, order: [],
    areas: [
      { id: 'civil', nome: 'Direito Civil' }, { id: 'pc', nome: 'Processo Civil' }, { id: 'penal', nome: 'Direito Penal' },
      { id: 'pp', nome: 'Processo Penal' }, { id: 'ca', nome: 'Constitucional e Administrativo' }
    ],
    assuntos: {
      sucessoes: 'Sucessões', negocios: 'Negócios jurídicos', prazos: 'Prazos',
      recursos: 'Recursos', tutelas: 'Tutelas provisórias', penas: 'Penas',
      crime: 'Teoria do crime', cautelares: 'Medidas cautelares penais',
      constitucionalidade: 'Controle de constitucionalidade', disciplinar: 'Processo disciplinar'
    },
    destaque: 'sucessoes',
    /* v0.2.14: laboratório-mãe que reúne sublaboratórios independentes e ferramentas comuns */
    familias: [
      { id: 'sucessoes', area: 'civil', nome: 'Sucessões', rota: 'sucessoes', modulos: ['civil.sucessaogeral', 'civil.sucessoes', 'civil.testamentaria', 'civil.inventario'], ferramentas: 'sucessoes-calculadoras',
        sub: 'Direito das sucessões em sublaboratórios independentes, com calculadoras comuns a todos eles.' }
    ],
    familiaDe: function (modId) { for (var i = 0; i < this.familias.length; i++) if (this.familias[i].modulos.indexOf(modId) >= 0) return this.familias[i]; return null; },
    register: function (mod) {
      if (this.modules[mod.id]) throw new Error('Módulo duplicado: ' + mod.id);
      L.indexarDivergencias(mod, L.divergencias);
      var usos = L.fontesDoModulo(mod);
      Object.keys(usos).forEach(function (n) {
        if (!L.usosPorNorma[n]) L.usosPorNorma[n] = [];
        L.usosPorNorma[n].push(usos[n]);
      });
      this.modules[mod.id] = mod; this.order.push(mod.id); return mod;
    },
    get: function (id) { return this.modules[id]; },
    route: function (id) { return id.replace(/\./g, '-'); },
    catalogo: function (paginas) {
      // No boot todas as páginas já existem. O executor Node usa apenas os módulos.
      if (paginas || !this._catalogo || this._catalogo.porRota.size !== this.order.length) {
        this._catalogo = L.criarCatalogo(this, paginas);
      }
      return this._catalogo;
    },
    byRoute: function (r) { return this.catalogo().porRota.get(r) || null; }
  };

  /* As listas apontam para os módulos originais. Classificação e ordem não definem a rota. */
  L.criarCatalogo = function (registro, paginas) {
    var porArea = new Map(), porAssunto = new Map(), porRota = new Map();
    var ids = new Set(), rotas = new Set(['home']), familias = new Map();
    function reservar(rota) {
      if (!rota || rotas.has(rota)) throw new Error('Rota duplicada ou vazia: ' + rota);
      rotas.add(rota);
    }
    registro.areas.forEach(function (a) {
      if (porArea.has(a.id)) throw new Error('ID de área duplicado: ' + a.id);
      porArea.set(a.id, []);
    });
    Object.keys(registro.assuntos).forEach(function (id) { porAssunto.set(id, []); });
    registro.order.forEach(function (id) {
      var m = registro.get(id), rota = registro.route(id);
      if (!m || m.id !== id) throw new Error('Módulo ausente ou ID divergente: ' + id);
      if (ids.has(id)) throw new Error('Módulo duplicado: ' + id);
      ids.add(id);
      reservar(rota);
      if (paginas && has(paginas, rota)) throw new Error('Rota duplicada: ' + rota);
      if (!porArea.has(m.area)) throw new Error('Área inválida: ' + id);
      if (!Array.isArray(m.assuntos) || !m.assuntos.length || new Set(m.assuntos).size !== m.assuntos.length) {
        throw new Error('Assunto ausente ou repetido: ' + id);
      }
      m.assuntos.forEach(function (assunto) {
        if (!porAssunto.has(assunto)) throw new Error('Assunto inválido: ' + id + '/' + assunto);
        porAssunto.get(assunto).push(m);
      });
      if (!Array.isArray(m.termos) || m.termos.some(function (t) { return typeof t !== 'string' || !t.trim(); })) {
        throw new Error('Termos inválidos: ' + id);
      }
      porArea.get(m.area).push(m);
      porRota.set(rota, m);
    });
    registro.familias.forEach(function (f) {
      if (familias.has(f.id)) throw new Error('ID de família duplicado: ' + f.id);
      familias.set(f.id, f);
      f.modulos.forEach(function (id) {
        if (!ids.has(id) || registro.get(id).area !== f.area) throw new Error('Destino inválido: ' + id);
      });
      if (!f.rota) throw new Error('Destino ausente: ' + f.id);
      [f.rota, f.ferramentas].filter(Boolean).forEach(function (rota) {
        reservar(rota);
        if (paginas && !has(paginas, rota)) throw new Error('Página ausente: ' + rota);
      });
    });
    var destaque = familias.get(registro.destaque);
    if (registro.destaque && !destaque) throw new Error('Destaque ausente: ' + registro.destaque);
    return { porArea: porArea, porAssunto: porAssunto, porRota: porRota, destaque: destaque };
  };

  /* ---------- status editorial (sobreposição local opcional) ---------- */
  L.overrides = {};
  L.status = function (n) { return L.overrides[n.id] || n.st; };
  /* Visão do estudante: sem selos de conferência nem avisos editoriais (say.ed). O site publicado liga a flag (js/ui/site.js). */
  L.publico = false;

  /* ---------- validador ---------- */
  function enumerate(mod, cap) {
    var dims = [], total = 1;
    mod.vars.forEach(function (v) {
      var vals = null;
      if (v.type === 'select') vals = v.options.map(function (o) { return o.v; });
      else if (v.type === 'bool') vals = [false, true];
      else if (v.type === 'int' && v.max - v.min <= 6) { vals = []; for (var i = v.min; i <= v.max; i++) vals.push(i); }
      else if (v.probe) vals = v.probe;
      else if (v.type === 'int') vals = [v.min, v.def, v.max].filter(function (x, i, a) { return a.indexOf(x) === i; });
      if (vals && vals.length > 1) { dims.push({ id: v.id, vals: vals, def: v.def }); total *= vals.length; }
    });
    var out = [], rnd = U.seed(7), i, j;
    if (total <= cap) {
      var idx = dims.map(function () { return 0; });
      for (i = 0; i < total; i++) {
        var st = {}; dims.forEach(function (d, k) { st[d.id] = d.vals[idx[k]]; }); out.push(st);
        for (j = dims.length - 1; j >= 0; j--) { idx[j]++; if (idx[j] < dims[j].vals.length) break; idx[j] = 0; }
      }
    } else {
      for (i = 0; i < cap; i++) { var s2 = {}; dims.forEach(function (d) { s2[d.id] = rnd() < 0.5 ? d.def : d.vals[Math.floor(rnd() * d.vals.length)]; }); out.push(s2); }
    }
    return { states: out, total: total, sampled: total > cap };
  }
  L.enumerate = enumerate;
  // A amostra pode omitir recortes raros. Inclua também os cenários declarados para as duas leituras.
  L.cenariosContraste = function (mod) {
    var estados = enumerate(mod, 600).states;
    (mod.tests || []).forEach(function (t) { if (t.lei && t.s) estados.push(t.s); });
    return estados;
  };

  /* Expressões das visões (fora das regras) que a interface avalia sobre o ambiente do motor. */
  var VKEYS = { a: 1, w: 1 };
  function viewExprs(mod) {
    var out = [];
    (mod.views || []).forEach(function (vw) {
      (function walk(o, path) {
        if (Array.isArray(o)) { o.forEach(function (x, i) { walk(x, path + '[' + i + ']'); }); return; }
        if (!o || typeof o !== 'object') return;
        for (var k in o) if (has(o, k)) {
          if (VKEYS[k] && (Array.isArray(o[k]) || typeof o[k] === 'string' || typeof o[k] === 'boolean')) out.push({ where: 'visão ' + vw.id + path + '.' + k, x: o[k] });
          else if (k === 'cell') out.push({ where: 'visão ' + vw.id + '.cell', cell: o[k] });
          else walk(o[k], path + '.' + k);
        }
      })(vw, '');
    });
    /* Pergunta de contraste: leitura 'lei' avalia a resposta na leitura literal; div restringe aos cenários em que a divergência dispara. */
    (mod.recall || []).forEach(function (q) { out.push({ where: 'recordação ' + q.id, when: q.when, x: q.correct, opts: q.opts.map(function (o) { return o.v; }), tpl: q.q, expl: q.expl, leitura: q.leitura === 'lei' ? 'lei' : undefined, div: q.div }); });
    (mod.cases || []).forEach(function (c) { c.partes.forEach(function (x, i) { if (x && x.t) out.push({ where: 'microcaso ' + c.id + '[' + i + ']', tpl: x.t }); }); });
    return out;
  }
  L.viewExprs = viewExprs;
  function evalView(item, env) { /* avalia uma expressão de visão como a interface faria */
    if (item.cell) { var c = item.cell; if (c.indetWhen !== undefined && bool(ev(c.indetWhen, env), c.indetWhen)) return; if (c.zeroWhen !== undefined && bool(ev(c.zeroWhen, env), c.zeroWhen)) return; ev(c.expr, env); return; }
    if (item.when !== undefined && !bool(ev(item.when, env), item.when)) return;
    if (item.x !== undefined) {
      var r = ev(item.x, env);
      if (item.opts) { if (item.opts.indexOf(String(r)) < 0) throw LumeError('dsl', 'resposta correta ' + JSON.stringify(r) + ' não está entre as alternativas'); }
      else bool(r, item.x);
    }
    var tpl = item.tpl;
    if (item.opts) tpl += ' ' + explicacao(item.expl, env);
    if (tpl) { var miss = Object.keys(U.tplRefs(tpl, {})).filter(function (q) { return !has(env, q) || env[q] === undefined; }); if (miss.length) throw LumeError('ref', 'texto usa valor indefinido: ' + miss.join(', ')); }
  }

  L.validate = function (mod, o) {
    o = o || {};
    var errors = [], warns = [], known = {}, always = {}, condSet = {};
    var kinds = { lei: 1, excecao: 1, juris: 1, doutrina: 1, controversia: 1, simpl: 1 };
    function chk(x, where) { if (x !== undefined) check(x, [], where + ': ').forEach(function (e) { errors.push(e); }); }
    function unguarded(x, where, scopeAlways) { var r = U.refs(x); for (var k in r) if (!scopeAlways[k] && condSet[k]) warns.push(where + ' usa "' + k + '", definida só quando a regra ' + condSet[k] + ' incide'); }
    /* declarações */
    mod.vars.forEach(function (v) {
      if (known[v.id]) errors.push('Variável duplicada: ' + v.id);
      if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(v.id)) errors.push('Identificador inválido de variável: ' + v.id);
      if (v.showWhen) { chk(v.showWhen, 'showWhen de ' + v.id); var r0 = U.refs(v.showWhen); for (var k0 in r0) if (!known[k0]) errors.push('showWhen de "' + v.id + '" usa "' + k0 + '" antes de declarada'); }
      if (v.notBefore && (v.type !== 'date' || known[v.notBefore] !== 'date')) errors.push('notBefore de "' + v.id + '" exige duas datas e referência já declarada');
      if (v.notAfter && (v.type !== 'date' || known[v.notAfter] !== 'date')) errors.push('notAfter de "' + v.id + '" exige duas datas e referência já declarada');
      var bad = v.type === 'date' && v.showWhen && v.def === '' ? null : checkInput(v, v.def); if (bad) errors.push('Padrão de "' + v.id + '": ' + bad);
      if ((v.type === 'int' || v.type === 'num') && !(v.min <= v.max)) errors.push('Limites de "' + v.id + '" ausentes ou invertidos');
      if (v.type === 'select') { var seen = {}; v.options.forEach(function (op) { if (seen[op.v]) errors.push('Opção repetida em "' + v.id + '": ' + op.v); seen[op.v] = 1; }); }
      (v.probe || []).forEach(function (pv) { var pb = checkInput(v, pv); if (pb) errors.push('Valor de sondagem de "' + v.id + '": ' + pb); });
      known[v.id] = v.type; always[v.id] = 1;
    });
    /* divergências entre lei e jurisprudência (contraste) */
    var divIds = {}, divUsed = {}, SIT = {}, DST = { pendente: 1, conferida: 1, validada: 1 };
    L.SITUACOES.forEach(function (x) { SIT[x] = 1; });
    (mod.divergencias || []).forEach(function (d, i) {
      var w = 'Divergência ' + (d && d.id || '#' + i);
      if (!d || typeof d.id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.id)) { errors.push(w + ': identificador inválido'); return; }
      if (divIds[d.id]) errors.push('Divergência duplicada: ' + d.id); divIds[d.id] = 1;
      if (!SIT[d.situacao]) errors.push(w + ': situação inválida "' + d.situacao + '"');
      if (!DST[d.st]) errors.push(w + ': estado inválido "' + d.st + '"');
      if (typeof d.porque !== 'string' || !d.porque.trim()) errors.push(w + ': falta a razão (porque)');
      ['lei', 'aplicacao'].forEach(function (c) {
        if (!Array.isArray(d[c]) || !d[c].length) errors.push(w + ': ' + c + ' sem normas');
        else d[c].forEach(function (n) { if (!L.normas[n]) errors.push(w + ': norma "' + n + '" inexistente em ' + c); });
      });
      if (d.resultados !== undefined && (!Array.isArray(d.resultados) || !d.resultados.length ||
          d.resultados.some(function (id) { return !(mod.results || []).some(function (r) { return r.id === id; }); }))) errors.push(w + ': resultados exige IDs de resultados do módulo');
      if (d.hipotese !== undefined && (['integracao', 'restricao'].indexOf(d.situacao) < 0 || typeof d.hipotese !== 'string' || !d.hipotese.trim())) errors.push(w + ': hipótese exige texto e situação integracao ou restricao');
      if (d.textos !== undefined && !Array.isArray(d.textos)) errors.push(w + ': textos deve ser lista');
      (Array.isArray(d.textos) ? d.textos : []).forEach(function (tx) { if (!L.textos || !L.textos[tx]) errors.push(w + ': texto literal "' + tx + '" inexistente'); });
    });
    var provides = {}, ruleIds = {};
    (mod.rules || []).forEach(function (r) {
      if (ruleIds[r.id]) errors.push('Regra duplicada: ' + r.id); ruleIds[r.id] = 1;
      if (r.div !== undefined) { if (!divIds[r.div]) errors.push('Regra ' + r.id + ': divergência "' + r.div + '" não declarada'); else divUsed[r.div] = 1; if (r.lei === undefined) warns.push('Regra ' + r.id + ': marcada com div sem leitura literal (lei); o contraste não dispara'); }
      if (r.lei !== undefined) {
        if (r.div === undefined) errors.push('Regra ' + r.id + ': lei sem div');
        if (!r.lei || typeof r.lei !== 'object' || Array.isArray(r.lei)) errors.push('Regra ' + r.id + ': lei deve ser objeto');
        else for (var lk in r.lei) if (has(r.lei, lk) && (!r.set || !has(r.set, lk))) errors.push('Regra ' + r.id + ': lei.' + lk + ' não existe em set');
      }
      var scope = U.clone(known); for (var p in provides) scope[p] = 1;
      var rf = {};
      if (r.when !== undefined) { chk(r.when, 'Regra ' + r.id + '.when'); U.refs(r.when, rf); unguarded(r.when, 'Regra ' + r.id + '.when', always); }
      if (r.with) for (var w in r.with) { chk(r.with[w], 'Regra ' + r.id + '.with.' + w); U.refs(r.with[w], rf); }
      for (var k in rf) if (!scope[k]) errors.push('Regra ' + r.id + ': variável indefinida "' + k + '"');
      var defs = [];
      if (r.call) {
        if (!L.calc[r.call]) errors.push('Regra ' + r.id + ': cálculo "' + r.call + '" não registrado');
        var meta = L.calcMeta[r.call];
        if (!meta || !meta.provides) errors.push('Regra ' + r.id + ': cálculo "' + r.call + '" sem contrato (calcMeta.provides)');
        (meta && meta.provides || []).forEach(function (pk) { var nm = (r.out ? r.out + '_' : '') + pk; provides[nm] = 1; scope[nm] = 1; defs.push(nm); });
      }
      if (r.set) for (var sk in r.set) {
        chk(r.set[sk], 'Regra ' + r.id + '.set.' + sk);
        var r1 = U.refs(r.set[sk]); for (var k1 in r1) if (!scope[k1]) errors.push('Regra ' + r.id + ': set.' + sk + ' usa "' + k1 + '" indefinida');
        if (r.lei && typeof r.lei === 'object' && has(r.lei, sk) && r.lei[sk] !== null) {
          chk(r.lei[sk], 'Regra ' + r.id + '.lei.' + sk);
          var rl = U.refs(r.lei[sk]); for (var kl in rl) if (!scope[kl]) errors.push('Regra ' + r.id + ': lei.' + sk + ' usa "' + kl + '" indefinida');
        }
        if (known[sk]) errors.push('Regra ' + r.id + ' sobrescreve a variável de entrada "' + sk + '"');
        provides[sk] = 1; scope[sk] = 1; defs.push(sk);
      }
      defs.forEach(function (d) { if (r.when === undefined) { always[d] = 1; delete condSet[d]; } else if (!always[d]) condSet[d] = r.id; });
      (r.say || []).forEach(function (s, j) {
        var f = {}; if (s.when !== undefined) { chk(s.when, 'Regra ' + r.id + '/say' + j); U.refs(s.when, f); } U.tplRefs(s.t, f); U.tplRefs(s.x, f);
        for (var k2 in f) if (!scope[k2]) errors.push('Regra ' + r.id + '/say' + j + ': "' + k2 + '" indefinida');
        if (!kinds[s.k]) errors.push('Regra ' + r.id + '/say' + j + ': tipo de proveniência inválido "' + s.k + '"');
        if (!s.b || !s.b.length) { if (s.k !== 'simpl') warns.push('Regra ' + r.id + '/say' + j + ': sem base normativa'); }
        else s.b.forEach(function (nid) { if (!L.normas[nid]) errors.push('Regra ' + r.id + '/say' + j + ': norma "' + nid + '" inexistente'); });
      });
    });
    (mod.divergencias || []).forEach(function (d) {
      Object.keys(U.tplRefs(d.hipotese, {})).forEach(function (id) {
        if (!known[id] && !provides[id]) errors.push('Hipótese de ' + d.id + ' usa variável indefinida: ' + id);
      });
    });
    Object.keys(divIds).forEach(function (id) { if (!divUsed[id]) errors.push('Divergência ' + id + ': nenhuma regra a usa (div)'); });
    var recIds = {}; (mod.recall || []).forEach(function (q) { recIds[q.id] = q; });
    (mod.recall || []).forEach(function (q) {
      var w = 'Recordação ' + q.id;
      if (q.leitura !== undefined && q.leitura !== 'lei' && q.leitura !== 'aplicacao') errors.push(w + ': leitura desconhecida ' + q.leitura);
      if (q.div !== undefined && !divIds[q.div]) errors.push(w + ': divergência "' + q.div + '" não declarada');
      if (q.leitura === 'lei' && q.div === undefined) errors.push(w + ': pergunta da leitura literal sem div');
      if (q.par !== undefined) {
        if (q.leitura !== 'lei') errors.push(w + ': par só cabe na pergunta da leitura literal');
        if (!recIds[q.par]) errors.push(w + ': par aponta pergunta inexistente ' + q.par);
        else if (recIds[q.par].leitura === 'lei') errors.push(w + ': par aponta outra pergunta da leitura literal');
      }
    });
    (mod.results || []).forEach(function (d) {
      var f = {}; if (d.expr !== undefined) { chk(d.expr, 'Resultado ' + d.id); U.refs(d.expr, f); } if (d.hideWhen !== undefined) { chk(d.hideWhen, 'Resultado ' + d.id + '.hideWhen'); U.refs(d.hideWhen, f); } if (d.var) f[d.var] = 1;
      for (var k3 in f) if (!known[k3] && !provides[k3]) errors.push('Resultado ' + d.id + ': "' + k3 + '" indefinida');
      if (d.hideWhen === undefined) unguarded(d.expr !== undefined ? d.expr : '$' + d.var, 'Resultado ' + d.id, always);
      if (d.condWhen !== undefined) { chk(d.condWhen, 'Resultado ' + d.id + '.condWhen'); if (!d.cond) errors.push('Resultado ' + d.id + ': condWhen sem texto cond'); }
    });
    (mod.invariants || []).forEach(function (iv) { chk(iv.when, 'Invariante ' + iv.id); chk(iv.expr, 'Invariante ' + iv.id); });
    var vx = viewExprs(mod);
    vx.forEach(function (it) {
      chk(it.x, it.where); chk(it.when, it.where);
      if (Array.isArray(it.expl)) chk(it.expl, it.where);
      if (it.cell) { chk(it.cell.expr, it.where); chk(it.cell.indetWhen, it.where); chk(it.cell.zeroWhen, it.where); }
    });
    (mod.views || []).forEach(function (vw) { if (vw.rows && vw.rows.var !== undefined && !known[vw.rows.var]) errors.push('Visão ' + vw.id + ': linha usa variável inexistente ' + vw.rows.var); if (vw.cols && vw.cols.var !== undefined && !known[vw.cols.var]) errors.push('Visão ' + vw.id + ': coluna usa variável inexistente ' + vw.cols.var); });
    /* varredura estrita */
    var en = enumerate(mod, o.cap || 6000), bad = [], inv = [], indet = 0, fm = 0, firedAny = {}, msgAny = {}, resShown = {};
    var invs = mod.invariants || [], temDivs = Object.keys(divIds).length > 0, recallShown = {};
    en.states.forEach(function (st) {
      try {
        var r = L.engine.run(mod, st, { strict: true });
        if (r.invalid) { if (bad.length < 5) bad.push({ err: 'entrada inválida gerada pela varredura: ' + r.errors.map(function (e) { return e.var + ' ' + e.msg; }).join('; '), state: st }); return; }
        r.fired.forEach(function (f) { firedAny[f] = 1; });
        r.msgs.forEach(function (m) { msgAny[m.rule + '/' + m.k] = 1; });
        r.results.forEach(function (x) { if (!x.hidden) resShown[x.id] = 1; });
        if (r.env.indet === true) indet++;
        if (r.msgs.some(function (m) { return m.fm; })) fm++;
        invs.forEach(function (iv) {
          if (iv.when !== undefined && !ev(iv.when, r.env)) return;
          if (!ev(iv.expr, r.env) && inv.length < 8) inv.push({ id: iv.id, t: iv.t, state: st });
        });
        var rl = null;
        if (temDivs) { try { rl = L.engine.run(mod, st, { strict: true, leitura: 'lei' }); } catch (e4) { e4.message = 'leitura literal: ' + e4.message; throw e4; } }
        vx.forEach(function (it) {
          if (it.div !== undefined && !(rl && !rl.invalid && rl.divs.indexOf(it.div) >= 0)) return;
          var envV = it.leitura === 'lei' ? rl.env : r.env;
          try { evalView(it, envV); } catch (e2) { e2.message = it.where + ': ' + e2.message; throw e2; }
          if (it.div !== undefined && (it.when === undefined || bool(ev(it.when, envV), it.when))) recallShown[it.where] = 1;
        });
      } catch (e) { if (bad.length < 5) bad.push({ err: String(e.message), state: st }); else bad.n = (bad.n || 5) + 1; }
    });
    var never = (mod.rules || []).filter(function (r) { return r.when !== undefined && !firedAny[r.id]; }).map(function (r) { return r.id; });
    never.forEach(function (rid) { warns.push('Regra "' + rid + '" nunca disparou na varredura (hipótese não coberta ou regra morta)'); });
    (mod.results || []).forEach(function (d) { if (!resShown[d.id]) warns.push('Resultado "' + d.id + '" nunca ficou visível na varredura'); });
    (mod.recall || []).forEach(function (q) { if (q.div !== undefined && !recallShown['recordação ' + q.id]) warns.push('Pergunta de contraste "' + q.id + '" nunca apareceu na varredura'); });
    /* cobertura pelos casos de teste (independente da varredura) */
    var tested = {}; (mod.tests || []).forEach(function (t) { try { var r = L.engine.run(mod, t.s || {}, { strict: true }); r.fired.forEach(function (f) { tested[f] = 1; }); } catch (e) { /* aparece em runCases */ } });
    var cond = (mod.rules || []).filter(function (r) { return r.when !== undefined; });
    var testedCond = cond.filter(function (r) { return tested[r.id]; }).length, msgRules = (mod.rules || []).filter(function (r) { return (r.say || []).length; });
    var assertedMsgs = {}; (mod.tests || []).forEach(function (t) { (t.msgs || []).forEach(function (m) { assertedMsgs[m] = 1; }); (t.nomsgs || []).forEach(function (m) { assertedMsgs[m] = 1; }); });
    /* cada divergência precisa de um caso (tests[].lei) em que ela dispara e as duas leituras diferem */
    Object.keys(divIds).forEach(function (id) {
      var ok = (mod.tests || []).some(function (t) {
        if (!t.lei || t.invalid) return false;
        try {
          var a = L.engine.run(mod, t.s || {}, { strict: true }), b = L.engine.run(mod, t.s || {}, { strict: true, leitura: 'lei' });
          return !a.invalid && !b.invalid && b.divs.indexOf(id) >= 0 && Object.keys(t.lei).some(function (k) { return JSON.stringify(a.env[k]) !== JSON.stringify(b.env[k]); });
        } catch (e) { return false; }
      });
      if (!ok) errors.push('Divergência ' + id + ': falta caso de teste (tests[].lei) em que ela dispara e as duas leituras diferem');
    });
    /* base normativa */
    var cnt = { validada: 0, conferida: 0, pendente: 0, 'sem-base': 0 }, ids = L.fontesDoModulo(mod);
    Object.keys(ids).forEach(function (n) { var nn = L.normas[n]; if (nn) cnt[L.status(nn)]++; });
    return {
      errors: errors, warns: warns, bad: bad, inv: inv,
      sweep: { total: en.total, ran: en.states.length, sampled: en.sampled, indet: indet, foraModelo: fm, rulesFired: (mod.rules || []).length - never.length, rules: (mod.rules || []).length },
      cobertura: { regrasCond: cond.length, regrasCondTestadas: testedCond, regrasComMensagem: msgRules.length, mensagensAfirmadas: msgRules.filter(function (r) { return assertedMsgs[r.id]; }).length, naoTestadas: cond.filter(function (r) { return !tested[r.id]; }).map(function (r) { return r.id; }) },
      normas: cnt, nNormas: Object.keys(ids).length, invariantes: invs.length
    };
  };

  /* ---------- variáveis decisivas ---------- */
  /* Inteiro de faixa curta: todos os valores. Faixa larga (ex.: valor do espólio de 0 a 100.000 salários mínimos):
     mínimo, padrão, máximo e sondagens, que marcam os limiares do módulo. Percorrer a faixa inteira travava a interface. */
  L.SENS_MAX_FAIXA = 200;
  function valoresInteiros(v) {
    var a = [], i;
    if (v.max - v.min <= L.SENS_MAX_FAIXA) { for (i = v.min; i <= v.max; i++) a.push(i); return a; }
    [v.min, v.def, v.max].concat(v.probe || []).forEach(function (x) {
      if (typeof x === 'number' && Math.round(x) === x && x >= v.min && x <= v.max && a.indexOf(x) < 0) a.push(x);
    });
    return a.sort(function (x, y) { return x - y; });
  }
  L.sensitivity = function (mod, state) {
    var base = L.engine.run(mod, state), out = [], keys = mod.key || (mod.results || []).filter(function (d) { return d.type !== 'dist'; }).map(function (d) { return d.id; });
    function sig(r) { return keys.map(function (k) { var x = r.results.filter(function (q) { return q.id === k; })[0]; return JSON.stringify(x && !x.hidden ? x.value : null); }); }
    var b0 = sig(base);
    mod.vars.forEach(function (v) {
      if (!base.visible[v.id]) return;
      var vals = v.type === 'select' ? v.options.map(function (o) { return o.v; }) : v.type === 'bool' ? [false, true] : v.type === 'int' ? valoresInteiros(v) : v.probe || [];
      var ch = [];
      vals.forEach(function (val) {
        if (val === base.env[v.id]) return;
        var st = U.clone(base.env); var s2 = {}; mod.vars.forEach(function (q) { s2[q.id] = base.env[q.id]; }); s2[v.id] = val;
        var r = L.engine.run(mod, s2), sg = sig(r), changed = [];
        sg.forEach(function (x, i) { if (x !== b0[i]) changed.push(keys[i]); });
        if (changed.length) ch.push({ val: val, changed: changed });
      });
      out.push({ id: v.id, label: v.label, decisive: ch.length > 0, ch: ch, n: vals.length - 1 });
    });
    return out;
  };

  /* ---------- casos de teste ---------- */
  L.runCases = function (mod) {
    var out = [];
    (mod.tests || []).forEach(function (t) {
      var fails = [], r;
      try { r = L.engine.run(mod, t.s || {}, { strict: true }); }
      catch (e) { out.push({ n: t.n, ok: false, fails: ['exceção: ' + e.message] }); return; }
      if (t.invalid) { /* caso negativo: a entrada deve ser recusada */
        if (!r.invalid) fails.push('entrada inválida foi aceita'); else if (t.invalid !== true && !r.errors.some(function (e) { return e.var === t.invalid; })) fails.push('erro esperado em ' + t.invalid + ', obtido em ' + r.errors.map(function (e) { return e.var; }).join(', '));
        out.push({ n: t.n, ok: !fails.length, fails: fails }); return;
      }
      if (r.invalid) { out.push({ n: t.n, ok: false, fails: ['entrada recusada: ' + r.errors.map(function (e) { return e.var + ' ' + e.msg; }).join('; ')] }); return; }
      for (var k in (t.e || {})) if (has(t.e, k)) {
        var got = r.env[k], exp = t.e[k];
        var ok = typeof exp === 'number' && typeof got === 'number' ? Math.abs(got - exp) < 1e-9 : got === exp;
        if (!ok) fails.push(k + ': esperado ' + JSON.stringify(exp) + ', obtido ' + JSON.stringify(got));
      }
      if (t.shares) {
        var q = r.env.quinhoes || [], map = {}; q.forEach(function (x) { map[x.id] = x.share; });
        for (var id in t.shares) if (has(t.shares, id)) {
          var g = map[id] === undefined ? 0 : map[id];
          if (Math.abs(g - t.shares[id]) > 1e-9) fails.push('quinhão ' + id + ': esperado ' + t.shares[id] + ', obtido ' + g);
        }
      }
      if (t.msgs) t.msgs.forEach(function (rid) { if (!r.msgs.some(function (m) { return m.rule === rid; })) fails.push('mensagem da regra ' + rid + ' ausente'); });
      if (t.nomsgs) t.nomsgs.forEach(function (rid) { if (r.msgs.some(function (m) { return m.rule === rid; })) fails.push('mensagem da regra ' + rid + ' não deveria aparecer'); });
      if (t.lei) { /* valores esperados na leitura literal (contraste entre lei e jurisprudência) */
        var rl;
        try { rl = L.engine.run(mod, t.s || {}, { strict: true, leitura: 'lei' }); } catch (e) { rl = null; fails.push('leitura literal: exceção: ' + e.message); }
        if (rl && rl.invalid) fails.push('leitura literal: entrada recusada');
        else if (rl) for (var kl in t.lei) if (has(t.lei, kl)) {
          var gl = rl.env[kl], xl = t.lei[kl];
          var okl = typeof xl === 'number' && typeof gl === 'number' ? Math.abs(gl - xl) < 1e-9 : gl === xl;
          if (!okl) fails.push('leitura literal · ' + kl + ': esperado ' + JSON.stringify(xl) + ', obtido ' + JSON.stringify(gl));
        }
      }
      out.push({ n: t.n, ok: !fails.length, fails: fails });
    });
    return out;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
