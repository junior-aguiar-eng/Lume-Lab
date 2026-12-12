'use strict';
const assert = require('node:assert/strict');
require('../js/kernel');
require('../js/data/normas');
require('../js/domain/dosimetria');
require('../js/domain/dose-segunda');
function fase(c, rec = 0) {
  return global.LUME.dose.segunda({}, { dataFato: '2026-01-01', ...c }, { reincidencias: rec });
}
const plena = { confessa: true }, retratada = { ...plena, retratou: true };
assert.equal(fase(plena).num, -1);
assert.equal(fase(plena, 1).num, 0);
assert.equal(fase(plena, 2).num, 1);
assert.equal(fase(retratada).num, 0);
assert.equal(fase({ ...retratada, ajudou: true }).num, -1);
assert.equal(fase({ ...retratada, dataFato: '2025-09-16' }).num, -1);
assert.equal(fase({ ...plena, modalidadeConf: 'qualificada', confReducao: true }).den, 12);
assert.equal(fase({ menor21: true, violSexMulher: true }).num, 0);
assert.equal(fase({ menor21: true, violSexMulher: true, dataFato: '2025-07-03' }).num, -1);
assert.equal(fase({ art61: ['m'], dataFato: '2025-06-01' }).num, 0);
assert.equal(fase({ art62: ['I'] }).num, 1);
assert.equal(fase({ art65: ['III, b'] }).num, -1);
assert.equal(fase({ art62: ['II'], art65: ['III, b'] }).avisos.length, 1);
assert.equal(fase({ art62: ['II'], art65: ['III, b'], ajuste: '-1/5', notaSegunda: 'Teste' }).den, 5);
console.log('Segunda fase · 14 verificações aprovadas.');
