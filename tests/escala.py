"""ARQ-0 e ARQ-3. Mede o catálogo no HTML avulso sem incluir módulos fictícios na distribuição.

Execute npm run offline e python tests/escala.py. A saída JSON inclui o inventário real
e as dimensões do catálogo. As cópias compartilham conteúdo e não simulam custo de carga.
"""
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = 'http://127.0.0.1/LUME-Lab.html'
BOOT = '<script>LUME.ui.boot();</script>'
AMPLIAR = """<script>
(() => {
  const r = LUME.registry, originais = r.order.map(id => r.get(id));
  for (let i = originais.length; i < TOTAL; i++) {
    const m = originais[i % originais.length];
    r.register({...m, id: m.area + '.simulado' + i, divergencias: []});
  }
})();
LUME.ui.boot();</script>"""

INVENTARIO = """() => {
  const r = LUME.registry;
  return r.order.map(id => {
    const m = r.get(id), rota = r.route(id);
    const casos = m.views.flatMap(v => [...v.rounds || [], ...(v.caseGroups || []).flat()]);
    const regras = new Set(m.rules.flatMap(regra => (regra.say || []).flatMap(s => s.b || [])));
    const fontes = [...new Set(casos.flatMap(c => c.basis || []))];
    return {
      id, rota, chave: 'lume.lab.' + id, campos: m.vars.map(v => v.id),
      exercicios: casos.map(c => c.id), fontes, somenteExercicios: fontes.filter(n => !regras.has(n))
    };
  });
}"""

MEDIDAS = """() => ({
  modulos: LUME.registry.order.length,
  links: document.querySelectorAll('#side-nav .nav-i').length,
  cartoes: document.querySelectorAll('.home a.labcard').length,
  elementos: document.querySelectorAll('*').length,
  altura: document.documentElement.scrollHeight
})"""


# Duas chamadas de requestAnimationFrame incluem a oportunidade de pintura após o input.
BUSCAS = """async () => {
  const campo = document.querySelector('.cat-busca');
  const consultas = ['prescricao', 'PAD', 'inventario', 'prazos', 'agravo de instrumento',
                     'sucessao', 'controle', 'inexistente', 'penal', ''];
  const quadro = () => new Promise(resolve => requestAnimationFrame(resolve));
  const tempos = [];
  for (let i = 0; i < 4; i++) {
    for (const q of consultas) {
      campo.value = q;
      const inicio = performance.now();
      campo.dispatchEvent(new Event('input', {bubbles: true}));
      await quadro();
      await quadro();
      if (i) tempos.push(+(performance.now() - inicio).toFixed(1));
      if (document.querySelectorAll('.labcard').length > 24) throw Error('Lote excedido');
    }
  }
  return tempos;
}"""


def conferir_catalogo(page, dados):
    page.evaluate("location.hash = 'laboratorios'")
    page.locator('.cat-total').wait_for()
    cartoes = page.locator('.labcard')
    dados['lote'] = cartoes.count()
    if dados['links'] != 5 or dados['cartoes'] or dados['lote'] != min(dados['modulos'], 24):
        raise ValueError(dados)
    if dados['modulos'] < 500:
        return
    tempos = page.evaluate(BUSCAS)
    dados['buscasMs'] = tempos
    dados['p95Ms'] = sorted(tempos)[28]  # teto de 0,95 × 30, contando a partir de 1
    busca = page.get_by_role('searchbox')
    busca.fill('prescricao')
    page.get_by_role('button', name='Próxima').press('Enter')
    alvo = cartoes.nth(15)
    alvo.evaluate("e => e.scrollIntoView({block:'center', behavior:'instant'})")
    y = page.evaluate('scrollY')
    rota = alvo.get_attribute('href')
    alvo.press('Enter')
    page.locator('.mod-head').wait_for()
    if not page.url.endswith(rota):
        raise ValueError(rota)
    page.go_back()
    page.locator('.cat-total').wait_for()
    if (not alvo.evaluate('e => document.activeElement === e') or alvo.get_attribute('href') != rota
            or abs(y - page.evaluate('scrollY')) > 1 or busca.input_value() != 'prescricao'):
        raise ValueError('Falha ao retomar o laboratório no segundo lote')
    page.reload()
    page.locator('.cat-total').wait_for()


def medir(browser, html, total):
    context = browser.new_context(offline=True)
    erros = []
    try:
        def responder(rota):
            if rota.request.url == URL:
                rota.fulfill(body=html, content_type='text/html; charset=utf-8')
            else:
                erros.append(rota.request.url)
                rota.abort()

        context.route('**/*', responder)
        page = context.new_page()
        page.set_default_timeout(5000)
        page.on('pageerror', lambda erro: erros.append(str(erro)))
        page.goto(URL + '#home')
        page.locator('.home').wait_for()
        medidas = []
        for largura in (375, 1280):
            page.set_viewport_size({'width': largura, 'height': 812})
            dados = page.evaluate(MEDIDAS)
            if total and dados['modulos'] != total:
                raise ValueError(f'Esperados {total} módulos, encontrados {dados["modulos"]}')
            conferir_catalogo(page, dados)
            page.evaluate("location.hash = 'home'")
            page.locator('.home').wait_for()
            medidas.append({'largura': largura, **dados})
        inventario = [] if total else page.evaluate(INVENTARIO)
        if erros:
            raise RuntimeError(erros)
        return medidas, inventario
    finally:
        context.close()


def main():
    arquivo = Path(os.getenv('LUME_HTML') or Path(__file__).resolve().parents[1] / 'dist/LUME-Lab.html')
    html = arquivo.read_text(encoding='utf-8')
    if html.count(BOOT) != 1:
        raise ValueError('Confira o ponto de inicialização do HTML avulso')
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        medidas, modulos = medir(browser, html, None)
        for total in (100, 500):
            if total > len(modulos):
                simulacao = html.replace(BOOT, AMPLIAR.replace('TOTAL', str(total)))
                medidas.extend(medir(browser, simulacao, total)[0])
        print(json.dumps(dict(chromium=browser.version, medidas=medidas, modulos=modulos),
                         ensure_ascii=False, indent=2))
        browser.close()


if __name__ == '__main__':
    main()
