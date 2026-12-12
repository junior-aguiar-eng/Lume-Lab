"""Sublaboratório de Sucessão em geral (v0.2.16), pela interface.
Execute: python3 tests/sucessaogeral_ui.py"""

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


class SucessaoGeral(unittest.TestCase):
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
        self.page.goto(self.url + "#civil-sucessaogeral")
        self.page.wait_for_selector("h1:has-text('Sucessão em geral')")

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

    def main(self):
        return self.page.locator("main").inner_text()

    def test_hub_ordem_e_menu(self):
        hrefs = self.page.locator(".page.fam section[aria-labelledby=fam-sub] .labcard").evaluate_all("els => els.map(e => e.getAttribute('href'))")
        self.assertEqual(hrefs, ["#civil-sucessaogeral", "#civil-sucessoes", "#civil-testamentaria", "#civil-inventario"])
        self.assertEqual(self.page.locator(".nav-sub a[href='#civil-sucessaogeral']").count(), 1)
        self.abrir()
        self.assertEqual(self.page.locator(".mod-head .crumb a[href='#sucessoes']").count(), 1)

    def test_padrao(self):
        self.abrir()
        self.assertIn("Legitimado: sucede desde a abertura", self.main())
        self.assertIn("Aceitação tácita: transmissão definitiva", self.main())

    def test_prole_eventual(self):
        self.abrir()
        self.definir("sujeito", "prole")
        self.assertIn("Não legitimado: só pode ser chamado por testamento", self.main())
        self.definir("via", "testamentaria")
        self.assertTrue(self.page.locator(".ctl[data-var=concebido]").is_visible())
        self.definir("concebido", False)
        self.assertIn("Não sucede: bens reservados vão aos herdeiros legítimos", self.main())

    def test_renuncia_forma_e_credor(self):
        self.abrir()
        self.assertFalse(self.page.locator(".ctl[data-var=forma]").is_visible())
        self.definir("ato", "renuncia")
        self.definir("forma", "particular")
        self.assertIn("Renúncia inválida", self.main())
        self.definir("forma", "escritura")
        self.definir("credores", "prejudicados")
        self.definir("ciencia", "2025-05-02")
        self.definir("habilitacao", "2025-06-02")
        self.assertIn("Habilitação tardia", self.main())
        self.assertFalse(self.page.locator(".ctl[data-var=cessao]").is_visible())

    def test_indignidade(self):
        self.abrir()
        self.definir("indigno", True)
        self.assertIn("Excluído, se a causa for provada na ação", self.main())
        self.definir("condenacao", True)
        self.assertIn("Excluído de imediato pela condenação penal transitada", self.main())
        self.definir("causa", "outra")
        self.assertIn("Não há exclusão: o ato não está no rol legal", self.main())

    def test_visoes(self):
        self.abrir()
        nomes = self.page.locator(".tabs [role=tab]").all_inner_texts()
        for n in ["Árvore da legitimação", "Aceitação, renúncia abdicativa e renúncia translativa", "Recordação ativa", "Microcasos"]:
            self.assertTrue(any(n in x for x in nomes), n)

    def test_lei_seca(self):
        self.abrir()
        faltam = self.page.evaluate("(()=>{var f=[];LUME.leiSeca['civil.sucessaogeral'].blocos.forEach(b=>b.itens.forEach(i=>{if(!LUME.textos[i])f.push(i)}));return f})()")
        self.assertEqual(faltam, [])


if __name__ == "__main__":
    unittest.main(verbosity=1)
