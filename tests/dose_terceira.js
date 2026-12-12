/* Execute node tests/dose_terceira.js na raiz. */
'use strict';
var assert = require('node:assert/strict');
['kernel', 'domain/calc', 'domain/dosimetria', 'domain/dose-terceira', 'modules/_h', 'modules/penal/concurso'].forEach(function (x) {
  require('../js/' + x + '.js');
});
var D = globalThis.LUME.dose;
function causa(tipo, fracao, parte) { return { tipo: tipo, fracao: fracao, parte: parte || 'especial', fundamento: tipo + fracao }; }
var c = D.novo();
c.causas = [causa('mais', '1/3'), causa('mais', '1/2')];
assert.equal(D.terceira(c, 2160, 1).pena, 4320);
c.limitaMais = true;
assert.equal(D.terceira(c, 2160, 1).pena, 3240);
c.causas.push(causa('mais', '1/6', 'geral'), causa('tentativa', '1/3'));
assert.equal(D.terceira(c, 2160, 1).pena, 2520);
c.causas = [causa('tentativa', '1/6')];
assert.throws(function () { D.terceira(c, 2160, 1); });
c.causas = [causa('arrependimento', '1/3')];
c.violencia = true;
assert.throws(function () { D.terceira(c, 2160, 1); });
c.causas = [];
c.aumento = '1/2'; c.reducao = '1/3';
assert.equal(D.terceira(c, 135, 4).pena, 33);
c.multa = { dias: 10, cota: 1, salario: 1412, fator: 1, economia: 'Valor mínimo.' };
var s = { crimes: [c, c], tipo: 'formal_proprio' };
assert.equal(D.multas(s).total, 94134);
s.tipo = 'continuado';
assert.equal(D.multas(s).total, 54911);
s.crimes = [c]; c.multa.fator = 2;
assert.equal(D.multas(s).total, null);
c.multa.cota = 150; c.multa.ineficaz = true;
assert.equal(D.multas(s).total, 14120000);
c.multa.dias = 361;
assert.equal(D.multas(s).total, null);
console.log('Terceira fase e multa verificadas.');
