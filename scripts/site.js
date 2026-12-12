/* Geração sem dependências. O index de desenvolvimento define a ordem dos scripts. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { Script } = require('node:vm');
const root = path.join(__dirname, '..');
const out = path.join(root, 'dist/site');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const version = require('../package.json').version;
if (!read('js/kernel.js').includes("L.version = '" + version + "'")) throw Error('Versões divergentes.');
let html = read('index.html');
const scripts = [];
html = html.replace(/<script src="(js\/[\w./-]+)"><\/script>\s*/g, (_, file) => {
  if (!file.startsWith('js/tests/') && !/^js\/ui\/infra2?\.js$/.test(file)) scripts.push(file);
  return '';
});
scripts.push('js/ui/site.js');
const js = scripts.map(read).join('\n;\n') + '\n;LUME.ui.boot();\n';
new Script(js);
const files = {};
function asset(ext, content) {
  const tag = createHash('sha256').update(content).digest('hex').slice(0, 16);
  const name = 'lab-' + tag + '.' + ext;
  files[name] = content;
  return name;
}
html = html.replace('css/lab.css', asset('css', read('css/lab.css')))
  .replace('<script>LUME.ui.boot();</script>', '<script src="' + asset('js', js) + '"></script>')
  .replace('<head>', `<head>
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'">`)
  .replace('<body>', '<body>\n<noscript>Ative o JavaScript para usar os laboratórios interativos.</noscript>');
if (!html.includes('src="lab-') || !html.includes('href="lab-') || html.includes('<script>') || html.includes('src="js/')) throw Error('Revise o index e o empacotamento.');
files['index.html'] = html;
fs.mkdirSync(out, { recursive: true });
for (const name of fs.readdirSync(out)) {
  if (!/^lab-[a-f0-9]{16}\.(css|js)$|^index\.html$/.test(name)) throw Error('Arquivo desconhecido no destino de publicação: ' + name);
}
for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(out, name), content);
for (const name of fs.readdirSync(out)) if (!(name in files) && /^lab-[a-f0-9]{16}\.(css|js)$/.test(name)) fs.unlinkSync(path.join(out, name));
console.log('LUME Lab ' + version + ' · dist/site · ' + Object.keys(files).join(', '));
