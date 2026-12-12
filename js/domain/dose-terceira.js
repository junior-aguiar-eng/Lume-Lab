/* A incidência de cada causa é premissa do exercício. Os fatores são
   multiplicados como frações de inteiros até o descarte final do art. 11. */
(function (G) {
  'use strict';
  var L = G.LUME, D = L.dose;
  var amplas = ['1/3', '2/5', '1/2', '3/5', '2/3'];
  var curtas = ['1/6', '1/5', '1/4', '1/3'];
  var livres = D.fracoes.filter(function (v) { return v !== '0'; }).concat(['2/5', '3/5']);
  D.tiposCausa = {
    mais: { nome: 'Aumento específico', mais: true, op: livres.concat(['1/1', '2/1']) },
    menos: { nome: 'Diminuição específica', op: livres },
    tentativa: { nome: 'Tentativa', op: amplas, art: 14, dica: 'Indique quanto do percurso de execução foi realizado. Quanto mais próximo da consumação, menor costuma ser a redução. Salvo regra específica, de 1/3 a 2/3.' },
    arrependimento: { nome: 'Arrependimento posterior', op: amplas, art: 16, dica: 'Exige reparação ou restituição voluntária até o recebimento da denúncia ou queixa e ausência de violência ou grave ameaça à pessoa.' },
    participacao: { nome: 'Participação de menor importância', op: curtas, art: 29, dica: 'Examine a relevância da colaboração do partícipe. Justifique a redução entre 1/6 e 1/3.' },
    semi: { nome: 'Semi-imputabilidade', op: amplas, art: 26, dica: 'Fundamente a capacidade reduzida ao tempo do fato e a fração de 1/3 a 2/3.' },
    erro: { nome: 'Erro de proibição evitável', op: curtas, art: 21, dica: 'Examine a possibilidade de alcançar a consciência da ilicitude. O erro inevitável isenta de pena.' },
    privilegio: { nome: 'Privilégio da Parte Especial', op: livres, especial: true, dica: 'Informe o tipo penal e sua faixa legal. Use apenas se a consequência for redução fracionária.' }
  };
  function dias(v) { return v.toLocaleString('pt-BR', { maximumFractionDigits: 4 }) + ' d'; }
  D.terceira = function (c, num, den) {
    var avisos = [], passos = [], linhas = [], vistos = new Set();
    function incluir(tipo, fracao, fonte, especial) {
      var def = D.tiposCausa[tipo];
      if (!def || !def.op.includes(fracao)) throw new Error('Fração incompatível com a causa selecionada.');
      var f = fracao.split('/').map(Number);
      var chave = def.art ? tipo : (fonte || '').trim().toLowerCase();
      if (chave && vistos.has(chave)) avisos.push('Possível dupla valoração em ' + def.nome + '. Verifique a autonomia dos fundamentos.');
      vistos.add(chave);
      if (tipo === 'arrependimento' && c.violencia) throw new Error('O art. 16 exige crime sem violência ou grave ameaça à pessoa.');
      linhas.push({ nome: def.nome + (fonte ? ' · ' + fonte : ''), mais: !!def.mais, especial: especial,
        n: f[0], d: f[1], fracao: fracao });
    }
    if (c.aumento && c.aumento !== '0') incluir('mais', c.aumento, '', false);
    if (c.reducao && c.reducao !== '0') incluir('menos', c.reducao, '', false);
    (c.causas || []).forEach(function (x) {
      var def = D.tiposCausa[x.tipo];
      if (!def) throw new Error('Selecione uma causa válida.');
      if (!(x.fundamento || '').trim()) avisos.push('Justifique a incidência e a fração de ' + def.nome.toLowerCase() + '.');
      incluir(x.tipo, x.fracao, x.fundamento, def.especial || (!def.art && x.parte === 'especial'));
    });
    var n = BigInt(num), d = BigInt(den);
    [true, false].forEach(function (mais) {
      var grupo = linhas.filter(function (x) { return x.mais === mais; });
      var especiais = grupo.filter(function (x) { return x.especial; });
      var escolhida;
      if (especiais.length > 1) {
        if (mais ? c.limitaMais : c.limitaMenos) {
          escolhida = especiais.reduce(function (x, y) { return x.n * y.d >= y.n * x.d ? x : y; });
          passos.push('Art. 68, parágrafo único · prevalece ' + escolhida.fracao + ' entre as causas de ' + (mais ? 'aumento' : 'diminuição') + ' da Parte Especial.');
        } else avisos.push('Fundamente a cumulação das causas de ' + (mais ? 'aumento' : 'diminuição') + ' da Parte Especial. Compare a alternativa do art. 68.');
      }
      grupo.forEach(function (x) {
        if (escolhida && x.especial && x !== escolhida) {
          passos.push(x.nome + ' (' + x.fracao + ') afastada pela limitação.');
          return;
        }
        var anterior = dias(Number(n) / Number(d));
        n *= BigInt(x.d + (mais ? x.n : -x.n)); d *= BigInt(x.d);
        passos.push(x.nome + ' · ' + anterior + ' × (1 ' + (mais ? '+' : '−') + ' ' + x.fracao + ') = ' + dias(Number(n) / Number(d)));
      });
    });
    if (!passos.length) passos.push('Sem causa especial. A pena intermediária se mantém.');
    var pena = Number(n / d);
    if (pena < 1 || !Number.isSafeInteger(pena)) throw new Error('Resultado fora da escala de dias inteiros. Revise as causas cumuladas.');
    return { pena: pena, exata: Number(n) / Number(d), passos: passos, avisos: avisos };
  };

  /* O valor unitário é uma quantidade de trigésimos do salário. Arredondar
     uma vez por crime evita perder centavos a cada dia-multa. */
  D.multas = function (s) {
    var itens = [], avisos = [], total = 0, invalida = false;
    s.crimes.forEach(function (c, i) {
      if (!c.multa) return;
      var m = c.multa, sal = Math.round(m.salario * 100), nome = 'Crime ' + (i + 1);
      function falha(msg) { invalida = true; avisos.push(nome + ' · ' + msg); }
      if (!Number.isInteger(m.dias) || m.dias < 10 || m.dias > 360) return falha('Use de 10 a 360 dias-multa no regime comum.');
      if (!(sal > 0 && sal <= 100000000 && sal / 100 === m.salario)) return falha('Informe o salário mínimo ao tempo do fato em reais e centavos.');
      if (!Number.isInteger(m.cota) || m.cota < 1 || m.cota > 150) return falha('Valor diário entre 1/30 e 5 salários mínimos.');
      var fator = Math.round(m.fator * 100);
      if (!(fator >= 100 && fator <= 300 && fator / 100 === m.fator)) return falha('Use fator de 1 a 3 com até duas casas decimais.');
      if (fator > 100 && (m.cota !== 150 || !m.ineficaz)) return falha('Para majorar, simule o valor diário máximo e justifique a ineficácia da multa máxima.');
      if (!(m.economia || '').trim()) avisos.push(nome + ' · Falta fundamentar o valor diário e eventual majoração à luz da situação econômica.');
      var produto = sal * m.cota * m.dias * fator;
      var valor = Math.floor((produto + 1500) / 3000);
      itens.push({ indice: i, dias: m.dias, salario: sal, cota: m.cota, fator: m.fator, valor: valor, produto: produto });
      total += valor;
    });
    if (!itens.length || invalida) total = null;
    var continuidade = s.crimes.length > 1 && s.tipo === 'continuado' && itens.length > 0;
    var fracao = 0;
    if (continuidade && !invalida) {
      var primeiro = itens[0];
      if (itens.length !== s.crimes.length || itens.some(function (x) { return x.salario !== primeiro.salario || x.cota !== primeiro.cota || x.fator !== primeiro.fator; })) {
        total = null;
        avisos.push('Continuidade com multas ausentes ou critérios econômicos diferentes. Examine a multa de referência antes de exasperar.');
      } else {
        fracao = L.fracoesConcurso.cont[Math.min(itens.length, 7)];
        var maior = itens.reduce(function (a, b) { return a.dias >= b.dias ? a : b; });
        total = Number((BigInt(maior.produto) * BigInt(60 + fracao) + 90000n) / 180000n);
        avisos.push('Continuidade comum · simulação por exasperação da maior multa, sujeita à conferência do caso e do critério de arredondamento.');
      }
    }
    return { itens: itens, avisos: avisos, total: total, continuidade: continuidade, fracao: fracao };
  };
  if (L.normas) [
    [14, 'Tentativa. Salvo disposição contrária, redução de um a dois terços.'],
    [16, 'Arrependimento posterior. Reparação ou restituição voluntária até o recebimento da acusação, sem violência ou grave ameaça à pessoa, reduz a pena de um a dois terços.'],
    [26, 'Capacidade de entendimento ou autodeterminação reduzida nas condições do parágrafo único permite redução de um a dois terços.'],
    [29, 'Participação de menor importância permite redução de um sexto a um terço (§ 1º).'],
    [49, 'No regime geral, 10 a 360 dias-multa. O valor unitário vai de um trigésimo a cinco vezes o maior salário mínimo mensal vigente ao tempo do fato.'],
    [60, 'Pondera-se principalmente a situação econômica. Se a multa máxima for ineficaz por esse motivo, admite-se aumento até o triplo.'],
    [72, 'No concurso de crimes, aplicam-se as multas distinta e integralmente.']
  ].forEach(function (p) {
    var id = 'cp' + p[0];
    if (!L.normas[id]) L.normas[id] = { id: id, ref: 'CP, art. ' + p[0], sint: p[1], tipo: 'lei', st: 'conferida', conf: '2026-12-11',
      fonte: 'Câmara dos Deputados · Código Penal atualizado', url: 'https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-2848-7-dezembro-1940-412868-normaatualizada-pe.html' };
  });
})(typeof window !== 'undefined' ? window : globalThis);
