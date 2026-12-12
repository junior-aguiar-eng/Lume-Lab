# LUME Lab v0.2.0 — relatório de consolidação

Data: 10/12/2026. Escopo: consolidar a v0.1.0 sem ampliar funcionalidades. Onze laboratórios, nove tipos de visão e a arquitetura em camadas foram mantidos. O repositório principal do LUME não foi consultado nem modificado.

## 1. Método e linha de base

1. A v0.1.0 foi congelada antes de qualquer alteração (cópia integral e hash SHA-256 de cada arquivo). Na linha de base, `node js/tests/run.js` passava 124 casos.
2. Uma sonda executou a DSL com entradas-limite e percorreu todos os módulos registrando referências a nomes inexistentes e valores não finitos.
3. O kernel foi reescrito em modo estrito, e o validador passou a avaliar também as expressões das visões, da recordação e dos microcasos. Os defeitos que antes passavam em silêncio apareceram como falhas.
4. As referências normativas foram comparadas com o texto vigente no Planalto e com os enunciados nos portais do STF e do STJ.
5. O teste de mutação mediu se os casos percebem alterações propositais. Casos novos foram escritos para as fronteiras relevantes, e cada valor esperado foi conferido contra a lei antes de virar teste.
6. A interface foi exercitada no navegador (Chromium automatizado), em todas as abas dos onze laboratórios, nas larguras de 1280 e 390 px.

## 2. Auditoria

### 2.1 Defeitos efetivos

| # | Onde | Defeito | Efeito na v0.1.0 | Correção |
|---|---|---|---|---|
| D1 | DSL | Divisão por zero devolvia 0 | resultado aparentemente válido | erro explícito |
| D2 | DSL | `add`/`mul` tratavam indefinido ou texto como 0 | cálculo com dado ausente | operandos numéricos exigidos |
| D3 | Datas | 30/02 virava 02/03; data vazia virava NaN | prazo sobre data inexistente | `isDate` estrito; `dn` lança erro |
| D4 | DSL | `min()` = Infinity; `cat` de indefinido = "undefined"; comparação com indefinido = falso | textos e decisões corrompidos | aridade e tipos verificados |
| D5 | DSL | `map` sem chave devolvia null | resultado vazio sem aviso | erro, salvo padrão declarado |
| D6 | Motor e interface | Sem validação de entrada; número fora do limite era cortado ao sair do campo; data apagada mantinha o valor antigo com o campo em branco | a tela mostrava um cenário e calculava outro | entrada recusada, campo marcado, nenhum resultado |
| D7 | Motor | Resultado oculto era avaliado | leitura de indefinido | não avaliado |
| D8 | Recordação | Perguntas de prescrição civil e de prisão preventiva comparavam com identificador de resultado ausente do ambiente | a resposta certa nunca era aceita | valores derivados declarados em `set` |
| D9 | Textos | Explicações e microcasos citavam `{acao}`, `{motivo}`, `{espTxt}`, `{situ}` inexistentes | “—” no lugar do conteúdo | idem |
| D10 | Árvore da invalidade | Aresta lia o prazo decadencial também para negócio nulo | caminho decidido por indefinido | condição protegida |
| D11 | Concurso de crimes | 60 meses + 2/3 = 99,999… | risco nas fronteiras de 40 anos e de 1 ano | frações em sexagésimos |
| D12 | Prescrição civil | Interrupção anterior ao termo inicial e suspensão com datas invertidas descartadas em silêncio | resultado sem explicação | sinalização explícita |
| D13 | Prescrição penal | Suspensão com datas invertidas não acusada | idem | ordem verificada |
| D14 | Processo disciplinar | Decisão anterior à instauração não acusada | idem | idem |
| D15 | Dias úteis | Laço interrompido após 2.000 dias devolvia data errada | prazo falso | erro explícito |
| D16 | Partilha | Divisão por zero possível em combinação impossível | NaN em quinhões | guarda explícita |
| D17 | Configuração | Prazo passado como objeto solto, fora da gramática | forma não verificável | `["lit", …]` |
| D18 | Distribuição | Executor de testes citado na documentação não foi publicado | testes não reproduzíveis | publicado |

### 2.2 Limitações deliberadas (mantidas)

DSL sem laços nem recursão; calculadoras em código; feriados fora do modelo; persistência local; resultados juridicamente indeterminados exibidos como faixa ou aviso; onze institutos como demonstração.

### 2.3 Riscos de regressão tratados

A semântica estrita poderia quebrar módulos que dependiam da tolerância antiga. Todos os 124 casos anteriores foram mantidos e continuam aprovados; a regressão de referência fotografa 616 cenários.

## 3. Registro das alterações

Ver [CHANGELOG.md](CHANGELOG.md).

## 4. Relatório de testes

Totais: 40 unitários, 210 casos jurídicos (124 herdados e 86 novos; 6 negativos; 28 com mensagens que não podem aparecer), 616 cenários de referência e varredura por módulo. Tempo no Node: cerca de 1 s.

| Laboratório | Casos | Regras condicionais com caso | Cenários varridos | Invariantes | Referência | Mutantes detectados (casos / com referência) |
|---|---|---|---|---|---|---|
| Controle de constitucionalidade | 16/16 | 14/14 | 1728 | 2 | 56/56 | 61 / 81 de 81 |
| Prescrição no processo disciplinar | 21/21 | 7/7 | 720 | 1 | 61/61 | 37 / 38 de 38 |
| Invalidade do negócio jurídico | 17/17 | 9/9 | 44 | 2 | 57/57 | 28 / 32 de 34 |
| Prescrição e decadência | 29/29 | 19/20 | 864 | 2 | 66/66 | 36 / 38 de 38 |
| Sucessão legítima | 24/24 | 23/27 | 6000 de 823.011.840 | 4 | 62/62 | 59 / 118 de 136 |
| Recursos e prazos | 11/11 | 9/10 | 48 | 2 | 51/51 | 28 / 37 de 41 |
| Tutelas provisórias | 16/16 | 10/10 | 1152 | 1 | 56/56 | 41 / 50 de 51 |
| Concurso de crimes | 27/27 | 10/10 | 1512 | 3 | 67/67 | 57 / 58 de 66 |
| Erro de tipo e erro de proibição | 10/10 | 7/7 | 12 | 1 | 22/22 | 18 / 22 de 22 |
| Prescrição da pretensão punitiva | 22/22 | 11/11 | 6000 de 18.432 | 3 | 61/61 | 13 / 13 de 13 |
| Prisão preventiva | 17/17 | 10/10 | 6000 de 27.648 | 2 | 57/57 | 44 / 58 de 58 |
| Calculadoras (código) | — | — | — | — | — | 17 de 19 |

Cobertura de regras condicionais por casos próprios: 129 de 135. As seis restantes são cobertas só pela varredura (listadas com `AVISOS=1`).

Teste de mutação: 439 de 597 mutantes detectados só pelos casos jurídicos (74%; era 58% na v0.1.0, com 319 de 554), e 562 (94%) somando a regressão de referência. Nas calculadoras, 17 de 19; os dois sobreviventes são equivalentes, porque alteram o efeito de variáveis que ficam ocultas na fase em que o mutante agiria. Os demais sobreviventes concentram-se em rótulos de texto e em mensagens da sucessão legítima; a lista está na página Testes.

O que cada camada não prova: os testes demonstram que o modelo faz o que foi especificado. A correção jurídica depende da conferência normativa (seção 5) e da validação editorial, que não foi feita.

Interface: no Chromium automatizado foram exercitadas a alteração de variável e a leitura de “O que mudou”; a entrada fora do limite em todas as visões; a data apagada; a restauração; a variável condicional da Lei 15.160/2025; o marco da linha do tempo pelo teclado; a resposta certa da recordação; e o clique na grade. Nenhum erro de console, e nenhum estouro horizontal em 1280 e 390 px. Script: `tests/ui_smoke.py`.

## 5. Correções jurídicas

| # | Laboratório ou norma | Antes | Depois | Fonte |
|---|---|---|---|---|
| J1 | Prescrição penal (CP, art. 115) | Redução pela metade para todo menor de 21 ou maior de 70 | Vedada se o crime envolve violência sexual contra a mulher e o fato é de 4/7/2025 em diante; fato anterior mantém a redução (CF, art. 5º, XL) | Lei 15.160/2025 (Planalto; Câmara) |
| J2 | Concurso de crimes | Frações do continuado como “parâmetro a conferir” | Súmula 659 do STJ; tabela do formal identificada como prática sem súmula | STJ |
| J3 | CC, art. 202 | Recomeço sempre da data do ato | Ressalva do último ato do processo, com aviso | CC compilado |
| J4 | CPC, art. 240, §1º | “Com a citação, retroage” | Despacho que ordena a citação, retroativo à propositura | CPC |
| J5 | CP, art. 116 | Sem incisos III e IV | Embargos ou recursos inadmissíveis e ANPP | CP compilado |
| J6 | CP, art. 117 | Sem ressalvas dos §§1º e 2º | Ressalvas incluídas | CP compilado |
| J7 | CC, art. 198, I | “absolutamente incapazes” | Incapazes do art. 3º (menores de 16) | CC compilado |
| J8 | CPC, art. 305 | Texto misturado com inferência | Texto separado da remissão do art. 304 ao 303 | CPC |
| J9 | CPC, art. 1.029, §5º | Pedido sempre ao tribunal competente | Destinatário conforme o momento | CPC |
| J10 | Lei 8.112, art. 152 | Prorrogação automática | “quando as circunstâncias o exigirem” | Lei 8.112 |
| J11 | CPP, art. 313 | Sem §2º | Vedação da preventiva como antecipação de pena | CPP compilado |
| J12 | Sucessão legítima | Quota por cabeça com 4+ netos, sem aviso | Limitação explícita: a reserva de ¼ depende de o cônjuge ser ascendente dos netos | CC, art. 1.832 |
| J13 | Base normativa | Sem fonte, data nem motivo | Fonte, link, data e motivo em cada norma | — |

Conferência: 144 de 162 normas, por fonte — CP (14), CPP (7), CC (52), CPC (22), CF (11), Lei 8.112 (4), Leis 9.868, 9.882, 9.099 e 9.278, CDC, Lei 15.160, oito súmulas e uma súmula vinculante, além dos 16 julgados conferidos na v0.1.0. A conferência foi feita por leitura assistida das páginas oficiais, que compara a síntese com o texto da página; ela não substitui a leitura integral pelo editor.

## 6. Pendências de validação editorial

Nenhuma norma está `validada`. As 144 conferidas aguardam revisão editorial. As 18 pendentes e o motivo de cada uma:

| Norma | Tipo | Motivo |
|---|---|---|
| CF, art. 226, §3º | lei | Não conferido nesta rodada: dispositivo não determina cálculo; aguarda conferência no texto compilado da CF. |
| Orientação do STF sobre perda de objeto | juris | Orientação descrita sem precedente identificado; requer indicação de acórdão representativo pelo editor. |
| Orientação do STF sobre pertinência temática | juris | Orientação descrita sem precedente identificado; requer indicação de acórdão representativo pelo editor. |
| Orientação do STF sobre ADPF contra lei municipal | juris | Orientação descrita sem precedente identificado; requer indicação de acórdão representativo pelo editor. |
| Orientação do STF sobre direito pré-constitucional | juris | Orientação descrita sem precedente identificado; requer indicação de acórdão representativo pelo editor. |
| CPC, art. 610 | lei | Não conferido nesta rodada; dispositivo não determina cálculo. |
| Corrente minoritária sobre filiação híbrida | doutrina | Posição doutrinária ou nota do modelo: não há fonte oficial a conferir; depende de revisão editorial e indicação de autores. |
| Divergência sobre participação final nos aquestos | doutrina | Posição doutrinária ou nota do modelo: não há fonte oficial a conferir; depende de revisão editorial e indicação de autores. |
| Divergência sobre o quinhão do cônjuge com descendentes em representação | doutrina | Posição doutrinária ou nota do modelo: não há fonte oficial a conferir; depende de revisão editorial e indicação de autores. |
| Companheiro como herdeiro necessário | doutrina | Posição doutrinária ou nota do modelo: não há fonte oficial a conferir; depende de revisão editorial e indicação de autores. |
| Plano da existência (doutrina) | doutrina | Posição doutrinária ou nota do modelo: não há fonte oficial a conferir; depende de revisão editorial e indicação de autores. |
| Eficácia temporal da anulação (doutrina) | doutrina | Posição doutrinária ou nota do modelo: não há fonte oficial a conferir; depende de revisão editorial e indicação de autores. |
| STJ, Corte Especial — embargos de divergência sobre o art. 304 (julgamento iniciado em 5/8/2026) | juris | Julgamento iniciado em 5/8/2026 na Corte Especial; nenhum desfecho localizado em busca de 10/12/2026. |
| Parâmetros jurisprudenciais de exasperação no concurso formal | juris | Prática jurisprudencial sem enunciado; requer seleção de precedentes representativos pelo editor. |
| Lei 12.234/2010 | lei | A página da Lei 12.234/2010 no Planalto não respondeu. Os efeitos (CP, arts. 109, VI, e 110, §1º) foram conferidos no texto compilado do CP. |
| CPP, art. 315 | lei | Não conferido nesta rodada; texto não foi localizado no trecho examinado da página compilada. |
| CPP, art. 319 | lei | Não conferido nesta rodada; o laboratório cita apenas a existência do rol. |
| Estatuto estadual aplicável ao servidor | doutrina | Posição doutrinária ou nota do modelo: não há fonte oficial a conferir; depende de revisão editorial e indicação de autores. |


## 7. Limitações remanescentes

- Jurídicas: sínteses são paráfrases; participação final, estirpe com cônjuge e continuidade específica ficam indeterminadas; reserva de ¼ com netos fora do modelo; corte temporal da Lei 15.160 pela data do fato informada (crime permanente ou continuado exige exame próprio); feriados não modelados; recomeço do art. 202 contado da data informada; estatuto estadual do servidor militar ausente; prazos penais emprestados ao processo disciplinar contados como os demais prazos do laboratório (escolha não validada); sem acompanhamento de mudanças posteriores a 10/12/2026.
- Técnicas: DSL pequena por desenho; varredura amostrada em três laboratórios; sobreviventes de mutação listados; referência fotografa comportamento e não atesta correção; persistência local; leitor de tela real não testado nos grafos; testes de interface dependem de Playwright.
- Pedagógicas: o modelo confia em fatos valorativos marcados pelo aluno; recordação só de múltipla escolha; sem sequenciamento adaptativo; aprendizagem não medida com estudantes.

## 8. Comparação objetiva

| Indicador | v0.1.0 | v0.2.0 |
|---|---|---|
| Laboratórios / tipos de visão | 11 / 9 | 11 / 9 |
| Semântica da DSL | tolerante | estrita, com verificação estática |
| Validação de entrada | não havia | por tipo, opção, limite e calendário |
| Testes | 124 casos | 40 unitários + 210 casos + 616 cenários de referência |
| Mutação (casos escritos) | 58% (319/554) | 74% (439/597); 94% com referência |
| Normas conferidas | 16 de 159 | 144 de 162 |
| Pendências com motivo | 0 | 18 |
| Defeitos silenciosos corrigidos | — | 18 |
| Correções jurídicas | — | 13 |
| Executor de testes distribuído | não | sim |
| Linhas de código (js, css, html; sem a referência gerada) | 3.364 | 4.278, sem dependências novas |
