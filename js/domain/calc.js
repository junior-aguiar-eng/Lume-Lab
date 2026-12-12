/* Calculadoras de domínio: funções puras, registradas por nome e chamadas por regras (`call`).
   Aqui há aritmética e contagem de tempo; a decisão jurídica (quem concorre, qual prazo, qual regra incide) fica nos módulos, em DSL. */
(function (G) {
  'use strict';
  var L = G.LUME = G.LUME || {}, U = L.util, C = L.calc = L.calc || {}, M = L.calcMeta = L.calcMeta || {};

  /* ---------- relógio genérico ---------- */
  C.span = function (a) { /* {start, term:{y,m,d}, ref, mode:'civil'|'penal', pause} */
    var end = U.addTerm(a.start, a.term || {}), last = a.mode === 'penal' ? U.addDays(end, -1) : end;
    if (a.pause) last = U.addDays(last, a.pause);
    var restam = U.diffDays(a.ref, last);
    return { last: last, over: restam < 0, restam: restam };
  };
  M.span = { provides: ['last', 'over', 'restam'] };

  function ovl(a1, a2, b1, b2) { return Math.max(0, Math.min(U.dn(a2), U.dn(b2)) - Math.max(U.dn(a1), U.dn(b1))); }
  function bar(o, ref) { /* cria um trecho de contagem */
    var sp = C.span({ start: o.from, term: o.term, ref: o.to, mode: o.mode, pause: o.pause || 0 });
    return { id: o.id, label: o.label, from: o.from, to: o.to, last: sp.last, over: sp.over, open: !!o.open, kind: o.kind || 'run', termTxt: o.termTxt, note: o.note || '', pause: o.pause || 0, basis: o.basis || [] };
  }
  function chain(bars) {
    var dead = false, first = null;
    bars.forEach(function (b) {
      if (b.kind === 'int') { b.status = dead ? 'moot' : 'int'; return; }
      if (dead) { b.status = 'moot'; return; }
      if (b.over) { b.status = 'prescrita'; dead = true; first = b; } else b.status = b.open ? 'aberta' : 'ok';
    });
    return first;
  }
  function termTxt(t) { if (t.y) return t.y + (t.y === 1 ? ' ano' : ' anos'); if (t.m) return t.m % 12 === 0 ? (t.m / 12) + ' anos' : (t.m / 12).toString().replace('.', ',') + ' anos'; return t.d + ' dias'; }

  /* ---------- prescrição penal ---------- */
  function termoPenal(p) { return p > 12 ? 20 : p > 8 ? 16 : p > 4 ? 12 : p > 2 ? 8 : p >= 1 ? 4 : 3; }
  C.termoPenal = termoPenal;
  C.prescPenal = function (a, e) {
    var ph = { inquerito: 0, instrucao: 1, sentenca: 2, acordao: 3 }[e.fase], ref = e.referencia;
    var etaria = !!(e.menor21 || (e.maior70 && ph >= 2)), half = etaria && !e.reducaoVedada; /* CP 115, com a ressalva da Lei 15.160/2025 decidida no módulo */
    var tAbs = termoPenal(e.penaAbstrata), useCon = !!(e.transitoAcusacao && ph >= 2), tCon = useCon ? termoPenal(e.penaConcreta) : 0;
    if (half) { tAbs = tAbs / 2; tCon = tCon / 2; }
    var TA = { m: tAbs * 12 }, TC = { m: tCon * 12 }, bars = [], marks = [{ id: 'fato', label: 'Fato', date: e.dataFato, v: 'dataFato' }];
    var ordem = true;
    function chk(a1, b1) { if (U.dn(b1) < U.dn(a1)) ordem = false; }
    var cur = e.dataFato, to;
    to = ph >= 1 ? e.dataDenuncia : ref; chk(cur, to);
    bars.push(bar({ id: 's1', label: ph >= 1 ? 'Fato → recebimento da denúncia' : 'Fato → hoje', from: cur, to: to, term: TA, mode: 'penal', open: ph < 1, termTxt: termTxt(TA) + ' (pena máxima em abstrato)', basis: ['cp109', 'lei12234'] }));
    if (ph >= 1) {
      marks.push({ id: 'den', label: 'Recebimento da denúncia', date: e.dataDenuncia, v: 'dataDenuncia' });
      cur = e.dataDenuncia; to = ph >= 2 ? e.dataSentenca : ref; chk(cur, to);
      var pause = 0, note = '';
      if (e.suspensao) {
        if (!e.suspAberta && U.dn(e.suspFim) < U.dn(e.suspIni)) ordem = false;
        var ini = U.dn(e.suspIni) < U.dn(cur) ? cur : e.suspIni, fim = e.suspAberta ? to : (U.dn(e.suspFim) < U.dn(to) ? e.suspFim : to);
        var over = Math.max(0, U.dn(fim) - U.dn(ini)), cap = U.diffDays(ini, U.addTerm(ini, TA));
        pause = Math.min(over, cap);
        note = 'Suspensão (CPP, art. 366) pausou ' + pause + ' dias; limitada ao máximo da pena em abstrato (Súm. 415 STJ).';
        marks.push({ id: 'susi', label: 'Início da suspensão', date: e.suspIni, v: 'suspIni' });
      }
      var T2 = useCon ? TC : TA;
      bars.push(bar({ id: 's2', label: ph >= 2 ? 'Denúncia → sentença' + (useCon ? ' (retroativa)' : '') : 'Denúncia → hoje', from: cur, to: to, term: T2, mode: 'penal', open: ph < 2, pause: pause, note: note, termTxt: termTxt(T2) + (useCon ? ' (pena aplicada)' : ' (pena máxima em abstrato)'), basis: useCon ? ['cp110'] : ['cp109', 'cp117'] }));
    }
    if (ph >= 2) {
      marks.push({ id: 'sen', label: 'Sentença condenatória publicada', date: e.dataSentenca, v: 'dataSentenca' });
      cur = e.dataSentenca; to = ph >= 3 ? e.dataAcordao : ref; chk(cur, to);
      var T3 = useCon ? TC : TA;
      bars.push(bar({ id: 's3', label: ph >= 3 ? 'Sentença → acórdão' : 'Sentença → hoje' + (useCon ? ' (intercorrente)' : ''), from: cur, to: to, term: T3, mode: 'penal', open: ph < 3, termTxt: termTxt(T3) + (useCon ? ' (pena aplicada)' : ' (pena máxima em abstrato)'), basis: ['cp117', useCon ? 'cp110' : 'cp109'] }));
    }
    if (ph >= 3) {
      marks.push({ id: 'acd', label: 'Acórdão condenatório', date: e.dataAcordao, v: 'dataAcordao' });
      cur = e.dataAcordao; chk(cur, ref);
      var T4 = useCon ? TC : TA;
      bars.push(bar({ id: 's4', label: 'Acórdão → hoje', from: cur, to: ref, term: T4, mode: 'penal', open: true, termTxt: termTxt(T4) + (useCon ? ' (pena aplicada)' : ' (pena máxima em abstrato)'), basis: ['stf-hc176473'] }));
    }
    marks.push({ id: 'ref', label: 'Hoje', date: ref, v: 'referencia' });
    var first = chain(bars), act = bars.filter(function (b) { return b.status === 'aberta' || b.status === 'ok'; });
    var lastBar = first || bars[bars.length - 1];
    return { tlBars: bars, tlMarks: marks, prescrita: !!first, segPrescrita: first ? first.label : '', termoAbs: tAbs, termoCon: tCon, usaConcreta: useCon, metade: !!half, etaria: etaria, ordemOk: ordem, limite: lastBar.last, termoTxt: lastBar.termTxt, pausa: bars.reduce(function (s, b) { return s + b.pause; }, 0) };
  };
  M.prescPenal = { provides: ['tlBars', 'tlMarks', 'prescrita', 'segPrescrita', 'termoAbs', 'termoCon', 'usaConcreta', 'metade', 'etaria', 'ordemOk', 'limite', 'termoTxt', 'pausa'] };

  /* ---------- prescrição e decadência civil ---------- */
  var RJET_INI = '2020-06-12', RJET_FIM = '2020-10-30';     /* Lei 14.010/2020, art. 3º: vigência na publicação (DOU 12/6/2020) até 30/10/2020 */
  /* Soma ao termo final os dias de suspensão do RJET que caem dentro do curso do prazo. */
  function rjet(inicio, fimSemSuspensao, corte) {
    var fim = corte && corte < RJET_FIM ? corte : RJET_FIM;
    if (fimSemSuspensao < RJET_INI || inicio >= fim || fim < RJET_INI) return { fim: fimSemSuspensao, dias: 0 };
    var dias = inicio >= RJET_INI ? U.diffDays(inicio, fim) : U.diffDays(RJET_INI, fim) + 1;
    return { fim: U.addDays(fimSemSuspensao, dias), dias: dias };
  }
  L.rjet = { inicio: RJET_INI, fim: RJET_FIM, aplicar: rjet };

  /* CC 2.028: prazo reduzido pelo CC/2002 e termo inicial anterior a 11/1/2003 (vigência; art. 2.044 e Lei 810/1949).
     Mais da metade do prazo antigo já transcorrida em 11/1/2003 (metade completada antes dessa data): vale o prazo antigo, contado do termo inicial.
     Metade exata ou menos: o prazo novo corre por inteiro a partir de 11/1/2003 (STJ, AgInt no AREsp 479.648; ver docs/AUDITORIA-CC2028.md).
     regra: '' (sem transição), 'antigo' ou 'novo'. inicio: termo inicial efetivo, para a suspensão de 2020. */
  var CC2002 = '2003-01-11';
  function cc2028(inicio, termoNovo, anosAntigo) {
    if (!anosAntigo || inicio >= CC2002) return { fim: U.addTerm(inicio, termoNovo), regra: '', inicio: inicio };
    if (U.addTerm(inicio, { y: anosAntigo / 2 }) < CC2002) return { fim: U.addTerm(inicio, { y: anosAntigo }), regra: 'antigo', inicio: inicio };
    return { fim: U.addTerm(CC2002, termoNovo), regra: 'novo', inicio: CC2002 };
  }
  L.cc2028 = { vigencia: CC2002, aplicar: cc2028 };

  /* Só o vencimento é prorrogado. A contagem material continua em dias corridos. */
  function vencimentoCivil(data) {
    function feriado(d) {
      var md = d.slice(5);
      return (d >= '2003-01-01' && ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '12-25'].indexOf(md) >= 0) ||
        (d >= '2024-01-01' && md === '11-20');
    }
    while (biz(U.dn(data), false) === 'fds' || feriado(data)) data = U.addDays(data, 1);
    return data;
  }

  C.prazoCivil = function (a) {
    var base = U.addTerm(a.start, a.term), inicio = a.suspIni, fim = a.suspFim;
    var especial = 0, comum = 0;
    // O intervalo específico tem prioridade. Só seus dias fora do RJET se somam à pausa geral.
    if (inicio && a.ref >= a.start && inicio <= a.ref && fim >= a.start && inicio <= vencimentoCivil(rjet(a.start, base).fim)) {
      var de = inicio > a.start ? inicio : a.start, ate = fim < a.ref ? fim : a.ref;
      especial = U.diffDays(de, ate);
      comum = ovl(de, ate, U.addDays(RJET_INI, -1), RJET_FIM);
    }
    var ajustado = rjet(a.start, U.addDays(base, especial - comum), a.corte);
    var calendario = ajustado.fim, last = vencimentoCivil(calendario);
    return { calendario: calendario, last: last, over: a.ref > last, diasRjet: ajustado.dias - comum, especial: especial };
  };
  M.prazoCivil = { provides: ['calendario', 'last', 'over', 'diasRjet', 'especial'] };

  /* Prazos sucessórios: dias corridos, como em span civil, com o regime emergencial da Lei 14.010/2020.
     regime 'art3' (padrão): prescrição e decadência suspensas de 12/6 a 30/10/2020 (art. 3º, caput e § 2º).
     regime 'art16': prazo do art. 611 do CPC; sucessão aberta de 1º/2/2020 em diante conta de 30/10/2020 (art. 16).
     antigo: aplica a transição do art. 2.028 antes da suspensão; transicao informa a regra usada.
     O vencimento em fim de semana não é prorrogado, como na calculadora de prazos de Sucessões. */
  C.prazoSuc = function (a) { /* {start, term, ref, regime, antigo (anos do CC/1916, se o CC/2002 reduziu o prazo)} */
    var t = cc2028(a.start, a.term, a.regime === 'art16' ? 0 : a.antigo);
    var semRjet = t.fim, last = semRjet, dias = 0, dilatado = false;
    if (a.regime === 'art16') {
      dilatado = a.start >= '2020-02-01' && a.start < RJET_FIM;
      if (dilatado) last = U.addTerm(RJET_FIM, a.term);
    } else {
      var r = rjet(t.inicio, semRjet); last = r.fim; dias = r.dias;
    }
    var restam = U.diffDays(a.ref, last);
    return { last: last, over: restam < 0, restam: restam, semRjet: semRjet, diasRjet: dias, dilatado: dilatado, transicao: t.regra };
  };
  M.prazoSuc = { provides: ['last', 'over', 'restam', 'semRjet', 'diasRjet', 'dilatado', 'transicao'] };

  C.prescCivil = function (a, e) {
    var T = a.meses ? { m: a.meses } : { y: a.anos }, ref = e.referencia, dec = a.natureza === 'decadencia', bars = [];
    var intAntes = !!(e.interrompe && U.dn(e.dataInterrupcao) <= U.dn(e.dataInicio)); /* ato anterior ao nascimento da pretensão: o modelo não o considera */
    var intFutura = e.interrompe && U.dn(e.dataInterrupcao) > U.dn(ref);
    var efInt = !dec && e.interrompe && !intAntes && !intFutura, intTarde = false;
    var suspOrdemOk = !(e.suspensao && !e.suspAberta && U.dn(e.suspFim) < U.dn(e.suspIni));
    var admiteSusp = e.suspensao && (!dec || e.causaSusp === 'incapaz'), efSusp = false;
    var sIni = e.suspIni, sFim = e.suspAberta ? ref : e.suspFim, why = [];
    var tt = termTxt(T);
    function trecho(id, label, from, to, open, basis) {
      var prazo = C.prazoCivil({ start: from, term: T, ref: to, corte: open ? null : to,
        suspIni: admiteSusp && suspOrdemOk ? sIni : null, suspFim: sFim });
      var nota = [];
      if (prazo.especial) { efSusp = true; nota.push('Causa específica: ' + prazo.especial + ' dias.'); }
      if (prazo.diasRjet) {
        nota.push('RJET: ' + prazo.diasRjet + ' dias sem sobreposição.');
        basis.push('l14010-3');
      }
      if (prazo.last !== prazo.calendario) nota.push('Vencimento prorrogado de ' + U.fmtDate(prazo.calendario) + ' para o dia útil seguinte.');
      bars.push({ id: id, label: label, from: from, to: to, last: prazo.last, calendario: prazo.calendario,
        over: prazo.over, open: open, kind: 'run', termTxt: tt, note: nota.join(' '), basis: basis,
        pause: prazo.especial + prazo.diasRjet, diasRjet: prazo.diasRjet });
    }
    if (efInt) {
      trecho('c1', 'Termo inicial → interrupção', e.dataInicio, e.dataInterrupcao, false, ['cc189', 'cc202']);
      intTarde = bars[0].over;
      if (intTarde) {
        efInt = false;
        bars[0].label = 'Termo inicial → ato tardio';
      } else {
        trecho('c2', 'Interrupção → hoje (prazo recomeça por inteiro)', e.dataInterrupcao, ref, true, ['cc202']);
      }
    } else {
      trecho('c1', dec ? 'Termo inicial → hoje (decadência)' : 'Termo inicial → hoje', e.dataInicio, ref, true, [dec ? 'cc207' : 'cc189']);
    }
    var marks = [{ id: 'ini', label: 'Termo inicial', date: e.dataInicio, v: 'dataInicio' }];
    if (e.interrompe && !dec && !intFutura) marks.push({ id: 'int', label: 'Ato interruptivo', date: e.dataInterrupcao, v: 'dataInterrupcao' });
    if (e.suspensao) marks.push({ id: 'sus', label: 'Início da suspensão', date: e.suspIni, v: 'suspIni' });
    marks.push({ id: 'ref', label: 'Hoje', date: ref, v: 'referencia' });
    var first = chain(bars), lb = first || bars[bars.length - 1];
    return { tlBars: bars, tlMarks: marks, prescrita: !!first, limite: lb.last, calendario: lb.calendario, diasRjet: bars.reduce(function (t, b) { return t + b.diasRjet; }, 0), restam: U.diffDays(ref, lb.last), efInt: efInt, efSusp: efSusp, intTarde: intTarde, pausa: bars.reduce(function (t, b) { return t + b.pause; }, 0), termoTxt: tt, interrompeNaoAplica: !!(e.interrompe && dec), suspNaoAplica: !!(e.suspensao && dec && e.causaSusp !== 'incapaz'), intAntes: intAntes && !dec, ordemOk: suspOrdemOk && U.dn(e.referencia) >= U.dn(e.dataInicio) };
  };
  M.prescCivil = { provides: ['calendario', 'diasRjet', 'tlBars', 'tlMarks', 'prescrita', 'limite', 'restam', 'efInt', 'efSusp', 'intTarde', 'pausa', 'termoTxt', 'interrompeNaoAplica', 'suspNaoAplica', 'intAntes', 'ordemOk'] };

  /* ---------- PAD (Lei 8.112) ---------- */
  C.padClock = function (a, e) {
    var ref = e.referencia, T = a.term, bars = [], tt = termTxt(T), marks = [{ id: 'cie', label: 'Ciência do fato pela autoridade', date: e.dataCiencia, v: 'dataCiencia' }];
    var fim140 = '', retomada = '', limiteInterrompido = null;
    var ins = e.instaurado && e.dataInstauracao <= ref, dec = ins && e.decidido && e.dataDecisao <= ref;
    var inicial = bar({ id: 'p1', label: ins ? 'Ciência → instauração' : 'Ciência → hoje', from: e.dataCiencia, to: ins ? e.dataInstauracao : ref, term: T, mode: 'civil', open: !ins, termTxt: tt, basis: ['l8112-142'] });
    bars.push(inicial);
    if (ins) {
      marks.push({ id: 'ins', label: 'Primeira instauração válida', date: e.dataInstauracao, v: 'dataInstauracao' });
      if (dec) marks.push({ id: 'dec', label: 'Decisão final', date: e.dataDecisao, v: 'dataDecisao' });
      if (!inicial.over) {
        fim140 = U.addDays(e.dataInstauracao, 140);
        var ate = dec ? e.dataDecisao : ref;
        bars.push(bar({ id: 'p2', label: 'Interrupção (até 140 dias)', from: e.dataInstauracao, to: dec && ate < fim140 ? ate : fim140, term: { d: 0 }, mode: 'civil', kind: 'int', termTxt: 'prazo interrompido', note: !dec && ate < fim140 ? 'Fim projetado se não houver decisão anterior.' : '', basis: ['stj-sum635', 'l8112-142-3'] }));
        if (!dec || ate > fim140) {
          retomada = U.addDays(fim140, 1);
          // O 141º dia já é o primeiro dia contado. O total é 140 dias + o prazo integral.
          limiteInterrompido = U.addTerm(fim140, T);
          if (ate >= retomada) {
            var reinicio = bar({ id: 'p3', label: dec ? '141º dia → decisão' : '141º dia → hoje', from: fim140, to: ate, term: T, mode: 'civil', open: !dec, termTxt: tt, basis: ['stj-sum635'] });
            reinicio.from = retomada;
            bars.push(reinicio);
          }
        }
      }
    }
    marks.push({ id: 'ref', label: 'Hoje', date: ref, v: 'referencia' });
    var first = chain(bars), limite = ins && !inicial.over ? limiteInterrompido : inicial.last;
    return { tlBars: bars, tlMarks: marks, prescrita: !!first, limite: limite, termoTxt: tt, seg140: fim140, retomada: retomada, insOcorrida: ins, decOcorrida: dec };
  };
  M.padClock = { provides: ['tlBars', 'tlMarks', 'prescrita', 'limite', 'termoTxt', 'seg140', 'retomada', 'insOcorrida', 'decOcorrida'] };

  /* ---------- dias úteis (CPC) ---------- */
  function biz(n, recesso) {
    var d = U.wdn(n); if (d === 0 || d === 6) return 'fds';
    if (recesso) { var md = U.fromDn(n).slice(5); if (md >= '12-20' || md <= '01-20') return 'rec'; }
    return 'util';
  }
  C.diasUteis = function (a) {
    if (typeof a.n !== 'number' || a.n < 0 || Math.round(a.n) !== a.n) throw new L.LumeError('calc', 'diasUteis: quantidade de dias inválida: ' + JSON.stringify(a.n));
    var n0 = U.dn(a.start), n = n0, c = 0, fds = 0, rec = 0;
    while (c < a.n) { n++; var k = biz(n, a.recesso); if (k === 'util') c++; else if (k === 'fds') fds++; else rec++; if (n - n0 > 3660) throw new L.LumeError('calc', 'diasUteis: contagem excedeu dez anos corridos'); }
    var marks = [{ id: 'int', label: 'Intimação', date: a.start }, { id: 'fim', label: 'Último dia', date: U.fromDn(n) }];
    return { fim: U.fromDn(n), fimUtil: a.n === 0 || biz(n, a.recesso) === 'util', corridos: n - n0, fdsDias: fds, recDias: rec, tlBars: [{ id: 'dd', label: a.n + ' dias úteis', from: a.start, to: U.fromDn(n), last: U.fromDn(n), over: false, open: false, kind: 'run', status: 'ok', termTxt: a.n + ' dias úteis', note: '', pause: 0, basis: ['cpc219', 'cpc224'] }], tlMarks: marks };
  };
  M.diasUteis = { provides: ['fim', 'fimUtil', 'corridos', 'fdsDias', 'recDias', 'tlBars', 'tlMarks'] };

  /* ---------- partilha sucessória (aritmética; a decisão legal vem das regras) ---------- */
  function need(cond, msg) { if (!cond) throw new L.LumeError('calc', 'partilha: ' + msg); }
  C.partilha = function (a, e) {
    var q = [], out = { indet: false, faixa: '', memoriaPartilha: [] };
    function step(title, text, b) { out.memoriaPartilha.push({ title: title, text: text, b: b }); }
    function push(id, label, share, kind) { q.push({ id: id, label: label, share: share, kind: kind }); }
    var cl = e.vinculo === 'companheiro' ? 'Companheiro(a)' : 'Cônjuge', c = e.classe, cs = 0, ds = 0;
    if (c === 'descendentes') {
      var estirpes = e.filhos > 0 && e.premortos > 0;
      var heads = e.filhos || (e.premortos ? e.premortos * e.netosPorPremorto : e.netos);
      need(e.filhos + e.premortos > 0 || e.netos > 0, 'classe descendentes sem descendentes');
      step('Base dos percentuais', 'A conta começa com 100% da herança líquida, após a apuração de eventual meação. A meação pertence ao sobrevivente e fica fora destas frações.', ['cc1829']);
      if (e.concDesc) {
        if (estirpes) {
          out.indet = true;
          out.faixa = 'indeterminado: a lei não indica como computar a quota do cônjuge quando há descendentes por estirpe';
          step('Concorrência com estirpes', out.faixa + '.', ['cc1832', 'cc1855', 'dout-repr']);
        }
        else {
          need(heads > 0, 'sem cabeças para a quota do cônjuge');
          var quota = e.reserva ? 0.25 : 1 / (heads + 1);
          step('Quota dentro da base de concorrência', 'Uma parte para o sobrevivente entre ' + (heads + 1) + ' pessoas: 1/' + (heads + 1) +
            (e.reserva ? '. Como o sobrevivente é ascendente de todos os filhos, aplica-se o piso de 1/4 da parcela concorrente.' :
              ' da parcela concorrente no cenário modelado.'), ['cc1832']);
          if (e.regimeEf === 'participacao_final') {
            out.indet = true;
            out.faixa = 'entre ' + U.pct(quota * e.pctPart / 100) + ' e ' + U.pct(quota) + ' da herança, conforme a corrente adotada';
            step('Base em discussão', out.faixa + '.', ['cc1829', 'cjf-enun270']);
          } else {
            var base = e.regimeEf === 'comunhao_parcial' ? e.pctPart / 100 : 1;
            cs = e.regimeEf === 'comunhao_parcial' ? quota * e.pctPart / 100 : quota;
            step('Quinhão sobre toda a herança', U.frac(quota) + ' × ' + U.pct(base) + ' = ' + U.frac(cs) + ' da herança (' + U.pct(cs) + '). ' +
              (e.regimeEf === 'comunhao_parcial' ? 'A base de concorrência contém só os bens particulares.' : 'Na separação convencional, a base é toda a herança.'),
              e.regimeEf === 'comunhao_parcial' ? ['cc1829', 'stj-resp1368123'] : ['cc1829', 'stj-resp1472945']);
          }
        }
      } else {
        var motivo = !e.conjDireito ? 'Não há sobrevivente com direito sucessório no cenário.' :
          e.regimeEf === 'comunhao_parcial' ? 'Na comunhão parcial, não há bens particulares para formar a base da concorrência.' :
            'O regime efetivo afasta a concorrência com descendentes.';
        step('Concorrência sucessória', motivo + ' A herança cabe aos descendentes.', ['cc1829', 'cc1830']);
      }
      if (!out.indet) {
        ds = 1 - cs;
        if (cs > 0) push('conj', cl, cs, 'conj');
        if (e.filhos > 0) {
          var st = e.filhos + e.premortos, each = ds / st, i, j;
          step('Divisão entre descendentes', 'O saldo de ' + U.pct(ds) + ' é dividido em ' + st +
            (e.premortos ? ' quotas de ramo' : ' quotas individuais') + ' de ' + U.frac(each) + ' da herança.' +
            (e.premortos ? ' Cada ramo cadastrado de filho falecido divide a quota em ' + e.netosPorPremorto +
              ' partes de ' + U.frac(each / e.netosPorPremorto) + '.' : ''), e.premortos ? ['cc1835', 'cc1855'] : ['cc1835']);
          for (i = 1; i <= e.filhos; i++) push('f' + i, 'Filho(a) ' + i, each, 'desc');
          for (i = 1; i <= e.premortos; i++) for (j = 1; j <= e.netosPorPremorto; j++) push('p' + i + 'n' + j, 'Neto(a) ' + j + ' (representa o filho ' + (e.filhos + i) + ')', each / e.netosPorPremorto, 'desc');
        } else {
          step('Netos por cabeça', 'O saldo de ' + U.pct(ds) + ' é dividido igualmente entre ' + heads + ' netos de mesmo grau. Cada um recebe ' +
            U.frac(ds / heads) + ' da herança.', ['cc1833', 'cc1835']);
          for (var k = 1; k <= heads; k++) push('n' + k, 'Neto(a) ' + k, ds / heads, 'desc');
        }
      }
    } else if (c === 'ascendentes') {
      cs = e.concAsc ? (e.pais === 2 ? 1 / 3 : 1 / 2) : 0;
      var rest = 1 - cs;
      step('Concorrência com ascendentes', e.concAsc ? 'O sobrevivente recebe ' + U.frac(cs) + ' da herança. ' +
        (e.pais === 2 ? 'Concorre com os dois pais.' : 'Concorre com um só genitor ou com ascendentes de grau maior.') :
        'Sem sobrevivente com direito sucessório, os ascendentes recebem a herança inteira.', ['cc1836', 'cc1837']);
      if (e.pais > 0) step('Grau mais próximo', 'O saldo de ' + U.pct(rest) + ' é dividido em ' + e.pais +
        (e.pais === 1 ? ' quota: ' : ' quotas iguais: ') + U.frac(rest / e.pais) + ' da herança por genitor.', ['cc1836']);
      if (cs > 0) push('conj', cl, cs, 'conj');
      if (e.pais > 0) { for (var m = 1; m <= e.pais; m++) push('asc' + m, e.pais === 2 ? (m === 1 ? 'Pai' : 'Mãe') : 'Genitor(a)', rest / e.pais, 'asc'); }
      else {
        var lines = (e.avosPat > 0 ? 1 : 0) + (e.avosMat > 0 ? 1 : 0), x; need(lines > 0, 'classe ascendentes sem ascendentes'); var ls = rest / lines;
        step('Divisão entre as linhas', 'O saldo de ' + U.pct(rest) + ' é repartido em ' + lines +
          (lines === 1 ? ' linha presente. ' : ' linhas presentes. ') +
          'Cada linha recebe ' + U.frac(ls) + ' da herança e divide essa quota entre seus ascendentes do mesmo grau.', ['cc1836']);
        for (x = 1; x <= e.avosPat; x++) push('ap' + x, 'Ascendente paterno ' + x, ls / e.avosPat, 'asc');
        for (x = 1; x <= e.avosMat; x++) push('am' + x, 'Ascendente materno ' + x, ls / e.avosMat, 'asc');
      }
    } else if (c === 'conjuge') {
      cs = 1; push('conj', cl, 1, 'conj');
      step('Herança integral do sobrevivente', 'Sem descendentes nem ascendentes, o sobrevivente com direito sucessório recebe 100% da herança.', ['cc1838', 'cc1830']);
    }
    else if (c === 'colaterais') {
      var tot = 2 * e.irmaosG + e.irmaosU, y; need(tot > 0, 'classe colaterais sem irmãos');
      step('Pesos dos irmãos', 'Neste cenário sem representação de irmão, cada irmão bilateral vale 2 pesos e cada unilateral vale 1. A soma é ' +
        e.irmaosG + ' × 2 + ' + e.irmaosU + ' × 1 = ' + tot + '. ' +
        (e.irmaosG ? 'Cada bilateral recebe ' + U.frac(2 / tot) + '. ' : '') +
        (e.irmaosU ? 'Cada unilateral recebe ' + U.frac(1 / tot) + '.' : ''), ['cc1840', 'cc1841']);
      for (y = 1; y <= e.irmaosG; y++) push('ig' + y, 'Irmão(ã) bilateral ' + y, 2 / tot, 'col');
      for (y = 1; y <= e.irmaosU; y++) push('iu' + y, 'Irmão(ã) unilateral ' + y, 1 / tot, 'col');
    } else if (c === 'colaterais4') {
      push('col4', 'Colaterais até o 4º grau (rateio não detalhado)', 1, 'col');
      step('Colaterais até o 4º grau', 'A classe é chamada. O grau de parentesco e a representação dos filhos de irmãos podem alterar a partilha. Use a aba 4ª classe · Colaterais para apurar os quinhões individuais.', ['cc1839', 'cc1840']);
    } else {
      push('pub', 'Ente público (art. 1.844)', 1, 'pub');
      step('Arrecadação, vacância e destinação', 'Sem sucessores identificados, passa-se pela arrecadação e pelo procedimento de herança jacente. A incorporação ao ente público segue os marcos legais, inclusive o prazo de cinco anos da abertura da sucessão.', ['cc1820', 'cc1822', 'cc1844']);
    }
    out.quinhoes = q; out.conjShare = cs; out.descShare = c === 'descendentes' ? ds : 0;
    return out;
  };
  M.partilha = { provides: ['indet', 'faixa', 'quinhoes', 'conjShare', 'descShare', 'memoriaPartilha'] };

  if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
