/* Relatório interno · cenários apenas em memória, independentes do histórico disponível na CI. */
'use strict';
const assert = require('node:assert/strict');
const { carregarAcervo } = require('../scripts/fontes.js');
const { capturar, comparar, relatorio } = require('../scripts/impacto-fontes.js');

const L = carregarAcervo();
const base = { sha: 'base', ...capturar(L) };
function proposta() {
  return { sha: 'proposta', ...capturar(L) };
}
const ids = itens => itens.map(i => i.id);
assert.deepEqual(comparar(base, proposta()), { fontes: [], textos: [] });
assert.match(relatorio(base, proposta()), /Nenhuma diferença/);

// A mudança de redação afeta os dois exercícios, a regra e as duas visitas de Elisa.
const original = L.normas.cpc219;
L.normas.cpc219 = { ...original, sint: 'Redação de teste', st: 'pendente', pend: 'Conferir vigência' };
const alterada = proposta();
const diff = comparar(base, alterada);
assert.deepEqual(ids(diff.fontes), ['cpc219']);
assert.deepEqual(diff.fontes[0].campos, ['pend', 'sint', 'st']);
const md = relatorio(base, alterada);
assert.match(md, /Fichas afetadas ainda pendentes[\s\S]*cpc219.*Conferir vigência/);
assert.match(md, /Mantido.*regra m-uteis/);
assert.match(md, /Mantido.*exercício regresso-eletronico/);
assert.match(md, /Mantido.*exercício regresso-papel/);
assert.match(md, /etapa prazo · civil.prescricao · variantes base, tardia/);
assert.match(md, /etapa recurso · pc.recursos · variantes base`/);
assert.doesNotMatch(md, /etapa recurso.*tardia|civil.prescricao · regra|Redação de teste/);
assert.equal(L.normas.cpc219.st, 'pendente');
L.normas.cpc219 = original;

// Só o vínculo muda. A inversão das revisões deve recuperar a inclusão.
const etapa = L.guindaste.etapas.find(e => e.id === 'recurso');
const fontes = etapa.fontes;
etapa.fontes = fontes.filter(id => id !== 'cpc219');
const semRecurso = proposta();
assert.deepEqual(ids(comparar(base, semRecurso).fontes), ['cpc219']);
assert.match(relatorio(base, semRecurso), /Removido.*caso guindaste.*etapa recurso/);
assert.match(relatorio(semRecurso, base), /Incluído.*caso guindaste.*etapa recurso/);
etapa.fontes = fontes.slice().reverse();
assert.deepEqual(comparar(base, proposta()).fontes, []);
etapa.fontes = fontes;

// Uma fonte retirada por inteiro ainda mostra os usos antigos.
const id = 'cc1847';
const legado = L.mare.etapas.find(e => e.fontes.includes(id));
const anteriores = legado.fontes;
const norma = L.normas[id];
const chaves = L.normaTexto[id];
legado.fontes = anteriores.filter(n => n !== id);
delete L.normas[id];
delete L.normaTexto[id];
const retirada = proposta();
assert.match(relatorio(base, retirada), /Remoção[\s\S]*Removido.*caso mare.*etapa legado/);
assert.match(relatorio(retirada, base), /Inclusão[\s\S]*Incluído.*caso mare.*etapa legado/);
L.normas[id] = norma;
if (chaves) L.normaTexto[id] = chaves;
legado.fontes = anteriores;

// Uma transcrição compartilhada afeta todas as suas fichas. Mudar só uma
// remissão não afeta as demais. A leitura literal do contraste não é inferida.
const tese = L.textos['tese:809'];
L.textos['tese:809'] = { ...tese, partes: [] };
const texto = comparar(base, proposta());
assert.deepEqual(ids(texto.textos), ['tese:809']);
assert.deepEqual(ids(texto.fontes), ['stf-t498', 'stf-t809']);
assert.match(relatorio(base, proposta()), /modulação.*partilha em 2017-05-09/);
L.textos['tese:809'] = tese;
const remissao = L.normaTexto['stf-t809'];
delete L.normaTexto['stf-t809'];
assert.deepEqual(ids(comparar(base, proposta()).fontes), ['stf-t809']);
assert.match(relatorio(base, proposta()), /Removido.*ficha stf-t809/);
L.normaTexto['stf-t809'] = remissao;
const d = L.divergencias['suc-companheiro-1790'];
const estado = d.st;
d.st = estado === 'pendente' ? 'conferida' : 'pendente';
const mudancaEditorial = relatorio(base, proposta());
assert.match(mudancaEditorial, /Estado alterado.*suc-companheiro-1790.*aplicação/);
assert.doesNotMatch(mudancaEditorial, /Removido|Incluído/);
d.st = estado;
const literais = d.textos;
d.textos = [];
const semLiteral = comparar(base, proposta());
assert.deepEqual(ids(semLiteral.textos), ['cc:1790']);
assert.deepEqual(semLiteral.fontes, []);
d.textos = literais;

// O catálogo histórico da Maré resolvia cada etapa individualmente.
const casos = L.ui.casos;
L.ui.casos = { porId: casos.porId, resolver: casos.resolver.bind(casos) };
assert.deepEqual(comparar(base, proposta()), { fontes: [], textos: [] });
L.ui.casos = casos;

// Remissão inválida impede a emissão de um relatório aparentemente completo.
L.normaTexto.cpc219 = ['cpc:ausente'];
assert.throws(proposta, /Texto inexistente.*cpc219.*cpc:ausente/);
console.log('ok    impacto das fontes e dos vínculos no PR');
