"""Contraste entre lei e jurisprudência no HTML avulso, em Chromium com rede bloqueada.

Nenhum módulo registrado declara divergência antes da fase C4. O teste injeta, só na memória da página,
uma divergência de exemplo em Inventário (escritura com testamento) e confere a interface: sinal discreto,
painel recolhido, filtro de fundamentos, faixa das demais visões, matriz, árvore, lei seca, ficha da norma,
teclado e 375 px.
A divergência injetada não é classificação jurídica: serve apenas ao teste técnico.
Gere o HTML antes. Passe seu caminho em LUME_HTML para testar a cópia de entrega.
"""
import os
from pathlib import Path
from unittest import TestCase

from playwright.sync_api import expect, sync_playwright

INJETAR = """(situacao) => {
  const L = window.LUME, mod = L.registry.get('civil.inventario');
  mod.divergencias = [{ id: 'teste-escritura', situacao, lei: ['cpc610'], aplicacao: ['stj-resp1808767', 'cnj-res35-12b'],
    textos: ['cpc:610'], porque: 'Divergência de exemplo, só para o teste.', st: 'pendente' }];
  const via = mod.rules.find(r => r.id === 'via');
  via.div = 'teste-escritura';
  via.lei = { testOk: ['eq', '$testamento', 'nao'] };
  L.indexarDivergencias(mod, L.divergencias);
  delete L.ui.stores[mod.id];
}"""
CENARIO = "s => window.LUME.ui.storeFor(window.LUME.registry.get('civil.inventario')).setMany(s)"
DIVERGE = {'consenso': True, 'advogado': True, 'testamento': 'sim', 'autorizacao': True, 'incapaz': False}


class ContrasteUI(TestCase):
    @classmethod
    def setUpClass(cls):
        arquivo = Path(os.getenv('LUME_HTML') or Path(__file__).resolve().parents[1] / 'dist/LUME-Lab.html')
        cls.html = arquivo.resolve(strict=True)
        cls.url = 'http://127.0.0.1/LUME-Lab.html'
        p = sync_playwright().start()
        cls.addClassCleanup(p.stop)
        cls.browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        cls.addClassCleanup(cls.browser.close)

    def abrir(self, largura, situacao='ampliacao', injetar=True):
        context = self.browser.new_context(offline=True, viewport={'width': largura, 'height': 950})
        self.addCleanup(context.close)
        page = context.new_page()
        erros, externos = [], []
        page.on('pageerror', lambda erro: erros.append(str(erro)))

        def responder(rota):
            if rota.request.url == self.url:
                rota.fulfill(path=self.html, content_type='text/html; charset=utf-8')
            else:
                externos.append(rota.request.url)
                rota.abort()
        context.route('**/*', responder)
        self.addCleanup(lambda: self.assertEqual(erros, []))
        self.addCleanup(lambda: self.assertEqual(externos, []))
        page.goto(self.url)
        if injetar:
            page.evaluate(INJETAR, situacao)
        page.evaluate("location.hash = '#civil-inventario'")
        expect(page.locator('.kpi[data-res="via"]')).to_be_visible()
        return page

    def test_sem_divergencia_nada_aparece(self):
        page = self.abrir(1280, injetar=False)
        page.evaluate(CENARIO, DIVERGE)
        expect(page.locator('.kpi[data-res="via"] .kv')).to_contain_text('Escritura')
        expect(page.locator('details.contraste')).to_have_count(0)
        page.get_by_role('tab', name='Escritura, arrolamentos e inventário').click()
        expect(page.locator('.tag.ct')).to_have_count(0)

    def test_sinal_painel_recolhido_e_teclado(self):
        page = self.abrir(1280)
        expect(page.locator('details.contraste')).to_have_count(0)
        page.evaluate(CENARIO, DIVERGE)
        kpi = page.locator('.kpi[data-res="via"]')
        painel = kpi.locator('details.contraste')
        expect(painel).to_have_count(1)
        expect(painel).not_to_have_attribute('open', '')
        expect(kpi.locator('.kv')).to_contain_text('Escritura')
        resumo = painel.locator('summary')
        expect(resumo).to_contain_text('lei e jurisprudência divergem')
        resumo.focus()
        page.keyboard.press('Enter')
        expect(painel).to_have_attribute('open', '')
        perguntas = painel.locator('.ct-q > strong').all_inner_texts()
        self.assertEqual(perguntas, ['O que a lei diz?', 'Qual o entendimento jurisprudencial?'])
        expect(painel.locator('.ct-lei')).to_contain_text('Via judicial obrigatória')
        expect(painel.locator('.ct-lei .chip')).to_contain_text('610')
        expect(painel.locator('.ct-apl')).to_contain_text('Escritura')
        expect(painel.locator('.ct-apl .chip')).to_have_count(2)
        expect(painel.locator('.ct-why')).to_contain_text('a aplicação amplia a letra')
        expect(painel.locator('.ct-why .tag.st')).to_contain_text('a validar')
        # resultado que só a letra mostra (inventariante do processo judicial) entra como linha sem valor
        solo = page.locator('dd.ct-solo')
        expect(solo).to_contain_text('não se aplica neste cenário')
        expect(solo.locator('details.contraste')).not_to_have_attribute('open', '')
        # muda dado irrelevante para a divergência: o painel continua aberto nesta visita
        page.evaluate(CENARIO, {'valorSM': 900})
        expect(kpi.locator('details.contraste')).to_have_attribute('open', '')
        kpi.locator('details.contraste summary').focus()
        page.keyboard.press('Enter')
        expect(kpi.locator('details.contraste')).not_to_have_attribute('open', '')
        # o cenário que não dispara a divergência apaga o sinal
        page.evaluate(CENARIO, {'testamento': 'nao'})
        expect(page.locator('details.contraste')).to_have_count(0)

    def test_filtro_de_fundamentos_leva_ao_contraste(self):
        page = self.abrir(1280)
        page.evaluate(CENARIO, DIVERGE)
        expect(page.locator('.ct-aviso')).to_have_count(0)
        page.locator('label.fchip.k-juris input').uncheck()
        aviso = page.locator('.ct-aviso')
        expect(aviso).to_contain_text('interpretação jurisprudencial')
        aviso.get_by_role('button', name='Ver o contraste').click()
        painel = page.locator('.kpi[data-res="via"] details.contraste')
        expect(painel).to_have_attribute('open', '')
        expect(painel.locator('summary')).to_be_focused()

    def test_faixa_matriz_e_arvore_marcam_o_que_vem_da_aplicacao(self):
        page = self.abrir(1280)
        page.evaluate(CENARIO, DIVERGE)
        page.get_by_role('tab', name='Escritura, arrolamentos e inventário').click()
        expect(page.locator('.strip .tag.ct')).to_contain_text('lei e jurisprudência divergem')
        expect(page.locator('.strip .tag.ct .sr')).to_contain_text('Via judicial obrigatória')
        cab = page.locator('table.cmp thead th')
        expect(cab.filter(has_text='Escritura pública')).to_contain_text('só pela jurisprudência')
        expect(cab.filter(has_text='Arrolamento sumário')).to_contain_text('pela letra da lei')
        expect(cab.filter(has_text='Inventário comum').locator('.tag.ct')).to_have_count(0)
        page.get_by_role('tab', name='Árvore da via extrajudicial').click()
        expect(page.locator('.gnode.ct-aplicacao[data-id="e-escr"]')).to_have_count(1)
        expect(page.locator('.gnode.ct-lei[data-id="e-test"]')).to_have_count(1)
        expect(page.locator('.gnode.ct[data-id="n0"]')).to_have_count(0)
        self.assertIn('só pela jurisprudência', page.locator('.gnode[data-id="e-escr"]').get_attribute('aria-label'))
        # no resumo do cenário das demais visões, o mesmo painel recolhido
        expect(page.locator('.scenario-result details.contraste').first).not_to_have_attribute('open', '')

    def test_situacoes_inconstitucional_integracao_e_controvertida(self):
        for situacao, esperado in (
                ('inconstitucional', 'declarado inconstitucional'),
                ('integracao', 'A lei não resolve expressamente'),
                ('controvertida', 'Não há entendimento consolidado')):
            with self.subTest(situacao=situacao):
                page = self.abrir(1280, situacao)
                page.evaluate(CENARIO, DIVERGE)
                painel = page.locator('.kpi[data-res="via"] details.contraste')
                painel.locator('summary').click()
                expect(painel).to_contain_text(esperado)
                riscado = painel.locator('.ct-lei s')
                if situacao == 'inconstitucional':
                    expect(riscado).to_have_text('Via judicial obrigatória')
                else:
                    expect(riscado).to_have_count(0)

    def test_tela_estreita(self):
        page = self.abrir(375)
        page.evaluate(CENARIO, DIVERGE)
        painel = page.locator('.kpi[data-res="via"] details.contraste')
        painel.locator('summary').click()
        expect(painel.locator('.ct-body')).to_be_visible()
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)
        caixa = painel.bounding_box()
        self.assertLessEqual(caixa['x'] + caixa['width'], 375)

    def test_lei_seca_mostra_o_entendimento_no_artigo(self):
        page = self.abrir(1280)
        page.get_by_role('button', name='Lei seca do instituto').click()
        art = page.locator('.drawer article.lit[data-k="cpc:610"]')
        expect(art).to_be_visible()
        quadro = art.locator('details.ct-lit')
        expect(quadro).to_have_count(1)
        expect(quadro).not_to_have_attribute('open', '')
        resumo = quadro.locator('summary')
        expect(resumo).to_contain_text('Qual o entendimento jurisprudencial?')
        expect(resumo).to_contain_text('a aplicação amplia a letra')
        resumo.focus()
        page.keyboard.press('Enter')
        expect(quadro).to_have_attribute('open', '')
        expect(quadro.locator('.chip').filter(has_text='1.808.767')).to_have_count(1)
        expect(quadro.locator('.chip').filter(has_text='Resolução CNJ 35')).to_have_count(1)
        expect(quadro.locator('.tag.st')).to_contain_text('a validar')
        # a linha antiga "Interpretado por" não se repete no artigo com quadro, e nenhum precedente aparece duas vezes
        expect(art.locator('.lit-i')).to_have_count(0)
        chips = quadro.locator('.chip').all_inner_texts()
        self.assertEqual(len(chips), len(set(chips)))
        # artigo sem divergência não ganha quadro
        expect(page.locator('.drawer article.lit:not([data-k="cpc:610"]) details.ct-lit')).to_have_count(0)
        # o link leva ao laboratório que usa a divergência
        quadro.locator('a.ct-mod').click()
        expect(page.locator('.drawer')).to_be_hidden()
        self.assertEqual(page.evaluate('location.hash'), '#civil-inventario')

    def test_lei_seca_sem_divergencia_fica_como_antes(self):
        page = self.abrir(1280, injetar=False)
        page.get_by_role('button', name='Lei seca do instituto').click()
        expect(page.locator('.drawer article.lit[data-k="cpc:610"]')).to_be_visible()
        expect(page.locator('.drawer details.ct-lit')).to_have_count(0)

    def test_inconstitucional_avisa_no_artigo(self):
        page = self.abrir(1280, 'inconstitucional')
        page.get_by_role('button', name='Lei seca do instituto').click()
        quadro = page.locator('.drawer article.lit[data-k="cpc:610"] details.ct-lit')
        expect(quadro.locator('summary')).to_contain_text('declarado inconstitucional')
        quadro.locator('summary').click()
        expect(quadro).to_contain_text('Este texto não se aplica')

    def test_ficha_da_norma_lista_os_papeis(self):
        page = self.abrir(1280)
        for norma, papel in (('cpc610', 'Como leitura literal'), ('stj-resp1808767', 'Como aplicação')):
            with self.subTest(norma=norma):
                page.evaluate('id => window.LUME.ui.openNorma(id)', norma)
                secao = page.locator('.drawer .dw-ct')
                expect(secao).to_contain_text('Contraste entre lei e jurisprudência')
                expect(secao.locator('h4')).to_have_count(1)
                expect(secao.locator('h4')).to_contain_text(papel)
                expect(secao.locator('li[data-div="teste-escritura"]')).to_contain_text('a aplicação amplia a letra')
                expect(secao.locator('a.ct-mod')).to_contain_text('Inventário')
        page.evaluate("id => window.LUME.ui.openNorma(id)", 'cc1829')
        expect(page.locator('.drawer .dw-ct')).to_have_count(0)

    def test_lei_seca_em_tela_estreita(self):
        page = self.abrir(375)
        page.get_by_role('button', name='Lei seca do instituto').click()
        quadro = page.locator('.drawer article.lit[data-k="cpc:610"] details.ct-lit')
        quadro.locator('summary').click()
        expect(quadro.locator('.ct-body')).to_be_visible()
        caixa = quadro.bounding_box()
        self.assertLessEqual(caixa['x'] + caixa['width'], 375)
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)
