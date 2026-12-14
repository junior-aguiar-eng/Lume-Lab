/* Microecossistema: Recursos e prazos (Processo Civil). Contagem em dias úteis com recesso forense. */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  // Na impugnação diferida, a intimação da interlocutória é só um marco histórico.
  // O termo inicial do recurso futuro ainda não foi informado.
  L.calc.prazoRecursal = function (args) {
    if (args.n > 0) {
      var contado = L.calc.diasUteis(args);
      contado.resumoPrazo = 'O prazo de ' + args.n + ' dias úteis termina em ' + L.util.fmtDate(contado.fim) + '.';
      return contado;
    }
    return {
      fim: null, fimUtil: false, corridos: null, fdsDias: 0, recDias: 0,
      tlBars: [], tlMarks: [{ id: 'int', label: args.historico ? 'Intimação · caso histórico' : 'Intimação · impugnação diferida', date: args.start }],
      resumoPrazo: args.historico ? 'O Tema 988 não alcança esta decisão. Verifique o cabimento segundo o regime da época.' : 'A intimação da interlocutória não abre prazo recursal autônomo. A questão será suscitada na apelação ou nas contrarrazões.'
    };
  };
  L.calcMeta.prazoRecursal = { provides: L.calcMeta.diasUteis.provides.concat('resumoPrazo') };
  var vias = O([['apelacao', 'Apelação'], ['agravo', 'Agravo de instrumento'], ['embargos', 'Embargos de declaração'], ['especial', 'Recurso especial ou extraordinário'], ['preliminar', 'Preliminar de apelação ou contrarrazões']]);
  function provaNaFabrica(perecivel) {
    return {
      id: perecivel ? 'prensa-desmonte' : 'prensa-conservada', title: 'A perícia na fábrica',
      state: { decisao: 'int_fora_rol', inutilidade: perecivel },
      facts: 'Em ação indenizatória ajuizada em 2026, na fase de conhecimento, uma fábrica atribui defeitos de fabricação à fornecedora de uma prensa. No saneamento, o juiz indefere a perícia na máquina. A decisão não versa sobre redistribuição do ônus da prova e a hipótese não consta expressamente do rol de decisões agraváveis. ' +
        (perecivel ? 'Por ordem administrativa definitiva, a prensa será desmontada e fundida na próxima semana. O exame direto é a única forma de identificar a origem das fissuras; fotografias e peças de reposição não preservam os vestígios.' : 'A prensa foi lacrada e permanecerá preservada até o encerramento definitivo do processo. O perito informa que poderá examinar os mesmos vestígios, nas mesmas condições, se a instrução vier a ser reaberta.') +
        ' A advogada da fábrica precisa orientar a cliente quanto ao momento de impugnar o indeferimento.',
      outcome: { label: 'Qual providência recursal cabe à fábrica?', correct: '$recurso', options: O([['agravo', 'Interpor agravo de instrumento desde logo.'], ['preliminar', 'Suscitar a questão na apelação ou nas contrarrazões, conforme sua posição ao final.']]) },
      question: 'Qual tese justifica o momento da impugnação?',
      correct: ['if', '$inutilidade', 'inutil', 'diferido'],
      options: [
        { v: 'omissao', l: 'Toda decisão que nega perícia é omissa quanto à prova; embargos de declaração substituem a via de reforma.', feedback: 'O juiz decidiu expressamente sobre a perícia. O inconformismo com o indeferimento, por si só, não configura omissão.' },
        { v: 'diferido', l: 'O exame posterior conserva utilidade concreta, e a matéria pode ser devolvida ao tribunal com a apelação ou as contrarrazões.', feedback: 'A impugnação diferida pressupõe utilidade posterior. A destruição dos vestígios eliminaria exatamente essa utilidade.' },
        { v: 'automatico', l: 'A relevância de uma prova para o mérito torna imediatamente agravável qualquer decisão sobre sua produção.', feedback: 'A relevância da prova, isoladamente, não supre o critério da inutilidade do exame posterior exigido pelo Tema 988.' },
        { v: 'inutil', l: 'A perda dos vestígios tornaria inútil o exame da controvérsia na apelação e justifica agravo mesmo fora do rol expresso.', feedback: 'Essa tese depende de risco concreto de perecimento. A preservação integral da máquina permite reabrir a instrução com utilidade.' }
      ],
      issue: 'Cabe agravo de instrumento contra esta interlocutória sobre a produção da prova?',
      rule: 'O STJ, no Tema 988, admite agravo fora do rol do art. 1.015 do CPC quando houver urgência decorrente da inutilidade do julgamento da questão na apelação. As questões decididas na fase de conhecimento que não comportem agravo podem ser suscitadas na forma do art. 1.009, § 1º.',
      explanation: perecivel ? 'A fundição iminente elimina os vestígios indispensáveis. Mesmo que o tribunal determine a perícia depois da sentença, a prova já terá desaparecido.' : 'O lacre conserva os vestígios. Se o tribunal reconhecer cerceamento de defesa depois da sentença, poderá determinar a reabertura da instrução para o exame.',
      conclusion: perecivel ? 'Cabe agravo de instrumento imediato para discutir o indeferimento. O cabimento do recurso não antecipa o julgamento sobre a necessidade da perícia.' : 'A fábrica poderá discutir o indeferimento em preliminar de apelação ou em contrarrazões. Nesse cenário, a ausência de agravo imediato não preclui a questão.',
      basis: ['cpc1009', 'cpc1015', 'stj-t988']
    };
  }

  function apelacaoConjunta(fisicos) {
    return {
      id: fisicos ? 'regresso-papel' : 'regresso-eletronico', title: 'O prazo dos corréus',
      state: { decisao: 'sentenca', dataIntimacao: '2026-06-15', prerrogativa: fisicos ? 'dobro_litis' : 'nenhuma' },
      facts: 'Duas empresas foram condenadas na mesma ação de regresso. Cada corré tem advogado de escritório distinto e ambas pretendem apelar. As duas intimações da sentença consideram-se realizadas em {dataIntimacao|date}, uma segunda-feira. Os autos são ' +
        (fisicos ? 'físicos' : 'eletrônicos') + '. No calendário deste juízo há expediente normal em todos os dias de segunda a sexta-feira do período. Nenhuma empresa possui outra prerrogativa de prazo.',
      outcome: { label: 'De quantos dias úteis dispõe cada corré para apelar?', correct: ['if', ['eq', '$dias', 30], 'trinta', 'quinze'], options: O([['quinze', 'Quinze dias úteis.'], ['trinta', 'Trinta dias úteis.']]) },
      question: 'Qual fundamento a advogada deve registrar ao calcular o prazo?',
      correct: ['if', ['eq', '$mult', 2], 'dobra', 'eletronico'],
      options: [
        { v: 'sucessivo', l: 'Os prazos são sucessivos: o prazo da segunda corré começa quando a primeira protocola sua apelação.', feedback: 'As intimações ocorreram no mesmo dia. O protocolo da apelação de uma corré não deflagra o prazo da outra.' },
        { v: 'eletronico', l: 'A tramitação eletrônica afasta a dobra por procuradores de escritórios distintos; prevalece o prazo comum de apelação.', feedback: 'A exceção do art. 229, § 2º, depende de autos eletrônicos e não alcança a tramitação em papel.' },
        { v: 'dobra', l: 'Em autos físicos, as duas litisconsortes sucumbentes, com advogados de escritórios distintos, gozam da dobra independentemente de requerimento.', feedback: 'A distinção entre escritórios não basta quando os autos são eletrônicos: o § 2º exclui expressamente essa hipótese.' },
        { v: 'pedido', l: 'A contagem em dobro só começa se o juiz acolher requerimento conjunto antes do fim da primeira quinzena.', feedback: 'O art. 229 dispensa requerimento. O regime decorre dos pressupostos legais e não de uma decisão ampliando o prazo.' }
      ],
      issue: 'A pluralidade de corrés com escritórios distintos altera o prazo da apelação neste suporte de autos?',
      rule: 'A apelação tem prazo ordinário de quinze dias úteis (CPC, arts. 1.003, § 5º, e 219). O art. 229 prevê prazo em dobro para litisconsortes representados por advogados de escritórios distintos e o § 2º excepciona os processos em autos eletrônicos.',
      explanation: fisicos ? 'As duas empresas sucumbiram, são representadas por escritórios distintos e os autos tramitam em papel. A dobra incide de pleno direito.' : 'Embora as duas empresas tenham sucumbido e seus advogados pertençam a escritórios distintos, a tramitação eletrônica atrai a exceção expressa do § 2º.',
      conclusion: 'Excluído o dia da intimação e incluído o do vencimento, cada corré dispõe de {dias|int} dias úteis, até {fim|date}, conforme o calendário indicado.',
      basis: ['cpc1003', 'cpc1009', 'cpc219', 'cpc224', 'cpc229']
    };
  }

  L.registry.register({
    id: 'pc.recursos', area: 'pc', titulo: 'Recursos e prazos',
    pergunta: 'Qual é o recurso, e quando vence o prazo?',
    assuntos: ['recursos', 'prazos'], termos: ['agravo de instrumento', 'apelação', 'prazo recursal'],
    sub: 'Qual recurso cabe e quando vence, em dias úteis',
    oque: 'Escolha a decisão impugnada e a data da intimação. O laboratório indica o recurso, o prazo e o último dia, saltando fins de semana e o recesso de 20 de dezembro a 20 de janeiro.',
    vars: [
      { id: 'decisao', label: 'Decisão a impugnar', type: 'select', def: 'sentenca', options: O([['sentenca', 'Sentença'], ['int_tutela', 'Interlocutória sobre tutela provisória'], ['int_fora_rol', 'Interlocutória fora do rol do art. 1.015'], ['acordao', 'Acórdão de apelação']]) },
      { id: 'inutilidade', label: 'Discutir só na apelação inutilizaria a questão (urgência)', type: 'bool', def: false, showWhen: ['eq', '$decisao', 'int_fora_rol'] },
      { id: 'viaAcordao', label: 'Via contra o acórdão', type: 'select', def: 'especial', options: O([['especial', 'Recurso especial ou extraordinário'], ['embargos', 'Embargos de declaração']]), showWhen: ['eq', '$decisao', 'acordao'] },
      { id: 'dataIntimacao', label: 'Data da intimação', type: 'date', def: '2026-12-10' },
      { id: 'marco988', label: 'Prolação da interlocutória', type: 'select', def: 'posterior',
        options: O([['posterior', 'Caso contemporâneo · decisão proferida após 19/12/2018'], ['historico', 'Caso histórico ou de transição · informar a data']]),
        showWhen: ['and', ['eq', '$decisao', 'int_fora_rol'], '$inutilidade', ['gt', '$dataIntimacao', '2018-12-19']] },
      { id: 'dataProlacao', label: 'Data da prolação da interlocutória', type: 'date', def: '', notAfter: 'dataIntimacao',
        probe: ['2018-12-19', '2018-12-20'], help: 'A prolação define a incidência do Tema 988. A intimação inicia a contagem do prazo.',
        showWhen: ['and', ['eq', '$decisao', 'int_fora_rol'], '$inutilidade', ['or', ['le', '$dataIntimacao', '2018-12-19'], ['eq', '$marco988', 'historico']]] },
      { id: 'prerrogativa', label: 'Prerrogativa de prazo', type: 'select', def: 'nenhuma', options: O([['nenhuma', 'Nenhuma'], ['dobro_publico', 'Prazo em dobro: MP, Fazenda ou Defensoria'], ['dobro_litis', 'Prazo em dobro: litisconsortes com advogados de escritórios diferentes (autos físicos)']]) }
    ],
    divergencias: [
      { id: 'rec-agravo-urgente', situacao: 'ampliacao', st: 'pendente',
        lei: ['cpc1015', 'cpc1009'], aplicacao: ['stj-t988'], textos: ['cpc:1015', 'cpc:1009'],
        porque: 'Na fase de conhecimento, a leitura estrita do rol remete a questão à preliminar de apelação ou às contrarrazões. O Tema 988 admite agravo se o julgamento posterior for inútil. A tese vale para interlocutórias proferidas após 19/12/2018. A ausência de agravo não implica preclusão automática fora do rol.' }
    ],
    rules: [
      { id: 'modulacao', set: {
        historico: ['and', ['eq', '$decisao', 'int_fora_rol'], '$inutilidade', ['ne', '$dataProlacao', ''], ['le', '$dataProlacao', '2018-12-19']]
      } },
      {
        id: 'urgencia', div: 'rec-agravo-urgente', lei: { agravoExcepcional: false },
        set: { agravoExcepcional: ['and', ['eq', '$decisao', 'int_fora_rol'], '$inutilidade', ['not', '$historico']] }
      },
      {
        id: 'base', set: {
          recurso: ['if', ['eq', '$decisao', 'sentenca'], 'apelacao', ['if', ['eq', '$decisao', 'int_tutela'], 'agravo', ['if', ['eq', '$decisao', 'int_fora_rol'], ['if', '$historico', 'historico', ['if', '$agravoExcepcional', 'agravo', 'preliminar']], ['if', ['eq', '$viaAcordao', 'embargos'], 'embargos', 'especial']]]],
          diasBase: ['map', '$recurso', { apelacao: 15, agravo: 15, embargos: 5, especial: 15, historico: 0, preliminar: 0 }],
          mult: ['if', ['eq', '$prerrogativa', 'nenhuma'], 1, 2],
          dias: ['mul', '$diasBase', '$mult']
        }
      },
      { id: 'conta', call: 'prazoRecursal', with: { start: '$dataIntimacao', n: '$dias', historico: '$historico', recesso: true } },
      { id: 'derivados', set: { recursoTxt: ['map', '$recurso', { apelacao: 'Apelação', agravo: 'Agravo de instrumento', embargos: 'Embargos de declaração', especial: 'Recurso especial ou extraordinário', historico: 'Tema 988 inaplicável · verificar a via histórica', preliminar: 'Preliminar de apelação ou contrarrazões' }] } },
      { id: 'm-ap', when: ['eq', '$recurso', 'apelacao'], say: [{ k: 'lei', t: 'Apelação', x: 'Cabe da sentença, com efeito suspensivo como regra. Prazo de 15 dias úteis.', b: ['cpc1009', 'cpc1012', 'cpc1003'] }] },
      { id: 'm-ai', when: ['and', ['eq', '$decisao', 'int_tutela']], say: [{ k: 'lei', t: 'Agravo contra decisão sobre tutela', x: 'O art. 1.015, I, prevê o agravo de instrumento. O prazo comum é de 15 dias úteis (art. 1.003, § 5º). Não há efeito suspensivo automático. O relator pode concedê-lo se houver probabilidade de provimento e risco de dano grave, de difícil ou impossível reparação.', b: ['cpc1015', 'cpc1019', 'cpc1003', 'cpc995'] }] },
      { id: 'm-historico', when: '$historico', say: [{ k: 'juris', tone: 'warn', t: 'Decisão anterior ou contemporânea à publicação', x: 'O Tema 988 só alcança interlocutórias proferidas após 19/12/2018. O laboratório não determina a via, o prazo nem eventual preclusão neste caso.', b: ['stj-t988'] }] },
      { id: 'm-988', when: ['and', ['eq', '$decisao', 'int_fora_rol'], ['eq', '$recurso', 'agravo']], say: [{ k: 'juris', t: 'Taxatividade mitigada', x: 'Para interlocutórias proferidas após 19/12/2018, o rol do art. 1.015 admite agravo quando a urgência decorre da inutilidade do julgamento da questão na apelação.', b: ['stj-t988'] }] },
      { id: 'm-pre', when: ['and', ['eq', '$decisao', 'int_fora_rol'], ['not', '$inutilidade']], say: [{ k: 'lei', t: 'Fora do rol e sem urgência', x: 'A questão não é agravável: impugna-se em preliminar de apelação ou nas contrarrazões. Não há prazo próprio a contar agora.', b: ['cpc1009', 'cpc1015'] }] },
      { id: 'm-ed', when: ['eq', '$recurso', 'embargos'], say: [{ k: 'lei', t: 'Embargos de declaração', x: 'Prazo de cinco dias; não suspendem os efeitos da decisão e interrompem o prazo dos demais recursos.', b: ['cpc1023', 'cpc1026'] }] },
      { id: 'm-esp', when: ['eq', '$recurso', 'especial'], say: [{ k: 'lei', t: 'Recurso especial ou extraordinário', x: 'Prazo de 15 dias. Efeito suspensivo só por pedido ao tribunal competente.', b: ['cpc1003', 'cpc1029'] }] },
      { id: 'm-dob', when: ['and', ['gt', '$dias', 0], ['eq', '$prerrogativa', 'dobro_publico']], say: [{ k: 'lei', t: 'Prazo em dobro', x: 'Ministério Público, Fazenda Pública e Defensoria têm prazo em dobro: {dias|int} dias úteis.', b: ['cpc180'] }] },
      { id: 'm-lit', when: ['and', ['gt', '$dias', 0], ['eq', '$prerrogativa', 'dobro_litis']], say: [{ k: 'lei', t: 'Dobro entre litisconsortes', x: 'Vale para procuradores de escritórios distintos, e não em autos eletrônicos. O laboratório não verifica o meio de tramitação.', b: ['cpc229'] }] },
      { id: 'm-uteis', when: ['gt', '$dias', 0], say: [{ k: 'lei', t: 'Dias úteis', x: 'Contam-se só os dias úteis, a partir do primeiro dia útil seguinte à intimação, incluído o do vencimento. Fins de semana saltados: {fdsDias|int}.', b: ['cpc219', 'cpc224'] }] },
      { id: 'm-rec', when: ['gt', '$recDias', 0], say: [{ k: 'lei', tone: 'warn', t: 'Recesso forense', x: 'O prazo ficou suspenso {recDias|int} dias úteis entre 20 de dezembro e 20 de janeiro.', b: ['cpc220'] }] },
      { id: 'm-feriado', when: ['gt', '$dias', 0], say: [{ k: 'simpl', tone: 'warn', t: 'Feriados não modelados', x: 'O laboratório não conhece feriados nacionais, estaduais, municipais nem suspensões locais do expediente. Confira o calendário do juízo.' }] }
    ],
    results: [
      { id: 'recursoTxt', label: 'Recurso cabível', expr: '$recursoTxt', type: 'kpi' },
      { id: 'dias', label: 'Prazo', expr: ['if', '$historico', 'Inconclusivo', ['if', ['eq', '$recurso', 'preliminar'], 'Sem prazo autônomo', '$dias']], type: 'kpi' },
      { id: 'fim', label: 'Último dia', expr: '$fim', fmt: 'date', type: 'kpi' },
      { id: 'corridos', label: 'Dias corridos até o vencimento', expr: '$corridos', fmt: 'int', type: 'row', hideWhen: ['eq', '$dias', 0] }
    ],
    key: ['recursoTxt', 'dias', 'fim'],
    predict: { result: 'recursoTxt', pergunta: 'Qual é o recurso cabível contra esta decisão?' },
    invariants: [
      { id: 'fim-util', t: 'O último dia nunca cai em fim de semana', when: ['gt', '$dias', 0], expr: '$fimUtil' },
      { id: 'posterior', t: 'O vencimento é posterior à intimação', when: ['gt', '$dias', 0], expr: ['gt', '$fim', '$dataIntimacao'] }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      { id: 'tl', type: 'timeline', title: 'Linha do tempo', bars: 'tlBars', marks: 'tlMarks' },
      {
        id: 'cmp', type: 'comparison', title: 'Recursos em comparação', items: [
          { id: 'apelacao', label: 'Apelação', a: ['eq', '$recurso', 'apelacao'] }, { id: 'agravo', label: 'Agravo de instrumento', a: ['eq', '$recurso', 'agravo'] },
          { id: 'embargos', label: 'Embargos de declaração', a: ['eq', '$recurso', 'embargos'] }, { id: 'especial', label: 'Recurso especial', a: ['eq', '$recurso', 'especial'] }
        ],
        rows: [
          { l: 'Prazo', v: { apelacao: '15 dias úteis', agravo: '15 dias úteis', embargos: '5 dias úteis', especial: '15 dias úteis' }, b: ['cpc1003', 'cpc1023', 'cpc219'] },
          { l: 'Efeito suspensivo', v: { apelacao: 'Automático, como regra', agravo: 'Não automático; o relator pode conceder', embargos: 'Não tem; interrompe o prazo dos demais', especial: 'Só por pedido ao tribunal competente' }, b: ['cpc1012', 'cpc1019', 'cpc1026', 'cpc1029'] },
          { l: 'Cabimento', v: { apelacao: 'Sentença', agravo: 'Interlocutórias do rol do art. 1.015, e Tema 988', embargos: 'Decisão com omissão, contradição, obscuridade ou erro material', especial: 'Acórdão, nas hipóteses constitucionais' }, b: ['cpc1009', 'cpc1015', 'stj-t988'] }
        ]
      },
      { id: 'linha', type: 'linha-normativa', title: 'Evolução normativa', marcos: { ato: 'Publicação ou prolação da decisão' } },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [provaNaFabrica(true), apelacaoConjunta(false), provaNaFabrica(false), apelacaoConjunta(true)] }
    ],
    recall: [
      { id: 'q-rec-lei', leitura: 'lei', div: 'rec-agravo-urgente', par: 'q-rec', q: 'Pela leitura estrita do rol do art. 1.015, como impugnar esta interlocutória fora do rol?',
        opts: vias, correct: '$recurso', expl: 'O art. 1.009, § 1º, prevê impugnação diferida das interlocutórias não agraváveis.', b: ['cpc1009', 'cpc1015'] },
      { id: 'q-rec', when: ['not', '$historico'], q: 'Qual é a via de impugnação desta decisão?', opts: vias, correct: '$recurso', expl: '{recursoTxt}.', b: ['cpc1009', 'cpc1015', 'stj-t988'] },
      { id: 'q-rec2', q: 'O recesso de dezembro suspende o curso do prazo?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: 'sim', expl: 'Suspende de 20 de dezembro a 20 de janeiro.', b: ['cpc220'] }
    ],
    cases: [{ id: 'c1', titulo: 'Intimação em dezembro', partes: ['Intimado em ', { v: 'dataIntimacao' }, ' de ', { v: 'decisao' }, '. ', { t: '{resumoPrazo}' }], pergunta: 'Mude a data para novembro e para março e compare.' }],
    tests: [
      { n: 'Prolação na publicação e intimação posterior', s: { decisao: 'int_fora_rol', inutilidade: true, marco988: 'historico', dataProlacao: '2018-12-19', dataIntimacao: '2019-01-21' }, e: { recurso: 'historico', fim: null, corridos: null }, lei: { recurso: 'historico', fim: null }, msgs: ['m-historico'], nomsgs: ['m-988', 'm-pre'] },
      { n: 'Prolação no dia seguinte, prazo pela intimação', s: { decisao: 'int_fora_rol', inutilidade: true, marco988: 'historico', dataProlacao: '2018-12-20', dataIntimacao: '2019-01-21' }, e: { recurso: 'agravo', fim: '2019-02-11' }, msgs: ['m-988'] },
      { n: 'Intimação antes da publicação', s: { decisao: 'int_fora_rol', inutilidade: true, dataProlacao: '2018-12-14', dataIntimacao: '2018-12-17' }, e: { recurso: 'historico', fim: null }, nomsgs: ['m-988'] },
      { n: 'v0.2.1 · Um único dia de recesso já gera o aviso (intimação em 19/01)', s: { dataIntimacao: '2027-01-19' }, e: { recDias: 1, fim: '2027-02-10' }, msgs: ['m-rec'] },
      { n: 'v0.2.1 · Litisconsortes com procuradores distintos: prazo em dobro', s: { prerrogativa: 'dobro_litis', dataIntimacao: '2026-03-06' }, e: { dias: 30 }, msgs: ['m-lit'] },
      { n: 'Recurso especial: 15 dias úteis', s: { decisao: 'acordao', viaAcordao: 'especial', dataIntimacao: '2026-03-06' }, e: { dias: 15, fim: '2026-03-27' }, msgs: ['m-esp'] },
      { n: 'Recesso: intimação na sexta, 18/12', s: { dataIntimacao: '2026-12-18' }, e: { fim: '2027-02-10', recDias: 23 }, msgs: ['m-rec'] },
      { n: 'Recesso: intimação na quinta, 17/12, conta um dia antes do recesso', s: { dataIntimacao: '2026-12-17' }, e: { fim: '2027-02-09' } },
      { n: 'Fora do recesso não há mensagem de suspensão', s: { dataIntimacao: '2026-03-06' }, nomsgs: ['m-rec'] },
      { n: 'Quinze dias úteis a partir de uma sexta-feira', s: { dataIntimacao: '2026-03-06' }, e: { dias: 15, fim: '2026-03-27', corridos: 21, recDias: 0 } },
      { n: 'Recesso de fim de ano suspende o prazo', s: { dataIntimacao: '2026-12-10' }, e: { fim: '2027-02-02', recDias: 23, fdsDias: 16 }, msgs: ['m-rec'] },
      { n: 'Embargos: cinco dias úteis', s: { decisao: 'acordao', viaAcordao: 'embargos', dataIntimacao: '2026-03-06' }, e: { recurso: 'embargos', dias: 5, fim: '2026-03-13' }, msgs: ['m-ed'] },
      { n: 'Prazo em dobro', s: { prerrogativa: 'dobro_publico', dataIntimacao: '2026-03-06' }, e: { dias: 30, fim: '2026-04-17' }, msgs: ['m-dob'] },
      { n: 'Tutela provisória: agravo', s: { decisao: 'int_tutela' }, e: { recurso: 'agravo' }, msgs: ['m-ai'] },
      { n: 'Fora do rol com urgência: agravo (Tema 988)', s: { decisao: 'int_fora_rol', inutilidade: true }, e: { recurso: 'agravo' }, msgs: ['m-988'] },
      { n: 'Impugnação diferida: prerrogativa de prazo não abre prazo da interlocutória', s: { decisao: 'int_fora_rol', inutilidade: false, prerrogativa: 'dobro_litis', dataIntimacao: '2026-12-21' }, e: { dias: 0, fim: null, recDias: 0 }, msgs: ['m-pre'], nomsgs: ['m-lit', 'm-dob', 'm-rec'] },
      { n: 'Perecimento da prova em 2026: agravo imediato com termo final', s: { decisao: 'int_fora_rol', inutilidade: true, dataIntimacao: '2026-06-15' }, e: { recurso: 'agravo', dias: 15, fim: '2026-07-06' }, lei: { recurso: 'preliminar', dias: 0, fim: null, corridos: null }, msgs: ['m-988', 'm-uteis'], nomsgs: ['m-pre'] },
      { n: 'v0.2.9 · Impugnação diferida: prazo em dobro da Fazenda não gera aviso sem prazo autônomo', s: { decisao: 'int_fora_rol', inutilidade: false, prerrogativa: 'dobro_publico', dataIntimacao: '2026-12-21' }, e: { dias: 0, fim: null }, msgs: ['m-pre'], nomsgs: ['m-dob', 'm-uteis', 'm-feriado'] },
      { n: 'Fora do rol sem urgência: preliminar', s: { decisao: 'int_fora_rol', inutilidade: false }, e: { recurso: 'preliminar', dias: 0, fim: null, corridos: null }, msgs: ['m-pre'], nomsgs: ['m-988', 'm-uteis', 'm-rec', 'm-feriado'] }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
