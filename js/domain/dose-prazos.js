/* Prazos individuais. Cada marco divide a linha em trechos independentes.
   Suspensões são intervalos [início, retomada), já delimitados pelo usuário. */
(function (G) {
  'use strict';
  var L = G.LUME, D = L.dose, U = L.util;
  L.normas.cp112 = { id: 'cp112', tipo: 'lei', ref: 'CP, art. 112', st: 'conferida', conf: '2026-12-11',
    sint: 'O inciso I menciona o trânsito para a acusação. Observe a interpretação constitucional e a modulação do Tema 788.',
    fonte: L.normas.cp110.fonte, url: L.normas.cp110.url };
  L.normas['stf-dose788'] = { id: 'stf-dose788', tipo: 'tema', ref: 'STF, Tema 788 (ARE 848.107, Plenário, mérito em 3/7/2023, acórdão publicado em 4/8/2023)', st: 'conferida', conf: '2026-12-14',
    fonte: 'TRF5, nota técnica de dessobrestamento do Tema 788 (13/9/2023), que transcreve a tese e a modulação: penas não declaradas extintas pela prescrição e trânsito em julgado para a acusação após 12/11/2020. O portal do STF não responde ao acesso automatizado',
    sint: 'A prescrição executória começa com o trânsito para ambas as partes. A modulação ressalva penas já declaradas extintas e exige trânsito para a acusação após 12/11/2020.',
    url: 'https://portal.stf.jus.br/jurisprudenciaRepercussao/tema.asp?num=788' };
  D.prazos = function (c, x) {
    var o = c.processo;
    if (!o) return null;
    function erro(msg) { return { erro: msg }; }
    var concreto = !!o.estavel || !!o.transito;
    if (o.acusacao && !o.transito && !o.estavel) return erro('Marque a estabilização para a acusação ou retire a data de trânsito da acusação.');
    if (o.acusacao && (o.acusacao < c.dataSentenca || o.acusacao > o.ref)) return erro('Confira o trânsito da acusação em relação à sentença e à data de referência.');
    if (o.maximo != null && !(o.maximo > 0)) return erro('O máximo ajustado deve ser positivo.');
    var maximo = o.maximo || c.max;
    if ((c.aumento !== '0' || c.reducao !== '0' || (c.causas || []).length) && !o.maximo)
      return erro('Informe o máximo em abstrato já ajustado às causas legais. A fração aplicada na sentença pode ser diferente.');
    if (!(Number.isFinite(maximo) && maximo > 0 && maximo <= 2400) || (concreto && x.pena > maximo * 30))
      return erro('Confira o máximo em abstrato. Ele deve comportar a pena individual aplicada.');
    var marcos = [['Fato', c.dataFato], ['Recebimento', o.denuncia]];
    if (o.pronuncia) marcos.push(['Pronúncia', o.pronuncia]);
    if (o.confirmacao && !o.pronuncia) return erro('Informe a pronúncia antes da decisão confirmatória.');
    if (o.confirmacao) marcos.push(['Confirmação', o.confirmacao]);
    marcos.push(['Sentença', c.dataSentenca]);
    if (o.acordao) marcos.push(['Acórdão', o.acordao]);
    if (o.transito) marcos.push(['Trânsito bilateral', o.transito]);
    marcos.push(['Referência', o.ref]);
    if (marcos.some(function (m, i) { return !U.isDate(m[1]) || i && m[1] < marcos[i - 1][1]; }))
      return erro('Preencha os marcos em ordem cronológica, desde o fato até a data de referência.');
    if (c.dataFato < '2010-05-06') return erro('Fato anterior à vigência da Lei 12.234/2010. É preciso comparar regimes temporais.');
    if (o.transito && (!U.isDate(o.acusacao) || o.acusacao <= '2020-11-12' || o.acusacao < c.dataSentenca || o.acusacao > o.transito))
      return erro('A simulação executória exige trânsito da acusação posterior a 12/11/2020, entre a sentença e o trânsito bilateral.');
    var pausas = (o.pausas || []).slice().sort(function (a, b) { return a.inicio.localeCompare(b.inicio); });
    if (pausas.some(function (p, i) {
      return !U.isDate(p.inicio) || !U.isDate(p.fim) || p.inicio < c.dataFato || p.fim <= p.inicio || p.fim > o.ref ||
        i && p.inicio < pausas[i - 1].fim || marcos.some(function (m) { return p.inicio < m[1] && m[1] < p.fim; });
    })) return erro('Confira as suspensões. Use intervalos completos, sem sobreposição e sem marcos interruptivos no interior.');
    var metade = (c.menor21 || c.maior70) && !(c.violSexMulher && c.dataFato >= '2025-07-04');
    var linhas = [], primeiro = null;
    try {
      marcos.slice(1).forEach(function (m, i) {
        var antes = marcos[i], inicio = antes[1], fim = m[1], executoria = antes[0] === 'Trânsito bilateral';
        var aplicada = i > 0 && concreto, meses = (aplicada ? x.prazo : L.calc.termoPenal(maximo / 12)) * (metade ? 6 : 12);
        var terco = executoria && x.hist.reincidencias > 0;
        if (terco) meses = meses * 4 / 3;
        var limite = U.addDays(U.addTerm(inicio, { m: meses }), -1), pausa = 0;
        pausas.forEach(function (p) {
          if (p.inicio >= inicio && p.fim <= fim && p.inicio <= limite) {
            var d = U.diffDays(p.inicio, p.fim);
            pausa += d; limite = U.addDays(limite, d);
          }
        });
        var l = { nome: antes[0] + ' → ' + m[0], inicio: inicio, fim: fim, limite: limite, pausa: pausa,
          etapa: executoria ? 'Executória' : !aplicada ? 'Em abstrato' : ['Fato','Recebimento','Pronúncia','Confirmação'].includes(antes[0]) ? 'Retroativa' : 'Intercorrente',
          meses: meses, terco: terco, superado: !!primeiro, venceu: fim > limite };
        if (l.venceu && !primeiro) primeiro = l;
        linhas.push(l);
      });
    } catch (e) { return erro('A contagem ultrapassa o intervalo de datas aceito pelo laboratório.'); }
    return { linhas: linhas, primeiro: primeiro, metade: !!metade, maximo: maximo };
  };
})(typeof window !== 'undefined' ? window : globalThis);
