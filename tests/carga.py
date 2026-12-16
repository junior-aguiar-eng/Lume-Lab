"""ARQ-6A. Com os dois builds atualizados, execute python tests/carga.py > carga.json.

As expansões são exclusivas do ensaio. Não altera dist nem usa os estudos do usuário.
"""
import argparse
import gzip
import json
import os
import platform
import subprocess
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from statistics import median
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
BOOT = b'LUME.ui.boot();'
# O clique ocorre dentro da página para não incluir uma ida ao controlador.
INICIO = """
window.medicao = new Promise((resolve, reject) => {
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const pintar = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      await pintar();
      const inicio = performance.now();
      const mudou = new Promise(r => addEventListener('hashchange', r, {once: true}));
      document.querySelector('.hm-cta a[href="#laboratorios"]').click();
      await mudou;
      await pintar();
      if (!document.querySelector('.cat-total')) throw Error('Catálogo indisponível');
      resolve({inicioMs: inicio, interacaoMs: performance.now()});
    } catch (erro) { reject(erro); }
  }, {once: true});
});
"""
ROTAS = """
async () => {
  const r = LUME.registry, ultimo = r.order.at(-1);
  const tempos = {};
  for (const [nome, rota, seletor] of [
    ['civil', 'civil-invalidade', '.mod-head'],
    ['elisa', 'caso-guindaste', '.elisa-ficha'],
    ['mare', 'sucessoes-caso', '.mare-ficha'],
    ['ultimo', r.route(ultimo), '.mod-head']
  ]) {
    const inicio = performance.now();
    const mudou = new Promise(r => addEventListener('hashchange', r, {once: true}));
    location.hash = rota;
    await mudou;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    tempos[nome + 'Ms'] = performance.now() - inicio;
    if (!document.querySelector(seletor)) throw Error('Rota indisponível: ' + rota);
  }
  if (document.querySelector('.mod-head h1').textContent !== r.get(ultimo).titulo)
    throw Error('Destino diferente do último laboratório');
  return tempos;
}
"""
INVENTARIO = """
() => {
  const r = LUME.registry, mods = r.order.map(id => r.get(id));
  if (new Set(mods.map(m => m.rules)).size !== mods.length) throw Error('Regras compartilhadas');
  if (mods.some(m => Object.keys(LUME.fontesDoModulo(m)).some(id => !LUME.normas[id])))
    throw Error('Fonte ausente');
  if (document.querySelectorAll('.labcard').length !== Math.min(24, mods.length))
    throw Error('Lote incorreto');
  return {
    modulos: mods.length, regras: mods.reduce((n, m) => n + m.rules.length, 0),
    exercicios: mods.flatMap(m => m.views.flatMap(v => [...v.rounds || [], ...(v.caseGroups || []).flat()])).length,
    normas: Object.keys(LUME.normas).length, textos: Object.keys(LUME.textos).length,
    casos: LUME.ui.casos.porId.size, ultimo: r.route(r.order.at(-1))
  };
}
"""


def artefatos(formato, extra):
    if formato == 'site':
        arquivos = {p.name: p.read_bytes() for p in (DIST / 'site').iterdir()}
        alvo, = [nome for nome in arquivos if nome.endswith('.js')]
    else:
        arquivos = {'index.html': (DIST / 'LUME-Lab.html').read_bytes()}
        alvo = 'index.html'
    if arquivos[alvo].count(BOOT) != 1:
        raise ValueError('Rever a posição do boot no build')
    arquivos[alvo] = arquivos[alvo].replace(BOOT, extra + BOOT)
    return arquivos


@contextmanager
def servidor(arquivos, site):
    # Mesma origem local nas duas visitas. O documento é relido e somente os
    # recursos estáticos do site têm cache. Interceptar rotas desativaria o cache.
    conteudo = {k: gzip.compress(v, mtime=0) if site else v for k, v in arquivos.items()}

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            nome = self.path.removeprefix('/')
            if nome not in conteudo:
                return self.send_error(404)
            tipo = {'html': 'text/html', 'css': 'text/css', 'js': 'application/javascript'}
            self.send_response(200)
            self.send_header('Content-Type', tipo[nome.split('.')[-1]] + '; charset=utf-8')
            self.send_header('Content-Length', str(len(conteudo[nome])))
            self.send_header('Cache-Control', 'no-store' if nome == 'index.html' else 'max-age=3600')
            if site:
                self.send_header('Content-Encoding', 'gzip')
            self.end_headers()
            self.wfile.write(conteudo[nome])

        def log_message(self, *args):
            pass

    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as http:
        thread = Thread(target=http.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{http.server_port}/', sum(map(len, conteudo.values()))
        finally:
            http.shutdown()
            thread.join()


def heap(cdp):
    cdp.send('HeapProfiler.collectGarbage')
    return cdp.send('Runtime.getHeapUsage')['usedSize']


def medir(contexto, url, total, arquivos, quente):
    pagina = contexto.new_page()
    erros = []
    pagina.on('pageerror', lambda e: erros.append(str(e)))
    pagina.on('request', lambda r: None if r.url.startswith(url) else erros.append(r.url))
    pagina.on('response', lambda r: None if r.ok else erros.append(r.status))
    cdp = contexto.new_cdp_session(pagina)
    pagina.add_init_script(INICIO)
    try:
        pagina.goto(url + 'index.html#home')
        tempos = pagina.evaluate('''Promise.race([window.medicao, new Promise((_, reject) =>
              setTimeout(() => reject(Error('Catálogo indisponível')), 15000))])''')
        rede = pagina.evaluate("""() => {
          const doc = performance.getEntriesByType('navigation')[0];
          const recursos = performance.getEntriesByType('resource');
          const baixados = recursos.filter(r => r.transferSize > 0);
          return {recursos: recursos.length, cache: recursos.length - baixados.length,
                  js: baixados.find(r => r.name.endsWith('.js'))?.encodedBodySize || 0,
                  bytes: baixados.reduce((s, r) => s + r.encodedBodySize, doc.encodedBodySize)};
        }""")
        if rede['recursos'] != len(arquivos) - 1 or (not quente and rede['cache']):
            raise ValueError(f'Recursos inesperados na carga de {total}: {rede}')
        tempos['recursosEmCache'] = rede['cache']
        tempos['bytesRecebidos'] = rede['bytes']
        tempos['jsExternoBytes'] = rede['js']
        tempos['heapAntesGcBytes'] = cdp.send('Runtime.getHeapUsage')['usedSize']
        tempos['heapCatalogoBytes'] = heap(cdp)
        tempos.update(pagina.evaluate(ROTAS))
        tempos['heapRotasBytes'] = heap(cdp)
        pagina.evaluate("location.hash = 'laboratorios'")
        pagina.locator('.cat-total').wait_for()
        inventario = pagina.evaluate(INVENTARIO)
        if inventario['modulos'] != total or inventario['casos'] != 2 or erros:
            raise ValueError((inventario, erros))
        return inventario, {k: round(v, 1) for k, v in tempos.items()}
    finally:
        pagina.close()


def ensaio(browser, formato, total, extra, repeticoes):
    arquivos = artefatos(formato, extra)
    dados = {'formato': formato, 'bytes': sum(map(len, arquivos.values()))}
    amostras = {'fria': [], 'repetida': []}
    with servidor(arquivos, formato == 'site') as (url, tamanho):
        dados['bytesCorpo'] = tamanho
        for _ in range(repeticoes):
            contexto = browser.new_context(viewport={'width': 1280, 'height': 812})
            try:
                for visita, valores in amostras.items():
                    inv, medida = medir(contexto, url, total, arquivos, visita == 'repetida')
                    if visita == 'fria' and medida['bytesRecebidos'] != dados['bytesCorpo']:
                        raise ValueError(f"Tamanho incorreto em {formato} com {total}: {medida}")
                    if dados.setdefault('inventario', inv) != inv:
                        raise ValueError('O acervo variou entre visitas')
                    valores.append(medida)
            finally:
                contexto.close()
    for visita, valores in amostras.items():
        dados[visita] = {'mediana': {k: median(v[k] for v in valores) for k in valores[0]},
                         'amostras': valores}
    return dados


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pares', type=int, default=5)
    args = parser.parse_args()
    if args.pares < 1:
        parser.error('Informe ao menos um par')
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        relatorio = {'chromium': browser.version, 'python': platform.python_version(),
                     'node': subprocess.check_output(['node', '-v'], text=True).strip(),
                     'plataforma': platform.system() + ' ' + platform.machine(), 'pares': args.pares,
                     'resultados': []}
        for total in (14, 100, 500):
            extra = subprocess.check_output(['node', str(ROOT / 'tests/carga_acervo.js'), str(total)])
            if total == 14 and extra:
                raise ValueError('O controle deve usar o build original')
            for formato in ('site', 'avulso'):
                dados = ensaio(browser, formato, total, extra, args.pares)
                if formato == 'avulso' and dados['inventario'] != relatorio['resultados'][-1]['inventario']:
                    raise ValueError('O site e o avulso carregaram acervos diferentes')
                relatorio['resultados'].append(dados)
        browser.close()
    print(json.dumps(relatorio, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
