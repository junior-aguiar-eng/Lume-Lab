/* Microecossistema: Prescrição da pretensão punitiva (Direito Penal). Relógio penal e linha do tempo com marcos arrastáveis. */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  var posDen = ['in', '$fase', 'instrucao', 'sentenca', 'acordao'];
  var posSen = ['in', '$fase', 'sentenca', 'acordao'];
  var desfechoPrescricao = {
    label: 'O juízo deve reconhecer a prescrição da pretensão punitiva na data examinada?',
    correct: ['if', '$prescrita', 'extinta', 'prossegue'],
    options: O([['extinta', 'Reconhecer a extinção da punibilidade.'], ['prossegue', 'Afastar a prescrição arguida.']])
  };

  function parecer(idade) {
    return {
      id: 'parecer-idade-' + idade, title: 'A certidão no inquérito',
      state: { fase: 'inquerito', dataFato: '2019-02-12', referencia: '2026-04-15', penaAbstrata: 6, menor21: idade < 21 },
      facts: 'O inquérito apura um crime patrimonial instantâneo, consumado em {dataFato|date}, com pena máxima de seis anos. Em {referencia|date}, a denúncia ainda não havia sido oferecida. Não houve causa de suspensão ou interrupção. A folha de antecedentes registra reincidência, e a certidão de nascimento comprova que Júlio tinha ' + idade + ' anos completos no dia do fato. A defesa estima em dois anos a pena de eventual condenação.',
      outcome: desfechoPrescricao, question: 'Qual critério de contagem o promotor deve adotar no parecer?',
      correct: ['if', '$metade', 'seis', 'doze'],
      options: [
        { v: 'concreta', l: 'Quatro anos, calculados sobre a pena de dois anos que a defesa projeta para a sentença.', feedback: 'Antes da condenação, a pena projetada não serve à prescrição. A Súmula 438 do STJ afasta a prescrição pela pena hipotética.' },
        { v: 'seis', l: 'Seis anos, pela redução etária aplicada ao prazo correspondente ao máximo legal.', feedback: 'A redução depende de idade inferior a 21 anos ao tempo do crime. É a certidão relativa a essa data que decide sua incidência.' },
        { v: 'reincidencia', l: 'O prazo ordinário da tabela deve aumentar um terço em razão da reincidência documentada.', feedback: 'Segundo a Súmula 220 do STJ, a reincidência não aumenta o prazo da prescrição da pretensão punitiva.' },
        { v: 'doze', l: 'Doze anos, pela pena máxima em abstrato, pois a certidão não autoriza a redução etária.', feedback: 'Esse é o prazo da tabela antes de eventual redução. Para quem tinha menos de 21 anos no dia do crime, o art. 115 determina a metade.' }
      ],
      issue: 'A idade certificada altera o prazo da pretensão punitiva antes da denúncia?',
      rule: 'O máximo superior a quatro e até oito anos conduz a doze anos (CP, art. 109, III). Para este delito patrimonial, o prazo cai pela metade se o agente era menor de 21 anos ao tempo do fato (art. 115). Conta-se o dia da consumação no prazo (arts. 10 e 111, I). A ressalva acrescida pela Lei 15.160/2025 é mais gravosa e só alcança fatos praticados a partir de sua entrada em vigor. Além disso, limita-se aos crimes que envolvam violência sexual contra a mulher.',
      explanation: 'Entre {dataFato|date} e {referencia|date} passaram mais de sete anos. A idade certificada era de ' + idade + ' anos. O último dia calculado para esse intervalo é {limite|date}.',
      conclusion: idade < 21 ? 'O prazo de seis anos já se esgotou. Cabe reconhecer a extinção da punibilidade pela prescrição (CP, art. 107, IV).' : 'O prazo de doze anos ainda corria. A investigação pode prosseguir quanto a essa imputação.',
      basis: ['cp10', 'cp107', 'cp109', 'cp111', 'cp115', 'lei15160', 'stj-sum220', 'stj-sum438']
    };
  }

  function apelacao(pena) {
    return {
      id: 'apelacao-pena-' + pena, title: 'A preliminar nas razões de apelação',
      state: { fase: 'sentenca', dataFato: '2018-04-10', dataDenuncia: '2019-05-10', dataSentenca: '2025-06-10', referencia: '2026-01-15', transitoAcusacao: true, penaAbstrata: 6, penaConcreta: pena },
      facts: 'Marta, com 38 anos, apelou de sentença por crime patrimonial consumado em {dataFato|date}. O máximo cominado é de seis anos. A denúncia foi recebida em {dataDenuncia|date}, e a sentença condenatória foi publicada em {dataSentenca|date}, fixando pena de ' + pena + ' anos. A acusação foi intimada e deixou o prazo recursal transcorrer. Em {referencia|date}, só a apelação defensiva aguarda julgamento. Além dos marcos narrados, não houve causa suspensiva, interruptiva ou de redução. A defesa suscita prescrição retroativa.',
      outcome: desfechoPrescricao, question: 'Qual comparação decide a preliminar entre o recebimento da denúncia e a publicação da sentença?',
      correct: ['if', ['eq', '$termoCon', 4], 'quatro', 'oito'],
      options: [
        { v: 'oito', l: 'Confrontar o intervalo com oito anos, faixa legal para pena aplicada superior a dois e não excedente a quatro anos.', feedback: 'A fronteira inferior dessa faixa é aberta. Uma pena concreta de exatamente dois anos pertence ao art. 109, V.' },
        { v: 'doze', l: 'Confrontar o intervalo com doze anos, pois a apelação defensiva mantém a pena máxima em abstrato como parâmetro.', feedback: 'O trânsito para a acusação já permite usar a pena aplicada. O recurso exclusivo da defesa não mantém a régua em abstrato.' },
        { v: 'quatro', l: 'Confrontar o intervalo com quatro anos, faixa legal para pena aplicada de um a dois anos, inclusive.', feedback: 'A faixa do art. 109, V, termina em dois anos. Uma condenação a três anos remete ao inciso IV.' },
        { v: 'soma', l: 'Somar os períodos anteriores e posteriores ao recebimento da denúncia, aplicando ao total a tabela pela pena concreta.', feedback: 'O recebimento da denúncia é marco interruptivo. Para estes fatos, a retroativa não pode ter termo inicial anterior à denúncia.' }
      ],
      issue: 'Qual pena regula a prescrição retroativa após o trânsito em julgado para a acusação?',
      rule: 'Com o trânsito para a acusação, aplica-se a pena concretamente fixada (CP, art. 110, § 1º). Para o fato de 2018, já vigorava a redação da Lei 12.234/2010, que veda termo inicial anterior à denúncia ou queixa. O recebimento da denúncia e a publicação da sentença condenatória são marcos interruptivos (art. 117, I e IV). O prazo é de quatro anos para pena de um a dois anos e de oito para pena superior a dois e até quatro anos (art. 109, IV e V).',
      explanation: 'Do recebimento em {dataDenuncia|date} à publicação em {dataSentenca|date} passaram seis anos e um mês. Com pena concreta de ' + pena + ' anos, o prazo aplicável a esse intervalo é de {termoCon} anos.',
      conclusion: pena === 2 ? 'Quando a sentença foi publicada, os quatro anos já tinham decorrido. A publicação não reabre prazo consumado. O tribunal deve acolher a preliminar e declarar extinta a punibilidade (CP, art. 107, IV).' : 'O intervalo é inferior a oito anos. O tribunal deve afastar a preliminar e prosseguir no exame da apelação.',
      basis: ['cp107', 'cp109', 'cp110', 'cp117', 'lei12234']
    };
  }

  L.registry.register({
    id: 'penal.prescricao', area: 'penal', titulo: 'Prescrição da pretensão punitiva',
    pergunta: 'A pretensão punitiva já prescreveu?',
    assuntos: ['penas', 'prazos'], termos: ['prescrição penal', 'PPP'],
    sub: 'Em abstrato, retroativa e intercorrente na mesma linha do tempo',
    oque: 'Escolha a fase do processo e a pena. Arraste fato, denúncia e sentença na linha do tempo e veja qual intervalo prescreve primeiro. Ative o trânsito em julgado para a acusação e a pena concreta passa a ser a régua.',
    vars: [
      { id: 'fase', label: 'Fase do processo', type: 'select', def: 'sentenca', options: O([['inquerito', 'Inquérito, sem denúncia recebida'], ['instrucao', 'Ação penal, sem sentença'], ['sentenca', 'Sentença condenatória publicada'], ['acordao', 'Acórdão condenatório em apelação']]) },
      { id: 'penaAbstrata', label: 'Pena máxima em abstrato (anos)', type: 'num', def: 6, min: 0.5, max: 30, step: 0.5, probe: [1, 2, 4, 8, 12, 16] },
      { id: 'menor21', label: 'Menor de 21 anos ao tempo do crime', type: 'bool', def: false },
      { id: 'maior70', label: 'Maior de 70 anos na data da sentença', type: 'bool', def: false, showWhen: posSen },
      { id: 'violSexMulher', label: 'Crime envolve violência sexual contra a mulher', type: 'bool', def: false, showWhen: ['or', '$menor21', '$maior70'], help: 'Desde a Lei 15.160/2025, a redução etária não se aplica a esses crimes.' },
      { id: 'dataFato', label: 'Data do fato (consumação)', type: 'date', def: '2016-03-10', probe: ['2016-03-10', '2025-08-01'] },
      { id: 'dataDenuncia', label: 'Recebimento da denúncia', type: 'date', def: '2018-05-15', probe: ['2018-05-15', '2015-01-01'], showWhen: posDen },
      { id: 'dataSentenca', label: 'Publicação da sentença condenatória', type: 'date', def: '2021-09-20', showWhen: posSen },
      { id: 'dataAcordao', label: 'Acórdão condenatório', type: 'date', def: '2024-02-05', showWhen: ['eq', '$fase', 'acordao'] },
      { id: 'transitoAcusacao', label: 'Trânsito em julgado para a acusação', type: 'bool', def: false, showWhen: posSen },
      { id: 'penaConcreta', label: 'Pena aplicada na sentença (anos)', type: 'num', def: 2, min: 0.5, max: 30, step: 0.5, probe: [1, 2, 4], showWhen: ['and', posSen, '$transitoAcusacao'] },
      { id: 'suspensao', label: 'Suspensão do processo (réu citado por edital)', type: 'bool', def: false, showWhen: posDen },
      { id: 'suspIni', label: 'Início da suspensão', type: 'date', def: '2019-01-10', showWhen: '$suspensao' },
      { id: 'suspAberta', label: 'Suspensão em curso', type: 'bool', def: true, showWhen: '$suspensao' },
      { id: 'suspFim', label: 'Fim da suspensão', type: 'date', def: '2020-01-10', showWhen: ['and', '$suspensao', ['not', '$suspAberta']] },
      { id: 'referencia', label: 'Data de referência (hoje)', type: 'date', def: '2026-12-10' }
    ],
    rules: [
      { id: 'base', set: {
        concretaOk: ['or', ['not', '$transitoAcusacao'], ['le', '$penaConcreta', '$penaAbstrata']],
        /* Lei 15.160/2025 (DOU 4/7/2025, vigência na publicação): veda a redução do art. 115 se o crime envolver violência sexual contra a mulher.
           Norma penal material mais gravosa: só alcança fatos praticados a partir da vigência (CF, art. 5º, XL). */
        fatoPos15160: ['ge', '$dataFato', '2025-07-04'],
        reducaoVedada: ['and', '$violSexMulher', ['ge', '$dataFato', '2025-07-04']]
      } },
      { id: 'relogio', call: 'prescPenal' },
      { id: 'm-inconc', when: ['not', '$concretaOk'], say: [{ k: 'simpl', tone: 'alert', t: 'Pena aplicada acima do máximo em abstrato', x: 'A pena concreta não pode exceder o máximo cominado ao crime. O cenário é inconsistente, e o prazo pela pena concreta não tem sentido jurídico.', b: ['cp109', 'cp110'] }] },
      { id: 'm-termo', say: [{ k: 'lei', t: 'Prazo em abstrato', x: 'A prescrição antes do trânsito em julgado regula-se pelo máximo da pena cominada, pela tabela do art. 109. Prazo aplicável: {termoTxt}. Termo inicial no dia da consumação.', b: ['cp109', 'cp111'] }] },
      { id: 'm-metade', when: '$metade', say: [{ k: 'lei', t: 'Prazos reduzidos pela metade', x: 'Menor de 21 anos ao tempo do crime, ou maior de 70 na data da sentença: os prazos caem pela metade.', b: ['cp115'] }] },
      { id: 'm-15160', when: ['and', '$etaria', '$reducaoVedada'], say: [{ k: 'excecao', tone: 'alert', t: 'Redução etária vedada', x: 'O crime envolve violência sexual contra a mulher e foi praticado depois de 4/7/2025. Desde a Lei 15.160/2025, a redução pela metade não se aplica: o prazo segue inteiro.', b: ['cp115', 'lei15160'] }] },
      { id: 'm-15160-irr', when: ['and', '$etaria', '$violSexMulher', ['not', '$fatoPos15160']], say: [{ k: 'lei', tone: 'warn', t: 'Vedação não retroage', x: 'O fato é anterior à Lei 15.160/2025. A vedação é norma penal mais gravosa e não alcança fatos anteriores à sua vigência: a redução pela metade continua a valer.', b: ['cf5-xl', 'lei15160'] }, { k: 'simpl', t: 'Data de corte do modelo', x: 'O laboratório usa 4/7/2025, data de publicação e de vigência da lei, e compara com a data informada do fato. Crimes permanentes ou continuados que atravessem essa data exigem exame próprio.' }] },
      { id: 'm-inter', when: posDen, say: [{ k: 'lei', t: 'Marcos interruptivos', x: 'O recebimento da denúncia e a publicação da sentença condenatória recorrível interrompem a prescrição, e o prazo volta a correr por inteiro.', b: ['cp117'] }] },
      { id: 'm-conc', when: '$usaConcreta', say: [{ k: 'lei', t: 'Pena concreta como régua', x: 'Com trânsito em julgado para a acusação, a prescrição regula-se pela pena aplicada ({termoCon} anos de prazo). Retroage, mas nunca antes do recebimento da denúncia.', b: ['cp110', 'lei12234'] }, { k: 'excecao', t: 'Intercorrente', x: 'O mesmo prazo corre entre a sentença e o trânsito em julgado definitivo. Nesta linha, a última barra mostra esse intervalo.', b: ['cp110'] }] },
      { id: 'm-acordao', when: ['eq', '$fase', 'acordao'], say: [{ k: 'juris', t: 'Acórdão condenatório', x: 'O acórdão que condena, ainda que confirme a sentença, interrompe a prescrição. O mesmo vale quando reforma absolvição.', b: ['stf-hc176473', 'cp117'] }, { k: 'juris', tone: 'warn', ed: true, t: 'Julgado em verificação', x: 'A leitura de que o acórdão confirmatório interrompe foi conferida em fonte pública, não em editor.', b: ['stf-hc176473'] }] },
      { id: 'm-virtual', when: ['not', posSen], say: [{ k: 'juris', t: 'Sem prescrição virtual', x: 'Antes da sentença não se admite prescrição pela pena que supostamente seria aplicada. A régua é o máximo em abstrato.', b: ['stj-sum438'] }] },
      { id: 'm-susp', when: '$suspensao', say: [{ k: 'lei', t: 'Suspensão do processo e da prescrição', x: 'Réu citado por edital que não comparece nem constitui advogado: processo e prescrição ficam suspensos. Dias pausados: {pausa|int}.', b: ['cpp366'] }, { k: 'juris', t: 'Limite da suspensão', x: 'A suspensão da prescrição não é indefinida: não pode exceder o prazo do máximo da pena em abstrato.', b: ['stj-sum415'] }] },
      { id: 'm-reinc', say: [{ k: 'juris', tone: 'warn', t: 'Reincidência', x: 'A reincidência não altera o prazo da pretensão punitiva. Só aumenta em um terço o prazo da pretensão executória.', b: ['stj-sum220'] }] },
      { id: 'm-prescrita', when: '$prescrita', say: [{ k: 'lei', tone: 'alert', t: 'Prescrição consumada', x: 'Primeiro intervalo vencido: {segPrescrita}. A prescrição extingue a punibilidade, e os intervalos seguintes perdem relevância.', b: ['cp107'] }] },
      { id: 'm-ordem', when: ['not', '$ordemOk'], say: [{ k: 'simpl', tone: 'alert', t: 'Datas fora de ordem', x: 'Há um marco anterior ao que deveria precedê-lo. O resultado abaixo não tem sentido jurídico até que a ordem fato, denúncia, sentença e acórdão seja restabelecida.', b: [] }] }
    ],
    results: [
      { id: 'situ', label: 'Situação', expr: ['if', '$prescrita', 'Prescrita', 'Não prescrita'], type: 'kpi' },
      { id: 'prazo', label: 'Prazo do último intervalo', expr: '$termoTxt', type: 'kpi' },
      { id: 'limite', label: 'Último dia do último intervalo', expr: '$limite', fmt: 'date', type: 'kpi' },
      { id: 'pausa', label: 'Dias de suspensão', expr: '$pausa', fmt: 'int', type: 'row', hideWhen: ['not', '$suspensao'] },
      { id: 'seg', label: 'Intervalo que prescreveu', expr: '$segPrescrita', type: 'row', hideWhen: ['not', '$prescrita'] }
    ],
    key: ['situ', 'prazo', 'limite'],
    predict: { result: 'situ', pergunta: 'Neste cenário, a pretensão punitiva está prescrita?' },
    invariants: [
      { id: 'prescrita-sem-ordem', t: 'Com as datas em ordem, a pena concreta nunca amplia o prazo além do abstrato', when: ['and', '$usaConcreta', '$ordemOk', '$concretaOk'], expr: ['le', '$termoCon', '$termoAbs'] },
      { id: 'metade', t: 'Com redução pela metade o prazo abstrato nunca passa de dez anos', when: '$metade', expr: ['le', '$termoAbs', 10] },
      { id: 'vedacao', t: 'Redução vedada pela Lei 15.160/2025 nunca convive com prazo pela metade', when: '$reducaoVedada', expr: ['not', '$metade'] }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      { id: 'tl', type: 'timeline', title: 'Linha do tempo', bars: 'tlBars', marks: 'tlMarks' },
      { id: 'comb', type: 'combiner', title: 'Pena em abstrato × fase', rows: { var: 'fase' }, cols: { var: 'penaAbstrata', vals: [1, 2, 4, 8, 12, 16] }, cell: { expr: ['if', '$prescrita', 'Prescrita', 'Corre'] }, note: 'Datas e demais variáveis nos valores atuais. Mude as datas e veja a grade se deslocar.' },
      {
        id: 'cmp', type: 'comparison', title: 'Espécies de prescrição da pretensão punitiva', items: [
          { id: 'abstrata', label: 'Em abstrato', a: ['not', '$usaConcreta'] }, { id: 'retroativa', label: 'Retroativa', a: '$usaConcreta' }, { id: 'intercorrente', label: 'Intercorrente', a: '$usaConcreta' }
        ],
        rows: [
          { l: 'Régua', v: { abstrata: 'Máximo da pena cominada', retroativa: 'Pena aplicada na sentença', intercorrente: 'Pena aplicada na sentença' }, b: ['cp109', 'cp110'] },
          { l: 'Pressuposto', v: { abstrata: 'Nenhum além do decurso do prazo', retroativa: 'Trânsito em julgado para a acusação', intercorrente: 'Trânsito em julgado para a acusação' }, b: ['cp110'] },
          { l: 'Intervalo', v: { abstrata: 'Qualquer um antes da sentença', retroativa: 'Entre a denúncia e a sentença; não retroage a fase anterior', intercorrente: 'Da sentença ao trânsito em julgado definitivo' }, b: ['cp110', 'lei12234'] },
          { l: 'Variante rejeitada', v: { abstrata: 'Prescrição virtual, pela pena hipotética', retroativa: 'Retroação ao período anterior à denúncia, abolida em 2010', intercorrente: 'Não há' }, b: ['stj-sum438', 'lei12234'] }
        ]
      },
      {
        id: 'map', type: 'map', title: 'Mapa de correlação normativa',
        cols: [{ id: 'cf', label: 'Constituição' }, { id: 'mat', label: 'Código Penal' }, { id: 'proc', label: 'Processo penal' }, { id: 'esp', label: 'Leis alteradoras' }, { id: 'jur', label: 'Jurisprudência' }],
        items: [
          { id: 'cf1', col: 'cf', label: 'Irretroatividade da lei penal mais gravosa (art. 5º, XL)', b: 'cf5-xl', a: ['and', '$etaria', '$violSexMulher', ['not', '$fatoPos15160']] },
          { id: 'm1', col: 'mat', label: 'Extinção da punibilidade (art. 107, IV)', b: 'cp107', a: '$prescrita' },
          { id: 'm2', col: 'mat', label: 'Prazos pelo máximo da pena (art. 109)', b: 'cp109', a: true },
          { id: 'm3', col: 'mat', label: 'Pena aplicada como régua (art. 110, §1º)', b: 'cp110', a: '$usaConcreta' },
          { id: 'm4', col: 'mat', label: 'Termo inicial (art. 111)', b: 'cp111', a: true },
          { id: 'm5', col: 'mat', label: 'Redução pela metade (art. 115)', b: 'cp115', a: '$etaria' },
          { id: 'm6', col: 'mat', label: 'Causas interruptivas (art. 117)', b: 'cp117', a: posDen },
          { id: 'p1', col: 'proc', label: 'Suspensão do réu citado por edital (CPP, art. 366)', b: 'cpp366', a: '$suspensao' },
          { id: 'e1', col: 'esp', label: 'Lei 12.234/2010', b: 'lei12234', a: '$usaConcreta' },
          { id: 'e2', col: 'esp', label: 'Lei 15.160/2025', b: 'lei15160', a: ['and', '$etaria', '$violSexMulher'] },
          { id: 'j1', col: 'jur', label: 'HC 176.473: acórdão confirmatório interrompe', b: 'stf-hc176473', a: ['eq', '$fase', 'acordao'] },
          { id: 'j2', col: 'jur', label: 'Súmula 415: duração da suspensão', b: 'stj-sum415', a: '$suspensao' },
          { id: 'j3', col: 'jur', label: 'Súmula 438: sem prescrição virtual', b: 'stj-sum438', a: ['not', posSen] },
          { id: 'j4', col: 'jur', label: 'Súmula 220: reincidência', b: 'stj-sum220' }
        ],
        edges: [
          { f: 'm2', t: 'm3', k: 'remete' }, { f: 'm3', t: 'm2', k: 'remete' },
          { f: 'e1', t: 'm2', k: 'altera' }, { f: 'e1', t: 'm3', k: 'altera' }, { f: 'e2', t: 'm5', k: 'altera' },
          { f: 'cf1', t: 'e2', k: 'limita' }, { f: 'cf1', t: 'e1', k: 'limita' },
          { f: 'j1', t: 'm6', k: 'interpreta' }, { f: 'j2', t: 'p1', k: 'interpreta' }, { f: 'j3', t: 'm1', k: 'interpreta' }, { f: 'j4', t: 'm3', k: 'interpreta' }
        ]
      },
      { id: 'linha', type: 'linha-normativa', title: 'Evolução normativa', marcos: { fato: 'Data do fato (consumação)', julgamento: 'Exame da prescrição' } },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [parecer(20), apelacao(3), parecer(21), apelacao(2)] }
    ],
    recall: [
      { id: 'q-sit', q: 'Nesta linha do tempo, a pretensão punitiva já prescreveu?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$prescrita', 'sim', 'nao'], expl: 'Último dia do último intervalo: {limite|date}. Referência: {referencia|date}.', b: ['cp109'] },
      { id: 'q-con', q: 'Pode a pena concreta retroagir a um período anterior ao recebimento da denúncia?', when: '$usaConcreta', opts: O([['nao', 'Não'], ['sim', 'Sim']]), correct: 'nao', expl: 'A Lei 12.234/2010 vedou a retroação a data anterior à denúncia ou queixa.', b: ['lei12234', 'cp110'] },
      { id: 'q-acd', q: 'O acórdão que confirma a condenação interrompe a prescrição?', when: ['eq', '$fase', 'acordao'], opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: 'sim', expl: 'Conforme o HC 176.473/RR (STF), ainda que apenas confirme a sentença.', b: ['stf-hc176473'] }
    ],
    cases: [{ id: 'c1', titulo: 'Do fato à sentença', partes: ['Crime com pena máxima de ', { v: 'penaAbstrata' }, ' anos, praticado em ', { v: 'dataFato' }, '. ', { t: 'Prazo: {termoTxt}. Último dia do último intervalo: {limite|date}.' }], pergunta: 'Ative o trânsito em julgado para a acusação e reduza a pena concreta até a prescrição aparecer.' }],
    tests: [
      { n: 'Art. 109: pena máxima de 12 anos → 16 anos', s: { fase: 'instrucao', penaAbstrata: 12, dataFato: '2010-01-01', dataDenuncia: '2011-01-01' }, e: { termoAbs: 16, limite: '2026-12-31' } },
      { n: 'Art. 109: pena máxima de 1 ano → 4 anos', s: { fase: 'instrucao', penaAbstrata: 1, dataFato: '2010-01-01', dataDenuncia: '2011-01-01' }, e: { termoAbs: 4, prescrita: true } },
      { n: 'Pena concreta igual ao máximo é coerente', s: { fase: 'sentenca', transitoAcusacao: true, penaConcreta: 6, penaAbstrata: 6 }, e: { concretaOk: true, termoCon: 12 }, nomsgs: ['m-inconc'] },
      { n: 'Lei 15.160/2025: fato posterior, violência sexual contra a mulher, sem redução', s: { fase: 'instrucao', menor21: true, violSexMulher: true, dataFato: '2025-08-01', dataDenuncia: '2025-10-01', penaAbstrata: 10 }, e: { etaria: true, reducaoVedada: true, metade: false, termoAbs: 16 }, msgs: ['m-15160'], nomsgs: ['m-metade'] },
      { n: 'Lei 15.160/2025 não retroage: fato anterior mantém a metade', s: { fase: 'instrucao', menor21: true, violSexMulher: true, dataFato: '2025-07-03', dataDenuncia: '2025-10-01', penaAbstrata: 10 }, e: { reducaoVedada: false, metade: true, termoAbs: 8 }, msgs: ['m-15160-irr', 'm-metade'] },
      { n: 'Vigência no dia da publicação (4/7/2025)', s: { fase: 'instrucao', menor21: true, violSexMulher: true, dataFato: '2025-07-04', dataDenuncia: '2025-10-01', penaAbstrata: 10 }, e: { reducaoVedada: true, metade: false, fatoPos15160: true }, msgs: ['m-15160'], nomsgs: ['m-15160-irr'] },
      { n: 'Sem violência sexual contra a mulher, redução etária normal', s: { fase: 'instrucao', menor21: true, dataFato: '2025-08-01', dataDenuncia: '2025-10-01', penaAbstrata: 10 }, e: { metade: true, termoAbs: 8 }, nomsgs: ['m-15160', 'm-15160-irr'] },
      { n: 'Fim da suspensão anterior ao início é sinalizado', s: { fase: 'instrucao', suspensao: true, suspAberta: false, suspIni: '2020-01-10', suspFim: '2019-06-01' }, e: { ordemOk: false }, msgs: ['m-ordem'] },
      { n: 'Data de fato inexistente é recusada', s: { dataFato: '2023-02-29' }, invalid: 'dataFato' },
      { n: 'Cenário padrão não está prescrito', s: {}, e: { prescrita: false, termoAbs: 12, ordemOk: true }, msgs: ['m-termo', 'm-inter', 'm-reinc'] },
      { n: 'Antes da sentença não há prescrição virtual', s: { fase: 'instrucao' }, e: { prescrita: false }, msgs: ['m-virtual'] },
      { n: 'Pena concreta acima do abstrato é inconsistente', s: { transitoAcusacao: true, penaConcreta: 8, penaAbstrata: 6 }, e: { concretaOk: false }, msgs: ['m-inconc'] },
      { n: 'Pena concreta de 2 anos: intercorrente consuma', s: { transitoAcusacao: true, penaConcreta: 2 }, e: { prescrita: true, usaConcreta: true, termoCon: 4 }, msgs: ['m-conc', 'm-prescrita'] },
      { n: 'Fato → denúncia vence antes da denúncia', s: { penaAbstrata: 2, dataFato: '2016-03-10', dataDenuncia: '2021-01-01' }, e: { prescrita: true, segPrescrita: 'Fato → recebimento da denúncia' } },
      { n: 'Fronteira penal: último dia é o dia anterior ao aniversário', s: { fase: 'inquerito', penaAbstrata: 2, dataFato: '2020-03-10', referencia: '2024-03-09' }, e: { prescrita: false, limite: '2024-03-09' } },
      { n: 'No dia do aniversário já prescreveu', s: { fase: 'inquerito', penaAbstrata: 2, dataFato: '2020-03-10', referencia: '2024-03-10' }, e: { prescrita: true } },
      { n: 'Sem suspensão, pena de 4 anos prescreve', s: { fase: 'instrucao', penaAbstrata: 4 }, e: { prescrita: true, termoAbs: 8 } },
      { n: 'Suspensão aberta pausa até o teto do máximo em abstrato', s: { fase: 'instrucao', penaAbstrata: 4, suspensao: true, suspIni: '2018-06-01', suspAberta: true }, e: { prescrita: false, pausa: 2922 }, msgs: ['m-susp'] },
      { n: 'Menor de 21 reduz o prazo pela metade', s: { menor21: true, referencia: '2027-12-10' }, e: { metade: true, termoAbs: 6, prescrita: true }, msgs: ['m-metade'] },
      { n: 'Sem a redução, o mesmo cenário não prescreve', s: { referencia: '2027-12-10' }, e: { metade: false, prescrita: false } },
      { n: 'Acórdão condenatório interrompe', s: { fase: 'acordao' }, e: { prescrita: false }, msgs: ['m-acordao'] },
      { n: 'Datas fora de ordem são sinalizadas', s: { dataDenuncia: '2015-01-01' }, e: { ordemOk: false }, msgs: ['m-ordem'] }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
