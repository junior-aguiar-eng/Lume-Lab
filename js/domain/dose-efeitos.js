/* Efeitos da condenação. A detração altera o exame do regime, sem mudar a pena aplicada. */
(function (G) {
  'use strict';
  var L = G.LUME, D = L.dose, N = L.normas;
  function norma(id, ref, texto, fonte, sumula) {
    if (!N || N[id]) return;
    N[id] = { id: id, ref: ref, tipo: sumula ? 'sumula' : 'lei', sint: texto, url: fonte,
      st: sumula ? 'pendente' : 'conferida', conf: sumula ? '' : '2026-12-11',
      fonte: sumula ? 'STF · Aplicação das Súmulas' : 'Câmara dos Deputados · legislação atualizada',
      pend: sumula ? 'Conferência individual do enunciado pendente.' : '' };
  }
  if (N) {
    [[42, 'O tempo de prisão provisória, prisão administrativa ou internação computável é descontado da pena privativa de liberdade.'],
     [43, 'Há prestação pecuniária, perda de bens e valores, serviços à comunidade ou entidades públicas, interdição temporária de direitos e limitação de fim de semana.'],
     [46, 'A prestação de serviços como pena substitutiva aplica-se a condenações superiores a seis meses.'],
     [78, 'No primeiro ano de prova, prestam-se serviços ou se aplica limitação de fim de semana. O § 2º admite a troca por três condições cumulativas quando há reparação ou impossibilidade e as circunstâncias são inteiramente favoráveis.']
    ].forEach(function (x) { norma('cp' + x[0], 'CP, art. ' + x[0], x[1], N.cp33.url); });
    norma('cpp387', 'CPP, art. 387, § 2º', 'Para determinar o regime inicial, computa-se a prisão provisória ou administrativa ou a internação, no Brasil ou no estrangeiro.', N.cpp282.url);
    norma('stf-sum718', 'STF, Súmula 718', 'Opinião sobre a gravidade abstrata do crime não fundamenta regime mais severo.', 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp', true);
    norma('stf-sum719', 'STF, Súmula 719', 'A imposição de regime mais severo do que o indicado pela pena exige motivação idônea.', 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp', true);
  }
  D.efeitos = function (s, itens, total) {
    var avisos = [], dias = s.detracao == null ? 0 : s.detracao;
    if (!Number.isSafeInteger(dias) || dias < 0) throw new Error('A detração exige dias inteiros não negativos.');
    var saldo = Math.max(0, total - dias), crimes = s.crimes;
    var rec = itens.some(function (x) { return x.hist.reincidencias > 0; });
    var dolosa = itens.some(function (x, i) { return !crimes[i].culposo && x.hist.dolosas > 0; });
    var mesmo = dolosa && (Array.isArray(s.historico) ?
      itens.some(function (x, i) { return !crimes[i].culposo && x.hist.dolosas && x.hist.mesmoCrime; }) : s.mesmoCrime);
    var negativas = itens.some(function (x) { return x.n > 0; });
    var det = crimes.every(function (c) { return c.detencao; });
    var misto = !det && crimes.some(function (c) { return c.detencao; });
    var culpa = crimes.every(function (c) { return c.culposo; });
    var violencia = crimes.some(function (c) { return !c.culposo && c.violencia; });
    var regime, sub, sursis, modalidades = '', condicoes = '';
    var caminho = [total + ' − ' + dias + ' → saldo de ' + saldo + ' dias para análise do regime.',
      (rec ? 'Reincidente' : 'Sem reincidência') + (negativas ? ' com vetores negativos.' : ' sem vetores negativos.')];
    if (!saldo) {
      regime = 'Sem saldo positivo na simulação. Verifique os períodos e a situação da custódia em juízo.';
      avisos.push('Detração igual ou superior à pena. O cálculo não declara extinção nem determina soltura.');
    } else if (misto) {
      regime = 'Reclusão e detenção combinadas. Individualize os regimes e confira a imputação da detração. Executa-se primeiro a reclusão.';
      avisos.push('Espécies de pena distintas exigem exame individual do regime.');
    } else if (det) {
      regime = saldo > 1440 || rec ? 'Semiaberto em tese. A detenção não começa em regime fechado.' : 'Aberto em tese para detenção até quatro anos.';
    } else if (saldo > 2880) regime = 'Fechado pelo patamar superior a oito anos de reclusão.';
    else if (!rec) regime = saldo > 1440 ? 'Semiaberto em tese, acima de quatro e até oito anos.' : 'Aberto em tese, até quatro anos.';
    else if (saldo <= 1440 && !negativas) regime = 'Semiaberto admissível para reincidente com circunstâncias favoráveis (Súmula 269 do STJ).';
    else regime = 'Fechado como referência para reclusão com reincidência. Individualize e motive a escolha.';
    if (negativas && saldo && !misto) caminho.push('Vetores negativos exigem exame concreto. A gravidade abstrata não basta para agravar o regime.');
    if (s.rigorAbstrato) avisos.push('A gravidade abstrata não fundamenta regime mais rigoroso. Reveja a motivação à luz das Súmulas 718 e 719 do STF.');
    var bloqueio = '';
    if (s.vedaSub) bloqueio = 'Vedação especial informada. Confira a lei do caso.';
    else if (violencia) bloqueio = 'Crime doloso com violência ou grave ameaça à pessoa.';
    else if (!culpa && total > 1440) bloqueio = 'A pena aplicada supera quatro anos e há crime doloso.';
    else if (mesmo) bloqueio = 'Reincidência dolosa no mesmo crime impede a exceção do § 3º.';
    else if (dolosa && s.recomendavel === 'nao') bloqueio = 'A medida não é socialmente recomendável para o reincidente.';
    else if (s.suficiente === 'nao') bloqueio = 'A substituição foi considerada insuficiente na avaliação individual.';
    var pendente = !bloqueio && ((dolosa && s.recomendavel !== 'sim') || s.suficiente !== 'sim');
    if (bloqueio) sub = 'Afastada em tese. ' + bloqueio;
    else {
      sub = pendente ? 'Pendente. ' + (dolosa && s.recomendavel !== 'sim' ? 'Examine a recomendação social do § 3º. ' : '') +
        (s.suficiente !== 'sim' ? 'Avalie a suficiência do art. 44, III.' : '') : 'Admissível em tese pelas premissas indicadas.';
      modalidades = (total <= 360 ? 'Uma restritiva de direitos ou multa.' : 'Duas restritivas de direitos ou uma restritiva e multa.') +
        ' Examine prestação pecuniária, perda de bens e valores, interdição temporária ou limitação de fim de semana.' +
        (total > 180 ? ' Também cabe avaliar serviços à comunidade.' : ' Serviços como pena substitutiva exigem mais de seis meses.');
    }
    var trilha = [culpa ? 'Somente crimes culposos. O inciso I não impõe teto de quatro anos.' :
      'Há crime doloso. Examine a pena integral e a violência ou grave ameaça à pessoa.',
      dolosa ? 'Reincidência dolosa. Examine o mesmo crime e a recomendação social.' : 'Sem óbice de reincidência dolosa identificado.'];
    if (crimes.length > 1 && s.tipo === 'material') trilha.push('Se um dos crimes conservar pena privativa de liberdade não suspensa, o art. 69, § 1º, impede substituir as demais.');
    var prolongado = !!s.especial || crimes.some(function (c) { return c.maior70; }), limite = prolongado ? 1440 : 720;
    if (s.vedaSursis) sursis = 'Vedação especial informada. Confira a lei do caso.';
    else if (total > limite) sursis = 'A pena aplicada ultrapassa o limite de ' + (prolongado ? 'quatro' : 'dois') + ' anos da hipótese selecionada.';
    else if (dolosa && !s.soMulta) sursis = 'Reincidência dolosa impede o benefício, ressalvada a condenação anterior apenas a multa.';
    else if (s.favoravel === 'nao') sursis = 'O prognóstico desfavorável impede o benefício pelo art. 77, II.';
    else if (pendente) sursis = 'Pendente. Resolva antes a substituição, que é prioritária.';
    else if (!bloqueio) sursis = 'Subsidiário. A substituição foi considerada cabível e indicada.';
    else if (s.favoravel !== 'sim') sursis = 'Avalie se as circunstâncias pessoais autorizam a suspensão (art. 77, II).';
    else {
      sursis = prolongado ? 'Etário ou humanitário em tese, com prova de quatro a seis anos.' : 'Admissível em tese, com prova de dois a quatro anos.';
      condicoes = s.reparou && !negativas && s.inteiramente ?
        'Especial possível. Em lugar da exigência do primeiro ano, cumulam-se proibição de frequentar locais determinados, autorização judicial para sair da comarca e comparecimento mensal pessoal em juízo.' :
        'Simples. No primeiro ano, serviços à comunidade ou limitação de fim de semana. O especial exige reparação ou impossibilidade e circunstâncias inteiramente favoráveis.';
    }
    if (negativas && s.inteiramente) avisos.push('Há vetor negativo e declaração de circunstâncias inteiramente favoráveis. A simulação excluiu o sursis especial.');
    return { regime: regime, substituicao: sub, sursis: sursis, avisos: avisos, saldo: saldo,
      caminho: caminho, trilha: trilha, modalidades: modalidades, condicoes: condicoes, dolosa: dolosa };
  };
})(typeof window !== 'undefined' ? window : globalThis);
