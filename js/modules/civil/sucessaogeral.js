/* Microecossistema: Sucessão em geral (Direito Civil) — sublaboratório de Sucessões (v0.2.16). */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  var ACEITA = ['aceita_expressa', 'aceita_tacita'];

  function credor(tarde) {
    return {
      id: tarde ? 'credor-tarde' : 'credor-tempo', title: 'A renúncia de Paulo',
      state: { ato: 'renuncia', forma: 'escritura', credores: 'prejudicados', ciencia: '2025-05-02', habilitacao: tarde ? '2025-06-03' : '2025-05-30' },
      facts: 'Paulo devia R$ 80 mil a Bruna e não tinha outros bens quando o pai morreu. Por escritura pública, renunciou à herança, que passou aos irmãos. Bruna soube da renúncia em {ciencia|date} e, em {habilitacao|date}, pediu ao juiz autorização para aceitar a herança em nome de Paulo. Os irmãos dizem que a renúncia é irrevogável e que o pedido chegou tarde.',
      outcome: { label: 'Bruna pode aceitar a herança em nome de Paulo?', correct: ['if', '$cred_over', 'nao', 'sim'], options: O([['sim', 'Sim, até o valor do crédito.'], ['nao', 'Não.']]) },
      question: 'Qual fundamento decide o pedido de Bruna?',
      correct: ['if', '$cred_over', 'prazo', 'credor'],
      options: [
        { v: 'credor', l: 'O credor prejudicado pela renúncia pode aceitar a herança em nome do renunciante, com autorização judicial, se se habilitar em trinta dias do conhecimento.', feedback: 'Compare a data do pedido com os trinta dias contados do conhecimento da renúncia.' },
        { v: 'prazo', l: 'Passados os trinta dias do conhecimento da renúncia, o credor perde a via do art. 1.813.', feedback: 'Para concluir pela perda do prazo, o pedido precisa ter vindo depois do trigésimo dia.' },
        { v: 'irrevogavel', l: 'A renúncia é irrevogável, e por isso nenhum credor pode atingi-la.', feedback: 'A irrevogabilidade impede o renunciante de voltar atrás; não afasta a tutela legal dos credores prejudicados.' },
        { v: 'nula', l: 'A renúncia em prejuízo de credores é nula, e a herança volta inteira a Paulo.', feedback: 'A renúncia não é anulada: os credores aceitam só até o valor das dívidas, e o remanescente vai aos demais herdeiros.' }
      ],
      issue: 'O credor de quem renunciou à herança ainda pode aceitá-la em nome do devedor?',
      rule: 'Quando o herdeiro prejudica seus credores renunciando à herança, eles podem, com autorização do juiz, aceitá-la em nome do renunciante, habilitando-se em trinta dias do conhecimento do fato (CC, art. 1.813, caput e § 1º). Pagas as dívidas, prevalece a renúncia quanto ao remanescente (§ 2º).',
      explanation: 'Bruna soube da renúncia em {ciencia|date}; o último dia para se habilitar foi {cred_last|date}, e o pedido veio em {habilitacao|date}.',
      conclusion: tarde ? 'O pedido veio depois dos trinta dias: Bruna não pode mais aceitar a herança em nome de Paulo pelo art. 1.813.' : 'O pedido veio a tempo: Bruna aceita a herança em nome de Paulo até o valor do crédito, e o que sobrar vai aos irmãos.',
      basis: ['cc132', 'cc1812', 'cc1813']
    };
  }
  function indigno(tarde) {
    return {
      id: tarde ? 'indigno-tarde' : 'indigno-tempo', title: 'A tentativa contra a mãe',
      state: { indigno: true, causa: 'homicidio', infracional: false, condenacao: false, reabil: 'nenhuma', acao: 'mp', dataObito: '2022-04-20', dataAcao: tarde ? '2026-04-22' : '2026-04-18' },
      facts: 'Marcos tentou matar a mãe, que sobreviveu ao ataque e morreu de causa natural em {dataObito|date}, sem testamento. O processo penal ainda não terminou. Em {dataAcao|date}, o Ministério Público propôs ação para excluir Marcos da sucessão. Marcos alega que só os irmãos poderiam propor a ação e que o direito se extinguiu.',
      outcome: { label: 'A ação do Ministério Público pode levar à exclusão de Marcos?', correct: ['if', '$exc_over', 'nao', 'sim'], options: O([['sim', 'Sim.'], ['nao', 'Não.']]) },
      question: 'Qual fundamento resolve as alegações de Marcos?',
      correct: ['if', '$exc_over', 'prazo', 'mp'],
      options: [
        { v: 'mp', l: 'No homicídio doloso tentado, o Ministério Público tem legitimidade, e a ação veio dentro de quatro anos da abertura da sucessão.', feedback: 'Confira a data da ação contra os quatro anos contados da abertura da sucessão.' },
        { v: 'prazo', l: 'O Ministério Público tem legitimidade, mas o direito de demandar a exclusão se extinguiu em quatro anos da abertura da sucessão.', feedback: 'Para haver extinção, a ação deve ter vindo depois do último dia do quadriênio.' },
        { v: 'ilegitimo', l: 'Só os coerdeiros podem demandar a exclusão por indignidade.', feedback: 'No caso do art. 1.814, I, a lei dá legitimidade também ao Ministério Público.' },
        { v: 'penal', l: 'Sem condenação penal transitada em julgado, não há exclusão possível.', feedback: 'A condenação transitada exclui de imediato (art. 1.815-A), mas a sentença civil da ação de exclusão continua disponível.' }
      ],
      issue: 'O Ministério Público pode pedir a exclusão por indignidade e ainda está no prazo?',
      rule: 'A exclusão por indignidade é declarada por sentença; o direito de demandá-la extingue-se em quatro anos da abertura da sucessão, e, no caso de homicídio doloso ou tentativa, o Ministério Público tem legitimidade (CC, art. 1.815, §§ 1º e 2º). Inclui-se o dia do vencimento (art. 132).',
      explanation: 'A sucessão abriu em {dataObito|date}; o último dia para propor a ação foi {exc_last|date}, e ela veio em {dataAcao|date}.',
      conclusion: tarde ? 'Extinto o direito de demandar a exclusão, Marcos herda, embora o Ministério Público tivesse legitimidade.' : 'O Ministério Público é legitimado e agiu a tempo: provada a tentativa, Marcos será excluído, e seus descendentes o representam.',
      basis: ['cc132', 'cc1814', 'cc1815', 'cc1816']
    };
  }

  L.registry.register({
    id: 'civil.sucessaogeral', area: 'civil', titulo: 'Sucessão em geral',
    pergunta: 'Quem pode herdar, como aceita ou renuncia e quando é excluído?',
    assuntos: ['sucessoes'], termos: ['abertura da sucessão', 'renúncia', 'indignidade'],
    sub: 'Quem pode herdar, como aceita ou renuncia e quando é excluído',
    oque: 'Defina quem é chamado e o que ele faz com a herança. Veja se tem legitimação para suceder, se aceitou ou renunciou validamente, o que os credores podem fazer, se pode ser excluído por indignidade e se a cessão do quinhão produz efeito.',
    vars: [
      { id: 'dataObito', label: 'Abertura da sucessão (morte)', type: 'date', def: '2024-03-10' },
      { id: 'sujeito', label: 'Quem é chamado', type: 'select', def: 'nascido', options: O([['nascido', 'Pessoa nascida'], ['nascituro', 'Nascituro'], ['prole', 'Prole eventual'], ['pj', 'Pessoa jurídica'], ['fundacao', 'Fundação a criar']]),
        help: 'Nascituro: já concebido na abertura. Prole eventual: filho ainda não concebido de pessoa indicada pelo testador. Fundação a criar: organizada por determinação do testador.' },
      { id: 'via', label: 'Título do chamamento', type: 'select', def: 'legitima', options: O([['legitima', 'Lei (sucessão legítima)'], ['testamentaria', 'Testamento']]) },
      { id: 'nasceuVivo', label: 'Nasceu com vida', type: 'bool', def: true, showWhen: ['eq', '$sujeito', 'nascituro'] },
      { id: 'paiVivo', label: 'A pessoa indicada pelo testador vivia na abertura', type: 'bool', def: true, showWhen: ['eq', '$sujeito', 'prole'] },
      { id: 'concebido', label: 'O herdeiro esperado foi concebido em até dois anos', type: 'bool', def: true, showWhen: ['eq', '$sujeito', 'prole'] },
      { id: 'ato', label: 'O que o herdeiro fez', type: 'select', def: 'aceita_tacita',
        options: O([['aceita_expressa', 'Aceitou por escrito'], ['aceita_tacita', 'Agiu como herdeiro'], ['oficiosos', 'Só atos oficiosos ou de guarda'], ['nada', 'Nada ainda'],
          ['renuncia', 'Renunciou'], ['renuncia_favor', 'Renunciou em favor de alguém'], ['cessao_coerdeiros', 'Cedeu de graça a todos os coerdeiros']]),
        help: 'Agir como herdeiro: por exemplo, pedir a abertura do inventário com advogado. Atos oficiosos: pagar o funeral, conservar ou guardar os bens provisoriamente.' },
      { id: 'forma', label: 'Forma da renúncia', type: 'select', def: 'escritura', options: O([['escritura', 'Escritura pública'], ['termo', 'Termo nos autos'], ['particular', 'Documento particular']]), showWhen: ['in', '$ato', 'renuncia', 'renuncia_favor'] },
      { id: 'parcial', label: 'Feito em parte, sob condição ou a termo', type: 'bool', def: false, showWhen: ['in', '$ato', 'aceita_expressa', 'aceita_tacita', 'renuncia'] },
      { id: 'retrata', label: 'O herdeiro quer voltar atrás', type: 'bool', def: false, showWhen: ['in', '$ato', 'aceita_expressa', 'aceita_tacita', 'renuncia', 'renuncia_favor'] },
      { id: 'credores', label: 'Credores do herdeiro', type: 'select', def: 'nenhum', options: O([['nenhum', 'Sem prejuízo a credores'], ['prejudicados', 'Credores prejudicados'], ['execucao', 'Já citado em execução, ficou insolvente']]), showWhen: ['in', '$ato', 'renuncia', 'renuncia_favor'] },
      { id: 'ciencia', label: 'Data em que o credor soube da renúncia', type: 'date', def: '2025-05-02', showWhen: ['and', ['in', '$ato', 'renuncia', 'renuncia_favor'], ['eq', '$credores', 'prejudicados']] },
      { id: 'habilitacao', label: 'Data do pedido do credor ao juiz', type: 'date', def: '2025-05-20', showWhen: ['and', ['in', '$ato', 'renuncia', 'renuncia_favor'], ['eq', '$credores', 'prejudicados']] },
      { id: 'indigno', label: 'O herdeiro praticou ato de indignidade', type: 'bool', def: false },
      { id: 'causa', label: 'Ato praticado', type: 'select', def: 'homicidio', options: O([['homicidio', 'Homicídio ou tentativa'], ['calunia', 'Calúnia ou crime contra a honra'], ['fraude', 'Violência ou fraude ao testar'], ['outra', 'Outro ato']]), showWhen: '$indigno',
        help: 'Homicídio doloso ou tentativa contra o autor da herança, seu cônjuge, companheiro, ascendente ou descendente; acusação caluniosa em juízo ou crime contra a honra dele ou do cônjuge; violência ou fraude que o impeça de testar livremente. Outro ato: abandono, maus-tratos.' },
      { id: 'infracional', label: 'Praticado por adolescente (ato infracional)', type: 'bool', def: false, showWhen: ['and', '$indigno', ['eq', '$causa', 'homicidio']] },
      { id: 'condenacao', label: 'Há condenação penal transitada em julgado', type: 'bool', def: false, showWhen: ['and', '$indigno', ['not', ['and', ['eq', '$causa', 'homicidio'], '$infracional']]] },
      { id: 'reabil', label: 'Perdão do autor da herança', type: 'select', def: 'nenhuma', options: O([['nenhuma', 'Nenhum'], ['expressa', 'Reabilitação expressa'], ['testamento', 'Contemplado em testamento, com ciência da causa']]), showWhen: '$indigno' },
      { id: 'acao', label: 'Ação de exclusão', type: 'select', def: 'interessado', options: O([['nao', 'Não proposta'], ['interessado', 'Proposta por coerdeiro'], ['mp', 'Proposta pelo Ministério Público']]), showWhen: '$indigno' },
      { id: 'dataAcao', label: 'Data da ação de exclusão', type: 'date', def: '2025-09-15', showWhen: ['and', '$indigno', ['ne', '$acao', 'nao']] },
      { id: 'cessao', label: 'Cessão de direitos hereditários', type: 'select', def: 'nenhuma', options: O([['nenhuma', 'Nenhuma'], ['quota', 'Do quinhão, por escritura pública'], ['particular', 'Do quinhão, por documento particular'], ['bem', 'De um bem determinado da herança']]),
        showWhen: ['not', ['in', '$ato', 'renuncia', 'cessao_coerdeiros', 'renuncia_favor']] },
      { id: 'estranho', label: 'O cessionário é estranho à sucessão', type: 'bool', def: true, showWhen: ['and', ['eq', '$cessao', 'quota'], ['not', ['in', '$ato', 'renuncia', 'cessao_coerdeiros', 'renuncia_favor']]] },
      { id: 'avisados', label: 'Os coerdeiros foram avisados para preferir', type: 'bool', def: false, showWhen: ['and', ['eq', '$cessao', 'quota'], '$estranho', ['not', ['in', '$ato', 'renuncia', 'cessao_coerdeiros', 'renuncia_favor']]] },
      { id: 'dataCessao', label: 'Data da cessão', type: 'date', def: '2026-08-01', showWhen: ['and', ['eq', '$cessao', 'quota'], '$estranho', ['not', '$avisados'], ['not', ['in', '$ato', 'renuncia', 'cessao_coerdeiros', 'renuncia_favor']]] },
      { id: 'referencia', label: 'Data de referência (hoje)', type: 'date', def: '2026-12-11' }
    ],
    /* Contraste entre lei e jurisprudência (C5). G-1 aprovada pelo mantenedor em 12/12/2026, com estado pendente até a conferência das fontes. */
    divergencias: [
      { id: 'ger-ato-infracional', situacao: 'ampliacao', lei: ['cc1814'], aplicacao: ['stj-resp1943848', 'stj-resp1938984'], textos: ['cc:1814'],
        porque: 'Pela letra, o art. 1.814, I, exige homicídio doloso, e ato infracional não é crime. A 3ª Turma do STJ exclui o herdeiro adolescente que matou os pais por interpretação teleológica, sem abandonar a taxatividade do rol: não cria hipótese por analogia (REsp 1.943.848). O REsp 1.938.984, do mesmo dia, registra a controvérsia doutrinária sobre o rol e sobre o modo de interpretá-lo. É entendimento de Turma, sem julgamento da 2ª Seção.',
        st: 'pendente' }
    ],
    rules: [
      {
        id: 'legitimacao', set: {
          legit: ['or', ['eq', '$sujeito', 'nascido'], ['and', ['eq', '$sujeito', 'nascituro'], '$nasceuVivo'],
            ['and', ['eq', '$via', 'testamentaria'], ['or', ['in', '$sujeito', 'pj', 'fundacao'], ['and', ['eq', '$sujeito', 'prole'], '$paiVivo', '$concebido']]]],
          soTestamento: ['in', '$sujeito', 'prole', 'pj', 'fundacao'],
          legitTxt: ['if', ['eq', '$sujeito', 'nascido'], 'Legitimado: sucede desde a abertura',
            ['if', ['eq', '$sujeito', 'nascituro'], ['if', '$nasceuVivo', 'Legitimado: sucede, pois nasceu com vida', 'Não sucede: não nasceu com vida'],
              ['if', ['eq', '$via', 'legitima'], 'Não legitimado: só pode ser chamado por testamento',
                ['if', ['in', '$sujeito', 'pj', 'fundacao'], 'Legitimado pelo testamento',
                  ['if', ['not', '$paiVivo'], 'Não legitimado: a pessoa indicada não vivia na abertura',
                    ['if', '$concebido', 'Legitimado: recebe a deixa com frutos desde a morte', 'Não sucede: bens reservados vão aos herdeiros legítimos']]]]]]
        }
      },
      {
        id: 'atos', set: {
          parcialOn: ['and', '$parcial', ['in', '$ato', 'aceita_expressa', 'aceita_tacita', 'renuncia']],
          aceitou: ['and', '$legit', ['not', ['and', '$parcial', ['in', '$ato', 'aceita_expressa', 'aceita_tacita', 'renuncia']]],
            ['or', ['in', '$ato', 'aceita_expressa', 'aceita_tacita'], ['and', ['eq', '$ato', 'renuncia_favor'], ['eq', '$forma', 'escritura']]]],
          renunciou: ['and', '$legit', ['eq', '$ato', 'renuncia'], ['not', '$parcial'], ['in', '$forma', 'escritura', 'termo']],
          atoTxt: ['if', ['not', '$legit'], 'Prejudicado: sem legitimação para suceder',
            ['if', ['and', '$parcial', ['in', '$ato', 'aceita_expressa', 'aceita_tacita', 'renuncia']], 'Inadmissível: não se aceita nem renuncia em parte, sob condição ou a termo',
              ['if', ['eq', '$ato', 'renuncia'], ['if', ['in', '$forma', 'escritura', 'termo'], 'Renúncia válida: a transmissão tem-se por não verificada', 'Renúncia inválida: falta instrumento público ou termo judicial'],
                ['if', ['eq', '$ato', 'renuncia_favor'], ['if', ['eq', '$forma', 'escritura'], 'Renúncia translativa: aceitação seguida de cessão gratuita', 'Cessão inválida: exige escritura pública'],
                  ['map', '$ato', {
                    aceita_expressa: 'Aceitação expressa: transmissão definitiva', aceita_tacita: 'Aceitação tácita: transmissão definitiva',
                    oficiosos: 'Não houve aceitação: atos oficiosos não aceitam', nada: 'Herança ainda não aceita nem renunciada',
                    cessao_coerdeiros: 'Não importa aceitação: a parte vai aos coerdeiros'
                  }]]]]],
          retrataOn: ['and', '$legit', '$retrata', ['in', '$ato', 'aceita_expressa', 'aceita_tacita', 'renuncia', 'renuncia_favor'], ['not', ['and', '$parcial', ['in', '$ato', 'aceita_expressa', 'aceita_tacita', 'renuncia']]]],
          credAtivo: ['and', '$legit', ['in', '$ato', 'renuncia', 'renuncia_favor'], ['ne', '$credores', 'nenhum'], ['not', ['and', '$parcial', ['eq', '$ato', 'renuncia']]],
            ['if', ['eq', '$ato', 'renuncia_favor'], ['eq', '$forma', 'escritura'], ['in', '$forma', 'escritura', 'termo']]]
        }
      },
      { id: 'prazo-credor', when: ['and', '$credAtivo', ['eq', '$credores', 'prejudicados']], call: 'prazoSuc', out: 'cred', with: { start: '$ciencia', term: ['lit', { d: 30 }], ref: '$habilitacao' } },
      {
        id: 'indignidade', set: {
          indAtivo: ['and', '$legit', '$indigno'],
          causaLegal: ['in', '$causa', 'homicidio', 'calunia', 'fraude'],
          condOn: ['and', '$condenacao', ['not', ['and', ['eq', '$causa', 'homicidio'], '$infracional']]],
          mpIlegitimo: ['and', ['eq', '$acao', 'mp'], ['ne', '$causa', 'homicidio']]
        }
      },
      { id: 'contraste-infracional', div: 'ger-ato-infracional', set: { causaLegal: '$causaLegal' },
        lei: { causaLegal: ['and', '$causaLegal', ['not', ['and', ['eq', '$causa', 'homicidio'], '$infracional']]] } },
      { id: 'prazo-exclusao', when: ['and', '$indAtivo', '$causaLegal'], call: 'prazoSuc', out: 'exc', with: { start: '$dataObito', term: ['lit', { y: 4 }], ref: ['if', ['eq', '$acao', 'nao'], '$referencia', '$dataAcao'] } },
      {
        id: 'indignidade-res', set: {
          excluido: ['if', ['and', '$indAtivo', '$causaLegal'], ['and', ['eq', '$reabil', 'nenhuma'], ['or', '$condOn', ['and', ['ne', '$acao', 'nao'], ['not', '$mpIlegitimo'], ['if', ['eq', '$reabil', 'nenhuma'], ['not', '$exc_over'], false]]]], false],
          indTxt: ['if', ['not', '$indAtivo'], 'Não há', ['if', ['not', '$causaLegal'], 'Não há exclusão: o ato não está no rol legal',
            ['if', ['eq', '$reabil', 'expressa'], 'Reabilitado: sucede por inteiro',
              ['if', ['eq', '$reabil', 'testamento'], 'Sucede só no limite da deixa testamentária',
                ['if', '$condOn', 'Excluído de imediato pela condenação penal transitada',
                  ['if', ['eq', '$acao', 'nao'], ['if', '$exc_over', 'Não excluído: o direito de pedir a exclusão se extinguiu', 'Ainda não excluído: depende de sentença'],
                    ['if', '$mpIlegitimo', 'Ação inadmissível: o MP só age no homicídio',
                      ['if', '$exc_over', 'Não excluído: ação proposta depois de quatro anos', 'Excluído, se a causa for provada na ação']]]]]]]]
        }
      },
      {
        id: 'cessao-res', set: {
          cessaoAtiva: ['and', '$legit', ['ne', '$cessao', 'nenhuma'], ['not', ['in', '$ato', 'renuncia', 'cessao_coerdeiros', 'renuncia_favor']]],
          prefOn: ['and', '$legit', ['eq', '$cessao', 'quota'], '$estranho', ['not', '$avisados'], ['not', ['in', '$ato', 'renuncia', 'cessao_coerdeiros', 'renuncia_favor']]],
          cessaoTxt: ['if', ['eq', '$cessao', 'quota'], ['if', ['and', '$estranho', ['not', '$avisados']], 'Válida, sujeita à preferência dos coerdeiros', 'Válida: cessão do quinhão por escritura pública'],
            ['map', '$cessao', { nenhuma: 'Nenhuma', particular: 'Inválida: a cessão exige escritura pública', bem: 'Ineficaz perante os coerdeiros até a partilha' }]]
        }
      },
      { id: 'prazo-pref', when: '$prefOn', call: 'prazoSuc', out: 'pref', with: { start: '$dataCessao', term: ['lit', { d: 180 }], ref: '$referencia' } },
      {
        id: 'sintese', set: {
          credTxt: ['if', ['not', '$credAtivo'], 'Não há', ['if', ['eq', '$credores', 'execucao'], 'Ineficaz perante o exequente (fraude à execução)',
            ['if', '$cred_over', 'Habilitação tardia: passou o prazo de trinta dias', 'Credores aceitam até o valor das dívidas']]]
        }
      },
      { id: 'm-saisine', say: [{ k: 'lei', t: 'Abertura e saisine', x: 'Com a morte, a herança se transmite de imediato aos herdeiros legítimos e testamentários. Rege a sucessão a lei vigente na abertura, que se dá no último domicílio do falecido.', b: ['cc1784', 'cc1785', 'cc1787'] }] },
      { id: 'm-nascituro', when: ['eq', '$sujeito', 'nascituro'], say: [{ k: 'lei', t: 'Nascituro', x: 'Já concebido na abertura, o nascituro tem legitimação, mas os direitos sucessórios dependem do nascimento com vida.', b: ['cc2', 'cc1798'] }] },
      { id: 'm-so-test', when: ['and', '$soTestamento', ['eq', '$via', 'legitima']], say: [{ k: 'lei', tone: 'bad', t: 'Legitimação só testamentária', x: 'Prole eventual, pessoa jurídica e fundação a criar só sucedem por testamento. Na sucessão legítima, só herdam pessoas nascidas ou já concebidas na abertura.', b: ['cc1798', 'cc1799'] }] },
      { id: 'm-pj', when: ['and', ['in', '$sujeito', 'pj', 'fundacao'], ['eq', '$via', 'testamentaria']], say: [{ k: 'lei', t: 'Pessoa jurídica e fundação', x: 'O testador pode contemplar pessoa jurídica existente ou determinar a organização de uma fundação, que recebe os bens.', b: ['cc1799'] }] },
      { id: 'm-prole', when: ['and', ['eq', '$sujeito', 'prole'], ['eq', '$via', 'testamentaria'], '$paiVivo'], say: [{ k: 'lei', t: 'Prole eventual', x: 'Os bens ficam com um curador até o nascimento. Nascendo com vida, o herdeiro recebe a deixa com frutos desde a morte do testador; sem concepção em dois anos da abertura, os bens reservados vão aos herdeiros legítimos, salvo disposição em contrário.', b: ['cc1799', 'cc1800'] }] },
      { id: 'm-prole-morto', when: ['and', ['eq', '$sujeito', 'prole'], ['eq', '$via', 'testamentaria'], ['not', '$paiVivo']], say: [{ k: 'lei', tone: 'bad', t: 'Pessoa indicada já morta', x: 'O filho ainda não concebido só pode ser chamado se a pessoa indicada pelo testador estiver viva na abertura da sucessão.', b: ['cc1799'] }] },
      { id: 'm-aceita', when: ['and', '$aceitou', ['in', '$ato', 'aceita_expressa', 'aceita_tacita']], say: [{ k: 'lei', t: 'Aceitação', x: 'Aceita a herança, a transmissão torna-se definitiva desde a abertura. A expressa faz-se por declaração escrita; a tácita resulta de atos próprios da qualidade de herdeiro.', b: ['cc1804', 'cc1805'] }] },
      { id: 'm-tacita', when: ['and', '$aceitou', ['eq', '$ato', 'aceita_tacita']], say: [{ k: 'juris', t: 'Aceitação tácita', x: 'Para o STJ, pedir a abertura do inventário e arrolar os bens, com advogado constituído, importa aceitação tácita; renúncia posterior não é possível.', b: ['stj-resp1622331'] }] },
      { id: 'm-oficiosos', when: ['and', '$legit', ['eq', '$ato', 'oficiosos']], say: [{ k: 'lei', t: 'Atos oficiosos', x: 'Pagar o funeral, conservar os bens ou administrá-los provisoriamente não exprime aceitação.', b: ['cc1805'] }] },
      { id: 'm-interpelacao', when: ['and', '$legit', ['in', '$ato', 'oficiosos', 'nada']], say: [{ k: 'lei', t: 'Interpelação para aceitar', x: 'Vinte dias após a abertura, qualquer interessado pode pedir ao juiz que fixe prazo de até trinta dias para o herdeiro se pronunciar; no silêncio, a herança se tem por aceita. Se o herdeiro morrer antes de se pronunciar, o poder de aceitar passa aos herdeiros dele.', b: ['cc1807', 'cc1809'] }] },
      { id: 'm-parcial', when: ['and', '$legit', '$parcialOn'], say: [{ k: 'lei', tone: 'bad', t: 'Aceitação ou renúncia parcial', x: 'Não se aceita nem se renuncia a herança em parte, sob condição ou a termo. Legados podem ser aceitos com renúncia da herança, e quinhões de títulos diversos são deliberados separadamente.', b: ['cc1808'] }] },
      { id: 'm-renuncia', when: '$renunciou', say: [{ k: 'lei', t: 'Efeitos da renúncia', x: 'A transmissão tem-se por não verificada. Na sucessão legítima, a parte do renunciante acresce aos da mesma classe; ninguém o representa, mas seus filhos herdam por direito próprio se ele for o único da classe ou se todos renunciarem.', b: ['cc1804', 'cc1810', 'cc1811'] }] },
      { id: 'm-forma-ren', when: ['and', '$legit', ['eq', '$ato', 'renuncia'], ['not', '$parcial'], ['eq', '$forma', 'particular']], say: [{ k: 'lei', tone: 'bad', t: 'Forma da renúncia', x: 'A renúncia deve constar expressamente de instrumento público ou de termo judicial; feita em documento particular, é nula por não revestir a forma prescrita em lei.', b: ['cc1806', 'cc166'] }] },
      { id: 'm-translativa', when: ['and', '$legit', ['eq', '$ato', 'renuncia_favor']], say: [{ k: 'juris', t: 'Renúncia translativa', x: 'Renunciar em favor de pessoa determinada é, na verdade, aceitar e ceder: há cessão de direitos hereditários, ato gratuito que exige escritura pública.', b: ['stj-resp1402675', 'stj-resp1252353', 'cc1793'] }] },
      { id: 'm-forma-trans', when: ['and', '$legit', ['eq', '$ato', 'renuncia_favor'], ['ne', '$forma', 'escritura']], say: [{ k: 'lei', tone: 'bad', t: 'Forma da cessão', x: 'A cessão do direito à sucessão aberta faz-se por escritura pública.', b: ['cc1793', 'cc166'] }] },
      { id: 'm-coerdeiros', when: ['and', '$legit', ['eq', '$ato', 'cessao_coerdeiros']], say: [
        { k: 'lei', t: 'Cessão gratuita aos coerdeiros', x: 'A cessão gratuita, pura e simples, da herança aos demais coerdeiros não importa aceitação.', b: ['cc1805'] },
        { k: 'doutrina', t: 'Equiparação à renúncia', x: 'A doutrina a trata como renúncia abdicativa, com a forma exigida para a renúncia. Se a cessão escolher só alguns coerdeiros ou for onerosa, volta a ser aceitação seguida de cessão.', b: ['cc1805', 'cc1806'] }] },
      { id: 'm-retrata', when: '$retrataOn', say: [{ k: 'lei', tone: 'bad', t: 'Irrevogabilidade', x: 'Aceitação e renúncia são irrevogáveis. O que se admite é a anulação por vício do consentimento, como o erro sobre a existência de outro herdeiro.', b: ['cc1812', 'stj-resp1622331', 'stj-resp1402675'] }] },
      { id: 'm-credores', when: ['and', '$credAtivo', ['eq', '$credores', 'prejudicados']], say: [{ k: 'lei', t: 'Credores do renunciante', x: 'Com autorização do juiz, os credores aceitam a herança em nome do renunciante, habilitando-se em trinta dias do conhecimento: último dia em {cred_last|date}. Pagas as dívidas, o remanescente vai aos demais herdeiros.', b: ['cc1813', 'cc132'] }, { k: 'lei', when: ['gt', '$cred_diasRjet', 0], t: 'Suspensão extraordinária de 2020', x: 'De 12/06 a 30/10/2020, a Lei 14.010/2020 impediu ou suspendeu os prazos de prescrição e também os de decadência. Os trinta dias da habilitação ganharam {cred_diasRjet|int} dias; sem a suspensão, terminariam em {cred_semRjet|date}.', b: ['l14010-3'] }] },
      { id: 'm-cred-trans', when: ['and', '$credAtivo', ['eq', '$ato', 'renuncia_favor']], say: [{ k: 'juris', t: 'Renúncia translativa e credores', x: 'O STJ aplica a proteção dos credores também à renúncia translativa: por ser gratuita, não se exige má-fé do beneficiado.', b: ['stj-resp1252353', 'cc1813'] }] },
      { id: 'm-execucao', when: ['and', '$credAtivo', ['eq', '$credores', 'execucao']], say: [{ k: 'juris', tone: 'warn', t: 'Fraude à execução', x: 'Renunciar depois de citado, tornando-se insolvente, é fraude à execução: a renúncia não é anulada, mas é ineficaz perante o exequente, e o reconhecimento pode ser feito nos próprios autos.', b: ['stj-resp1252353', 'cpc792'] }] },
      { id: 'm-dividas', when: '$aceitou', say: [{ k: 'lei', t: 'Dívidas do falecido', x: 'O herdeiro não responde por encargos superiores às forças da herança; cabe a ele provar o excesso, salvo se o inventário já o demonstrar.', b: ['cc1792'] }] },
      { id: 'm-ind-rol', when: ['and', '$indAtivo', ['not', '$causaLegal']], say: [{ k: 'juris', tone: 'warn', t: 'Rol taxativo', x: 'As causas de indignidade são as do art. 1.814, sem criação de novas hipóteses por analogia. Abandono ou maus-tratos podem fundamentar deserdação de descendente ou ascendente, por testamento, não indignidade.', b: ['cc1814', 'stj-resp1943848', 'cc1962'] }] },
      { id: 'm-ind-infracional', when: ['and', '$indAtivo', ['eq', '$causa', 'homicidio'], '$infracional'], say: [{ k: 'juris', t: 'Ato infracional análogo ao homicídio', x: 'O rol é taxativo, mas não exige leitura literal: o STJ exclui o herdeiro adolescente que matou os pais, porque o ato infracional análogo ao homicídio doloso realiza o núcleo da regra.', b: ['stj-resp1943848', 'cc1814'] }] },
      { id: 'm-ind-condenacao', when: ['and', '$indAtivo', '$causaLegal', '$condOn', ['eq', '$reabil', 'nenhuma']], say: [{ k: 'lei', t: 'Exclusão imediata', x: 'Nos casos do art. 1.814, o trânsito em julgado da sentença penal condenatória exclui de imediato o herdeiro, sem a sentença civil de exclusão.', b: ['cc1815a'] }] },
      { id: 'm-ind-acao', when: ['and', '$indAtivo', '$causaLegal', ['not', '$condOn'], ['eq', '$reabil', 'nenhuma']], say: [{ k: 'lei', t: 'Ação de exclusão', x: 'Sem condenação penal transitada, a exclusão é declarada por sentença. O direito de pedi-la extingue-se em quatro anos da abertura: último dia em {exc_last|date}.', b: ['cc1815', 'cc132'] }, { k: 'lei', when: ['gt', '$exc_diasRjet', 0], t: 'Suspensão extraordinária de 2020', x: 'De 12/06 a 30/10/2020, a Lei 14.010/2020 impediu ou suspendeu os prazos de prescrição e também os de decadência. O quadriênio para pedir a exclusão ganhou {exc_diasRjet|int} dias; sem a suspensão, terminaria em {exc_semRjet|date}.', b: ['l14010-3'] }] },
      { id: 'm-ind-mp', when: ['and', '$indAtivo', '$causaLegal', ['eq', '$acao', 'mp'], ['eq', '$reabil', 'nenhuma'], ['not', '$mpIlegitimo']], say: [{ k: 'lei', t: 'Legitimidade do Ministério Público', x: 'No homicídio doloso ou na tentativa, o Ministério Público tem legitimidade para demandar a exclusão.', b: ['cc1815'] }] },
      { id: 'm-ind-mp-nao', when: ['and', '$indAtivo', '$causaLegal', '$mpIlegitimo', ['eq', '$reabil', 'nenhuma']], say: [{ k: 'lei', tone: 'bad', t: 'Ministério Público sem legitimidade', x: 'A lei dá legitimidade ao Ministério Público só no caso de homicídio doloso ou tentativa (art. 1.814, I); nas demais causas, a ação cabe aos interessados.', b: ['cc1815'] }] },
      { id: 'm-ind-reabil', when: ['and', '$indAtivo', '$causaLegal', ['ne', '$reabil', 'nenhuma']], say: [{ k: 'lei', t: 'Perdão', x: 'Reabilitado expressamente em testamento ou ato autêntico, o indigno sucede. Sem reabilitação expressa, se o ofendido o contemplou em testamento conhecendo a causa, ele sucede só no limite da deixa.', b: ['cc1818'] }] },
      { id: 'm-ind-efeitos', when: ['and', '$indAtivo', '$excluido'], say: [{ k: 'lei', t: 'Efeitos da exclusão', x: 'São pessoais: os descendentes do excluído o representam, como se ele tivesse morrido antes. Ele não terá usufruto nem administração desses bens, deve restituir frutos, e as alienações onerosas a terceiros de boa-fé feitas antes da sentença permanecem.', b: ['cc1816', 'cc1817'] }] },
      { id: 'm-cessao', when: ['and', '$cessaoAtiva', ['eq', '$cessao', 'quota']], say: [{ k: 'lei', t: 'Cessão do quinhão', x: 'O direito à sucessão aberta e o quinhão do coerdeiro podem ser cedidos por escritura pública. A cessão não abrange o que depois acrescer ao herdeiro por substituição ou direito de acrescer.', b: ['cc1793'] }] },
      { id: 'm-cessao-forma', when: ['and', '$cessaoAtiva', ['eq', '$cessao', 'particular']], say: [{ k: 'lei', tone: 'bad', t: 'Forma da cessão', x: 'O direito à sucessão aberta é bem imóvel por determinação legal, e sua cessão exige escritura pública.', b: ['cc80', 'cc1793', 'cc166'] }] },
      { id: 'm-cessao-bem', when: ['and', '$cessaoAtiva', ['eq', '$cessao', 'bem']], say: [
        { k: 'lei', tone: 'warn', t: 'Bem determinado da herança', x: 'É ineficaz a cessão, pelo coerdeiro, de seu direito sobre bem da herança considerado singularmente; e é ineficaz dispor de bem do acervo, pendente a indivisibilidade, sem autorização do juiz.', b: ['cc1793'] },
        { k: 'juris', t: 'Validade com eficácia suspensa', x: 'Para o STJ, a cessão de bem singular por escritura pública, sem direito de incapazes, não é nula: fica com eficácia condicionada à atribuição do bem ao cedente na partilha e já transmite a posse.', b: ['stj-resp1809548'] }] },
      { id: 'm-pref', when: '$prefOn', say: [{ k: 'lei', tone: 'warn', t: 'Preferência dos coerdeiros', x: 'O coerdeiro não pode ceder a quota a estranho se outro coerdeiro a quiser, tanto por tanto. Quem não foi avisado pode haver a quota depositando o preço em cento e oitenta dias da transmissão: último dia em {pref_last|date}.', b: ['cc1794', 'cc1795'] }, { k: 'lei', when: ['gt', '$pref_diasRjet', 0], t: 'Suspensão extraordinária de 2020', x: 'De 12/06 a 30/10/2020, a Lei 14.010/2020 impediu ou suspendeu os prazos de prescrição e também os de decadência. Os cento e oitenta dias da preferência ganharam {pref_diasRjet|int} dias; sem a suspensão, terminariam em {pref_semRjet|date}.', b: ['l14010-3'] }] },
      { id: 'm-cessao-aceita', when: ['and', '$cessaoAtiva', ['in', '$ato', 'oficiosos', 'nada']], say: [{ k: 'doutrina', t: 'Cessão como aceitação', x: 'Ceder o quinhão é ato próprio de quem é herdeiro: a doutrina vê na cessão onerosa ou em favor de pessoa determinada uma aceitação tácita.', b: ['cc1805'] }] }
    ],
    results: [
      { id: 'legit', label: 'Legitimação para suceder', expr: '$legitTxt', type: 'kpi', cond: 'Pressupõe disposição testamentária que não preveja outro destino para os bens reservados.', condWhen: ['and', ['eq', '$sujeito', 'prole'], ['eq', '$via', 'testamentaria'], '$paiVivo', ['not', '$concebido']] },
      { id: 'ato', label: 'Aceitação ou renúncia', expr: '$atoTxt', type: 'kpi', cond: 'A natureza do ato depende da vontade apurada: renúncia em favor de pessoa certa é cessão.', condWhen: ['and', '$legit', ['in', '$ato', 'renuncia_favor', 'cessao_coerdeiros']] },
      { id: 'indig', label: 'Indignidade', expr: '$indTxt', type: 'kpi', hideWhen: ['not', '$indAtivo'], cond: 'Depende da prova da causa em juízo.', condWhen: ['and', '$indAtivo', '$excluido', ['not', '$condOn']] },
      { id: 'cred', label: 'Credores do renunciante', expr: '$credTxt', type: 'row', hideWhen: ['not', '$credAtivo'] },
      { id: 'retr', label: 'Voltar atrás', expr: ['lit', 'Inadmissível: o ato é irrevogável'], type: 'row', hideWhen: ['not', '$retrataOn'] },
      { id: 'cessao', label: 'Cessão de direitos hereditários', expr: '$cessaoTxt', type: 'row', hideWhen: ['not', '$cessaoAtiva'], cond: 'Leitura do STJ: a cessão vale e fica com eficácia suspensa até a partilha.', condWhen: ['and', '$cessaoAtiva', ['eq', '$cessao', 'bem']] },
      { id: 'ultCred', label: 'Último dia para o credor se habilitar', expr: '$cred_last', fmt: 'date', type: 'row', hideWhen: ['not', ['and', '$credAtivo', ['eq', '$credores', 'prejudicados']]] },
      { id: 'ultExc', label: 'Último dia para pedir a exclusão', expr: '$exc_last', fmt: 'date', type: 'row', hideWhen: ['not', ['and', '$indAtivo', '$causaLegal', ['not', '$condOn'], ['eq', '$reabil', 'nenhuma']]] },
      { id: 'ultPref', label: 'Último dia para o coerdeiro preferir', expr: '$pref_last', fmt: 'date', type: 'row', hideWhen: ['not', '$prefOn'] }
    ],
    key: ['legit', 'ato', 'indig'],
    predict: { result: 'ato', pergunta: 'Neste cenário, o que o ato do herdeiro produz?' },
    invariants: [
      { id: 'sem-legit', t: 'Sem legitimação, não há aceitação nem renúncia', when: ['not', '$legit'], expr: ['and', ['not', '$aceitou'], ['not', '$renunciou']] },
      { id: 'exclusivo', t: 'Aceitação e renúncia não coexistem', expr: ['not', ['and', '$aceitou', '$renunciou']] },
      { id: 'reabilitado', t: 'Reabilitado não é excluído', when: ['and', '$indAtivo', ['ne', '$reabil', 'nenhuma']], expr: ['not', '$excluido'] },
      { id: 'legitima-pj', t: 'Pessoa jurídica não herda por lei', when: ['and', ['in', '$sujeito', 'pj', 'fundacao', 'prole'], ['eq', '$via', 'legitima']], expr: ['not', '$legit'] }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      {
        id: 'tree', type: 'tree', title: 'Árvore da legitimação', guided: true,
        editor: { groups: [{ label: 'Chamamento, nascimento e concepção', vars: ['sujeito', 'via', 'nasceuVivo', 'paiVivo', 'concebido'] }] },
        summary: { title: 'Legitimação no cenário atual', results: ['legit'] },
        nodes: [
          { id: 'n0', label: 'Quem é chamado?', kind: 'q', ask: 'sujeito', text: 'Legitimam-se as pessoas nascidas ou já concebidas na abertura.', b: ['cc1798'] },
          { id: 'e-pessoa', label: 'Sucede', kind: 'end', text: 'Pessoa já nascida na abertura da sucessão.', b: ['cc1784', 'cc1798'] },
          { id: 'n1', label: 'Nasceu com vida?', kind: 'q', ask: 'nasceuVivo', text: 'O nascituro sucede sob a condição de nascer com vida.', b: ['cc2', 'cc1798'] },
          { id: 'e-nasc', label: 'Sucede desde a abertura', kind: 'end', text: 'Concebido na abertura e nascido com vida.', b: ['cc1784', 'cc1798'] },
          { id: 'e-morto', label: 'Não sucede', kind: 'end', text: 'Sem nascimento com vida, a transmissão não se verifica.', b: ['cc2'] },
          { id: 'n2', label: 'É chamado por testamento?', kind: 'q', ask: 'via', text: 'Prole eventual e pessoas jurídicas só sucedem por testamento.', b: ['cc1799'] },
          { id: 'e-lei', label: 'Não legitimado', kind: 'end', text: 'A sucessão legítima só chama pessoas nascidas ou concebidas.', b: ['cc1798'] },
          { id: 'n3', label: 'Pessoa jurídica ou prole eventual?', kind: 'q', ask: 'sujeito', text: 'Incisos II e III, ou inciso I, do art. 1.799.', b: ['cc1799'] },
          { id: 'e-pj', label: 'Sucede pelo testamento', kind: 'end', text: 'Pessoa jurídica existente ou fundação a criar.', b: ['cc1799'] },
          { id: 'n4', label: 'A pessoa indicada vivia na abertura?', kind: 'q', ask: 'paiVivo', text: 'O filho esperado deve ser de pessoa viva ao abrir-se a sucessão.', b: ['cc1799'] },
          { id: 'e-ind', label: 'Deixa sem efeito', kind: 'end', text: 'Não há legitimação para a prole de pessoa já morta.', b: ['cc1799'] },
          { id: 'n5', label: 'Concebido em até dois anos?', kind: 'q', ask: 'concebido', text: 'Conta-se da abertura da sucessão.', b: ['cc1800'] },
          { id: 'e-prole', label: 'Sucede com frutos', kind: 'end', text: 'Nascendo com vida, recebe a deixa com frutos desde a morte.', b: ['cc1800'] },
          { id: 'e-leg', label: 'Bens aos legítimos', kind: 'end', text: 'Salvo disposição em contrário do testador.', b: ['cc1800'] }
        ],
        edges: [
          { f: 'n0', t: 'e-pessoa', state: { sujeito: 'nascido' }, l: 'Nascida', w: ['eq', '$sujeito', 'nascido'] }, { f: 'n0', t: 'n1', state: { sujeito: 'nascituro' }, l: 'Nascituro', w: ['eq', '$sujeito', 'nascituro'] }, { f: 'n0', t: 'n2', state: { sujeito: 'prole' }, l: 'Outro', w: ['in', '$sujeito', 'prole', 'pj', 'fundacao'] },
          { f: 'n1', t: 'e-nasc', state: { nasceuVivo: true }, l: 'Sim', w: ['and', ['eq', '$sujeito', 'nascituro'], '$nasceuVivo'] }, { f: 'n1', t: 'e-morto', state: { nasceuVivo: false }, l: 'Não', w: ['and', ['eq', '$sujeito', 'nascituro'], ['not', '$nasceuVivo']] },
          { f: 'n2', t: 'e-lei', state: { via: 'legitima' }, l: 'Não', w: ['and', '$soTestamento', ['eq', '$via', 'legitima']] }, { f: 'n2', t: 'n3', state: { via: 'testamentaria' }, l: 'Sim', w: ['and', '$soTestamento', ['eq', '$via', 'testamentaria']] },
          { f: 'n3', t: 'e-pj', state: { sujeito: 'pj' }, l: 'Pessoa jurídica', w: ['and', ['in', '$sujeito', 'pj', 'fundacao'], ['eq', '$via', 'testamentaria']] }, { f: 'n3', t: 'n4', state: { sujeito: 'prole' }, l: 'Prole', w: ['and', ['eq', '$sujeito', 'prole'], ['eq', '$via', 'testamentaria']] },
          { f: 'n4', t: 'e-ind', state: { paiVivo: false }, l: 'Não', w: ['and', ['eq', '$sujeito', 'prole'], ['eq', '$via', 'testamentaria'], ['not', '$paiVivo']] }, { f: 'n4', t: 'n5', state: { paiVivo: true }, l: 'Sim', w: ['and', ['eq', '$sujeito', 'prole'], ['eq', '$via', 'testamentaria'], '$paiVivo'] },
          { f: 'n5', t: 'e-prole', state: { concebido: true }, l: 'Sim', w: ['and', ['eq', '$sujeito', 'prole'], ['eq', '$via', 'testamentaria'], '$paiVivo', '$concebido'] }, { f: 'n5', t: 'e-leg', state: { concebido: false }, l: 'Não', w: ['and', ['eq', '$sujeito', 'prole'], ['eq', '$via', 'testamentaria'], '$paiVivo', ['not', '$concebido']] }
        ]
      },
      {
        id: 'cmp', type: 'comparison', title: 'Aceitação, renúncia abdicativa e renúncia translativa',
        editor: { groups: [{ label: 'Ato do herdeiro e requisitos', vars: ['ato', 'forma', 'parcial', 'retrata', 'credores', 'ciencia', 'habilitacao'] }] },
        summary: { title: 'Efeito do ato no cenário atual', results: ['legit', 'ato', 'cred', 'ultCred', 'retr'] },
        items: [
          { id: 'ac', label: 'Aceitação', state: { ato: 'aceita_expressa' }, a: ['in', '$ato', 'aceita_expressa', 'aceita_tacita'] },
          { id: 'ab', label: 'Renúncia abdicativa', state: { ato: 'renuncia' }, a: ['eq', '$ato', 'renuncia'] },
          { id: 'tr', label: 'Renúncia translativa', state: { ato: 'renuncia_favor' }, a: ['eq', '$ato', 'renuncia_favor'] }
        ],
        rows: [
          { l: 'O que é', v: { ac: 'Confirma a transmissão ocorrida na abertura', ab: 'Recusa a herança, sem escolher beneficiário', tr: 'Aceita e transfere a herança a pessoa certa' }, b: ['cc1804', 'stj-resp1402675'] },
          { l: 'Forma', v: { ac: 'Declaração escrita ou atos próprios de herdeiro', ab: 'Instrumento público ou termo judicial', tr: 'Escritura pública de cessão' }, b: ['cc1805', 'cc1806', 'cc1793'] },
          { l: 'Para onde vai o quinhão', v: { ac: 'Fica com o herdeiro', ab: 'Acresce aos da mesma classe ou passa à seguinte', tr: 'Ao beneficiário escolhido' }, b: ['cc1810', 'cc1793'] },
          { l: 'Descendentes de quem recusou', v: { ac: 'Sem efeito sobre eles', ab: 'Não representam; herdam por direito próprio só em certos casos', tr: 'Sem efeito sobre eles' }, b: ['cc1811'] },
          { l: 'Voltar atrás', v: { ac: 'Irrevogável', ab: 'Irrevogável', tr: 'Irrevogável' }, b: ['cc1812'] },
          { l: 'Credores de quem praticou o ato', v: { ac: 'Satisfazem-se com o quinhão', ab: 'Aceitam em nome do renunciante, em trinta dias', tr: 'Mesma proteção, sem exigir má-fé do beneficiado' }, b: ['cc1813', 'stj-resp1252353'] }
        ]
      },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [credor(false), indigno(false), credor(true), indigno(true)] },
      { id: 'cases', type: 'microcase', title: 'Microcasos' }
    ],
    recall: [
      { id: 'q-legit', q: 'Quem foi chamado tem legitimação para suceder?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$legit', 'sim', 'nao'], expl: '{legitTxt}.', b: ['cc1798', 'cc1799', 'cc1800'] },
      { id: 'q-ato', q: 'O ato do herdeiro importa aceitação da herança?', when: '$legit', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$aceitou', 'sim', 'nao'], expl: '{atoTxt}.', b: ['cc1805', 'cc1806'] },
      { id: 'q-retrata', q: 'O herdeiro pode voltar atrás?', when: '$retrataOn', opts: O([['sim', 'Sim, enquanto não houver partilha'], ['nao', 'Não: aceitação e renúncia são irrevogáveis']]), correct: 'nao', expl: 'Aceitação e renúncia são irrevogáveis (art. 1.812).', b: ['cc1812'] },
      { id: 'q-indig', q: 'O herdeiro está excluído da sucessão?', when: '$indAtivo', opts: O([['sim', 'Sim, ou será, provada a causa'], ['nao', 'Não']]), correct: ['if', '$excluido', 'sim', 'nao'], expl: '{indTxt}.', b: ['cc1814', 'cc1815', 'cc1818'] },
      { id: 'q-indig-lei', leitura: 'lei', div: 'ger-ato-infracional', par: 'q-indig', when: '$indAtivo', q: 'Aos dezessete anos, Caio cometeu contra o pai ato infracional análogo ao homicídio doloso. Pela letra do art. 1.814, I, está excluído da sucessão?',
        opts: O([['sim', 'Sim, ou será, provada a causa'], ['nao', 'Não']]), correct: ['if', '$excluido', 'sim', 'nao'], expl: '{indTxt}: o inciso fala em homicídio doloso, e ato infracional não é crime.', b: ['cc1814'] }
    ],
    cases: [
      { id: 'c1', titulo: 'O filho que ainda não existe', partes: ['A testadora deixou um terreno ao filho que sua sobrinha viesse a ter. Quem é chamado: ', { v: 'sujeito' }, '. Título: ', { v: 'via' }, '. A sobrinha vivia na abertura: ', { v: 'paiVivo' }, '. O filho foi concebido em dois anos: ', { v: 'concebido' }, '. ', { t: '{legitTxt}.' }], pergunta: 'Que requisito, quando falta, devolve o terreno aos herdeiros legítimos?' },
      { id: 'c2', titulo: 'O irmão endividado', partes: ['Diante da herança do pai, Paulo ', { v: 'ato' }, ', por ', { v: 'forma' }, '. Situação dos credores: ', { v: 'credores' }, '. ', { t: '{atoTxt}.' }], pergunta: 'Compare a renúncia abdicativa com a renúncia em favor de um irmão.' },
      { id: 'c3', titulo: 'O herdeiro indigno', partes: ['Um dos filhos praticou: ', { v: 'causa' }, '. Condenação penal transitada: ', { v: 'condenacao' }, '. Ação de exclusão: ', { v: 'acao' }, '. Perdão: ', { v: 'reabil' }, '. ', { t: '{indTxt}.' }], pergunta: 'Quando a exclusão independe de ação civil?' }
    ],
    tests: [
      { n: 'Contraste G-1: ato infracional, pela letra não há exclusão', s: { indigno: true, infracional: true }, e: { causaLegal: true, excluido: true, indTxt: 'Excluído, se a causa for provada na ação' },
        lei: { causaLegal: false, excluido: false, indTxt: 'Não há exclusão: o ato não está no rol legal' } },
      { n: 'Contraste G-1: homicídio por imputável, as leituras coincidem', s: { indigno: true }, e: { causaLegal: true }, lei: { causaLegal: true, excluido: true } },
      { n: 'Contraste G-1: só o homicídio entra na leitura literal do ato infracional', s: { indigno: true, causa: 'calunia', infracional: true }, e: { causaLegal: true }, lei: { causaLegal: true } },
      { n: 'Padrão: pessoa nascida que age como herdeira aceita tacitamente', s: {}, e: { legit: true, aceitou: true, atoTxt: 'Aceitação tácita: transmissão definitiva' }, msgs: ['m-saisine', 'm-aceita', 'm-tacita', 'm-dividas'], nomsgs: ['m-renuncia', 'm-interpelacao'] },
      { n: 'Aceitação expressa', s: { ato: 'aceita_expressa' }, e: { aceitou: true }, msgs: ['m-aceita'], nomsgs: ['m-tacita'] },
      { n: 'Nascituro que nasce com vida sucede', s: { sujeito: 'nascituro' }, e: { legit: true }, msgs: ['m-nascituro'] },
      { n: 'Nascituro que não nasce com vida não sucede', s: { sujeito: 'nascituro', nasceuVivo: false }, e: { legit: false, legitTxt: 'Não sucede: não nasceu com vida', atoTxt: 'Prejudicado: sem legitimação para suceder' }, nomsgs: ['m-aceita', 'm-dividas'] },
      { n: 'Pessoa jurídica não herda por lei', s: { sujeito: 'pj' }, e: { legit: false, legitTxt: 'Não legitimado: só pode ser chamado por testamento' }, msgs: ['m-so-test'] },
      { n: 'Pessoa jurídica herda por testamento', s: { sujeito: 'pj', via: 'testamentaria' }, e: { legit: true }, msgs: ['m-pj'], nomsgs: ['m-so-test'] },
      { n: 'Fundação a criar por testamento', s: { sujeito: 'fundacao', via: 'testamentaria' }, e: { legit: true, legitTxt: 'Legitimado pelo testamento' } },
      { n: 'Prole eventual concebida em dois anos sucede com frutos', s: { sujeito: 'prole', via: 'testamentaria' }, e: { legit: true, legitTxt: 'Legitimado: recebe a deixa com frutos desde a morte' }, msgs: ['m-prole'] },
      { n: 'Prole eventual não concebida: bens aos legítimos', s: { sujeito: 'prole', via: 'testamentaria', concebido: false }, e: { legit: false, legitTxt: 'Não sucede: bens reservados vão aos herdeiros legítimos' }, msgs: ['m-prole'] },
      { n: 'Prole de pessoa já morta na abertura', s: { sujeito: 'prole', via: 'testamentaria', paiVivo: false }, e: { legit: false }, msgs: ['m-prole-morto'], nomsgs: ['m-prole'] },
      { n: 'Prole eventual na sucessão legítima', s: { sujeito: 'prole' }, e: { legit: false }, msgs: ['m-so-test'] },
      { n: 'Atos oficiosos não aceitam; interpelação', s: { ato: 'oficiosos' }, e: { aceitou: false, atoTxt: 'Não houve aceitação: atos oficiosos não aceitam' }, msgs: ['m-oficiosos', 'm-interpelacao'], nomsgs: ['m-dividas'] },
      { n: 'Sem manifestação', s: { ato: 'nada' }, e: { aceitou: false, renunciou: false }, msgs: ['m-interpelacao'], nomsgs: ['m-oficiosos'] },
      { n: 'Renúncia por escritura: válida', s: { ato: 'renuncia' }, e: { renunciou: true, aceitou: false, atoTxt: 'Renúncia válida: a transmissão tem-se por não verificada' }, msgs: ['m-renuncia'], nomsgs: ['m-dividas', 'm-forma-ren'] },
      { n: 'Renúncia por termo nos autos: válida', s: { ato: 'renuncia', forma: 'termo' }, e: { renunciou: true } },
      { n: 'Renúncia por documento particular: nula', s: { ato: 'renuncia', forma: 'particular' }, e: { renunciou: false, atoTxt: 'Renúncia inválida: falta instrumento público ou termo judicial' }, msgs: ['m-forma-ren'], nomsgs: ['m-renuncia'] },
      { n: 'Renúncia parcial: inadmissível', s: { ato: 'renuncia', parcial: true }, e: { renunciou: false, atoTxt: 'Inadmissível: não se aceita nem renuncia em parte, sob condição ou a termo' }, msgs: ['m-parcial'], nomsgs: ['m-forma-ren'] },
      { n: 'Aceitação sob condição: inadmissível', s: { parcial: true }, e: { aceitou: false }, msgs: ['m-parcial'], nomsgs: ['m-aceita'] },
      { n: 'Renúncia translativa por escritura: aceitação e cessão', s: { ato: 'renuncia_favor' }, e: { aceitou: true, renunciou: false, atoTxt: 'Renúncia translativa: aceitação seguida de cessão gratuita' }, msgs: ['m-translativa', 'm-dividas'], nomsgs: ['m-forma-trans'] },
      { n: 'Renúncia translativa por termo: falta escritura', s: { ato: 'renuncia_favor', forma: 'termo' }, e: { aceitou: false, atoTxt: 'Cessão inválida: exige escritura pública' }, msgs: ['m-forma-trans'] },
      { n: 'Cessão gratuita a todos os coerdeiros não aceita', s: { ato: 'cessao_coerdeiros' }, e: { aceitou: false, renunciou: false }, msgs: ['m-coerdeiros'] },
      { n: 'Aceitante quer voltar atrás: irrevogável', s: { retrata: true }, e: { retrataOn: true }, msgs: ['m-retrata'] },
      { n: 'Renunciante quer voltar atrás', s: { ato: 'renuncia', retrata: true }, e: { retrataOn: true } },
      { n: 'Credor habilitado em trinta dias', s: { ato: 'renuncia', credores: 'prejudicados', ciencia: '2025-05-02', habilitacao: '2025-06-01' }, e: { cred_last: '2025-06-01', cred_over: false, credTxt: 'Credores aceitam até o valor das dívidas' }, msgs: ['m-credores'] },
      { n: 'RJET: trinta dias da habilitação atravessam a suspensão', s: { ato: 'renuncia', credores: 'prejudicados', ciencia: '2020-06-01', habilitacao: '2020-11-19' }, e: { cred_semRjet: '2020-07-01', cred_diasRjet: 141, cred_last: '2020-11-19', cred_over: false }, msgs: ['m-credores'] },
      { n: 'RJET: habilitação no dia seguinte ao prazo ajustado', s: { ato: 'renuncia', credores: 'prejudicados', ciencia: '2020-06-01', habilitacao: '2020-11-20' }, e: { cred_over: true } },
      { n: 'Credor habilitado no 31º dia: tardio', s: { ato: 'renuncia', credores: 'prejudicados', ciencia: '2025-05-02', habilitacao: '2025-06-02' }, e: { cred_over: true, credTxt: 'Habilitação tardia: passou o prazo de trinta dias' } },
      { n: 'Renúncia em fraude à execução', s: { ato: 'renuncia', credores: 'execucao' }, e: { credTxt: 'Ineficaz perante o exequente (fraude à execução)' }, msgs: ['m-execucao'], nomsgs: ['m-credores'] },
      { n: 'Credores e renúncia translativa', s: { ato: 'renuncia_favor', credores: 'prejudicados' }, e: { credAtivo: true }, msgs: ['m-cred-trans', 'm-credores'] },
      { n: 'Renúncia nula não aciona a proteção dos credores', s: { ato: 'renuncia', forma: 'particular', credores: 'prejudicados' }, e: { credAtivo: false }, nomsgs: ['m-credores'] },
      { n: 'Indignidade: ação de coerdeiro a tempo', s: { indigno: true, dataObito: '2024-03-10', dataAcao: '2025-09-15' }, e: { excluido: true, indTxt: 'Excluído, se a causa for provada na ação', exc_last: '2028-03-10' }, msgs: ['m-ind-acao', 'm-ind-efeitos'] },
      { n: 'Indignidade: ação depois de quatro anos', s: { indigno: true, dataObito: '2021-03-10', dataAcao: '2025-03-11' }, e: { excluido: false, indTxt: 'Não excluído: ação proposta depois de quatro anos', exc_last: '2025-03-10', exc_diasRjet: 0 }, nomsgs: ['m-ind-efeitos'] },
      { n: 'RJET: óbito antes da pandemia acrescenta 141 dias ao quadriênio', s: { indigno: true, dataObito: '2020-03-10', dataAcao: '2024-03-11' }, e: { excluido: true, exc_semRjet: '2024-03-10', exc_diasRjet: 141, exc_last: '2024-07-29' }, msgs: ['m-ind-acao', 'm-ind-efeitos'] },
      { n: 'RJET: ação no dia seguinte ao quadriênio ajustado', s: { indigno: true, dataObito: '2020-03-10', dataAcao: '2024-07-30' }, e: { excluido: false, indTxt: 'Não excluído: ação proposta depois de quatro anos' }, nomsgs: ['m-ind-efeitos'] },
      { n: 'RJET: óbito durante a suspensão começa a contar em 31/10/2020', s: { indigno: true, dataObito: '2020-07-01', dataAcao: '2024-10-30' }, e: { excluido: true, exc_diasRjet: 121, exc_last: '2024-10-30' } },
      { n: 'RJET: óbito no último dia da suspensão não acrescenta dias', s: { indigno: true, dataObito: '2020-10-30', dataAcao: '2024-10-31' }, e: { excluido: false, exc_diasRjet: 0, exc_last: '2024-10-30' } },
      { n: 'RJET: prazo encerrado antes de 12/06/2020 não é reaberto', s: { indigno: true, dataObito: '2016-06-01', dataAcao: '2020-06-02' }, e: { excluido: false, exc_diasRjet: 0, exc_last: '2020-06-01' } },
      { n: 'Indignidade: último dia ainda vale', s: { indigno: true, dataObito: '2020-03-10', dataAcao: '2024-03-10' }, e: { excluido: true } },
      { n: 'Sem ação, ainda no prazo', s: { indigno: true, acao: 'nao' }, e: { excluido: false, indTxt: 'Ainda não excluído: depende de sentença' } },
      { n: 'Sem ação, prazo esgotado', s: { indigno: true, acao: 'nao', dataObito: '2020-01-10' }, e: { indTxt: 'Não excluído: o direito de pedir a exclusão se extinguiu' } },
      { n: 'Condenação penal transitada exclui de imediato (art. 1.815-A)', s: { indigno: true, condenacao: true, acao: 'nao', dataObito: '2018-01-10' }, e: { excluido: true, indTxt: 'Excluído de imediato pela condenação penal transitada' }, msgs: ['m-ind-condenacao', 'm-ind-efeitos'], nomsgs: ['m-ind-acao'] },
      { n: 'MP legitimado no homicídio', s: { indigno: true, acao: 'mp' }, e: { mpIlegitimo: false, excluido: true }, msgs: ['m-ind-mp'] },
      { n: 'MP ilegítimo na calúnia', s: { indigno: true, causa: 'calunia', acao: 'mp' }, e: { mpIlegitimo: true, excluido: false, indTxt: 'Ação inadmissível: o MP só age no homicídio' }, msgs: ['m-ind-mp-nao'], nomsgs: ['m-ind-mp'] },
      { n: 'Causa fora do rol', s: { indigno: true, causa: 'outra' }, e: { causaLegal: false, excluido: false, indTxt: 'Não há exclusão: o ato não está no rol legal' }, msgs: ['m-ind-rol'], nomsgs: ['m-ind-acao'] },
      { n: 'Ato infracional análogo ao homicídio (REsp 1.943.848)', s: { indigno: true, infracional: true, condenacao: true }, e: { condOn: false, excluido: true }, msgs: ['m-ind-infracional', 'm-ind-acao'], nomsgs: ['m-ind-condenacao'] },
      { n: 'Reabilitação expressa', s: { indigno: true, reabil: 'expressa', condenacao: true }, e: { excluido: false, indTxt: 'Reabilitado: sucede por inteiro' }, msgs: ['m-ind-reabil'], nomsgs: ['m-ind-condenacao'] },
      { n: 'Perdão tácito pelo testamento', s: { indigno: true, reabil: 'testamento' }, e: { indTxt: 'Sucede só no limite da deixa testamentária' } },
      { n: 'Cessão do quinhão a estranho sem aviso: preferência', s: { cessao: 'quota', dataCessao: '2026-08-01', referencia: '2026-12-11' }, e: { prefOn: true, pref_last: '2027-01-28', cessaoTxt: 'Válida, sujeita à preferência dos coerdeiros' }, msgs: ['m-cessao', 'm-pref'] },
      { n: 'RJET: preferência de cento e oitenta dias atravessa a suspensão', s: { cessao: 'quota', dataObito: '2019-11-10', dataCessao: '2020-05-01', referencia: '2021-03-18' }, e: { pref_semRjet: '2020-10-28', pref_diasRjet: 141, pref_last: '2021-03-18', pref_over: false }, msgs: ['m-pref'] },
      { n: 'Cessão com coerdeiros avisados', s: { cessao: 'quota', avisados: true }, e: { prefOn: false, cessaoTxt: 'Válida: cessão do quinhão por escritura pública' }, nomsgs: ['m-pref'] },
      { n: 'Cessão a coerdeiro', s: { cessao: 'quota', estranho: false }, e: { prefOn: false } },
      { n: 'Cessão por documento particular', s: { cessao: 'particular' }, e: { cessaoTxt: 'Inválida: a cessão exige escritura pública' }, msgs: ['m-cessao-forma'] },
      { n: 'Cessão de bem singular (REsp 1.809.548)', s: { cessao: 'bem' }, e: { cessaoTxt: 'Ineficaz perante os coerdeiros até a partilha' }, msgs: ['m-cessao-bem'] },
      { n: 'Cessão sem aceitação anterior', s: { cessao: 'quota', ato: 'nada' }, msgs: ['m-cessao-aceita'] },
      { n: 'Renunciante não cede', s: { cessao: 'quota', ato: 'renuncia' }, e: { cessaoAtiva: false }, nomsgs: ['m-cessao'] }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
