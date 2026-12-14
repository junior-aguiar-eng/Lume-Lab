/* Casos integrados. Compila as ligações com os laboratórios, sem criar estudos ou tentativas. */
(function (G) {
  'use strict';
  var L = G.LUME, has = L.util.has;

  function exigir(condicao, mensagem) {
    if (!condicao) throw L.LumeError('config', mensagem);
  }
  function texto(s) { return typeof s === 'string' && s.trim().length > 0; }
  function identificador(s) { return typeof s === 'string' && /^[a-z][a-z0-9-]*$/.test(s); }
  function lista(itens, onde) {
    exigir(Array.isArray(itens) && itens.length > 0, 'Lista ausente ou vazia em ' + onde);
    return itens;
  }
  function campos(obj, onde) {
    exigir(obj && typeof obj === 'object' && !Array.isArray(obj), 'Campos inválidos em ' + onde);
    return Object.keys(obj);
  }
  function conferirId(item, indice, onde) {
    exigir(item && identificador(item.id), 'ID inválido em ' + onde);
    exigir(!indice.has(item.id), 'ID duplicado em ' + onde + ': ' + item.id);
  }

  function conferirFatos(fatos, onde) {
    var nomes = campos(fatos, onde);
    nomes.forEach(function (nome) {
      var valor = fatos[nome];
      exigir(/^[a-zA-Z][a-zA-Z0-9_]*$/.test(nome) &&
        (texto(valor) || typeof valor === 'boolean' || Number.isFinite(valor)), 'Fato inválido em ' + onde + ': ' + nome);
    });
    return nomes;
  }

  function variantesDoCaso(caso, percurso) {
    var variantes = new Map();
    conferirFatos(caso.fatos, caso.id);
    lista(caso.variantes, caso.id + '/variantes').forEach(function (v) {
      conferirId(v, variantes, caso.id + '/variantes');
      conferirFatos(v.fatos, caso.id + '/' + v.id).forEach(function (nome) {
        exigir(has(caso.fatos, nome), 'Fato inexistente em ' + caso.id + '/' + v.id + ': ' + nome);
      });
      var fim = v.ateEtapa === undefined ? percurso.length - 1 :
        percurso.findIndex(function (e) { return e.id === v.ateEtapa; });
      exigir(fim >= 0, 'Etapa final inexistente em ' + caso.id + '/' + v.id);
      variantes.set(v.id, {
        fatos: Object.assign({}, caso.fatos, v.fatos),
        etapas: Object.freeze(percurso.slice(0, fim + 1))
      });
    });
    return variantes;
  }

  function prepararEtapa(caso, etapa, variantes, indice) {
    var onde = caso.id + '/' + etapa.id;
    var modulo = L.registry.get(etapa.modulo);
    exigir(modulo && modulo.id === etapa.modulo, 'Módulo inexistente em ' + onde + ': ' + etapa.modulo);
    exigir(lista(etapa.premissas, onde + '/premissas').every(texto), 'Texto inválido em ' + onde + '/premissas');
    lista(etapa.fontes, onde + '/fontes').forEach(function (id) {
      exigir(texto(id) && has(L.normas, id), 'Fonte inexistente em ' + onde + ': ' + id);
    });
    lista(etapa.resultados, onde + '/resultados').forEach(function (id) {
      exigir(modulo.results.some(function (r) { return r.id === id; }), 'Resultado inexistente em ' + onde + ': ' + id);
    });
    // Entradas condicionais só são fornecidas nas variantes em que o campo existe na tela.
    var comuns = lista(campos(etapa.entradas, onde + '/entradas'), onde + '/entradas');
    var extras = etapa.entradasPorVariante === undefined ? {} : etapa.entradasPorVariante;
    campos(extras, onde + '/entradasPorVariante').forEach(function (id) {
      exigir(variantes.has(id), 'Variante inexistente em ' + onde + ': ' + id);
      exigir(indice < variantes.get(id).etapas.length, 'Entradas fora do percurso em ' + onde + '/' + id);
      campos(extras[id], onde + '/' + id).forEach(function (nome) {
        exigir(!has(etapa.entradas, nome), 'Campo repetido em ' + onde + ': ' + nome);
      });
    });
    var dadosPorVariante = new Map();
    variantes.forEach(function (variante, id) {
      if (indice >= variante.etapas.length) return;
      var fatos = variante.fatos;
      var dados = {}, origem = onde + '/' + id;
      var adicionais = has(extras, id) ? extras[id] : {};
      var nomes = comuns.concat(Object.keys(adicionais));
      nomes.forEach(function (nome) {
        var campo = modulo.vars.find(function (v) { return v.id === nome; });
        exigir(campo, 'Campo inexistente em ' + origem + ': ' + nome);
        var fato = has(adicionais, nome) ? adicionais[nome] : etapa.entradas[nome];
        exigir(texto(fato) && has(caso.fatos, fato), 'Fato inexistente em ' + origem + ': ' + fato);
        var valor = fatos[fato];
        var erro = L.checkInput(campo, valor);
        exigir(!erro, origem + '/' + campo.id + ': ' + erro);
        dados[campo.id] = valor;
      });
      // Também verificar relações entre entradas, como a ordem de duas datas.
      var saida = L.engine.run(modulo, dados, { strict: true });
      if (saida.invalid) {
        var falha = saida.errors[0];
        throw L.LumeError('config', origem + '/' + falha.var + ': ' + falha.msg);
      }
      // O motor usa o padrão de um campo oculto. O caso não pode prometer um fato descartado.
      nomes.forEach(function (nome) {
        exigir(saida.visible[nome], 'Campo oculto em ' + origem + ': ' + nome);
      });
      dadosPorVariante.set(id, dados);
    });
    exigir(dadosPorVariante.size, 'Etapa inacessível em ' + onde);
    return { modulo: modulo, etapa: etapa, dados: dadosPorVariante };
  }

  // paginas contém as rotas já ocupadas pela interface, antes do registro de casos.
  L.criarCatalogoCasos = function (casos, paginas) {
    var registro = L.registry, laboratorios = registro.catalogo();
    var ocupadas = new Set(campos(paginas, 'páginas'));
    ocupadas.add('home');
    registro.familias.forEach(function (f) {
      [f.rota, f.ferramentas].forEach(function (rota) { if (rota) ocupadas.add(rota); });
    });
    var porId = new Map(), porRota = new Map(), porModulo = new Map(), percursos = new Map();
    exigir(Array.isArray(casos), 'Lista de casos inválida');
    casos.forEach(function (caso) {
      conferirId(caso, porId, 'casos');
      exigir(texto(caso.titulo), 'Título ausente em ' + caso.id);
      exigir(Number.isSafeInteger(caso.revisao) && caso.revisao > 0, 'Revisão inválida em ' + caso.id);
      exigir(identificador(caso.rota) && !ocupadas.has(caso.rota) &&
        !laboratorios.porRota.has(caso.rota) && !porRota.has(caso.rota), 'Rota inválida ou ocupada: ' + caso.rota);
      var percurso = lista(caso.etapas, caso.id + '/etapas'), porEtapa = new Map(), modulos = new Set();
      percurso.forEach(function (etapa) {
        conferirId(etapa, porEtapa, caso.id + '/etapas');
        porEtapa.set(etapa.id, etapa);
      });
      var variantes = variantesDoCaso(caso, percurso);
      percurso.forEach(function (etapa, indice) {
        porEtapa.set(etapa.id, prepararEtapa(caso, etapa, variantes, indice));
        modulos.add(etapa.modulo);
      });
      modulos.forEach(function (id) {
        if (!porModulo.has(id)) porModulo.set(id, []);
        porModulo.get(id).push(caso);
      });
      porId.set(caso.id, caso);
      porRota.set(caso.rota, caso);
      percursos.set(caso.id, { etapas: porEtapa, variantes: variantes });
    });
    return {
      porId: porId, porRota: porRota,
      casosDoModulo: function (id) { return (porModulo.get(id) || []).slice(); },
      etapasDaVariante: function (id, variante) {
        var percurso = percursos.get(id), v = percurso && percurso.variantes.get(variante);
        return v ? v.etapas : null;
      },
      resolver: function (ref) {
        var caso = ref && porId.get(ref.caso);
        if (!caso || caso.revisao !== ref.revisao) return null;
        var destino = percursos.get(caso.id).etapas.get(ref.etapa);
        if (!destino || !destino.dados.has(ref.variante)) return null;
        return { modulo: destino.modulo, etapa: destino.etapa, dados: Object.assign({}, destino.dados.get(ref.variante)) };
      }
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
