"""Calculadoras de sucessão da v0.2.13 (partilha ampliada, legítima e prazos), pela interface.
Execute: python3 tests/calculadoras_sucessao.py"""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import re
from threading import Thread
import unittest

from playwright.sync_api import expect, sync_playwright


class SilentHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


class Calculadoras(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        raiz = Path(__file__).resolve().parents[1]
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SilentHandler, directory=str(raiz)))
        cls.addClassCleanup(cls.server.server_close)
        Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.addClassCleanup(cls.server.shutdown)
        cls.url = f"http://127.0.0.1:{cls.server.server_port}/index.html#sucessoes-calculadoras"
        cls.playwright = sync_playwright().start()
        cls.addClassCleanup(cls.playwright.stop)
        cls.browser = cls.playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.page = self.browser.new_page(viewport={"width": 1440, "height": 1000})
        self.addCleanup(self.page.close)
        self.erros = []
        self.page.on("pageerror", lambda e: self.erros.append(str(e)))
        self.page.route("https://**/*", lambda route: route.abort())
        self.page.goto(self.url)
        self.addCleanup(lambda: self.assertEqual(self.erros, []))

    # ---------- partilha ampliada ----------
    def partilha_universal(self, filhos, valor):
        form = self.page.locator(".consulta-partilha")
        form.get_by_label("Regime de bens").select_option("comunhao_universal")
        form.get_by_label("Informar família por ramo").check()
        for i, (nome, situacao, netos) in enumerate(filhos):
            if i:
                form.get_by_role("button", name="Adicionar filho", exact=True).click()
            ramo = form.locator("fieldset.ramo").nth(i)
            ramo.get_by_label("Nome do filho").fill(nome)
            ramo.get_by_label("Situação").select_option(situacao)
            ramo.get_by_label("Filiação").select_option("comum")
            if netos:
                ramo.get_by_label("Netos deste ramo").fill("\n".join(netos))
        item = form.locator(".patrimonio fieldset").first
        item.get_by_label("Descrição").fill("Casa")
        item.get_by_label("Valor líquido").fill(valor)
        item.get_by_label("Comunicação do bem").select_option("comum")
        form.get_by_label(re.compile("Confirmo")).check()
        form.get_by_role("button", name="Calcular partilha", exact=True).click()
        return form

    def valor(self, form, pessoa):
        tabela = form.get_by_role("table", name=re.compile("Total por herdeiro"))
        linha = tabela.get_by_role("row").filter(has=self.page.get_by_role("rowheader", name=re.compile("^" + re.escape(pessoa))))
        return linha.locator("td").first

    def test_renunciante_nao_e_representado_e_indigno_e(self):
        form = self.partilha_universal([("Ana", "renunciante", ["Alice"]), ("Bruno", "vivo", []), ("Caio", "indigno", ["Clara", "Cecília"])], "1.200.000,00")
        expect(self.valor(form, "Bruno")).to_contain_text("R$ 300.000,00")
        expect(self.valor(form, "Clara")).to_contain_text("R$ 150.000,00")
        expect(self.valor(form, "Cecília")).to_contain_text("R$ 150.000,00")
        expect(form.get_by_role("table", name=re.compile("Total por herdeiro"))).not_to_contain_text("Alice")
        for etapa, rotulo in (("Herdeiro renunciante", "Regra legal"), ("Herdeiro excluído por indignidade", "Regra legal"), ("Filhos do renunciante", "Regra legal")):
            resumo = form.get_by_text("Ver fundamento · " + etapa, exact=True)
            expect(resumo).to_be_visible()
            expect(resumo.locator("..")).to_contain_text(rotulo)

    def test_todos_renunciam_netos_por_direito_proprio(self):
        form = self.partilha_universal([("Ana", "renunciante", ["Alice"]), ("Bruno", "renunciante", ["Beto", "Bia"])], "900.000,00")
        for neto in ("Alice", "Beto", "Bia"):
            expect(self.valor(form, neto)).to_contain_text("R$ 150.000,00")
        expect(form.get_by_text("Ver fundamento · Todos os filhos renunciaram", exact=True)).to_be_visible()

    def test_deserdado_marcado_como_controversia(self):
        form = self.partilha_universal([("Ana", "deserdado", ["Alice"]), ("Bruno", "vivo", [])], "800.000,00")
        expect(self.valor(form, "Alice")).to_contain_text("R$ 200.000,00")
        resumo = form.get_by_text("Ver fundamento · Herdeiro deserdado", exact=True)
        expect(resumo.locator("..")).to_contain_text("Controvérsia interpretativa")

    def test_sem_descendente_chamado(self):
        form = self.partilha_universal([("Ana", "renunciante", []), ("Bruno", "premorto", [])], "500.000,00")
        expect(form).to_contain_text("Nenhum descendente é chamado")
        expect(form.get_by_text("Ver fundamento · Nenhum descendente chamado", exact=True)).to_be_visible()

    # ---------- legítima ----------
    def test_legitima_colacao_e_reducao_do_legado(self):
        self.page.get_by_role("tab", name="Legítima").click()
        p = self.page.locator("#calc-p-legitima")
        p.get_by_label("Data da abertura da sucessão").fill("2024-05-10")
        expect(p).to_contain_text("art. 639, parágrafo único")
        p.get_by_label("Bens existentes").fill("500.000,00")
        p.get_by_label("Dívidas do falecido").fill("100.000,00")
        p.get_by_role("button", name="Adicionar doação").click()
        d = p.locator("fieldset.cs-item").filter(has=self.page.get_by_text("Doação em vida", exact=True))
        d.get_by_label("Valor no ato da liberalidade").fill("50.000,00")
        d.get_by_label("Valor do bem na abertura da sucessão").fill("80.000,00")
        p.get_by_role("button", name="Adicionar legado").click()
        lg = p.locator("fieldset.cs-item").filter(has=self.page.get_by_text("Legado", exact=True))
        lg.get_by_label("Beneficiário").fill("Ana")
        lg.get_by_label("Valor do legado").fill("250.000,00")
        p.get_by_role("button", name="Calcular a legítima").click()
        res = p.locator(".cs-res")
        expect(res).to_contain_text("R$ 280.000,00")
        testamento = res.get_by_role("table", name="Testamento")
        expect(testamento).to_contain_text("R$ 50.000,00")
        expect(res).to_contain_text("R$ 400.000,00 entram na partilha (bens líquidos e reduções) e R$ 400.000,00 têm destino")
        # o critério do valor muda com a data da abertura
        p.get_by_label("Data da abertura da sucessão").fill("2010-05-10")
        expect(p).to_contain_text("corrigido monetariamente até a abertura")
        expect(d.get_by_label("Valor do ato corrigido até a abertura")).to_be_visible()
        expect(d.get_by_label("Valor do bem na abertura da sucessão")).to_be_hidden()

    def test_legitima_rejeita_valor_invalido(self):
        self.page.get_by_role("tab", name="Legítima").click()
        p = self.page.locator("#calc-p-legitima")
        p.get_by_label("Data da abertura da sucessão").fill("2024-05-10")
        p.get_by_label("Bens existentes").fill("abc")
        p.get_by_role("button", name="Calcular a legítima").click()
        expect(p.get_by_role("alert")).to_contain_text("Informe o valor dos bens existentes")

    # ---------- prazos ----------
    def test_prazos_transicao_cc2028(self):
        self.page.goto(self.url + "/prazos")
        p = self.page.locator("#calc-p-prazos")
        p.get_by_label("Abertura da sucessão (óbito)").fill("1991-06-01")
        p.get_by_label("Encerramento do inventário").fill("1995-07-28")
        p.get_by_label("Registro da doação questionada").fill("1993-01-11")
        p.get_by_label("Data de referência").fill("2026-12-12")
        p.get_by_role("button", name="Calcular os prazos").press("Enter")
        for nome, intervalo in [
            ("Petição de herança", "20 anos · de 01/06/1991 a 01/06/2011"),
            ("Ação de sonegados", "10 anos · de 11/01/2003 a 11/01/2013"),
            ("Redução de doação inoficiosa", "10 anos · de 11/01/2003 a 11/01/2013"),
        ]:
            resumo = p.locator("article.cs-prazo").filter(has_text=nome).locator(".cs-datas")
            expect(resumo).to_contain_text(intervalo)

    def test_prazos_com_suspensao_da_pandemia(self):
        self.page.get_by_role("tab", name="Prazos").click()
        p = self.page.locator("#calc-p-prazos")
        p.get_by_label("Abertura da sucessão (óbito)").fill("2015-06-10")
        p.get_by_label("Data de referência").fill("2026-12-11")
        p.get_by_role("button", name="Calcular os prazos").click()
        peticao = p.locator("article.cs-prazo").filter(has_text="Petição de herança")
        expect(peticao).to_contain_text("29/10/2025")
        expect(peticao).to_contain_text("Prazo suspenso por 141 dias")
        expect(peticao).to_contain_text("Encerrado")
        p.get_by_label(re.compile("regime emergencial")).uncheck()
        p.get_by_role("button", name="Calcular os prazos").click()
        expect(p.locator("article.cs-prazo").filter(has_text="Petição de herança")).to_contain_text("10/06/2025")

    def test_rota_de_aba_e_navegacao(self):
        self.page.goto(self.url + "/prazos")
        expect(self.page.get_by_role("tab", name="Prazos")).to_have_attribute("aria-selected", "true")
        self.page.get_by_role("tab", name="Legítima").click()
        self.assertTrue(self.page.url.endswith("#sucessoes-calculadoras/legitima"))
        expect(self.page.locator("#side a[href='#calculadoras']")).to_have_class(re.compile("on"))
        self.page.goto(self.url.replace("sucessoes-calculadoras", "sucessoes"))
        expect(self.page.get_by_role("heading", name="Sucessões", level=1)).to_be_visible()
        self.page.locator("a.labcard.tool").filter(has_text="Calculadoras de sucessões").click()
        self.page.get_by_role("tab", name="Prazos").click()
        expect(self.page.get_by_role("tab", name="Prazos")).to_have_attribute("aria-selected", "true")
        self.page.goto(self.url.replace("sucessoes-calculadoras", "civil-sucessoes"))
        expect(self.page.locator(".crumb a[href='#sucessoes']")).to_have_text("Sucessões")
        self.page.locator("[role=tab][data-id=cases]").click()
        self.page.locator('.mod-head a[href="#sucessoes-calculadoras"]').click()
        expect(self.page.get_by_role("tab", name="Partilha")).to_have_attribute("aria-selected", "true")

    def test_abas_por_teclado(self):
        aba = self.page.get_by_role("tab", name="Partilha")
        aba.focus()
        self.page.keyboard.press("ArrowRight")
        expect(self.page.get_by_role("tab", name="Legítima")).to_be_focused()
        expect(self.page.get_by_role("tab", name="Legítima")).to_have_attribute("aria-selected", "true")
        self.page.keyboard.press("End")
        expect(self.page.get_by_role("tab", name="Colaterais")).to_have_attribute("aria-selected", "true")
        expect(self.page.locator("#calc-p-partilha")).to_be_hidden()


if __name__ == "__main__":
    unittest.main(verbosity=2)
