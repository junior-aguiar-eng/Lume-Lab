/* Microecossistema: Invalidade do negócio jurídico (Direito Civil). */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  var D = [
    ['incapaz_abs', 'Agente absolutamente incapaz (art. 166, I)', 'nulo'],
    ['objeto_ilicito', 'Objeto ilícito ou indeterminável (art. 166, II e III)', 'nulo'],
    ['forma', 'Forma prescrita em lei não observada (art. 166, IV e V)', 'nulo'],
    ['simulacao', 'Simulação (art. 167)', 'nulo'],
    ['incapaz_rel', 'Agente relativamente incapaz (art. 171, I)', 'anulavel'],
    ['erro', 'Erro ou ignorância (art. 171, II)', 'anulavel'],
    ['dolo', 'Dolo (art. 171, II)', 'anulavel'],
    ['coacao', 'Coação (art. 171, II)', 'anulavel'],
    ['perigo', 'Estado de perigo (art. 171, II)', 'anulavel'],
    ['lesao', 'Lesão (art. 171, II)', 'anulavel'],
    ['fraude', 'Fraude contra credores (art. 171, II)', 'anulavel']
  ];
  var esp = {}; D.forEach(function (d) { esp[d[0]] = d[2]; });
  var anul = ['incapaz_rel', 'erro', 'dolo', 'coacao', 'perigo', 'lesao', 'fraude'], nulos = ['incapaz_abs', 'objeto_ilicito', 'forma', 'simulacao'];
  function guindaste(tardia) {
    return {
      id: tardia ? 'guindaste-apos' : 'guindaste-no-termo', title: 'A cessão do guindaste',
      state: { defeito: 'coacao', dataNegocio: '2021-07-14', dataCessacao: '2022-09-08', referencia: tardia ? '2026-09-09' : '2026-09-08', confirmado: false },
      facts: 'Em {dataNegocio|date}, Elisa cedeu seu guindaste a um sócio por um terço do preço de mercado. Mensagens e testemunhas demonstram que só assinou por fundado temor de que o sócio cumprisse sua ameaça de causar dano grave e iminente à família de Elisa. A ameaça persistiu até {dataCessacao|date}. Sem ter confirmado a cessão, Elisa ajuizou em {referencia|date} ação para anulá-la por coação. O réu arguiu decadência. Todas as datas relevantes são dias úteis na comarca.',
      outcome: { label: 'Como o juiz deve decidir a alegação de decadência?', correct: ['if', '$decaiu', 'acolher', 'rejeitar'], options: O([['acolher', 'Acolhê-la.'], ['rejeitar', 'Rejeitá-la.']]) },
      question: 'Qual tese sustenta o parecer sobre a tempestividade?',
      correct: ['if', '$decaiu', 'apos', 'termo'],
      options: [
        { v: 'assinatura', l: 'O prazo de quatro anos começou na assinatura, pois a propriedade já podia ser transferida.', feedback: 'Para coação, o art. 178, I, fixa a cessação da ameaça como termo inicial.' },
        { v: 'termo', l: 'O protocolo ocorreu no último dia dos quatro anos contados da cessação da ameaça.', feedback: 'Essa tese pressupõe coincidência entre a data do protocolo e o último dia do quadriênio.' },
        { v: 'imprescritivel', l: 'A ameaça torna a cessão nula, permitindo a declaração a qualquer tempo.', feedback: 'A coação moral que vicia a vontade caracteriza anulabilidade (art. 171, II).' },
        { v: 'apos', l: 'O protocolo ocorreu depois de esgotado o quadriênio contado da cessação da ameaça.', feedback: 'Para verificar essa tese, compare o protocolo com o último dia do prazo, que ainda integra a contagem.' }
      ],
      issue: 'Qual é o marco para exercer o direito de anular negócio celebrado sob coação moral?',
      rule: 'A ameaça que incute fundado temor de dano iminente e considerável à família pode viciar a vontade (CC, art. 151) e tornar o negócio anulável. O prazo decadencial de quatro anos começa quando ela cessa (CC, arts. 171, II, e 178, I). Inclui-se o dia do vencimento (art. 132).',
      explanation: 'Embora a cessão tenha sido assinada em {dataNegocio|date}, a ameaça perdurou até {dataCessacao|date}. O último dia foi {dec_last|date} e o protocolo ocorreu em {referencia|date}.',
      conclusion: tardia ? 'Acolhe-se a decadência. Elisa deixou transcorrer o último dia sem exercer o direito de anular por coação.' : 'Rejeita-se a decadência. O protocolo ocorreu no dia do vencimento e o pedido de anulação pode ser examinado.',
      basis: ['cc132', 'cc151', 'cc171', 'cc178']
    };
  }

  function violoncelo(absoluta) {
    var idade = absoluta ? 15 : 17;
    return {
      id: 'violoncelo-' + idade, title: 'A venda do violoncelo',
      state: { defeito: absoluta ? 'incapaz_abs' : 'incapaz_rel', dataNegocio: '2025-03-12', dataCessacao: '2026-02-02', referencia: '2025-04-14' },
      facts: 'Para financiar uma viagem, Caio, com ' + idade + ' anos completos e sem emancipação, vendeu sozinho seu violoncelo de coleção a um antiquário, que examinou sua certidão de nascimento. O preço era justo. Seus pais jamais intervieram no negócio. Um mês depois, ao examinar uma demanda sobre a entrega do instrumento, o juiz encontra prova da idade e da ausência de representação ou assistência. Após o contraditório, nenhum interessado pede a anulação. Discute-se exclusivamente a capacidade na celebração.',
      outcome: { label: 'O juiz deve pronunciar a invalidade de ofício?', correct: ['if', '$anulavel', 'nao', 'sim'], options: O([['sim', 'Sim, diante da prova do vício.'], ['nao', 'Não, depende de alegação do interessado.']]) },
      question: 'Qual fundamento resolve a controvérsia?',
      correct: ['if', '$anulavel', 'assistencia', 'representacao'],
      options: [
        { v: 'assistencia', l: 'A idade exigia assistência. Sua falta torna a venda anulável, vício reservado à iniciativa dos interessados.', feedback: 'A assistência corresponde à incapacidade relativa, própria de quem já completou dezesseis anos e ainda não atingiu dezoito.' },
        { v: 'preco', l: 'O preço justo supre a intervenção dos pais e permite ao juiz preservar a venda como plenamente válida.', feedback: 'O valor da prestação não supre a capacidade exigida para o agente celebrar o negócio.' },
        { v: 'representacao', l: 'A idade exigia representação. A venda é nula, e o juiz que conhece de seus efeitos deve pronunciar a nulidade provada.', feedback: 'A representação por incapacidade absoluta fundada apenas na idade corresponde ao menor de dezesseis anos.' },
        { v: 'conhecimento', l: 'O conhecimento da idade pelo antiquário autoriza o juiz a anular de ofício em qualquer faixa etária.', feedback: 'A ciência da idade afasta uma discussão sobre sua ocultação. O regime de conhecimento judicial resulta da espécie de invalidade.' }
      ],
      issue: 'A idade de Caio na assinatura conduz à nulidade ou à anulabilidade?',
      rule: 'O menor de 16 anos é absolutamente incapaz (CC, art. 3º). Dos 16 até antes dos 18 anos, o menor não emancipado é relativamente incapaz (art. 4º, I). Celebrada pessoalmente a venda sem representante ou assistente, incidem, respectivamente, a nulidade do art. 166, I, ou a anulabilidade do art. 171, I. Os arts. 168, parágrafo único, e 177 distinguem os poderes do juiz.',
      explanation: absoluta ? 'Aos quinze anos, Caio precisava ser representado. A prova documental revela que foi ele próprio quem vendeu o instrumento.' : 'Aos dezessete anos, Caio precisava de assistência. O preço e o conhecimento da idade pelo comprador não modificam a classificação do vício.',
      conclusion: absoluta ? 'Diante da nulidade provada, o juiz deve pronunciá-la ao apreciar os efeitos da venda.' : 'A anulabilidade só pode ser suscitada pelos interessados. Ausente o pedido, o juiz não pode decretá-la de ofício.',
      basis: ['cc3', 'cc4', 'cc166', 'cc168', 'cc171', 'cc177']
    };
  }

  L.registry.register({
    id: 'civil.invalidade', area: 'civil', titulo: 'Invalidade do negócio jurídico',
    sub: 'Nulidade e anulabilidade: quem alega, até quando, e o que o tempo faz',
    oque: 'Escolha o vício e veja a espécie de invalidade, a legitimidade, a possibilidade de confirmação e o prazo. Mude as datas para encostar no último dia.',
    vars: [
      { id: 'defeito', label: 'Vício do negócio', type: 'select', def: 'erro', options: D.map(function (d) { return { v: d[0], l: d[1] }; }) },
      { id: 'dataNegocio', label: 'Data da celebração', type: 'date', def: '2022-05-10', probe: ['2022-05-10', '2019-03-15'] },
      { id: 'dataCessacao', label: 'Data em que cessou a coação ou a incapacidade', type: 'date', def: '2023-02-01', notBefore: 'dataNegocio', showWhen: ['in', '$defeito', 'coacao', 'incapaz_rel'] },
      { id: 'confirmado', label: 'Foi confirmado pelas partes', type: 'bool', def: false, showWhen: ['in', '$defeito'].concat(anul) },
      { id: 'conversao', label: 'Contém os requisitos de outro negócio', type: 'bool', def: false, showWhen: ['in', '$defeito'].concat(nulos) },
      { id: 'referencia', label: 'Data de referência (hoje)', type: 'date', def: '2026-12-10', notBefore: 'dataNegocio' }
    ],
    rules: [
      {
        id: 'classe', set: {
          especie: ['map', '$defeito', esp],
          anulavel: ['eq', '$especie', 'anulavel'],
          inicioPrazo: ['if', ['in', '$defeito', 'coacao', 'incapaz_rel'], '$dataCessacao', '$dataNegocio'],
          termoInicialTxt: ['map', '$defeito', { coacao: 'Cessação da coação', incapaz_rel: 'Cessação da incapacidade' }, 'Celebração do negócio']
        }
      },
      { id: 'relogio', when: '$anulavel', call: 'prazoCivil', out: 'dec', with: { start: '$inicioPrazo', term: ['lit', { y: 4 }], ref: '$referencia' } },
      {
        id: 'derivados', set: {
          diasRjet: ['if', '$anulavel', '$dec_diasRjet', 0],
          decaiu: ['and', '$anulavel', ['not', '$confirmado'], '$dec_over'],
          situacao: ['if', ['not', '$anulavel'], 'Nulo: pode ser declarado a qualquer tempo', ['if', '$confirmado', 'Sanado pela confirmação', ['if', '$decaiu', 'Anulabilidade decaída', 'Anulável: ainda cabe a ação']]],
          legitimidade: ['if', '$anulavel', 'Somente os interessados; o juiz não conhece de ofício', 'Qualquer interessado ou o Ministério Público, quando lhe couber intervir'],
          confirmavel: ['if', '$anulavel', 'Sim, salvo direito de terceiro', 'Não'],
          efeitoTempo: ['if', '$anulavel', 'Convalesce com o decurso do prazo decadencial', 'Não convalesce pelo decurso do tempo']
        }
      },
      { id: 'm-rjet', when: ['and', ['and', '$anulavel', ['not', '$confirmado']], ['gt', '$diasRjet', 0]], say: [{ k: 'lei', t: 'Suspensão extraordinária de 2020', x: 'De 12/06 a 30/10/2020, o RJET impediu ou suspendeu a contagem, inclusive na decadência. Dias acrescentados sem duplicar causas específicas: {dec_diasRjet|int}.', b: ['l14010-3'] }] },
      { id: 'm-calendario', when: ['and', '$anulavel', ['not', '$confirmado']], say: [{ k: 'simpl', t: 'Último dia para ajuizar', x: 'Data pelo calendário após as pausas: {dec_calendario|date}. Vencimento estimado: {dec_last|date}. Só o vencimento passa ao próximo dia útil. Consideramos fins de semana e feriados nacionais fixos desde 2003. Confira feriados locais, móveis e dias sem expediente no tribunal.', b: ['cc132', 'cpc216', 'feriados-fixos'] }] },
      { id: 'm-nulo', when: ['not', '$anulavel'], say: [{ k: 'lei', t: 'Nulidade', x: 'Ao conhecer do negócio ou de seus efeitos, o juiz deve pronunciar de ofício a nulidade provada. O negócio não se confirma nem convalesce com o tempo.', b: ['cc168', 'cc169'] }] },
      { id: 'm-erro', when: ['eq', '$defeito', 'erro'], say: [{ k: 'lei', t: 'Qual erro permite a anulação?', x: 'O cenário pressupõe erro substancial que uma pessoa de diligência normal poderia perceber nas circunstâncias do negócio. Um equívoco qualquer não basta.', b: ['cc138', 'cc171'] }] },
      { id: 'm-sim', when: ['eq', '$defeito', 'simulacao'], say: [{ k: 'lei', t: 'Simulação', x: 'O negócio simulado é nulo. O dissimulado subsiste se for válido na substância e na forma. Preservam-se os direitos dos terceiros de boa-fé em face dos contratantes.', b: ['cc167'] }, { k: 'simpl', t: 'Alcance da declaração', x: 'A nulidade por simulação pode ser declarada a qualquer tempo. Eventuais pretensões patrimoniais, como a restituição de valores, exigem análise própria do prazo.', b: ['cc167', 'cc169', 'cc189'] }] },
      { id: 'm-conv', when: ['and', ['not', '$anulavel'], '$conversao'], say: [{ k: 'lei', t: 'Conversão substancial', x: 'O negócio nulo que contiver os requisitos de outro subsiste como este, se as partes o teriam querido.', b: ['cc170'] }] },
      { id: 'm-anul', when: '$anulavel', say: [{ k: 'lei', t: 'Anulabilidade', x: 'Só os interessados a alegam, não se pronuncia de ofício e não tem efeito antes de decretada por sentença.', b: ['cc171', 'cc177'] }] },
      { id: 'm-prazo', when: ['and', '$anulavel', ['not', '$confirmado']], say: [{ k: 'lei', t: 'Prazo decadencial de quatro anos', x: 'Termo inicial: {termoInicialTxt}. Último dia: {dec_last|date}.', b: ['cc178'] }] },
      { id: 'm-conf', when: ['and', '$anulavel', '$confirmado'], say: [{ k: 'lei', t: 'Confirmação', x: 'O negócio anulável pode ser confirmado pelas partes, salvo direito de terceiro. Confirmado, não há mais o que anular.', b: ['cc172'] }] },
      { id: 'm-fraude', when: ['eq', '$defeito', 'fraude'], say: [{ k: 'juris', t: 'Fraude contra credores e embargos de terceiro', x: 'A fraude contra credores se discute em ação própria; em embargos de terceiro não se anula o ato por esse fundamento.', b: ['stj-sum195', 'cc158'] }] },
      { id: 'm-efeitos', when: '$anulavel', say: [{ k: 'doutrina', tone: 'warn', t: 'Efeitos da anulação', x: 'A lei manda restituir as partes ao estado anterior, mas se debate a eficácia temporal da sentença anulatória. O laboratório não toma partido.', b: ['cc182', 'dout-efeitos-anul'] }] },
      { id: 'sintese', set: { especieTxt: ['map', '$especie', { nulo: 'Nulidade', anulavel: 'Anulabilidade' }] } }
    ],
    results: [
      { id: 'espTxt', label: 'Espécie', expr: '$especieTxt', type: 'kpi' },
      { id: 'situacao', label: 'Situação', expr: '$situacao', type: 'kpi' },
      { id: 'legit', label: 'Quem pode alegar', expr: '$legitimidade', type: 'row' },
      { id: 'conf', label: 'Confirmação', expr: '$confirmavel', type: 'row' },
      { id: 'tempo', label: 'Efeito do tempo', expr: '$efeitoTempo', type: 'row' },
      { id: 'last', label: 'Último dia para anular', expr: '$dec_last', fmt: 'date', type: 'row', hideWhen: ['or', ['not', '$anulavel'], '$confirmado'] }
    ],
    key: ['espTxt', 'situacao', 'last'],
    predict: { result: 'situacao', pergunta: 'Neste cenário, o negócio ainda pode ser desfeito?' },
    invariants: [
      { id: 'nulo-sem-prazo', t: 'Nulidade não tem prazo', when: ['not', '$anulavel'], expr: ['not', '$decaiu'] },
      { id: 'decaiu-coerente', t: 'Decaiu implica referência posterior ao último dia', when: '$decaiu', expr: ['gt', '$referencia', '$dec_last'] }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      {
        id: 'tree', type: 'tree', title: 'Árvore de decisão', nodes: [
          { id: 'n0', label: 'Qual é o vício?', kind: 'q', ask: 'defeito', text: 'Escolha o vício do negócio. O caminho destacado mostra a consequência jurídica no cenário atual.' },
          { id: 'n1', label: 'O vício está nos arts. 166 ou 167?', kind: 'q', text: 'Nulidade decorre de vício estrutural ou de ofensa à ordem pública (art. 166 e 167); os vícios do art. 171 geram anulabilidade.', b: ['cc166', 'cc171'] },
          { id: 'nul', label: 'Negócio nulo', kind: 'q', text: 'Nulo desde a origem; não se confirma nem convalesce.', b: ['cc169'] },
          { id: 'conv', label: 'Há requisitos de outro negócio?', kind: 'q', ask: 'conversao', text: 'Conversão substancial (art. 170).', b: ['cc170'] },
          { id: 'e-conv', label: 'Subsiste como outro negócio', kind: 'end', text: 'O negócio nulo é aproveitado como outro cujos requisitos preenche.', b: ['cc170'] },
          { id: 'e-nul', label: 'Declarar a nulidade', kind: 'end', text: 'Qualquer interessado pode alegar a nulidade. O MP também pode fazê-lo quando lhe couber intervir. O juiz deve pronunciá-la de ofício se a encontrar provada.', b: ['cc168', 'cc169'] },
          { id: 'anu', label: 'Negócio anulável', kind: 'q', text: 'Vale até decretada a anulação; só os interessados alegam.', b: ['cc171', 'cc177'] },
          { id: 'cnf', label: 'Foi confirmado?', kind: 'q', ask: 'confirmado', text: 'Confirmação expressa ou tácita sana o vício, salvo direito de terceiro.', b: ['cc172'] },
          { id: 'e-san', label: 'Sanado: nada a anular', kind: 'end', text: 'A confirmação afasta a anulabilidade.', b: ['cc172'] },
          { id: 'prz', label: 'Dentro dos quatro anos?', kind: 'q', text: 'Prazo decadencial do art. 178, contado do termo próprio de cada vício.', b: ['cc178'] },
          { id: 'e-pode', label: 'Cabe ação anulatória', kind: 'end', text: 'O prazo ainda corre.', b: ['cc178'] },
          { id: 'e-dec', label: 'Decaiu o direito de anular', kind: 'end', text: 'Esgotado o prazo, o negócio se torna inatacável por esse fundamento.', b: ['cc178'] }
        ],
        edges: [
          { f: 'n0', t: 'n1' }, { f: 'n1', t: 'nul', l: 'Sim', w: ['not', '$anulavel'] }, { f: 'n1', t: 'anu', l: 'Não: art. 171', w: '$anulavel' },
          { f: 'nul', t: 'conv', w: ['not', '$anulavel'] }, { f: 'conv', t: 'e-conv', l: 'Sim', w: '$conversao' }, { f: 'conv', t: 'e-nul', l: 'Não', w: ['not', '$conversao'] },
          { f: 'anu', t: 'cnf', w: '$anulavel' }, { f: 'cnf', t: 'e-san', l: 'Sim', w: '$confirmado' }, { f: 'cnf', t: 'prz', l: 'Não', w: ['not', '$confirmado'] },
          { f: 'prz', t: 'e-pode', l: 'Sim', w: ['and', '$anulavel', ['not', '$dec_over']] }, { f: 'prz', t: 'e-dec', l: 'Não', w: ['and', '$anulavel', '$dec_over'] }
        ]
      },
      {
        id: 'cmp', type: 'comparison', title: 'Inexistência × nulidade × anulabilidade', items: [{ id: 'inex', label: 'Inexistente', a: false }, { id: 'nulo', label: 'Nulo', a: ['eq', '$especie', 'nulo'] }, { id: 'anul', label: 'Anulável', a: ['eq', '$especie', 'anulavel'] }],
        rows: [
          { l: 'Plano', v: { inex: 'Existência (construção doutrinária)', nulo: 'Validade', anul: 'Validade' }, b: ['dout-inexist'] },
          { l: 'Base legal', v: { inex: 'Sem disciplina no Código', nulo: 'Arts. 166 e 167', anul: 'Art. 171' }, b: ['cc166', 'cc171'] },
          { l: 'Quem alega', v: { inex: 'Qualquer interessado', nulo: 'Qualquer interessado ou o MP quando lhe couber intervir', anul: 'Somente interessados' }, b: ['cc168', 'cc177'] },
          { l: 'Pronúncia de ofício', v: { inex: 'Em geral, sim', nulo: 'Sim, se provada', anul: 'Não' }, b: ['cc168', 'cc177'] },
          { l: 'Confirmação', v: { inex: 'Não', nulo: 'Não', anul: 'Sim, salvo direito de terceiro' }, b: ['cc169', 'cc172'] },
          { l: 'Efeito do tempo', v: { inex: 'Nenhum', nulo: 'Não convalesce', anul: 'Decadência em quatro anos (art. 178)' }, b: ['cc169', 'cc178'] },
          { l: 'Efeitos da decisão', v: { inex: 'Declaratória', nulo: 'Declaratória, em regra desde a origem', anul: 'Debatido na doutrina' }, b: ['dout-efeitos-anul'] }
        ]
      },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [guindaste(false), violoncelo(true), guindaste(true), violoncelo(false)] }
    ],
    recall: [
      { id: 'q-esp', q: 'Qual a espécie de invalidade deste vício?', opts: O([['nulo', 'Nulidade'], ['anulavel', 'Anulabilidade']]), correct: '$especie', expl: '{especieTxt}.', b: ['cc166', 'cc171'] },
      { id: 'q-ofic', q: 'O juiz pode reconhecer o vício de ofício?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$anulavel', 'nao', 'sim'], expl: 'Na nulidade provada, o juiz deve agir de ofício. Na anulabilidade, somente os interessados podem alegar o vício.', b: ['cc168', 'cc177'] },
      { id: 'q-dec', q: 'Se nada foi feito, a anulação ainda é possível hoje?', when: ['and', '$anulavel', ['not', '$confirmado']], opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$decaiu', 'nao', 'sim'], expl: 'Último dia: {dec_last|date}.', b: ['cc178'] }
    ],
    cases: [{ id: 'c1', titulo: 'O mesmo fato, vícios diferentes', partes: ['O negócio foi celebrado em ', { v: 'dataNegocio' }, ' com vício de ', { v: 'defeito' }, '. ', { t: '{especieTxt}. {situacao}.' }], pergunta: 'Troque o vício e observe o que muda: legitimidade, prazo e confirmação.' }],
    tests: [
      { n: 'Consulta anterior à celebração', s: { referencia: '2022-05-09' }, invalid: 'referencia' },
      { n: 'Cessação anterior ao negócio', s: { defeito: 'coacao', dataCessacao: '2022-05-09' }, invalid: 'dataCessacao' },
      { n: 'Erro substancial pressuposto', s: { defeito: 'erro' }, msgs: ['m-erro'], nomsgs: ['m-sim'] },
      { n: 'Simulação não tem prazo decadencial nem pausa', s: { defeito: 'simulacao', dataNegocio: '2019-03-15' }, e: { diasRjet: 0 }, msgs: ['m-sim'], nomsgs: ['m-erro', 'm-rjet', 'm-calendario'] },
      { n: 'Confirmação afasta a questão de prazo', s: { dataNegocio: '2019-03-15', confirmado: true }, nomsgs: ['m-rjet', 'm-calendario'] },
      { n: 'Um dia do RJET no quadriênio', s: { dataNegocio: '2020-10-29' }, e: { diasRjet: 1 }, msgs: ['m-rjet'] },
      { n: 'Domingo prorroga o vencimento para segunda', s: { referencia: '2026-05-11' }, e: { dec_calendario: '2026-05-10', dec_last: '2026-05-11', decaiu: false } },
      { n: 'Terça após prorrogação já é tardia', s: { referencia: '2026-05-12' }, e: { decaiu: true } },
      { n: 'RJET no prazo de anulação', s: { dataNegocio: '2019-03-15' }, e: { dec_last: '2023-08-03', dec_diasRjet: 141 }, msgs: ['m-rjet'] },
      { n: 'v0.2.1 · Coação: termo inicial é a cessação da coação', s: { defeito: 'coacao' }, e: { termoInicialTxt: 'Cessação da coação' } },
      { n: 'v0.2.1 · Incapacidade relativa: termo inicial é a cessação da incapacidade', s: { defeito: 'incapaz_rel' }, e: { termoInicialTxt: 'Cessação da incapacidade' } },
      { n: 'Absolutamente incapaz: nulidade (art. 166, I)', s: { defeito: 'incapaz_abs' }, e: { especie: 'nulo', anulavel: false, confirmavel: 'Não' }, msgs: ['m-nulo'], nomsgs: ['m-anul', 'm-prazo'] },
      { n: 'Objeto ilícito: nulidade (art. 166, II)', s: { defeito: 'objeto_ilicito' }, e: { especie: 'nulo' }, nomsgs: ['m-prazo'] },
      { n: 'Estado de perigo: anulabilidade (art. 171, II)', s: { defeito: 'perigo' }, e: { especie: 'anulavel', confirmavel: 'Sim, salvo direito de terceiro' }, msgs: ['m-anul'] },
      { n: 'Lesão: anulabilidade (art. 171, II)', s: { defeito: 'lesao' }, e: { especie: 'anulavel' } },
      { n: 'Fraude contra credores: anulabilidade (art. 171, II)', s: { defeito: 'fraude' }, e: { especie: 'anulavel' }, msgs: ['m-fraude'] },
      { n: 'Nulo: legitimidade ampla e conhecimento de ofício (art. 168)', s: { defeito: 'forma' }, e: { legitimidade: 'Qualquer interessado ou o Ministério Público, quando lhe couber intervir', efeitoTempo: 'Não convalesce pelo decurso do tempo' } },
      { n: 'Anulável: só interessados, sem conhecimento de ofício (art. 177)', s: { defeito: 'dolo' }, e: { legitimidade: 'Somente os interessados; o juiz não conhece de ofício', efeitoTempo: 'Convalesce com o decurso do prazo decadencial' } },
      { n: 'Anulável ainda no prazo', s: { defeito: 'coacao', dataCessacao: '2023-02-01' }, e: { situacao: 'Anulável: ainda cabe a ação' } },
      { n: 'Erro: prazo conta da celebração e já decaiu', s: { defeito: 'erro', dataNegocio: '2022-05-10' }, e: { especie: 'anulavel', decaiu: true, dec_last: '2026-05-11' }, msgs: ['m-anul', 'm-prazo'] },
      { n: 'Coação: prazo conta da cessação', s: { defeito: 'coacao', dataNegocio: '2020-01-01', dataCessacao: '2023-02-01' }, e: { decaiu: false, dec_last: '2027-02-01' } },
      { n: 'Incapaz relativo: prazo da cessação da incapacidade', s: { defeito: 'incapaz_rel', dataCessacao: '2024-12-10' }, e: { decaiu: false, dec_last: '2028-12-11' } },
      { n: 'Último dia ainda vale', s: { defeito: 'dolo', dataNegocio: '2022-12-10', referencia: '2026-12-10' }, e: { decaiu: false } },
      { n: 'Dia seguinte decai', s: { defeito: 'dolo', dataNegocio: '2022-12-10', referencia: '2026-12-11' }, e: { decaiu: true } },
      { n: 'Nulidade não decai', s: { defeito: 'simulacao', dataNegocio: '1990-01-01' }, e: { especie: 'nulo', decaiu: false }, msgs: ['m-nulo', 'm-sim'] },
      { n: 'Confirmação sana o anulável', s: { defeito: 'erro', confirmado: true }, e: { decaiu: false, situacao: 'Sanado pela confirmação' }, msgs: ['m-conf'] },
      { n: 'Conversão substancial do nulo', s: { defeito: 'forma', conversao: true }, msgs: ['m-conv'] },
      { n: 'Fraude contra credores remete à Súmula 195', s: { defeito: 'fraude' }, msgs: ['m-fraude'] }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
