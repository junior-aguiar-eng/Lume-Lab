/* Microecossistema: Prisão preventiva (Processo Penal). Portões em sequência, com árvore de decisão avaliada sobre o caso. */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  var BLQ = { nenhum: 'Nenhum: preventiva cabível', provocacao: 'Provocação ilegítima', fumus: 'Falta prova do crime ou indício de autoria', periculum: 'Falta perigo da liberdade', contemporaneidade: 'Perigo não contemporâneo', fundamentacao: 'Fundamentação não concreta', admissibilidade: 'Nenhuma hipótese modelada do art. 313', subsidiariedade: 'Medidas diversas da prisão bastam' };
  var desfechoPreventiva = {
    label: 'À vista desses elementos, o juiz pode decretar a preventiva?',
    correct: '$decisaoTxt',
    options: O([['Cabível', 'Pode, mediante decisão individualizada.'], ['Não cabível', 'Deve afastar a preventiva nas condições apresentadas.']])
  };

  function audiencia(representacao) {
    return {
      id: representacao ? 'audiencia-representacao' : 'audiencia-oficio', title: 'A audiência de custódia',
      state: { provocacao: representacao ? 'representacao' : 'deOficio', periculum: 'instrucao', penaMaxAnos: 6, medidasSuficientes: false },
      facts: 'Na audiência de custódia de Lia, em dezembro de 2026, o juízo reconhece a regularidade do flagrante por crime doloso com pena máxima de seis anos. O auto traz prova da materialidade, indícios suficientes de autoria e depoimentos independentes sobre interferência recente da investigada na colheita da prova. A inadequação das cautelares alternativas está demonstrada individualmente. Lia não está presa por outro processo. O promotor, presente, não formula pedido de prisão. ' +
        (representacao ? 'O delegado havia anexado ao auto representação fundamentada pela preventiva.' : 'O delegado limitou-se a encaminhar o auto. Nenhum legitimado requereu a preventiva.'),
      outcome: desfechoPreventiva, question: 'Qual tese deve orientar a conversão do flagrante?',
      correct: ['if', '$provOk', 'representacao', 'oficio'],
      options: [
        { v: 'auto', l: 'A remessa do flagrante equivale a representação policial quando o auto descreve risco para a instrução.', feedback: 'A comunicação obrigatória da prisão tem finalidade própria. A iniciativa cautelar exige provocação específica.' },
        { v: 'oficio', l: 'A falta de iniciativa de qualquer legitimado impede a conversão, ainda que o perigo esteja comprovado.', feedback: 'Essa tese pressupõe ausência de requerimento ou representação. Uma representação policial expressa satisfaz o art. 311.' },
        { v: 'mp', l: 'Na audiência de custódia, a representação policial só produz efeito se o Ministério Público a reiterar.', feedback: 'O art. 311 confere legitimidade própria à autoridade policial para representar.' },
        { v: 'representacao', l: 'A representação expressa do delegado permite examinar a necessidade da prisão, ainda que o promotor permaneça silente.', feedback: 'A simples remessa do auto não contém a representação expressa que sustentaria essa solução.' }
      ],
      issue: 'Qual ato permite ao juiz examinar a conversão da prisão em flagrante em preventiva?',
      rule: 'O risco para a colheita da prova recomenda a conversão e deve ser examinado na decisão, conforme o art. 310, §§ 5º, VI, e 6º, do CPP, na redação da Lei 15.272/2025. Ainda assim, a conversão depende de provocação legítima (art. 311 e Súmula 676 do STJ), dos requisitos da preventiva e da insuficiência das cautelares alternativas (arts. 282, § 6º, 310, II, 312, 313 e 315).',
      explanation: representacao ? 'A peça juntada pelo delegado contém pedido específico. Os depoimentos individualizam o risco atual para a instrução, o máximo legal supera quatro anos e as alternativas foram examinadas.' : 'A remessa do auto permitiu controlar o flagrante. Embora haja elementos materiais para a cautelar, falta a iniciativa exigida para a conversão.',
      conclusion: representacao ? 'O juízo pode converter o flagrante se expuser por que as circunstâncias documentadas exigem a prisão.' : 'O juízo deve conceder liberdade provisória, com ou sem fiança conforme o caso (CPP, art. 310, III). O flagrante regular não sustenta, por si só, a continuidade da prisão.',
      basis: ['cpp310', 'cpp311', 'stj-sum676', 'cpp312', 'cpp313', 'cpp315', 'cpp282']
    };
  }

  function arquivo(suficientes) {
    return {
      id: suficientes ? 'arquivo-acesso-bloqueado' : 'arquivo-acesso-persistente', title: 'A prova no arquivo da instituição',
      state: { provocacao: 'requerimento', penaMaxAnos: 6, periculum: 'instrucao', medidasSuficientes: suficientes },
      facts: 'O Ministério Público requer a preventiva de um gestor por crime doloso com pena máxima de seis anos. Uma perícia comprova o fato e aponta sua autoria. Há registros recentes de que o gestor procurou destruir documentos da investigação e ameaçou voltar ao arquivo para eliminar os restantes. As responsáveis pela guarda, Ana e Vera, relataram pressões para que lhe franqueassem a entrada. O juiz ouve as partes sobre proibir o acesso ao arquivo para prevenir novas infrações e vedar o contato com as duas servidoras. ' +
        (suficientes ? 'O laudo demonstra que essas restrições, imediatamente fiscalizáveis, bastam para proteger a única prova ainda exposta.' : 'A perícia e a fiscalização demonstram que essas restrições, já impostas, foram descumpridas e que nenhuma das demais medidas disponíveis protege a prova a tempo.'),
      outcome: desfechoPreventiva, question: 'Que fundamento resolve o pedido cautelar?',
      correct: ['if', '$medidasSuficientes', 'alternativas', 'insuficiencia'],
      options: [
        { v: 'insuficiencia', l: 'O insucesso concreto das restrições e a inadequação das demais medidas permitem considerar a preventiva.', feedback: 'Esse fundamento pressupõe prova da insuficiência das cautelares. Um laudo que ateste sua suficiência conduz à solução inversa.' },
        { v: 'tipo', l: 'A pena máxima superior a quatro anos e os indícios de autoria tornam dispensável examinar as alternativas.', feedback: 'O art. 313 abre uma hipótese de admissibilidade. A subsidiariedade permanece exigível pelo art. 282, § 6º.' },
        { v: 'alternativas', l: 'A proteção integral da prova por restrições concretas e fiscalizáveis exige preferir essas medidas.', feedback: 'A preferência depende da aptidão das restrições. O descumprimento documentado e a ausência de substituto eficaz afastam essa premissa.' },
        { v: 'sentenca', l: 'A interferência na instrução somente autoriza a prisão se já existir sentença condenatória recorrível.', feedback: 'A conveniência da instrução está entre os fundamentos cautelares do art. 312 e pode ser apreciada antes da sentença.' }
      ],
      issue: 'O risco para a instrução exige privar o acusado da liberdade?',
      rule: 'O CPP permite proibir o acesso a local determinado para evitar novas infrações e o contato com pessoas determinadas em razão dos fatos (art. 319, II e III). A preventiva é subsidiária: mesmo após o descumprimento de cautelar, exige demonstração individualizada de que medidas menos gravosas são insuficientes (arts. 282, §§ 4º e 6º, 312 e 315).',
      explanation: suficientes ? 'As restrições têm destinatárias e local definidos. A perícia indica que fiscalizar o acesso ao arquivo e impedir a aproximação de Ana e Vera basta para preservar a prova.' : 'O laudo e o histórico das restrições documentam risco persistente, descumprimento e insuficiência de outras cautelares. O pedido do MP está apoiado em circunstâncias individualizadas.',
      conclusion: suficientes ? 'O juiz deve indeferir a prisão e aplicar as restrições adequadas à preservação dos registros.' : 'A preventiva é admissível em tese. O descumprimento é um dado do caso. A decisão deve explicar por que as restrições falharam e por que a prova permanece em risco apesar das alternativas examinadas.',
      basis: ['cpp282', 'cpp312', 'cpp313', 'cpp315', 'cpp319']
    };
  }

  L.registry.register({
    id: 'pp.cautelares', area: 'pp', titulo: 'Prisão preventiva',
    pergunta: 'Cabe prisão preventiva neste caso?',
    assuntos: ['cautelares'], termos: ['prisão cautelar', 'revisão nonagesimal'],
    sub: 'Requisitos, admissibilidade e subsidiariedade, na ordem em que o juiz os examina',
    oque: 'Escolha entre decretação e manutenção. Na manutenção, confira os requisitos atuais e, separadamente, o prazo de revisão. O resultado não determina a continuidade da prisão.',
    vars: [
      { id: 'exame', label: 'Exame da preventiva', type: 'select', def: 'inicial', options: O([['inicial', 'Decretação inicial'], ['manutencao', 'Manutenção de preventiva já decretada']]) },
      { id: 'faseTitulo', label: 'Fase e título da prisão', type: 'select', def: 'pendente', showWhen: ['eq', '$exame', 'manutencao'],
        options: O([['pendente', 'Preventiva antes do fim da cognição plena em segundo grau'], ['foro', 'Preventiva em ação originária por prerrogativa de foro em curso'], ['apelacao', 'Preventiva decorrente de condenação em apelação, sem trânsito em julgado']]),
        help: 'A última opção exige cognição plena encerrada e título cautelar próprio. Não simule fase ou título incertos nem execução de pena.' },
      { id: 'provocacao', showWhen: ['eq', '$exame', 'inicial'], label: 'Quem provocou a decretação', type: 'select', def: 'requerimento', options: O([['requerimento', 'Pedido de preventiva pelo MP, querelante ou assistente'], ['representacao', 'Representação policial pela preventiva'], ['deOficio', 'Iniciativa do próprio juiz, sem provocação'], ['alternativas', 'Custódia · MP pede apenas cautelares do art. 319']]) },
      { id: 'mariaPenha', label: 'Aplica-se a Lei Maria da Penha', type: 'bool', def: false, showWhen: ['eq', '$provocacao', 'deOficio'],
        help: 'Examine a iniciativa para decretar a preventiva. A concessão de medida protetiva de urgência é outra questão.' },
      { id: 'corrente', label: 'Pedido do MP na audiência de custódia', type: 'select', def: 'estrita', showWhen: ['eq', '$provocacao', 'alternativas'],
        options: O([['estrita', 'Leitura estrita · 5ª Turma, AgRg no HC 1.093.285/SP'], ['ampla', 'Leitura ampla · 6ª Turma, AgRg no HC 1.116.419/DF']]),
        help: 'O MP pede liberdade com cautelares do art. 319. Não há representação policial, outro pedido ou manifestação posterior. A suficiência das alternativas é examinada separadamente.' },
      { id: 'indicios', label: 'Prova da existência do crime e indício suficiente de autoria', type: 'bool', def: true },
      { id: 'periculum', label: 'Perigo gerado pela liberdade', type: 'select', def: 'ordem', options: O([['nenhum', 'Não há'], ['ordem', 'Garantia da ordem pública ou econômica'], ['instrucao', 'Conveniência da instrução criminal'], ['aplicacao', 'Asseguração da aplicação da lei penal']]) },
      { id: 'contemporaneo', label: 'O perigo é contemporâneo', type: 'bool', def: true, showWhen: ['ne', '$periculum', 'nenhum'] },
      { id: 'fundConcreta', label: 'Fundamentação em fatos concretos e individualizada', type: 'bool', def: true, showWhen: ['ne', '$periculum', 'nenhum'] },
      { id: 'doloso', label: 'Crime doloso', type: 'bool', def: true },
      { id: 'penaMaxAnos', label: 'Pena máxima cominada (anos)', type: 'num', def: 6, min: 1, max: 30, step: 1, probe: [2, 4, 8], showWhen: '$doloso' },
      { id: 'condenadoDoloso', label: 'Condenação definitiva por outro crime doloso, observada a ressalva do art. 64, I, do CP', type: 'bool', def: false },
      { id: 'violDomestica', label: 'Violência doméstica e familiar nas condições do art. 313, III, para garantir medidas protetivas de urgência', type: 'bool', def: false },
      { id: 'duvidaIdentidade', label: 'Dúvida sobre a identidade civil do investigado', type: 'bool', def: false },
      { id: 'medidasSuficientes', label: 'Medidas cautelares diversas da prisão são suficientes', type: 'bool', def: false },
      { id: 'diasSemRevisao', label: 'Dias desde a decretação ou a última revisão', type: 'int', def: 30, min: 0, max: 3650, step: 1, probe: [89, 90, 91], showWhen: ['eq', '$exame', 'manutencao'] }
    ],
    divergencias: [
      { id: 'caut-revisao', situacao: 'interpretacao-conforme', st: 'validada', resultados: ['rev'],
        textos: ['cpp:316'], lei: ['cpp316'], aplicacao: ['stf-adi6581'],
        porque: 'O texto não indica limite de fase. O STF excluiu a preventiva decorrente de condenação de segundo grau sem trânsito, após o encerramento da cognição plena. Seguem sujeitos a controle os fundamentos da prisão. Não há soltura automática.' },
      { id: 'caut-iniciativa', situacao: 'restricao', st: 'validada', resultados: ['decisao', 'motivo'],
        textos: ['lmp:20'], lei: ['lmp20'], aplicacao: ['cpp311', 'cpp282', 'stj-rhc145225', 'stj-sum676'],
        hipotese: 'leitura isolada, afastada pelo STJ',
        porque: 'O art. 20 ainda menciona a iniciativa de ofício. Desde a Lei 13.964/2019, o sistema acusatório exige provocação também na Lei Maria da Penha. Discute-se a prisão preventiva, sem decidir sobre medidas protetivas de urgência.' },
      { id: 'caut-pedido', situacao: 'controvertida', st: 'validada', resultados: ['decisao', 'motivo'],
        textos: ['cpp:311'], lei: ['cpp311', 'stj-hc1093285', 'stj-hc1095343'], aplicacao: ['stj-hc1116419', 'stj-sum676'],
        porque: 'A Súmula 676 veda a iniciativa de ofício. No AgRg no HC 1.093.285/SP, a 5ª Turma exigiu pedido específico de preventiva. No AgRg no HC 1.116.419/DF, a 6ª Turma entendeu que o pedido de cautelares do art. 319 na audiência de custódia permitia examinar a prisão. Os demais requisitos continuam exigíveis.' }
    ],
    rules: [
      { id: 'contexto', set: {
        manutencao: ['eq', '$exame', 'manutencao'],
        oficio: ['eq', '$provocacao', 'deOficio'],
        alternativas: ['eq', '$provocacao', 'alternativas']
      } },
      { id: 'periodicidade', div: 'caut-revisao',
        set: { revisaoIncide: ['and', '$manutencao', ['ne', '$faseTitulo', 'apelacao']] },
        lei: { revisaoIncide: '$manutencao' } },
      { id: 'iniciativa', div: 'caut-iniciativa',
        set: { iniciativaOk: ['not', '$oficio'] },
        lei: { iniciativaOk: ['or', ['not', '$oficio'], '$mariaPenha'] } },
      { id: 'pedido', div: 'caut-pedido',
        set: { pedidoOk: ['or', ['not', '$alternativas'], ['eq', '$corrente', 'ampla']] },
        lei: { pedidoOk: ['not', '$alternativas'] } },
      {
        id: 'base', set: {
          provOk: ['or', '$manutencao', ['and', '$iniciativaOk', '$pedidoOk']],
          fumus: '$indicios',
          temPeric: ['ne', '$periculum', 'nenhum'],
          contempOk: ['or', ['not', '$temPeric'], '$contemporaneo'],
          fundOk: ['or', ['not', '$temPeric'], '$fundConcreta'],
          admissivel: ['or', ['and', '$doloso', ['gt', '$penaMaxAnos', 4]], '$condenadoDoloso', '$violDomestica', '$duvidaIdentidade'],
          bloqueio: ['if', ['not', '$provOk'], 'provocacao', ['if', ['not', '$fumus'], 'fumus', ['if', ['not', '$temPeric'], 'periculum', ['if', ['not', '$contempOk'], 'contemporaneidade', ['if', ['not', '$fundOk'], 'fundamentacao', ['if', ['not', '$admissivel'], 'admissibilidade', ['if', '$medidasSuficientes', 'subsidiariedade', 'nenhum']]]]]]],
          cabe: ['eq', '$bloqueio', 'nenhum'],
          revisaoVencida: ['and', '$revisaoIncide', ['gt', '$diasSemRevisao', 90]],
          revisaoHoje: ['and', '$revisaoIncide', ['eq', '$diasSemRevisao', 90]],
          prazoTxt: ['if', ['not', '$revisaoIncide'], 'Inaplicável', ['if', '$revisaoVencida', 'Em atraso', ['if', '$revisaoHoje', 'Vence hoje', 'No prazo']]],
          soDuvida: ['and', '$duvidaIdentidade', ['not', ['and', '$doloso', ['gt', '$penaMaxAnos', 4]]], ['not', '$condenadoDoloso'], ['not', '$violDomestica']]
        }
      },
      { id: 'm-prov', when: ['not', '$iniciativaOk'], say: [{ k: 'juris', tone: 'alert', t: 'Preventiva não se decreta de ofício', x: 'Neste cenário, nenhum legitimado pediu medida cautelar e a autoridade policial não apresentou representação. Desde a Lei 13.964/2019, o juiz não pode decretar a preventiva nem converter o flagrante em preventiva por iniciativa própria.', b: ['cpp311', 'stj-sum676'] }] },
      { id: 'm-pedido', when: '$alternativas', say: [
        { k: 'controversia', when: ['not', '$pedidoOk'], t: 'Falta pedido específico de preventiva na leitura estrita', x: 'No AgRg no HC 1.093.285/SP, a 5ª Turma considerou insuficiente o pedido limitado ao art. 319. A Súmula 676 veda a iniciativa de ofício, mas não especifica o alcance desse pedido.', b: ['cpp311', 'stj-hc1093285', 'stj-hc1095343', 'stj-hc1116419', 'stj-sum676'] },
        { k: 'controversia', when: '$pedidoOk', t: 'O pedido permite examinar a preventiva na leitura ampla', x: 'No AgRg no HC 1.116.419/DF, a 6ª Turma admitiu que o juiz examinasse a preventiva. Para decretá-la, ele precisa demonstrar por que as alternativas são insuficientes e fundamentar os demais requisitos.', b: ['stj-hc1116419', 'stj-hc1093285', 'cpp319'] }
      ] },
      { id: 'm-fumus', when: ['and', '$provOk', ['not', '$fumus']], say: [{ k: 'lei', tone: 'alert', t: 'Falta fumus comissi delicti', x: 'Sem prova da existência do crime e indício suficiente de autoria, a preventiva não cabe, ainda que haja perigo.', b: ['cpp312'] }] },
      { id: 'm-per', when: ['and', '$provOk', '$fumus', ['not', '$temPeric']], say: [{ k: 'lei', tone: 'alert', t: 'Falta periculum libertatis', x: 'A preventiva exige perigo gerado pelo estado de liberdade: ordem pública ou econômica, instrução ou aplicação da lei penal.', b: ['cpp312'] }] },
      { id: 'm-cont', when: ['and', '$provOk', '$fumus', '$temPeric', ['not', '$contempOk']], say: [{ k: 'lei', tone: 'alert', t: 'Perigo precisa ser contemporâneo', x: 'A decisão exige fatos novos ou contemporâneos que indiquem perigo atual.', b: ['cpp312'] }, { k: 'juris', t: 'Data do fato e persistência do risco', x: 'O tempo desde o fato, isoladamente, não resolve a questão. Verifique se os motivos concretos do perigo persistem hoje.', b: ['stj-hc1099011'] }] },
      { id: 'm-fund', when: ['and', '$provOk', '$fumus', '$temPeric', '$contempOk', ['not', '$fundOk']], say: [{ k: 'lei', tone: 'alert', t: 'Fundamentação concreta', x: 'A decisão deve apontar fatos novos ou contemporâneos que a justifiquem. Gravidade abstrata e fórmulas genéricas não bastam.', b: ['cpp315', 'cpp312'] }] },
      { id: 'm-adm', when: ['and', '$provOk', '$fumus', '$temPeric', '$contempOk', '$fundOk', ['not', '$admissivel']], say: [{ k: 'lei', tone: 'alert', t: 'Admissibilidade não demonstrada no modelo', x: 'O inciso I exige crime doloso com pena privativa de liberdade máxima superior a quatro anos. Nenhuma outra hipótese simulada foi marcada. Os incisos V e VI do art. 313 ficam fora do modelo e exigem análise separada.', b: ['cpp313'] }] },
      { id: 'm-sub', when: ['eq', '$bloqueio', 'subsidiariedade'], say: [{ k: 'lei', tone: 'alert', t: 'Subsidiariedade', x: 'A preventiva só vale quando não cabível outra medida cautelar. Se as do art. 319 bastam, prefere-se a menos gravosa.', b: ['cpp282', 'cpp319'] }] },
      { id: 'm-ok', when: '$cabe', say: [{ k: 'lei', t: 'Preventiva cabível, em tese', x: 'Todos os portões foram superados. A decisão ainda precisa ser motivada e fundamentada, caso a caso.', b: ['cpp312', 'cpp313', 'cpp315'] }, { k: 'simpl', tone: 'warn', t: 'Limite do modelo', x: 'O laboratório confia no que você marcou sobre contemporaneidade e fundamentação concretas. Ele não avalia a prova nem o texto da decisão.', b: [] }] },
      { id: 'm-duvida', when: ['and', '$soDuvida', '$cabe'], say: [{ k: 'lei', tone: 'warn', t: 'Dúvida sobre a identidade', x: 'A dúvida sobre a identidade civil satisfaz o art. 313, § 1º, se presentes os demais requisitos da preventiva. Após a identificação, o preso deve ser imediatamente posto em liberdade, salvo se outra hipótese justificar a manutenção da prisão.', b: ['cpp313'] }] },
      { id: 'm-manter', when: '$manutencao', say: [{ k: 'juris', t: 'Controle da necessidade da prisão', x: 'A revisão periódica de ofício alcança a cognição plena em segundo grau e também processos originários por prerrogativa de foro. Fica excluída a preventiva decorrente da condenação em apelação após essa cognição, ainda sem trânsito. O controle da legalidade e dos fundamentos atuais permanece.', b: ['cpp316', 'stf-adi6581'] }] },
      { id: 'm-hoje', when: '$revisaoHoje', say: [{ k: 'lei', t: 'A revisão vence hoje', x: 'No 90º dia, cabe ao juízo rever de ofício a necessidade da prisão em decisão fundamentada.', b: ['cpp316'] }] },
      { id: 'm-rev', when: '$revisaoVencida', say: [{ k: 'lei', tone: 'alert', t: 'Revisão em atraso', x: 'A necessidade da prisão deve ser revista a cada 90 dias, em decisão fundamentada.', b: ['cpp316'] }, { k: 'juris', t: 'Atraso não revoga', x: 'O STF decidiu que o descumprimento do prazo não gera revogação automática. O juízo competente deve ser instado a reavaliar a legalidade e a atualidade dos fundamentos. O dever é de ofício. O atraso não permite presumir a legalidade da prisão.', b: ['stf-adi6581'] }] },
      { id: 'sintese', set: { decisaoTxt: ['if', '$cabe', 'Cabível', 'Não cabível'], motivoTxt: ['map', '$bloqueio', BLQ] } }
    ],
    results: [
      { id: 'decisao', label: 'Preventiva', expr: '$decisaoTxt', type: 'kpi', cond: 'prova do crime, indícios de autoria, perigo da liberdade, contemporaneidade e fundamentação concreta são premissas que você marcou; no caso real dependem de prova e de valoração do juiz.' },
      { id: 'motivo', label: 'Primeiro portão que trava', expr: '$motivoTxt', type: 'kpi' },
      { id: 'adm', label: 'Admissibilidade no modelo (art. 313)', expr: ['if', '$admissivel', 'Presente', 'Ausente'], type: 'row' },
      { id: 'rev', label: 'Revisão nonagesimal', expr: '$prazoTxt', type: 'row', hideWhen: ['not', '$manutencao'] }
    ],
    key: ['decisao', 'motivo'],
    predict: { result: 'decisao', pergunta: 'Neste caso, a preventiva é cabível?' },
    invariants: [
      { id: 'cabe-exige', t: 'Se a preventiva é cabível, todos os portões foram superados', when: '$cabe', expr: ['and', '$provOk', '$fumus', '$temPeric', '$contempOk', '$fundOk', '$admissivel', ['not', '$medidasSuficientes']] },
      { id: 'sem-bloqueio', t: 'Sem bloqueio, a preventiva cabe', when: ['eq', '$bloqueio', 'nenhum'], expr: '$cabe' }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      {
        id: 'flow', type: 'tree', title: 'Portões da preventiva', nodes: [
          { id: 'n1', label: 'Manutenção ou decretação provocada?', kind: 'q', ask: 'exame', text: 'Na manutenção, examine os requisitos atuais sem exigir novo pedido. Na decretação, confira a iniciativa do legitimado.', b: ['cpp311', 'stj-sum676'] },
          { id: 'n2', label: 'Prova do crime e indício de autoria?', kind: 'q', ask: 'indicios', text: 'Fumus comissi delicti.', b: ['cpp312'] },
          { id: 'n3', label: 'Perigo da liberdade?', kind: 'q', ask: 'periculum', text: 'Ordem pública ou econômica, instrução ou aplicação da lei penal.', b: ['cpp312'] },
          { id: 'n4', label: 'Perigo contemporâneo?', kind: 'q', ask: 'contemporaneo', text: 'O perigo deve ser atual.', b: ['cpp312'] },
          { id: 'n5', label: 'Fundamentação concreta?', kind: 'q', ask: 'fundConcreta', text: 'Fatos individualizados, não fórmula genérica.', b: ['cpp315'] },
          { id: 'n6', label: 'Hipótese do art. 313?', kind: 'q', ask: 'doloso', text: 'Confira a pena máxima do crime doloso, a condenação anterior por outro crime doloso com a ressalva do art. 64, I, do CP, a proteção em violência doméstica e familiar ou a dúvida de identidade (§ 1º). Os incisos V e VI exigem análise separada.', b: ['cpp313'] },
          { id: 'n7', label: 'Medidas do art. 319 bastam?', kind: 'q', ask: 'medidasSuficientes', text: 'A preventiva é subsidiária.', b: ['cpp282', 'cpp319'] },
          { id: 'ok', label: 'Preventiva cabível', kind: 'end', text: 'Confira a fase e o título para saber se incide a revisão periódica. O cabimento em tese não impõe a manutenção.', b: ['cpp316', 'stf-adi6581'] },
          { id: 'x1', label: 'Não cabe: provocação', kind: 'end', text: 'Confira se houve iniciativa legítima e se o pedido basta na leitura examinada.', b: ['cpp311', 'stj-sum676', 'stj-hc1093285', 'stj-hc1116419'] },
          { id: 'x2', label: 'Não cabe: sem fumus', kind: 'end', text: 'Falta prova do crime ou indício de autoria.', b: ['cpp312'] },
          { id: 'x3', label: 'Não cabe: sem perigo', kind: 'end', text: 'Falta periculum libertatis.', b: ['cpp312'] },
          { id: 'x4', label: 'Não cabe: perigo remoto', kind: 'end', text: 'Falta contemporaneidade.', b: ['cpp312'] },
          { id: 'x5', label: 'Não cabe: fundamentação genérica', kind: 'end', text: 'Falta fundamentação concreta.', b: ['cpp315'] },
          { id: 'x6', label: 'Não cabe: inadmissível', kind: 'end', text: 'Nenhuma hipótese simulada. Confira separadamente os incisos V e VI.', b: ['cpp313'] },
          { id: 'x7', label: 'Medida diversa da prisão', kind: 'end', text: 'Aplica-se o art. 319.', b: ['cpp319'] }
        ],
        edges: [
          { f: 'n1', t: 'x1', l: 'Não', w: ['not', '$provOk'] }, { f: 'n1', t: 'n2', l: 'Sim', w: '$provOk' },
          { f: 'n2', t: 'x2', l: 'Não', w: ['not', '$fumus'] }, { f: 'n2', t: 'n3', l: 'Sim', w: '$fumus' },
          { f: 'n3', t: 'x3', l: 'Não', w: ['not', '$temPeric'] }, { f: 'n3', t: 'n4', l: 'Sim', w: '$temPeric' },
          { f: 'n4', t: 'x4', l: 'Não', w: ['not', '$contempOk'] }, { f: 'n4', t: 'n5', l: 'Sim', w: '$contempOk' },
          { f: 'n5', t: 'x5', l: 'Não', w: ['not', '$fundOk'] }, { f: 'n5', t: 'n6', l: 'Sim', w: '$fundOk' },
          { f: 'n6', t: 'x6', l: 'Não', w: ['not', '$admissivel'] }, { f: 'n6', t: 'n7', l: 'Sim', w: '$admissivel' },
          { f: 'n7', t: 'x7', l: 'Sim', w: '$medidasSuficientes' }, { f: 'n7', t: 'ok', l: 'Não', w: ['not', '$medidasSuficientes'] }
        ]
      },
      {
        id: 'cmp', type: 'comparison', title: 'Hipóteses do art. 313', items: [
          { id: 'i', label: 'Inciso I', a: ['and', '$doloso', ['gt', '$penaMaxAnos', 4]] }, { id: 'ii', label: 'Inciso II', a: '$condenadoDoloso' }, { id: 'iii', label: 'Inciso III', a: '$violDomestica' }, { id: 'pu', label: '§ 1º', a: '$duvidaIdentidade' }
        ],
        rows: [
          { l: 'Hipótese', v: { i: 'Crime doloso com pena privativa de liberdade máxima superior a quatro anos', ii: 'Condenação definitiva por outro crime doloso, observada a ressalva do art. 64, I, do CP', iii: 'Violência doméstica e familiar contra mulher, criança, adolescente, idoso, enfermo ou pessoa com deficiência, para garantir medidas protetivas de urgência', pu: 'Dúvida sobre a identidade civil, ou falta de elementos para esclarecê-la' }, b: ['cpp313'] },
          { l: 'Efeito', v: { i: 'Admite a preventiva, se presentes os demais requisitos', ii: 'Admite a preventiva, se presentes os demais requisitos', iii: 'Admite a preventiva, se presentes os demais requisitos', pu: 'Exige os demais requisitos. Liberdade imediata após a identificação, salvo outra hipótese que justifique a prisão' }, b: ['cpp313'] }
        ]
      },
      { id: 'linha', type: 'linha-normativa', title: 'Evolução normativa', marcos: { ato: 'Decisão que decreta ou converte', julgamento: 'Exame da prisão' } },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [audiencia(false), arquivo(true), audiencia(true), arquivo(false)] }
    ],
    recall: [
      { id: 'q-fase-lei', leitura: 'lei', div: 'caut-revisao', par: 'q-fase', q: 'Sem limite de fase no texto do art. 316, incidiria a revisão de 90 dias?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$revisaoIncide', 'sim', 'nao'], expl: 'O parágrafo único não explicita uma fase final.', b: ['cpp316'] },
      { id: 'q-fase', div: 'caut-revisao', q: 'Segundo o STF, a revisão periódica incide sobre esta preventiva decorrente da condenação em apelação?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$revisaoIncide', 'sim', 'nao'], expl: 'Encerrada a cognição plena, esse título fica fora do dever periódico. Persiste o controle de legalidade.', b: ['stf-adi6581'] },
      { id: 'q-lmp-lei', leitura: 'lei', div: 'caut-iniciativa', par: 'q-lmp', q: 'O art. 20 isolado admite preventiva de ofício?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$iniciativaOk', 'sim', 'nao'], expl: 'A expressão permanece no texto. É leitura isolada, afastada pelo STJ.', b: ['lmp20'] },
      { id: 'q-lmp', div: 'caut-iniciativa', q: 'Segundo o STJ, o juiz pode decretar essa preventiva por iniciativa própria?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$iniciativaOk', 'sim', 'nao'], expl: 'A Lei Maria da Penha não dispensa provocação para a prisão.', b: ['stj-rhc145225', 'stj-sum676'] },
      { id: 'q-pedido-lei', leitura: 'lei', div: 'caut-pedido', par: 'q-pedido', q: 'Na leitura estrita do art. 311, pedir só cautelares do art. 319 basta para provocar o exame da preventiva?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$pedidoOk', 'sim', 'nao'], expl: 'No AgRg no HC 1.093.285/SP, a 5ª Turma exigiu pedido específico de prisão. O MP pediu apenas medidas alternativas.', b: ['cpp311', 'stj-hc1093285'] },
      { id: 'q-pedido', div: 'caut-pedido', q: 'Na leitura ampla selecionada, esse pedido basta para provocar o exame da preventiva?', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$pedidoOk', 'sim', 'nao'], expl: 'No AgRg no HC 1.116.419/DF, a 6ª Turma considerou suficiente a provocação para examinar a prisão. Os demais requisitos continuam exigíveis.', b: ['stj-hc1116419'] },
      { id: 'q-dec', q: 'Neste caso, a preventiva é cabível?', opts: O([['Cabível', 'Sim'], ['Não cabível', 'Não']]), correct: '$decisaoTxt', expl: 'Primeiro portão que trava: {motivoTxt}.', b: ['cpp312', 'cpp313'] },
      { id: 'q-ofi', q: 'O juiz pode converter o flagrante em preventiva por iniciativa própria?', opts: O([['nao', 'Não'], ['sim', 'Sim']]), correct: 'nao', expl: 'Súmula 676 do STJ.', b: ['stj-sum676'] },
      { id: 'q-rev', q: 'A inobservância da revisão de 90 dias revoga automaticamente a preventiva?', when: ['or', '$revisaoHoje', '$revisaoVencida'], opts: O([['nao', 'Não'], ['sim', 'Sim']]), correct: 'nao', expl: 'O prazo vence no 90º dia. O atraso exige reavaliação judicial e não implica soltura automática nem presume legalidade.', b: ['stf-adi6581'] }
    ],
    cases: [{ id: 'c1', titulo: 'Flagrante e conversão', partes: ['Exame de preventiva. Pena máxima do crime: ', { v: 'penaMaxAnos' }, ' anos. Exame selecionado: ', { v: 'exame' }, '. ', { t: 'Preventiva: {motivoTxt}.' }], pergunta: 'Reduza a pena máxima a quatro anos e depois marque uma das demais hipóteses simuladas do art. 313.' }],
    tests: [
      { n: 'CAUT-1 incide só pela letra após condenação em apelação', s: { exame: 'manutencao', faseTitulo: 'apelacao', diasSemRevisao: 100, indicios: false }, e: { prazoTxt: 'Inaplicável', cabe: false }, lei: { prazoTxt: 'Em atraso', cabe: false } },
      { n: 'CAUT-1 foro originário', s: { exame: 'manutencao', faseTitulo: 'foro', diasSemRevisao: 91 }, e: { revisaoVencida: true }, lei: { revisaoVencida: true } },
      { n: 'CAUT-2 iniciativa autônoma na lei especial', s: { provocacao: 'deOficio', mariaPenha: true }, e: { cabe: false }, lei: { cabe: true }, msgs: ['m-prov'] },
      { n: 'CAUT-2 art. 313 III não presume lei especial', s: { provocacao: 'deOficio', violDomestica: true }, e: { cabe: false }, lei: { cabe: false } },
      { n: 'CAUT-3 referência estrita', s: { provocacao: 'alternativas' }, e: { cabe: false }, lei: { cabe: false }, msgs: ['m-pedido'], nomsgs: ['m-prov'] },
      { n: 'CAUT-3 corrente ampla sem cumular iniciativa', s: { provocacao: 'alternativas', corrente: 'ampla', mariaPenha: true }, e: { cabe: true }, lei: { cabe: false }, msgs: ['m-pedido'] },
      { n: 'CAUT-3 preserva subsidiariedade', s: { provocacao: 'alternativas', corrente: 'ampla', medidasSuficientes: true }, e: { bloqueio: 'subsidiariedade', cabe: false }, lei: { bloqueio: 'provocacao', cabe: false } },
      { n: 'Manutenção ignora pedido inicial', s: { exame: 'manutencao', provocacao: 'alternativas', corrente: 'ampla' }, e: { alternativas: false, cabe: true }, lei: { cabe: true }, nomsgs: ['m-pedido'] },
      { n: 'Decretação não inicia relógio por inferência', s: { diasSemRevisao: 100 }, e: { revisaoIncide: false, revisaoVencida: false }, nomsgs: ['m-rev', 'm-manter'] },
      { n: 'Atraso independe do perigo atual e de novo pedido', s: { exame: 'manutencao', provocacao: 'deOficio', periculum: 'nenhum', diasSemRevisao: 91 }, e: { cabe: false, bloqueio: 'periculum', prazoTxt: 'Em atraso' }, msgs: ['m-rev', 'm-per'], nomsgs: ['m-prov'] },
      { n: 'Foro originário ainda em curso', s: { exame: 'manutencao', faseTitulo: 'foro', diasSemRevisao: 89 }, e: { prazoTxt: 'No prazo' } },
      { n: 'Condenação em apelação com preventiva própria', s: { exame: 'manutencao', faseTitulo: 'apelacao', diasSemRevisao: 100 }, e: { prazoTxt: 'Inaplicável', revisaoVencida: false }, nomsgs: ['m-rev'] },
      { n: 'Art. 313, I: pena máxima de 4,5 anos admite', s: { penaMaxAnos: 4.5 }, e: { admissivel: true, cabe: true } },
      { n: 'Art. 316: 91 dias sem revisão', s: { exame: 'manutencao', diasSemRevisao: 91 }, e: { revisaoVencida: true }, msgs: ['m-rev'] },
      { n: 'Pena de 5 anos com dúvida de identidade: admissível pelo inciso I, não só pelo §1º', s: { penaMaxAnos: 5, duvidaIdentidade: true }, e: { soDuvida: false }, nomsgs: ['m-duvida'] },
      { n: 'Pena de 4 anos com dúvida de identidade: só pelo §1º', s: { penaMaxAnos: 4, duvidaIdentidade: true }, e: { soDuvida: true, admissivel: true }, msgs: ['m-duvida'] },
      { n: 'Cenário padrão: cabível', s: {}, e: { cabe: true, decisaoTxt: 'Cabível', bloqueio: 'nenhum', motivoTxt: 'Nenhum: preventiva cabível', admissivel: true }, msgs: ['m-ok'], nomsgs: ['m-prov', 'm-fumus', 'm-per', 'm-cont', 'm-fund', 'm-adm', 'm-sub', 'm-duvida', 'm-rev'] },
      { n: 'Decretação de ofício trava primeiro', s: { provocacao: 'deOficio', indicios: false }, e: { bloqueio: 'provocacao', motivoTxt: 'Provocação ilegítima', cabe: false }, msgs: ['m-prov'], nomsgs: ['m-fumus', 'm-ok'] },
      { n: 'Art. 313, § 1º não supre o art. 312', s: { penaMaxAnos: 4, duvidaIdentidade: true, indicios: false }, e: { soDuvida: true, admissivel: true, cabe: false, decisaoTxt: 'Não cabível', bloqueio: 'fumus', motivoTxt: 'Falta prova do crime ou indício de autoria' }, msgs: ['m-fumus'], nomsgs: ['m-duvida', 'm-ok'] },
      { n: 'Sem indício de autoria', s: { indicios: false }, e: { bloqueio: 'fumus' }, msgs: ['m-fumus'] },
      { n: 'Sem perigo', s: { periculum: 'nenhum' }, e: { bloqueio: 'periculum', motivoTxt: 'Falta perigo da liberdade', temPeric: false }, msgs: ['m-per'] },
      { n: 'Perigo remoto', s: { contemporaneo: false }, e: { bloqueio: 'contemporaneidade', motivoTxt: 'Perigo não contemporâneo' }, msgs: ['m-cont'] },
      { n: 'Fundamentação genérica', s: { fundConcreta: false }, e: { bloqueio: 'fundamentacao', motivoTxt: 'Fundamentação não concreta' }, msgs: ['m-fund'] },
      { n: 'Pena máxima de 4 anos não admite', s: { penaMaxAnos: 4 }, e: { bloqueio: 'admissibilidade', motivoTxt: 'Nenhuma hipótese modelada do art. 313', admissivel: false }, msgs: ['m-adm'], nomsgs: ['m-duvida', 'm-ok'] },
      { n: 'Condenação anterior por doloso admite', s: { penaMaxAnos: 4, condenadoDoloso: true }, e: { cabe: true } },
      { n: 'Violência doméstica admite', s: { penaMaxAnos: 2, violDomestica: true }, e: { cabe: true } },
      { n: 'Dúvida de identidade admite, com cautela', s: { penaMaxAnos: 2, duvidaIdentidade: true }, e: { cabe: true, soDuvida: true }, msgs: ['m-duvida'] },
      { n: 'Medidas diversas bastam', s: { medidasSuficientes: true }, e: { bloqueio: 'subsidiariedade', motivoTxt: 'Medidas diversas da prisão bastam' }, msgs: ['m-sub'] },
      { n: 'Revisão em atraso não revoga', s: { exame: 'manutencao', diasSemRevisao: 100 }, e: { cabe: true, revisaoVencida: true }, msgs: ['m-rev'] },
      { n: 'Revisão no prazo', s: { exame: 'manutencao', diasSemRevisao: 90 }, e: { revisaoVencida: false, prazoTxt: 'Vence hoje' }, msgs: ['m-hoje'], nomsgs: ['m-rev'] }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
