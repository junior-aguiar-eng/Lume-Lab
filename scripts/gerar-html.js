/* Gera a distribuição avulsa a partir dos recursos locais de index.html. */
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const entrada = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const recursoLocal = /<script src="([^":]+)">\s*<\/script>|<link rel="stylesheet" href="([^":]+)">/g;
const html = entrada.replace(recursoLocal, (tag, script, estilo) => {
  const arquivo = script || estilo;
  const conteudo = fs.readFileSync(path.join(raiz, arquivo), 'utf8');
  const elemento = script ? 'script' : 'style';
  if (new RegExp('</' + elemento + '\\b', 'i').test(conteudo)) {
    throw new Error('Fechamento de ' + elemento + ' incompatível com incorporação em ' + arquivo);
  }
  return '<' + elemento + '>\n' + conteudo + '\n</' + elemento + '>';
});

const destino = process.argv[2] ? path.resolve(process.argv[2]) : path.join(raiz, 'dist', 'LUME-Lab.html');
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, html);
console.log('HTML gerado em ' + destino);
