/* ARQ-6A. Gera código de ensaio em stdout. Nunca gravar nos artefatos de distribuição. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, arquivo] of html.matchAll(/<script src="(js\/[^"]+)"/g)) {
  if (arquivo.startsWith('js/tests/') || arquivo.startsWith('js/ui/')) break;
  require(path.join(root, arquivo));
}

const L = globalThis.LUME;
const originais = L.registry.order.map(id => L.registry.get(id));
const total = Number(process.argv[2]);
if (!Number.isInteger(total) || total < originais.length) throw Error('Total incompatível com a base');

// Cada lote completo traz outro acervo de fontes. No último, trazer a fração
// correspondente. Referências que não ganharam cópia continuam apontando à base.
for (let inicio = originais.length; inicio < total; inicio += originais.length) {
  const lote = originais.slice(0, total - inicio);
  const prefixo = 'ensaio' + inicio + '-';
  const ids = new Map();
  function amostra(dados) {
    const entradas = Object.entries(dados);
    return entradas.slice(0, Math.round(entradas.length * lote.length / originais.length));
  }
  const normas = amostra(L.normas), textos = amostra(L.textos);
  for (const [id] of [...normas, ...textos]) ids.set(id, prefixo + id);
  for (const m of lote) {
    ids.set(m.id, m.area + '.ensaio' + inicio + m.id.split('.')[1]);
    for (const d of m.divergencias || []) ids.set(d.id, prefixo + d.id);
  }
  function literal(obj) {
    return JSON.stringify(obj, (k, v) => {
      if (typeof v === 'function') throw Error('Campo não serializável: ' + k);
      return ids.get(v) || v;
    }).replaceAll('<', '\\u003c');
  }
  function incluir(nome, entradas) {
    const pares = entradas.map(([id, valor]) => [ids.get(id), valor]);
    process.stdout.write('Object.assign(LUME.' + nome + ',' + literal(Object.fromEntries(pares)) + ');\n');
  }
  incluir('normas', normas);
  incluir('textos', textos);
  incluir('normaTexto', Object.entries(L.normaTexto).filter(([id]) => ids.has(id)));
  incluir('leiSeca', Object.entries(L.leiSeca).filter(([id]) => ids.has(id)));
  for (const m of lote) {
    process.stdout.write('LUME.registry.register(' + literal({ ...m, titulo: prefixo + m.titulo }) + ');\n');
  }
}
