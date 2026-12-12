(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h, D = L.dose;
  var criterios = { intervalo: '1/8 do intervalo por vetor', minimo: '1/6 do mínimo por vetor', livre: 'Acréscimo total fundamentado' };
  var especies = { material: 'Material', formal_proprio: 'Formal próprio', formal_improprio: 'Formal impróprio', continuado: 'Continuidade comum', especifico: 'Continuidade específica' };
  function exemplo() {
    var c = D.novo();
    c.vetores = ['Consequências'];
    c.motivo = 'O cancelamento comprovado da estreia causou prejuízo excepcional além da perda do bem.';
    c.confessa = true;
    c.multa = { dias: 10, salario: 1412, cota: 1, fator: 1, economia: 'Exemplo com renda reduzida e valor unitário mínimo.' };
    return { crimes: [c], tipo: 'material', reincidente: false, especial: false };
  }
  var s = exemplo(), indice = 0, salvo = null, caso = true;
  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  function dias(v) { return v.toLocaleString('pt-BR', { maximumFractionDigits: 4 }) + ' d'; }
  function tempo(v) {
    var a = Math.floor(v / 360), m = Math.floor(v % 360 / 30), d = v % 30;
    return [a && a + (a === 1 ? ' ano' : ' anos'), m && m + (m === 1 ? ' mês' : ' meses'), d && dias(d)].filter(Boolean).join(', ') || '0 d';
  }
  function p(texto, classe) { return h('p', { class: classe, text: texto }); }
  function btn(texto, acao, classe) { return h('button', { type: 'button', class: 'btn ' + (classe || ''), text: texto, on: { click: acao } }); }
  function painel(titulo) { return h('section', { class: 'case' }, h('h2', { text: titulo })); }
  function linha(label, valor) { return h('div', { class: 'dose-linha' }, h('span', { text: label }), h('strong', { text: valor })); }
  function grupo() { return h('div', { class: 'dose-grupo' }, Array.from(arguments)); }
  function textoFracao(v) { return ({ 10: '1/6', 12: '1/5', 15: '1/4', 20: '1/3', 30: '1/2', 40: '2/3', 60: '1', 90: '3/2', 120: '2' })[v]; }
  function prazoIndividual(t) {
    if (!t) return 'Simulação inativa';
    if (t.erro) return t.erro;
    var l = t.primeiro || t.linhas[t.linhas.length - 1];
    return l.etapa + ' · ' + l.nome + ' (' + L.util.fmtDate(l.fim) + ') · ' + l.meses + ' meses' +
      (l.pausa ? ' + ' + l.pausa + ' dias suspensos' : '') + ' · Último dia ' + L.util.fmtDate(l.limite) +
      (t.primeiro ? ' · Prazo superado' : l.fim === l.limite ? ' · No limite' : ' · Dentro do prazo');
  }
  function mudanca(ab, nome, v1, v2) {
    function legivel(v) {
      if (typeof v === 'boolean') return v ? 'Sim' : 'Não';
      return criterios[v] || especies[v] || String(v);
    }
    if (v1 !== v2) ab.append(linha(nome, legivel(v1) + ' → ' + legivel(v2)));
  }
  function compararCrimes(ab, a, b) {
    var campos = { min: 'Mínimo em meses', max: 'Máximo em meses', criterio: 'Critério', meses: 'Acréscimo em meses',
      confessa: 'Confissão', ajuste: 'Ajuste selecionado', aumento: 'Aumento', reducao: 'Diminuição', violencia: 'Violência ou grave ameaça' };
    ab.append(p('A → B · Dias de pena com mês de 30 dias. Os prazos usam o calendário e a pena de cada crime antes do concurso.', 'muted'));
    b.itens.forEach(function (item, i) {
      var j = s.crimes[i].indiceA, ant = a.itens[j], nome = 'Crime ' + (i + 1);
      if (!ant) { ab.append(p(nome + ' incluído em B · ' + dias(item.pena))); return; }
      if (j !== i) nome = 'Crime ' + (j + 1) + ' de A → crime ' + (i + 1) + ' de B';
      var fases = ['base', 'inter', 'pena'];
      var primeira = fases.findIndex(function (k) { return ant[k] !== item[k]; });
      ab.append(h('h3', { text: nome + ' · ' + (primeira < 0 ? 'Três fases mantidas' : 'Mudança na ' + (primeira + 1) + 'ª fase') }));
      var antes = salvo.crimes[j], atual = s.crimes[i];
      Object.keys(campos).forEach(function (k) { mudanca(ab, campos[k], antes[k], atual[k]); });
      D.vetores.forEach(function (v) { mudanca(ab, v, ant.vetores.includes(v), item.vetores.includes(v)); });
      fases.forEach(function (k, f) {
        ab.append(linha(['Pena-base', 'Intermediária', 'Definitiva'][f],
          dias(ant[k]) + (ant[k] === item[k] ? ' · mantida' : ' → ' + dias(item[k]))));
      });
      if (ant.ajuste !== item.ajuste) ab.append(linha('Saldo da 2ª fase', ant.ajuste + ' → ' + item.ajuste));
      if (ant.hist.reincidencias !== item.hist.reincidencias)
        ab.append(linha('Reincidências', ant.hist.reincidencias + ' → ' + item.hist.reincidencias));
      if (ant.passos.join() !== item.passos.join()) ab.append(p('3ª fase em A · ' + ant.passos.join(' ')), p('3ª fase em B · ' + item.passos.join(' ')));
      if (ant.prazos || item.prazos) {
        var pa = prazoIndividual(ant.prazos), pb = prazoIndividual(item.prazos);
        if (pa === pb) ab.append(p('Prescrição em A e B · ' + pa));
        else ab.append(p('Prescrição em A · ' + pa), p('Prescrição em B · ' + pb));
      }
    });
    a.itens.forEach(function (_, j) {
      if (!s.crimes.some(function (c) { return c.indiceA === j; })) ab.append(p('Crime ' + (j + 1) + ' de A retirado em B.'));
    });
  }
  UI.pages['penal-dosimetria'] = { titulo: 'Dosimetria da pena', render: function (host) {
    var page = h('div', { class: 'page dose' }), entrada = h('div'), saida = h('div', { class: 'dose-saida' });
    var resumo = h('div', { class: 'dose-resumo', role: 'status' });
    entrada.className = 'dose-entrada';
    var historia = h('section', { class: 'case dose-caso' }, h('h2', { text: 'A estreia interrompida' }),
      p('Duas pessoas furtaram os figurinos de uma companhia na véspera da estreia. O espetáculo foi cancelado e o prejuízo extraordinário ficou documentado. Júlia, primária, confessou integralmente. A sentença reconheceu um furto qualificado pelo concurso de pessoas.', 'case-text'),
      p('O concurso de pessoas já qualificou o furto. Pode ser usado de novo para elevar a base? E se o cancelamento não estiver provado? Desmarque “Consequências” e observe o limite da atenuante.'),
      UI.basisChips(['cp155', 'cp59', 'cp68']),
      h('details', {}, h('summary', { text: 'Conferir o raciocínio do caso original' }),
        p('A mesma circunstância não deve ser valorada duas vezes. Sem o dano excepcional, a base volta a dois anos e a confissão encontra o piso legal. Dois agentes, por si sós, não significam dois crimes.')));
    var segundo = h('section', { class: 'case dose-caso' }, h('h2', { text: 'Duas condenações e um novo julgamento' }),
      p('Júlia responde por um novo furto qualificado ocorrido em março de 2024. Ela confessou. A defesa sustenta que a condenação extinta em 2018 já não produz nenhum efeito. A acusação pede que o juiz considere também o título extinto em 2022.', 'case-text'),
      p('Compare os títulos no histórico. Troque a destinação do segundo título para antecedentes e observe o efeito na compensação. Para testar a prescrição separadamente, recarregue este caso e avance a referência até 2035.'),
      h('details', {}, h('summary', { text: 'Experimento · O que muda em cada crime?' }),
        p('Os dois títulos são do histórico. Há um só crime em julgamento. Para simular um segundo fato independente com os mesmos dados, clique em Duplicar e depois em Guardar A.'),
        p('No crime 2, desmarque a confissão. Qual fase muda primeiro? Confira a compensação e compare os dois crimes em Comparar A/B.'),
        p('Use Atualizar A. Como hipótese de cálculo, aplique uma diminuição fixa de 1/2 ao crime 2 e informe o máximo ajustado de 48 meses. Compare a referência em 09/03/2030 e 10/03/2030. O prazo do crime 1 também mudou?')),
      UI.basisChips(['cp63','cp64','stf-t150','stj-t585']));
    function carregarSegundo() {
      s = exemplo(); caso = 2; indice = 0; salvo = null;
      s.historico = [{ fato:'2016-02-01', transito:'2017-01-12', fim:'2018-02-01', tipo:'doloso', uso:'antecedente' },
        { fato:'2019-05-07', transito:'2020-01-14', fim:'2022-01-01', tipo:'doloso', uso:'reincidencia' }];
      var c = s.crimes[0]; c.vetores = []; c.motivo = 'Um título reservado à base e outro à reincidência. Examinar o tempo decorrido e a relevância do antecedente.';
      c.processo = { denuncia: '2024-07-15', estavel: true, ref: '2026-04-10', pausas: [] };
      c.multa = { dias: 12, salario: 1412, cota: 1, fator: 1, economia: 'Renda reduzida comprovada' };
      desenhar();
    }
    function contexto(r) { return { s: s, c: s.crimes[indice], i: indice, r: r, atualizar: atualizar, desenhar: desenhar, h: h }; }
    function data(label, c, key) {
      return h('label', { class: 'ctl' }, label, h('input', { type: 'date', value: c[key], on: { input: function (e) { c[key] = e.target.value; atualizar(); } } }));
    }
    function reset(ex) {
      caso = ex; s = exemplo(); if (!ex) s.crimes = [D.novo()];
      indice = 0; salvo = null; desenhar();
    }
    page.append(h('header', { class: 'mod-head' }, p('Direito Penal · Calculadora', 'crumb'), h('h1', { text: 'Dosimetria da pena' }),
      p('Individualize a pena de cada crime, compare critérios e veja como o concurso altera o resultado.', 'sub')),
      grupo(btn('Carregar caso original', function () { reset(true); }), btn('Duas condenações', carregarSegundo), btn('Simulação livre', function () { reset(false); }),
        UI.excluir('Excluir simulação atual', 'Apaga as fichas, o histórico penal e os prazos atuais. Abre uma simulação livre com uma ficha padrão. A cópia A, se houver, continua disponível.', function () {
          caso = false;
          s = { crimes: [D.novo()], tipo: 'material', reincidente: false, especial: false };
          indice = 0;
          desenhar();
          entrada.querySelector('button').focus();
        }),
        h('a', { class: 'btn', href: '#penal-concurso', text: 'Estudar concurso de crimes' })),
      historia, segundo, p('Código Penal comum · Valores didáticos de 30 dias por mês e 12 meses por ano. Os prazos correm em calendário. O exercício não abrange leis especiais nem liquidação da execução. Recarregar ou escolher outro caso reinicia os dados.', 'muted'),
      resumo, h('div', { class: 'dose-grid' }, entrada, saida));
    host.appendChild(page);
    function numero(label, obj, key) {
      return h('label', { class: 'ctl' }, label, h('input', { type: 'number', min: 1, max: 480, step: 1, value: obj[key], on: { input: function (e) {
        obj[key] = e.target.value === '' ? null : e.target.valueAsNumber; atualizar();
      } } }));
    }
    function lista(label, obj, key, options, redesenhar) {
      return h('label', { class: 'ctl' }, label, h('select', { 'aria-label': label, on: { change: function (e) {
        obj[key] = e.target.value;
        if (key === 'tipo') { desenhar(); entrada.querySelector('select').focus({ preventScroll: true }); }
        else if (redesenhar) { desenhar(); entrada.querySelector('[data-criterio] select').focus({ preventScroll: true }); }
        else atualizar();
      } } }, Object.keys(options).map(function (id) { return h('option', { value: id, text: options[id], selected: obj[key] === id }); })));
    }
    function check(label, ok, set) {
      return h('label', { class: 'opt' }, h('input', { type: 'checkbox', checked: ok, on: { change: function (e) { set(e.target.checked); atualizar(); } } }), label);
    }
    function desenhar() {
      historia.hidden = caso !== true; segundo.hidden = caso !== 2;
      var c = s.crimes[indice], n = s.crimes.length;
      var crimes = painel('Crimes em julgamento');
      crimes.append(grupo.apply(null, s.crimes.map(function (_, i) {
        var b = btn('Crime ' + (i + 1), function () { indice = i; desenhar(); }, i === indice ? 'on' : '');
        b.setAttribute('aria-pressed', String(i === indice)); return b;
      })), grupo(n < 8 ? btn('+ Crime', function () { indice = s.crimes.push(D.novo()) - 1; desenhar(); }) : null,
        n < 8 ? btn('Duplicar', function () { var novo = copia(c); delete novo.indiceA; indice = s.crimes.push(novo) - 1; desenhar(); }) : null,
        n > 1 ? btn('Retirar crime ' + (indice + 1), function () { s.crimes.splice(indice, 1); indice = Math.min(indice, n - 2); desenhar(); }) : null));
      if (n > 1) crimes.append(lista('Espécie de concurso', s, 'tipo', especies), p('Selecione o enquadramento já justificado. O número de crimes corresponde às fichas cadastradas.', 'muted'));
      if (n > 1 && s.tipo === 'especifico') {
        crimes.append(check('Vítimas distintas', s.vitimasDistintas, function (v) { s.vitimasDistintas = v; }),
          lista('Acréscimo motivado sobre a maior pena', s, 'fracEspecial', { 10:'1/6', 12:'1/5', 15:'1/4', 20:'1/3', 30:'1/2', 40:'2/3', 60:'Dobro', 90:'Duas vezes e meia', 120:'Triplo' }),
          h('label', { class: 'ctl' }, 'Fundamento da continuidade específica', h('textarea', { rows: 2, value: s.notaEspecial || '', on: {
            input: function (e) { s.notaEspecial = e.target.value; atualizar(); } } })),
          p('O número de crimes não define a fração. Avalie os fatores pessoais e as circunstâncias indicadas no art. 71, parágrafo único. Confira a violência ou grave ameaça em todas as fichas.'));
      }
      crimes.append(grupo(numero('Mínimo (meses)', c, 'min'), numero('Máximo (meses)', c, 'max')),
        grupo(data('Data do fato', c, 'dataFato'), data('Publicação da sentença', c, 'dataSentenca')),
        h('div', { class: 'dose-vetores' }, check('Crime culposo', c.culposo, function (v) { c.culposo = v; }),
          check('Pena de detenção', c.detencao, function (v) { c.detencao = v; }),
          check('Menor de 21 anos no fato', c.menor21, function (v) { c.menor21 = v; }),
          check('Maior de 70 anos na sentença', c.maior70, function (v) { c.maior70 = v; })),
        check('Violência sexual contra a mulher', c.violSexMulher, function (v) { c.violSexMulher = v; }),
        check('Violência ou grave ameaça à pessoa', c.violencia, function (v) { c.violencia = v; }));
      var base = painel('1ª fase · Pena-base');
      base.append(p('Selecione apenas vetores desfavoráveis com fundamento próprio.'),
        h('div', { class: 'dose-vetores' }, D.vetores.map(function (v) { if (v === 'Antecedentes' && Array.isArray(s.historico)) return p('Antecedentes pelo histórico', 'muted'); return check(v, c.vetores.includes(v), function (on) {
          if (on) c.vetores.push(v); else c.vetores.splice(c.vetores.indexOf(v), 1);
        }); })), p('O comportamento da vítima permanece neutro ou favorável. A ausência de contribuição não agrava a pena.', 'muted'),
        h('div', { 'data-criterio': 'sim' }, lista('Critério ilustrativo', c, 'criterio', criterios, true)));
      if (c.criterio === 'livre') base.append(numero('Acréscimo total (meses)', c, 'meses'));
      base.append(p('Nenhuma dessas frações é imposta pelo art. 59. Indique os fatos concretos e justifique o peso atribuído.'),
        h('label', { class: 'ctl' }, 'Fundamentação do crime ' + (indice + 1), h('textarea', { rows: 3, maxlength: 1600, value: c.motivo, on: { input: function (e) { c.motivo = e.target.value; atualizar(); } } })), UI.basisChips(['cp59', 'cp68']));
      var ctx = contexto(null);
      base.append(UI.doseHistorico(ctx));
      var blocos = [crimes, base, UI.doseSegunda(ctx), UI.doseTerceira(ctx), UI.doseEfeitos(ctx), UI.doseDatas(ctx)];
      blocos.forEach(function (el, j) { el.id = 'dose-etapa-' + j; });
      entrada.replaceChildren.apply(entrada, blocos);
      atualizar();
    }
    function atualizar() {
      var r, c = s.crimes[indice];
      var excluirA = salvo ? UI.excluir('Excluir cenário A', 'A cópia A e a comparação serão descartadas. Os crimes e os dados atuais de B serão mantidos.', function () {
        salvo = null;
        s.crimes.forEach(function (crime) { delete crime.indiceA; });
        atualizar();
        page.querySelector('#dose-ab .btn, .dose-resumo .dose-alerta').focus();
      }) : null;
      saida.replaceChildren();
      try { r = D.calcular(s); }
      catch (e) {
        resumo.replaceChildren(h('p', { class: 'dose-alerta', text: e.message, tabindex: '-1' }));
        if (excluirA) resumo.appendChild(excluirA);
        return;
      }
      var x = r.itens[indice], n = r.itens.length;
      var ctx = contexto(r);
      var saltos = h('select', { 'aria-label': 'Ir para seção', on: { change: function () {
        var destino = page.querySelector('#' + saltos.value);
        if (destino) destino.scrollIntoView(); saltos.selectedIndex = 0;
      } } }, h('option', { text: 'Ir para…', value: '', disabled: true, selected: true }),
        ['Fatos e concurso','Base e histórico','2ª fase','3ª fase e multa','Regime e benefícios','Prescrição'].map(function (nome, j) { return h('option', { value: 'dose-etapa-' + j, text: nome }); }),
        [['dose-auditoria','Auditoria'],['dose-ab','Comparar A/B'],['dose-conj','Resultado do concurso'],['dose-efeito','Efeitos da pena'],['dose-prazos','Resultado dos prazos']].map(function (par) { return h('option', { value: par[0], text: par[1] }); }));
      resumo.replaceChildren(h('div', {}, h('small', { text: 'Crime ' + (indice + 1) + ' · Pena definitiva' }), h('strong', { text: tempo(x.pena) })),
        h('div', {}, h('small', { text: (r.avisos.length ? 'Prévia · ' : 'Total · ') + n + (n > 1 ? ' crimes' : ' crime') }), h('strong', { text: tempo(r.total) })),
        saltos, btn(r.avisos.length ? 'Revisar · ' + r.avisos.length : 'Auditoria', function () { auditoria.scrollIntoView(); }),
        btn('Ver memória ↓', function () { saida.scrollIntoView(); }));
      var auditoria = painel('Auditoria da dosimetria');
      auditoria.id = 'dose-auditoria';
      auditoria.append(p('Os alertas mantêm a prévia para comparação. Corrija as premissas antes de interpretar o total. A análise se limita aos dados estruturados.'));
      r.avisos.forEach(function (msg) { auditoria.append(p(msg, 'dose-alerta')); });
      if (!r.avisos.length) auditoria.append(p('Sem inconsistências detectadas pelas verificações disponíveis.', 'dose-ok'));
      var min = c.min * 30, max = c.max * 30;
      var conferido = r.itens.reduce(function (a, item) { return a + item.pena; }, 0);
      if (x.provisoria < min || x.provisoria > max) auditoria.append(p('Limite aplicado · A segunda fase ficou dentro da faixa legal.', 'dose-ok'));
      if (x.avisos.some(function (t) { return t.includes('Ponderação pendente'); })) auditoria.append(p('Na 2ª fase, selecione um saldo motivado. A prévia ainda não resolve o conflito.', 'dose-alerta'));
      if (x.n && !x.hist.antecedentes) auditoria.append(p('Teste de sensibilidade · Consulte abaixo quanto muda a pena quando se retiram todos os vetores negativos.', 'muted'));
      auditoria.append(p('Conferência aritmética · ' + r.itens.map(function (x) { return dias(x.pena); }).join(' + ') + ' = ' + dias(conferido) + ' antes de eventual exasperação.'));
      var m = painel('Memória · Crime ' + (indice + 1));
      m.append(btn('↑ Editar premissas', function () { entrada.scrollIntoView(); }, 'dose-voltar'));
      var conta = c.criterio === 'livre' ? dias(x.incremento) : x.n + ' × ' + (c.criterio === 'minimo' ? dias(min) + ' ÷ 6' : '(' + dias(max) + ' − ' + dias(min) + ') ÷ 8');
      m.append(linha('1 · Pena-base', tempo(x.base)), p(dias(min) + ' + ' + conta + ' = ' + dias(x.bruta) + (x.bruta > max ? ' → limitada ao máximo.' : '.')),
        p(x.n ? x.vetores.join(' · ') : 'Sem vetor negativo, a base fica no mínimo.', 'muted'));
      m.append(UI.doseHistoricoResumo(ctx), linha('2 · Intermediária', tempo(x.inter)), p(x.segunda.explicacao),
        p(dias(x.base) + (x.ajuste === '0' ? ' sem ajuste' : ' × (1 ' + x.ajuste + ')') + ' = ' + dias(x.provisoria) +
          (x.provisoria < min ? ' → mínimo preservado pela Súmula 231 do STJ.' : x.provisoria > max ? ' → máximo preservado.' : '.')),
        linha('3 · Definitiva', tempo(x.pena)));
      x.passos.forEach(function (passo) { m.append(p(passo)); });
      if (x.pena !== x.exata) m.append(p('Fração de dia desprezada ao final → ' + dias(x.pena) + '.'));
      m.append(p('Mês didático de 30 dias. A tela arredonda os decimais para leitura. A conta mantém as frações até a pena individual.', 'muted'));
      var visual = h('div', { class: 'dose-barras' });
      var valores = [x.base, x.inter, x.pena], escala = Math.max.apply(null, valores);
      valores.forEach(function (v, i) {
        visual.append(h('div', {}, ['Base', 'Intermediária', 'Definitiva'][i], h('div', {}, h('span', { style: { width: (100 * v / escala) + '%' } })), dias(v)));
      });
      m.append(visual);
      var comp = painel('Compare os critérios');
      ['intervalo', 'minimo'].forEach(function (k) {
        var alt = copia(s); alt.crimes[indice].criterio = k;
        var outro = D.calcular(alt);
        comp.append(linha(criterios[k], tempo(outro.itens[indice].pena)));
      });
      comp.append(p('Pena definitiva deste crime, mantendo as demais escolhas.', 'muted'));
      if (x.n && !x.hist.antecedentes) {
        var alt = copia(s);
        alt.crimes[indice].vetores = [];
        comp.append(linha('Sem vetores negativos neste crime', tempo(D.calcular(alt).itens[indice].pena)));
      }
      var conj = painel(n > 1 ? especies[s.tipo] : 'Pena individual');
      r.itens.forEach(function (item, i) {
        conj.append(linha('Crime ' + (i + 1), tempo(item.pena)), p('Art. 109 · Prazo de referência pela pena concreta isolada de ' + dias(item.pena) + ' → ' + item.prazo + ' anos.', 'muted'));
      });
      if (n > 1) {
        conj.append(linha('Soma material', tempo(r.soma)));
        if (r.frac) {
          conj.append(p(dias(r.maior) + ' × (1 + ' + textoFracao(r.frac) + ') → ' + dias(r.exasperada) + ' após desprezar fração de dia.'));
          conj.append(p(s.tipo === 'especifico' ? 'Fração motivada, limitada ao triplo e ao cúmulo material mais favorável.' : s.tipo === 'continuado' ? 'Fração pelo número de delitos, conforme a Súmula 659.' :
            'Gradação ilustrativa pelo número de delitos. ' + (r.soma < r.exasperada ? 'A soma é menor. Aplica-se o cúmulo material benéfico.' : 'A exasperação não supera a soma.')));
        } else conj.append(p(s.tipo === 'material' ? 'Somam-se as penas dos fatos independentes.' : 'Desígnios autônomos levam à soma das penas.'));
        conj.append(linha('Pena resultante', tempo(r.total)), UI.basisChips(s.tipo === 'especifico' ? ['cp71','cp70','cp75','stf-sum497'] : s.tipo === 'continuado' ? ['cp71', 'stj-sum659', 'stf-sum497'] : s.tipo === 'material' ? ['cp69'] : ['cp70']));
      }
      if (r.total > 14400) conj.append(p('O limite de cumprimento de 40 anos não reduz o total da condenação.', 'dose-alerta'), UI.basisChips(['cp75']));
      conj.append(p('Os prazos acima são referências pela pena estabilizada, antes de reduções etárias e suspensões. Confira a linha do tempo individual. O laboratório de prescrição trata apenas da pretensão punitiva e usa intervalos de meio ano para as penas. Compare apenas bases e marcos iguais, sem arredondar.'),
        UI.basisChips(['cp109', 'cp110', 'cp119']), p(''), h('a', { href: '#penal-prescricao', text: 'Estudar prescrição penal' }));
      var efeito = UI.doseEfeitosResumo(ctx), multa = UI.doseMultaResumo(ctx), prazos = UI.doseDatasResumo(ctx);
      efeito.id = 'dose-efeito'; prazos.id = 'dose-prazos'; conj.id = 'dose-conj';
      var ab = painel('Cenários A e B');
      ab.append(p('Guarde o cenário A e mude uma premissa. O cálculo atual será o cenário B.'));
      if (salvo) {
        var a = D.calcular(salvo), delta = r.total - a.total;
        if (a.avisos.length || r.avisos.length) ab.append(p('Comparação provisória · Confira os alertas na auditoria de cada cenário antes de usar o total.', 'dose-alerta'));
        mudanca(ab, 'Reincidência', salvo.reincidente, s.reincidente);
        mudanca(ab, 'Sursis especial', salvo.especial, s.especial);
        if (n > 1 && salvo.crimes.length > 1) mudanca(ab, 'Concurso', salvo.tipo, s.tipo);
        ab.append(linha('A · ' + a.itens.length + (a.itens.length === 1 ? ' crime' : ' crimes'), tempo(a.total)), linha('B · ' + n + (n === 1 ? ' crime' : ' crimes'), tempo(r.total)),
          linha('Diferença', delta ? (delta > 0 ? '+' : '−') + tempo(Math.abs(delta)) : 'Sem alteração'),
          a.regime === r.regime ? p('Regime em A e B · ' + r.regime) : p('Regime em A · ' + a.regime));
        if (a.regime !== r.regime) ab.append(p('Regime em B · ' + r.regime));
        if (a.substituicao !== r.substituicao) ab.append(p('Substituição em A · ' + a.substituicao), p('Substituição em B · ' + r.substituicao));
        if (a.sursis !== r.sursis) ab.append(p('Sursis em A · ' + a.sursis), p('Sursis em B · ' + r.sursis));
        compararCrimes(ab, a, r);
      }
      ab.append(grupo(btn(salvo ? 'Atualizar A' : 'Guardar A', function () {
        // A ficha mantém seu par em A mesmo se outra for excluída. Uma cópia inicia novo crime.
        s.crimes.forEach(function (crime, i) { crime.indiceA = i; });
        salvo = copia(s); atualizar();
      }, 'primary'),
        salvo ? btn('Restaurar A', function () { s = copia(salvo); indice = c.indiceA == null ? 0 : c.indiceA; desenhar(); }) : null, excluirA));
      ab.id = 'dose-ab';
      if (salvo) {
        var anterior = a;
        if (anterior.multas.total !== r.multas.total) {
          function dinheiro(v) { return v === null ? 'Sem total' : (v / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
          ab.append(linha('Multa A → B', dinheiro(anterior.multas.total) + ' → ' + dinheiro(r.multas.total)));
        }
      }
      saida.append(m, auditoria, comp, ab, conj);
      if (multa) saida.append(multa);
      saida.append(efeito, prazos);
    }
    desenhar();
  } };
})(window);
