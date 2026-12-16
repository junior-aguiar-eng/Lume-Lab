/* Conferência interna com os registros do site. Execute node tests/indice_fontes.js. */
'use strict';
const assert = require('node:assert/strict');
const { carregarAcervo, inventario } = require('../scripts/fontes.js');
const L = carregarAcervo();
const legado = structuredClone(L.usosPorNorma);
const estados = () => Object.values(L.normas).map(n => [n.id, n.st]);
const antes = estados();
const indice = structuredClone(L.criarIndiceFontes(L.ui.casos));
assert.deepEqual(structuredClone(L.usosPorNorma), legado);
assert.deepEqual(estados(), antes);

// Conferir conjuntos, não só contagens. Um novo vínculo não pode mascarar uma perda.
const base = new Set();
for (const [n, usados] of Object.entries(legado)) {
  for (const { modulo, regras, exercicios } of usados) {
    const uso = indice[n].laboratorios[modulo];
    assert.deepEqual(uso.regras, regras);
    assert.deepEqual(uso.exercicios, exercicios);
    base.add(n + '/' + modulo);
  }
}
const diretos = new Set(base);
for (const id of L.registry.order) {
  for (const d of L.registry.get(id).divergencias || []) {
    for (const n of [...d.lei, ...d.aplicacao]) diretos.add(n + '/' + id);
  }
}
for (const l of L.linhas.dados) {
  for (const parte of [l.intervalo, ...(l.faixas || []).flatMap(f => [f, f.mod])]) {
    for (const n of parte?.normas || []) diretos.add(n + '/' + l.modulo);
  }
}
const todos = new Set(diretos);
for (const c of L.ui.casos.porId.values()) {
  for (const e of c.etapas) {
    const permitidas = Array.from(c.variantes, v => v.id).filter(variante =>
      L.ui.casos.resolver({ caso: c.id, revisao: c.revisao, etapa: e.id, variante }));
    for (const n of e.fontes) {
      todos.add(n + '/' + e.modulo);
      const visitas = indice[n].casos.filter(v => v.caso === c.id && v.etapa === e.id);
      assert.deepEqual(visitas, [{ caso: c.id, revisao: c.revisao, etapa: e.id,
        modulo: e.modulo, variantes: permitidas }]);
    }
  }
}
function contar(pares) {
  const fontes = new Set(Array.from(pares, p => p.split('/')[0]));
  return { fontes: fontes.size, pares: pares.size };
}
assert.deepEqual(inventario(indice), {
  regrasEExercicios: contar(base), comContrastesELinhas: contar(diretos), comCasos: contar(todos)
});
const observados = new Set(), comCasos = new Set();
for (const [n, ficha] of Object.entries(indice)) {
  assert.ok(Object.hasOwn(L.normas, n));
  for (const [id, uso] of Object.entries(ficha.laboratorios)) {
    const par = n + '/' + id;
    if (uso.regras.length || uso.exercicios.length) assert.ok(base.delete(par), par);
    observados.add(par);
    comCasos.add(par);
  }
  for (const e of ficha.casos) comCasos.add(n + '/' + e.modulo);
}
assert.equal(base.size, 0);
assert.deepEqual(observados, diretos);
assert.deepEqual(comCasos, todos);

// O resumo da ficha contém os destinos únicos e os papéis, sem etapas ou variantes.
const fichas = structuredClone(L.criarUsosFicha(L.ui.casos));
assert.deepEqual(Object.keys(fichas), Object.keys(indice));
for (const [id, usos] of Object.entries(indice)) {
  const destinos = fichas[id];
  assert.deepEqual(destinos.casos, [...new Set(usos.casos.map(e => e.caso))]);
  assert.deepEqual(destinos.laboratorios.map(l => l.modulo), Object.keys(usos.laboratorios));
}
assert.deepEqual(fichas.cpc219, { laboratorios: [
  { modulo: 'pc.recursos', regra: true, exercicio: true, lei: false, aplicacao: false, evolucao: false }
], casos: ['guindaste'] });

const tema = indice['stf-t809'].laboratorios['civil.sucessoes'];
assert.deepEqual(tema.contrastes, [{ id: 'suc-companheiro-1790', papel: 'aplicacao' }]);
assert.deepEqual(tema.linhas.map(l => l.tipo), ['faixa', 'modulacao']);
assert.equal(tema.linhas[1].marcoModulacao, 'partilha');
assert.equal(tema.linhas[1].corte, '2017-05-09');
assert.equal(indice.cc1790.laboratorios['civil.sucessoes'].contrastes[0].papel, 'lei');
const intervalo = indice['l14010-3'].laboratorios['civil.prescricao'].linhas[0];
assert.deepEqual([intervalo.tipo, intervalo.marco, intervalo.fim, intervalo.de, intervalo.ate],
  ['intervalo', 'fato', 'ato', '2020-06-12', '2020-10-30']);
assert.deepEqual(Object.keys(indice.cp109.laboratorios).sort(), ['ca.pad', 'penal.prescricao']);

// A fonte da etapa civil não é fundamento de uma regra civil. Só o percurso
// autorizado aparece, sem fatos, gabaritos, chaves ou dados de uma tentativa.
assert.deepEqual(Object.keys(indice.cpc219.laboratorios), ['pc.recursos']);
assert.deepEqual(indice.cpc219.casos.map(e => [e.etapa, e.variantes]),
  [['prazo', ['base', 'tardia']], ['recurso', ['base']]]);
assert.deepEqual(indice.cc1847.laboratorios, {});
assert.deepEqual(indice.cc1847.casos[0].variantes, ['base', 'compra', 'renuncia']);

// Mesmo laboratório e mesma fonte em duas etapas. Duplicata dentro de uma etapa.
const etapa = L.mare.etapas[0];
const repetido = { ...L.mare, id: 'repetido', revisao: 2, etapas: [
  { ...etapa, fontes: ['cc1804', 'cc1804'] }, { ...etapa, id: 'volta' }
] };
const sintetico = L.criarCatalogoCasos([repetido], {});
const resumo = structuredClone(L.criarUsosFicha(sintetico));
assert.deepEqual(resumo.cc1804.casos, ['repetido']);
const visitas = L.criarIndiceFontes(sintetico).cc1804.casos;
assert.deepEqual(Array.from(visitas, e => [e.caso, e.revisao, e.etapa]),
  [['repetido', 2, 'ato'], ['repetido', 2, 'volta']]);

const contraste = L.divergencias['suc-companheiro-1790'];
contraste.lei.push('cc1790');
contraste.aplicacao.push('cc1790');
const papeis = L.criarIndiceFontes(L.ui.casos).cc1790.laboratorios['civil.sucessoes'].contrastes;
assert.deepEqual(Array.from(papeis, c => c.papel), ['lei', 'aplicacao']);
contraste.lei.push('constructor');
assert.throws(() => L.criarIndiceFontes(L.ui.casos), /Fonte inexistente.*constructor/);
contraste.lei.pop();
const modulo = contraste.modulo;
contraste.modulo = 'ca.pad';
assert.throws(() => L.criarIndiceFontes(L.ui.casos), /Destino de contraste inválido/);
contraste.modulo = modulo;
L.linhas.dados[0].modulo = 'civil.ausente';
assert.throws(() => L.criarIndiceFontes(L.ui.casos), /Laboratório inexistente.*civil.ausente/);
console.log('ok    índice interno de fontes', inventario(indice));
