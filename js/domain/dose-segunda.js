/* O reconhecimento dos fatos e a ponderação motivada pertencem ao usuário. */
(function (G) {
  'use strict';
  var L = G.LUME, D = L.dose;
  var repetitivo = 'https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&tipo_pesquisa=T&cod_tema_inicial=';
  function norma(id, ref, tipo, sint, url) {
    if (!L.normas) return;
    L.normas[id] = { id: id, ref: ref, tipo: tipo, sint: sint, st: 'conferida', conf: '2026-12-11',
      fonte: id === 'lei15159' ? 'Câmara dos Deputados · Publicação original' : tipo === 'lei' ? 'Câmara dos Deputados · Código Penal atualizado' : 'STJ · ' + ref,
      url: url || L.normas.cp61.url };
  }
  norma('lei15159', 'Lei 15.159/2025', 'lei', 'O art. 61, II, m do CP passou a abranger fatos nas dependências de instituição de ensino. Vigência na publicação, em 04/07/2025.', 'https://www2.camara.leg.br/legin/fed/lei/2025/lei-15159-3-julho-2025-797686-publicacaooriginal-175803-pl.html');
  norma('cp62', 'CP, art. 62', 'lei', 'No concurso de pessoas avaliam-se individualmente a organização, direção, coação, indução, instigação qualificada e atuação por recompensa.');
  norma('cp66', 'CP, art. 66', 'lei', 'Circunstância relevante anterior ou posterior ao fato e não prevista expressamente em lei pode atenuar a pena.');
  norma('stj-t585', 'STJ, Tema 585', 'tema', 'A reincidência simples, inclusive específica, admite compensação integral com a confissão. Na multirreincidência prevalece a agravante, admitida compensação proporcional.', repetitivo + '585&cod_tema_final=585');
  norma('stj-t1194', 'STJ, Tema 1.194', 'tema', 'A confissão independe de uso na condenação. Havendo retratação, deve ter servido à apuração. Fato confessado com pena menor ou excludente implica atenuação em menor proporção, sem preponderância. Efeitos prejudiciais somente para fatos após 16/09/2025.', repetitivo + '1194&cod_tema_final=1194');
  norma('stj-sum545', 'STJ, Súmula 545 (revisada)', 'sumula', 'A confissão pode atenuar a pena ainda que o julgador não a utilize para formar seu convencimento.', 'https://scon.stj.jus.br/SCON/sumstj/toc.jsp?sumula=545.num.');
  D.art61 = {
    a: 'Motivo fútil ou torpe', b: 'Facilitar outro crime ou assegurar sua execução, ocultação, impunidade ou vantagem',
    c: 'Traição, emboscada, dissimulação ou recurso que dificultou ou impediu a defesa',
    d: 'Meio insidioso, cruel ou capaz de gerar perigo comum', e: 'Contra ascendente, descendente, irmão ou cônjuge',
    f: 'Abuso de autoridade, prevalência de relações domésticas, coabitação ou hospitalidade, ou violência contra a mulher na forma da lei',
    g: 'Abuso de poder ou violação de dever de cargo, ofício, ministério ou profissão',
    h: 'Contra criança, maior de 60 anos, enfermo ou gestante', i: 'Ofendido sob imediata proteção da autoridade',
    j: 'Ocasião de incêndio, naufrágio, inundação, calamidade pública ou desgraça particular da vítima',
    l: 'Embriaguez preordenada', m: 'Nas dependências de instituição de ensino'
  };
  D.art62 = {
    I: 'Promoção ou organização da cooperação ou direção dos demais agentes',
    II: 'Coação ou indução de outro à execução material',
    III: 'Instigação ou determinação dirigida a subordinado ou a pessoa não punível por condição pessoal',
    IV: 'Execução ou participação mediante paga ou promessa de recompensa'
  };
  D.art65 = {
    II: 'Desconhecimento da lei', 'III, a': 'Motivo de relevante valor social ou moral',
    'III, b': 'Esforço espontâneo e eficiente logo após o crime para evitar ou minorar consequências, ou reparação antes do julgamento',
    'III, c': 'Coação resistível, ordem de superior ou violenta emoção provocada por ato injusto da vítima',
    'III, e': 'Influência de multidão em tumulto que o agente não provocou',
    'Art. 66': 'Circunstância relevante anterior ou posterior sem previsão legal expressa'
  };
  D.segunda = function (s, c, hist) {
    var rec = hist ? hist.reincidencias : +!!s.reincidente;
    var av = [], ag = [], at = [], notas = [];
    var data = c.dataFato, menorPeso = false, etaria = false;
    if (rec) ag.push(rec > 1 ? 'Multirreincidência' : 'Reincidência');
    function marcar(art, grupo) {
      Object.keys(D[art]).forEach(function (k) {
        if (!(c[art] || []).includes(k)) return;
        if (art === 'art61' && k === 'm' && (!data || data < '2025-07-04')) {
          av.push('Art. 61, II, m desconsiderado. Verifique a data do fato e a vigência da Lei 15.159/2025.');
          return;
        }
        grupo.push(D[art][k]);
      });
    }
    marcar('art61', ag); marcar('art62', ag); marcar('art65', at);
    if (c.menor21 || c.maior70) {
      if (c.violSexMulher && (!data || data >= '2025-07-04')) av.push('Atenuante etária afastada ou pendente de data. Confira a Lei 15.160/2025, vigente desde 04/07/2025.');
      else {
        etaria = true;
        at.push(c.menor21 ? 'Menor de 21 anos ao fato' : 'Maior de 70 anos à sentença');
        if (c.menor21 && c.maior70) av.push('Revise as datas. O art. 65, I foi considerado uma única vez.');
      }
    }
    var conf = !!c.confessa;
    if (conf) {
      var restrita = c.modalidadeConf !== 'plena' && c.modalidadeConf && c.confReducao;
      if ((c.retratou && !c.ajudou) || restrita) {
        if (!data || data <= '2025-09-16') {
          av.push('Tema 1.194 modulado. Sem fato posterior a 16/09/2025, a simulação preserva a hipótese favorável. Revise a prova e o direito aplicável.');
        } else if (c.retratou && !c.ajudou) {
          conf = false;
          notas.push('Retratação sem contribuição à apuração afasta a atenuante pelo Tema 1.194.');
        } else {
          menorPeso = true;
          notas.push('O conteúdo confessado envolve pena menor ou excludente. A redução tem peso menor e não prepondera (Tema 1.194).');
        }
      }
      if (conf) at.push('Confissão ' + (c.modalidadeConf || 'plena'));
    }
    var num = 0, den = 1, ajuste = c.ajuste || '0';
    if (c.culposo && ag.length > (rec ? 1 : 0)) av.push('Em crime culposo, confira a compatibilidade das agravantes além da reincidência antes de aceitar o resultado.');
    if (ag.length) notas.push('Agravantes — ' + ag.join(' · ') + '.');
    if (at.length) notas.push('Atenuantes — ' + at.join(' · ') + '.');
    if ((c.art61 || []).includes('a') && (c.vetores || []).includes('Motivos')) av.push('Compare os motivos nas duas fases. O mesmo fato não pode elevar ambas.');
    if ((c.art65 || []).includes('Art. 66') && !c.notaSegunda) av.push('Explique por que a circunstância inominada é relevante e não está prevista em lei.');
    if (ag.length + at.length > 1) notas.push('O art. 67 destaca motivos determinantes, personalidade e reincidência. A quantidade de itens não define o saldo.');
    if (ajuste !== '0') {
      if (ajuste !== 'neutro') {
        if (!/^[+-]1\/(3|4|5|6|8|12)$/.test(ajuste)) throw new Error('Revise a fração da segunda fase.');
        num = ajuste[0] === '+' ? 1 : -1; den = Number(ajuste.split('/')[1]);
      }
      notas.push('Saldo manual aplicado no lugar da ponderação ilustrativa.');
      if (!c.notaSegunda) av.push('Fundamente o saldo manual da segunda fase.');
      if ((num > 0 && !ag.length) || (num < 0 && !at.length) || (!num && (!ag.length || !at.length))) av.push('O saldo manual carece de circunstâncias correspondentes.');
      if (rec > 1 && conf && at.length === 1 && num <= 0) av.push('O saldo conflita com a preponderância da multirreincidência no Tema 585.');
      if (menorPeso && ag.length && at.length === 1 && num < 0) av.push('A confissão de peso reduzido não pode preponderar pelo Tema 1.194.');
    } else if (!ag.length && !at.length) notas.push('Sem ajuste na segunda fase.');
    else if (!ag.length || !at.length) {
      num = ag.length ? 1 : -1; den = menorPeso && at.length === 1 ? 12 : 6;
      notas.push('Fração global ilustrativa de 1/' + den + '. O Código não fixa esse valor.');
      if (ag.length + at.length > 1 || rec > 1) av.push('Há pluralidade. Justifique o peso global ou defina outro saldo.');
    } else if (ag.length === 1 && at.length === 1 && rec && conf) {
      if (rec > 1 || menorPeso) {
        num = 1; den = 12;
        notas.push('Compensação parcial. Saldo ilustrativo de +1/12 pela ' + (rec > 1 ? 'multirreincidência (Tema 585).' : 'redução do peso da confissão.'));
      } else notas.push('Compensação integral entre reincidência simples, inclusive específica, e confissão (Tema 585).');
    } else {
      av.push('Ponderação pendente. ' + (etaria ? 'Examine a preponderância da idade. ' : '') + 'A prévia mantém a base até você definir o saldo da segunda fase.');
    }
    return { num: num, den: den, explicacao: notas.join(' '), avisos: av, agravantes: ag, atenuantes: at };
  };
})(typeof window !== 'undefined' ? window : globalThis);
