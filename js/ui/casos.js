/* Sessões de casos na aba. O histórico leva apenas a referência da visita, sem respostas. */
(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h;
  var sessoes = new Map(), pendente = null;

  function novaTentativa(etapas) {
    var atual = etapas[0];
    return {
      respostas: new Map(),
      get etapas() { return etapas; },
      get etapa() { return atual; },
      set etapa(destino) {
        if (!etapas.includes(destino)) throw L.LumeError('config', 'Etapa fora do percurso desta variante');
        atual = destino;
      }
    };
  }

  UI.registrarCaso = function (caso, render, dica) {
    if (sessoes.has(caso.id)) throw L.LumeError('config', 'Caso duplicado: ' + caso.id);
    var tentativas = new Map();
    var sessao = {
      caso: caso, render: render, dica: dica, variante: caso.variantes[0], retomar: false,
      tentativa: function (id) { return tentativas.get(id); },
      selecionar: function (variante) {
        if (!caso.variantes.includes(variante)) throw L.LumeError('config', 'Variante desconhecida em ' + caso.id);
        sessao.variante = variante;
        if (!tentativas.has(variante.id)) {
          tentativas.set(variante.id, novaTentativa(UI.casos.etapasDaVariante(caso.id, variante.id)));
        }
        return tentativas.get(variante.id);
      },
      excluir: function () { tentativas.delete(sessao.variante.id); },
      responder: function (etapa, opcao) {
        var t = tentativas.get(sessao.variante.id);
        if (!t || !t.etapas.includes(etapa)) throw L.LumeError('config', 'Resposta fora do percurso desta variante');
        // Outra resposta ou uma nova tentativa invalida até o histórico da mesma etapa.
        var chave = G.crypto.getRandomValues(new Uint32Array(3)).join('-');
        t.respostas.set(etapa.id, { opcao: opcao, chave: chave });
      },
      explorar: function (etapa) {
        var variante = sessao.variante.id, t = tentativas.get(variante);
        if (!t || !t.etapas.includes(etapa) || !t.respostas.has(etapa.id)) return null;
        var resposta = t.respostas.get(etapa.id);
        return h('a', { href: '#' + L.registry.route(etapa.modulo), text: 'Explorar o sublaboratório desta etapa',
          on: { click: function (ev) {
            if (!ev.ctrlKey && !ev.metaKey && !ev.shiftKey && !ev.altKey && ev.button === 0) {
              pendente = { caso: caso.id, revisao: caso.revisao, variante: variante, etapa: etapa.id, chave: resposta.chave };
            }
          } } });
      }
    };
    sessoes.set(caso.id, sessao);
    return sessao;
  };

  UI.iniciarCasos = function () {
    UI.casos = L.criarCatalogoCasos(Array.from(sessoes.values(), function (s) { return s.caso; }), UI.pages);
    sessoes.forEach(function (s) {
      UI.pages[s.caso.rota] = {
        titulo: s.caso.titulo, aceitaArg: !!s.caso.desafio,
        render: function (host, arg) {
          var retomar = s.retomar;
          s.retomar = false;
          var resposta = s.render(host, retomar ? null : arg);
          if (retomar && resposta) resposta.setAttribute('data-retomar', '');
        }
      };
    });
  };
  UI.casosDaFamilia = function (fam) {
    var casos = new Set();
    fam.modulos.forEach(function (id) {
      UI.casos.casosDoModulo(id).forEach(function (c) { casos.add(c); });
    });
    return Array.from(casos);
  };
  UI.resumoCaso = function (caso) {
    return caso.resumo || (caso.etapas.length === 1 ? '1 etapa' : caso.etapas.length + ' etapas');
  };
  UI.progressoCaso = function (caso) {
    var s = sessoes.get(caso.id), t = s.tentativa(s.variante.id);
    if (!t || !t.respostas.size) return '';
    return 'Retomar · ' + (s.variante.nome || s.variante.id) + ' · Etapa ' + (t.etapas.indexOf(t.etapa) + 1) + ' de ' + t.etapas.length;
  };

  UI.visitaCaso = function (mod) {
    var ref = pendente || (G.history.state && G.history.state.visitaCaso);
    pendente = null;
    if (!mod || !ref) return null;
    var destino = UI.casos.resolver(ref);
    if (!destino || destino.modulo !== mod) return null;
    var s = sessoes.get(ref.caso), caso = s.caso, t = s.tentativa(ref.variante);
    var resposta = t && t.respostas.get(ref.etapa);
    if (!resposta || resposta.chave !== ref.chave) return null;
    s.variante = caso.variantes.find(function (v) { return v.id === ref.variante; });
    t.etapa = destino.etapa;
    try { G.history.replaceState(Object.assign({}, G.history.state, { visitaCaso: ref }), ''); }
    catch (e) { /* O retorno pelo link também funciona sem acesso ao histórico local. */ }

    var variaveis = mod.vars.map(function (campo) {
      return Object.hasOwn(destino.dados, campo.id) ? Object.assign({}, campo, { def: destino.dados[campo.id] }) : campo;
    });
    var estudo = Object.assign({}, mod, { vars: variaveis, visitaCaso: true });
    var store = L.createStore(estudo, { persist: false });
    var inicial = store.result.env;
    var estado = h('span', { class: 'muted', role: 'status' });
    var restaurar = h('button', { type: 'button', class: 'btn', text: 'Restaurar fatos do caso', on: { click: store.reset } });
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
    // A ficha de norma consulta o estudo em exibição. Restaurar a aba e o estudo livre ao sair.
    var anterior = UI.stores[mod.id], aba = UI.tabs[mod.id];
    UI.stores[mod.id] = store;
    UI.onDisposePage(function () {
      if (anterior) UI.stores[mod.id] = anterior; else delete UI.stores[mod.id];
      if (aba) UI.tabs[mod.id] = aba; else delete UI.tabs[mod.id];
      s.retomar = G.location.hash.split('/')[0] === '#' + caso.rota;
    });
    var numero = t.etapas.indexOf(t.etapa) + 1;
    var guia = h('aside', { class: 'mare-guia oque', 'aria-label': 'Exploração de ' + caso.titulo },
      h('strong', { text: caso.titulo + ' · Etapa ' + numero + ' de ' + t.etapas.length + ' · ' + (s.variante.nome || s.variante.id) }),
      s.dica ? h('p', { text: s.dica(t.etapa.id, s.variante.id) }) : null, estado,
      h('div', { class: 'mare-acoes' }, h('a', { class: 'btn primary', href: '#' + caso.rota, text: 'Voltar ao caso' }), restaurar));
    return { guia: guia, store: store, tab: 'lab' };
  };
})(window);
