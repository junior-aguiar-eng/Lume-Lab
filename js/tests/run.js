/* Executor independente de testes (Node, sem dependências).
   Uso:  node js/tests/run.js                 → unitários + módulos (casos, invariantes, varredura, visões)
         node js/tests/run.js civil.sucessoes → só um módulo
         node js/tests/run.js --mutacao       → também o teste de mutação (mais lento)
         node js/tests/run.js civil.prescricao --gerar-referencia → atualiza só esse módulo
         AVISOS=1 node js/tests/run.js        → imprime avisos do validador
   Sai com código 1 se houver qualquer falha. */
var path = require('path'), fs = require('fs');
var root = path.join(__dirname, '..');
['kernel.js', 'data/normas.js', 'data/textos.js', 'domain/calc.js', 'domain/dosimetria.js', 'domain/dose-historico.js', 'domain/dose-segunda.js', 'domain/dose-terceira.js', 'domain/dose-efeitos.js', 'domain/dose-prazos.js',  'domain/sucessao.js', 'domain/linhas.js', 'data/linhas.js', 'modules/_h.js'].forEach(function (f) { require(path.join(root, f)); });
// O site e os testes devem conhecer exatamente os mesmos módulos.
var dir = path.join(root, 'modules');
var arquivos = fs.globSync('*/*.js', { cwd: dir }).map(f => f.split(path.sep).join('/')).sort();
var pagina = fs.readFileSync(path.join(root, '..', 'index.html'), 'utf8');
var inclusoes = Array.from(pagina.matchAll(/<script src="js\/modules\/([^"]+\/[^"]+\.js)"><\/script>/g), m => m[1]);
var assert = require('node:assert/strict');
assert.deepEqual(inclusoes.slice().sort(), arquivos, 'Confira os módulos declarados em index.html');
var registro = globalThis.LUME.registry;
inclusoes.forEach(function (f) {
  require(path.join(dir, f));
  var [area, nome] = f.slice(0, -3).split('/');
  var mod = registro.get(area + '.' + nome);
  assert.ok(mod && mod.area === area && registro.areas.some(a => a.id === area), 'Módulo fora da área ou com identificador divergente: ' + f);
});
assert.equal(registro.order.length, arquivos.length, 'Cada arquivo deve registrar um módulo');
registro.familias.forEach(f => f.modulos.forEach(id => assert.equal(registro.get(id)?.area, f.area, id)));
require(path.join(__dirname, 'unit.js')); require(path.join(__dirname, 'mutation.js'));
var refFile = path.join(__dirname, 'referencia.js');
var args = process.argv.slice(2), only = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
if (only && !registro.get(only)) { console.log('FALHA módulo inexistente: "' + only + '". Disponíveis: ' + registro.order.join(', ')); process.exit(2); }
if (process.argv.indexOf('--gerar-referencia') >= 0) {
  var G0 = globalThis.LUME.gerarReferencia();
  if (only) {
    require(refFile);
    G0 = Object.assign({}, globalThis.LUME.referencia, { [only]: G0[only] });
  }
  fs.writeFileSync(refFile, '/* Gerado por: node js/tests/run.js --gerar-referencia — fotografia de comportamento para regressão. Não editar à mão. */\n(function (G) { G.LUME.referencia = ' + JSON.stringify(G0) + '; })(typeof window !== \'undefined\' ? window : globalThis);\n');
  console.log('Referência gravada: ' + Object.keys(G0).map(function (k) { return k + ' ' + G0[k].length; }).join(', ')); process.exit(0);
}
if (fs.existsSync(refFile)) require(refFile);
else { console.log('FALHA referência de regressão ausente: ' + refFile + '\n(gere com --gerar-referencia somente depois de revisar o comportamento)'); process.exit(1); }
var L = globalThis.LUME, mut = args.indexOf('--mutacao') >= 0;
var fail = 0, total = 0, t0 = Date.now();
if (!only) {
  require(path.join(root, 'domain/casos.js'));
  require(path.join(root, 'data/caso-mare.js'));
  require(path.join(root, 'data/caso-guindaste.js'));
  require('../../tests/casos_integrados.js')(L);
  require('../../tests/indice_fontes.js');
  require('../../tests/impacto_fontes.js');
  var u = L.unitSuite(), ub = u.filter(function (x) { return !x.ok; });
  console.log((ub.length ? 'FALHA ' : 'ok    ') + 'unitários  ' + (u.length - ub.length) + '/' + u.length);
  ub.forEach(function (x) { console.log('   ' + x.g + ' › ' + x.n + ': ' + x.err); });
  fail += ub.length; total += u.length;
}
var cov = { cond: 0, condT: 0 };
L.registry.order.forEach(function (id) {
  if (only && id !== only) return;
  var m = L.registry.get(id), res = L.runCases(m), v = L.validate(m);
  var bad = res.filter(function (r) { return !r.ok; }), ref = L.compararReferencia(m), prob = bad.length + v.errors.length + v.bad.length + v.inv.length + ref.diffs.length + (ref.ausente ? 1 : 0) + (res.length ? 0 : 1);
  if (ref.ausente) console.log('   referência ausente para ' + id);
  if (!res.length) console.log('   nenhum caso de teste declarado em ' + id);
  total += res.length; fail += prob; cov.cond += v.cobertura.regrasCond; cov.condT += v.cobertura.regrasCondTestadas;
  console.log((prob ? 'FALHA ' : 'ok    ') + id + '  casos ' + (res.length - bad.length) + '/' + res.length + '  varredura ' + v.sweep.ran + '/' + v.sweep.total + (v.sweep.sampled ? ' (amostra)' : '') + '  regras disparadas ' + v.sweep.rulesFired + '/' + v.sweep.rules + '  regras condicionais cobertas por casos ' + v.cobertura.regrasCondTestadas + '/' + v.cobertura.regrasCond + '  indet ' + v.sweep.indet + '  invariantes ' + v.invariantes + '  referência ' + (ref.ausente ? 'ausente' : (ref.n - ref.diffs.length) + '/' + ref.n) + '  avisos ' + v.warns.length);
  ref.diffs.slice(0, 3).forEach(function (d) { console.log('   regressão: ' + JSON.stringify(d.s) + '\n     esperado ' + JSON.stringify(d.esperado) + '\n     obtido   ' + JSON.stringify(d.obtido)); });
  bad.forEach(function (r) { console.log('   caso: ' + r.n + '\n     ' + r.fails.join('\n     ')); });
  v.errors.forEach(function (e) { console.log('   erro: ' + e); });
  v.bad.forEach(function (e) { console.log('   exceção: ' + e.err + ' ' + JSON.stringify(e.state)); });
  v.inv.forEach(function (e) { console.log('   invariante violada: ' + e.t + ' ' + JSON.stringify(e.state)); });
  if (process.env.AVISOS) { v.warns.forEach(function (w) { console.log('   aviso: ' + w); }); if (v.cobertura.naoTestadas.length) console.log('   regras condicionais sem caso: ' + v.cobertura.naoTestadas.join(', ')); }
});
console.log('\nCobertura de regras condicionais pelos casos: ' + cov.condT + '/' + cov.cond);
if (mut) {
  var mr = L.mutationRun({ only: only, calcSource: fs.readFileSync(path.join(root, 'domain/calc.js'), 'utf8') });
  console.log('\nTeste de mutação: ' + mr.killed + ' de ' + mr.total + ' mutantes detectados pelos casos jurídicos escritos (' + Math.round(100 * mr.killed / mr.total) + '%); ' + mr.killedRef + ' (' + Math.round(100 * mr.killedRef / mr.total) + '%) somando a regressão de referência');
  mr.porModulo.forEach(function (x) { console.log('   ' + x.id + ': ' + x.killed + '/' + x.total + ' (com referência ' + x.killedRef + ')' + (x.vivos.length ? '  sobreviventes (amostra): ' + x.vivos.slice(0, 4).join(' | ') : '')); });
  if (!only) console.log('   calculadoras: ' + mr.calc.killed + '/' + mr.calc.total + (mr.calc.vivos.length ? '  sobreviventes: ' + mr.calc.vivos.join(' | ') : ''));
  if (process.env.SOBREVIVENTES) mr.porModulo.forEach(function (x) { x.vivosRef.forEach(function (d) { console.log('   vivo ' + x.id + ': ' + d); }); });
}
if (!fail && total === 0) { console.log('\nFALHA nenhum teste executado'); process.exit(1); }
console.log(fail ? ('\n' + fail + ' problema(s)') : '\nTudo certo (' + total + ' testes, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)');
process.exit(fail ? 1 : 0);
