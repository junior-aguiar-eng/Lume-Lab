/* ARQ-5 · Parecer, premissas e recortes de prova em docs/casos/guindaste.md. */
(function (G) {
  'use strict';
  G.LUME.guindaste = {
    id: 'guindaste', revisao: 1, rota: 'caso-guindaste', titulo: 'O guindaste de Elisa',
    resumo: 'Elisa quer recuperar o guindaste. O que muda se ela ajuizar a ação um dia depois?',
    fatos: {
      defeito: 'coacao', negocio: '2021-07-14', cessacao: '2022-09-08', confirmado: false,
      protocolo: '2026-09-08', pretensao: 'anulacao', interrompe: false, suspensao: false,
      natureza: 'urgencia_cautelar', momento: 'incidental', probabilidade: true, perigo: true,
      decisao: 'int_tutela', intimacao: '2026-09-11', prerrogativa: 'nenhuma'
    },
    variantes: [
      { id: 'base', nome: 'Versão A', fatos: {} },
      { id: 'tardia', nome: 'Versão B', ateEtapa: 'prazo', fatos: { protocolo: '2026-09-09' } }
    ],
    etapas: [
      { id: 'vicio', modulo: 'civil.invalidade', premissas: ['Coação determinante, sem confirmação posterior.'],
        entradas: { defeito: 'defeito', dataNegocio: 'negocio', dataCessacao: 'cessacao', referencia: 'protocolo', confirmado: 'confirmado' },
        fontes: ['cc151', 'cc152', 'cc153', 'cc157', 'cc171', 'cc172', 'cc173', 'cc174', 'cc175', 'cc177', 'cc178'],
        resultados: ['espTxt', 'situacao', 'last'] },
      { id: 'prazo', modulo: 'civil.prescricao', premissas: ['Citação válida e diligência de Elisa nos dez dias.'],
        entradas: { pretensao: 'pretensao', dataInicio: 'cessacao', referencia: 'protocolo', interrompe: 'interrompe', suspensao: 'suspensao' },
        fontes: ['cc132', 'cc178', 'cc207', 'cc210', 'cpc10', 'cpc219', 'cpc240', 'cpc312', 'cpc332', 'cpc487'],
        resultados: ['natTxt', 'prazo', 'situ', 'limite'] },
      { id: 'cautelar', modulo: 'pc.tutelas', premissas: ['Com D4, há risco concreto à restituição específica.'],
        entradas: { natureza: 'natureza', momento: 'momento', probabilidade: 'probabilidade', perigo: 'perigo' },
        fontes: ['cc182', 'cc482', 'cpc294', 'cpc296', 'cpc297', 'cpc298', 'cpc300', 'cpc301'],
        resultados: ['resultado', 'motivo'] },
      { id: 'recurso', modulo: 'pc.recursos', premissas: ['Intimação em audiência, prazo simples e expediente normal nos dias de semana.'],
        entradas: { decisao: 'decisao', dataIntimacao: 'intimacao', prerrogativa: 'prerrogativa' },
        fontes: ['cpc203', 'cpc219', 'cpc224', 'cpc995', 'cpc1003', 'cpc1015', 'cpc1019'],
        resultados: ['recursoTxt', 'dias', 'fim'] }
    ],
    documentos: [
      { titulo: 'Instrumento de cessão, 14/07/2021',
        texto: 'Elisa, plenamente capaz, transferiu ao sócio o guindaste G-17 por um terço do valor de mercado. A entrega ocorreu enquanto perdurava a ameaça. O bem continua em poder do sócio. Nenhum terceiro o adquiriu.' },
      { titulo: 'Mensagens e depoimentos',
        texto: 'Antes da assinatura, o sócio ameaçou causar dano grave e imediato à família de Elisa se ela recusasse. Duas testemunhas corroboram a autoria, a gravidade e a persistência da ameaça. Elisa só assinou por esse temor. O conjunto da prova situa a cessação efetiva da coação em 08/09/2022. Depois disso não houve confirmação expressa nem execução voluntária que a caracterizasse.' },
      { titulo: 'Recibo do protocolo',
        texto: 'Elisa pediu a anulação por coação e a restituição do bem no procedimento comum, em vara cível estadual. O réu arguiu decadência e ambas as partes puderam se manifestar.' },
      { titulo: 'Negociação, 10/09/2026',
        texto: 'No processo já instaurado, Elisa junta conversa autenticada entre o sócio e uma interessada. O sócio identifica o G-17 pelo número de série e anexa uma reserva de frete para 16/09, com remessa ao exterior. O preço segue em negociação e ainda não há contrato com a interessada. A autenticidade, a autoria e a correspondência com o bem de D1 são premissas do exercício.' },
      { titulo: 'Ata de audiência de justificação, sexta-feira, 11/09/2026',
        texto: 'Após a citação válida, na presença dos advogados particulares das duas partes, o juiz profere a seguinte decisão fictícia em audiência.',
        decisao: '“As mensagens e os depoimentos indicam, em exame inicial, que a ameaça motivou a cessão. A negociação identifica o mesmo guindaste e prevê retirada próxima para remessa ao exterior, o que dificultaria sua restituição. Até nova deliberação, determino ao réu que se abstenha de alienar ou entregar o G-17 a terceiros. Fica preservado o uso do bem. Prossiga-se na instrução.”',
        calendario: 'A ata registra a intimação dos advogados na própria audiência. Não há prazo em dobro, embargos de declaração, indisponibilidade, suspensão de prazos ou feriado no intervalo de contagem. Há expediente normal de segunda a sexta. Essas são premissas do calendário fictício.' }
    ],
    questoes: {
      vicio: {
        pergunta: 'Qual fato determina o vício e o início do prazo?',
        contexto: 'Selecione a melhor leitura de D1 e D2.',
        prova: 'D2', justificativa: 'Qual documento demonstra que o temor levou Elisa a assinar?',
        opcoes: [
          'O preço reduzido basta para reconhecer lesão. O prazo começou na assinatura.',
          'A ameaça determinou a manifestação de vontade. O negócio é anulável e o prazo começa com a cessação da coação.',
          'A gravidade da ameaça torna o negócio nulo. O juiz pode reconhecer a nulidade a qualquer tempo.'
        ],
        correta: 'B', comentario: 'O temor fundado de dano iminente e considerável à família foi decisivo. Elisa manifestou vontade sob coação moral. Não há supressão física da vontade. O preço baixo, sozinho, não demonstra premente necessidade ou inexperiência. A anulação depende de iniciativa da interessada. Elisa a pediu.',
        detalhe: 'A última mensagem pode ser anterior ao fim da coação. Se D2 apenas datasse a última mensagem, seria preciso apurar quando o temor coercitivo cessou antes de fechar a conta.'
      },
      prazo: {
        pergunta: 'Como decidir a alegação do sócio em cada protocolo?',
        contexto: 'Considere os dias de vencimento e protocolo úteis, sem pausa legal excepcional. A inicial estava regular. Em ambos os cenários, o juiz ordenou a citação. Elisa adotou prontamente as providências exigidas no prazo de dez dias e a citação foi válida.',
        prova: 'D3', justificativa: 'Qual documento comparar com D2 para verificar se a ação chegou a tempo?',
        opcoes: [
          'Acolher nos dois protocolos, contando quatro anos de 14/07/2021.',
          'Rejeitar nos dois, descontando todos os dias não úteis do quadriênio.',
          'Rejeitar em 08/09/2026 e acolher em 09/09/2026.'
        ],
        correta: 'C', comentario: 'Trata-se de decadência legal. Exclui-se o dia inicial e inclui-se o do vencimento. Quatro anos da cessação em 08/09/2022 expiram em 08/09/2026. O art. 240, § 4º, do CPC estende à decadência a retroação à data do protocolo nas condições dadas. Não há reinício do quadriênio. A contagem em dias úteis do CPC não rege esse prazo material.',
        detalhe: 'No dia 8, afasta-se a decadência sem antecipar a procedência. No dia 9, reconhece-se a decadência com resolução de mérito, após contraditório. O juiz deve conhecer a decadência legal de ofício, embora a anulabilidade dependa de alegação. A versão tardia termina aqui por escolha didática. Fica fora a improcedência liminar.'
      },
      cautelar: {
        pergunta: 'Qual providência os elementos apresentados sustentam, em cognição sumária?',
        contexto: 'Elisa pede que o sócio se abstenha temporariamente de alienar ou entregar o equipamento a terceiros. Ele pode continuar usando o guindaste. A medida visa preservar a possibilidade de restituição específica se o pedido final for julgado procedente.',
        prova: 'D4', justificativa: 'Qual documento indica o risco concreto à restituição?',
        opcoes: [
          'Examinar a proibição temporária como cautelar incidental, ponderando a consistência dos indícios, o risco da retirada e a adequação da restrição.',
          'Determinar a restituição definitiva a Elisa, porque a ação foi proposta dentro do prazo.',
          'Exigir um pedido cautelar antecedente em outro processo, porque a alienação ainda não se consumou.'
        ],
        correta: 'A', comentario: 'D1 e D2 sustentam a probabilidade do direito no recorte. D4 acrescenta risco concreto à restituição do próprio bem. A proteção é conservativa e incidental. A entrega definitiva satisfaria o pedido final. A ação já contém esse pedido e dispensa uma cautelar antecedente.',
        detalhe: 'A medida atinge apenas o sócio e preserva o uso do bem.'
      },
      controle: {
        pergunta: 'Retire apenas D4.',
        contexto: 'Resta a afirmação de Elisa de que o sócio poderá vender o guindaste algum dia. O que muda?',
        opcoes: [
          'A probabilidade da coação desaparece.',
          'A probabilidade pode subsistir, mas falta suporte concreto para a urgência neste conjunto de provas.',
          'A tempestividade supre a prova do risco.'
        ],
        correta: 'B', comentario: 'Sem outro indício, o receio genérico é insuficiente neste exercício. Não se exige esse tipo documental em todo processo. Se a prova for ambígua, pedir a identificação do equipamento e a confirmação da data de retirada. Não converter dúvida em certeza de que inexiste risco.',
        detalhe: 'O simulador parte da avaliação das provas. A decisão do juízo consta da ata.'
      },
      recurso: {
        pergunta: 'Você representa o sócio. Qual é a via para impugnar a restrição e qual é o último dia do prazo?',
        prova: 'D5', justificativa: 'Qual documento identifica a decisão e comprova a data da intimação?',
        opcoes: [
          'Apelação até 02/10/2026, porque o juízo decidiu a questão urgente.',
          'Agravo de instrumento até 01/10/2026, contando a audiência como primeiro dia útil.',
          'Agravo de instrumento até 02/10/2026, contando a partir do primeiro dia útil seguinte à intimação.'
        ],
        correta: 'C', comentario: 'A decisão resolve a tutela provisória e mantém a fase de conhecimento em curso. Cabe agravo de instrumento por previsão expressa do art. 1.015, I. Não é preciso recorrer à taxatividade mitigada do Tema 988. Exclui-se 11/09 e inclui-se o 15º dia útil.',
        detalhe: '14 a 18/09 → 5 dias úteis. 21 a 25/09 → 10 acumulados. 28/09 a 02/10 → 15.'
      }
    },
    transferencia: { pergunta: 'Há reserva de frete para 16/09. Interpor o agravo permite entregar o G-17?',
      comentario: 'O recurso não suspende automaticamente a ordem. O sócio pode requerer efeito suspensivo ao relator, demonstrando probabilidade de provimento e risco de dano grave, de difícil ou impossível reparação. A ordem deve ser observada enquanto eficaz.' },
    fechamento: [
      { inicio: 'Se eu mudar só o dia do protocolo, muda',
        efeito: ['o termo inicial', 'a tempestividade da ação'], causa: ['o dia 9 já fica fora do quadriênio', 'a citação reinicia a contagem'],
        resposta: [1, 0], explicacao: 'D3 muda a tempestividade. D2 fixa o início e o prazo vence em 08/09/2026. Protocolar no dia 9 ultrapassa esse limite.' },
      { inicio: 'Se eu retirar só a prova do frete e da negociação, muda',
        efeito: ['a demonstração da urgência', 'a probabilidade da coação'], causa: ['a cessão deixa de existir', 'resta apenas um receio genérico de venda'],
        resposta: [0, 1], explicacao: 'D4 sustenta o risco concreto de retirada. Sem ele, a urgência perde suporte, embora D1 e D2 ainda indiquem coação.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
