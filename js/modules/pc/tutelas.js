/* Microecossistema: Tutelas provisórias (Processo Civil). */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  var anteAnt = ['and', ['eq', '$natureza', 'urgencia_antecipada'], ['eq', '$momento', 'antecedente']];
  function colecaoDoMuseu(deposito) {
    return {
      id: deposito ? 'colecao-guarda' : 'colecao-exposicao', title: 'A coleção do museu',
      state: { natureza: 'evidencia', hipotese: deposito ? 'deposito' : 'documental' },
      facts: 'Uma fundação exige de um museu privado a restituição de seis peças de sua coleção, identificadas por número de inventário. ' +
        (deposito ? 'O instrumento assinado comprova que o museu as recebeu exclusivamente para guarda, mediante obrigação de restituí-las assim que solicitado, sem direito de uso. O pedido escrito de devolução e a recusa estão documentados.' : 'O instrumento assinado comprova que o museu recebeu as peças em empréstimo gratuito para utilizá-las em exposição até data certa. Vencido o prazo, a fundação pediu a restituição por escrito e o museu recusou. Esses fatos estão documentados.') +
        ' Na inicial, a fundação pede a entrega imediata das peças a título de tutela da evidência. Não há perigo de dano, tese repetitiva ou súmula vinculante aplicável. O museu ainda não foi ouvido.',
      outcome: { label: 'A prova descrita autoriza o juiz a ordenar a entrega antes de ouvir o museu, pela via da evidência?', correct: ['if', '$liminarEv', 'liminar', 'ouvir'], options: O([['liminar', 'Sim. A lei admite decisão liminar nesta hipótese.'], ['ouvir', 'Não. É necessário ouvir o museu antes de apreciar a evidência documental alegada.']]) },
      question: 'Qual tese enquadra corretamente a relação jurídica e o momento da decisão?',
      correct: ['if', '$liminarEv', 'deposito', 'comodato'],
      options: [
        { v: 'deposito', l: 'O contrato juntado pela fundação atribui ao museu a guarda exclusiva das peças. Por isso, o pedido de restituição se enquadra no inciso III e admite exame liminar.', feedback: 'O uso para exposição integra o empréstimo descrito. A prova escrita de comodato não constitui prova de contrato de depósito.' },
        { v: 'perigo', l: 'A ordem de entrega exige demonstração de perigo de extravio, ainda que esteja documentado o depósito.', feedback: 'O art. 311 dispensa perigo de dano. O momento de decidir depende do enquadramento em seus incisos.' },
        { v: 'comodato', l: 'O contrato apresentado autoriza o uso das peças em exposição. A restituição pedida com base nesse empréstimo exige ouvir o museu antes de examinar os requisitos do inciso IV.', feedback: 'Na guarda exclusiva documentada há hipótese específica do inciso III. O inciso III permite examinar esse pedido antes da defesa.' },
        { v: 'escrita', l: 'A prova escrita dos fatos constitutivos basta para uma ordem liminar de entrega sempre que o réu ainda não juntou contraprova.', feedback: 'Antes da citação, a ausência de contraprova não equivale à oportunidade de contraditório exigida pelo inciso IV. O parágrafo único reserva a liminar aos incisos II e III.' }
      ],
      issue: 'A prova do contrato autoriza tutela da evidência liminar para a restituição das peças?',
      rule: 'O art. 311, III, do CPC permite a ordem de entrega em pedido reipersecutório fundado em prova documental adequada do contrato de depósito. O parágrafo único admite decisão liminar nos incisos II e III. No inciso IV, importa verificar se o réu opõe prova capaz de gerar dúvida razoável.',
      explanation: deposito ? 'O museu recebeu peças individualizadas apenas para guardá-las. O instrumento, a solicitação de restituição e a recusa documentam os fatos relevantes para o inciso III.' : 'A exposição constituiu o uso autorizado dos bens. Esse empréstimo gratuito não se converte em depósito pelo simples fato de o museu ter a posse das peças. Sem o inciso III ou a hipótese do inciso II, resta examinar o inciso IV após o contraditório.',
      conclusion: deposito ? 'O juiz pode deferir liminarmente a ordem de entrega fundada no depósito e cominar multa, nos termos do inciso III.' : 'O juiz deve ouvir o museu antes de decidir o pedido com fundamento no inciso IV. A concessão posterior pelo inciso IV dependerá da suficiência dos documentos e do conteúdo da defesa.',
      basis: ['cpc311']
    };
  }

  function acessoAoSistema(agravo) {
    return {
      id: agravo ? 'sistema-agravo' : 'sistema-silencio', title: 'O acesso ao sistema de vendas',
      state: { natureza: 'urgencia_antecipada', momento: 'antecedente', probabilidade: true, perigo: true, irreversivel: false, reacao: agravo ? 'agravo' : 'nenhuma' },
      facts: 'Após bloqueio inesperado de sua conta, uma distribuidora comprovou o pagamento da licença do sistema de vendas e o risco de perder pedidos já lançados. Indicou expressamente que pretendia valer-se do procedimento antecedente do art. 303 do CPC. O juiz determinou a reativação provisória da conta, medida reversível que antecipa a prestação buscada. A autora aditou a inicial no prazo e não manifestou interesse em obter sentença de mérito caso a medida se estabilizasse. A fornecedora, citada e intimada regularmente, ' +
        (agravo ? 'interpôs agravo de instrumento tempestivo para revogar a ordem. O relator recebeu o recurso sem lhe atribuir efeito suspensivo.' : 'deixou transcorrer os prazos sem recorrer, contestar ou manifestar qualquer oposição à medida.') +
        ' A ordem foi cumprida, e o juízo de origem deve decidir sobre a continuidade do processo.',
      outcome: { label: 'Qual deve ser o destino do processo diante da reação da fornecedora?', correct: ['if', '$estabiliza', 'extingue', 'segue'], options: O([['segue', 'Prosseguir para exame do pedido principal.'], ['extingue', 'Reconhecer a estabilização e extinguir o processo.']]) },
      question: 'Qual fundamento distingue a eficácia imediata da tutela de sua estabilização?',
      correct: ['if', '$estabiliza', 'inercia', 'recurso'],
      options: [
        { v: 'cumprimento', l: 'A reativação da conta esgota o interesse processual e torna definitiva a prestação, qualquer que tenha sido a reação da ré.', feedback: 'O cumprimento da ordem provisória não decide o mérito nem substitui os requisitos de estabilização do art. 304.' },
        { v: 'recurso', l: 'A fornecedora impugnou a concessão mediante agravo tempestivo. Embora eficaz durante o recurso, a medida não se estabiliza.', feedback: 'Esse fundamento exige a interposição de agravo. O cumprimento da ordem e o decurso silencioso do prazo não equivalem a impugnação.' },
        { v: 'aditamento', l: 'O aditamento tempestivo, por si só, impõe julgamento de mérito e afasta a estabilização.', feedback: 'O aditamento cumpre o ônus da autora previsto no art. 303. Isoladamente, não supre a impugnação da parte contrária.' },
        { v: 'inercia', l: 'A fornecedora permaneceu inerte após a ciência da decisão. O juiz deve reconhecer a estabilização, extinguindo o processo sem formação de coisa julgada material.', feedback: 'Havendo agravo tempestivo, inexiste a inércia pressuposta pelo art. 304. A ausência de efeito suspensivo do recurso não elimina a resistência.' }
      ],
      issue: 'A decisão antecipatória antecedente pode estabilizar-se nas condições descritas?',
      rule: 'A estabilização do art. 304 do CPC alcança a tutela antecipada antecedente do art. 303. O agravo tempestivo impede a estabilização; a inércia integral da ré a permite nas condições do enunciado. O mero cumprimento da medida não caracteriza oposição. Em julgados da Terceira e da Quarta Turmas do STJ, uma contestação que efetivamente impugna a medida também impede a estabilização. A decisão estabilizada não faz coisa julgada material. Qualquer das partes pode propor ação para revê-la, reformá-la ou invalidá-la em dois anos da ciência da decisão que extinguiu o processo (art. 304, §§ 2º, 5º e 6º).',
      explanation: agravo ? 'A fornecedora atacou a concessão por agravo tempestivo. A falta de efeito suspensivo permite que a distribuidora continue usando o sistema enquanto subsistir a ordem, mas não torna estável a medida impugnada.' : 'A fornecedora foi regularmente cientificada e não apresentou recurso nem outra resistência. Estão preenchidas, no caso proposto, as condições de estabilização da tutela antecipada antecedente.',
      conclusion: agravo ? 'O juiz deve dar seguimento ao processo para julgamento do pedido principal. O relator poderá reexaminar a medida no recurso.' : 'O juiz deve reconhecer a estabilização e extinguir o processo. Os efeitos da ordem subsistem nos termos do art. 304, preservada a via autônoma de revisão.',
      basis: ['cpc303', 'cpc304', 'stj-resp1760966', 'stj-resp2025626']
    };
  }

  L.registry.register({
    id: 'pc.tutelas', area: 'pc', titulo: 'Tutelas provisórias',
    pergunta: 'Cabe tutela provisória, e ela se estabiliza?',
    assuntos: ['tutelas'], termos: ['tutela de urgência', 'tutela da evidência', 'estabilização'],
    sub: 'Urgência, evidência e a estabilização da tutela antecipada antecedente',
    oque: 'Escolha a espécie de tutela e marque quais requisitos estão presentes. Na antecipada antecedente, mude a reação do réu e veja quando a decisão se estabiliza.',
    vars: [
      { id: 'natureza', label: 'Espécie de tutela', type: 'select', def: 'urgencia_antecipada', options: O([['urgencia_antecipada', 'Urgência antecipada'], ['urgencia_cautelar', 'Urgência cautelar'], ['evidencia', 'Evidência']]) },
      { id: 'momento', label: 'Momento do pedido', type: 'select', def: 'antecedente', options: O([['antecedente', 'Antecedente'], ['incidental', 'Incidental']]), showWhen: ['ne', '$natureza', 'evidencia'] },
      { id: 'probabilidade', label: 'Probabilidade do direito demonstrada', type: 'bool', def: true, showWhen: ['ne', '$natureza', 'evidencia'] },
      { id: 'perigo', label: 'Perigo de dano ou risco ao resultado útil', type: 'bool', def: true, showWhen: ['ne', '$natureza', 'evidencia'] },
      { id: 'irreversivel', label: 'Efeitos da decisão seriam irreversíveis', type: 'bool', def: false, showWhen: ['eq', '$natureza', 'urgencia_antecipada'] },
      { id: 'hipotese', label: 'Hipótese de evidência', type: 'select', def: 'repetitivo', options: O([['abuso', 'I: abuso do direito de defesa'], ['repetitivo', 'II: tese repetitiva ou súmula vinculante'], ['deposito', 'III: pedido reipersecutório de depósito'], ['documental', 'IV: prova documental sem contraprova']]), showWhen: ['eq', '$natureza', 'evidencia'] },
      { id: 'reacao', label: 'Reação do réu à decisão concedida', type: 'select', def: 'nenhuma', options: O([['nenhuma', 'Nenhuma'], ['agravo', 'Agravo de instrumento'], ['contestacao', 'Contestação tempestiva com oposição inequívoca (sem agravo)']]), showWhen: anteAnt },
      { id: 'corrente', label: 'Orientação do STJ adotada', type: 'select', def: 'a', options: O([['a', 'A contestação também impede (REsp 1.760.966/SP)'], ['b', 'Só o agravo impede (REsp 1.797.365/RS)']]), showWhen: ['and', anteAnt, ['eq', '$reacao', 'contestacao']] }
    ],
    divergencias: [
      { id: 'tut-contestacao', situacao: 'controvertida', st: 'pendente',
        lei: ['cpc304'], aplicacao: ['stj-resp1760966', 'stj-resp2025626', 'stj-resp1938645', 'stj-resp1797365'], textos: ['cpc:304', 'cpc:303'],
        porque: 'O art. 304 menciona recurso. Na linha A (3ª e 4ª Turmas), a contestação tempestiva com oposição inequívoca também impede a estabilização. Na linha B (1ª Turma), só o agravo impede. A Corte Especial começou a julgar a divergência em 5/8/2026 (EREsp 1.797.365/RS). Sem estabilização, o prosseguimento depende de aditamento após intimação específica.' }
    ],
    rules: [
      {
        id: 'base', div: 'tut-contestacao',
        lei: { estabiliza: ['and', '$estavelPossivel', ['ne', '$reacao', 'agravo']] },
        set: {
          requisitos: ['and', '$probabilidade', '$perigo'],
          concedida: ['if', ['eq', '$natureza', 'evidencia'], true, ['and', '$probabilidade', '$perigo', ['not', ['and', ['eq', '$natureza', 'urgencia_antecipada'], '$irreversivel']]]],
          liminarEv: ['and', ['eq', '$natureza', 'evidencia'], ['in', '$hipotese', 'repetitivo', 'deposito']],
          estavelPossivel: ['and', anteAnt, '$concedida'],
          estabiliza: ['and', '$estavelPossivel', ['or', ['eq', '$reacao', 'nenhuma'], ['and', ['eq', '$reacao', 'contestacao'], ['eq', '$corrente', 'b']]]],
          resultado: ['if', '$concedida', 'Tutela concedida', 'Tutela não concedida'],
          motivo: ['if', ['eq', '$natureza', 'evidencia'], 'Hipótese do art. 311 configurada', ['if', ['not', '$probabilidade'], 'Falta a probabilidade do direito', ['if', ['not', '$perigo'], 'Falta o perigo de dano', ['if', ['and', ['eq', '$natureza', 'urgencia_antecipada'], '$irreversivel'], 'Perigo de irreversibilidade (art. 300, §3º)', 'Requisitos do art. 300 presentes']]]],
          estabTxt: ['if', ['not', anteAnt], 'Não se aplica', ['if', ['not', '$concedida'], 'Sem decisão a estabilizar', ['if', '$estabiliza', 'Estabiliza; processo extinto', 'Não estabiliza · prosseguimento depende de aditamento']]],
          indet: ['and', '$estavelPossivel', ['eq', '$reacao', 'contestacao']]
        }
      },
      { id: 'm-urg', when: ['ne', '$natureza', 'evidencia'], say: [{ k: 'lei', t: 'Requisitos da urgência', x: 'Probabilidade do direito e perigo de dano ou risco ao resultado útil. A decisão pode ser liminar ou após justificação prévia, e o juiz pode exigir caução.', b: ['cpc300'] }] },
      { id: 'm-irrev', when: ['and', ['eq', '$natureza', 'urgencia_antecipada'], '$irreversivel'], say: [{ k: 'lei', tone: 'warn', t: 'Irreversibilidade', x: 'A tutela antecipada não se concede quando há perigo de irreversibilidade dos efeitos da decisão.', b: ['cpc300'] }] },
      { id: 'm-ev', when: ['eq', '$natureza', 'evidencia'], say: [{ k: 'lei', t: 'Evidência dispensa o perigo', x: 'A tutela da evidência é concedida independentemente de perigo de dano ou de risco ao resultado útil.', b: ['cpc311'] }] },
      { id: 'm-ev-lim', when: '$liminarEv', say: [{ k: 'lei', t: 'Liminar possível', x: 'Nas hipóteses dos incisos II e III o juiz pode decidir liminarmente.', b: ['cpc311'] }] },
      { id: 'm-ev-nolim', when: ['and', ['eq', '$natureza', 'evidencia'], ['not', '$liminarEv']], say: [{ k: 'lei', tone: 'warn', t: 'Sem liminar', x: 'Nas hipóteses dos incisos I e IV, a evidência depende de contraditório prévio: a liminar só é prevista nos incisos II e III.', b: ['cpc311'] }] },
      { id: 'm-cau', when: ['eq', '$natureza', 'urgencia_cautelar'], say: [{ k: 'lei', t: 'Cautelar não estabiliza', x: 'A estabilização do art. 304 é própria da tutela antecipada antecedente. A cautelar antecedente segue o art. 305 e o pedido principal. O juiz pode adotar medida idônea para assegurar o direito, inclusive na cautelar incidental.', b: ['cpc305', 'cpc304', 'cpc297', 'cpc301'] }] },
      { id: 'm-ante', when: '$estavelPossivel', say: [{ k: 'lei', t: 'Aditamento para a tutela definitiva', x: 'Se afastada a estabilização, o prosseguimento depende de aditamento em 15 dias ou no prazo maior fixado pelo juiz. A 4ª Turma exige intimação específica do autor. Sua inércia após essa intimação extingue o processo sem resolução do mérito e sem estabilização.', b: ['cpc303', 'stj-resp1938645', 'stj-resp2025626'] }] },
      { id: 'm-estab', when: '$estabiliza', say: [{ k: 'lei', t: 'Estabilização', x: 'Sem recurso, a decisão se estabiliza e o processo é extinto. Qualquer das partes pode propor ação para rever, reformar ou invalidar a tutela em dois anos da ciência da decisão que extinguiu o processo. A estabilidade não faz coisa julgada.', b: ['cpc304'] }] },
      { id: 'm-ag', when: ['and', '$estavelPossivel', ['eq', '$reacao', 'agravo']], say: [{ k: 'lei', t: 'Agravo impede a estabilização', x: 'A interposição do recurso previsto afasta a estabilidade.', b: ['cpc304'] }] },
      { id: 'm-cont', when: ['and', '$estavelPossivel', ['eq', '$reacao', 'contestacao']], say: [{ k: 'controversia', tone: 'alert', t: 'Contestação basta?', x: 'Na linha A (3ª e 4ª Turmas), a oposição inequívoca em contestação tempestiva impede a estabilização. Na linha B (1ª Turma, acórdão redigido pela Min. Regina Helena Costa, vencido o relator Min. Sérgio Kukina), só o agravo impede. A Corte Especial começou a julgar a divergência em 5/8/2026 (EREsp 1.797.365/RS).', b: ['stj-resp1760966', 'stj-resp2025626', 'stj-resp1938645', 'stj-resp1797365', 'stj-ce304'] }] }
    ],
    results: [
      { id: 'resultado', label: 'Resultado', expr: '$resultado', type: 'kpi', cond: 'probabilidade do direito, perigo de dano e irreversibilidade são juízos do julgador, aqui tomados como premissas.', condWhen: ['ne', '$natureza', 'evidencia'] },
      { id: 'motivo', label: 'Fundamento', expr: '$motivo', type: 'row' },
      { id: 'liminar', label: 'Cabe decidir liminarmente', expr: ['if', ['eq', '$natureza', 'evidencia'], '$liminarEv', '$concedida'], fmt: 'bool', type: 'row' },
      { id: 'estab', label: 'Estabilização (art. 304)', expr: '$estabTxt', type: 'kpi', cond: 'com contestação e sem agravo, a estabilização depende da corrente escolhida. A Corte Especial do STJ começou a julgar a divergência em 5/8/2026.', condWhen: ['and', '$estavelPossivel', ['eq', '$reacao', 'contestacao']] }
    ],
    key: ['resultado', 'estab'],
    predict: { result: 'estab', pergunta: 'Neste cenário, a decisão se estabiliza?' },
    invariants: [{ id: 'estab-so-ante', t: 'Só a antecipada antecedente concedida estabiliza', when: '$estabiliza', expr: ['and', ['eq', '$natureza', 'urgencia_antecipada'], ['eq', '$momento', 'antecedente'], '$concedida'] }],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      {
        id: 'flow', type: 'tree', title: 'Fluxo dos arts. 303 e 304', nodes: [
          { id: 'a', label: 'Pedido de tutela provisória', kind: 'q', ask: 'natureza', text: 'Urgência (cautelar ou antecipada) ou evidência.', b: ['cpc294'] },
          { id: 'b', label: 'Requisitos presentes?', kind: 'q', text: 'Urgência: probabilidade e perigo, sem irreversibilidade na antecipada. Evidência: hipótese do art. 311.', b: ['cpc300', 'cpc311'] },
          { id: 'no', label: 'Tutela negada', kind: 'end', text: 'Falta requisito.', b: ['cpc300'] },
          { id: 'c', label: 'Antecipada antecedente?', kind: 'q', ask: 'momento', text: 'Só a antecipada requerida em caráter antecedente pode estabilizar.', b: ['cpc303'] },
          { id: 'ok', label: 'Tutela concedida; processo segue', kind: 'end', text: 'Cautelar, incidental ou evidência: sem estabilização.', b: ['cpc305'] },
          { id: 'd', label: 'Intimação para aditar', kind: 'end', text: 'Após intimação específica, aditar em 15 dias ou prazo maior fixado pelo juiz. A inércia extingue o processo sem resolução do mérito e sem estabilização.', b: ['cpc303', 'stj-resp1938645', 'stj-resp2025626'] },
          { id: 'e', label: 'Como reage o réu?', kind: 'q', ask: 'reacao', text: 'Silêncio, agravo ou contestação tempestiva com oposição inequívoca sem agravo.', b: ['cpc304'] },
          { id: 'ag', label: 'Agravo: não estabiliza', kind: 'q', text: 'O recurso afasta a estabilidade.', b: ['cpc304'] },
          { id: 'ct', label: 'Contestação: depende da orientação', kind: 'q', ask: 'corrente', text: 'Controvérsia no STJ.', b: ['stj-resp1760966', 'stj-resp1797365'] },
          { id: 'seg', label: 'Linha A · não estabiliza', kind: 'q', text: 'A 3ª e a 4ª Turmas aceitam a oposição inequívoca em contestação tempestiva, mesmo sem agravo.', b: ['stj-resp1760966', 'stj-resp1938645', 'stj-resp2025626'] },
          { id: 'st', label: 'Estabiliza; processo extinto', kind: 'end', text: 'Art. 304, §1º. Ação para rever em dois anos da ciência da decisão extintiva (§5º); sem coisa julgada (§6º).', b: ['cpc304'] }
        ],
        edges: [
          { f: 'a', t: 'b' }, { f: 'b', t: 'no', l: 'Não', w: ['not', '$concedida'] }, { f: 'b', t: 'c', l: 'Sim', w: '$concedida' },
          { f: 'c', t: 'ok', l: 'Não', w: ['not', anteAnt] }, { f: 'c', t: 'e', l: 'Sim', w: anteAnt },
          { f: 'ag', t: 'd', w: ['eq', '$reacao', 'agravo'] }, { f: 'seg', t: 'd', w: ['and', ['eq', '$reacao', 'contestacao'], ['eq', '$corrente', 'a']] },
          { f: 'e', t: 'ag', l: 'Agravo', w: ['eq', '$reacao', 'agravo'] }, { f: 'e', t: 'ct', l: 'Contestação', w: ['eq', '$reacao', 'contestacao'] }, { f: 'e', t: 'st', l: 'Silêncio', w: ['eq', '$reacao', 'nenhuma'] },
          { f: 'ct', t: 'st', l: 'Só o agravo impede', w: ['eq', '$corrente', 'b'] }, { f: 'ct', t: 'seg', l: 'Contestação impede', w: ['eq', '$corrente', 'a'] }
        ]
      },
      { id: 'linha', type: 'linha-normativa', title: 'Evolução normativa', marcos: { julgamento: 'Julgamento da controvérsia' } },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [colecaoDoMuseu(true), acessoAoSistema(true), colecaoDoMuseu(false), acessoAoSistema(false)] }
    ],
    recall: [
      { id: 'q-estab-lei', leitura: 'lei', div: 'tut-contestacao', par: 'q-estab', q: 'Pela leitura estrita do art. 304, a tutela se estabiliza diante de contestação sem agravo?',
        opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$estabiliza', 'sim', 'nao'], expl: 'A contestação não é o recurso mencionado pelo art. 304.', b: ['cpc304'] },
      { id: 'q-estab', div: 'tut-contestacao', q: 'Na linha da 3ª e da 4ª Turmas, a tutela se estabiliza diante de oposição inequívoca em contestação tempestiva?',
        opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$estabiliza', 'sim', 'nao'], expl: 'Nessa corrente, a resistência expressa basta mesmo sem agravo.', b: ['stj-resp1760966', 'stj-resp2025626', 'stj-resp1938645'] },
      { id: 'q-res', q: 'A tutela é concedida neste cenário?', opts: O([['Tutela concedida', 'Sim'], ['Tutela não concedida', 'Não']]), correct: '$resultado', expl: '{motivo}.', b: ['cpc300', 'cpc311'] },
      { id: 'q-lim', q: 'Na evidência, a decisão liminar é possível em qualquer hipótese do art. 311?', when: ['eq', '$natureza', 'evidencia'], opts: O([['nao', 'Não, só nos incisos II e III'], ['sim', 'Sim, em todas']]), correct: 'nao', expl: 'A liminar é prevista nos incisos II e III.', b: ['cpc311'] }
    ],
    cases: [{ id: 'c1', titulo: 'Silêncio e estabilidade', partes: ['Concedida tutela antecipada antecedente, o réu reagiu com: ', { v: 'reacao' }, '. ', { t: 'Resultado: {estabTxt}.' }], pergunta: 'Troque a reação e depois a orientação do STJ.' }],
    tests: [
      { n: 'Oposição tempestiva sem agravo · A', s: { reacao: 'contestacao', corrente: 'a' }, e: { estabiliza: false, indet: true }, lei: { estabiliza: true, indet: true } },
      { n: 'Oposição tempestiva sem agravo · B', s: { reacao: 'contestacao', corrente: 'b' }, e: { estabiliza: true, indet: true }, lei: { estabiliza: true, indet: true } },
      { n: 'v0.2.1 · Sem reação do réu, a estabilização não é indeterminada', s: {}, e: { estabiliza: true, indet: false }, nomsgs: ['m-cont'] },
      { n: 'Sem probabilidade do direito, não há tutela de urgência', s: { probabilidade: false }, e: { requisitos: false, concedida: false } },
      { n: 'Museu: depósito comprovado admite liminar; decisão não é tutela antecipada antecedente estabilizável', s: { natureza: 'evidencia', hipotese: 'deposito' }, e: { liminarEv: true, estavelPossivel: false, estabiliza: false }, msgs: ['m-ev-lim'], nomsgs: ['m-estab'] },
      { n: 'Museu: prova escrita de comodato não autoriza a liminar do inciso III', s: { natureza: 'evidencia', hipotese: 'documental' }, e: { liminarEv: false, estavelPossivel: false }, msgs: ['m-ev-nolim'], nomsgs: ['m-ev-lim', 'm-estab'] },
      { n: 'Com os dois requisitos, a urgência é concedida', s: { natureza: 'urgencia_cautelar' }, e: { requisitos: true, concedida: true }, msgs: ['m-cau', 'm-urg'], nomsgs: ['m-ev', 'm-irrev', 'm-ante'] },
      { n: 'Evidência por abuso do direito de defesa: sem liminar', s: { natureza: 'evidencia', hipotese: 'abuso' }, msgs: ['m-ev', 'm-ev-nolim'], nomsgs: ['m-ev-lim', 'm-urg'] },
      { n: 'Evidência por depósito: liminar admitida', s: { natureza: 'evidencia', hipotese: 'deposito' }, e: { liminarEv: true }, msgs: ['m-ev-lim'], nomsgs: ['m-ev-nolim'] },
      { n: 'Agravo: mensagem do agravo, não da contestação', s: { reacao: 'agravo' }, msgs: ['m-ag'], nomsgs: ['m-cont', 'm-estab'] },
      { n: 'Irreversibilidade só pesa na antecipada', s: { natureza: 'urgencia_antecipada', irreversivel: false }, nomsgs: ['m-irrev'] },
      { n: 'Antecipada antecedente sem reação estabiliza', s: {}, e: { concedida: true, estabiliza: true }, msgs: ['m-estab', 'm-ante'] },
      { n: 'Agravo impede', s: { reacao: 'agravo' }, e: { estabiliza: false }, msgs: ['m-ag'] },
      { n: 'Contestação na linha A impede', s: { reacao: 'contestacao', corrente: 'a' }, e: { estabiliza: false, indet: true }, msgs: ['m-cont'] },
      { n: 'Contestação na linha B não impede', s: { reacao: 'contestacao', corrente: 'b' }, e: { estabiliza: true } },
      { n: 'Irreversibilidade veda a antecipada', s: { irreversivel: true }, e: { concedida: false, estabiliza: false }, msgs: ['m-irrev'] },
      { n: 'Sem perigo, sem urgência', s: { perigo: false }, e: { concedida: false, motivo: 'Falta o perigo de dano' } },
      { n: 'Evidência repetitiva: liminar', s: { natureza: 'evidencia', hipotese: 'repetitivo' }, e: { concedida: true, liminarEv: true }, msgs: ['m-ev-lim'] },
      { n: 'Evidência por abuso: sem liminar', s: { natureza: 'evidencia', hipotese: 'abuso' }, e: { liminarEv: false }, msgs: ['m-ev-nolim'] },
      { n: 'Cautelar antecedente não estabiliza', s: { natureza: 'urgencia_cautelar' }, e: { estabiliza: false }, msgs: ['m-cau'] },
      { n: 'Antecipada incidental não estabiliza', s: { momento: 'incidental' }, e: { estabiliza: false, estabTxt: 'Não se aplica' } }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
