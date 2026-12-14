"""Teste de interface do LUME Lab v0.2.8 (opcional; requer: pip install playwright && playwright install chromium).

Uso:  python3 tests/ui_smoke.py
Cada verificação tem critério objetivo. Qualquer falha, ou erro de console, encerra com código 1.
Ausência de erro de console NÃO é tratada como prova de funcionamento: ela é só mais uma verificação.
"""
import os
from playwright.sync_api import sync_playwright
import sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = (ROOT / 'index.html').as_uri()
if os.getenv('LUME_TEST_PORT'):
    INDEX = f"http://127.0.0.1:{int(os.environ['LUME_TEST_PORT'])}/index.html"
falhas, ok = [], [0]


def check(cond, msg):
    if cond:
        ok[0] += 1
    else:
        falhas.append(msg)
        print('  FALHA:', msg)


def ir(pg, rota, espera=400):
    pg.evaluate("location.hash='#%s'" % rota)
    pg.wait_for_timeout(espera)


def env(pg, mod, var):
    return pg.evaluate("LUME.ui.stores[%r].result.env[%r]" % (mod, var))


def kpi(pg, rid):
    loc = pg.locator('.results .kpi[data-res=%s] .kv' % rid)
    return loc.inner_text() if loc.count() else None


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    erros_console = []
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    pg.on('pageerror', lambda e: erros_console.append('pageerror ' + str(e)))
    pg.on('console', lambda m: erros_console.append(m.text) if m.type == 'error' else None)
    pg.goto(INDEX); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(300)

    print('1. Navegação entre laboratórios e abas')
    mods = pg.evaluate("LUME.registry.order.map(id => ({id, r: LUME.registry.route(id), t: LUME.registry.get(id).titulo, v: LUME.registry.get(id).views.map(v => v.id)}))")
    check(len(mods) == 14, 'deveria haver 14 laboratórios, há %d' % len(mods))
    for m in mods:
        ir(pg, m['r'])
        check(pg.inner_text('main h1') == m['t'], '%s: título não corresponde' % m['id'])
        for v in m['v']:
            pg.click('[role=tab][data-id=%s]' % v); pg.wait_for_timeout(150)
            sel = pg.get_attribute('[role=tab][data-id=%s]' % v, 'aria-selected')
            check(sel == 'true', '%s/%s: aba não ficou selecionada' % (m['id'], v))
            check(len(pg.inner_text('.panel').strip()) > 20, '%s/%s: painel vazio' % (m['id'], v))
            check(pg.locator('.panel .error').count() == 0, '%s/%s: erro ao montar visão' % (m['id'], v))
    ir(pg, 'civil-sucessoes'); pg.focus('[role=tab][data-id=lab]'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(200)
    check(pg.get_attribute('[role=tab][data-id=comb1]', 'aria-selected') == 'true', 'seta para a direita não moveu a aba')
    pg.click('[role=tab][data-id=lab]'); pg.wait_for_timeout(200)

    print('2. Alteração de variável e atualização de resultados')
    check(kpi(pg, 'conjShare') == '1/6', 'padrão de sucessões deveria dar 1/6 ao cônjuge, deu %s' % kpi(pg, 'conjShare'))
    pg.select_option('.ctl[data-var=regime] select', 'separacao_convencional'); pg.wait_for_timeout(250)
    check(kpi(pg, 'conjShare') == '1/3', 'separação convencional com 2 filhos deveria dar 1/3, deu %s' % kpi(pg, 'conjShare'))
    d = pg.inner_text('.diff')
    check('Regime de bens' in d and '1/6' in d and '1/3' in d, '“O que mudou” não mostra causa e consequência')
    check('Separação convencional: concorre sobre tudo' in d, '“O que mudou” não mostra a regra que passou a incidir')
    check(pg.locator('.diff .dmsgs.out li').count() >= 1, '“O que mudou” não mostra a regra que deixou de incidir')

    print('3. Bloqueio de entradas inválidas (todas as visões)')
    pg.select_option('.ctl[data-var=regime] select', 'comunhao_parcial'); pg.wait_for_timeout(200)
    pg.fill('.ctl[data-var=pctPart] input[type=number]', '150'); pg.wait_for_timeout(250)
    check(pg.locator('.results .invalid-box').count() == 1, 'número fora do limite não bloqueou o resultado')
    check(pg.locator('.results .kpis').count() == 0, 'resultado exibido com entrada inválida')
    check(pg.get_attribute('.ctl[data-var=pctPart] input[type=number]', 'aria-invalid') == 'true', 'campo inválido sem aria-invalid')
    check('acima do máximo' in pg.inner_text('.ctl[data-var=pctPart] .ctl-err'), 'campo inválido sem mensagem')
    for v in ['comb1', 'org', 'map', 'recall']:
        pg.click('[role=tab][data-id=%s]' % v); pg.wait_for_timeout(200)
        check(pg.locator('.panel .invalid-box').count() == 1, 'aba %s exibiu conteúdo com entrada inválida' % v)
    check('entrada inválida' in pg.inner_text('.strip'), 'faixa de resultados não sinaliza entrada inválida')

    print('4. Restauração do estado inicial')
    pg.click('.panel >> text=Restaurar padrão'); pg.wait_for_timeout(300)
    check(pg.locator('.panel .invalid-box').count() == 0 and pg.locator('.panel table').count() >= 0, 'restaurar não desbloqueou a visão')
    pg.click('[role=tab][data-id=lab]'); pg.wait_for_timeout(200)
    check(kpi(pg, 'conjShare') == '1/6' and env(pg, 'civil.sucessoes', 'pctPart') == 50, 'restaurar não voltou ao padrão')
    ir(pg, 'civil-prescricao'); pg.click('[role=tab][data-id=lab]'); pg.wait_for_timeout(150)
    pg.fill('.ctl[data-var=referencia] input[type=date]', ''); pg.dispatch_event('.ctl[data-var=referencia] input[type=date]', 'change'); pg.wait_for_timeout(200)
    check(pg.locator('.results .invalid-box').count() == 1, 'data apagada não bloqueou o resultado')
    pg.fill('.ctl[data-var=referencia] input[type=date]', '2026-12-10'); pg.dispatch_event('.ctl[data-var=referencia] input[type=date]', 'change'); pg.wait_for_timeout(200)
    check(pg.locator('.results .invalid-box').count() == 0 and kpi(pg, 'situ') == 'Consumada', 'data restaurada não recalculou')

    print('5. Sincronização simulador ↔ representação gráfica')
    ir(pg, 'civil-invalidade'); pg.click('.strip >> text=Restaurar padrão') if pg.locator('.strip:visible >> text=Restaurar padrão').count() else None; pg.click('[role=tab][data-id=tree]'); pg.wait_for_timeout(250)
    desfecho = lambda: pg.inner_text('.panel .gnode[aria-current=true] .gl') if pg.locator('.panel .gnode[aria-current=true]').count() else ''
    d1 = desfecho()
    pg.click('[role=tab][data-id=lab]'); pg.wait_for_timeout(150)
    pg.select_option('.ctl[data-var=defeito] select', 'incapaz_abs'); pg.wait_for_timeout(200)
    pg.click('[role=tab][data-id=tree]'); pg.wait_for_timeout(250)
    d2 = desfecho()
    check(d1 and d2 and d1 != d2, 'árvore não acompanhou a mudança do simulador (%r → %r)' % (d1, d2))
    check('Caminho do cenário atual' in pg.inner_text('.panel p.sr'), 'árvore sem alternativa textual do caminho')
    check('nulidade' in (d2 or '').lower() or 'nul' in (d2 or '').lower(), 'desfecho para absolutamente incapaz deveria ser nulidade, foi %r' % d2)

    print('6. Árvore: pergunta respondida no próprio nó')
    pg.click('.panel .gnode.kind-q >> nth=0'); pg.wait_for_timeout(200)
    check(pg.locator('.panel .ginfo h3').count() == 1, 'clique no nó não abriu o painel do nó')

    print('7. Linha do tempo')
    ir(pg, 'penal-prescricao'); pg.click('[role=tab][data-id=tl]'); pg.wait_for_timeout(250)
    h = pg.locator('.panel [role=slider][data-mark=fato]')
    check(h.count() == 1, 'marco do fato não é um controle deslizante acessível')
    antes = env(pg, 'penal.prescricao', 'dataFato')
    h.focus(); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(200)
    check(env(pg, 'penal.prescricao', 'dataFato') == pg.evaluate("LUME.util.addDays(%r, 1)" % antes), 'seta para a direita não avançou um dia')
    pg.keyboard.press('Shift+ArrowLeft'); pg.wait_for_timeout(200)
    check(env(pg, 'penal.prescricao', 'dataFato') == pg.evaluate("LUME.util.addDays(%r, -29)" % antes), 'Shift+seta não recuou 30 dias')
    check(pg.get_attribute('.panel [role=slider][data-mark=fato]', 'aria-valuenow') is not None, 'controle deslizante sem aria-valuenow')
    check(pg.locator('.panel .tl-table table').count() == 1 or pg.locator('.panel table').count() >= 1, 'linha do tempo sem tabela equivalente')
    pg.click('.strip >> text=Restaurar padrão'); pg.wait_for_timeout(200)

    print('8. Recordação ativa: correção')
    ir(pg, 'civil-prescricao'); pg.click('[role=tab][data-id=recall]'); pg.wait_for_timeout(250)
    modo = pg.get_by_label('Modo de recordação')
    check(modo.input_value() == 'scenario' and pg.locator('.strip').is_visible(), 'faixa ausente no cenário do laboratório')
    pg.get_by_role('button', name='Sortear novo cenário').click()
    pg.locator('.strip').get_by_role('button', name='Restaurar padrão').click()
    check(pg.locator('.strip .skv').all_inner_texts() == ['Consumada', '03/08/2022', '3 anos'], 'restauração do cenário falhou')
    pg.get_by_text('Sim, consumou-se', exact=True).click()
    check(pg.locator('.rq.right').count() == 1, 'recordação do cenário não corrigiu a resposta')
    modo.select_option('cases')
    conferir = pg.get_by_role('button', name='Conferir respostas')
    correcao = pg.get_by_role('region', name='Correção do caso')
    for caso, resposta, motivo, esperado in [
        (1, 'Em curso', 'reinicia', ['Desfecho correto.', 'Fundamento incorreto.', '20/03/2026']),
        (2, 'Consumada', 'original', ['Desfecho correto.', 'Fundamento correto.', 'acolher a prescrição']),
        (3, 'Consumada', 'reinicia', ['Desfecho incorreto.', 'Fundamento correto.', '10/02/2028']),
        (4, 'Consumada', 'namoro', ['Desfecho incorreto.', 'Fundamento incorreto.', 'rejeitar a alegação'])
    ]:
        check(pg.locator('.strip').is_visible() and correcao.count() == 0, 'faixa do cenário ausente ou gabarito do caso antecipado')
        check(conferir.is_disabled(), 'conferência habilitada sem respostas')
        pg.locator('.rq').nth(0).locator('input[value="%s"]' % resposta).check()
        check(conferir.is_disabled() and correcao.count() == 0, 'desfecho sozinho revelou o gabarito')
        pg.locator('.rq').nth(1).locator('input[value="%s"]' % motivo).check()
        conferir.click()
        texto = correcao.inner_text()
        check(all(t in texto for t in esperado + ['Questão jurídica', 'Regra aplicável', 'Aplicação aos fatos', 'Conclusão']), 'devolutiva incoerente: ' + texto)
        correcao.get_by_text('Examinar as demais teses').click()
        check(correcao.locator('details p:visible').count() == 3, 'comentários das alternativas incompletos')
        check(conferir.is_disabled(), 'mesma tentativa pode ser contabilizada novamente')
        pg.get_by_role('button', name='Próximo caso' if caso < 4 else 'Praticar novamente').click()
    modo.select_option('scenario')
    check(pg.locator('.strip').is_visible() and pg.get_by_text('Sortear novo cenário').is_visible(), 'retorno ao cenário falhou')
    ir(pg, 'pp-cautelares'); pg.click('[role=tab][data-id=recall]'); pg.wait_for_timeout(250)
    verdade = env(pg, 'pp.cautelares', 'decisaoTxt')
    pg.click('.rq >> nth=0 >> text=' + ('Não' if verdade == 'Cabível' else 'Sim')); pg.wait_for_timeout(200)
    check('wrong' in pg.get_attribute('.rq >> nth=0', 'class'), 'resposta errada não foi marcada como errada')

    print('8.1. Faixa do laboratório e casos práticos de cada matéria')
    for m in mods:
        ir(pg, m['r'], 50)
        recall_id = pg.evaluate("""id => LUME.registry.get(id).views.find(v => v.type === 'recall')?.id""", m['id'])
        if not recall_id:
            continue
        pg.click('[role=tab][data-id="%s"]' % recall_id)
        modo = pg.get_by_label('Modo de recordação')
        modo.select_option('scenario')
        faixa = pg.locator('.strip')
        faixa.get_by_role('button', name='Restaurar padrão').click()
        indicadores = faixa.locator('.sk').all_inner_texts()
        check(bool(indicadores), m['id'] + ': faixa original sem indicadores')
        modo.select_option('cases')
        rodadas = pg.evaluate("""id => {
          const mod = LUME.registry.get(id);
          return mod.views.find(v => v.type === 'recall').rounds.map(r => {
            const env = LUME.engine.run(mod, r.state).env;
            return [LUME.dsl.ev(r.outcome.correct, env), LUME.dsl.ev(r.correct, env)];
          });
        }""", m['id'])
        for indice, (desfecho, fundamento) in enumerate(rodadas):
            titulo = '%s caso %s' % (m['id'], indice + 1)
            check(faixa.is_visible() and faixa.locator('.sk').all_inner_texts() == indicadores, titulo + ': faixa divergiu do laboratório')
            conferir = pg.get_by_role('button', name='Conferir respostas')
            correcao = pg.get_by_role('region', name='Correção do caso')
            check(correcao.count() == 0 and conferir.is_disabled(), titulo + ': gabarito antecipado')
            grupos = pg.locator('.panel .rq')
            grupos.nth(0).locator('input[value="%s"]' % desfecho).check()
            check(conferir.is_disabled(), titulo + ': liberou com uma resposta')
            grupos.nth(1).locator('input[value="%s"]' % fundamento).check()
            conferir.click()
            check('Desfecho correto.' in correcao.inner_text() and 'Fundamento correto.' in correcao.inner_text(), titulo + ': gabarito divergente do motor')
            check(correcao.locator('h4').all_inner_texts() == ['Questão jurídica', 'Regra aplicável', 'Aplicação aos fatos', 'Conclusão'], titulo + ': correção incompleta')
            correcao.get_by_text('Examinar as demais teses').click()
            check(correcao.locator('details p:visible').count() == 3, titulo + ': comentários das teses incompletos')
            pg.get_by_role('button', name='Próximo caso' if indice + 1 < len(rodadas) else 'Praticar novamente').click()
        modo.select_option('scenario')
        check(pg.get_by_role('button', name='Sortear novo cenário').is_visible(), m['id'] + ': recordação original indisponível')

    print('8.2. Tema 988 e retomada da prescrição no PAD ordinário')
    ir(pg, 'pc-recursos')
    pg.evaluate("LUME.ui.stores['pc.recursos'].setMany({decisao:'int_fora_rol', inutilidade:false, dataIntimacao:'2026-06-15', prerrogativa:'nenhuma'})")
    pg.click('[role=tab][data-id=recall]')
    indicadores = pg.locator('.strip .skv')
    check(indicadores.all_inner_texts() == ['Preliminar de apelação ou contrarrazões', 'Sem prazo autônomo', '—'], 'interlocutória com impugnação diferida exibe vencimento')
    pg.evaluate("LUME.ui.stores['pc.recursos'].set('inutilidade',true)")
    check(indicadores.all_inner_texts() == ['Agravo de instrumento', '15', '06/07/2026'], 'agravo urgente perdeu seu prazo')
    ir(pg, 'ca-pad')
    pg.evaluate("LUME.ui.stores['ca.pad'].setMany({penalidade:'suspensao', instaurado:true, decidido:false, dataCiencia:'2023-01-10', dataInstauracao:'2024-12-02', referencia:'2025-04-21'})")
    pg.click('[role=tab][data-id=lab]')
    resultados = pg.locator('.results').inner_text()
    check(all(x in resultados for x in ['Prazo interrompido', '21/04/2025', '22/04/2025']), 'PAD não distingue o 140º dia da retomada')
    pg.evaluate("LUME.ui.stores['ca.pad'].set('referencia','2025-04-22')")
    check('Em curso' in pg.locator('.results').inner_text(), 'PAD ainda interrompido no 141º dia')

    print('9. Grade de combinações adota o cenário')
    ir(pg, 'penal-concurso'); pg.click('[role=tab][data-id=comb]'); pg.wait_for_timeout(250)
    cel = pg.locator('.panel .cell').nth(5); rot = cel.get_attribute('aria-label'); cel.click(); pg.wait_for_timeout(200)
    check(pg.get_attribute('.panel .cell >> nth=5', 'aria-current') == 'true', 'célula clicada não virou o cenário atual (%s)' % rot)

    print('10. Resultado condicional')
    ir(pg, 'pp-cautelares'); pg.click('[role=tab][data-id=lab]'); pg.wait_for_timeout(200)
    check(pg.locator('.results .kpi.cond[data-res=decisao] .kcond').count() == 1, 'preventiva não aparece como resultado condicional')

    print('11. Persistência e recuperação do estado local')
    ir(pg, 'civil-sucessoes'); pg.click('[role=tab][data-id=lab]'); pg.wait_for_timeout(150)
    pg.select_option('.ctl[data-var=regime] select', 'comunhao_universal'); pg.wait_for_timeout(200)
    pg.reload(); pg.wait_for_timeout(300); ir(pg, 'civil-sucessoes')
    check(env(pg, 'civil.sucessoes', 'regime') == 'comunhao_universal', 'estado não persistiu após recarregar')
    pg.evaluate("localStorage.setItem('lume.lab.civil.sucessoes', JSON.stringify({state:{pctPart:999},progress:{}}))"); pg.reload(); pg.wait_for_timeout(300); ir(pg, 'civil-sucessoes')
    check(pg.locator('.results .invalid-box').count() == 1, 'estado salvo inválido foi aceito em silêncio')
    pg.evaluate("localStorage.setItem('lume.lab.civil.sucessoes', '{corrompido')"); pg.reload(); pg.wait_for_timeout(300); ir(pg, 'civil-sucessoes')
    check(kpi(pg, 'conjShare') == '1/6', 'armazenamento corrompido não caiu no padrão')
    pg.close()

    print('12. Dimensões de tela')
    for (w, hgt) in [(390, 844), (768, 1024), (1280, 900), (1920, 1080)]:
        q = b.new_page(viewport={'width': w, 'height': hgt})
        q.on('pageerror', lambda e: erros_console.append('pageerror ' + str(e)))
        q.goto(INDEX); q.evaluate("localStorage.clear()"); q.reload(); q.wait_for_timeout(250)
        for m in mods:
            ir(q, m['r'], 300)
            sw = q.evaluate("document.documentElement.scrollWidth")
            check(sw <= w + 1, '%dpx %s: rolagem horizontal (%d)' % (w, m['id'], sw))
        ir(q, 'civil-sucessoes', 300)
        cols = q.evaluate("getComputedStyle(document.querySelector('.sim-out')).gridTemplateColumns.split(' ').length")
        if w >= 1100:
            check(cols == 2, '%dpx: resultado e fundamentos deveriam ficar lado a lado' % w)
        else:
            check(q.evaluate("getComputedStyle(document.querySelector('.sim-out')).display") != 'grid' or cols == 1, '%dpx: colunas indevidas' % w)
        q.close()

    print('13. Painel de variáveis horizontal e menu lateral retrátil')
    q = b.new_page(viewport={'width': 1440, 'height': 900})
    q.on('pageerror', lambda e: erros_console.append('pageerror ' + str(e)))
    q.on('console', lambda m: erros_console.append(m.text) if m.type == 'error' else None)
    q.goto(INDEX); q.evaluate("localStorage.clear()"); q.reload(); q.wait_for_timeout(300)
    for mm in mods:
        ir(q, mm['r'], 300)
        if not q.locator('.sim-in').count():
            continue
        info = q.evaluate("""(()=>{var p=document.querySelector('.sim-in'),o=document.querySelector('.sim-out'),c=document.querySelector('.ctls');
          return {rol:p.scrollHeight-p.clientHeight, acima:p.getBoundingClientRect().bottom<=o.getBoundingClientRect().top+1,
          cols:getComputedStyle(c).gridTemplateColumns.split(' ').length, pos:getComputedStyle(p).position}})()""")
        check(info['rol'] <= 1, '%s: painel de variáveis ainda tem rolagem própria' % mm['id'])
        check(info['acima'], '%s: painel de variáveis não está acima do resultado' % mm['id'])
        check(info['cols'] >= 3, '%s: variáveis não se distribuem na horizontal (%d colunas)' % (mm['id'], info['cols']))
        check(info['pos'] == 'static', '%s: painel de variáveis não deveria ser fixo' % mm['id'])
    ir(q, 'civil-sucessoes')
    larg0 = q.evaluate("document.getElementById('main').getBoundingClientRect().width")
    check(q.get_attribute('#side-tg', 'aria-expanded') == 'true' and q.locator('#side nav').is_visible(), 'menu lateral deveria começar aberto')
    q.click('#side-tg'); q.wait_for_timeout(200)
    check(q.locator('#side nav').is_hidden() and q.get_attribute('#side-tg', 'aria-expanded') == 'false', 'menu lateral não recolheu')
    check(q.locator('#side-tg').is_visible(), 'botão de expandir sumiu com o menu recolhido')
    check(q.evaluate("document.getElementById('main').getBoundingClientRect().width") > larg0 + 150, 'conteúdo não ganhou largura com o menu recolhido')
    q.reload(); q.wait_for_timeout(300)
    check(q.locator('#side nav').is_hidden(), 'estado recolhido não persistiu após recarregar')
    q.keyboard.press('Tab'); q.focus('#side-tg'); q.keyboard.press('Enter'); q.wait_for_timeout(200)
    check(q.locator('#side nav').is_visible() and q.get_attribute('#side-tg', 'aria-expanded') == 'true', 'menu lateral não reabriu pelo teclado')
    q.close()
    m = b.new_page(viewport={'width': 390, 'height': 844})
    m.on('pageerror', lambda e: erros_console.append('pageerror ' + str(e)))
    m.goto(INDEX); m.evaluate("localStorage.setItem('lume.lab.menuLateral','recolhido')"); m.reload(); m.wait_for_timeout(300)
    check(m.locator('#side-tg').is_hidden(), 'botão de recolher não deveria aparecer na gaveta do celular')
    m.click('#menu'); m.wait_for_timeout(300)
    check(m.locator('#side nav').is_visible(), 'gaveta do celular não mostra a navegação com o estado recolhido salvo')
    m.close()

    print('14. Mapas de correlação das prescrições')
    q = b.new_page(viewport={'width': 1440, 'height': 900})
    q.on('pageerror', lambda e: erros_console.append('pageerror ' + str(e)))
    q.on('console', lambda m: erros_console.append(m.text) if m.type == 'error' else None)
    q.goto(INDEX); q.evaluate("localStorage.clear()"); q.reload(); q.wait_for_timeout(300)
    def on(it):
        return 'on' in (q.get_attribute('.mapitem[data-id=%s]' % it, 'class') or '').split()
    def legenda():
        return sorted(t.strip() for t in q.locator('.maplegend li').all_inner_texts())
    ir(q, 'penal-prescricao'); q.click('[role=tab][data-id=map]'); q.wait_for_timeout(400)
    check(q.locator('.mapitem').count() == 14, 'prescrição penal: mapa deveria ter 14 itens')
    check(q.locator('.mapsvg .medge').count() == 11, 'prescrição penal: mapa deveria desenhar 11 ligações')
    check(legenda() == sorted(['remete a', 'interpreta', 'altera a redação de', 'limita a aplicação de']), 'prescrição penal: legenda deveria listar só os tipos usados: %s' % legenda())
    check(not on('e1') and not on('m3'), 'prescrição penal: Lei 12.234 e art. 110 não deveriam estar acionados no padrão')
    q.evaluate("LUME.ui.stores['penal.prescricao'].set('transitoAcusacao', true)"); q.wait_for_timeout(250)
    check(on('e1') and on('m3'), 'prescrição penal: trânsito para a acusação deveria acionar Lei 12.234 e art. 110')
    q.evaluate("LUME.ui.stores['penal.prescricao'].set('fase', 'acordao')"); q.wait_for_timeout(250)
    check(on('j1'), 'prescrição penal: fase de acórdão deveria acionar o HC 176.473')
    q.evaluate("var s=LUME.ui.stores['penal.prescricao']; s.set('menor21', true); s.set('violSexMulher', true)"); q.wait_for_timeout(250)
    check(on('e2') and on('cf1') and on('m5'), 'prescrição penal: fato anterior à Lei 15.160 deveria acionar a lei, o art. 115 e a irretroatividade')
    q.evaluate("LUME.ui.stores['penal.prescricao'].set('dataFato', '2025-08-01')"); q.wait_for_timeout(250)
    check(on('e2') and not on('cf1'), 'prescrição penal: fato posterior à Lei 15.160 não deveria acionar a irretroatividade')
    q.click('.mapitem[data-id=e1]'); q.wait_for_timeout(150)
    rel = q.inner_text('.ginfo')
    check('altera a redação de Prazos pelo máximo da pena' in rel and 'limitado por Irretroatividade' in rel, 'prescrição penal: ligações da Lei 12.234 não descritas no painel')
    q.evaluate("LUME.ui.stores['penal.prescricao'].reset()")
    ir(q, 'civil-prescricao'); q.click('[role=tab][data-id=map]'); q.wait_for_timeout(400)
    check(q.locator('.mapitem').count() == 14, 'prescrição civil: mapa deveria ter 14 itens')
    check(q.locator('.mapsvg .medge').count() == 12, 'prescrição civil: mapa deveria desenhar 12 ligações')
    check('prevalece, por especialidade, sobre' in legenda() and 'altera a redação de' not in legenda(), 'prescrição civil: legenda com tipos errados: %s' % legenda())
    check(on('z2') and not on('z1') and not on('j1'), 'prescrição civil: padrão extracontratual deveria acionar só o art. 206')
    q.evaluate("LUME.ui.stores['civil.prescricao'].set('pretensao', 'contratual')"); q.wait_for_timeout(250)
    check(on('z1') and on('j1') and not on('z2'), 'prescrição civil: pretensão contratual deveria acionar art. 205 e EREsp 1.281.594')
    q.evaluate("LUME.ui.stores['civil.prescricao'].set('pretensao', 'anulacao')"); q.wait_for_timeout(250)
    check(on('z3') and on('d1') and not on('g1'), 'prescrição civil: anulação deveria acionar art. 178 e art. 207, não o art. 189')
    q.click('.mapitem[data-id=d1]'); q.wait_for_timeout(150)
    check('limita a aplicação de Causas que impedem' in q.inner_text('.ginfo'), 'prescrição civil: ligação do art. 207 não descrita')
    q.evaluate("LUME.ui.stores['civil.prescricao'].reset()")
    ir(q, 'civil-sucessoes'); q.click('[role=tab][data-id=map]'); q.wait_for_timeout(400)
    check(legenda() == sorted(['fundamenta', 'remete a', 'interpreta', 'dá o procedimento de', 'limita a aplicação de']), 'sucessão: a legenda deve incluir a relação do art. 1.830 com o direito sucessório: %s' % legenda())
    q.close()

    q = b.new_page()
    q.goto(INDEX)
    ir(q, 'civil-sucessoes')
    q.click('[role=tab][data-id=cases]')
    maria = q.locator('article.case').filter(has_text='Calculadora de Maria')
    pedro = q.locator('article.case').filter(has_text='Calculadora de Pedro')
    exercicios = q.locator('article.case:has(fieldset)')
    check(exercicios.count() == 5, 'Microcasos deve manter os cinco exercícios junto às calculadoras')
    resposta = exercicios.first.locator('input[type=radio]').first
    resposta.check()
    check(q.locator('dialog.calculator-drawer').count() == 0, 'Microcasos: as calculadoras com valores saíram do diálogo (v0.2.14)')
    check(q.locator('#main a[href^="#sucessoes-calculadoras"]').count() == 1, 'Microcasos: apenas o acesso do cabeçalho')
    maria.locator('[data-var=pctPart] input').fill('100')
    pedro.locator('[data-var=pais] input').fill('0')
    check('1/3' in maria.locator('.dyn').inner_text(), 'Maria: dois filhos e acervo particular dão um terço ao marido')
    check('colaterais' in pedro.locator('.dyn').inner_text().lower(), 'Pedro: o irmão sucede na falta dos pais')
    check(resposta.is_checked(), 'As calculadoras devem preservar a resposta em andamento')
    q.close()


    print('15. Página inicial e interruptores')
    q = b.new_page(viewport={'width': 1440, 'height': 900})
    q.on('pageerror', lambda e: erros_console.append('pageerror ' + str(e)))
    q.on('console', lambda m: erros_console.append(m.text) if m.type == 'error' else None)
    q.goto(INDEX + '#home'); q.evaluate("localStorage.clear()"); q.reload(); q.wait_for_timeout(400)
    check(q.locator('.cat-area').count() == 5 and q.locator('.home .labcard').count() == 0, 'início: áreas sem montar o catálogo')
    nums = q.locator('.stats strong').all_inner_texts()
    esperado = q.evaluate("(()=>{var n=0;LUME.registry.order.forEach(id=>(LUME.registry.get(id).views||[]).forEach(v=>{n+=(v.rounds||[]).length;(v.caseGroups||[]).forEach(g=>n+=g.length);}));var d=Object.keys(LUME.divergencias).length;return [String(n), String((LUME.ui.calcSucessoes||[]).length+1), String(Object.keys(LUME.textos).length)].concat(d?[String(d)]:[])})()")
    check(nums == esperado, 'início: números da faixa não batem com a base: %s x %s' % (nums, esperado))
    check('Não concorre' in q.inner_text('.demo .case-text'), 'início: exemplo deveria começar sem escritura pública')
    bb = q.locator('.demo .track').bounding_box(); q.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); q.wait_for_timeout(200)
    txt = q.inner_text('.demo .case-text')
    check('Concorre' in txt and '1/3' in txt and 'Não concorre' not in txt, 'início: clique na trilha do interruptor não mudou o exemplo')
    q.fill('.demo .ctl[data-var=filhos] input', '3'); q.dispatch_event('.demo .ctl[data-var=filhos] input', 'change'); q.wait_for_timeout(200)
    check('1/4' in q.inner_text('.demo .case-text'), 'início: três filhos deveriam dar 1/4 (quota por cabeça)')
    check(q.evaluate("Object.keys(localStorage).filter(k=>k.indexOf('civil.sucessoes')>=0).length") == 0, 'início: o exemplo gravou estado no laboratório de Sucessão')
    check('Separação obrigatória afastada' in q.inner_text('.hm-msgs'), 'início: fundamentos do exemplo deveriam acompanhar a escritura pública (Tema 1.236)')
    check(q.locator('.cat-destaque[href="#sucessoes"]').count() == 1, 'início: acesso à central de Sucessões')
    q.click('#side-nav a[href="#calculadoras"]')
    q.wait_for_selector('.labcard.tool')
    check(q.locator('.labcard.tool').count() == 2, 'calculadoras e dosimetria')
    q.click('#side-nav a[href="#laboratorios"]')
    q.wait_for_selector('.cat-total')
    check(q.locator('.labcard').count() == 14, 'catálogo: 14 laboratórios')
    q.click('.labcard[href="#penal-prescricao"]'); q.wait_for_timeout(400)
    check(q.evaluate("location.hash") == '#penal-prescricao', 'início: cartão não levou ao laboratório')
    q.evaluate("localStorage.clear()"); q.reload(); q.wait_for_timeout(400)
    for var in ['menor21', 'transitoAcusacao']:
        loc = q.locator('.ctl[data-var=%s] .track' % var)
        if loc.count() and loc.is_visible():
            antes = q.inner_text('.ctl[data-var=%s] .sw-t' % var)
            bb = loc.bounding_box(); q.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); q.wait_for_timeout(200)
            check(q.inner_text('.ctl[data-var=%s] .sw-t' % var) != antes, 'laboratório: clique na trilha do interruptor %s não alternou o valor' % var)
    q.close()

    m = b.new_page(viewport={'width': 390, 'height': 844})
    m.on('pageerror', lambda e: erros_console.append('pageerror ' + str(e)))
    m.goto(INDEX + '#home'); m.wait_for_timeout(300)
    check(m.locator('#side').is_hidden(), 'celular: gaveta fechada não deveria estar acessível')
    m.click('#menu'); m.wait_for_timeout(300)
    check(m.locator('#side nav').is_visible(), 'celular: botão Menu não abriu a gaveta')
    m.click('#side .nav-i[data-r=laboratorios]')
    m.click('.labcard[href="#ca-pad"]'); m.wait_for_timeout(400)
    check(m.evaluate("location.hash") == '#ca-pad' and m.locator('#side').is_hidden(), 'celular: gaveta não fechou após navegar')
    m.close()

    print('16. Texto literal e lei seca (piloto: Sucessão legítima)')
    q = b.new_page(viewport={'width': 1440, 'height': 900})
    q.on('pageerror', lambda e: erros_console.append('pageerror ' + str(e)))
    q.on('console', lambda m: erros_console.append(m.text) if m.type == 'error' else None)
    q.goto(INDEX + '#civil-sucessoes'); q.evaluate("localStorage.clear()"); q.reload(); q.wait_for_timeout(400)
    larg0 = q.evaluate("document.getElementById('main').getBoundingClientRect().width")
    q.click('.ls-btn'); q.wait_for_timeout(400)
    check(q.locator('.drawer .lit').count() >= 35, 'lei seca: deveria listar o recorte inteiro')
    check(q.locator('.drawer .ls-b').count() == q.evaluate("LUME.leiSeca['civil.sucessoes'].blocos.length") >= 13, 'lei seca: deveria haver um bloco por assunto')
    cit = q.locator('.drawer .lit.cit').count()
    check(cit > 0 and str(cit) in q.inner_text('.ls-cen'), 'lei seca: dispositivos do cenário não realçados ou contagem divergente')
    check(q.locator('.drawer .lit.cit[data-k="cc:1829"]').count() == 1, 'lei seca: art. 1.829 deveria estar realçado no padrão')
    check(q.evaluate("document.querySelector('.drawer').classList.contains('docked')") and q.get_attribute('.drawer', 'aria-modal') == 'false', 'tela larga: painel deveria ficar fixo ao lado, não modal')
    check(q.evaluate("document.getElementById('main').getBoundingClientRect().width") < larg0 - 300, 'tela larga: laboratório não cedeu espaço ao painel')
    q.locator('.drawer .lit[data-k="cc:1641"] .lit-h summary').click(); q.wait_for_timeout(150)
    h = q.inner_text('.drawer .lit[data-k="cc:1641"] .lit-h')
    check('sessenta' in h and 'Lei nº 12.344' in h, 'lei seca: histórico do art. 1.641, II, incompleto')
    q.locator('.drawer .lit[data-k="cc:1839"] a.remis[data-k="cc:1830"]').click(); q.wait_for_timeout(700)
    check(q.evaluate("document.activeElement && document.activeElement.getAttribute('data-k')") == 'cc:1830', 'lei seca: remissão ao art. 1.830 não levou ao dispositivo')
    check('Tema 809' in q.text_content('.drawer .lit[data-k="cc:1829"] .ct-lit'), 'lei seca: art. 1.829 deveria indicar o Tema 809 como intérprete')
    check(q.locator('.drawer .lit[data-k="cc:1790"] .lit-nota').count() == 1, 'lei seca: art. 1.790 sem o aviso de inconstitucionalidade')
    q.evaluate("LUME.ui.stores['civil.sucessoes'].set('vinculo', 'companheiro')"); q.click('.ls-btn'); q.wait_for_timeout(300)
    check(q.locator('.drawer .lit.cit[data-k="tese:809"]').count() == 1, 'lei seca: companheiro deveria realçar a tese do Tema 809')
    q.evaluate("LUME.ui.stores['civil.sucessoes'].reset()"); q.keyboard.press('Escape'); q.wait_for_timeout(150)
    check(q.locator('.drawer').is_hidden(), 'painel: Esc não fechou')
    q.click('.so-b .chip >> text=CC, art. 1.829'); q.wait_for_timeout(300)
    check(q.locator('.drawer .dw-lit .lit').count() == 1 and 'A sucessão legítima defere-se' in q.inner_text('.drawer .dw-lit'), 'norma: texto oficial do art. 1.829 ausente')
    check(q.locator('.drawer .dw-sin .dw-sint').count() == 1, 'norma: síntese do laboratório deveria continuar separada')
    check(q.locator('.drawer [role=tab]').count() == 2, 'norma: abas Norma e Lei seca ausentes')
    q.click('.drawer .dw-ctx .btn'); q.wait_for_timeout(700)
    check(q.get_attribute('.drawer [role=tab][aria-selected=true]', 'id') == 'dwt-lei' and q.evaluate("document.activeElement.getAttribute('data-k')") == 'cc:1829', 'norma: "ler no contexto" não abriu a lei seca no dispositivo')
    q.click('.drawer [role=tab]#dwt-norma'); q.wait_for_timeout(200)
    check(q.locator('.drawer .dw-lit').count() == 1, 'painel: voltar à aba Norma falhou')
    q.keyboard.press('Escape'); q.click('[role=tab][data-id=map]'); q.wait_for_timeout(400); q.click('.mapitem[data-id=m4]'); q.wait_for_timeout(200)
    check('maior de 70 (setenta) anos' in q.inner_text('.drawer .dw-lit'), 'mapa: o primeiro clique deve abrir o artigo no painel')
    check(q.locator('.ginfo .map-lit').count() == 0 and q.locator('.ginfo .rel li').count() > 0, 'mapa: mostrar apenas as relações sob o mapa')
    q.click('.drawer .dw-ctx .btn'); q.wait_for_timeout(700)
    check(q.evaluate("document.activeElement.getAttribute('data-k')") == 'cc:1641', 'mapa: "ler no contexto" não abriu o art. 1.641')
    q.keyboard.press('Escape')
    ir(q, 'penal-prescricao'); q.wait_for_timeout(200)
    check(q.locator('.ls-btn').count() == 0, 'lei seca: laboratório sem recorte não deveria ter o botão')
    q.click('.so-b .chip >> nth=0'); q.wait_for_timeout(300)
    check(q.locator('.drawer [role=tab]').count() == 0 and q.locator('.drawer .dw-lit').count() == 0, 'norma sem texto literal: painel deveria seguir como antes')
    q.keyboard.press('Escape'); q.close()
    for (w, hgt) in [(1280, 900), (390, 844)]:
        m = b.new_page(viewport={'width': w, 'height': hgt})
        m.on('pageerror', lambda e: erros_console.append('pageerror ' + str(e)))
        m.goto(INDEX + '#civil-sucessoes'); m.wait_for_timeout(300); m.click('.ls-btn'); m.wait_for_timeout(300)
        check(not m.evaluate("document.querySelector('.drawer').classList.contains('docked')") and m.get_attribute('.drawer', 'aria-modal') == 'true', '%dpx: painel deveria sobrepor (modal)' % w)
        dw = m.evaluate("document.querySelector('.drawer').getBoundingClientRect().width")
        check(dw <= w + 1 and (w > 640 or dw >= w - 1), '%dpx: largura do painel inadequada (%d)' % (w, dw))
        check(m.evaluate("document.documentElement.scrollWidth") <= w + 1, '%dpx: rolagem horizontal com o painel aberto' % w)
        m.close()

    print('17. Console')
    check(not erros_console, 'erros de console: %s' % erros_console[:3])
    b.close()

print('\n%d verificações aprovadas, %d falha(s).' % (ok[0], len(falhas)))
sys.exit(1 if falhas else 0)
