/* Linhas do tempo normativas (L1). Levantamento e correções do piloto em docs/linhas/README.md.
   Cada faixa cita ids de js/data/normas.js e herda deles o estado de conferência.
   curadoria: 'pendente' até a revisão humana dos marcos, das superações e das modulações (plano, princípio 3).
   Datas ISO; ate: null significa "até hoje", e a data de hoje vem do aplicativo. */
(function (G) {
  'use strict';
  var L = G.LUME = G.LUME || {};
  var LN = L.linhas = L.linhas || {};
  var D = LN.dados = LN.dados || [];
  function linha(id, def) { def.id = id; def.curadoria = def.curadoria || 'pendente'; D.push(def); }

  /* ---------- Sucessão legítima · civil.sucessoes ---------- */
  var SUC = 'civil.sucessoes';

  linha('suc-lei-vocacao', {
    modulo: SUC, marco: 'abertura',
    pergunta: 'Que código rege a ordem de vocação hereditária?',
    porque: 'A sucessão e a legitimação para suceder regem-se pela lei vigente ao tempo da abertura (CC, art. 1.787). O art. 2.041 reafirma a regra para a ordem de vocação.',
    faixas: [
      { de: '1917-01-01', ate: '2003-01-10', k: 'lei', rot: 'CC/1916', normas: ['cc2041', 'cc1916-1806'] },
      { de: '2003-01-11', ate: null, k: 'lei', rot: 'CC/2002, arts. 1.829 a 1.844', normas: ['cc1787', 'cc2044', 'cc1829'] }
    ]
  });

  /* P-1 do levantamento: a idade se afere na celebração, porque o regime vigora desde o casamento (CC, art. 1.639, § 1º).
     P-2: a Lei 12.344/2010 vigora desde a publicação no DOU de 10/12/2010. */
  linha('suc-idade-separacao', {
    modulo: SUC, marco: 'celebracao',
    pergunta: 'Que idade impõe a separação obrigatória a quem se casa nesta data?',
    porque: 'O regime de bens vigora desde a data do casamento (CC, art. 1.639, § 1º). Por isso a idade se afere na celebração, e não na abertura da sucessão: quem se casou aos 65 anos em 2008 continua em separação obrigatória numa sucessão aberta em 2020.',
    faixas: [
      { de: '1917-01-01', ate: '2003-01-10', k: 'lei', rot: 'Homem maior de 60, mulher maior de 50 anos', normas: ['cc1916-258', 'cc1916-1806'] },
      { de: '2003-01-11', ate: '2010-12-09', k: 'lei', rot: 'Pessoa maior de 60 anos', normas: ['cc1641-ii-orig', 'cc1639'] },
      { de: '2010-12-10', ate: null, k: 'lei', rot: 'Pessoa maior de 70 anos', normas: ['cc1641', 'l12344', 'cc1639'] }
    ]
  });

  /* P-3: o Tema 1.236 não muda a idade; abre a via da escritura pública, com efeitos prospectivos. */
  linha('suc-separacao-afastavel', {
    modulo: SUC, marco: 'celebracao', contraste: ['suc-maior70-1641'],
    pergunta: 'A separação obrigatória por idade pode ser afastada por escritura pública?',
    porque: 'A escolha do regime se faz antes do casamento, no pacto antenupcial. A tese do Tema 1.236 tem efeitos prospectivos: quem já era casado em 1º/2/2024 não ganha o afastamento retroativo e só pode alterar o regime pela via própria (CC, art. 1.639, § 2º), com efeitos para o futuro.',
    faixas: [
      { de: '2003-01-11', ate: '2024-01-31', k: 'lei', rot: 'Não: o art. 1.641, II, é cogente', normas: ['cc1641'] },
      { de: '2024-02-01', ate: null, k: 'juris', rot: 'Sim, por escritura pública (Tema 1.236)', normas: ['stf-t1236', 'cc1639'] }
    ]
  });

  linha('suc-sep-convencional', {
    modulo: SUC, marco: 'julgamento',
    pergunta: 'Na separação convencional, o cônjuge concorre com os descendentes?',
    porque: 'Orientação jurisprudencial: a pergunta é o que o tribunal decidia na data do julgamento. A lei aplicável continua sendo a da abertura. A Segunda Seção uniformizou a questão em 22/4/2015, no REsp 1.382.170, e a reafirmou no AgRg nos EREsp 1.472.945.',
    faixas: [
      { de: '2003-01-11', ate: '2009-11-30', k: 'lei', rot: 'Letra do art. 1.829, I: só a separação obrigatória exclui', normas: ['cc1829'] },
      { de: '2009-12-01', ate: '2014-10-22', k: 'sup', rot: 'Não concorre (3ª Turma, REsp 992.749)', normas: ['stj-resp992749', 'cc1829'] },
      { de: '2014-10-23', ate: '2015-04-21', k: 'juris', rot: 'Concorre (3ª Turma, REsp 1.472.945)', normas: ['stj-resp1472945', 'cc1829'] },
      { de: '2015-04-22', ate: null, k: 'juris', rot: 'Concorre (2ª Seção, REsp 1.382.170; reafirmado no AgRg nos EREsp 1.472.945)', normas: ['stj-resp1382170', 'stj-agrg-eresp1472945'] }
    ]
  });

  linha('suc-parcial-base', {
    modulo: SUC, marco: 'julgamento', contraste: ['suc-parcial-base'],
    pergunta: 'Na comunhão parcial, sobre que bens o cônjuge concorre com os descendentes?',
    porque: 'O art. 1.829, I, exige bens particulares para haver concorrência, mas não diz sobre que base ela incide. A resposta veio da jurisprudência, lida na data do julgamento.',
    faixas: [
      { de: '2003-01-11', ate: '2015-04-21', k: 'controv', rot: 'Divergência sobre a base da concorrência', normas: ['cc1829'] },
      { de: '2015-04-22', ate: null, k: 'juris', rot: 'Só sobre os bens particulares (2ª Seção, REsp 1.368.123)', normas: ['stj-resp1368123'] }
    ]
  });

  /* P-4 e P-5: a lei se lê na abertura; a modulação dos Temas 809 e 498 lê a partilha. Referência da modulação: data do julgamento (10/5/2017). */
  linha('suc-companheiro', {
    modulo: SUC, marco: 'abertura', contraste: ['suc-companheiro-1790'],
    pergunta: 'Como sucede o companheiro?',
    porque: 'A lei é a da abertura. Para as sucessões abertas sob o CC/2002, o STF declarou inconstitucional o art. 1.790 e modulou a decisão: ela não alcança partilhas judiciais com sentença transitada em julgado nem partilhas extrajudiciais com escritura pública lavrada. Por isso a resposta depende também da data da partilha.',
    faixas: [
      { de: '1994-12-30', ate: '2003-01-10', k: 'lei', rot: 'Leis 8.971/1994 e 9.278/1996: usufruto ou totalidade da herança, e habitação', normas: ['l8971-2', 'l9278-7'] },
      { de: '2003-01-11', ate: null, k: 'juris', rot: 'Como o cônjuge, pelo art. 1.829 (Temas 809 e 498)', normas: ['stf-t809', 'stf-t498', 'cc1829'],
        mod: { marco: 'partilha', ate: '2017-05-09', k: 'lei', rot: 'Partilha definitiva antes de 10/5/2017: preserva-se o art. 1.790', normas: ['cc1790', 'stf-t809'] } }
    ]
  });

  linha('suc-sumula377', {
    modulo: SUC, marco: 'julgamento',
    pergunta: 'Na separação obrigatória, comunicam-se os bens adquiridos durante o casamento?',
    porque: 'A comunicação dos aquestos define a meação, que sai do patrimônio antes da herança. A leitura da Súmula 377 é orientação jurisprudencial, lida na data do julgamento.',
    faixas: [
      { de: '2003-01-11', ate: '2018-05-22', k: 'controv', rot: 'Súmula 377: esforço comum presumido ou provado?', normas: ['stf-sum377'] },
      { de: '2018-05-23', ate: null, k: 'juris', rot: 'Comunicam-se se provado o esforço comum (2ª Seção, EREsp 1.623.858)', normas: ['stj-eresp1623858', 'stf-sum377'] }
    ]
  });
  /* ---------- Inventário · civil.inventario (L2) ----------
     Marco 'ato': a data da lavratura da escritura. Antes da Lei 11.441/2007 o inventário era sempre judicial; essa faixa
     fica fora do recorte até a conferência da redação original do art. 982 do CPC/1973. */
  var INV = 'civil.inventario';

  linha('inv-escritura', {
    modulo: INV, marco: 'ato',
    pergunta: 'Na data da lavratura, inventário e partilha podiam ser feitos por escritura pública?',
    porque: 'A via extrajudicial é regra de forma do ato: vale a norma vigente quando a escritura é lavrada, e não a da abertura da sucessão. Por isso uma sucessão aberta em 2005 pôde ser inventariada em cartório depois de 5/1/2007. Antes da Lei 11.441/2007, o inventário era sempre judicial.',
    faixas: [
      { de: '2007-01-05', ate: '2016-03-17', k: 'lei', rot: 'Sim, se todos forem capazes e concordes e não houver testamento (CPC/1973, art. 982)', normas: ['lei11441'] },
      { de: '2016-03-18', ate: null, k: 'lei', rot: 'Sim, nas mesmas condições (CPC/2015, art. 610)', normas: ['cpc610'] }
    ]
  });

  linha('inv-testamento', {
    modulo: INV, marco: 'ato', contraste: ['inv-testamento-escritura'],
    pergunta: 'Havendo testamento, a escritura de inventário podia ser lavrada?',
    porque: 'A letra do CPC manda ao inventário judicial quem deixou testamento. O STJ passou a admitir a escritura com testamento registrado ou com autorização do juízo, e o CNJ incorporou a hipótese à Resolução 35. Antes disso, algumas corregedorias estaduais já admitiam a prática; a linha registra só as normas nacionais.',
    faixas: [
      { de: '2007-01-05', ate: '2019-10-14', k: 'lei', rot: 'Não: com testamento, o inventário é judicial', normas: ['lei11441', 'cpc610'] },
      { de: '2019-10-15', ate: '2024-08-29', k: 'juris', rot: 'Sim, com testamento registrado ou autorização do juízo e todos capazes e concordes (REsp 1.808.767)', normas: ['stj-resp1808767'] },
      { de: '2024-08-30', ate: null, k: 'adm', rot: 'Sim, com autorização do juízo em sentença transitada (Res. CNJ 35, art. 12-B)', normas: ['cnj-res35-12b', 'cnj-res571', 'stj-resp1808767'] }
    ]
  });

  linha('inv-incapaz', {
    modulo: INV, marco: 'ato', contraste: ['inv-incapaz-escritura'],
    pergunta: 'Havendo interessado incapaz, a escritura de inventário podia ser lavrada?',
    porque: 'O art. 610 do CPC mantém o inventário judicial quando há incapaz. A Resolução CNJ 571/2024 passou a admitir a escritura se o quinhão do incapaz for pago em parte ideal de cada bem e o Ministério Público se manifestar a favor. A compatibilidade dessa norma administrativa com o CPC é discutida.',
    faixas: [
      { de: '2007-01-05', ate: '2024-08-29', k: 'lei', rot: 'Não: com incapaz, o inventário é judicial', normas: ['lei11441', 'cpc610'] },
      { de: '2024-08-30', ate: null, k: 'controv', rot: 'Admitida pelo art. 12-A da Res. CNJ 35; compatibilidade com o CPC discutida', normas: ['cnj-res35-12a', 'cnj-res571', 'cpc610'] }
    ]
  });

  /* A faixa inicial começa na data do ato da Resolução 35 (24/4/2007): a publicação no DJ não foi localizada. */
  linha('inv-itcmd', {
    modulo: INV, marco: 'ato',
    pergunta: 'Para lavrar a escritura, era preciso provar o recolhimento prévio do ITCMD?',
    porque: 'O momento do recolhimento é regra do ato notarial, lida na data da lavratura. A dispensa da prova prévia não dispensa o imposto: o tabelião registra a declaração das partes e comunica a lavratura ao fisco. A faixa inicial começa em 24/4/2007, data da Resolução 35; a publicação no DJ, que marca a vigência, não foi localizada.',
    faixas: [
      { de: '2007-04-24', ate: '2026-08-27', k: 'adm', rot: 'Sim: o recolhimento antecede a lavratura (Res. CNJ 35, art. 15, redação original)', normas: ['cnj-res35-15-orig'] },
      { de: '2026-08-28', ate: null, k: 'adm', rot: 'Não: dispensada a prova do recolhimento prévio; o imposto continua devido (Res. CNJ 695/2026)', normas: ['cnj-res35-15', 'cnj-res695'] }
    ]
  });
  /* ---------- Prescrição civil · civil.prescricao (L2) ---------- */
  var PRE = 'civil.prescricao';

  /* Art. 2.028: a linha usa o mesmo corte de L.cc2028 (js/domain/calc.js). Mais da metade de 20 anos corrida antes de 11/1/2003
     mantém o prazo antigo; metade exata ou menos aplica o prazo novo a partir de 11/1/2003 (docs/AUDITORIA-CC2028.md).
     O recorte começa em 11/1/1983: pretensões anteriores já estavam prescritas pelos vinte anos antes do CC/2002, salvo causa
     impeditiva, suspensiva ou interruptiva. */
  linha('pciv-cc2028', {
    modulo: PRE, marco: 'fato',
    pergunta: 'Reparação civil extracontratual: que prazo rege a pretensão nascida nesta data?',
    porque: 'O CC/2002 reduziu de vinte para três anos a prescrição da reparação civil. O art. 2.028 manda manter o prazo antigo quando, na entrada em vigor do novo Código, já havia transcorrido mais da metade dele; se não, o prazo novo corre por inteiro a partir de 11/1/2003. A data que decide é o nascimento da pretensão.',
    faixas: [
      { de: '1983-01-11', ate: '1993-01-10', k: 'lei', rot: 'Vinte anos do CC/1916, contados do fato: mais da metade já corrida em 11/1/2003', normas: ['cc1916-177', 'cc2028'] },
      { de: '1993-01-11', ate: '2003-01-10', k: 'lei', rot: 'Três anos do CC/2002, contados de 11/1/2003 (art. 2.028)', normas: ['cc206-3-v', 'cc2028', 'cc2044'] },
      { de: '2003-01-11', ate: null, k: 'lei', rot: 'Três anos do CC/2002, contados do fato', normas: ['cc206-3-v'] }
    ]
  });

  /* Q-2 do levantamento: a Lei 14.010/2020 é intervalo sobreposto ao curso do prazo, não faixa sucessiva.
     Os dias seguem L.rjet (js/domain/calc.js), o mesmo cálculo do laboratório. */
  linha('pciv-rjet', {
    modulo: PRE, tipo: 'intervalo', marco: 'fato', fim: 'ato',
    pergunta: 'A suspensão da Lei 14.010/2020 alcançou o prazo?',
    porque: 'A Lei 14.010/2020 impediu ou suspendeu os prazos prescricionais e decadenciais de 12/6/2020, data da publicação, a 30/10/2020. Ela não muda a regra de prazo: acrescenta ao termo final os dias do período que caíram dentro do curso do prazo. Por isso a linha cruza duas datas, o nascimento da pretensão e o ajuizamento.',
    intervalo: { de: '2020-06-12', ate: '2020-10-30', rot: 'Prazos impedidos ou suspensos (Lei 14.010/2020, art. 3º)', normas: ['l14010-3'] }
  });

  linha('pciv-contratual', {
    modulo: PRE, marco: 'julgamento', contraste: ['pciv-reparacao-contratual'],
    pergunta: 'Reparação por inadimplemento contratual: três ou dez anos?',
    porque: 'O art. 206, § 3º, V, fala em reparação civil sem distinguir a origem do dano. A divergência entre as Turmas do STJ foi resolvida pela Corte Especial, e a resposta depende da orientação vigente na data do julgamento.',
    faixas: [
      { de: '2003-01-11', ate: '2019-05-14', k: 'controv', rot: 'Divergência no STJ: três anos (art. 206, § 3º, V) ou dez anos (art. 205)', normas: ['cc206-3-v', 'cc205'] },
      { de: '2019-05-15', ate: null, k: 'juris', rot: 'Dez anos (Corte Especial, EREsp 1.281.594)', normas: ['stj-eresp1281594', 'cc205'] }
    ]
  });
  /* ---------- Recursos e prazos · pc.recursos (L2) ---------- */
  var REC = 'pc.recursos';

  /* O recorte começa na publicação da Lei 13.105 (17/3/2015): antes dela não havia outro código a escolher.
     O corte segue os Enunciados administrativos 2 e 3 do STJ, que usam a data de publicação da decisão recorrida. */
  linha('rec-codigo', {
    modulo: REC, marco: 'ato',
    pergunta: 'Por qual código se aferem os requisitos de admissibilidade do recurso?',
    porque: 'Os Enunciados administrativos 2 e 3 do STJ ligam a admissibilidade à data de publicação da decisão recorrida, e não à data da interposição. Decisão publicada até 17/3/2016 segue o CPC/1973, mesmo que o recurso seja interposto depois.',
    faixas: [
      { de: '2015-03-17', ate: '2016-03-17', k: 'adm', rot: 'CPC/1973, com a jurisprudência do STJ da época', normas: ['stj-ea2'] },
      { de: '2016-03-18', ate: null, k: 'adm', rot: 'CPC/2015', normas: ['stj-ea3'] }
    ]
  });

  /* Modulação do Tema 988: a tese alcança interlocutórias proferidas após a publicação do acórdão (DJe 19/12/2018).
     Antes disso o laboratório não afirma a via (m-historico em js/modules/pc/recursos.js); a faixa mostra só a letra da lei. */
  linha('rec-agravo-fora-rol', {
    modulo: REC, marco: 'ato', contraste: ['rec-agravo-urgente'],
    pergunta: 'Interlocutória fora do rol do art. 1.015, com urgência: cabe agravo de instrumento?',
    porque: 'O STJ fixou a taxatividade mitigada no Tema 988 e modulou a tese: ela só se aplica às interlocutórias proferidas após a publicação do acórdão, em 19/12/2018. Para decisões anteriores, vale a letra do rol, e o laboratório não afirma qual era a via segura na época.',
    faixas: [
      { de: '2016-03-18', ate: '2018-12-19', k: 'lei', rot: 'Letra do rol: fora dele, a questão vai à apelação ou às contrarrazões (art. 1.009, § 1º)', normas: ['cpc1015', 'cpc1009'] },
      { de: '2018-12-20', ate: null, k: 'juris', rot: 'Sim, se a questão ficaria inútil no julgamento da apelação (taxatividade mitigada, Tema 988)', normas: ['stj-t988', 'cpc1015'] }
    ]
  });

  /* ---------- Tutelas provisórias · pc.tutelas (L2) ---------- */
  var TUT = 'pc.tutelas';

  /* As faixas seguem as datas de julgamento dos acórdãos das Turmas. O desfecho da Corte Especial (stj-ce304) segue pendente,
     por isso a última faixa é controvérsia e herda a conferência pendente. */
  linha('tut-estabilizacao', {
    modulo: TUT, marco: 'julgamento', contraste: ['tut-contestacao'],
    pergunta: 'A contestação, sem agravo, impede a estabilização da tutela antecedente?',
    porque: 'O art. 304 fala só em recurso. A 3ª Turma do STJ passou a aceitar qualquer impugnação inequívoca, inclusive a contestação; a 1ª Turma manteve a leitura literal. A resposta depende da orientação conhecida na data do julgamento, e a Corte Especial ainda não tem desfecho conferido.',
    faixas: [
      { de: '2016-03-18', ate: '2018-12-03', k: 'lei', rot: 'Letra do art. 304: só o recurso impede; sem precedente do STJ sobre a contestação', normas: ['cpc304'] },
      { de: '2018-12-04', ate: '2019-10-02', k: 'juris', rot: 'Sim, a contestação basta (3ª Turma, REsp 1.760.966)', normas: ['stj-resp1760966', 'cpc304'] },
      { de: '2019-10-03', ate: null, k: 'controv', rot: 'Divergência entre Turmas: 3ª admite a contestação; 1ª exige o agravo (REsp 1.797.365). Corte Especial em julgamento desde 5/8/2026', normas: ['stj-resp1760966', 'stj-resp1797365', 'stj-ce304'] }
    ]
  });
  /* ---------- Prisão preventiva · pp.cautelares (L2) ---------- */
  var PP = 'pp.cautelares';

  /* O recorte começa na CF/1988; a redação do art. 311 vinha da Lei 5.349/1967, cuja vigência não foi conferida.
     Vigências das Leis 12.403 e 13.964 calculadas pela LC 95/1998, art. 8º, § 1º (dia da publicação e último dia incluídos). */
  linha('prev-oficio', {
    modulo: PP, marco: 'ato',
    pergunta: 'O juiz podia decretar a preventiva de ofício?',
    porque: 'A iniciativa é regra do ato de decretação, lida na data da decisão. A Lei 12.403/2011 limitou a atuação de ofício ao curso da ação penal; a Lei 13.964/2019 a retirou do art. 311. O laboratório simula o regime atual.',
    faixas: [
      { de: '1988-10-05', ate: '2011-07-03', k: 'lei', rot: 'Sim, em qualquer fase do inquérito ou da instrução', normas: ['cpp311-5349'] },
      { de: '2011-07-04', ate: '2020-01-22', k: 'lei', rot: 'Só no curso da ação penal; na investigação, dependia de requerimento ou representação', normas: ['cpp311-12403', 'l12403'] },
      { de: '2020-01-23', ate: null, k: 'lei', rot: 'Não: só a requerimento do MP, do querelante ou do assistente, ou por representação policial', normas: ['cpp311', 'l13964'] }
    ]
  });

  /* A conversão do flagrante (art. 310, II) nasce com a Lei 12.403/2011; antes disso a linha fica fora do recorte. */
  linha('prev-conversao', {
    modulo: PP, marco: 'ato', contraste: ['caut-pedido'],
    pergunta: 'O juiz podia converter o flagrante em preventiva sem pedido?',
    porque: 'Depois da Lei 13.964/2019, as Turmas do STJ divergiram sobre a conversão sem pedido até a Terceira Seção vedá-la em fevereiro de 2021; a Súmula 676 consolidou a orientação em 2024. Ela interpreta a lei de 2019 e não cria regra nova: por isso a faixa de 2021 em diante não muda de resposta. O que conta como pedido suficiente segue em discussão (CAUT-3).',
    faixas: [
      { de: '2011-07-04', ate: '2020-01-22', k: 'lei', rot: 'O art. 310, II, previa a conversão ao receber o auto, sem mencionar requerimento', normas: ['cpp310-12403', 'l12403'] },
      { de: '2020-01-23', ate: '2021-02-23', k: 'controv', rot: 'Divergência entre as Turmas do STJ depois da Lei 13.964/2019', normas: ['cpp311', 'cpp310', 'l13964'] },
      { de: '2021-02-24', ate: '2024-12-10', k: 'juris', rot: 'Não: exige requerimento ou representação (3ª Seção, RHC 131.263)', normas: ['stj-rhc131263', 'cpp311'] },
      { de: '2024-12-11', ate: null, k: 'juris', rot: 'Não: Súmula 676 do STJ', normas: ['stj-sum676', 'cpp311'] }
    ]
  });

  /* CAUT-1: a ADI 6.581 delimita a incidência do dever, sem modulação temporal expressa; a faixa segue a data do julgamento. */
  linha('prev-revisao', {
    modulo: PP, marco: 'julgamento', contraste: ['caut-revisao'],
    pergunta: 'Prisão sem revisão há mais de 90 dias: que regra se aplica ao exame?',
    porque: 'A revisão nonagesimal entrou no CPP pela Lei 13.964/2019. Em 2022 o STF deu interpretação conforme: o dever vai até o fim da cognição plena em segundo grau, alcança os processos com foro por prerrogativa e o atraso obriga a reavaliar, sem revogar a prisão automaticamente.',
    faixas: [
      { de: '2020-01-23', ate: '2022-03-07', k: 'lei', rot: 'Revisão de ofício a cada 90 dias, sob pena de tornar a prisão ilegal', normas: ['cpp316', 'l13964'] },
      { de: '2022-03-08', ate: null, k: 'juris', rot: 'Revisão até o fim da cognição plena em segundo grau; o atraso obriga a reavaliar, sem soltura automática (ADI 6.581)', normas: ['stf-adi6581', 'cpp316'] }
    ]
  });
  /* ---------- Prescrição penal · penal.prescricao ----------
     Lei 12.234/2010: DOU de 6/5/2010, vigência na publicação (art. 3º). Norma penal mais gravosa: só alcança fatos a partir dela (CF, art. 5º, XL).
     Lei 15.160/2025: o laboratório já usa o corte de 4/7/2025 pela data do fato. Q-3: art. 116, III, fora até haver precedente de referência. */
  var PRP = 'penal.prescricao';

  linha('pres-retroativa', {
    modulo: PRP, marco: 'fato',
    pergunta: 'A prescrição pela pena aplicada alcança o período entre o fato e a denúncia?',
    porque: 'A Lei 12.234/2010 revogou o § 2º do art. 110 e proibiu termo inicial anterior à denúncia ou queixa. Como agrava a situação do réu, a regra nova só vale para fatos praticados a partir de 6/5/2010; para os anteriores, a retroativa continua a alcançar o intervalo entre o fato e o recebimento da denúncia.',
    faixas: [
      { de: '1988-10-05', ate: '2010-05-05', k: 'lei', rot: 'Alcança: a pena aplicada pode ter termo inicial anterior ao recebimento da denúncia (art. 110, § 2º)', normas: ['cp110-2-7209', 'cf5-xl'] },
      { de: '2010-05-06', ate: null, k: 'lei', rot: 'Não alcança: nenhum termo inicial anterior à denúncia ou queixa (art. 110, § 1º)', normas: ['cp110', 'lei12234'] }
    ]
  });

  linha('pres-prazo-minimo', {
    modulo: PRP, marco: 'fato',
    pergunta: 'Qual o prazo prescricional quando o máximo da pena é inferior a um ano?',
    porque: 'O prazo do art. 109, VI, passou de dois para três anos com a Lei 12.234/2010. Por ser mais gravoso, o prazo novo só alcança fatos praticados a partir da vigência da lei.',
    faixas: [
      { de: '1988-10-05', ate: '2010-05-05', k: 'lei', rot: 'Dois anos', normas: ['cp109-vi-7209', 'cf5-xl'] },
      { de: '2010-05-06', ate: null, k: 'lei', rot: 'Três anos', normas: ['cp109', 'lei12234'] }
    ]
  });

  linha('pres-reducao-etaria', {
    modulo: PRP, marco: 'fato',
    pergunta: 'Agente menor de 21 anos ou maior de 70, crime com violência sexual contra a mulher: o prazo cai pela metade?',
    porque: 'A Lei 15.160/2025 excluiu a redução do art. 115 nos crimes que envolvem violência sexual contra a mulher. A vedação é mais gravosa e só alcança fatos a partir da publicação e vigência, em 4/7/2025.',
    faixas: [
      { de: '1988-10-05', ate: '2025-07-03', k: 'lei', rot: 'Sim: a redução pela metade vale para qualquer crime', normas: ['cp115', 'cf5-xl'] },
      { de: '2025-07-04', ate: null, k: 'lei', rot: 'Não: a redução fica vedada nesses crimes', normas: ['cp115', 'lei15160'] }
    ]
  });

  linha('pres-acordao', {
    modulo: PRP, marco: 'julgamento',
    pergunta: 'O acórdão que apenas confirma a condenação interrompe a prescrição?',
    porque: 'Desde a Lei 11.596/2007, o art. 117, IV, fala em "sentença ou acórdão condenatórios recorríveis". O STJ negava a interrupção pelo acórdão meramente confirmatório até o Plenário do STF fixar, no HC 176.473, que o acórdão condenatório sempre interrompe. A resposta depende da orientação vigente quando a prescrição é examinada, e não da data do fato.',
    faixas: [
      { de: '2007-11-30', ate: '2020-04-26', k: 'controv', rot: 'Divergência: o STJ negava a interrupção pelo acórdão que só confirma a condenação ou reduz a pena', normas: ['cp117', 'l11596'] },
      { de: '2020-04-27', ate: null, k: 'juris', rot: 'Interrompe sempre, ainda que mantenha, reduza ou aumente a pena (HC 176.473, Plenário)', normas: ['stf-hc176473', 'cp117'] }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
