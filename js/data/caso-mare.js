/* Dados fornecidos aos laboratórios. A partilha e os valores exatos continuam no domínio sucessório. */
(function (G) {
  'use strict';
  var L = G.LUME;
  function recorte(id) {
    var c = L.suc.casoMare(id);
    return {
      ato: c.renuncia ? 'renuncia' : 'aceita_expressa', filhos: c.n,
      pctPart: c.comum ? 0 : 50, conjuge: !c.comum,
      // O controle de Testamento aceita percentuais inteiros. A narrativa conserva a fração exata.
      pct: Math.round(100 * (c.valores[3] + c.corte) / c.heranca)
    };
  }
  var base = recorte('base');
  function variante(id, nome) {
    var dados = recorte(id), fatos = {};
    Object.keys(dados).forEach(function (k) { if (dados[k] !== base[k]) fatos[k] = dados[k]; });
    return { id: id, nome: nome, fatos: fatos };
  }
  L.mare = {
    id: 'mare', revisao: 1, rota: 'sucessoes-caso', titulo: 'O arquivo da Maré', desafio: true,
    resumo: 'Quatro etapas e duas variações',
    pergunta: 'Helena deixou R$ 240 mil para preservar a memória do bairro. A família pode cumprir o testamento por inteiro?',
    fatos: Object.assign({
      obito: '2025-03-12', formaRenuncia: 'escritura', vinculo: 'casado', regime: 'comunhao_parcial',
      origemFilhos: 'comuns', formaTestamento: 'publico', tipoDisp: 'legado', herdeiros: 'desc',
      registro: '2025-03-12', consenso: true, advogado: true, incapaz: false, testamento: 'sim', autorizacao: true
    }, base),
    variantes: [
      variante('base', 'Caso original'),
      variante('compra', 'E se o casal comprou o estúdio?'),
      variante('renuncia', 'E se Bento renunciou?')
    ],
    etapas: [
      { id: 'ato', modulo: 'civil.sucessaogeral', premissas: ['Clara aceitou a herança por escrito.'],
        entradas: { dataObito: 'obito', ato: 'ato' },
        entradasPorVariante: { renuncia: { forma: 'formaRenuncia' } },
        fontes: ['cc1804', 'cc1805', 'cc1806', 'cc1810', 'cc1811', 'cc1812'], resultados: ['ato'] },
      { id: 'meacao', modulo: 'civil.sucessoes', premissas: ['Comunhão parcial', 'Filhos comuns'],
        entradas: { vinculo: 'vinculo', regime: 'regime', filhos: 'filhos', origemFilhos: 'origemFilhos', pctPart: 'pctPart' },
        fontes: ['cc1659', 'cc1660', 'cc1829', 'cc1832', 'stj-resp1368123'], resultados: ['concorreTxt', 'conjShare'] },
      { id: 'legado', modulo: 'civil.testamentaria', premissas: ['Testamento público com um único legado em dinheiro.'],
        entradas: { forma: 'formaTestamento', tipoDisp: 'tipoDisp', herdeiros: 'herdeiros', conjuge: 'conjuge', pct: 'pct', registro: 'registro' },
        fontes: ['cc1845', 'cc1846', 'cc1847', 'cc1967'], resultados: ['disponivel', 'disposicoes'] },
      { id: 'escritura', modulo: 'civil.inventario', premissas: ['Autorização judicial expressa com trânsito em julgado.'],
        entradas: { dataObito: 'obito', consenso: 'consenso', advogado: 'advogado', incapaz: 'incapaz',
          testamento: 'testamento', autorizacao: 'autorizacao' },
        fontes: ['cpc610', 'cnj-res35-12b', 'stj-resp1808767'], resultados: ['via'] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
