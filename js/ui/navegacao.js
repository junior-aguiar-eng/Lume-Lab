/* Navegação local. A consulta e o retorno duram só nesta página, sem alterar as rotas de estudo. */
(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h, reg = L.registry;
  var lote = 24, indice, estado = inicial(), retorno;
  function inicial(texto, area) {
    return { texto: texto || '', area: area || '', assunto: '', inicio: 0 };
  }
  function normalizar(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
  }
  function indexar() {
    var itens = [], ordem = new Intl.Collator('pt-BR');
    reg.catalogo().porRota.forEach(function (mod, rota) {
      var area = reg.areas.find(function (a) { return a.id === mod.area; });
      var assuntos = mod.assuntos.map(function (id) { return reg.assuntos[id]; });
      itens.push({ mod: mod, rota: rota, area: area.nome, titulo: normalizar(mod.titulo),
        termos: [mod.titulo].concat(mod.termos, assuntos).map(normalizar) });
    });
    return itens.sort(function (a, b) {
      return ordem.compare(a.mod.titulo, b.mod.titulo) || ordem.compare(a.area, b.area);
    });
  }
  function buscar(area, assunto) {
    if (!indice) indice = indexar();
    var q = normalizar(estado.texto), exatos = [], prefixos = [], outros = [];
    indice.forEach(function (item) {
      if (area && item.mod.area !== area) return;
      if (assunto && !item.mod.assuntos.includes(assunto)) return;
      if (item.titulo === q) exatos.push(item);
      else if (item.titulo.startsWith(q)) prefixos.push(item);
      else if (item.termos.some(function (t) { return t.includes(q); })) outros.push(item);
    });
    return exatos.concat(prefixos, outros);
  }

  UI.secao = function (base, mod, visita) {
    if (visita || UI.casos.porRota.has(base)) return 'casos';
    if (mod || reg.familias.some(function (f) { return f.rota === base; })) return 'laboratorios';
    if (base === 'penal-dosimetria' || reg.familias.some(function (f) { return f.ferramentas === base; })) return 'calculadoras';
    if (!UI.site && UI.infraOrder.includes(base)) return 'projeto';
    return base;
  };
  function campo(valor) {
    return h('input', { type: 'search', class: 'cat-busca', value: valor, autocomplete: 'off',
      'aria-label': 'Buscar laboratório, sigla ou assunto', placeholder: 'Buscar laboratório, sigla ou assunto' });
  }
  function abrir(texto, area) {
    estado = inicial(texto, area);
    retorno = null;
    UI.go('laboratorios');
  }
  UI.entradaCatalogo = function () {
    var catalogo = reg.catalogo(), fam = catalogo.destaque, busca = campo('');
    var relacionados = fam ? UI.casosDaFamilia(fam) : [];
    var destaque = relacionados.length === 1 ? ' · Caso integrado · ' + relacionados[0].titulo :
      relacionados.length ? ' · ' + relacionados.length + ' casos integrados' : '';
    return h('div', { class: 'hm-copy hero' },
      h('p', { class: 'eyebrow', text: 'Preparação para a Magistratura e o ENAM' }),
      h('h1', { id: 'hm-h1', text: 'O que você quer estudar?' }),
      h('form', { role: 'search', on: { submit: function (e) { e.preventDefault(); abrir(busca.value); } } },
        busca, h('div', { class: 'actions acoes-estudo' },
          h('button', { type: 'submit', class: 'btn primary', text: 'Buscar' }),
          h('button', { type: 'button', class: 'btn', text: 'Ver todos', on: { click: function () { abrir(); } } }))),
      h('h2', { text: 'Explorar por área' }),
      reg.areas.map(function (a) {
        var n = catalogo.porArea.get(a.id).length;
        return n ? h('button', { type: 'button', class: 'cat-area', on: { click: function () { abrir('', a.id); } } },
          a.nome, h('span', {}, String(n), h('span', { class: 'sr', text: n === 1 ? ' laboratório' : ' laboratórios' }))) : null;
      }),
      fam ? h('a', { href: '#' + fam.rota, class: 'cat-destaque' },
        h('span', { class: 'eyebrow', text: 'Percurso em destaque' }), h('strong', { text: fam.nome }),
        fam.modulos.length + ' laboratórios' + destaque) : null);
  };

  UI.linkCatalogo = function (mod) {
    return h('a', { href: '#laboratorios', text: retorno && retorno.id === mod.id ? 'Voltar aos resultados' : 'Ir ao catálogo' });
  };
  UI.retomarCatalogo = function (host) {
    if (!retorno) return false;
    var alvo = host.querySelector('[data-volta]');
    var y = retorno.y;
    retorno = null;
    if (!alvo) return false;
    G.scrollTo({ top: y, behavior: 'instant' });
    alvo.focus({ preventScroll: true });
    alvo.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    return true;
  };
  function resultado(item) {
    var m = item.mod;
    return h('li', {}, h('a', { class: 'labcard', href: '#' + item.rota,
      'data-volta': retorno && retorno.id === m.id,
      on: { click: function (e) {
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) retorno = { id: m.id, y: G.scrollY };
      } } },
      h('span', { class: 'cat-ramo', text: item.area }),
      h('strong', { class: 'lc-q', text: m.titulo }),
      h('span', { class: 'lc-d', text: m.pergunta || m.sub })));
  }
  function seletor(nome, todos, itens, valor) {
    return h('select', { 'aria-label': nome }, h('option', { value: '', text: todos }),
      itens.map(function (a) { return h('option', { value: a.id, text: a.nome, selected: valor === a.id }); }));
  }
  function botao(texto, acao, principal) {
    return h('button', { type: 'button', class: principal ? 'btn primary' : 'btn', text: texto, on: { click: acao } });
  }
  function catalogo(host) {
    var busca = campo(estado.texto);
    var areas = reg.areas.filter(function (a) { return reg.catalogo().porArea.get(a.id).length; });
    var assuntos = Object.keys(reg.assuntos).filter(function (id) { return reg.catalogo().porAssunto.get(id).length; })
      .map(function (id) { return { id: id, nome: reg.assuntos[id] }; });
    var area = seletor('Área do Direito', 'Todas as áreas', areas, estado.area);
    var assunto = seletor('Assunto', 'Todos os assuntos', assuntos, estado.assunto);
    var limpar = botao('Limpar filtros', function () { area.value = assunto.value = ''; alterar(); });
    var aplicar = botao('Ver resultados', function () { fechar(true); }, true);
    aplicar.setAttribute('aria-live', 'polite');
    var filtros = h('div', { class: 'cat-filtros' }, area, assunto,
      h('div', { class: 'acoes-estudo' }, limpar, aplicar, botao('Cancelar', function () { fechar(false); })));
    var faixa = h('div', { class: 'cat-faixa' }, filtros);
    var painel = h('dialog', { class: 'cat-painel', 'aria-labelledby': 'cat-titulo' }, h('h2', { id: 'cat-titulo', text: 'Filtros' }));
    var abrirFiltros = botao('Filtros', function () {
      painel.appendChild(filtros);
      painel.showModal();
      alterar();
    });
    abrirFiltros.setAttribute('aria-haspopup', 'dialog');
    var ativos = h('p', { class: 'cat-ramo' });
    var total = h('p', { class: 'cat-total', role: 'status', tabindex: '-1' });
    var lista = h('ul', { class: 'labcards' }), vazio = h('div');
    var anterior = botao('Anterior', function () { paginar(-lote); });
    var proxima = botao('Próxima', function () { paginar(lote); });
    var paginas = h('div', { class: 'acoes-estudo' }, anterior, proxima);
    var estreita = G.matchMedia('(max-width: 700px)');
    // O evento close pode chegar depois da próxima abertura. Finalizar o rascunho na mesma tarefa.
    function fechar(confirmar) {
      painel.close();
      if (confirmar) alterar();
      else {
        area.value = estado.area;
        assunto.value = estado.assunto;
      }
      faixa.appendChild(filtros);
      if (estreita.matches) abrirFiltros.focus();
      else area.focus();
    }
    painel.addEventListener('cancel', function (e) { e.preventDefault(); fechar(false); });
    function ajustar() {
      faixa.hidden = estreita.matches;
      abrirFiltros.hidden = ativos.hidden = !estreita.matches;
      if (painel.open) fechar(false);
    }
    estreita.addEventListener('change', ajustar);
    UI.onDisposePage(function () { estreita.removeEventListener('change', ajustar); });
    // No celular a seleção é provisória até a confirmação. Esc e Cancelar descartam o rascunho.
    function alterar() {
      if (painel.open) {
        var n = buscar(area.value, assunto.value).length;
        aplicar.textContent = 'Ver ' + n + (n === 1 ? ' resultado' : ' resultados');
        return;
      }
      estado.area = area.value;
      estado.assunto = assunto.value;
      estado.texto = busca.value;
      estado.inicio = 0;
      mostrar();
    }
    function paginar(delta) {
      estado.inicio += delta;
      mostrar();
      total.focus({ preventScroll: true });
      total.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    function mostrar() {
      var itens = buscar(estado.area, estado.assunto), n = itens.length;
      var inicio = estado.inicio, fim = Math.min(inicio + lote, n);
      var nomes = [area, assunto].filter(function (s) { return s.value; })
        .map(function (s) { return s.selectedOptions[0].text; });
      abrirFiltros.textContent = nomes.length ? 'Filtros (' + nomes.length + ')' : 'Filtros';
      ativos.textContent = nomes.join(' / ');
      total.textContent = (n > lote ? (inicio + 1) + '–' + fim + ' de ' : '') +
        (n === 1 ? '1 laboratório encontrado' : n + ' laboratórios encontrados');
      UI.clear(lista);
      itens.slice(inicio, fim).forEach(function (item) { lista.appendChild(resultado(item)); });
      UI.clear(vazio);
      if (!n) vazio.appendChild(h('div', { class: 'acoes-estudo' },
        nomes.length ? botao('Remover filtros', function () { limpar.click(); busca.focus(); }) : null,
        estado.texto ? botao('Apagar busca', function () { busca.value = ''; alterar(); busca.focus(); }) : null));
      paginas.hidden = n <= lote;
      anterior.disabled = !inicio;
      proxima.disabled = fim === n;
    }
    busca.addEventListener('input', alterar);
    area.addEventListener('change', alterar);
    assunto.addEventListener('change', alterar);
    host.appendChild(h('div', { class: 'page cat-pagina' }, h('h1', { text: 'Laboratórios' }),
      busca, faixa, abrirFiltros, ativos, painel, total, lista, vazio, paginas));
    ajustar();
    mostrar();
  }
  UI.pages.laboratorios = { titulo: 'Laboratórios', render: catalogo };

  UI.pages.casos = { titulo: 'Casos integrados', render: function (host) {
    var casos = UI.casos.porId;
    var page = h('div', { class: 'page cat-pagina' },
      h('h1', { text: 'Casos integrados' }),
      h('p', { class: 'muted', text: casos.size === 1 ? '1 caso disponível' : casos.size + ' casos disponíveis' }));
    var lista = h('div', { class: 'cat-casos' });
    page.appendChild(lista);
    casos.forEach(function (caso) {
      var modulos = caso.etapas.map(function (e) { return reg.get(e.modulo); });
      var areas = new Set(modulos.map(function (m) { return m.area; }));
      var nomes = reg.areas.filter(function (a) { return areas.has(a.id); }).map(function (a) { return a.nome; });
      var fam = reg.familiaDe(modulos[0].id);
      if (fam && modulos.every(function (m) { return fam.modulos.includes(m.id); })) nomes.push(fam.nome);
      var progresso = UI.progressoCaso(caso);
      lista.appendChild(h('article', { class: 'cat-caso' },
        h('span', { class: 'cat-ramo', text: nomes.join(' / ') }),
        h('h2', { text: caso.titulo }),
        h('p', { text: progresso || UI.resumoCaso(caso) }),
        h('ol', {}, modulos.map(function (m) { return h('li', { text: m.titulo }); })),
        h('div', { class: 'acoes-estudo' },
          h('a', { class: 'btn primary', href: '#' + caso.rota, text: progresso ? 'Retomar o caso' : 'Iniciar caso' }),
          caso.desafio ? h('a', { class: 'btn', href: '#' + caso.rota + '/desafio', text: 'Abrir desafio' }) : null)));
    });
    host.appendChild(page);
  } };
  function destinos(host, titulo, rotas) {
    host.appendChild(h('div', { class: 'page cat-pagina' }, h('h1', { text: titulo }),
      h('ul', { class: 'labcards' }, rotas.map(function (rota) {
        return h('li', {}, h('a', { class: 'labcard tool', href: '#' + rota },
          h('span', { class: 'lc-q', text: UI.pages[rota].titulo })));
      }))));
  }
  UI.pages.calculadoras = { titulo: 'Calculadoras', render: function (host) {
    var ferramentas = reg.familias.filter(function (f) { return f.ferramentas; }).map(function (f) { return f.ferramentas; });
    destinos(host, 'Calculadoras', ferramentas.concat('penal-dosimetria'));
  } };
  UI.pages.projeto = { titulo: 'Sobre o projeto', render: function (host) {
    destinos(host, 'Sobre o projeto', UI.infraOrder);
  } };
})(window);
