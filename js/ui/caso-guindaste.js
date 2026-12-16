/* Dossiê progressivo. A escolha do estudante nunca substitui os fatos do parecer. */
(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h, svg = UI.svg, caso = L.guindaste;
  var sessao = UI.registrarCaso(caso, render, function (id) {
    return {
      vicio: 'Compare assinatura e cessação do temor. Qual delas determina o início do prazo?',
      prazo: 'Mude somente a data de referência entre 08 e 09/09/2026. Observe o vencimento.',
      cautelar: 'D4 foi restaurado. Retire apenas o perigo de dano, mantendo a probabilidade do direito.',
      recurso: 'Confira os quinze dias úteis. O calendário fictício não tem feriados nesse intervalo.'
    }[id];
  });

  function botao(texto, fn, principal) {
    return h('button', { type: 'button', class: principal ? 'btn primary' : 'btn', text: texto, on: { click: fn } });
  }
  function acoes() { return h('div', { class: 'acoes-estudo' }, Array.from(arguments)); }
  function paragrafo(texto) { return h('p', { text: texto }); }
  function formulario(enviar, texto, conteudo) {
    return h('form', { on: { submit: function (ev) {
      ev.preventDefault();
      enviar(new FormData(ev.currentTarget));
    } } }, conteudo, acoes(h('button', { class: 'btn primary', type: 'submit', text: texto })));
  }
  function guindaste() {
    return svg('svg', { viewBox: '0 0 150 82', width: 150, 'aria-hidden': 'true', fill: 'none',
      stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linejoin': 'round' },
      svg('circle', { cx: 95, cy: 45, r: 34, fill: 'var(--lume-soft)', stroke: 'none' }),
      svg('path', { d: 'M3 76H147 M34 76V65H62V76 M41 65V21H55V65 M41 65L55 54L41 43L55 32L41 21 M6 21V13H142V21Z M13 13L48 2L116 13 M41 13L48 2L55 13 M10 21V33H31V21 M55 21V36H68V21 M117 21V46L122 52L127 46V21 M122 52V57a4 4 0 1 1-4 4' }),
      svg('path', { stroke: 'var(--lume)', d: 'M7 20l9-6 9 6 9-6 9 6 9-6 9 6 9-6 9 6 9-6 9 6 9-6 9 6 9-6 9 6 8-6' }));
  }

  function dossie(quantidade, variante) {
    return h('section', { class: 'elisa-pasta', 'aria-label': 'Dossiê' },
      caso.documentos.slice(0, quantidade).map(function (doc, i) {
        var titulo = h('span', {}, h('b', { text: 'D' + (i + 1) }), doc.titulo);
        var corpo = [paragrafo(doc.texto)];
        if (i === 2) {
          corpo.push(caso.variantes.map(function (v) {
            var data = L.util.fmtDate(v.fatos.protocolo || caso.fatos.protocolo);
            return h('div', { class: v === variante ? 'elisa-recibo' : 'muted',
              text: v.nome + ' · ' + data + (v === variante ? ' · em análise' : '') });
          }));
        }
        if (doc.decisao) corpo.push(h('blockquote', { text: doc.decisao }), paragrafo(doc.calendario));
        return i < quantidade - 1 && quantidade > 2 ?
          h('details', {}, h('summary', {}, titulo), corpo) : h('article', {}, h('h2', {}, titulo), corpo);
      }));
  }

  function decisao(q, quantidade, enviar) {
    var ids = caso.documentos.slice(0, quantidade).map(function (_, i) { return 'D' + (i + 1); });
    return formulario(function (dados) {
      enviar({ letra: dados.get('letra'), prova: dados.get('prova') });
    }, 'Conferir decisão', [
      h('fieldset', {}, h('legend', { text: q.pergunta }), q.contexto && paragrafo(q.contexto),
        q.opcoes.map(function (op, i) {
          var letra = 'ABC'[i];
          return h('label', { class: 'elisa-op' },
            h('input', { type: 'radio', name: 'letra', required: true, value: letra }),
            h('strong', { text: letra }), op);
        })),
      q.prova && h('label', {}, q.justificativa,
        h('select', { name: 'prova', required: true }, h('option', { value: '', text: 'Selecione…' }),
          ids.map(function (id) { return h('option', { text: id }); })))
    ]);
  }

  function comentario(q, resposta) {
    var acerto = resposta.letra === q.correta, prova = resposta.prova === q.prova;
    return h('div', { class: 'elisa-comentario' },
      h('h2', { text: acerto ? 'Decisão correta · ' + q.correta : 'Você marcou ' + resposta.letra + ' · Gabarito ' + q.correta }),
      h('strong', { text: q.opcoes['ABC'.indexOf(q.correta)] }),
      !acerto && paragrafo('Sua escolha · ' + q.opcoes['ABC'.indexOf(resposta.letra)]),
      q.prova && paragrafo(prova ? 'Você identificou a prova em ' + q.prova + '.' :
        'Você indicou ' + resposta.prova + '. Releia ' + q.prova + ' para fundamentar a resposta.'),
      paragrafo(q.comentario), paragrafo(q.detalhe),
      h('details', {}, h('summary', { text: 'Rever as alternativas' }), paragrafo(q.pergunta),
        h('ol', { type: 'A' }, q.opcoes.map(function (op) { return h('li', { text: op }); }))));
  }

  function compararRisco() {
    var destino = UI.casos.resolver({ caso: caso.id, revisao: caso.revisao, variante: sessao.variante.id, etapa: 'cautelar' });
    return h('div', { class: 'elisa-contraste' }, h('strong', { text: 'Simulação · probabilidade mantida' }),
      [true, false].map(function (perigo) {
        var dados = Object.assign({}, destino.dados, { perigo: perigo });
        var saida = L.engine.run(destino.modulo, dados, { strict: true });
        return paragrafo((perigo ? 'Com D4 · ' : 'Sem D4 · ') + saida.results.find(function (r) { return r.id === 'resultado'; }).value);
      }));
  }

  function fechamento(t, atualizar) {
    function lacuna(nome, itens) {
      return itens.map(function (texto, i) {
        return h('label', { class: 'elisa-op' }, h('input', { type: 'radio', name: nome, value: i, required: true }), texto);
      });
    }
    var acertos = 0;
    var frases = caso.fechamento.map(function (f, i) {
      if (!t.sintese) return h('fieldset', {}, h('legend', { text: f.inicio }),
        lacuna('efeito' + i, f.efeito), paragrafo('porque'), lacuna('causa' + i, f.causa));
      var efeito = t.sintese[i][0] === f.resposta[0], causa = t.sintese[i][1] === f.resposta[1];
      if (efeito && causa) acertos++;
      return h('section', {}, h('h3', { text: efeito && causa ? 'Ligação correta' :
        !efeito && !causa ? 'Reveja a consequência e o fundamento' : efeito ? 'Reveja o fundamento' : 'Reveja a consequência' }),
        paragrafo(f.explicacao));
    });
    return h('section', { class: 'elisa-ficha elisa-fim', tabindex: -1 },
      h('h2', { text: t.sintese ? 'Fechamento · ' + acertos + ' de 2' : 'Sem consulta, complete as duas frases' }),
      t.sintese ? [frases, acoes(botao('Refazer fechamento', function () { t.sintese = null; atualizar(); }),
        botao('Rever a decisão', function () { t.fim = false; atualizar(); }))] :
        formulario(function (dados) {
          t.sintese = caso.fechamento.map(function (_, i) {
            return [Number(dados.get('efeito' + i)), Number(dados.get('causa' + i))];
          });
          atualizar();
        }, 'Conferir as frases', frases));
  }

  function render(host) {
    var variante = sessao.variante, t = sessao.selecionar(variante);
    // Os dois laboratórios civis partem da resposta de D3, inclusive ao voltar pelo histórico.
    if (t.etapa.id === 'vicio' && t.respostas.has('prazo')) t.etapa = t.etapas[1];
    var etapa = t.etapa;
    if (etapa.id !== 'recurso') t.fim = false;
    var indice = t.etapas.indexOf(etapa), proxima = t.etapas[indice + 1];
    var controle = etapa.id === 'cautelar' && t.semD4;
    var quantidade = controle ? 3 : indice + 2;
    var q = caso.questoes[controle ? 'controle' : etapa.id];
    var resposta = controle ? t.controle : t.respostas.get(etapa.id)?.opcao;

    function atualizar(seletor) {
      render(UI.clear(host));
      var alvo = host.querySelector(seletor || '.elisa-etapa');
      alvo.focus({ preventScroll: true });
      alvo.scrollIntoView({ block: 'start' });
    }
    function trocar(v) { sessao.selecionar(v); atualizar(); }
    function explorar(e, nome) {
      var link = sessao.explorar(e);
      link.textContent = nome;
      link.className = 'btn';
      return link;
    }
    function seguinte() {
      return botao('Ver D' + (quantidade + 1) + ' →', function () { t.etapa = proxima; atualizar(); }, true);
    }
    function percurso() {
      if (etapa.id === 'vicio') return acoes(seguinte());
      if (etapa.id === 'prazo') return [
        h('details', {}, h('summary', { text: 'Rever a análise da cessão' }),
          comentario(caso.questoes.vicio, t.respostas.get('vicio').opcao)),
        acoes(explorar(t.etapas[0], 'Explorar invalidade'), explorar(etapa, 'Explorar o prazo')),
        proxima ? acoes(seguinte()) : [
          h('h3', { text: 'Fim da versão B · 09/09/2026' }),
          paragrafo('A decadência encerra este percurso. Para examinar o pedido de proteção do guindaste, use o protocolo do dia 8.'),
          acoes(botao('Ir à versão A', function () { trocar(caso.variantes[0]); }, true))
        ]
      ];
      if (etapa.id === 'cautelar') {
        if (controle) return [compararRisco(), acoes(botao('Restaurar D4', function () { t.semD4 = false; atualizar(); }, true))];
        if (!t.controle) return acoes(botao('Retirar D4', function () { t.semD4 = true; atualizar(); }, true));
        return [comentario(caso.questoes.controle, t.controle), compararRisco(), acoes(explorar(etapa, 'Explorar tutelas'), seguinte())];
      }
      var pergunta = h('h3', { tabindex: -1, class: 'elisa-transferencia', text: caso.transferencia.pergunta });
      if (!t.transferencia) return [pergunta, acoes(['Sim', 'Não'].map(function (op) {
        return botao(op, function () { t.transferencia = op; atualizar('.elisa-transferencia'); });
      }))];
      return [pergunta, paragrafo((t.transferencia === 'Não' ? 'Correto. ' : 'Não. ') + caso.transferencia.comentario),
        acoes(explorar(etapa, 'Explorar recursos'), botao('Fechar sem consulta', function () { t.fim = true; atualizar(); }, true))];
    }

    var ficha = t.fim ? fechamento(t, atualizar) : h('section', { class: 'elisa-ficha', tabindex: -1 },
      resposta ? [comentario(q, resposta),
        h('details', {}, h('summary', { text: 'Fundamentos legais' }), UI.basisChips(etapa.fontes)),
        percurso()] : decisao(q, quantidade, function (opcao) {
        if (controle) t.controle = opcao;
        else sessao.responder(etapa, opcao);
        atualizar('.elisa-ficha');
      }));
    var titulo = t.fim ? 'Fechamento' : controle ? 'Experimento sem D4' :
      ['Análise da cessão', 'Alegação do sócio', 'Proteção do bem', 'Defesa do sócio'][indice];
    host.appendChild(h('div', { class: 'page elisa' },
      h('header', {}, h('div', {}, h('a', { href: '#casos', text: '← Casos integrados' }),
        h('h1', { text: caso.titulo }), paragrafo('Direito Civil e Processo Civil · Caso fictício')), guindaste()),
      h('div', { class: 'elisa-etapa', tabindex: -1 },
        h('div', {}, h('span', { class: 'cat-ramo', text: variante.nome + ' · Etapa ' + (indice + 1) + ' de ' + t.etapas.length }),
          h('h2', { text: titulo })),
        (!t.fim || !!t.sintese) && acoes(caso.variantes.map(function (v) {
          var b = botao(v.nome, function () { trocar(v); });
          b.setAttribute('aria-pressed', String(v === variante));
          if (v === variante) { b.classList.add('on'); b.disabled = true; }
          return b;
        }))),
      t.fim ? ficha : h('div', { class: 'elisa-mesa' }, dossie(quantidade, variante), ficha),
      h('footer', {}, paragrafo('Tentativas independentes. As respostas ficam nesta aba até recarregar.'),
        acoes(UI.excluir('Excluir tentativa desta versão', 'Apaga apenas a tentativa da ' + variante.nome + '. A outra versão e os estudos livres ficam preservados.', function () {
          sessao.excluir();
          atualizar();
        })))));
    return ficha;
  }
})(window);
