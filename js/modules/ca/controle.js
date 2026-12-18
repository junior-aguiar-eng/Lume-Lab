/* Microecossistema: Controle de constitucionalidade (Constitucional). Via, ação, competência e efeitos como consequência das escolhas. */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  var viaC = ['eq', '$via', 'concentrada'], viaD = ['eq', '$via', 'difusa'];
  var concentradaSTF = ['and', viaC, ['or', ['eq', '$ato', 'lei_federal'], ['eq', '$parametro', 'cf']]];
  var objetoADI = ['and', concentradaSTF, ['ne', '$ato', 'lei_municipal'], ['or', ['ne', '$ato', 'lei_federal'], ['eq', '$pretensao', 'declarar']]];
  var simNao = O([['nao', 'Não'], ['sim', 'Sim']]);
  var efeitoRevogacao = O([['sim', 'Sim, a ação fica prejudicada'], ['nao', 'Não, prossegue necessariamente'], ['lacuna', 'Sem resposta expressa']]);
  var ACAO = { ADI: 'Ação direta de inconstitucionalidade (ADI)', ADC: 'Ação declaratória de constitucionalidade (ADC)', ADPF: 'Arguição de descumprimento de preceito fundamental (ADPF)', LOCAL: 'Consultar a disciplina estadual da recepção', REP: 'Representação de inconstitucionalidade (CE)', INC: 'Controle incidental, no curso de um processo' };
  function imprensa(ano) {
    var anterior = ano < 1988;
    return {
      id: 'imprensa-' + ano, title: 'O jornal da associação de moradores',
      facts: 'A associação de moradores de Arvoredo foi intimada a obter licença do Ministério da Justiça para imprimir seu jornal. A exigência vem de lei federal editada em ' + ano + ', ainda aplicada em sua redação original. A controvérsia alcança publicações em todo o país. O procurador-geral da República pretende levar ao STF, em processo objetivo, a incompatibilidade material da exigência com a liberdade de imprensa garantida pela Constituição de 1988. Considere que as ações individuais em curso são insuficientes para sanar a lesão em caráter geral.',
      state: { via: 'concentrada', ato: 'lei_federal', momento: anterior ? 'anterior_cf88' : 'vigente', parametro: 'cf', pretensao: 'declarar', legitimado: 'pgr' },
      outcome: { label: 'Qual instrumento o PGR deve empregar no STF?', correct: '$acaoId', options: O([['ADI', 'Ação direta de inconstitucionalidade'], ['ADPF', 'Arguição de descumprimento de preceito fundamental']]) },
      question: 'Qual tese articula o momento da edição da lei com a escolha da via?',
      correct: ['if', ['eq', '$acaoId', 'ADPF'], 'recepcao', 'validade'],
      options: [
        { v: 'validade', l: 'A exigência nasceu sob a Constituição invocada. O parâmetro já vinculava o legislador quando a lei foi editada.', feedback: 'O controle originário de validade em face da Constituição de 1988 pressupõe que ela já vigorasse na edição da lei.' },
        { v: 'imprensa', l: 'A natureza fundamental da liberdade de imprensa torna a ADPF a via prioritária mesmo quando cabe ADI.', feedback: 'O caráter fundamental do preceito não elimina a subsidiariedade da ADPF. A existência de ADI apta a sanar a lesão afasta essa via.' },
        { v: 'recepcao', l: 'A Constituição invocada sobreveio à lei. A recepção de seu conteúdo pode ser examinada em ADPF, observada a subsidiariedade.', feedback: 'A recepção só se coloca quando a lei precede o novo parâmetro constitucional.' },
        { v: 'data-ato', l: 'A intimação recente faz da exigência uma norma posterior a 1988, qualquer que seja a data da lei.', feedback: 'A intimação aplica a lei. A data desse ato individual não altera a época da edição do diploma impugnado.' }
      ],
      issue: 'A lei é questionada quanto à validade originária ou à sua recepção por uma Constituição posterior?',
      rule: 'A publicação de veículo impresso de comunicação independe de licença de autoridade (CF, art. 220, § 6º). A ADI no STF alcança lei federal ou estadual posterior ao parâmetro constitucional (CF, art. 102, I, a). A ADPF pode examinar a recepção de direito pré-constitucional quando presente lesão a preceito fundamental e ausente outro meio eficaz (Lei 9.882/1999, arts. 1º e 4º, § 1º).',
      explanation: 'O PGR impugna a lei de ' + ano + ', e não apenas a intimação da associação. ' + (anterior ? 'A exigência precede a Constituição de 1988. A controvérsia é relevante e as medidas individuais descritas não resolvem a lesão de forma abrangente.' : 'A exigência surgiu sob a Constituição de 1988. A ADI permite confrontar diretamente o texto federal com o parâmetro então vigente.'),
      conclusion: anterior ? 'Cabe ADPF para pedir o reconhecimento da não recepção da exigência.' : 'Cabe ADI para pedir a declaração de inconstitucionalidade da exigência.',
      basis: ['cf220-6', 'cf102-i-a', 'cf103', 'stf-recepcao', 'lei9882-1', 'lei9882-4']
    };
  }

  function licenca(orgao) {
    var camara = orgao === 'fracionario';
    return {
      id: 'licenca-' + orgao, title: 'A taxa no processo da livraria',
      facts: 'Uma livraria pede a anulação de lançamento de taxa municipal. O órgão julgador conclui que a lei de 2022, se aplicada, impõe a cobrança, mas considera o dispositivo incompatível com a Constituição. A questão é inédita no plenário e no órgão especial do tribunal, e o plenário do STF tampouco se pronunciou sobre ela. ' + (camara ? 'O processo está em apelação perante uma câmara de três desembargadores do Tribunal de Justiça.' : 'O processo aguarda sentença do juiz de primeiro grau.'),
      state: { via: 'difusa', ato: 'lei_municipal', parametro: 'cf', orgao: orgao },
      outcome: { label: 'O órgão que recebeu o processo pode afastar a lei diretamente por esse fundamento?', correct: ['if', '$fracDeclara', 'remeter', 'decidir'], options: O([['decidir', 'Sim, ao julgar o pedido da livraria'], ['remeter', 'Não, deve submeter a questão constitucional ao plenário ou ao órgão especial']]) },
      question: 'Qual argumento justifica o procedimento nesse estágio?',
      correct: ['if', '$fracDeclara', 'colegio', 'singular'],
      options: [
        { v: 'nome', l: 'O julgador sempre pode dispensar a lei se registrar apenas que deixa de aplicá-la, sem declarar a inconstitucionalidade.', feedback: 'A SV 10 alcança justamente o afastamento por fundamento constitucional que o órgão fracionário deixa de chamar de declaração.' },
        { v: 'colegio', l: 'Para afastar a lei neste processo, o órgão julgador deve remeter a questão ao plenário ou ao órgão especial do tribunal.', feedback: 'A causa ainda está em primeiro grau. O art. 97 da Constituição não exige que o juiz singular instaure incidente perante o TJ.' },
        { v: 'direta', l: 'Lei municipal só pode ser afastada por representação de inconstitucionalidade no Tribunal de Justiça.', feedback: 'A representação estadual é via objetiva. A defesa contra um lançamento admite controle incidental no próprio processo.' },
        { v: 'singular', l: 'Quem julga estes autos pode afastar a lei diretamente ao decidir o lançamento, sem remessa ao plenário.', feedback: 'Neste caso, quem julga é a câmara do TJ. Ela pretende acolher a arguição e inexiste pronunciamento anterior que dispense o incidente previsto no art. 949 do CPC.' }
      ],
      issue: 'Quem pode apreciar a questão constitucional incidental indispensável ao julgamento do lançamento?',
      rule: 'O art. 97 da Constituição exige maioria absoluta dos membros do tribunal ou de seu órgão especial para a declaração de inconstitucionalidade. A SV 10 abrange o afastamento da incidência da lei por fundamento constitucional, ainda que sem declaração expressa.',
      explanation: camara ? 'A câmara acolhe a arguição e submete a questão ao plenário ou ao órgão especial (CPC, art. 949, II e parágrafo único). A maioria absoluta é necessária para declarar a inconstitucionalidade. O enunciado exclui precedente que dispensaria a remessa.' : 'O juiz singular decide a pretensão individual da livraria. A questão constitucional é premissa da sentença, e o art. 97 não exige remessa pelo juiz ao tribunal.',
      conclusion: camara ? 'A câmara submete a questão ao plenário ou ao órgão especial e, definida a questão constitucional, prossegue no julgamento da apelação.' : 'O juiz pode afastar a lei ao decidir o lançamento discutido. A sentença, em regra, produz efeitos entre as partes.',
      basis: ['cf97', 'sv10', 'cpc949']
    };
  }

  L.registry.register({
    id: 'ca.controle', area: 'ca', titulo: 'Controle de constitucionalidade',
    pergunta: 'Qual ação de controle cabe, e quem pode propor?',
    assuntos: ['constitucionalidade'], termos: ['ADI', 'ADC', 'ADPF', 'controle difuso'],
    sub: 'Do ato impugnado à ação cabível, ao órgão competente e aos efeitos da decisão',
    oque: 'Defina o ato, o parâmetro e a via. O laboratório indica a ação, quem a julga, quem pode propô-la e que efeitos a decisão produz. Mude o ato de federal para municipal e observe a ação trocar.',
    vars: [
      { id: 'via', label: 'Via', type: 'select', def: 'concentrada', options: O([['concentrada', 'Concentrada (abstrata)'], ['difusa', 'Difusa (incidental)']]) },
      { id: 'ato', label: 'Ato impugnado', type: 'select', def: 'lei_federal', options: O([['lei_federal', 'Lei ou ato normativo federal'], ['lei_estadual', 'Lei ou ato normativo estadual'], ['lei_municipal', 'Lei ou ato normativo municipal']]) },
      { id: 'parametro', label: 'Parâmetro de controle', type: 'select', def: 'cf', options: O([['cf', 'Constituição Federal'], ['ce', 'Constituição Estadual']]), showWhen: ['ne', '$ato', 'lei_federal'] },
      { id: 'momento', label: 'Situação do ato', type: 'select', def: 'vigente', options: O([['vigente', 'Em vigor'], ['revogada', 'Revogado depois da propositura'], ['anterior_cf88', 'Anterior à Constituição de 1988, na redação original']]), showWhen: viaC,
        help: 'Compare a edição original com a Constituição de 1988. Reedição, alteração material ou confronto com emenda posterior exigem exame próprio.' },
      { id: 'pretensao', label: 'O que se pede', type: 'select', def: 'declarar', options: O([['declarar', 'Declarar a inconstitucionalidade'], ['confirmar', 'Declarar a constitucionalidade']]), showWhen: ['and', viaC, ['eq', '$ato', 'lei_federal']] },
      { id: 'legitimado', label: 'Quem propõe', type: 'select', def: 'universal', options: O([['universal', 'Legitimado universal não especificado'], ['pgr', 'Procurador-Geral da República (PGR)'], ['especial', 'Legitimado que prova pertinência temática (Governador, Mesa de assembleia, entidade de classe nacional)'], ['confederacao', 'Confederação sindical nacional regularmente constituída e representativa'], ['nenhum', 'Sem legitimidade ativa (cidadão, pessoa jurídica comum)']]), showWhen: concentradaSTF },
      { id: 'pertinencia', label: 'Vínculo entre a norma e os fins institucionais da confederação', type: 'select', def: 'incerta',
        options: O([['incerta', 'Prova insuficiente ou não informada'], ['presente', 'Vínculo direto comprovado'], ['ausente', 'Ausência comprovada de vínculo']]),
        showWhen: ['and', objetoADI, ['eq', '$momento', 'vigente'], ['eq', '$legitimado', 'confederacao']] },
      { id: 'revogacao', label: 'Como ocorreu a revogação na ADI?', type: 'select', def: 'ressalva',
        options: O([['ressalva', 'Dados insuficientes ou ressalva'], ['integral', 'Revogação integral de lei permanente, comunicada antes do início do julgamento, sem reprodução ou indícios de fraude']]),
        help: 'Para comparar as leituras, selecione lei estadual, Constituição Federal e PGR. Reserve para exame próprio a revogação parcial, a reprodução do conteúdo, os indícios de fraude, a comunicação tardia, o exaurimento de lei temporária ou os efeitos concretos residuais.',
        showWhen: ['and', objetoADI, ['eq', '$momento', 'revogada']] },
      { id: 'modulacao', label: 'Modulação de efeitos por dois terços', type: 'bool', def: false, showWhen: concentradaSTF },
      { id: 'orgao', label: 'Quem decide o caso concreto', type: 'select', def: 'fracionario', options: O([['juiz', 'Juiz de primeiro grau'], ['fracionario', 'Órgão fracionário de tribunal (turma ou câmara)'], ['plenario', 'Plenário ou órgão especial do tribunal'], ['stf', 'STF, em recurso extraordinário']]), showWhen: viaD }
    ],
    divergencias: [
      { id: 'ctl-pertinencia', situacao: 'restricao', st: 'validada', resultados: ['situ'],
        textos: ['cf:103', 'lei9868:2'], lei: ['cf103', 'lei9868-2'], aplicacao: ['stf-pertinencia'],
        hipotese: 'apenas pelo rol, sem o requisito jurisprudencial',
        porque: 'Os dois incisos IX incluem a confederação sindical. O STF exige também vínculo direto entre seus fins institucionais e a norma impugnada. Aqui a ausência desse vínculo foi comprovada (ADI 7.907 AgR).' },
      { id: 'ctl-recepcao', situacao: 'restricao', st: 'validada', resultados: ['adi'],
        textos: ['cf:102'], lei: ['cf102-i-a'], aplicacao: ['stf-recepcao', 'lei9882-1', 'lei9882-4'],
        hipotese: 'leitura ampla sem corte temporal, afastada pelo STF',
        porque: 'O art. 102, I, a, menciona a origem federal ou estadual sem explicitar o corte temporal. O STF exclui a ADI contra a redação anterior à Constituição de 1988 por se tratar de recepção (ADI 2 e ADI 5.565 AgR). A ADPF permanece condicionada a seus próprios requisitos.' },
      { id: 'ctl-revogacao', situacao: 'integracao', st: 'validada', resultados: ['situ'],
        textos: ['cf:102'], lei: ['cf102-i-a'], aplicacao: ['stf-perda-objeto'],
        porque: 'A Constituição e a Lei 9.868 não especificam o efeito da revogação superveniente. O STF reconhece em regra a perda do objeto da ADI (ADI 1.302). Nesta ADI do PGR, a lei estadual permanente foi revogada integralmente, com comunicação antes do início do julgamento, sem reprodução do conteúdo ou indícios de fraude. Há exceções (ADI 7.257 ED).' }
    ],
    rules: [
      {
        id: 'base', set: {
          isFed: ['eq', '$ato', 'lei_federal'],
          paramCE: ['and', ['not', ['eq', '$ato', 'lei_federal']], ['eq', '$parametro', 'ce']],
          pretEf: ['if', ['eq', '$ato', 'lei_federal'], '$pretensao', 'declarar'],
          anterior: ['and', viaC, ['eq', '$momento', 'anterior_cf88']],
          local: ['and', '$anterior', '$paramCE'],
          acaoId: ['if', viaD, 'INC', ['if', '$local', 'LOCAL', ['if', '$paramCE', 'REP', ['if', ['or', '$anterior', ['eq', '$ato', 'lei_municipal']], 'ADPF', ['if', ['eq', '$pretEf', 'confirmar'], 'ADC', 'ADI']]]]],
          adiAdc: ['in', '$acaoId', 'ADI', 'ADC'],
          leg: ['if', '$paramCE', 'na', '$legitimado'],
          pert: ['and', viaC, ['in', '$leg', 'especial', 'confederacao']],
          semLeg: ['and', viaC, ['eq', '$leg', 'nenhum']],
          revogada: ['and', viaC, ['eq', '$momento', 'revogada']],
          revogacaoSimples: ['and', '$revogada', ['eq', '$acaoId', 'ADI'], ['eq', '$revogacao', 'integral']],
          ressalva: ['and', '$revogada', ['not', '$revogacaoSimples']],
          fracDeclara: ['and', viaD, ['eq', '$orgao', 'fracionario']]
        }
      },
      { id: 'pertinencia-adi', div: 'ctl-pertinencia',
        set: { impedimentoPert: ['eq', '$pertinencia', 'ausente'] },
        lei: { impedimentoPert: false } },
      { id: 'recepcao', div: 'ctl-recepcao',
        set: { adiDisponivel: ['eq', '$acaoId', 'ADI'] },
        lei: { adiDisponivel: ['or', ['eq', '$acaoId', 'ADI'], ['and', '$anterior', objetoADI]] } },
      { id: 'revogacao-adi', div: 'ctl-revogacao',
        set: { prejudicada: '$revogacaoSimples' },
        // Só o contraste exige PGR e lei estadual. A aplicação geral permanece nos estudos anteriores.
        lei: { prejudicada: ['if', ['and', '$revogacaoSimples', ['eq', '$ato', 'lei_estadual'], ['eq', '$leg', 'pgr']], null, '$revogacaoSimples'] } },
      {
        id: 'admissao', set: {
          ilegit: ['or', '$semLeg', '$impedimentoPert'],
          admissivel: ['not', ['or', '$revogada', '$local', '$ilegit']],
          indet: ['or', '$local', '$ressalva', ['and', '$pert', ['eq', '$pertinencia', 'incerta'], ['not', '$revogada']]],
          situSTF: ['if', '$semLeg', 'Inadmissível: falta de legitimidade',
            ['if', '$impedimentoPert', 'Inadmissível: falta de pertinência temática',
              ['if', ['eq', '$acaoId', 'ADPF'], ['if', '$pert', 'Depende de pertinência temática, lesão ou ameaça a preceito fundamental e subsidiariedade', 'Depende de lesão ou ameaça a preceito fundamental e subsidiariedade'],
                ['if', '$indet', 'Admissível, se provada a pertinência temática',
                  ['if', ['eq', '$pertinencia', 'ausente'], 'Legitimada pelo rol', 'Admissível']]]]]
        }
      },
      {
        id: 'saida', set: {
          competencia: ['if', viaD, ['map', '$orgao', { juiz: 'Qualquer juiz, no caso concreto', fracionario: 'Plenário ou órgão especial do tribunal, por submissão do órgão fracionário', plenario: 'O próprio plenário ou órgão especial, por maioria absoluta', stf: 'O STF, em última instância, pelo recurso extraordinário' }], ['if', '$local', 'Depende do regime estadual', ['if', '$paramCE', 'Tribunal de Justiça do Estado', 'Supremo Tribunal Federal']]],
          efeitos: ['if', ['eq', '$acaoId', 'REP'], 'Consultar a disciplina estadual e a decisão do Tribunal de Justiça', ['if', viaD, 'Em regra entre as partes, com efeito retroativo; a lei continua no ordenamento', ['if', '$modulacao', 'Contra todos e vinculante, com efeitos limitados no tempo pela modulação', 'Contra todos e vinculante, em regra com efeito retroativo']]],
          situ: ['if', viaD, 'Controle incidental possível',
            ['if', '$local', 'Parâmetro exclusivamente estadual',
              ['if', '$ressalva', 'Revogação exige análise individual',
                ['if', '$revogacaoSimples', ['if', ['eq', '$prejudicada', true], 'Ação prejudicada', null], '$situSTF']]]]
        }
      },
      { id: 'm-dif', when: viaD, say: [{ k: 'lei', t: 'Qualquer juiz declara, em caso concreto', x: 'O controle difuso é feito por qualquer órgão judicial, como questão prejudicial, e a decisão alcança as partes do processo.', b: ['cf97'] }] },
      { id: 'm-frac', when: '$fracDeclara', say: [
        { k: 'lei', tone: 'alert', t: 'Reserva de plenário', x: 'Nesta hipótese a câmara acolhe a arguição de inconstitucionalidade. Sem pronunciamento anterior do plenário ou órgão especial do próprio tribunal ou do Plenário do STF sobre a questão, deve remetê-la ao plenário ou órgão especial. A declaração exige maioria absoluta.', b: ['cf97', 'cpc949'] },
        { k: 'juris', t: 'Afastamento por incompatibilidade constitucional', x: 'A reserva também alcança o afastamento da lei por fundamento constitucional sem declaração expressa. A mera interpretação da lei ou sua inaplicabilidade aos fatos não basta.', b: ['sv10'] }
      ] },
      { id: 'm-stf', when: ['and', viaD, ['eq', '$orgao', 'stf']], say: [{ k: 'lei', t: 'Suspensão pelo Senado', x: 'Depois de decisão definitiva do STF em controle difuso, compete ao Senado suspender a execução da lei no todo ou em parte, o que estende a eficácia a todos.', b: ['cf52-x'] }, { k: 'controversia', tone: 'warn', t: 'Papel do Senado', x: 'Há debate sobre se a suspensão ainda é necessária para que a decisão do STF tenha efeito geral. O laboratório mostra o texto constitucional e não assume posição.', b: ['cf52-x'] }] },
      { id: 'm-local', when: '$local', say: [{ k: 'simpl', fm: true, tone: 'warn', t: 'Limite da simulação estadual', x: 'A Constituição Estadual é o único parâmetro indicado. Examine a data e o conteúdo da carta estadual e as vias locais. Essa escolha não fundamenta ADPF no STF.', b: ['cf125-2', 'lei9882-1'] }] },
      { id: 'm-ant', when: ['and', '$anterior', ['not', '$paramCE']], say: [{ k: 'juris', t: 'Direito pré-constitucional', x: 'A incompatibilidade material com a Constituição de 1988 é questão de recepção. A ADI não cabe. A ADPF exige preceito fundamental, controvérsia relevante sobre a norma e ausência de outro meio eficaz.', b: ['stf-recepcao', 'lei9882-1', 'lei9882-4'] }] },
      { id: 'm-adi', when: '$adiAdc', say: [{ k: 'lei', t: 'Competência originária do STF', x: 'Cabe ao STF processar e julgar a ADI de lei ou ato normativo federal ou estadual e a ADC de lei ou ato normativo federal.', b: ['cf102-i-a'] }, { k: 'lei', t: 'Legitimados', x: 'Rol do art. 103: Presidente da República, Mesas do Senado e da Câmara, Mesa de assembleia legislativa, governador, PGR, Conselho Federal da OAB, partido com representação no Congresso e confederação sindical ou entidade de classe nacional.', b: ['cf103'] }] },
      { id: 'm-controv-adc', when: ['eq', '$acaoId', 'ADC'], say: [{ k: 'lei', t: 'Pressuposto da ADC', x: 'Neste cenário, a inicial demonstra controvérsia judicial relevante sobre a aplicação da disposição federal. A mera dúvida abstrata não satisfaz o requisito.', b: ['lei9868-14'] }] },
      { id: 'm-adc', when: ['and', viaC, ['not', '$isFed'], ['not', '$local']], say: [{ k: 'simpl', tone: 'warn', t: 'Pretensão de constitucionalidade', x: 'A ADC está prevista para lei ou ato normativo federal. Para atos estaduais e municipais, o laboratório considera apenas o pedido de inconstitucionalidade.', b: ['cf102-i-a'] }] },
      { id: 'm-pert', when: '$pert', say: [{ k: 'juris', tone: 'warn', t: 'Pertinência temática', x: 'Para legitimados especiais o STF exige vínculo direto entre a norma impugnada e as finalidades institucionais de quem propõe a ação. Prova insuficiente não demonstra ausência de vínculo.', b: ['stf-pertinencia', 'cf103'] }] },
      { id: 'm-sem-vinculo', when: '$impedimentoPert', say: [{ k: 'juris', tone: 'alert', t: 'Confederação sem pertinência temática', x: 'Embora integre o rol de legitimados, a confederação não pode propor esta ADI porque ficou provada a ausência de vínculo.', b: ['cf103', 'lei9868-2', 'stf-pertinencia'] }] },
      { id: 'm-ilegit', when: '$semLeg', say: [{ k: 'lei', tone: 'alert', t: 'Falta legitimidade ativa', x: 'Quem não consta do rol do art. 103 não propõe essa ação no STF. Em processo próprio, pode suscitar a questão pela via difusa.', b: ['cf103'] }] },
      { id: 'm-adpf', when: ['and', viaC, ['eq', '$acaoId', 'ADPF']], say: [{ k: 'lei', t: 'ADPF', x: 'Cabe contra ato do Poder Público e contra lei federal, estadual ou municipal, inclusive anterior à Constituição. Os legitimados são os da ADI.', b: ['lei9882-1', 'lei9882-2'] }, { k: 'lei', tone: 'warn', t: 'Subsidiariedade', x: 'A ADPF não é admitida quando houver outro meio eficaz para sanar a lesividade.', b: ['lei9882-4'] }] },
      { id: 'm-adpf-mun', when: ['and', viaC, ['eq', '$acaoId', 'ADPF'], ['eq', '$ato', 'lei_municipal'], ['ne', '$momento', 'anterior_cf88']], say: [{ k: 'juris', t: 'Lei municipal contra a Constituição Federal', x: 'Não cabe ADI no STF contra lei municipal. O STF tem admitido a ADPF, atendida a subsidiariedade.', b: ['stf-adpf-municipal'] }, { k: 'controversia', tone: 'warn', t: 'Alcance da subsidiariedade', x: 'Saber se o controle difuso é meio eficaz capaz de afastar a ADPF é ponto debatido. O laboratório não avalia a eficácia de outros meios.', b: ['lei9882-4'] }] },
      { id: 'm-rep', when: ['eq', '$acaoId', 'REP'], say: [{ k: 'lei', t: 'Representação no Tribunal de Justiça', x: 'Os Estados instituem a representação de inconstitucionalidade de leis estaduais ou municipais contra a Constituição Estadual, perante o TJ. A legitimidade ativa fica a cargo da Constituição Estadual, e não pode ser atribuída a um único órgão.', b: ['cf125-2'] }] },
      { id: 'm-prej', when: ['eq', '$prejudicada', true], say: [{ k: 'juris', tone: 'alert', t: 'Perda superveniente do objeto', x: 'A revogação integral da lei permanente, comunicada antes do início do julgamento, sem reprodução do conteúdo nem indícios de fraude, prejudica a ADI sem julgamento da validade da norma.', b: ['stf-perda-objeto'] }] },
      { id: 'm-ressalva', when: '$ressalva', say: [{ k: 'simpl', fm: true, tone: 'warn', t: 'Efeito da revogação em aberto', x: 'A regra geral aqui estudada se limita à ADI sem ressalvas. Confira a via, o momento da comunicação, a permanência do conteúdo, a natureza da lei e eventuais indícios de fraude.', b: ['stf-perda-objeto'] }] },
      { id: 'm-efeitos', when: ['and', '$adiAdc', '$admissivel'], say: [{ k: 'lei', t: 'Eficácia da decisão', x: 'A decisão definitiva de mérito em ADI e ADC produz eficácia contra todos e efeito vinculante.', b: ['cf102-2'] }] },
      { id: 'm-mod', when: ['and', '$adiAdc', '$admissivel', '$modulacao'], say: [{ k: 'lei', t: 'Modulação', x: 'Por razões de segurança jurídica ou excepcional interesse social, o STF, por dois terços de seus membros, pode restringir os efeitos da decisão ou fixar o momento em que ela passa a valer.', b: ['lei9868-27'] }] },
      { id: 'm-efeitos-adpf', when: ['and', ['eq', '$acaoId', 'ADPF'], '$admissivel'], say: [{ k: 'lei', t: 'Eficácia da decisão em ADPF', x: 'A decisão tem eficácia contra todos e vincula os demais órgãos do Poder Público.', b: ['lei9882-10'] }] },
      { id: 'm-mod-adpf', when: ['and', ['eq', '$acaoId', 'ADPF'], '$admissivel', '$modulacao'], say: [{ k: 'lei', t: 'Modulação em ADPF', x: 'Ao declarar a inconstitucionalidade, o STF pode limitar os efeitos ou definir quando começam a valer, por dois terços de seus membros, por segurança jurídica ou excepcional interesse social.', b: ['lei9882-11'] }] },
      { id: 'sintese', set: { acaoTxt: ['map', '$acaoId', ACAO] } }
    ],
    results: [
      { id: 'acao', label: 'Ação ou via', expr: '$acaoTxt', type: 'kpi' },
      { id: 'competencia', label: 'Quem julga', expr: '$competencia', type: 'kpi' },
      { id: 'situ', label: 'Situação', expr: '$situ', type: 'kpi' },
      { id: 'adi', label: 'Cabe ADI contra a redação original?', expr: ['if', '$adiDisponivel', 'Sim', 'Não'], type: 'row', hideWhen: ['not', ['and', '$anterior', objetoADI]] },
      { id: 'efeitos', label: 'Efeitos da decisão', expr: '$efeitos', type: 'row', hideWhen: ['or', ['not', '$admissivel'], ['eq', '$pertinencia', 'ausente']] }
    ],
    key: ['acao', 'competencia', 'situ'],
    predict: { result: 'acao', pergunta: 'Que ação ou via cabe neste cenário?' },
    invariants: [
      { id: 'adi-stf', t: 'ADI, ADC e ADPF correm no STF; representação, no TJ', expr: ['if', ['in', '$acaoId', 'ADI', 'ADC', 'ADPF'], ['eq', '$competencia', 'Supremo Tribunal Federal'], true] },
      { id: 'adc-federal', t: 'ADC só aparece para ato federal', when: ['eq', '$acaoId', 'ADC'], expr: '$isFed' }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      {
        id: 'flow', type: 'tree', title: 'Qual ação cabe?', nodes: [
          { id: 'v', label: 'Qual a via?', kind: 'q', ask: 'via', text: 'Concentrada, perante tribunal específico; ou difusa, em qualquer processo.', b: ['cf102-i-a', 'cf97'] },
          { id: 'd', label: 'Quem decide o caso?', kind: 'q', ask: 'orgao', text: 'A reserva de plenário atinge tribunais, não o juiz singular.', b: ['cf97', 'sv10'] },
          { id: 'inc', label: 'Controle incidental', kind: 'end', text: 'Efeito entre as partes; Senado pode suspender a lei após decisão definitiva do STF.', b: ['cf52-x'] },
          { id: 'm', label: 'Situação do ato', kind: 'q', ask: 'momento', text: 'A via e o parâmetro influem na análise da revogação e do direito anterior à CF/88.', b: ['stf-recepcao', 'stf-perda-objeto'] },
          { id: 'p', label: 'Ação prejudicada', kind: 'end', text: 'Perda do objeto da ADI por revogação integral sem ressalvas.', b: ['stf-perda-objeto'] },
          { id: 'ressalva', label: 'Análise individual', kind: 'end', text: 'A revogação foge à hipótese simples de ADI.', b: ['stf-perda-objeto'] },
          { id: 'local', label: 'Consultar a disciplina estadual', kind: 'end', text: 'Não se presume a via estadual para examinar a recepção.', b: ['cf125-2'] },
          { id: 'a1', label: 'ADPF', kind: 'end', text: 'Direito anterior à CF/88, se presentes lesão ou ameaça a preceito fundamental e subsidiariedade.', b: ['lei9882-1', 'lei9882-4'] },
          { id: 'f', label: 'Ato federal?', kind: 'q', ask: 'ato', text: 'Federal, estadual ou municipal.', b: ['cf102-i-a'] },
          { id: 'pr', label: 'O que se pede?', kind: 'q', ask: 'pretensao', text: 'Inconstitucionalidade (ADI) ou constitucionalidade (ADC).', b: ['cf102-i-a'] },
          { id: 'adi', label: 'ADI no STF', kind: 'end', text: 'Art. 102, I, a.', b: ['cf102-i-a'] },
          { id: 'adc', label: 'ADC no STF', kind: 'end', text: 'Ato federal e controvérsia judicial relevante sobre sua aplicação.', b: ['cf102-i-a', 'lei9868-14'] },
          { id: 'pa', label: 'Parâmetro: CF ou Constituição Estadual?', kind: 'q', ask: 'parametro', text: 'Estadual: representação no TJ. Federal: depende do ato.', b: ['cf125-2'] },
          { id: 'rep', label: 'Representação no TJ', kind: 'end', text: 'Art. 125, §2º.', b: ['cf125-2'] },
          { id: 'es', label: 'Ato estadual ou municipal?', kind: 'q', ask: 'ato', text: 'Estadual cabe em ADI; municipal, em ADPF.', b: ['cf102-i-a', 'lei9882-1'] },
          { id: 'adi2', label: 'ADI no STF', kind: 'end', text: 'Lei estadual contra a CF.', b: ['cf102-i-a'] },
          { id: 'a2', label: 'ADPF', kind: 'end', text: 'Lei municipal contra a CF.', b: ['lei9882-1', 'stf-adpf-municipal'] }
        ],
        edges: [
          { f: 'v', t: 'd', l: 'Difusa', w: viaD }, { f: 'd', t: 'inc', w: viaD },
          { f: 'v', t: 'm', l: 'Concentrada', w: viaC },
          { f: 'm', t: 'p', l: 'ADI sem ressalvas', w: ['eq', '$prejudicada', true] }, { f: 'm', t: 'ressalva', l: 'Demais revogações', w: '$ressalva' },
          { f: 'm', t: 'local', l: 'Anterior, só CE', w: '$local' }, { f: 'm', t: 'a1', l: 'Anterior, CF', w: ['and', '$anterior', ['not', '$paramCE']] }, { f: 'm', t: 'f', l: 'Em vigor', w: ['eq', '$momento', 'vigente'] },
          { f: 'f', t: 'pr', l: 'Federal', w: '$isFed' }, { f: 'pr', t: 'adi', l: 'Inconstitucionalidade', w: ['and', '$isFed', ['eq', '$pretEf', 'declarar']] }, { f: 'pr', t: 'adc', l: 'Constitucionalidade', w: ['and', '$isFed', ['eq', '$pretEf', 'confirmar']] },
          { f: 'f', t: 'pa', l: 'Estadual ou municipal', w: ['not', '$isFed'] }, { f: 'pa', t: 'rep', l: 'CE', w: '$paramCE' }, { f: 'pa', t: 'es', l: 'CF', w: ['and', ['not', '$isFed'], ['not', '$paramCE']] },
          { f: 'es', t: 'adi2', l: 'Estadual', w: ['eq', '$ato', 'lei_estadual'] }, { f: 'es', t: 'a2', l: 'Municipal', w: ['eq', '$ato', 'lei_municipal'] }
        ]
      },
      {
        id: 'map', type: 'map', title: 'Mapa de correlação normativa',
        cols: [{ id: 'cf', label: 'Constituição' }, { id: 'mat', label: 'Parâmetro e ato' }, { id: 'proc', label: 'Processual' }, { id: 'esp', label: 'Legislação especial' }, { id: 'jur', label: 'Jurisprudência e súmulas' }],
        items: [
          { id: 'c1', col: 'cf', label: 'Competência do STF (art. 102, I, a)', b: 'cf102-i-a', a: '$adiAdc' },
          { id: 'c2', col: 'cf', label: 'Legitimados (art. 103)', b: 'cf103', a: concentradaSTF },
          { id: 'c3', col: 'cf', label: 'Reserva de plenário (art. 97)', b: 'cf97', a: viaD },
          { id: 'c4', col: 'cf', label: 'Controle estadual (art. 125, §2º)', b: 'cf125-2', a: ['and', viaC, '$paramCE'] },
          { id: 'c5', col: 'cf', label: 'Suspensão pelo Senado (art. 52, X)', b: 'cf52-x', a: ['and', viaD, ['eq', '$orgao', 'stf']] },
          { id: 'e1', col: 'esp', label: 'Lei 9.882/1999: ADPF', b: 'lei9882-1', a: ['eq', '$acaoId', 'ADPF'] },
          { id: 'e2', col: 'esp', label: 'Lei 9.868/1999, art. 27: modulação', b: 'lei9868-27', a: ['and', '$adiAdc', '$admissivel', '$modulacao'] },
          { id: 'e3', col: 'esp', label: 'Lei 9.882/1999, art. 11: modulação', b: 'lei9882-11', a: ['and', ['eq', '$acaoId', 'ADPF'], '$admissivel', '$modulacao'] },
          { id: 'j1', col: 'jur', label: 'Súmula Vinculante 10', b: 'sv10', a: '$fracDeclara' },
          { id: 'j2', col: 'jur', label: 'Perda de objeto', b: 'stf-perda-objeto', a: ['eq', '$prejudicada', true] },
          { id: 'j3', col: 'jur', label: 'Pertinência temática', b: 'stf-pertinencia', a: '$pert' },
          { id: 'j4', col: 'jur', label: 'ADPF contra lei municipal', b: 'stf-adpf-municipal', a: ['and', ['eq', '$acaoId', 'ADPF'], ['eq', '$ato', 'lei_municipal']] },
          { id: 'j5', col: 'jur', label: 'Direito pré-constitucional', b: 'stf-recepcao', a: ['and', '$anterior', ['not', '$paramCE']] }
        ],
        edges: [
          { f: 'c2', t: 'c1', k: 'remete' }, { f: 'c3', t: 'j1', k: 'interpreta' }, { f: 'e1', t: 'j4', k: 'interpreta' }, { f: 'e1', t: 'j5', k: 'interpreta' },
          { f: 'e1', t: 'e3', k: 'remete' }, { f: 'c1', t: 'e2', k: 'remete' }, { f: 'c2', t: 'j3', k: 'interpreta' }, { f: 'c5', t: 'c3', k: 'remete' }, { f: 'j2', t: 'c1', k: 'interpreta' }
        ]
      },
      {
        id: 'cmp', type: 'comparison', title: 'Controle concentrado × difuso', items: [{ id: 'concentrada', label: 'Concentrado', a: viaC }, { id: 'difusa', label: 'Difuso', a: viaD }],
        rows: [
          { l: 'Quem julga', v: { concentrada: 'Tribunal específico: STF ou, na esfera estadual, o TJ', difusa: 'Qualquer juiz ou tribunal' }, b: ['cf102-i-a', 'cf125-2'] },
          { l: 'Questão constitucional', v: { concentrada: 'Pedido principal', difusa: 'Questão prejudicial, no curso de um processo' }, b: ['cf102-i-a'] },
          { l: 'Efeitos', v: { concentrada: 'ADI, ADC e ADPF no STF têm eficácia contra todos e efeito vinculante', difusa: 'Em regra, entre as partes' }, b: ['cf102-2', 'lei9882-10'] },
          { l: 'Reserva de plenário', v: { concentrada: 'Não se coloca', difusa: 'Aplica-se aos tribunais, não ao juiz singular' }, b: ['cf97', 'sv10'] },
          { l: 'Legitimidade', v: { concentrada: 'Rol do art. 103 (ADI e ADC); Constituição Estadual (representação)', difusa: 'Quem for parte no processo' }, b: ['cf103', 'cf125-2'] }
        ]
      },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [imprensa(1985), licenca('fracionario'), imprensa(2005), licenca('juiz')] }
    ],
    recall: [
      { id: 'q-acao', q: 'Qual é a ação ou via em análise neste cenário?', opts: O([['ADI', 'ADI'], ['ADC', 'ADC'], ['ADPF', 'ADPF'], ['REP', 'Representação no TJ'], ['INC', 'Controle incidental'], ['LOCAL', 'Consultar a disciplina estadual da recepção']]), correct: '$acaoId',
        expl: ['cat', '{acaoTxt}. Competência: {competencia}.',
          ['if', concentradaSTF, ' Consulte a situação para verificar a legitimidade, os requisitos da ação e a permanência do objeto.', '']],
        b: ['cf102-i-a', 'lei9882-1', 'cf125-2'] },
      { id: 'q-pert-lei', leitura: 'lei', div: 'ctl-pertinencia', par: 'q-pert', q: 'A confederação sindical não tem vínculo com a matéria impugnada. Só pelo rol dos arts. 103, IX, da CF e 2º, IX, da Lei 9.868, é legitimada?',
        opts: simNao, correct: ['if', '$impedimentoPert', 'nao', 'sim'], expl: 'Os incisos incluem a confederação sindical sem mencionar o vínculo temático.', b: ['cf103', 'lei9868-2'] },
      { id: 'q-pert', div: 'ctl-pertinencia', q: 'Segundo o STF, a confederação sindical pode propor esta ADI se está comprovada a falta de vínculo com a matéria?',
        opts: simNao, correct: ['if', '$impedimentoPert', 'nao', 'sim'], expl: 'A pertinência temática exige relação direta entre a norma e os fins da autora.', b: ['stf-pertinencia'] },
      { id: 'q-prej-lei', leitura: 'lei', div: 'ctl-revogacao', par: 'q-prej', q: 'Lei permanente revogada integralmente antes do julgamento, sem ressalvas. A ADI fica prejudicada pelo texto expresso da CF e da Lei 9.868?',
        opts: efeitoRevogacao, correct: ['if', ['eq', '$prejudicada', null], 'lacuna', 'sim'], expl: 'Não há resposta expressa para esse evento superveniente.', b: ['cf102-i-a'] },
      { id: 'q-prej', div: 'ctl-revogacao', q: 'Segundo o STF, a ADI fica prejudicada nessa hipótese de revogação integral sem ressalvas?',
        opts: efeitoRevogacao, correct: ['if', ['eq', '$prejudicada', true], 'sim', 'nao'], expl: 'A ADI perde o objeto, sem decisão sobre a validade da lei.', b: ['stf-perda-objeto'] },
      { id: 'q-ant-lei', leitura: 'lei', div: 'ctl-recepcao', par: 'q-ant', q: 'Considerando somente a origem federal ou estadual no art. 102, I, a, caberia ADI contra a redação anterior a 1988?',
        opts: simNao, correct: ['if', '$adiDisponivel', 'sim', 'nao'], expl: 'A leitura ampla desconsidera a data de edição da norma.', b: ['cf102-i-a'] },
      { id: 'q-ant', q: 'Segundo o STF, cabe ADI contra esta norma anterior à Constituição de 1988?', when: ['and', '$anterior', objetoADI], opts: simNao, correct: ['if', '$adiDisponivel', 'sim', 'nao'], expl: 'Examina-se a recepção. A ADPF tem requisitos próprios.', b: ['stf-recepcao', 'lei9882-1', 'lei9882-4'] },
      { id: 'q-frac', q: 'A câmara acolhe a arguição de inconstitucionalidade. Sem pronunciamento prévio do plenário ou órgão especial do tribunal ou do Plenário do STF, pode afastar a lei diretamente por incompatibilidade constitucional?', when: '$fracDeclara', opts: simNao, correct: 'nao', expl: 'A questão deve ser remetida ao plenário ou órgão especial. A reserva alcança o afastamento por fundamento constitucional mesmo sem declaração expressa.', b: ['cf97', 'cpc949', 'sv10'] }
    ],
    cases: [{ id: 'c1', titulo: 'Qual ação contra a lei local?', partes: ['Questiona-se um(a) ', { v: 'ato' }, ' à luz da ', { v: 'parametro' }, '. ', { t: 'Via: {acaoTxt}. Competência: {competencia}.' }], pergunta: 'Troque o parâmetro e depois o ato, e acompanhe a competência.' }],
    tests: [
      { n: 'CTL-1 · ADC não usa a prova de vínculo da ADI', s: { pretensao: 'confirmar', legitimado: 'confederacao', pertinencia: 'ausente' }, e: { ilegit: false, indet: true }, lei: { ilegit: false } },
      { n: 'CTL-1 · ADPF não usa a prova de vínculo da ADI', s: { ato: 'lei_municipal', legitimado: 'confederacao', pertinencia: 'ausente' }, e: { ilegit: false, indet: true }, lei: { ilegit: false } },
      { n: 'CTL-1 · vínculo não exigido do PGR', s: { legitimado: 'pgr', pertinencia: 'ausente' }, e: { ilegit: false, indet: false }, lei: { ilegit: false } },
      { n: 'CTL-2 · lei estadual anterior e CF', s: { ato: 'lei_estadual', momento: 'anterior_cf88' }, e: { acaoId: 'ADPF', adiDisponivel: false }, lei: { acaoId: 'ADPF', adiDisponivel: true } },
      { n: 'CTL-2 · lei municipal fora da ADI nas duas leituras', s: { ato: 'lei_municipal', momento: 'anterior_cf88' }, e: { adiDisponivel: false }, lei: { adiDisponivel: false } },
      { n: 'CTL-2 · lei federal posterior à Constituição', s: { momento: 'vigente' }, e: { adiDisponivel: true }, lei: { adiDisponivel: true } },
      { n: 'CTL-3 · não aplicar à representação estadual', s: { ato: 'lei_estadual', parametro: 'ce', momento: 'revogada', revogacao: 'integral' }, e: { acaoId: 'REP', prejudicada: false }, lei: { prejudicada: false } },
      { n: 'CTL-3 · não aplicar à ADPF', s: { ato: 'lei_municipal', momento: 'revogada', revogacao: 'integral' }, e: { acaoId: 'ADPF', prejudicada: false }, lei: { prejudicada: false } },
      { n: 'Modulação em ADPF tem fundamento próprio', s: { ato: 'lei_municipal', modulacao: true }, msgs: ['m-mod-adpf'], nomsgs: ['m-mod', 'm-efeitos'] },
      { n: 'Lei federal em vigor: ADI no STF', s: {}, e: { acaoId: 'ADI', competencia: 'Supremo Tribunal Federal', admissivel: true, situ: 'Admissível' }, msgs: ['m-adi', 'm-efeitos'] },
      { n: 'Pedido de constitucionalidade: ADC', s: { pretensao: 'confirmar' }, e: { acaoId: 'ADC' }, msgs: ['m-controv-adc'] },
      { n: 'Lei estadual contra a CF: ADI', s: { ato: 'lei_estadual', parametro: 'cf' }, e: { acaoId: 'ADI' }, msgs: ['m-adc'] },
      { n: 'Pedido de constitucionalidade só vale para ato federal', s: { ato: 'lei_estadual', pretensao: 'confirmar' }, e: { acaoId: 'ADI', pretEf: 'declarar' } },
      { n: 'Lei estadual contra a CE: representação no TJ', s: { ato: 'lei_estadual', parametro: 'ce' }, e: { acaoId: 'REP', competencia: 'Tribunal de Justiça do Estado' }, msgs: ['m-rep'] },
      { n: 'Lei municipal contra a CF: ADPF', s: { ato: 'lei_municipal', parametro: 'cf' }, e: { acaoId: 'ADPF', situ: 'Depende de lesão ou ameaça a preceito fundamental e subsidiariedade' }, msgs: ['m-adpf', 'm-adpf-mun', 'm-efeitos-adpf'], nomsgs: ['m-efeitos'] },
      { n: 'Lei municipal contra a CE: representação no TJ', s: { ato: 'lei_municipal', parametro: 'ce', modulacao: true }, e: { acaoId: 'REP', competencia: 'Tribunal de Justiça do Estado' }, msgs: ['m-rep'], nomsgs: ['m-efeitos', 'm-mod', 'm-mod-adpf'] },
      { n: 'Lei anterior a 1988: ADPF', s: { momento: 'anterior_cf88' }, e: { acaoId: 'ADPF', adiDisponivel: false }, lei: { acaoId: 'ADPF', adiDisponivel: true }, msgs: ['m-ant'] },
      { n: 'Revogação sem detalhes não indica perda do objeto', s: { momento: 'revogada' }, e: { prejudicada: false, indet: true }, msgs: ['m-ressalva'], nomsgs: ['m-prej'] },
      { n: 'Revogação integral sem identificação do autor: preserva o resultado sem contraste', s: { momento: 'revogada', revogacao: 'integral' }, e: { prejudicada: true }, lei: { prejudicada: true } },
      { n: 'CTL-3 · ADI do PGR contra lei estadual revogada integralmente', s: { ato: 'lei_estadual', legitimado: 'pgr', momento: 'revogada', revogacao: 'integral' }, e: { prejudicada: true, admissivel: false, situ: 'Ação prejudicada' }, lei: { prejudicada: null, situ: null }, msgs: ['m-prej'] },
      { n: 'Direito anterior e parâmetro só estadual não levam à ADPF', s: { ato: 'lei_estadual', parametro: 'ce', momento: 'anterior_cf88' }, e: { acaoId: 'LOCAL', indet: true, admissivel: false }, msgs: ['m-local'], nomsgs: ['m-adpf', 'm-ant', 'm-rep'] },
      { n: 'Confederação sem vínculo direto', s: { legitimado: 'confederacao', pertinencia: 'ausente' }, e: { ilegit: true, admissivel: false, situ: 'Inadmissível: falta de pertinência temática' }, lei: { ilegit: false, situ: 'Legitimada pelo rol' }, msgs: ['m-sem-vinculo'], nomsgs: ['m-ilegit', 'm-efeitos'] },
      { n: 'Confederação com vínculo direto', s: { legitimado: 'confederacao', pertinencia: 'presente' }, e: { ilegit: false, indet: false, situ: 'Admissível' } },
      { n: 'Confederação sem prova conclusiva', s: { legitimado: 'confederacao' }, e: { ilegit: false, indet: true } },
      { n: 'Revogação exige ressalva', s: { momento: 'revogada', revogacao: 'ressalva' }, e: { prejudicada: false, indet: true }, msgs: ['m-ressalva'], nomsgs: ['m-prej', 'm-efeitos'] },
      { n: 'Não projetar a perda do objeto da ADI na ADC', s: { momento: 'revogada', pretensao: 'confirmar' }, e: { acaoId: 'ADC', prejudicada: false, indet: true } },
      { n: 'Sem legitimidade: inadmissível', s: { legitimado: 'nenhum' }, e: { ilegit: true, admissivel: false }, msgs: ['m-ilegit'] },
      { n: 'Pertinência temática: resultado dependente', s: { legitimado: 'especial' }, e: { pert: true, indet: true, admissivel: true }, msgs: ['m-pert'] },
      { n: 'Representação dispensa o rol do art. 103', s: { ato: 'lei_estadual', parametro: 'ce', legitimado: 'nenhum' }, e: { ilegit: false, admissivel: true } },
      { n: 'Modulação aparece nos efeitos', s: { modulacao: true }, e: {}, msgs: ['m-mod'] },
      { n: 'Difusa, órgão fracionário: reserva de plenário', s: { via: 'difusa', orgao: 'fracionario' }, e: { acaoId: 'INC', fracDeclara: true }, msgs: ['m-dif', 'm-frac'] },
      { n: 'Difusa, STF: suspensão pelo Senado', s: { via: 'difusa', orgao: 'stf' }, e: { acaoId: 'INC', fracDeclara: false }, msgs: ['m-stf'] },
      { n: 'Difusa, juiz singular: sem reserva de plenário', s: { via: 'difusa', orgao: 'juiz' }, e: { fracDeclara: false } }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
