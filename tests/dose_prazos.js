'use strict';
const assert = require('node:assert/strict');
for (const nome of ['kernel', 'data/normas', 'domain/calc', 'domain/dosimetria', 'domain/dose-historico',
  'domain/dose-segunda', 'domain/dose-terceira', 'domain/dose-efeitos', 'domain/dose-prazos',
  'modules/_h', 'modules/penal/prescricao']) require('../js/' + nome);
const L = globalThis.LUME, D = L.dose;
const crime = () => ({ ...D.novo(), confessa: true, motivo: 'Teste de sensibilidade',
  processo: { denuncia: '2024-07-15', estavel: true, ref: '2026-04-10', pausas: [] } });
const s = { tipo: 'material', crimes: [crime(), crime()], historico: [
  { fato: '2016-02-01', transito: '2017-01-12', fim: '2018-02-01', tipo: 'doloso', uso: 'antecedente' },
  { fato: '2019-05-07', transito: '2020-01-14', fim: '2022-01-01', tipo: 'doloso', uso: 'reincidencia' }
] };
const fases = x => [x.base, x.inter, x.pena, x.prazo];
const a = D.calcular(s);
assert.deepEqual(a.itens.map(fases), [[990, 990, 990, 8], [990, 990, 990, 8]]);
s.crimes[1].confessa = false;
const b = D.calcular(s);
assert.deepEqual(b.itens[0], a.itens[0]);
assert.deepEqual(fases(b.itens[1]), [990, 1155, 1155, 8]);
assert.equal(b.itens[1].ajuste, '+1/6');
s.crimes[1].reducao = '1/2';
assert.match(D.calcular(s).itens[1].prazos.erro, /máximo/);
s.crimes[1].processo.maximo = 48;
const c = D.calcular(s);
assert.deepEqual(c.itens[0], a.itens[0]);
assert.deepEqual(fases(c.itens[1]), [990, 1155, 577, 4]);
assert.equal(c.itens[1].exata, 577.5);
assert.equal(c.total, 1567);
assert.equal(c.itens[1].prazos.linhas.at(-1).limite, '2030-03-09');

// Apenas penas representáveis nos dois controles. Não arredondar a pena de 577 dias.
function confrontar(ref, estavel, limite, superado, denuncia = '2024-07-15') {
  const f = crime();
  f.processo = { denuncia, estavel, ref, pausas: [] };
  if (denuncia < f.dataFato) f.dataFato = '2018-03-10';
  const x = D.calcular({ crimes: [f] }).itens[0];
  assert.equal(x.pena, 720);
  const r = L.engine.run(L.registry.get('penal.prescricao'), {
    fase: 'sentenca', penaAbstrata: f.max / 12, penaConcreta: x.pena / 360, transitoAcusacao: estavel,
    dataFato: f.dataFato, dataDenuncia: denuncia, dataSentenca: f.dataSentenca, referencia: ref
  }, { strict: true });
  assert.ok(!r.invalid);
  const barras = r.env.tlBars.filter(t => t.kind === 'run');
  assert.deepEqual(x.prazos.linhas.map(l => [l.inicio, l.fim, l.limite]), barras.map(t => [t.from, t.to, t.last]));
  assert.equal(r.env.limite, limite);
  assert.equal((x.prazos.primeiro || x.prazos.linhas.at(-1)).limite, limite);
  assert.equal(r.env.prescrita, superado);
  assert.equal(!!x.prazos.primeiro, superado);
  assert.equal(x.prazos.linhas.findIndex(l => l.venceu), barras.findIndex(t => t.status === 'prescrita'));
}
for (const [estavel, ano] of [[true, 2030], [false, 2038]]) {
  for (const dia of ['08', '09', '10']) confrontar(ano + '-03-' + dia, estavel, ano + '-03-09', dia === '10');
}
confrontar('2026-04-10', true, '2023-07-14', true, '2019-07-15');
console.log('P1 · Duas fichas independentes e sete cronologias da pretensão punitiva conferidas');
