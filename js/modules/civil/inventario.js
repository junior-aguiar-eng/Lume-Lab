/* Microecossistema: Inventário e partilha (Direito Civil e Processo Civil) — sublaboratório de Sucessões (v0.2.17). */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;

  function anulacao(tarde) {
    return {
      id: tarde ? 'anulacao-tarde' : 'anulacao-tempo', title: 'A partilha entre as irmãs',
      state: { consenso: true, ataque: 'vicio', vicio: 'erro', marco: '2025-03-14', dataAcao: tarde ? '2026-03-16' : '2026-03-13' },
      facts: 'Ana e Beatriz, únicas herdeiras e capazes, fizeram partilha amigável por escritura pública em {marco|date}. Ana ficou com um apartamento que acreditava valer o mesmo que a casa recebida pela irmã, mas o imóvel tinha débito de condomínio que consumia boa parte do valor, fato que ambas ignoravam. Em {dataAcao|date}, Ana propôs ação para anular a partilha por erro essencial.',
      outcome: { label: 'A ação de Ana pode levar à anulação da partilha?', correct: ['if', '$anul_over', 'nao', 'sim'], options: O([['sim', 'Sim, se provado o erro essencial.'], ['nao', 'Não.']]) },
      question: 'Qual fundamento decide a ação de Ana?',
      correct: ['if', '$anul_over', 'decadencia', 'anulavel'],
      options: [
        { v: 'anulavel', l: 'A partilha amigável é anulável por erro essencial, e a ação veio dentro de um ano contado do ato.', feedback: 'Compare a data da ação com o ano contado da escritura.' },
        { v: 'decadencia', l: 'O direito de anular a partilha amigável por erro extinguiu-se em um ano contado do ato.', feedback: 'Para haver decadência, a ação precisa ter vindo depois do último dia do ano.' },
        { v: 'rescisoria', l: 'Cabe ação rescisória em dois anos do trânsito em julgado.', feedback: 'A rescisória é a via da partilha julgada por sentença; a partilha amigável se anula (CPC, art. 657).' },
        { v: 'imprescritivel', l: 'A partilha com erro é nula e pode ser atacada a qualquer tempo.', feedback: 'Erro é vício de consentimento: gera anulabilidade, sujeita a prazo decadencial.' }
      ],
      issue: 'A partilha amigável ainda pode ser anulada por erro?',
      rule: 'A partilha amigável pode ser anulada por dolo, coação, erro essencial ou intervenção de incapaz; o direito extingue-se em um ano, contado, no erro ou dolo, do dia em que se realizou o ato (CPC, art. 657; CC, art. 2.027). Inclui-se o dia do vencimento (CC, art. 132).',
      explanation: 'A escritura é de {marco|date}; o último dia para a ação foi {anul_last|date}, e ela veio em {dataAcao|date}.',
      conclusion: tarde ? 'Passado o ano, decaiu o direito de Ana anular a partilha.' : 'A ação é tempestiva: provado o erro essencial, a partilha é anulada.',
      basis: ['cpc657', 'cc2027', 'cc132', 'stj-resp2181097']
    };
  }
  function via(reconhece) {
    return {
      id: reconhece ? 'via-reconhece' : 'via-autorizada', title: 'O testamento do senhor Ivo',
      state: { consenso: true, advogado: true, incapaz: false, testamento: reconhece ? 'reconhece' : 'sim', autorizacao: true },
      facts: reconhece
        ? 'O senhor Ivo deixou testamento público em que, além de dispor da parte disponível, reconheceu um filho havido fora do casamento. O juízo sucessório julgou a ação de abertura e cumprimento. Os quatro herdeiros, todos capazes e de acordo, querem fazer o inventário em cartório, com advogado.'
        : 'O senhor Ivo deixou testamento público que só dispõe da parte disponível. Na ação de abertura e cumprimento, o juízo sucessório, por sentença transitada em julgado, autorizou expressamente a via extrajudicial. Os quatro herdeiros, todos capazes e de acordo, querem fazer o inventário em cartório, com advogado.',
      outcome: { label: 'O inventário pode ser feito por escritura pública?', correct: ['if', '$extraOk', 'sim', 'nao'], options: O([['sim', 'Sim.'], ['nao', 'Não: deve ser judicial.']]) },
      question: 'Qual fundamento resolve o pedido dos herdeiros?',
      correct: ['if', '$extraOk', 'autorizado', 'reconhecimento'],
      options: [
        { v: 'autorizado', l: 'Herdeiros capazes e concordes, com advogado e autorização expressa do juízo do testamento, podem inventariar por escritura.', feedback: 'Verifique se o testamento contém declaração que a Resolução CNJ 35 manda levar ao juízo.' },
        { v: 'reconhecimento', l: 'Testamento com reconhecimento de filho ou outra declaração irrevogável impede a escritura: o inventário é judicial.', feedback: 'A vedação depende de o testamento conter reconhecimento de filho ou declaração irrevogável.' },
        { v: 'sempre', l: 'Havendo testamento, o inventário é sempre judicial (CPC, art. 610, caput).', feedback: 'O STJ e a Resolução CNJ 35 admitem a escritura com testamento, preenchidos os requisitos.' },
        { v: 'livre', l: 'Basta que os herdeiros concordem; o testamento é irrelevante para a escolha da via.', feedback: 'Com testamento, exige-se a autorização expressa do juízo sucessório na ação de abertura e cumprimento.' }
      ],
      issue: 'Havendo testamento, os herdeiros podem fazer inventário extrajudicial?',
      rule: 'O CPC manda o inventário à via judicial havendo testamento (art. 610, caput), mas o STJ admite a escritura se os interessados forem capazes, concordes e assistidos por advogado, com testamento registrado ou autorização do juízo. A Resolução CNJ 35, art. 12-B, exige autorização expressa do juízo sucessório e veda a escritura se o testamento reconhecer filho ou contiver outra declaração irrevogável.',
      explanation: reconhece ? 'O testamento contém reconhecimento de filho, declaração irrevogável que a resolução reserva ao juízo.' : 'O juízo autorizou a via extrajudicial, e todos são capazes, concordes e assistidos.',
      conclusion: reconhece ? 'O inventário deve ser judicial; com todos capazes e de acordo, pelo arrolamento sumário.' : 'O inventário pode ser feito por escritura pública.',
      basis: ['cpc610', 'stj-resp1808767', 'cnj-res35-12b']
    };
  }

  var parametrosDaVia = ['consenso', 'advogado', 'testamento', 'autorizacao', 'incapaz', 'parteIdeal', 'mpFavor', 'valorSM'];
  var resumoDaVia = { title: 'Via e rito no cenário atual', results: ['via', 'rito'] };
  /* A exceção do art. 617 só interessa quando a via aplicada exige o juízo, mesmo ao calcular a leitura literal. */
  var testeAplicado = ['or', ['eq', '$testamento', 'nao'], ['and', ['eq', '$testamento', 'sim'], '$autorizacao']];
  var incapazAplicado = ['or', ['not', '$incapaz'], ['and', '$parteIdeal', '$mpFavor']];
  var escrituraAplicada = ['and', '$consenso', '$advogado', testeAplicado, incapazAplicado];
  var inversaoFundada = ['or', '$admiteInversao', ['and', '$extraOk', ['eq', '$ordem', 'fundada']]];
  var transitoIncompativel = ['and', ['eq', '$ataque', 'preterido'], ['not', '$peticao'],
    ['or', ['lt', '$transito', '$dataObito'], ['gt', '$transito', '$dataAcao']]];
  var rescisoria = ['and', ['not', transitoIncompativel], ['not', '$consenso'], ['ne', '$ataque', 'nenhum'], ['not', '$peticao']];
  L.registry.register({
    id: 'civil.inventario', area: 'civil', titulo: 'Inventário e partilha',
    pergunta: 'O inventário pode ir ao cartório, e como se desfaz a partilha?',
    assuntos: ['sucessoes', 'prazos'], termos: ['arrolamento', 'partilha extrajudicial'],
    sub: 'Por onde corre, quem administra e como se desfaz a partilha',
    oque: 'Descreva a herança e os herdeiros. Veja se o inventário pode ir ao cartório, qual rito judicial cabe, se foi aberto a tempo, o que vai à sobrepartilha e como atacar a partilha já feita.',
    vars: [
      { id: 'dataObito', label: 'Abertura da sucessão (morte)', type: 'date', def: '2025-08-20' },
      { id: 'dataPedido', label: 'Data do pedido de inventário ou da escritura', type: 'date', def: '2025-10-15', probe: ['2025-10-15', '2025-12-01'] },
      { id: 'consenso', label: 'Todos os interessados concordam com a partilha', type: 'bool', def: true },
      { id: 'advogado', label: 'Todos assistidos por advogado ou defensor', type: 'bool', def: true, showWhen: '$consenso' },
      { id: 'testamento', label: 'Testamento', type: 'select', def: 'nao', options: O([['nao', 'Não há'], ['sim', 'Há testamento'], ['reconhece', 'Há, e reconhece filho ou faz declaração irrevogável']]) },
      { id: 'autorizacao', label: 'O juízo do testamento autorizou a via extrajudicial', type: 'bool', def: true, showWhen: ['eq', '$testamento', 'sim'], help: 'Autorização expressa na ação de abertura e cumprimento, por sentença transitada em julgado.' },
      { id: 'incapaz', label: 'Há interessado menor ou incapaz', type: 'bool', def: false },
      { id: 'parteIdeal', label: 'O quinhão do incapaz é pago em parte ideal de cada bem', type: 'bool', def: true, showWhen: '$incapaz' },
      { id: 'mpFavor', label: 'O Ministério Público concorda', type: 'bool', def: true, showWhen: '$incapaz' },
      { id: 'valorSM', label: 'Valor do espólio (em salários mínimos)', type: 'int', def: 800, min: 0, max: 100000, probe: [800, 1000, 1001, 5000] },
      { id: 'ordem', label: 'Nomeação do inventariante', type: 'select', def: 'respeitada', options: O([['respeitada', 'Segue a ordem legal'], ['fundada', 'Altera a ordem com razão fundada'], ['sem', 'Altera a ordem sem justificar']]) },
      { id: 'credor', label: 'Credor do espólio pede pagamento antes da partilha', type: 'bool', def: false },
      { id: 'bensApos', label: 'Bens fora da partilha', type: 'select', def: 'nenhum', options: O([['nenhum', 'Nenhum'], ['sonegados', 'Sonegados'], ['descobertos', 'Descobertos depois'], ['litigiosos', 'Litigiosos ou de liquidação difícil'], ['remotos', 'Em lugar remoto']]) },
      { id: 'ataque', label: 'Ataque à partilha já feita', type: 'select', def: 'nenhum', options: O([['nenhum', 'Nenhum'], ['vicio', 'Vício de consentimento'], ['formalidade', 'Preterição de formalidade'], ['preterido', 'Herdeiro preterido, não citado e sem participação']]), help: 'Para o ataque à partilha, o modelo considera amigável a partilha por acordo e julgada por sentença a que ocorreu sem consenso.' },
      { id: 'vicio', label: 'Vício alegado', type: 'select', def: 'erro', options: O([['erro', 'Erro essencial'], ['dolo', 'Dolo'], ['coacao', 'Coação'], ['incapaz', 'Intervenção de incapaz']]), showWhen: ['eq', '$ataque', 'vicio'] },
      { id: 'marco', label: 'Termo inicial (ato, fim da coação ou da incapacidade)', type: 'date', def: '2025-12-01', showWhen: ['and', ['eq', '$ataque', 'vicio'], '$consenso'],
        help: 'Erro ou dolo: dia do ato. Coação: dia em que cessou. Incapaz: dia em que cessou a incapacidade.' },
      { id: 'transito', label: 'Trânsito em julgado da partilha', type: 'date', def: '2025-12-01', showWhen: ['and', ['in', '$ataque', 'vicio', 'formalidade', 'preterido'], ['not', '$consenso']], help: 'Para o preterido, esta data serve apenas à comparação com a rescisória. Informe o trânsito entre a abertura da sucessão e a ação.' },
      { id: 'dataAcao', label: 'Data da ação contra a partilha', type: 'date', def: '2026-06-10', showWhen: ['ne', '$ataque', 'nenhum'] }
    ],
    /* Contraste entre lei e aplicação (C4 e C5): aprovadas pelo mantenedor em 12/12/2026 a partir de docs/contraste/civil-inventario.md.
       Estado pendente até a conferência editorial das sínteses. */
    divergencias: [
      { id: 'inv-testamento-escritura', situacao: 'ampliacao', lei: ['cpc610'], aplicacao: ['stj-resp1808767', 'stj-resp2181097', 'stj-resp1951456', 'stj-aresp2460192', 'cnj-res35-12b'], resultados: ['via', 'invent'], textos: ['cpc:610'],
        porque: 'O art. 610 do CPC manda ao juízo o inventário com testamento. A 3ª e a 4ª Turmas do STJ admitem a escritura se os interessados forem capazes, concordes e assistidos e o testamento estiver registrado em juízo ou houver autorização expressa. Para a escritura, o art. 12-B da Resolução CNJ 35 exige autorização expressa em sentença transitada em julgado.',
        st: 'pendente' },
      { id: 'inv-incapaz-escritura', situacao: 'controvertida', lei: ['cpc610', 'cc2016'], aplicacao: ['cnj-res35-12a'], resultados: ['via', 'invent'], textos: ['cpc:610', 'cc:2016'],
        porque: 'O art. 610 do CPC leva ao juízo o inventário com interessado incapaz, e o art. 2.016 do CC, a partilha. A permissão decorre exclusivamente de norma administrativa do CNJ (Resolução 35, art. 12-A). Exige parte ideal de cada bem, sem atos de disposição, e manifestação favorável do Ministério Público. A compatibilidade com as leis é controvertida, sem precedente vinculante identificado do STF ou STJ sobre o ponto.',
        st: 'pendente' },
      { id: 'inv-ordem-fundada', situacao: 'ampliacao', resultados: ['invent'], lei: ['cpc617'], aplicacao: ['stj-resp2082386'], textos: ['cpc:617'],
        porque: 'O art. 617 do CPC manda seguir a ordem de nomeação. O STJ admite a inversão excepcional por razões fundadas nas circunstâncias do caso e no interesse do espólio. O juiz precisa justificar a escolha.',
        st: 'pendente' },
      { id: 'inv-preterido-julgada', situacao: 'restricao', resultados: ['ataque', 'ultAtaque'], lei: ['cpc658', 'cpc975'], aplicacao: ['cpc506', 'cc1824', 'cc205', 'stj-cc124274', 'stj-resp1857852'], textos: ['cpc:658'],
        porque: 'Lido isoladamente, o art. 658, III, do CPC indica rescisória em dois anos do trânsito em julgado. Pelo art. 506, a partilha é ineficaz perante o herdeiro não citado que não participou. Ele pode pedir a herança diretamente, em regra em dez anos da morte. Os precedentes tratam de homologação. O modelo aplica o mesmo limite da coisa julgada à partilha julgada.',
        st: 'pendente' }
    ],
    rules: [
      { id: 'prazo-abertura', call: 'prazoSuc', out: 'abert', with: { start: '$dataObito', term: ['lit', { m: 2 }], ref: '$dataPedido', regime: 'art16' } },
      /* testOk e incOk ficam em regras próprias porque cada regra liga-se a uma só divergência; os valores e a ordem são os de antes. */
      { id: 'via-testamento', div: 'inv-testamento-escritura',
        set: { testOk: testeAplicado },
        lei: { testOk: ['eq', '$testamento', 'nao'] } },
      { id: 'via-incapaz', div: 'inv-incapaz-escritura',
        set: { incOk: incapazAplicado },
        lei: { incOk: ['not', '$incapaz'] } },
      {
        id: 'via', set: {
          extraOk: ['and', '$consenso', '$advogado', '$testOk', '$incOk'],
          extraControv: ['and', '$consenso', '$advogado', ['eq', '$testamento', 'sim'], '$autorizacao', '$incapaz', '$parteIdeal', '$mpFavor'],
          rito: ['if', ['and', '$consenso', ['not', '$incapaz']], 'sumario',
            ['if', ['and', ['le', '$valorSM', 1000], ['or', ['not', '$incapaz'], ['and', '$consenso', '$mpFavor']]], 'comum', 'inventario']],
          partilhaAmigavel: ['and', '$consenso', ['not', '$incapaz']],
          atrasado: '$abert_over'
        }
      },
      { id: 'excecao-ordem', div: 'inv-ordem-fundada',
        set: { admiteInversao: ['and', ['eq', '$ordem', 'fundada'], ['not', escrituraAplicada]] },
        lei: { admiteInversao: false } },
      {
        id: 'textos', set: {
          viaTxt: ['if', ['not', '$extraOk'], 'Via judicial obrigatória',
            ['if', '$extraControv', 'Escritura pública, com leitura controvertida', ['if', '$incapaz', 'Escritura pública, eficaz após o Ministério Público', 'Escritura pública ou via judicial, à escolha']]],
          ritoTxt: ['map', '$rito', { sumario: 'Arrolamento sumário', comum: 'Arrolamento comum', inventario: 'Inventário pelo procedimento comum' }],
          aberturaTxt: ['if', '$abert_over', 'Fora dos dois meses: sujeito à multa estadual', 'Dentro dos dois meses'],
          inventarianteTxt: ['if', ['eq', '$ordem', 'respeitada'], 'Nomeação regular',
            ['if', inversaoFundada, 'Alteração admitida, se fundamentada', 'Nomeação impugnável: ordem legal desrespeitada']],
          sobreTxt: ['map', '$bensApos', { nenhum: 'Não há', sonegados: 'Sobrepartilha dos bens sonegados', descobertos: 'Sobrepartilha dos bens descobertos', litigiosos: 'Bens reservados à sobrepartilha', remotos: 'Bens reservados à sobrepartilha' }]
        }
      },
      { id: 'prazo-anulacao', when: ['and', ['eq', '$ataque', 'vicio'], '$consenso'], call: 'prazoSuc', out: 'anul', with: { start: '$marco', term: ['lit', { y: 1 }], ref: '$dataAcao' } },
      { id: 'via-preterido', div: 'inv-preterido-julgada',
        set: { peticao: ['eq', '$ataque', 'preterido'] },
        lei: { peticao: ['and', ['eq', '$ataque', 'preterido'], '$consenso'] } },
      { id: 'prazo-rescisoria', when: rescisoria, call: 'span', out: 'resc', with: { start: '$transito', term: ['lit', { y: 2 }], ref: '$dataAcao', mode: 'civil' } },
      { id: 'prazo-peticao', when: '$peticao', call: 'prazoSuc', out: 'pet', with: { start: '$dataObito', term: ['lit', { y: 10 }], ref: '$dataAcao', antigo: ['lit', 20] } },
      {
        id: 'ataque-res', set: {
          ataqueTxt: ['if', ['eq', '$ataque', 'nenhum'], 'Não há',
            ['if', '$peticao', ['if', '$pet_over', ['if', ['eq', '$pet_transicao', ''], 'Petição de herança prescrita (dez anos da abertura)', 'Petição de herança prescrita (transição do art. 2.028 do CC)'], 'Partilha ineficaz perante o preterido: cabe petição de herança'],
              ['if', '$consenso', ['if', ['eq', '$ataque', 'formalidade'], 'Fora do art. 658: examina-se a validade do ato', ['if', '$anul_over', 'Decaiu o direito de anular (um ano)', 'Anulação da partilha amigável no prazo']],
                ['if', transitoIncompativel, 'Rescisória em dois anos. Confira a data do trânsito em julgado.',
                  ['if', '$resc_over', 'Decaiu o direito à rescisória (dois anos)', 'Ação rescisória da partilha julgada no prazo']]]]],
          ultAtaque: ['if', ['or', transitoIncompativel, ['eq', '$ataque', 'nenhum']], '', ['if', '$peticao', '$pet_last', ['if', '$consenso', ['if', ['eq', '$ataque', 'vicio'], '$anul_last', ''], '$resc_last']]]
        }
      },
      { id: 'm-610', when: ['not', '$extraOk'], say: [{ k: 'lei', t: 'Via judicial', x: 'Havendo testamento ou interessado incapaz, o CPC manda o inventário ao juízo; a escritura pública exige todos capazes, concordes e assistidos por advogado ou defensor.', b: ['cpc610'] }] },
      { id: 'm-escritura', when: '$extraOk', say: [{ k: 'lei', t: 'Inventário por escritura pública', x: 'Com todos capazes e concordes e assistidos por advogado ou defensor, o inventário e a partilha podem ser feitos por escritura pública, título hábil para registro e para levantar valores. A via é facultativa: os herdeiros podem preferir o juízo.', b: ['cpc610'] }] },
      { id: 'm-sem-advogado', when: ['and', '$consenso', ['not', '$advogado']], say: [{ k: 'lei', tone: 'warn', t: 'Assistência obrigatória', x: 'O tabelião só lavra a escritura se todas as partes estiverem assistidas por advogado ou defensor público.', b: ['cpc610'] }] },
      { id: 'm-testamento-stj', when: ['and', '$consenso', ['eq', '$testamento', 'sim']], say: [
        { k: 'juris', t: 'Testamento e escritura', x: 'O STJ admite o inventário extrajudicial com testamento se os interessados forem capazes, concordes e assistidos, desde que o testamento tenha sido registrado judicialmente ou haja autorização do juízo.', b: ['stj-resp1808767', 'stj-resp2181097', 'stj-resp1951456', 'stj-aresp2460192'] },
        { k: 'lei', t: 'Requisitos da Resolução CNJ 35', x: 'A resolução exige autorização expressa do juízo sucessório, por sentença transitada em julgado, na ação de abertura e cumprimento do testamento.', b: ['cnj-res35-12b'] }] },
      { id: 'm-sem-autorizacao', when: ['and', '$consenso', ['eq', '$testamento', 'sim'], ['not', '$autorizacao']], say: [{ k: 'lei', tone: 'warn', t: 'Falta a autorização do juízo', x: 'Sem a autorização expressa na ação de abertura e cumprimento do testamento, o inventário segue em juízo.', b: ['cnj-res35-12b', 'cpc610'] }] },
      { id: 'm-reconhece', when: ['eq', '$testamento', 'reconhece'], say: [{ k: 'lei', tone: 'warn', t: 'Declaração irrevogável no testamento', x: 'Se o testamento reconhece filho ou contém outra declaração irrevogável, a escritura é vedada e o inventário é judicial.', b: ['cnj-res35-12b'] }] },
      { id: 'm-incapaz-res', when: ['and', '$consenso', '$advogado', '$incapaz', '$testOk'], say: [{ k: 'lei', t: 'Escritura com interessado incapaz', x: 'A norma administrativa do CNJ (Resolução 35, art. 12-A) admite escritura com menor ou incapaz se o quinhão dele for pago em parte ideal de cada bem, sem ato de disposição sobre os bens dele, e se o Ministério Público se manifestar a favor, condição da eficácia da escritura.', b: ['cnj-res35-12a'] }] },
      { id: 'm-incapaz-lei', when: ['and', '$extraOk', '$incapaz'], say: [{ k: 'controversia', t: 'Resolução e lei', x: 'O caput do art. 610 do CPC e o art. 2.016 do CC levam ao juízo o inventário e a partilha com incapaz; a via extrajudicial nesse caso vem da resolução do CNJ, e há quem questione se ato normativo pode ampliá-la.', b: ['cpc610', 'cc2016', 'cnj-res35-12a'] }] },
      { id: 'm-incapaz-test', when: '$extraControv', say: [{ k: 'controversia', t: 'Testamento e incapaz ao mesmo tempo', x: 'O art. 12-B da resolução exige, no inciso III, todos capazes e concordes, mas o inciso IV manda observar o art. 12-A se houver incapaz. A conciliação dos incisos não é pacífica.', b: ['cnj-res35-12b', 'cnj-res35-12a'] }] },
      { id: 'm-sumario', when: ['eq', '$rito', 'sumario'], say: [{ k: 'lei', t: 'Arrolamento sumário', x: 'Partilha amigável entre partes capazes é homologada de plano. Questões sobre o lançamento e o pagamento do imposto de transmissão não são examinadas: o fisco lança administrativamente depois da homologação.', b: ['cpc659', 'cpc662'] }] },
      { id: 'm-comum', when: ['eq', '$rito', 'comum'], say: [{ k: 'lei', t: 'Arrolamento comum', x: 'Espólio de até mil salários mínimos segue o arrolamento, com estimativa de valores e plano de partilha do inventariante; havendo incapaz, exige-se a concordância de todas as partes e do Ministério Público. Provada a quitação dos tributos, o juiz julga a partilha.', b: ['cpc664', 'cpc665'] }] },
      { id: 'm-inventario', when: ['eq', '$rito', 'inventario'], say: [{ k: 'lei', t: 'Inventário pelo procedimento comum', x: 'Sem consenso entre capazes e fora do arrolamento comum, o inventário segue o procedimento completo, e a partilha é julgada por sentença depois de pago o imposto de transmissão.', b: ['cpc654', 'cc2016'] }] },
      { id: 'm-judicial-partilha', when: ['not', '$partilhaAmigavel'], say: [{ k: 'lei', t: 'Partilha judicial', x: 'Pela letra do art. 2.016 do CC, a partilha é judicial se os herdeiros divergirem ou se algum for incapaz; buscam-se a maior igualdade possível e, para bens indivisíveis, a adjudicação com reposição ou a venda judicial.', b: ['cc2016', 'cc2017', 'cc2019'] }] },
      { id: 'm-questoes', when: ['not', '$consenso'], say: [{ k: 'lei', t: 'Questões no inventário', x: 'O juiz do inventário decide as questões de direito cujos fatos estejam provados por documento; as que dependem de outras provas vão às vias ordinárias.', b: ['cpc612'] }] },
      { id: 'm-atraso', when: '$abert_over', say: [{ k: 'lei', tone: 'warn', t: 'Inventário fora do prazo', x: 'O inventário deve ser instaurado em dois meses da abertura (até {abert_last|date}). O atraso não impede o inventário, mas a lei estadual pode impor multa sobre o imposto de transmissão.', b: ['cpc611', 'stf-sum542'] }, { k: 'lei', when: '$abert_dilatado', t: 'Regime emergencial de 2020', x: 'A sucessão foi aberta a partir de 1º/02/2020: os dois meses do art. 611 do CPC contam de 30/10/2020, e não da abertura (Lei 14.010/2020, art. 16).', b: ['l14010-16'] }] },
      { id: 'm-prazo', when: ['not', '$abert_over'], say: [{ k: 'lei', t: 'Prazo do inventário', x: 'Instaurado dentro de dois meses (até {abert_last|date}), deve ser ultimado nos doze meses seguintes, prorrogáveis pelo juiz.', b: ['cpc611'] }, { k: 'lei', when: '$abert_dilatado', t: 'Regime emergencial de 2020', x: 'A sucessão foi aberta a partir de 1º/02/2020: os dois meses do art. 611 do CPC contam de 30/10/2020, e não da abertura (Lei 14.010/2020, art. 16).', b: ['l14010-16'] }] },
      { id: 'm-ordem', when: ['eq', '$ordem', 'respeitada'], say: [{ k: 'lei', t: 'Ordem de nomeação', x: 'Primeiro o cônjuge ou companheiro que convivia com o falecido; depois o herdeiro na posse dos bens, qualquer herdeiro, o herdeiro menor por seu representante, o testamenteiro, o cessionário, o inventariante judicial e pessoa estranha idônea.', b: ['cpc617'] }] },
      { id: 'm-ordem-fundada', when: inversaoFundada, say: [{ k: 'juris', t: 'Flexibilização da ordem', x: 'A ordem do art. 617 deve ser seguida, sem escolha livre do juiz, mas pode ser alterada excepcionalmente quando houver razões fundadas.', b: ['stj-resp2082386', 'cpc617'] }] },
      { id: 'm-ordem-sem', when: ['eq', '$ordem', 'sem'], say: [{ k: 'juris', tone: 'warn', t: 'Ordem desrespeitada', x: 'Sem razão fundada, a nomeação fora da ordem legal pode ser impugnada: a flexibilização é excepcional e precisa ser justificada.', b: ['stj-resp2082386', 'cpc617'] }] },
      { id: 'm-credor', when: '$credor', say: [{ k: 'lei', t: 'Credor do espólio', x: 'Antes da partilha, o credor com prova literal da dívida vencida pede o pagamento ao juízo do inventário. Concordando as partes, separam-se dinheiro ou bens suficientes; donatários são ouvidos se a dívida puder reduzir liberalidades.', b: ['cpc642'] }] },
      { id: 'm-sonegados', when: ['in', '$bensApos', 'sonegados', 'descobertos'], say: [{ k: 'lei', t: 'Sobrepartilha', x: 'Bens sonegados e bens da herança descobertos depois da partilha vão à sobrepartilha, sem anular a partilha feita.', b: ['cpc669', 'cc2022'] }] },
      { id: 'm-sonegados-pena', when: ['eq', '$bensApos', 'sonegados'], say: [{ k: 'lei', t: 'Pena de sonegados', x: 'O herdeiro que sonegou bens perde o direito que sobre eles lhe cabia, por ação de sonegados.', b: ['cc1992'] }] },
      { id: 'm-reserva', when: ['in', '$bensApos', 'litigiosos', 'remotos'], say: [{ k: 'lei', t: 'Reserva para sobrepartilha', x: 'Bens litigiosos, de liquidação difícil ou morosa ou em lugar remoto podem ser reservados para sobrepartilha, sob guarda e administração do mesmo ou de outro inventariante, com o consentimento da maioria dos herdeiros; partilham-se os demais.', b: ['cpc669', 'cc2021'] }] },
      { id: 'm-anulacao', when: ['and', ['eq', '$ataque', 'vicio'], '$consenso'], say: [
        { k: 'lei', t: 'Anulação da partilha amigável', x: 'A partilha amigável, por escritura, termo nos autos ou escrito homologado, é anulável por dolo, coação, erro essencial ou intervenção de incapaz. O direito extingue-se em um ano: último dia em {anul_last|date}.', b: ['cpc657', 'cc2027'] },
        { k: 'lei', when: ['gt', '$anul_diasRjet', 0], t: 'Suspensão extraordinária de 2020', x: 'De 12/06 a 30/10/2020, a Lei 14.010/2020 impediu ou suspendeu os prazos de prescrição e também os de decadência. O ano para anular a partilha ganhou {anul_diasRjet|int} dias; sem a suspensão, terminaria em {anul_semRjet|date}.', b: ['l14010-3'] },
        { k: 'juris', t: 'Prazo decadencial', x: 'O STJ aplica o prazo de um ano à anulação de partilha amigável homologada por vício de consentimento.', b: ['stj-resp2181097'] }] },
      { id: 'm-rescisoria', when: rescisoria, say: [{ k: 'lei', t: 'Rescisão da partilha julgada', x: 'A partilha julgada por sentença é rescindível pelos vícios da partilha amigável, por preterição de formalidades legais ou se preteriu herdeiro ou incluiu quem não o seja. O prazo é de dois anos do trânsito em julgado: último dia em {resc_last|date}.', b: ['cpc658', 'cpc975'] }] },
      { id: 'm-formalidade-amig', when: ['and', ['eq', '$ataque', 'formalidade'], '$consenso'], say: [{ k: 'simpl', t: 'Formalidade na partilha amigável', x: 'O art. 658, II, trata da partilha julgada por sentença. Na partilha amigável, o defeito de forma se examina como invalidade do próprio negócio, o que o modelo não calcula.', b: ['cpc658', 'cc166'] }] },
      { id: 'm-preterido', when: '$peticao', say: [
        { k: 'juris', t: 'Herdeiro que não participou', x: 'O STJ reconhece que a homologação da partilha não atinge o herdeiro não citado que ficou fora do inventário. Pelo art. 506 do CPC, o modelo aplica esse limite também à partilha julgada. Cabe petição de herança sem prévia rescisória.', b: ['cpc506', 'cc1824', 'stj-cc124274', 'stj-resp1857852'] },
        { k: 'juris', when: ['eq', '$pet_transicao', ''], t: 'Prazo da petição de herança', x: 'Prescreve em dez anos contados da abertura da sucessão, e a ação de investigação de paternidade não impede nem suspende esse prazo: último dia em {pet_last|date}.', b: ['stj-t1200', 'cc205'] },
        { k: 'lei', when: ['eq', '$pet_transicao', 'antigo'], t: 'Sucessão aberta sob o CC/1916', x: 'O prazo era de vinte anos (CC/1916, art. 177), e o CC/2002 o reduziu a dez. Como mais da metade dos vinte anos já havia transcorrido em 11/01/2003, vale o prazo antigo, contado da abertura da sucessão: último dia em {pet_last|date}. A ação de investigação de paternidade não impede nem suspende esse prazo.', b: ['cc2028', 'stj-t1200', 'stf-sum149'] },
        { k: 'lei', when: ['eq', '$pet_transicao', 'novo'], t: 'Sucessão aberta sob o CC/1916', x: 'O prazo era de vinte anos (CC/1916, art. 177), e o CC/2002 o reduziu a dez. Em 11/01/2003 não havia transcorrido mais da metade dos vinte anos: os dez anos do art. 205 correm por inteiro a partir da vigência do novo Código, com último dia em {pet_last|date}. A ação de investigação de paternidade não impede nem suspende esse prazo.', b: ['cc2028', 'cc205', 'stj-t1200'] },
        { k: 'lei', when: ['gt', '$pet_diasRjet', 0], t: 'Suspensão extraordinária de 2020', x: 'De 12/06 a 30/10/2020, a Lei 14.010/2020 impediu ou suspendeu os prazos de prescrição e também os de decadência. Os dez anos da petição de herança ganharam {pet_diasRjet|int} dias; sem a suspensão, terminariam em {pet_semRjet|date}.', b: ['l14010-3'] },
        { k: 'lei', t: 'Antes da partilha', x: 'Enquanto não feita a partilha, o preterido pode pedir admissão no próprio inventário.', b: ['cpc628'] }] }
    ],
    results: [
      { id: 'via', label: 'Via do inventário', expr: '$viaTxt', type: 'kpi', cond: 'Depende da manifestação favorável do Ministério Público, condição da eficácia da escritura.', condWhen: ['and', '$extraOk', '$incapaz'] },
      { id: 'rito', label: 'Rito, se judicial', expr: '$ritoTxt', type: 'kpi' },
      { id: 'ataque', label: 'Ataque à partilha', expr: '$ataqueTxt', type: 'kpi', hideWhen: ['eq', '$ataque', 'nenhum'], cond: 'Depende da prova do vício ou da qualidade de herdeiro.', condWhen: ['and', ['ne', '$ataque', 'nenhum'], ['not', ['and', ['eq', '$ataque', 'formalidade'], '$consenso']]] },
      { id: 'abertura', label: 'Instauração do inventário', expr: '$aberturaTxt', type: 'row' },
      { id: 'ultAbert', label: 'Último dia para instaurar', expr: '$abert_last', fmt: 'date', type: 'row' },
      { id: 'invent', label: 'Inventariante', expr: '$inventarianteTxt', type: 'row', hideWhen: '$extraOk' },
      { id: 'sobre', label: 'Bens fora da partilha', expr: '$sobreTxt', type: 'row', hideWhen: ['eq', '$bensApos', 'nenhum'] },
      { id: 'ultAtaque', label: 'Último dia para agir contra a partilha', expr: '$ultAtaque', fmt: 'date', type: 'row', hideWhen: ['or', transitoIncompativel, ['eq', '$ataque', 'nenhum'], ['and', ['eq', '$ataque', 'formalidade'], '$consenso']] }
    ],
    key: ['via', 'rito', 'ataque'],
    predict: { result: 'via', pergunta: 'Neste cenário, o inventário pode ser feito em cartório?' },
    invariants: [
      { id: 'divergencia-judicial', t: 'Sem consenso, não há escritura', when: ['not', '$consenso'], expr: ['not', '$extraOk'] },
      { id: 'reconhece-judicial', t: 'Testamento com declaração irrevogável exige juízo', when: ['eq', '$testamento', 'reconhece'], expr: ['not', '$extraOk'] },
      { id: 'sumario-capazes', t: 'Arrolamento sumário só entre capazes concordes', when: ['eq', '$rito', 'sumario'], expr: ['and', '$consenso', ['not', '$incapaz']] }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      {
        id: 'tree', type: 'tree', title: 'Árvore da via extrajudicial', guided: true,
        editor: { groups: [{ label: 'Consenso, testamento, incapacidade e valor', vars: parametrosDaVia }] }, summary: resumoDaVia,
        nodes: [
          { id: 'n0', label: 'Todos concordam e têm advogado?', kind: 'q', ask: 'consenso', text: 'A escritura exige consenso de todos e assistência por advogado ou defensor.', b: ['cpc610'] },
          { id: 'e-div', label: 'Via judicial', kind: 'end', text: 'Sem consenso ou sem assistência, o inventário corre em juízo.', b: ['cpc610', 'cc2016'] },
          { id: 'n1', label: 'O testamento permite a escritura?', kind: 'q', ask: 'testamento', text: 'Sem testamento, ou com autorização expressa do juízo e sem declaração irrevogável.', b: ['cnj-res35-12b', 'stj-resp1808767'] },
          { id: 'e-test', label: 'Via judicial', kind: 'end', text: 'Falta a autorização do juízo, ou o testamento contém declaração irrevogável.', b: ['cnj-res35-12b'] },
          { id: 'n2', label: 'Há interessado incapaz?', kind: 'q', ask: 'incapaz', text: 'O CPC leva ao juízo; a Resolução CNJ 35 admite escritura com requisitos próprios.', b: ['cpc610', 'cnj-res35-12a'] },
          { id: 'e-escr', label: 'Escritura pública', kind: 'end', text: 'Facultativa: os herdeiros podem preferir o juízo.', b: ['cpc610'] },
          { id: 'n3', label: 'Parte ideal e Ministério Público a favor?', kind: 'q', ask: 'mpFavor', text: 'Quinhão do incapaz em parte ideal de cada bem e manifestação favorável do Ministério Público.', b: ['cnj-res35-12a'] },
          { id: 'e-inc', label: 'Via judicial', kind: 'end', text: 'Sem os requisitos da resolução, o inventário com incapaz corre em juízo.', b: ['cpc610', 'cpc665'] },
          { id: 'e-escr-mp', label: 'Escritura, eficaz após o MP', kind: 'end', text: 'Leitura baseada na resolução, discutida diante do art. 610 do CPC.', b: ['cnj-res35-12a'] }
        ],
        edges: [
          { f: 'n0', t: 'e-div', state: { consenso: false }, l: 'Não', w: ['not', ['and', '$consenso', '$advogado']] }, { f: 'n0', t: 'n1', state: { consenso: true, advogado: true }, l: 'Sim', w: ['and', '$consenso', '$advogado'] },
          { f: 'n1', t: 'e-test', state: { testamento: 'reconhece' }, l: 'Não', w: ['and', '$consenso', '$advogado', ['not', '$testOk']] }, { f: 'n1', t: 'n2', state: { testamento: 'sim', autorizacao: true }, l: 'Sim', w: ['and', '$consenso', '$advogado', '$testOk'] },
          { f: 'n2', t: 'e-escr', state: { incapaz: false }, l: 'Não', w: ['and', '$consenso', '$advogado', '$testOk', ['not', '$incapaz']] }, { f: 'n2', t: 'n3', state: { incapaz: true }, l: 'Sim', w: ['and', '$consenso', '$advogado', '$testOk', '$incapaz'] },
          { f: 'n3', t: 'e-inc', state: { mpFavor: false }, l: 'Não', w: ['and', '$consenso', '$advogado', '$testOk', '$incapaz', ['not', '$incOk']] }, { f: 'n3', t: 'e-escr-mp', state: { parteIdeal: true, mpFavor: true }, l: 'Sim', w: ['and', '$consenso', '$advogado', '$testOk', '$incapaz', '$incOk'] }
        ]
      },
      {
        id: 'cmp', type: 'comparison', title: 'Escritura, arrolamentos e inventário',
        editor: { groups: [{ label: 'Consenso, testamento, incapacidade e valor', vars: parametrosDaVia }] }, summary: resumoDaVia,
        items: [
          { id: 'es', label: 'Escritura pública', a: '$extraOk', state: { consenso: true, advogado: true, testamento: 'nao', incapaz: false } },
          { id: 'su', label: 'Arrolamento sumário', a: ['and', ['not', '$extraOk'], ['eq', '$rito', 'sumario']],
            state: { consenso: true, advogado: true, testamento: 'reconhece', incapaz: false } },
          { id: 'co', label: 'Arrolamento comum', a: ['and', ['not', '$extraOk'], ['eq', '$rito', 'comum']],
            state: { consenso: false, testamento: 'nao', incapaz: false, valorSM: 1000 } },
          { id: 'in', label: 'Inventário comum', a: ['and', ['not', '$extraOk'], ['eq', '$rito', 'inventario']],
            state: { consenso: false, testamento: 'nao', incapaz: false, valorSM: 1001 } }
        ],
        rows: [
          { l: 'Quem herda', v: {
            es: 'A ordem da vocação hereditária decorre do Código Civil', su: 'A ordem da vocação hereditária decorre do Código Civil',
            co: 'A ordem da vocação hereditária decorre do Código Civil', in: 'A ordem da vocação hereditária decorre do Código Civil'
          }, b: ['cc1829'] },
          { l: 'Cabimento', v: { es: 'Todos capazes e concordes, com advogado', su: 'Partilha amigável entre partes capazes', co: 'Espólio de até mil salários mínimos', in: 'Demais casos' }, b: ['cpc610', 'cpc659', 'cpc664'] },
          { l: 'Interessado incapaz', v: { es: 'Só com os requisitos da Resolução CNJ 35', su: 'Não cabe', co: 'Cabe, com concordância de todos e do MP', in: 'Cabe' }, b: ['cnj-res35-12a', 'cpc659', 'cpc665'] },
          { l: 'Tributos de transmissão', v: { es: 'A escritura dispensa a prova de pagamento prévio do ITCMD. O imposto devido continua exigível. Sem recolhimento prévio, o tabelião comunica o fisco em cinco dias ou conforme a legislação tributária.', su: 'Não se discutem; lançamento administrativo depois', co: 'Quitação provada antes de julgar a partilha', in: 'Imposto pago antes da sentença de partilha' }, b: ['cnj-res35-15', 'cpc662', 'cpc664', 'cpc654'] },
          { l: 'Quem fecha a partilha', v: { es: 'O tabelião, por escritura', su: 'O juiz, por homologação de plano', co: 'O juiz, em audiência e termo único', in: 'O juiz, por sentença' }, b: ['cpc610', 'cpc659', 'cpc664', 'cpc654'] },
          { l: 'Como se desfaz', v: { es: 'Anulação em um ano', su: 'Anulação em um ano', co: 'Conforme haja acordo ou julgamento', in: 'Rescisória em dois anos' }, b: ['cpc657', 'cpc658', 'cpc975'] }
        ]
      },
      /* L2 das linhas do tempo: dados em js/data/linhas.js; não lê o cenário do laboratório (ligação prevista para L3). */
      { id: 'linha', type: 'linha-normativa', title: 'Evolução normativa', marcos: { ato: 'Lavratura da escritura' } },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [anulacao(false), via(false), anulacao(true), via(true)] },
      { id: 'cases', type: 'microcase', title: 'Microcasos' }
    ],
    recall: [
      { id: 'q-via', q: 'O inventário pode ser feito em cartório?', opts: O([['sim', 'Sim'], ['nao', 'Não: deve ser judicial']]), correct: ['if', '$extraOk', 'sim', 'nao'], expl: '{viaTxt}.', b: ['cpc610', 'cnj-res35-12a', 'cnj-res35-12b'] },
      { id: 'q-via-lei-test', leitura: 'lei', div: 'inv-testamento-escritura', par: 'q-via', when: escrituraAplicada, q: 'O senhor Ivo deixou testamento, e o juízo do testamento autorizou a via extrajudicial. Pela letra do art. 610 do CPC, o inventário pode ser feito em cartório?',
        opts: O([['sim', 'Sim'], ['nao', 'Não: deve ser judicial']]), correct: ['if', '$extraOk', 'sim', 'nao'], expl: '{viaTxt}: havendo testamento, o art. 610, caput, manda proceder ao inventário judicial.', b: ['cpc610'] },
      { id: 'q-via-lei-inc', leitura: 'lei', div: 'inv-incapaz-escritura', par: 'q-via', when: escrituraAplicada, q: 'Um herdeiro do senhor Ivo é incapaz; seu quinhão sai em parte ideal de cada bem, e o Ministério Público concorda. Pela letra do CPC e do CC, o inventário pode ser feito em cartório?',
        opts: O([['sim', 'Sim'], ['nao', 'Não: deve ser judicial']]), correct: ['if', '$extraOk', 'sim', 'nao'], expl: '{viaTxt}: com interessado incapaz, o art. 610 do CPC exige inventário judicial, e o art. 2.016 do CC, partilha judicial.', b: ['cpc610', 'cc2016'] },
      { id: 'q-rito', q: 'Se correr em juízo, qual é o rito?', opts: O([['sumario', 'Arrolamento sumário'], ['comum', 'Arrolamento comum'], ['inventario', 'Inventário pelo procedimento comum']]), correct: '$rito', expl: '{ritoTxt}.', b: ['cpc659', 'cpc664', 'cpc665'] },
      { id: 'q-sobre', q: 'O que acontece com esses bens?', when: ['ne', '$bensApos', 'nenhum'], opts: O([['sobre', 'Vão à sobrepartilha'], ['anula', 'Anula-se a partilha'], ['perde', 'Ficam com quem os detém']]), correct: 'sobre', expl: '{sobreTxt}.', b: ['cpc669', 'cc2022'] },
      { id: 'q-ordem', div: 'inv-ordem-fundada', q: 'A viúva está internada e impossibilitada de administrar o espólio. O juiz pode, por esse motivo, preferir o filho que já cuida dos bens e fundamentar a inversão?',
        opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$admiteInversao', 'sim', 'nao'], expl: 'A inversão excepcional exige razão fundada no interesse do espólio.', b: ['stj-resp2082386'] },
      { id: 'q-ordem-lei', leitura: 'lei', div: 'inv-ordem-fundada', par: 'q-ordem', q: 'A viúva que convivia com Ivo está internada. A letra do art. 617 permite preferir o filho que já administra os bens por esse motivo?',
        opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$admiteInversao', 'sim', 'nao'], expl: 'O art. 617 manda seguir a ordem e não prevê essa ressalva.', b: ['cpc617'] },
      { id: 'q-ataque-lei', leitura: 'lei', div: 'inv-preterido-julgada', par: 'q-ataque', q: 'Bia foi preterida na partilha julgada por sentença. Não foi citada e ficou fora do processo. Que via indica a letra do art. 658, III, do CPC?',
        opts: O([['anulacao', 'Anulação em um ano'], ['rescisoria', 'Rescisória em dois anos'], ['peticao', 'Petição de herança']]),
        correct: ['if', '$peticao', 'peticao', 'rescisoria'], expl: 'O art. 658, III, inclui a preterição. O art. 975 conta dois anos do trânsito em julgado.', b: ['cpc658', 'cpc975'] },
      { id: 'q-ataque', q: 'Qual é a via contra a partilha?', when: ['in', '$ataque', 'vicio', 'preterido'], opts: O([['anulacao', 'Anulação em um ano'], ['rescisoria', 'Rescisória em dois anos'], ['peticao', 'Petição de herança']]),
        correct: ['if', '$peticao', 'peticao', ['if', '$consenso', 'anulacao', 'rescisoria']], expl: '{ataqueTxt}.', b: ['cpc657', 'cpc658', 'cpc506', 'cc1824', 'stj-cc124274'] }
    ],
    cases: [
      { id: 'c1', titulo: 'O cartório ou o fórum', partes: ['Os herdeiros concordam: ', { v: 'consenso' }, '. Testamento: ', { v: 'testamento' }, '. Há interessado incapaz: ', { v: 'incapaz' }, '. ', { t: '{viaTxt}. Se judicial: {ritoTxt}.' }], pergunta: 'Que fato, sozinho, leva o inventário ao juízo?' },
      { id: 'c2', titulo: 'O terreno esquecido', partes: ['Depois da partilha apareceram bens: ', { v: 'bensApos' }, '. ', { t: '{sobreTxt}.' }], pergunta: 'Por que não é preciso anular a partilha?' },
      { id: 'c3', titulo: 'A partilha contestada', partes: ['Os herdeiros fizeram a partilha de comum acordo: ', { v: 'consenso' }, '. Ataque: ', { v: 'ataque' }, '. ', { t: '{ataqueTxt}.' }], pergunta: 'Compare a partilha amigável com a julgada por sentença.' }
    ],
    tests: [
      { n: 'Contraste: testamento autorizado leva à escritura só pela aplicação', s: { testamento: 'sim' },
        e: { testOk: true, viaTxt: 'Escritura pública ou via judicial, à escolha' }, lei: { testOk: false, viaTxt: 'Via judicial obrigatória' } },
      { n: 'Contraste: incapaz com parte ideal e MP leva à escritura só pela resolução', s: { incapaz: true },
        e: { incOk: true, viaTxt: 'Escritura pública, eficaz após o Ministério Público' }, lei: { incOk: false, viaTxt: 'Via judicial obrigatória' } },
      { n: 'Padrão: capazes e concordes, sem testamento: escritura ou arrolamento sumário', s: {}, e: { extraOk: true, rito: 'sumario', ritoTxt: 'Arrolamento sumário', inventarianteTxt: 'Nomeação regular', viaTxt: 'Escritura pública ou via judicial, à escolha', aberturaTxt: 'Dentro dos dois meses', abert_last: '2025-10-20' }, msgs: ['m-escritura', 'm-sumario', 'm-prazo', 'm-ordem'], nomsgs: ['m-610', 'm-atraso', 'm-judicial-partilha'] },
      { n: 'Sem advogado: só via judicial', s: { advogado: false }, e: { extraOk: false, viaTxt: 'Via judicial obrigatória' }, msgs: ['m-sem-advogado', 'm-610'] },
      { n: 'Divergência: via judicial; até mil salários, arrolamento comum', s: { consenso: false }, e: { extraOk: false, rito: 'comum', ritoTxt: 'Arrolamento comum' }, msgs: ['m-610', 'm-comum', 'm-judicial-partilha', 'm-questoes'] },
      { n: 'Divergência acima de mil salários: inventário comum', s: { consenso: false, valorSM: 1001 }, e: { rito: 'inventario', ritoTxt: 'Inventário pelo procedimento comum' }, msgs: ['m-inventario'] },
      { n: 'Exatamente mil salários: arrolamento comum', s: { consenso: false, valorSM: 1000 }, e: { rito: 'comum' } },
      { n: 'Testamento autorizado (REsp 1.808.767; Res. CNJ 35, art. 12-B)', s: { testamento: 'sim' }, e: { extraOk: true }, msgs: ['m-testamento-stj'], nomsgs: ['m-sem-autorizacao'] },
      { n: 'Testamento sem autorização do juízo', s: { testamento: 'sim', autorizacao: false }, e: { extraOk: false }, msgs: ['m-sem-autorizacao', 'm-610'] },
      { n: 'Testamento com reconhecimento de filho', s: { testamento: 'reconhece' }, e: { extraOk: false, rito: 'sumario' }, msgs: ['m-reconhece'] },
      { n: 'Incapaz com parte ideal e MP: escritura (Res. CNJ 35, art. 12-A)', s: { incapaz: true }, e: { extraOk: true, viaTxt: 'Escritura pública, eficaz após o Ministério Público', rito: 'comum' }, msgs: ['m-incapaz-res', 'm-incapaz-lei', 'm-judicial-partilha'] },
      { n: 'Incapaz sem parte ideal: via judicial', s: { incapaz: true, parteIdeal: false }, e: { extraOk: false }, msgs: ['m-incapaz-res'], nomsgs: ['m-incapaz-lei'] },
      { n: 'Incapaz e MP contrário: judicial, inventário comum', s: { incapaz: true, mpFavor: false }, e: { extraOk: false, rito: 'inventario' } },
      { n: 'Incapaz acima de mil salários', s: { incapaz: true, valorSM: 5000 }, e: { rito: 'inventario' } },
      { n: 'Testamento e incapaz: leitura controvertida', s: { testamento: 'sim', incapaz: true }, e: { extraControv: true, viaTxt: 'Escritura pública, com leitura controvertida' }, msgs: ['m-incapaz-test'] },
      { n: 'Inventário pedido fora dos dois meses', s: { dataPedido: '2025-10-21' }, e: { atrasado: true, aberturaTxt: 'Fora dos dois meses: sujeito à multa estadual' }, msgs: ['m-atraso'], nomsgs: ['m-prazo'] },
      { n: 'Último dia dos dois meses', s: { dataPedido: '2025-10-20' }, e: { atrasado: false } },
      { n: 'Ordem alterada com razão fundada (REsp 2.082.386)', s: { ordem: 'fundada', consenso: false }, e: { inventarianteTxt: 'Alteração admitida, se fundamentada' }, msgs: ['m-ordem-fundada'], lei: { inventarianteTxt: 'Nomeação impugnável: ordem legal desrespeitada' } },
      { n: 'Preterido sem citação na partilha julgada após o biênio', s: { consenso: false, ataque: 'preterido', dataObito: '2020-11-10', dataPedido: '2020-12-01', transito: '2022-03-15', dataAcao: '2024-06-10' },
        e: { ataqueTxt: 'Partilha ineficaz perante o preterido: cabe petição de herança', ultAtaque: '2030-11-10' }, msgs: ['m-preterido'], nomsgs: ['m-rescisoria'],
        lei: { ataqueTxt: 'Decaiu o direito à rescisória (dois anos)', ultAtaque: '2024-03-15' } },
      { n: 'Trânsito posterior à ação impede só o cálculo literal do biênio', s: { consenso: false, ataque: 'preterido', transito: '2026-07-10' },
        e: { peticao: true, ultAtaque: '2035-08-20' }, lei: { peticao: false, ultAtaque: '', ataqueTxt: 'Rescisória em dois anos. Confira a data do trânsito em julgado.' } },
      { n: 'Ordem alterada sem justificar', s: { ordem: 'sem', consenso: false }, e: { inventarianteTxt: 'Nomeação impugnável: ordem legal desrespeitada' }, msgs: ['m-ordem-sem'] },
      { n: 'Credor do espólio', s: { credor: true }, msgs: ['m-credor'] },
      { n: 'Bens sonegados: sobrepartilha e pena', s: { bensApos: 'sonegados' }, e: { sobreTxt: 'Sobrepartilha dos bens sonegados' }, msgs: ['m-sonegados', 'm-sonegados-pena'] },
      { n: 'Bens descobertos depois', s: { bensApos: 'descobertos' }, msgs: ['m-sonegados'], nomsgs: ['m-sonegados-pena'] },
      { n: 'Bens litigiosos reservados', s: { bensApos: 'litigiosos' }, e: { sobreTxt: 'Bens reservados à sobrepartilha' }, msgs: ['m-reserva'] },
      { n: 'Bens remotos', s: { bensApos: 'remotos' }, msgs: ['m-reserva'] },
      { n: 'Partilha amigável com erro, no prazo', s: { ataque: 'vicio', marco: '2025-12-01', dataAcao: '2026-12-01' }, e: { anul_last: '2026-12-01', ataqueTxt: 'Anulação da partilha amigável no prazo', ultAtaque: '2026-12-01' }, msgs: ['m-anulacao'], nomsgs: ['m-rescisoria'] },
      { n: 'Partilha amigável com erro, depois de um ano', s: { ataque: 'vicio', marco: '2025-12-01', dataAcao: '2026-12-02' }, e: { anul_over: true, ataqueTxt: 'Decaiu o direito de anular (um ano)' } },
      { n: 'Partilha julgada com vício: rescisória no prazo', s: { consenso: false, ataque: 'vicio', transito: '2025-12-01', dataAcao: '2027-12-01' }, e: { resc_last: '2027-12-01', ataqueTxt: 'Ação rescisória da partilha julgada no prazo' }, msgs: ['m-rescisoria'], nomsgs: ['m-anulacao'] },
      { n: 'Rescisória depois de dois anos', s: { consenso: false, ataque: 'formalidade', transito: '2025-12-01', dataAcao: '2027-12-02' }, e: { ataqueTxt: 'Decaiu o direito à rescisória (dois anos)' } },
      { n: 'Formalidade em partilha amigável: fora do modelo', s: { ataque: 'formalidade' }, e: { ataqueTxt: 'Fora do art. 658: examina-se a validade do ato', ultAtaque: '' }, msgs: ['m-formalidade-amig'], nomsgs: ['m-rescisoria', 'm-anulacao'] },
      { n: 'Herdeiro preterido: petição de herança (CC 124.274; Tema 1.200)', s: { ataque: 'preterido', dataObito: '2025-08-20', dataAcao: '2026-06-10' }, e: { pet_last: '2035-08-20', ataqueTxt: 'Partilha ineficaz perante o preterido: cabe petição de herança' }, msgs: ['m-preterido'] },
      { n: 'Petição de herança depois de dez anos', s: { ataque: 'preterido', dataObito: '2010-01-05', dataPedido: '2010-02-01', dataAcao: '2020-01-06' }, e: { pet_over: true, ataqueTxt: 'Petição de herança prescrita (dez anos da abertura)' } },
      { n: 'Art. 16 da Lei 14.010: sucessão aberta em março de 2020 conta de 30/10/2020', s: { dataObito: '2020-03-15', dataPedido: '2020-12-30' }, e: { abert_dilatado: true, abert_semRjet: '2020-05-15', abert_last: '2020-12-30', abert_over: false, aberturaTxt: 'Dentro dos dois meses' }, msgs: ['m-prazo'], nomsgs: ['m-atraso'] },
      { n: 'Art. 16: pedido um dia depois do prazo dilatado', s: { dataObito: '2020-03-15', dataPedido: '2020-12-31' }, e: { abert_over: true }, msgs: ['m-atraso'] },
      { n: 'Art. 16 não alcança sucessão aberta antes de 1º/02/2020', s: { dataObito: '2020-01-31', dataPedido: '2020-04-01' }, e: { abert_dilatado: false, abert_last: '2020-03-31', abert_over: true } },
      { n: 'RJET: um ano para anular a partilha acrescido de 141 dias', s: { ataque: 'vicio', marco: '2019-12-01', dataAcao: '2021-04-21' }, e: { anul_semRjet: '2020-12-01', anul_diasRjet: 141, anul_last: '2021-04-21', anul_over: false }, msgs: ['m-anulacao'] },
      { n: 'RJET: anulação um dia depois do prazo ajustado', s: { ataque: 'vicio', marco: '2019-12-01', dataAcao: '2021-04-22' }, e: { anul_over: true, ataqueTxt: 'Decaiu o direito de anular (um ano)' } },
      { n: 'RJET: petição de herança no último dia dos dez anos ajustados', s: { ataque: 'preterido', dataObito: '2012-01-10', dataPedido: '2012-02-01', dataAcao: '2022-05-31' }, e: { pet_semRjet: '2022-01-10', pet_diasRjet: 141, pet_last: '2022-05-31', pet_over: false }, msgs: ['m-preterido'] },
      { n: 'CC 2.028: óbito em 10/01/1993, mais da metade dos vinte anos em 11/01/2003', s: { ataque: 'preterido', dataObito: '1993-01-10', dataPedido: '1993-02-01', dataAcao: '2013-01-10' }, e: { pet_transicao: 'antigo', pet_last: '2013-01-10', pet_over: false, pet_diasRjet: 0 }, msgs: ['m-preterido'] },
      { n: 'CC 2.028: prazo antigo vencido no dia seguinte', s: { ataque: 'preterido', dataObito: '1993-01-10', dataPedido: '1993-02-01', dataAcao: '2013-01-11' }, e: { pet_transicao: 'antigo', pet_over: true, ataqueTxt: 'Petição de herança prescrita (transição do art. 2.028 do CC)' } },
      { n: 'CC 2.028: óbito em 11/01/1993, exatamente a metade não basta', s: { ataque: 'preterido', dataObito: '1993-01-11', dataPedido: '1993-02-01', dataAcao: '2013-01-11' }, e: { pet_transicao: 'novo', pet_last: '2013-01-11', pet_over: false }, msgs: ['m-preterido'] },
      { n: 'CC 2.028: dez anos da vigência vencidos no dia seguinte', s: { ataque: 'preterido', dataObito: '1993-01-11', dataPedido: '1993-02-01', dataAcao: '2013-01-12' }, e: { pet_transicao: 'novo', pet_over: true, ataqueTxt: 'Petição de herança prescrita (transição do art. 2.028 do CC)' } },
      { n: 'CC 2.028: óbito na véspera da vigência do CC/2002', s: { ataque: 'preterido', dataObito: '2003-01-10', dataPedido: '2003-02-01', dataAcao: '2013-01-11' }, e: { pet_transicao: 'novo', pet_last: '2013-01-11', pet_over: false } },
      { n: 'CC 2.028 não alcança óbito no dia da vigência do CC/2002', s: { ataque: 'preterido', dataObito: '2003-01-11', dataPedido: '2003-02-01', dataAcao: '2013-01-12' }, e: { pet_transicao: '', pet_last: '2013-01-11', pet_over: true, ataqueTxt: 'Petição de herança prescrita (dez anos da abertura)' } },
      { n: 'Tema 1.200: sucessão de 1991, ação em 2020, vintenário residual consumado', s: { ataque: 'preterido', dataObito: '1991-06-01', dataPedido: '1991-07-01', dataAcao: '2020-03-02' }, e: { pet_transicao: 'antigo', pet_last: '2011-06-01', pet_over: true, ataqueTxt: 'Petição de herança prescrita (transição do art. 2.028 do CC)' } },
      { n: 'CC 2.028: sucessão de 1995, ação em 2011 dentro dos dez anos da vigência', s: { ataque: 'preterido', dataObito: '1995-07-28', dataPedido: '1995-08-01', dataAcao: '2011-11-04' }, e: { pet_transicao: 'novo', pet_last: '2013-01-11', pet_over: false, ataqueTxt: 'Partilha ineficaz perante o preterido: cabe petição de herança' }, msgs: ['m-preterido'] },
      { n: 'Rescisória da partilha julgada não recebe a suspensão', s: { consenso: false, ataque: 'vicio', transito: '2019-12-01', dataAcao: '2021-12-02' }, e: { resc_last: '2021-12-01', resc_over: true, ataqueTxt: 'Decaiu o direito à rescisória (dois anos)' } }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
