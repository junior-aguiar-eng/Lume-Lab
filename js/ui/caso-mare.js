/* Caso integrado de Sucessões. A navegação entre laboratórios preserva a tentativa na aba. */
(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h;
  var fam = L.registry.familias.find(function (f) { return f.id === 'sucessoes'; });
  var cenarios = { base: 'Caso original', compra: 'E se o casal comprou o estúdio?', renuncia: 'E se Bento renunciou?' };
  var tentativas = {}, atual = 'base';
  var formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  function reais(v) { return formato.format(v / 100); }
  function botao(texto, acao, classe) {
    return h('button', { type: 'button', class: classe || 'btn', text: texto, on: { click: acao } });
  }
  // A visita usa as rotas existentes e só nasce do link da resposta.
  var visita = null, retomar = false;
  UI.progressoMare = function () {
    var t = tentativas[atual];
    return t && t.respostas.some(function (r) { return r !== undefined; }) ? 'Retomar · ' + cenarios[atual] + ' · Etapa ' + (t.passo + 1) + ' de 4' : '';
  };

  function explorar(i) {
    var id = fam.modulos[i];
    return h('a', { href: '#' + L.registry.route(id), text: 'Explorar o sublaboratório desta etapa',
      on: { click: function (ev) {
        if (!ev.ctrlKey && !ev.metaKey && !ev.shiftKey && !ev.altKey && ev.button === 0) {
          visita = { mod: id, cenario: atual, passo: i };
        }
      } } });
  }

  function recorte(id, c) {
    switch (id) {
      case 'civil.sucessaogeral':
        return {
          dados: { dataObito: '2025-03-12', ato: c.renuncia ? 'renuncia' : 'aceita_expressa', forma: 'escritura' },
          dica: c.renuncia ? 'Bento renunciou por escritura. Troque a forma por documento particular e confira a eficácia do ato.' :
            'Bento aceitou por escrito. Compare com a hipótese em que apenas guardou os negativos.'
        };
      case 'civil.sucessoes':
        return {
          dados: { vinculo: 'casado', regime: 'comunhao_parcial', filhos: c.n, origemFilhos: 'comuns', pctPart: c.comum ? 0 : 50 },
          dica: (c.comum ? 'O estúdio comprado integra a comunhão. Não há bens particulares.' :
            'O estúdio herdado representa 50% da herança.') +
            (c.renuncia ? ' Apenas Clara entra na divisão entre filhos.' : ' Clara e Bento participam da divisão.') +
            ' Observe a concorrência de Raul. As frações antecedem o pagamento do legado.'
        };
      case 'civil.testamentaria':
        return {
          dados: { forma: 'publico', tipoDisp: 'legado', herdeiros: 'desc', conjuge: !c.comum,
            pct: Math.round(100 * (c.valores[3] + c.corte) / c.heranca), registro: '2025-03-12' },
          dica: c.comum ? 'R$ 240 mil de R$ 450 mil correspondem a 53⅓%. O controle aceita números inteiros e simula 53%. No caso, o limite é R$ 225 mil e a redução exata é de ' + reais(c.corte) + '.' :
            'O legado de R$ 240 mil equivale a 40% dos R$ 600 mil. Aumente o percentual acima de 50% e observe o excesso.'
        };
      case 'civil.inventario':
        return {
          dados: { dataObito: '2025-03-12', consenso: true, advogado: true, incapaz: false, testamento: 'sim', autorizacao: true },
          dica: 'O juízo autorizou a escritura. Retire a autorização e observe qual via permanece disponível. Os valores da partilha continuam iguais.'
        };
    }
  }

  UI.visitaMare = function (mod) {
    var v = visita;
    visita = null;
    if (!mod) return null;
    if (!v) v = G.history.state && G.history.state.mare;
    var t = tentativas[atual];
    if (!v || v.mod !== mod.id || v.cenario !== atual || !t || t.passo !== v.passo || t.respostas[t.passo] === undefined) return null;
    // Permite avançar novamente pelo histórico, sem persistir respostas ou dados pessoais.
    try { G.history.replaceState(Object.assign({}, G.history.state, { mare: v }), ''); } catch (e) { /* arquivo local sem acesso ao histórico */ }
    var exemplo = recorte(mod.id, L.suc.casoMare(atual));
    // Inicializar com os fatos evita atribuir uma alteração ao estudante ao entrar.
    var variaveis = mod.vars.map(function (campo) {
      return Object.hasOwn(exemplo.dados, campo.id) ? Object.assign({}, campo, { def: exemplo.dados[campo.id] }) : campo;
    });
    var estudo = Object.assign({}, mod, { vars: variaveis, casoMare: true });
    var store = L.createStore(estudo, { persist: false });
    var inicial = store.result.env;
    var estado = h('span', { class: 'muted', role: 'status' });
    var restaurar = botao('Restaurar fatos do caso', function () {
      store.reset();
    });
    function atualizar() {
      var mudou = store.result.invalid || mod.vars.some(function (campo) {
        return store.value(campo.id) !== inicial[campo.id];
      });
      estado.textContent = mudou ? 'Simulação alterada. A resposta do caso foi preservada.' :
        'Somente os fatos desta etapa foram reproduzidos. Os demais campos são ilustrativos. As alterações são descartadas ao sair.';
      restaurar.disabled = !mudou;
    }
    atualizar();
    UI.onDisposePage(store.subscribe(atualizar));
    // A consulta de normas usa o cenário em exibição. Ao sair, devolver o estudo livre.
    var anterior = UI.stores[mod.id], aba = UI.tabs[mod.id];
    UI.stores[mod.id] = store;
    UI.onDisposePage(function () {
      if (anterior) UI.stores[mod.id] = anterior; else delete UI.stores[mod.id];
      if (aba) UI.tabs[mod.id] = aba; else delete UI.tabs[mod.id];
      retomar = G.location.hash === '#' + fam.caso;
    });
    var guia = h('aside', { class: 'mare-guia oque', 'aria-label': 'Exploração do caso Maré' },
      h('strong', { text: 'O arquivo da Maré · Etapa ' + (v.passo + 1) + ' de 4 · ' + cenarios[atual] }),
      h('p', { text: exemplo.dica }), estado,
      h('div', { class: 'mare-acoes' }, h('a', { class: 'btn primary', href: '#' + fam.caso, text: 'Voltar ao caso' }), restaurar));
    return { guia: guia, store: store, tab: 'lab' };
  };

  function escritura(autorizacao) {
    return L.engine.run(L.registry.get('civil.inventario'), {
      consenso: true, advogado: true, incapaz: false, testamento: 'sim', autorizacao: autorizacao
    }, { strict: true }).env.extraOk;
  }
  function etapas(c) {
    return [
      {
        cena: 'Na manhã seguinte ao enterro, Bento levou as caixas de negativos para um local seco. “Se eu desistir, a minha filha Lia fica com a minha parte?”, perguntou à irmã. Clara aceitou a herança por escrito.',
        fato: c.renuncia ? 'Antes de aceitar, Bento renunciou pura e integralmente por escritura pública, sem indicar beneficiário.' :
          'Bento escreveu à irmã que pensava em desistir. Depois, assinou uma declaração expressa de aceitação.',
        pergunta: 'Quem herda na linha descendente?',
        opcoes: ['Clara e Lia, por representação de Bento.', 'Clara e Bento, em nome próprio.', 'Apenas Clara.'],
        certa: c.renuncia ? 2 : 1,
        motivos: ['Lia não representa quem renuncia. Clara, filha de Helena, continua na sucessão.', 'A escritura de renúncia foi válida e anterior à aceitação.', 'A mensagem de Bento expressava uma dúvida. Faltava a forma exigida para renunciar.'],
        regra: 'Salvar os negativos foi um ato de conservação. Por si só, isso não configura aceitação tácita. ' +
          (c.renuncia ? 'A renúncia afasta Bento. Como Clara aceitou, Lia também não é chamada por direito próprio. Seria diferente se todos os filhos renunciassem.' :
          'A renúncia exigiria instrumento público ou termo judicial. A aceitação escrita tornou definitiva a transmissão a Bento desde a morte de Helena.'),
        bases: ['cc1804', 'cc1805', 'cc1806', 'cc1810', 'cc1811', 'cc1812']
      },
      {
        cena: 'Raul encontrou a matrícula do estúdio atrás de uma ampliação da primeira turma de fotografia. “Só aparece o nome da Helena. Isso muda a minha parte?”',
        fato: c.comum ? 'O casal comprou o estúdio durante o casamento, com recursos comuns. Só Helena constou no registro.' :
          'Helena recebeu o estúdio por herança da mãe durante o casamento.',
        pergunta: 'Qual é a meação de Raul e quanto entra na herança de Helena?',
        opcoes: ['R$ 450 mil de meação e R$ 450 mil de herança.', 'Sem meação, com R$ 900 mil de herança.', 'R$ 300 mil de meação e R$ 600 mil de herança.'],
        certa: c.comum ? 0 : 2,
        motivos: ['Essa conta trata o estúdio herdado como bem comum.', 'A reserva financeira pertence ao casal. O nome na matrícula não elimina a meação.', 'Essa conta deixa o estúdio adquirido com recursos comuns fora da comunhão.'],
        regra: (c.comum ? 'A compra onerosa com recursos comuns inclui o estúdio na comunhão. R$ 900 mil ÷ 2 = R$ 450 mil para Raul. A outra metade vai aos sucessores. Sem bens particulares, Raul não concorre com os filhos.' :
          'O estúdio herdado é particular. Dos R$ 600 mil comuns, metade já pertence a Raul. A outra metade, somada aos R$ 300 mil do estúdio, forma a herança. Segundo o STJ, Raul só concorre com os descendentes sobre os bens particulares.') +
          ' A meação fica fora do testamento.',
        bases: ['cc1659', 'cc1660', 'cc1829', 'cc1832', 'stj-resp1368123']
      },
      {
        cena: 'Na leitura do testamento público, Clara reconheceu o projeto da mãe. “Deixo R$ 240 mil à Associação Maré para que os moradores possam voltar a ver as fotografias do bairro.”',
        fato: 'O testamento é válido e contém só esse legado em dinheiro. A associação está regularmente constituída. A herança líquida é de ' + reais(c.heranca) + '.',
        pergunta: 'Quanto a associação poderá receber?',
        opcoes: ['R$ 225 mil, após redução de R$ 15 mil.', 'Os R$ 240 mil integrais.', 'Nada, porque há herdeiros necessários.'],
        certa: c.corte ? 0 : 1,
        motivos: ['O limite de R$ 225 mil pressupõe herança de R$ 450 mil.', 'O legado ultrapassa a metade disponível neste cenário.', 'A reserva legal protege metade da herança. A outra metade pode ser destinada à associação.'],
        regra: reais(c.heranca) + ' ÷ 2 = ' + reais(c.disponivel) + ' de legítima e igual valor disponível. ' +
          (c.corte ? 'Reduz-se apenas o excesso de ' + reais(c.corte) + '. O restante do legado é preservado.' :
          'O legado cabe na parte disponível. Os ' + reais(c.disponivel - c.valores[3]) + ' que Helena não destinou somam-se à legítima na sucessão legal.'),
        bases: ['cc1845', 'cc1846', 'cc1847', 'cc1967']
      },
      {
        cena: 'A associação já separou as primeiras caixas para digitalização. Todos os interessados são capazes, estão de acordo e têm assistência de advogado. Clara quer saber se pode concluir a partilha no cartório.',
        fato: 'Na ação de abertura e cumprimento do testamento, o juízo sucessório autorizou expressamente o inventário extrajudicial por sentença transitada em julgado. Não há reconhecimento de filho nem outra declaração irrevogável.',
        pergunta: 'A escritura pública é possível?',
        opcoes: ['Sim, só o consenso já bastaria.', 'Não, qualquer testamento impede a escritura.', 'Sim, com a autorização judicial e os demais requisitos atendidos.'],
        certa: escritura(true) ? 2 : 1,
        motivos: ['O consenso não dispensa o controle judicial do testamento.', 'A regra do CPC admite a via extrajudicial nas condições disciplinadas pelo CNJ.', 'Confira a autorização e o conteúdo do testamento.'],
        regra: 'O art. 610 do CPC prevê inventário judicial quando há testamento. A jurisprudência do STJ e o art. 12-B da Resolução CNJ 35 admitem a escritura nas condições presentes aqui. A família pode optar por essa via.',
        bases: ['cpc610', 'cnj-res35-12b', 'stj-resp1808767']
      }
    ];
  }
  function partilha(c) {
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
  UI.pages[fam.caso] = { titulo: 'O arquivo da Maré', aceitaArg: true, render: function (host, destino) {
    var page = h('div', { class: 'page mare' });
    host.appendChild(page);
    function mudar(id) { atual = id; desenhar('h1'); }
    function desenhar(foco) {
      var t = tentativas[atual] || (tentativas[atual] = { passo: 0, respostas: [] });
      var c = L.suc.casoMare(atual), lista = etapas(c), i = t.passo, e = lista[i], resposta = t.respostas[i];
      function ir(j) { t.passo = j; desenhar('h2'); }
      function variantes() {
        return h('div', { class: 'mare-acoes' }, Object.keys(cenarios).map(function (id) {
          var b = botao(cenarios[id], function () { mudar(id); }, id === atual ? 'btn on' : 'btn');
          b.setAttribute('aria-pressed', String(id === atual));
          var tentativa = tentativas[id];
          if (tentativa) {
            var feitas = tentativa.respostas.filter(function (r) { return r !== undefined; }).length;
            b.appendChild(h('small', { text: feitas + '/4', 'aria-label': feitas + ' de 4 respondidas' }));
          }
          return b;
        }));
      }
      var bloco = h('section', { class: 'case' },
        h('p', { class: 'eyebrow', text: 'Etapa ' + (i + 1) + ' de 4' }),
        h('h2', { text: L.registry.get(fam.modulos[i]).titulo, tabindex: '-1' }),
        h('p', { class: 'case-text', text: e.cena }), h('p', { class: 'mare-nota', text: e.fato }),
        h('h3', { text: e.pergunta }), e.opcoes.map(function (op, j) {
          var b = botao(op, function () { t.respostas[i] = j; desenhar('.mare-retorno'); }, 'opt');
          if (resposta !== undefined) {
            b.disabled = true;
            if (j === e.certa) { b.classList.add('is-truth'); b.textContent = 'Correta · ' + op; }
            else if (j === resposta) { b.classList.add('is-wrong'); b.textContent = 'Sua escolha · ' + op; }
          }
          return b;
        }));
      page.replaceChildren(h('header', { class: 'mod-head' },
        h('p', { class: 'crumb' }, h('a', { href: '#' + fam.rota, text: fam.nome }), ' › Caso integrado'),
        h('h1', { text: 'O arquivo da Maré', tabindex: '-1' }),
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
          h('p', { text: e.regra }), UI.basisChips(e.bases),
          h('p', {}, explorar(i)));
        bloco.appendChild(retorno);
        if (i === 3) {
          retorno.appendChild(h('details', {}, h('summary', { text: 'E se a autorização ainda não tivesse sido concedida?' }),
            h('p', { text: escritura(false) ? 'Escritura admitida.' : 'A família ainda não poderia lavrar a escritura. Poderia seguir em juízo ou aguardar a autorização expressa com trânsito em julgado. Os valores da partilha seriam os mesmos.' })));
          page.appendChild(partilha(c));
        }
      }
      var excluir = t.respostas.some(function (r) { return r !== undefined; }) ?
        UI.excluir('Excluir tentativa deste cenário', 'Apaga todas as respostas de “' + cenarios[atual] + '”. As outras variantes e o desafio ficam preservados.', function () {
          delete tentativas[atual];
          mudar(atual);
        }) : null;
      bloco.appendChild(h('div', { class: 'mare-acoes' },
        i ? botao('Voltar', function () { ir(i - 1); }) : null,
        resposta !== undefined ? botao('Tentar de novo', function () { delete t.respostas[i]; ir(i); }) : null,
        resposta !== undefined && i < 3 ? botao('Próxima etapa →', function () { ir(i + 1); }, 'btn primary') : null,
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
    else if (retomar) {
      retomar = false;
      page.querySelector('.mare-retorno').setAttribute('data-retomar', '');
    }
  } };
})(window);
