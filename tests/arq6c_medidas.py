"""Compara duas distribuições temporárias com o servidor gzip da ARQ-6A."""
import argparse
import json
import os
import platform
import subprocess
import sys
from pathlib import Path
from statistics import median
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

from carga import ROOT, heap, servidor
from site_local import arquivos_site

ENSAIO = ROOT / 'tests/arq6c'
PERCURSOS = '(' + (ENSAIO / 'percursos.js').read_text(encoding='utf-8') + ')'


def gerar(total, pasta):
    destino = Path(pasta) / 'experimental'
    subprocess.run(['node', ENSAIO / 'gerar.js', str(total), destino], check=True)
    return destino


def visita(contexto, url, percurso, limitada, total):
    page = contexto.new_page()
    erros = []
    page.on('pageerror', lambda e: erros.append(str(e)))
    page.on('response', lambda r: None if r.ok and r.url.startswith(url) else erros.append(r.url))
    page.on('requestfailed', lambda r: erros.append(r.url))
    cdp = contexto.new_cdp_session(page)
    if limitada:
        cdp.send('Network.enable')
        cdp.send('Network.emulateNetworkConditions', {
            'offline': False, 'latency': 80, 'downloadThroughput': 1250000, 'uploadThroughput': 250000})
    try:
        page.goto(url + 'index.html#' + percurso)
        dados = page.evaluate(PERCURSOS, percurso)
        if page.evaluate('LUME.registry.order.length') != total or erros:
            raise ValueError((percurso, erros))
        if percurso == 'home':
            if page.locator('.labcard').count() != min(total, 24):
                raise ValueError((page.url, page.locator('.labcard').count(), dados, page.locator('#main').inner_text()[:130]))
            dados['catalogo']['heap'] = heap(cdp)
            dados.update(page.evaluate(PERCURSOS, 'assuntos'))
            dados['aposRotas'] = {'heap': heap(cdp)}
        else:
            dados['fim']['heap'] = heap(cdp)
        if erros or page.locator('#main .error').count():
            raise ValueError((percurso, erros))
        return dados
    finally:
        page.close()


def medir(browser, arquivos, total, args):
    saida = {}
    with servidor(arquivos) as (url, tamanho):
        for percurso in ('home', 'caso-guindaste', 'sucessoes-caso'):
            amostras = {'fria': [], 'repetida': []}
            for _ in range(args.pares):
                # Um contexto por par e percurso. Visitas diretas não herdam a demonstração.
                ctx = browser.new_context(viewport={'width': 1280, 'height': 812})
                try:
                    for grupo in amostras.values():
                        grupo.append(visita(ctx, url, percurso, args.limitada, total))
                finally:
                    ctx.close()
            saida[percurso] = {}
            for tipo, grupo in amostras.items():
                valores = {nome: {k: round(median(a[nome][k] for a in grupo), 1) for k in medida}
                           for nome, medida in grupo[0].items()}
                saida[percurso][tipo] = {'mediana': valores, 'amostras': grupo}
    return {'gzipCompleto': tamanho, 'arquivos': len(arquivos), 'percursos': saida}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pares', type=int, default=5)
    parser.add_argument('--escala', type=int, nargs='+', default=[14, 100, 500])
    parser.add_argument('--limitada', action='store_true', help='10 Mbit/s e latência de 80 ms')
    args = parser.parse_args()
    if args.pares < 1:
        parser.error('Informe ao menos um par')
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        relatorio = {'chromium': browser.version, 'python': platform.python_version(),
                     'node': subprocess.check_output(['node', '-v'], text=True).strip(),
                     'parametros': vars(args), 'resultados': []}
        for total in args.escala:
            with TemporaryDirectory() as pasta:
                destino = gerar(total, pasta)
                extra = subprocess.check_output(['node', ROOT / 'tests/carga_acervo.js', str(total)])
                for nome, dados in [('controle', arquivos_site(extra)),
                                    ('experimento', {f.name: f.read_bytes() for f in destino.iterdir()})]:
                    print(total, nome, file=sys.stderr, flush=True)
                    resultado = medir(browser, dados, total, args)
                    relatorio['resultados'].append(dict(total=total, nome=nome, **resultado))
        browser.close()
    print(json.dumps(relatorio, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
