/* Interações sem viagem ao controlador entre início e pintura. */
async function medir(percurso) {
  const $ = s => document.querySelector(s);
  const quadro = () => new Promise(r => requestAnimationFrame(r));
  const medidas = {};
  async function marco(nome, pronto, inicio = 0) {
    while (!pronto()) {
      if (performance.now() - inicio > 30000) throw Error('Tempo excedido em ' + nome);
      await quadro();
    }
    await quadro();
    await quadro();
    const ms = performance.now() - inicio;
    const doc = performance.getEntriesByType('navigation')[0];
    const rede = performance.getEntriesByType('resource').filter(x => x.transferSize);
    medidas[nome] = { ms, pedidos: 1 + rede.length,
      bytes: rede.reduce((s, x) => s + x.encodedBodySize, doc.encodedBodySize) };
  }
  function botao(texto) {
    const b = [...document.querySelectorAll('#main button')].find(x => x.textContent === texto);
    if (!b || b.disabled) throw Error(texto);
    b.click();
  }
  if (percurso === 'home') {
    await marco('inicio', () => $('.hm-cta a[href="#laboratorios"]'));
    $('.hm-cta a[href="#laboratorios"]').click();
    await marco('catalogo', () => $('.cat-total'));
  } else if (percurso === 'assuntos') {
    const r = LUME.registry;
    const ids = [...r.catalogo().porAssunto.values()].map(lista => lista[0]?.id).filter(Boolean);
    ids.push(r.order.at(-1));
    for (const visita of ['primeira', 'retorno']) {
      for (const id of new Set(ids)) {
        const inicio = performance.now();
        location.hash = r.route(id);
        await marco(visita + '/' + id, () => $('.mod-head h1')?.textContent === r.get(id).titulo, inicio);
      }
    }
  } else if (percurso === 'caso-guindaste') {
    function decidir(letra, prova) {
      $('.elisa-ficha input[value="' + letra + '"]').click();
      if (prova) $('.elisa-ficha select').value = prova;
      botao('Conferir decisão');
      if (!$('.elisa-comentario h2').textContent.includes('correta')) throw Error('Decisão');
    }
    await marco('direta', () => $('.elisa-ficha'));
    decidir('B', 'D2');
    await marco('primeiraDecisao', () => $('.elisa-comentario'));
    for (const [n, letra] of [[3, 'C'], [4, 'A'], [5, 'C']]) {
      const inicio = performance.now();
      botao('Ver D' + n + ' →');
      await marco('D' + n, () => $('.elisa-ficha select'), inicio);
      decidir(letra, 'D' + n);
      if (n === 4) {
        botao('Retirar D4');
        decidir('B');
        botao('Restaurar D4');
      }
    }
    botao('Não');
    botao('Fechar sem consulta');
    ['efeito0', 'causa0', 'efeito1', 'causa1'].forEach((nome, i) =>
      $('.elisa-ficha input[name=' + nome + '][value="' + [1, 0, 0, 1][i] + '"]').click());
    botao('Conferir as frases');
    await marco('fim', () => $('.elisa-fim')?.textContent.includes('2 de 2'));
  } else {
    await marco('direta', () => $('.mare-ficha'));
    for (const [i, resposta] of [1, 2, 1, 2].entries()) {
      if (i) {
        const inicio = performance.now();
        botao('Próxima etapa →');
        await marco('etapa' + (i + 1), () => $('.mare .opt:not(:disabled)'), inicio);
      }
      document.querySelectorAll('.mare .opt')[resposta].click();
      if (!$('.mare-retorno').textContent.includes('Você acertou')) throw Error('Maré');
      if (!i) await marco('primeiraDecisao', () => $('.mare-retorno'));
    }
    await marco('fim', () => $('.mare-final')?.textContent.includes('600.000'));
  }
  return medidas;
}
