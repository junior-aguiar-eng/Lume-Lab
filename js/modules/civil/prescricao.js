/* Microecossistema: Prescrição e decadência (Direito Civil). Usa o relógio genérico e o componente de linha do tempo. */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  var P = [
    ['geral', 'Pretensão pessoal geral (art. 205)', 10, 'prescricao', 'cc205'],
    ['contratual', 'Reparação por inadimplemento contratual sem prazo específico', 10, 'prescricao', 'stj-eresp1281594'],
    ['extracontratual', 'Reparação civil extracontratual (art. 206, §3º, V)', 3, 'prescricao', 'cc206-3-v'],
    ['aluguel', 'Aluguéis (art. 206, §3º, I)', 3, 'prescricao', 'cc206-3-i'],
    ['enriquecimento', 'Enriquecimento sem causa (art. 206, §3º, IV)', 3, 'prescricao', 'cc206-3-iv'],
    ['divida', 'Dívida líquida em instrumento (art. 206, §5º, I)', 5, 'prescricao', 'cc206-5-i'],
    ['alimentos', 'Prestações alimentares vencidas (art. 206, §2º)', 2, 'prescricao', 'cc206-2'],
    ['consumo', 'Fato do produto ou serviço (CDC, art. 27)', 5, 'prescricao', 'cdc27'],
    ['anulacao', 'Anulação de negócio jurídico (art. 178)', 4, 'decadencia', 'cc178']
  ];
  var anos = {}, nat = {};
  P.forEach(function (p) { anos[p[0]] = p[2]; nat[p[0]] = p[3]; });
  var prazoRules = P.map(function (p) {
    if (p[0] === 'contratual') return { id: 'pz-contratual', when: ['eq', '$pretensao', 'contratual'], say: [
      { k: 'juris', when: ['eq', '$prazoAnos', 10], t: 'Prazo de 10 anos', x: 'A Corte Especial aplicou o prazo geral do art. 205 ao inadimplemento contratual, salvo prazo específico. O prazo trienal do art. 206, § 3º, V, ficou para a responsabilidade extracontratual.', b: ['stj-eresp1281594', 'cc205'] },
      { k: 'lei', when: ['eq', '$prazoAnos', 3], t: 'Prazo de 3 anos na leitura ampla do texto, afastada pelo STJ', x: 'Esta leitura hipotética inclui a reparação contratual no art. 206, § 3º, V.', b: ['cc206-3-v'] }
    ] };
    return { id: 'pz-' + p[0], when: ['eq', '$pretensao', p[0]], say: [{ k: 'lei', t: 'Prazo de ' + p[2] + (p[2] === 1 ? ' ano' : ' anos'), x: (p[3] === 'decadencia' ? 'Prazo decadencial: fulmina o direito potestativo de anular.' : 'Prazo prescricional da pretensão.'), b: [p[4]] }] };
  });
  var sus = function (c, nid, t) { return { id: 'sus-' + c, when: ['and', '$efSusp', ['eq', '$causaSusp', c]], say: [{ k: 'lei', t: t, x: 'O prazo não corre durante a causa suspensiva: a pausa total, incluído eventual RJET, soma {pausa|int} dias.', b: [nid] }] }; };

  var desfechoPrescricao = {
    label: 'Qual é o desfecho quanto à prescrição na data examinada?',
    correct: '$situacao',
    options: [{ v: 'Em curso', l: 'Prescrição não consumada' }, { v: 'Consumada', l: 'Prescrição consumada' }]
  };

  function colisao(assinatura) {
    return {
      id: 'colisao-' + assinatura, outcome: desfechoPrescricao, title: 'O parecer sobre a colisão',
      state: { pretensao: 'extracontratual', dataInicio: '2023-03-20', referencia: '2025-09-10', interrompe: true, dataInterrupcao: assinatura },
      facts: 'Em {dataInicio|date}, ao manobrar seu carro, Caio atingiu o portão de Laura. Ela presenciou o acidente e soube naquele dia quem causara o dano. Não havia contrato entre eles. Laura pagou o conserto e enviou o recibo a Caio em 05/06/2024, cobrando o reembolso. Ele permaneceu em silêncio até {dataInterrupcao|date}, quando assinou declaração reconhecendo integralmente o dever de indenizar. Não houve ação judicial nem outro ato relevante. Ao rever o arquivo, a advogada precisa reconstruir a situação que existia em {referencia|date}.',
      question: 'Qual tese deve orientar o parecer sobre o termo final que se podia apurar naquela data?',
      correct: ['if', '$efInt', 'reinicia', 'original'],
      options: [
        { v: 'recibo', l: 'O envio do recibo iniciou novo triênio em 05/06/2024, pois individualizou o valor exigido.', feedback: 'O recibo prova o gasto e sua remessa documenta uma cobrança de Laura. O art. 202, VI, exige ato inequívoco do devedor. A entrega do recibo e o silêncio de Caio não atendem a esse requisito.' },
        { v: 'original', l: 'O termo final então apurável era 20/03/2026, contado do acidente.', feedback: 'O triênio original venceria em 20/03/2026. Até a data examinada, porém, Caio já havia reconhecido a dívida por escrito. Esse ato reiniciou o prazo.' },
        { v: 'reinicia', l: 'O termo final então apurável correspondia ao terceiro aniversário da declaração assinada por Caio.', feedback: 'Na data que o parecer deve retratar, Caio ainda não havia assinado a declaração. A assinatura posterior não altera retroativamente a situação daquela data.' },
        { v: 'geral', l: 'Aplicava-se o prazo geral de dez anos, pois o dano envolvia particulares sem vínculo de consumo.', feedback: 'A reparação civil extracontratual tem prazo específico no art. 206, § 3º, V, ainda que ambas as partes sejam particulares.' }
      ],
      issue: 'Qual dos atos documentados poderia interromper o prazo da pretensão indenizatória até a data examinada?',
      rule: 'A pretensão nasce com a violação do direito (CC, art. 189). A reparação extracontratual prescreve em três anos (art. 206, § 3º, V). O reconhecimento inequívoco do direito pelo devedor, ainda que extrajudicial, pode interromper a prescrição uma vez. Neste caso, o prazo recomeça do ato (art. 202, VI e parágrafo único).',
      explanation: assinatura <= '2025-09-10' ? 'O recibo enviado por Laura documentou a cobrança. Caio reconheceu o direito em {dataInterrupcao|date}, antes do vencimento original e antes da consulta. Nessa data começou novo triênio.' : 'Até {referencia|date}, o arquivo continha apenas a cobrança de Laura. A declaração assinada em {dataInterrupcao|date} é posterior ao dia que o parecer deve retratar.',
      conclusion: 'Na data examinada, Laura ainda podia exercer a pretensão. Pelos fatos então ocorridos, o último dia calculável era {limite|date}.',
      basis: ['cc189', 'cc206-3-v', 'cc202', 'cc132']
    };
  }

  function oficina(casamento) {
    return {
      id: 'oficina-' + casamento, outcome: desfechoPrescricao, title: 'O equipamento da oficina',
      state: { pretensao: 'extracontratual', dataInicio: '2023-03-20', referencia: '2026-11-10', suspensao: true, causaSusp: 'conjugal', suspIni: casamento, suspAberta: true },
      facts: 'Em {dataInicio|date}, Bruno derrubou por imprudência uma máquina na oficina de Elisa. Ela assistiu ao acidente e identificou de imediato o dano e seu autor. Os dois eram namorados, viviam em casas separadas e não constituíam união estável. Casaram-se em {suspIni|date} e continuaram convivendo, sem separação de fato. Em {referencia|date}, Elisa ajuizou ação de reparação. Bruno pediu o reconhecimento da prescrição. Admitiu ter causado o dano material, mas sempre contestou o dever de ressarcir. Não houve pagamento, renúncia nem outro ato de suspensão ou interrupção. Ouvidas as partes, como deve o juiz resolver a prejudicial?',
      question: 'Qual fundamento sustenta a decisão sobre a prescrição alegada por Bruno?',
      correct: ['if', '$efSusp', 'pausa', 'original'],
      options: [
        { v: 'reinicia', l: 'O casamento abriu um novo prazo integral, contado da celebração.', feedback: 'O art. 197, I, paralisa a contagem entre cônjuges. O casamento não é ato interruptivo do art. 202.' },
        { v: 'pausa', l: 'A celebração preservou o saldo de um prazo ainda em curso, paralisando a contagem durante a sociedade conjugal.', feedback: 'O triênio já estava consumado no dia da celebração. Não havia saldo a preservar nem lapso a acrescentar ao vencimento.' },
        { v: 'namoro', l: 'A relação afetiva impediu a contagem desde o acidente, independentemente da data da celebração.', feedback: 'Os fatos descrevem namoro sem união estável. O vínculo conjugal previsto no art. 197, I, surgiu com o casamento.' },
        { v: 'original', l: 'A celebração encontrou o triênio já esgotado, de modo que subsiste a prescrição arguida.', feedback: 'O casamento ocorreu antes de 20/03/2026, termo que seria alcançado se o prazo corresse sem pausa. O período da sociedade conjugal deixou de ser computado.' }
      ],
      issue: 'Quando surgiu a sociedade conjugal em relação ao vencimento do prazo de reparação?',
      rule: 'A pretensão de reparação extracontratual prescreve em três anos (CC, art. 206, § 3º, V). A prescrição não corre entre cônjuges na constância da sociedade conjugal (art. 197, I).',
      explanation: casamento <= '2026-03-20' ? 'O triênio iniciado em {dataInicio|date} venceria em 20/03/2026. O casamento ocorreu em {suspIni|date}, quando ainda havia saldo. A sociedade conjugal persistia no ajuizamento.' : 'O último dia foi {limite|date}. O casamento ocorreu em {suspIni|date}, quando o triênio já se havia esgotado. As partes afastaram também a hipótese de renúncia posterior (CC, art. 191).',
      conclusion: casamento <= '2026-03-20' ? 'O juiz deve rejeitar a alegação de prescrição. A ação foi proposta durante a suspensão. O mérito da responsabilidade civil ainda deverá ser apreciado.' : 'O juiz deve acolher a prescrição e resolver o mérito quanto à pretensão indenizatória (CPC, art. 487, II).',
      basis: ['cc206-3-v', 'cc197', 'cc191', 'cpc487']
    };
  }

  L.registry.register({
    id: 'civil.prescricao', area: 'civil', titulo: 'Prescrição e decadência',
    pergunta: 'A pretensão ainda pode ser exigida?',
    assuntos: ['prazos', 'negocios'], termos: ['prescrição civil', 'decadência civil', 'termo inicial'],
    sub: 'O relógio do direito: quando a pretensão ou o direito se extingue',
    oque: 'Escolha a pretensão, ajuste o termo inicial e, se quiser, a interrupção ou a suspensão. Arraste os marcos na linha do tempo. Troque para anulação (decadência) e veja o que deixa de valer.',
    vars: [
      { id: 'pretensao', label: 'Pretensão ou direito', type: 'select', def: 'extracontratual', options: P.map(function (p) { return { v: p[0], l: p[1] }; }) },
      { id: 'dataInicio', label: 'Termo inicial', type: 'date', def: '2019-03-15', help: 'Nascimento da pretensão (art. 189) ou início do prazo decadencial.' },
      { id: 'interrompe', label: 'Houve ato interruptivo', type: 'bool', def: false },
      { id: 'dataInterrupcao', label: 'Data do ato interruptivo', type: 'date', def: '2021-06-01', probe: ['2021-06-01', '2018-01-01', '2023-01-01'], showWhen: '$interrompe' },
      { id: 'suspensao', label: 'Houve causa suspensiva', type: 'bool', def: false },
      { id: 'causaSusp', label: 'Causa suspensiva', type: 'select', def: 'conjugal', options: O([['conjugal', 'Sociedade conjugal (art. 197)'], ['incapaz', 'Absolutamente incapaz (art. 198, I)'], ['condicao', 'Condição suspensiva (art. 199, I)']]), showWhen: '$suspensao' },
      { id: 'suspIni', label: 'Início da suspensão', type: 'date', def: '2020-01-10', showWhen: '$suspensao' },
      { id: 'suspAberta', label: 'Suspensão em curso', type: 'bool', def: true, showWhen: '$suspensao' },
      { id: 'suspFim', label: 'Fim da suspensão', type: 'date', def: '2021-01-10', notBefore: 'suspIni', probe: ['2021-01-10', '2020-01-10'], showWhen: ['and', '$suspensao', ['not', '$suspAberta']] },
      { id: 'referencia', label: 'Data de referência (hoje)', type: 'date', def: '2026-12-10', notBefore: 'dataInicio' }
    ],
    divergencias: [
      { id: 'pciv-reparacao-contratual', situacao: 'restricao', st: 'pendente', hipotese: 'leitura ampla do texto, afastada pelo STJ',
        lei: ['cc206-3-v'], aplicacao: ['cc205', 'stj-eresp1281594'], textos: ['cc:206-3'],
        porque: 'Uma leitura ampla de “reparação civil” incluiria o dano contratual no triênio do art. 206, § 3º, V. A Corte Especial do STJ restringe esse dispositivo à responsabilidade extracontratual. No inadimplemento contratual vale o prazo de dez anos do art. 205, salvo prazo específico, como o da cobrança de dívida líquida em instrumento público ou particular.' }
    ],
    rules: [
      { id: 'prazo', div: 'pciv-reparacao-contratual',
        lei: { prazoAnos: ['if', ['eq', '$pretensao', 'contratual'], 3, ['map', '$pretensao', anos]] },
        set: { prazoAnos: ['map', '$pretensao', anos], natureza: ['map', '$pretensao', nat] } },
      { id: 'relogio', call: 'prescCivil', with: { anos: '$prazoAnos', natureza: '$natureza' } }
    ].concat(prazoRules, [
      { id: 'm-rjet', when: ['gt', '$diasRjet', 0], say: [{ k: 'lei', t: 'Suspensão extraordinária de 2020', x: 'De 12/06 a 30/10/2020, o RJET impediu ou suspendeu a contagem, inclusive na decadência. Dias acrescentados sem duplicar causas específicas: {diasRjet|int}.', b: ['l14010-3'] }] },
      { id: 'm-calendario', say: [{ k: 'simpl', t: 'Último dia para ajuizar', x: 'Data pelo calendário após as pausas: {calendario|date}. Vencimento estimado: {limite|date}. Só o vencimento passa ao próximo dia útil. Consideramos fins de semana e feriados nacionais fixos desde 2003. Confira feriados locais, móveis e dias sem expediente no tribunal.', b: ['cc132', 'cpc216', 'feriados-fixos'] }] },
      { id: 'm-contagem', say: [{ k: 'lei', t: 'Contagem', x: 'Exclui-se o dia do começo e inclui-se o do vencimento; o aniversário é a base para os ajustes. Último dia do trecho decisivo: {limite|date}.', b: ['cc132'] }] },
      { id: 'm-dec', when: ['eq', '$natureza', 'decadencia'], say: [{ k: 'lei', tone: 'warn', t: 'Regra geral da decadência', x: 'Salvo disposição legal em contrário, as causas que impedem, suspendem ou interrompem a prescrição não alcançam a decadência. Com citação válida e atendidos os requisitos do art. 240 do CPC, o efeito retroage ao protocolo da inicial, sem reiniciar o prazo decadencial.', b: ['cc207', 'cpc240', 'cpc312'] }] },
      { id: 'm-int-dec', when: '$interrompeNaoAplica', say: [{ k: 'lei', tone: 'alert', t: 'Ato interruptivo sem efeito', x: 'O ato informado não interrompe prazo decadencial. O cálculo o ignorou.', b: ['cc207'] }] },
      { id: 'm-susp-dec', when: '$suspNaoAplica', say: [{ k: 'lei', tone: 'alert', t: 'Suspensão sem efeito', x: 'Esta causa não suspende decadência. A causa informada foi ignorada. A incapacidade absoluta e a suspensão legal do RJET têm disciplina própria.', b: ['cc207', 'cc208', 'l14010-3'] }] },
      { id: 'm-susp-dec-inc', when: ['and', ['eq', '$natureza', 'decadencia'], '$efSusp'], say: [{ k: 'excecao', t: 'Exceção do art. 208', x: 'Contra o absolutamente incapaz não corre decadência: a remissão ao art. 198, I, produz suspensão mesmo aqui.', b: ['cc208', 'cc198'] }] },
      { id: 'm-int', when: '$efInt', say: [
        { k: 'lei', t: 'Interrupção: recomeço por inteiro', x: 'O prazo volta a correr por inteiro. A interrupção só pode ocorrer uma vez na mesma relação jurídica.', b: ['cc202'] },
        { k: 'lei', t: 'Se houver despacho que ordena a citação', x: 'A interrupção retroage à propositura da ação se o autor adotar em 10 dias as providências necessárias para viabilizar a citação. A demora imputável exclusivamente ao serviço judiciário não o prejudica.', b: ['cpc240'] },
        { k: 'simpl', t: 'Qual data informar?', x: 'O cálculo usa uma só data. No reconhecimento extrajudicial inequívoco, informe o dia do ato. No processo, a data do efeito retroativo pode ser diferente da data de reinício, que é a do último ato do processo que interrompeu o prazo. Confira esses dois marcos separadamente.', b: ['cc202', 'cpc240'] }
      ] },
      { id: 'm-int-antes', when: '$intAntes', say: [{ k: 'simpl', tone: 'alert', t: 'Ato interruptivo anterior ao termo inicial', x: 'O ato informado é anterior ou simultâneo ao nascimento da pretensão. Não há prazo em curso a interromper, e o cálculo o desconsiderou.', b: ['cc189', 'cc202'] }] },
      { id: 'm-int-tarde', when: '$intTarde', say: [{ k: 'lei', tone: 'alert', t: 'Interrupção tardia', x: 'Na data informada, a prescrição já estava consumada. O ato, por si só, não interrompe um prazo esgotado.', b: ['cc202'] }] },
      { id: 'm-renuncia', when: '$intTarde', say: [
        { k: 'lei', t: 'Houve renúncia à prescrição?', x: 'Depois de consumada a prescrição, o devedor pode abrir mão dela por renúncia expressa ou tácita, sem prejuízo de terceiro. A renúncia tácita exige conduta incompatível com a intenção de invocar a prescrição.', b: ['cc191'] },
        { k: 'simpl', t: 'Limite da simulação', x: 'A data isolada não prova renúncia. Examine o conteúdo do ato e as circunstâncias. O cálculo não avalia essa hipótese.', b: ['cc191'] }
      ] },
      sus('conjugal', 'cc197', 'Suspensão entre cônjuges'), sus('incapaz', 'cc198', 'Não corre contra absolutamente incapaz'), sus('condicao', 'cc199', 'Condição suspensiva'),
      { id: 'sintese', set: { situacao: ['if', '$prescrita', 'Consumada', 'Em curso'] } }
    ]),
    results: [
      { id: 'natTxt', label: 'Natureza', expr: ['map', '$natureza', { prescricao: 'Prescrição', decadencia: 'Decadência' }], type: 'kpi' },
      { id: 'prazo', label: 'Prazo', expr: '$termoTxt', type: 'kpi' },
      { id: 'situ', label: 'Situação', expr: '$situacao', type: 'kpi' },
      { id: 'limite', label: 'Último dia do prazo', expr: '$limite', fmt: 'date', type: 'kpi' },
      { id: 'restam', label: 'Dias até o último dia', expr: '$restam', fmt: 'int', type: 'row', hideWhen: '$prescrita' }
    ],
    key: ['situ', 'limite', 'prazo'],
    predict: { result: 'situ', pergunta: 'Neste cenário, a prescrição ou a decadência já se consumou?' },
    invariants: [
      { id: 'coerencia', t: 'Prescrita implica data de referência posterior ao limite', when: '$prescrita', expr: ['lt', '$restam', 0] },
      { id: 'decadencia-sem-int', t: 'Decadência nunca é interrompida', when: ['eq', '$natureza', 'decadencia'], expr: ['not', '$efInt'] }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      { id: 'tl', type: 'timeline', title: 'Linha do tempo', bars: 'tlBars', marks: 'tlMarks' },
      {
        id: 'cmp', type: 'comparison', title: 'Prescrição × decadência', activeBy: ['natureza'], items: [{ id: 'prescricao', label: 'Prescrição', a: ['eq', '$natureza', 'prescricao'] }, { id: 'decadencia', label: 'Decadência', a: ['eq', '$natureza', 'decadencia'] }],
        rows: [
          { l: 'O que extingue', v: { prescricao: 'A pretensão, nascida com a violação do direito', decadencia: 'O próprio direito potestativo, não exercido no prazo' }, b: ['cc189', 'cc207'] },
          { l: 'Suspensão e interrupção', v: { prescricao: 'Aplicam-se (arts. 197 a 202)', decadencia: 'Em regra não; exceção do art. 208 para o absolutamente incapaz' }, b: ['cc197', 'cc202', 'cc207', 'cc208'] },
          { l: 'Renúncia', v: { prescricao: 'Possível depois de consumada, sem prejuízo de terceiros', decadencia: 'A decadência legal não pode ser renunciada' }, b: ['cc191', 'cc209'] },
          { l: 'Reconhecimento de ofício', v: { prescricao: 'Sim, ouvidas antes as partes', decadencia: 'Legal: sim. Convencional: o juiz não supre a alegação' }, b: ['cpc487', 'cc210', 'cc211'] }
        ]
      },
      {
        id: 'map', type: 'map', title: 'Mapa de correlação normativa',
        cols: [{ id: 'ger', label: 'Código Civil: regras gerais' }, { id: 'prz', label: 'Código Civil: prazos' }, { id: 'proc', label: 'Processo civil' }, { id: 'esp', label: 'Legislação especial' }, { id: 'jur', label: 'Jurisprudência' }],
        items: [
          { id: 'g1', col: 'ger', label: 'Violação, pretensão e prescrição (art. 189)', b: 'cc189', a: ['eq', '$natureza', 'prescricao'] },
          { id: 'g2', col: 'ger', label: 'Contagem do prazo (art. 132)', b: 'cc132', a: true },
          { id: 'g3', col: 'ger', label: 'Causas que impedem ou suspendem (arts. 197 a 199)', b: ['cc197', 'cc198', 'cc199'], a: '$efSusp' },
          { id: 'g4', col: 'ger', label: 'Interrupção, uma única vez (art. 202)', b: 'cc202', a: '$efInt' },
          { id: 'd1', col: 'ger', label: 'Decadência fora das causas da prescrição (art. 207)', b: 'cc207', a: ['eq', '$natureza', 'decadencia'] },
          { id: 'd2', col: 'ger', label: 'Exceção do absolutamente incapaz (art. 208)', b: 'cc208', a: ['and', ['eq', '$natureza', 'decadencia'], '$efSusp'] },
          { id: 'd3', col: 'ger', label: 'Decadência legal conhecida de ofício (art. 210)', b: 'cc210', a: ['eq', '$natureza', 'decadencia'] },
          { id: 'z1', col: 'prz', label: 'Prazo geral de dez anos (art. 205)', b: 'cc205', a: ['in', '$pretensao', 'geral', 'contratual'] },
          { id: 'z2', col: 'prz', label: 'Prazos especiais (art. 206)', b: ['cc206-3-v', 'cc206-3-i', 'cc206-3-iv', 'cc206-5-i', 'cc206-2'], a: ['in', '$pretensao', 'extracontratual', 'aluguel', 'enriquecimento', 'divida', 'alimentos'] },
          { id: 'z3', col: 'prz', label: 'Anulação em quatro anos (art. 178)', b: 'cc178', a: ['eq', '$pretensao', 'anulacao'] },
          { id: 'p1', col: 'proc', label: 'Citação e requisitos da retroação (CPC, art. 240, §§ 1º a 3º)', b: 'cpc240', a: '$efInt' },
          { id: 'p2', col: 'proc', label: 'Prescrição e decadência como mérito (CPC, art. 487, II)', b: 'cpc487', a: '$prescrita' },
          { id: 'e1', col: 'esp', label: 'Fato do produto ou serviço (CDC, art. 27)', b: 'cdc27', a: ['eq', '$pretensao', 'consumo'] },
          { id: 'j1', col: 'jur', label: 'EREsp 1.281.594: contratual em dez anos', b: 'stj-eresp1281594', a: ['eq', '$pretensao', 'contratual'] }
        ],
        edges: [
          { f: 'g1', t: 'z1', k: 'remete' }, { f: 'g1', t: 'z2', k: 'remete' }, { f: 'z2', t: 'z1', k: 'especial' }, { f: 'e1', t: 'z2', k: 'especial' },
          { f: 'g4', t: 'p1', k: 'remete' }, { f: 'd1', t: 'g3', k: 'limita' }, { f: 'd1', t: 'g4', k: 'limita' }, { f: 'd2', t: 'g3', k: 'remete' },
          { f: 'j1', t: 'z1', k: 'interpreta' }, { f: 'j1', t: 'z2', k: 'interpreta' }, { f: 'p2', t: 'g1', k: 'procedimento' }, { f: 'p2', t: 'd3', k: 'procedimento' }
        ]
      },
      /* L2 das linhas do tempo: dados em js/data/linhas.js; não lê o cenário do laboratório (ligação prevista para L3). */
      { id: 'linha', type: 'linha-normativa', title: 'Evolução normativa', marcos: { fato: 'Nascimento da pretensão', ato: 'Ajuizamento da ação' } },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [
        colisao('2026-02-10'), oficina('2026-04-15'),
        colisao('2025-02-10'), oficina('2025-04-15')
      ] }
    ],
    recall: [
      { id: 'q-pciv-lei', leitura: 'lei', div: 'pciv-reparacao-contratual', par: 'q-pciv', q: 'Ana pede reparação por inadimplemento contratual sem prazo especial. Que prazo resultaria da leitura ampla do texto do art. 206, § 3º, V, afastada pelo STJ?',
        opts: O([['3', 'Três anos'], ['5', 'Cinco anos'], ['10', 'Dez anos']]), correct: '$prazoAnos', expl: 'A hipótese inclui toda reparação civil no prazo trienal.', b: ['cc206-3-v'] },
      { id: 'q-pciv', div: 'pciv-reparacao-contratual', q: 'Segundo a Corte Especial, qual é o prazo para reparar o dano contratual sem prazo específico?',
        opts: O([['3', 'Três anos'], ['5', 'Cinco anos'], ['10', 'Dez anos']]), correct: '$prazoAnos', expl: 'Sem prazo específico, aplica-se o prazo residual do art. 205.', b: ['cc205', 'stj-eresp1281594'] },
      { id: 'q-sit', q: 'No cenário atual, o prazo já se esgotou?', opts: O([['Consumada', 'Sim, consumou-se'], ['Em curso', 'Não, ainda corre']]), correct: '$situacao', expl: 'Último dia: {limite|date}. Referência: {referencia|date}.', b: ['cc132'] },
      { id: 'q-int', q: 'Um ato tardio, por si só, interrompe a prescrição consumada?', when: ['eq', '$natureza', 'prescricao'], opts: O([['nao', 'Não'], ['sim', 'Sim']]), correct: 'nao', expl: 'O prazo esgotado não se interrompe. Examine separadamente eventual renúncia após a consumação, sem prejuízo de terceiro.', b: ['cc202', 'cc191'] }
    ],
    cases: [{ id: 'c1', titulo: 'Quando a interrupção salva a pretensão', partes: ['A pretensão de ', { v: 'pretensao' }, ' nasceu em ', { v: 'dataInicio' }, '. ', { t: 'Prazo: {termoTxt}. Último dia: {limite|date}. Situação: ' }, { t: '{prescrita|bool}' }, { t: ' (sim = prescrita).' }], pergunta: 'Ative a interrupção e mude a data para antes e depois do último dia.' }],
    tests: [
      { n: 'PCIV-1: a mesma pretensão contratual após o triênio e antes do decênio', s: { pretensao: 'contratual', dataInicio: '2022-03-10', referencia: '2026-12-12' },
        e: { prazoAnos: 10, limite: '2032-03-10', situacao: 'Em curso' }, lei: { pretensao: 'contratual', prazoAnos: 3, limite: '2025-03-10', situacao: 'Consumada' } },
      { n: 'PCIV-1: ato de 2026 só interrompe o decênio', s: { pretensao: 'contratual', dataInicio: '2022-03-10', referencia: '2026-12-12', interrompe: true, dataInterrupcao: '2026-03-10' },
        e: { efInt: true, limite: '2036-03-10' }, lei: { efInt: false, intTarde: true, limite: '2025-03-10' } },
      { n: 'Referência anterior à pretensão não gera conclusão', s: { referencia: '2019-03-14' }, invalid: 'referencia' },
      { n: 'Referência no termo inicial é válida', s: { referencia: '2021-01-11', dataInicio: '2021-01-11' }, e: { situacao: 'Em curso' } },
      { n: 'Fim incoerente oculto não bloqueia a consulta', s: { suspensao: false, suspFim: '2018-01-01' }, e: { situacao: 'Consumada' } },
      { n: 'Ato tardio exige distinguir renúncia', s: { dataInicio: '2021-03-15', interrompe: true, dataInterrupcao: '2024-03-18' }, msgs: ['m-int-tarde', 'm-renuncia'], nomsgs: ['m-int'] },
      { n: 'Interrupção no RJET divide a pausa entre trechos sem repetição', s: { interrompe: true, dataInterrupcao: '2020-07-01' }, e: { diasRjet: 141, pausa: 141, efInt: true, calendario: '2023-10-30' } },
      { n: 'Interrupção anterior ao RJET: só o segundo trecho recebe a pausa', s: { interrompe: true, dataInterrupcao: '2020-02-03' }, e: { diasRjet: 141, pausa: 141, efInt: true } },
      { n: 'Novembro de 2024: feriado nacional após a Lei 14.759', s: { dataInicio: '2021-11-20' }, e: { calendario: '2024-11-20', limite: '2024-11-21' } },
      { n: 'Novembro de 2023: sem retroagir o novo feriado', s: { dataInicio: '2020-11-20' }, e: { limite: '2023-11-20' } },
      { n: 'Início dentro do RJET: saldo após o dia inicial', s: { dataInicio: '2020-10-29' }, e: { diasRjet: 1, limite: '2023-10-30' }, msgs: ['m-rjet'] },
      { n: 'Feriado de sexta e fim de semana', s: { dataInicio: '2023-05-01' }, e: { limite: '2026-05-04' } },
      { n: 'RJET: ato de março de 2022 ainda tempestivo, sem repetir suspensão no novo triênio', s: { interrompe: true, dataInterrupcao: '2022-03-16', referencia: '2024-12-10' }, e: { limite: '2025-03-17', calendario: '2025-03-16', efInt: true, intTarde: false, diasRjet: 141 }, msgs: ['m-rjet', 'm-int'], nomsgs: ['m-int-tarde'] },
      { n: 'RJET: prazo já consumado em maio de 2020', s: { dataInicio: '2017-05-12' }, e: { limite: '2020-05-12', diasRjet: 0 }, nomsgs: ['m-rjet'] },
      { n: 'Suspensão específica dentro do RJET não duplica dias', s: { suspensao: true, suspIni: '2020-07-01', suspAberta: false, suspFim: '2020-08-01' }, e: { limite: '2022-08-03', pausa: 141, diasRjet: 110, efSusp: true } },
      { n: 'Suspensão específica após o aniversário, mas antes do vencimento ajustado', s: { suspensao: true, suspIni: '2022-04-15', suspAberta: false, suspFim: '2022-04-25' }, e: { calendario: '2022-08-13', limite: '2022-08-15', pausa: 151 } },
      { n: 'RJET também alcança decadência', s: { pretensao: 'anulacao' }, e: { limite: '2023-08-03', diasRjet: 141 } },
      { n: 'Ato no último dia ajustado pelo RJET', s: { interrompe: true, dataInterrupcao: '2022-08-03' }, e: { efInt: true, limite: '2025-08-04' } },
      { n: 'Ato no dia seguinte ao vencimento ajustado pelo RJET', s: { interrompe: true, dataInterrupcao: '2022-08-04' }, e: { efInt: false, intTarde: true, limite: '2022-08-03' } },
      { n: 'v0.2.1 · Condição suspensiva (art. 199, I) suspende a prescrição', s: { pretensao: 'extracontratual', dataInicio: '2023-01-10', suspensao: true, causaSusp: 'condicao', suspIni: '2024-01-10', suspAberta: false, suspFim: '2024-04-10' }, e: { efSusp: true, limite: '2026-04-13' }, msgs: ['sus-condicao'], nomsgs: ['sus-conjugal', 'sus-incapaz'] },
      { n: 'Aluguéis: 3 anos, prescrição', s: { pretensao: 'aluguel', dataInicio: '2020-01-10' }, e: { prazoAnos: 3, natureza: 'prescricao', limite: '2023-05-31' }, msgs: ['pz-aluguel'], nomsgs: ['pz-geral', 'm-dec'] },
      { n: 'Enriquecimento sem causa: 3 anos', s: { pretensao: 'enriquecimento', dataInicio: '2020-01-10' }, e: { prazoAnos: 3, natureza: 'prescricao' }, msgs: ['pz-enriquecimento'] },
      { n: 'Dívida líquida em instrumento: 5 anos', s: { pretensao: 'divida', dataInicio: '2020-01-10' }, e: { prazoAnos: 5, natureza: 'prescricao', limite: '2025-06-02' }, msgs: ['pz-divida'] },
      { n: 'Alimentos vencidos: 2 anos', s: { pretensao: 'alimentos', dataInicio: '2020-01-10' }, e: { prazoAnos: 2, natureza: 'prescricao', limite: '2022-05-31' }, msgs: ['pz-alimentos'] },
      { n: 'Fato do produto (CDC, art. 27): 5 anos', s: { pretensao: 'consumo', dataInicio: '2020-01-10' }, e: { prazoAnos: 5, natureza: 'prescricao' }, msgs: ['pz-consumo'] },
      { n: 'Prazo geral e contratual: prescrição, não decadência', s: { pretensao: 'geral' }, e: { natureza: 'prescricao' }, nomsgs: ['m-dec', 'pz-extracontratual'] },
      { n: 'Anulação: decadência e mensagem do art. 207', s: { pretensao: 'anulacao' }, e: { natureza: 'decadencia', prazoAnos: 4 }, msgs: ['pz-anulacao', 'm-dec'], nomsgs: ['pz-geral'] },
      { n: 'Suspensão: só a causa escolhida aparece', s: { pretensao: 'extracontratual', dataInicio: '2023-01-10', suspensao: true, causaSusp: 'incapaz', suspIni: '2024-01-10', suspAberta: false, suspFim: '2024-04-10' }, e: { efSusp: true }, msgs: ['sus-incapaz'], nomsgs: ['sus-conjugal', 'sus-condicao'] },
      { n: 'Sem suspensão, nenhuma causa aparece', s: { pretensao: 'extracontratual' }, nomsgs: ['sus-conjugal', 'sus-incapaz', 'sus-condicao', 'm-susp-dec-inc'] },
      { n: 'Prescrição: suspensão incapaz não gera a mensagem da exceção decadencial', s: { pretensao: 'extracontratual', dataInicio: '2023-01-10', suspensao: true, causaSusp: 'incapaz' }, nomsgs: ['m-susp-dec-inc'] },
      { n: 'Situação textual coerente com prescrita', s: { pretensao: 'extracontratual', dataInicio: '2019-03-15' }, e: { situacao: 'Consumada' } },
      { n: 'Interrupção anterior ao termo inicial é desconsiderada e sinalizada', s: { pretensao: 'extracontratual', dataInicio: '2023-01-10', interrompe: true, dataInterrupcao: '2022-06-01' }, e: { efInt: false, intAntes: true, limite: '2026-01-12' }, msgs: ['m-int-antes'] },
      { n: 'Suspensão com fim anterior ao início é sinalizada', s: { suspensao: true, suspAberta: false, suspIni: '2021-01-10', suspFim: '2020-01-10' }, invalid: 'suspFim' },
      { n: 'Termo inicial em 29/02 de ano bissexto: prazo em anos vence em 01/03 (art. 132, §3º)', s: { pretensao: 'extracontratual', dataInicio: '2024-02-29', referencia: '2026-12-10' }, e: { limite: '2027-03-01' } },
      { n: 'Termo inicial em 29/02 com prazo de 4 anos cai em outro 29/02', s: { pretensao: 'anulacao', dataInicio: '2024-02-29', referencia: '2026-12-10' }, e: { limite: '2028-02-29' } },
      { n: 'Data inexistente (31/04) é recusada, não normalizada', s: { dataInicio: '2023-04-31' }, invalid: 'dataInicio' },
      { n: 'Data vazia é recusada', s: { referencia: '' }, invalid: 'referencia' },
      { n: 'Opção inexistente é recusada', s: { pretensao: 'usucapiao' }, invalid: 'pretensao' },
      { n: 'Reparação extracontratual de 2019 já prescreveu em 2026', s: { pretensao: 'extracontratual', dataInicio: '2019-03-15' }, e: { prescrita: true, limite: '2022-08-03', prazoAnos: 3 } },
      { n: 'Prazo geral de dez anos ainda corre', s: { pretensao: 'geral' }, e: { prescrita: false, limite: '2029-08-03' }, msgs: ['pz-geral'] },
      { n: 'Contratual segue o art. 205 (EREsp 1.281.594)', s: { pretensao: 'contratual' }, e: { prazoAnos: 10, natureza: 'prescricao' }, msgs: ['pz-contratual'] },
      { n: 'Ato futuro não antecipa a consumação na data consultada', s: { dataInicio: '2019-03-15', referencia: '2021-03-15', interrompe: true, dataInterrupcao: '2024-03-15' }, e: { situacao: 'Em curso', limite: '2022-08-03', restam: 506, efInt: false }, nomsgs: ['m-int', 'm-int-tarde'] },
      { n: 'Suspensão iniciada após o vencimento não desloca o último dia', s: { dataInicio: '2019-03-15', referencia: '2023-04-15', suspensao: true, suspIni: '2022-08-04', suspAberta: true }, e: { situacao: 'Consumada', limite: '2022-08-03', pausa: 141, efSusp: false }, nomsgs: ['sus-conjugal'] },
      { n: 'Último dia: dia do aniversário ainda vale (art. 132)', s: { pretensao: 'extracontratual', dataInicio: '2023-12-10', referencia: '2026-12-10' }, e: { prescrita: false, restam: 0 } },
      { n: 'Dia seguinte ao último consuma', s: { pretensao: 'extracontratual', dataInicio: '2023-12-10', referencia: '2026-12-11' }, e: { prescrita: true } },
      { n: 'Interrupção a tempo recomeça por inteiro', s: { pretensao: 'extracontratual', interrompe: true, dataInterrupcao: '2022-01-10', referencia: '2024-12-10' }, e: { prescrita: false, limite: '2025-01-10', efInt: true }, msgs: ['m-int'] },
      { n: 'Interrupção posterior ao prazo não revive', s: { pretensao: 'extracontratual', interrompe: true, dataInterrupcao: '2023-01-01' }, e: { intTarde: true, efInt: false, limite: '2022-08-03', prescrita: true }, msgs: ['m-int-tarde'], nomsgs: ['m-int'] },
      { n: 'Decadência ignora o ato interruptivo', s: { pretensao: 'anulacao', dataInicio: '2023-01-10', interrompe: true, dataInterrupcao: '2024-01-01' }, e: { efInt: false, interrompeNaoAplica: true, prescrita: false, limite: '2027-01-11' }, msgs: ['m-int-dec'] },
      { n: 'Decadência: suspensão conjugal não vale', s: { pretensao: 'anulacao', dataInicio: '2023-01-10', suspensao: true, causaSusp: 'conjugal' }, e: { efSusp: false, suspNaoAplica: true } },
      { n: 'Decadência: incapaz suspende (art. 208)', s: { pretensao: 'anulacao', dataInicio: '2023-01-10', suspensao: true, causaSusp: 'incapaz', suspIni: '2024-01-10', suspAberta: false, suspFim: '2024-02-09' }, e: { efSusp: true, limite: '2027-02-09' }, msgs: ['m-susp-dec-inc'] },
      { n: 'Suspensão entre cônjuges alonga o prazo prescricional', s: { pretensao: 'extracontratual', dataInicio: '2023-01-10', suspensao: true, causaSusp: 'conjugal', suspIni: '2024-01-10', suspAberta: false, suspFim: '2024-04-10' }, e: { efSusp: true, limite: '2026-04-13' } }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
