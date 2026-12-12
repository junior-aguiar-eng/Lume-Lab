/* Calculadoras de sucessão (v0.2.13): legítima, situação dos herdeiros na partilha e prazos sucessórios.
   Funções puras, sem DOM, testadas em js/tests/unit.js. Valores em centavos (inteiros); datas ISO AAAA-MM-DD.
   Cada resultado traz `fund`: lista de fundamentos { etapa, kind, normas[], texto } que a interface exibe.
   kind segue L.ui.KIND: lei | excecao | juris | doutrina | controversia | simpl. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util;
  var S = L.suc = {};

  function E(msg) { var e = new Error(msg); e.name = 'EntradaSucessao'; return e; }
  function inteiro(v, nome, min) {
    if (typeof v !== 'number' || !isFinite(v) || Math.round(v) !== v) throw E(nome + ': valor inválido.');
    if (v < (min === undefined ? 0 : min)) throw E(nome + ': valor negativo não é admitido.');
    if (!Number.isSafeInteger(v) || v > 1e14) throw E(nome + ': valor acima do limite de cálculo.');
    return v;
  }
  /* Rateio por maior resto. Pesos inteiros e produtos exatos, com desempate pela ordem. */
  function ratear(total, pesos) {
    var soma = pesos.reduce(function (a, p) { return a + BigInt(p); }, 0n);
    if (!soma) return pesos.map(function () { return 0; });
    var partes = pesos.map(function (p, i) {
      var produto = BigInt(total) * BigInt(p);
      return { i: i, v: Number(produto / soma), r: produto % soma };
    });
    var sobra = total - partes.reduce(function (a, p) { return a + p.v; }, 0);
    partes.slice().sort(function (a, b) { return a.r === b.r ? a.i - b.i : a.r > b.r ? -1 : 1; }).slice(0, sobra).forEach(function (p) { p.v++; });
    return partes.map(function (p) { return p.v; });
  }
  S.ratear = ratear;
  function pesosNecessarios(herdeiros) {
    // As frações de cada classe retornadas por fracoesNecessarios têm o maior denominador como múltiplo comum.
    var denominador = Math.max.apply(null, herdeiros.map(function (h) { return h.den; }));
    return herdeiros.map(function (h) { return h.num * (denominador / h.den); });
  }
  function F(etapa, kind, normas, texto) { return { etapa: etapa, kind: kind, normas: normas || [], texto: texto }; }

  /* ================================================================
     1. HERDEIROS NECESSÁRIOS E SUAS FRAÇÕES NA LEGÍTIMA
     ================================================================ */
  /* cfg: { classe: 'descendentes'|'desc_conjuge'|'ascendentes'|'asc_conjuge'|'conjuge'|'nenhum',
            nDesc, conjugeAscendente (bool, p/ piso de 1/4), ascendentes: 'ambos_pais'|'um_pai'|'grau2' } */
  S.fracoesNecessarios = function (cfg) {
    var c = cfg.classe, out = [], fund = [], n = cfg.nDesc;
    if (c === 'descendentes' || c === 'desc_conjuge') {
      if (!(n >= 1 && n <= 20 && Math.round(n) === n)) throw E('Número de descendentes: informe de 1 a 20.');
    }
    if (c === 'descendentes') {
      for (var i = 0; i < n; i++) out.push({ id: 'd' + (i + 1), nome: 'Descendente ' + (i + 1), tipo: 'desc', num: 1, den: n });
      fund.push(F('Divisão da legítima', 'lei', ['cc1835', 'cc1846'], 'Os filhos sucedem por cabeça. A legítima se divide em partes iguais entre os descendentes do mesmo grau.'));
    } else if (c === 'desc_conjuge') {
      var piso = !!cfg.conjugeAscendente && n >= 4;
      /* cônjuge: 1/(n+1), ou 1/4 se ascendente de todos e n ≥ 4; descendentes dividem o resto por igual */
      var cNum = 1, cDen = piso ? 4 : n + 1;
      out.push({ id: 'c', nome: 'Cônjuge', tipo: 'conj', num: cNum, den: cDen });
      for (var j = 0; j < n; j++) out.push({ id: 'd' + (j + 1), nome: 'Descendente ' + (j + 1), tipo: 'desc', num: cDen - cNum, den: cDen * n });
      fund.push(F('Quota do cônjuge', 'lei', ['cc1829', 'cc1832'], piso ? 'Com quatro ou mais descendentes de quem o cônjuge é ascendente, a quota dele não pode ser inferior a um quarto.' :
        'O cônjuge recebe quinhão igual ao de cada descendente que sucede por cabeça' + (cfg.conjugeAscendente ? ' (com menos de quatro descendentes, o piso de um quarto não atua).' : ', sem o piso de um quarto, porque não é ascendente de todos.')));
      fund.push(F('Base da concorrência', 'simpl', ['cc1829', 'stj-resp1368123'], 'Esta calculadora aplica a fração do cônjuge sobre toda a legítima. Na comunhão parcial, a concorrência alcança só os bens particulares (STJ, REsp 1.368.123), e o regime pode excluí-la; para a divisão bem a bem, use a calculadora de partilha.'));
    } else if (c === 'ascendentes' || c === 'asc_conjuge') {
      var a = cfg.ascendentes, conj = c === 'asc_conjuge';
      if (a === 'ambos_pais') {
        if (conj) out.push({ id: 'c', nome: 'Cônjuge', tipo: 'conj', num: 1, den: 3 });
        out.push({ id: 'a1', nome: 'Pai ou mãe 1', tipo: 'asc', num: 1, den: conj ? 3 : 2 }, { id: 'a2', nome: 'Pai ou mãe 2', tipo: 'asc', num: 1, den: conj ? 3 : 2 });
      } else if (a === 'um_pai' || a === 'grau2') {
        if (conj) out.push({ id: 'c', nome: 'Cônjuge', tipo: 'conj', num: 1, den: 2 });
        out.push({ id: 'a1', nome: a === 'um_pai' ? 'Pai ou mãe' : 'Ascendentes de 2º grau ou mais (em conjunto)', tipo: 'asc', num: 1, den: conj ? 2 : 1 });
      } else throw E('Ascendentes: escolha quem sobreviveu.');
      fund.push(F('Ascendentes', 'lei', conj ? ['cc1836', 'cc1837'] : ['cc1836'], conj ? (a === 'ambos_pais' ? 'Concorrendo com pai e mãe, o cônjuge tem um terço; cada genitor, outro terço.' : 'Concorrendo com um só ascendente de 1º grau, ou com ascendentes de grau maior, o cônjuge tem metade.') :
        'Sem descendentes, herdam os ascendentes; o grau mais próximo exclui o mais remoto.' + (a === 'grau2' ? ' Entre ascendentes de grau maior, metade vai à linha paterna e metade à materna; aqui aparecem em conjunto.' : '')));
    } else if (c === 'conjuge') {
      out.push({ id: 'c', nome: 'Cônjuge', tipo: 'conj', num: 1, den: 1 });
      fund.push(F('Cônjuge sozinho', 'lei', ['cc1838'], 'Sem descendentes nem ascendentes, a herança cabe por inteiro ao cônjuge sobrevivente.'));
    } else if (c !== 'nenhum') throw E('Escolha os herdeiros necessários.');
    return { herdeiros: out, fund: fund };
  };

  /* Antinomia entre CC 2.004 (valor do ato) e CPC 639, parágrafo único (valor na abertura), resolvida pelo STJ pelo critério
     temporal (lei vigente na abertura da sucessão): REsp 2.057.707 (4ª Turma, 2024) e REsp 2.189.038 (3ª Turma, 2025). */
  var CC2002 = '2003-01-11', CPC2015 = '2016-03-18';
  S.criterioColacao = function (abertura) {
    if (abertura < CC2002) return { id: 'cpc73', texto: 'Sucessão aberta antes do Código Civil de 2002: vale o CPC/1973 (art. 1.014, parágrafo único), e a doação entra pelo valor do bem ao tempo do óbito.' };
    if (abertura < CPC2015) return { id: 'cc2004', texto: 'Sucessão aberta sob o Código Civil de 2002 e antes do CPC/2015: vale o art. 2.004 do CC, e a doação entra pelo valor atribuído no ato de liberalidade, corrigido monetariamente até a abertura da sucessão.' };
    return { id: 'cpc639', texto: 'Sucessão aberta na vigência do CPC/2015: vale o art. 639, parágrafo único, e a doação entra pelo valor do bem ao tempo da abertura da sucessão. Se o donatário já alienou o bem, entra o valor da alienação corrigido até a abertura (Enunciado 644 do CJF, adotado pelo STJ).' };
  };
  S.valorColacao = function (regime, r) {
    if (regime.id === 'cc2004') return r.valorAtoCorrigido !== null ? { valor: r.valorAtoCorrigido, criterio: 'valor do ato corrigido' } : { valor: r.valorAto, criterio: 'valor do ato, sem correção informada' };
    if (regime.id === 'cpc73') return r.valorAbertura !== null ? { valor: r.valorAbertura, criterio: 'valor ao tempo do óbito' } : { falta: 'informe o valor do bem na abertura da sucessão.' };
    if (r.alienado) return r.valorAlienacaoCorrigido !== null ? { valor: r.valorAlienacaoCorrigido, criterio: 'valor da alienação corrigido' } : { falta: 'informe o valor da alienação corrigido até a abertura.' };
    return r.valorAbertura !== null ? { valor: r.valorAbertura, criterio: 'valor na abertura da sucessão' } : { falta: 'informe o valor do bem na abertura da sucessão.' };
  };

  /* ================================================================
     2. LEGÍTIMA, COLAÇÃO, DOAÇÕES E REDUÇÃO DAS DISPOSIÇÕES
     ================================================================
     inp: {
       herdeiros: cfg de fracoesNecessarios,
       bens, dividas, funeral,                         (centavos)
       abertura: data da abertura da sucessão (define o critério de valor da colação, segundo o STJ),
       doacoes: [{ id, donatario: <id de herdeiro> | 'terceiro' | 'neto_nao_herdeiro', descricao,
                   valorAto (nominal, na data da doação), valorAtoCorrigido (corrigido até a abertura),
                   valorAbertura (valor do bem na abertura), alienado (bool), valorAlienacaoCorrigido,
                   dispensa (bool), natureza: 'comum'|'ordinaria'|'remuneratoria',
                   ambosConjuges (bool), data (ISO), patrimonioNaData, haviaNecessario (bool) }],
       instituidos: [{ id, nome, pct (0–100 da herança líquida), preferencia (bool) }],
       legados:     [{ id, nome, valor, preferencia (bool) }]
     } */
  S.legitima = function (inp) {
    var fund = [], avisos = [];
    var bens = inteiro(inp.bens, 'Bens existentes'), dividas = inteiro(inp.dividas || 0, 'Dívidas'), funeral = inteiro(inp.funeral || 0, 'Despesas do funeral');
    var hs = S.fracoesNecessarios(inp.herdeiros), H = hs.herdeiros, temNec = H.length > 0;
    fund = fund.concat(hs.fund);
    var liqBruto = bens - dividas - funeral, insolvente = liqBruto < 0, liq = Math.max(0, liqBruto);
    fund.push(F('Base de cálculo', 'lei', ['cc1847'], 'Parte-se dos bens existentes na abertura da sucessão, abatem-se as dívidas e as despesas do funeral e, em seguida, soma-se o valor dos bens sujeitos a colação.'));
    if (insolvente) {
      fund.push(F('Herança insuficiente', 'lei', ['cc1792'], 'As dívidas superam os bens. O herdeiro não responde além das forças da herança; nada resta para legítima existente nem para disposições de última vontade.'));
    }
    /* --- doações: classificação --- */
    if (!U.isDate(inp.abertura)) throw E('Informe a data da abertura da sucessão.');
    var regimeColacao = S.criterioColacao(inp.abertura);
    var porHerdeiro = {}; H.forEach(function (h) { porHerdeiro[h.id] = 0; });
    var ids = {}; H.forEach(function (h) { ids[h.id] = h; });
    var colacionaveis = [], imputadasDisp = [], foraColacao = [];
    (inp.doacoes || []).forEach(function (d, k) {
      var nome = 'Doação ' + (k + 1) + (d.descricao ? ' (' + d.descricao + ')' : '');
      function opc(v, rot) { return v === undefined || v === null || v === '' ? null : inteiro(v, nome + ', ' + rot); }
      var vAto = inteiro(d.valorAto, nome + ', valor no ato'), vCor = opc(d.valorAtoCorrigido, 'valor corrigido'), vAb = opc(d.valorAbertura, 'valor na abertura'), vAl = opc(d.valorAlienacaoCorrigido, 'valor da alienação');
      if (d.data && !U.isDate(d.data)) throw E(nome + ': data da doação inválida.');
      if (d.data && d.data > inp.abertura) throw E(nome + ': a doação é posterior à abertura da sucessão.');
      var fator = d.ambosConjuges ? 2 : 1, metade = function (v) { return v === null ? null : Math.floor(v / fator); };
      var reg = { k: k, nome: nome, donatario: d.donatario, data: d.data || null, dispensa: !!d.dispensa, alienado: !!d.alienado,
        valorAto: metade(vAto), valorAtoCorrigido: metade(vCor), valorAbertura: metade(vAb), valorAlienacaoCorrigido: metade(vAl), patrimonioNaData: d.patrimonioNaData, haviaNecessario: d.haviaNecessario !== false };
      if (!Object.hasOwn(ids, d.donatario) && d.donatario !== 'terceiro' && d.donatario !== 'neto_nao_herdeiro') throw E(nome + ': selecione o donatário.');
      if (d.natureza === 'ordinaria' || d.natureza === 'remuneratoria') { reg.motivo = d.natureza; foraColacao.push(reg); return; }
      var h = ids[d.donatario];
      if (h && (h.tipo === 'desc' || h.tipo === 'conj') && !reg.dispensa) {
        var v = S.valorColacao(regimeColacao, reg);
        if (v.falta) throw E(nome + ': ' + v.falta);
        reg.valor = v.valor; reg.criterio = v.criterio; colacionaveis.push(reg); porHerdeiro[h.id] += reg.valor;
      } else {
        reg.motivoDisp = h ? (reg.dispensa ? 'dispensa' : 'ascendente') : d.donatario === 'neto_nao_herdeiro' ? 'neto' : 'terceiro';
        imputadasDisp.push(reg);
      }
    });
    if (colacionaveis.length) {
      fund.push(F('Colação', 'lei', ['cc544', 'cc2002', 'cc2003'], 'A doação de ascendente a descendente, ou de um cônjuge ao outro, adianta o que cabe por herança. O valor conferido entra na parte indisponível e não aumenta a disponível.'));
      fund.push(F('Valor da colação', 'juris', ['cc2004', 'cpc639', 'stj-resp2057707', 'stj-resp2189038', 'cjf-enun644'], regimeColacao.texto));
      if (H.some(function (h) { return h.tipo === 'conj'; }) && colacionaveis.some(function (r) { return ids[r.donatario] && ids[r.donatario].tipo === 'conj'; }))
        fund.push(F('Colação pelo cônjuge', 'controversia', ['cc544', 'cc2002', 'cc2003'], 'O art. 2.002 obriga os descendentes; o art. 2.003 e o art. 544 mencionam o cônjuge. A calculadora trata a doação ao cônjuge herdeiro como adiantamento, posição que não é pacífica.'));
    }
    if (foraColacao.length) fund.push(F('Fora da colação', 'excecao', ['cc2010', 'cc2011'], 'Gastos ordinários com o descendente menor (educação, sustento, tratamento, enxoval, despesas de casamento e de defesa em processo-crime) e doações remuneratórias de serviços não vêm à colação.'));
    if ((inp.doacoes || []).some(function (d) { return d.ambosConjuges; })) fund.push(F('Doação dos dois cônjuges', 'lei', ['cc2012'], 'Doação feita por ambos os cônjuges confere-se por metade no inventário de cada um.'));
    var colacao = colacionaveis.reduce(function (a, r) { return a + r.valor; }, 0);

    /* --- legítima e disponível --- */
    var dispMorte = temNec ? Math.floor(liq / 2) : liq;
    var legExistente = liq - dispMorte;                 /* metade dos bens existentes (centavo ímpar fica na legítima) */
    var legitima = temNec ? legExistente + colacao : 0;
    if (!temNec) fund.push(F('Sem herdeiros necessários', 'lei', ['cc1845', 'cc1850', 'cc1857'], 'Sem descendentes, ascendentes nem cônjuge, não há legítima: o testador pode dispor de todo o patrimônio, e os colaterais ficam excluídos se não forem contemplados.'));
    else fund.push(F('Legítima', 'lei', ['cc1845', 'cc1846', 'cc1857'], 'Metade dos bens da herança pertence aos herdeiros necessários e não pode ser incluída no testamento.'));

    /* --- doações imputadas à disponível: teste de inoficiosidade no momento da liberalidade --- */
    var reducaoDoacoes = [];
    if (imputadasDisp.length) {
      var porData = imputadasDisp.slice().sort(function (a, b) { return (a.data || '') < (b.data || '') ? -1 : (a.data || '') > (b.data || '') ? 1 : a.k - b.k; });
      porData.forEach(function (r) {
        r.excesso = 0;
        if (!r.haviaNecessario) { r.limite = null; return; }
        var pat = inteiro(r.patrimonioNaData, r.nome + ', patrimônio do doador na data');
        r.limite = Math.floor(pat / 2); r.excesso = Math.max(0, r.valorAto - r.limite);
        if (r.excesso) reducaoDoacoes.push({ nome: r.nome, donatario: r.donatario, excesso: r.excesso, data: r.data });
      });
      fund.push(F('Doação imputada à parte disponível', 'lei', imputadasDisp.some(function (r) { return r.motivoDisp === 'dispensa'; }) ? ['cc2005', 'cc2006', 'cc549', 'cc2007'] : ['cc549', 'cc2007'],
        'Doação com dispensa de colação, ou feita a quem não é herdeiro necessário, sai da parte disponível. O excesso é apurado pelo valor do bem e pelo patrimônio do doador no momento da liberalidade; o que passar da metade é inoficioso e volta ao monte.'));
      if (imputadasDisp.some(function (r) { return r.motivoDisp === 'neto'; })) fund.push(F('Descendente que não seria herdeiro', 'lei', ['cc2005'], 'Presume-se imputada na parte disponível a liberalidade feita a descendente que, ao tempo do ato, não seria chamado como herdeiro necessário (por exemplo, neto com o pai vivo).'));
      fund.push(F('Doações dispensadas e a parte disponível da morte', 'controversia', ['cc1847', 'cc2005'], 'O art. 1.847 soma à base só os bens sujeitos a colação. Por isso a calculadora não desconta da parte disponível da morte as doações já imputadas à disponível no passado. Há quem defenda a reunião de todas as liberalidades numa conta única.'));
      if (reducaoDoacoes.length > 1) fund.push(F('Ordem de redução das doações', 'lei', ['cc2007'], 'Sendo várias as doações a herdeiros necessários, a redução começa pela mais recente, até eliminar o excesso. Aqui, cada doação foi testada contra o patrimônio informado na sua data.'));
    }

    /* --- igualação das legítimas: quota de cada herdeiro, colação imputada, excesso sobre a quota --- */
    var linhas = H.map(function (h) { return { id: h.id, nome: h.nome, tipo: h.tipo, num: h.num, den: h.den, quotaLeg: 0, colacao: porHerdeiro[h.id] || 0, recebeLeg: 0, excessoSobreQuota: 0, testamento: 0, inoficioso: 0 }; });
    var pesos = temNec ? pesosNecessarios(H) : [];
    var quotas = ratear(legitima, pesos);
    var excessoTotal = 0;
    linhas.forEach(function (l, i) {
      l.quotaLeg = quotas[i] || 0;
      if (l.colacao > l.quotaLeg) { l.excessoSobreQuota = l.colacao - l.quotaLeg; excessoTotal += l.excessoSobreQuota; }
    });
    /* bens existentes da legítima pagam as diferenças de quem recebeu menos que a quota */
    var aPagar = linhas.map(function (l) { return Math.max(0, l.quotaLeg - l.colacao); });
    /* o que falta em bens existentes da legítima (= excesso de colação) sai da disponível; se esta não basta, a doação é inoficiosa */
    var dispDepoisExcesso = dispMorte - excessoTotal, inoficiosoColacao = Math.max(0, -dispDepoisExcesso);
    if (excessoTotal) {
      fund.push(F('Doação que supera a quota', 'lei', ['cc2003', 'cc2007'], 'Quem recebeu em vida mais que sua quota da legítima não devolve o que cabe na parte disponível: o excesso é imputado nela. Só o que passar da legítima mais a disponível é reduzido.'));
    }
    if (inoficiosoColacao) {
      /* reduz a partir da última doação colacionável (2.007, §4º) */
      var restante = inoficiosoColacao;
      var cols = colacionaveis.slice().sort(function (a, b) { return (b.data || '') < (a.data || '') ? -1 : (b.data || '') > (a.data || '') ? 1 : b.k - a.k; });
      cols.forEach(function (r) {
        var l = linhas.filter(function (x) { return x.id === r.donatario; })[0];
        if (!restante || !l || !l.excessoSobreQuota) return;
        var red = Math.min(restante, r.valor, l.excessoSobreQuota - l.inoficioso);
        if (red > 0) { l.inoficioso += red; restante -= red; reducaoDoacoes.push({ nome: r.nome, donatario: r.donatario, excesso: red, data: r.data, colacao: true }); }
      });
      fund.push(F('Redução da doação ao herdeiro', 'lei', ['cc2007', 'cpc640'], 'A parte da doação feita a herdeiro necessário que excede a legítima mais a disponível sujeita-se a redução, começando pela mais recente. O donatário escolhe, entre os bens doados, os que bastem para perfazer sua parte.'));
    }
    /* o que volta ao monte por inoficiosidade de doações imputadas à disponível engrossa os bens existentes */
    var voltaMonte = reducaoDoacoes.filter(function (r) { return !r.colacao; }).reduce(function (a, r) { return a + r.excesso; }, 0);
    var dispTestamento = Math.max(0, dispDepoisExcesso);
    linhas.forEach(function (l, i) { l.recebeLeg = aPagar[i]; });

    /* --- disposições testamentárias e redução (CC 1.967) --- */
    var disp = [], baseHeranca = liq;
    (inp.instituidos || []).forEach(function (x, k) {
      var pct = x.pct;
      var pontos = Math.round(pct * 100);
      if (typeof pct !== 'number' || !(pontos > 0 && pontos <= 10000) || pct !== pontos / 100) throw E('Herdeiro instituído ' + (k + 1) + ': informe de 0,01% a 100%, com até duas casas decimais.');
      disp.push({ grupo: 'quota', nome: x.nome || ('Herdeiro instituído ' + (k + 1)), pref: !!x.preferencia, valor: Number(BigInt(baseHeranca) * BigInt(pontos) / 10000n), pct: pct });
    });
    (inp.legados || []).forEach(function (x, k) { disp.push({ grupo: 'legado', nome: x.nome || ('Legado ' + (k + 1)), pref: !!x.preferencia, valor: inteiro(x.valor, 'Legado ' + (k + 1)) }); });
    var totalDisp = disp.reduce(function (a, d) { return a + d.valor; }, 0), excessoTest = Math.max(0, totalDisp - dispTestamento);
    disp.forEach(function (d) { d.reducao = 0; });
    if (excessoTest) {
      var falta = excessoTest;
      [[false, 'quota'], [false, 'legado'], [true, 'quota'], [true, 'legado']].forEach(function (ordem) {
        if (!falta) return;
        var grupo = disp.filter(function (d) { return d.pref === ordem[0] && d.grupo === ordem[1] && d.valor - d.reducao > 0; });
        var base = grupo.reduce(function (a, d) { return a + d.valor - d.reducao; }, 0);
        if (!base) return;
        var corte = Math.min(falta, base), partes = ratear(corte, grupo.map(function (d) { return d.valor - d.reducao; }));
        grupo.forEach(function (d, i) { d.reducao += partes[i]; }); falta -= corte;
      });
      fund.push(F('Redução das disposições testamentárias', 'lei', ['cc1967'], 'As disposições que passam da parte disponível são reduzidas: primeiro, proporcionalmente, as quotas dos herdeiros instituídos; se não bastar, os legados, na proporção do seu valor.' + (disp.some(function (d) { return d.pref; }) ? ' Os contemplados com preferência pelo testador só são atingidos depois dos demais.' : '')));
    }
    if (disp.length && !excessoTest && dispTestamento > totalDisp) fund.push(F('Sobra da parte disponível', 'lei', ['cc1966'], 'O que o testador não destinou da parte disponível pertence aos herdeiros legítimos.'));
    if (disp.length && temNec) fund.push(F('Herdeiro necessário contemplado', 'lei', ['cc1849'], 'O herdeiro necessário a quem o testador deixar a parte disponível, ou um legado, não perde o direito à legítima.'));
    var efetivoTest = disp.reduce(function (a, d) { return a + d.valor - d.reducao; }, 0);
    var sobraDisp = dispTestamento - efetivoTest;
    /* a sobra da disponível e o que voltou ao monte vão aos herdeiros legítimos (necessários, se houver) nas mesmas frações */
    var sobraLegitimos = sobraDisp + voltaMonte;
    if (temNec && sobraLegitimos) {
      var extra = ratear(sobraLegitimos, pesos);
      linhas.forEach(function (l, i) { l.sobra = extra[i]; });
    } else linhas.forEach(function (l) { l.sobra = 0; });
    if (voltaMonte) avisos.push('O excesso das doações inoficiosas (' + voltaMonte + ' centavos) volta ao monte e foi distribuído aos herdeiros legítimos.');

    /* --- conferência: os bens existentes, mais o que volta por redução, têm destino integral --- */
    var semDestino = !temNec ? sobraLegitimos : 0;   /* sem herdeiros necessários: vai aos legítimos não necessários */
    var entradas = liq + voltaMonte + inoficiosoColacao;
    var saidas = linhas.reduce(function (a, l) { return a + l.recebeLeg + l.sobra; }, 0) + efetivoTest + semDestino;
    return {
      insolvente: insolvente, liquido: liqBruto, liquidoUtil: liq, colacao: colacao, temNecessarios: temNec,
      legitima: legitima, legitimaExistente: legExistente, disponivelMorte: dispMorte, excessoImputado: excessoTotal,
      disponivelTestamento: dispTestamento, disposicoes: disp, totalDisposicoes: totalDisp, excessoTestamento: excessoTest, efetivoTestamento: efetivoTest,
      sobraDisponivel: sobraDisp, voltaMonte: voltaMonte, reducaoDoacoes: reducaoDoacoes, imputadasDisponivel: imputadasDisp, colacionaveis: colacionaveis, foraColacao: foraColacao,
      herdeiros: linhas, legitimosNaoNecessarios: semDestino, inoficiosoColacao: inoficiosoColacao, criterioColacao: regimeColacao, conferencia: { entradas: entradas, saidas: saidas }, fund: fund, avisos: avisos
    };
  };

  /* ================================================================
     3. SITUAÇÃO DOS FILHOS NA PARTILHA (renúncia, exclusão, pré-morte)
     ================================================================
     ramos: [{ nome, situacao: 'vivo'|'premorto'|'comoriente'|'indigno'|'deserdado'|'renunciante', comum (bool), netos: [nomes] }]
     Devolve { familia: [{ vivo, comuns, pessoas, origem }], modo, fund, semDescendentes, excluidos } no formato da calculadora de partilha. */
  /* Caso fechado. O acordo reparte o custo do legado proporcionalmente
     entre as duas massas. Só o saldo particular admite concorrência. */
  S.casoMare = function (cenario) {
    var comum = cenario === 'compra', renuncia = cenario === 'renuncia';
    var ramos = S.situacoes([
      { nome: 'Clara', comum: true, situacao: 'vivo' },
      { nome: 'Bento', comum: true, situacao: renuncia ? 'renunciante' : 'vivo', netos: ['Lia'] }
    ]);
    var n = ramos.familia.length, estudio = 30000000, conta = 60000000;
    var meacao = (conta + (comum ? estudio : 0)) / 2, particular = comum ? 0 : estudio;
    // A calculadora geral fornece o teto global. Os quinhões são apurados por massa abaixo.
    var teto = S.legitima({ abertura: '2025-03-12', bens: meacao + particular,
      herdeiros: { classe: particular ? 'desc_conjuge' : 'descendentes', nDesc: n, conjugeAscendente: true },
      legados: [{ nome: 'Associação Maré', valor: 24000000 }] });
    var pago = ratear(teto.efetivoTestamento, [meacao, particular]);
    var saldoC = meacao - pago[0], saldoP = particular - pago[1];
    var filhos = ratear(saldoC, Array(n).fill(1)), concorrentes = ratear(saldoP, Array(n + 1).fill(1));
    var valores = [concorrentes[0], filhos[0] + concorrentes[1], renuncia ? 0 : filhos[1] + concorrentes[2], teto.efetivoTestamento];
    return { comum: comum, renuncia: renuncia, n: n, meacao: meacao, particular: particular,
      heranca: teto.liquido, disponivel: teto.disponivelTestamento, corte: teto.excessoTestamento,
      pago: pago, saldoC: saldoC, saldoP: saldoP, valores: valores,
      soma: valores.reduce(function (a, b) { return a + b; }, 0) };
  };

  var REPRESENTAVEL = { premorto: 1, comoriente: 1, indigno: 1, deserdado: 1 };
  S.situacoes = function (ramos) {
    var fund = [], vivos = [], repr = [], renunc = [], semDesc = [];
    ramos.forEach(function (r) {
      if (r.situacao === 'vivo') vivos.push(r);
      else if (REPRESENTAVEL[r.situacao]) { if (r.netos && r.netos.length) repr.push(r); else semDesc.push(r); }
      else if (r.situacao === 'renunciante') renunc.push(r);
      else throw E('Situação desconhecida: ' + r.situacao);
    });
    var sit = {}; ramos.forEach(function (r) { sit[r.situacao] = 1; });
    if (sit.premorto) fund.push(F('Filho pré-morto', 'lei', ['cc1851', 'cc1852', 'cc1854', 'cc1855'], 'Os descendentes do filho que morreu antes sucedem por representação: recebem, divididos por igual, o que ele herdaria se vivo fosse.'));
    if (sit.comoriente) fund.push(F('Filho comoriente', 'controversia', ['cc8', 'cc1851'], 'Morrendo na mesma ocasião, sem prova de quem morreu antes, presumem-se mortos simultaneamente: o comoriente não herda do outro. A calculadora admite a representação pelos descendentes dele, como no pré-morto; o Código não trata da hipótese de forma expressa.'));
    if (sit.indigno) fund.push(F('Herdeiro excluído por indignidade', 'lei', ['cc1814', 'cc1815', 'cc1815a', 'cc1816'], 'Os efeitos da exclusão são pessoais: os descendentes do excluído sucedem como se ele tivesse morrido antes da abertura da sucessão. A exclusão depende de sentença, ou decorre do trânsito em julgado da condenação penal nos casos do art. 1.814. Se houve reabilitação expressa (art. 1.818), cadastre o filho como vivo.'));
    if (sit.deserdado) fund.push(F('Herdeiro deserdado', 'controversia', ['cc1961', 'cc1964', 'cc1965', 'cc1816'], 'A deserdação exige testamento com a causa declarada e prova dessa causa. O Código não diz se os descendentes do deserdado o representam; a calculadora aplica, por analogia, o art. 1.816 (efeitos pessoais), leitura que não é unânime.'));
    if (renunc.length) fund.push(F('Herdeiro renunciante', 'lei', ['cc1804', 'cc1806', 'cc1810', 'cc1811'], 'Na sucessão legítima, a parte do renunciante acresce à dos outros herdeiros da mesma classe, e ninguém o representa. A renúncia exige instrumento público ou termo judicial e faz a transmissão ter-se por não verificada.'));
    var familia = [], modo;
    if (vivos.length || repr.length) {
      vivos.forEach(function (r) { familia.push({ vivo: true, comuns: !!r.comum, pessoas: [r.nome], origem: 'vivo' }); });
      repr.forEach(function (r) { familia.push({ vivo: false, comuns: !!r.comum, pessoas: r.netos.map(function (n) { return n + ' (ramo de ' + r.nome + ')'; }), origem: r.situacao }); });
      modo = vivos.length ? (repr.length ? 'estirpe' : 'cabeca') : 'netos_cabeca';
      if (!vivos.length && repr.length) fund.push(F('Só netos chamados', 'lei', ['cc1835'], 'Sem filho que herde, os netos estão todos no mesmo grau e sucedem por cabeça.'));
      if (renunc.some(function (r) { return r.netos && r.netos.length; })) fund.push(F('Filhos do renunciante', 'lei', ['cc1811'], 'Como outros herdeiros da mesma classe aceitaram, os filhos do renunciante não herdam: não há representação de quem renuncia.'));
      if (renunc.length) fund.push(F('Renúncia e quota do cônjuge', 'controversia', ['cc1804', 'cc1810', 'cc1832'], 'A calculadora refaz a conta como se o renunciante não existisse (art. 1.804, parágrafo único), o que também recalcula a quota do cônjuge concorrente. Pela leitura literal do art. 1.810, a parte do renunciante acresceria só aos descendentes e a quota do cônjuge seria a calculada com ele.'));
    } else {
      var netosRen = [];
      renunc.forEach(function (r) { (r.netos || []).forEach(function (n) { netosRen.push({ nome: n + ' (filho de ' + r.nome + ')', comum: !!r.comum }); }); });
      if (netosRen.length) {
        netosRen.forEach(function (x) { familia.push({ vivo: false, comuns: x.comum, pessoas: [x.nome], origem: 'direito_proprio' }); });
        modo = 'netos_cabeca';
        fund.push(F('Todos os filhos renunciaram', 'lei', ['cc1811', 'cc1835'], 'Se o renunciante é o único da sua classe, ou se todos os outros também renunciaram, os filhos dele vêm à sucessão por direito próprio e por cabeça, e não por representação.'));
      } else {
        modo = 'sem_descendentes';
        fund.push(F('Nenhum descendente chamado', 'lei', ['cc1810', 'cc1829', 'cc1836', 'cc1838'], 'Sem descendente que aceite ou represente, a herança devolve-se à classe seguinte: ascendentes em concorrência com o cônjuge, depois o cônjuge sozinho e, por fim, os colaterais. Use o laboratório para ver a classe chamada.'));
      }
    }
    if (semDesc.length) fund.push(F('Ramo sem descendentes', 'lei', ['cc1851', 'cc1854'], 'Filho pré-morto, comoriente ou excluído sem descendentes não forma ramo: sua parte se reparte entre os demais chamados.'));
    return { familia: familia, modo: modo, fund: fund, semDescendentes: modo === 'sem_descendentes', ignorados: renunc.concat(semDesc).map(function (r) { return r.nome; }) };
  };

  // A vocação informa quantidades, sem nomes nem ramos de pré-mortos.
  S.irmaosDaVocacao = function (env) {
    if (!env || env.classe !== 'colaterais') return [];
    function grupo(n, bilateral) {
      return Array.from({ length: n }, function (_, i) {
        return { nome: 'Irmão(ã) ' + (bilateral ? 'bilateral ' : 'unilateral ') + (i + 1), bilateral: bilateral, filhos: null };
      });
    }
    return grupo(env.irmaosG, true).concat(grupo(env.irmaosU, false));
  };

  /* Irmãos vivos têm filhos: null. Ramos de irmãos pré-mortos têm uma lista
     de filhos aptos a suceder. tios, primos e outrosQuartoGrau são listas de nomes. */
  S.colaterais = function (inp) {
    var irmaos = inp.irmaos || [], tios = inp.tios || [], primos = inp.primos || [], outros = inp.outrosQuartoGrau || [];
    var total = inp.total == null ? null : inteiro(inp.total, 'Herança líquida');
    var vivos = [], ramos = [], excluidos = [], quotas = [], fund = [];
    function nomeValido(nome) {
      if (typeof nome !== 'string' || !nome.trim()) throw E('Identifique cada pessoa cadastrada.');
      return nome.trim();
    }
    function pessoas(nomes, vinculo) {
      return nomes.map(function (nome) { return { nome: nomeValido(nome), vinculo: vinculo }; });
    }
    tios = pessoas(tios, 'Tio(a)');
    var quarto = pessoas(primos, 'Primo(a)-irmão(ã)').concat(pessoas(outros, 'Outro colateral de 4º grau'));
    irmaos.forEach(function (i) {
      var nome = nomeValido(i.nome);
      if (typeof i.bilateral !== 'boolean') throw E(nome + ': informe se o parentesco é bilateral ou unilateral.');
      var ramo = { nome: nome, bilateral: i.bilateral };
      var tipo = i.bilateral ? 'bilateral' : 'unilateral';
      if (i.filhos === null) {
        ramo.pessoas = [{ nome: nome, vinculo: 'Irmão(ã) ' + tipo }];
        vivos.push(ramo);
      } else {
        if (!Array.isArray(i.filhos) || !i.filhos.length) throw E(nome + ': informe ao menos um filho apto a suceder neste ramo.');
        ramo.pessoas = pessoas(i.filhos, 'Sobrinho(a), filho(a) de ' + nome + ' (irmão ' + tipo + ')');
        ramos.push(ramo);
      }
    });
    function excluir(lista, motivo) {
      lista.forEach(function (p) { excluidos.push({ nome: p.nome, vinculo: p.vinculo, motivo: motivo }); });
    }
    function mdc(a, b) {
      while (b) { var resto = a % b; a = b; b = resto; }
      return a;
    }
    var modo, unidades, bases, cabeca = true;
    if (vivos.length) {
      modo = ramos.length ? 'representacao' : 'irmaos';
      unidades = vivos.concat(ramos);
      bases = ['cc1840', 'cc1841', 'cc1842'];
      cabeca = !ramos.length;
      if (ramos.length) fund.push(F('Representação na linha colateral', 'lei', ['cc1853', 'cc1854', 'cc1855'],
        'Com irmãos vivos, os filhos aptos de cada irmão pré-morto recebem juntos a quota que o pai ou a mãe teria se estivesse vivo. Dentro do ramo, dividem essa quota igualmente.'));
      excluir(tios.concat(quarto), 'Os irmãos têm preferência pelo grau, com a exceção da representação dos filhos de irmãos.');
    } else if (ramos.length) {
      modo = 'sobrinhos';
      bases = ['cc1843'];
      unidades = ramos.flatMap(function (r) {
        return r.pessoas.map(function (p) { return { nome: p.nome, bilateral: r.bilateral, pessoas: [p] }; });
      });
      fund.push(F('Sobrinhos por direito próprio', 'lei', bases,
        'Sem irmãos vivos, cada sobrinho é contado individualmente. O peso depende da bilateralidade do parentesco do pai ou da mãe com o falecido. Os sobrinhos têm preferência sobre os tios.'));
      excluir(tios.concat(quarto), 'Sem irmãos vivos, os filhos de irmãos têm preferência sobre os tios e os colaterais de 4º grau.');
    } else if (tios.length) {
      modo = 'tios';
      bases = ['cc1840', 'cc1843'];
      unidades = tios.map(function (p) { return { nome: p.nome, pessoas: [p] }; });
      excluir(quarto, 'Os tios são colaterais de 3º grau e têm preferência sobre os parentes de 4º grau.');
    } else if (quarto.length) {
      modo = 'quarto-grau';
      bases = ['cc1839', 'cc1840'];
      unidades = quarto.map(function (p) { return { nome: p.nome, pessoas: [p] }; });
    } else {
      return { modo: 'sem-colaterais', quotas: [], excluidos: [], total: total, fund: [
        F('Sem colateral chamado', 'lei', ['cc1839', 'cc1820', 'cc1844'],
          'Sem sucessores privados no cenário, a destinação dos bens depende do procedimento de herança jacente e dos marcos da vacância.')
      ] };
    }
    var misto = unidades.some(function (u) { return u.bilateral === true; }) && unidades.some(function (u) { return u.bilateral === false; });
    var pesos = unidades.map(function (u) { return u.bilateral ? 2 : 1; });
    var divisor = pesos.reduce(function (s, peso) { return s + peso; }, 0);
    var dois = pesos.filter(function (peso) { return peso === 2; }).length;
    var um = unidades.length - dois;
    var soma = misto ? dois + ' × 2 + ' + um + ' × 1 = ' + divisor : unidades.length + ' × ' + pesos[0] + ' = ' + divisor;
    fund.push(F('Divisor da herança', 'lei', bases,
      (cabeca ? 'Cada pessoa chamada conta individualmente. ' : 'Cada irmão vivo e cada ramo representado conta como uma unidade. ') +
      (misto ? 'Havendo parentesco bilateral e unilateral, o peso é 2 para o bilateral e 1 para o unilateral. ' : 'Todas as unidades têm o mesmo peso (' + pesos[0] + '), por isso recebem partes iguais. ') +
      'Soma dos pesos: ' + soma + '.'));
    unidades.forEach(function (u, i) {
      var peso = pesos[i], tamanho = u.pessoas.length, denominador = divisor * tamanho, comum = mdc(peso, denominador);
      var num = peso / comum, den = denominador / comum;
      u.pessoas.forEach(function (p) {
        var conta = peso + '/' + divisor;
        if (ramos.includes(u)) conta += ' ÷ ' + tamanho + ' no ramo de ' + u.nome;
        quotas.push({ nome: p.nome, vinculo: p.vinculo, titulo: ramos.includes(u) ? 'Por representação' : 'Por direito próprio', num: num, den: den, conta: conta, valor: null });
      });
    });
    if (total !== null) {
      var mmc = quotas.reduce(function (s, q) { var d = BigInt(q.den); return (s / mdc(s, d)) * d; }, 1n);
      var valores = ratear(total, quotas.map(function (q) { return BigInt(q.num) * (mmc / BigInt(q.den)); }));
      quotas.forEach(function (q, i) { q.valor = valores[i]; });
    }
    return { modo: modo, quotas: quotas, excluidos: excluidos, total: total, somaPesos: soma, fund: fund };
  };

  /* ================================================================
     4. PRAZOS SUCESSÓRIOS
     ================================================================ */
  var RJET_INI = '2020-06-12', RJET_FIM = '2020-10-30';     /* Lei 14.010/2020, art. 3º: vigência na publicação (DOU 12/6/2020) até 30/10/2020 */
  /* Soma ao termo final os dias de suspensão do RJET que caem dentro do curso do prazo. */
  function rjet(inicio, fimSemSuspensao) {
    if (fimSemSuspensao < RJET_INI || inicio > RJET_FIM) return { fim: fimSemSuspensao, dias: 0 };
    var dias = inicio >= RJET_INI ? U.diffDays(inicio, RJET_FIM) : U.diffDays(RJET_INI, RJET_FIM) + 1;
    return { fim: U.addDays(fimSemSuspensao, dias), dias: dias };
  }
  S.rjet = rjet;
  /* Não corre prescrição nem decadência contra o absolutamente incapaz (CC 198, I, e 208): o termo inicial passa ao 16º aniversário. */
  function inicioIncapaz(inicio, nascimento) {
    if (!nascimento) return { inicio: inicio, adiado: false };
    var dezesseis = U.addTerm(nascimento, { y: 16 });
    return dezesseis > inicio ? { inicio: dezesseis, adiado: true } : { inicio: inicio, adiado: false };
  }
  function termo(inicio, t) { /* CC 132: exclui o dia do começo; meses e anos vencem no dia de igual número */
    if (t.d) return U.addDays(inicio, t.d);
    return U.addTerm(inicio, { y: t.y || 0, m: t.m || 0 });
  }
  function rotuloTermo(t) { return t.d ? t.d + ' dias' : t.m ? t.m + (t.m === 1 ? ' mês' : ' meses') : t.y + (t.y === 1 ? ' ano' : ' anos'); }

  /* Catálogo. dado: campo de data que serve de termo inicial; natureza: prescricao | decadencia | processual | marco.
     rjet: true aplica o art. 3º da Lei 14.010/2020; incapaz: true aplica CC 198, I/208 quando informado o nascimento do titular. */
  S.CATALOGO = [
    { id: 'inventario-abertura', grupo: 'Inventário', nome: 'Instaurar o inventário', dado: 'obito', t: { m: 2 }, natureza: 'processual', normas: ['cpc611', 'cpc615', 'cc1796', 'stf-sum542'],
      texto: 'O CPC manda instaurar o inventário em dois meses da abertura da sucessão; o juiz pode prorrogar. O art. 1.796 do CC, anterior, fala em trinta dias, e prevalece o prazo da lei processual posterior. O atraso não impede o inventário, mas a lei estadual pode impor multa no imposto de transmissão (Súmula 542 do STF).' },
    { id: 'inventario-fim', grupo: 'Inventário', nome: 'Ultimar o inventário', dado: 'obito', t: { m: 14 }, rotulo: '12 meses após os 2 de instauração', natureza: 'processual', normas: ['cpc611'],
      texto: 'O inventário deve terminar nos doze meses seguintes aos dois meses de instauração, prorrogáveis pelo juiz. A data é uma referência de impulso, sem perda de direito.' },
    { id: 'interpelacao', grupo: 'Aceitação e renúncia', nome: 'Pedir ao juiz que o herdeiro declare se aceita', dado: 'obito', t: { d: 20 }, natureza: 'marco', normas: ['cc1807'],
      texto: 'Vinte dias depois de aberta a sucessão, o interessado pode pedir ao juiz prazo de até trinta dias para o herdeiro se pronunciar, sob pena de a herança ser havida por aceita. A data é a partir de quando o pedido cabe, não um vencimento.' },
    { id: 'credores-renunciante', grupo: 'Aceitação e renúncia', nome: 'Credores do renunciante aceitarem em nome dele', dado: 'cienciaRenuncia', t: { d: 30 }, natureza: 'decadencia', normas: ['cc1813'], rjet: true,
      texto: 'Se a renúncia prejudica os credores do herdeiro, eles podem, com autorização judicial, aceitar a herança em nome dele. A habilitação deve ser feita nos trinta dias seguintes ao conhecimento do fato.' },
    { id: 'preferencia', grupo: 'Cessão de quota', nome: 'Coerdeiro exercer a preferência', dado: 'cessao', t: { d: 180 }, natureza: 'decadencia', normas: ['cc1795'], rjet: true,
      texto: 'O coerdeiro que não soube da cessão da quota a estranho pode, depositando o preço, havê-la para si até cento e oitenta dias após a transmissão.' },
    { id: 'indignidade', grupo: 'Exclusão', nome: 'Pedir a exclusão por indignidade', dado: 'obito', t: { y: 4 }, natureza: 'decadencia', normas: ['cc1815', 'cc1815a'], rjet: true, incapaz: true,
      texto: 'O direito de demandar a exclusão do herdeiro ou legatário extingue-se em quatro anos da abertura da sucessão. Nos casos do art. 1.814, o trânsito em julgado da condenação penal já exclui o indigno, sem essa ação (art. 1.815-A).' },
    { id: 'deserdacao', grupo: 'Exclusão', nome: 'Provar a causa da deserdação', dado: 'aberturaTestamento', t: { y: 4 }, natureza: 'decadencia', normas: ['cc1964', 'cc1965'], rjet: true, incapaz: true,
      texto: 'O herdeiro instituído, ou quem aproveita a deserdação, deve provar a causa declarada pelo testador. O direito extingue-se em quatro anos da abertura do testamento.' },
    { id: 'testamento-validade', grupo: 'Testamento', nome: 'Impugnar a validade do testamento', dado: 'registroTestamento', t: { y: 5 }, natureza: 'decadencia', normas: ['cc1859'], rjet: true, incapaz: true,
      texto: 'O direito de impugnar a validade do testamento extingue-se em cinco anos, contados do registro do testamento.' },
    { id: 'testamento-vicio', grupo: 'Testamento', nome: 'Anular disposição por erro, dolo ou coação', dado: 'cienciaVicio', t: { y: 4 }, natureza: 'decadencia', normas: ['cc1909'], rjet: true, incapaz: true,
      texto: 'As disposições testamentárias com erro, dolo ou coação são anuláveis em quatro anos, contados de quando o interessado teve conhecimento do vício.' },
    { id: 'prole-eventual', grupo: 'Testamento', nome: 'Concepção do herdeiro esperado (prole eventual)', dado: 'obito', t: { y: 2 }, natureza: 'marco', normas: ['cc1800'],
      texto: 'Se, dois anos após a abertura da sucessão, não for concebido o filho esperado de pessoa indicada pelo testador, os bens reservados cabem aos herdeiros legítimos, salvo disposição em contrário.' },
    { id: 'partilha-coacao', grupo: 'Partilha', nome: 'Anular partilha amigável por coação', dado: 'cessacaoCoacao', t: { y: 1 }, natureza: 'decadencia', normas: ['cpc657', 'cc2027'], rjet: true,
      texto: 'A partilha amigável pode ser anulada por coação no prazo de um ano, contado do dia em que a coação cessou.' },
    { id: 'partilha-erro', grupo: 'Partilha', nome: 'Anular partilha amigável por erro ou dolo', dado: 'partilhaAmigavel', t: { y: 1 }, natureza: 'decadencia', normas: ['cpc657', 'cc2027'], rjet: true,
      texto: 'Por erro essencial ou dolo, o prazo de um ano conta do dia em que se realizou o ato de partilha.' },
    { id: 'partilha-incapaz', grupo: 'Partilha', nome: 'Anular partilha amigável com intervenção de incapaz', dado: 'cessacaoIncapacidade', t: { y: 1 }, natureza: 'decadencia', normas: ['cpc657'], rjet: true,
      texto: 'Quanto ao incapaz, o prazo de um ano conta do dia em que cessar a incapacidade.' },
    { id: 'partilha-rescisoria', grupo: 'Partilha', nome: 'Rescindir a partilha julgada por sentença', dado: 'transitoPartilha', t: { y: 2 }, natureza: 'decadencia', normas: ['cpc658', 'cpc975'],
      texto: 'A partilha julgada por sentença é rescindível pelos vícios do art. 657, por preterição de formalidades ou se preteriu herdeiro ou incluiu quem não o seja. O prazo da rescisória é de dois anos do trânsito em julgado da última decisão.' },
    { id: 'peticao-heranca', kind: 'juris', cc1916: 20, grupo: 'Herdeiro preterido', nome: 'Petição de herança', dado: 'obito', t: { y: 10 }, natureza: 'prescricao', normas: ['cc1824', 'cc205', 'stj-t1200', 'stf-sum149'], rjet: true, incapaz: true,
      texto: 'A pretensão prescreve em dez anos (art. 205). Pelo Tema 1.200 do STJ, o prazo conta da abertura da sucessão, e a ação de reconhecimento de filiação não o impede, suspende nem interrompe. A investigação de paternidade é imprescritível; a petição de herança, não (Súmula 149 do STF).' },
    { id: 'sonegados', kind: 'juris', cc1916: 20, grupo: 'Herdeiro preterido', nome: 'Ação de sonegados', dado: 'encerramentoInventario', t: { y: 10 }, natureza: 'prescricao', normas: ['cc1992', 'cc1994', 'cc1996', 'cc205', 'stj-resp1196946', 'stj-resp1698732'], rjet: true, incapaz: true,
      texto: 'A pena de sonegados exige ação dos herdeiros ou credores. Para o STJ, a prescrição é de dez anos e, em regra, conta do encerramento do inventário, porque até lá podem vir novas declarações. Se a ocultação impediu os herdeiros de conhecer o bem, o prazo conta da ciência inequívoca da lesão.' },
    { id: 'inoficiosa', kind: 'juris', cc1916: 20, grupo: 'Doações', nome: 'Redução de doação inoficiosa', dado: 'registroDoacao', t: { y: 10 }, natureza: 'prescricao', normas: ['cc549', 'cc2007', 'cc205', 'stj-resp1933685'], rjet: true, incapaz: true,
      texto: 'Para o STJ, a pretensão contra a doação inoficiosa prescreve em dez anos sob o CC/2002 (vinte sob o CC/1916) e conta do registro do ato. Se o prejudicado teve ciência inequívoca antes, por exemplo porque participou da escritura, conta dessa ciência.' },
    { id: 'jacente-vacancia', grupo: 'Herança jacente', nome: 'Declaração de vacância', dado: 'primeiroEdital', t: { y: 1 }, natureza: 'marco', normas: ['cc1820'],
      texto: 'Decorrido um ano da primeira publicação do edital sem herdeiro habilitado ou habilitação pendente, a herança é declarada vacante. Os colaterais que não se habilitarem até a vacância ficam excluídos (art. 1.822, parágrafo único).' },
    { id: 'jacente-municipio', grupo: 'Herança jacente', nome: 'Bens vacantes passam ao Município ou ao DF', dado: 'obito', t: { y: 5 }, natureza: 'marco', normas: ['cc1822'],
      texto: 'Decorridos cinco anos da abertura da sucessão, os bens arrecadados passam ao domínio do Município ou do Distrito Federal (ou da União, em território federal). Até lá, herdeiros podem se habilitar.' },
    { id: 'tutela-inventario', grupo: 'Inventário', nome: 'Propor a ação nas vias ordinárias (reserva de quinhão)', dado: 'intimacaoReserva', t: { d: 30 }, natureza: 'processual', normas: ['cpc668', 'cpc628', 'cpc219', 'cpc220'],
      texto: 'Se o juiz do inventário remeter a questão às vias ordinárias e reservar bens, a medida perde eficácia se a ação não for proposta em trinta dias da intimação do impugnante, do herdeiro excluído ou do credor não admitido.' }
  ];

  /* inp: { datas: {obito, aberturaTestamento, ...}, nascimentoTitular (opcional), referencia (data de hoje), rjet (bool, padrão true) } */
  S.prazos = function (inp) {
    var datas = inp.datas || {}, ref = inp.referencia, usarRjet = inp.rjet !== false, out = [], fund = [];
    if (!U.isDate(ref)) throw E('Data de referência inválida.');
    Object.keys(datas).forEach(function (k) { if (datas[k] && !U.isDate(datas[k])) throw E('Data inválida em ' + k + '.'); });
    if (datas.obito && datas.obito > ref) throw E('A abertura da sucessão é posterior à data de referência.');
    if (inp.nascimentoTitular && (!U.isDate(inp.nascimentoTitular) || inp.nascimentoTitular > ref)) throw E('Informe uma data de nascimento válida e anterior ou igual à referência.');
    S.CATALOGO.forEach(function (c) {
      var ini = datas[c.dado];
      if (!ini) { out.push({ id: c.id, cat: c, falta: c.dado }); return; }
      if (ini > ref) { out.push({ id: c.id, cat: c, inicio: ini, estado: 'nao-iniciado', notas: ['O fato inicial é posterior à data de referência.'] }); return; }
      var notas = [], inicio = ini;
      if (datas.obito && ini < datas.obito && c.dado !== 'registroDoacao') notas.push('A data informada é anterior à abertura da sucessão; confira.');
      if (c.incapaz && inp.nascimentoTitular) {
        var ic = inicioIncapaz(ini, inp.nascimentoTitular);
        if (ic.adiado) { inicio = ic.inicio; notas.push('O titular era absolutamente incapaz: o prazo só começa a correr aos dezesseis anos (' + U.fmtDate(inicio) + ').'); }
      }
      var fim = termo(inicio, c.t), dias = 0;
      if (c.cc1916 && inicio < CC2002) {
        /* CC 2.028: prazo reduzido pelo CC/2002 — vale o da lei anterior se, em 11/1/2003, já havia passado mais da metade dele;
           senão, o novo prazo corre por inteiro a partir da vigência do CC/2002. */
        var meio = U.addTerm(inicio, { y: c.cc1916 / 2 });
        if (meio < CC2002) { fim = U.addTerm(inicio, { y: c.cc1916 }); notas.push('Termo inicial anterior ao CC/2002 e mais da metade do prazo de ' + c.cc1916 + ' anos do CC/1916 já transcorrida em 11/1/2003: vale o prazo antigo (art. 2.028).'); }
        else { fim = termo(CC2002, c.t); notas.push('Termo inicial anterior ao CC/2002, sem metade do prazo de ' + c.cc1916 + ' anos transcorrida: o prazo de dez anos conta da vigência do CC/2002, 11/1/2003 (art. 2.028).'); }
      }
      if (c.id === 'inventario-abertura' || c.id === 'inventario-fim') {
        /* Lei 14.010/2020, art. 16: sucessões abertas a partir de 1º/2/2020 têm o termo inicial dilatado para 30/10/2020;
           inventários iniciados antes de 1º/2/2020 têm o prazo de 12 meses suspenso de 12/6 a 30/10/2020. */
        if (usarRjet && ini >= '2020-02-01' && ini <= RJET_FIM) {
          inicio = RJET_FIM; fim = termo(RJET_FIM, c.t); notas.push('Sucessão aberta a partir de 1º/2/2020: o termo inicial foi dilatado para 30/10/2020 (Lei 14.010/2020, art. 16).');
        } else if (usarRjet && c.id === 'inventario-fim' && ini < '2020-02-01') {
          var r0 = rjet(U.addTerm(ini, { m: 2 }), fim); if (r0.dias) { fim = r0.fim; dias = r0.dias; notas.push('Se o inventário foi iniciado antes de 1º/2/2020, o prazo de doze meses ficou suspenso de 12/6 a 30/10/2020 (Lei 14.010/2020, art. 16, parágrafo único); a data já considera a suspensão.'); }
        }
      } else if (usarRjet && c.rjet) {
        var r = rjet(inicio, fim);
        if (r.dias) { fim = r.fim; dias = r.dias; notas.push('Prazo suspenso por ' + r.dias + ' dias entre ' + U.fmtDate(inicio >= RJET_INI ? U.addDays(inicio, 1) : RJET_INI) + ' e 30/10/2020 (Lei 14.010/2020, art. 3º' + (c.natureza === 'decadencia' ? ', § 2º' : '') + ').'); }
      }
      if (c.id === 'tutela-inventario') {
        fim = L.calc.diasUteis({ start: inicio, n: c.t.d, recesso: true }).fim;
        notas.push('Estimativa em dias úteis, com fins de semana e recesso do CPC excluídos. Confira o calendário do tribunal para feriados e suspensões locais.');
      }
      var wd = U.wd(fim); if (c.natureza !== 'marco' && (wd === 0 || wd === 6)) notas.push('O vencimento cai em ' + (wd === 0 ? 'domingo' : 'sábado') + '. Em feriado, o prazo de direito material prorroga-se para o dia útil seguinte (art. 132, § 1º); os prazos processuais seguem o CPC.');
      var restante = U.diffDays(ref, fim), estado;
      if (inicio > ref) estado = 'nao-iniciado';
      else if (c.natureza === 'marco') estado = restante > 0 ? 'futuro' : 'atingido';
      else estado = restante < 0 ? 'encerrado' : restante === 0 ? 'vence-hoje' : 'em-curso';
      out.push({ id: c.id, cat: c, inicio: inicio, fim: fim, restante: restante, estado: estado, suspensao: dias, notas: notas, rotulo: c.id === 'tutela-inventario' ? '30 dias úteis (estimativa)' : c.rotulo || rotuloTermo(c.t) });
    });
    fund.push(F('Contagem', 'lei', ['cc132'], 'Exclui-se o dia do começo e inclui-se o do vencimento. Prazos em meses e anos vencem no dia de igual número; faltando esse dia no mês, no dia seguinte. A calculadora avisa quando o vencimento cai no fim de semana, mas não conhece feriados.'));
    if (usarRjet && out.some(function (p) { return p.suspensao || (p.notas || []).some(function (n) { return /14\.010/.test(n); }); }))
      fund.push(F('Regime emergencial da pandemia', 'lei', ['l14010-3', 'l14010-16'], 'Os prazos prescricionais, e também os decadenciais, ficaram impedidos ou suspensos de 12/6/2020 a 30/10/2020. Para o inventário, regra própria: sucessões abertas a partir de 1º/2/2020 tiveram o termo inicial dilatado para 30/10/2020.'));
    if (out.some(function (p) { return (p.notas || []).some(function (n) { return /2\.028/.test(n); }); })) fund.push(F('Direito intertemporal', 'lei', ['cc2028'], 'Quando o CC/2002 reduziu o prazo, aplica-se o da lei anterior se, na entrada em vigor do novo Código, já havia passado mais da metade do tempo antigo; caso contrário, o novo prazo conta a partir de 11/1/2003.'));
    if (inp.nascimentoTitular) fund.push(F('Titular absolutamente incapaz', 'lei', ['cc198', 'cc208'], 'Não corre prescrição contra o absolutamente incapaz, e a regra vale também para a decadência.'));
    fund.push(F('Limites', 'simpl', [], 'Não são considerados feriados, suspensões de expediente, outras causas de impedimento, suspensão ou interrupção, nem prazos de leis estaduais (imposto de transmissão).'));
    return { prazos: out, fund: fund };
  };
})(typeof window !== 'undefined' ? window : globalThis);
