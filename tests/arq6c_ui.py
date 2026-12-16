"""Aceite optativo da ARQ-6C. Após npm run build, execute python tests/arq6c_ui.py."""
import subprocess
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect

from arq6c_medidas import ENSAIO, gerar
from contraste_ui import ContrasteUI
from fluxos_ui import FluxosUI
from linha_normativa_ui import LinhaNormativaUI
from site_local import BASE, SITE, SiteLocal, conferir_arquivos, interceptar


class Experimento(SiteLocal):
    def abrir(self, rota, pasta=None, base=BASE):
        contexto = self.browser.new_context(offline=True, viewport={'width': 375, 'height': 812})
        self.addCleanup(contexto.close)
        erros = []
        interceptar(contexto, erros, pasta=pasta or self.pasta, base=base)
        page = contexto.new_page()
        page.set_default_timeout(5000)
        page.on('pageerror', lambda erro: erros.append(str(erro)))
        self.addCleanup(lambda: self.assertEqual(erros, []))
        page.goto(base + 'index.html#' + rota)
        expect(page.locator('#main h1').first).to_be_visible()
        return page

    def parte(self, page, tipo, chave):
        return page.evaluate('''([tipo, chave]) => {
          const a = LUME.ensaio;
          return a.partes[a[tipo][chave]][0];
        }''', [tipo, chave])

    def test_subdiretorio(self):
        page = self.abrir('sucessoes-calculadoras', base=BASE + 'Lume-Lab/')
        self.assertTrue(page.evaluate("!!LUME.registry.get('civil.sucessoes').rules"))
        page.evaluate("location.hash = 'penal-dosimetria'")
        expect(page.locator('.dose-resumo')).to_contain_text('2 anos, 3 meses, 15 d')
        self.assertTrue(page.evaluate('!!LUME.fracoesConcurso'))
        self.assertEqual(page.locator('#main .error').count(), 0)

    def test_catalogo_e_integridade(self):
        page = self.abrir('laboratorios')
        page.set_viewport_size({'width': 1280, 'height': 812})
        self.assertTrue(page.evaluate('''document.querySelector('#main').getBoundingClientRect().left >=
            document.querySelector('#side').getBoundingClientRect().right'''))
        partes = page.evaluate('LUME.ensaio.partes.map(p => p[0])')
        conferir_arquivos(self.pasta, partes)
        page.get_by_role('searchbox').fill('prazo')
        page.get_by_label('Área do Direito').first.wait_for(state='attached')
        self.assertEqual(page.evaluate("performance.getEntriesByType('resource').length"), 2)
        self.assertFalse(page.evaluate('Object.values(LUME.registry.modules).some(m => m.rules)'))
        self.assertEqual(page.evaluate('Object.keys(LUME.textos).length'), 0)
        self.assertEqual(page.evaluate('Object.keys(localStorage)'), [])
        page.goto(self.url + '#home')
        expect(page.locator('.hm-cta')).to_be_visible()
        self.assertEqual(page.evaluate('LUME.registry.order.filter(i => LUME.registry.get(i).rules)'),
                         ['civil.sucessoes'])
        self.assertEqual(page.locator('#main').inner_text(), self.abrir('home', SITE).locator('#main').inner_text())

    def test_entre_areas(self):
        def fontes(pasta):
            page = self.abrir('penal-prescricao', pasta)
            page.evaluate("LUME.ui.openNorma('cp109')")
            links = page.locator('.dw-uses a')
            expect(links).to_have_count(2)
            if pasta != SITE:
                self.assertFalse(page.evaluate("!!LUME.registry.get('ca.pad').rules"))
            antes = page.locator('.drawer').inner_text()
            page.locator('.dw-uses a[href="#ca-pad"]').press('Enter')
            expect(page.locator('.mod-head h1')).to_contain_text('disciplinar')
            page.go_back()
            expect(page.locator('.mod-head h1')).to_contain_text('punitiva')
            page.evaluate("LUME.ui.openNorma('cp109')")
            self.assertEqual(antes, page.locator('.drawer').inner_text())
            return antes, page.evaluate('[LUME.normas.cp109, LUME.textos["cp:109"], LUME.usosPorNorma.cp109]')
        self.assertEqual(fontes(self.pasta), fontes(SITE))

    def test_equivalencia(self):
        # Mesmos identificadores, regras, resultados nos cenários de teste e marcos normativos.
        def inventario(pasta):
            page = self.abrir('laboratorios', pasta)
            ids = page.evaluate('LUME.registry.order')
            for mid in ids:
                page.goto(self.url + '#' + mid.replace('.', '-'))
                expect(page.locator('.mod-head h1')).to_have_text(page.evaluate('i => LUME.registry.get(i).titulo', mid))
            return page.evaluate("""() => {
              const L = LUME, r = L.registry;
              return [L.linhas.dados, L.divergencias, L.usosPorNorma, L.leiSeca, L.normaTexto,
                r.order.map(id => {
                  const m = r.get(id);
                  return [id, r.route(id), m.rules, (m.tests || []).map(t => ['lei', 'aplicacao'].map(
                    leitura => L.engine.run(m, t.s || {}, {strict:true, leitura})))];
                })];
            }""")
        self.assertEqual(inventario(self.pasta), inventario(SITE))

    def test_tardia_sem_processo_civil(self):
        page = self.abrir('caso-guindaste')
        page.get_by_role('button', name='Versão B').click()
        for n, letra in [(2, 'B'), (3, 'C')]:
            page.locator(f'.elisa input[value={letra}]').press('Space')
            page.locator('.elisa select').select_option(label='D' + str(n))
            page.get_by_role('button', name='Conferir decisão').press('Enter')
            if n == 2:
                page.get_by_text('Ver D3 →').press('Enter')
        expect(page.locator('.elisa-ficha')).to_contain_text('Fim da versão B')
        pedidos = page.evaluate("performance.getEntriesByType('resource').map(r => r.name)")
        for mid in ['pc.tutelas', 'pc.recursos']:
            self.assertNotIn(BASE + self.parte(page, 'modulo', mid), pedidos)
        for rota in ['pc-tutelas', 'pc-recursos']:
            page.goto(self.url + '#' + rota)
            expect(page.locator('.mod-head h1')).to_have_text(
                page.evaluate('r => LUME.registry.byRoute(r).titulo', rota))
        self.assertTrue(page.evaluate("""() => ['cautelar', 'recurso'].every(etapa =>
            !LUME.ui.casos.resolver({caso:'guindaste', revisao:1, variante:'tardia', etapa}))"""))

    def test_modulo_repetido(self):
        page = self.abrir('sucessoes-caso/desafio')
        expect(page.locator('#mare-desafio')).to_be_focused()
        page.goto(self.url + '#pc-tutelas')
        expect(page.locator('.mod-head')).to_be_visible()
        page.goto(self.url + '#civil-sucessoes')
        expect(page.locator('.mod-head h1')).to_contain_text('legítima')
        self.assertEqual(page.evaluate("""() => {
          const civil = LUME.mare.etapas[1], id = 'ensaio';
          const c = {id, revisao: 1, titulo:'Ensaio', rota:id,
            fatos: {...LUME.mare.fatos, risco:true, outros:3}, variantes:[{id:'base', fatos:{}}],
            etapas:[{...civil, id:'ida'}, {id:'meio', modulo:'pc.tutelas', premissas:['Risco'],
              entradas:{perigo:'risco'}, fontes:['cpc300'], resultados:['resultado']},
              {...civil, id:'volta', entradas:{...civil.entradas, filhos:'outros'}}]};
          const catalogo = LUME.criarCatalogoCasos([c], LUME.ui.pages);
          const obter = (etapa, revisao=1) => catalogo.resolver({caso:id, revisao, etapa, variante:'base'});
          return [obter('ida').dados.filhos, obter('meio').dados.perigo, obter('volta').dados.filhos,
            obter('ida', 2), obter('outra'), catalogo.casosDoModulo(civil.modulo).length];
        }"""), [2, True, 3, None, None, 1])

    def test_falha_na_transicao(self):
        page = self.abrir('caso-guindaste')
        page.locator('.elisa input[value=B]').press('Space')
        page.locator('.elisa select').select_option(label='D2')
        page.get_by_role('button', name='Conferir decisão').press('Enter')
        alvo = BASE + self.parte(page, 'modulo', 'civil.prescricao')
        page.route(alvo, lambda r: r.fulfill(status=404), times=1)
        page.get_by_text('Ver D3 →').press('Enter')
        repetir = page.get_by_role('button', name='Tentar novamente')
        expect(repetir).to_be_focused()
        expect(page.locator('.elisa-comentario')).to_contain_text('Decisão correta')
        expect(page.locator('.elisa-recibo')).to_have_count(0)
        repetir.press('Enter')
        expect(page.locator('.elisa-recibo')).to_contain_text('08/09/2026')
        expect(page.locator('.elisa-etapa')).to_be_focused()

    def test_atraso_e_reuso(self):
        page = self.abrir('laboratorios')
        arquivo = self.parte(page, 'modulo', 'ca.pad')
        atrasadas = []
        page.route(BASE + arquivo, lambda r: atrasadas.append(r))
        with page.expect_request(BASE + arquivo):
            page.evaluate("location.hash='ca-pad'")
        page.evaluate('() => { LUME.ensaio.rota(() => {}); }')
        page.evaluate("location.hash='casos'")
        expect(page.locator('#main h1')).to_have_text('Casos integrados')
        self.assertEqual(len(atrasadas), 1)
        atrasadas[0].fulfill(path=self.pasta / arquivo)
        page.wait_for_function("!!LUME.registry.get('ca.pad').rules")
        expect(page.locator('#main h1')).to_be_focused()
        expect(page.locator('#main h1')).to_have_text('Casos integrados')
        self.assertFalse(page.evaluate("!!LUME.ui.stores['ca.pad']"))

    def test_geracoes(self):
        # Uma alteração inócua em uma ficha, só na segunda geração temporária.
        with TemporaryDirectory() as pasta:
            nova = Path(pasta) / 'nova'
            subprocess.run(['node', ENSAIO / 'gerar.js', '14', nova, '--revisao'], check=True)
            comuns = {p.name for p in nova.iterdir() if p.suffix != '.html' and (self.pasta / p.name).exists()}
            self.assertEqual(len(comuns), len(list(nova.iterdir())) - 3)
            page = self.abrir('penal-prescricao')
            ficha = self.parte(page, 'ficha', 'cp109')
            outra = self.abrir('penal-prescricao', nova)
            segunda = self.parte(outra, 'ficha', 'cp109')
            self.assertNotEqual(ficha, segunda)
            page.route(BASE + ficha, lambda r: r.fulfill(path=nova / segunda), times=1)
            page.evaluate("LUME.ui.openNorma('cp109')")
            expect(page.locator('.drawer')).to_have_count(0)
            page.get_by_role('button', name='Tentar novamente').press('Enter')
            expect(page.locator('.dw-uses a')).to_have_count(2)


if __name__ == '__main__':
    with TemporaryDirectory() as pasta:
        destino = gerar(14, pasta)
        suite = unittest.TestSuite()
        # Exercícios que alteram o registro antes do boot continuam no site de referência.
        # A cópia experimental tem índice fechado e testes próprios para esses contratos.
        dinamicos = {'test_paginacao_do_catalogo', 'test_variante_curta_bloqueia_etapas_e_historico',
                     'test_caso_sintetico_entre_areas_e_modulo_repetido', 'test_integracao_diz_que_a_lei_nao_resolve'}
        for classe in (Experimento, FluxosUI, ContrasteUI, LinhaNormativaUI):
            for nome in unittest.defaultTestLoader.getTestCaseNames(classe):
                if nome not in dinamicos:
                    teste = classe(nome)
                    teste.pasta = destino
                    suite.addTest(teste)
        resultado = unittest.TextTestRunner(verbosity=2).run(suite)
        raise SystemExit(not resultado.wasSuccessful())
