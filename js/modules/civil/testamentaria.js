/* Microecossistema: Sucessão testamentária (Direito Civil) — sublaboratório de Sucessões (v0.2.15). */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  var FORMAS = [['publico', 'Público'], ['cerrado', 'Cerrado'], ['particular', 'Particular'], ['excepcional', 'Particular excepcional']];
  var CAUSAS = [['homicidio', 'Homicídio doloso ou tentativa'], ['calunia', 'Calúnia ou crime contra a honra'], ['fraude', 'Violência ou fraude contra a liberdade de testar'],
    ['ofensa', 'Ofensa física'], ['injuria', 'Injúria grave'], ['relacoes', 'Relações ilícitas com parente afim'], ['desamparo', 'Desamparo em doença grave'], ['outra', 'Outro motivo (afastamento, ingratidão)']];


  function afilhada(sabia) {
    return {
      id: sabia ? 'afilhada-sabia' : 'afilhada-ignorava', title: 'O testamento em favor da afilhada',
      state: { herdeiros: 'desc', pct: 100, tipoDisp: 'quota', fato: sabia ? 'conhecia' : 'desc_novo', jaTinha: false },
      facts: sabia ? 'Marta, sem cônjuge, lavrou testamento público deixando todos os seus bens à afilhada e declarou não ter herdeiros necessários. Após sua morte, Júlia, filha que Marta reconhecera anos antes e com quem mantinha contato, pede a abertura da sucessão legítima. A prova documental demonstra que Marta conhecia Júlia ao testar.'
        : 'Marta, sem cônjuge e sem filhos, lavrou testamento público deixando todos os seus bens à afilhada. Dois anos depois, adotou Júlia, que lhe sobreviveu. Marta morreu sem alterar o testamento. Júlia pede que a herança siga a sucessão legítima; a afilhada sustenta que basta reduzir a deixa à metade.',
      outcome: { label: 'Qual é o destino da deixa à afilhada?', correct: ['if', '$rompido', 'rompe', 'reduz'], options: O([['rompe', 'O testamento se rompe por inteiro.'], ['reduz', 'A deixa é reduzida à metade disponível.']]) },
      question: 'Qual tese resolve o pedido de Júlia?',
      correct: ['if', '$rompido', 'rompimento', 'reducao'],
      options: [
        { v: 'rompimento', l: 'Sobreveio descendente que a testadora não tinha ao testar: rompe-se o testamento em todas as disposições.', feedback: 'O rompimento pressupõe que a testadora não tinha ou não conhecia o descendente quando testou.' },
        { v: 'reducao', l: 'A testadora conhecia a filha: não há rompimento, e a deixa é reduzida à parte disponível.', feedback: 'A redução pressupõe ciência do herdeiro ao testar; quem testa sem saber dele não está na exceção do art. 1.975.' },
        { v: 'nulidade', l: 'O testamento é nulo, porque invadiu a legítima.', feedback: 'O excesso sobre a disponível não gera nulidade do testamento: ou se reduzem as disposições, ou o testamento se rompe.' },
        { v: 'vontade', l: 'Prevalece a vontade da testadora, porque o testamento público não pode ser revisto.', feedback: 'A forma pública não afasta a legítima nem o rompimento previstos em lei.' }
      ],
      issue: 'A superveniência ou a revelação de um descendente rompe o testamento ou apenas reduz a deixa?',
      rule: 'O testamento se rompe se sobrevém descendente sucessível que o testador não tinha ou não conhecia, desde que lhe sobreviva (CC, art. 1.973). Não se rompe se o testador, ciente dos herdeiros necessários, dispõe só da sua metade (art. 1.975); o excesso se reduz (art. 1.967).',
      explanation: sabia ? 'Marta conhecia Júlia ao testar. A declaração de que não tinha herdeiros necessários não muda isso, e o STJ afasta o rompimento quando provado o conhecimento.'
        : 'Marta não tinha descendente quando testou e dispôs de tudo. Júlia sobreveio e sobreviveu à testadora, e o STJ não admite trocar o rompimento por simples redução nesse caso.',
      conclusion: sabia ? 'A deixa à afilhada é reduzida à metade disponível; Júlia recebe a legítima.' : 'O testamento se rompe por inteiro, e a herança segue a sucessão legítima em favor de Júlia.',
      basis: sabia ? ['cc1967', 'cc1975', 'stj-resp1615054'] : ['cc1973', 'cc1975', 'stj-resp2221439']
    };
  }
  function deserdacao(tardia) {
    return {
      id: tardia ? 'deserdacao-tardia' : 'deserdacao-tempestiva', title: 'A deserdação de Rafael',
      state: { herdeiros: 'desc', pct: 0, deserda: true, deserdado: 'desc', causa: 'ofensa', declarada: true, provada: true, registro: '2022-08-15', dataProva: tardia ? '2026-08-17' : '2026-08-14' },
      facts: 'Em testamento público, Celso deserdou o filho Rafael, declarando que dele recebera ofensa física, comprovada por laudo e boletim de ocorrência. O testamento foi aberto e registrado em {registro|date}. Em {dataProva|date}, a irmã de Rafael, a quem a deserdação aproveita, propôs ação para provar a causa. Rafael alega que o direito já se extinguiu.',
      outcome: { label: 'Rafael conserva a legítima?', correct: ['if', '$deserdEficaz', 'nao', 'sim'], options: O([['sim', 'Sim.'], ['nao', 'Não.']]) },
      question: 'Qual fundamento decide a alegação de Rafael?',
      correct: ['if', '$deserdEficaz', 'tempo', 'prazo'],
      options: [
        { v: 'tempo', l: 'A causa é legal e declarada, e a ação foi proposta dentro de quatro anos da abertura do testamento.', feedback: 'Compare a data da ação com o último dia dos quatro anos contados da abertura do testamento.' },
        { v: 'prazo', l: 'A ação foi proposta depois de quatro anos da abertura do testamento, e a deserdação não produz efeito.', feedback: 'Para concluir pela extinção, a ação precisa ter sido proposta depois do último dia do quadriênio.' },
        { v: 'causa', l: 'Ofensa física só autoriza deserdação de ascendente, não de descendente.', feedback: 'A ofensa física está entre as causas de deserdação dos descendentes (art. 1.962, I).' },
        { v: 'sentenca', l: 'A deserdação depende de condenação penal prévia do deserdado.', feedback: 'A deserdação depende de prova da causa em juízo civil pelo interessado, não de condenação penal.' }
      ],
      issue: 'A prova da causa da deserdação foi buscada a tempo?',
      rule: 'A deserdação exige testamento com causa expressa (CC, art. 1.964) e prevista em lei (arts. 1.814 e 1.962). Quem a aproveita deve provar a causa, direito que se extingue em quatro anos da abertura do testamento (art. 1.965, parágrafo único). Inclui-se o dia do vencimento (art. 132).',
      explanation: 'O testamento foi aberto em {registro|date}; o último dia para provar a causa foi {des_last|date}, e a ação veio em {dataProva|date}.',
      conclusion: tardia ? 'Extinto o direito de provar a causa, a deserdação não produz efeito: Rafael recebe a legítima.' : 'Provada a causa dentro do prazo, a deserdação produz efeito: Rafael perde a legítima.',
      basis: ['cc132', 'cc1962', 'cc1964', 'cc1965']
    };
  }

  var formaVars = ['forma', 'testemunhas', 'assinado', 'assinadoRogo', 'digital', 'idade', 'discernimento'];
  var baseExemplo = { forma: 'publico', testemunhas: 2, assinado: true, idade: 62, discernimento: true, fato: 'nenhum',
    deserda: true, herdeiros: 'desc', deserdado: 'desc', causa: 'ofensa', declarada: true, provada: true,
    registro: '2023-03-01', aberturaDistinta: false, dataProva: '2025-06-10' };
  function exemplo(ajuste) { return Object.assign({}, baseExemplo, ajuste); }
  var resumoForma = { title: 'Validade no cenário atual', results: ['validade'],
    rules: ['m-capacidade', 'm-forma', 'm-rogo', 'm-testemunhas', 'm-assinatura', 'm-digital', 'm-digital-pub', 'm-excepcional'] };
  var emJuizo = ['and', '$eficaz', '$deserda', '$deserdadoChamado', '$causaLegal', '$declarada'];
  var comprovada = ['and', emJuizo, '$provada'];

  L.registry.register({
    id: 'civil.testamentaria', area: 'civil', titulo: 'Sucessão testamentária',
    pergunta: 'O testamento vale, e até onde vai a vontade do testador?',
    assuntos: ['sucessoes'], termos: ['testamento', 'legado', 'deserdação'],
    sub: 'Até onde vai a vontade do testador',
    oque: 'Monte o testamento e a família. Veja se o testamento vale, quanto ele pode deixar a terceiros, se um fato posterior o rompe e se a deserdação produz efeito.',
    vars: [
      { id: 'forma', label: 'Forma do testamento', type: 'select', def: 'publico', options: O(FORMAS), help: 'Público: lavrado pelo tabelião. Cerrado: escrito pelo testador e aprovado pelo tabelião. Particular: escrito pelo testador e lido a testemunhas. Excepcional: particular sem testemunhas, em circunstância declarada na cédula.' },
      { id: 'testemunhas', label: 'Testemunhas que participaram', type: 'int', def: 2, min: 0, max: 5, showWhen: ['ne', '$forma', 'excepcional'] },
      { id: 'assinado', label: 'Assinado pelo testador', type: 'bool', def: true, help: 'No testamento público, o tabelião pode declarar que o testador não sabe ou não pode assinar, e uma testemunha assina a rogo (art. 1.865).' },
      { id: 'assinadoRogo', label: 'Tabelião declarou a impossibilidade de assinar e testemunha assinou a rogo', type: 'bool', def: false, showWhen: ['and', ['eq', '$forma', 'publico'], ['not', '$assinado']] },
      { id: 'digital', label: 'Há impressão digital do testador no lugar da assinatura', type: 'bool', def: false,
        showWhen: ['and', ['not', '$assinado'], ['or', ['eq', '$forma', 'particular'], ['and', ['eq', '$forma', 'publico'], ['not', '$assinadoRogo']]]],
        help: 'Só no testamento particular comum e no público sem assinatura a rogo a impressão digital pode suprir a assinatura, provada a vontade. No cerrado e no particular excepcional, a falta de assinatura torna o testamento nulo.' },
      { id: 'idade', label: 'Idade do testador ao testar', type: 'int', def: 62, min: 12, max: 100, probe: [15, 16, 62] },
      { id: 'discernimento', label: 'Tinha pleno discernimento ao testar', type: 'bool', def: true },
      { id: 'herdeiros', label: 'Parentes sucessíveis do testador', type: 'select', def: 'desc', options: O([['desc', 'Descendentes'], ['asc', 'Ascendentes, sem descendentes'], ['conj', 'Só o cônjuge'], ['colat', 'Só colaterais'], ['nenhum', 'Nenhum']]) },
      { id: 'conjuge', label: 'Há cônjuge sobrevivente herdeiro', type: 'bool', def: false, showWhen: ['in', '$herdeiros', 'desc', 'asc'] },
      { id: 'pct', label: 'Parte da herança deixada a terceiros (%)', type: 'int', def: 70, min: 0, max: 100, probe: [0, 40, 50, 70, 100] },
      { id: 'tipoDisp', label: 'A terceiros, o testamento deixa', type: 'select', def: 'quota', options: O([['quota', 'Uma quota da herança (herdeiro instituído)'], ['legado', 'Bens determinados (legados)']]), showWhen: ['gt', '$pct', 0] },
      { id: 'clausula', label: 'Cláusula restritiva no testamento', type: 'select', def: 'nenhuma', options: O([['nenhuma', 'Nenhuma'], ['legitima_sem', 'Sobre a legítima, sem justa causa'],
        ['legitima_com', 'Sobre a legítima, com justa causa'], ['conversao', 'Conversão da legítima'], ['disponivel', 'Sobre a parte disponível']]), help: 'Inalienabilidade, impenhorabilidade ou incomunicabilidade. Conversão: ordem de trocar os bens da legítima por outros de espécie diversa.' },
      { id: 'fato', label: 'Fato posterior ao testamento', type: 'select', def: 'nenhum', options: O([['nenhum', 'Nenhum'], ['desc_novo', 'Sobreveio descendente'], ['ignorancia', 'Surgiu herdeiro necessário ignorado'], ['conhecia', 'Descendente que o testador já conhecia']]),
        help: 'Sobreveio descendente que o testador não tinha ou não conhecia ao testar e que lhe sobreviveu; ou o testador ignorava outro herdeiro necessário; ou o descendente apontado já era conhecido dele.' },
      { id: 'jaTinha', label: 'Quando testou, o testador já tinha outros descendentes', type: 'bool', def: false, showWhen: ['eq', '$fato', 'desc_novo'] },
      { id: 'deserda', label: 'O testamento deserda um herdeiro necessário', type: 'bool', def: false },
      { id: 'deserdado', label: 'Quem é deserdado', type: 'select', def: 'desc', options: O([['desc', 'Um descendente'], ['asc', 'Um ascendente'], ['conj', 'O cônjuge']]), showWhen: '$deserda' },
      { id: 'causa', label: 'Causa invocada pelo testador', type: 'select', def: 'ofensa', options: O(CAUSAS), showWhen: '$deserda' },
      { id: 'declarada', label: 'A causa está expressamente declarada no testamento', type: 'bool', def: true, showWhen: '$deserda' },
      { id: 'provada', label: 'Quem aproveita a deserdação provou a causa em juízo', type: 'bool', def: true, showWhen: '$deserda' },
      { id: 'dataProva', label: 'Data da ação para provar a causa', type: 'date', def: '2025-06-10', showWhen: ['and', '$deserda', '$provada'] },
      { id: 'registro', label: 'Registro do testamento', type: 'date', def: '2023-03-01' },
      { id: 'aberturaDistinta', label: 'Abertura do testamento em data diferente do registro', type: 'bool', def: false, showWhen: '$deserda' },
      { id: 'aberturaTestamento', label: 'Abertura do testamento', type: 'date', def: '2023-03-01', showWhen: ['and', '$deserda', '$aberturaDistinta'] },
      { id: 'referencia', label: 'Data de referência (hoje)', type: 'date', def: '2026-12-11' }
    ],
    /* Contraste entre lei e jurisprudência (C5). T-1 aprovada pelo mantenedor em 12/12/2026, com estado pendente até a conferência das fontes. */
    divergencias: [
      { id: 'test-testemunhas-minimo', situacao: 'ampliacao', lei: ['cc1864', 'cc1868', 'cc1876', 'cc166'], aplicacao: ['stj-resp1633254', 'stj-resp1444867', 'stj-resp1583314'], textos: ['cc:1864', 'cc:1868', 'cc:1876', 'cc:166'],
        porque: 'Pela letra, o testamento com testemunhas abaixo do mínimo não reveste a forma prescrita e é nulo (art. 166, IV). O STJ examina as formalidades à luz da vontade do testador: vício puramente formal, sem dúvida sobre a capacidade ou a vontade, não invalida o testamento. Os precedentes tratam do testamento particular; o laboratório estende a leitura ao público e ao cerrado por decisão do mantenedor.',
        st: 'pendente' }
    ],
    rules: [
      {
        id: 'validade', set: {
          capaz: ['and', ['ge', '$idade', 16], '$discernimento'],
          minTest: ['map', '$forma', { publico: 2, cerrado: 2, particular: 3, excepcional: 0 }],
          assinaturaRogoValida: ['and', ['eq', '$forma', 'publico'], ['not', '$assinado'], '$assinadoRogo'],
          assinaturaOk: ['or', '$assinado', ['and', ['eq', '$forma', 'publico'], '$assinadoRogo']],
          testOk: ['or', ['eq', '$forma', 'excepcional'], ['ge', '$testemunhas', '$minTest']],
          validade: ['if', ['not', ['and', ['ge', '$idade', 16], '$discernimento']], 'nulo',
            ['if', ['not', ['or', '$assinado', ['and', ['eq', '$forma', 'publico'], '$assinadoRogo']]], ['if', '$digital', 'sem_assinatura', 'nulo_assinatura'], ['if', ['not', '$testOk'], 'testemunhas', ['if', ['eq', '$forma', 'excepcional'], 'confirmar', 'valido']]]]
        }
      },
      { id: 'contraste-testemunhas', div: 'test-testemunhas-minimo', set: { validade: '$validade' },
        lei: { validade: ['if', ['eq', '$validade', 'testemunhas'], 'nulo_forma', '$validade'] } },
      {
        id: 'efeitos', set: {
          invalido: ['in', '$validade', 'nulo', 'nulo_forma', 'nulo_assinatura'],
          temNec: ['in', '$herdeiros', 'desc', 'asc', 'conj'],
          stjNaoRompe: ['and', ['eq', '$fato', 'desc_novo'], '$jaTinha'],
          rompido: ['and', ['not', '$invalido'], ['in', '$fato', 'desc_novo', 'ignorancia'], ['not', ['and', ['eq', '$fato', 'desc_novo'], '$jaTinha']]],
          eficaz: ['and', ['eq', '$validade', 'valido'], ['not', '$rompido']],
          formaPendente: ['and', ['in', '$validade', 'confirmar', 'sem_assinatura', 'testemunhas'], ['not', '$rompido']],
          dispPct: ['if', ['in', '$herdeiros', 'desc', 'asc', 'conj'], 50, 100],
          excesso: ['max', 0, ['sub', '$pct', ['if', ['in', '$herdeiros', 'desc', 'asc', 'conj'], 50, 100]]]
        }
      },
      {
        id: 'deserdacao', set: {
          inicioDeserd: ['if', ['and', '$deserda', '$aberturaDistinta'], '$aberturaTestamento', '$registro'],
          deserdadoChamado: ['if', ['eq', '$deserdado', 'desc'], ['eq', '$herdeiros', 'desc'], ['if', ['eq', '$deserdado', 'asc'], ['eq', '$herdeiros', 'asc'], ['or', ['eq', '$herdeiros', 'conj'], ['and', ['in', '$herdeiros', 'desc', 'asc'], '$conjuge']]]],
          causaLegal: ['or', ['in', '$causa', 'homicidio', 'calunia', 'fraude'], ['and', ['in', '$deserdado', 'desc', 'asc'], ['in', '$causa', 'ofensa', 'injuria', 'relacoes', 'desamparo']]]
        }
      },
      { id: 'prazo-deserd', when: ['and', '$deserda', '$provada'], call: 'prazoSuc', out: 'des', with: { start: '$inicioDeserd', term: ['lit', { y: 4 }], ref: '$dataProva' } },
      { id: 'prazo-validade', call: 'prazoSuc', out: 'val', with: { start: '$registro', term: ['lit', { y: 5 }], ref: '$referencia' } },
      {
        id: 'sintese', set: {
          validadeTxt: ['map', '$validade', { nulo: 'Nulo: testador incapaz ao testar', nulo_forma: 'Nulo: forma não observada', sem_assinatura: 'Vício formal: impressão digital no lugar da assinatura', nulo_assinatura: 'Nulo: falta a assinatura do testador', testemunhas: 'Vício formal: testemunhas abaixo do mínimo',
            confirmar: 'Depende de confirmação judicial', valido: 'Válido na forma' }],
          formaTxt: ['map', '$forma', { publico: 'público', cerrado: 'cerrado', particular: 'particular', excepcional: 'particular excepcional' }],
          dispTxt: ['if', ['in', '$herdeiros', 'desc', 'asc', 'conj'], 'Metade da herança (50%)', 'Toda a herança (100%)'],
          dispoTxt: ['if', '$invalido', 'Ineficazes: o testamento é nulo', ['if', '$rompido', 'Ineficazes: o testamento se rompeu',
            ['if', ['eq', '$pct', 0], 'Nada deixado a terceiros', ['if', ['ne', '$validade', 'valido'],
              ['cat', 'Eficácia pendente. Se a forma for reconhecida, até ', ['min', '$pct', '$dispPct'], '% cabem na parte disponível'],
              ['if', ['gt', '$excesso', 0], ['cat', 'Reduzidas de ', '$pct', '% para ', '$dispPct', '%'], ['cat', 'Valem: ', '$pct', '% cabem na parte disponível']]]]]],
          deserdTxt: ['if', ['not', '$deserda'], 'Não há', ['if', ['or', '$invalido', '$rompido'], 'Prejudicada: o testamento não produz efeito',
            ['if', ['not', '$eficaz'], 'Eficácia pendente: a forma do testamento depende de confirmação', ['if', ['not', '$deserdadoChamado'], 'Sem objeto: o deserdado não é herdeiro necessário chamado', ['if', ['not', '$causaLegal'], 'Ineficaz: causa não prevista em lei',
              ['if', ['not', '$declarada'], 'Ineficaz: causa não declarada no testamento', ['if', ['not', '$provada'], 'Ineficaz: causa não provada',
                ['if', ['lt', '$dataProva', '$inicioDeserd'], 'Datas incompatíveis: a ação antecede a abertura do testamento',
                  ['if', '$des_over', 'Ineficaz: prova buscada depois de quatro anos', 'Eficaz: o deserdado perde a legítima']]]]]]]]],
          deserdEficaz: ['and', '$deserda', '$eficaz', '$deserdadoChamado', '$causaLegal', '$declarada', '$provada', ['ge', '$dataProva', '$inicioDeserd'], ['not', '$des_over']],
          clausulaTxt: ['if', ['eq', '$clausula', 'nenhuma'], 'Nenhuma', ['if', ['or', '$invalido', '$rompido'], 'Ineficaz: o testamento não produz efeito',
            ['if', ['not', '$eficaz'], 'Eficácia pendente: a forma do testamento depende de confirmação', ['map', '$clausula', { nenhuma: 'Nenhuma', legitima_sem: 'Ineficaz sobre a legítima: falta justa causa declarada', legitima_com: 'Admitida: justa causa declarada, sujeita a controle judicial',
            conversao: 'Vedada: a legítima não pode ser convertida em bens de outra espécie', disponivel: 'Válida: a parte disponível admite a cláusula sem justificar' }]]]]
        }
      },
      { id: 'm-capacidade', when: ['not', '$capaz'], say: [{ k: 'lei', tone: 'bad', t: 'Incapacidade para testar', x: 'Só podem testar os maiores de dezesseis anos com pleno discernimento no ato. A capacidade se apura na data do testamento: a superveniente não o convalida.', b: ['cc1860', 'cc1861'] }] },
      { id: 'm-capaz', when: '$capaz', say: [{ k: 'lei', t: 'Capacidade apurada no ato', x: 'O testador tinha capacidade ao testar. Incapacidade posterior não invalida o testamento.', b: ['cc1860', 'cc1861'] }] },
      { id: 'm-forma', when: ['and', '$capaz', '$assinaturaOk', '$testOk', ['ne', '$forma', 'excepcional']], say: [{ k: 'lei', t: 'Forma observada', x: 'Testamento {formaTxt} com {testemunhas} testemunhas: o mínimo da forma é {minTest}.', b: ['cc1864', 'cc1868', 'cc1876'] }] },
      { id: 'm-rogo', when: ['and', '$capaz', '$assinaturaRogoValida'], say: [{ k: 'excecao', t: 'Assinatura a rogo no testamento público', x: 'O tabelião declara que o testador não pode ou não sabe assinar. Uma das testemunhas assina em seu lugar.', b: ['cc1865'] }] },
      { id: 'm-excepcional', when: ['and', '$capaz', '$assinado', ['eq', '$forma', 'excepcional']], say: [{ k: 'excecao', tone: 'warn', t: 'Testamento particular excepcional', x: 'Escrito de próprio punho e assinado, sem testemunhas, vale se a circunstância excepcional estiver declarada na cédula e o juiz o confirmar.', b: ['cc1879'] }] },
      { id: 'm-testemunhas', when: ['and', '$capaz', '$assinaturaOk', ['not', '$testOk']], say: [
        { k: 'lei', tone: 'warn', t: 'Testemunhas abaixo do mínimo', x: 'O testamento {formaTxt} exige {minTest} testemunhas; participaram {testemunhas}.', b: ['cc1864', 'cc1868', 'cc1876'] },
        { k: 'juris', t: 'Formalidade a serviço da vontade', x: 'O STJ flexibiliza as formalidades das testemunhas quando o testamento foi escrito e assinado pelo testador e as circunstâncias mostram que reflete sua vontade. A validade depende dessa prova, sem dúvida sobre a vontade.', b: ['stj-resp1633254', 'stj-resp1444867'] }] },
      { id: 'm-assinatura', when: ['and', '$capaz', ['eq', '$validade', 'nulo_assinatura']], say: [
        { k: 'lei', tone: 'bad', t: 'Falta da assinatura do testador', x: 'O testamento {formaTxt} exige a assinatura do testador. Sem ela, não reveste a forma prescrita e é nulo.', b: ['cc1864', 'cc1868', 'cc1876', 'cc1879', 'cc166'] },
        { k: 'juris', t: 'Assinatura como requisito essencial', x: 'O STJ só admite suprir a assinatura pela impressão digital no testamento particular comum, sem dúvida sobre a vontade. No cerrado e no particular excepcional, a assinatura é requisito essencial, e a prova oral não a substitui.', b: ['stj-resp1618754', 'stj-resp2115909', 'stj-resp163617'] }] },
      { id: 'm-digital', when: ['and', '$capaz', ['eq', '$validade', 'sem_assinatura'], ['eq', '$forma', 'particular']], say: [{ k: 'juris', tone: 'warn', t: 'Impressão digital no lugar da assinatura', x: 'A Segunda Seção do STJ admitiu a impressão digital no lugar da assinatura do testamento particular quando não há dúvida sobre a vontade do testador. O vício é formal, e a validade depende dessa prova.', b: ['stj-resp1633254', 'cc1876'] }] },
      { id: 'm-digital-pub', when: ['and', '$capaz', ['eq', '$validade', 'sem_assinatura'], ['eq', '$forma', 'publico']], say: [{ k: 'juris', tone: 'warn', t: 'Impressão digital no testamento público', x: 'A lei prevê a assinatura a rogo, com declaração do tabelião. Sem ela, a impressão digital é vício formal: pelo critério que a Segunda Seção do STJ firmou para o testamento particular, a fé pública do tabelião e a prova da vontade podem superá-lo.', b: ['cc1865', 'stj-resp1633254'] }] },
      { id: 'm-legitima', when: '$temNec', say: [{ k: 'lei', t: 'Legítima', x: 'Há herdeiros necessários: metade da herança é deles e não pode ser incluída no testamento.', b: ['cc1845', 'cc1846', 'cc1857'] }] },
      { id: 'm-livre', when: ['not', '$temNec'], say: [{ k: 'lei', t: 'Disposição livre', x: 'Sem descendentes, ascendentes nem cônjuge, o testador dispõe de tudo; para excluir colaterais, basta não contemplá-los.', b: ['cc1850', 'cc1857'] }] },
      { id: 'm-reducao', when: ['and', '$eficaz', ['gt', '$excesso', 0]], say: [{ k: 'lei', tone: 'warn', t: 'Redução das disposições', x: 'O testamento deixa {pct}% a terceiros, e a parte disponível é {dispPct}%. O excesso não anula o testamento: as disposições são reduzidas até o limite.', b: ['cc1967', 'stj-resp1615054'] }] },
      { id: 'm-red-quota', when: ['and', '$eficaz', ['gt', '$excesso', 0], ['eq', '$tipoDisp', 'quota']], say: [{ k: 'lei', t: 'Ordem da redução', x: 'Reduzem-se primeiro, proporcionalmente, as quotas dos herdeiros instituídos; só se não bastar, os legados.', b: ['cc1967'] }] },
      { id: 'm-red-legado', when: ['and', '$eficaz', ['gt', '$excesso', 0], ['eq', '$tipoDisp', 'legado']], say: [{ k: 'lei', t: 'Redução dos legados', x: 'Sem herdeiro instituído a reduzir, os legados são reduzidos na proporção do seu valor. Legado de imóvel divisível reduz-se dividindo-o; se indivisível, decide o tamanho do excesso.', b: ['cc1967', 'cc1968'] }] },
      { id: 'm-sobra', when: ['and', '$eficaz', ['gt', '$pct', 0], ['lt', '$pct', '$dispPct']], say: [{ k: 'lei', t: 'Sobra da parte disponível', x: 'O que o testador não destinou da parte disponível vai aos herdeiros legítimos.', b: ['cc1966'] }] },
      { id: 'm-rompe', when: '$rompido', say: [{ k: 'lei', tone: 'bad', t: 'Rompimento do testamento', x: 'O testamento se rompe em todas as disposições quando sobrevém descendente que o testador não tinha ou não conhecia, ou quando testou ignorando outro herdeiro necessário. A herança segue a sucessão legítima.', b: ['cc1973', 'cc1974'] },
        { k: 'juris', t: 'Rompimento não é redução', x: 'Para o STJ, quem testou sem saber do herdeiro não está na exceção do art. 1.975: o testamento se rompe por inteiro, e não basta reduzi-lo à parte disponível.', b: ['stj-resp2221439', 'cc1975'] }] },
      { id: 'm-ja-tinha', when: '$stjNaoRompe', say: [{ k: 'juris', tone: 'warn', t: 'Descendente superveniente com prole anterior', x: 'O STJ entende que o art. 1.973 só incide se o testador não tinha prole, ou não a conhecia, quando testou. Já havendo descendentes, o novo filho não rompe o testamento, salvo prova de que o testador testaria de outro modo.', b: ['stj-resp1169639', 'cc1973'] }] },
      { id: 'm-conhecia', when: ['eq', '$fato', 'conhecia'], say: [{ k: 'juris', t: 'Testador que sabia do herdeiro', x: 'Provado que o testador conhecia o descendente, não há rompimento, mesmo que tenha declarado não ter herdeiros necessários. O que excede a parte disponível é reduzido.', b: ['stj-resp1615054', 'cc1975'] }] },
      { id: 'm-nulo', when: ['eq', '$validade', 'nulo'], say: [{ k: 'lei', tone: 'bad', t: 'Testamento nulo', x: 'Com o testamento nulo, nenhuma disposição produz efeito, inclusive a deserdação; a herança segue a sucessão legítima.', b: ['cc1860', 'cc1857'] }] },
      { id: 'm-cl-sem', when: ['eq', '$clausula', 'legitima_sem'], say: [{ k: 'lei', tone: 'warn', t: 'Cláusula sobre a legítima sem justa causa', x: 'Inalienabilidade, impenhorabilidade ou incomunicabilidade só gravam a legítima com justa causa declarada no testamento.', b: ['cc1848'] }] },
      { id: 'm-cl-com', when: ['eq', '$clausula', 'legitima_com'], say: [{ k: 'lei', t: 'Cláusula com justa causa', x: 'Declarada a justa causa, a cláusula grava a legítima. Com autorização judicial e justa causa, os bens podem ser alienados, sub-rogando-se o gravame no produto.', b: ['cc1848'] }] },
      { id: 'm-cl-conv', when: ['eq', '$clausula', 'conversao'], say: [{ k: 'lei', tone: 'bad', t: 'Conversão da legítima', x: 'O testador não pode mandar converter os bens da legítima em outros de espécie diversa.', b: ['cc1848'] }] },
      { id: 'm-cl-disp', when: ['eq', '$clausula', 'disponivel'], say: [{ k: 'lei', t: 'Cláusula sobre a parte disponível', x: 'A exigência de justa causa do art. 1.848 protege só a legítima; sobre a parte disponível o testador grava livremente.', b: ['cc1848'] }] },
      { id: 'm-cl-sem-leg', when: ['and', ['in', '$clausula', 'legitima_sem', 'legitima_com', 'conversao'], ['not', '$temNec']], say: [{ k: 'lei', t: 'Não há legítima', x: 'Sem herdeiros necessários, não há legítima a proteger; a cláusula recai sobre bens de que o testador podia dispor livremente.', b: ['cc1848', 'cc1857'] }] },
      { id: 'm-deserd-req', when: ['and', '$deserda', '$eficaz'], say: [{ k: 'lei', t: 'Requisitos da deserdação', x: 'A deserdação só vale em testamento, com a causa expressamente declarada, e só por causa prevista em lei. Quem aproveita deve prová-la em quatro anos da abertura do testamento.', b: ['cc1961', 'cc1964', 'cc1965'] }] },
      { id: 'm-deserd-causa', when: ['and', '$deserda', '$eficaz', ['not', '$causaLegal']], say: [{ k: 'lei', tone: 'bad', t: 'Causa fora da lei', x: 'As causas são as do art. 1.814 para todos os herdeiros necessários e, além delas, as dos arts. 1.962 (descendentes) e 1.963 (ascendentes). O Código não prevê causa própria para o cônjuge.', b: ['cc1814', 'cc1961', 'cc1962', 'cc1963'] }] },
      { id: 'm-deserd-injuria', when: ['and', '$deserda', ['eq', '$causa', 'injuria']], say: [{ k: 'juris', t: 'Injúria grave', x: 'Para o STJ, o mero ajuizamento de interdição ou de remoção de inventariante contra o testador é exercício regular do direito de ação, e não injúria grave.', b: ['stj-resp1185122'] }] },
      { id: 'm-deserd-sem-obj', when: ['and', '$deserda', '$eficaz', ['not', '$deserdadoChamado']], say: [{ k: 'lei', tone: 'warn', t: 'Deserdação sem objeto', x: 'Só se deserda herdeiro necessário que seria chamado à sucessão. Pelo cenário, o deserdado não está entre os herdeiros chamados.', b: ['cc1845', 'cc1961'] }] },
      { id: 'm-deserd-prazo', when: ['and', '$deserda', '$provada', '$eficaz'], say: [{ k: 'lei', t: 'Prazo para provar a causa', x: 'Quatro anos da abertura do testamento: último dia em {des_last|date}.', b: ['cc1965'] }, { k: 'lei', when: ['gt', '$des_diasRjet', 0], t: 'Suspensão extraordinária de 2020', x: 'De 12/06 a 30/10/2020, a Lei 14.010/2020 impediu ou suspendeu os prazos de prescrição e também os de decadência. O quadriênio para provar a causa ganhou {des_diasRjet|int} dias; sem a suspensão, terminaria em {des_semRjet|date}.', b: ['l14010-3'] }] },
      { id: 'm-deserd-efeito', when: '$deserdEficaz', say: [{ k: 'controversia', t: 'Efeito sobre os descendentes do deserdado', x: 'O deserdado perde a legítima. O Código não diz se os descendentes dele o representam; aplica-se, por analogia, o caráter pessoal da exclusão por indignidade, leitura que não é unânime.', b: ['cc1816', 'cc1961'] }] },
      { id: 'm-validade-prazo', when: ['ne', '$validade', 'valido'], say: [{ k: 'lei', t: 'Prazo para impugnar a validade', x: 'O direito de impugnar a validade do testamento extingue-se em cinco anos do registro: último dia em {val_last|date}.', b: ['cc1859'] }, { k: 'lei', when: ['gt', '$val_diasRjet', 0], t: 'Suspensão extraordinária de 2020', x: 'De 12/06 a 30/10/2020, a Lei 14.010/2020 impediu ou suspendeu os prazos de prescrição e também os de decadência. O quinquênio para impugnar a validade ganhou {val_diasRjet|int} dias; sem a suspensão, terminaria em {val_semRjet|date}.', b: ['l14010-3'] }] }
    ],
    results: [
      { id: 'validade', label: 'Validade do testamento', expr: '$validadeTxt', type: 'kpi', cond: 'A confirmação ou a superação do vício formal depende da prova de que o documento expressa a vontade do testador.', condWhen: ['in', '$validade', 'testemunhas', 'sem_assinatura', 'confirmar'] },
      { id: 'disponivel', label: 'Parte disponível', expr: '$dispTxt', type: 'kpi' },
      { id: 'disposicoes', label: 'Disposições a terceiros', expr: '$dispoTxt', type: 'kpi', cond: 'Supõe que o testador não sabia do herdeiro; provado que sabia, não há rompimento.', condWhen: '$rompido' },
      { id: 'deserd', label: 'Deserdação', expr: '$deserdTxt', type: 'row', hideWhen: ['not', '$deserda'], cond: 'A prova da causa é feita em juízo pelo interessado.', condWhen: '$deserdEficaz' },
      { id: 'clausula', label: 'Cláusula restritiva', expr: '$clausulaTxt', type: 'row', hideWhen: ['eq', '$clausula', 'nenhuma'] },
      { id: 'ultDeserd', label: 'Último dia para provar a causa da deserdação', expr: '$des_last', fmt: 'date', type: 'row', hideWhen: ['not', ['and', '$deserda', '$provada', '$eficaz']] },
      { id: 'ultValidade', label: 'Último dia para impugnar a validade', expr: '$val_last', fmt: 'date', type: 'row' }
    ],
    key: ['validade', 'disposicoes', 'deserd'],
    predict: { result: 'disposicoes', pergunta: 'Neste cenário, o que acontece com o que o testamento deixa a terceiros?' },
    invariants: [
      { id: 'nulo-ineficaz', t: 'Testamento nulo não produz efeito', when: '$invalido', expr: ['not', '$eficaz'] },
      { id: 'rompido-ineficaz', t: 'Testamento rompido não produz efeito', when: '$rompido', expr: ['not', '$eficaz'] },
      { id: 'disp-limites', t: 'Parte disponível é 50% ou 100%', expr: ['in', '$dispPct', 50, 100] },
      { id: 'deserd-exige-testamento', t: 'Deserdação eficaz exige testamento eficaz', when: '$deserdEficaz', expr: '$eficaz' }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      {
        id: 'tree', type: 'tree', guided: true, title: 'Árvore da deserdação',
        editor: {
          presets: [
            { label: 'Sim: testamento apto', state: exemplo() },
            { label: 'Depende: forma excepcional', state: exemplo({ forma: 'excepcional' }) },
            { label: 'Não: incapacidade ao testar', state: exemplo({ idade: 15 }) },
            { label: 'Não: rompimento', state: exemplo({ fato: 'desc_novo', jaTinha: false }) },
            { label: 'Ação fora do quadriênio', state: exemplo({ dataProva: '2027-03-02' }) }
          ],
          groups: [
            { label: 'Validade e rompimento do testamento', vars: formaVars.concat(['fato', 'jaTinha']) },
            { label: 'Pessoa deserdada e causa', vars: ['deserda', 'herdeiros', 'conjuge', 'deserdado', 'causa', 'declarada'] },
            { label: 'Prova e datas', vars: ['provada', 'registro', 'aberturaDistinta', 'aberturaTestamento', 'dataProva'] }
          ]
        },
        summary: { title: 'Resultado do caso', results: ['validade', 'deserd', 'ultDeserd'], rules: ['m-rompe', 'm-deserd-efeito'] },
        nodes: [
          { id: 'n0', label: 'O testamento pode produzir efeito?', kind: 'q',
            text: 'Primeiro confira capacidade, forma e rompimento. O resultado sobre a deserdação só vem depois desses filtros.',
            b: ['cc1860', 'cc1861', 'cc1864', 'cc1879', 'cc1973', 'cc1974'] },
          { id: 'e-pend', label: 'Forma pendente', kind: 'end',
            text: 'A deserdação fica condicionada ao reconhecimento da forma. Pode ser necessária confirmação judicial do particular excepcional ou avaliação do vício à luz da prova da vontade.',
            b: ['cc1864', 'cc1868', 'cc1876', 'cc1879', 'stj-resp1633254'] },
          { id: 'e-pre', label: 'Deserdação prejudicada', kind: 'end',
            text: 'A incapacidade no ato pode tornar o testamento nulo. O rompimento tem fundamento distinto e pressupõe as hipóteses legais. Em ambos os casos, a cláusula de deserdação perde eficácia.',
            b: ['cc1860', 'cc1861', 'cc1973', 'cc1974', 'cc1975'] },
          { id: 'n-cl', label: 'Há cláusula de deserdação?', kind: 'q',
            text: 'A exclusão por deserdação exige disposição testamentária com indicação expressa da causa.', b: ['cc1961', 'cc1964'] },
          { id: 'e-cl', label: 'Sem deserdação', kind: 'end', text: 'O testamento não pretende retirar a legítima de um herdeiro por deserdação.', b: ['cc1846', 'cc1964'] },
          { id: 'n1', label: 'A pessoa seria chamada à legítima?', kind: 'q',
            text: 'Confira o parentesco e a ordem de vocação. Se há descendentes, por exemplo, os ascendentes não são chamados.', b: ['cc1829', 'cc1845', 'cc1961'] },
          { id: 'e-obj', label: 'Deserdação sem objeto', kind: 'end', text: 'A cláusula não retira legítima de quem já estava fora da classe chamada.', b: ['cc1845', 'cc1961'] },
          { id: 'n2', label: 'A causa é prevista para este herdeiro?', kind: 'q',
            text: 'As causas de indignidade valem para todos os herdeiros necessários. Descendentes e ascendentes também têm causas próprias, descritas em dispositivos distintos.', b: ['cc1814', 'cc1961', 'cc1962', 'cc1963'] },
          { id: 'n3', label: 'A causa foi declarada no testamento?', kind: 'q', text: 'A vontade de excluir deve vir acompanhada de causa expressa no instrumento.', b: ['cc1964'] },
          { id: 'n4', label: 'A causa foi provada em juízo?', kind: 'q', text: 'O herdeiro instituído ou quem se beneficia da deserdação tem o ônus da prova.', b: ['cc1965'] },
          { id: 'n5', label: 'A ação foi proposta a tempo?', kind: 'q',
            text: 'O prazo para provar a causa é de quatro anos da abertura do testamento. Compare a abertura, a data da ação e o último dia no resultado do caso.', b: ['cc1965', 'cc132'] },
          { id: 'e-causa', label: 'Causa fora do rol legal', kind: 'end', text: 'Ingratidão genérica, por exemplo, não basta para privar o herdeiro da legítima.', b: ['cc1961', 'cc1962', 'cc1963'] },
          { id: 'e-decl', label: 'Causa não declarada', kind: 'end', text: 'A causa deve constar do próprio testamento. A prova de um fato não supre a falta de declaração.', b: ['cc1964'] },
          { id: 'e-prova', label: 'Causa não provada', kind: 'end', text: 'A alegação do testador precisa ser demonstrada em juízo por quem se beneficia da exclusão.', b: ['cc1965'] },
          { id: 'e-data', label: 'Datas incompatíveis', kind: 'end', text: 'A data da ação informada antecede a abertura do testamento. Confira os marcos antes de concluir sobre o prazo.', b: ['cc1965'] },
          { id: 'e-inef', label: 'Prazo ultrapassado', kind: 'end', text: 'Proposta após o quadriênio, a ação não sustenta a exclusão pela cláusula de deserdação.', b: ['cc1965'] },
          { id: 'e-ef', label: 'Deserdação eficaz', kind: 'end', text: 'O deserdado perde a legítima. A possibilidade de seus descendentes herdarem por representação é controvertida.', b: ['cc1961', 'cc1965', 'cc1816'] }
        ],
        edges: [
          { f: 'n0', t: 'n-cl', l: 'Sim', w: '$eficaz', text: 'Com capacidade, forma apta e sem rompimento, examine a cláusula de deserdação.', b: ['cc1857', 'cc1860', 'cc1964'], state: exemplo() },
          { f: 'n0', t: 'e-pend', l: 'Depende', w: '$formaPendente', text: 'O particular excepcional depende de confirmação judicial. A impressão digital no lugar da assinatura e as testemunhas abaixo do mínimo também podem deixar a eficácia em aberto. Veja o motivo no resultado do caso.', b: ['cc1864', 'cc1876', 'cc1879'], state: exemplo({ forma: 'excepcional' }) },
          { f: 'n0', t: 'e-pre', l: 'Não', w: ['or', '$invalido', '$rompido'], text: 'Nulidade, por incapacidade ou por falta de assinatura, e rompimento afastam as disposições, inclusive a deserdação.', b: ['cc1860', 'cc1973', 'cc1974'], state: exemplo({ idade: 15 }) },
          { f: 'n-cl', t: 'n1', l: 'Sim', w: '$deserda', text: 'Identifique quem perderia a legítima.', state: { deserda: true } },
          { f: 'n-cl', t: 'e-cl', l: 'Não', w: ['not', '$deserda'], state: { deserda: false } },
          { f: 'n1', t: 'n2', l: 'Sim', w: '$deserdadoChamado', text: 'A exclusão depende de causa legal aplicável à pessoa indicada.', state: { herdeiros: 'desc', deserdado: 'desc' } },
          { f: 'n1', t: 'e-obj', l: 'Não', w: ['not', '$deserdadoChamado'], state: { herdeiros: 'desc', deserdado: 'asc' } },
          { f: 'n2', t: 'n3', l: 'Sim', w: '$causaLegal', text: 'Uma causa legal deve também estar escrita no testamento.', b: ['cc1964'], state: { causa: 'homicidio' } },
          { f: 'n2', t: 'e-causa', l: 'Não', w: ['not', '$causaLegal'], state: { causa: 'outra' } },
          { f: 'n3', t: 'n4', l: 'Sim', w: '$declarada', text: 'A declaração autoriza examinar a prova judicial da causa.', state: { declarada: true } },
          { f: 'n3', t: 'e-decl', l: 'Não', w: ['not', '$declarada'], state: { declarada: false } },
          { f: 'n4', t: 'n5', l: 'Sim', w: '$provada', text: 'Com a prova considerada, resta conferir a data da ação.', state: { provada: true } },
          { f: 'n4', t: 'e-prova', l: 'Não', w: ['not', '$provada'], state: { provada: false } },
          { f: 'n5', t: 'e-ef', l: 'Sim', w: '$deserdEficaz', text: 'Todas as condições foram satisfeitas, inclusive o prazo de quatro anos.', state: { registro: '2023-03-01', aberturaDistinta: false, dataProva: '2025-06-10' } },
          { f: 'n5', t: 'e-inef', l: 'Não: após o prazo', w: ['and', comprovada, '$des_over'], state: { registro: '2023-03-01', aberturaDistinta: false, dataProva: '2027-03-02' } },
          { f: 'n5', t: 'e-data', l: 'Datas incompatíveis', w: ['and', comprovada, ['lt', '$dataProva', '$inicioDeserd']], state: { registro: '2023-03-01', aberturaDistinta: false, dataProva: '2023-02-28' } }
        ]
      },
      {
        id: 'cmp', type: 'comparison', title: 'Formas ordinárias de testamento',
        editor: { groups: [{ label: 'Forma e requisitos', vars: formaVars }] }, summary: resumoForma, items: [{ id: 'pub', label: 'Público', a: ['eq', '$forma', 'publico'], state: { forma: 'publico' } }, { id: 'cer', label: 'Cerrado', a: ['eq', '$forma', 'cerrado'], state: { forma: 'cerrado' } }, { id: 'par', label: 'Particular', a: ['eq', '$forma', 'particular'], state: { forma: 'particular' } }, { id: 'exc', label: 'Particular excepcional', a: ['eq', '$forma', 'excepcional'], state: { forma: 'excepcional' } }],
        rows: [
          { l: 'Idade e discernimento ao testar', v: {
            pub: 'A partir dos 16 anos, com pleno discernimento', cer: 'A partir dos 16 anos, com pleno discernimento',
            par: 'A partir dos 16 anos, com pleno discernimento', exc: 'A partir dos 16 anos, com pleno discernimento'
          }, b: ['cc1860', 'cc1861'] },
          { l: 'Quem escreve', v: { pub: 'O tabelião, segundo as declarações do testador', cer: 'O testador, ou outra pessoa a seu rogo', par: 'O testador, de próprio punho ou por processo mecânico', exc: 'O testador, de próprio punho' }, b: ['cc1864', 'cc1868', 'cc1876', 'cc1879'] },
          { l: 'Testemunhas', v: { pub: 'Duas, na leitura e na assinatura', cer: 'Duas, na entrega e no auto de aprovação', par: 'Pelo menos três, que o subscrevem', exc: 'Nenhuma' }, b: ['cc1864', 'cc1868', 'cc1876', 'cc1879'] },
          { l: 'Participação do tabelião', v: { pub: 'Lavra o testamento no livro de notas', cer: 'Aprova e cerra o testamento', par: 'Nenhuma', exc: 'Nenhuma' }, b: ['cc1864', 'cc1868'] },
          { l: 'Quem não pode assinar', v: { pub: 'O tabelião declara, e uma testemunha assina a rogo', cer: 'Pode ser escrito a rogo, mas o testador o assina', par: 'Não se admite assinatura a rogo; a impressão digital pode suprir a assinatura, provada a vontade', exc: 'Escrito e assinado pelo testador' }, b: ['cc1865', 'cc1868', 'stj-resp1618754', 'stj-resp1633254'] },
          { l: 'Proteção da legítima', v: {
            pub: 'A legítima dos herdeiros necessários é protegida', cer: 'A legítima dos herdeiros necessários é protegida',
            par: 'A legítima dos herdeiros necessários é protegida', exc: 'A legítima dos herdeiros necessários é protegida'
          }, b: ['cc1846', 'cc1857'] },
          { l: 'Depois da morte', v: { pub: 'Cumprimento ordenado pelo juiz, à vista de traslado ou certidão', cer: 'Abertura pelo juiz, registro e cumprimento', par: 'Publicação em juízo e confirmação pelas testemunhas', exc: 'Confirmação a critério do juiz' }, b: ['cpc736', 'cc1875', 'cc1877', 'cc1878', 'cc1879'] }
        ]
      },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [afilhada(false), deserdacao(false), afilhada(true), deserdacao(true)] },
      { id: 'cases', type: 'microcase', title: 'Microcasos' }
    ],
    recall: [
      { id: 'q-val', q: 'Neste cenário, o testamento vale na forma?', opts: O([['sim', 'Sim'], ['depende', 'Depende de confirmação ou de prova da vontade'], ['nao', 'Não: é nulo']]),
        correct: ['map', '$validade', { valido: 'sim', nulo: 'nao', nulo_assinatura: 'nao', testemunhas: 'depende', sem_assinatura: 'depende', confirmar: 'depende' }], expl: '{validadeTxt}.', b: ['cc1860', 'cc1876', 'cc1879'] },
      { id: 'q-val-lei', leitura: 'lei', div: 'test-testemunhas-minimo', par: 'q-val', q: 'Rosa testou diante de {testemunhas} testemunha(s); a lei pede {minTest} para essa forma. Pela letra da lei, o testamento vale na forma?',
        opts: O([['sim', 'Sim'], ['depende', 'Depende de confirmação ou de prova da vontade'], ['nao', 'Não: é nulo']]),
        correct: ['map', '$validade', { valido: 'sim', nulo: 'nao', nulo_forma: 'nao', nulo_assinatura: 'nao', testemunhas: 'depende', sem_assinatura: 'depende', confirmar: 'depende' }], expl: '{validadeTxt}: a forma é solenidade essencial, e sua falta gera nulidade (arts. 166, IV e V, e 1.876).', b: ['cc1864', 'cc1868', 'cc1876', 'cc166'] },
      { id: 'q-disp', q: 'Quanto da herança o testador pode deixar a terceiros?', opts: O([['50', 'Metade'], ['100', 'Toda a herança']]), correct: ['if', '$temNec', '50', '100'], expl: '{dispTxt}.', b: ['cc1846', 'cc1857'] },
      { id: 'q-excesso', q: 'O testamento deixa mais do que a parte disponível. O que acontece?', when: ['and', '$eficaz', ['gt', '$excesso', 0]], opts: O([['nulo', 'O testamento inteiro é nulo'], ['reduz', 'As disposições são reduzidas ao limite'], ['nada', 'Nada: prevalece a vontade do testador']]), correct: 'reduz', expl: 'Reduzem-se as disposições ao limite da parte disponível (art. 1.967).', b: ['cc1967'] },
      { id: 'q-rompe', q: 'O testamento se rompe?', when: ['ne', '$fato', 'nenhum'], opts: O([['sim', 'Sim, em todas as disposições'], ['nao', 'Não']]), correct: ['if', '$rompido', 'sim', 'nao'], expl: '{dispoTxt}.', b: ['cc1973', 'cc1974', 'cc1975'] },
      { id: 'q-deserd', q: 'A deserdação produz efeito?', when: '$deserda', opts: O([['sim', 'Sim'], ['nao', 'Não'], ['depende', 'Depende da confirmação da forma']]), correct: ['if', '$formaPendente', 'depende', ['if', '$deserdEficaz', 'sim', 'nao']], expl: '{deserdTxt}.', b: ['cc1961', 'cc1964', 'cc1965'] }
    ],
    cases: [
      { id: 'c1', titulo: 'O testamento de dona Lúcia', partes: ['Aos ', { v: 'idade' }, ' anos, dona Lúcia fez testamento ', { v: 'forma' }, ' com ', { v: 'testemunhas' }, ' testemunhas, deixando ', { v: 'pct' }, '% da herança a uma afilhada. Ela deixou ', { v: 'herdeiros' }, '. ', { t: '{validadeTxt}. {dispoTxt}.' }], pergunta: 'Mude a idade, a forma ou os herdeiros e veja quando o testamento cai e quando só se reduz.' },
      { id: 'c2', titulo: 'A filha que apareceu depois', partes: ['Depois do testamento, ', { v: 'fato' }, '. Já havia outros descendentes quando ela testou: ', { v: 'jaTinha' }, '. ', { t: '{dispoTxt}.' }], pergunta: 'Compare o descendente desconhecido com o descendente que o testador conhecia.' },
      { id: 'c3', titulo: 'A deserdação do filho', partes: ['O testamento deserda ', { v: 'deserdado' }, ' por ', { v: 'causa' }, '. A causa está declarada: ', { v: 'declarada' }, '. Foi provada em juízo: ', { v: 'provada' }, '. ', { t: '{deserdTxt}.' }], pergunta: 'Que requisito, quando falta, derruba a deserdação?' }
    ],
    tests: [
      { n: 'Contraste T-1: particular lido a duas testemunhas (caso de Rosa)', s: { forma: 'particular', testemunhas: 2, herdeiros: 'desc', pct: 40 },
        e: { validade: 'testemunhas', validadeTxt: 'Vício formal: testemunhas abaixo do mínimo', dispoTxt: 'Eficácia pendente. Se a forma for reconhecida, até 40% cabem na parte disponível' },
        lei: { validade: 'nulo_forma', validadeTxt: 'Nulo: forma não observada', dispoTxt: 'Ineficazes: o testamento é nulo', eficaz: false, formaPendente: false } },
      { n: 'Contraste T-1: público com uma testemunha, nulo pela letra não se rompe', s: { forma: 'publico', testemunhas: 1, fato: 'desc_novo', deserda: true, clausula: 'disponivel' },
        e: { validade: 'testemunhas', rompido: true }, lei: { validade: 'nulo_forma', rompido: false, deserdTxt: 'Prejudicada: o testamento não produz efeito', clausulaTxt: 'Ineficaz: o testamento não produz efeito' } },
      { n: 'Contraste T-1: forma observada, as leituras coincidem', s: { forma: 'cerrado', testemunhas: 2 }, e: { validade: 'valido' }, lei: { validade: 'valido' } },
      { n: 'Padrão: público válido, descendentes, 70% reduzidos a 50%', s: {}, e: { validade: 'valido', dispPct: 50, excesso: 20, eficaz: true, dispoTxt: 'Reduzidas de 70% para 50%' }, msgs: ['m-capaz', 'm-forma', 'm-legitima', 'm-reducao', 'm-red-quota'], nomsgs: ['m-rompe', 'm-validade-prazo'] },
      { n: 'Menor de 16 anos: testamento nulo (art. 1.860)', s: { idade: 15 }, e: { validade: 'nulo', eficaz: false, dispoTxt: 'Ineficazes: o testamento é nulo' }, msgs: ['m-capacidade', 'm-nulo', 'm-validade-prazo'], nomsgs: ['m-reducao'] },
      { n: 'Aos 16 anos já pode testar', s: { idade: 16 }, e: { validade: 'valido', capaz: true } },
      { n: 'Sem discernimento no ato: nulo', s: { discernimento: false }, e: { validade: 'nulo' }, msgs: ['m-capacidade'] },
      { n: 'Particular com duas testemunhas: vício formal', s: { forma: 'particular', testemunhas: 2 }, e: { validade: 'testemunhas', minTest: 3 }, msgs: ['m-testemunhas', 'm-validade-prazo'] },
      { n: 'Particular com três testemunhas: forma observada', s: { forma: 'particular', testemunhas: 3 }, e: { validade: 'valido' }, msgs: ['m-forma'] },
      { n: 'Cerrado com uma testemunha: vício formal', s: { forma: 'cerrado', testemunhas: 1 }, e: { validade: 'testemunhas', minTest: 2 } },
      { n: 'Excepcional sem testemunhas depende do juiz', s: { forma: 'excepcional' }, e: { validade: 'confirmar' }, msgs: ['m-excepcional'], nomsgs: ['m-forma'] },
      { n: 'Público sem assinatura, sem rogo e sem impressão digital: nulo', s: { assinado: false }, e: { validade: 'nulo_assinatura', eficaz: false, formaPendente: false, dispoTxt: 'Ineficazes: o testamento é nulo', validadeTxt: 'Nulo: falta a assinatura do testador' }, msgs: ['m-assinatura', 'm-validade-prazo'], nomsgs: ['m-digital', 'm-digital-pub', 'm-rogo'] },
      { n: 'Particular com impressão digital no lugar da assinatura (REsp 1.633.254)', s: { forma: 'particular', testemunhas: 3, assinado: false, digital: true, pct: 40 },
        e: { validade: 'sem_assinatura', formaPendente: true, eficaz: false, validadeTxt: 'Vício formal: impressão digital no lugar da assinatura', dispoTxt: 'Eficácia pendente. Se a forma for reconhecida, até 40% cabem na parte disponível' }, msgs: ['m-digital'], nomsgs: ['m-assinatura', 'm-digital-pub'] },
      { n: 'Particular sem assinatura e sem impressão digital: nulo (REsp 1.618.754)', s: { forma: 'particular', testemunhas: 3, assinado: false }, e: { validade: 'nulo_assinatura', eficaz: false }, msgs: ['m-assinatura'], nomsgs: ['m-digital'] },
      { n: 'Público sem rogo, com impressão digital: vício formal', s: { assinado: false, digital: true }, e: { validade: 'sem_assinatura', formaPendente: true }, msgs: ['m-digital-pub'], nomsgs: ['m-digital', 'm-assinatura'] },
      { n: 'Público com rogo: a impressão digital não é perguntada', s: { assinado: false, assinadoRogo: true, digital: true }, e: { validade: 'valido' }, nomsgs: ['m-digital-pub'] },
      { n: 'Cerrado sem assinatura do testador: nulo, mesmo com impressão digital', s: { forma: 'cerrado', assinado: false, digital: true }, e: { validade: 'nulo_assinatura', eficaz: false }, msgs: ['m-assinatura'], nomsgs: ['m-digital'] },
      { n: 'Particular excepcional sem assinatura: nulo (REsp 2.115.909)', s: { forma: 'excepcional', assinado: false, digital: true }, e: { validade: 'nulo_assinatura', formaPendente: false }, msgs: ['m-assinatura'], nomsgs: ['m-excepcional', 'm-digital'] },
      { n: 'Nulo por falta de assinatura não se rompe e prejudica deserdação e cláusula', s: { assinado: false, fato: 'desc_novo', deserda: true, clausula: 'disponivel' },
        e: { rompido: false, invalido: true, deserdTxt: 'Prejudicada: o testamento não produz efeito', clausulaTxt: 'Ineficaz: o testamento não produz efeito' }, nomsgs: ['m-rompe'] },
      { n: 'Sem herdeiro necessário: dispõe de tudo', s: { herdeiros: 'colat', pct: 100 }, e: { dispPct: 100, excesso: 0, dispoTxt: 'Valem: 100% cabem na parte disponível' }, msgs: ['m-livre'], nomsgs: ['m-legitima', 'm-reducao'] },
      { n: 'Só o cônjuge é herdeiro necessário', s: { herdeiros: 'conj', pct: 60 }, e: { dispPct: 50, excesso: 10 } },
      { n: 'Legados reduzidos na proporção', s: { tipoDisp: 'legado' }, msgs: ['m-red-legado'], nomsgs: ['m-red-quota'] },
      { n: 'Deixa menos que a disponível: sobra aos legítimos', s: { pct: 40 }, e: { excesso: 0, dispoTxt: 'Valem: 40% cabem na parte disponível' }, msgs: ['m-sobra'] },
      { n: 'Nada a terceiros', s: { pct: 0 }, e: { dispoTxt: 'Nada deixado a terceiros' }, nomsgs: ['m-sobra', 'm-reducao'] },
      { n: 'Descendente superveniente desconhecido rompe tudo (arts. 1.973 e 1.975; REsp 2.221.439)', s: { fato: 'desc_novo' }, e: { rompido: true, eficaz: false, dispoTxt: 'Ineficazes: o testamento se rompeu' }, msgs: ['m-rompe'], nomsgs: ['m-reducao'] },
      { n: 'Herdeiro necessário ignorado rompe (art. 1.974)', s: { fato: 'ignorancia' }, e: { rompido: true } },
      { n: 'Já havia descendentes: STJ não rompe (REsp 1.169.639)', s: { fato: 'desc_novo', jaTinha: true }, e: { rompido: false, stjNaoRompe: true }, msgs: ['m-ja-tinha', 'm-reducao'] },
      { n: 'Testador conhecia o descendente: reduz (REsp 1.615.054)', s: { fato: 'conhecia' }, e: { rompido: false, excesso: 20 }, msgs: ['m-conhecia', 'm-reducao'] },
      { n: 'Testamento nulo não se rompe, é nulo', s: { idade: 15, fato: 'desc_novo' }, e: { rompido: false, validade: 'nulo' }, nomsgs: ['m-rompe'] },
      { n: 'Cláusula sobre a legítima sem justa causa', s: { clausula: 'legitima_sem' }, msgs: ['m-cl-sem'], e: { clausulaTxt: 'Ineficaz sobre a legítima: falta justa causa declarada' } },
      { n: 'Cláusula com justa causa', s: { clausula: 'legitima_com' }, msgs: ['m-cl-com'] },
      { n: 'Conversão da legítima é vedada', s: { clausula: 'conversao' }, msgs: ['m-cl-conv'] },
      { n: 'Cláusula sobre a disponível', s: { clausula: 'disponivel' }, msgs: ['m-cl-disp'], nomsgs: ['m-cl-sem-leg'] },
      { n: 'Cláusula sem herdeiros necessários', s: { clausula: 'legitima_sem', herdeiros: 'nenhum' }, msgs: ['m-cl-sem-leg'] },
      { n: 'Deserdação eficaz: causa legal, declarada e provada a tempo', s: { deserda: true, deserdado: 'desc', causa: 'ofensa', registro: '2023-03-01', dataProva: '2025-06-10' }, e: { deserdEficaz: true, deserdTxt: 'Eficaz: o deserdado perde a legítima', des_last: '2027-03-01' }, msgs: ['m-deserd-req', 'm-deserd-prazo', 'm-deserd-efeito'] },
      { n: 'Abertura e registro em datas distintas usam termos iniciais próprios', s: { deserda: true, aberturaDistinta: true, aberturaTestamento: '2023-02-20' }, e: { des_last: '2027-02-20', val_last: '2028-03-01' } },
      { n: 'Ação anterior à abertura tem cronologia incompatível', s: { deserda: true, dataProva: '2023-02-28' }, e: { deserdEficaz: false, deserdTxt: 'Datas incompatíveis: a ação antecede a abertura do testamento' } },
      { n: 'Deserdação e cláusula aguardam confirmação da forma', s: { forma: 'excepcional', deserda: true, clausula: 'disponivel' }, e: { eficaz: false, deserdEficaz: false, dispoTxt: 'Eficácia pendente. Se a forma for reconhecida, até 50% cabem na parte disponível', clausulaTxt: 'Eficácia pendente: a forma do testamento depende de confirmação' }, nomsgs: ['m-reducao', 'm-deserd-efeito'] },
      { n: 'Testamento público com assinatura a rogo e declaração do tabelião', s: { assinado: false, assinadoRogo: true }, e: { validade: 'valido', eficaz: true }, msgs: ['m-rogo', 'm-forma'], nomsgs: ['m-assinatura'] },
      { n: 'Prova depois de quatro anos: ineficaz', s: { deserda: true, dataProva: '2027-03-02' }, e: { deserdEficaz: false, deserdTxt: 'Ineficaz: prova buscada depois de quatro anos' } },
      { n: 'Último dia da prova ainda vale', s: { deserda: true, dataProva: '2027-03-01' }, e: { deserdEficaz: true } },
      { n: 'Causa não declarada: ineficaz (art. 1.964)', s: { deserda: true, declarada: false }, e: { deserdTxt: 'Ineficaz: causa não declarada no testamento', deserdEficaz: false } },
      { n: 'Causa não provada: ineficaz (art. 1.965)', s: { deserda: true, provada: false }, e: { deserdTxt: 'Ineficaz: causa não provada' } },
      { n: 'Ingratidão genérica não é causa legal', s: { deserda: true, causa: 'outra' }, e: { causaLegal: false, deserdTxt: 'Ineficaz: causa não prevista em lei' }, msgs: ['m-deserd-causa'] },
      { n: 'Cônjuge não se deserda por ofensa física (só art. 1.814)', s: { deserda: true, deserdado: 'conj', herdeiros: 'conj', causa: 'ofensa' }, e: { causaLegal: false } },
      { n: 'Cônjuge deserdado por homicídio tentado', s: { deserda: true, deserdado: 'conj', herdeiros: 'desc', conjuge: true, causa: 'homicidio' }, e: { causaLegal: true, deserdEficaz: true } },
      { n: 'Ascendente deserdado sem ser chamado: sem objeto', s: { deserda: true, deserdado: 'asc', herdeiros: 'desc' }, e: { deserdadoChamado: false, deserdTxt: 'Sem objeto: o deserdado não é herdeiro necessário chamado' }, msgs: ['m-deserd-sem-obj'] },
      { n: 'Injúria grave: orientação do STJ', s: { deserda: true, causa: 'injuria' }, msgs: ['m-deserd-injuria'] },
      { n: 'Deserdação prejudicada pelo rompimento', s: { deserda: true, fato: 'desc_novo' }, e: { deserdTxt: 'Prejudicada: o testamento não produz efeito', deserdEficaz: false }, nomsgs: ['m-deserd-req'] },
      { n: 'Prazo de validade: cinco anos do registro', s: { forma: 'particular', testemunhas: 1, registro: '2023-03-01', referencia: '2026-12-11' }, e: { val_last: '2028-03-01', val_over: false }, msgs: ['m-validade-prazo'] },
      { n: 'Validade impugnável já decaída', s: { forma: 'particular', testemunhas: 1, registro: '2020-03-01', referencia: '2026-12-11' }, e: { val_over: true } },
      { n: 'RJET: quinquênio da validade acrescido de 141 dias', s: { forma: 'particular', testemunhas: 1, registro: '2020-03-01', referencia: '2025-07-20' }, e: { val_semRjet: '2025-03-01', val_diasRjet: 141, val_last: '2025-07-20', val_over: false }, msgs: ['m-validade-prazo'] },
      { n: 'RJET: validade decai no dia seguinte ao quinquênio ajustado', s: { forma: 'particular', testemunhas: 1, registro: '2020-03-01', referencia: '2025-07-21' }, e: { val_over: true } },
      { n: 'RJET: prova da deserdação dentro do quadriênio ajustado', s: { deserda: true, registro: '2019-08-15', dataProva: '2024-01-03' }, e: { des_semRjet: '2023-08-15', des_diasRjet: 141, des_last: '2024-01-03', deserdEficaz: true }, msgs: ['m-deserd-prazo'] },
      { n: 'RJET: prova da deserdação um dia depois do prazo ajustado', s: { deserda: true, registro: '2019-08-15', dataProva: '2024-01-04' }, e: { deserdEficaz: false, deserdTxt: 'Ineficaz: prova buscada depois de quatro anos' } }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
