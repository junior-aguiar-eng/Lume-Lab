/* Adaptador exclusivo do ensaio. Os dados do estudante nunca escolhem uma URL. */
function instalar(L, indice, catalogo) {
  'use strict';
  const UI = L.ui, reg = L.registry;
  const instaladas = new Set(), pedidos = new Map();
  reg.modules = catalogo;
  reg.order = Object.keys(catalogo);
  // Os usos e as divergências já foram indexados na ordem do build. Conservar
  // a identidade dos cartões nos mapas do catálogo e na busca.
  reg.register = m => {
    const alvo = reg.get(m.id);
    if (!alvo || alvo.rules) throw Error('Registro incompatível');
    return Object.assign(alvo, m);
  };

  function obter(n) {
    if (pedidos.has(n)) return pedidos.get(n);
    const pedido = new Promise((resolve, reject) => {
      const [nome, integridade] = indice.partes[n];
      const script = document.createElement('script');
      script.src = nome;
      script.integrity = integridade;
      script.onload = () => {
        script.remove();
        try {
          script.instalar();
          instaladas.add(n);
          resolve();
        } catch (erro) { reject(erro); }
      };
      script.onerror = () => { script.remove(); reject(Error('Parte indisponível')); };
      document.head.append(script);
    }).finally(() => pedidos.delete(n));
    pedidos.set(n, pedido);
    return pedido;
  }

  let sequencia = 0;
  const aviso = document.createElement('div');
  aviso.setAttribute('role', 'alert');
  // Fora da grade de duas colunas para não deslocar o conteúdo sob o menu.
  Object.assign(aviso.style, { position: 'fixed', bottom: '1rem', right: '1rem',
    background: 'var(--surface)', maxWidth: 'min(32rem, 90vw)', zIndex: 60 });
  document.body.append(aviso);
  function cancelar() {
    sequencia++;
    aviso.replaceChildren();
  }
  document.addEventListener('click', e => {
    if (!aviso.contains(e.target)) cancelar();
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cancelar(); });
  function solicitar(rotulo, ids, confirmar) {
    cancelar();
    const vez = sequencia, destino = location.hash;
    const atual = () => vez === sequencia && destino === location.hash;
    const faltam = [...new Set(ids)].filter(n => !instaladas.has(n));
    if (!faltam.length) return confirmar();
    aviso.textContent = 'Carregando ' + rotulo + '…';
    return Promise.all(faltam.map(obter)).then(() => {
      if (!atual()) return;
      aviso.replaceChildren();
      confirmar();
    }).catch(() => {
      if (!atual()) return;
      const repetir = UI.h('button', { type: 'button', class: 'btn', text: 'Tentar novamente',
        on: { click: () => solicitar(rotulo, ids, confirmar) } });
      aviso.replaceChildren('Não foi possível carregar ' + rotulo +
        ' nesta versão. Recarregar encerra as tentativas da aba. ', repetir);
      repetir.focus();
    });
  }

  const textos = ids => ids.flatMap(id => L.normaTexto[id] || []).map(k => indice.texto[k]);
  const abrirFicha = UI.openNorma, abrirLei = UI.openLeiSeca;
  UI.openNorma = (id, opcoes) => {
    const partes = textos([id]);
    if (Object.hasOwn(indice.ficha, id)) partes.push(indice.ficha[id]);
    return solicitar('a fonte ' + L.normas[id].ref, partes, () => abrirFicha(id, opcoes));
  };
  UI.openLeiSeca = (id, ...args) => {
    const mod = id || reg.byRoute(location.hash.slice(1))?.id;
    const chaves = L.leiSeca[mod]?.blocos.flatMap(b => b.itens) || [];
    return solicitar('a lei seca', chaves.map(k => indice.texto[k]), () => abrirLei(id, ...args));
  };
  function visao(view, exibir) {
    if (view.type !== 'map' || view.abrirReferencia) return exibir();
    return solicitar('os textos do mapa', textos(view.items.flatMap(i => i.b || [])), exibir);
  }
  function laboratorio(id) {
    const partes = [indice.modulo[id]];
    // As cópias sintéticas são dados puros. O cálculo é registrado pelo módulo real.
    if (reg.get(id).assuntos[0] === 'recursos') partes.push(indice.modulo['pc.recursos']);
    return partes;
  }
  function referencia(caso, variante, etapa) {
    return { caso: caso.id, revisao: caso.revisao, variante, etapa: etapa.id };
  }
  function avancar(sessao, tentativa, etapa, atualizar) {
    if (!tentativa.etapas.includes(etapa)) throw Error('Etapa fora da variante');
    const ref = referencia(sessao.caso, sessao.variante.id, etapa);
    return solicitar(reg.get(etapa.modulo).titulo, laboratorio(etapa.modulo), () => {
      if (sessao.variante.id !== ref.variante || sessao.tentativa(ref.variante) !== tentativa) return;
      if (!UI.casos.resolver(ref)) throw Error('Etapa incompatível');
      tentativa.etapa = etapa;
      atualizar();
    });
  }
  function rota(exibir) {
    const r = location.hash.slice(1) || 'home', base = r.split('/')[0];
    const caso = UI.casos.porRota.get(base), mod = reg.byRoute(r);
    const ids = [];
    if (mod) ids.push(...laboratorio(mod.id));
    if (Object.hasOwn(indice.dependencias, base)) ids.push(...laboratorio(indice.dependencias[base]));
    if (base === 'sucessoes-calculadoras') {
      // A consulta de partilha lê diretamente fichas e textos do acervo real.
      for (const mapa of [indice.ficha, indice.texto]) {
        for (const k in mapa) if (!k.startsWith('ensaio')) ids.push(mapa[k]);
      }
    }
    if (caso) {
      ids.push(indice.caso[base], ...laboratorio(caso.etapas[0].modulo));
    }
    return solicitar(mod?.titulo || UI.pages[base]?.titulo || 'o início', ids, () => {
      if (caso && !UI.casos.resolver(referencia(caso, caso.variantes[0].id, caso.etapas[0]))) {
        throw Error('Etapa inicial incompatível');
      }
      exibir();
    });
  }
  L.ensaio = { ...indice, rota, avancar, visao };
}
