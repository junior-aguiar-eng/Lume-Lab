"""Sublaboratório de Inventário e partilha (v0.2.17), pela interface.
Execute: python3 tests/inventario_ui.py"""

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


class Inventario(unittest.TestCase):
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
        self.page.goto(self.url + "#civil-inventario")
        self.page.wait_for_selector("h1:has-text('Inventário e partilha')")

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

    def test_menu_e_migalha(self):
        self.assertEqual(self.page.locator("#side-nav a.on[href='#laboratorios']").count(), 1)
        self.abrir()
        self.assertEqual(self.page.locator(".mod-head .crumb a[href='#sucessoes']").count(), 1)

    def test_padrao(self):
        self.abrir()
        self.assertIn("Escritura pública ou via judicial, à escolha", self.main())
        self.assertIn("Arrolamento sumário", self.main())

    def test_divergencia_e_valor(self):
        self.abrir()
        self.definir("consenso", False)
        self.assertFalse(self.page.locator(".ctl[data-var=advogado]").is_visible())
        self.assertIn("Via judicial obrigatória", self.main())
        self.assertIn("Arrolamento comum", self.main())
        self.definir("valorSM", 1001)
        self.assertIn("Inventário pelo procedimento comum", self.main())

    def test_testamento(self):
        self.abrir()
        self.definir("testamento", "sim")
        self.assertTrue(self.page.locator(".ctl[data-var=autorizacao]").is_visible())
        self.definir("autorizacao", False)
        self.assertIn("Via judicial obrigatória", self.main())

    def test_ataque(self):
        self.abrir()
        self.definir("ataque", "vicio")
        self.assertTrue(self.page.locator(".ctl[data-var=marco]").is_visible())
        self.definir("marco", "2025-12-01")
        self.definir("dataAcao", "2026-12-02")
        self.assertIn("Decaiu o direito de anular (um ano)", self.main())
        self.definir("consenso", False)
        self.assertTrue(self.page.locator(".ctl[data-var=transito]").is_visible())
        self.assertIn("Ação rescisória da partilha julgada no prazo", self.main())

    def test_visoes_e_lei_seca(self):
        self.abrir()
        nomes = self.page.locator(".tabs [role=tab]").all_inner_texts()
        for n in ["Árvore da via extrajudicial", "Escritura, arrolamentos e inventário", "Recordação ativa", "Microcasos"]:
            self.assertTrue(any(n in x for x in nomes), n)
        faltam = self.page.evaluate("(()=>{var f=[];LUME.leiSeca['civil.inventario'].blocos.forEach(b=>b.itens.forEach(i=>{if(!LUME.textos[i])f.push(i)}));return f})()")
        self.assertEqual(faltam, [])


if __name__ == "__main__":
    unittest.main(verbosity=1)
