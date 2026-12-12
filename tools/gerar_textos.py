#!/usr/bin/env python3
"""Gera js/data/textos.js (texto literal das normas e lei seca por instituto) a partir de fontes oficiais.

Ferramenta editorial: roda fora do navegador e não é dependência do Lab.
  python3 tools/gerar_textos.py [pasta_cache]
Fontes:
  - normas.leg.br (JSON-LD por dispositivo, versões datadas, licença CC BY 4.0): CC, CF, CPC.
  - API de Dados Abertos do Senado: nome da lei alteradora de cada versão (datAssinatura = data da versão).
  - Textos sem estrutura no normas.leg.br (Lei 9.278/1996) e teses do STF entram de TEXTO_MANUAL, com a fonte conferida.
Regra: a versão vigente é a de data mais recente; as anteriores vão para o histórico do dispositivo.
"""
import json, os, re, sys, time, urllib.request, urllib.parse
from datetime import date

HOJE = date.today().isoformat()
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '.cache')
os.makedirs(CACHE, exist_ok=True)
UA = {'User-Agent': 'LUME-Lab-gerador/0.1 (ferramenta editorial)', 'Accept': 'application/json'}

DIPLOMAS = {
    'cc': {'urn': 'urn:lex:br:federal:lei:2002-01-10;10406', 'nome': 'Código Civil', 'senado': ('LEI', 10406, 2002), 'sigla': 'CC'},
    'cf': {'urn': 'urn:lex:br:federal:constituicao:1988-10-05;1988', 'nome': 'Constituição Federal', 'senado': None, 'sigla': 'CF'},
    'cpc': {'urn': 'urn:lex:br:federal:lei:2015-03-16;13105', 'nome': 'Código de Processo Civil', 'senado': ('LEI', 13105, 2015), 'sigla': 'CPC'},
}
FONTE_NL = 'normas.leg.br (Congresso Nacional), texto por dispositivo em JSON-LD, licença CC BY 4.0; versão vigente em ' + '/'.join(reversed(HOJE.split('-')))

# (chave, diploma, prefixo do dispositivo no normas.leg.br, rótulo)
DISPOSITIVOS = [('cf:5-xxx', 'cf', 'art5_cpt_inc30', 'Art. 5º, XXX'), ('cf:226-3', 'cf', 'art226_par3', 'Art. 226, § 3º'),
                ('cc:1641', 'cc', 'art1641', 'Art. 1.641'), ('cc:1790', 'cc', 'art1790', 'Art. 1.790'), ('cc:1822', 'cc', 'art1822', 'Art. 1.822')] \
    + [('cc:%d' % a, 'cc', 'art%d' % a, 'Art. %d.%03d' % (a // 1000, a % 1000)) for a in [1314, 1658, 1659, 1660, 1667, 1668, *range(1672, 1680), *range(1684, 1688), *range(1829, 1857)]] \
    + [('cpc:610', 'cpc', 'art610', 'Art. 610')] \
    + [('cc:%d' % a, 'cc', 'art%d' % a, 'Art. %d.%03d' % (a // 1000, a % 1000)) for a in [1792, 1795, 1796, 1800, 1804, 1806, 1807, 1810, 1811, 1813, 1814, 1815, 1816, 1818, 1820, 1824,
        1857, 1859, 1909, 1961, 1962, 1963, 1964, 1965, 1966, 1967, 1992, 1994, 1996, *range(2002, 2013), 2027, 2028]] \
    + [('cc:1815-A', 'cc', 'art1815-1', 'Art. 1.815-A'), ('cc:8', 'cc', 'art8', 'Art. 8º'), ('cc:132', 'cc', 'art132', 'Art. 132'),
       ('cc:198', 'cc', 'art198', 'Art. 198'), ('cc:205', 'cc', 'art205', 'Art. 205'), ('cc:208', 'cc', 'art208', 'Art. 208'), ('cc:544', 'cc', 'art544', 'Art. 544'), ('cc:549', 'cc', 'art549', 'Art. 549')] \
    + [('cpc:%d' % a, 'cpc', 'art%d' % a, 'Art. %d' % a) for a in [611, 615, 628, 639, 640, 657, 658, 668, 736, 975]] \
    + [('cc:%d' % a, 'cc', 'art%d' % a, 'Art. %d.%03d' % (a // 1000, a % 1000)) for a in [1848, 1858, 1860, 1861, 1862, 1864, 1865, 1868, 1875, 1876, 1877, 1878, 1879, 1968, 1973, 1974, 1975]] \
    + [('cc:%d' % a, 'cc', 'art%d' % a, 'Art. %d.%03d' % (a // 1000, a % 1000)) for a in [1784, 1785, 1787, 1793, 1794, 1798, 1799, 1805, 1808, 1809, 1812, 1817]] \
    + [('cc:2', 'cc', 'art2', 'Art. 2º'), ('cc:80', 'cc', 'art80', 'Art. 80'), ('cc:166', 'cc', 'art166', 'Art. 166'), ('cpc:792', 'cpc', 'art792', 'Art. 792')] \
    + [('cc:%d' % a, 'cc', 'art%d' % a, 'Art. %d.%03d' % (a // 1000, a % 1000)) for a in [2015, 2016, 2017, 2019, 2021, 2022]] \
    + [('cpc:%d' % a, 'cpc', 'art%d' % a, 'Art. %d' % a) for a in [612, 617, 642, 654, 659, 662, 664, 665, 669]]

TEXTO_MANUAL = {
    'l9278:7': {'dip': 'Lei 9.278/1996', 'rot': 'Art. 7º', 'urn': 'urn:lex:br:federal:lei:1996-05-10;9278!art7',
                'partes': [{'id': 'cpt', 'rot': '', 'txt': 'Dissolvida a união estável por rescisão, a assistência material prevista nesta Lei será prestada por um dos conviventes ao que dela necessitar, a título de alimentos.'},
                           {'id': 'par1u', 'rot': 'Parágrafo único.', 'txt': 'Dissolvida a união estável por morte de um dos conviventes, o sobrevivente terá direito real de habitação, enquanto viver ou não constituir nova união ou casamento, relativamente ao imóvel destinado à residência da família.'}],
                'fonte': 'Planalto, texto da Lei 9.278/1996 (o normas.leg.br não tem o texto estruturado desta lei); sem anotação de revogação no art. 7º', 'url': 'https://www.planalto.gov.br/ccivil_03/leis/l9278.htm'},
    'tese:809': {'dip': 'STF', 'rot': 'Tema 809 da repercussão geral (RE 878.694)', 'urn': None,
                 'partes': [{'id': 'tese', 'rot': 'Tese:', 'txt': 'No sistema constitucional vigente, é inconstitucional a distinção de regimes sucessórios entre cônjuges e companheiros, devendo ser aplicado, em ambos os casos, o regime estabelecido no art. 1.829 do CC/2002.'}],
                 'fonte': 'STF, acórdão dos ED no RE 878.694/MG (Plenário, 19 a 25/10/2018), que transcreve a tese; autenticação pelo código B462-A810-8BD9-145B', 'url': 'http://www.stf.jus.br/portal/autenticacao/autenticarDocumento.asp',
                 'nota': 'A mesma tese foi fixada, no mesmo julgamento, para a união estável homoafetiva (Tema 498, RE 646.721).'},
    'tese:1236': {'dip': 'STF', 'rot': 'Tema 1.236 da repercussão geral (ARE 1.309.642)', 'urn': None,
                  'partes': [{'id': 'tese', 'rot': 'Tese:', 'txt': 'Nos casamentos e uniões estáveis envolvendo pessoa maior de 70 anos, o regime de separação de bens previsto no art. 1.641, II, do Código Civil, pode ser afastado por expressa manifestação de vontade das partes, mediante escritura pública.'}],
                  'fonte': 'STF, extrato de ata do ARE 1.309.642 de 1º/2/2024 (Plenário, unanimidade); autenticação pelo código 53E6-CDB9-8E68-B257', 'url': 'http://www.stf.jus.br/portal/autenticacao/autenticarDocumento.asp'},
}
NOTAS = {'cc:1790': 'Nota do laboratório: dispositivo declarado inconstitucional pelo STF (Temas 809 e 498). Aplica-se ao companheiro o regime do art. 1.829. O texto permanece publicado e é exibido para estudo.'}

# norma da base -> dispositivos com texto literal
NORMA_TEXTO = {'cc1815a': ['cc:1815-A'], 'cc1800': ['cc:1800'],
               **{'cc%d' % a: ['cc:%d' % a] for a in [8, 132, 198, 205, 208, 544, 549, 1792, 1795, 1796, 1804, 1806, 1807, 1810, 1811, 1813, 1814, 1815, 1816, 1820, 1824, 1847, 1849, 1850,
                                                       1854, 1857, 1859, 1909, 1961, 1964, 1965, 1966, 1967, 1992, 1994, 1996, *range(2002, 2008), 2010, 2011, 2012, 2027, 2028]},
               **{'cpc%d' % a: ['cpc:%d' % a] for a in [611, 615, 628, 639, 640, 657, 658, 668, 736, 975]},
               **{'cc%d' % a: ['cc:%d' % a] for a in [1848, 1860, 1861, 1864, 1865, 1868, 1875, 1876, 1877, 1878, 1879, 1962, 1963, 1968, 1973, 1974, 1975]},
               **{'cc%d' % a: ['cc:%d' % a] for a in [2, 80, 166, 1784, 1785, 1787, 1793, 1794, 1798, 1799, 1805, 1808, 1809, 1812, 1817, 1818]}, 'cpc792': ['cpc:792'],
               **{'cc%d' % a: ['cc:%d' % a] for a in [2016, 2017, 2019, 2021, 2022]}, **{'cpc%d' % a: ['cpc:%d' % a] for a in [612, 617, 642, 654, 659, 662, 664, 665, 669]},
               'cf5-xxx': ['cf:5-xxx'], 'cf226-3': ['cf:226-3'], 'cc1641': ['cc:1641'], 'cc1822': ['cc:1822'], 'cpc610': ['cpc:610'], 'l9278-7': ['l9278:7'],
               'cc1845': ['cc:1845'], 'cc1846': ['cc:1846'], 'stf-t809': ['tese:809'], 'stf-t498': ['tese:809'], 'stf-t1236': ['tese:1236']}
for a in [1829, 1830, 1831, 1832, 1833, 1835, 1836, 1837, 1838, 1839, 1840, 1841, 1842, 1843, 1844, 1851, 1852, 1853, 1855]:  # só as que existem na base
    NORMA_TEXTO['cc%d' % a] = ['cc:%d' % a]

LEI_SECA = {'civil.inventario': {
    'titulo': 'Lei seca do instituto: inventário e partilha',
    'criterio': 'Artigos que o laboratório de inventário e partilha usa: via e prazo do inventário, inventariante, ritos, dívidas, sobrepartilha e ataque à partilha.',
    'blocos': [
        {'t': 'CPC · Via e prazo do inventário', 'itens': ['cpc:610', 'cpc:611', 'cpc:612']},
        {'t': 'CPC · Inventariante e herdeiro preterido', 'itens': ['cpc:617', 'cpc:628']},
        {'t': 'CPC · Dívidas e julgamento da partilha', 'itens': ['cpc:642', 'cpc:654']},
        {'t': 'CPC · Arrolamentos', 'itens': ['cpc:659', 'cpc:662', 'cpc:664', 'cpc:665']},
        {'t': 'CPC · Invalidade da partilha e sobrepartilha', 'itens': ['cpc:657', 'cpc:658', 'cpc:669', 'cpc:975']},
        {'t': 'Código Civil · Partilha', 'itens': ['cc:2015', 'cc:2016', 'cc:2017', 'cc:2019', 'cc:2021', 'cc:2022', 'cc:2027']},
        {'t': 'Código Civil · Sonegados e prescrição', 'itens': ['cc:1992', 'cc:205']},
    ]},
    'civil.sucessaogeral': {
    'titulo': 'Lei seca do instituto: sucessão em geral',
    'criterio': 'Artigos que o laboratório de sucessão em geral usa: abertura, legitimação para suceder, aceitação e renúncia, cessão de direitos hereditários e exclusão por indignidade.',
    'blocos': [
        {'t': 'Código Civil · Personalidade e nascituro', 'itens': ['cc:2']},
        {'t': 'Código Civil · Abertura da sucessão e responsabilidade pelas dívidas', 'itens': ['cc:1784', 'cc:1785', 'cc:1787', 'cc:1792']},
        {'t': 'Código Civil · Cessão de direitos hereditários', 'itens': ['cc:80', 'cc:1793', 'cc:1794', 'cc:1795']},
        {'t': 'Código Civil · Vocação hereditária', 'itens': ['cc:1798', 'cc:1799', 'cc:1800']},
        {'t': 'Código Civil · Aceitação e renúncia da herança', 'itens': ['cc:1804', 'cc:1805', 'cc:1806', 'cc:1807', 'cc:1808', 'cc:1809', 'cc:1810', 'cc:1811', 'cc:1812', 'cc:1813']},
        {'t': 'Código Civil · Excluídos da sucessão', 'itens': ['cc:1814', 'cc:1815', 'cc:1815-A', 'cc:1816', 'cc:1817', 'cc:1818']},
        {'t': 'Código Civil e CPC · Forma e fraude à execução', 'itens': ['cc:166', 'cpc:792']},
    ]},
    'civil.testamentaria': {
    'titulo': 'Lei seca do instituto: sucessão testamentária',
    'criterio': 'Artigos que o laboratório de sucessão testamentária usa: legítima e liberdade de testar, capacidade, formas ordinárias, redução das disposições, deserdação e rompimento.',
    'blocos': [
        {'t': 'Código Civil · Herdeiros necessários e legítima', 'itens': ['cc:1845', 'cc:1846', 'cc:1847', 'cc:1848', 'cc:1849', 'cc:1850']},
        {'t': 'Código Civil · Testamento e capacidade de testar', 'itens': ['cc:1857', 'cc:1858', 'cc:1859', 'cc:1860', 'cc:1861']},
        {'t': 'Código Civil · Formas ordinárias do testamento', 'itens': ['cc:1862', 'cc:1864', 'cc:1865', 'cc:1868', 'cc:1875', 'cc:1876', 'cc:1877', 'cc:1878', 'cc:1879']},
        {'t': 'Código Civil · Anulação de disposições', 'itens': ['cc:1909']},
        {'t': 'Código Civil · Deserdação', 'itens': ['cc:1814', 'cc:1816', 'cc:1961', 'cc:1962', 'cc:1963', 'cc:1964', 'cc:1965']},
        {'t': 'Código Civil · Redução das disposições testamentárias', 'itens': ['cc:1966', 'cc:1967', 'cc:1968']},
        {'t': 'Código Civil · Rompimento do testamento', 'itens': ['cc:1973', 'cc:1974', 'cc:1975']},
    ]},
    'civil.sucessoes': {
    'titulo': 'Lei seca do instituto: sucessão legítima',
    'criterio': 'Artigos do laboratório e das calculadoras de partilha, legítima e prazos, capítulos sucessórios relacionados e teses do STF. Inclui o art. 1.790, declarado inconstitucional, porque a tese dos Temas 809 e 498 só se entende com ele.',
    'blocos': [
        {'t': 'Constituição Federal', 'itens': ['cf:5-xxx', 'cf:226-3']},
        {'t': 'Código Civil · Da sucessão em geral e da herança jacente', 'itens': ['cc:1790', 'cc:1822']},
        {'t': 'Código Civil · Da ordem da vocação hereditária (arts. 1.829 a 1.844)', 'itens': ['cc:%d' % a for a in range(1829, 1845)]},
        {'t': 'Código Civil · Dos herdeiros necessários (arts. 1.845 a 1.850)', 'itens': ['cc:%d' % a for a in range(1845, 1851)]},
        {'t': 'Código Civil · Do direito de representação (arts. 1.851 a 1.856)', 'itens': ['cc:%d' % a for a in range(1851, 1857)]},
        {'t': 'Código Civil · Herança, aceitação, renúncia e cessão', 'itens': ['cc:%d' % a for a in [1792, 1795, 1796, 1804, 1806, 1807, 1810, 1811, 1813]]},
        {'t': 'Código Civil · Dos excluídos da sucessão (indignidade)', 'itens': ['cc:1814', 'cc:1815', 'cc:1815-A', 'cc:1816', 'cc:1818']},
        {'t': 'Código Civil · Herança jacente e petição de herança', 'itens': ['cc:1820', 'cc:1824']},
        {'t': 'Código Civil · Testamento, deserdação e redução das disposições', 'itens': ['cc:%d' % a for a in [1800, 1857, 1859, 1909, 1961, 1962, 1963, 1964, 1965, 1966, 1967]]},
        {'t': 'Código Civil · Sonegados, colação e partilha', 'itens': ['cc:%d' % a for a in [544, 549, 1992, 1994, 1996, *range(2002, 2013), 2027]]},
        {'t': 'Código Civil · Contagem e curso dos prazos', 'itens': ['cc:8', 'cc:132', 'cc:198', 'cc:205', 'cc:208', 'cc:2028']},
        {'t': 'Código Civil · Copropriedade', 'itens': ['cc:1314']},
        {'t': 'Código Civil · Separação de bens', 'itens': ['cc:1641', 'cc:1687']},
        {'t': 'Código Civil · Comunhão parcial', 'itens': ['cc:1658', 'cc:1659', 'cc:1660']},
        {'t': 'Código Civil · Comunhão universal', 'itens': ['cc:1667', 'cc:1668']},
        {'t': 'Código Civil · Participação final nos aquestos', 'itens': ['cc:%d' % a for a in [*range(1672, 1680), *range(1684, 1687)]]},
        {'t': 'Código de Processo Civil', 'itens': ['cpc:%d' % a for a in [610, 611, 615, 628, 639, 640, 657, 658, 668, 975]]},
        {'t': 'Legislação especial', 'itens': ['l9278:7']},
        {'t': 'Teses de repercussão geral do STF', 'tipo': 'juris', 'itens': ['tese:809', 'tese:1236']},
    ]}}


def get(url, nome):
    p = os.path.join(CACHE, nome)
    if os.path.exists(p): return json.load(open(p))
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=300) as r: body = r.read().decode('utf-8')
    open(p, 'w').write(body); time.sleep(0.5)
    return json.loads(body)


def limpa(t):
    t = re.sub(r'<[^>]+>', '', t or ''); t = re.sub(r'\s+', ' ', t).strip()
    return t


def indice(d):
    """legislationIdentifier sem versão -> lista de versões [{data, tipo, rot, txt}] ordenada por data."""
    out = {}
    def walk(o):
        if isinstance(o, dict):
            li = o.get('legislationIdentifier'); we = o.get('workExample')
            if isinstance(li, str) and '!' in li and we:
                for w in (we if isinstance(we, list) else [we]):
                    if not isinstance(w, dict): continue
                    out.setdefault(li.split('!')[1], []).append({'data': w.get('legislationDate'), 'tipo': w.get('legislationType'), 'rot': w.get('name'), 'txt': limpa(w.get('text'))})
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(d)
    for k in out:
        vs = {(v['data'], v['tipo']): v for v in out[k]}  # remove duplicatas
        out[k] = sorted(vs.values(), key=lambda v: v['data'] or '')
    return out


def alteradoras(dip):
    s = DIPLOMAS[dip]['senado']
    if not s: return {}
    d = get('https://legis.senado.leg.br/dadosabertos/legislacao/%s/%d/%d.json' % s, 'senado_%s.json' % dip)['DetalheDocumento']['documentos']['documento'][0]
    vs = d['vides']['vide']; vs = vs if isinstance(vs, list) else [vs]
    m = {}
    for v in vs:
        if v.get('datAssinatura'):
            dd, mm, aa = v['datAssinatura'].split('/'); m.setdefault('%s-%s-%s' % (aa, mm, dd), v.get('nomeNormaPosterior'))
    return m


def main():
    idx, alt, textos = {}, {}, {}
    for dip, cfg in DIPLOMAS.items():
        d = get('https://normas.leg.br/api/public/normas?urn=%s&tipo_documento=maior-detalhe' % urllib.parse.quote(cfg['urn'], safe=':;'), 'normas_%s.json' % dip)
        idx[dip] = indice(d); alt[dip] = alteradoras(dip)
    ROT = {'Original_Version': 'redação original', 'Text_Change_Version': 'nova redação', 'Repeal_Version': 'revogação', 'Renumbering_Version': 'renumeração',
           'Applicability_Suppression_Version': 'suspensão de aplicabilidade', 'Court_Decision_Version': 'decisão judicial'}
    for chave, dip, pref, rot in DISPOSITIVOS:
        I = idx[dip]
        ks = sorted([k for k in I if k == pref or k.startswith(pref + '_')], key=lambda k: [int(x) if x.isdigit() else x for x in re.findall(r'\d+|\D+', k)])
        partes = []
        for k in ks:
            vs = [v for v in I[k] if v['txt']]
            if not vs: continue
            atual = vs[-1]
            parte = {'id': k[len(pref):].lstrip('_') or 'cpt', 'rot': (atual['rot'] or '').strip() if k != pref + '_cpt' and k != pref else '', 'txt': atual['txt']}
            if len(vs) > 1:
                parte['hist'] = [{'data': v['data'], 'tipo': ROT.get(v['tipo'], v['tipo']), 'txt': v['txt'], 'por': alt[dip].get(v['data'])} for v in vs]
                parte['desde'] = atual['data']
            partes.append(parte)
        if not partes: raise SystemExit('sem texto para %s (%s)' % (chave, pref))
        if pref.startswith('art5_') or pref.startswith('art226_'):
            for p in partes: p['rot'] = ''  # inciso ou parágrafo isolado: o rótulo vai no título
        textos[chave] = {'dip': DIPLOMAS[dip]['nome'], 'sigla': DIPLOMAS[dip]['sigla'], 'rot': rot, 'urn': DIPLOMAS[dip]['urn'] + '!' + pref, 'partes': partes,
                         'fonte': FONTE_NL, 'url': 'https://normas.leg.br/?urn=' + DIPLOMAS[dip]['urn'], 'conf': HOJE}
        if chave in NOTAS: textos[chave]['nota'] = NOTAS[chave]
    for chave, t in TEXTO_MANUAL.items():
        textos[chave] = dict(t, conf=HOJE)
    for nid, ks in NORMA_TEXTO.items():
        for k in ks:
            if k not in textos: raise SystemExit('NORMA_TEXTO aponta para dispositivo sem texto: %s -> %s' % (nid, k))
    out = os.path.join(os.path.dirname(__file__), '..', 'js', 'data', 'textos.js')
    js = ('/* Gerado por tools/gerar_textos.py em %s. Não editar à mão: rode o gerador.\n'
          '   Texto literal das normas (fonte oficial, versão vigente e histórico) e lei seca por instituto. */\n'
          '(function (G) {\n  var L = G.LUME = G.LUME || {};\n'
          '  L.textos = %s;\n  L.normaTexto = %s;\n  L.leiSeca = %s;\n})(typeof window !== \'undefined\' ? window : globalThis);\n') % (
        HOJE, json.dumps(textos, ensure_ascii=False, indent=1), json.dumps(NORMA_TEXTO, ensure_ascii=False), json.dumps(LEI_SECA, ensure_ascii=False, indent=1))
    open(out, 'w').write(js)
    n = sum(len(t['partes']) for t in textos.values()); h = [k for k, t in textos.items() if any('hist' in p for p in t['partes'])]
    print('textos: %d dispositivos, %d partes; com histórico de redação: %s' % (len(textos), n, ', '.join(h) or 'nenhum'))


if __name__ == '__main__':
    main()
