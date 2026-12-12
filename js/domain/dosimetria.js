/* Dosimetria no regime comum do CP. Unidade didática de 30 dias por mês, sem calendário de execução. */
(function (G) {
  'use strict';
  var L = G.LUME, D = L.dose = {};
  D.vetores = ['Culpabilidade', 'Antecedentes', 'Conduta social', 'Personalidade', 'Motivos', 'Circunstâncias', 'Consequências'];
  D.fracoes = ['0', '1/8', '1/6', '1/5', '1/4', '1/3', '1/2', '2/3'];
  D.novo = function () {
    return { dataFato: '2024-03-10', dataSentenca: '2026-03-10', culposo: false, detencao: false,
      menor21: false, maior70: false, violSexMulher: false, min: 24, max: 96, vetores: [], criterio: 'intervalo', meses: 3, motivo: '',
      confessa: false, ajuste: '0', aumento: '0', reducao: '0', violencia: false };
  };
  function validar(ok, msg) { if (!ok) throw new Error(msg); }
  function inteiro(n, min, max) { return Number.isInteger(n) && n >= min && n <= max; }
  function individual(c, s) {
    validar(L.util.isDate(c.dataFato) && L.util.isDate(c.dataSentenca) && c.dataSentenca >= c.dataFato, 'Informe datas válidas, com sentença a partir do fato.');
    var hist = D.historico(s, c), vetores = c.vetores.slice();
    if (Array.isArray(s.historico)) {
      vetores = vetores.filter(function (v) { return v !== 'Antecedentes'; });
      if (hist.antecedentes) vetores.push('Antecedentes');
    }
    validar(inteiro(c.min, 1, 480) && inteiro(c.max, c.min, 480), 'Informe limites de 1 a 480 meses, com o máximo igual ou superior ao mínimo.');
    var min = c.min * 30, max = c.max * 30, n = vetores.length;
    validar(new Set(vetores).size === n && vetores.every(function (v) { return D.vetores.includes(v); }), 'Circunstância inválida ou repetida.');
    if (c.criterio === 'livre' && n) validar(inteiro(c.meses, 1, 480), 'Indique o acréscimo total em meses inteiros.');
    var incremento = !n ? 0 : c.criterio === 'livre' ? c.meses * 30 :
      c.criterio === 'minimo' ? min * n / 6 : (max - min) * n / 8;
    var bruta = min + incremento, base = Math.min(bruta, max);
    var segunda = D.segunda(s, c, hist);
    // A primeira fase gera múltiplos exatos de 1/4 de dia. Só descartamos a fração ao fim da terceira.
    var num = Math.round(base * 4) * (segunda.den + segunda.num), den = 4 * segunda.den;
    var provisoria = num / den;
    num = Math.min(max * den, Math.max(min * den, num));
    var terceira = D.terceira(c, num, den);
    var ajuste = segunda.num ? (segunda.num > 0 ? '+' : '−') + Math.abs(segunda.num) + '/' + segunda.den : '0';
    var x = { n: n, vetores: vetores, hist: hist, incremento: incremento, bruta: bruta, base: base, provisoria: provisoria,
      inter: num / den, segunda: segunda, ajuste: ajuste, passos: terceira.passos, exata: terceira.exata,
      pena: terceira.pena, prazo: L.calc.termoPenal(terceira.pena / 360) };
    x.prazos = D.prazos(c, x);
    x.avisos = hist.avisos.concat(segunda.avisos, terceira.avisos);
    if (hist.reincidencias > 0 && c.culposo) x.avisos.push('Crime culposo. Verifique separadamente a natureza da reincidência para a segunda fase e para os benefícios.');
    if (c.culposo && ((c.art61 || []).length || (c.art62 || []).length)) x.avisos.push('Confira a compatibilidade das agravantes selecionadas com o crime culposo.');
    if ((c.causas || []).some(function (a) { return a.tipo === 'arrependimento'; }) && (c.art65 || []).includes('III, b'))
      x.avisos.push('Possível dupla valoração da reparação do dano nos arts. 16 e 65, III, b.');
    if (x.prazos && x.prazos.erro) x.avisos.push(x.prazos.erro);
    if (x.prazos && x.prazos.primeiro) x.avisos.push('Prazo superado na simulação. Examine a extinção da punibilidade antes de usar a pena no concurso.');
    if (!Array.isArray(s.historico) && s.reincidente && vetores.includes('Antecedentes')) x.avisos.push('Possível dupla valoração. Cadastre os títulos e confira se são condenações diferentes.');
    if (c.culposo && (c.causas || []).some(function (a) { return a.tipo === 'tentativa'; })) x.avisos.push('Tentativa incompatível com o modelo de crime culposo comum.');
    if (c.violSexMulher && !c.violencia) x.avisos.push('Confira se o fato também implica violência ou grave ameaça à pessoa para o art. 44.');
    if ((n || segunda.num || c.ajuste !== '0' || c.aumento !== '0' || c.reducao !== '0' || (c.causas || []).length) && !c.motivo.trim()) x.avisos.push('Falta fundamentação individual. Registre o fato, a norma e o peso adotado.');
    return x;
  }
  D.calcular = function (s) {
    validar(inteiro(s.crimes.length, 1, 8), 'Use de um a oito crimes.');
    var itens = s.crimes.map(function (c, i) {
      try { return individual(c, s); }
      catch (e) { throw new Error('Crime ' + (i + 1) + ' · ' + e.message); }
    });
    var penas = itens.map(function (x) { return x.pena; }), n = penas.length;
    var soma = penas.reduce(function (a, b) { return a + b; }, 0), maior = Math.max.apply(null, penas);
    var total = soma, frac = 0, exasperada = 0;
    if (n > 1) {
      validar(['material', 'formal_proprio', 'formal_improprio', 'continuado', 'especifico'].includes(s.tipo), 'Escolha a espécie de concurso.');
      if (s.tipo === 'especifico') {
        validar(s.vitimasDistintas && s.crimes.every(function (c) { return !c.culposo && c.violencia; }),
          'A continuidade específica exige vítimas distintas e crimes dolosos com violência ou grave ameaça à pessoa. Confira cada crime.');
        frac = Number(s.fracEspecial || 10);
        validar([10,12,15,20,30,40,60,90,120].includes(frac), 'Fração fora da faixa simulada.');
        exasperada = Math.floor(maior * (60 + frac) / 60);
        total = Math.min(exasperada, soma);
      } else if (s.tipo === 'formal_proprio' || s.tipo === 'continuado') {
        var cont = s.tipo === 'continuado';
        frac = cont ? L.fracoesConcurso.cont[Math.min(n, 7)] : L.fracoesConcurso.formal[Math.min(n, 6)];
        exasperada = Math.floor(maior * (60 + frac) / 60);
        total = cont ? exasperada : Math.min(soma, exasperada);
      }
    }
    validar(Number.isSafeInteger(soma) && Number.isSafeInteger(total) && maior <= Number.MAX_SAFE_INTEGER / 180, 'A combinação excede a escala segura de cálculo.');
    var efeitos = D.efeitos(s, itens, total), multas = D.multas(s);
    var avisos = multas.avisos.concat(efeitos.avisos);
    if (n > 1 && s.tipo === 'especifico') {
      if (!(s.notaEspecial || '').trim()) avisos.push('Fundamente o aumento da continuidade específica pelas circunstâncias concretas do art. 71, parágrafo único.');
      if (multas.itens.length) {
        multas.total = null;
        avisos.push('Continuidade específica. Multas mostradas por crime, sem total automático.');
      }
    }
    itens.forEach(function (x, i) {
      x.avisos.forEach(function (a) { avisos.push('Crime ' + (i + 1) + ' · ' + a); });
    });
    if (n > 1 && s.tipo.indexOf('formal') === 0 && s.crimes.some(function (c) { return c.dataFato !== s.crimes[0].dataFato; }))
      avisos.push('O concurso formal pressupõe unidade de ação ou omissão. Confira as datas distintas.');
    if (n > 1 && s.tipo === 'formal_improprio' && s.crimes.some(function (c) { return c.culposo; }))
      avisos.push('Desígnios autônomos exigem dolo. Revise o concurso formal impróprio.');
    if (n > 1 && s.tipo === 'continuado' && total > soma) avisos.push('A exasperação excedeu a soma. Examine a incidência do cúmulo mais favorável no caso concreto.');
    return { itens: itens, maior: maior, soma: soma, frac: frac, exasperada: exasperada, total: total, avisos: avisos,
      efeitos: efeitos, multas: multas, regime: efeitos.regime, substituicao: efeitos.substituicao, sursis: efeitos.sursis };
  };
})(typeof window !== 'undefined' ? window : globalThis);
