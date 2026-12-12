"""Testa os arquivos de publicação em raiz e numa URL de projeto do Pages."""
import os
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'dist' / 'site'


class Site(unittest.TestCase):
    def conferir_civil(self, page, base):
        # Casos c1 de invalidade e prescrição, pelas variáveis do laboratório.
        page.goto(base + '#civil-invalidade')
        vicio = page.get_by_label('Vício do negócio')
        motivos = page.locator('.msgs')
        expect(page.locator('[data-res=last]')).to_have_text('11/05/2026')
        expect(motivos).to_contain_text('CC, art. 178')
        expect(motivos).to_contain_text('10/05/2026')
        consulta = page.get_by_label('Data de referência (hoje)')
        consulta.fill('2026-05-11')
        expect(page.locator('[data-res=situacao] .kv')).to_contain_text('ainda cabe a ação')
        consulta.fill('2026-12-10')
        vicio.select_option('simulacao')
        expect(page.locator('[data-res=espTxt] .kv')).to_have_text('Nulidade')
        expect(page.locator('[data-res=conf]')).to_have_text('Não')
        expect(page.locator('[data-res=last]')).to_have_count(0)
        expect(motivos).to_contain_text('O negócio simulado é nulo')
        expect(motivos).to_contain_text('CC, art. 167')
        vicio.select_option('erro')
        expect(page.locator('[data-res=situacao] .kv')).to_have_text('Anulabilidade decaída')
        expect(page.locator('[data-res=legit]')).to_contain_text('Somente os interessados')
        expect(page.locator('[data-res=last]')).to_have_text('11/05/2026')
        expect(motivos).not_to_contain_text('CC, art. 167')

        page.goto(base + '#civil-prescricao')
        referencia = page.get_by_label('Data de referência (hoje)')
        referencia.fill('2024-12-10')
        limite = page.locator('[data-res=limite] .kv')
        situacao = page.locator('[data-res=situ] .kv')
        expect(limite).to_have_text('03/08/2022')
        expect(situacao).to_have_text('Consumada')
        page.get_by_role('switch', name='Houve ato interruptivo').press('Space')
        ato = page.get_by_label('Data do ato interruptivo')
        ato.fill('2022-03-16')
        expect(limite).to_have_text('17/03/2025')
        expect(motivos).to_contain_text('141')
        page.get_by_role('tab', name='Linha do tempo').press('Enter')
        expect(page.locator('.tl-table')).to_contain_text('RJET: 141 dias')
        page.get_by_role('tab', name='Laboratório').press('Enter')
        page.get_by_label('Termo inicial').fill('2021-03-15')
        for dia, fim in [('14', '15/03/2027'), ('15', '15/03/2027')]:
            ato.fill(f'2024-03-{dia}')
            expect(limite).to_have_text(fim)
            expect(situacao).to_have_text('Em curso')
            expect(motivos).to_contain_text('Interrupção: recomeço por inteiro')
            expect(motivos).to_contain_text('CC, art. 202')
        ato.fill('2024-03-18')
        expect(limite).to_have_text('15/03/2024')
        expect(situacao).to_have_text('Consumada')
        expect(motivos).to_contain_text('Interrupção tardia')
        expect(motivos).not_to_contain_text('recomeç')
        page.get_by_role('tab', name='Linha do tempo').press('Enter')
        expect(page.locator('.tl-table')).to_contain_text('ato tardio')
        expect(page.locator('.tl-table')).not_to_contain_text('recomeça')
        page.get_by_role('tab', name='Laboratório').press('Enter')
        expect(ato).to_have_value('2024-03-18')
        referencia.fill('2019-03-14')
        expect(motivos).to_contain_text('Datas fora de ordem')
        page.get_by_role('button', name='Restaurar padrão').press('Enter')
        expect(referencia).to_have_value('2026-12-10')
        expect(ato).to_be_hidden()
        expect(limite).to_have_text('03/08/2022')
        expect(situacao).to_have_text('Consumada')
        expect(motivos).not_to_contain_text('Interrupção tardia')
        expect(motivos).not_to_contain_text('Datas fora de ordem')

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
                    self.conferir_civil(page, base)
                    page.goto(base + '#home')
                    page.locator('.hero a[href="#sucessoes"]').press('Enter')
                    expect(page.locator('.fam h1')).to_have_text('Sucessões')
                    expect(page.locator('.brand strong')).to_have_text('LUME Lab')
                    expect(page.locator('#side-nav a:not([href^="#"]), .fam a:not([href^="#"])')).to_have_count(0)
                    self.assertNotIn('junior-aguiar-eng.github.io/Lume/', next(SITE.glob('*.js')).read_text(encoding='utf-8'))
                    page.locator('.fam a[href="#sucessoes-caso"]').press('Enter')
                    page.locator('.mare .opt').nth(1).click()
                    expect(page.locator('.mare-retorno')).to_contain_text('Você acertou')
                    page.locator('.mare-retorno .chip').first.click()
                    expect(page.locator('.dw-close')).to_be_visible()
                    expect(page.locator('.dw-ed')).to_have_count(0)
                    page.keyboard.press('Escape')
                    page.locator('.mare-retorno a[href="#civil-sucessaogeral"]').press('Enter')
                    expect(page.locator('.mare-guia')).to_contain_text('Bento aceitou por escrito')
                    page.get_by_role('link', name='Voltar ao caso').press('Enter')
                    expect(page.locator('.mare-retorno')).to_be_focused()
                    page.get_by_text('Próxima etapa').press('Enter')
                    page.locator('.mare .opt').nth(2).press('Enter')
                    for art in ('1.659', '1.660'):
                        page.locator('.mare-retorno .chip').filter(has_text=art).press('Enter')
                        expect(page.locator('.dw-lit .lit-t')).to_contain_text(art)
                        page.keyboard.press('Escape')
                    page.goto(base + '#civil-inventario')
                    page.get_by_role('tab', name='Escritura, arrolamentos e inventário').press('Enter')
                    expect(page.locator('.view-hint')).to_contain_text('diverge')
                    linha = page.get_by_role('row').filter(has_text='Tributos de transmissão')
                    linha.locator('.chip').first.press('Enter')
                    expect(page.locator('.dw-sint')).to_contain_text('legislação tributária')
                    expect(page.locator('.dw-src')).to_contain_text('11/12/2026')
                    expect(page.locator('.dw-src a')).to_have_attribute('href', 'https://atos.cnj.jus.br/files/compilado133356202608286a918e449c75c.pdf#page=6')
                    expect(page.locator('.dw-lit')).to_contain_text('5 dias, ou conforme dispuser a legislação tributária')
                    expect(page.locator('.dw-sin')).to_contain_text('Ainda sem validação editorial')
                    page.keyboard.press('Escape')
                    page.goto(base + '#home')
                    page.locator('.labcard[href="#penal-dosimetria"]').press('Enter')
                    page.wait_for_url('**#penal-dosimetria')
                    page.reload()
                    expect(page.locator('.dose-resumo')).to_contain_text('2 anos, 3 meses, 15 d')
                    page.get_by_text('Duas condenações', exact=True).click()
                    expect(page.locator('#dose-prazos')).to_contain_text('Sem prazo superado')
                    for nome in ('Duplicar', 'Guardar A'):
                        page.get_by_role('button', name=nome, exact=True).press('Enter')
                    page.get_by_label('Confissão espontânea perante a autoridade').press('Space')
                    expect(page.locator('#dose-ab')).to_contain_text('Crime 2 · Mudança na 2ª fase')
                    expect(page.locator('#dose-ab')).to_contain_text('Crime 1 · Três fases mantidas')
                    page.get_by_role('button', name='Excluir cenário A', exact=True).press('Enter')
                    page.get_by_role('dialog').get_by_role('button', name='Confirmar exclusão').press('Enter')
                    expect(page.get_by_role('button', name='Guardar A')).to_be_focused()
                    expect(page.locator('.dose-resumo')).to_contain_text('2 crimes')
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
