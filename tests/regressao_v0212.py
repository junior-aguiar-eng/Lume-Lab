"""Regressão da v0.2.12: os cinco defeitos achados na depuração de 11/12/2026.
Uso: python3 tests/regressao_v0212.py  (Playwright + Chromium)"""
import pathlib, sys
import os
from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').as_uri()
if os.getenv('LUME_TEST_PORT'):
    URL = f"http://127.0.0.1:{int(os.environ['LUME_TEST_PORT'])}/index.html"
falhas = []


def ok(cond, nome):
    print(('ok    ' if cond else 'FALHA ') + nome)
    if not cond:
        falhas.append(nome)


def caixa(pg):
    return pg.evaluate("(document.querySelector('.invalid-box')||{innerText:''}).innerText")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    pg = b.new_page(viewport={'width': 1440, 'height': 900})
    erros = []
    pg.on('pageerror', lambda e: erros.append(str(e)))
    pg.goto(URL)
    pg.evaluate("localStorage.clear()")
    pg.reload()

    # 1. campo numérico vazio
    pg.evaluate("location.hash='#civil-sucessoes'"); pg.wait_for_timeout(400)
    for var in ['filhos', 'premortos']:
        pg.locator('.ctl[data-var=%s] input[type=number]' % var).fill(''); pg.wait_for_timeout(150)
        t = caixa(pg)
        ok('Corrija as entradas' in t and 'Erro interno' not in t, '1. %s vazio vira erro de entrada' % var)
        pg.locator('.sim-bar button:has-text("Restaurar padrão")').click(); pg.wait_for_timeout(150)

    # 2. data calculada além de 2199
    pg.evaluate("location.hash='#penal-prescricao'"); pg.wait_for_timeout(400)
    dt = pg.locator('.ctl[data-var=dataDenuncia] input[type=date]')
    if dt.count() == 0:
        dt = pg.locator('.sim-in input[type=date]').nth(1)
    dt.fill('2195-12-28'); pg.wait_for_timeout(200)
    t = caixa(pg)
    ok('limite de datas' in t and 'Erro interno' not in t, '2. data além de 2199 explicada como limite do domínio')
    pg.locator('.sim-bar button:has-text("Restaurar padrão")').click(); pg.wait_for_timeout(150)

    # 3. resultado fixo não fica sob a barra de abas (1100, 1280 e 1440, abas em duas linhas)
    for w in [1100, 1280, 1440]:
        pg.set_viewport_size({'width': w, 'height': 900})
        pg.evaluate("location.hash='#civil-sucessoes'"); pg.wait_for_timeout(400)
        pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(200)
        gap = pg.evaluate("(()=>{const t=document.querySelector('.tabs').getBoundingClientRect(),a=document.querySelector('.so-a');return a?a.getBoundingClientRect().top-t.bottom:99})()")
        ok(gap >= 0, '3. resultado abaixo das abas a %d px (folga %d)' % (w, gap))

    # 5. Home e End nas abas
    pg.set_viewport_size({'width': 1440, 'height': 900})
    pg.evaluate("location.hash='#civil-sucessoes'"); pg.wait_for_timeout(400)
    pg.locator('[role=tab]').first.focus(); pg.keyboard.press('End'); pg.wait_for_timeout(150)
    ultimo = pg.evaluate("[...document.querySelectorAll('.tabs [role=tab]')].pop().dataset.id")
    ok(pg.evaluate("document.activeElement.dataset.id") == ultimo, '5. End leva à última aba')
    pg.keyboard.press('Home'); pg.wait_for_timeout(150)
    ok(pg.evaluate("document.activeElement.dataset.id") == pg.evaluate("document.querySelector('.tabs [role=tab]').dataset.id"), '5. Home leva à primeira aba')
    pg.close()

    # 4. menu no celular
    pg = b.new_page(viewport={'width': 375, 'height': 800})
    pg.on('pageerror', lambda e: erros.append(str(e)))
    pg.goto(URL + '#civil-sucessoes'); pg.wait_for_timeout(400)
    ok(pg.get_attribute('#menu', 'aria-expanded') == 'false', '4. botão informa menu fechado')
    pg.click('#menu'); pg.wait_for_timeout(200)
    ok(pg.get_attribute('#menu', 'aria-expanded') == 'true', '4. botão informa menu aberto')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    ok('nav-open' not in pg.evaluate("document.body.className") and pg.evaluate("document.activeElement.id") == 'menu', '4. Esc fecha o menu e devolve o foco ao botão')
    pg.click('#menu'); pg.wait_for_timeout(200)
    pg.click('#side a[href="#laboratorios"]'); pg.wait_for_timeout(400)
    ok(pg.evaluate("document.activeElement.tagName") == 'H1', '4. ao trocar de página o foco vai para o título')
    ok(pg.get_attribute('#menu', 'aria-expanded') == 'false', '4. navegar fecha o menu')
    pg.close()
    b.close()

ok(not erros, 'sem erros de página')
print('\n%d falha(s)' % len(falhas))
sys.exit(1 if falhas else 0)
