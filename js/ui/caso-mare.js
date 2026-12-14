/* Caso integrado de Sucessões. A navegação entre laboratórios preserva a tentativa na aba. */
(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h;
  var caso = L.mare;
  var sessao = UI.registrarCaso(caso, render, dica);
  var formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  function reais(v) { return formato.format(v / 100); }
  function botao(texto, acao, classe) {
    return h('button', { type: 'button', class: classe || 'btn', text: texto, on: { click: acao } });
  }
  function dica(etapa, variante) {
    var c = L.suc.casoMare(variante);
    switch (etapa) {
      case 'ato':
        return c.renuncia ? 'Bento renunciou por escritura. Troque a forma por documento particular e confira a eficácia do ato.' :
          'Bento aceitou por escrito. Compare com a hipótese em que apenas guardou os negativos.';
      case 'meacao':
        return (c.comum ? 'O estúdio comprado integra a comunhão. Não há bens particulares.' :
          'O estúdio herdado representa 50% da herança.') +
          (c.renuncia ? ' Apenas Clara entra na divisão entre filhos.' : ' Clara e Bento participam da divisão.') +
          ' Observe a concorrência de Raul. As frações antecedem o pagamento do legado.';
      case 'legado':
        return c.comum ? 'R$ 240 mil de R$ 450 mil correspondem a 53⅓%. O controle aceita números inteiros e simula 53%. No caso, o limite é R$ 225 mil e a redução exata é de ' + reais(c.corte) + '.' :
          'O legado de R$ 240 mil equivale a 40% dos R$ 600 mil. Aumente o percentual acima de 50% e observe o excesso.';
      case 'escritura':
        return 'O juízo autorizou a escritura. Retire a autorização e observe qual via permanece disponível. Os valores da partilha continuam iguais.';
    }
  }

  function escritura(autorizacao) {
    return L.engine.run(L.registry.get('civil.inventario'), {
      consenso: true, advogado: true, incapaz: false, testamento: 'sim', autorizacao: autorizacao
    }, { strict: true }).env.extraOk;
  }
  function etapas(c) {
    return {
      ato: {
        cena: 'Na manhã seguinte ao enterro, Bento levou as caixas de negativos para um local seco. “Se eu desistir, a minha filha Lia fica com a minha parte?”, perguntou à irmã. Clara aceitou a herança por escrito.',
        fato: c.renuncia ? 'Antes de aceitar, Bento renunciou pura e integralmente por escritura pública, sem indicar beneficiário.' :
          'Bento escreveu à irmã que pensava em desistir. Depois, assinou uma declaração expressa de aceitação.',
        pergunta: 'Quem herda na linha descendente?',
        opcoes: ['Clara e Lia, por representação de Bento.', 'Clara e Bento, em nome próprio.', 'Apenas Clara.'],
        certa: c.renuncia ? 2 : 1,
        motivos: ['Lia não representa quem renuncia. Clara, filha de Helena, continua na sucessão.', 'A escritura de renúncia foi válida e anterior à aceitação.', 'A mensagem de Bento expressava uma dúvida. Faltava a forma exigida para renunciar.'],
        regra: 'Salvar os negativos foi um ato de conservação. Por si só, isso não configura aceitação tácita. ' +
          (c.renuncia ? 'A renúncia afasta Bento. Como Clara aceitou, Lia também não é chamada por direito próprio. Seria diferente se todos os filhos renunciassem.' :
          'A renúncia exigiria instrumento público ou termo judicial. A aceitação escrita tornou definitiva a transmissão a Bento desde a morte de Helena.')
      },
      meacao: {
        cena: 'Raul encontrou a matrícula do estúdio atrás de uma ampliação da primeira turma de fotografia. “Só aparece o nome da Helena. Isso muda a minha parte?”',
        fato: c.comum ? 'O casal comprou o estúdio durante o casamento, com recursos comuns. Só Helena constou no registro.' :
          'Helena recebeu o estúdio por herança da mãe durante o casamento.',
        pergunta: 'Qual é a meação de Raul e quanto entra na herança de Helena?',
        opcoes: ['R$ 450 mil de meação e R$ 450 mil de herança.', 'Sem meação, com R$ 900 mil de herança.', 'R$ 300 mil de meação e R$ 600 mil de herança.'],
        certa: c.comum ? 0 : 2,
        motivos: ['Essa conta trata o estúdio herdado como bem comum.', 'A reserva financeira pertence ao casal. O nome na matrícula não elimina a meação.', 'Essa conta deixa o estúdio adquirido com recursos comuns fora da comunhão.'],
        regra: (c.comum ? 'A compra onerosa com recursos comuns inclui o estúdio na comunhão. R$ 900 mil ÷ 2 = R$ 450 mil para Raul. A outra metade vai aos sucessores. Sem bens particulares, Raul não concorre com os filhos.' :
          'O estúdio herdado é particular. Dos R$ 600 mil comuns, metade já pertence a Raul. A outra metade, somada aos R$ 300 mil do estúdio, forma a herança. Segundo o STJ, Raul só concorre com os descendentes sobre os bens particulares.') +
          ' A meação fica fora do testamento.'
      },
      legado: {
        cena: 'Na leitura do testamento público, Clara reconheceu o projeto da mãe. “Deixo R$ 240 mil à Associação Maré para que os moradores possam voltar a ver as fotografias do bairro.”',
        fato: 'O testamento é válido e contém só esse legado em dinheiro. A associação está regularmente constituída. A herança líquida é de ' + reais(c.heranca) + '.',
        pergunta: 'Quanto a associação poderá receber?',
        opcoes: ['R$ 225 mil, após redução de R$ 15 mil.', 'Os R$ 240 mil integrais.', 'Nada, porque há herdeiros necessários.'],
        certa: c.corte ? 0 : 1,
        motivos: ['O limite de R$ 225 mil pressupõe herança de R$ 450 mil.', 'O legado ultrapassa a metade disponível neste cenário.', 'A reserva legal protege metade da herança. A outra metade pode ser destinada à associação.'],
        regra: reais(c.heranca) + ' ÷ 2 = ' + reais(c.disponivel) + ' de legítima e igual valor disponível. ' +
          (c.corte ? 'Reduz-se apenas o excesso de ' + reais(c.corte) + '. O restante do legado é preservado.' :
          'O legado cabe na parte disponível. Os ' + reais(c.disponivel - c.valores[3]) + ' que Helena não destinou somam-se à legítima na sucessão legal.')
      },
      escritura: {
        cena: 'A associação já separou as primeiras caixas para digitalização. Todos os interessados são capazes, estão de acordo e têm assistência de advogado. Clara quer saber se pode concluir a partilha no cartório.',
        fato: 'Na ação de abertura e cumprimento do testamento, o juízo sucessório autorizou expressamente o inventário extrajudicial por sentença transitada em julgado. Não há reconhecimento de filho nem outra declaração irrevogável.',
        pergunta: 'A escritura pública é possível?',
        opcoes: ['Sim, só o consenso já bastaria.', 'Não, qualquer testamento impede a escritura.', 'Sim, com a autorização judicial e os demais requisitos atendidos.'],
        certa: escritura(true) ? 2 : 1,
        motivos: ['O consenso não dispensa o controle judicial do testamento.', 'A regra do CPC admite a via extrajudicial nas condições disciplinadas pelo CNJ.', 'Confira a autorização e o conteúdo do testamento.'],
        regra: 'O art. 610 do CPC prevê inventário judicial quando há testamento. A jurisprudência do STJ e o art. 12-B da Resolução CNJ 35 admitem a escritura nas condições presentes aqui. A família pode optar por essa via.'
      }
    };
  }
  function partilha(c, atual) {
    var base = L.suc.casoMare('base'), nomes = ['Raul', 'Clara', 'Bento', 'Associação Maré'];
    var contas = [c.particular ? reais(c.saldoP) + ' ÷ ' + (c.n + 1) : 'Sem bens particulares',
      reais(c.saldoC) + ' ÷ ' + c.n + (c.particular ? ' + ' + reais(c.saldoP) + ' ÷ ' + (c.n + 1) : '')];
    contas.push(c.renuncia ? 'Renunciou por escritura' : contas[1], c.corte ? 'R$ 240 mil − ' + reais(c.corte) : 'Legado integral');
    return h('section', { class: 'case mare-final' },
      h('h2', { text: 'A partilha da família' }),
      h('p', { text: 'A família e a associação acordaram, para este exercício, que cada massa hereditária suportará o legado na proporção de seu valor. O quadro mostra valores econômicos, sem atribuir o estúdio a uma pessoa específica.' }),
      h('h3', { text: '1 · Pagamento do legado' }),
      h('p', { text: (c.particular ? 'As duas massas têm o mesmo valor. Cada uma suporta metade do legado.' : 'Toda a herança vem dos bens comuns. Essa massa suporta o legado inteiro.') }),
      h('p', { text: 'Metade de Helena nos bens comuns — ' + reais(c.meacao) + ' − ' + reais(c.pago[0]) + ' = ' + reais(c.saldoC) + ' para ' + (c.n === 1 ? 'Clara.' : 'Clara e Bento.') }),
      c.particular ? h('p', { text: 'Bens particulares — ' + reais(c.particular) + ' − ' + reais(c.pago[1]) + ' = ' + reais(c.saldoP) + ' para Raul e ' + (c.n === 1 ? 'Clara.' : 'os dois filhos.') }) : null,
      h('h3', { text: '2 · Quinhões e legado' }),
      h('p', { text: 'Raul recebe uma quota igual à de cada filho no saldo particular, quando existe. Com até dois filhos, a reserva de um quarto não altera essa divisão.' }),
      UI.basisChips(['cc1829', 'cc1832', 'cc1835', 'stj-resp1368123']),
      c.valores.map(function (v, i) {
        var dif = v - base.valores[i];
        return h('div', { class: 'mare-linha' },
          h('div', {}, h('strong', { text: nomes[i] }), h('small', { class: 'block', text: contas[i] })),
          h('div', {}, h('strong', { text: reais(v) }), atual !== 'base' ? h('small', { class: 'block', text: dif ? (dif > 0 ? '+' : '−') + reais(Math.abs(dif)) + ' ante o original' : 'Igual ao original' }) : null));
      }),
      h('h3', { text: '3 · Conferência' }),
      h('p', { text: c.valores.map(reais).join(' + ') + ' = ' + reais(c.soma) + ' (100% da herança).' }),
      h('p', { text: 'Raul fica com ' + reais(c.meacao) + ' de meação e ' + reais(c.valores[0]) + ' de herança, totalizando ' + reais(c.meacao + c.valores[0]) + '. Somando a meação à herança inteira, voltamos aos ' + reais(c.meacao + c.soma) + ' iniciais.' }),
      h('p', { class: 'mare-nota', text: c.comum ? 'A compra elevou a meação em R$ 150 mil e reduziu a parte disponível em R$ 75 mil. Agora faltam R$ 15 mil para o orçamento original da digitalização.' :
        c.renuncia ? 'A renúncia mudou os quinhões de Clara e Raul. O patrimônio de Helena continuou o mesmo e o projeto manteve os R$ 240 mil.' :
        'O projeto recebe os R$ 240 mil. Mas o que aconteceria se a matrícula mostrasse uma compra pelo casal? E se Bento tivesse renunciado?' }));
  }
  function render(host, destino) {
    var page = h('div', { class: 'page mare' });
    host.appendChild(page);
    function mudar(variante) { sessao.selecionar(variante); desenhar('h1'); }
    function desenhar(foco) {
      var variante = sessao.variante, atual = variante.id, t = sessao.selecionar(variante);
      var c = L.suc.casoMare(atual), etapa = t.etapa, e = etapas(c)[etapa.id];
      var i = t.etapas.indexOf(etapa), total = t.etapas.length;
      var marcada = t.respostas.get(etapa.id), resposta = marcada && marcada.opcao;
      function ir(j) { t.etapa = t.etapas[j]; desenhar('h2'); }
      function variantes() {
        return h('div', { class: 'mare-acoes' }, caso.variantes.map(function (v) {
          var b = botao(v.nome, function () { mudar(v); }, v === variante ? 'btn on' : 'btn');
          b.setAttribute('aria-pressed', String(v === variante));
          var tentativa = sessao.tentativa(v.id);
          if (tentativa) {
            var feitas = tentativa.respostas.size;
            b.appendChild(h('small', { text: feitas + '/' + tentativa.etapas.length, 'aria-label': feitas + ' de ' + tentativa.etapas.length + ' respondidas' }));
          }
          return b;
        }));
      }
      var bloco = h('section', { class: 'case' },
        h('p', { class: 'eyebrow', text: 'Etapa ' + (i + 1) + ' de ' + total }),
        h('h2', { text: L.registry.get(etapa.modulo).titulo, tabindex: '-1' }),
        h('p', { class: 'case-text', text: e.cena }), h('p', { class: 'mare-nota', text: e.fato }),
        h('h3', { text: e.pergunta }), e.opcoes.map(function (op, j) {
          var b = botao(op, function () { sessao.responder(etapa, j); desenhar('.mare-retorno'); }, 'opt');
          if (resposta !== undefined) {
            b.disabled = true;
            if (j === e.certa) { b.classList.add('is-truth'); b.textContent = 'Correta · ' + op; }
            else if (j === resposta) { b.classList.add('is-wrong'); b.textContent = 'Sua escolha · ' + op; }
          }
          return b;
        }));
      page.replaceChildren(h('header', { class: 'mod-head' },
        h('p', { class: 'crumb' }, h('a', { href: '#sucessoes', text: 'Sucessões' }), ' › Caso integrado'),
        h('h1', { text: caso.titulo, tabindex: '-1' }),
        h('p', { class: 'sub', text: 'Durante quarenta anos, Helena fotografou a vida na Maré. Quando morreu, em 12 de março de 2025, deixou 18 mil negativos e um testamento. Acompanhe a família até a partilha.' })),
        variantes(),
        h('p', { class: 'muted', text: atual === 'base' ? 'Preveja o resultado de cada etapa. Nas variações, muda apenas um fato do caso original.' :
          c.comum ? 'Só muda a aquisição do estúdio. Bento continua aceitando a herança.' : 'Só muda a decisão de Bento. O estúdio continua sendo um bem herdado por Helena.' }),
        h('div', { class: 'mare-ficha' },
          h('div', {}, h('strong', { text: 'Comunhão parcial' }), h('span', { class: 'block', text: 'Helena e Raul, pais de Clara e Bento. Lia é filha de Bento.' })),
          h('div', {}, h('strong', { text: 'R$ 600 mil' }), h('span', { class: 'block', text: 'Reserva comum do casal' })),
          h('div', {}, h('strong', { text: 'R$ 300 mil' }), h('span', { class: 'block', text: c.comum ? 'Estúdio comprado pelo casal' : 'Estúdio herdado por Helena' }))),
        h('p', { class: 'muted', text: 'Caso fictício. Valores líquidos, sem dívidas, despesas pendentes, doações anteriores ou outros bens. Tributos fora da simulação.' }),
        bloco);
      if (resposta !== undefined) {
        var retorno = h('div', { class: 'mare-retorno', tabindex: '-1' },
          h('h3', { text: resposta === e.certa ? 'Você acertou.' : 'Reveja a premissa.' }),
          resposta !== e.certa ? h('p', { text: e.motivos[resposta] }) : null,
          h('p', { text: e.regra }), UI.basisChips(etapa.fontes),
          h('p', {}, sessao.explorar(etapa)));
        bloco.appendChild(retorno);
        if (etapa.id === 'escritura') {
          retorno.appendChild(h('details', {}, h('summary', { text: 'E se a autorização ainda não tivesse sido concedida?' }),
            h('p', { text: escritura(false) ? 'Escritura admitida.' : 'A família ainda não poderia lavrar a escritura. Poderia seguir em juízo ou aguardar a autorização expressa com trânsito em julgado. Os valores da partilha seriam os mesmos.' })));
          page.appendChild(partilha(c, atual));
        }
      }
      var excluir = t.respostas.size ?
        UI.excluir('Excluir tentativa deste cenário', 'Apaga todas as respostas de “' + variante.nome + '”. As outras variantes e o desafio ficam preservados.', function () {
          sessao.excluir();
          mudar(variante);
        }) : null;
      bloco.appendChild(h('div', { class: 'mare-acoes' },
        i ? botao('Voltar', function () { ir(i - 1); }) : null,
        resposta !== undefined ? botao('Tentar de novo', function () { t.respostas.delete(etapa.id); ir(i); }) : null,
        resposta !== undefined && i + 1 < total ? botao('Próxima etapa →', function () { ir(i + 1); }, 'btn primary') : null,
        excluir));
      var selecionado = page.querySelector('.mare-acoes [aria-pressed=true]');
      selecionado.parentElement.scrollLeft = selecionado.offsetLeft - selecionado.parentElement.offsetLeft - 4;
      page.appendChild(UI.desafioMare(reais, escritura));
      if (foco) {
        var alvo = page.querySelector(foco);
        alvo.focus({ preventScroll: true });
        alvo.scrollIntoView({ block: 'start' });
      }
    }
    desenhar();
    if (destino === 'desafio') page.querySelector('#mare-desafio').setAttribute('data-retomar', '');
    return page.querySelector('.mare-retorno');
  }
})(window);
