'use strict';
var assert = require('node:assert/strict');
require('../js/kernel');
require('../js/data/normas');
require('../js/domain/dosimetria');
require('../js/domain/dose-efeitos');
function calcular(total, opcoes, crime, hist) {
  return globalThis.LUME.dose.efeitos(Object.assign({ crimes: [crime || {}] }, opcoes),
    [{ n: 0, hist: hist || {} }], total);
}
assert.match(calcular(1440).regime, /^Aberto/);
assert.match(calcular(1441).regime, /^Semiaberto/);
assert.match(calcular(2881).regime, /^Fechado/);
assert.match(calcular(2881, {}, { detencao: true }).regime, /^Semiaberto/);
assert.match(calcular(1441, { detracao: 1 }).regime, /^Aberto/);
assert.match(calcular(1441, { detracao: 1 }).substituicao, /supera/);
assert.match(calcular(1441, { suficiente: 'sim' }, { culposo: true }).substituicao, /Admissível/);
assert.match(calcular(720, { suficiente: 'sim' }).sursis, /Subsidiário/);
assert.match(calcular(720, { suficiente: 'nao', favoravel: 'sim' }).condicoes, /Simples/);
assert.match(calcular(720, { suficiente: 'nao', favoravel: 'sim', reparou: true, inteiramente: true }).condicoes, /Especial/);
assert.match(calcular(721, { suficiente: 'nao', favoravel: 'sim', especial: true }).sursis, /humanitário/);
assert.match(calcular(721, { suficiente: 'nao', favoravel: 'sim' }).sursis, /ultrapassa/);
assert.match(calcular(720, { mesmoCrime: true }, {}, { reincidencias: 1, dolosas: 1 }).substituicao, /mesmo crime/);
assert.throws(function () { calcular(720, { detracao: -1 }); }, /detração/);
console.log('Efeitos da condenação · 14 verificações concluídas');
