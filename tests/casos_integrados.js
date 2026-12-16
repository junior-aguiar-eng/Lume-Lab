/* ARQ-4. O executor Node já carregou os laboratórios e as fontes reais.
   Os percursos sintéticos não são narrativas jurídicas nem entram na distribuição. */
'use strict';
const assert = require('node:assert/strict');

module.exports = function (L) {
  const elisa = L.criarCatalogoCasos([L.mare, L.guindaste], {});
  const destino = (etapa, variante = 'base') => elisa.resolver({ caso: 'guindaste', revisao: 1, variante, etapa });
  function simular(d, mudanca = {}) {
    const saida = L.engine.run(d.modulo, { ...d.dados, ...mudanca }, { strict: true });
    assert.equal(!!saida.invalid, false);
    return Object.fromEntries(saida.results.filter(r => !r.hidden).map(r => [r.id, r.value]));
  }
  assert.deepEqual(elisa.etapasDaVariante('guindaste', 'tardia').map(e => e.id), ['vicio', 'prazo']);
  for (const id of ['cautelar', 'recurso']) assert.equal(destino(id, 'tardia'), null);
  for (const id of ['vicio', 'prazo']) {
    assert.deepEqual(destino(id, 'tardia').dados, { ...destino(id).dados, referencia: '2026-09-09' });
  }
  for (const variante of ['base', 'tardia']) {
    const vicio = simular(destino('vicio', variante)), prazo = simular(destino('prazo', variante));
    assert.equal(vicio.espTxt, 'Anulabilidade');
    assert.equal(vicio.last, '2026-09-08');
    assert.equal(prazo.limite, vicio.last);
    assert.equal(prazo.natTxt, 'Decadência');
    assert.equal(prazo.situ, variante === 'base' ? 'Em curso' : 'Consumada');
  }
  assert.equal(simular(destino('cautelar')).resultado, 'Tutela concedida');
  assert.equal(simular(destino('cautelar'), { perigo: false }).motivo, 'Falta o perigo de dano');
  const recurso = simular(destino('recurso'));
  assert.deepEqual([recurso.recursoTxt, recurso.dias, recurso.fim], ['Agravo de instrumento', 15, '2026-10-02']);
  const fontes = L.guindaste.etapas.flatMap(e => e.fontes);
  for (const n of [240, 297, 301, 312, 995, 1003]) {
    assert.ok(fontes.includes('cpc' + n));
    assert.equal(L.normas['cpc' + n].st, 'conferida');
  }

  const paginas = { laboratorios: {}, casos: {}, calculadoras: {} };
  const civil = 'civil.invalidade', processo = 'pc.tutelas';
  const exemplo = {
    id: 'ensaio', revisao: 2, titulo: 'Percurso sintético', rota: 'ensaio-entre-areas',
    fatos: { vicio: 'erro', ato: '2022-05-10', referencia: '2025-04-02', risco: true },
    variantes: [{ id: 'base', fatos: {} }, { id: 'outra', fatos: { risco: false } }],
    etapas: [
      { id: 'inicial', modulo: civil, premissas: ['Dados iniciais de teste'],
        entradas: { defeito: 'vicio', dataNegocio: 'ato' }, fontes: ['cc171'], resultados: ['espTxt'] },
      { id: 'meio', modulo: processo, premissas: ['Risco informado pela variante'],
        entradas: { perigo: 'risco' }, fontes: ['cpc300'], resultados: ['resultado'] },
      { id: 'retorno', modulo: civil, premissas: ['Reutilizar o ato em outra data de referência'],
        entradas: { dataNegocio: 'ato', referencia: 'referencia' }, fontes: ['cc178'], resultados: ['situacao'] }
    ]
  };
  const segundo = {
    id: 'outro', revisao: 2, titulo: 'Segundo ensaio', rota: 'outro-percurso',
    fatos: { vicio: 'dolo', ato: '2024-01-15' }, variantes: [{ id: 'base', fatos: {} }],
    etapas: [exemplo.etapas[0]]
  };
  const catalogo = L.criarCatalogoCasos([exemplo, segundo], paginas);
  const ref = { caso: 'ensaio', revisao: 2, variante: 'base', etapa: 'inicial' };
  const resolver = alteracoes => catalogo.resolver({ ...ref, ...alteracoes });

  assert.deepEqual(catalogo.casosDoModulo(civil).map(c => c.id), ['ensaio', 'outro']);
  assert.deepEqual(catalogo.casosDoModulo(processo).map(c => c.id), ['ensaio']);
  assert.deepEqual(catalogo.casosDoModulo('ca.pad'), []);
  assert.equal(L.registry.byRoute('ca-pad').id, 'ca.pad');
  assert.equal(catalogo.porRota.get(exemplo.rota).id, exemplo.id);
  assert.deepEqual(catalogo.porId.get('ensaio').etapas.map(e => resolver({ etapa: e.id }).modulo.area),
    ['civil', 'pc', 'civil']);
  assert.equal(resolver().modulo, L.registry.get(civil));
  assert.deepEqual(resolver().dados, { defeito: 'erro', dataNegocio: '2022-05-10' });
  assert.deepEqual(resolver({ etapa: 'retorno' }).dados, { dataNegocio: '2022-05-10', referencia: '2025-04-02' });
  assert.equal(resolver({ etapa: 'meio', variante: 'outra' }).dados.perigo, false);
  assert.equal(resolver({ etapa: 'meio' }).dados.perigo, true);
  assert.deepEqual(resolver({ caso: 'outro' }).dados, { defeito: 'dolo', dataNegocio: '2024-01-15' });
  assert.equal(resolver({ caso: 'outro', etapa: 'meio' }), null);
  assert.equal(resolver({ caso: 'outro', variante: 'outra' }), null);
  assert.equal(resolver({ etapa: 'retorno' }).etapa.id, 'retorno');
  assert.equal(catalogo.resolver(null), null);
  assert.equal(L.criarCatalogoCasos([], paginas).porId.size, 0);
  assert.equal(L.registry.byRoute(exemplo.rota), null);
  assert.deepEqual(Object.keys(paginas), ['laboratorios', 'casos', 'calculadoras']);
  for (const troca of [{ revisao: 1 }, { variante: 'ausente' }, { caso: 'ausente' }, { etapa: 'ausente' }]) {
    assert.equal(resolver(troca), null);
  }

  // Alterar uma exploração não modifica os fatos usados pela seguinte.
  resolver().dados.defeito = 'dolo';
  assert.equal(resolver().dados.defeito, 'erro');
  const invertido = L.criarCatalogoCasos([{ ...exemplo, etapas: exemplo.etapas.toReversed() }], paginas);
  assert.deepEqual(invertido.resolver(ref).dados, resolver().dados);

  // Uma variante curta não envia fatos a laboratórios que ela não pode visitar.
  const curto = structuredClone(exemplo);
  curto.variantes[1].ateEtapa = 'meio';
  curto.variantes[1].fatos.referencia = '2020-01-01'; // data inválida só na terceira etapa
  const parcial = L.criarCatalogoCasos([curto], paginas);
  assert.deepEqual(parcial.etapasDaVariante('ensaio', 'outra').map(e => e.id), ['inicial', 'meio']);
  assert.equal(parcial.etapasDaVariante('ensaio', 'base').length, 3);
  assert.equal(parcial.etapasDaVariante('ensaio', 'ausente'), null);
  assert.equal(parcial.resolver({ ...ref, variante: 'outra', etapa: 'meio' }).dados.perigo, false);
  assert.equal(parcial.resolver({ ...ref, variante: 'outra', etapa: 'retorno' }), null);
  assert.equal(parcial.resolver({ ...ref, etapa: 'retorno' }).etapa.id, 'retorno');

  function recusar(mudar, mensagem) {
    const c = structuredClone(exemplo);
    mudar(c, c.etapas[0], c.variantes[1]);
    assert.throws(() => L.criarCatalogoCasos([c], paginas), mensagem);
  }
  assert.throws(() => L.criarCatalogoCasos([exemplo, exemplo], paginas), /ID duplicado/);
  assert.throws(() => L.criarCatalogoCasos([exemplo, { ...segundo, rota: exemplo.rota }], paginas), /Rota/);
  for (const rota of ['home', 'civil-invalidade', 'casos', 'sucessoes',
    'sucessoes-calculadoras', '#ensaio', 'ensaio/aba']) {
    recusar(c => { c.rota = rota; }, /Rota/);
  }
  recusar((c, e, v) => { v.ateEtapa = 'ausente'; }, /Etapa final inexistente/);
  recusar(c => { c.variantes.forEach(v => { v.ateEtapa = 'meio'; }); }, /Etapa inacessível/);
  recusar((c, e, v) => {
    v.ateEtapa = 'inicial';
    c.etapas[1].entradasPorVariante = { outra: { campo: 'risco' } };
  }, /fora do percurso/);
  recusar(c => { c.id = ''; }, /ID inválido/);
  recusar(c => { c.revisao = 0; }, /Revisão/);
  recusar(c => { c.titulo = ' '; }, /Título/);
  recusar(c => { c.etapas = []; }, /etapas/);
  recusar(c => { c.variantes = []; }, /variantes/);
  recusar((c, e) => { delete e.id; }, /ID inválido/);
  recusar((c, e) => { e.id = 'meio'; }, /ID duplicado/);
  recusar((c, e, v) => { v.id = 'base'; }, /ID duplicado/);
  recusar((c, e, v) => { v.fatos.inexistente = true; }, /inexistente/);
  recusar((c, e, v) => { v.fatos.risco = 'sim'; }, /outra.*perigo/);
  recusar((c, e, v) => { v.fatos.referencia = '2020-01-01'; }, /retorno.*outra.*referencia/);
  recusar((c, e, v) => { c.fatos.extra = 1; v.fatos.extra = []; }, /Fato inválido/);
  recusar((c, e) => { e.modulo = 'civil.ausente'; }, /Módulo/);
  recusar((c, e) => { e.premissas = ['']; }, /premissas/);
  recusar((c, e) => { e.entradas.ausente = 'ato'; }, /Campo/);
  recusar((c, e) => { e.entradas.defeito = 'ausente'; }, /Fato/);
  recusar((c, e) => { e.entradas = {}; }, /entradas/);
  recusar((c, e) => { e.entradas.dataCessacao = 'ato'; }, /Campo oculto/);
  recusar((c, e) => { e.fontes = []; }, /fontes/);
  recusar((c, e) => { e.fontes = ['constructor']; }, /Fonte/);
  recusar((c, e) => { e.fontes = ['norma-ausente']; }, /Fonte/);
  recusar((c, e) => { e.resultados = []; }, /resultados/);
  recusar((c, e) => { e.resultados = ['ausente']; }, /Resultado/);
  recusar(c => { c.fatos.vicio = 'desconhecido'; }, /defeito/);
  recusar(c => { c.fatos.ato = '2025-02-29'; }, /dataNegocio/);
  recusar((c, e) => { e.entradasPorVariante = { ausente: {} }; }, /Variante inexistente/);
  recusar((c, e) => { e.entradasPorVariante = { outra: { defeito: 'vicio' } }; }, /Campo repetido/);
  recusar((c, e) => { e.entradasPorVariante = { outra: { dataCessacao: 'ato' } }; }, /Campo oculto/);
  recusar((c, e) => { e.entradasPorVariante = { outra: { referencia: 'risco' } }; }, /outra.*referencia/);

  const mare = L.criarCatalogoCasos([L.mare], paginas);
  assert.equal(mare.porRota.get('sucessoes-caso'), L.mare);
  assert.throws(() => L.criarCatalogoCasos([L.mare], { 'sucessoes-caso': {} }), /Rota/);
  const modulos = ['civil.sucessaogeral', 'civil.sucessoes', 'civil.testamentaria', 'civil.inventario'];
  assert.deepEqual(L.mare.etapas.map(e => e.modulo), modulos);
  for (const id of modulos) assert.deepEqual(mare.casosDoModulo(id), [L.mare]);
  for (const variante of ['base', 'compra', 'renuncia']) {
    const dados = etapa => mare.resolver({ caso: 'mare', revisao: 1, variante, etapa }).dados;
    const renuncia = variante === 'renuncia', compra = variante === 'compra';
    assert.deepEqual(dados('ato'), renuncia
      ? { dataObito: '2025-03-12', ato: 'renuncia', forma: 'escritura' }
      : { dataObito: '2025-03-12', ato: 'aceita_expressa' });
    assert.equal(dados('meacao').filhos, renuncia ? 1 : 2);
    assert.equal(dados('meacao').pctPart, compra ? 0 : 50);
    assert.equal(dados('legado').pct, compra ? 53 : 40);
    assert.equal(dados('legado').conjuge, !compra);
    assert.equal(dados('escritura').autorizacao, true);
  }
  console.log('ok    casos integrados · vínculos, etapas, variantes e rejeição de contratos inválidos');
};
