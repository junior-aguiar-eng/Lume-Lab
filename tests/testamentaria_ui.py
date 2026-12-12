"""Sublaboratório de Sucessão testamentária (v0.2.15), pela interface.
Execute: python3 tests/testamentaria_ui.py"""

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


class Testamentaria(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        raiz = Path(__file__).resolve().parents[1]
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SilentHandler, directory=str(raiz)))
        cls.addClassCleanup(cls.server.server_close)
        Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.addClassCleanup(cls.server.shutdown)
        cls.url = f"http://127.0.0.1:{cls.server.server_port}/index.html"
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
        self.page.goto(self.url + "#sucessoes")
        self.page.evaluate("localStorage.clear()")
        self.addCleanup(lambda: self.assertEqual(self.erros, []))

    def abrir(self):
        self.page.goto(self.url + "#civil-testamentaria")
        self.page.wait_for_selector("h1:has-text('Sucessão testamentária')")

    def definir(self, var, valor):
        ctl = self.page.locator(f".ctl[data-var={var}]").first
        if ctl.locator("select").count():
            ctl.locator("select").select_option(valor)
        elif ctl.locator("input[type=radio]").count():
            ctl.locator(f"input[type=radio][value='{valor}']").check()
        elif ctl.locator("input[type=checkbox]").count():
            ctl.locator("input[type=checkbox]").set_checked(bool(valor))
        else:
            inp = ctl.locator("input").first
            inp.fill(str(valor)); inp.dispatch_event("change")
        self.page.wait_for_timeout(150)

    def resultado(self, rotulo):
        return self.page.locator(".res, .kpi, .row").filter(has_text=rotulo).first.inner_text()

    def test_hub_e_navegacao(self):
        cards = self.page.locator(".page.fam section[aria-labelledby=fam-sub] .labcard")
        self.assertEqual(cards.count(), len(self.page.evaluate("LUME.registry.familias[0].modulos")))
        card = self.page.locator(".page.fam section[aria-labelledby=fam-sub] .labcard[href='#civil-testamentaria']")
        self.assertEqual(card.count(), 1)
        sub = self.page.locator(".nav-sub a[href='#civil-testamentaria']")
        self.assertEqual(sub.count(), 1)
        card.click(); self.page.wait_for_timeout(300)
        self.assertEqual(self.page.evaluate("location.hash"), "#civil-testamentaria")
        crumb = self.page.locator(".mod-head .crumb a[href='#sucessoes']")
        self.assertEqual(crumb.count(), 1)
        self.assertEqual(self.page.locator(".mod-head a.ls-btn[href='#sucessoes-calculadoras']").count(), 1)

    def test_padrao_reduz(self):
        self.abrir()
        txt = self.page.locator("main").inner_text()
        self.assertIn("Válido na forma", txt)
        self.assertIn("Reduzidas de 70% para 50%", txt)

    def test_idade_nulo(self):
        self.abrir()
        self.definir("idade", 15)
        txt = self.page.locator("main").inner_text()
        self.assertIn("Nulo: testador incapaz ao testar", txt)
        self.assertIn("Ineficazes: o testamento é nulo", txt)

    def test_rompimento_e_excecao_stj(self):
        self.abrir()
        self.definir("fato", "desc_novo")
        self.assertIn("Ineficazes: o testamento se rompeu", self.page.locator("main").inner_text())
        self.assertTrue(self.page.locator(".ctl[data-var=jaTinha]").is_visible())
        self.definir("jaTinha", True)
        txt = self.page.locator("main").inner_text()
        self.assertIn("Reduzidas de 70% para 50%", txt)
        self.assertIn("Descendente superveniente com prole anterior", txt)

    def test_deserdacao_prazo(self):
        self.abrir()
        self.assertFalse(self.page.locator(".ctl[data-var=causa]").is_visible())
        self.definir("deserda", True)
        self.assertIn("Eficaz: o deserdado perde a legítima", self.page.locator("main").inner_text())
        self.definir("dataProva", "2027-03-02")
        self.assertIn("Ineficaz: prova buscada depois de quatro anos", self.page.locator("main").inner_text())

    def test_visoes(self):
        self.abrir()
        tabs = self.page.locator(".tabs [role=tab]")
        nomes = tabs.all_inner_texts()
        for n in ["Árvore da deserdação", "Formas ordinárias de testamento", "Recordação ativa", "Microcasos"]:
            self.assertTrue(any(n in x for x in nomes), n)
        tabs.filter(has_text="Formas ordinárias").first.click(); self.page.wait_for_timeout(200)
        self.assertIn("Pelo menos três", self.page.locator("main").inner_text())

    def test_lei_seca(self):
        self.abrir()
        self.page.evaluate("UI=LUME.ui")
        n = self.page.evaluate("LUME.leiSeca && LUME.leiSeca['civil.testamentaria'] ? LUME.leiSeca['civil.testamentaria'].blocos.length : 0")
        self.assertEqual(n, 7)
        faltam = self.page.evaluate("(()=>{var f=[];LUME.leiSeca['civil.testamentaria'].blocos.forEach(b=>b.itens.forEach(i=>{if(!LUME.textos[i])f.push(i)}));return f})()")
        self.assertEqual(faltam, [])


if __name__ == "__main__":
    unittest.main(verbosity=1)
