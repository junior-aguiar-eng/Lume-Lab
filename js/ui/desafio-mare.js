/* Episódio opcional da Maré. Uma tentativa em memória, independente das variantes guiadas. */
(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h;
  var pedidos = [
    'Inteiro teor da matrícula, título de aquisição e comprovantes da origem do preço.',
    'Declaração de Lia concordando com a divisão entre o pai e a tia.',
    'Orçamento atualizado da digitalização, para fixar o limite do legado.',
    'Certidão do juízo sobre a situação da sentença que autorizou a escritura.',
    'Nova declaração de consenso, com reconhecimento de firma de todos os interessados.'
  ];
  var campos = ['Meação de Raul', 'Herança líquida', 'Legado à associação', 'Herança de Raul', 'Quinhão de Clara', 'Quinhão de Bento'];
  function nova() { return { fase: 0, pedidos: [], escolhas: {}, valores: [], nota: '' }; }
  var t = nova();

  function questoes(escritura) {
    return [
      { id: 'ato', tema: 'A decisão de Bento', pergunta: 'Que orientação dar a Bento diante dos atos já praticados?',
        opcoes: ['A retirada das caixas já consumou a aceitação. Mesmo sem a carta assinada, seria tarde para renunciar.',
          'A carta de aceitação vincula Bento. Uma escritura posterior de renúncia pura não desfaz esse ato.',
          'A mensagem anterior prevalece sobre a carta se Bento a confirmar por escritura antes da partilha.'],
        certa: 1, motivo: 'Salvar os negativos foi conservação. A dúvida por mensagem não equivale a renúncia formal. A aceitação expressa por escrito é irrevogável. Lia não ocupa o lugar do pai.',
        bases: ['cc1805', 'cc1806', 'cc1812'] },
      { id: 'titulo', tema: 'Origem do estúdio', pergunta: 'Qual fundamento deve constar da retificação?',
        opcoes: ['A matrícula individual preserva o estúdio como bem particular, mas Raul tem crédito por metade do preço.',
          'O estúdio se comunica e Raul concorre com os filhos na metade de Helena porque também é herdeiro necessário.',
          'A aquisição onerosa integra a comunhão. Sem patrimônio particular, Raul recebe apenas a meação.'],
        certa: 2, motivo: 'O que a avó transmitiu foi o equipamento. O casal pagou pelo imóvel durante o casamento com recursos comuns. O registro só em nome de Helena não altera a comunicabilidade. A condição de herdeiro necessário, por si só, não dá a Raul concorrência com os filhos.',
        bases: ['cc1659', 'cc1660', 'cc1829', 'stj-resp1368123'] },
      { id: 'via', tema: 'A assinatura das 16h', pergunta: 'Como responder ao tabelião, mesmo que todos aprovem os novos valores?',
        opcoes: ['Adiar. Com o trânsito em julgado da autorização e os demais requisitos mantidos, será possível lavrar a escritura.',
          'Assinar hoje e condicionar apenas a entrega do legado ao trânsito em julgado da autorização.',
          'Remeter definitivamente à via judicial, pois a redução do legado torna insuficiente a autorização expressa.'],
        certa: escritura(false) ? 1 : 0, motivo: 'O prazo recursal ainda corre. A autorização expressa precisa constar de sentença transitada em julgado. O consenso não supre esse requisito. A redução consensual do legado, por si só, não fecha a via extrajudicial.',
        bases: ['cpc610', 'cnj-res35-12b', 'stj-resp1808767'] },
      { id: 'variacao', tema: 'Se Bento tivesse renunciado', pergunta: 'E se, em vez de assinar a aceitação, Bento tivesse renunciado pura e integralmente por escritura após salvar as caixas? Mantenha os demais fatos.',
        opcoes: ['Lia receberia o quinhão de Bento por representação e o legado manteria o mesmo teto.',
          'Clara receberia sozinha o saldo da herança e o teto do legado permaneceria igual.',
          'Clara receberia o saldo, mas a redução do número de filhos liberaria o legado integral.'],
        certa: 1, motivo: 'Clara já aceitou. A parte de Bento acresceria à dela. Lia não representa o renunciante e não é chamada por direito próprio enquanto Clara herda. A legítima global continua em metade da herança. Clara receberia R$ 225 mil.',
        bases: ['cc1810', 'cc1811', 'cc1846'] }
    ];
  }
  function centavos(texto) {
    var m = /^(?:R\$\s*)?(\d{1,6}|\d{1,3}\.\d{3})(?:,(\d{1,2}))?$/.exec(texto.trim());
    return m ? Number(m[1].replace('.', '')) * 100 + Number(((m[2] || '') + '00').slice(0, 2)) : null;
  }
  function p(texto, classe) { return h('p', { class: classe, text: texto }); }
  function diligenciasCertas() { return [0, 3].filter(function (i) { return t.pedidos[i]; }).length; }
  function autos() {
    return h('div', {},
      t.fase === 1 ? h('h3', { text: '13h10 · A minuta do inventário' }) : null,
      t.fase === 1 ? p('“Amanhã devolvemos o scanner se o contrato de R$ 240 mil não sair”, avisa a Associação Maré. Na primeira caixa, Clara encontrou uma foto da mãe ainda menina na porta do estúdio da avó. No verso, a lápis, lê-se “Para Helena, tudo o que é meu”.', 'case-text') : p('Contrato de R$ 240 mil. No verso da foto do estúdio, a avó escreveu “Para Helena, tudo o que é meu”. Consulte as peças da minuta se precisar.', 'muted'),
      t.fase === 1 ? p('Você assessora a família. Nesta versão do caso, use apenas os documentos deste desafio. A assinatura está marcada para as 16h. A minuta ainda pode mudar.') : null,
      h('details', { open: t.fase === 1 }, h('summary', { text: '01 · Declarações de família e carta de Bento' }),
        p('Helena morreu em 12/03/2025, casada com Raul em comunhão parcial. Clara e Bento são os únicos filhos, ambos comuns. Clara aceitou por escrito. Lia é filha de Bento.'),
        p('Em 14/03, Bento levou as caixas para longe de uma infiltração e escreveu “Penso em desistir. Lia ficaria com a minha parte?”. Em 18/03, assinou “Aceito a herança de minha mãe”. Hoje quer renunciar por escritura para que Lia receba em seu lugar.')),
      h('details', { open: t.fase === 1 }, h('summary', { text: '02 · Planilha do inventariante e certidão do testamento' }),
        p('Reserva comum de R$ 600 mil e estúdio de R$ 300 mil. O recorte da matrícula só indica Helena como proprietária. Raul diz que ela herdou o estúdio. Sem outros bens, dívidas, despesas ou doações. Tributos fora do exercício.'),
        p('O testamento público válido e eficaz contém apenas um legado de R$ 240 mil à Associação Maré, regularmente constituída. A minuta distribui o custo proporcionalmente entre as massas hereditárias.'),
        p('Minuta em milhares de reais · Meação de Raul 300. Herança 600, dos quais 240 para a associação, 60 para Raul, 150 para Clara e 150 para Bento.', 'mare-nota')),
      h('details', { open: t.fase === 1 }, h('summary', { text: '03 · Pasta do tabelionato' }),
        p('Todos são capazes, concordam em observar a lei e estão representados por advogado. A certidão do testamento acompanha o pedido. Na ação de abertura e cumprimento, o juízo sucessório autorizou expressamente o inventário extrajudicial. A cópia da sentença veio sem informação sobre recursos.')));
  }
  function pergunta(q) {
    return h('fieldset', { class: 'rq' }, h('legend', { text: q.pergunta }), q.opcoes.map(function (op, i) {
      return h('label', { class: 'seg' }, h('input', { type: 'radio', name: q.id, required: true, checked: t.escolhas[q.id] === i,
        on: { change: function () { t.escolhas[q.id] = i; } } }), op);
    }));
  }
  function triagem(q) {
    var aviso = p('', 'muted');
    aviso.setAttribute('role', 'status');
    function contar() { aviso.textContent = t.pedidos.filter(Boolean).length + ' de 2 diligências selecionadas.'; }
    contar();
    return h('div', {}, h('fieldset', { class: 'rq' }, h('legend', { text: 'Quais duas diligências podem alterar a partilha ou impedir a assinatura hoje?' }),
      pedidos.map(function (op, i) {
        return h('label', { class: 'seg' }, h('input', { type: 'checkbox', checked: t.pedidos[i],
          on: { change: function (ev) { t.pedidos[i] = ev.target.checked; contar(); } } }), op);
      }), aviso), pergunta(q[0]), p('Ao protocolar, suas escolhas ficam registradas. A correção vem ao final.', 'muted'));
  }
  function revisao(q) {
    var chegada = ['15h54 · A advogada percebe duas lacunas e consegue os documentos a seis minutos da assinatura.',
      '15h43 · A advogada complementa seu pedido. O último documento chega a dezessete minutos da assinatura.',
      '15h32 · Os dois documentos solicitados chegam juntos.'];
    return h('div', {}, h('h3', { text: chegada[diligenciasCertas()] }),
      p('O cartório encaminha o título completo e os comprovantes. A herança da avó incluía o equipamento, já vendido e consumido. O imóvel foi comprado durante o casamento, integralmente com recursos comuns, sem sub-rogação. Só Helena aparece no registro.', 'mare-nota'),
      p('O juízo certifica que o prazo para recorrer da autorização continua aberto e a sentença ainda não transitou em julgado. Todos concordam com a retificação que a lei exigir.'),
      pergunta(q[1]), h('h3', { text: 'Retifique a minuta' }),
      p('Informe valores em reais, sem abreviar milhares. Use zero quando nada for devido. Separe o que Raul já possuía do que ele herda.'),
      h('div', { class: 'desafio-valores' }, campos.map(function (nome, i) {
        return h('label', {}, nome, h('input', { type: 'text', inputmode: 'decimal', required: true, value: t.valores[i] || '',
          on: { input: function (ev) { t.valores[i] = ev.target.value; ev.target.setCustomValidity(''); } } }));
      })), pergunta(q[2]), pergunta(q[3]),
      h('label', {}, h('strong', { text: 'Seu parecer à família · opcional' }),
        p('Explique por que a fotografia não resolve a titularidade, quanto falta para o contrato e o que precisa ocorrer para assinar. Compare seu texto com o espelho ao final. Não há correção automática da redação.', 'muted'),
        h('textarea', { rows: 4, maxlength: 2000, value: t.nota, on: { input: function (ev) { t.nota = ev.target.value; } } })));
  }
  function conferencia(reais) {
    var c = L.suc.casoMare('compra'), v = t.valores.map(centavos);
    var gabarito = [c.meacao, c.heranca, c.valores[3], c.valores[0], c.valores[1], c.valores[2]];
    var fecha = v[0] + v[1] === c.meacao + c.heranca && v[1] === v[2] + v[3] + v[4] + v[5];
    var correta = gabarito.every(function (valor, i) { return valor === v[i]; });
    return h('div', {}, h('h3', { text: 'Memória de cálculo · ' + (correta ? 'Minuta correta' : 'Revise a minuta') }),
      p(fecha ? 'Sua conta fecha. A meação e a herança recompõem os R$ 900 mil, e os pagamentos esgotam a herança.' :
        'A conta não fecha. Confira se meação e herança somam R$ 900 mil e se a soma dos quinhões com o legado equivale à herança.'),
      campos.map(function (nome, i) {
        return h('div', { class: 'mare-linha' }, h('span', { text: nome }),
          h('strong', { text: (v[i] === gabarito[i] ? 'Confere · ' : 'Você indicou ' + reais(v[i]) + ' → ') + reais(gabarito[i]) }));
      }),
      p('Na minuta, o estúdio era particular. Depois de descontar R$ 120 mil de legado de cada massa, Raul concorria sobre R$ 180 mil particulares e herdava um terço. A compra elimina essa massa.'),
      p('1. Somam-se o estúdio e a reserva. Dos R$ 900 mil comuns, metade já pertence a Raul. Só os ' + reais(c.heranca) + ' de Helena passam pela sucessão.'),
      p('2. A metade disponível cai de R$ 300 mil para ' + reais(c.disponivel) + '. Do legado de R$ 240 mil, reduz-se só o excesso de ' + reais(c.corte) + '. Esse é o déficit da digitalização.'),
      p('3. Restam ' + reais(c.saldoC) + ' para os dois filhos. Dividindo por dois, cada um recebe ' + reais(c.valores[1]) + '. Raul não recebe uma segunda parcela.'),
      UI.basisChips(['cc1845', 'cc1846', 'cc1847', 'cc1967']));
  }
  function espelho(q, reais) {
    var acertos = diligenciasCertas();
    return h('div', {}, p('16h · Clara liga para a associação. “Ainda podemos salvar o projeto, mas vamos ter de renegociar o contrato.”', 'case-text'),
      h('h3', { text: 'Diligências · ' + acertos + ' de 2 identificadas' }),
      pedidos.map(function (nome, i) { return t.pedidos[i] ? p('Você pediu · ' + nome) : null; }),
      p('O título e a origem do pagamento esclarecem se o imóvel se comunica. A certidão judicial esclarece se já é possível assinar. Nem a anuência de Lia nem a repetição do consenso resolvem essas dúvidas. O orçamento não fixa a parte disponível.'),
      q.map(function (item, i) {
        var escolha = t.escolhas[item.id], ok = escolha === item.certa;
        return h('div', {}, h('h3', { text: item.tema + (ok ? ' · Acertou' : ' · Reveja') }),
          p('Sua resposta · ' + item.opcoes[escolha]), ok ? null : p('Conclusão · ' + item.opcoes[item.certa], 'mare-nota'),
          p(item.motivo), UI.basisChips(item.bases), i === 1 ? conferencia(reais) : null);
      }),
      h('h3', { text: 'Compare o parecer' }),
      t.nota.trim() ? h('blockquote', { class: 'mare-nota', text: t.nota }) : null,
      p('“A dedicatória mostra a história da família. A escritura e os comprovantes mostram que o casal comprou o imóvel. Com a meação de Raul fora da herança, faltam R$ 15 mil para o projeto. Vamos negociar o prazo do scanner e remarcar a assinatura após o trânsito em julgado da autorização.”'));
  }

  UI.desafioMare = function (reais, escritura) {
    var area = h('section', { class: 'case desafio', 'aria-labelledby': 'mare-desafio' });
    var q = questoes(escritura);
    function mudar(fase) {
      t.fase = fase;
      desenhar();
      area.querySelector('h2').focus();
    }
    function enviar(ev) {
      ev.preventDefault();
      var form = ev.currentTarget;
      if (t.fase === 1 && t.pedidos.filter(Boolean).length !== 2) {
        form.querySelector('[role=status]').textContent = 'Selecione exatamente duas diligências para protocolar.';
        form.querySelector('input').focus();
        return;
      }
      if (t.fase === 2) {
        var entradas = form.querySelectorAll('input[type=text]');
        for (var i = 0; i < entradas.length; i++) {
          if (centavos(t.valores[i]) === null) {
            entradas[i].setCustomValidity('Informe um valor em reais de 0 a 999.999,99. Exemplo: 10.000,50.');
            entradas[i].reportValidity();
            return;
          }
        }
      }
      mudar(t.fase + 1);
    }
    function desenhar() {
      var fase = t.fase;
      area.replaceChildren(p('Desafio avançado · ' + ['Episódio opcional', '1 de 2 · Diligências', '2 de 2 · Parecer', 'Espelho comentado'][fase], 'eyebrow'),
        h('h2', { id: 'mare-desafio', tabindex: '-1', text: 'A escritura das 16h' }));
      if (!fase) {
        area.append(p('A família está a poucas horas de assinar. Uma fotografia antiga põe a minuta em dúvida. Que documentos você pediria antes de liberar a partilha?'),
          h('button', { class: 'btn primary', type: 'button', text: 'Aceitar desafio', on: { click: function () { mudar(1); } } }));
        return;
      }
      area.appendChild(UI.excluir('Excluir tentativa do desafio',
        'Apaga as diligências, as respostas e o parecer desta tentativa. As etapas guiadas continuam como estão.',
        function () { t = nova(); mudar(0); }));
      var voltar = h('button', { class: 'btn', type: 'button', text: 'Voltar à etapa do caso', on: { click: function () {
        area.closest('.mare').querySelector('.case h2').focus();
      } } });
      if (fase === 3) {
        area.append(espelho(q, reais), h('div', { class: 'mare-acoes' },
          h('button', { class: 'btn', type: 'button', text: 'Refazer apenas o desafio',
            on: { click: function () { t = nova(); mudar(1); } } }), voltar));
      } else {
        area.append(h('form', { autocomplete: 'off', on: { submit: enviar } }, autos(), fase === 1 ? triagem(q) : revisao(q),
          p('A tentativa fica nesta aba até você recarregar ou fechar a página.', 'muted'),
          h('div', { class: 'mare-acoes' }, h('button', { type: 'submit', class: 'btn primary',
            text: fase === 1 ? 'Protocolar diligências' : 'Entregar parecer e ver espelho' }), voltar)));
      }
    }
    desenhar();
    return area;
  };
})(window);
