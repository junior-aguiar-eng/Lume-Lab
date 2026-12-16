"""Linha do tempo normativa (L1) no HTML avulso, em Chromium com rede bloqueada.

Confere comportamento programado da aba "Evolução normativa" de Sucessão legítima (L1) e de Inventário (L2): cada pergunta lê o próprio
marco (celebração, abertura, julgamento), a modulação dos Temas 809 e 498 lê a partilha, as fontes herdam o
estado da base normativa, o teclado alcança as datas e as faixas, e a tela cabe em 375 px.
Não valida o conteúdo jurídico das faixas, que segue em curadoria (docs/linhas/README.md).
Gere o HTML antes. Passe seu caminho em LUME_HTML para testar a cópia de entrega.
"""
import os
from pathlib import Path
from unittest import TestCase

from playwright.sync_api import expect, sync_playwright


class LinhaNormativaUI(TestCase):
    @classmethod
    def setUpClass(cls):
        arquivo = Path(os.getenv('LUME_HTML') or Path(__file__).resolve().parents[1] / 'dist/LUME-Lab.html')
        cls.html = arquivo.resolve(strict=True)
        cls.url = 'http://127.0.0.1/LUME-Lab.html'
        p = sync_playwright().start()
        cls.addClassCleanup(p.stop)
        cls.browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        cls.addClassCleanup(cls.browser.close)

    def abrir(self, largura, rota='#civil-sucessoes', perguntas=7):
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
        page.goto(self.url + rota)
        page.get_by_role('tab', name='Evolução normativa').click()
        expect(page.locator('.ln-q')).to_have_count(perguntas)
        return page

    def pergunta(self, page, texto):
        return page.locator('.ln-q').filter(has=page.get_by_role('heading', name=texto))

    def test_cada_pergunta_le_o_proprio_marco(self):
        page = self.abrir(1280)
        idade = self.pergunta(page, 'Que idade impõe a separação obrigatória')
        expect(idade.locator('.ln-rot')).to_contain_text('Pessoa maior de 60 anos')
        # P-1: mudar a abertura não altera a regra de idade, lida na celebração.
        page.get_by_label('Abertura da sucessão').fill('2020-03-02')
        expect(idade.locator('.ln-rot')).to_contain_text('Pessoa maior de 60 anos')
        # P-2: a Lei 12.344/2010 vigora desde 10/12/2010.
        page.get_by_label('Celebração do casamento').fill('2010-12-10')
        expect(idade.locator('.ln-rot')).to_contain_text('Pessoa maior de 70 anos')
        conv = self.pergunta(page, 'Na separação convencional')
        page.get_by_label('Data do julgamento').fill('2012-01-01')
        expect(conv.locator('.ln-rot')).to_contain_text('Não concorre')
        expect(conv.locator('.ln-rot .ln-k')).to_have_text('Orientação depois superada')

    def test_modulacao_le_a_partilha(self):
        page = self.abrir(1280)
        comp = self.pergunta(page, 'Como sucede o companheiro?')
        expect(comp.locator('.ln-rot')).to_contain_text('Como o cônjuge')
        expect(comp.locator('.ln-avisos')).to_contain_text('a modulação não incide')
        page.get_by_label('Partilha definitiva').fill('2016-08-01')
        expect(comp.locator('.ln-rot')).to_contain_text('preserva-se o art. 1.790')
        expect(comp.locator('.tag.ln-mod')).to_be_visible()
        page.get_by_label('Partilha definitiva').fill('2015-01-01')
        expect(comp.locator('.ln-avisos')).to_contain_text('não pode ser anterior')
        page.get_by_label('Abertura da sucessão').fill('1990-05-01')
        expect(comp.locator('.ln-resp')).to_contain_text('Antes do recorte')
        expect(comp.locator('.ln-avisos')).to_contain_text('não significa ausência de regra')

    def test_fontes_herdam_estado_e_abrem_a_ficha(self):
        page = self.abrir(1280)
        voc = self.pergunta(page, 'Que código rege')
        expect(voc.locator('.ln-fontes .tag.st')).to_contain_text('conferida')
        page = self.abrir(1280, '#pc-tutelas', 1)
        tut = self.pergunta(page, 'estabilização da tutela antecedente')
        expect(tut.locator('.ln-fontes .tag.st')).to_contain_text('a validar')
        tut.get_by_role('button', name='STJ, Corte Especial, EREsp 1.797.365/RS').click()
        expect(page.locator('.drawer')).to_be_visible()
        expect(page.locator('.drawer')).to_contain_text('Por que está pendente')

    def test_teclado_e_restauracao(self):
        page = self.abrir(1280)
        campo = page.get_by_label('Celebração do casamento')
        campo.fill('2025-01-01')
        page.get_by_role('button', name='Restaurar datas').press('Enter')
        expect(campo).to_have_value('2008-06-14')
        resumo = self.pergunta(page, 'Na separação convencional').get_by_text('Faixas da linha (4)')
        resumo.focus()
        page.keyboard.press('Enter')
        expect(self.pergunta(page, 'Na separação convencional').locator('.ln-faixas li')).to_have_count(4)
        expect(self.pergunta(page, 'Na separação convencional').locator('.ln-faixas li.atual')).to_contain_text('2ª Seção')

    def test_inventario_le_a_lavratura(self):
        page = self.abrir(1280, '#civil-inventario', 4)
        expect(page.locator('.ln-legenda')).to_contain_text('Norma administrativa')
        expect(page.locator('.ln-legenda')).not_to_contain_text('Orientação depois superada')
        expect(page.get_by_role('button', name='Julgamento hoje')).to_have_count(0)
        expect(page.locator('.ln-le').first).to_contain_text('lavratura da escritura')
        campo = page.get_by_label('Lavratura da escritura')
        incapaz = self.pergunta(page, 'Havendo interessado incapaz')
        campo.fill('2024-08-29')
        expect(incapaz.locator('.ln-rot')).to_contain_text('Não: com incapaz')
        campo.fill('2024-08-30')
        expect(incapaz.locator('.ln-rot .ln-k')).to_have_text('Divergência sem posição dominante')
        itcmd = self.pergunta(page, 'recolhimento prévio do ITCMD')
        campo.fill('2026-08-28')
        expect(itcmd.locator('.ln-rot')).to_contain_text('dispensada a prova')
        expect(itcmd.locator('.ln-rot .ln-k')).to_have_text('Norma administrativa')
        campo.fill('2006-06-01')
        expect(self.pergunta(page, 'podiam ser feitos por escritura').locator('.ln-resp')).to_contain_text('Antes do recorte')

    def test_prescricao_intervalo_sobreposto(self):
        page = self.abrir(1280, '#civil-prescricao', 3)
        expect(page.locator('.ln-legenda')).to_contain_text('Período de suspensão')
        rjet = self.pergunta(page, 'A suspensão da Lei 14.010/2020')
        expect(rjet.locator('.ln-le')).to_contain_text('nascimento da pretensão e ajuizamento da ação')
        expect(rjet.locator('svg .ln-iv')).to_have_count(1)
        expect(rjet.locator('svg .ln-curso')).to_have_count(1)
        expect(rjet.locator('.ln-rot')).to_contain_text('141 dias')
        page.get_by_label('Nascimento da pretensão').fill('2020-10-29')
        expect(rjet.locator('.ln-rot')).to_contain_text('impedido')
        expect(rjet.locator('.ln-rot')).to_contain_text('1 dia ')
        page.get_by_label('Nascimento da pretensão').fill('2021-02-01')
        expect(rjet.locator('.ln-rot')).to_contain_text('começou depois')
        cc = self.pergunta(page, 'Reparação civil extracontratual')
        page.get_by_label('Nascimento da pretensão').fill('1993-01-10')
        expect(cc.locator('.ln-rot')).to_contain_text('Vinte anos')
        page.get_by_label('Nascimento da pretensão').fill('1993-01-11')
        expect(cc.locator('.ln-rot')).to_contain_text('contados de 11/1/2003')

    def test_recursos_e_tutelas(self):
        page = self.abrir(1280, '#pc-recursos', 2)
        agravo = self.pergunta(page, 'fora do rol do art. 1.015')
        campo = page.get_by_label('Publicação ou prolação da decisão')
        campo.fill('2018-12-19')
        expect(agravo.locator('.ln-rot')).to_contain_text('Letra do rol')
        campo.fill('2018-12-20')
        expect(agravo.locator('.ln-rot')).to_contain_text('Tema 988')
        codigo = self.pergunta(page, 'requisitos de admissibilidade')
        campo.fill('2016-03-17')
        expect(codigo.locator('.ln-rot')).to_contain_text('CPC/1973')
        page = self.abrir(1280, '#pc-tutelas', 1)
        tut = self.pergunta(page, 'estabilização da tutela antecedente')
        expect(tut.locator('.ln-rot')).to_contain_text('Divergência entre Turmas')
        page.get_by_label('Julgamento da controvérsia').fill('2019-01-15')
        expect(tut.locator('.ln-rot')).to_contain_text('3ª Turma')

    def test_prisao_preventiva(self):
        page = self.abrir(1280, '#pp-cautelares', 3)
        oficio = self.pergunta(page, 'decretar a preventiva de ofício')
        campo = page.get_by_label('Decisão que decreta ou converte')
        campo.fill('2015-05-10')
        expect(oficio.locator('.ln-rot')).to_contain_text('Só no curso da ação penal')
        conv = self.pergunta(page, 'converter o flagrante')
        campo.fill('2020-06-01')
        expect(conv.locator('.ln-rot')).to_contain_text('Divergência entre as Turmas')
        rev = self.pergunta(page, 'sem revisão há mais de 90 dias')
        page.get_by_label('Exame da prisão').fill('2021-05-01')
        expect(rev.locator('.ln-rot')).to_contain_text('sob pena de tornar a prisão ilegal')

    def test_375px_sem_rolagem_horizontal(self):
        page = self.abrir(375)
        largura = page.evaluate('document.documentElement.scrollWidth')
        self.assertLessEqual(largura, 375)
        caixa = page.locator('.ln-q').first.locator('svg').bounding_box()
        self.assertLessEqual(caixa['x'] + caixa['width'], 375)
        botoes = page.locator('.ln-datas .acoes-estudo .btn')
        self.assertEqual(botoes.evaluate_all('els => new Set(els.map(el => el.offsetTop)).size'), 1)
