"""Regressão da consulta de partilha. Execute: python tests/partilha_ramos.py."""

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


class PartilhaPorRamo(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        raiz = Path(__file__).resolve().parents[1]
        cls.server = ThreadingHTTPServer(
            ("127.0.0.1", 0), partial(SilentHandler, directory=str(raiz))
        )
        cls.addClassCleanup(cls.server.server_close)
        Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.addClassCleanup(cls.server.shutdown)
        cls.url = f"http://127.0.0.1:{cls.server.server_port}/index.html#sucessoes-calculadoras/partilha"
        cls.playwright = sync_playwright().start()
        cls.addClassCleanup(cls.playwright.stop)
        cls.browser = cls.playwright.chromium.launch(
            executable_path=os.getenv("CHROMIUM_PATH")
        )
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.page = self.browser.new_page()
        self.addCleanup(self.page.close)
        self.page.route("https://**/*", lambda route: route.abort())
        self.page.goto(self.url)
        expect(self.page.get_by_role("heading", name="Calcular partilha na sucessão legítima")).to_be_visible()
        self.form = self.page.locator(".consulta-partilha")
        self.form.get_by_label("Informar família por ramo").check()
        self.ramos = self.form.locator("fieldset.ramo")

    def filho(self, indice, nome, situacao, netos=()):
        if indice:
            self.form.get_by_role("button", name="Adicionar filho", exact=True).click()
        ramo = self.ramos.nth(indice)
        ramo.get_by_label("Nome do filho").fill(nome)
        ramo.get_by_label("Situação").select_option(situacao)
        ramo.get_by_label("Filiação").select_option("exclusivo")
        if netos:
            ramo.get_by_label("Netos deste ramo").fill("\n".join(netos))

    def bem(self, indice, descricao, valor, natureza):
        if indice:
            self.form.get_by_role("button", name="Adicionar bem").click()
        item = self.form.locator(".patrimonio fieldset").nth(indice)
        item.get_by_label("Descrição").fill(descricao)
        item.get_by_label("Valor líquido").fill(valor)
        item.get_by_label("Natureza").select_option(natureza)

    def calcular(self):
        self.form.get_by_label(re.compile("Confirmo")).check()
        self.form.get_by_role("button", name="Calcular partilha", exact=True).click()

    def tabela(self, titulo):
        return self.form.get_by_role("table", name=re.compile(re.escape(titulo)))

    def linha(self, tabela, nome):
        identificacao = re.compile(r"^" + re.escape(nome) + r"(?: \(ramo de [^)]*\))?$")
        return tabela.get_by_role("row").filter(
            has=self.page.get_by_role("rowheader", name=identificacao)
        )

    def conferir_apurados(self, tabela, esperado):
        for pessoa, reais in esperado.items():
            with self.subTest(pessoa=pessoa, tabela=tabela.get_attribute("class")):
                celulas = self.linha(tabela, pessoa).locator("th,td")
                expect(celulas.nth(1)).to_contain_text(f"R$ {reais},00")

    def preparar_participacao(self, falecido="600.000,00", sobrevivente="200.000,00",
                              particular=True, ajuste="definido"):
        self.form.get_by_label("Regime de bens").select_option("participacao_final")
        self.filho(0, "Ana", "vivo")
        self.filho(1, "Bruno", "vivo")
        bens = [("Galpão", falecido, "falecido", "oneroso"),
                ("Loja", sobrevivente, "sobrevivente", "oneroso")]
        if particular:
            bens.append(("Chácara", "300.000,00", "falecido", "anterior"))
        for i, (nome, valor, titular, origem) in enumerate(bens):
            if i:
                self.form.get_by_role("button", name="Adicionar bem").click()
            item = self.form.locator(".patrimonio fieldset").nth(i)
            item.get_by_label("Descrição").fill(nome)
            item.get_by_label("Valor líquido").fill(valor)
            item.get_by_label("Titular do bem").select_option(titular)
            item.get_by_label("Origem patrimonial").select_option(origem)
        self.form.get_by_label("Ajustes patrimoniais").select_option(ajuste)
        self.calcular()

    def conferir_simulacao_aquestos(self, titulo, monte, quota_conjugal):
        # A tabela compara exclusivamente herança; nem patrimônio próprio nem
        # crédito de participação do sobrevivente entram nas parcelas abaixo.
        tabela = self.tabela(titulo)
        expect(tabela.get_by_role("columnheader", name="Herança simulada")).to_be_visible()
        valores = []
        for pessoa in ("Cônjuge sobrevivente", "Ana", "Bruno"):
            texto = self.linha(tabela, pessoa).get_by_role("cell").first.inner_text()
            quantia = re.fullmatch(r"R\$\s*([\d.]+),(\d{2})", texto.strip())
            self.assertIsNotNone(quantia, texto)
            valores.append(100 * int(quantia[1].replace(".", "")) + int(quantia[2]))
        self.assertEqual(sum(valores), monte * 100)
        if quota_conjugal is None:
            base, sobra = divmod(monte * 100, len(valores))
            self.assertEqual(valores, [base + int(i < sobra) for i in range(len(valores))])
        else:
            self.assertEqual(valores[0], quota_conjugal * 100)
            self.assertLessEqual(abs(valores[1] - valores[2]), 1)

    def abrir_comparacao_aquestos(self, monte, quota_conjugal):
        enunciado = "Enunciado 270 do CJF"
        integral = "Hipótese sobre toda a herança"
        expect(self.tabela(enunciado)).to_have_count(0)
        expect(self.tabela(integral)).to_have_count(0)
        self.form.get_by_role("button", name="Comparar bases da concorrência").click()
        self.conferir_simulacao_aquestos(enunciado, monte, quota_conjugal)
        self.conferir_simulacao_aquestos(integral, monte, None)

    def test_participacao_credito_do_sobrevivente(self):
        self.preparar_participacao()
        expect(self.form).to_contain_text("Crédito do sobrevivente contra o espólio: R$ 200.000,00.")
        expect(self.form).to_contain_text("Herança líquida: R$ 700.000,00.")
        self.abrir_comparacao_aquestos(700000, 100000)
        for etapa, classe in (("Composição dos aquestos", "Regra legal"),
                              ("Enunciado 270 do CJF", "Orientação interpretativa"),
                              ("Hipótese sobre toda a herança", "Hipótese interpretativa")):
            resumo = self.form.get_by_text("Ver fundamento · " + etapa, exact=True)
            resumo.click()
            expect(resumo.locator("..")).to_contain_text(classe)

    def test_participacao_credito_do_espolio(self):
        self.preparar_participacao(falecido="200.000,00", sobrevivente="600.000,00")
        expect(self.form).to_contain_text("Crédito do espólio contra o sobrevivente: R$ 200.000,00.")
        expect(self.form).to_contain_text("Herança líquida: R$ 700.000,00.")
        self.abrir_comparacao_aquestos(700000, 100000)

    def test_participacao_sem_particulares(self):
        self.preparar_participacao(particular=False)
        expect(self.form).to_contain_text("Herança líquida: R$ 400.000,00. Bens particulares do falecido: R$ 0,00.")
        self.abrir_comparacao_aquestos(400000, 0)

    def test_participacao_com_ajustes_pendentes(self):
        self.preparar_participacao(ajuste="divida")
        for ajuste in ("divida", "doacao", "alienacao", "reembolso", "outro"):
            with self.subTest(ajuste=ajuste):
                self.form.get_by_label("Ajustes patrimoniais").select_option(ajuste)
                self.calcular()
                expect(self.form.locator("section")).to_contain_text(re.compile("pendent", re.I))
                expect(self.form.locator("section")).not_to_contain_text("Herança líquida:")
                expect(self.form.locator("section")).not_to_contain_text("Crédito do sobrevivente")
                expect(self.form.get_by_role("button", name="Comparar bases da concorrência")).to_have_count(0)
                expect(self.tabela("Enunciado 270 do CJF")).to_have_count(0)
                expect(self.tabela("Hipótese sobre toda a herança")).to_have_count(0)

    def test_separacao_obrigatoria(self):
        self.form.get_by_label("Regime de bens").select_option("separacao_obrigatoria")
        vigencia = self.form.get_by_label("Situação na aquisição")
        vigencia.select_option("idade")
        self.filho(0, "Ana", "vivo")
        self.filho(1, "Bruno", "vivo")
        for i, (nome, valor, situacao) in enumerate([
            ("Apartamento", "800.000,00", "comprovado"), ("Terreno", "400.000,00", "controvertido")
        ]):
            if i:
                self.form.get_by_role("button", name="Adicionar bem").click()
            item = self.form.locator(".patrimonio fieldset").nth(i)
            item.get_by_label("Descrição").fill(nome)
            item.get_by_label("Valor líquido").fill(valor)
            item.get_by_label("Situação patrimonial").select_option(situacao)
        self.calcular()
        for titulo, meacao, herdeiro in (("Apartamento", "400.000,00", "200.000,00"),
                ("Terreno", "0,00", "100.000,00"), ("Total por herdeiro", "400.000,00", "300.000,00")):
            tabela = self.tabela(titulo)
            conjuge = self.linha(tabela, "Cônjuge sobrevivente")
            expect(conjuge).to_contain_text("meação: R$ " + meacao)
            expect(conjuge).to_contain_text("herança: R$ 0,00")
            for pessoa in ("Ana", "Bruno"):
                expect(self.linha(tabela, pessoa).locator("td").first).to_contain_text(herdeiro)
            if titulo != "Apartamento":
                expect(conjuge.locator("td").last).to_contain_text("200.000,00 de possível meação")
                expect(self.linha(tabela, "Ana").locator("td").last).to_contain_text("100.000,00 de herança adicional")
        expect(self.form).to_contain_text("Herança apurada: R$ 600.000,00")
        expect(self.form).to_contain_text("Pendente de divisão: R$ 200.000,00")
        for opcao in ("afastado", "incerto"):
            vigencia.select_option(opcao)
            self.calcular()
            expect(self.tabela("Total por herdeiro")).to_have_count(0)
        vigencia.select_option("outra")
        item.get_by_label("Situação patrimonial").select_option("exclusivo")
        self.calcular()
        expect(self.form).to_contain_text("Herança: R$ 800.000,00")

    def test_comunhao_universal(self):
        self.form.get_by_label("Regime de bens").select_option("comunhao_universal")
        self.filho(0, "Ana", "vivo")
        self.filho(1, "Bruno", "vivo")
        for i, (nome, valor, natureza) in enumerate([
            ("Apartamento", "800.000,00", "comum"), ("Terreno", "400.000,00", "incomunicavel")
        ]):
            if i:
                self.form.get_by_role("button", name="Adicionar bem").click()
            item = self.form.locator(".patrimonio fieldset").nth(i)
            item.get_by_label("Descrição").fill(nome)
            item.get_by_label("Valor líquido").fill(valor)
            item.get_by_label("Comunicação do bem").select_option(natureza)
        self.calcular()
        for nome, meacao, filho in (
            ("Apartamento", "400.000,00", "200.000,00"),
            ("Terreno", "0,00", "200.000,00"),
            ("Total por herdeiro", "400.000,00", "400.000,00"),
        ):
            tabela = self.tabela(nome)
            conjuge = self.linha(tabela, "Cônjuge sobrevivente")
            expect(conjuge).to_contain_text("meação: R$ " + meacao)
            expect(conjuge).to_contain_text("herança: R$ 0,00")
            for pessoa in ("Ana", "Bruno"):
                expect(self.linha(tabela, pessoa)).to_contain_text("R$ " + filho)
        expect(self.form).to_contain_text("Herança: R$ 800.000,00")
        self.form.get_by_text("Ver fundamento · Meação", exact=True).last.click()
        referencia = self.form.locator("summary.chip:visible").filter(has_text="1.667 e 1.668")
        referencia.click()
        leitura = referencia.locator("..").locator(".leitura-fonte")
        expect(leitura).to_contain_text("Art. 1.667.")
        expect(leitura).to_contain_text("Art. 1.668.")
        expect(leitura).to_contain_text(re.compile(r"V [-–]"))
        self.filho(2, "Carla", "premorto", ["Eva", "Lia"])
        self.calcular()
        expect(self.form).to_contain_text("Pendente de divisão: R$ 0,00")
        expect(self.form.get_by_role("button", name="Simular quota do cônjuge")).to_have_count(0)

    def test_separacao_convencional_com_copropriedade(self):
        regime = self.form.get_by_label("Regime de bens")
        expect(regime).to_be_visible()
        regime.select_option("separacao_convencional")
        self.filho(0, "Ana", "vivo")
        self.filho(1, "Bruno", "vivo")
        for i, (nome, valor, titulo) in enumerate([
            ("Terreno", "300.000,00", "exclusivo"), ("Apartamento", "800.000,00", "copropriedade")
        ]):
            if i:
                self.form.get_by_role("button", name="Adicionar bem").click()
            item = self.form.locator(".patrimonio fieldset").nth(i)
            item.get_by_label("Descrição").fill(nome)
            item.get_by_label("Valor líquido").fill(valor)
            item.get_by_label("Titularidade").select_option(titulo)
        item.get_by_label("Percentual próprio").fill("25")
        self.calcular()
        for titulo, proprio, heranca, filho in (
            ("Terreno", "0,00", "100.000,00", "100.000,00"),
            ("Apartamento", "200.000,00", "200.000,00", "200.000,00"),
            ("Total por herdeiro", "200.000,00", "300.000,00", "300.000,00"),
        ):
            tabela = self.tabela(titulo)
            conjuge = self.linha(tabela, "Cônjuge sobrevivente")
            expect(conjuge).to_contain_text("fração própria: R$ " + proprio)
            expect(conjuge).to_contain_text("herança: R$ " + heranca)
            for pessoa in ("Ana", "Bruno"):
                expect(self.linha(tabela, pessoa)).to_contain_text("R$ " + filho)
        expect(self.form).to_contain_text("Herança: R$ 900.000,00")
        item.get_by_label("Percentual próprio").fill("100")
        self.calcular()
        expect(self.tabela("Total por herdeiro")).to_have_count(0)
        regime.select_option("comunhao_parcial")
        expect(self.form.get_by_label("Natureza do bem").first).to_be_visible()
        expect(item.get_by_label("Percentual próprio")).to_be_hidden()

    def test_simulacao_e_fundamentos(self):
        self.filho(0, "Ana", "vivo")
        self.filho(1, "Bruno", "premorto", ["Eva", "Lia"])
        self.bem(0, "Apartamento", "800,00", "comum")
        self.bem(1, "Terreno", "600,00", "particular")
        self.calcular()
        for etapa, fonte in (("Meação", "Regra legal"), ("Base da concorrência", "Interpretação jurisprudencial")):
            resumo = self.form.get_by_text("Ver fundamento · " + etapa, exact=True).first
            resumo.click()
            expect(resumo.locator("..")).to_contain_text(fonte)
        grupo = self.form.locator("summary.chip:visible").filter(has_text="1.658 a 1.660").first
        grupo.click()
        leitura = grupo.locator("..").locator(".leitura-fonte")
        expect(leitura.locator("p")).to_have_count(3)
        expect(leitura).to_contain_text("Art. 1.659.")
        expect(leitura).to_contain_text(re.compile(r"VII [-–]"))
        grupo.click()
        inciso = self.form.locator("summary.chip:visible").filter(has_text="1.829, I").first
        inciso.click()
        expect(inciso.locator("..").locator(".leitura-fonte")).to_contain_text(re.compile(r"IV [–-] aos colaterais"))
        julgado = self.form.locator("summary.chip:visible").filter(has_text="1.368.123/SP").first
        julgado.click()
        expect(julgado.locator("..").locator(".leitura-fonte")).to_contain_text("bens particulares")
        apurado = self.tabela("Total por herdeiro")
        antes = apurado.inner_text()
        abrir = self.form.get_by_role("button", name="Simular quota do cônjuge")
        abrir.click()
        self.conferir_apurados(self.tabela("Total simulado"), {
            "Cônjuge sobrevivente": 200, "Ana": 200, "Eva": 100, "Lia": 100,
        })
        divisor = self.form.get_by_text("Ver fundamento · Divisor simulado")
        divisor.click()
        expect(divisor.locator("..")).to_contain_text("Interpretação conjunta")
        self.assertEqual(antes, apurado.inner_text())
        self.form.get_by_role("button", name="Ocultar simulação").click()
        expect(self.tabela("Total simulado")).to_have_count(0)
        self.filho(2, "Caio", "vivo")
        self.filho(3, "Sara", "vivo")
        for ramo in self.ramos.all():
            ramo.get_by_label("Filiação").select_option("comum")
        self.calcular()
        abrir.click()
        self.conferir_apurados(self.tabela("Total simulado"), {"Cônjuge sobrevivente": 150})
        self.ramos.first.get_by_label("Filiação").select_option("exclusivo")
        expect(self.tabela("Total simulado")).to_have_count(0)
        self.calcular()
        abrir.click()
        self.conferir_apurados(self.tabela("Total simulado"), {"Cônjuge sobrevivente": 120})
        fundamento = self.form.get_by_text("Ver fundamento · Reserva de ¼")
        fundamento.click()
        fonte = fundamento.locator("xpath=ancestor::details[1]").locator("summary.chip").filter(has_text="1.617.650/RS")
        fonte.click()
        expect(fonte.locator("..")).to_contain_text("Resumo do acórdão")
        expect(fonte.locator("..").get_by_role("link")).to_be_visible()

    def test_estirpes_desiguais_e_quinhao_particular_pendente(self):
        self.filho(0, "Alice", "vivo")
        self.filho(1, "Bento", "premorto", ["Célia"])
        self.filho(2, "Dora", "premorto", ["Eva", "Fábio"])
        self.bem(0, "Apartamento", "600,00", "comum")
        self.bem(1, "Terreno", "300,00", "particular")
        self.calcular()

        # A metade hereditária do apartamento cabe às três estirpes.
        # Eva e Fábio repartem os R$ 100 do ramo de Dora.
        certos = {"Cônjuge sobrevivente": 300, "Alice": 100, "Célia": 100, "Eva": 50, "Fábio": 50}
        self.conferir_apurados(self.tabela("Apartamento"), certos)
        terreno = self.tabela("Terreno")
        totais = self.tabela("Total por herdeiro")
        self.conferir_apurados(terreno, {nome: 0 for nome in certos})
        self.conferir_apurados(totais, certos)
        expect(self.form.locator("section")).to_contain_text(
            "Patrimônio: R$ 900,00. Meação: R$ 300,00. Herança: R$ 600,00. "
            "Apurado: R$ 600,00. Pendente de divisão: R$ 300,00."
        )
        for tabela in (terreno, totais):
            expect(self.linha(tabela, "Cônjuge sobrevivente").locator("th,td").nth(2)).to_contain_text(
                re.compile(r"quota conjugal", re.I)
            )
            for nome, fracao in (("Alice", "1/3"), ("Célia", "1/3"), ("Eva", "1/6"), ("Fábio", "1/6")):
                expect(self.linha(tabela, nome).locator("th,td").nth(2)).to_contain_text(fracao)
            for nome in ("Bento", "Dora"):
                expect(self.linha(tabela, nome)).to_have_count(0)

    def test_netos_do_mesmo_grau_herdam_por_cabeca(self):
        self.filho(0, "Bento", "premorto", ["Célia"])
        self.filho(1, "Dora", "premorto", ["Eva", "Fábio"])
        self.bem(0, "Apartamento", "600,00", "comum")
        self.bem(1, "Terreno", "400,00", "particular")
        self.calcular()

        # Todos os netos exclusivos herdam por direito próprio. O sobrevivente
        # tem meação no comum e concorre com os três sobre o particular.
        expect(self.form.locator("section")).to_contain_text(
            "Apurado: R$ 1.000,00. Pendente de divisão: R$ 0,00."
        )
        for titulo, conjuge, neto in (
            ("Apartamento", 300, 100),
            ("Terreno", 100, 100),
            ("Total por herdeiro", 400, 200),
        ):
            self.conferir_apurados(
                self.tabela(titulo),
                {"Cônjuge sobrevivente": conjuge, "Célia": neto, "Eva": neto, "Fábio": neto},
            )


if __name__ == "__main__":
    unittest.main()
