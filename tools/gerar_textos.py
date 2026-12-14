#!/usr/bin/env python3
"""Gera js/data/textos.js (texto literal das normas e lei seca por instituto) a partir de fontes oficiais.

Ferramenta editorial: roda fora do navegador e não é dependência do Lab.
  python3 tools/gerar_textos.py [pasta_cache]
  python3 tools/gerar_textos.py --offline  # reutiliza textos e datas já registrados no acervo
Fontes:
  - normas.leg.br (JSON-LD por dispositivo, versões datadas, licença CC BY 4.0): CC, CF, CPC.
  - API de Dados Abertos do Senado: nome da lei alteradora de cada versão (datAssinatura = data da versão).
  - Textos da Câmara (CPC, CPP, arts. 311 e 316, e Lei Maria da Penha, art. 20), Lei 9.278/1996 e teses do STF entram de TEXTO_MANUAL, com a fonte conferida.
Regra: a versão vigente é a de data mais recente; as anteriores vão para o histórico do dispositivo.
"""
import html, json, os, re, sys, time, urllib.request, urllib.parse
from datetime import date

HOJE = date.today().isoformat()
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '.cache')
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
    + [('cpc:%d' % a, 'cpc', 'art%d' % a, 'Art. %d' % a) for a in [506, 611, 615, 628, 639, 640, 657, 658, 668, 736, 975]] \
    + [('cc:%d' % a, 'cc', 'art%d' % a, 'Art. %d.%03d' % (a // 1000, a % 1000)) for a in [1848, 1858, 1860, 1861, 1862, 1864, 1865, 1868, 1875, 1876, 1877, 1878, 1879, 1968, 1973, 1974, 1975]] \
    + [('cc:%d' % a, 'cc', 'art%d' % a, 'Art. %d.%03d' % (a // 1000, a % 1000)) for a in [1784, 1785, 1787, 1793, 1794, 1798, 1799, 1805, 1808, 1809, 1812, 1817]] \
    + [('cc:2', 'cc', 'art2', 'Art. 2º'), ('cc:80', 'cc', 'art80', 'Art. 80'), ('cc:166', 'cc', 'art166', 'Art. 166'), ('cpc:792', 'cpc', 'art792', 'Art. 792')] \
    + [('cc:%d' % a, 'cc', 'art%d' % a, 'Art. %d.%03d' % (a // 1000, a % 1000)) for a in [2015, 2016, 2017, 2019, 2021, 2022]] \
    + [('cpc:%d' % a, 'cpc', 'art%d' % a, 'Art. %d' % a) for a in [612, 617, 642, 654, 659, 662, 664, 665, 669]] \
    + [('cc:3', 'cc', 'art3', 'Art. 3º'), ('cc:4', 'cc', 'art4', 'Art. 4º'), ('cc:151', 'cc', 'art151', 'Art. 151'), ('cpc:949', 'cpc', 'art949', 'Art. 949'),
       ('cf:220-6', 'cf', 'art220_par6', 'Art. 220, § 6º')]

# C5 · Invalidade e ação pauliana
CC_INVALIDADE = [158, 165, 167, 168, 169, 170, 171, 172, 177, 178, 182, 1245, 1246]
DISPOSITIVOS += [('cc:%d' % a, 'cc', 'art%d' % a, 'Art. ' + format(a, ',').replace(',', '.')) for a in CC_INVALIDADE]
DISPOSITIVOS.append(('cc:206-3', 'cc', 'art206_par3', 'Art. 206, § 3º'))
CPC_CONTRASTE = [303, 304, 1009, 1015]
DISPOSITIVOS.extend(('cpc:%d' % a, 'cpc', 'art%d' % a, 'Art. ' + format(a, ',').replace(',', '.')) for a in CPC_CONTRASTE)
DISPOSITIVOS.append(('cpc:790', 'cpc', 'art790', 'Art. 790'))
DISPOSITIVOS.extend(('cf:%d' % a, 'cf', 'art%d' % a, 'Art. %d' % a) for a in [97, 102, 103])

# Diplomas sem texto estruturado no normas.leg.br: usa-se a compilação vigente que o próprio normas.leg.br serve
# (versão 'Current', mantida pela Câmara dos Deputados) e recorta-se o artigo.
COMPILACOES = {
    'l9099': {'urn': 'urn:lex:br:federal:lei:1995-09-26;9099', 'nome': 'Lei 9.099/1995', 'sigla': 'Lei 9.099/1995'},
    'cp': {'urn': 'urn:lex:br:federal:decreto.lei:1940-12-07;2848', 'nome': 'Código Penal', 'sigla': 'CP'},
    'cpp': {'urn': 'urn:lex:br:federal:decreto.lei:1941-10-03;3689', 'nome': 'Código de Processo Penal', 'sigla': 'CPP'},
    'l8112': {'urn': 'urn:lex:br:federal:lei:1990-12-11;8112', 'nome': 'Lei 8.112/1990', 'sigla': 'Lei 8.112/1990'},
    'lei9868': {'urn': 'urn:lex:br:federal:lei:1999-11-10;9868', 'nome': 'Lei 9.868/1999', 'sigla': 'Lei 9.868/1999'},
    'l9605': {'urn': 'urn:lex:br:federal:lei:1998-02-12;9605', 'nome': 'Lei 9.605/1998', 'sigla': 'Lei 9.605/1998'},
}
DISP_COMPILADOS = [('cp:69', 'cp', '69', 'Art. 69'), ('cp:70', 'cp', '70', 'Art. 70'), ('cp:71', 'cp', '71', 'Art. 71'),
                   ('l9099:89', 'l9099', '89', 'Art. 89'), ('cp:10', 'cp', '10', 'Art. 10'), ('cp:180', 'cp', '180', 'Art. 180'), ('cpp:282', 'cpp', '282', 'Art. 282'), ('cpp:310', 'cpp', '310', 'Art. 310'),
                   ('cpp:312', 'cpp', '312', 'Art. 312'), ('cpp:319', 'cpp', '319', 'Art. 319'), ('l8112:238', 'l8112', '238', 'Art. 238'), ('l9605:34', 'l9605', '34', 'Art. 34')]
DISP_COMPILADOS += [('lei9868:2', 'lei9868', '2', 'Art. 2º'), ('lei9868:14', 'lei9868', '14', 'Art. 14'),
                    ('l8112:142', 'l8112', '142', 'Art. 142'), ('l8112:152', 'l8112', '152', 'Art. 152'), ('l8112:167', 'l8112', '167', 'Art. 167')]

TEXTO_MANUAL = {
    'cpp:311': {'dip': 'Código de Processo Penal', 'sigla': 'CPP', 'rot': 'Art. 311', 'urn': 'urn:lex:br:federal:decreto.lei:1941-10-03;3689!art311',
        'partes': [{'id': 'cpt', 'rot': '', 'txt': 'Em qualquer fase da investigação policial ou do processo penal, caberá a prisão preventiva decretada pelo juiz, a requerimento do Ministério Público, do querelante ou do assistente, ou por representação da autoridade policial.'}],
        'fonte': 'Câmara dos Deputados, legislação atualizada', 'url': 'https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-3689-3-outubro-1941-322206-normaatualizada-pe.html', 'conf': '2026-12-14'},
    'cpp:316': {'dip': 'Código de Processo Penal', 'sigla': 'CPP', 'rot': 'Art. 316', 'urn': 'urn:lex:br:federal:decreto.lei:1941-10-03;3689!art316',
        'partes': [{'id': 'cpt', 'rot': '', 'txt': 'O juiz poderá, de ofício ou a pedido das partes, revogar a prisão preventiva se, no correr da investigação ou do processo, verificar a falta de motivo para que ela subsista, bem como novamente decretá-la, se sobrevierem razões que a justifiquem.'},
                   {'id': 'par1u', 'rot': 'Parágrafo único.', 'txt': 'Decretada a prisão preventiva, deverá o órgão emissor da decisão revisar a necessidade de sua manutenção a cada 90 (noventa) dias, mediante decisão fundamentada, de ofício, sob pena de tornar a prisão ilegal.'}],
        'fonte': 'Câmara dos Deputados, legislação atualizada', 'url': 'https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-3689-3-outubro-1941-322206-normaatualizada-pe.html', 'conf': '2026-12-14'},
    'lmp:20': {'dip': 'Lei Maria da Penha', 'sigla': 'Lei 11.340/2006', 'rot': 'Art. 20', 'urn': 'urn:lex:br:federal:lei:2006-08-07;11340!art20',
        'partes': [{'id': 'cpt', 'rot': '', 'txt': 'Em qualquer fase do inquérito policial ou da instrução criminal, caberá a prisão preventiva do agressor, decretada pelo juiz, de ofício, a requerimento do Ministério Público ou mediante representação da autoridade policial.'},
                   {'id': 'par1u', 'rot': 'Parágrafo único.', 'txt': 'O juiz poderá revogar a prisão preventiva se, no curso do processo, verificar a falta de motivo para que subsista, bem como de novo decretá-la, se sobrevierem razões que a justifiquem.'}],
        'fonte': 'Câmara dos Deputados, legislação atualizada', 'url': 'https://www2.camara.leg.br/legin/fed/lei/2006/lei-11340-7-agosto-2006-545133-normaatualizada-pl.html', 'conf': '2026-12-14'},
    'l9278:7': {'dip': 'Lei 9.278/1996', 'rot': 'Art. 7º', 'urn': 'urn:lex:br:federal:lei:1996-05-10;9278!art7',
                'partes': [{'id': 'cpt', 'rot': '', 'txt': 'Dissolvida a união estável por rescisão, a assistência material prevista nesta Lei será prestada por um dos conviventes ao que dela necessitar, a título de alimentos.'},
                           {'id': 'par1u', 'rot': 'Parágrafo único.', 'txt': 'Dissolvida a união estável por morte de um dos conviventes, o sobrevivente terá direito real de habitação, enquanto viver ou não constituir nova união ou casamento, relativamente ao imóvel destinado à residência da família.'}],
                'fonte': 'Planalto, texto da Lei 9.278/1996 (o normas.leg.br não tem o texto estruturado desta lei); sem anotação de revogação no art. 7º', 'url': 'https://www.planalto.gov.br/ccivil_03/leis/l9278.htm', 'conf': '2026-12-11'},
    'tese:809': {'dip': 'STF', 'rot': 'Tema 809 da repercussão geral (RE 878.694)', 'urn': None,
                 'partes': [{'id': 'tese', 'rot': 'Tese:', 'txt': 'No sistema constitucional vigente, é inconstitucional a distinção de regimes sucessórios entre cônjuges e companheiros, devendo ser aplicado, em ambos os casos, o regime estabelecido no art. 1.829 do CC/2002.'}],
                 'fonte': 'STF, acórdão dos ED no RE 878.694/MG (Plenário, 19 a 25/10/2018), que transcreve a tese; autenticação pelo código B462-A810-8BD9-145B', 'url': 'http://www.stf.jus.br/portal/autenticacao/autenticarDocumento.asp',
                 'nota': 'A mesma tese foi fixada, no mesmo julgamento, para a união estável homoafetiva (Tema 498, RE 646.721).', 'conf': '2026-12-11'},
    'tese:1236': {'dip': 'STF', 'rot': 'Tema 1.236 da repercussão geral (ARE 1.309.642)', 'urn': None,
                  'partes': [{'id': 'tese', 'rot': 'Tese:', 'txt': 'Nos casamentos e uniões estáveis envolvendo pessoa maior de 70 anos, o regime de separação de bens previsto no art. 1.641, II, do Código Civil, pode ser afastado por expressa manifestação de vontade das partes, mediante escritura pública.'}],
                  'fonte': 'STF, extrato de ata do ARE 1.309.642 de 1º/2/2024 (Plenário, unanimidade); autenticação pelo código 53E6-CDB9-8E68-B257', 'url': 'http://www.stf.jus.br/portal/autenticacao/autenticarDocumento.asp', 'conf': '2026-12-11'},
    'res35:12-A': {'dip': 'Resolução CNJ 35/2007', 'sigla': 'Res. CNJ 35/2007', 'rot': 'Art. 12-A', 'urn': None, 'partes': [{'id': 'cpt', 'rot': '', 'txt': 'O inventário poderá ser realizado por escritura pública, ainda que inclua interessado menor ou incapaz, desde que o pagamento do seu quinhão hereditário ou de sua meação ocorra em parte ideal em cada um dos bens inventariados e haja manifestação favorável do Ministério Público.'}, {'id': 'par1', 'rot': '§ 1º', 'txt': 'Na hipótese do caput deste artigo é vedada a prática de atos de disposição relativos aos bens ou direitos do interessado menor ou incapaz.'}, {'id': 'par2', 'rot': '§ 2º', 'txt': 'Havendo nascituro do autor da herança, para a lavratura nos termos do caput, aguardar-se-á o registro de seu nascimento com a indicação da parentalidade, ou a comprovação de não ter nascido com vida.'}, {'id': 'par3', 'rot': '§ 3º', 'txt': 'A eficácia da escritura pública do inventário com interessado menor ou incapaz dependerá da manifestação favorável do Ministério Público, devendo o tabelião de notas encaminhar o expediente ao respectivo representante.'}, {'id': 'par4', 'rot': '§ 4º', 'txt': 'Em caso de impugnação pelo Ministério Público ou terceiro interessado, o procedimento deverá ser submetido à apreciação do juízo competente.'}], 'fonte': 'CNJ, Resolução 35/2007, texto compilado até a Resolução 695/2026, p. 5', 'url': 'https://atos.cnj.jus.br/files/compilado133356202608286a918e449c75c.pdf#page=5', 'nota': 'Incluído pela Resolução CNJ 571, de 26/8/2024.', 'conf': '2026-12-11'},
    'res35:12-B': {'dip': 'Resolução CNJ 35/2007', 'sigla': 'Res. CNJ 35/2007', 'rot': 'Art. 12-B', 'urn': None, 'partes': [{'id': 'cpt', 'rot': '', 'txt': 'É autorizado o inventário e a partilha consensuais promovidos extrajudicialmente por escritura pública, ainda que o autor da herança tenha deixando testamento, desde que obedecidos os seguintes requisitos:'}, {'id': 'cpt_inc1', 'rot': 'I –', 'txt': 'os interessados estejam todos representados por advogado devidamente habilitado;'}, {'id': 'cpt_inc2', 'rot': 'II –', 'txt': 'exista expressa autorização do juízo sucessório competente em ação de abertura e cumprimento de testamento válido e eficaz, em sentença transitada em julgado;'}, {'id': 'cpt_inc3', 'rot': 'III –', 'txt': 'todos os interessados sejam capazes e concordes;'}, {'id': 'cpt_inc4', 'rot': 'IV –', 'txt': 'no caso de haver interessados menores ou incapazes, sejam também observadas as exigências do art. 12-A desta Resolução;'}, {'id': 'cpt_inc5', 'rot': 'V –', 'txt': 'nos casos de testamento invalidado, revogado, rompido ou caduco, a invalidade ou ineficácia tenha sido reconhecida por sentença judicial transitada em julgado na ação de abertura e cumprimento de testamento.'}, {'id': 'par1', 'rot': '§ 1º', 'txt': 'Formulado o pedido de escritura pública de inventário e partilha nas hipóteses deste artigo, deve ser apresentada, junto com o pedido, a certidão do testamento e, constatada a existência de disposição reconhecendo filho ou qualquer outra declaração irrevogável, a lavratura de escritura pública de inventário e partilha ficará vedada e o inventário deverá ser feito obrigatoriamente pela via judicial.'}, {'id': 'par2', 'rot': '§ 2º', 'txt': 'Sempre que o tabelião tiver dúvidas quanto ao cabimento da escritura de inventário e partilha consensual, deverá suscitá-la ao juízo competente em matéria de registros públicos.'}], 'fonte': 'CNJ, Resolução 35/2007, texto compilado até a Resolução 695/2026, p. 5–6', 'url': 'https://atos.cnj.jus.br/files/compilado133356202608286a918e449c75c.pdf#page=5', 'nota': 'Incluído pela Resolução CNJ 571, de 26/8/2024. O caput diz "deixando" no texto oficial.', 'conf': '2026-12-11'},
    'res35:15': {'dip': 'Resolução CNJ 35/2007', 'sigla': 'Res. CNJ 35/2007', 'rot': 'Art. 15', 'urn': None, 'partes': [{'id': 'cpt', 'rot': '', 'txt': 'A lavratura das escrituras públicas de inventário e partilha não se condiciona à comprovação do prévio recolhimento do Imposto sobre Transmissão Causa Mortis e Doação (ITCMD).'}, {'id': 'par1', 'rot': '§ 1º', 'txt': 'O tabelião consignará na escritura a declaração das partes, devidamente orientadas pelo(s) seu(s) advogado(s) assistente(s), quanto à ciência da obrigação tributária principal e acessória, e sobre a apuração e recolhimento do ITCMD conforme a legislação estadual ou distrital aplicável, mencionando eventuais isenções ou não incidências.'}, {'id': 'par2', 'rot': '§ 2º', 'txt': 'Não sendo previamente recolhido o ITCMD, deverá o tabelião informar a lavratura da escritura pública de inventário e partilha ao fisco, no prazo de 5 dias, ou conforme dispuser a legislação tributária.'}], 'fonte': 'CNJ, Resolução 35/2007, texto compilado até a Resolução 695/2026, p. 6–7', 'url': 'https://atos.cnj.jus.br/files/compilado133356202608286a918e449c75c.pdf#page=6', 'nota': 'Redação dada pela Resolução CNJ 695, de 26/8/2026; a redação anterior exigia o recolhimento dos tributos antes da escritura.', 'conf': '2026-12-11'},
}
# CPC em vigor nos atos de 2026. A nota sobre o § 6º do art. 1.003 fica fora da transcrição.
CPC_CAMARA = {
    240: [
        ('cpt', '', 'A citação válida, ainda quando ordenada por juízo incompetente, induz litispendência, torna litigiosa a coisa e constitui em mora o devedor, ressalvado o disposto nos arts. 397 e 398 da Lei nº 10.406, de 10 de janeiro de 2002 (Código Civil).'),
        ('par1', '§ 1º', 'A interrupção da prescrição, operada pelo despacho que ordena a citação, ainda que proferido por juízo incompetente, retroagirá à data de propositura da ação.'),
        ('par2', '§ 2º', 'Incumbe ao autor adotar, no prazo de 10 (dez) dias, as providências necessárias para viabilizar a citação, sob pena de não se aplicar o disposto no § 1º.'),
        ('par3', '§ 3º', 'A parte não será prejudicada pela demora imputável exclusivamente ao serviço judiciário.'),
        ('par4', '§ 4º', 'O efeito retroativo a que se refere o § 1º aplica-se à decadência e aos demais prazos extintivos previstos em lei.'),
    ],
    297: [
        ('cpt', '', 'O juiz poderá determinar as medidas que considerar adequadas para efetivação da tutela provisória.'),
        ('par1u', 'Parágrafo único.', 'A efetivação da tutela provisória observará as normas referentes ao cumprimento provisório da sentença, no que couber.'),
    ],
    301: [
        ('cpt', '', 'A tutela de urgência de natureza cautelar pode ser efetivada mediante arresto, sequestro, arrolamento de bens, registro de protesto contra alienação de bem e qualquer outra medida idônea para asseguração do direito.'),
    ],
    312: [
        ('cpt', '', 'Considera-se proposta a ação quando a petição inicial for protocolada, todavia, a propositura da ação só produz quanto ao réu os efeitos mencionados no art. 240 depois que for validamente citado.'),
    ],
    995: [
        ('cpt', '', 'Os recursos não impedem a eficácia da decisão, salvo disposição legal ou decisão judicial em sentido diverso.'),
        ('par1u', 'Parágrafo único.', 'A eficácia da decisão recorrida poderá ser suspensa por decisão do relator, se da imediata produção de seus efeitos houver risco de dano grave, de difícil ou impossível reparação, e ficar demonstrada a probabilidade de provimento do recurso.'),
    ],
    1003: [
        ('cpt', '', 'O prazo para interposição de recurso conta-se da data em que os advogados, a sociedade de advogados, a Advocacia Pública, a Defensoria Pública ou o Ministério Público são intimados da decisão.'),
        ('par1', '§ 1º', 'Os sujeitos previstos no caput considerar-se-ão intimados em audiência quando nesta for proferida a decisão.'),
        ('par2', '§ 2º', 'Aplica-se o disposto no art. 231, incisos I a VI, ao prazo de interposição de recurso pelo réu contra decisão proferida anteriormente à citação.'),
        ('par3', '§ 3º', 'No prazo para interposição de recurso, a petição será protocolada em cartório ou conforme as normas de organização judiciária, ressalvado o disposto em regra especial.'),
        ('par4', '§ 4º', 'Para aferição da tempestividade do recurso remetido pelo correio, será considerada como data de interposição a data de postagem.'),
        ('par5', '§ 5º', 'Excetuados os embargos de declaração, o prazo para interpor os recursos e para responder-lhes é de 15 (quinze) dias.'),
        ('par6', '§ 6º', 'O recorrente comprovará a ocorrência de feriado local no ato de interposição do recurso, e, se não o fizer, o tribunal determinará a correção do vício formal, ou poderá desconsiderá-lo caso a informação já conste do processo eletrônico.'),
    ],
}
for art, trechos in CPC_CAMARA.items():
    TEXTO_MANUAL[f'cpc:{art}'] = {
        'dip': DIPLOMAS['cpc']['nome'], 'sigla': 'CPC', 'rot': 'Art. ' + format(art, ',').replace(',', '.'),
        'urn': DIPLOMAS['cpc']['urn'] + f'!art{art}',
        'partes': [{'id': chave, 'rot': rot, 'txt': texto} for chave, rot, texto in trechos],
        'fonte': 'Câmara dos Deputados, legislação atualizada', 'conf': '2026-12-14',
        'url': 'https://www2.camara.leg.br/legin/fed/lei/2015/lei-13105-16-marco-2015-780273-normaatualizada-pl.html',
    }
TEXTO_MANUAL['cpc:1003']['nota'] = '§ 6º com redação dada pela Lei 14.939, de 30/07/2024.'

NOTAS = {'cc:1790': 'Nota do laboratório: dispositivo declarado inconstitucional pelo STF (Temas 809 e 498). Aplica-se ao companheiro o regime do art. 1.829. O texto permanece publicado e é exibido para estudo.'}

# norma da base -> dispositivos com texto literal
NORMA_TEXTO = {'cp69': ['cp:69'], 'cp70': ['cp:70'], 'cp71': ['cp:71'], 'lei9099-89': ['l9099:89'],
               **{'cpc%d' % a: ['cpc:%d' % a] for a in CPC_CONTRASTE + list(CPC_CAMARA)}, **{k: ['cc:206-3'] for k in ['cc206-3-i', 'cc206-3-iv', 'cc206-3-v']}, **{'cc%d' % a: ['cc:%d' % a] for a in CC_INVALIDADE}, 'cpc790': ['cpc:790'],
               'cc1815a': ['cc:1815-A'], 'cc1800': ['cc:1800'],
               **{'cc%d' % a: ['cc:%d' % a] for a in [8, 132, 198, 205, 208, 544, 549, 1792, 1795, 1796, 1804, 1806, 1807, 1810, 1811, 1813, 1814, 1815, 1816, 1820, 1824, 1847, 1849, 1850,
                                                       1854, 1857, 1859, 1909, 1961, 1964, 1965, 1966, 1967, 1992, 1994, 1996, *range(2002, 2008), 2010, 2011, 2012, 2027, 2028]},
               **{'cpc%d' % a: ['cpc:%d' % a] for a in [506, 611, 615, 628, 639, 640, 657, 658, 668, 736, 975]},
               **{'cc%d' % a: ['cc:%d' % a] for a in [1848, 1860, 1861, 1864, 1865, 1868, 1875, 1876, 1877, 1878, 1879, 1962, 1963, 1968, 1973, 1974, 1975]},
               **{'cc%d' % a: ['cc:%d' % a] for a in [2, 80, 166, 1784, 1785, 1787, 1793, 1794, 1798, 1799, 1805, 1808, 1809, 1812, 1817, 1818]}, 'cpc792': ['cpc:792'],
               **{'cc%d' % a: ['cc:%d' % a] for a in [2016, 2017, 2019, 2021, 2022]}, **{'cpc%d' % a: ['cpc:%d' % a] for a in [612, 617, 642, 654, 659, 662, 664, 665, 669]},
               'cc3': ['cc:3'], 'cc4': ['cc:4'], 'cc151': ['cc:151'], 'cpc949': ['cpc:949'], 'cf220-6': ['cf:220-6'],
               'cf97': ['cf:97'], 'cf102-i-a': ['cf:102'], 'cf102-2': ['cf:102'], 'cf103': ['cf:103'], 'cf103-2': ['cf:103'],
               'lei9868-2': ['lei9868:2'], 'lei9868-14': ['lei9868:14'],
               **{k: ['l8112:142'] for k in ['l8112-142', 'l8112-142-2', 'l8112-142-3']}, 'l8112-152': ['l8112:152', 'l8112:167'],
               'cpp311': ['cpp:311'], 'cpp316': ['cpp:316'], 'lmp20': ['lmp:20'],
               'cp10': ['cp:10'], 'cp180-3': ['cp:180'], 'cpp282': ['cpp:282'], 'cpp310': ['cpp:310'], 'cpp312': ['cpp:312'], 'cpp319': ['cpp:319'],
               'l8112-238': ['l8112:238'], 'lei9605-art34': ['l9605:34'],
               'cnj-res35-12a': ['res35:12-A'], 'cnj-res35-12b': ['res35:12-B'], 'cnj-res35-15': ['res35:15'],
               'cf5-xxx': ['cf:5-xxx'], 'cf226-3': ['cf:226-3'], 'cc1641': ['cc:1641'], 'cc1790': ['cc:1790'], 'cc1822': ['cc:1822'], 'cpc610': ['cpc:610'], 'l9278-7': ['l9278:7'],
               'cc1845': ['cc:1845'], 'cc1846': ['cc:1846'], 'stf-t809': ['tese:809'], 'stf-t498': ['tese:809'], 'stf-t1236': ['tese:1236']}
for a in [1659, 1660, 1829, 1830, 1831, 1832, 1833, 1835, 1836, 1837, 1838, 1839, 1840, 1841, 1842, 1843, 1844, 1851, 1852, 1853, 1855]:  # só as que existem na base
    NORMA_TEXTO['cc%d' % a] = ['cc:%d' % a]

LEI_SECA = {
    'ca.controle': {
        'titulo': 'Lei seca do controle de constitucionalidade',
        'criterio': 'Confira a competência do STF, os legitimados e os requisitos da ADI e da ADC. No controle incidental, compare a reserva de plenário com as hipóteses de dispensa de remessa.',
        'blocos': [
            {'t': 'Controle concentrado no STF', 'itens': ['cf:102', 'cf:103', 'lei9868:2', 'lei9868:14']},
            {'t': 'Reserva de plenário', 'itens': ['cf:97', 'cpc:949']},
            {'t': 'Caso do jornal · Liberdade de imprensa', 'itens': ['cf:220-6']}]},
    'ca.pad': {
        'titulo': 'Lei seca da prescrição disciplinar federal',
        'criterio': 'Distinga o prazo de prescrição dos prazos para concluir e julgar o PAD ordinário.',
        'blocos': [
            {'t': 'Lei 8.112/1990 · Prescrição e contagem dos prazos', 'itens': ['l8112:142', 'l8112:238']},
            {'t': 'Lei 8.112/1990 · Conclusão e julgamento', 'itens': ['l8112:152', 'l8112:167']}]},
    'pp.cautelares': {
        'titulo': 'Lei seca da prisão preventiva',
        'criterio': 'Distinga o pedido de prisão, a escolha das cautelares e a revisão periódica.',
        'blocos': [
            {'t': 'Provocação e alternativas', 'itens': ['cpp:282', 'cpp:310', 'cpp:311', 'lmp:20', 'cpp:319']},
            {'t': 'Requisitos e manutenção', 'itens': ['cpp:312', 'cpp:316']}]},
    'penal.concurso': {
        'titulo': 'Lei seca do concurso de crimes',
        'criterio': 'Compare os intervalos de aumento e o requisito objetivo da suspensão condicional do processo.',
        'blocos': [
            {'t': 'Código Penal · Concurso e continuidade', 'itens': ['cp:69', 'cp:70', 'cp:71']},
            {'t': 'Lei 9.099/1995 · Suspensão do processo', 'itens': ['l9099:89']}]},
    'pc.recursos': {
        'titulo': 'Lei seca de recursos e prazos',
        'criterio': 'Cabimento, intimação e eficácia da decisão recorrida.',
        'blocos': [{'t': 'CPC · Apelação e agravo de instrumento', 'itens': ['cpc:1009', 'cpc:1015']},
                   {'t': 'CPC · Efeitos e intimação', 'itens': ['cpc:995', 'cpc:1003']}]},
    'pc.tutelas': {
        'titulo': 'Lei seca de tutelas provisórias',
        'criterio': 'Efetivação da cautelar, aditamento e estabilização da antecipada antecedente.',
        'blocos': [{'t': 'CPC · Tutela antecipada antecedente', 'itens': ['cpc:303', 'cpc:304']},
                   {'t': 'CPC · Efetivação da tutela cautelar', 'itens': ['cpc:297', 'cpc:301']}]},
    'civil.prescricao': {
    'titulo': 'Lei seca de prescrição e decadência',
    'criterio': 'Prazos de reparação civil, propositura da ação e retroação dos efeitos da citação.',
    'blocos': [
        {'t': 'Código Civil · Prazos de reparação civil', 'itens': ['cc:205', 'cc:206-3']},
        {'t': 'CPC · Protocolo e citação', 'itens': ['cpc:312', 'cpc:240']},
    ]},
    'civil.invalidade': {
    'titulo': 'Lei seca do instituto: invalidade do negócio jurídico',
    'criterio': 'Regras de invalidade, efeitos da ação pauliana e publicidade da transmissão imobiliária.',
    'blocos': [
        {'t': 'Código Civil · Nulidade e anulabilidade', 'itens': ['cc:166', 'cc:167', 'cc:168', 'cc:169', 'cc:170', 'cc:171', 'cc:172', 'cc:177', 'cc:182']},
        {'t': 'Fraude contra credores e responsabilidade patrimonial', 'itens': ['cc:158', 'cc:165', 'cpc:790']},
        {'t': 'Código Civil · Prazo e registro imobiliário', 'itens': ['cc:132', 'cc:178', 'cc:1245', 'cc:1246']},
    ]},
    'civil.inventario': {
    'titulo': 'Lei seca do instituto: inventário e partilha',
    'criterio': 'Artigos que o laboratório de inventário e partilha usa: via e prazo do inventário, inventariante, ritos, dívidas, sobrepartilha e ataque à partilha.',
    'blocos': [
        {'t': 'CPC · Via e prazo do inventário', 'itens': ['cpc:610', 'cpc:611', 'cpc:612']},
        {'t': 'CPC · Inventariante e herdeiro preterido', 'itens': ['cpc:617', 'cpc:628']},
        {'t': 'CPC · Dívidas e julgamento da partilha', 'itens': ['cpc:642', 'cpc:654']},
        {'t': 'CPC · Arrolamentos', 'itens': ['cpc:659', 'cpc:662', 'cpc:664', 'cpc:665']},
        {'t': 'CPC · Invalidade da partilha e sobrepartilha', 'itens': ['cpc:506', 'cpc:657', 'cpc:658', 'cpc:669', 'cpc:975']},
        {'t': 'Código Civil · Partilha', 'itens': ['cc:2015', 'cc:2016', 'cc:2017', 'cc:2019', 'cc:2021', 'cc:2022', 'cc:2027']},
        {'t': 'Código Civil · Sonegados e prescrição', 'itens': ['cc:1992', 'cc:205']},
        {'t': 'Resolução CNJ 35/2007 · Inventário por escritura', 'itens': ['res35:12-A', 'res35:12-B', 'res35:15']},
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


def baixa_texto(url, nome):
    p = os.path.join(CACHE, nome)
    if os.path.exists(p): return open(p, encoding='utf-8').read()
    req = urllib.request.Request(url, headers={'User-Agent': UA['User-Agent']})
    with urllib.request.urlopen(req, timeout=600) as r: body = r.read().decode('utf-8', 'replace')
    open(p, 'w', encoding='utf-8').write(body); time.sleep(0.5)
    return body


def compilacao(dip):
    """Texto corrido da compilação vigente (versão 'Current') servida pelo normas.leg.br, uma linha por parágrafo."""
    cfg = COMPILACOES[dip]
    d = get('https://normas.leg.br/api/public/normas?urn=%s&tipo_documento=maior-detalhe' % urllib.parse.quote(cfg['urn'], safe=':;'), 'normas_%s.json' % dip)
    enc = d['encoding'] if isinstance(d['encoding'], list) else [d['encoding']]
    cur = [e for e in enc if e.get('version') == 'Current']
    if not cur: raise SystemExit('sem compilação vigente para %s' % dip)
    uid = cur[0]['contentUrl'].split('/binario/')[1].split('/')[0]
    s = baixa_texto('https://normas.leg.br/api/public/binario/%s/texto' % uid, 'compilacao_%s.html' % dip)
    s = re.sub(r'<style.*?</style>', '', s, flags=re.S)
    s = re.sub(r'</p>|<br\s*/?>', '\n', s, flags=re.I)
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s)); s = re.sub(r'[ \t\xa0]+', ' ', s)
    return '\n'.join(l.strip() for l in s.split('\n') if l.strip()), cfg['urn'], cur[0].get('additionalType')


ANOT = re.compile(r'\s*\((?:“Caput”|"Caput"|Caput|Artigo|Inciso|Incisos|Parágrafo|Alínea|Pena|Nome jurídico|Vide|Revogad|Acrescid|Redação|Expressão)[^()]*(?:\([^()]*\)[^()]*)*\)')
MARCA = re.compile(r'^(§ ?\d+ ?º|§ ?\d+\.|Parágrafo único\.|[IVXL]+ ?-|[a-z]\)|Pena ?-)\s*(.*)$')


def recorta(t, n):
    m = re.search(r'(?m)^Art\. %s(?:º|\.)(?![\d-])' % re.escape(n), t)
    if not m: raise SystemExit('artigo %s não encontrado na compilação' % n)
    nxt = re.search(r'(?m)^Art\. \d', t[m.end():])
    bloco = t[m.end(): m.end() + (nxt.start() if nxt else 6000)]
    partes, notas, ultPar = [], [], 'caput'
    for linha in bloco.split('\n'):
        linha = linha.strip()
        if not linha: continue
        anot = [a.strip(' ()') for a in ANOT.findall(linha)]
        limpo = ANOT.sub('', linha).strip()
        if anot and linha.endswith(').') and limpo.endswith('..'):
            limpo = limpo[:-1]  # ponto da nota editorial após o ponto do dispositivo
        if not partes:
            partes.append({'id': 'cpt', 'rot': '', 'txt': limpo}); rotulo = 'caput'
        else:
            mm = MARCA.match(limpo)
            if mm:
                rot = re.sub(r'\s+', ' ', mm.group(1)).replace('§ ', '§').replace('§', '§ ').replace(' º', 'º').replace(' -', ' –')
                if rot.startswith('Pena'): rot = 'Pena –'
                pid = re.sub(r'[^a-z0-9]', '', rot.lower().replace('§', 'par').replace('parágrafo único', 'par1u')) or 'x'
                txt = mm.group(2).strip()
                if not txt and any('revogad' in a.lower() for a in anot): txt = '(Revogado)'
                partes.append({'id': pid if pid not in [p['id'] for p in partes] else pid + str(len(partes)), 'rot': rot, 'txt': txt})
                if rot.startswith('Pena'): rotulo = 'pena do ' + ultPar
                else:
                    rotulo = rot.rstrip(' –').rstrip('.')
                    if rot.startswith('§') or rot.startswith('Parágrafo'): ultPar = rotulo
            elif not limpo:
                pass
            elif not re.search(r'[.;:]$', limpo) and len(limpo) < 80 and not anot:
                continue  # rubrica (nome jurídico) entre parágrafos
            elif any(a.lower().startswith('nome jurídico') for a in anot):
                continue
            else:
                partes[-1]['txt'] = (partes[-1]['txt'] + ' ' + limpo).strip()
        for a in anot:
            a = re.sub(r',? publicad[ao].*$', '', a).strip()
            if not a or a.lower().startswith('vide'): continue
            alvo = ultPar if (re.match(r'(?i)par[áa]grafo', a) and not rotulo.startswith('§') and rotulo != 'caput') else rotulo
            a = re.sub(r'^(“Caput” do artigo|"Caput" do artigo|Caput do artigo|Artigo|Inciso|Parágrafo único|Parágrafo|Alínea|Pena)\s+', '', a)
            notas.append('%s: %s' % (alvo, a))
    partes = [p for p in partes if p['txt']]
    return partes, notas


def resume_notas(notas):
    """Agrupa as anotações da compilação pela última lei que mexeu em cada parte, da mais recente para a mais antiga."""
    grupos = {}
    for nota in notas:
        parte, a = nota.split(': ', 1)
        leis = re.findall(r'Lei nº ([\d.]+), de \d+/\d+/(\d{4})', a)
        if not leis: continue
        num, ano = leis[-1]
        verbo = 'revogou' if re.search(r'(?i)revogad[oa] pela Lei nº %s' % re.escape(num), a) else ''
        g = grupos.setdefault((int(ano), num, verbo), [])
        if parte not in g: g.append(parte)
    itens = ['Lei %s/%d (%s%s)' % (num, ano, 'revogou ' if verbo else '', ', '.join(ps)) for (ano, num, verbo), ps in sorted(grupos.items(), key=lambda kv: (-kv[0][0], kv[0][1], kv[0][2]))]
    return 'Redação vigente, segundo a compilação: ' + '; '.join(itens) + '.'


def baixar():
    os.makedirs(CACHE, exist_ok=True)
    idx, alt, textos = {}, {}, {}
    for dip, cfg in DIPLOMAS.items():
        d = get('https://normas.leg.br/api/public/normas?urn=%s&tipo_documento=maior-detalhe' % urllib.parse.quote(cfg['urn'], safe=':;'), 'normas_%s.json' % dip)
        idx[dip] = indice(d); alt[dip] = alteradoras(dip)
    ROT = {'Original_Version': 'redação original', 'Text_Change_Version': 'nova redação', 'Repeal_Version': 'revogação', 'Renumbering_Version': 'renumeração',
           'Insertion_Version': 'acréscimo', 'Renumbering_Version, Text_Change_Version': 'renumeração e nova redação',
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
        if pref.startswith('art5_') or pref.startswith('art226_') or pref.startswith('art220_'):
            for p in partes: p['rot'] = ''  # inciso ou parágrafo isolado: o rótulo vai no título
        textos[chave] = {'dip': DIPLOMAS[dip]['nome'], 'sigla': DIPLOMAS[dip]['sigla'], 'rot': rot, 'urn': DIPLOMAS[dip]['urn'] + '!' + pref, 'partes': partes,
                         'fonte': FONTE_NL, 'url': 'https://normas.leg.br/?urn=' + DIPLOMAS[dip]['urn'], 'conf': HOJE}
        if chave in NOTAS: textos[chave]['nota'] = NOTAS[chave]
    comp = {}
    for chave, dip, n, rot in DISP_COMPILADOS:
        if dip not in comp: comp[dip] = compilacao(dip)
        t, urn, tipo = comp[dip]
        partes, notas = recorta(t, n)
        textos[chave] = {'dip': COMPILACOES[dip]['nome'], 'sigla': COMPILACOES[dip]['sigla'], 'rot': rot, 'urn': urn + '!art' + n, 'partes': partes,
                         'fonte': 'normas.leg.br (Congresso Nacional), compilação vigente mantida pela Câmara dos Deputados, consultada em %s' % '/'.join(reversed(HOJE.split('-'))),
                         'url': 'https://normas.leg.br/?urn=' + urn, 'conf': HOJE}
        if notas: textos[chave]['nota'] = resume_notas(notas)
    return textos


def gerar(textos, data_geracao):
    for chave, t in TEXTO_MANUAL.items():
        if not t.get('conf'):
            raise ValueError('Conferência manual pendente para ' + chave)
        date.fromisoformat(t['conf'])
        textos[chave] = t
    for nid, ks in NORMA_TEXTO.items():
        for k in ks:
            if k not in textos: raise SystemExit('NORMA_TEXTO aponta para dispositivo sem texto: %s -> %s' % (nid, k))
    js = ('/* Gerado por tools/gerar_textos.py em %s. Não editar à mão: rode o gerador.\n'
          '   Texto literal das normas (fonte oficial, versão vigente e histórico) e lei seca por instituto. */\n'
          '(function (G) {\n  var L = G.LUME = G.LUME || {};\n'
          '  L.textos = %s;\n  L.normaTexto = %s;\n  L.leiSeca = %s;\n})(typeof window !== \'undefined\' ? window : globalThis);\n') % (
        data_geracao, json.dumps(textos, ensure_ascii=False, indent=1), json.dumps(NORMA_TEXTO, ensure_ascii=False), json.dumps(LEI_SECA, ensure_ascii=False, indent=1))
    return js


def main():
    out = os.path.join(os.path.dirname(__file__), '..', 'js', 'data', 'textos.js')
    if sys.argv[1:] == ['--offline']:
        with open(out, encoding='utf-8') as arquivo:
            dados = arquivo.read().split('  L.textos = ', 1)[1]
        textos, _ = json.JSONDecoder().raw_decode(dados)
    else:
        textos = baixar()
    js = gerar(textos, HOJE)
    with open(out, 'w', encoding='utf-8') as arquivo:
        arquivo.write(js)
    n = sum(len(t['partes']) for t in textos.values()); h = [k for k, t in textos.items() if any('hist' in p for p in t['partes'])]
    print('textos: %d dispositivos, %d partes; com histórico de redação: %s' % (len(textos), n, ', '.join(h) or 'nenhum'))


if __name__ == '__main__':
    main()
