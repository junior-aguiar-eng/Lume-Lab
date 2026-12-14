/* Microecossistema: Concurso de crimes (Direito Penal). Regra inteira em DSL, sem cálculo em JS. */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  L.fracoesConcurso = {
    formal: { 2: 10, 3: 12, 4: 15, 5: 20, 6: 30 },
    cont: { 2: 10, 3: 12, 4: 15, 5: 20, 6: 30, 7: 40 }
  };
  function parPena(id, div, fonte, precedente, instituto) {
    var opcoes = O([['faixa', 'Uma faixa de penas possíveis'], ['valor', 'Um valor determinado para este cenário']]);
    var resposta = ['if', '$faixaLegal', 'faixa', 'valor'];
    return [
      { id: id + '-lei', leitura: 'lei', div: div, par: id, q: 'Considerando só o Código Penal, o que se obtém neste caso de ' + instituto + '?',
        opts: opcoes, correct: resposta, expl: 'O intervalo vai de {pisoLegal|meses} a {tetoLegal|meses}.', b: [fonte] },
      { id: id, div: div, q: 'Com a escala do STJ para ' + instituto + ', o que se obtém?',
        opts: opcoes, correct: resposta, expl: 'A gradação pelo número de crimes leva a {penaFinal|meses}.', b: [precedente] }
    ];
  }
  var opcoesLimite = O([['aberto', 'Falta o critério de agregação'], ['sim', 'Sim'], ['nao', 'Não']]);
  var respostaLimite = ['if', ['eq', '$sursis', null], 'aberto', ['if', '$sursis', 'sim', 'nao']];
  function acervo(autonomos) {
    return {
      id: autonomos ? 'acervo-dois-fins' : 'acervo-fim-unico', title: 'As obras em depósito',
      state: { especie: autonomos ? 'formal_improprio' : 'formal_proprio', nCrimes: 2, penaGrave: 24, penaDemais: 24 },
      facts: 'Ao julgar a apelação de Leandro, o tribunal recebe como incontroversos dois delitos patrimoniais, praticados mediante uma única ação de subtração de um lote de obras pertencentes a dois colecionadores. A pena de cada delito foi fixada em 24 meses. ' +
        (autonomos ? 'O juízo reconheceu, com apoio nas mensagens anteriores ao fato, que Leandro formulara e reunira na mesma ação dois objetivos independentes, um contra cada titular.' : 'A prova acolhida demonstra que Leandro perseguiu um único objetivo ao se apoderar do lote. O tribunal afastou a existência de vontades independentes dirigidas a cada patrimônio.') +
        ' O recurso discute somente o regime do concurso. Se couber exasperação, considere o aumento de um sexto.',
      outcome: { label: 'Qual pena privativa de liberdade resulta do concurso?', correct: ['if', ['eq', '$penaFinal', 28], '28', '48'],
        options: O([['28', '28 meses'], ['48', '48 meses']]) },
      question: 'Qual fundamento sustenta a decisão sobre o concurso?', correct: '$especie',
      options: [
        { v: 'material', l: 'Há concurso material porque cada patrimônio atingido corresponde a uma ação distinta.', feedback: 'A pluralidade de patrimônios pode explicar os dois crimes, mas a ação única já foi fixada no julgamento.' },
        { v: 'formal_proprio', l: 'A unidade de ação e de propósito permite aplicar uma das penas, acrescida de um sexto.', feedback: 'A unidade de propósito precisa ser demonstrada. Objetivos autônomos afastam a exasperação nesse caso.' },
        { v: 'continuado', l: 'A identidade de tempo e de local une as subtrações em continuidade delitiva.', feedback: 'O art. 71 exige mais de uma ação ou omissão. O caso descreve uma só ação.' },
        { v: 'formal_improprio', l: 'Os desígnios autônomos em ação dolosa única levam à aplicação cumulativa das penas.', feedback: 'A cumulação por essa via depende de desígnios autônomos. O número de vítimas, isoladamente, não os prova.' }
      ],
      issue: 'A pluralidade de delitos em uma só ação conduz à soma ou à exasperação?',
      rule: 'O art. 70 do CP distingue a ação única sem desígnios autônomos da ação dolosa que executa desígnios autônomos. No primeiro caso, aplica-se uma das penas idênticas com aumento de um sexto até metade, observado o teto da soma. No segundo, as penas são cumuladas.',
      explanation: autonomos ? 'As mensagens demonstram dois objetivos independentes. Apesar da unidade de ação, somam-se 24 e 24 meses.' : 'A prova afasta objetivos independentes. A fração indicada acrescenta quatro meses à pena de 24, abaixo da soma de 48.',
      conclusion: 'O tribunal deve fixar a pena resultante em {penaFinal|meses}.', basis: ['cp70', 'cp69', 'cp71']
    };
  }

  function retiradas(numero) {
    return {
      id: 'retiradas-' + numero, title: 'Os livros da mesma coleção',
      state: { especie: 'continuado', nCrimes: numero, penaGrave: 30, especifico: false },
      facts: 'Durante a mesma semana, Nilo subtraiu volumes de uma coleção particular em visitas sucessivas ao mesmo depósito. A sentença reconheceu a unidade de plano, a semelhança das condições e uma infração por visita. A pena individual foi fixada em 30 meses. O recurso não impugna os fatos reconhecidos na sentença. A condenação abrange ' +
        (numero === 2 ? 'duas retiradas. A terceira retirada descrita na denúncia foi objeto de absolvição por insuficiência de provas.' : 'três retiradas, todas comprovadas. A defesa pede que a última seja desconsiderada apenas por ter ocorrido na mesma semana.') +
        ' No capítulo da dosimetria submetido a recurso, resta aplicar a fração da continuidade.',
      outcome: { label: 'Qual deve ser a pena resultante?', correct: ['if', ['eq', '$penaFinal', 35], '35', '36'],
        options: O([['35', '35 meses'], ['36', '36 meses']]) },
      question: 'Que critério deve orientar o tribunal?', correct: ['if', ['eq', '$nCrimes', 2], 'duas', 'tres'],
      options: [
        { v: 'tres', l: 'Três crimes reconhecidos justificam o acréscimo de um quinto sobre 30 meses.', feedback: 'A fração de um quinto pressupõe três infrações reconhecidas na condenação. A descrição na denúncia é insuficiente.' },
        { v: 'soma', l: 'Somam-se as penas de todas as visitas, pois cada subtração exigiu nova ação.', feedback: 'A pluralidade de ações é compatível com o crime continuado. O enunciado fixa a unidade de plano e as condições semelhantes.' },
        { v: 'duas', l: 'Duas infrações reconhecidas autorizam o aumento de um sexto sobre 30 meses.', feedback: 'A fração de um sexto corresponde a duas infrações. A proximidade temporal não elimina uma terceira infração comprovada.' },
        { v: 'sem', l: 'A unidade de plano absorve as subtrações posteriores e conserva a pena de 30 meses.', feedback: 'A continuidade submete os delitos a uma forma de cálculo conjunto com exasperação.' }
      ],
      issue: 'Quantas infrações integram a continuidade reconhecida na sentença?',
      rule: 'Para a continuidade comum, o art. 71, caput, do CP prevê aumento de um sexto a dois terços. Segundo a Súmula 659 do STJ, a fração é de um sexto para dois delitos e de um quinto para três.',
      explanation: numero === 2 ? 'A absolvição impede contar a terceira imputação para aumentar a pena. Sobre os 30 meses incidem cinco meses de acréscimo.' : 'As três subtrações foram reconhecidas. A semelhança temporal integra a continuidade, sem suprimir o terceiro delito. O acréscimo é de seis meses.',
      conclusion: 'Aplicada a fração correspondente aos fatos reconhecidos, a pena resulta em {penaFinal|meses}.', basis: ['cp71', 'stj-sum659']
    };
  }

  L.registry.register({
    id: 'penal.concurso', area: 'penal', titulo: 'Concurso de crimes',
    pergunta: 'Como se somam as penas de vários crimes?',
    assuntos: ['penas'], termos: ['concurso material', 'concurso formal', 'crime continuado'],
    sub: 'Cúmulo material, exasperação e continuidade delitiva',
    oque: 'Escolha a espécie de concurso, o número de crimes e as penas. Compare o resultado com a soma das penas e veja onde o cúmulo benéfico entra.',
    vars: [
      { id: 'especie', label: 'Espécie de concurso', type: 'select', def: 'formal_proprio', options: O([['material', 'Concurso material (art. 69)'], ['formal_proprio', 'Concurso formal próprio (art. 70, 1ª parte)'], ['formal_improprio', 'Concurso formal impróprio (art. 70, 2ª parte)'], ['continuado', 'Crime continuado (art. 71)']]) },
      { id: 'nCrimes', label: 'Número de crimes', type: 'int', def: 3, min: 2, max: 8 },
      { id: 'penaGrave', label: 'Pena do crime mais grave (meses)', type: 'num', def: 60, min: 6, max: 480, step: 6, probe: [12, 60, 120] },
      { id: 'penaDemais', label: 'Pena de cada um dos demais (meses)', type: 'num', def: 36, min: 6, max: 480, step: 6, probe: [6, 36, 72], showWhen: ['ne', '$especie', 'continuado'] },
      { id: 'penaMinima', label: 'Pena mínima cominada a cada crime (meses)', type: 'num', def: 12, min: 1, max: 120, step: 1, probe: [6, 12, 24] },
      { id: 'especifico', label: 'Dolosos com violência ou grave ameaça contra vítimas diferentes', type: 'bool', def: false, showWhen: ['eq', '$especie', 'continuado'] }
    ],
    divergencias: [
      { id: 'con-formal', situacao: 'integracao', st: 'pendente', resultados: ['penaFinal'],
        lei: ['cp70', 'cp69'], aplicacao: ['juris-fracoes'], textos: ['cp:70', 'cp:69'],
        hipotese: 'Faixa legal de {pisoLegal|meses} a {tetoLegal|meses}, limitada à soma das penas.',
        porque: 'O art. 70 permite aumento de 1/6 a 1/2. O STJ usa o número de crimes para escolher a fração. A soma das penas limita também o resultado aplicado.' },
      { id: 'con-continuidade', situacao: 'integracao', st: 'pendente', resultados: ['penaFinal'],
        lei: ['cp71'], aplicacao: ['stj-sum659'], textos: ['cp:71'],
        hipotese: 'Faixa legal de {pisoLegal|meses} a {tetoLegal|meses}.',
        porque: 'O art. 71, caput, permite aumento de 1/6 a 2/3. A Súmula 659 do STJ gradua a fração pelo número de infrações reconhecidas na continuidade comum.' },
      { id: 'con-suspensao', situacao: 'integracao', st: 'pendente', resultados: ['sursis'],
        lei: ['lei9099-89'], aplicacao: ['stj-sum243'], textos: ['l9099:89'],
        hipotese: 'critério de agregação não explicitado no art. 89',
        porque: 'Para o limite de um ano, somam-se as mínimas no concurso material e no formal impróprio. No formal próprio e na continuidade, aplica-se o aumento mínimo de 1/6. O resultado trata apenas desse limite e não garante a suspensão.' }
    ],
    rules: [
      {
        id: 'base', set: {
          demais: ['if', ['eq', '$especie', 'continuado'], '$penaGrave', '$penaDemais'],
          soma: ['add', '$penaGrave', ['mul', ['sub', '$nCrimes', 1], '$demais']],
          /* frações em sexagésimos (1/6 = 10/60 … 2/3 = 40/60): a multiplicação seguida de uma única divisão evita resíduos de ponto flutuante */
          frac60Formal: ['map', ['min', '$nCrimes', 6], L.fracoesConcurso.formal],
          frac60Cont: ['map', ['min', '$nCrimes', 7], L.fracoesConcurso.cont],
          fracFormal: ['div', '$frac60Formal', 60],
          fracCont: ['div', '$frac60Cont', 60],
          exasFormal: ['div', ['mul', '$penaGrave', ['add', 60, '$frac60Formal']], 60],
          cumuloBenefico: ['and', ['eq', '$especie', 'formal_proprio'], ['lt', '$soma', '$exasFormal']],
          indet: ['and', ['eq', '$especie', 'continuado'], '$especifico']
        }
      },
      {
        // Fatores totais em sextos: 7/6 no piso, 9/6 ou 10/6 no teto.
        id: 'intervalo', set: {
          formal: ['eq', '$especie', 'formal_proprio'],
          comum: ['and', ['eq', '$especie', 'continuado'], ['not', '$especifico']],
          pisoLegal: ['min', '$soma', ['div', ['mul', '$penaGrave', 7], 6]],
          tetoLegal: ['min', '$soma', ['div', ['mul', '$penaGrave', ['if', '$formal', 9, 10]], 6]]
        }
      },
      { id: 'escala-formal', div: 'con-formal',
        set: { graduarFormal: ['and', '$formal', ['lt', '$pisoLegal', '$tetoLegal']] },
        lei: { graduarFormal: false } },
      { id: 'escala-comum', div: 'con-continuidade', set: { graduarComum: '$comum' }, lei: { graduarComum: false } },
      {
        id: 'final', set: {
          faixaLegal: ['and', ['or', '$formal', '$comum'], ['lt', '$pisoLegal', '$tetoLegal'], ['not', ['or', '$graduarFormal', '$graduarComum']]],
          penaGraduada: ['if', ['in', '$especie', 'material', 'formal_improprio'], '$soma',
            ['if', '$formal', ['min', '$exasFormal', '$soma'],
              ['if', '$especifico', '$pisoLegal', ['div', ['mul', '$penaGrave', ['add', 60, '$frac60Cont']], 60]]]],
          penaMin: ['if', '$faixaLegal', '$pisoLegal', '$penaGraduada'],
          penaMax: ['if', '$faixaLegal', '$tetoLegal', ['if', '$indet', ['min', ['mul', '$penaGrave', 3], '$soma'], '$penaMin']],
          penaFinal: ['if', '$faixaLegal', null, '$penaMin'],
          // O alerta de cumprimento acompanha a condenação simulada nas duas leituras.
          limite40: ['gt', ['if', '$indet', '$penaMax', '$penaGraduada'], 480]
        }
      },
      {
        id: 'requisito', div: 'con-suspensao',
        lei: { sursis: ['if', ['gt', '$penaMinima', 12], false, null] },
        set: {
          minTotal: ['if', ['in', '$especie', 'material', 'formal_improprio'], ['mul', '$nCrimes', '$penaMinima'], ['div', ['mul', '$penaMinima', 70], 60]],
          sursis: ['le', '$minTotal', 12]
        }
      },
      { id: 'm-mat', when: ['eq', '$especie', 'material'], say: [{ k: 'lei', t: 'Cúmulo material', x: 'Várias ações ou omissões e vários crimes: as penas se somam. Total: {soma|meses}.', b: ['cp69'] }] },
      { id: 'm-formal', when: ['eq', '$especie', 'formal_proprio'], say: [{ k: 'lei', t: 'Exasperação', x: 'Uma só ação ou omissão e vários crimes, sem desígnios autônomos: aplica-se a pena do mais grave aumentada de um sexto até metade. Aumento aplicado: {fracFormal|frac}.', b: ['cp70'] }, { k: 'juris', tone: 'warn', t: 'Gradação do aumento', x: 'No concurso formal, graduar a fração pelo número de crimes é prática jurisprudencial, sem enunciado sumulado. A tabela do laboratório (2: 1/6; 3: 1/5; 4: 1/4; 5: 1/3; 6 ou mais: 1/2) segue o REsp 2.046.123/MT e o HC 352.613/SP.', b: ['juris-fracoes'] }] },
      { id: 'm-ben', when: '$cumuloBenefico', say: [{ k: 'lei', tone: 'alert', t: 'Cúmulo material benéfico', x: 'A soma ({soma|meses}) é menor que a pena exasperada ({exasFormal|meses}). A regra do art. 70, parágrafo único, impede que o concurso formal prejudique o réu.', b: ['cp70'] }] },
      { id: 'm-imp', when: ['eq', '$especie', 'formal_improprio'], say: [{ k: 'lei', t: 'Desígnios autônomos', x: 'Se a ação ou omissão é dolosa e os crimes resultam de desígnios autônomos, as penas se somam, como no concurso material.', b: ['cp70'] }] },
      { id: 'm-cont', when: ['and', ['eq', '$especie', 'continuado'], ['not', '$especifico']], say: [{ k: 'lei', t: 'Continuidade delitiva', x: 'Crimes da mesma espécie, em condições de tempo, lugar e modo de execução semelhantes, são tratados como um só, com aumento de um sexto a dois terços. Aumento aplicado: {fracCont|frac}.', b: ['cp71'] }, { k: 'juris', t: 'Fração pelo número de infrações', x: 'O STJ adota a teoria mista. Além das condições objetivas, exige unidade de desígnios, aqui pressuposta. A Súmula 659 do STJ fixa o aumento conforme o número de delitos: 1/6 para dois, 1/5 para três, 1/4 para quatro, 1/3 para cinco, 1/2 para seis e 2/3 para sete ou mais.', b: ['stj-sum659', 'stj-hc1117534'] }] },
      { id: 'm-esp', when: '$especifico', say: [{ k: 'lei', tone: 'alert', fm: true, t: 'Continuidade específica: faixa', x: 'Em crimes dolosos com violência ou grave ameaça contra vítimas diferentes, o juiz avalia as circunstâncias do caso e pode elevar a pena até o triplo, sem ultrapassar a soma das penas ({soma|meses}). O laboratório considera penas iguais e usa o aumento de um sexto como ponto de partida didático. A faixa vai de {penaMin|meses} a {penaMax|meses}.', b: ['cp71', 'cp70'] }] },
      { id: 'm-497', when: ['eq', '$especie', 'continuado'], say: [{ k: 'juris', t: 'Prescrição na continuidade', x: 'Para a prescrição, não se computa o acréscimo da continuação: usa-se a pena imposta na sentença.', b: ['stf-sum497'] }] },
      { id: 'm-119', say: [{ k: 'lei', t: 'Extinção da punibilidade no concurso', x: 'A extinção da punibilidade, a prescrição inclusive, incide sobre a pena de cada crime isoladamente, e não sobre a pena resultante do concurso.', b: ['cp119'] }] },
      { id: 'm-40', when: '$limite40', say: [{ k: 'lei', tone: 'warn', t: 'Limite de 40 anos', x: 'O cumprimento das penas privativas de liberdade não pode ultrapassar 40 anos, ainda que a soma seja maior.', b: ['cp75'] }] },
      { id: 'm-sursis', when: ['eq', '$sursis', true], say: [{ k: 'lei', t: 'Suspensão condicional do processo em tese cabível', x: 'Pena mínima efetiva de {minTotal|meses}, não superior a um ano. Os demais requisitos do art. 89 não são examinados.', b: ['lei9099-89', 'stj-sum243'] }] },
      { id: 'm-nsursis', when: ['eq', '$sursis', false], say: [
        { when: ['ne', '$especie', 'continuado'], k: 'juris', t: 'Suspensão do processo afastada pelo concurso', x: 'A soma ou a exasperação da pena mínima ({minTotal|meses}) ultrapassa um ano.', b: ['stj-sum243'] },
        { when: ['eq', '$especie', 'continuado'], k: 'juris', t: 'Suspensão do processo afastada pela continuidade', x: 'A pena mínima com o aumento mínimo de 1/6 ({minTotal|meses}) ultrapassa um ano.', b: ['stj-sum243', 'stf-sum723'] }
      ] }
    ],
    results: [
      { id: 'penaFinal', label: 'Pena resultante', expr: '$penaFinal', fmt: 'meses', type: 'kpi', hideWhen: '$indet' },
      { id: 'penaMin', label: 'Mínimo da faixa', expr: '$penaMin', fmt: 'meses', type: 'kpi', hideWhen: ['not', '$indet'] },
      { id: 'penaMax', label: 'Máximo da faixa', expr: '$penaMax', fmt: 'meses', type: 'kpi', hideWhen: ['not', '$indet'] },
      { id: 'soma', label: 'Soma das penas (referência)', expr: '$soma', fmt: 'meses', type: 'row' },
      { id: 'sursis', label: 'Suspensão do processo em tese cabível', expr: '$sursis', fmt: 'bool', type: 'row' },
      { id: 'lim40', label: 'Pena ou máximo da faixa acima de 40 anos', expr: '$limite40', fmt: 'bool', type: 'row' }
    ],
    key: ['penaFinal', 'penaMin', 'penaMax', 'sursis'],
    invariants: [
      { id: 'faixa', t: 'Mínimo não excede o máximo', expr: ['le', '$penaMin', '$penaMax'] },
      { id: 'maior', t: 'A pena resultante nunca é menor que a do crime mais grave', expr: ['ge', '$penaMin', '$penaGrave'] },
      { id: 'especifico-teto', t: 'Na continuidade específica, o máximo não supera a soma', when: '$indet', expr: ['le', '$penaMax', '$soma'] },
      { id: 'formal-teto', t: 'O concurso formal próprio nunca supera a soma', when: ['eq', '$especie', 'formal_proprio'], expr: ['le', '$penaMin', '$soma'] }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      {
        id: 'comb', type: 'combiner', title: 'Espécie × número de crimes', rows: { var: 'especie' }, cols: { var: 'nCrimes', vals: [2, 3, 4, 5, 6, 7, 8] },
        cell: { expr: '$penaMin', fmt: 'meses', indetWhen: '$indet' }, note: 'Pena resultante com as penas atuais. No crime continuado, a faixa do parágrafo único não aparece aqui.'
      },
      {
        id: 'cmp', type: 'comparison', title: 'Espécies de concurso', items: [
          { id: 'material', label: 'Material', a: ['eq', '$especie', 'material'] }, { id: 'formal_proprio', label: 'Formal próprio', a: ['eq', '$especie', 'formal_proprio'] },
          { id: 'formal_improprio', label: 'Formal impróprio', a: ['eq', '$especie', 'formal_improprio'] }, { id: 'continuado', label: 'Continuado', a: ['eq', '$especie', 'continuado'] }
        ],
        rows: [
          { l: 'Conduta', v: { material: 'Duas ou mais ações ou omissões', formal_proprio: 'Uma só ação ou omissão', formal_improprio: 'Uma só ação ou omissão, com desígnios autônomos', continuado: 'Duas ou mais ações, da mesma espécie, em condições semelhantes' }, b: ['cp69', 'cp70', 'cp71'] },
          { l: 'Sistema', v: { material: 'Cúmulo material', formal_proprio: 'Exasperação', formal_improprio: 'Cúmulo material', continuado: 'Exasperação' }, b: ['cp69', 'cp70', 'cp71'] },
          { l: 'Aumento legal', v: { material: 'Não há', formal_proprio: '1/6 até 1/2', formal_improprio: 'Não há', continuado: '1/6 a 2/3; até o triplo no parágrafo único' }, b: ['cp70', 'cp71'] },
          { l: 'Garantia contra prejuízo', v: { material: 'Não se aplica', formal_proprio: 'Cúmulo material benéfico (art. 70, p.u.)', formal_improprio: 'Não se aplica', continuado: 'Observam-se o art. 70, p.u., e o art. 75 na hipótese específica' }, b: ['cp70', 'cp71'] },
          { l: 'Prescrição', v: { material: 'Por crime, isoladamente', formal_proprio: 'Por crime, isoladamente', formal_improprio: 'Por crime, isoladamente', continuado: 'Pela pena imposta, sem o acréscimo (Súm. 497 STF)' }, b: ['cp119', 'stf-sum497'] }
        ]
      },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [acervo(false), retiradas(2), acervo(true), retiradas(3)] }
    ],
    recall: [
      ...parPena('q-formal', 'con-formal', 'cp70', 'juris-fracoes', 'concurso formal próprio'),
      ...parPena('q-cont', 'con-continuidade', 'cp71', 'stj-sum659', 'continuidade comum'),
      { id: 'q-limite-lei', leitura: 'lei', div: 'con-suspensao', par: 'q-limite', q: 'Só pelo art. 89, o conjunto dos crimes atende ao limite de um ano?',
        opts: opcoesLimite, correct: respostaLimite, expl: 'O dispositivo fixa o limite, mas não diz como agregar as penas mínimas.', b: ['lei9099-89'] },
      { id: 'q-limite', div: 'con-suspensao', q: 'Pelo critério da Súmula 243 do STJ, o conjunto atende ao limite de um ano?',
        opts: opcoesLimite, correct: respostaLimite, expl: 'O mínimo considerado é de {minTotal|meses}. Ainda é preciso examinar os demais requisitos.', b: ['stj-sum243'] },
      { id: 'q-sist', q: 'Qual é o sistema de aplicação da pena nesta espécie?', opts: O([['cumulo', 'Cúmulo material'], ['exas', 'Exasperação']]), correct: ['if', ['in', '$especie', 'material', 'formal_improprio'], 'cumulo', 'exas'], expl: 'Material e formal impróprio somam; formal próprio e continuado exasperam.', b: ['cp69', 'cp70', 'cp71'] },
      { id: 'q-ben', q: 'O cúmulo material benéfico altera a pena neste cenário?', when: ['eq', '$especie', 'formal_proprio'], opts: O([['sim', 'Sim, a soma é menor'], ['nao', 'Não']]), correct: ['if', '$cumuloBenefico', 'sim', 'nao'], expl: 'Soma: {soma|meses}. Exasperada: {exasFormal|meses}.', b: ['cp70'] }
    ],
    cases: [{ id: 'c1', titulo: 'Mesma pena, números diferentes', partes: ['Foram ', { v: 'nCrimes' }, ' crimes, o mais grave com ', { v: 'penaGrave' }, ' meses, em ', { v: 'especie' }, '. ', { t: 'Pena: {penaMin|meses}. Soma: {soma|meses}.' }], pergunta: 'Aumente o número de crimes e veja em que ponto a regra de exasperação encosta na soma.' }],
    tests: [
      { n: 'CON-1 · três crimes', s: { especie: 'formal_proprio', penaGrave: 60, penaDemais: 60, nCrimes: 3 }, e: { penaFinal: 72 }, lei: { penaMin: 70, penaMax: 90, penaFinal: null } },
      { n: 'CON-1 · teto absorve a faixa', s: { especie: 'formal_proprio', penaGrave: 60, penaDemais: 6, nCrimes: 2 }, e: { penaFinal: 66 }, lei: { penaFinal: 66 } },
      { n: 'CON-2 · sete delitos, mínimo abstrato distinto da pena concreta', s: { especie: 'continuado', nCrimes: 7, penaGrave: 60, penaMinima: 10 }, e: { penaFinal: 100, sursis: true }, lei: { penaMin: 70, penaMax: 100, penaFinal: null, sursis: null } },
      { n: 'CON-3 · dois mínimos de oito meses', s: { especie: 'material', nCrimes: 2, penaMinima: 8 }, e: { minTotal: 16, sursis: false }, lei: { sursis: null } },
      { n: 'v0.2.1 · Fração do continuado exibida: três crimes, 1/5', s: { especie: 'continuado', nCrimes: 3, penaGrave: 60 }, e: { fracCont: 0.2 } },
      { n: 'v0.2.1 · Art. 75: 40 anos e meio mês excedem o limite', s: { especie: 'material', nCrimes: 2, penaGrave: 240, penaDemais: 240.5 }, e: { limite40: true } },
      { n: 'v0.2.1 · Súm. 723: mínimo de 10 meses + 1/6 = 11,67 admite', s: { especie: 'continuado', nCrimes: 2, penaMinima: 10 }, e: { minTotal: 70 / 6, sursis: true } },
      { n: 'v0.2.1 · Súm. 723: mínimo de 11 meses + 1/6 = 12,83 impede', s: { especie: 'continuado', nCrimes: 2, penaMinima: 11 }, e: { minTotal: 77 / 6, sursis: false }, msgs: ['m-nsursis'] },
      { n: 'Formal: 3 crimes, 1/5 (60 → 72 meses)', s: { especie: 'formal_proprio', nCrimes: 3, penaGrave: 60, penaDemais: 60 }, e: { fracFormal: 0.2, penaFinal: 72 } },
      { n: 'Formal: 4 crimes, 1/4', s: { especie: 'formal_proprio', nCrimes: 4, penaGrave: 60, penaDemais: 60 }, e: { penaFinal: 75 } },
      { n: 'Formal: 5 crimes, 1/3', s: { especie: 'formal_proprio', nCrimes: 5, penaGrave: 60, penaDemais: 60 }, e: { penaFinal: 80 } },
      { n: 'Formal: 6 crimes, 1/2 (teto do art. 70)', s: { especie: 'formal_proprio', nCrimes: 6, penaGrave: 60, penaDemais: 60 }, e: { penaFinal: 90 } },
      { n: 'Formal: 7 crimes continua em 1/2', s: { especie: 'formal_proprio', nCrimes: 7, penaGrave: 60, penaDemais: 60 }, e: { penaFinal: 90 } },
      { n: 'Continuado (Súm. 659): 2 crimes, 1/6', s: { especie: 'continuado', nCrimes: 2, penaGrave: 60 }, e: { penaFinal: 70 }, msgs: ['m-cont'] },
      { n: 'Continuado: 4 crimes, 1/4', s: { especie: 'continuado', nCrimes: 4, penaGrave: 60 }, e: { penaFinal: 75 } },
      { n: 'Continuado: 5 crimes, 1/3', s: { especie: 'continuado', nCrimes: 5, penaGrave: 60 }, e: { penaFinal: 80 } },
      { n: 'Continuado: 6 crimes, 1/2', s: { especie: 'continuado', nCrimes: 6, penaGrave: 60 }, e: { penaFinal: 90 } },
      { n: 'Continuado: 7 crimes, 2/3 exatos (sem resíduo de ponto flutuante)', s: { especie: 'continuado', nCrimes: 7, penaGrave: 60 }, e: { penaFinal: 100 } },
      { n: 'Art. 75: 40 anos exatos não excedem o limite', s: { especie: 'material', nCrimes: 2, penaGrave: 240, penaDemais: 240 }, e: { penaFinal: 480, limite40: false }, nomsgs: ['m-40'] },
      { n: 'Art. 75: acima de 40 anos aciona o limite', s: { especie: 'material', nCrimes: 2, penaGrave: 240, penaDemais: 246 }, e: { limite40: true }, msgs: ['m-40'] },
      { n: 'Soma igual à exasperação: não há cúmulo benéfico', s: { especie: 'formal_proprio', nCrimes: 2, penaGrave: 60, penaDemais: 10 }, e: { soma: 70, exasFormal: 70, cumuloBenefico: false }, nomsgs: ['m-ben'] },
      { n: 'Lei 9.099, art. 89 e Súm. 243: mínimo somado de 12 meses admite', s: { especie: 'material', nCrimes: 2, penaMinima: 6 }, e: { minTotal: 12, sursis: true }, msgs: ['m-sursis'], nomsgs: ['m-nsursis'] },
      { n: 'Mínimo somado de 14 meses impede', s: { especie: 'material', nCrimes: 2, penaMinima: 7 }, e: { sursis: false }, msgs: ['m-nsursis'] },
      { n: 'Desígnios autônomos: mensagem própria, sem exasperação', s: { especie: 'formal_improprio', nCrimes: 2, penaGrave: 60, penaDemais: 36 }, msgs: ['m-imp'], nomsgs: ['m-formal'] },
      { n: 'Material soma as penas', s: { especie: 'material', nCrimes: 3, penaGrave: 60, penaDemais: 36 }, e: { soma: 132, penaFinal: 132, sursis: false }, msgs: ['m-mat'] },
      { n: 'Formal próprio: 2 crimes, 1/6', s: { especie: 'formal_proprio', nCrimes: 2, penaGrave: 60, penaDemais: 36 }, e: { penaFinal: 70, cumuloBenefico: false }, msgs: ['m-formal'] },
      { n: 'Cúmulo benéfico prevalece', s: { especie: 'formal_proprio', nCrimes: 2, penaGrave: 60, penaDemais: 6 }, e: { soma: 66, penaFinal: 66, cumuloBenefico: true }, msgs: ['m-ben'] },
      { n: 'Formal impróprio soma', s: { especie: 'formal_improprio', nCrimes: 2, penaGrave: 60, penaDemais: 36 }, e: { penaFinal: 96 } },
      { n: 'Continuado: 3 crimes, 1/5', s: { especie: 'continuado', nCrimes: 3, penaGrave: 60 }, e: { penaFinal: 72, indet: false }, msgs: ['m-cont', 'm-497'] },
      { n: 'Continuado: 7 ou mais, 2/3', s: { especie: 'continuado', nCrimes: 8, penaGrave: 60 }, e: { penaFinal: 100 } },
      { n: 'Específico com dois crimes: a soma limita o triplo', s: { especie: 'continuado', nCrimes: 2, penaGrave: 60, especifico: true }, e: { indet: true, penaMin: 70, penaMax: 120, soma: 120 }, msgs: ['m-esp'], nomsgs: ['m-cont'] },
      { n: 'Específico com dois crimes: a soma afasta o alerta de cumprimento', s: { especie: 'continuado', nCrimes: 2, penaGrave: 180, especifico: true }, e: { penaMax: 360, limite40: false }, nomsgs: ['m-40'] },
      { n: 'Específico com quatro crimes: o triplo limita a faixa antes da soma', s: { especie: 'continuado', nCrimes: 4, penaGrave: 180, especifico: true }, e: { penaMax: 540, soma: 720, limite40: true }, msgs: ['m-40'] },
      { n: 'Continuado específico: faixa até o triplo', s: { especie: 'continuado', nCrimes: 3, penaGrave: 60, especifico: true }, e: { indet: true, penaMin: 70, penaMax: 180 }, msgs: ['m-esp'] },
      { n: 'Limite de 40 anos', s: { especie: 'material', nCrimes: 8, penaGrave: 300, penaDemais: 300 }, e: { limite40: true }, msgs: ['m-40'] },
      { n: 'Suspensão: formal com mínimo de 6 meses cabe', s: { especie: 'formal_proprio', penaMinima: 6 }, e: { sursis: true } },
      { n: 'Suspensão: formal com mínimo de 12 meses não cabe', s: { especie: 'formal_proprio', penaMinima: 12 }, e: { sursis: false } },
      { n: 'Suspensão: material com dois mínimos de 6 meses cabe', s: { especie: 'material', nCrimes: 2, penaMinima: 6 }, e: { sursis: true } }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
