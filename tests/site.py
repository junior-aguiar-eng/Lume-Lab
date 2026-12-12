"""Testa os arquivos de publicação em raiz e numa URL de projeto do Pages."""
import os
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'dist' / 'site'


class Site(unittest.TestCase):
    def test_publicacao(self):
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
            for prefix, width in [('/', 1440), ('/Lume-Lab/', 375)]:
                with self.subTest(prefix=prefix):
                    ctx = browser.new_context(viewport={'width': width, 'height': 850}, reduced_motion='reduce')
                    page = ctx.new_page()
                    page.set_default_timeout(4500)
                    erros = []
                    page.on('pageerror', lambda error: erros.append(str(error)))
                    page.on('console', lambda msg: erros.append(msg.text) if msg.type == 'error' else None)
                    base = 'https://exemplo.test' + prefix
                    arquivos = {base + f.name: f for f in SITE.iterdir()}
                    self.assertEqual(len(arquivos), 3)
                    arquivos[base] = SITE / 'index.html'

                    def servir(route):
                        url = route.request.url.split('#')[0]
                        if url not in arquivos:
                            erros.append(url)
                            route.abort()
                        else:
                            route.fulfill(path=arquivos[url])
                    ctx.route('**/*', servir)
                    page.goto(base + '#sucessoes')
                    expect(page.locator('.fam h1')).to_have_text('Sucessões')
                    expect(page.locator('.brand strong')).to_have_text('LUME Lab')
                    expect(page.locator('#side-nav a:not([href^="#"]), .fam a:not([href^="#"])')).to_have_count(0)
                    self.assertNotIn('junior-aguiar-eng.github.io/Lume/', next(SITE.glob('*.js')).read_text(encoding='utf-8'))
                    page.locator('.fam a[href="#sucessoes-caso"]').click()
                    page.locator('.mare .opt').nth(1).click()
                    expect(page.locator('.mare-retorno')).to_contain_text('Você acertou')
                    page.locator('.mare-retorno .chip').first.click()
                    expect(page.locator('.dw-close')).to_be_visible()
                    expect(page.locator('.dw-ed')).to_have_count(0)
                    page.keyboard.press('Escape')
                    page.goto(base + '#penal-dosimetria')
                    page.reload()
                    expect(page.locator('.dose-resumo')).to_contain_text('2 anos, 3 meses, 15 d')
                    page.get_by_text('Duas condenações', exact=True).click()
                    expect(page.locator('#dose-prazos')).to_contain_text('Sem prazo superado')
                    page.goto(base + '#home')
                    expect(page.locator('.hero')).to_be_visible()
                    expect(page.locator('a[href="#infra-testes"]')).to_have_count(0)
                    urls = page.locator('#side-nav a[data-r]').evaluate_all('links => links.map(a => a.hash)')
                    self.assertGreaterEqual(len(urls), 20)
                    for hash_ in urls:
                        page.goto(base + hash_)
                        expect(page.locator('#main h1').first).to_be_visible()
                        self.assertNotIn('Página não encontrada', page.locator('#main').inner_text())
                    self.assertEqual(erros, [])
                    ctx.close()
            browser.close()


if __name__ == '__main__':
    unittest.main()
