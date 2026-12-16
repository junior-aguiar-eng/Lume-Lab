/* node scripts/fontes.js [id-da-fonte] · consulta em memória, fora do site. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const lerLocal = arquivo => fs.readFileSync(path.join(__dirname, '..', arquivo), 'utf8');

function carregarAcervo(ler = lerLocal) {
  // Inicializa os mesmos registros do site sem montar páginas, abrir estudos
  // ou manter uma segunda lista de laboratórios e histórias no executor.
  const contexto = vm.createContext({ document: { addEventListener() {} } });
  contexto.window = contexto;
  function carregar(arquivo) {
    vm.runInContext(ler(arquivo), contexto, { filename: arquivo });
  }
  for (const [, arquivo] of ler('index.html').matchAll(/<script src="(js\/[\w./-]+)"><\/script>/g)) {
    if (arquivo !== 'js/domain/fontes.js' && !/^js\/(tests\/|ui\/infra)/.test(arquivo)) carregar(arquivo);
  }
  carregar('js/ui/site.js');
  // Uma única definição de vínculo para os dois lados, inclusive antes do #83.
  const indice = 'js/domain/fontes.js';
  vm.runInContext(lerLocal(indice), contexto, { filename: indice });
  const L = contexto.LUME;
  L.registry.catalogo(L.ui.pages);
  L.ui.iniciarCasos();
  return L;
}

function inventario(indice) {
  const regrasEExercicios = { fontes: 0, pares: 0 };
  const comContrastesELinhas = { fontes: 0, pares: 0 };
  const comCasos = { fontes: 0, pares: 0 };
  for (const { laboratorios, casos } of Object.values(indice)) {
    const anteriores = Object.values(laboratorios).filter(u => u.regras.length || u.exercicios.length);
    if (anteriores.length) regrasEExercicios.fontes++;
    regrasEExercicios.pares += anteriores.length;
    const destinos = new Set(Object.keys(laboratorios));
    if (destinos.size) comContrastesELinhas.fontes++;
    comContrastesELinhas.pares += destinos.size;
    for (const etapa of casos) destinos.add(etapa.modulo);
    comCasos.fontes++;
    comCasos.pares += destinos.size;
  }
  return { regrasEExercicios, comContrastesELinhas, comCasos };
}

module.exports = { carregarAcervo, inventario };

if (require.main === module) {
  const L = carregarAcervo();
  const indice = L.criarIndiceFontes(L.ui.casos);
  const id = process.argv[2];
  if (!id) console.log(JSON.stringify(inventario(indice), null, 2));
  else if (!Object.hasOwn(L.normas, id)) {
    console.error('Fonte inexistente: ' + id);
    process.exitCode = 1;
  } else {
    const usos = indice[id] || { laboratorios: {}, casos: [] };
    console.log(JSON.stringify({ id, referencia: L.normas[id].ref, ...usos }, null, 2));
  }
}
