/* Microecossistema: Sucessão legítima (Direito Civil). Piloto do LUME. */
(function (G) {
  'use strict';
  var L = G.LUME, O = L.h.O;
  var semDesc = ['and', ['eq', '$filhos', 0], ['eq', '$premortos', 0], ['eq', '$netos', 0]];
  var semAsc = ['and', semDesc, ['eq', '$pais', 0], ['eq', '$avosPat', 0], ['eq', '$avosMat', 0]];
  var comConj = ['ne', '$vinculo', 'solteiro'];
  /* Alternativas comuns ao par de contraste do art. 1.790 (S-1). */
  var COMPANHEIRO = O([['conjuge', 'Como o cônjuge, pela ordem do art. 1.829'], ['onerosos', 'Só nos bens adquiridos onerosamente na união, ao lado dos descendentes'],
    ['terco', 'Com um terço dos bens adquiridos onerosamente na união, ao lado dos demais parentes'], ['particulares', 'Só nos bens particulares do falecido']]);

  var familiaZero = { filhos: 0, premortos: 0, netos: 0, pais: 0, avosPat: 0, avosMat: 0, irmaosG: 0, irmaosU: 0,
    outrosColaterais: false, vinculo: 'solteiro', separadoFato2: false, semCulpa: false };
  function familia(fatos) { return Object.assign({}, familiaZero, fatos); }
  var varDesc = ['filhos', 'origemFilhos', 'premortos', 'netosPorPremorto', 'netos'];
  var varConj = ['vinculo', 'separadoFato2', 'semCulpa', 'regime', 'causaObrig', 'afastadaVontade', 'pctPart'];
  var varDemais = ['pais', 'avosPat', 'avosMat', 'irmaosG', 'irmaosU', 'outrosColaterais'];
  var gruposFamilia = [
    { label: 'Descendentes e demais parentes', vars: varDesc.concat(varDemais) },
    { label: 'Vínculo, regime e bens particulares', vars: varConj }
  ];
  var exemplosFamilia = [
    { label: 'Dois filhos comuns', state: familia({ vinculo: 'casado', regime: 'comunhao_parcial', pctPart: 50, filhos: 2, origemFilhos: 'comuns' }) },
    { label: 'Filho e netos por representação', state: familia({ filhos: 1, premortos: 1, netosPorPremorto: 2 }) },
    { label: 'Pais e cônjuge', state: familia({ vinculo: 'casado', pais: 2 }) },
    { label: 'Só o companheiro', state: familia({ vinculo: 'companheiro' }) },
    { label: 'Três irmãos', state: familia({ irmaosG: 1, irmaosU: 2 }) },
    { label: 'Sem sucessores', state: familia() }
  ];
  var editorFamilia = { groups: gruposFamilia, presets: exemplosFamilia };
  var memoria = { title: 'Como se chega aos quinhões',
    results: ['classeTxt', 'faixa'], memory: 'memoriaPartilha', shares: true,
    rules: ['m-sepfato', 'm-sepfato-exc', 'm-t1236', 'm-hib', 'm-hib1', 'm-netos-res'] };
  var quotaDesc = { expr: '$conjShare', fmt: 'frac', zeroWhen: ['not', '$concDesc'], indetWhen: '$indet' };
  var quotaSobrevivente = { expr: '$conjShare', fmt: 'frac', indetWhen: '$indet' };

  function inventarioLoja(particular) {
    return {
      id: particular ? 'loja-particular' : 'loja-comum', title: 'O imóvel comercial no inventário',
      state: { vinculo: 'casado', regime: 'comunhao_parcial', filhos: 2, origemFilhos: 'comuns', pctPart: particular ? 100 : 0 },
      facts: 'Rita, casada com Davi em comunhão parcial e mãe de dois filhos comuns, morreu sem testamento. Ambos os filhos são vivos e capazes. O casal convivia regularmente. O único bem é um imóvel comercial avaliado em R$ 600 mil, ' + (particular ? 'recebido por Rita em herança de sua mãe, exclusivamente em seu nome.' : 'comprado durante o casamento com rendimentos comuns do casal.') + ' Não há dívidas, benfeitorias, cláusulas especiais ou outros sucessores. Davi quer saber quanto receberá do valor total do imóvel, consideradas meação e herança.',
      outcome: { label: 'Quanto cabe a Davi?', correct: ['if', '$concDesc', '200', '300'], options: O([['200', 'R$ 200 mil.'], ['300', 'R$ 300 mil.']]) },
      question: 'Qual fundamentação permite homologar a partilha?',
      correct: ['if', '$concDesc', 'heranca', 'meacao'],
      options: [
        { v: 'dupla', l: 'Davi retira a sua meação e recebe ainda um terço do saldo hereditário pela concorrência com os filhos.', feedback: 'Na comunhão parcial, a concorrência com descendentes recai sobre bens particulares do falecido. Meação e concorrência não se acumulam sobre este mesmo bem.' },
        { v: 'heranca', l: 'O imóvel integra integralmente a herança de Rita. Davi e os dois filhos recebem quotas iguais.', feedback: 'Essa divisão pressupõe que o imóvel fosse bem particular de Rita, sem meação de Davi.' },
        { v: 'reserva', l: 'Davi recebe um quarto do valor do imóvel porque é ascendente de todos os descendentes chamados.', feedback: particular ? 'Sobre o imóvel particular, Davi concorre com os dois filhos comuns. Sua quota de um terço supera o piso de um quarto do art. 1.832.' : 'Davi recebe R$ 300 mil por meação. Como o imóvel comum é o único bem, ele não concorre com os filhos sobre os R$ 300 mil hereditários. O piso do art. 1.832 não se aplica.' },
        { v: 'meacao', l: 'Davi fica com metade a título de meação. Os filhos partilham entre si a metade pertencente a Rita.', feedback: 'Essa solução pressupõe que o bem se comunique. O título de aquisição do imóvel é decisivo.' }
      ],
      issue: 'A parcela destinada ao viúvo decorre do regime patrimonial ou da concorrência sucessória?',
      rule: 'Na comunhão parcial, o imóvel recebido exclusivamente por herança é particular (CC, art. 1.659, I). O adquirido onerosamente com recursos comuns durante o casamento comunica-se (art. 1.660, I). Apura-se a meação antes da partilha. Em concorrência com descendentes, o cônjuge herda sobre os bens particulares do falecido (CC, art. 1.829, I; STJ, REsp 1.368.123). Em regra, recebe quota igual à dos descendentes por cabeça (art. 1.832).',
      explanation: particular ? 'Rita recebeu o imóvel por sucessão exclusiva. Seu valor integral entra no monte hereditário e há três sucessores por cabeça.' : 'A aquisição onerosa com recursos comuns torna o imóvel bem comum. R$ 300 mil pertencem a Davi por meação. A outra metade é a herança, sem bens particulares.',
      conclusion: particular ? 'Homologa-se a divisão em três quotas de R$ 200 mil. Davi recebe por herança.' : 'Davi recebe R$ 300 mil por meação. Cada filho herda R$ 150 mil.',
      basis: ['cc1659', 'cc1660', 'cc1829', 'cc1832', 'stj-resp1368123']
    };
  }

  function inventarioPais(dois) {
    return {
      id: dois ? 'deposito-dois-pais' : 'deposito-um-genitor', title: 'O depósito deixado por Teresa',
      state: { vinculo: 'casado', regime: 'separacao_convencional', filhos: 0, pais: dois ? 2 : 1 },
      facts: 'Teresa morreu sem descendentes nem testamento. O depósito de R$ 900 mil que lhe pertencia com exclusividade é o único ativo da herança líquida. Ela e Olga eram casadas sob separação convencional, conviviam e nunca se separaram. Um irmão de Teresa também se apresentou ao inventário. ' + (dois ? 'A mãe e o pai de Teresa estão vivos.' : 'O pai de Teresa faleceu antes dela, e a mãe está viva.') + ' Olga pede sua quota na herança, independentemente de meação.',
      outcome: { label: 'Qual quinhão hereditário cabe a Olga?', correct: ['if', ['eq', '$pais', 2], 'terco', 'metade'], options: O([['terco', 'Um terço do depósito.'], ['metade', 'Metade do depósito.']]) },
      question: 'Qual tese deve orientar o esboço de partilha?',
      correct: ['if', ['eq', '$pais', 2], 'ambos', 'unico'],
      options: [
        { v: 'ambos', l: 'O cônjuge concorre com dois ascendentes de primeiro grau e recebe um terço. Os pais dividem o restante.', feedback: 'A quota de um terço exige que ambos os genitores sobrevivam à abertura da sucessão.' },
        { v: 'pacto', l: 'O pacto de separação exclui Olga, atribuindo-se a totalidade aos ascendentes.', feedback: 'A separação patrimonial não afasta a concorrência com os ascendentes prevista no art. 1.829, II.' },
        { v: 'unico', l: 'O cônjuge concorre com um único genitor e recebe metade, cabendo a outra metade ao ascendente.', feedback: 'A metade contemplada no art. 1.837 incide, neste caso de ascendentes de primeiro grau, quando só um dos pais sobrevive.' },
        { v: 'irmao', l: 'Na falta de descendentes, o irmão deve participar da quota familiar ao lado dos ascendentes.', feedback: 'O irmão pertence à classe dos colaterais, preterida pelo chamamento dos ascendentes.' }
      ],
      issue: 'Como o número de ascendentes sobreviventes altera a quota do cônjuge?',
      rule: 'Sem descendentes, os ascendentes concorrem com o cônjuge (CC, art. 1.829, II). O art. 1.837 atribui ao cônjuge um terço quando concorre com os dois pais e metade quando concorre com um só ascendente.',
      explanation: dois ? 'Os dois pais sobreviveram. Olga concorre com ambos e o irmão de Teresa fica fora da partilha.' : 'Somente a mãe sobreviveu. A morte prévia do pai não abre uma vaga para o irmão concorrer com ela.',
      conclusion: dois ? 'Olga recebe R$ 300 mil. Cada genitor recebe R$ 300 mil.' : 'Olga recebe R$ 450 mil. Os outros R$ 450 mil cabem à mãe de Teresa.',
      basis: ['cc1829', 'cc1836', 'cc1837']
    };
  }

  function inventarioMaria(convencional) {
    var regime = convencional ? 'separacao_convencional' : 'separacao_obrigatoria';
    var concorre = ['if', '$concDesc', 'tres', 'dois'];
    return {
      id: 'maria-' + regime, title: 'O apartamento de Maria', state: { vinculo: 'casado', filhos: 2, regime: regime },
      facts: 'Maria morreu sem testamento. O único bem do inventário é um apartamento de R$ 600 mil que ela adquiriu antes do casamento. O casal convivia até o falecimento. Sobreviveram o marido e dois filhos comuns. ' +
        (convencional ? 'Os cônjuges escolheram livremente a separação de bens por pacto antenupcial.' : 'A separação de bens era obrigatória por causa suspensiva do casamento, que subsistiu até a morte.') +
        ' Não há dívidas, outros bens ou discussão sobre a propriedade do apartamento. O marido pede um terço do imóvel.',
      outcome: { label: 'Como partilhar o apartamento?', correct: concorre, options: O([
        ['dois', 'Cada filho recebe R$ 300 mil.'], ['meacao', 'O marido recebe R$ 300 mil e cada filho, R$ 150 mil.'], ['tres', 'O marido e cada filho recebem R$ 200 mil.']
      ]) },
      question: 'Que efeito o regime de bens produz neste inventário?', correct: concorre,
      options: [
        { v: 'tres', l: 'A separação escolhida por pacto admite a concorrência sucessória do marido com os filhos.', feedback: 'A exceção do art. 1.829, I, alcança a separação obrigatória vigente nesta variante.' },
        { v: 'meacao', l: 'O casamento dá ao marido a meação do imóvel antes da divisão entre os filhos.', feedback: 'O apartamento já pertencia a Maria antes do casamento. Os fatos não dão ao marido meação sobre ele.' },
        { v: 'dois', l: 'A imposição legal do regime exclui o marido da concorrência com os descendentes.', feedback: 'A separação convencional resulta de escolha dos cônjuges. A exclusão prevista para a separação obrigatória não se estende ao pacto.' }
      ],
      issue: 'O marido participa da herança de Maria sobre um bem exclusivamente dela?',
      rule: 'O art. 1.829, I, do CC exclui a concorrência com descendentes na separação obrigatória. Na convencional, admite-se a concorrência (STJ, REsp 1.472.945/RJ).',
      explanation: convencional ? 'O pacto define a titularidade dos bens durante o casamento. Aberta a sucessão, o marido e os dois filhos concorrem por cabeça sobre o imóvel inteiro.' : 'O regime obrigatório afasta a concorrência. Como o apartamento era exclusivamente de Maria, seu valor integral se divide entre os dois filhos.',
      conclusion: convencional ? 'O marido e cada filho recebem R$ 200 mil por herança.' : 'Cada filho recebe R$ 300 mil. O marido não recebe parcela do imóvel.',
      basis: ['cc1829', 'cc1832', 'stj-resp1472945']
    };
  }

  function inventarioPedro(maeViva) {
    var chamada = ['if', ['gt', '$pais', 0], 'mae', 'linhas'];
    return {
      id: maeViva ? 'pedro-mae' : 'pedro-avos', title: 'Os ascendentes de Pedro',
      state: { vinculo: 'solteiro', filhos: 0, pais: maeViva ? 1 : 0, avosPat: 1, avosMat: 2, irmaosG: 1 },
      facts: 'Pedro deixou R$ 400 mil líquidos, sem testamento, descendentes, cônjuge ou companheiro. O pai já havia falecido. Sobrevivem o avô paterno, os dois avós maternos e um irmão. ' +
        (maeViva ? 'A mãe de Pedro está viva.' : 'A mãe de Pedro morreu antes dele.') + ' O avô paterno pede a parcela da linha paterna.',
      outcome: { label: 'Quem recebe a herança?', correct: chamada, options: O([
        ['linhas', 'O avô paterno recebe R$ 200 mil e cada avô materno, R$ 100 mil.'], ['mae', 'A mãe recebe os R$ 400 mil.'], ['irmao', 'O irmão recebe os R$ 400 mil.']
      ]) },
      question: 'Como decidir o pedido do avô paterno?', correct: chamada,
      options: [
        { v: 'mae', l: 'A mãe, ascendente de primeiro grau, exclui os avós de ambas as linhas.', feedback: 'A preferência da mãe pressupõe que ela tenha sobrevivido a Pedro.' },
        { v: 'iguais', l: 'Os três avós recebem quotas idênticas porque têm o mesmo grau de parentesco.', feedback: 'Havendo genitor vivo, os avós são excluídos. Quando chamados os avós das duas linhas, cada linha recebe metade, ainda que tenham números diferentes de integrantes.' },
        { v: 'linhas', l: 'Na falta dos pais, os avós sucedem por direito próprio, com metade para cada linha.', feedback: 'Ainda há ascendente de primeiro grau. A premorte apenas do pai não permite ao avô paterno concorrer com a mãe.' }
      ],
      issue: 'A divisão por linhas se aplica mesmo quando há um ascendente de grau mais próximo?',
      rule: 'Entre ascendentes, o grau mais próximo exclui o mais remoto. Em igualdade de grau e diversidade de linhas, metade cabe à linha paterna e metade à materna (CC, art. 1.836, §§ 1º e 2º).',
      explanation: maeViva ? 'A mãe é a única ascendente de primeiro grau. O avô não representa o pai premorto. O irmão, colateral, também fica excluído.' : 'Os três avós estão no mesmo grau. O avô paterno é o único de sua linha. Os dois avós maternos dividem a outra metade. A presença de ascendentes exclui o irmão.',
      conclusion: maeViva ? 'A mãe recebe R$ 400 mil. O pedido do avô é rejeitado.' : 'O avô paterno recebe R$ 200 mil. Cada avô materno recebe R$ 100 mil.',
      basis: ['cc1829', 'cc1836']
    };
  }

  function inventarioFiliacao(hibrida) {
    var quota = ['if', '$reserva', 'quarta', 'quinta'];
    return {
      id: hibrida ? 'filiacao-hibrida' : 'filiacao-comum', title: 'A quota de Beatriz',
      state: { vinculo: 'casado', regime: 'comunhao_parcial', pctPart: 100, filhos: 4, origemFilhos: hibrida ? 'hibrido' : 'comuns' },
      facts: 'Luís morreu sem testamento e deixou R$ 800 mil líquidos, integralmente particulares. Vivia com a esposa Beatriz em comunhão parcial. Os quatro filhos de Luís estão vivos. ' +
        (hibrida ? 'Três são também filhos de Beatriz. O quarto é filho exclusivo de Luís.' : 'Todos os quatro são também filhos de Beatriz.') + ' Beatriz pede que lhe sejam reservados R$ 200 mil.',
      outcome: { label: 'Quanto cabe à viúva e a cada filho?', correct: quota, options: O([
        ['quarta', 'R$ 200 mil à viúva e R$ 150 mil a cada filho.'], ['quinta', 'R$ 160 mil a cada um dos cinco herdeiros.'], ['filhos', 'R$ 200 mil a cada filho.']
      ]) },
      question: 'Qual é o fundamento da divisão?', correct: quota,
      options: [
        { v: 'quinta', l: 'A filiação híbrida afasta a reserva e preserva a divisão igual entre os cinco concorrentes.', feedback: 'Todos os filhos deste cenário são comuns. A quota por cabeça ficaria abaixo do mínimo legal da viúva.' },
        { v: 'filhos', l: 'A comunhão parcial limita a viúva à meação e destina todos os bens particulares aos filhos.', feedback: 'Com descendentes, a existência de bens particulares permite a concorrência da viúva sobre esses bens. O acervo descrito não gera meação.' },
        { v: 'quarta', l: 'A viúva é ascendente de todos os descendentes chamados e tem direito ao mínimo de um quarto.', feedback: 'Existe um filho exclusivo de Luís. A reserva pressupõe que a sobrevivente seja ascendente de todos os descendentes com quem concorre.' }
      ],
      issue: 'A viúva pode exigir a reserva de um quarto da herança?',
      rule: 'O art. 1.832 do CC prevê quota igual à dos descendentes que sucedem por cabeça, com mínimo de um quarto quando o cônjuge é ascendente de todos eles. O STJ afasta essa reserva na filiação híbrida (REsp 1.617.650/RS).',
      explanation: hibrida ? 'A presença do filho exclusivo afasta o piso da viúva. Os quatro filhos mantêm direitos iguais e a viúva conta como a quinta pessoa na divisão.' : 'A divisão por cinco daria R$ 160 mil à viúva. Aplica-se o piso de R$ 200 mil. Os filhos repartem igualmente os R$ 600 mil restantes.',
      conclusion: hibrida ? 'Beatriz e cada filho recebem R$ 160 mil (⅕).' : 'Beatriz recebe R$ 200 mil (¼) e cada filho recebe R$ 150 mil.',
      basis: ['cc1829', 'cc1832', 'stj-resp1617650']
    };
  }

  function inventarioIrmaos(unilateral) {
    var rateio = ['if', ['gt', '$irmaosU', 0], 'dobro', 'igual'];
    return {
      id: unilateral ? 'irmaos-mistos' : 'irmaos-bilaterais', title: 'Os irmãos de Elisa',
      state: { vinculo: 'solteiro', filhos: 0, irmaosG: unilateral ? 1 : 2, irmaosU: unilateral ? 1 : 0 },
      facts: 'Elisa morreu sem testamento, deixando R$ 600 mil líquidos. Não deixou cônjuge, companheiro, descendentes nem ascendentes. Os únicos sucessores são os irmãos Caio e Lia. Caio tem os mesmos pais de Elisa. ' +
        (unilateral ? 'Lia tem o mesmo pai de Elisa e mãe diferente.' : 'Lia também tem os mesmos pais de Elisa.') + ' Lia pede metade da herança.',
      outcome: { label: 'Qual divisão atende à lei?', correct: rateio, options: O([
        ['igual', 'Caio e Lia recebem R$ 300 mil cada.'], ['dobro', 'Caio recebe R$ 400 mil e Lia, R$ 200 mil.'], ['exclusao', 'Caio recebe R$ 600 mil.']
      ]) },
      question: 'Qual fundamento decide o pedido de Lia?', correct: rateio,
      options: [
        { v: 'exclusao', l: 'O irmão bilateral exclui da sucessão qualquer irmão unilateral.', feedback: 'A bilateralidade pode alterar o valor das quotas, mas não exclui o irmão unilateral chamado no mesmo grau.' },
        { v: 'dobro', l: 'Em concorrência com irmão bilateral, o unilateral recebe metade do quinhão daquele.', feedback: 'A proporção de dois para um exige concorrência entre irmãos bilaterais e unilaterais. Os dois irmãos deste cenário são bilaterais.' },
        { v: 'igual', l: 'Os dois irmãos são bilaterais e sucedem em quotas iguais.', feedback: 'Lia compartilha apenas um genitor com Elisa. O mesmo grau de parentesco não elimina a diferença de quotas do art. 1.841.' }
      ],
      issue: 'O parentesco de cada irmão com Elisa altera o quinhão?',
      rule: 'Chamados os colaterais, irmãos bilaterais entre si recebem quotas iguais. Concorrendo irmãos bilaterais e unilaterais, cada unilateral recebe metade do que herda cada bilateral (CC, arts. 1.839 a 1.841).',
      explanation: unilateral ? 'O acervo corresponde a três partes de R$ 200 mil. Caio, irmão bilateral, recebe duas. Lia, irmã unilateral, recebe uma.' : 'Caio e Lia são irmãos bilaterais de Elisa. A divisão é por cabeça em duas partes iguais.',
      conclusion: unilateral ? 'Caio recebe R$ 400 mil (⅔) e Lia recebe R$ 200 mil (⅓).' : 'Caio e Lia recebem R$ 300 mil cada (½).',
      basis: ['cc1839', 'cc1840', 'cc1841']
    };
  }

  function inventarioHelena(premorto) {
    return {
      id: premorto ? 'helena-estirpe' : 'helena-cabeca', title: 'O inventário de Helena',
      state: { vinculo: 'solteiro', filhos: premorto ? 1 : 2, premortos: premorto ? 1 : 0, netosPorPremorto: 2 },
      facts: 'Helena, viúva, morreu sem testamento. Sua herança líquida é de R$ 600 mil. Teve dois filhos, Ana e Bruno. Ana está viva. Bruno tem dois filhos, ambos vivos. ' +
        (premorto ? 'Bruno morreu antes da mãe.' : 'Nesta variante, Bruno estava vivo quando Helena morreu.') +
        ' Todos os chamados são capazes de suceder e aceitaram a herança. Um dos netos pede uma quota igual à de Ana.',
      outcome: { label: 'Qual partilha deve ser homologada?', correct: ['if', ['gt', '$premortos', 0], 'estirpe', 'filhos'], options: O([
        ['iguais', 'Ana e os dois netos recebem R$ 200 mil cada.'],
        ['filhos', 'Ana e Bruno recebem R$ 300 mil cada.'],
        ['estirpe', 'Ana recebe R$ 300 mil e cada neto recebe R$ 150 mil.']
      ]) },
      question: 'Qual regra resolve o pedido do neto?',
      correct: ['if', ['gt', '$premortos', 0], 'representacao', 'grau'],
      options: [
        { v: 'grau', l: 'Os dois filhos sucedem por direito próprio e excluem os netos pelo grau de parentesco.', feedback: 'Para que os dois filhos herdem por direito próprio, ambos precisam ter sobrevivido a Helena.' },
        { v: 'igualdade', l: 'Todos os descendentes vivos, independentemente do grau, dividem a herança por cabeça.', feedback: 'Pertencer à classe dos descendentes não dá a filhos e netos o mesmo quinhão. É preciso verificar o grau e a existência de representação.' },
        { v: 'representacao', l: 'Os netos representam o pai premorto e repartem a quota que ele teria recebido.', feedback: 'Bruno estava vivo e apto a suceder. Seus filhos não ocupam seu lugar nesta sucessão.' }
      ],
      issue: 'Os netos podem participar da sucessão de Helena ao lado de Ana?',
      rule: 'Entre descendentes, os mais próximos excluem os mais remotos, salvo o direito de representação. Os filhos sucedem por cabeça. Quando representam o pai premorto, os netos dividem a quota que ele teria recebido (CC, arts. 1.833, 1.835 e 1.851 a 1.855).',
      explanation: premorto ? 'A premorte de Bruno permite que os dois netos ocupem seu lugar. Há dois ramos familiares. A metade que caberia a Bruno é dividida igualmente entre seus filhos.' :
        'Bruno sobreviveu a Helena. Assim como Ana, sucede pessoalmente. Os netos são parentes de grau mais remoto e não há premorte que justifique a representação.',
      conclusion: premorto ? 'Ana recebe R$ 300 mil (½). Cada neto recebe R$ 150 mil (¼). Rejeita-se o pedido de três quotas iguais.' :
        'Ana e Bruno recebem R$ 300 mil (½) cada. Os netos ficam fora desta partilha.',
      basis: ['cc1833', 'cc1835', 'cc1851', 'cc1852']
    };
  }

  L.registry.register({
    id: 'civil.sucessoes', area: 'civil', titulo: 'Sucessão legítima',
    pergunta: 'Quem herda, e com quanto fica o cônjuge?',
    assuntos: ['sucessoes'], termos: ['sucessão legal', 'vocação hereditária', 'quinhões'],
    sub: 'Quem herda, em que proporção e por quê',
    oque: 'Monte a família do falecido e troque o regime de bens. Observe a classe chamada, se o cônjuge concorre e o quinhão de cada um.',
    vars: [
      { id: 'vinculo', label: 'Cônjuge ou companheiro sobrevivente', type: 'select', def: 'casado', options: O([['casado', 'Casado(a)'], ['companheiro', 'Companheiro(a) em união estável'], ['solteiro', 'Nenhum']]) },
      { id: 'regime', label: 'Regime de bens', type: 'select', def: 'comunhao_parcial', options: O(L.h.regimes), showWhen: comConj },
      { id: 'causaObrig', label: 'Motivo da separação obrigatória', type: 'select', def: 'outra', options: O([['outra', 'Outra causa do art. 1.641'], ['maior70', 'Maior de 70 anos']]), showWhen: ['and', comConj, ['eq', '$regime', 'separacao_obrigatoria']] },
      { id: 'afastadaVontade', label: 'Afastada por manifestação expressa das partes, em escritura pública', type: 'bool', def: false, showWhen: ['and', comConj, ['eq', '$regime', 'separacao_obrigatoria'], ['eq', '$causaObrig', 'maior70']] },
      { id: 'pctPart', label: 'Bens particulares na herança (%)', type: 'num', def: 50, min: 0, max: 100, step: 10, probe: [0, 50, 100], help: 'Parcela da herança formada por bens particulares do falecido.', showWhen: ['and', comConj, ['in', '$regime', 'comunhao_parcial', 'participacao_final']] },
      { id: 'separadoFato2', label: 'Separados de fato há mais de dois anos', type: 'bool', def: false, showWhen: ['eq', '$vinculo', 'casado'] },
      { id: 'semCulpa', label: 'Convivência impossível sem culpa do sobrevivente', type: 'bool', def: false, showWhen: ['and', ['eq', '$vinculo', 'casado'], '$separadoFato2'] },
      { id: 'filhos', label: 'Filhos vivos', type: 'int', def: 2, min: 0, max: 6 },
      { id: 'origemFilhos', label: 'Origem dos filhos', type: 'select', def: 'comuns', options: O([['comuns', 'Todos comuns com o sobrevivente'], ['exclusivos', 'Todos exclusivos do falecido'], ['hibrido', 'Comuns e exclusivos (híbrida)']]), showWhen: ['and', comConj, ['gt', '$filhos', 0]] },
      { id: 'premortos', label: 'Filhos premortos com descendentes', type: 'int', def: 0, min: 0, max: 2 },
      { id: 'netosPorPremorto', label: 'Netos por filho premorto', type: 'int', def: 1, min: 1, max: 3, showWhen: ['gt', '$premortos', 0] },
      { id: 'netos', label: 'Netos (sem filhos vivos nem representação)', type: 'int', def: 0, min: 0, max: 6, showWhen: ['and', ['eq', '$filhos', 0], ['eq', '$premortos', 0]] },
      { id: 'pais', label: 'Pais vivos', type: 'int', def: 0, min: 0, max: 2, showWhen: semDesc },
      { id: 'avosPat', label: 'Ascendentes de grau maior, linha paterna', type: 'int', def: 0, min: 0, max: 2, showWhen: ['and', semDesc, ['eq', '$pais', 0]] },
      { id: 'avosMat', label: 'Ascendentes de grau maior, linha materna', type: 'int', def: 0, min: 0, max: 2, showWhen: ['and', semDesc, ['eq', '$pais', 0]] },
      { id: 'irmaosG', label: 'Irmãos bilaterais', type: 'int', def: 0, min: 0, max: 3, showWhen: semAsc },
      { id: 'irmaosU', label: 'Irmãos unilaterais', type: 'int', def: 0, min: 0, max: 3, showWhen: semAsc },
      { id: 'outrosColaterais', label: 'Há outros colaterais até o 4º grau', type: 'bool', def: false, showWhen: ['and', semAsc, ['eq', ['add', '$irmaosG', '$irmaosU'], 0]] }
    ],
    /* Contraste entre lei e jurisprudência (C4): aprovadas pelo mantenedor em 12/12/2026 a partir de docs/contraste/civil-sucessoes.md.
       Estado pendente até a conferência editorial. */
    divergencias: [
      { id: 'suc-companheiro-1790', situacao: 'inconstitucional', lei: ['cc1790'], aplicacao: ['stf-t809', 'stf-t498'], textos: ['cc:1790'],
        porque: 'O art. 1.790 do CC dava ao companheiro regime próprio, restrito aos bens adquiridos onerosamente na união. O STF declarou inconstitucional a distinção entre cônjuge e companheiro e manda aplicar a ambos o art. 1.829. Alcance temporal. A decisão alcança inventários judiciais sem trânsito em julgado da sentença de partilha e partilhas extrajudiciais ainda sem escritura pública.',
        st: 'pendente' },
      { id: 'suc-maior70-1641', situacao: 'interpretacao-conforme', lei: ['cc1641'], aplicacao: ['stf-t1236'], textos: ['cc:1641'],
        porque: 'Pela letra do art. 1.641, II, o maior de 70 anos casa sob separação obrigatória, e o cônjuge não concorre com descendentes (art. 1.829, I). O STF admite afastar esse regime por escritura pública. O laboratório passa a tratar o casal como em separação convencional, embora a escritura possa escolher outro regime. Alcance temporal. A decisão tem efeitos prospectivos e preserva situações jurídicas definitivamente constituídas. A mudança consensual de regime segue os requisitos legais.',
        st: 'pendente' },
      { id: 'suc-parcial-base', situacao: 'integracao', lei: ['cc1829'], aplicacao: ['stj-resp1368123'], textos: ['cc:1829'], resultados: ['conjShare', 'dist'],
        porque: 'Na comunhão parcial, o art. 1.829, I, exige bens particulares para a concorrência com descendentes, mas não fixa a base do quinhão. A Segunda Seção do STJ limita a concorrência aos bens particulares do falecido. A meação fica fora da herança.',
        st: 'pendente' }
    ],
    rules: [
      {
        id: 'base', div: 'suc-maior70-1641', lei: { regimeEf: '$regime' }, set: {
          temConj: ['in', '$vinculo', 'casado', 'companheiro'],
          conjSepFato: ['and', ['eq', '$vinculo', 'casado'], '$separadoFato2'],
          conjDireito: ['and', '$temConj', ['or', ['not', '$conjSepFato'], '$semCulpa']],
          regimeEf: ['if', ['and', ['eq', '$regime', 'separacao_obrigatoria'], ['eq', '$causaObrig', 'maior70'], '$afastadaVontade'], 'separacao_convencional', '$regime'],
          temDesc: ['or', ['gt', '$filhos', 0], ['gt', '$premortos', 0], ['gt', '$netos', 0]],
          ascTotal: ['add', '$pais', '$avosPat', '$avosMat'],
          classe: ['if', '$temDesc', 'descendentes', ['if', ['gt', '$ascTotal', 0], 'ascendentes', ['if', '$conjDireito', 'conjuge', ['if', ['gt', ['add', '$irmaosG', '$irmaosU'], 0], 'colaterais', ['if', '$outrosColaterais', 'colaterais4', 'vacante']]]]],
          concDesc: ['and', '$temDesc', '$conjDireito', ['or', ['eq', '$regimeEf', 'separacao_convencional'], ['and', ['eq', '$regimeEf', 'comunhao_parcial'], ['gt', '$pctPart', 0]], ['eq', '$regimeEf', 'participacao_final']]],
          concAsc: ['and', ['eq', '$classe', 'ascendentes'], '$conjDireito'],
          estirpes: ['and', ['gt', '$filhos', 0], ['gt', '$premortos', 0]],
          netosChamados: ['if', ['gt', '$premortos', 0], ['mul', '$premortos', '$netosPorPremorto'], '$netos'],
          cabecas: ['if', ['gt', '$filhos', 0], '$filhos', '$netosChamados'],
          reserva: ['and', '$concDesc', ['eq', '$origemFilhos', 'comuns'], ['ge', '$filhos', 4], ['eq', '$premortos', 0], ['ne', '$regimeEf', 'participacao_final']],
          herdNec: ['or', '$temDesc', ['gt', '$ascTotal', 0], ['and', '$conjDireito', ['eq', '$vinculo', 'casado']]]
        }
      },
      { id: 'partilha', call: 'partilha' },
      {
        id: 'derivados', set: {
          concorreTxt: ['if', ['not', '$temConj'], 'Sem cônjuge ou companheiro', ['if', ['not', '$conjDireito'], 'Sem direito sucessório', ['if', '$indet', 'Indeterminada no modelo', ['if', ['or', '$concDesc', '$concAsc'], 'Concorre', 'Não concorre']]]],
          classeTxt: ['map', '$classe', { descendentes: '1ª classe: descendentes', ascendentes: '2ª classe: ascendentes', conjuge: '3ª classe: cônjuge ou companheiro', colaterais: '4ª classe: irmãos (colaterais)', colaterais4: '4ª classe: colaterais até o 4º grau', vacante: 'Herança vacante' }],
          disponivel: ['if', '$herdNec', 0.5, 1]
        }
      },
      /* Contraste S-1: a aplicação mantém os textos do art. 1.829 (Temas 809 e 498). A leitura literal do art. 1.790, declarado
         inconstitucional, só troca os textos, sem recalcular a partilha (docs/contraste/civil-sucessoes.md). */
      { id: 'contraste-1790', div: 'suc-companheiro-1790',
        when: ['and', ['eq', '$vinculo', 'companheiro'], ['or', '$temDesc', ['gt', '$ascTotal', 0], ['gt', ['add', '$irmaosG', '$irmaosU'], 0], '$outrosColaterais']],
        set: { concorreTxt: '$concorreTxt', classeTxt: '$classeTxt' },
        lei: {
          concorreTxt: ['if', '$temDesc', 'Concorre só nos bens adquiridos onerosamente na união (art. 1.790, I e II)', 'Concorre com um terço dos bens adquiridos onerosamente na união (art. 1.790, III)'],
          classeTxt: ['if', ['eq', '$classe', 'conjuge'], ['if', ['gt', ['add', '$irmaosG', '$irmaosU'], 0], '4ª classe: irmãos, em concorrência com o companheiro (art. 1.790, III)', '4ª classe: colaterais, em concorrência com o companheiro (art. 1.790, III)'], '$classeTxt']
        } },
      /* Com companheiro, a leitura literal já segue o art. 1.790 (S-1). Não sobrepor duas bases incompatíveis. */
      { id: 'base-parcial', div: 'suc-parcial-base',
        when: ['and', ['eq', '$vinculo', 'casado'], '$concDesc', ['eq', '$regimeEf', 'comunhao_parcial'], ['not', '$indet']],
        set: { baseParticular: true, conjShare: '$conjShare', descShare: '$descShare', quinhoes: '$quinhoes', memoriaPartilha: '$memoriaPartilha' },
        lei: { baseParticular: false, conjShare: null, descShare: null, quinhoes: null, memoriaPartilha: null } },
      { id: 'm-desc', when: ['eq', '$classe', 'descendentes'], say: [{ k: 'lei', t: 'Descendentes são chamados primeiro', x: 'A 1ª classe exclui as demais. Entre descendentes, o grau mais próximo exclui o mais remoto, salvo representação.', b: ['cc1829', 'cc1833'] }] },
      { id: 'm-netos-res', when: ['and', '$concDesc', ['eq', '$filhos', 0], ['ge', '$netosChamados', 4]], say: [{ k: 'simpl', tone: 'alert', fm: true, t: 'Reserva de ¼ com netos: fora do modelo', x: 'Com quatro ou mais netos, o art. 1.832 garantiria ao cônjuge ao menos ¼ se ele for ascendente dos netos. O laboratório não pergunta essa ascendência e mostra a quota por cabeça ({conjShare|frac}). Se o cônjuge for avó ou avô de todos eles, o quinhão correto é ¼.', b: ['cc1832'] }] },
      { id: 'm-netos', when: ['and', ['eq', '$classe', 'descendentes'], ['eq', '$filhos', 0], ['gt', '$netosChamados', 0]], say: [{ k: 'lei', t: 'Netos herdam por cabeça', x: 'Sem filhos vivos, os netos do mesmo grau herdam por direito próprio e dividem sua parcela igualmente, inclusive quando cadastrados por ramo.', b: ['cc1833', 'cc1835'] }] },
      { id: 'm-repr', when: '$estirpes', say: [{ k: 'lei', t: 'Representação por estirpe', x: 'Os netos ocupam o lugar do filho premorto e dividem entre si o quinhão que seria dele ({netosPorPremorto} por estirpe).', b: ['cc1851', 'cc1852', 'cc1855'] }] },
      { id: 'm-sepfato', when: ['and', '$conjSepFato', ['not', '$semCulpa']], say: [{ k: 'lei', tone: 'warn', t: 'Cônjuge afastado da sucessão', x: 'Separados de fato há mais de dois anos, o cônjuge perde o direito sucessório, salvo prova de que a convivência se tornara impossível sem culpa sua.', b: ['cc1830'] }] },
      { id: 'm-sepfato-exc', when: ['and', '$conjSepFato', '$semCulpa'], say: [{ k: 'excecao', tone: 'warn', t: 'Exceção do art. 1.830', x: 'O cônjuge é mantido porque se afirma que a convivência era impossível sem culpa dele. A prova disso é o ponto decisivo no caso concreto; o modelo apenas registra a hipótese.', b: ['cc1830'] }] },
      { id: 'm-comp', when: ['eq', '$vinculo', 'companheiro'], say: [{ k: 'juris', t: 'Companheiro herda como cônjuge', x: 'O art. 1.790 foi declarado inconstitucional; aplica-se o art. 1.829 também à união estável.', b: ['stf-t809', 'stf-t498'] }, { k: 'controversia', tone: 'warn', t: 'Legítima e companheiro', x: 'Discute-se se o companheiro é herdeiro necessário. O modelo não aplica a legítima em favor dele.', b: ['dout-comp-nec'] }] },
      { id: 'm-obrig', when: ['and', '$temDesc', '$conjDireito', ['eq', '$regimeEf', 'separacao_obrigatoria']], say: [{ k: 'lei', t: 'Separação obrigatória: sem concorrência', x: 'O art. 1.829, I, afasta o cônjuge casado sob separação obrigatória quando há descendentes.', b: ['cc1829', 'cc1641'] }] },
      { id: 'm-t1236', when: ['and', ['eq', '$regime', 'separacao_obrigatoria'], ['eq', '$causaObrig', 'maior70'], '$afastadaVontade'], say: [{ k: 'juris', t: 'Separação obrigatória afastada', x: 'O maior de 70 anos pode afastar o regime obrigatório por manifestação expressa de vontade, mediante escritura pública. O modelo passa a tratá-lo como separação convencional.', b: ['stf-t1236'] }] },
      { id: 'm-univ', when: ['and', '$temDesc', '$conjDireito', ['eq', '$regimeEf', 'comunhao_universal']], say: [{ k: 'lei', t: 'Comunhão universal: sem concorrência', x: 'O cônjuge já tem meação sobre todo o patrimônio e não concorre com descendentes.', b: ['cc1829'] }] },
      { id: 'm-parcial', when: ['and', '$concDesc', ['eq', '$regimeEf', 'comunhao_parcial']], say: [{ k: 'juris', t: 'Comunhão parcial: só bens particulares', x: 'O cônjuge concorre apenas sobre os bens particulares ({pctPart|int}% da herança neste cenário). Sobre os bens comuns ele já tem meação.', b: ['stj-resp1368123', 'cc1829'] }] },
      { id: 'm-parcial0', when: ['and', '$temDesc', '$conjDireito', ['eq', '$regimeEf', 'comunhao_parcial'], ['eq', '$pctPart', 0]], say: [{ k: 'juris', t: 'Sem bens particulares, sem concorrência', x: 'Na comunhão parcial, se o falecido não deixou bens particulares, o cônjuge não concorre com os descendentes.', b: ['stj-resp1368123'] }] },
      { id: 'm-sepconv', when: ['and', '$concDesc', ['eq', '$regimeEf', 'separacao_convencional']], say: [{ k: 'juris', t: 'Separação convencional: concorre sobre tudo', x: 'O art. 1.829, I, só exclui a separação obrigatória. Na convencional o cônjuge concorre sobre todo o acervo.', b: ['stj-resp1472945', 'cc1829'] }, { k: 'juris', tone: 'warn', t: 'Linha superada', x: 'Houve decisão que afastava a concorrência na separação convencional. A orientação posterior admite a concorrência, e o modelo a segue.', b: ['stj-resp992749'] }] },
      { id: 'm-pf', when: ['and', '$concDesc', ['eq', '$regimeEf', 'participacao_final']], say: [{ k: 'controversia', tone: 'alert', fm: true, t: 'Participação final: resultado indeterminado', x: 'O art. 1.829, I, não trata desse regime. Resultado: {faixa}. O laboratório não escolhe uma corrente.', b: ['dout-pf', 'cjf-enun270'] }] },
      { id: 'm-reprc', when: ['and', '$concDesc', '$estirpes'], say: [{ k: 'controversia', tone: 'alert', fm: true, t: 'Quota do cônjuge com representação', x: 'A lei não diz como calcular a quota do cônjuge quando há descendentes por estirpe. O laboratório não calcula esse caso.', b: ['dout-repr'] }] },
      { id: 'm-quota', when: ['and', '$concDesc', ['not', '$indet'], ['not', '$reserva']], say: [{ k: 'lei', t: 'Quinhão por cabeça', x: 'O cônjuge conta como mais uma cabeça entre {cabecas|int} descendentes, ou seja, {conjShare|frac} sobre a parcela em que concorre.', b: ['cc1832'] }] },
      { id: 'm-reserva', when: '$reserva', say: [{ k: 'lei', t: 'Reserva da quarta parte', x: 'Sendo ascendente de todos os herdeiros com quem concorre, o cônjuge não recebe menos que ¼. Com {filhos|int} filhos, o cálculo por cabeça daria menos que isso.', b: ['cc1832'] }] },
      { id: 'm-hib', when: ['and', '$concDesc', ['eq', '$origemFilhos', 'hibrido'], ['ge', '$filhos', 2], ['not', '$indet']], say: [{ k: 'juris', t: 'Filiação híbrida: sem reserva', x: 'Com filhos comuns e exclusivos, não se reserva a quarta parte; o cônjuge recebe quota por cabeça.', b: ['stj-resp1617650', 'cjf-enun527'] }, { k: 'controversia', tone: 'warn', t: 'Corrente minoritária', x: 'Parte da doutrina defende a reserva também na sucessão híbrida. O modelo segue a orientação do STJ.', b: ['dout-hibrido'] }] },
      { id: 'm-hib1', when: ['and', ['eq', '$origemFilhos', 'hibrido'], ['lt', '$filhos', 2], '$temConj', ['gt', '$filhos', 0]], say: [{ k: 'simpl', tone: 'warn', t: 'Híbrida exige dois filhos', x: 'Filiação híbrida pressupõe ao menos dois filhos. Com um só, o modelo o trata como exclusivo do falecido.' }] },
      { id: 'm-asc', when: ['eq', '$classe', 'ascendentes'], say: [{ k: 'lei', t: 'Ascendentes são chamados', x: 'Sem descendentes, herdam os ascendentes. O grau mais próximo exclui o mais remoto, sem distinguir linhas; em igualdade de grau, metade para cada linha.', b: ['cc1829', 'cc1836'] }] },
      { id: 'm-asc-c', when: '$concAsc', say: [{ k: 'lei', t: 'Cônjuge concorre com ascendentes', x: 'Qualquer que seja o regime de bens, o cônjuge concorre: ⅓ com os dois pais; ½ com um só ascendente ou com ascendente de grau maior. Quota: {conjShare|frac}.', b: ['cc1837'] }] },
      { id: 'm-conj', when: ['eq', '$classe', 'conjuge'], say: [{ k: 'lei', t: 'Cônjuge herda sozinho', x: 'Sem descendentes nem ascendentes, a herança é do cônjuge, na 3ª classe.', b: ['cc1838'] }] },
      { id: 'm-col', when: ['eq', '$classe', 'colaterais'], say: [{ k: 'lei', t: 'Colaterais: irmãos', x: 'Entre irmãos, o bilateral recebe o dobro do unilateral quando concorrem. Para cadastrar filhos de irmãos pré-mortos, use a aba 4ª classe · Colaterais.', b: ['cc1839', 'cc1840', 'cc1841'] }] },
      { id: 'm-col4', when: ['eq', '$classe', 'colaterais4'], say: [{ k: 'simpl', tone: 'warn', fm: true, t: 'Colaterais além dos irmãos', x: 'O quadro identifica a classe. Use a aba 4ª classe · Colaterais para comparar sobrinhos, tios e primos com a divisão individual.', b: ['cc1839'] }] },
      { id: 'm-vac', when: ['eq', '$classe', 'vacante'], say: [{ k: 'lei', t: 'Herança vacante', x: 'Sem herdeiros sucessíveis, os bens são arrecadados e passam ao ente público; em regra, só depois de cinco anos da abertura da sucessão.', b: ['cc1844', 'cc1822'] }] },
      { id: 'm-hab', when: '$conjDireito', say: [
        { k: 'lei', when: ['eq', '$vinculo', 'casado'], t: 'Direito real de habitação', x: 'Independe do regime de bens e do quinhão, se o imóvel residencial da família for o único do gênero a inventariar.', b: ['cc1831'] },
        { k: 'lei', when: ['eq', '$vinculo', 'companheiro'], t: 'Direito real de habitação', x: 'Na união estável dissolvida por morte, o art. 7º, parágrafo único, da Lei 9.278/1996 assegura ao companheiro sobrevivente o direito real de habitação sobre o imóvel destinado à residência da família.', b: ['l9278-7'] }
      ] },
      { id: 'm-leg', when: '$herdNec', say: [{ k: 'lei', t: 'Legítima', x: 'Há herdeiros necessários: metade da herança lhes pertence de pleno direito, e só a outra metade pode ser objeto de testamento.', b: ['cc1845', 'cc1846'] }] }
    ],
    results: [
      { id: 'classeTxt', label: 'Classe chamada', expr: '$classeTxt', type: 'kpi' },
      { id: 'concorreTxt', label: 'Cônjuge ou companheiro concorre?', expr: '$concorreTxt', type: 'kpi', cond: 'a manutenção do direito sucessório depende de prova de que a convivência se tornou impossível sem culpa do sobrevivente (art. 1.830).', condWhen: ['and', '$conjSepFato', '$semCulpa'] },
      { id: 'conjShare', label: 'Quinhão do cônjuge ou companheiro', expr: '$conjShare', fmt: 'frac', type: 'kpi', hideWhen: ['or', ['not', '$conjDireito'], '$indet'] },
      { id: 'faixa', label: 'Faixa possível', expr: '$faixa', type: 'row', hideWhen: ['not', '$indet'] },
      { id: 'disponivel', label: 'Parte disponível para testamento', expr: '$disponivel', fmt: 'pct', type: 'row' },
      { id: 'dist', label: 'Quinhões', type: 'dist', var: 'quinhoes', hideWhen: '$indet' }
    ],
    key: ['classeTxt', 'concorreTxt', 'conjShare', 'disponivel'],
    predict: { result: 'concorreTxt', pergunta: 'Com o cenário atual, o cônjuge ou companheiro concorre com os demais herdeiros?' },
    invariants: [
      { id: 'soma', t: 'Os quinhões somam 100% quando o resultado é determinado', when: ['not', '$indet'], expr: ['lt', ['abs', ['sub', ['sumf', '$quinhoes', 'share'], 1]], 1e-9] },
      { id: 'indet-vazio', t: 'Resultado indeterminado não expõe quinhões', when: '$indet', expr: ['eq', ['len', '$quinhoes'], 0] },
      { id: 'conj-nao-herda', t: 'Sem direito sucessório, o cônjuge não tem quinhão', when: ['not', '$conjDireito'], expr: ['eq', ['count', '$quinhoes', 'kind', 'conj'], 0] },
      { id: 'universal', t: 'Comunhão universal nunca concorre com descendentes', when: ['and', ['eq', '$regimeEf', 'comunhao_universal'], '$temDesc'], expr: ['not', '$concDesc'] }
    ],
    views: [
      { id: 'lab', type: 'simulator', title: 'Laboratório' },
      {
        id: 'comb1', type: 'combiner', title: 'Regime × filhos',
        editor: { groups: [gruposFamilia[1], gruposFamilia[0]], presets: exemplosFamilia.slice(0, 2) }, summary: memoria,
        rows: { var: 'regime' }, cols: { var: 'filhos', vals: [1, 2, 3, 4, 5, 6] }, cell: quotaDesc,
        note: 'Cada célula mostra a fração da herança total do sobrevivente em concorrência com descendentes. Selecione uma célula e confira a base, o divisor e o saldo. O travessão indica ausência de concorrência.'
      },
      {
        id: 'comb2', type: 'combiner', title: 'Origem dos filhos × número',
        editor: { groups: gruposFamilia }, summary: memoria,
        profiles: [
          { id: 'filiacao', label: 'Filiação × número de filhos', state: familia({ vinculo: 'casado', regime: 'separacao_convencional', filhos: 4, origemFilhos: 'comuns' }),
            rows: { var: 'origemFilhos' }, cols: { var: 'filhos', vals: [2, 3, 4, 5, 6] }, cell: quotaDesc,
            note: 'Compare a quota do sobrevivente sobre a herança. Teste quatro filhos comuns e depois quatro filhos de filiação híbrida para ver quando incide o piso de 1/4.' },
          { id: 'asc-pais', label: 'Vínculo × número de pais vivos', a: ['and', ['eq', '$classe', 'ascendentes'], ['gt', '$pais', 0]], state: familia({ vinculo: 'casado', pais: 2 }),
            rows: { var: 'vinculo' }, cols: { var: 'pais', vals: [1, 2] }, cell: quotaSobrevivente,
            note: 'A célula mostra a quota do sobrevivente. Confira a diferença entre concorrer com um genitor e concorrer com pai e mãe.' },
          { id: 'asc-linhas', label: 'Ascendentes paternos × maternos', a: ['and', ['eq', '$classe', 'ascendentes'], ['eq', '$pais', 0]], state: familia({ vinculo: 'casado', avosPat: 1, avosMat: 2 }),
            rows: { var: 'avosPat', vals: [0, 1, 2] }, cols: { var: 'avosMat', vals: [0, 1, 2] }, cell: quotaSobrevivente,
            note: 'Considere os ascendentes de mesmo grau. As células mostram a quota do sobrevivente. Compare a divisão do saldo entre as linhas e o que ocorre se ambas estiverem vazias.' },
          { id: 'irmaos', label: 'Irmãos bilaterais × unilaterais', a: ['eq', '$classe', 'colaterais'], state: familia({ irmaosG: 1, irmaosU: 2 }),
            rows: { var: 'irmaosG', vals: [0, 1, 2, 3] }, cols: { var: 'irmaosU', vals: [0, 1, 2, 3] },
            cell: { expr: ['if', ['eq', '$classe', 'colaterais'], ['cat', ['add', ['mul', '$irmaosG', 2], '$irmaosU'], ' pesos'], '$classeTxt'] },
            note: 'A célula informa o total de pesos. Abra a memória de cálculo para conferir as frações dos irmãos. Sem irmãos, o cenário segue a ordem de vocação.' },
          { id: 'conjuge-colaterais', label: 'Vínculo × outros colaterais ou vacância', a: ['in', '$classe', 'conjuge', 'colaterais4', 'vacante'], state: familia({ outrosColaterais: true }),
            rows: { var: 'vinculo' }, cols: { var: 'outrosColaterais', vals: [false, true] }, cell: { expr: '$classeTxt' },
            note: 'Sem descendentes, ascendentes e irmãos, compare a sucessão do sobrevivente, o chamamento de outros colaterais e o caminho da herança jacente.' }
        ]
      },
      {
        id: 'org', type: 'tree', guided: true, title: 'Ordem da vocação', editor: editorFamilia, summary: memoria,
        nodes: [
          { id: 'root', label: 'Há descendentes chamados?', kind: 'q', text: 'A ordem começa pela linha descendente. O grau mais próximo exclui o mais remoto, ressalvada a representação.', b: ['cc1829', 'cc1833'] },
          { id: 'desc', label: 'Há concorrência com o sobrevivente?', kind: 'q', text: 'Na 1ª classe, verifique o direito do sobrevivente, o regime efetivo e, na comunhão parcial, a existência de bens particulares.', b: ['cc1829', 'cc1830', 'stj-resp1368123'] },
          { id: 'd-conc', label: 'Descendentes em concorrência', kind: 'end', text: 'A memória mostra a base de concorrência e os quinhões. Quando há controvérsia que muda o resultado, a distribuição fica em aberto.', b: ['cc1829', 'cc1832'] },
          { id: 'd-solo', label: 'Descendentes sem concorrência', kind: 'q', text: 'Cadastre filhos vivos, netos de mesmo grau ou ramos de filho falecido para comparar a divisão.', b: ['cc1833', 'cc1835', 'cc1855'] },
          { id: 'd-cab', label: 'Divisão por cabeça', kind: 'end', text: 'Filhos ou netos chamados no mesmo grau recebem quotas iguais no cenário homogêneo.', b: ['cc1833', 'cc1835'] },
          { id: 'd-est', label: 'Divisão com ramos cadastrados', kind: 'end', text: 'No cenário com filhos vivos e estirpes, cada ramo representado recebe a parcela que caberia ao filho falecido. O campo de netos por ramo é uniforme neste modelo.', b: ['cc1851', 'cc1852', 'cc1855'] },
          { id: 'asc', label: 'Há ascendentes chamados?', kind: 'q', text: 'Sem descendentes, procure os ascendentes do grau mais próximo antes de considerar linhas mais remotas.', b: ['cc1829', 'cc1836'] },
          { id: 'a-conc', label: 'Há sobrevivente com direito?', kind: 'q', text: 'Na 2ª classe, o regime de bens não exclui o sobrevivente que tem direito sucessório.', b: ['cc1829', 'cc1830', 'cc1837'] },
          { id: 'a-pais', label: 'Qual é o grau do ascendente?', kind: 'q', text: 'O grau e a quantidade de pais vivos mudam a fração do sobrevivente.', b: ['cc1836', 'cc1837'] },
          { id: 'a-um', label: 'Um genitor e sobrevivente', kind: 'end', text: 'O sobrevivente e o genitor ficam com metade cada.', b: ['cc1837'] },
          { id: 'a-dois', label: 'Dois genitores e sobrevivente', kind: 'end', text: 'O sobrevivente e cada genitor ficam com um terço da herança.', b: ['cc1837'] },
          { id: 'a-linhas', label: 'Grau maior e sobrevivente', kind: 'end', text: 'O sobrevivente recebe metade. Os ascendentes de mesmo grau dividem o saldo entre as linhas que estiverem presentes.', b: ['cc1836', 'cc1837'] },
          { id: 'a-solo', label: 'Só os ascendentes recebem', kind: 'end', text: 'O grau mais próximo tem preferência. Em igualdade de grau, com as duas linhas presentes, cabe metade à paterna e metade à materna.', b: ['cc1836'] },
          { id: 'cj', label: 'Há sobrevivente com direito?', kind: 'q', text: 'Sem descendentes nem ascendentes, o sobrevivente com direito sucessório precede os colaterais. Confira a separação de fato, a exceção legal e, na união estável, o Tema 809.', b: ['cc1830', 'cc1838', 'stf-t809'] },
          { id: 'c-total', label: 'Sobrevivente recebe o todo', kind: 'end', text: 'O cônjuge ou companheiro chamado sozinho recebe toda a herança.', b: ['cc1838', 'stf-t809'] },
          { id: 'col', label: 'Há colaterais sucessíveis?', kind: 'q', text: 'Na ausência de sobrevivente habilitado, são chamados colaterais até o quarto grau, com preferência dos mais próximos e exceção para a representação de filhos de irmão.', b: ['cc1839', 'cc1840'] },
          { id: 'c-irmaos', label: 'Irmãos recebem por pesos', kind: 'end', text: 'Cada bilateral recebe o dobro do unilateral quando concorrem. A memória mostra o divisor no cenário sem representação de irmão.', b: ['cc1840', 'cc1841'] },
          { id: 'c-outros', label: 'Outros colaterais até o 4º grau', kind: 'end', text: 'Depois dos irmãos, têm preferência os filhos de irmãos pré-mortos, seguidos dos tios. Na falta deles, chamam-se os parentes de 4º grau. A calculadora de colaterais apura o rateio individual.', b: ['cc1839', 'cc1840', 'cc1843'] },
          { id: 'vac', label: 'Herança jacente e vacância', kind: 'end', text: 'Sem sucessor identificado, os bens são arrecadados. A declaração de vacância e a aquisição pelo ente público têm marcos próprios.', b: ['cc1820', 'cc1822', 'cc1844'] }
        ],
        edges: [
          { f: 'root', t: 'desc', l: 'Sim', w: '$temDesc', state: { filhos: 2, premortos: 0, netos: 0 } },
          { f: 'root', t: 'asc', l: 'Não', w: ['not', '$temDesc'], state: { filhos: 0, premortos: 0, netos: 0 } },
          { f: 'desc', t: 'd-conc', l: 'Sim', w: '$concDesc', state: { vinculo: 'casado', regime: 'separacao_convencional', separadoFato2: false } },
          { f: 'desc', t: 'd-solo', l: 'Não', w: ['not', '$concDesc'], state: { vinculo: 'solteiro' } },
          { f: 'd-solo', t: 'd-cab', l: 'Por cabeça', w: ['not', '$estirpes'], state: { filhos: 2, premortos: 0, netos: 0 } },
          { f: 'd-solo', t: 'd-est', l: 'Com estirpes', w: '$estirpes', state: { filhos: 1, premortos: 1, netosPorPremorto: 2 } },
          { f: 'asc', t: 'a-conc', l: 'Sim', w: ['gt', '$ascTotal', 0], state: { pais: 2 } },
          { f: 'asc', t: 'cj', l: 'Não', w: ['eq', '$ascTotal', 0], state: { pais: 0, avosPat: 0, avosMat: 0 } },
          { f: 'a-conc', t: 'a-pais', l: 'Sim', w: '$concAsc', state: { vinculo: 'casado', separadoFato2: false } },
          { f: 'a-conc', t: 'a-solo', l: 'Não', w: ['not', '$concAsc'], state: { vinculo: 'solteiro' } },
          { f: 'a-pais', t: 'a-um', l: 'Um genitor', w: ['eq', '$pais', 1], state: { pais: 1 } },
          { f: 'a-pais', t: 'a-dois', l: 'Dois genitores', w: ['eq', '$pais', 2], state: { pais: 2 } },
          { f: 'a-pais', t: 'a-linhas', l: 'Grau maior', w: ['eq', '$pais', 0], state: { pais: 0, avosPat: 1, avosMat: 2 } },
          { f: 'cj', t: 'c-total', l: 'Sim', w: '$conjDireito', state: { vinculo: 'companheiro' } },
          { f: 'cj', t: 'col', l: 'Não', w: ['not', '$conjDireito'], state: { vinculo: 'solteiro' } },
          { f: 'col', t: 'c-irmaos', l: 'Há irmãos', w: ['eq', '$classe', 'colaterais'], state: { irmaosG: 1, irmaosU: 2 } },
          { f: 'col', t: 'c-outros', l: 'Outros colaterais', w: ['eq', '$classe', 'colaterais4'], state: { irmaosG: 0, irmaosU: 0, outrosColaterais: true } },
          { f: 'col', t: 'vac', l: 'Não', w: ['eq', '$classe', 'vacante'], state: { irmaosG: 0, irmaosU: 0, outrosColaterais: false } }
        ]
      },
      {
        id: 'map', type: 'map', abrirReferencia: true, title: 'Mapa de correlação normativa', editor: editorFamilia,
        summary: { title: 'Classe em estudo', results: ['classeTxt'] },
        cols: [{ id: 'cf', label: 'Constituição' }, { id: 'mat', label: 'Direito material' }, { id: 'proc', label: 'Processual' }, { id: 'esp', label: 'Legislação especial' }, { id: 'jur', label: 'Jurisprudência' }],
        items: [
          { id: 'cf1', col: 'cf', label: 'Direito de herança (art. 5º, XXX)', b: 'cf5-xxx' },
          { id: 'cf2', col: 'cf', label: 'União estável (art. 226, §3º)', b: 'cf226-3', a: ['eq', '$vinculo', 'companheiro'] },
          { id: 'm1', col: 'mat', label: 'Ordem da vocação (art. 1.829)', b: 'cc1829', a: true },
          { id: 'm2', col: 'mat', label: 'Quota do cônjuge (art. 1.832)', b: 'cc1832', a: '$concDesc' },
          { id: 'm3', col: 'mat', label: 'Quota na concorrência com ascendentes (art. 1.837)', b: 'cc1837', a: '$concAsc',
            text: 'O sobrevivente tem 1/3 com os dois pais e 1/2 quando concorre com um só genitor ou com ascendentes de grau maior.' },
          { id: 'asc', col: 'mat', label: 'Ascendentes: graus e linhas (art. 1.836)', b: 'cc1836', a: ['eq', '$classe', 'ascendentes'],
            text: 'O grau mais próximo exclui o mais remoto. Em igualdade de grau, as duas linhas repartem o saldo por metade se ambas estiverem presentes.' },
          { id: 'sobrevivente', col: 'mat', label: 'Direito sucessório do sobrevivente (art. 1.830)', b: 'cc1830', a: '$conjSepFato',
            text: 'A separação de fato há mais de dois anos pode afastar o cônjuge. O próprio artigo prevê uma exceção dependente de prova.' },
          { id: 'conjuge', col: 'mat', label: 'Sobrevivente chamado sozinho (art. 1.838)', b: 'cc1838', a: ['eq', '$classe', 'conjuge'],
            text: 'Sem descendentes nem ascendentes, o sobrevivente com direito sucessório recebe toda a herança.' },
          { id: 'colaterais', col: 'mat', label: 'Colaterais até o 4º grau (art. 1.839)', b: 'cc1839', a: ['in', '$classe', 'colaterais', 'colaterais4'],
            text: 'A quarta classe só é chamada na falta das classes preferenciais, inclusive do sobrevivente com direito sucessório.' },
          { id: 'col-grau', col: 'mat', label: 'Proximidade e representação dos sobrinhos (art. 1.840)', b: 'cc1840', a: ['in', '$classe', 'colaterais', 'colaterais4'],
            text: 'Entre colaterais, os graus mais próximos excluem os mais remotos, com ressalva para a representação dos filhos de irmãos.' },
          { id: 'sobrinhos-tios', col: 'mat', label: 'Sobrinhos antes dos tios (art. 1.843)', b: 'cc1843', a: ['eq', '$classe', 'colaterais4'],
            text: 'Sem irmãos vivos, os sobrinhos têm preferência sobre os tios. Quando só concorrem sobrinhos, a divisão é por cabeça, com peso duplo para o filho de irmão bilateral se houver os dois tipos.' },
          { id: 'rep-col', col: 'mat', label: 'Representação na linha colateral (art. 1.853)', b: 'cc1853', a: ['eq', '$classe', 'colaterais'],
            text: 'Os filhos de irmão pré-morto só representam quando concorrem com irmãos do falecido. Eles dividem a quota do irmão representado.' },
          { id: 'irmaos', col: 'mat', label: 'Irmãos bilaterais e unilaterais (art. 1.841)', b: 'cc1841', a: ['eq', '$classe', 'colaterais'],
            text: 'Quando concorrem, a quota do irmão bilateral vale o dobro da quota do unilateral.' },
          { id: 'representacao', col: 'mat', label: 'Representação por estirpe (arts. 1.851 e 1.855)', b: 'cc1855', a: '$estirpes',
            text: 'Os representantes repartem entre si a quota que caberia ao representado.' },
          { id: 'm4', col: 'mat', label: 'Separação obrigatória (art. 1.641)', b: 'cc1641', a: ['eq', '$regime', 'separacao_obrigatoria'] },
          { id: 'm5', col: 'mat', label: 'Legítima (arts. 1.845 e 1.846)', b: 'cc1846', a: '$herdNec' },
          { id: 'm6', col: 'mat', label: 'Destinação ao ente público (art. 1.844)', b: 'cc1844', a: ['eq', '$classe', 'vacante'],
            text: 'Na falta de sucessores privados, os bens podem ser destinados ao Município, ao Distrito Federal ou à União, conforme o caso.' },
          { id: 'vacancia', col: 'mat', label: 'Prazo e habilitação antes da incorporação (art. 1.822)', b: 'cc1822', a: ['eq', '$classe', 'vacante'] },
          { id: 'jacente', col: 'proc', label: 'Edital e declaração de vacância (art. 1.820)', b: 'cc1820', a: ['eq', '$classe', 'vacante'],
            text: 'Decorrido um ano da primeira publicação do edital, sem herdeiro habilitado nem habilitação pendente, a herança é declarada vacante.' },
          { id: 'p1', col: 'proc', label: 'Inventário judicial ou extrajudicial (CPC, art. 610)', b: 'cpc610', a: true },
          { id: 'e1', col: 'esp', label: 'Habitação do companheiro (Lei 9.278/1996, art. 7º)', b: 'l9278-7', a: ['eq', '$vinculo', 'companheiro'] },
          { id: 'j1', col: 'jur', label: 'Temas 809 e 498 do STF', b: 'stf-t809', a: ['eq', '$vinculo', 'companheiro'] },
          { id: 'j2', col: 'jur', label: 'REsp 1.368.123/SP: bens particulares', b: 'stj-resp1368123', a: ['and', '$concDesc', ['eq', '$regimeEf', 'comunhao_parcial']] },
          { id: 'j3', col: 'jur', label: 'REsp 1.472.945/RJ: separação convencional', b: 'stj-resp1472945', a: ['and', '$concDesc', ['eq', '$regimeEf', 'separacao_convencional']] },
          { id: 'j4', col: 'jur', label: 'REsp 1.617.650/RS: filiação híbrida', b: 'stj-resp1617650', a: ['and', '$concDesc', ['eq', '$origemFilhos', 'hibrido']] },
          { id: 'j5', col: 'jur', label: 'Tema 1.236 do STF', b: 'stf-t1236', a: '$afastadaVontade' }
        ],
        edges: [
          { f: 'm1', t: 'asc', k: 'remete' }, { f: 'asc', t: 'm3', k: 'remete' },
          { f: 'm1', t: 'conjuge', k: 'remete' }, { f: 'sobrevivente', t: 'conjuge', k: 'limita' }, { f: 'j1', t: 'conjuge', k: 'interpreta' },
          { f: 'm1', t: 'colaterais', k: 'remete' }, { f: 'colaterais', t: 'col-grau', k: 'remete' }, { f: 'col-grau', t: 'irmaos', k: 'remete' },
          { f: 'col-grau', t: 'sobrinhos-tios', k: 'remete' }, { f: 'rep-col', t: 'col-grau', k: 'limita' },
          { f: 'm1', t: 'representacao', k: 'remete' }, { f: 'col-grau', t: 'representacao', k: 'remete' },
          { f: 'm1', t: 'm6', k: 'remete' }, { f: 'm6', t: 'vacancia', k: 'remete' }, { f: 'm6', t: 'jacente', k: 'procedimento' },
          { f: 'cf1', t: 'm1', k: 'fundamenta' }, { f: 'cf2', t: 'j1', k: 'fundamenta' }, { f: 'm1', t: 'm2', k: 'remete' }, { f: 'm1', t: 'm3', k: 'remete' },
          { f: 'm1', t: 'p1', k: 'procedimento' }, { f: 'j1', t: 'm1', k: 'interpreta' }, { f: 'j2', t: 'm2', k: 'interpreta' }, { f: 'j3', t: 'm1', k: 'interpreta' },
          { f: 'j4', t: 'm2', k: 'interpreta' }, { f: 'j5', t: 'm4', k: 'interpreta' }, { f: 'm4', t: 'm1', k: 'remete' }, { f: 'm5', t: 'm1', k: 'remete' }, { f: 'e1', t: 'j1', k: 'interpreta' }
        ]
      },
      { id: 'col4', type: 'colaterais', title: '4ª classe · Colaterais' },
      /* L1 das linhas do tempo: dados em js/data/linhas.js; não lê o cenário do laboratório (ligação prevista para L3). */
      { id: 'linha', type: 'linha-normativa', title: 'Evolução normativa' },
      { id: 'recall', type: 'recall', title: 'Recordação ativa', rounds: [inventarioLoja(false), inventarioPais(true), inventarioLoja(true), inventarioPais(false)] },
      { id: 'cases', type: 'microcase', title: 'Microcasos', caseGroups: [
        [inventarioMaria(true), inventarioMaria(false)], [inventarioPedro(true), inventarioPedro(false)],
        [inventarioHelena(true), inventarioHelena(false)], [inventarioFiliacao(false), inventarioFiliacao(true)],
        [inventarioIrmaos(false), inventarioIrmaos(true)]
      ] }
    ],
    recall: [
      { id: 'q-base-lei', div: 'suc-parcial-base', leitura: 'lei', par: 'q-base', q: 'Ana deixou filhos e bens particulares na comunhão parcial. Qual base de concorrência o art. 1.829, I, fixa expressamente?',
        opts: O([['aberta', 'A base não é expressa'], ['part', 'Só os bens particulares'], ['tudo', 'Toda a herança']]), correct: ['if', '$baseParticular', 'part', 'aberta'], expl: 'O artigo exige bens particulares para que haja concorrência. Falta definir sobre quais bens ela incide.', b: ['cc1829'] },
      { id: 'q-base', div: 'suc-parcial-base', q: 'Sobre quais bens o cônjuge concorre com os descendentes na comunhão parcial, segundo o STJ?',
        opts: O([['aberta', 'A base não é expressa'], ['part', 'Só os bens particulares'], ['tudo', 'Toda a herança']]), correct: ['if', '$baseParticular', 'part', 'aberta'], expl: 'A Segunda Seção limitou a concorrência aos bens particulares do falecido.', b: ['stj-resp1368123'] },
      { id: 'q-classe', q: 'Antes de olhar o resultado: qual classe é chamada a suceder neste cenário?', opts: O([['descendentes', 'Descendentes'], ['ascendentes', 'Ascendentes'], ['conjuge', 'Cônjuge ou companheiro'], ['colaterais', 'Colaterais'], ['vacante', 'Ninguém: herança vacante']]), correct: ['if', ['eq', '$classe', 'colaterais4'], 'colaterais', '$classe'], expl: '{classeTxt}.', b: ['cc1829'] },
      { id: 'q-conc', q: 'O cônjuge ou companheiro concorre com os herdeiros da classe chamada?', when: '$conjDireito', opts: O([['Concorre', 'Concorre'], ['Não concorre', 'Não concorre'], ['Indeterminada no modelo', 'Não dá para afirmar']]), correct: '$concorreTxt', expl: 'No cenário: {concorreTxt}.', b: ['cc1829'] },
      { id: 'q-conc-lei', leitura: 'lei', div: 'suc-maior70-1641', par: 'q-conc', when: ['and', ['eq', '$vinculo', 'casado'], '$temDesc', '$conjDireito'],
        q: 'Aos 72 anos, o autor da herança casou e afastou a separação obrigatória por escritura pública; deixou descendentes. Pela letra do art. 1.641, II, o cônjuge sobrevivente concorre com eles?',
        opts: O([['Concorre', 'Concorre'], ['Não concorre', 'Não concorre'], ['Indeterminada no modelo', 'Não dá para afirmar']]), correct: '$concorreTxt', expl: 'Pela letra: {concorreTxt}. O regime seria o da separação obrigatória, que afasta a concorrência com descendentes (art. 1.829, I).', b: ['cc1641', 'cc1829'] },
      { id: 'q-1790-lei', leitura: 'lei', div: 'suc-companheiro-1790', par: 'q-1790-hoje', q: 'O autor da herança vivia em união estável e deixou outros parentes sucessíveis. Pela letra do art. 1.790, como o companheiro sobrevivente sucede?',
        opts: COMPANHEIRO, correct: ['if', '$temDesc', 'onerosos', 'terco'], expl: 'Pela letra: {concorreTxt}.', b: ['cc1790'] },
      { id: 'q-1790-hoje', div: 'suc-companheiro-1790', q: 'Como o companheiro sobrevivente sucede hoje, no mesmo cenário?',
        opts: COMPANHEIRO, correct: 'conjuge', expl: 'O STF declarou inconstitucional o art. 1.790 e aplica ao companheiro o regime do cônjuge (art. 1.829). No cenário: {classeTxt}.', b: ['stf-t809', 'stf-t498', 'cc1829'] },
      { id: 'q-res', q: 'A reserva da quarta parte incide neste cenário?', when: '$concDesc', opts: O([['sim', 'Sim'], ['nao', 'Não']]), correct: ['if', '$reserva', 'sim', 'nao'], expl: 'A reserva exige que o cônjuge seja ascendente de todos os herdeiros com quem concorre, e só pesa a partir de quatro filhos.', b: ['cc1832', 'stj-resp1617650'] },
      { id: 'q-parc', q: 'Na comunhão parcial, o cônjuge concorre com os descendentes sobre quais bens?', when: ['and', '$temDesc', '$conjDireito', ['eq', '$regimeEf', 'comunhao_parcial']], opts: O([['part', 'Somente os particulares'], ['todos', 'Todos os bens'], ['nenhum', 'Nenhum']]), correct: ['if', ['gt', '$pctPart', 0], 'part', 'nenhum'], expl: 'A concorrência recai só sobre os particulares; sem eles, não há concorrência.', b: ['stj-resp1368123'] }
    ],
    cases: [
      {
        id: 'c1', titulo: 'Calculadora de Maria · Quinhão do marido',
        state: { vinculo: 'casado', filhos: 2, origemFilhos: 'comuns' },
        partes: ['Maria faleceu e deixou ', { v: 'filhos' }, ' filhos, todos comuns com o marido. O regime de bens era ', { v: 'regime' }, '. Depois de apurada a meação, os bens particulares representam ', { v: 'pctPart' }, '% da herança. ', { t: 'O marido ficará com {conjShare|frac} da herança.' }],
        pergunta: 'Altere o regime, o número de filhos ou a proporção de bens particulares para comparar os quinhões.'
      },
      {
        id: 'c2', titulo: 'Calculadora de Pedro · Classe chamada',
        state: { vinculo: 'solteiro', filhos: 0, pais: 2, irmaosG: 1 },
        partes: ['Pedro, sem cônjuge, companheiro ou descendentes, deixou ', { v: 'pais' }, ' pai(s) vivo(s) e ', { v: 'irmaosG' }, ' irmão(s) bilateral(is). Não há outros parentes sucessíveis. ', { t: 'Classe chamada: {classeTxt}.' }],
        pergunta: 'Zere o número de pais vivos e observe quem passa a herdar.'
      }
    ],
    tests: [
      { n: 'S-3: metade particular com dois filhos, só a aplicação quantifica a concorrência', s: { filhos: 2, pctPart: 50 },
        e: { concorreTxt: 'Concorre', conjShare: 1 / 6 }, lei: { concorreTxt: 'Concorre', conjShare: null, quinhoes: null, descShare: null, memoriaPartilha: null } },
      { n: 'Contraste S-2: maior de 70 com separação afastada concorre só pela aplicação', s: { regime: 'separacao_obrigatoria', causaObrig: 'maior70', afastadaVontade: true },
        e: { regimeEf: 'separacao_convencional', concDesc: true, concorreTxt: 'Concorre' }, lei: { regimeEf: 'separacao_obrigatoria', concDesc: false, concorreTxt: 'Não concorre' } },
      { n: 'Contraste S-1: companheiro com irmãos herda tudo pela aplicação; pelo art. 1.790, concorreria', s: { vinculo: 'companheiro', filhos: 0, irmaosG: 1 },
        e: { classe: 'conjuge', classeTxt: '3ª classe: cônjuge ou companheiro', concorreTxt: 'Não concorre' },
        lei: { classeTxt: '4ª classe: irmãos, em concorrência com o companheiro (art. 1.790, III)', concorreTxt: 'Concorre com um terço dos bens adquiridos onerosamente na união (art. 1.790, III)' } },
      { n: 'Contraste S-1: companheiro só com colaterais além dos irmãos', s: { vinculo: 'companheiro', filhos: 0, outrosColaterais: true },
        e: { classeTxt: '3ª classe: cônjuge ou companheiro' }, lei: { classeTxt: '4ª classe: colaterais, em concorrência com o companheiro (art. 1.790, III)' } },
      { n: 'Contraste S-1: companheiro com filhos comuns concorre por outra base pelo art. 1.790', s: { vinculo: 'companheiro' },
        e: { concorreTxt: 'Concorre' }, lei: { classeTxt: '1ª classe: descendentes', concorreTxt: 'Concorre só nos bens adquiridos onerosamente na união (art. 1.790, I e II)' } },
      { n: 'v0.2.1 · Um filho com cônjuge: duas cabeças na quota (texto mostra 1 descendente)', s: { regime: 'separacao_convencional', filhos: 1 }, e: { cabecas: 1, conjShare: 0.5 }, msgs: ['m-quota'] },
      { n: 'v0.2.1 · Cônjuge com filho premorto representado: indeterminado e sinalizado', s: { regime: 'separacao_convencional', filhos: 1, premortos: 1 }, e: { indet: true }, msgs: ['m-reprc'] },
      { n: 'v0.2.1 · Um único neto, sem filhos: descendentes (mutante temDesc)', s: { vinculo: 'solteiro', filhos: 0, netos: 1 }, e: { classe: 'descendentes', temDesc: true }, shares: { n1: 1 }, msgs: ['m-netos'] },
      { n: 'v0.2.1 · Um único irmão: colaterais, e não “outros colaterais”', s: { vinculo: 'solteiro', filhos: 0, irmaosG: 1 }, e: { classe: 'colaterais' }, shares: { ig1: 1 }, msgs: ['m-col'], nomsgs: ['m-col4'] },
      { n: 'v0.2.1 · Só outros colaterais: classe e rótulo próprios', s: { vinculo: 'solteiro', filhos: 0, outrosColaterais: true }, e: { classe: 'colaterais4', classeTxt: '4ª classe: colaterais até o 4º grau' }, msgs: ['m-col4'] },
      { n: 'v0.2.1 · Comunhão parcial com 1% de bens particulares já concorre', s: { regime: 'comunhao_parcial', pctPart: 1 }, e: { concDesc: true, conjShare: 1 / 300 }, msgs: ['m-parcial'], nomsgs: ['m-parcial0'] },
      { n: 'v0.2.1 · Comunhão parcial sem bens particulares: não concorre', s: { regime: 'comunhao_parcial', pctPart: 0 }, e: { concDesc: false, conjShare: 0 }, msgs: ['m-parcial0'], nomsgs: ['m-parcial', 'm-quota'] },
      { n: 'v0.2.1 · Contagem de cabeças exibida (filhos)', s: {}, e: { cabecas: 2 } },
      { n: 'v0.2.1 · Contagem de cabeças exibida (netos por direito próprio)', s: { regime: 'separacao_convencional', filhos: 0, netos: 3 }, e: { cabecas: 3, conjShare: 0.25 } },
      { n: 'v0.2.1 · Um só ascendente já gera legítima', s: { vinculo: 'solteiro', filhos: 0, pais: 1 }, e: { herdNec: true, disponivel: 0.5 } },
      { n: 'v0.2.1 · Companheiro sem descendentes nem ascendentes: o modelo não aplica a legítima (controvérsia sinalizada)', s: { vinculo: 'companheiro', filhos: 0 }, e: { classe: 'conjuge', herdNec: false, disponivel: 1 }, msgs: ['m-comp'] },
      { n: 'v0.2.1 · Origem híbrida com um só filho: tratada como exclusiva', s: { regime: 'separacao_convencional', filhos: 1, origemFilhos: 'hibrido' }, e: { conjShare: 0.5 }, msgs: ['m-hib1'], nomsgs: ['m-hib'] },
      { n: 'Quatro netos com cônjuge: limitação da reserva é explicitada', s: { regime: 'separacao_convencional', filhos: 0, netos: 4 }, e: { conjShare: 0.2 }, msgs: ['m-netos-res'] },
      { n: 'Três netos com cônjuge: quota por cabeça (1/4) sem alerta', s: { regime: 'separacao_convencional', filhos: 0, netos: 3 }, e: { conjShare: 0.25 }, nomsgs: ['m-netos-res'] },
      { n: 'Percentual de bens particulares acima de 100 é recusado', s: { pctPart: 120 }, invalid: 'pctPart' },
      { n: 'Número de filhos fracionário é recusado', s: { filhos: 2.5 }, invalid: 'filhos' },
      { n: 'Comunhão parcial, 2 filhos comuns, 50% particulares: cônjuge 1/6', s: { vinculo: 'casado', regime: 'comunhao_parcial', filhos: 2, pctPart: 50 }, e: { classe: 'descendentes', concDesc: true, conjShare: 1 / 6, reserva: false }, shares: { conj: 1 / 6, f1: 5 / 12, f2: 5 / 12 }, msgs: ['m-parcial'] },
      { n: 'Comunhão universal não concorre', s: { regime: 'comunhao_universal', filhos: 2 }, e: { concDesc: false, conjShare: 0 }, shares: { f1: 0.5, f2: 0.5 } },
      { n: 'Separação obrigatória não concorre', s: { regime: 'separacao_obrigatoria', filhos: 3 }, e: { concDesc: false }, msgs: ['m-obrig'] },
      { n: 'Separação convencional, 3 filhos: 1/4', s: { regime: 'separacao_convencional', filhos: 3, origemFilhos: 'exclusivos' }, e: { conjShare: 0.25 }, shares: { conj: 0.25, f1: 0.25 } },
      { n: 'Reserva de 1/4 com 4 filhos comuns', s: { regime: 'separacao_convencional', filhos: 4, origemFilhos: 'comuns' }, e: { reserva: true, conjShare: 0.25 }, shares: { conj: 0.25, f1: 0.1875 }, msgs: ['m-reserva'] },
      { n: 'Quatro filhos exclusivos: sem reserva, 1/5', s: { regime: 'separacao_convencional', filhos: 4, origemFilhos: 'exclusivos' }, e: { reserva: false, conjShare: 0.2 } },
      { n: 'Filiação híbrida: sem reserva (STJ)', s: { regime: 'separacao_convencional', filhos: 4, origemFilhos: 'hibrido' }, e: { reserva: false, conjShare: 0.2 }, msgs: ['m-hib'] },
      { n: 'Dois pais: cônjuge 1/3', s: { filhos: 0, pais: 2 }, e: { classe: 'ascendentes', concAsc: true }, shares: { conj: 1 / 3, asc1: 1 / 3, asc2: 1 / 3 } },
      { n: 'Um só ascendente: cônjuge 1/2', s: { filhos: 0, pais: 1 }, shares: { conj: 0.5, asc1: 0.5 } },
      { n: 'Avós: metade por linha, cônjuge 1/2', s: { filhos: 0, pais: 0, avosPat: 2, avosMat: 1 }, shares: { conj: 0.5, ap1: 0.125, ap2: 0.125, am1: 0.25 } },
      { n: 'Cônjuge herda sozinho', s: { filhos: 0 }, e: { classe: 'conjuge' }, shares: { conj: 1 } },
      { n: 'Irmãos: bilateral dobra o unilateral', s: { vinculo: 'solteiro', filhos: 0, irmaosG: 1, irmaosU: 1 }, e: { classe: 'colaterais' }, shares: { ig1: 2 / 3, iu1: 1 / 3 } },
      { n: 'Sem herdeiros: vacante', s: { vinculo: 'solteiro', filhos: 0 }, e: { classe: 'vacante' }, shares: { pub: 1 }, msgs: ['m-vac'] },
      { n: 'Separação de fato afasta o cônjuge', s: { filhos: 2, separadoFato2: true, semCulpa: false }, e: { conjDireito: false, concDesc: false }, shares: { f1: 0.5, f2: 0.5 } },
      { n: 'Exceção do art. 1.830 mantém o cônjuge', s: { regime: 'separacao_convencional', filhos: 2, separadoFato2: true, semCulpa: true }, e: { conjDireito: true, concDesc: true }, msgs: ['m-sepfato-exc'] },
      { n: 'Companheiro equiparado (Tema 809)', s: { vinculo: 'companheiro', regime: 'comunhao_parcial', filhos: 1, pctPart: 100 }, e: { conjShare: 0.5 }, msgs: ['m-comp'] },
      { n: 'Participação final: indeterminado', s: { regime: 'participacao_final', filhos: 2 }, e: { indet: true }, msgs: ['m-pf'] },
      { n: 'Sem filhos vivos: netos do mesmo grau herdam por cabeça mesmo cadastrados por ramo',
        s: { vinculo: 'solteiro', filhos: 0, premortos: 2, netosPorPremorto: 2 },
        shares: { n1: 0.25, n2: 0.25, n3: 0.25, n4: 0.25 }, msgs: ['m-netos'], nomsgs: ['m-repr'] },
      { n: 'Só netos do mesmo grau cadastrados por ramo concorrem por cabeça com o cônjuge',
        s: { regime: 'separacao_convencional', filhos: 0, premortos: 1, netosPorPremorto: 2 },
        e: { indet: false }, shares: { conj: 1/3, n1: 1/3, n2: 1/3 }, msgs: ['m-netos', 'm-quota'], nomsgs: ['m-reprc'] },
      { n: 'Representação: netos dividem o quinhão do premorto', s: { vinculo: 'solteiro', filhos: 1, premortos: 1, netosPorPremorto: 2 }, shares: { f1: 0.5, p1n1: 0.25, p1n2: 0.25 }, msgs: ['m-repr'] },
      { n: 'Maior de 70 que afasta a separação obrigatória concorre', s: { regime: 'separacao_obrigatoria', causaObrig: 'maior70', afastadaVontade: true, filhos: 2, origemFilhos: 'exclusivos' }, e: { regimeEf: 'separacao_convencional', concDesc: true }, msgs: ['m-t1236'] },
      { n: 'Netos por cabeça sem filhos vivos', s: { vinculo: 'solteiro', filhos: 0, netos: 3 }, shares: { n1: 1 / 3, n2: 1 / 3, n3: 1 / 3 }, msgs: ['m-netos'] }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
