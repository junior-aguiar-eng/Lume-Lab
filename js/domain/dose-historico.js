/* Cada título é comparado com cada fato em julgamento. Os usos são alternativos. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, D = L.dose;
  [ [63, 'A reincidência exige novo crime após trânsito em julgado da condenação por crime anterior no Brasil ou no exterior.'],
    [64, 'Não prevalece para reincidência a condenação após período superior a cinco anos do cumprimento ou extinção. Computa-se a prova da suspensão ou livramento sem revogação. Excluem-se crimes militares próprios e políticos.']
  ].forEach(function (x) {
    var id = 'cp' + x[0];
    L.normas[id] = { id: id, ref: 'CP, art. ' + x[0], tipo: 'lei', sint: x[1], st: 'conferida', conf: '2026-12-11',
      fonte: 'Câmara dos Deputados · Código Penal atualizado', url: 'https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-2848-7-dezembro-1940-412868-normaatualizada-pe.html' };
  });
  L.normas['stj-sum444'] = { id: 'stj-sum444', ref: 'STJ, Súmula 444', tipo: 'sumula',
    sint: 'Inquéritos policiais e ações penais em curso não justificam agravar a pena-base.',
    st: 'pendente', pend: 'Conferência editorial pendente.', url: 'https://scon.stj.jus.br/SCON/sumstj/toc.jsp?sumula=444.num.' };
  L.normas['stf-t150'] = { id: 'stf-t150', ref: 'STF, Tema 150', tipo: 'tema',
    sint: 'O prazo de cinco anos da reincidência não se estende automaticamente aos maus antecedentes. A antiguidade e a relevância concreta da condenação devem ser consideradas.',
    st: 'pendente', pend: 'Conferência editorial pendente.', url: 'https://portal.stf.jus.br/jurisprudenciaRepercussao/tema.asp?num=150' };

  D.tipoAnterior = { doloso: 'Crime doloso', culposo: 'Crime culposo', contravencao: 'Contravenção',
    militar: 'Crime militar próprio', politico: 'Crime político', pendente: 'Inquérito ou processo em curso' };
  D.provasVetores = {
    Culpabilidade: 'Qual fato eleva a censura acima do normal para o tipo? Se houve premeditação, o que ela revela neste caso?',
    Antecedentes: 'Existe condenação definitiva por fato anterior, distinta da usada na reincidência?',
    'Conduta social': 'Que prova descreve a convivência familiar ou comunitária? Evite reutilizar o histórico penal.',
    Personalidade: 'Há elementos concretos além do registro de condenações? Evite rótulos ou conjecturas.',
    Motivos: 'A razão do delito excede o que o tipo já pressupõe? Confira se também foi usada como qualificadora ou agravante.',
    'Circunstâncias': 'O que tornou o contexto excepcional? Retire elementos já usados para qualificar ou aumentar a pena.',
    'Consequências': 'Que dano comprovado ultrapassou o resultado ordinário do crime?'
  };

  D.historico = function (s, c) {
    var manual = !Array.isArray(s.historico), n = manual && s.reincidente ? 1 : 0;
    var out = { reincidencias: n, dolosas: n, mesmoCrime: false, antecedentes: false, avisos: [], linhas: [] };
    if (!manual) {
      var vistos = new Set();
      out.linhas = s.historico.map(function (t, i) {
        var l = { titulo: 'Registro ' + (i + 1), uso: 'Sem incidência', marcos: [] };
        function fim(texto, alerta) {
          l.texto = texto;
          if (alerta) out.avisos.push(l.titulo + ' · ' + texto);
          return l;
        }
        function marco(nome, data) { if (U.isDate(data)) l.marcos.push({ nome: nome, data: data }); }
        marco('Fato anterior', t.fato); marco('Novo fato', c.dataFato);
        if (t.tipo === 'pendente') return fim('Inquérito ou ação em curso não agrava a pena-base nem gera reincidência. Súmula 444 do STJ.');
        if (!['doloso', 'culposo'].includes(t.tipo)) return fim('Não gera reincidência para o novo crime. A eventual discussão de antecedentes desta categoria exige análise própria.');
        marco('Trânsito', t.transito); marco('Cumprimento ou extinção', t.fim); marco('Prova sem revogação', t.prova);
        if (![c.dataFato, t.fato, t.transito].every(U.isDate)) return fim('Preencha fato anterior, trânsito e data do novo fato. Resultado parcial.', true);
        if (t.transito < t.fato || (t.fim && (!U.isDate(t.fim) || t.fim < t.transito)) ||
          (t.prova && (!U.isDate(t.prova) || !t.fim || t.prova < t.transito || t.prova > t.fim))) {
          return fim('Ordem das datas inconsistente. A prova exige início entre trânsito e extinção.', true);
        }
        if (t.fato >= c.dataFato) return fim('A anterioridade do fato não está demonstrada pelas datas.', t.fato === c.dataFato);
        if (c.dataSentenca && t.transito > c.dataSentenca) return fim('O trânsito ocorreu depois da sentença em exame.');
        if (c.dataSentenca && t.fim > c.dataSentenca && t.prova) return fim('A prova ainda não havia terminado ao sentenciar. Confira se houve revogação antes de computá-la.', true);
        if (t.transito === c.dataFato) return fim('Trânsito e novo fato no mesmo dia. Confira a ordem dos acontecimentos.', true);
        if (t.exterior && !t.equivalente) return fim('Confirme a equivalência com crime no Brasil e a prova do trânsito no exterior.', true);
        var chave = (t.identificador || '').trim().toLowerCase() || t.fato + '|' + t.transito;
        if (vistos.has(chave)) return fim('Possível duplicidade. Diferencie os títulos com referências distintas antes de computá-los.', true);
        vistos.add(chave);
        var marcoInicial = t.prova || t.fim, depurado = false;
        if (marcoInicial && +marcoInicial.slice(0, 4) <= 2194) {
          var limite = U.addTerm(marcoInicial, { y: 5 });
          marco('Cinco anos', limite);
          depurado = c.dataFato > limite;
          if (c.dataFato === limite || (marcoInicial.endsWith('-02-29') && Math.abs(U.diffDays(limite, c.dataFato)) <= 1)) {
            return fim('Data limítrofe do quinquênio. Confira a contagem penal e o marco de extinção antes de valorar o título.', true);
          }
        }
        var apta = t.transito < c.dataFato && !depurado;
        var razao = depurado ? 'Passaram mais de cinco anos. A depuração afasta a reincidência, sem apagar automaticamente os antecedentes.' :
          !apta ? 'Fato anterior com trânsito posterior ao novo fato. Só avalie antecedentes se a condenação já for definitiva ao sentenciar.' :
          'O trânsito precede o novo fato e não houve depuração na hipótese informada.';
        if (t.uso === 'antecedente') {
          out.antecedentes = true;
          l.uso = 'Antecedentes · 1ª fase';
          if (apta) out.avisos.push(l.titulo + ' · Justifique a reserva para a primeira fase e confira se há outro título para a reincidência.');
          return fim(razao + ' Uso exclusivo na base por escolha motivada. Todos os títulos reservados formam um único vetor.');
        }
        if (!apta) return fim(razao);
        out.reincidencias++;
        if (t.tipo === 'doloso') out.dolosas++;
        if (t.mesmoCrime) out.mesmoCrime = true;
        l.uso = 'Reincidência · 2ª fase';
        return fim(razao + ' O título foi excluído da pena-base.');
      });
    }
    (c.vetores || []).forEach(function (v) {
      if (!manual && v === 'Antecedentes') return;
      var fundamento = (c.provas || {})[v];
      if (fundamento === 'inerente') out.avisos.push(v + ' · Elemento inerente ao tipo. Retire a valoração negativa.');
      if (fundamento === 'repetido') out.avisos.push(v + ' · Dupla valoração indicada. O mesmo fato não pode ser computado em duas etapas.');
      if (fundamento === 'insuficiente') out.avisos.push(v + ' · Sem suporte concreto. Reveja a negativação.');
    });
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
