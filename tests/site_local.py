"""Serve somente os arquivos do site compilado aos testes de navegador."""
import os
import re
from hashlib import sha256
from pathlib import Path
from unittest import TestCase

from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parents[1] / 'dist/site'
BASE = 'http://127.0.0.1/'
URL = BASE + 'index.html'
BOOT = b'LUME.ui.boot();'


def conferir_arquivos(pasta, partes=()):
    # A distribuição estável só declara HTML, CSS e JS. O ensaio acrescenta
    # as partes declaradas pelo índice, inclusive as ainda não visitadas.
    html = (pasta / 'index.html').read_text(encoding='utf-8')
    principais = re.findall(r'(?:src|href)="(lab-[a-f0-9]{16}\.(?:css|js))"', html)
    if sorted(Path(p).suffix for p in principais) != ['.css', '.js']:
        raise ValueError('Recursos de entrada inválidos')
    nomes = [*principais, *partes]
    if len(set(nomes)) != len(nomes) or {p.name for p in pasta.iterdir()} != {'index.html', *nomes}:
        raise ValueError('Conjunto de arquivos diferente do declarado')
    for nome in nomes:
        digest = sha256((pasta / nome).read_bytes()).hexdigest()[:16]
        if nome not in (f'lab-{digest}.js', f'lab-{digest}.css'):
            raise ValueError('Conteúdo inesperado em ' + nome)


def arquivos_site(antes_do_boot=b'', pasta=SITE):
    arquivos = {p.name: p.read_bytes() for p in pasta.iterdir() if p.is_file()}
    if antes_do_boot:
        # Os cenários sintéticos existem só no JS em memória, sem mudar a CSP do site.
        alvo, = [nome for nome, dados in arquivos.items() if nome.endswith('.js') and BOOT in dados]
        if arquivos[alvo].count(BOOT) != 1:
            raise ValueError('Rever a posição do boot no site')
        arquivos[alvo] = arquivos[alvo].replace(BOOT, antes_do_boot + BOOT)
    return arquivos


def interceptar(contexto, erros, antes_do_boot='', pasta=SITE, base=BASE):
    arquivos = {base + nome: dados for nome, dados in arquivos_site(antes_do_boot.encode(), pasta).items()}
    tipos = {'html': 'text/html', 'js': 'application/javascript', 'css': 'text/css'}

    def responder(rota):
        url = rota.request.url
        if url not in arquivos:
            erros.append(url)
            rota.abort()
            return
        tipo = tipos[url.rsplit('.', 1)[-1]]
        rota.fulfill(body=arquivos[url], content_type=tipo + '; charset=utf-8')

    contexto.route('**/*', responder)


class SiteLocal(TestCase):
    url = URL
    pasta = SITE

    @classmethod
    def setUpClass(cls):
        p = sync_playwright().start()
        cls.addClassCleanup(p.stop)
        cls.browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        cls.addClassCleanup(cls.browser.close)

    def pagina(self, largura, destino='', antes_do_boot=''):
        contexto = self.browser.new_context(offline=True, viewport={'width': largura, 'height': 950})
        self.addCleanup(contexto.close)
        erros = []
        interceptar(contexto, erros, antes_do_boot, self.pasta)
        page = contexto.new_page()
        page.on('pageerror', lambda erro: erros.append(str(erro)))
        self.addCleanup(lambda: self.assertEqual(erros, []))
        page.goto(self.url + destino)
        return page
