/* ARQ-6C. Gera um site de teste num diretório temporário exclusivo.
   As adaptações só valem para a cópia em memória desta revisão. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const raiz = path.resolve(__dirname, '../..');
const ler = nome => fs.readFileSync(path.join(raiz, nome), 'utf8');
const total = Number(process.argv[2]);
const destino = process.argv[3];
const json = JSON.stringify;
const hash = (dados, formato = 'hex') => createHash('sha256').update(dados).digest(formato);
const nome = dados => 'lab-' + hash(dados).slice(0, 16) + '.js';
function trocar(codigo, trecho, novo) {
  assert.equal(codigo.split(trecho).length, 2, 'Rever adaptação do ensaio em ' + trecho);
  return codigo.replace(trecho, () => novo);
}

const scripts = new Map();
for (const [, arquivo] of ler('index.html').matchAll(/<script src="(js\/[^"]+)"/g)) {
  if (!/^js\/(tests\/|ui\/infra)/.test(arquivo)) scripts.set(arquivo, ler(arquivo));
}
scripts.set('js/ui/site.js', ler('js/ui/site.js'));
const juntar = () => [...scripts.values()].join('\n;\n');
const base = juntar() + '\n;LUME.ui.boot();\n';
const html = ler('dist/site/index.html');
assert.equal(ler('dist/site/' + nome(base)), base, 'Execute npm run build');
const css = html.match(/href="(lab-\w+\.css)"/)[1];
const extra = execFileSync(process.execPath, [path.join(raiz, 'tests/carga_acervo.js'), String(total)],
  { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 });

// Usa o mesmo registro do site completo, inclusive fontes do domínio e efeitos
// de registro de Concurso e Recursos. A inicialização não monta telas.
const mundo = { document: { addEventListener() {} } };
mundo.window = mundo;
vm.runInNewContext(juntar() + '\n;' + extra, mundo);
const L = mundo.LUME, reg = L.registry;
reg.catalogo(L.ui.pages);
L.ui.iniciarCasos();
assert.equal(reg.order.length, total);
const casos = [...L.ui.casos.porId.values()];
const modulos = reg.order.map(id => reg.get(id));
const reais = new Map();
for (const arquivo of scripts.keys()) {
  const partes = arquivo.match(/^js\/modules\/(\w+)\/(\w+)\.js$/);
  if (partes) reais.set(partes[1] + '.' + partes[2], arquivo);
}
for (const id of reais.keys()) assert.ok(reg.get(id), id);
for (const id of Object.keys(L.usosPorNorma)) assert.ok(L.normas[id], id);
for (const chaves of Object.values(L.normaTexto)) {
  for (const chave of chaves) assert.ok(L.textos[chave], chave);
}
for (const [id, lei] of Object.entries(L.leiSeca)) {
  assert.ok(reg.get(id), id);
  for (const bloco of lei.blocos) for (const chave of bloco.itens) assert.ok(L.textos[chave], chave);
}

const arquivos = new Map();
const indice = { partes: [], modulo: {}, ficha: {}, texto: {}, caso: {}, praticos: 0 };
function parte(codigo) {
  const corpo = 'document.currentScript.instalar = function () {\n' + codigo + '\n};\n';
  new vm.Script(corpo);
  const arquivo = nome(corpo);
  assert.ok(!arquivos.has(arquivo), 'Colisão em ' + arquivo);
  arquivos.set(arquivo, corpo);
  return indice.partes.push([arquivo, 'sha256-' + hash(corpo, 'base64')]) - 1;
}
const grupos = new Map();
const dependencias = {
  home: 'civil.sucessoes', 'sucessoes-calculadoras': 'civil.sucessoes',
  'penal-dosimetria': 'penal.concurso', [L.mare.rota]: 'civil.inventario'
};
for (const [rota, id] of Object.entries(dependencias)) {
  assert.ok(rota === 'home' || L.ui.pages[rota], rota);
  assert.ok(reg.get(id), id);
}
indice.dependencias = dependencias;
const catalogo = {};
for (const m of modulos) {
  const { id, area, titulo, pergunta, sub, assuntos, termos, views } = m;
  for (const v of views.filter(v => v.type === 'map')) {
    for (const item of v.items) for (const fonte of [].concat(item.b || [])) assert.ok(L.normas[fonte], fonte);
  }
  const real = reais.has(id);
  const assunto = id === 'civil.sucessoes' ? 'demo' : assuntos[0];
  const grupo = [real, area, assunto].join('/');
  if (!grupos.has(grupo)) grupos.set(grupo, []);
  grupos.get(grupo).push(m);
  catalogo[id] = { id, area, titulo, pergunta, sub, assuntos, termos,
    views: views.map(({ type, title }) => ({ type, title })) };
  for (const v of views) indice.praticos += (v.rounds || []).length + (v.caseGroups || []).flat().length;
}
// Limita a unidade de transferência mesmo quando um assunto cresce muito.
for (const lista of grupos.values()) {
  for (let i = 0; i < lista.length; i += 4) {
    const lote = lista.slice(i, i + 4);
    const n = parte(lote.map(m => reais.has(m.id) ? scripts.get(reais.get(m.id)) :
      'LUME.registry.register(' + json(m) + ');').join('\n;\n'));
    for (const m of lote) indice.modulo[m.id] = n;
  }
}
for (const arquivo of reais.values()) scripts.delete(arquivo);
// Os cartões parciais do ensaio não têm regras nem fontes das etapas.
// Derivar os destinos antes de separar os lotes, inclusive para áreas ainda não visitadas.
scripts.set('js/domain/fontes.js', 'LUME.criarUsosFicha = () => (' + json(L.criarUsosFicha(L.ui.casos)) + ');');

// Uma única cópia por ficha. Textos do mesmo diploma vão juntos para que
// as remissões funcionem mesmo na primeira consulta. Cada lote simulado
// continua separado dos dados reais.
function repartir(dados, campo, mapa) {
  const lotes = new Map();
  for (const [id, valor] of Object.entries(dados)) {
    const prefixo = id.match(/^ensaio\d+-/)?.[0] || '';
    const origem = id.slice(prefixo.length);
    const chave = prefixo + (campo === 'textos' ? origem.split(':')[0] :
      origem.match(/^(cc|cpc|cf|cp)\d/)?.[1] || 'outros');
    if (!lotes.has(chave)) lotes.set(chave, {});
    lotes.get(chave)[id] = valor;
  }
  for (const lote of lotes.values()) {
    const n = parte('Object.assign(LUME.' + campo + ', ' + json(lote) + ');');
    for (const id of Object.keys(lote)) mapa[id] = n;
  }
}
const resumo = {}, fichas = {};
for (const [id, n] of Object.entries(L.normas)) {
  // A inicialização de dosimetria lê a proveniência destes dois dispositivos.
  if (id === 'cp61' || id === 'cp110') resumo[id] = n;
  else {
    resumo[id] = { id, ref: n.ref, st: n.st, tipo: n.tipo };
    fichas[id] = n;
  }
}
if (process.argv[4] === '--revisao') fichas.cp109.sint += ' ';
repartir(fichas, 'normas', indice.ficha);
repartir(L.textos, 'textos', indice.texto);
scripts.set('js/data/normas.js', 'LUME.normas = ' + json(resumo) + ';');
scripts.set('js/data/textos.js', 'Object.assign(LUME, ' + json({
  textos: {}, normaTexto: L.normaTexto, leiSeca: L.leiSeca,
  divergencias: L.divergencias, usosPorNorma: L.usosPorNorma
}) + ');');

for (const caso of casos) {
  const arquivo = 'js/data/caso-' + caso.id + '.js';
  assert.ok(scripts.has(arquivo) && L[caso.id] === caso, caso.id);
  const { etapas, ...cartao } = caso;
  const conteudo = {};
  for (const chave of ['documentos', 'questoes', 'transferencia', 'fechamento']) {
    if (chave in cartao) { conteudo[chave] = cartao[chave]; delete cartao[chave]; }
  }
  cartao.etapas = etapas.map(({ id, modulo }) => ({ id, modulo }));
  scripts.set(arquivo, 'LUME.' + caso.id + ' = ' + json(cartao) + ';');
  const alvo = 'LUME.' + caso.id;
  indice.caso[caso.rota] = parte('Object.assign(' + alvo + ', ' + json(conteudo) + ');\n' +
    json(etapas) + '.forEach((e, i) => Object.assign(' + alvo + '.etapas[i], e));');
}

function adaptar(arquivo, antes, depois) {
  const chave = 'js/' + arquivo + '.js';
  scripts.set(chave, trocar(scripts.get(chave), antes, depois));
}
// Adia a validação local até a etapa permitida. A validação integral com o
// contrato original já ocorreu acima, antes de gerar o primeiro arquivo.
adaptar('domain/casos', 'porEtapa.set(etapa.id, prepararEtapa(caso, etapa, variantes, indice));',
  'porEtapa.set(etapa.id, () => prepararEtapa(caso, etapa, variantes, indice));');
adaptar('domain/casos', 'if (!destino || !destino.dados.has(ref.variante)) return null;',
  `var permitidas = this.etapasDaVariante(caso.id, ref.variante);
        if (!destino || !permitidas || !permitidas.some(e => e.id === ref.etapa)) return null;
        if (typeof destino === 'function') {
          var etapa = permitidas.find(e => e.id === ref.etapa);
          if (!etapa.premissas || !registro.get(etapa.modulo).rules) return null;
          destino = destino();
          percursos.get(caso.id).etapas.set(ref.etapa, destino);
        }`);
adaptar('ui/shell', 'function select(id, focus) {', `function select(id, focus) {
      L.ensaio.visao(views.find(v => v.id === id), () => mostrar(id, focus));
    }
    function mostrar(id, focus) {`);
adaptar('ui/shell', 'function route() {', `function route(foco) {
    L.ensaio.rota(function () {
      desenhar();
      if (foco || main.querySelector('[data-retomar]')) focoNoTitulo();
    });
  }
  function desenhar() {`);
adaptar('ui/shell', 'route(); focoNoTitulo();', 'route(true);');
adaptar('ui/shell', 'nPraticos = 0;', 'nPraticos = L.ensaio.praticos;');
const contagem = scripts.get('js/ui/shell.js').split('\n').find(l => l.includes('nPraticos +='));
assert.ok(contagem);
adaptar('ui/shell', contagem, '');
adaptar('ui/shell', 'Object.keys(L.textos || {})', 'Object.keys(L.ensaio.texto)');
adaptar('ui/caso-guindaste', 't.etapa = proxima; atualizar();',
  'L.ensaio.avancar(sessao, t, proxima, atualizar);');
adaptar('ui/caso-mare', "t.etapa = t.etapas[j]; desenhar('h2');",
  "L.ensaio.avancar(sessao, t, t.etapas[j], () => desenhar('h2'));");

const js = juntar() + '\n;(' + ler('tests/arq6c/carregar.js') + ')(LUME, ' + json(indice) +
  ', ' + json(catalogo) + ');\n;LUME.ui.boot();\n';
new vm.Script(js);
assert.ok(!arquivos.has(nome(js)));
arquivos.set(nome(js), js);
arquivos.set(css, ler('dist/site/' + css));
arquivos.set('index.html', trocar(html, nome(base), nome(js)));
fs.mkdirSync(destino);
for (const [arquivo, dados] of arquivos) fs.writeFileSync(path.join(destino, arquivo), dados, { flag: 'wx' });
