/* Vínculos das fontes. Recebe o catálogo de casos validado, sem sessões da interface. */
(function (G) {
  'use strict';
  const L = G.LUME;

  L.criarIndiceFontes = function (casos) {
    const indice = Object.create(null);
    function exigir(ok, mensagem) {
      if (!ok) throw L.LumeError('config', mensagem);
    }
    function fonte(id, onde) {
      exigir(typeof id === 'string' && Object.hasOwn(L.normas, id), 'Fonte inexistente em ' + onde + ': ' + id);
      return indice[id] ??= { laboratorios: Object.create(null), casos: [] };
    }
    function uso(id, modulo) {
      return fonte(id, modulo).laboratorios[modulo] ??= {
        regras: [], exercicios: [], contrastes: [], linhas: []
      };
    }

    // Reutiliza a deduplicação de mensagens, rodadas e grupos de microcasos.
    // Não acrescenta origens ao registro legado consumido pela ficha e pela fila.
    const modulos = new Set(L.registry.order);
    for (const modulo of modulos) {
      const m = L.registry.get(modulo);
      exigir(m && m.id === modulo, 'Laboratório inexistente: ' + modulo);
      for (const [id, itens] of Object.entries(L.fontesDoModulo(m))) {
        const destino = uso(id, modulo);
        destino.regras = itens.regras;
        destino.exercicios = itens.exercicios;
      }
    }

    // "textos" referencia trechos de lei seca. Não implica um vínculo com uma ficha.
    for (const [id, d] of Object.entries(L.divergencias)) {
      exigir(id === d.id && modulos.has(d.modulo) &&
        L.registry.get(d.modulo).divergencias?.some(item => item.id === id),
        'Destino de contraste inválido: ' + id);
      for (const papel of ['lei', 'aplicacao']) {
        exigir(Array.isArray(d[papel]) && d[papel].length, 'Contraste sem fonte: ' + id + '/' + papel);
        for (const n of new Set(d[papel])) uso(n, d.modulo).contrastes.push({ id, papel });
      }
    }

    const linhas = new Set();
    for (const l of L.linhas.dados) {
      exigir(!linhas.has(l.id), 'Linha duplicada: ' + l.id);
      linhas.add(l.id);
      exigir(modulos.has(l.modulo), 'Laboratório inexistente na linha ' + l.id + ': ' + l.modulo);
      const divergencias = L.registry.get(l.modulo).divergencias || [];
      const erros = L.linhas.validar(l, { normas: L.normas, divergencias: divergencias.map(d => d.id) });
      exigir(!erros.length, erros.join(' | '));
      function registrar(ids, tipo, periodo, extra) {
        for (const n of new Set(ids)) {
          uso(n, l.modulo).linhas.push({ id: l.id, pergunta: l.pergunta, tipo, marco: l.marco,
            de: periodo.de, ate: periodo.ate, ...extra });
        }
      }
      if (l.intervalo) registrar(l.intervalo.normas, 'intervalo', l.intervalo, { fim: l.fim });
      for (const f of l.faixas || []) {
        registrar(f.normas, 'faixa', f);
        if (f.mod) registrar(f.mod.normas, 'modulacao', f, { marcoModulacao: f.mod.marco, corte: f.mod.ate });
      }
    }

    // Uma etapa pode citar fonte alheia às regras do laboratório. Guardar o
    // contexto do caso separadamente, inclusive se houver duas visitas ao módulo.
    for (const caso of casos.porId.values()) {
      const variantes = new Map(caso.etapas.map(e => [e.id, []]));
      for (const v of caso.variantes) {
        for (const e of casos.etapasDaVariante(caso.id, v.id)) variantes.get(e.id).push(v.id);
      }
      for (const e of caso.etapas) {
        const onde = caso.id + '/' + e.id;
        exigir(modulos.has(e.modulo) && variantes.get(e.id).length, 'Etapa sem destino: ' + onde);
        for (const n of new Set(e.fontes)) {
          fonte(n, onde).casos.push({ caso: caso.id, revisao: caso.revisao, etapa: e.id,
            modulo: e.modulo, variantes: variantes.get(e.id).slice() });
        }
      }
    }
    return indice;
  };

  // A ficha só precisa dos destinos e papéis. Etapas, versões e marcos
  // permanecem na consulta detalhada de revisão.
  L.criarUsosFicha = function (casos) {
    const fichas = Object.create(null);
    for (const [id, usos] of Object.entries(L.criarIndiceFontes(casos))) {
      const laboratorios = Object.entries(usos.laboratorios).map(([modulo, u]) => ({
        modulo, regra: !!u.regras.length, exercicio: !!u.exercicios.length,
        lei: u.contrastes.some(c => c.papel === 'lei'),
        aplicacao: u.contrastes.some(c => c.papel === 'aplicacao'),
        evolucao: !!u.linhas.length
      }));
      fichas[id] = { laboratorios, casos: [...new Set(usos.casos.map(e => e.caso))] };
    }
    return fichas;
  };
})(typeof window !== 'undefined' ? window : globalThis);
