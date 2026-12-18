"""Contraste entre lei e aplicação no site compilado, em Chromium com rede bloqueada.

Piloto da C4: as divergências aprovadas em Inventário (I-1 testamento, I-2 incapaz) e em Sucessão legítima
(S-1 companheiro, S-2 maior de 70) aparecem no resultado, nas demais visões, na lei seca e na ficha da norma.
Expansão da C5: Sucessão em geral (G-1 ato infracional) e Sucessão testamentária (T-1 testemunhas).
O teste confere comportamento programado: sinal discreto, painel recolhido, filtro de fundamentos, faixa,
matriz, árvore, retorno ao laboratório, teclado e 375 px. Não valida a classificação jurídica, que segue
pendente de conferência editorial (governança).
Gere o site antes com npm run build.
"""

from playwright.sync_api import expect

from site_local import SiteLocal

INV, SUC, GER, TEST = 'civil.inventario', 'civil.sucessoes', 'civil.sucessaogeral', 'civil.testamentaria'
CENARIO = "([id, s]) => window.LUME.ui.storeFor(window.LUME.registry.get(id)).setMany(s)"
TESTAMENTO = {'consenso': True, 'advogado': True, 'testamento': 'sim', 'autorizacao': True, 'incapaz': False}
INCAPAZ = {'consenso': True, 'advogado': True, 'testamento': 'nao', 'incapaz': True, 'parteIdeal': True, 'mpFavor': True}
COMPANHEIRO = {'vinculo': 'companheiro', 'filhos': 0, 'irmaosG': 1}
INFRACIONAL = {'indigno': True, 'causa': 'homicidio', 'infracional': True}
TESTEMUNHAS = {'forma': 'particular', 'testemunhas': 2, 'herdeiros': 'desc', 'pct': 40}
MAIOR70 = {'vinculo': 'casado', 'regime': 'separacao_obrigatoria', 'causaObrig': 'maior70', 'afastadaVontade': True, 'filhos': 2}
# Situação sem caso real no piloto: troca, só na memória da página, a situação de I-1 para conferir o texto da integração.
INTEGRACAO = """() => {
  const L = window.LUME, mod = L.registry.get('civil.inventario');
  mod.divergencias.find(d => d.id === 'inv-testamento-escritura').situacao = 'integracao';
  delete L.ui.stores[mod.id];
}"""


class ContrasteUI(SiteLocal):
    def abrir(self, largura, modulo=INV, antes=None):
        page = self.pagina(largura)
        if antes:
            page.evaluate(antes)
        page.evaluate('r => { location.hash = "#" + r; }', modulo.replace('.', '-'))
        expect(page.locator('.results .kpi').first).to_be_visible()
        return page

    def test_usos_das_fontes(self):
        page = self.abrir(375)
        page.evaluate("LUME.ui.openNorma('cc151')")
        uso = page.locator('.dw-labs li')
        self.assertEqual(uso.count(), 1, 'CC 151 fundamenta o exercício do guindaste')
        expect(uso).to_contain_text('Exercício')
        expect(uso.locator('a')).to_have_attribute('href', '#civil-invalidade')
        expect(page.locator('.dw-casos a')).to_have_text('O guindaste de Elisa')
        uso.locator('a').press('Enter')
        expect(page.locator('.mod-head h1')).to_have_text('Invalidade do negócio jurídico')
        for largura in (375, 1280):
            page.set_viewport_size({'width': largura, 'height': 900})
            page.evaluate("LUME.ui.openNorma('cc178')")
            expect(uso).to_have_count(2)
            expect(uso.filter(has_text='Invalidade')).to_contain_text('Regra e exercício')
            expect(uso.filter(has_text='Prescrição e decadência')).to_contain_text('Regra')
            self.assertTrue(page.locator('.dw-body').evaluate('el => el.scrollWidth <= el.clientWidth'))
            page.keyboard.press('Escape')

    def test_ficha_destinos_e_teclado(self):
        for largura in (320, 375, 1440):
            page = self.abrir(largura)
            origem = page.locator('.msgs .chip').first
            origem.press('Enter')
            expect(page.locator('.dw-close')).to_be_focused()
            page.keyboard.press('Escape')
            expect(origem).to_be_focused()
            usos = page.locator('.dw-uses')
            page.evaluate("LUME.ui.openNorma('stf-t809')")
            expect(usos.locator('a')).to_have_attribute('href', '#civil-sucessoes')
            expect(usos.locator('.muted')).to_have_text('Regra · Contraste na aplicação · Evolução normativa')
            expect(page.locator('.dw-ct')).to_contain_text('Como aplicação')
            page.evaluate("LUME.ui.openNorma('cc1916-1806')")
            expect(usos.locator('.muted').first).to_have_text('Evolução normativa')
            page.evaluate("LUME.ui.openNorma('cc132')")
            resumo = usos.locator('.dw-labs summary')
            expect(resumo).to_have_text('Laboratórios (5)')
            links = usos.locator('.dw-labs a')
            expect(links.first).not_to_be_visible()
            resumo.press('Space')
            expect(links).to_have_count(5)
            page.keyboard.press('Tab')
            expect(links.first).to_be_focused()
            self.assertTrue(page.locator('.dw-body').evaluate('el => el.scrollWidth <= el.clientWidth'))
            resumo.press('Enter')
            expect(links.first).not_to_be_visible()
            expect(usos.locator('.dw-casos a')).to_be_visible()
            page.evaluate("LUME.ui.openNorma('cf5-xxx')")
            expect(usos).to_have_count(0)

    def test_ficha_entre_areas(self):
        page = self.abrir(375, 'penal.prescricao')
        page.evaluate("LUME.ui.openNorma('cp109')")
        links = page.locator('.dw-labs a')
        expect(links).to_have_count(2)
        expect(links.first).to_have_attribute('href', '#penal-prescricao')
        expect(links.last).to_have_attribute('href', '#ca-pad')
        links.last.press('Enter')
        expect(page.locator('.mod-head h1')).to_contain_text('disciplinar')
        page.go_back()
        expect(page.locator('.mod-head h1')).to_be_focused()
        page.evaluate("LUME.ui.openNorma('cp109')")
        expect(links).to_have_count(2)

    def cenario(self, page, modulo, estado):
        page.evaluate(CENARIO, [modulo, estado])

    def conferir_leituras_ca(self, page, resultado, lei, aplicacao, pergunta, largura):
        painel = page.locator(f'details[data-ct="{resultado}"]')
        painel.locator('summary').press('Enter')
        expect(painel.locator('.ct-lei')).to_contain_text(lei)
        expect(painel.locator('.ct-apl')).to_contain_text(aplicacao)
        expect(painel.locator('.ct-why .tag.st')).to_have_count(0)  # selos só no modo editor
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura)
        page.get_by_role('tab', name='Recordação ativa').press('Enter')
        par = page.locator('.rq-par')
        expect(par).to_have_count(1)
        for sufixo in ('-lei', ''):
            expect(par.locator(f'[data-q="q-{pergunta}{sufixo}"]')).to_be_visible()
        page.get_by_role('tab', name='Laboratório').press('Enter')

    def test_controle_contrastes(self):
        for largura in (375, 1280):
            with self.subTest(largura=largura):
                page = self.abrir(largura, 'ca.controle')
                page.get_by_label('Quem propõe').select_option('confederacao')
                expect(page.locator('details.contraste')).to_have_count(0)
                page.get_by_role('radio', name='Ausência comprovada de vínculo').press('Space')
                self.conferir_leituras_ca(page, 'situ', 'Legitimada pelo rol', 'falta de pertinência', 'pert', largura)
                page.get_by_label('Quem propõe').select_option('universal')
                page.get_by_role('radio', name='Anterior à Constituição').press('Space')
                expect(page.locator('[data-res=acao] .kv')).to_contain_text('ADPF')
                self.conferir_leituras_ca(page, 'adi', 'Sim', 'Não', 'ant', largura)
                page.get_by_role('radio', name='Revogado depois').press('Space')
                expect(page.locator('details.contraste')).to_have_count(0)
                page.get_by_role('radio', name='Revogação integral de lei permanente').press('Space')
                expect(page.locator('details.contraste')).to_have_count(0)
                page.get_by_label('Quem propõe').select_option('pgr')
                expect(page.locator('details.contraste')).to_have_count(0)
                page.get_by_role('radio', name='Lei ou ato normativo estadual').press('Space')
                self.conferir_leituras_ca(page, 'situ', 'não resolve expressamente', 'Ação prejudicada', 'prej', largura)
                page.get_by_label('Quem propõe').select_option('universal')
                expect(page.locator('details.contraste')).to_have_count(0)

    def test_controle_via_e_admissibilidade(self):
        complemento = 'Consulte a situação para verificar a legitimidade, os requisitos da ação e a permanência do objeto.'
        for largura in (375, 1280):
            page = self.abrir(largura, 'ca.controle')
            padrao = {'via': 'concentrada', 'ato': 'lei_federal', 'parametro': 'cf', 'pretensao': 'declarar',
                      'legitimado': 'universal', 'momento': 'vigente'}
            for ajuste, via in [
                ({}, 'ADI'),
                ({'legitimado': 'confederacao', 'pertinencia': 'ausente'}, 'ADI'),
                ({'ato': 'lei_estadual', 'legitimado': 'pgr', 'momento': 'revogada', 'revogacao': 'integral'}, 'ADI'),
                ({'pretensao': 'confirmar'}, 'ADC'),
                ({'momento': 'anterior_cf88'}, 'ADPF'),
                ({'ato': 'lei_estadual', 'parametro': 'ce'}, 'REP'),
                ({'ato': 'lei_estadual', 'parametro': 'ce', 'momento': 'anterior_cf88'}, 'LOCAL'),
                ({'via': 'difusa', 'orgao': 'stf'}, 'INC'),
            ]:
                with self.subTest(largura=largura, ajuste=ajuste):
                    self.cenario(page, 'ca.controle', {**padrao, **ajuste})
                    acao = page.locator('[data-res=acao] .kv').inner_text()
                    tribunal = page.locator('[data-res=competencia] .kv').inner_text()
                    page.get_by_role('tab', name='Recordação ativa').press('Enter')
                    questao = page.locator('[data-q="q-acao"]')
                    expect(questao.locator('legend')).to_have_text('Qual é a ação ou via em análise neste cenário?')
                    questao.locator(f'input[value="{via}"]').press('Space')
                    retorno = questao.locator('.rq-fb')
                    expect(retorno).to_contain_text(f'Correto. {acao}. Competência: {tribunal}.')
                    if via in ('ADI', 'ADC', 'ADPF'):
                        expect(retorno).to_contain_text(complemento)
                    else:
                        expect(retorno).not_to_contain_text(complemento)
                    self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura)
                    page.get_by_role('tab', name='Laboratório').press('Enter')

    def test_controle_fichas_do_stf(self):
        page = self.abrir(375, 'ca.controle')
        for ficha, registro, apoio in [('stf-pertinencia', 'sjur559687', '7.898/RJ'),
                                       ('stf-recepcao', 'sjur473118', '1.029/RJ'),
                                       ('stf-perda-objeto', 'sjur437420', '6.396 AgR-segundo/DF')]:
            with self.subTest(ficha=ficha):
                page.evaluate('id => LUME.ui.openNorma(id)', ficha)
                fonte = page.locator('.drawer .dw-src')
                expect(fonte.locator('a')).to_have_attribute('href', f'https://jurisprudencia.stf.jus.br/pages/search/{registro}/false')
                expect(fonte).to_contain_text('18/12/2026')
                expect(page.locator('.drawer')).to_contain_text(apoio)
                expect(page.locator('.drawer')).not_to_contain_text('HTTP 403')
                self.assertTrue(page.locator('.dw-body').evaluate('el => el.scrollWidth <= el.clientWidth'))
                page.keyboard.press('Escape')

    def test_pad_contrastes(self):
        for largura in (375, 1280):
            with self.subTest(largura=largura):
                page = self.abrir(largura, 'ca.pad')
                self.cenario(page, 'ca.pad', {'penalidade': 'advertencia', 'dataCiencia': '2025-01-10',
                                             'dataInstauracao': '2025-02-12', 'referencia': '2025-07-02'})
                expect(page.locator('details.contraste')).to_have_count(0)
                page.get_by_label('Data de referência (hoje)').fill('2025-07-03')
                expect(page.locator('[data-res=situ] .kv')).to_have_text('Em curso')
                expect(page.locator('details[data-ct="situ"]')).to_have_count(1)
                page.get_by_label('Data de referência (hoje)').fill('2025-12-30')
                self.conferir_leituras_ca(page, 'situ', 'Prazo interrompido', 'Prescrita', 'interrupcao', largura)
                self.cenario(page, 'ca.pad', {'instaurado': False, 'dataCiencia': '2025-12-10', 'referencia': '2026-04-10'})
                page.get_by_role('switch', name='A chefia sem competência').press('Space')
                expect(page.locator('.results .invalid-box')).to_contain_text('Informe a data')
                data = page.get_by_label('Ciência da chefia sem competência')
                data.fill('2025-12-10')
                expect(page.locator('details.contraste')).to_have_count(0)
                data.fill('2025-06-10')
                expect(page.locator('[data-res=limite] .kv')).to_have_text('08/06/2026')
                self.conferir_leituras_ca(page, 'inicio', 'não identifica', '10/12/2025', 'ciencia', largura)

    def test_pad_explicacao_da_prescricao(self):
        sem_retomada = ('A decisão final ocorreu durante a interrupção, até o 140º dia. '
                        'O prazo não voltou a correr. Por isso, não há novo vencimento a calcular.')
        retomado = 'Vencimento nominal: 29/12/2025. Prazo: 180 dias.'
        inicial = 'Vencimento nominal: 09/07/2025. Prazo: 180 dias.'
        base = {'penalidade': 'advertencia', 'dataCiencia': '2025-01-10', 'instaurado': True,
                'dataInstauracao': '2025-02-12', 'referencia': '2025-12-30', 'decidido': True}
        for largura in (375, 1280):
            page = self.abrir(largura, 'ca.pad')
            page.get_by_role('tab', name='Recordação ativa').press('Enter')
            for ajuste, resposta, texto in [
                ({'dataDecisao': '2025-07-01'}, 'nao', sem_retomada),
                ({'dataDecisao': '2025-07-02'}, 'nao', sem_retomada),
                ({'dataDecisao': '2025-07-03'}, 'nao', retomado),
                ({'dataDecisao': '2025-12-29'}, 'nao', retomado),
                ({'dataDecisao': '2025-12-30'}, 'sim', retomado),
                ({'dataDecisao': '2025-07-02', 'referencia': '2025-07-01'}, 'nao', retomado),
                ({'decidido': False}, 'sim', retomado),
                ({'dataInstauracao': '2025-07-10', 'dataDecisao': '2025-07-11'}, 'sim', inicial),
                ({'instaurado': False}, 'sim', inicial),
            ]:
                with self.subTest(largura=largura, ajuste=ajuste):
                    self.cenario(page, 'ca.pad', {**base, **ajuste})
                    questao = page.locator('[data-q="q-sit"]')
                    questao.locator(f'input[value="{resposta}"]').press('Space')
                    retorno = questao.locator('.rq-fb')
                    expect(retorno).to_contain_text('Correto. ' + texto)
                    expect(retorno).not_to_contain_text('Vencimento nominal: —')
                    prazo = page.locator('[data-q="q-140"]')
                    if texto == inicial:
                        expect(prazo).to_have_count(0)
                    else:
                        prazo.locator('input[value="140"]').press('Space')
                        expect(prazo.locator('.rq-fb')).to_contain_text('Correto. Após os 140 dias')
                    self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura)

    def test_lei_seca_controle_pad(self):
        for modulo, artigo, total in [('ca.controle', 'cf:102', 2), ('ca.pad', 'l8112:142', 2)]:
            with self.subTest(modulo=modulo):
                page = self.abrir(375, modulo)
                page.get_by_role('button', name='Lei seca do instituto').press('Enter')
                quadro = page.locator(f'.drawer article.lit[data-k="{artigo}"] details.ct-lit')
                quadro.locator('summary').press('Enter')
                expect(quadro.locator('.ct-item')).to_have_count(total)
                expect(quadro.locator('.tag.st')).to_have_count(0)  # selos só no modo editor
                self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    def test_revisao_da_preventiva(self):
        page = self.abrir(375, 'pp.cautelares')
        prazo = page.locator('.results [data-res="rev"]')
        expect(prazo).not_to_be_visible()
        page.get_by_role('radio', name='Manutenção de preventiva já decretada').press('Space')
        self.cenario(page, 'pp.cautelares', {'diasSemRevisao': 90})
        expect(prazo).to_contain_text('Vence hoje')
        self.cenario(page, 'pp.cautelares', {'diasSemRevisao': 91, 'indicios': False})
        expect(prazo).to_contain_text('Em atraso')
        page.get_by_role('radio', name='Decretação inicial').press('Space')
        expect(prazo).not_to_be_visible()

    def test_contrastes_cautelares(self):
        for largura in (375, 1280):
            with self.subTest(largura=largura):
                page = self.abrir(largura, 'pp.cautelares')
                iniciativa = page.get_by_label('Quem provocou a decretação')
                iniciativa.select_option('deOficio')
                aviso = page.get_by_text('nenhum legitimado pediu medida cautelar')
                expect(aviso).to_be_visible()
                page.get_by_role('switch', name='Violência doméstica e familiar').press('Space')
                expect(page.locator('details.contraste')).to_have_count(0)
                page.get_by_role('switch', name='Aplica-se a Lei Maria da Penha').press('Space')
                painel = page.locator('details[data-ct="decisao"]')
                painel.locator('summary').press('Enter')
                expect(painel.locator('.ct-lei')).to_contain_text('leitura isolada, afastada pelo STJ')
                expect(aviso).to_be_visible()
                iniciativa.select_option('alternativas')
                expect(aviso).to_have_count(0)
                expect(page.get_by_role('radio', name='Leitura estrita · 5ª Turma, AgRg no HC 1.093.285/SP')).to_be_checked()
                expect(page.locator('details.contraste')).to_have_count(0)
                page.get_by_role('radio', name='Leitura ampla · 6ª Turma, AgRg no HC 1.116.419/DF').press('Space')
                expect(painel.locator('.ct-why')).to_have_count(1)
                expect(painel).to_contain_text('questão controvertida')
                expect(painel.locator('.ct-why')).to_contain_text('1.093.285/SP')
                expect(painel.locator('.ct-why')).to_contain_text('1.116.419/DF')
                expect(painel).not_to_contain_text('Lei Maria da Penha')
                expect(page.locator('[data-res=decisao] .kv')).to_have_text('Cabível')
                page.get_by_role('tab', name='Recordação ativa').press('Enter')
                for pergunta, resposta, julgado in [('q-pedido-lei', 'nao', '1.093.285/SP'), ('q-pedido', 'sim', '1.116.419/DF')]:
                    questao = page.locator(f'[data-q="{pergunta}"]')
                    questao.locator(f'input[value="{resposta}"]').press('Space')
                    expect(questao.locator('.rq-fb')).to_contain_text('Correto.')
                    expect(questao.locator('.rq-fb')).to_contain_text(julgado)
                self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura)
                page.get_by_role('tab', name='Laboratório').press('Enter')
                page.get_by_role('radio', name='Manutenção de preventiva já decretada').press('Space')
                expect(page.locator('details.contraste')).to_have_count(0)
                page.get_by_role('radio', name='Preventiva decorrente de condenação').press('Space')
                self.cenario(page, 'pp.cautelares', {'diasSemRevisao': 100})
                prazo = page.locator('details[data-ct="rev"]')
                prazo.locator('summary').press('Enter')
                expect(prazo.locator('.ct-lei')).to_contain_text('Em atraso')
                expect(prazo.locator('.ct-apl')).to_contain_text('Inaplicável')
                expect(page.locator('details.contraste')).to_have_count(1)
                self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura)

    def test_cenario_padrao_nao_mostra_sinal(self):
        page = self.abrir(1280)
        expect(page.locator('.kpi[data-res="via"] .kv')).to_contain_text('Escritura')
        expect(page.locator('details.contraste')).to_have_count(0)
        page.get_by_role('tab', name='Escritura, arrolamentos e inventário').click()
        expect(page.locator('.tag.ct')).to_have_count(0)

    def test_pauliana_efeito_e_prazo_com_fundamentos_separados(self):
        for largura in (375, 1280):
            with self.subTest(largura=largura):
                page = self.abrir(largura, 'civil.invalidade')
                page.get_by_label('Vício do negócio').select_option('fraude')
                page.get_by_label('Data da celebração').fill('2023-03-10')
                page.get_by_role('radio', name='Doação de imóvel registrada').press('Space')
                page.get_by_label('Data do registro da doação na matrícula').fill('2023-04-12')
                page.get_by_label('Data de referência (hoje)').fill('2027-03-15')
                expect(page.locator('[data-res="situacao"] .kv')).to_contain_text('Ainda cabe')
                efeito = page.locator('details[data-ct="espTxt"]')
                prazo = page.locator('details[data-ct="last"]')
                efeito.locator('summary').press('Enter')
                prazo.locator('summary').press('Enter')
                expect(efeito.locator('.ct-lei')).to_contain_text('Anulabilidade')
                expect(efeito.locator('.ct-apl')).to_contain_text('Ineficácia relativa')
                expect(efeito.locator('.ct-why')).to_have_count(1)
                expect(prazo.locator('.ct-lei')).to_contain_text('10/03/2027')
                expect(prazo.locator('.ct-apl')).to_contain_text('12/04/2027')
                expect(prazo.locator('.ct-why')).to_have_count(1)
                self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura)
                self.recordacao(page)
                expect(page.locator('.rq-par')).to_have_count(2)
                for q, resposta in [('efeito-lei', 'acervo'), ('efeito', 'relativa'),
                                    ('marco-lei', 'celebracao'), ('marco', 'registro')]:
                    campo = page.locator(f'fieldset[data-q="q-{q}"]')
                    campo.locator(f'input[value="{resposta}"]').check()
                    expect(campo).to_have_class('rq right')

    def test_pauliana_sem_marco_seguro_e_lei_seca(self):
        page = self.abrir(375, 'civil.invalidade')
        self.cenario(page, 'civil.invalidade', {'defeito': 'fraude', 'casoFraude': 'revisao'})
        expect(page.locator('[data-res="last"]')).to_have_count(0)
        expect(page.locator('[data-res="situacao"] .kv')).to_contain_text('análise individual')
        page.get_by_role('button', name='Lei seca do instituto').click()
        for artigo in ('cc:171', 'cc:165', 'cpc:790', 'cc:178'):
            expect(page.locator(f'.drawer article.lit[data-k="{artigo}"] details.ct-lit')).to_have_count(1)

    def test_i1_sinal_painel_recolhido_e_teclado(self):
        page = self.abrir(1280)
        self.cenario(page, INV, TESTAMENTO)
        kpi = page.locator('.kpi[data-res="via"]')
        painel = kpi.locator('details.contraste')
        expect(painel).to_have_count(1)
        expect(painel).not_to_have_attribute('open', '')
        expect(kpi.locator('.kv')).to_contain_text('Escritura')
        resumo = painel.locator('summary')
        expect(resumo).to_contain_text('lei e aplicação divergem')
        resumo.focus()
        page.keyboard.press('Enter')
        expect(painel).to_have_attribute('open', '')
        self.assertEqual(painel.locator('.ct-q > strong').all_inner_texts(), ['O que a lei diz?', 'Como se aplica na prática?'])
        expect(painel.locator('.ct-lei')).to_contain_text('Via judicial obrigatória')
        expect(painel.locator('.ct-lei .chip')).to_contain_text('610')
        expect(painel.locator('.ct-apl')).to_contain_text('Escritura')
        expect(painel.locator('.ct-apl .chip').filter(has_text='1.808.767')).to_have_count(1)
        for numero in ('1.951.456', '2.460.192'):
            expect(painel.locator('.ct-apl .chip').filter(has_text=numero)).to_have_count(1)
        expect(painel.locator('.ct-apl .chip').filter(has_text='Resolução CNJ 35')).to_have_count(1)
        expect(painel.locator('.ct-why')).to_contain_text('a aplicação amplia a letra')
        expect(painel.locator('.ct-why .tag.st')).to_have_count(0)  # selos só no modo editor
        # resultado que só a letra mostra (inventariante do processo judicial) entra como linha sem valor
        solo = page.locator('dd.ct-solo')
        expect(solo).to_contain_text('não se aplica neste cenário')
        expect(solo.locator('details.contraste')).not_to_have_attribute('open', '')
        # dado irrelevante para a divergência: o painel continua aberto nesta visita
        self.cenario(page, INV, {'valorSM': 900})
        expect(kpi.locator('details.contraste')).to_have_attribute('open', '')
        kpi.locator('details.contraste summary').focus()
        page.keyboard.press('Enter')
        expect(kpi.locator('details.contraste')).not_to_have_attribute('open', '')
        # sem testamento, a divergência não dispara e o sinal some
        self.cenario(page, INV, {'testamento': 'nao'})
        expect(page.locator('details.contraste')).to_have_count(0)

    def test_inventario_ordem_e_pretericao_independentes(self):
        page = self.abrir(375)
        self.cenario(page, INV, {'consenso': False, 'ordem': 'fundada', 'ataque': 'preterido'})
        ordem = page.locator('details[data-ct="invent"]')
        expect(ordem.locator('.ct-lei')).to_contain_text('Nomeação impugnável')
        expect(ordem.locator('.ct-apl')).to_contain_text('2.082.386')
        expect(ordem.locator('.ct-why')).to_have_count(1)
        for alvo in ('ataque', 'ultAtaque'):
            painel = page.locator(f'details[data-ct="{alvo}"]')
            expect(painel.locator('.ct-lei')).to_contain_text('658')
            expect(painel.locator('.ct-apl')).to_contain_text('506')
            expect(painel.locator('.ct-why')).to_have_count(1)
        self.recordacao(page)
        expect(page.locator('.rq-par')).to_have_count(2)
        self.cenario(page, INV, {'ordem': 'sem', 'consenso': True})
        expect(page.locator('.rq-par')).to_have_count(0)

    def test_incapaz_fonte_administrativa(self):
        page = self.abrir(375)
        self.cenario(page, INV, dict(INCAPAZ, ordem='fundada'))
        painel = page.locator('details[data-ct="via"]')
        expect(painel.locator('.ct-apl strong')).to_have_text('Como se aplica na prática?')
        expect(painel.locator('.ct-why')).to_contain_text('exclusivamente de norma administrativa')
        expect(painel.locator('.ct-apl .chip')).to_have_count(1)
        self.recordacao(page)
        expect(page.locator('.rq-par')).to_have_count(1)
        expect(page.locator('[data-q="q-ordem-lei"]')).to_have_count(0)

    def test_filtro_de_fundamentos_leva_ao_contraste(self):
        page = self.abrir(1280)
        self.cenario(page, INV, TESTAMENTO)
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
        self.cenario(page, INV, TESTAMENTO)
        page.get_by_role('tab', name='Escritura, arrolamentos e inventário').click()
        expect(page.locator('.strip .tag.ct')).to_contain_text('lei e aplicação divergem')
        expect(page.locator('.strip .tag.ct .sr')).to_contain_text('Via judicial obrigatória')
        cab = page.locator('table.cmp thead th')
        expect(cab.filter(has_text='Escritura pública')).to_contain_text('só na aplicação')
        expect(cab.filter(has_text='Arrolamento sumário')).to_contain_text('pela letra da lei')
        expect(cab.filter(has_text='Inventário comum').locator('.tag.ct')).to_have_count(0)
        page.get_by_role('tab', name='Árvore da via extrajudicial').click()
        expect(page.locator('.gnode.ct-aplicacao[data-id="e-escr"]')).to_have_count(1)
        expect(page.locator('.gnode.ct-lei[data-id="e-test"]')).to_have_count(1)
        expect(page.locator('.gnode.ct[data-id="n0"]')).to_have_count(0)
        self.assertIn('só na aplicação', page.locator('.gnode[data-id="e-escr"]').get_attribute('aria-label'))
        expect(page.locator('.scenario-result details.contraste').first).not_to_have_attribute('open', '')

    def test_i2_controvertida_nomeia_a_resolucao(self):
        page = self.abrir(1280)
        self.cenario(page, INV, INCAPAZ)
        painel = page.locator('.kpi[data-res="via"] details.contraste')
        painel.locator('summary').click()
        expect(painel.locator('.ct-apl')).to_contain_text('Há interpretações divergentes')
        expect(painel.locator('.ct-apl .chip')).to_contain_text('Resolução CNJ 35')
        expect(painel.locator('.ct-lei .chip').filter(has_text='2.016')).to_have_count(1)
        expect(painel.locator('.ct-why')).to_contain_text('norma administrativa')
        expect(painel.locator('.ct-lei s')).to_have_count(0)

    def test_s1_inconstitucional_risca_a_letra(self):
        page = self.abrir(1280, SUC)
        self.cenario(page, SUC, COMPANHEIRO)
        kpi = page.locator('.kpi[data-res="classeTxt"]')
        expect(kpi.locator('.kv')).to_contain_text('3ª classe')
        painel = kpi.locator('details.contraste')
        painel.locator('summary').click()
        expect(painel.locator('.ct-lei s')).to_contain_text('art. 1.790, III')
        expect(painel.locator('.ct-lei')).to_contain_text('Não se aplica')
        expect(painel.locator('.ct-apl .chip').filter(has_text='Tema 809')).to_have_count(1)
        expect(page.locator('.kpi[data-res="concorreTxt"] details.contraste')).to_have_count(1)

    def test_s2_interpretacao_conforme(self):
        page = self.abrir(1280, SUC)
        self.cenario(page, SUC, MAIOR70)
        painel = page.locator('.kpi[data-res="concorreTxt"] details.contraste')
        painel.locator('summary').click()
        expect(painel.locator('.ct-lei')).to_contain_text('Não concorre')
        expect(painel.locator('.ct-apl')).to_contain_text('Concorre')
        expect(painel.locator('.ct-apl .chip').filter(has_text='Tema 1.236')).to_have_count(1)
        expect(painel.locator('.ct-why')).to_contain_text('interpretação conforme')

        expect(painel.locator('.ct-why')).to_contain_text('efeitos prospectivos')

    def test_concurso_faixa_limite_e_recordacao(self):
        mod = 'penal.concurso'
        for largura in (375, 1280):
            page = self.abrir(largura, mod)
            pena = page.locator('details[data-ct="penaFinal"]')
            limite = page.locator('details[data-ct="sursis"]')
            expect(pena.locator('.ct-lei')).to_contain_text('5 anos, 10 meses a 7 anos, 6 meses')
            expect(pena.locator('.ct-apl')).to_contain_text('6 anos')
            expect(pena).not_to_contain_text('Súmula 243')
            expect(limite.locator('.ct-lei')).to_contain_text('critério de agregação não explicitado no art. 89')
            expect(limite.locator('.ct-apl')).to_contain_text('não')
            expect(limite).not_to_contain_text('Súmula 723')
            self.cenario(page, mod, {'nCrimes': 2, 'penaDemais': 6})
            expect(pena).to_have_count(0)
            self.cenario(page, mod, {'especie': 'continuado', 'nCrimes': 7, 'penaMinima': 10})
            expect(pena.locator('.ct-lei')).to_contain_text('5 anos, 10 meses a 8 anos, 4 meses')
            expect(pena.locator('.ct-apl')).to_contain_text('8 anos, 4 meses')
            expect(limite.locator('.ct-apl')).to_contain_text('sim')
            self.recordacao(page)
            par = page.locator('.rq-par').filter(has=page.locator('[data-q="q-cont"]'))
            par.get_by_label('Uma faixa de penas possíveis').first.check()
            par.get_by_label('Um valor determinado').last.check()
            expect(par.locator('.rq.right')).to_have_count(2)
            self.confirmar_exclusao(page, 'Excluir histórico desta questão', cancelar=True)
            expect(par.locator('.rq.right')).to_have_count(2)
            self.confirmar_exclusao(page, 'Excluir histórico desta questão')
            expect(par.locator('.rq.right')).to_have_count(1)
            self.cenario(page, mod, {'especifico': True, 'penaMinima': 13})
            expect(page.locator('.rq-par')).to_have_count(0)
            page.get_by_role('button', name='Lei seca do instituto').click()
            for artigo in ('cp:69', 'cp:70', 'cp:71', 'l9099:89'):
                expect(page.locator(f'.drawer article.lit[data-k="{artigo}"]')).to_have_count(1)

    def test_pc_contrastes_e_recordacao(self):
        for largura in (375, 1280):
            mod = 'pc.recursos'
            page = self.abrir(largura, mod)
            self.cenario(page, mod, {'decisao': 'int_fora_rol', 'inutilidade': True, 'dataIntimacao': '2026-06-15'})
            painel = page.locator('details[data-ct="recursoTxt"]')
            expect(painel.locator('.ct-lei')).to_contain_text('contrarrazões')
            expect(painel.locator('.ct-apl')).to_contain_text('Agravo de instrumento')
            expect(page.locator('details[data-ct="fim"] .ct-apl')).to_contain_text('06/07/2026')
            self.recordacao(page)
            par = page.locator('.rq-par')
            par.get_by_label('Preliminar de apelação ou contrarrazões').first.check()
            par.get_by_label('Agravo de instrumento').last.check()
            expect(par.locator('.rq.right')).to_have_count(2)
            self.confirmar_exclusao(page, 'Excluir histórico desta questão', cancelar=True)
            expect(par.locator('.rq.right')).to_have_count(2)
            self.confirmar_exclusao(page, 'Excluir histórico desta questão')
            expect(par.locator('.rq.right')).to_have_count(1)
            self.cenario(page, mod, {'decisao': 'int_fora_rol', 'inutilidade': True,
                                      'marco988': 'historico', 'dataProlacao': '2018-12-19'})
            expect(par).to_have_count(0)
            mod = 'pc.tutelas'
            page = self.abrir(largura, mod)
            self.cenario(page, mod, {'reacao': 'contestacao', 'corrente': 'a'})
            painel = page.locator('details[data-ct="estab"]')
            expect(painel.locator('.ct-lei')).to_contain_text('Estabiliza')
            expect(painel.locator('.ct-apl')).to_contain_text('Não estabiliza')
            self.recordacao(page)
            par = page.locator('.rq-par')
            par.get_by_label('Sim', exact=True).first.check()
            par.get_by_label('Não', exact=True).last.check()
            expect(par.locator('.rq.right')).to_have_count(2)
            self.cenario(page, mod, {'reacao': 'contestacao', 'corrente': 'b'})
            expect(par).to_have_count(0)
            expect(painel).to_have_count(0)

    def test_pc_lei_seca(self):
        for mod, artigos in [('pc.recursos', (995, 1003, 1009, 1015)), ('pc.tutelas', (297, 301, 303, 304)),
                             ('civil.prescricao', (240, 312))]:
            page = self.abrir(375, mod)
            page.get_by_role('button', name='Lei seca do instituto').click()
            for art in artigos:
                expect(page.locator(f'.drawer article.lit[data-k="cpc:{art}"]')).to_have_count(1)

    def test_pciv_contratual_prazo_linha_do_tempo_e_recordacao(self):
        mod = 'civil.prescricao'
        page = self.abrir(375, mod)
        self.cenario(page, mod, {'pretensao': 'contratual', 'dataInicio': '2022-03-10', 'referencia': '2026-12-12'})
        for alvo, ampla, aplicada in [('prazo', '3 anos', '10 anos'), ('situ', 'Consumada', 'Em curso'),
                                       ('limite', '10/03/2025', '10/03/2032')]:
            painel = page.locator(f'details[data-ct="{alvo}"]')
            expect(painel.locator('.ct-lei')).to_contain_text('leitura ampla do texto, afastada pelo STJ')
            expect(painel.locator('.ct-lei')).to_contain_text(ampla)
            expect(painel.locator('.ct-apl')).to_contain_text(aplicada)
            expect(painel.locator('.ct-why')).to_contain_text('salvo prazo específico')
        page.get_by_role('tab', name='Linha do tempo').click()
        expect(page.locator('.tl-table')).to_contain_text('10/03/2032')
        expect(page.locator('.strip .tag.ct')).to_contain_text('10/03/2025')
        self.recordacao(page)
        par = page.locator('.rq-par')
        par.get_by_label('Três anos').first.check()
        par.get_by_label('Dez anos').last.check()
        expect(par.locator('.rq.right')).to_have_count(2)
        self.confirmar_exclusao(page, 'Excluir histórico desta questão', cancelar=True)
        expect(par.locator('.rq.right')).to_have_count(2)
        self.confirmar_exclusao(page, 'Excluir histórico desta questão')
        expect(par.locator('.rq.right')).to_have_count(1)
        for pretensao in ('divida', 'extracontratual', 'geral'):
            self.cenario(page, mod, {'pretensao': pretensao})
            expect(par).to_have_count(0)

    def test_pciv_lei_seca(self):
        page = self.abrir(375, 'civil.prescricao')
        page.get_by_role('button', name='Lei seca do instituto').click()
        artigo = page.locator('.drawer article.lit[data-k="cc:206-3"]')
        expect(artigo).to_contain_text('a pretensão de reparação civil')
        expect(artigo.locator('details.ct-lit')).to_contain_text('1.281.594')

    def test_s3_base_parcial(self):
        page = self.abrir(375, SUC)
        painel = page.locator('details[data-ct="conjShare"]')
        expect(painel.locator('.ct-lei')).to_contain_text('A lei não resolve expressamente')
        expect(painel.locator('.ct-apl')).to_contain_text('1.368.123')
        self.cenario(page, SUC, {'pctPart': 0})
        expect(painel).to_have_count(0)
        self.cenario(page, SUC, {'pctPart': 50, 'vinculo': 'companheiro'})
        expect(painel).to_have_count(0)
        expect(page.locator('details[data-ct="concorreTxt"] .ct-why')).to_contain_text('trânsito em julgado')

    def test_g1_ato_infracional_mantem_o_rol_taxativo(self):
        page = self.abrir(1280, GER)
        self.cenario(page, GER, INFRACIONAL)
        kpi = page.locator('.kpi[data-res="indig"]')
        expect(kpi.locator('.kv')).to_contain_text('Excluído')
        painel = kpi.locator('details.contraste')
        painel.locator('summary').click()
        expect(painel.locator('.ct-lei')).to_contain_text('não está no rol legal')
        expect(painel.locator('.ct-apl .chip').filter(has_text='1.943.848')).to_have_count(1)
        expect(painel.locator('.ct-apl .chip').filter(has_text='1.938.984')).to_have_count(1)
        expect(painel.locator('.ct-why')).to_contain_text('sem abandonar a taxatividade do rol')
        expect(painel.locator('.ct-why')).to_contain_text('controvérsia doutrinária')
        expect(painel.locator('.ct-why')).to_contain_text('a aplicação amplia a letra')
        self.cenario(page, GER, {'infracional': False})
        expect(page.locator('details.contraste')).to_have_count(0)

    def test_t1_testemunhas_abaixo_do_minimo(self):
        page = self.abrir(1280, TEST)
        self.cenario(page, TEST, TESTEMUNHAS)
        painel = page.locator('.kpi[data-res="validade"] details.contraste')
        painel.locator('summary').click()
        expect(painel.locator('.ct-lei')).to_contain_text('Nulo: forma não observada')
        expect(painel.locator('.ct-apl')).to_contain_text('Vício formal')
        expect(painel.locator('.ct-apl .chip').filter(has_text='1.583.314')).to_have_count(1)
        expect(painel.locator('.ct-why')).to_contain_text('ao público e ao cerrado')
        expect(page.locator('.kpi[data-res="disposicoes"] details.contraste')).to_have_count(1)
        self.cenario(page, TEST, {'testemunhas': 3})
        expect(page.locator('details.contraste')).to_have_count(0)

    def test_integracao_diz_que_a_lei_nao_resolve(self):
        page = self.abrir(1280, antes=INTEGRACAO)
        self.cenario(page, INV, TESTAMENTO)
        painel = page.locator('.kpi[data-res="via"] details.contraste')
        painel.locator('summary').click()
        expect(painel.locator('.ct-lei')).to_contain_text('A lei não resolve expressamente')

    def test_tela_estreita(self):
        page = self.abrir(375)
        self.cenario(page, INV, TESTAMENTO)
        painel = page.locator('.kpi[data-res="via"] details.contraste')
        painel.locator('summary').click()
        expect(painel.locator('.ct-body')).to_be_visible()
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)
        caixa = painel.bounding_box()
        self.assertLessEqual(caixa['x'] + caixa['width'], 375)

    def test_lei_seca_do_inventario_e_retorno_ao_laboratorio(self):
        page = self.abrir(1280)
        page.get_by_role('button', name='Lei seca do instituto').click()
        art = page.locator('.drawer article.lit[data-k="cpc:610"]')
        expect(art).to_be_visible()
        quadro = art.locator('details.ct-lit')
        expect(quadro).not_to_have_attribute('open', '')
        resumo = quadro.locator('summary')
        expect(resumo).to_contain_text('Como se aplica na prática?')
        expect(resumo).to_contain_text('a aplicação amplia a letra')
        expect(resumo).to_contain_text('questão controvertida')
        resumo.focus()
        page.keyboard.press('Enter')
        expect(quadro).to_have_attribute('open', '')
        expect(quadro.locator('.ct-item')).to_have_count(2)
        expect(quadro.locator('.chip').filter(has_text='1.808.767')).to_have_count(1)
        expect(quadro.locator('.tag.st')).to_have_count(0)  # selos só no modo editor
        expect(art.locator('.lit-i')).to_have_count(0)
        chips = quadro.locator('.chip').all_inner_texts()
        self.assertEqual(len(chips), len(set(chips)))
        expect(page.locator('.drawer article.lit[data-k="cc:2016"] details.ct-lit')).to_have_count(1)
        expect(page.locator('.drawer article.lit[data-k="cpc:617"] details.ct-lit')).to_have_count(1)
        quadro.locator('a.ct-mod').first.click()
        expect(page.locator('.drawer')).to_be_hidden()
        self.assertEqual(page.evaluate('location.hash'), '#civil-inventario')
        expect(page.locator('.kpi[data-res="via"]')).to_be_visible()

    def test_lei_seca_da_sucessao_legitima(self):
        page = self.abrir(1280, SUC)
        page.get_by_role('button', name='Lei seca do instituto').click()
        q1790 = page.locator('.drawer article.lit[data-k="cc:1790"] details.ct-lit')
        expect(q1790.locator('summary')).to_contain_text('declarado inconstitucional')
        q1790.locator('summary').click()
        expect(q1790).to_contain_text('Este texto não se aplica')
        q1641 = page.locator('.drawer article.lit[data-k="cc:1641"] details.ct-lit')
        expect(q1641.locator('summary')).to_contain_text('interpretação conforme')
        expect(page.locator('.drawer article.lit[data-k="cc:1829"] details.ct-lit')).to_have_count(1)

    def test_lei_seca_da_testamentaria_e_da_sucessao_em_geral(self):
        page = self.abrir(1280, TEST)
        page.get_by_role('button', name='Lei seca do instituto').click()
        q1876 = page.locator('.drawer article.lit[data-k="cc:1876"] details.ct-lit')
        expect(q1876.locator('summary')).to_contain_text('a aplicação amplia a letra')
        expect(page.locator('.drawer article.lit[data-k="cc:1973"] details.ct-lit')).to_have_count(0)
        page = self.abrir(1280, GER)
        page.get_by_role('button', name='Lei seca do instituto').click()
        expect(page.locator('.drawer article.lit[data-k="cc:1814"] details.ct-lit summary')).to_contain_text('a aplicação amplia a letra')
        expect(page.locator('.drawer article.lit[data-k="cc:1813"] details.ct-lit')).to_have_count(0)

    def test_lei_seca_mostra_quadro_so_nos_artigos_com_divergencia(self):
        # Os artigos sem contraste preservam as referências existentes.
        page = self.abrir(1280, TEST)
        page.get_by_role('button', name='Lei seca do instituto').click()
        expect(page.locator('.drawer article.lit').first).to_be_visible()
        com = page.evaluate("() => [...document.querySelectorAll('.drawer article.lit')].filter(a => a.querySelector('details.ct-lit')).map(a => a.dataset.k).sort()")
        # O art. 1.814 também aparece aqui (deserdação) e traz a G-1, com link para a Sucessão em geral.
        self.assertEqual(com, ['cc:1814', 'cc:1864', 'cc:1868', 'cc:1876'])
        expect(page.locator('.drawer article.lit[data-k="cc:1814"] li a.ct-mod, .drawer article.lit[data-k="cc:1814"] a.ct-mod').first).to_contain_text('Sucessão em geral')

    def test_ficha_da_norma_lista_os_papeis(self):
        page = self.abrir(1280)
        for norma, papel, div, lab in (('cpc610', 'Como leitura literal', 'inv-testamento-escritura', 'Inventário'),
                                       ('stj-resp1808767', 'Como aplicação', 'inv-testamento-escritura', 'Inventário'),
                                       ('cc1790', 'Como leitura literal', 'suc-companheiro-1790', 'Sucessão legítima'),
                                       ('stj-resp1938984', 'Como aplicação', 'ger-ato-infracional', 'Sucessão em geral'),
                                       ('stj-resp1583314', 'Como aplicação', 'test-testemunhas-minimo', 'Sucessão testamentária')):
            with self.subTest(norma=norma):
                page.evaluate('id => window.LUME.ui.openNorma(id)', norma)
                secao = page.locator('.drawer .dw-ct')
                expect(secao).to_contain_text('Contraste entre lei e aplicação')
                expect(secao.locator('h4')).to_have_count(1)
                expect(secao.locator('h4')).to_contain_text(papel)
                expect(secao.locator('li[data-div="%s"]' % div)).to_contain_text(lab)
                destino = page.locator('.dw-labs li').filter(has_text=lab)
                expect(destino).to_contain_text('Contraste na ' + papel.removeprefix('Como '))
                expect(page.locator('.dw-sin a').filter(has_text=lab)).to_have_count(1)
        page.evaluate("id => window.LUME.ui.openNorma(id)", 'cc1829')
        expect(page.locator('.drawer .dw-ct')).to_contain_text('1.829')

    def test_lei_seca_em_tela_estreita(self):
        page = self.abrir(375)
        page.get_by_role('button', name='Lei seca do instituto').click()
        quadro = page.locator('.drawer article.lit[data-k="cpc:610"] details.ct-lit')
        quadro.locator('summary').click()
        expect(quadro.locator('.ct-body')).to_be_visible()
        caixa = quadro.bounding_box()
        self.assertLessEqual(caixa['x'] + caixa['width'], 375)
        self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), 375)

    # C5 · perguntas de contraste na recordação ativa
    def recordacao(self, page):
        page.get_by_role('tab', name='Recordação ativa').click()
        expect(page.get_by_label('Modo de recordação')).to_have_value('scenario')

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

    def test_recordacao_sem_divergencia_nao_mostra_par(self):
        for modulo in (INV, SUC, GER, TEST):
            with self.subTest(modulo=modulo):
                page = self.abrir(1280, modulo)
                if modulo == SUC:
                    self.cenario(page, SUC, {'pctPart': 0})
                self.recordacao(page)
                expect(page.locator('.recalls fieldset').first).to_be_visible()
                expect(page.locator('.rq-par')).to_have_count(0)
                expect(page.locator('.rq-lbl')).to_have_count(0)
                expect(page.get_by_role('button', name='Sortear cenário com divergência')).to_have_count(1)

    def test_recordacao_t1_par_conferido_nas_duas_leituras_e_exclusao(self):
        page = self.abrir(1280, TEST)
        self.cenario(page, TEST, TESTEMUNHAS)
        self.recordacao(page)
        par = page.locator('.rq-par')
        expect(par).to_have_count(1)
        lei, apl = par.locator('fieldset[data-q="q-val-lei"]'), par.locator('fieldset[data-q="q-val"]')
        self.assertEqual(par.locator('fieldset').evaluate_all('fs => fs.map(f => f.dataset.q)'), ['q-val-lei', 'q-val'])
        expect(lei.locator('.rq-lbl')).to_have_text('O que a lei diz?')
        expect(apl.locator('.rq-lbl')).to_have_text('Como se aplica na prática?')
        expect(lei.locator('legend')).to_contain_text('diante de 2 testemunha(s); a lei pede 3')
        lei.get_by_label('Não: é nulo').check()
        expect(lei).to_have_class('rq right')
        expect(lei.locator('.rq-fb')).to_contain_text('Nulo: forma não observada')
        expect(par.locator('.rq-why')).to_have_count(0)
        apl.get_by_label('Não: é nulo').check()
        expect(apl).to_have_class('rq wrong')
        expect(apl.locator('.is-truth')).to_contain_text('Depende')
        expect(par.locator('.rq-why')).to_contain_text('ao público e ao cerrado')
        progresso = "id => Object.keys(window.LUME.ui.stores[id].progress).sort()"
        self.assertEqual(page.evaluate(progresso, TEST), ['civil.testamentaria:q-val', 'civil.testamentaria:q-val-lei'])
        self.confirmar_exclusao(page, 'Excluir histórico desta questão', cancelar=True)
        self.assertEqual(page.evaluate(progresso, TEST), ['civil.testamentaria:q-val', 'civil.testamentaria:q-val-lei'])
        self.confirmar_exclusao(page, 'Excluir histórico desta questão')
        self.assertEqual(page.evaluate(progresso, TEST), ['civil.testamentaria:q-val'])
        expect(lei.locator('input:checked')).to_have_count(0)
        expect(apl.locator('input:checked')).to_have_count(1)
        self.cenario(page, TEST, {'testemunhas': 3})
        expect(page.locator('.rq-par')).to_have_count(0)
        expect(page.locator('fieldset[data-q="q-val-lei"]')).to_have_count(0)

    def test_recordacao_inventario_agrupa_as_duas_leituras_literais(self):
        page = self.abrir(1280)
        self.cenario(page, INV, dict(TESTAMENTO, incapaz=True, parteIdeal=True, mpFavor=True))
        self.recordacao(page)
        par = page.locator('.rq-par')
        self.assertEqual(par.locator('fieldset').evaluate_all('fs => fs.map(f => f.dataset.q)'), ['q-via-lei-test', 'q-via-lei-inc', 'q-via'])
        par.locator('fieldset[data-q="q-via-lei-inc"]').get_by_label('Sim').check()
        expect(par.locator('fieldset[data-q="q-via-lei-inc"] .rq-fb')).to_contain_text('art. 2.016 do CC')
        expect(par.locator('fieldset[data-q="q-via-lei-inc"]')).to_have_class('rq wrong')

    def test_recordacao_s1_e_s2(self):
        page = self.abrir(1280, SUC)
        self.cenario(page, SUC, COMPANHEIRO)
        self.recordacao(page)
        par = page.locator('.rq-par')
        self.assertEqual(par.locator('fieldset').evaluate_all('fs => fs.map(f => f.dataset.q)'), ['q-1790-lei', 'q-1790-hoje'])
        par.locator('fieldset[data-q="q-1790-lei"]').get_by_label('Com um terço').check()
        expect(par.locator('fieldset[data-q="q-1790-lei"]')).to_have_class('rq right')
        par.locator('fieldset[data-q="q-1790-hoje"]').get_by_label('Como o cônjuge').check()
        expect(par.locator('.rq-why')).to_contain_text('inconstitucional')
        self.cenario(page, SUC, dict(MAIOR70, irmaosG=0))
        expect(page.locator('fieldset[data-q="q-1790-lei"]')).to_have_count(0)
        lei = page.locator('.rq-par fieldset[data-q="q-conc-lei"]')
        lei.get_by_label('Não concorre').check()
        expect(lei).to_have_class('rq right')

    def test_recordacao_sorteia_cenario_com_divergencia(self):
        for largura in (1280, 375):
            with self.subTest(largura=largura):
                page = self.abrir(largura, GER)
                self.recordacao(page)
                faixa = page.locator('.acoes-estudo').filter(has=page.get_by_role('button', name='Sortear cenário com divergência'))
                botoes = faixa.get_by_role('button')
                expect(botoes).to_have_text(['Sortear novo cenário', 'Sortear cenário com divergência'])
                topo = [b.bounding_box()['y'] for b in botoes.all()]
                self.assertEqual(topo[0], topo[1])
                for _ in range(8):  # o sorteio é aleatório: repete para cobrir cenários diferentes
                    botoes.nth(1).click()
                    expect(page.locator('.rq-par fieldset[data-q="q-indig-lei"]')).to_be_visible()
                    expect(page.locator('.rq-par fieldset[data-q="q-indig"]')).to_be_visible()
                    self.assertIn('ger-ato-infracional', page.evaluate("id => window.LUME.ui.stores[id].resultLei.divs", GER))
                self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura)

    # C5 · contagem das divergências na página inicial (apresenta a ferramenta, sem métricas de conferência)
    def inicio(self, page):
        page.evaluate('() => { location.hash = "#home"; }')
        expect(page.locator('.hm-band .stats')).to_be_visible()
        return page.locator('.hm-band .stats li.stat-ct')

    def test_inicio_apresenta_o_contraste(self):
        for largura in (1280, 375):
            with self.subTest(largura=largura):
                page = self.abrir(largura)
                stat = self.inicio(page)
                expect(stat.locator('strong')).to_have_text('25')
                expect(stat.locator('span')).to_have_text('pontos em que lei e aplicação divergem')
                for bastidor in ('conferid', 'testados automaticamente', 'regras declarativas', 'a validar', 'sublaboratório', 'modelo fez', 'paráfrase'):
                    expect(page.locator('.home')).not_to_contain_text(bastidor)
                self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), largura)
                if largura == 1280:  # os quatro números ficam na mesma linha
                    topos = {round(li.bounding_box()['y']) for li in page.locator('.hm-band .stats li').all()}
                    self.assertEqual(len(topos), 1)

    def test_inicio_sem_divergencias_omite_o_numero(self):
        page = self.abrir(1280)
        page.evaluate('() => { for (const k of Object.keys(window.LUME.divergencias)) delete window.LUME.divergencias[k]; }')
        self.inicio(page)
        expect(page.locator('.hm-band .stats li')).to_have_count(3)
        expect(page.locator('.hm-band .stats li.stat-ct')).to_have_count(0)
