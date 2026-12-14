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
    porque: 'Orientação jurisprudencial: a pergunta é o que o tribunal decidia na data do julgamento. A lei aplicável continua sendo a da abertura.',
    faixas: [
      { de: '2003-01-11', ate: '2009-11-30', k: 'lei', rot: 'Letra do art. 1.829, I: só a separação obrigatória exclui', normas: ['cc1829'] },
      { de: '2009-12-01', ate: '2014-10-22', k: 'sup', rot: 'Não concorre (3ª Turma, REsp 992.749)', normas: ['stj-resp992749', 'cc1829'] },
      { de: '2014-10-23', ate: '2015-06-23', k: 'juris', rot: 'Concorre (3ª Turma, REsp 1.472.945)', normas: ['stj-resp1472945', 'cc1829'] },
      { de: '2015-06-24', ate: null, k: 'juris', rot: 'Concorre (2ª Seção, AgRg nos EREsp 1.472.945)', normas: ['stj-agrg-eresp1472945', 'stj-resp1472945'] }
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
})(typeof window !== 'undefined' ? window : globalThis);
