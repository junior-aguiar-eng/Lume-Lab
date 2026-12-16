"""Fluxos de estudo e navegação no site compilado, em Chromium com rede bloqueada.
Gere o site antes com npm run build.
"""
import re

from playwright.sync_api import expect

from site_local import SiteLocal


class FluxosUI(SiteLocal):
    def abrir(self, rota, largura, antes_do_boot=''):
        return self.pagina(largura, '#' + rota, antes_do_boot)

    def test_catalogo_busca_e_retorno(self):
        page = self.abrir('home', 1280)
        expect(page.locator('#side-nav a')).to_have_text([
            'Início', 'Laboratórios', 'Casos integrados', 'Calculadoras', 'Sobre o projeto'])
        expect(page.locator('.home .labcard')).to_have_count(0)
        page.locator('.cat-area').filter(has_text='Direito Civil').press('Enter')
        cards = page.locator('.cat-pagina .labcard')
        expect(cards).to_have_count(6)
        page.get_by_role('button', name='Limpar filtros').click()
        expect(cards).to_have_count(14)
        busca = page.get_by_role('searchbox')
        busca.fill('  PRESCRICAO  ')
        expect(busca).to_be_focused()
        expect(cards.locator('strong')).to_have_text([
            'Prescrição da pretensão punitiva', 'Prescrição e decadência', 'Prescrição no processo disciplinar'])
        area = page.get_by_label('Área do Direito')
        area.select_option('ca')
        page.get_by_label('Assunto', exact=True).select_option('prazos')
        expect(cards).to_have_count(1)
        cards.press('Enter')
        expect(page.locator('.mod-head h1')).to_have_text('Prescrição no processo disciplinar')
        page.get_by_role('link', name='Voltar aos resultados').press('Enter')
        expect(cards).to_be_focused()
        expect(area).to_have_value('ca')
        expect(busca).to_have_value('  PRESCRICAO  ')
        busca.fill('  AGRAVO   de instrumento ')
        expect(page.get_by_role('status')).to_have_text('0 laboratórios encontrados')
        page.get_by_role('button', name='Remover filtros').press('Enter')
        expect(busca).to_be_focused()
        expect(cards).to_have_attribute('href', '#pc-recursos')
        busca.fill('texto-privado-123')
        self.assertNotIn('texto-privado-123', page.url)
        self.assertFalse(page.evaluate("""() => JSON.stringify([localStorage, sessionStorage, history.state])
            .includes('texto-privado-123')"""))
        page.get_by_role('button', name='Apagar busca').press('Enter')
        expect(cards).to_have_count(14)
        page.locator('#side-nav a[href="#sobre-lab"]').click()
        expect(page.locator('#main h1')).to_have_text('Sobre o LUME Lab')
        expect(page.locator('a[href^="#infra-"]')).to_have_count(0)
        self.assertFalse(page.evaluate("Object.keys(LUME.ui.pages).some(id => id.startsWith('infra-'))"))

    def test_paginacao_do_catalogo(self):
        page = self.abrir('home', 375)
        # Os registros adicionais existem apenas nesta página de teste.
        page.evaluate("""() => {
            const r = LUME.registry;
            for (let i = 0; i < 49; ++i)
                r.register({...r.get('ca.pad'), id:'ca.extra' + i, titulo:'Exemplo ' + i, divergencias:[]});
        }""")
        page.get_by_role('searchbox').fill('exemplo')
        page.get_by_role('searchbox').press('Enter')
        anterior = page.get_by_role('button', name='Anterior')
        proxima = page.get_by_role('button', name='Próxima')
        total = page.locator('.cat-total')
        expect(anterior).to_be_disabled()
        expect(page.locator('.labcard')).to_have_count(24)
        proxima.press('Enter')
        expect(total).to_be_focused()
        expect(total).to_contain_text('25–48 de 49')
        alvo = page.locator('.labcard').nth(10)
        alvo.press('Enter')
        expect(page.locator('.mod-head h1')).to_contain_text('Exemplo')
        page.go_back()
        expect(alvo).to_be_focused()
        expect(total).to_contain_text('25–48 de 49')
        proxima.press('Enter')
        expect(page.locator('.labcard')).to_have_count(1)
        expect(proxima).to_be_disabled()
        anterior.press('Enter')
        expect(total).to_contain_text('25–48 de 49')
        page.get_by_role('searchbox').fill('PAD')
        expect(total).to_contain_text('1–24 de 50')
        expect(page.locator('#side-nav a')).to_have_count(5)

    def test_catalogo_filtros_celular(self):
        for largura in (320, 375):
            page = self.abrir('home', largura)
            busca = page.get_by_role('searchbox')
            busca.fill('Prazos')
            busca.press('Enter')
            expect(page.locator('.labcard')).to_have_count(6)
            filtros = page.locator('[aria-haspopup=dialog]').filter(has_text='Filtros')
            filtros.press('Enter')
            area = page.get_by_label('Área do Direito')
            # Reabrir na mesma tarefa, antes que o navegador dispare o evento close.
            self.assertEqual(filtros.evaluate('''abrir => {
                const painel = document.querySelector('.cat-painel');
                const area = painel.querySelector('select');
                area.value = 'pc';
                area.dispatchEvent(new Event('change'));
                painel.querySelector('button:last-child').click();
                abrir.click();
                return area.value;
            }'''), '')
            area.select_option('pc')
            page.keyboard.press('Escape')
            expect(filtros).to_be_focused()
            expect(page.locator('.labcard')).to_have_count(6)
            filtros.press('Enter')
            expect(area).to_have_value('')
            area.select_option('pc')
            page.get_by_label('Assunto', exact=True).select_option('prazos')
            botoes = page.locator('dialog.cat-painel button')
            self.assertEqual(len({b.bounding_box()['y'] for b in botoes.all()}), 1)
            page.get_by_role('button', name='Ver 1 resultado').press('Enter')
            expect(page.locator('.labcard')).to_have_attribute('href', '#pc-recursos')
            expect(filtros).to_be_focused()
            filtros.press('Enter')
            page.get_by_role('button', name='Limpar filtros').click()
            page.get_by_role('button', name='Ver 6 resultados').click()
            expect(busca).to_have_value('Prazos')
            expect(page.locator('.labcard')).to_have_count(6)
            self.assertEqual(page.evaluate('document.documentElement.scrollWidth'), largura)

    def test_lista_de_casos(self):
        page = self.abrir('casos', 320)
        cards = page.locator('.cat-caso')
        expect(cards).to_have_count(2)
        expect(cards.first.locator('li')).to_have_count(4)
        expect(cards.last.locator('li')).to_have_count(4)
        expect(cards.last.locator('.cat-ramo')).to_have_text('Direito Civil / Processo Civil')
        cards.first.get_by_role('link', name='Iniciar caso').press('Enter')
        page.locator('.mare .opt').first.click()
        page.go_back()
        expect(page.get_by_role('link', name='Retomar o caso')).to_be_visible()
        page.get_by_role('link', name='Abrir desafio').press('Enter')
        expect(page.locator('#mare-desafio')).to_be_focused()
        page.go_back()
        page.get_by_role('link', name='Retomar o caso').press('Enter')
        expect(page.locator('.mare-retorno')).to_be_visible()

    def responder_elisa(self, page, letra, prova=None):
        page.locator(f'.elisa input[value="{letra}"]').press('Space')
        if prova:
            page.locator('.elisa select').select_option(label=prova)
        page.get_by_role('button', name='Conferir decisão').press('Enter')
        expect(page.locator('.elisa-ficha')).to_be_focused()
        self.conferir_elisa(page)

    def conferir_elisa(self, page):
        self.assertEqual(page.evaluate('document.documentElement.scrollWidth'), page.viewport_size['width'])
        self.assertTrue(page.locator('.elisa .acoes-estudo').evaluate_all("""faixas => faixas.every(f =>
            new Set(Array.from(f.children, b => b.offsetTop)).size <= 1)"""))

    def test_elisa_provas_laboratorios_e_fechamento(self):
        for largura in (1280, 320):
            page = self.abrir('casos', largura)
            if largura == 320:
                page.emulate_media(color_scheme='dark')
            page.locator('.cat-caso a[href="#caso-guindaste"]').press('Enter')
            page.set_default_timeout(4000)
            pasta = page.locator('.elisa-pasta')
            ficha = page.locator('.elisa-ficha')

            def acionar(nome):
                page.get_by_role('button', name=nome, exact=True).press('Enter')

            def explorar(nome, modulo, campo, valor):
                page.get_by_role('link', name=nome).press('Enter')
                expect(page.locator('.mare-guia')).to_contain_text('O guindaste de Elisa')
                self.assertEqual(page.evaluate('([m, k]) => LUME.ui.stores[m].value(k)', [modulo, campo]), valor)
                self.assertEqual(sorted(page.evaluate('Object.keys(history.state.visitaCaso)')),
                                 ['caso', 'chave', 'etapa', 'revisao', 'variante'])
                page.get_by_role('link', name='Voltar ao caso').press('Enter')
                expect(ficha).to_be_focused()

            expect(pasta.locator('b')).to_have_text(['D1', 'D2'])
            expect(page.locator('.elisa')).not_to_contain_text('2026')
            page.locator('.elisa input[value=B]').press('Space')
            acionar('Conferir decisão')
            expect(ficha.locator('select')).to_be_focused()
            expect(ficha.locator('.chip, a, .elisa-comentario')).to_have_count(0)
            self.responder_elisa(page, 'B', 'D2')
            expect(ficha).to_contain_text('A última mensagem')
            expect(ficha.locator('a')).to_have_count(0)
            acionar('Ver D3 →')
            expect(pasta.locator('.elisa-recibo')).to_contain_text('08/09/2026')
            expect(ficha.locator('a')).to_have_count(0)
            self.responder_elisa(page, 'C', 'D3')
            expect(ficha).to_contain_text('§ 4º')
            explorar('Explorar invalidade', 'civil.invalidade', 'dataCessacao', '2022-09-08')
            expect(ficha).to_contain_text('§ 4º')
            explorar('Explorar o prazo', 'civil.prescricao', 'referencia', '2026-09-08')
            acionar('Ver D4 →')
            expect(pasta.locator('b')).to_have_text(['D1', 'D2', 'D3', 'D4'])
            self.responder_elisa(page, 'A', 'D4')
            acionar('Retirar D4')
            expect(pasta.locator('b')).to_have_text(['D1', 'D2', 'D3'])
            expect(ficha.locator('a, .elisa-comentario')).to_have_count(0)
            self.responder_elisa(page, 'B')
            expect(ficha).to_contain_text('Sem D4 · Tutela não concedida')
            expect(ficha).not_to_contain_text('Ver D5')
            acionar('Restaurar D4')
            explorar('Explorar tutelas', 'pc.tutelas', 'perigo', True)
            acionar('Ver D5 →')
            expect(pasta).to_contain_text('Fica preservado o uso do bem')
            expect(ficha).to_contain_text('Você representa o sócio')
            self.responder_elisa(page, 'C', 'D5')
            expect(ficha).to_contain_text('02/10/2026')
            acionar('Sim')
            expect(ficha).to_contain_text('não suspende automaticamente')
            explorar('Explorar recursos', 'pc.recursos', 'dataIntimacao', '2026-09-11')
            acionar('Fechar sem consulta')
            expect(page.locator('.elisa-pasta, .elisa-comentario, .elisa .chip')).to_have_count(0)
            for indices, pontos in [([1, 1, 0, 1], 1), ([1, 0, 0, 1], 2)]:
                for nome, indice in zip(['efeito0', 'causa0', 'efeito1', 'causa1'], indices):
                    ficha.locator(f'input[name="{nome}"][value="{indice}"]').press('Space')
                acionar('Conferir as frases')
                expect(ficha).to_contain_text(f'Fechamento · {pontos} de 2')
                self.conferir_elisa(page)
                if pontos == 1:
                    expect(ficha).to_contain_text('Reveja o fundamento')
                    acionar('Refazer fechamento')
            self.assertFalse(page.evaluate("Object.keys(localStorage).some(k => k.includes('guindaste'))"))
            page.reload()
            expect(pasta.locator('b')).to_have_text(['D1', 'D2'])

    def test_fontes_abrem_casos_sem_antecipar_etapas(self):
        page = self.abrir('pc-recursos', 320)
        expect(page.locator('.mod-head h1')).to_be_visible()
        casos = page.locator('.dw-casos a')
        page.evaluate("LUME.ui.openNorma('cpc219')")
        expect(page.locator('.dw-labs a')).to_have_attribute('href', '#pc-recursos')
        expect(page.locator('.dw-casos li')).to_have_text(['O guindaste de Elisa'])
        expect(casos).to_have_attribute('href', '#caso-guindaste')
        casos.press('Enter')
        expect(page.locator('.elisa-pasta b')).to_have_text(['D1', 'D2'])
        page.get_by_role('button', name='Versão B').press('Enter')
        self.responder_elisa(page, 'B', 'D2')
        page.get_by_role('button', name='Ver D3 →').press('Enter')
        self.responder_elisa(page, 'C', 'D3')
        page.get_by_role('link', name='Explorar o prazo').press('Enter')
        expect(page.locator('.mare-guia')).to_contain_text('Etapa 2 de 2')
        # O art. 203 consta só da etapa recursal. Seu link não pode reabrir o percurso.
        page.evaluate("LUME.ui.openNorma('cpc203')")
        expect(page.locator('.dw-labs')).to_have_count(0)
        expect(casos).to_have_attribute('href', '#caso-guindaste')
        casos.press('Enter')
        expect(page.locator('.elisa-ficha')).to_be_focused()
        expect(page.locator('.elisa-ficha')).to_contain_text('Fim da versão B')
        page.go_back()
        expect(page.locator('.mare-guia')).to_contain_text('Etapa 2 de 2')
        page.go_forward()
        expect(page.locator('.elisa-ficha')).to_contain_text('Fim da versão B')
        expect(page.locator('.elisa-pasta b')).to_have_text(['D1', 'D2', 'D3'])
        page.evaluate("LUME.ui.openNorma('cc1847')")
        expect(page.locator('.dw-labs')).to_have_count(0)
        expect(casos).to_have_attribute('href', '#sucessoes-caso')
        casos.press('Enter')
        page.locator('.mare .opt').first.press('Enter')
        expect(page.locator('.mare-retorno')).to_be_visible()
        page.go_back()
        expect(page.locator('.elisa-ficha')).to_contain_text('Fim da versão B')
        page.evaluate("LUME.ui.openNorma('cc1847')")
        casos.press('Enter')
        expect(page.locator('.mare-retorno')).to_be_visible()

    def test_elisa_tardia_exclusao_e_historico(self):
        page = self.abrir('caso-guindaste', 375)
        page.set_default_timeout(4000)
        ficha = page.locator('.elisa-ficha')
        excluir = 'Excluir tentativa desta versão'

        def acionar(nome):
            page.get_by_role('button', name=nome, exact=True).press('Enter')

        self.responder_elisa(page, 'A', 'D1')
        expect(ficha).to_contain_text('Releia D2')
        acionar('Versão B')
        self.responder_elisa(page, 'C', 'D2')
        acionar('Ver D3 →')
        expect(page.locator('.elisa-recibo')).to_contain_text('09/09/2026')
        self.responder_elisa(page, 'A', 'D3')
        expect(ficha).to_contain_text('Fim da versão B')
        expect(ficha).not_to_contain_text('D4')
        page.get_by_role('link', name='Explorar o prazo').press('Enter')
        expect(page.locator('.mare-guia')).to_contain_text('Etapa 2 de 2')
        self.assertEqual(page.evaluate("LUME.ui.stores['civil.prescricao'].value('referencia')"), '2026-09-09')
        ref = page.evaluate('history.state.visitaCaso')
        page.go_back()
        expect(ficha).to_be_focused()
        for etapa, rota in [('cautelar', 'pc-tutelas'), ('recurso', 'pc-recursos')]:
            page.goto(self.url + '#' + rota)
            page.evaluate('''ref => {
                history.replaceState({visitaCaso: ref}, '');
                LUME.ui.refresh();
            }''', {**ref, 'etapa': etapa})
            expect(page.locator('.mare-guia')).to_have_count(0)
            page.go_back()
            expect(ficha).to_contain_text('Fim da versão B')
        page.get_by_role('link', name='Explorar o prazo').press('Enter')
        expect(page.locator('.mare-guia')).to_be_visible()
        page.go_back()
        expect(ficha).to_be_focused()
        acionar(excluir)
        page.keyboard.press('Escape')
        expect(ficha).to_contain_text('Fim da versão B')
        acionar(excluir)
        acionar('Cancelar')
        expect(ficha).to_contain_text('Fim da versão B')
        acionar(excluir)
        acionar('Confirmar exclusão')
        expect(ficha.locator('input:checked')).to_have_count(0)
        acionar('Versão A')
        expect(ficha).to_contain_text('Você marcou A')
        page.go_forward()
        expect(page.locator('.mare-guia')).to_have_count(0)

    def test_faixas_de_sucessao_legitima(self):
        page = self.abrir('civil-sucessoes', 1800)
        botoes = page.locator('.mod-head .btn')
        abas = page.get_by_role('tab')
        linhas = 'els => new Set(els.map(el => el.offsetTop)).size'
        expect(botoes).to_have_count(2)
        self.assertEqual(botoes.evaluate_all(linhas), 1)
        self.assertEqual(abas.evaluate_all(linhas), 1)
        for largura in (1280, 375):
            page.set_viewport_size({'width': largura, 'height': 850})
            self.assertEqual(abas.evaluate_all(linhas), 1)
            self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura)
            abas.first.press('End')
            expect(abas.last).to_be_focused()
            expect(abas.last).to_be_in_viewport(ratio=0.9)
            abas.last.press('Home')
            expect(abas.first).to_be_focused()
        self.assertEqual(botoes.evaluate_all(linhas), 1)

    def test_faixas_de_acoes_e_microcasos_no_celular(self):
        uma_linha = '''els => els.length > 1 && Math.max(...els.map(e => e.getBoundingClientRect().top))
            < Math.min(...els.map(e => e.getBoundingClientRect().bottom))'''
        inteiro_na_faixa = '''el => { const a = el.getBoundingClientRect(), f = el.closest('.acoes-estudo').getBoundingClientRect();
            return a.left >= f.left - 1 && a.right <= f.right + 1; }'''
        for largura in (375, 320):
            page = self.abrir('home', largura)
            self.assertTrue(page.locator('.hero .acoes-estudo > .btn').evaluate_all(uma_linha), f'início {largura}')
            page.goto(self.url + '#civil-inventario')
            barra = page.locator('.sim-bar .acoes-estudo > .btn')
            expect(barra).to_have_count(4)
            self.assertTrue(barra.evaluate_all(uma_linha), f'barra do simulador {largura}')
            barra.first.focus()
            for i in range(4):
                expect(barra.nth(i)).to_be_focused()
                self.assertTrue(barra.nth(i).evaluate(inteiro_na_faixa), f'botão {i} à vista em {largura}')
                page.keyboard.press('Tab')
            for rota in ('civil-inventario', 'civil-sucessaogeral', 'civil-testamentaria'):
                page.goto(self.url + '#' + rota)
                page.get_by_role('tab', name='Microcasos').click()
                expect(page.locator('.case').first).to_be_visible()
                self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura, f'{rota} {largura}')
        page = self.abrir('civil-sucessaogeral', 1280)
        page.get_by_role('tab', name=re.compile('Árvore')).click()
        pares = page.locator('.scenario-branches .acoes-estudo:has(> .btn:nth-child(2))')
        self.assertGreater(pares.count(), 0)
        for par in pares.all():
            self.assertTrue(par.locator('> .btn').evaluate_all(uma_linha))

    def test_compatibilidade_0267(self):
        # Contrato histórico mínimo. Novos laboratórios podem ser adicionados.
        page = self.abrir('home', 375)
        ids = """civil.sucessaogeral civil.sucessoes civil.testamentaria civil.inventario
                 civil.prescricao civil.invalidade pc.tutelas pc.recursos penal.concurso
                 penal.prescricao penal.erro pp.cautelares ca.controle ca.pad""".split()
        page.evaluate("""() => localStorage.setItem('lume.lab.civil.sucessaogeral',
            JSON.stringify({state: {ato: 'nada'}, progress: {'civil.sucessaogeral:q-ato': {ok: 2, n: 3}}}))""")
        for mid in ids:
            with self.subTest(modulo=mid):
                page.goto(self.url + '#' + mid.replace('.', '-'))
                expect(page.locator('.mod-head h1')).to_have_text(
                    page.evaluate('id => LUME.registry.get(id).titulo', mid))
        self.assertEqual(page.evaluate("""() => {
          const estudo = LUME.ui.stores['civil.sucessaogeral'];
          return [estudo.value('ato'), estudo.progress['civil.sucessaogeral:q-ato']];
        }"""), ['nada', {'ok': 2, 'n': 3}])

    def test_gravacao_local_corrompida_nao_quebra_o_laboratorio(self):
        page = self.abrir('civil-inventario', 1280)
        page.evaluate('''localStorage.setItem('lume.lab.civil.inventario', '{"state":"x","progress":"y"}')''')
        page.reload()
        page.get_by_role('tab', name='Recordação ativa').click()
        page.locator('.recalls input').first.check()
        progresso = page.evaluate('LUME.ui.stores["civil.inventario"].progress')
        self.assertEqual(sum(p['n'] for p in progresso.values()), 1)

    def test_testamento_forma_condicional_e_datas(self):
        page = self.abrir('civil-testamentaria', 1440)
        page.locator('[data-var=forma] select').select_option('excepcional')
        expect(page.locator('[data-res=disposicoes]')).to_contain_text('Eficácia pendente')
        page.get_by_role('tab', name='Árvore da deserdação').click()
        expect(page.locator('.gnode[data-id=e-pend]')).to_have_attribute('aria-current', 'true')
        page.get_by_role('tab', name='Laboratório', exact=True).click()
        page.locator('[data-var=forma] select').select_option('publico')
        page.locator('[data-var=assinado] input').uncheck()
        expect(page.locator('[data-res=validade]')).to_contain_text('Nulo: falta a assinatura do testador')
        page.locator('[data-var=digital] input').check()
        expect(page.locator('[data-res=validade]')).to_contain_text('Vício formal: impressão digital')
        page.locator('[data-var=digital] input').uncheck()
        page.locator('[data-var=assinadoRogo] input').check()
        expect(page.locator('[data-var=digital]')).to_be_hidden()
        expect(page.locator('[data-res=validade]')).to_contain_text('Válido na forma')
        page.locator('[data-var=deserda] input').check()
        page.locator('[data-var=aberturaDistinta] input').check()
        page.locator('[data-var=aberturaTestamento] input').fill('2024-02-29')
        expect(page.locator('[data-res=ultDeserd]')).to_contain_text('29/02/2028')
        expect(page.locator('[data-res=ultValidade]')).to_contain_text('01/03/2028')
        page.locator('[data-var=dataProva] input').fill('2024-02-28')
        expect(page.locator('[data-res=deserd]')).to_contain_text('Datas incompatíveis')

    def test_prazos_em_tela_estreita(self):
        page = self.abrir('sucessoes-calculadoras/prazos', 375)
        p = page.locator('#calc-p-prazos')
        p.get_by_label('Data de referência', exact=False).fill('2026-12-11')
        p.get_by_label('Cessão de quota hereditária a estranho').fill('2027-01-01')
        p.get_by_label('Intimação da decisão que remeteu às vias ordinárias').fill('2026-11-30')
        p.get_by_role('button', name='Calcular os prazos').click()
        expect(p.locator('article').filter(has_text='Coerdeiro exercer a preferência')).to_contain_text('Ainda não iniciado')
        expect(p.locator('article').filter(has_text='Propor a ação nas vias ordinárias')).to_contain_text('11/02/2027')
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    def test_legitima_nao_reatribui_doacao(self):
        page = self.abrir('sucessoes-calculadoras/legitima', 375)
        p = page.locator('#calc-p-legitima')
        p.get_by_role('button', name='Adicionar doação').click()
        d = p.get_by_role('combobox', name='Donatário')
        d.select_option('d2')
        p.get_by_label('Herdeiros necessários chamados').select_option('conjuge')
        expect(d).to_have_value('')
        p.get_by_label('Data da abertura da sucessão (óbito)').fill('2026-01-01')
        p.get_by_label('Bens existentes').fill('100.000,00')
        p.get_by_role('button', name='Calcular a legítima').click()
        expect(p.get_by_role('alert')).to_contain_text('selecione o donatário')

    def test_partilha_e_navegacao_por_teclado(self):
        page = self.abrir('sucessoes-calculadoras/partilha', 375)
        p = page.locator('#calc-p-partilha')
        p.get_by_label('Número de filhos').fill('2')
        p.get_by_label('Filiação em relação ao casal').select_option(label='Todos comuns')
        p.get_by_label('Descrição').fill('Apartamento')
        p.get_by_label('Valor líquido integral').fill('300.000,00')
        p.get_by_label('Natureza do bem').select_option('comum')
        p.get_by_label('Confirmo', exact=False).check()
        p.get_by_role('button', name='Calcular partilha', exact=True).click()
        expect(p.get_by_role('table').first).to_contain_text('150.000,00')
        partilha = page.get_by_role('tab', name='Partilha')
        partilha.focus()
        partilha.press('ArrowRight')
        expect(page.get_by_role('tab', name='Legítima')).to_be_focused()
        page.get_by_role('tab', name='Legítima').press('ArrowLeft')
        expect(p.get_by_role('table').first).to_contain_text('150.000,00')

    def test_arvore_testamentaria_explora_tres_respostas_e_quadriênio(self):
        page = self.abrir('civil-testamentaria', 1440)
        page.get_by_role('tab', name='Árvore da deserdação').click()
        expect(page.locator('.scenario-branches li')).to_have_count(3)
        page.get_by_role('button', name='Testar: Depende', exact=True).click()
        expect(page.locator('.scenario-branches .chosen')).to_contain_text('confirmação judicial')
        expect(page.locator('.gnode[data-id=e-pend]')).to_have_attribute('aria-current', 'true')
        page.get_by_role('button', name='Testar: Não', exact=True).click()
        expect(page.locator('.gnode[data-id=e-pre]')).to_have_attribute('aria-current', 'true')
        expect(page.locator('.scenario-result')).to_contain_text('incapaz ao testar')
        page.get_by_role('button', name='Testar: Sim', exact=True).click()
        expect(page.locator('.gnode[data-id=e-ef]')).to_have_attribute('aria-current', 'true')
        page.get_by_role('navigation', name='Etapas do caminho atual').get_by_role('button', name='A ação foi proposta a tempo?').click()
        page.get_by_role('button', name='Testar: Não: após o prazo', exact=True).click()
        expect(page.locator('.gnode[data-id=e-inef]')).to_have_attribute('aria-current', 'true')
        expect(page.locator('.scenario-result')).to_contain_text('01/03/2027')
        page.get_by_role('button', name='Testar: Datas incompatíveis', exact=True).click()
        expect(page.locator('.gnode[data-id=e-data]')).to_have_attribute('aria-current', 'true')

    def test_formas_atualizam_coluna_e_filtram_regras_comuns(self):
        page = self.abrir('civil-testamentaria', 375)
        page.get_by_role('tab', name='Formas ordinárias de testamento').click()
        p = page.locator('.panel')
        expect(p.locator('th.on')).to_contain_text('Público')
        p.get_by_role('button', name='Particular', exact=True).click()
        expect(p.locator('[data-var=forma] select')).to_have_value('particular')
        expect(p.locator('th.on')).to_contain_text('Particular')
        expect(p.locator('.scenario-result')).to_contain_text('testemunhas abaixo do mínimo')
        p.locator('[data-var=testemunhas] input').fill('3')
        expect(p.locator('.scenario-result')).to_contain_text('Válido na forma')
        filtro = p.get_by_label('Mostrar só o que diverge entre as colunas')
        filtro.check()
        expect(p.get_by_role('rowheader', name='Idade e discernimento ao testar')).to_have_count(0)
        expect(p.get_by_role('rowheader', name='Testemunhas')).to_be_visible()
        expect(p.get_by_role('status')).to_contain_text('5 de 7')
        filtro.uncheck()
        expect(p.get_by_role('rowheader', name='Proteção da legítima')).to_be_visible()
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    def test_regime_filhos_exibe_memoria_do_motor_e_recupera_edicao(self):
        page = self.abrir('civil-sucessoes', 1440)
        page.get_by_role('tab', name='Regime × filhos', exact=True).click()
        p = page.locator('.panel')
        expect(p.locator('.scenario-result')).to_contain_text('1/3 × 50% = 1/6')
        p.get_by_role('button', name='Comunhão parcial, 4: 1/8', exact=True).click()
        expect(p.locator('.scenario-result')).to_contain_text('1/4 × 50% = 1/8')
        p.locator('[data-var=regime] select').select_option('separacao_convencional')
        expect(p.locator('.scenario-result')).to_contain_text('1/4 × 100% = 1/4')
        p.get_by_text('Descendentes e demais parentes', exact=True).click()
        filhos = p.locator('[data-var=filhos] input')
        filhos.fill('')
        expect(p.locator('.invalid-box')).to_be_visible()
        expect(filhos).to_be_focused()
        filhos.fill('2')
        expect(p.locator('.scenario-result')).to_contain_text('1/3 × 100% = 1/3')
        page.get_by_role('tab', name='Laboratório', exact=True).click()
        expect(page.locator('[data-res=conjShare]')).to_contain_text('1/3')

    def test_matrizes_sucessorias_ampliadas_e_mapa_com_filtro(self):
        page = self.abrir('civil-sucessoes', 375)
        page.get_by_role('tab', name='Origem dos filhos × número').click()
        p = page.locator('.panel')
        escolha = p.get_by_label('Comparar hipóteses')
        escolha.select_option('asc-pais')
        expect(p.locator('.scenario-result')).to_contain_text('1/3 da herança')
        p.get_by_role('button', name='Casado(a), 1: 1/2', exact=True).click()
        expect(p.locator('.scenario-result')).to_contain_text('1/2 da herança')
        escolha.select_option('asc-linhas')
        expect(p.locator('.scenario-result')).to_contain_text('saldo de 50% é repartido em 2 linhas')
        escolha.select_option('irmaos')
        expect(p.locator('.scenario-result')).to_contain_text('1 × 2 + 2 × 1 = 4')
        escolha.select_option('conjuge-colaterais')
        expect(p.locator('.scenario-result')).to_contain_text('4ª classe')
        page.get_by_role('tab', name='Mapa de correlação normativa').click()
        p.get_by_role('button', name='Pais e cônjuge', exact=True).click()
        p.get_by_label('Mostrar só as normas acionadas pelo cenário').check()
        expect(p.locator('.mapitem[data-id=asc]')).to_be_visible()
        expect(p.locator('.mapitem[data-id=m3]')).to_be_visible()
        expect(p.locator('.mapitem[data-id=m2]')).to_be_hidden()
        p.get_by_role('button', name='Só o companheiro', exact=True).click()
        expect(p.locator('.mapitem[data-id=conjuge]')).to_be_visible()
        p.get_by_role('button', name='Três irmãos', exact=True).click()
        expect(p.locator('.mapitem[data-id=irmaos]')).to_be_visible()
        p.get_by_role('button', name='Sem sucessores', exact=True).click()
        expect(p.locator('.mapitem[data-id=jacente]')).to_be_visible()
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    def test_arvore_de_vocacao_anda_ate_a_vacancia_e_volta_aos_ascendentes(self):
        page = self.abrir('civil-sucessoes', 1440)
        page.get_by_role('tab', name='Ordem da vocação').click()
        p = page.locator('.panel')
        expect(p.locator('.gnode[data-id=d-conc]')).to_have_attribute('aria-current', 'true')
        p.get_by_role('button', name='Testar: Não', exact=True).click()
        trail = p.get_by_role('navigation', name='Etapas do caminho atual')
        trail.get_by_role('button', name='Há ascendentes chamados?').click()
        p.get_by_role('button', name='Testar: Sim', exact=True).click()
        expect(p.locator('.gnode[data-id=a-dois]')).to_have_attribute('aria-current', 'true')
        trail.get_by_role('button', name='Qual é o grau do ascendente?').click()
        p.get_by_role('button', name='Testar: Grau maior', exact=True).click()
        expect(p.locator('.gnode[data-id=a-linhas]')).to_have_attribute('aria-current', 'true')
        p.get_by_role('button', name='Sem sucessores', exact=True).click()
        expect(p.locator('.gnode[data-id=vac]')).to_have_attribute('aria-current', 'true')
        expect(p.locator('.scenario-result')).to_contain_text('cinco anos')

    def test_colaterais_editaveis_com_estirpe_e_memoria_em_reais(self):
        page = self.abrir('civil-sucessoes', 375)
        page.get_by_role('tab', name='4ª classe · Colaterais').click()
        p = page.locator('.panel')
        p.get_by_role('button', name='Irmãos e sobrinhos por representação').click()
        expect(p.get_by_text('Divisor em pesos · 2 × 2 + 1 × 1 = 5', exact=True)).to_be_visible()
        tabela = p.get_by_role('table', name='Memória de cálculo por pessoa')
        expect(tabela.get_by_role('row').filter(has_text='Ana')).to_contain_text('2/5')
        expect(tabela.get_by_role('row').filter(has_text='Lia')).to_contain_text('2/5 ÷ 2 no ramo de Caio')
        excluidos = p.get_by_role('table', name='Parentes cadastrados sem quinhão')
        expect(excluidos).to_contain_text('Teresa')
        expect(excluidos).to_contain_text('Paulo')
        p.get_by_label('Filhos aptos a herdar').fill('Lia\nRui\nNoa')
        p.get_by_label('Herança líquida em reais', exact=False).fill('300.000,00')
        p.get_by_role('button', name='Calcular quinhões dos colaterais').click()
        expect(tabela.get_by_role('row').filter(has_text='Lia')).to_contain_text('2/15')
        expect(tabela.get_by_role('row').filter(has_text='Lia')).to_contain_text('40.000,00')
        expect(tabela.get_by_role('row').filter(has_text='Ana')).to_contain_text('120.000,00')
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    def test_colaterais_preferencia_e_fontes_da_partilha(self):
        page = self.abrir('sucessoes-calculadoras/colaterais', 1440)
        p = page.locator('#calc-p-colaterais')
        p.get_by_role('button', name='Só sobrinhos chamados').click()
        expect(p.get_by_role('heading', name='Sobrinhos herdam por direito próprio')).to_be_visible()
        tabela = p.get_by_role('table', name='Memória de cálculo por pessoa')
        expect(tabela.get_by_role('row').filter(has_text='Eva')).to_contain_text('1/5')
        base = p.locator('details.base-partilha').filter(has_text='Ver fundamento · Sobrinhos por direito próprio')
        base.get_by_text('Ver fundamento · Sobrinhos por direito próprio').click()
        base.get_by_text('CC, art. 1.843', exact=True).click()
        expect(base.get_by_text('herdarão por cabeça', exact=False)).to_be_visible()
        p.get_by_role('button', name='Tios têm preferência sobre primos').click()
        expect(tabela.get_by_role('row').filter(has_text='Teresa')).to_contain_text('1/2')
        expect(p.get_by_role('table', name='Parentes cadastrados sem quinhão')).to_contain_text('Paulo')
        p.get_by_role('button', name='Colaterais de 4º grau', exact=True).click()
        expect(tabela.get_by_role('row').filter(has_text='Paulo')).to_contain_text('1/3')
        expect(tabela.get_by_role('row').filter(has_text='Sofia')).to_contain_text('1/3')

    def test_colaterais_da_vocacao_a_central(self):
        page = self.abrir('civil-sucessoes', 375)
        page.get_by_role('tab', name='Ordem da vocação').click()
        page.get_by_role('button', name='Três irmãos', exact=True).click()
        page.get_by_role('tab', name='4ª classe · Colaterais').click()
        page.get_by_role('button', name='Calcular quinhões dos colaterais').click()
        expect(page.locator('.cs-res [role=alert]')).to_contain_text('Cadastre os parentes')
        page.get_by_role('button', name='Usar irmãos da vocação').click()
        expect(page.get_by_label('Nome do irmão vivo')).to_have_count(3)
        expect(page.get_by_role('button', name='Substituir parentes', exact=False)).to_have_count(0)
        expect(page.locator('.strip')).to_be_hidden()
        expect(page.locator('.cs-res')).to_contain_text('1/2')
        page.locator('.mod-head a[href="#sucessoes-calculadoras"]').press('Enter')
        expect(page.locator('#calc-p-partilha')).to_contain_text('Colaterais')
        page.get_by_role('tab', name='Colaterais').click()
        p = page.locator('#calc-p-colaterais')
        expect(p.get_by_label('Nome do irmão vivo')).to_have_count(3)
        p.get_by_role('button', name='Família de Ana', exact=False).click()
        tabela = p.get_by_role('table', name='Memória de cálculo por pessoa')
        expect(tabela.get_by_role('row').filter(has_text='Lia')).to_contain_text('30.000,00')
        p.get_by_role('button', name='Remover irmão', exact=True).click()
        expect(tabela).to_have_count(0)
        calcular = p.get_by_role('button', name='Calcular quinhões dos colaterais')
        calcular.click()
        expect(tabela.get_by_role('row').filter(has_text='Lia')).to_contain_text('60.000,00')
        expect(p.locator('.cs-res')).to_contain_text('direito próprio')
        p.get_by_role('button', name='Remover ramo', exact=True).click()
        calcular.click()
        expect(tabela.get_by_role('row').filter(has_text='Teresa')).to_contain_text('120.000,00')
        p.get_by_label('Tios (3º grau)').fill('')
        calcular.click()
        expect(tabela.get_by_role('row').filter(has_text='Paulo')).to_contain_text('120.000,00')
        page.go_back()
        page.get_by_role('tab', name='4ª classe · Colaterais').click()
        expect(page.get_by_label('Primos-irmãos')).to_have_value('Paulo')
        expect(page.locator('.panel .cs-res table')).to_have_count(0)
        page.get_by_role('button', name='Substituir parentes pelos irmãos da vocação').click()
        expect(page.get_by_label('Primos-irmãos')).to_have_value('')
        expect(page.locator('.cs-res')).to_contain_text('60.000,00')
        page.get_by_label('Parentesco com o falecido').first.select_option('unilateral')
        expect(page.locator('.cs-res table')).to_have_count(0)
        expect(page.locator('.panel')).to_contain_text('O cadastro difere da vocação')
        page.get_by_role('button', name='Calcular quinhões dos colaterais').click()
        expect(page.locator('.cs-res')).to_contain_text('40.000,00')
        page.get_by_role('tab', name='Ordem da vocação').click()
        page.get_by_role('button', name='Pais e cônjuge', exact=True).click()
        page.get_by_role('tab', name='4ª classe · Colaterais').click()
        expect(page.locator('.panel')).to_contain_text('2ª classe')
        expect(page.get_by_role('button', name='Substituir parentes', exact=False)).to_have_count(0)
        expect(page.locator('.cs-res table')).to_have_count(0)
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    def test_colaterais_cadastro_manual_no_fluxo_da_vocacao(self):
        page = self.abrir('civil-sucessoes', 1440)
        page.get_by_role('tab', name='Ordem da vocação').click()
        page.get_by_role('button', name='Três irmãos', exact=True).click()
        expect(page.locator('#main a[href^="#sucessoes-calculadoras"]')).to_have_count(1)
        page.locator('.mod-head a[href="#sucessoes-calculadoras"]').click()
        page.get_by_role('tab', name='Colaterais').click()
        p = page.locator('#calc-p-colaterais')
        p.get_by_role('button', name='Adicionar irmão vivo').click()
        expect(p.get_by_label('Nome do irmão vivo')).to_be_focused()
        p.get_by_label('Nome do irmão vivo').fill('Joana')
        p.get_by_role('button', name='Calcular quinhões dos colaterais').click()
        expect(p.get_by_role('alert')).to_contain_text('bilateral ou unilateral')
        p.get_by_label('Parentesco com o falecido').select_option('unilateral')
        p.get_by_role('button', name='Adicionar ramo pré-morto').click()
        p.get_by_label('Nome do irmão pré-morto').fill('Marcos')
        p.get_by_label('Parentesco com o falecido').nth(1).select_option('bilateral')
        p.get_by_label('Filhos aptos a herdar').fill('Lia')
        p.get_by_role('button', name='Calcular quinhões dos colaterais').click()
        tabela = p.get_by_role('table', name='Memória de cálculo por pessoa')
        expect(tabela.get_by_role('row').filter(has_text='Joana')).to_contain_text('1/3')
        expect(tabela.get_by_role('row').filter(has_text='Lia')).to_contain_text('2/3')

    def test_hub_integrado_preserva_as_quatro_areas_e_atalhos(self):
        page = self.abrir('sucessoes', 1440)
        cards = page.locator('section[aria-labelledby=fam-sub] .labcard')
        self.assertEqual(cards.evaluate_all("cards => cards.map(c => c.getAttribute('href'))"), [
            '#civil-sucessaogeral', '#civil-sucessoes', '#civil-testamentaria', '#civil-inventario'
        ])
        central = page.locator('#main a[href^="#sucessoes-calculadoras"]')
        expect(central).to_have_count(1)
        central.press('Enter')
        expect(page.locator('.cs-tabs [role=tab]')).to_have_text(['Partilha', 'Legítima', 'Prazos', 'Colaterais'])

    def test_acesso_unico_as_calculadoras(self):
        for rota in ('civil-sucessaogeral', 'civil-sucessoes', 'civil-testamentaria', 'civil-inventario'):
            with self.subTest(rota=rota):
                page = self.abrir(rota, 375)
                cabecalho = page.locator('.mod-head')
                if rota == 'civil-sucessoes':
                    page.get_by_role('tab', name='Microcasos').click()
                expect(page.locator('#main a[href^="#sucessoes-calculadoras"]')).to_have_count(1)
                cabecalho.get_by_role('link', name='Calculadoras de sucessões').click()
                page.get_by_role('tab', name='Prazos').click()
                expect(page.get_by_role('tab', name='Prazos')).to_have_attribute('aria-selected', 'true')
                expect(page.get_by_role('button', name='Calcular os prazos')).to_be_visible()

    def test_sucessao_em_geral_adota_os_controles_reutilizados(self):
        page = self.abrir('civil-sucessaogeral', 375)
        page.get_by_role('tab', name='Árvore da legitimação').click()
        page.get_by_role('button', name='Testar: Nascituro', exact=True).click()
        page.get_by_role('navigation', name='Etapas do caminho atual').get_by_role('button', name='Nasceu com vida?').click()
        page.get_by_role('button', name='Testar: Não', exact=True).click()
        expect(page.locator('.scenario-result')).to_contain_text('não nasceu com vida')
        page.get_by_role('tab', name='Aceitação, renúncia abdicativa e renúncia translativa').click()
        p = page.locator('.panel')
        p.get_by_role('button', name='Renúncia abdicativa', exact=True).click()
        expect(p.locator('[data-var=ato] select')).to_have_value('renuncia')
        p.get_by_label('Mostrar só o que diverge entre as colunas').check()
        expect(p.get_by_role('rowheader', name='Voltar atrás')).to_have_count(0)

    def test_inventario_tributos_por_teclado(self):
        page = self.abrir('civil-inventario', 375)
        expect(page.locator('.oque')).to_contain_text('O que fazer')
        page.get_by_role('tab', name='Escritura, arrolamentos e inventário').press('Enter')
        expect(page.locator('.view-hint')).to_contain_text('diverge')
        linha = page.get_by_role('row').filter(has_text='Tributos de transmissão')
        expect(linha).to_contain_text('Sem recolhimento prévio')
        expect(linha).to_contain_text('legislação tributária')
        linha.locator('.chip').first.press('Enter')
        expect(page.locator('.dw-lit .lit-src')).to_contain_text('p. 6–7')
        expect(page.locator('.dw-sint')).to_contain_text('Já recolhido')
        expect(page.locator('.dw-sint')).to_contain_text('legislação tributária')
        page.keyboard.press('Escape')
        page.get_by_role('tab', name='Árvore da via extrajudicial').press('Enter')
        expect(page.locator('.view-hint')).to_contain_text('árvore')
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    def test_inventario_compara_ritos_e_edita_obstaculos_no_contexto(self):
        page = self.abrir('civil-inventario', 1440)
        page.get_by_role('tab', name='Escritura, arrolamentos e inventário').click()
        p = page.locator('.panel')
        p.get_by_role('button', name='Arrolamento comum', exact=True).click()
        expect(p.locator('th.on')).to_contain_text('Arrolamento comum')
        expect(p.locator('[data-var=valorSM] input')).to_have_value('1000')
        p.locator('[data-var=valorSM] input').fill('1001')
        expect(p.locator('th.on')).to_contain_text('Inventário comum')
        p.get_by_label('Mostrar só o que diverge entre as colunas').check()
        expect(p.get_by_role('rowheader', name='Quem herda')).to_have_count(0)
        page.get_by_role('tab', name='Árvore da via extrajudicial').click()
        expect(p.locator('.gnode[data-id=e-div]')).to_have_attribute('aria-current', 'true')
        p.get_by_role('button', name='Testar: Sim', exact=True).click()
        expect(p.locator('.gnode[data-id=e-escr]')).to_have_attribute('aria-current', 'true')

    def test_mare_retorno_por_teclado(self):
        page = self.abrir('sucessoes-caso', 375)
        page.set_default_timeout(3500)
        page.emulate_media(reduced_motion='reduce')
        destinos = ['sucessaogeral', 'sucessoes', 'testamentaria', 'inventario']
        campos = ['ato', 'filhos', 'pct', 'autorizacao']
        for indice, (nome, respostas, valores) in enumerate([
            ('Caso original', [1, 2, 1, 2], ['aceita_expressa', 2, 40, True]),
            ('E se o casal comprou o estúdio?', [1, 0, 0, 2], ['aceita_expressa', 2, 53, True]),
            ('E se Bento renunciou?', [2, 2, 1, 2], ['renuncia', 1, 40, True]),
        ]):
            page.locator('.mare-acoes').first.get_by_role('button', name=nome).press('Enter')
            for i, resposta in enumerate(respostas):
                page.locator('.mare .opt').nth(resposta).press('Enter')
                retorno = page.locator('.mare-retorno')
                regra = retorno.inner_text()
                retorno.get_by_role('link', name='Explorar').press('Enter')
                page.wait_for_url('**#civil-' + destinos[i])
                guia = page.locator('.mare-guia')
                expect(guia).to_contain_text(nome)
                expect(guia).to_contain_text(f'Etapa {i + 1} de 4')
                mid = 'civil.' + destinos[i]
                env = page.evaluate('id => LUME.ui.stores[id].result.env', mid)
                self.assertEqual(env[campos[i]], valores[i])
                if i == 1:
                    self.assertEqual(env['pctPart'], 0 if indice == 1 else 50)
                if i == 2 and indice == 1:
                    expect(guia).to_contain_text('53⅓%')
                    expect(guia).to_contain_text('15.000')
                if i == 3:
                    self.assertTrue(env['extraOk'])
                page.evaluate('([id, campo, valor]) => LUME.ui.stores[id].set(campo, valor)',
                              [mid, campos[i], ['nada', 3, 55, False][i]])
                expect(guia).to_contain_text('alterada')
                guia.get_by_role('button', name='Restaurar fatos').press('Enter')
                self.assertEqual(page.evaluate('id => LUME.ui.stores[id].result.env', mid), env)
                page.go_back()
                expect(retorno).to_be_focused()
                page.go_forward()
                expect(guia).to_contain_text(f'Etapa {i + 1} de 4')
                self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)
                guia.get_by_role('link', name='Voltar ao caso').press('Enter')
                expect(retorno).to_be_focused()
                self.assertEqual(retorno.inner_text(), regra)
                self.assertIsNone(page.evaluate("id => localStorage.getItem('lume.lab.' + id)", mid))
                if i < 3:
                    page.get_by_text('Próxima etapa').press('Enter')

    def test_mare_historico_apos_exclusao(self):
        page = self.abrir('sucessoes-caso', 375)
        page.locator('.mare .opt').first.press('Enter')
        page.get_by_text('Explorar o sublaboratório desta etapa').press('Enter')
        expect(page.locator('.mare-guia')).to_be_visible()
        ref = page.evaluate('history.state.visitaCaso')
        self.assertEqual(set(ref), {'caso', 'revisao', 'variante', 'etapa', 'chave'})
        self.assertEqual((ref['caso'], ref['etapa']), ('mare', 'ato'))
        self.assertEqual(page.url, self.url + '#civil-sucessaogeral')
        page.go_back()
        self.confirmar_exclusao(page, 'Excluir tentativa deste cenário', True)
        expect(page.locator('.mare-retorno')).to_contain_text('Reveja')
        self.confirmar_exclusao(page, 'Excluir tentativa deste cenário')
        expect(page.locator('.mare-retorno')).to_have_count(0)
        # Mesmo respondendo de novo, a visita anterior só pode abrir o estudo livre.
        page.locator('.mare .opt').first.press('Enter')
        page.go_forward()
        page.wait_for_url('**#civil-sucessaogeral')
        expect(page.get_by_role('tab').first).to_be_visible()
        expect(page.locator('.mare-guia')).to_have_count(0)
        page.go_back()
        page.get_by_text('Explorar o sublaboratório desta etapa').press('Enter')
        expect(page.locator('.mare-guia')).to_be_visible()
        page.evaluate('''() => {
          const ref = history.state.visitaCaso;
          history.replaceState({visitaCaso: {...ref, revisao: 0}}, '');
          LUME.ui.refresh();
        }''')
        expect(page.locator('.mare-guia')).to_have_count(0)
        expect(page.get_by_role('tab').first).to_be_visible()

    def test_variante_curta_bloqueia_etapas_e_historico(self):
        # A cópia de teste tem quatro etapas e uma variante que só admite as duas primeiras.
        page = self.abrir('ensaio-curto', 375, """
          const ui = LUME.ui;
          const caso = { ...LUME.mare, id: 'curto', rota: 'ensaio-curto',
            variantes: [...LUME.mare.variantes, {id: 'tardia', ateEtapa: 'meacao', fatos: {}}] };
          const sessao = ui.registrarCaso(caso, host => {
            const t = sessao.selecionar(caso.variantes.at(-1));
            host.append(ui.h('h1', { text: ui.progressoCaso(caso) || 'Início' }));
            t.etapas.forEach(e => host.append(ui.h('button', { text: e.id, on: { click() {
              t.etapa = e;
              sessao.responder(e, 0);
              host.append(sessao.explorar(e));
            } } })));
          });
        """)
        expect(page.locator('#main button')).to_have_text(['ato', 'meacao'])
        page.get_by_role('button', name='meacao').press('Enter')
        page.get_by_text('Explorar o sublaboratório desta etapa').press('Enter')
        expect(page.locator('.mare-guia')).to_contain_text('Etapa 2 de 2')
        ref = page.evaluate('history.state.visitaCaso')
        page.go_back()
        expect(page.locator('h1').first).to_contain_text('Etapa 2 de 2')
        for etapa, rota in [('legado', 'civil-testamentaria'), ('escritura', 'civil-inventario')]:
            self.assertTrue(page.evaluate("""id => {
              const e = caso.etapas.find(item => item.id === id);
              const t = sessao.tentativa('tardia');
              function recusada(fn) {
                try { fn(); } catch (err) { return err.kind === 'config'; }
                return false;
              }
              return recusada(() => { t.etapa = e; }) && recusada(() => sessao.responder(e, 1))
                && !t.respostas.has(id) && !sessao.explorar(e) && t.etapa.id === 'meacao';
            }""", etapa))
            page.goto(self.url + '#' + rota)
            page.evaluate("""ref => {
              history.replaceState({visitaCaso: ref}, '');
              LUME.ui.refresh();
            }""", {**ref, 'etapa': etapa})
            expect(page.get_by_role('tab').first).to_be_visible()
            expect(page.locator('.mare-guia')).to_have_count(0)
            page.go_back()
            expect(page.locator('#main h1')).to_contain_text('Etapa 2 de 2')

    def test_caso_sintetico_entre_areas_e_modulo_repetido(self):
        # Ensaio exclusivo desta cópia em memória, sem cadastrar outro caso na distribuição.
        page = self.abrir('casos', 375, """
          const ui = LUME.ui, civil = LUME.mare.etapas[1];
          const caso = { id: 'ensaio', revisao: 1, rota: 'ensaio', titulo: 'Ensaio',
            fatos: { ...LUME.mare.fatos, risco: true, outros: 3 },
            variantes: [{ id: 'base', nome: 'Base', fatos: {} }],
            etapas: [
              { ...civil, id: 'ida' },
              { id: 'meio', modulo: 'pc.tutelas', premissas: ['Risco informado'],
                entradas: { perigo: 'risco' }, fontes: ['cpc300'], resultados: ['resultado'] },
              { ...civil, id: 'volta', entradas: { ...civil.entradas, filhos: 'outros' } }
            ] };
          const sessao = ui.registrarCaso(caso, host => {
            const t = sessao.selecionar(sessao.variante);
            const alvo = ui.h('h1', { text: t.etapa.id, tabindex: '-1' });
            host.append(alvo);
            caso.etapas.forEach(e => host.append(ui.h('button', { text: e.id, on: { click() {
              t.etapa = e;
              sessao.responder(e, 0);
              host.append(sessao.explorar(e));
            } } })));
            return alvo;
          });
        """)
        cards = page.locator('.cat-caso')
        expect(cards).to_have_count(3)
        expect(cards.last.locator('.cat-ramo')).to_have_text('Direito Civil / Processo Civil')
        expect(cards.last.locator('a')).to_have_count(1)
        cards.last.locator('a').press('Enter')
        for i, (etapa, modulo, campo, valor) in enumerate([
            ('ida', 'civil.sucessoes', 'filhos', 2), ('meio', 'pc.tutelas', 'perigo', True),
            ('volta', 'civil.sucessoes', 'filhos', 3)
        ], 1):
            page.get_by_role('button', name=etapa, exact=True).press('Enter')
            page.get_by_text('Explorar o sublaboratório desta etapa').press('Enter')
            expect(page.locator('.mare-guia')).to_contain_text(f'Etapa {i} de 3')
            self.assertEqual(page.evaluate('([id, k]) => LUME.ui.stores[id].value(k)', [modulo, campo]), valor)
            page.get_by_text('Voltar ao caso').press('Enter')
            expect(page.get_by_role('heading', name=etapa, exact=True)).to_be_focused()
        page.goto(self.url + '#casos')
        expect(cards.first).to_contain_text('Iniciar caso')
        expect(cards.last).to_contain_text('Retomar · Base · Etapa 3 de 3')

    def test_mare_preserva_estudo_e_resposta_errada(self):
        page = self.abrir('civil-sucessaogeral', 1440)
        store = "LUME.ui.stores['civil.sucessaogeral']"
        page.evaluate(store + ".set('ato', 'nada')")
        page.evaluate(store + ".track('teste', true)")
        salvo = page.evaluate("localStorage.getItem('lume.lab.civil.sucessaogeral')")
        page.get_by_role('tab').nth(1).click()
        anterior = page.locator('[role=tab][aria-selected=true]').inner_text()
        page.goto(self.url + '#sucessoes-caso')
        page.locator('.mare .opt').first.click()
        page.get_by_text('Explorar o sublaboratório desta etapa').click()
        expect(page.locator('.mare-guia')).to_be_visible()
        self.assertEqual(page.evaluate(store + ".progress"), {})
        page.evaluate(store + ".track('teste', false)")
        page.go_back()
        expect(page.locator('.mare-retorno')).to_contain_text('Reveja')
        page.get_by_role('button', name='E se Bento renunciou?').click()
        expect(page.locator('.mare-retorno')).to_have_count(0)
        page.get_by_role('button', name='Caso original').click()
        expect(page.locator('.mare-retorno')).to_contain_text('Reveja')
        page.locator('.mare .crumb a').press('Enter')
        card = page.locator('.fam a[href="#sucessoes-caso"]')
        expect(card).to_contain_text('Retomar · Caso original · Etapa 1 de 4')
        card.press('Enter')
        expect(page.locator('.mare-retorno')).to_contain_text('Reveja')
        page.goto(self.url + '#civil-sucessaogeral')
        expect(page.locator('.mare-guia')).to_have_count(0)
        expect(page.locator('[role=tab][aria-selected=true]')).to_have_text(anterior)
        self.assertEqual(page.evaluate(store + ".value('ato')"), 'nada')
        self.assertEqual(page.evaluate(store + ".progress.teste"), {'n': 1, 'ok': 1})
        self.assertEqual(page.evaluate("localStorage.getItem('lume.lab.civil.sucessaogeral')"), salvo)

    def test_desafio_dentro_da_mare(self):
        page = self.abrir('sucessoes-caso', 375)
        page.set_default_timeout(4000)
        page.emulate_media(reduced_motion='reduce')
        area = page.locator('.mare .desafio')
        def acao(nome):
            area.get_by_role('button', name=nome).press('Enter')
        def conferir_acoes():
            botoes = area.locator('.mare-acoes button')
            expect(botoes).to_have_count(2)
            self.assertEqual(botoes.evaluate_all('bs => new Set(bs.map(b => b.offsetTop)).size'), 1)
            self.assertTrue(area.locator('.mare-acoes').evaluate('el => el.scrollWidth <= el.clientWidth'))
        def escolher(nome, indice):
            area.locator(f'input[name="{nome}"]').nth(indice).check()
        page.locator('.mare .opt').first.click()
        acao('Aceitar desafio')
        for largura in (1440, 600, 320, 375):
            page.set_viewport_size({'width': largura, 'height': 950})
            conferir_acoes()
        expect(page.locator('.mare-retorno')).to_contain_text('Reveja')
        for tentativa in range(2):
            escolher('ato', 1 if not tentativa else 0)
            acao('Protocolar diligências')
            expect(area.get_by_role('status')).to_contain_text('exatamente duas')
            expect(area).not_to_contain_text('15h32')
            for i in ([0, 3] if not tentativa else [1, 2]):
                area.get_by_role('checkbox').nth(i).check()
            acao('Protocolar diligências')
            expect(area).to_contain_text('15h54' if tentativa else '15h32')
            conferir_acoes()
            escolher('titulo', 2 if not tentativa else 0)
            escolher('via', 0)
            escolher('variacao', 1)
            valores = (['450000', '450.000', '225000', '0', '112.500,00', 'R$ 112500'] if not tentativa
                       else ['300000', '600000', '240000', '60000', '150000', '150000'])
            entradas = area.locator('input[type=text]')
            for i, valor in enumerate(valores):
                entradas.nth(i).fill(valor)
            if not tentativa:
                area.locator('textarea').fill('<b>Minuta</b>')
                acao('Voltar à etapa do caso')
                expect(page.locator('.mare .case h2').first).to_be_focused()
                page.get_by_role('button', name='Tentar de novo').click()
                expect(area.locator('textarea')).to_have_value('<b>Minuta</b>')
                entradas.first.fill('4.50')
                acao('Entregar parecer')
                expect(area).not_to_contain_text('Espelho comentado')
                entradas.first.fill(valores[0])
            acao('Entregar parecer')
            conferir_acoes()
            expect(area).to_contain_text('Sua conta fecha')
            expect(area).to_contain_text('0 de 2 identificadas' if tentativa else '2 de 2 identificadas')
            expect(area).to_contain_text('Revise a minuta' if tentativa else 'Minuta correta')
            expect(area).to_contain_text('R$ 112.500')
            self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)
            if not tentativa:
                expect(area.locator('blockquote')).to_have_text('<b>Minuta</b>')
                expect(area.locator('blockquote b')).to_have_count(0)
                expect(area.locator('h3').filter(has_text='Acertou')).to_have_count(4)
                acao('Refazer apenas o desafio')
                expect(area.locator('input:checked')).to_have_count(0)

    def test_caso_mare(self):
        page = self.abrir('sucessoes', 375)
        page.emulate_media(reduced_motion='reduce')
        page.set_default_timeout(5000)
        page.locator('.fam a[href="#sucessoes-caso"]').click()
        for indice, respostas, valores, total in [
            (0, [1, 2, 1, 2], [60000, 150000, 150000, 240000], '600.000'),
            (1, [1, 0, 0, 2], [0, 112500, 112500, 225000], '450.000'),
            (2, [2, 2, 1, 2], [90000, 270000, 0, 240000], '600.000')
        ]:
            page.locator('.mare-acoes').first.locator('button').nth(indice).click()
            for i, correta in enumerate(respostas):
                page.locator('.mare .opt').nth((correta + 1) % 3).click()
                expect(page.locator('.mare-retorno')).to_contain_text('Reveja')
                page.get_by_text('Tentar de novo').click()
                page.locator('.mare .opt').nth(correta).click()
                expect(page.locator('.mare-retorno')).to_contain_text('Você acertou')
                self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)
                if i == 1 and indice == 0:
                    for art in ('1.659', '1.660'):
                        page.locator('.mare-retorno .chip').filter(has_text=art).press('Enter')
                        expect(page.locator('.dw-lit .lit-t')).to_contain_text(art)
                        page.keyboard.press('Escape')
                if i < 3:
                    page.get_by_text('Próxima etapa').click()
            page.locator('.mare summary').click()
            expect(page.locator('.mare details p')).to_contain_text('não poderia')
            for j, v in enumerate(valores):
                expect(page.locator('.mare-linha').nth(j).locator('strong').last).to_have_text('R$ ' + f'{v:,}'.replace(',', '.'))
            expect(page.locator('.mare-final')).to_contain_text(total + ' (100% da herança)')
            self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)
        page.get_by_text('Explorar o sublaboratório desta etapa').click()
        page.wait_for_url('**#civil-inventario')
        page.go_back()
        expect(page.locator('.mare-final')).to_contain_text('R$ 270.000')
        self.confirmar_exclusao(page, 'Excluir tentativa deste cenário')
        expect(page.locator('.mare-final')).to_have_count(0)

    def confirmar_exclusao(self, page, nome, cancelar=False):
        page.get_by_role('button', name=nome, exact=True).first.press('Enter')
        caixa = page.get_by_role('dialog', name=nome)
        expect(caixa).to_be_visible()
        expect(caixa.get_by_role('button', name='Cancelar')).to_be_focused()
        if cancelar:
            page.keyboard.press('Escape')
        else:
            caixa.get_by_role('button', name='Confirmar exclusão').press('Enter')
        expect(caixa).to_have_count(0)

    def test_excluir_cenarios_e_historico(self):
        page = self.abrir('penal-prescricao', 375)
        page.set_default_timeout(2500)
        page.emulate_media(reduced_motion='reduce')
        page.locator('.ab summary').click()
        for slot in 'AB':
            page.get_by_text('Guardar atual como ' + slot, exact=True).click()
        self.confirmar_exclusao(page, 'Excluir cenário A', True)
        expect(page.get_by_text('Carregar A', exact=True)).to_be_visible()
        self.confirmar_exclusao(page, 'Excluir cenário A')
        expect(page.get_by_text('Carregar A', exact=True)).to_have_count(0)
        expect(page.get_by_text('Carregar B', exact=True)).to_be_visible()
        self.confirmar_exclusao(page, 'Excluir cenário B')
        expect(page.locator('.ab-t')).to_have_count(0)
        page.get_by_label('Prever antes de ver o resultado').check()
        page.locator('.predict input').first.check()
        page.get_by_text('Conferir previsão', exact=True).click()
        page.get_by_role('tab', name='Recordação ativa').click()
        page.locator('.recalls input').first.check()
        self.confirmar_exclusao(page, 'Excluir histórico desta questão')
        expect(page.locator('.recalls input:checked')).to_have_count(0)
        page.locator('.recalls input').first.check()
        page.get_by_label('Modo de recordação').select_option('cases')
        for campo in page.locator('.recalls fieldset').all():
            campo.locator('input').first.check()
        page.get_by_text('Conferir respostas', exact=True).click()
        self.confirmar_exclusao(page, 'Excluir respostas deste caso')
        expect(page.locator('.recalls input:checked')).to_have_count(0)
        page.get_by_label('Modo de recordação').select_option('scenario')
        expect(page.locator('.recall-prog')).to_contain_text('1 resposta')
        self.confirmar_exclusao(page, 'Excluir histórico de recordação')
        page.reload()
        page.get_by_label('Prever antes de ver o resultado').check()
        self.confirmar_exclusao(page, 'Excluir histórico de previsões')
        page.reload()
        self.assertEqual(page.evaluate('LUME.ui.stores["penal.prescricao"].progress'), {})
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    def test_excluir_simulacoes_independentes(self):
        page = self.abrir('penal-dosimetria', 375)
        page.set_default_timeout(2500)
        page.emulate_media(reduced_motion='reduce')
        page.get_by_text('Guardar A', exact=True).click()
        page.get_by_text('Duplicar', exact=True).click()
        self.confirmar_exclusao(page, 'Excluir cenário A')
        expect(page.get_by_text('Guardar A', exact=True)).to_be_visible()
        expect(page.locator('.dose-resumo')).to_contain_text('2 crimes')
        page.get_by_text('Guardar A', exact=True).click()
        self.confirmar_exclusao(page, 'Excluir simulação atual')
        expect(page.locator('.dose-resumo')).to_contain_text('1 crime')
        page.get_by_text('Restaurar A', exact=True).click()
        expect(page.locator('.dose-resumo')).to_contain_text('2 crimes')
        page.get_by_text('Duas condenações', exact=True).click()
        page.get_by_text('Pausar simulação de prazos', exact=True).click()
        self.confirmar_exclusao(page, 'Excluir simulação de prazos')
        page.get_by_text('Simular prazos deste crime', exact=True).click()
        expect(page.get_by_label('Recebimento da denúncia ou queixa')).to_have_value('')
        self.confirmar_exclusao(page, 'Excluir simulação de prazos')
        expect(page.locator('#dose-prazos')).to_contain_text('Ative a simulação')
        page.goto(self.url + '#sucessoes-caso')
        page.locator('.mare .opt').first.click()
        page.get_by_text('Aceitar desafio', exact=True).click()
        page.locator('.desafio input').first.check()
        self.confirmar_exclusao(page, 'Excluir tentativa do desafio', True)
        expect(page.locator('.desafio input').first).to_be_checked()
        self.confirmar_exclusao(page, 'Excluir tentativa do desafio')
        expect(page.get_by_text('Aceitar desafio', exact=True)).to_be_visible()
        expect(page.locator('.mare-retorno')).to_be_visible()
        page.get_by_text('E se Bento renunciou?', exact=True).click()
        page.locator('.mare .opt').last.click()
        self.confirmar_exclusao(page, 'Excluir tentativa deste cenário')
        expect(page.locator('.mare-retorno')).to_have_count(0)
        page.get_by_role('button', name='Caso original').click()
        expect(page.locator('.mare-retorno')).to_be_visible()

    def test_dosimetria_trifasica(self):
        page = self.abrir('home', 1440)
        page.set_default_timeout(3500)
        page.emulate_media(reduced_motion='reduce')
        page.locator('#side-nav a[href="#calculadoras"]').click()
        page.locator('.labcard[href="#penal-dosimetria"]').click()
        painel = page.locator('.dose-resumo')
        expect(painel).to_contain_text('2 anos, 3 meses, 15 d')
        page.get_by_text('Guardar A', exact=True).click()
        page.get_by_label('Consequências', exact=True).uncheck()
        expect(page.locator('.dose-saida')).to_contain_text('mínimo preservado')
        expect(page.locator('.dose-saida')).to_contain_text('−3 meses, 15 d')
        page.get_by_text('Restaurar A', exact=True).click()
        page.get_by_label('Reincidência simples').check()
        expect(painel).to_contain_text('2 anos, 9 meses')
        page.get_by_label('Critério ilustrativo').select_option('minimo')
        expect(painel).to_contain_text('2 anos, 4 meses')
        page.get_by_label('Aumento', exact=True).select_option('1/2')
        page.get_by_label('Diminuição', exact=True).select_option('1/3')
        expect(painel).to_contain_text('2 anos, 4 meses')
        page.get_by_text('Duplicar', exact=True).click()
        expect(painel).to_contain_text('4 anos, 8 meses')
        page.get_by_label('Espécie de concurso').select_option('formal_proprio')
        expect(painel).to_contain_text('2 anos, 8 meses, 20 d')
        page.get_by_label('Mínimo (meses)').fill('150')
        expect(painel).to_contain_text('Crime 2 · Informe limites')
        expect(page.locator('.dose-saida .case')).to_have_count(0)

    def test_p1_comparacao_individual(self):
        page = self.abrir('penal-dosimetria', 375)
        page.set_default_timeout(3500)
        page.emulate_media(reduced_motion='reduce')
        def acao(nome):
            page.get_by_role('button', name=nome, exact=True).press('Enter')
        acao('Duas condenações')
        acao('Duplicar')
        acao('Guardar A')
        page.get_by_label('Confissão espontânea perante a autoridade').uncheck()
        ab = page.locator('#dose-ab')
        expect(ab).to_contain_text('Crime 1 · Três fases mantidas')
        expect(ab).to_contain_text('Crime 2 · Mudança na 2ª fase')
        expect(ab).to_contain_text('+1/6')
        acao('Atualizar A')
        page.get_by_label('Diminuição', exact=True).select_option('1/2')
        expect(ab).to_contain_text('Crime 2 · Mudança na 3ª fase')
        expect(ab).to_contain_text('Informe o máximo')
        page.get_by_label('Máximo ajustado em meses', exact=False).fill('48')
        expect(ab).to_contain_text('09/03/2034')
        expect(ab).to_contain_text('09/03/2030')
        expect(ab).to_contain_text('577 d')
        page.get_by_label('Data de referência', exact=True).fill('2030-03-10')
        expect(ab).to_contain_text('Prazo superado')
        acao('Crime 1')
        acao('Retirar crime 1')
        expect(ab).to_contain_text('Crime 2 de A → crime 1 de B')
        expect(ab).to_contain_text('Crime 1 de A retirado')
        acao('Duplicar')
        expect(ab).to_contain_text('Crime 2 incluído em B')
        acao('Restaurar A')
        expect(ab).to_contain_text('Crime 2 · Três fases mantidas')
        for largura in (320, 375, 1440):
            page.set_viewport_size({'width': largura, 'height': 920})
            self.assertEqual(page.locator('.dose-resumo .btn').evaluate_all('bs => new Set(bs.map(b => b.offsetTop)).size'), 1)
            self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura)
            for faixa in page.locator('.dose-grupo:has(> .btn):not(:has(label))').all():
                self.assertEqual(faixa.locator('.btn').evaluate_all('bs => new Set(bs.map(b => b.offsetTop)).size'), 1)

    def test_dosimetria_celular(self):
        page = self.abrir('penal-concurso', 375)
        page.set_default_timeout(3500)
        page.emulate_media(reduced_motion='reduce')
        page.get_by_text('Dosar cada crime').click()
        page.get_by_text('Simulação livre', exact=True).click()
        page.get_by_label('Culpabilidade', exact=True).check()
        page.get_by_label('Motivos', exact=True).check()
        expect(page.locator('.dose-resumo')).to_contain_text('3 anos, 6 meses')
        page.get_by_label('Critério ilustrativo').select_option('livre')
        page.get_by_label('Acréscimo total (meses)', exact=True).fill('6')
        expect(page.locator('.dose-resumo')).to_contain_text('2 anos, 6 meses')
        page.get_by_text('+ Crime', exact=True).click()
        expect(page.locator('.dose-resumo')).to_contain_text('4 anos, 6 meses')
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)
        page.get_by_text('Ver memória ↓').click()
        page.locator('.dose-saida .chip').first.click()
        expect(page.locator('.dw-close')).to_be_visible()

    def test_dose_historico_prescricao(self):
        page = self.abrir('penal-dosimetria', 375)
        page.emulate_media(reduced_motion='reduce')
        page.set_default_timeout(4000)
        page.get_by_text('Duas condenações', exact=True).click()
        expect(page.locator('.dose-resumo')).to_contain_text('2 anos, 9 meses')
        expect(page.locator('.dose-saida')).to_contain_text('Compensação integral')
        expect(page.locator('#dose-prazos')).to_contain_text('Sem prazo superado')
        page.get_by_label('Data de referência', exact=True).fill('2035-04-10')
        expect(page.locator('#dose-prazos')).to_contain_text('Prazo superado')
        expect(page.locator('#dose-auditoria')).to_contain_text('extinção da punibilidade')
        page.get_by_text('Remover registro 2').click()
        expect(page.locator('.dose-resumo')).to_contain_text('2 anos, 3 meses, 15 d')
        page.get_by_text('Adicionar suspensão', exact=True).click()
        page.get_by_label('Início da suspensão 1').fill('2027-04-01')
        page.get_by_label('Retomada 1').fill('2029-04-01')
        expect(page.locator('#dose-prazos')).to_contain_text('731 dias suspensos')
        expect(page.locator('#dose-prazos')).to_contain_text('Sem prazo superado')
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    def test_dose_multiplas_multa(self):
        page = self.abrir('penal-dosimetria', 1440)
        page.set_default_timeout(4000)
        page.emulate_media(reduced_motion='reduce')
        page.get_by_text('Simulação livre', exact=True).click()
        page.get_by_label('Mínimo (meses)').fill('72')
        for _ in range(2):
            page.get_by_text('Adicionar causa', exact=True).click()
        page.get_by_label('Fração 2', exact=True).select_option('1/2')
        expect(page.locator('.dose-resumo')).to_contain_text('12 anos')
        page.get_by_label('Limitar aumentos da Parte Especial').check()
        expect(page.locator('.dose-resumo')).to_contain_text('9 anos')
        page.get_by_label('Aplicar multa neste crime').check()
        page.get_by_label('Salário mínimo ao tempo do fato (R$)').fill('1500')
        expect(page.locator('.dose-saida')).to_contain_text('500,00')
        page.get_by_label('Detração em dias já reconhecidos').fill('360')
        expect(page.locator('#dose-efeito')).to_contain_text('Semiaberto')
        expect(page.locator('.dose-resumo')).to_contain_text('9 anos')
        page.get_by_label('Ir para seção').select_option('dose-auditoria')
        expect(page.locator('#dose-auditoria')).to_be_in_viewport()

    def test_dose_auditoria_e_confissao(self):
        page = self.abrir('penal-dosimetria', 375)
        page.set_default_timeout(4000)
        page.emulate_media(reduced_motion='reduce')
        page.get_by_text('Revisar os oito vetores do art. 59').click()
        page.get_by_label('Suporte · Consequências', exact=True).select_option('repetido')
        expect(page.locator('#dose-auditoria')).to_contain_text('Dupla valoração')
        page.get_by_label('Data do fato', exact=True).fill('2026-01-01')
        page.get_by_label('Modalidade da confissão').select_option('qualificada')
        page.get_by_label('O fato confessado tem pena menor').check()
        expect(page.locator('.dose-saida')).to_contain_text('1/12')
        page.get_by_label('Houve retratação').check()
        expect(page.locator('.dose-saida')).to_contain_text('Retratação sem contribuição')
        page.get_by_label('A confissão serviu').check()
        page.get_by_text('Art. 62 · Concurso de pessoas').click()
        page.get_by_label('Promoção ou organização').check()
        expect(page.locator('#dose-auditoria')).to_contain_text('Ponderação pendente')
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    def test_dose_continuidade_especifica(self):
        page = self.abrir('penal-dosimetria', 375)
        page.emulate_media(reduced_motion='reduce')
        page.set_default_timeout(4000)
        page.get_by_text('Simulação livre', exact=True).click()
        page.get_by_label('Violência ou grave ameaça à pessoa', exact=True).check()
        page.get_by_text('Duplicar', exact=True).click()
        page.get_by_label('Espécie de concurso').select_option('especifico')
        expect(page.locator('.dose-resumo')).to_contain_text('exige vítimas distintas')
        page.get_by_label('Vítimas distintas', exact=True).check()
        page.get_by_label('Acréscimo motivado sobre a maior pena').select_option('120')
        expect(page.locator('#dose-conj')).to_contain_text('4 anos')
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)
