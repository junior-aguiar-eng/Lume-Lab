/* Microecossistema: Prescrição disciplinar (Administrativo, Lei 8.112/1990). Mesmo relógio genérico dos outros labs, com interrupção de 140 dias. */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  var pen = ['map', '$penalidade', { advertencia: 'Advertência (180 dias)', suspensao: 'Suspensão (2 anos)', demissao: 'Demissão e afins (5 anos)' }];
  var opcoesCiencia = O([['chefia', 'A ciência da chefia imediata'], ['competente', 'A ciência da autoridade competente para instaurar'], ['aberto', 'O texto não identifica quem precisa conhecer o fato']]);
  var opcoesInterrupcao = O([['interrompido', 'Continua interrompido até a decisão final'], ['integral', 'Voltou a correr por inteiro no 141º dia'], ['saldo', 'Voltou a correr apenas pelo saldo anterior']]);
  var desfechoPad = {
    label: 'Na data examinada, a prescrição impede a aplicação da sanção?',
    correct: ['if', '$prescrita', 'impede', 'prossegue'],
    options: O([['impede', 'Sim, a pretensão punitiva está prescrita'], ['prossegue', 'Não, o prazo da pretensão punitiva ainda não se esgotou']])
  };

  function relatorio(ciencia) {
    var tempestivo = ciencia === '2025-12-10';
    return {
      id: 'relatorio-' + ciencia, title: 'O relatório recebido pela reitoria',
      state: { penalidade: 'advertencia', crime: false, instaurado: false, dataCiencia: ciencia, referencia: '2026-04-10' },
      facts: 'Em 10/06/2025, uma servidora de universidade federal descumpriu dever funcional. A chefia imediata, sem competência para instaurar procedimento disciplinar, ficou sabendo no mesmo dia. O relatório identificando o fato e a servidora chegou ao reitor, única autoridade com competência de instauração, em {dataCiencia|date}. Não houve sindicância punitiva ou PAD. Em {referencia|date}, o reitor consulta a assessoria. Admita que cabe apenas advertência, sob a Lei 8.112/1990, e que a infração não constitui crime.',
      outcome: desfechoPad,
      question: 'Qual parecer calcula corretamente o prazo nesta consulta?',
      correct: ['if', '$prescrita', 'esgotado', 'aberto'],
      options: [
        { v: 'chefia', l: 'A ciência da chefia direta em junho basta para iniciar os 180 dias, mesmo que ela não possa instaurar a apuração.', feedback: 'A Súmula 635 do STJ toma como marco a ciência da autoridade competente para a abertura do procedimento.' },
        { v: 'aberto', l: 'Desde que o reitor recebeu o relatório, passaram menos de 180 dias. Ainda há tempo para instaurar validamente a apuração.', feedback: 'Essa conclusão exige comparar a data de ciência do reitor com a da consulta. Se os 180 dias já passaram, a instauração posterior não recupera o prazo.' },
        { v: 'protocolo', l: 'O envio do relatório vale como sindicância punitiva e interrompe a prescrição durante 140 dias.', feedback: 'A comunicação da notícia não é instauração válida de sindicância punitiva nem de PAD.' },
        { v: 'esgotado', l: 'Os 180 dias contados da ciência do reitor já se completaram sem ato interruptivo.', feedback: 'A ausência de interrupção não basta. O tempo desde a ciência do reitor deve exceder o prazo para a advertência.' }
      ],
      issue: 'Qual ciência inicia o prazo para aplicar advertência a servidora estatutária federal?',
      rule: 'O art. 142, III e § 1º, da Lei 8.112/1990 fixa o prazo de 180 dias. A Súmula 635 do STJ considera a ciência pela autoridade competente para a abertura do procedimento.',
      explanation: 'O reitor conheceu o fato em {dataCiencia|date}. A ciência da chefia em junho não antecipou o início da contagem. Sem procedimento interruptivo, o vencimento nominal é {limite|date}.',
      conclusion: tempestivo ? 'Na consulta de {referencia|date}, o reitor ainda pode promover a apuração, com observância do contraditório e da ampla defesa.' : 'Na consulta de {referencia|date}, a prescrição já impede a sanção. A instauração nesse momento não reabre os 180 dias.',
      basis: ['l8112-142', 'l8112-142-3', 'stj-sum635']
    };
  }

  function comissao(atoPunitivo) {
    return {
      id: atoPunitivo ? 'portaria-pad' : 'portaria-investigacao', title: 'A portaria da autarquia',
      state: { penalidade: 'suspensao', crime: false, dataCiencia: '2023-01-10', instaurado: atoPunitivo, dataInstauracao: '2024-12-02', decidido: false, referencia: '2026-05-12' },
      facts: 'Em {dataCiencia|date}, a autoridade competente de uma autarquia federal recebeu prova de infração sujeita a suspensão, sem tipificação penal. Em 02/12/2024, publicou a primeira e única portaria sobre o caso. ' + (atoPunitivo ? 'Ela instaurou validamente PAD ordinário para apurar responsabilidade de servidor identificado, com comissão regularmente designada e garantia de defesa.' : 'Ela abriu investigação preliminar sigilosa destinada apenas a colher informações, sem acusação nem possibilidade de aplicar sanção.') + ' Em {referencia|date}, a corregedoria constatou que os trabalhos prosseguiam sem julgamento e sem qualquer outra instauração. O servidor alegou prescrição.',
      outcome: desfechoPad,
      question: 'Que efeito temporal decorre da natureza da portaria?',
      correct: ['if', '$instaurado', 'interrompe', 'investiga'],
      options: [
        { v: 'saldo', l: 'A portaria congelou o saldo até então disponível. Depois de 140 dias, retomou-se apenas o tempo restante.', feedback: 'Uma instauração punitiva válida interrompe o prazo; após o período sumular ele recomeça por inteiro. Uma investigação preliminar sequer produz essa interrupção.' },
        { v: 'interrompe', l: 'O primeiro procedimento punitivo válido interrompeu a contagem. Após 140 dias sem conclusão, passou a correr novo biênio integral.', feedback: 'Esse regime exige sindicância punitiva ou PAD validamente instaurado. É decisivo examinar o conteúdo da portaria.' },
        { v: 'investiga', l: 'A portaria só autorizou coleta preliminar de informações. O biênio seguiu correndo desde a ciência pela autoridade.', feedback: 'Essa tese pressupõe portaria estritamente investigativa. A instauração formal e válida de PAD produz efeito interruptivo.' },
        { v: 'julgamento', l: 'A publicação de uma portaria mantém a prescrição interrompida até a decisão final, ainda que o processo dure vários anos.', feedback: 'A Súmula 635 do STJ fixa a retomada após 140 dias para o procedimento punitivo válido que não terminou. Uma medida exploratória tampouco interrompe indefinidamente.' }
      ],
      issue: 'A providência adotada antes do fim do biênio teve natureza investigativa ou punitiva?',
      rule: 'A suspensão disciplinar prescreve em dois anos (Lei 8.112/1990, art. 142, II). A primeira instauração válida de sindicância punitiva ou PAD interrompe o prazo. Ele volta a correr por inteiro após 140 dias se não houver conclusão (art. 142, § 3º, e Súmula 635 do STJ).',
      explanation: atoPunitivo ? 'O PAD foi instaurado antes do termo original, 10/01/2025. O 140º dia foi {seg140|date}. O biênio voltou a correr em {retomada|date}, 141º dia. A consulta de {referencia|date} ocorreu antes que se completassem dois anos de nova contagem.' : 'A comissão só apurava informações. Sem instauração punitiva, o biênio iniciado em {dataCiencia|date} se esgotou em {limite|date}.',
      conclusion: atoPunitivo ? 'Em {referencia|date}, rejeita-se a alegação de prescrição. O PAD pode prosseguir, sem antecipação do juízo sobre a responsabilidade.' : 'Em {referencia|date}, acolhe-se a prescrição da pretensão punitiva. O expediente preliminar não preservou o prazo para sancionar.',
      basis: ['l8112-142', 'l8112-142-3', 'stj-sum635']
    };
  }

  L.registry.register({
    id: 'ca.pad', area: 'ca', titulo: 'Prescrição no processo disciplinar',
    pergunta: 'A punição disciplinar ainda é possível?',
    assuntos: ['disciplinar', 'prazos'], termos: ['PAD', 'prescrição disciplinar'],
    sub: 'Lei 8.112/1990, art. 142, e a Súmula 635 do STJ',
    oque: 'Escolha a penalidade e arraste a ciência, a instauração e a decisão. O prazo para na instauração válida e recomeça por inteiro depois de 140 dias, se o processo não terminar.',
    vars: [
      { id: 'penalidade', label: 'Penalidade em tese aplicável', type: 'select', def: 'demissao', options: O([['advertencia', 'Advertência'], ['suspensao', 'Suspensão'], ['demissao', 'Demissão, cassação e destituição']]) },
      { id: 'crime', label: 'O fato também é crime', type: 'bool', def: false },
      { id: 'penaAbs', label: 'Pena máxima do crime (anos)', type: 'num', def: 4, min: 0.5, max: 30, step: 0.5, probe: [1, 2, 6, 10, 14], showWhen: '$crime' },
      { id: 'dataCiencia', label: 'Ciência do fato pela autoridade competente para instaurar', type: 'date', def: '2019-02-10', help: 'O prazo começa quando a autoridade competente para instaurar toma conhecimento, e não na data do fato.' },
      { id: 'instaurado', label: 'Houve instauração de PAD ordinário', type: 'bool', def: true },
      { id: 'dataInstauracao', label: 'Primeira instauração válida do PAD ordinário', type: 'date', def: '2019-06-01', notBefore: 'dataCiencia', showWhen: '$instaurado', probe: ['2019-06-01', '2019-09-01', '2019-02-10'] },
      { id: 'decidido', label: 'Houve decisão final', type: 'bool', def: false, showWhen: '$instaurado' },
      { id: 'dataDecisao', label: 'Data da decisão final', type: 'date', def: '2024-03-01', notBefore: 'dataInstauracao', showWhen: ['and', '$instaurado', '$decidido'], probe: ['2024-03-01', '2019-09-01'] },
      { id: 'referencia', label: 'Data de referência (hoje)', type: 'date', def: '2026-12-10', notBefore: 'dataCiencia' },
      { id: 'cienciaChefia', label: 'A chefia sem competência para instaurar também conheceu o fato', type: 'bool', def: false,
        showWhen: ['and', ['not', '$crime'], ['or', ['not', '$instaurado'], ['gt', '$dataInstauracao', '$referencia']]] },
      { id: 'dataChefia', label: 'Ciência da chefia sem competência para instaurar', type: 'date', def: '', notAfter: 'dataCiencia',
        showWhen: '$cienciaChefia', probe: ['2018-08-10', '2019-02-10'], help: 'Informe a data da notícia recebida pela chefia antes ou no mesmo dia da ciência da autoridade competente.' }
    ],
    divergencias: [
      { id: 'pad-ciencia', situacao: 'integracao', st: 'validada',
        textos: ['l8112:142'], lei: ['l8112-142'], aplicacao: ['stj-sum635'],
        hipotese: 'O § 1º não identifica qual das duas ciências inicia a contagem.',
        porque: 'A Súmula 635 do STJ adota a ciência da autoridade competente para instaurar o procedimento. A notícia anterior à chefia sem essa competência não antecipa o prazo.' },
      { id: 'pad-interrupcao', situacao: 'restricao', st: 'validada',
        textos: ['l8112:142'], lei: ['l8112-142-3'], aplicacao: ['stj-sum635', 'l8112-152'],
        hipotese: 'Leitura isolada dos §§ 3º e 4º do art. 142',
        porque: 'O § 3º menciona a decisão final. No PAD federal ordinário sem decisão, a Súmula 635 do STJ limita a interrupção a 140 dias. No 141º dia recomeça o prazo integral, independentemente do saldo anterior.' }
    ],
    rules: [
      {
        id: 'prazo', set: {
          termoCrime: ['if', ['gt', '$penaAbs', 12], 20, ['if', ['gt', '$penaAbs', 8], 16, ['if', ['gt', '$penaAbs', 4], 12, ['if', ['gt', '$penaAbs', 2], 8, ['if', ['ge', '$penaAbs', 1], 4, 3]]]]],
          chave: ['if', '$crime', ['cat', 'crime', '$termoCrime'], '$penalidade']
        }
      },
      { id: 'relogio', call: 'padClock', with: { term: ['map', '$chave', { advertencia: { d: 180 }, suspensao: { y: 2 }, demissao: { y: 5 }, crime3: { y: 3 }, crime4: { y: 4 }, crime8: { y: 8 }, crime12: { y: 12 }, crime16: { y: 16 }, crime20: { y: 20 } }] } },
      { id: 'ciencia', set: {
        duasCiencias: ['and', '$cienciaChefia', ['lt', '$dataChefia', '$dataCiencia']],
        inicio: '$dataCiencia'
      } },
      // O relógio mantém a cronologia da aplicação. A leitura isolada não usa os marcos que dependem da súmula.
      { id: 'contraste-ciencia', div: 'pad-ciencia', when: '$duasCiencias',
        set: { inicio: '$inicio', limite: '$limite', prescrita: '$prescrita' },
        lei: { inicio: null, limite: null, prescrita: null } },
      { id: 'contraste-interrupcao', div: 'pad-interrupcao',
        when: ['and', ['not', '$crime'], ['ne', '$seg140', ''], ['gt', '$referencia', '$seg140'], ['not', '$decOcorrida']],
        set: { retomada: '$retomada', limite: '$limite', prescrita: '$prescrita' },
        lei: { retomada: '', limite: null, prescrita: false } },
      { id: 'm-prazo', when: ['not', '$crime'], say: [{ k: 'lei', t: 'Prazo da infração', x: 'Cinco anos para demissão, cassação de aposentadoria ou disponibilidade e destituição; dois anos para suspensão; cento e oitenta dias para advertência. Prazo aplicável: {termoTxt}.', b: ['l8112-142'] }] },
      { id: 'm-crime', when: '$crime', say: [{ k: 'lei', t: 'Prazo da lei penal', x: 'Quando a infração disciplinar também é crime, aplicam-se os prazos da lei penal. Prazo aplicável: {termoTxt}.', b: ['l8112-142-2'] }, { k: 'lei', tone: 'warn', t: 'Pena máxima em abstrato', x: 'O laboratório aplica o art. 109 do CP à pena máxima em abstrato. Não considera condenação, pena concreta ou causas especiais de redução.', b: ['cp109'] }] },
      { id: 'm-ini', when: ['ne', '$inicio', null], say: [{ k: 'juris', t: 'Termo inicial', x: 'A ciência do fato pela autoridade competente é o marco inicial. O motor conta dias corridos, exclui o dia do começo e inclui o do vencimento. A data exibida é nominal: o art. 238 da Lei 8.112 prevê prorrogação para o primeiro dia útil seguinte quando não há expediente no vencimento; o calendário da repartição não integra o modelo.', b: ['stj-sum635', 'l8112-142', 'l8112-238'] }] },
      { id: 'm-chefia', when: ['and', '$duasCiencias', ['ne', '$inicio', null]], say: [{ k: 'juris', t: 'Duas datas de ciência', x: 'A chefia recebeu a notícia em {dataChefia|date}, mas não podia instaurar o procedimento. O prazo começa com a ciência da autoridade competente em {dataCiencia|date}.', b: ['l8112-142', 'stj-sum635'] }] },
      { id: 'm-semins', when: ['and', ['not', '$insOcorrida'], ['ne', '$inicio', null]], say: [{ k: 'juris', t: 'Sem instauração até a referência', x: 'Na ausência de sindicância punitiva ou PAD validamente instaurado até a consulta, o prazo continua a correr desde a ciência da autoridade competente.', b: ['l8112-142-3', 'stj-sum635'] }] },
      { id: 'm-int', when: ['and', ['ne', '$seg140', ''], ['or', '$decOcorrida', ['ne', '$retomada', '']]], say: [{ k: 'juris', t: 'Interrupção e retomada', x: 'A primeira instauração válida interrompe o prazo. Se o processo não terminar em 140 dias, o prazo volta a correr por inteiro. Fim dos 140 dias: {seg140|date}.', b: ['stj-sum635', 'l8112-142-3'] }, { k: 'juris', tone: 'warn', t: 'Origem do prazo de 140 dias', x: 'No PAD federal ordinário, o limite reúne 60 dias para conclusão, até 60 de prorrogação justificada e 20 para julgamento a partir do recebimento dos autos. O limite não presume que houve prorrogação.', b: ['stj-sum635', 'l8112-152'] }] },
      { id: 'm-dec', when: ['and', '$decOcorrida', ['ne', '$seg140', '']], say: [{ k: 'juris', t: 'Decisão final', x: 'A decisão final dentro da interrupção encerra a corrida do prazo. Se vier depois dos 140 dias, o prazo já recomeçou e deve ser verificado até a decisão.', b: ['l8112-142-3', 'stj-sum635'] }] },
      { id: 'm-prescrita', when: ['eq', '$prescrita', true], say: [{ k: 'lei', tone: 'alert', t: 'Prescrição consumada', x: 'Pela contagem nominal, o prazo se esgotou antes da conclusão. Vencimento: {limite|date}.', b: ['l8112-142'] }] },
      { id: 'm-pmal', say: [{ k: 'doutrina', tone: 'warn', t: 'Servidor estadual e militar', x: 'Para servidores estaduais e militares, prazos e interrupção dependem da lei estadual. O laboratório usa a Lei 8.112 como referência federal e não incorpora o estatuto estadual.', b: ['est-pmal'] }] },
      { id: 'sintese', set: {
        interrompida: ['and', ['ne', '$seg140', ''], ['not', '$decOcorrida'], ['or', ['eq', '$retomada', ''], ['le', '$referencia', '$seg140']]],
        situacao: ['if', ['eq', '$inicio', null], null, ['if', '$prescrita', 'Prescrita', ['if', '$decOcorrida', 'Decidida a tempo', ['if', '$interrompida', 'Prazo interrompido', 'Em curso']]]]
      } }
    ],
    results: [
      { id: 'pen', label: 'Penalidade', expr: pen, type: 'row' },
      { id: 'inicio', label: 'Termo inicial da prescrição', expr: '$inicio', fmt: 'date', type: 'row', hideWhen: ['not', '$duasCiencias'] },
      { id: 'situ', label: 'Situação', expr: '$situacao', type: 'kpi' },
      { id: 'prazo', label: 'Prazo', expr: '$termoTxt', type: 'kpi' },
      { id: 'limite', label: 'Vencimento nominal', expr: '$limite', fmt: 'date', type: 'kpi', hideWhen: ['eq', '$limite', null] },
      { id: 'seg', label: '140º dia desde a instauração', expr: '$seg140', fmt: 'date', type: 'row', hideWhen: ['eq', '$seg140', ''] },
      { id: 'ret', label: 'Retomada da contagem (141º dia)', expr: '$retomada', fmt: 'date', type: 'row', hideWhen: ['eq', '$retomada', ''] }
    ],
    key: ['situ', 'prazo', 'limite'],
    predict: { result: 'situ', pergunta: 'Neste cenário, a pretensão punitiva disciplinar está prescrita?' },
    invariants: [
      { id: 'sem-ins', t: 'Sem instauração, só há um intervalo e ele não é interrompido', when: ['not', '$instaurado'], expr: ['eq', '$seg140', ''] }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      { id: 'tl', type: 'timeline', title: 'Linha do tempo', bars: 'tlBars', marks: 'tlMarks' },
      {
        id: 'cmp', type: 'comparison', title: 'Prazos do art. 142', items: [{ id: 'advertencia', label: 'Advertência', a: ['eq', '$penalidade', 'advertencia'] }, { id: 'suspensao', label: 'Suspensão', a: ['eq', '$penalidade', 'suspensao'] }, { id: 'demissao', label: 'Demissão e afins', a: ['eq', '$penalidade', 'demissao'] }],
        rows: [
          { l: 'Prazo', v: { advertencia: '180 dias', suspensao: '2 anos', demissao: '5 anos' }, b: ['l8112-142'] },
          { l: 'Termo inicial', v: { advertencia: 'Ciência do fato pela autoridade', suspensao: 'Ciência do fato pela autoridade', demissao: 'Ciência do fato pela autoridade' }, b: ['l8112-142', 'stj-sum635'] },
          { l: 'Interrupção', v: { advertencia: 'Instauração válida; retoma após 140 dias', suspensao: 'Instauração válida; retoma após 140 dias', demissao: 'Instauração válida; retoma após 140 dias' }, b: ['stj-sum635', 'l8112-142-3'] },
          { l: 'Infração também crime', v: { advertencia: 'Aplica-se o prazo da lei penal', suspensao: 'Aplica-se o prazo da lei penal', demissao: 'Aplica-se o prazo da lei penal' }, b: ['l8112-142-2'] }
        ]
      },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [relatorio('2025-09-10'), comissao(true), relatorio('2025-12-10'), comissao(false)] }
    ],
    recall: [
      { id: 'q-ciencia-lei', leitura: 'lei', div: 'pad-ciencia', par: 'q-ciencia',
        q: 'A chefia sem poder de instauração soube do fato em {dataChefia|date} e a autoridade competente em {dataCiencia|date}. Qual ciência o art. 142, § 1º, identifica expressamente como marco inicial?',
        opts: opcoesCiencia, correct: ['if', ['eq', '$inicio', null], 'aberto', 'competente'], expl: 'O texto diz que o fato se tornou conhecido, sem identificar o destinatário da notícia.', b: ['l8112-142'] },
      { id: 'q-ciencia', div: 'pad-ciencia',
        q: 'Segundo a Súmula 635 do STJ, qual ciência inicia a prescrição neste caso?',
        opts: opcoesCiencia, correct: ['if', ['eq', '$inicio', null], 'aberto', 'competente'], expl: 'O marco é {inicio|date}, quando soube do fato quem tinha competência para instaurar o procedimento.', b: ['stj-sum635'] },
      { id: 'q-interrupcao-lei', leitura: 'lei', div: 'pad-interrupcao', par: 'q-interrupcao',
        q: 'Passaram mais de 140 dias da instauração válida e tempestiva do PAD ordinário sem decisão final. Pela letra isolada do art. 142, §§ 3º e 4º, o que ocorreu com o prazo?',
        opts: opcoesInterrupcao, correct: ['if', '$interrompida', 'interrompido', 'integral'], expl: 'A lei menciona a decisão final e não fixa expressamente um limite de dias para a interrupção.', b: ['l8112-142-3'] },
      { id: 'q-interrupcao', div: 'pad-interrupcao',
        q: 'Segundo a Súmula 635 do STJ, o que ocorreu com o prazo após o 140º dia sem decisão final?',
        opts: opcoesInterrupcao, correct: ['if', '$interrompida', 'interrompido', 'integral'], expl: 'O novo prazo integral começou em {retomada|date}. O vencimento nominal é {limite|date}.', b: ['stj-sum635', 'l8112-152'] },
      { id: 'q-sit', q: 'Neste cenário, a pretensão punitiva disciplinar prescreveu?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$prescrita', 'sim', 'nao'],
        expl: ['if', ['and', '$decOcorrida', ['ne', '$seg140', ''], ['eq', '$limite', null]],
          'A decisão final ocorreu durante a interrupção, até o 140º dia. O prazo não voltou a correr. Por isso, não há novo vencimento a calcular.',
          'Vencimento nominal: {limite|date}. Prazo: {termoTxt}.'],
        b: ['l8112-142', 'stj-sum635'] },
      { id: 'q-140', q: 'Depois de quantos dias da primeira instauração válida e tempestiva do PAD ordinário o prazo recomeça por inteiro, se o processo não terminou?', when: ['ne', '$seg140', ''], opts: O([['100', '100 dias'], ['140', '140 dias'], ['180', '180 dias']]), correct: '140', expl: 'Após os 140 dias de interrupção, o 141º dia já conta para o novo prazo integral (Súmula 635 do STJ).', b: ['stj-sum635'] }
    ],
    cases: [{ id: 'c1', titulo: 'Ciência, instauração e decisão', partes: ['O fato chegou ao conhecimento da autoridade em ', { v: 'dataCiencia' }, ' e a penalidade em tese é ', { v: 'penalidade' }, '. ', { t: 'Situação: {situacao}.' }], pergunta: 'Mova a decisão para dentro dos 140 dias e depois para fora.' }],
    tests: [
      { n: 'PAD-1 · sem segunda ciência expressa, manter o marco dos estudos antigos', s: { instaurado: false, dataChefia: '2018-08-10' }, e: { duasCiencias: false }, lei: { inicio: '2019-02-10', situacao: 'Prescrita' } },
      { n: 'PAD-2 · após o novo vencimento, apenas o texto isolado mantém a interrupção', s: { penalidade: 'advertencia', dataCiencia: '2025-01-10', dataInstauracao: '2025-02-12', referencia: '2025-12-30' }, e: { seg140: '2025-07-02', retomada: '2025-07-03', limite: '2025-12-29', situacao: 'Prescrita', prescrita: true }, lei: { situacao: 'Prazo interrompido', retomada: '', limite: null, prescrita: false } },
      { n: 'PAD-2 · decisão futura e dados de chefia ocultos não alteram a consulta no último dia', s: { penalidade: 'advertencia', dataCiencia: '2025-01-10', cienciaChefia: true, dataChefia: '2025-01-01', dataInstauracao: '2025-02-12', referencia: '2025-12-29', decidido: true, dataDecisao: '2026-01-05' }, e: { situacao: 'Em curso', limite: '2025-12-29', duasCiencias: false }, lei: { situacao: 'Prazo interrompido', inicio: '2025-01-10' } },
      { n: 'PAD-2 · a data tardia da primeira portaria afasta o contraste', s: { penalidade: 'advertencia', dataCiencia: '2025-01-10', dataInstauracao: '2025-07-10' }, e: { seg140: '', situacao: 'Prescrita' }, lei: { situacao: 'Prescrita', limite: '2025-07-09' } },
      { n: 'PAD-2 · prazo penal fora do recorte', s: { crime: true }, e: { situacao: 'Em curso' }, lei: { situacao: 'Em curso', retomada: '2019-10-20' } },
      { n: 'A notícia anterior à chefia sem competência não inicia o prazo', s: { penalidade: 'advertencia', instaurado: false, cienciaChefia: true, dataChefia: '2025-06-10', dataCiencia: '2025-12-10', referencia: '2026-04-10' }, e: { duasCiencias: true, inicio: '2025-12-10', limite: '2026-06-08', situacao: 'Em curso' }, lei: { inicio: null, limite: null, situacao: null, prescrita: null }, msgs: ['m-chefia'] },
      { n: 'Duas autoridades conhecem no mesmo dia', s: { instaurado: false, cienciaChefia: true, dataChefia: '2019-02-10' }, e: { duasCiencias: false, inicio: '2019-02-10' }, lei: { inicio: '2019-02-10' }, nomsgs: ['m-chefia'] },
      { n: 'A ciência adicional precisa de data expressa', s: { instaurado: false, cienciaChefia: true }, invalid: 'dataChefia' },
      { n: 'A notícia anterior não pode suceder a ciência competente', s: { instaurado: false, cienciaChefia: true, dataChefia: '2019-02-11' }, invalid: 'dataChefia' },
      { n: 'Portaria futura não inicia a interrupção', s: { referencia: '2019-05-31' }, e: { insOcorrida: false, seg140: '', situacao: 'Em curso' }, lei: { situacao: 'Em curso' }, nomsgs: ['m-int'] },
      { n: 'Portaria depois do vencimento não recupera o prazo', s: { penalidade: 'advertencia', dataCiencia: '2025-01-10', dataInstauracao: '2025-07-10', decidido: true, dataDecisao: '2025-07-11' }, e: { seg140: '', limite: '2025-07-09', situacao: 'Prescrita' }, lei: { situacao: 'Prescrita' }, nomsgs: ['m-int', 'm-dec'] },
      { n: 'Referência anterior à ciência impede a contagem', s: { referencia: '2019-02-09' }, invalid: 'referencia' },
      { n: 'Decisão no último dia nominal do biênio', s: { penalidade: 'suspensao', dataCiencia: '2023-01-10', dataInstauracao: '2024-12-03', decidido: true, dataDecisao: '2027-04-22', referencia: '2027-04-26' }, e: { limite: '2027-04-22', situacao: 'Decidida a tempo' }, nomsgs: ['m-prescrita'] },
      { n: 'Decisão no dia seguinte ao vencimento nominal', s: { penalidade: 'suspensao', dataCiencia: '2023-01-10', dataInstauracao: '2024-12-03', decidido: true, dataDecisao: '2027-04-23', referencia: '2027-04-26' }, e: { limite: '2027-04-22', situacao: 'Prescrita' }, msgs: ['m-prescrita'] },
      { n: 'Crime com pena máxima de 1 ano: 4 anos (CP, art. 109, V)', s: { crime: true, penaAbs: 1, instaurado: false }, e: { termoCrime: 4 } },
      { n: 'Pena máxima abaixo de 1 ano: 3 anos (art. 109, VI)', s: { crime: true, penaAbs: 0.5, instaurado: false }, e: { termoCrime: 3 } },
      { n: 'Pena de 2 anos: 4; acima de 2: 8', s: { crime: true, penaAbs: 2.5, instaurado: false }, e: { termoCrime: 8 } },
      { n: 'Pena de 2 anos exatos fica em 4', s: { crime: true, penaAbs: 2, instaurado: false }, e: { termoCrime: 4 } },
      { n: 'Pena de 4,5 anos: 12', s: { crime: true, penaAbs: 4.5, instaurado: false }, e: { termoCrime: 12 } },
      { n: 'Pena de 8 anos exatos fica em 12', s: { crime: true, penaAbs: 8, instaurado: false }, e: { termoCrime: 12 } },
      { n: 'Pena de 8,5 anos: 16', s: { crime: true, penaAbs: 8.5, instaurado: false }, e: { termoCrime: 16 } },
      { n: 'Pena de 12 anos exatos fica em 16', s: { crime: true, penaAbs: 12, instaurado: false }, e: { termoCrime: 16 } },
      { n: 'Pena acima de 12 anos: 20', s: { crime: true, penaAbs: 12.5, instaurado: false }, e: { termoCrime: 20 } },
      { n: 'Portaria de 02/12/2024: o 140º dia e a retomada são datas distintas', s: { penalidade: 'suspensao', dataCiencia: '2023-01-10', dataInstauracao: '2024-12-02', referencia: '2025-04-21' }, e: { seg140: '2025-04-21', retomada: '2025-04-22', situacao: 'Prazo interrompido', limite: '2027-04-21' }, lei: { situacao: 'Prazo interrompido', limite: '2027-04-21', retomada: '2025-04-22' } },
      { n: 'Portaria de 02/12/2024: no 141º dia o biênio já corre', s: { penalidade: 'suspensao', dataCiencia: '2023-01-10', dataInstauracao: '2024-12-02', referencia: '2025-04-22' }, e: { retomada: '2025-04-22', situacao: 'Em curso', limite: '2027-04-21' }, lei: { situacao: 'Prazo interrompido', limite: null, retomada: '' } },
      { n: 'Advertência: último dia nominal após 140 mais 180 dias', s: { penalidade: 'advertencia', dataCiencia: '2024-12-01', dataInstauracao: '2024-12-02', referencia: '2025-10-18' }, e: { limite: '2025-10-18', prescrita: false } },
      { n: 'Súm. 635: decisão no 140º dia encerra a interrupção sem recomeço', s: { instaurado: true, dataInstauracao: '2020-01-01', decidido: true, dataDecisao: '2020-05-20' }, e: { seg140: '2020-05-20', retomada: '', limite: null, situacao: 'Decidida a tempo' } },
      { n: 'Súm. 635: decisão no 141º dia — prazo já retomado no 141º', s: { instaurado: true, dataInstauracao: '2020-01-01', decidido: true, dataDecisao: '2020-05-21' }, e: { retomada: '2020-05-21', limite: '2025-05-20' }, lei: { retomada: '2020-05-21', situacao: 'Decidida a tempo' } },
      { n: 'Situação textual coerente com prescrita', s: { penalidade: 'advertencia', dataInstauracao: '2019-09-01' }, e: { situacao: 'Prescrita' } },
      { n: 'Decisão anterior à instauração é sinalizada', s: { instaurado: true, dataInstauracao: '2020-05-01', decidido: true, dataDecisao: '2020-01-01' }, invalid: 'dataDecisao' },
      { n: 'Cenário padrão: demissão prescrita sem decisão', s: {}, e: { prescrita: true, termoTxt: '5 anos' }, msgs: ['m-prazo', 'm-int', 'm-pmal', 'm-prescrita'] },
      { n: 'Decisão dentro de 140 dias interrompe a corrida', s: { decidido: true, dataDecisao: '2019-09-01' }, e: { prescrita: false } },
      { n: 'Advertência com instauração aos 203 dias prescreve', s: { penalidade: 'advertencia', dataInstauracao: '2019-09-01' }, e: { prescrita: true, termoTxt: '180 dias' } },
      { n: 'Sem instauração, o prazo corre até hoje', s: { instaurado: false }, e: { prescrita: true }, msgs: ['m-semins'] },
      { n: 'Suspensão: dois anos', s: { penalidade: 'suspensao', instaurado: false, dataCiencia: '2025-06-01' }, e: { prescrita: false, limite: '2027-06-01' } },
      { n: 'Fato também crime: prazo da lei penal (pena de 4 anos, 8 anos)', s: { crime: true, penaAbs: 4, penalidade: 'advertencia', instaurado: false, dataCiencia: '2019-02-10' }, e: { termoCrime: 8, termoTxt: '8 anos' }, msgs: ['m-crime'] },
      { n: 'Fato também crime: prazo penal de 20 anos', s: { crime: true, penaAbs: 14, instaurado: false }, e: { termoCrime: 20, prescrita: false } },
      { n: 'Instauração anterior à ciência é sinalizada', s: { dataInstauracao: '2018-01-01' }, invalid: 'dataInstauracao' }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
