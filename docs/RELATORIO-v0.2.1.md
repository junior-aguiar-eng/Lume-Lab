# LUME Lab v0.2.1 — relatório de estabilização

Data: 10/12/2026. Intervenção restrita às pendências da v0.2.0. Escopo funcional, laboratórios, mecanismos, arquitetura e identidade visual preservados. A v0.2.0 foi congelada antes de qualquer alteração (cópia integral, hashes SHA-256 e saída dos testes) e continua como versão anterior do artefato. O repositório do LUME não foi consultado nem modificado.

## 1. Correções

| # | Problema identificado | Arquivo | Correção | Justificativa | Teste | Resultado | Pendência |
|---|---|---|---|---|---|---|---|
| T1 | `addDays('2026-01-01', '5')` devolvia 2530-01-10 (o número era concatenado como texto) | js/kernel.js | `addDays` exige inteiro finito | Entrada inválida produzia data aparentemente válida | unit “addDays exige inteiro” | aprovado | — |
| T2 | `Date.UTC` lê anos 0–99 como 1900–1999 | js/kernel.js | Domínio explícito 1900-01-01 a 2199-12-31; bissexto calculado sem `Date` | Nenhum fato, prazo ou referência útil nos laboratórios fica fora desse intervalo | unit “domínio temporal” | aprovado | — |
| T3 | `fromDn` aceitava número não inteiro e devolvia “NaN-NaN-NaN” | js/kernel.js | Valida inteiro e confere que o resultado está no domínio | Preservar representação ISO | unit “fromDn recusa” | aprovado | — |
| T4 | Executor aceitava módulo inexistente e saía com sucesso executando zero testes | js/tests/run.js | Módulo inexistente → código 2; zero testes → código 1; módulo sem casos → falha | Falso positivo de qualidade | execução manual registrada abaixo | aprovado | — |
| T5 | Ausência de `referencia.js` não era falha | js/tests/run.js | Falha obrigatória (código 1), salvo no modo `--gerar-referencia` | Regressão não pode ser silenciosamente desligada | execução manual registrada abaixo | aprovado | — |
| T6 | 28 mutantes semanticamente relevantes ou textuais não eram detectados | js/modules/*.js | 26 casos jurídicos novos | Ver docs/MUTANTES-v0.2.1.md | mutação | 491/597 por casos; 590/597 com referência | 7 equivalentes |
| T7 | 6 regras condicionais sem caso próprio (sus-condicao, m-parcial0, m-reprc, m-hib1, m-col4, m-lit) | js/modules/*.js | Casos próprios | Cobertura de hipóteses modeladas | validador | 135/135 | — |
| T8 | Teste de interface só imprimia valores | tests/ui_smoke.py | 240 verificações com critério objetivo, saída 1 em falha | Requisito de aprovação/reprovação | sabotagem do bloqueio de entrada: 3 falhas, saída 1 | aprovado | — |
| A1 | Interruptores sim/não sem nome acessível (29 ocorrências) | js/ui/core.js | `aria-labelledby` para o rótulo | WCAG 4.1.2 | axe-core | 0 violações | — |
| A2 | Linha do tempo com `role=img` contendo controles focáveis; atributos ARIA inválidos | js/ui/timeline.js | `role=group`; controles com `aria-valuenow/min/max`; `aria-valuetext` só no papel slider | Marcos invisíveis a leitores de tela | axe-core e ui_smoke | 0 violações | — |
| A3 | Cabeçalho de tabela vazio; títulos h4 após h2; seletor do microcaso sem nome | js/ui/tables.js, simulator.js, core.js, shell.js | Texto oculto “Aspecto”; títulos h3; `aria-label` | WCAG 1.3.1 | axe-core | 0 violações | — |
| A4 | Contraste insuficiente (versão na barra lateral, coluna ativa da comparação, células da grade no tema escuro, “sem base normativa”) | css/lab.css, tables.js | Cores ajustadas; teto da cor de fundo das células | WCAG 1.4.3 | axe-core, tema claro e escuro | 0 violações | — |
| A5 | Estado dos grafos só por cor | js/ui/graph.js | Rótulo de cada nó com o estado e frase oculta com o caminho ou os nós acionados | WCAG 1.1.1 / 1.4.1 | ui_smoke (texto do caminho) | aprovado | Leitor de tela real não testado |
| P1 | Resultados que dependem de premissa valorativa apareciam como conclusão categórica | kernel.js, simulator.js, shell.js, 4 módulos | Campo `cond`/`condWhen`: o resultado mostra “Condicional” e a premissa | Não apresentar como certo o que depende de prova ou de juízo do julgador | unit “coerência” e ui_smoke | aprovado | — |
| N1 | 18 referências pendentes | js/data/normas.js | 8 resolvidas por conferência oficial; 10 com motivo, autores ou precedentes atualizados | Ver seção 3 | `node js/tests/run.js` | 152 conferidas, 11 pendentes de 163 | Seção 3 |
| N2 | Súmulas sem URL individual | js/data/normas.js | URL própria de cada enunciado (STJ/SCON e portal do STF) | Rastreabilidade | inspeção | concluído | Artigos de código continuam com URL da página do diploma (seção 3.3) |

## 2. Classificação dos mutantes

Ver [MUTANTES-v0.2.1.md](MUTANTES-v0.2.1.md). Dos 35 sobreviventes da v0.2.0, 28 passaram a ser detectados e 7 são equivalentes.

## 3. Referências normativas

### 3.1 Resolvidas por conferência em fonte oficial (10/12/2026)

- CF, art. 226, §3º — Planalto, CF compilada.
- CPP, art. 315 e art. 319 (caput com nove incisos) — Planalto, CPP compilado.
- CPC, art. 610 — Planalto, CPC.
- Lei 12.234/2010 (redação do art. 109, VI, e do art. 110, §1º; revogação do §2º) — Planalto, no endereço correto da lei (o da v0.2.0 estava errado).
- STF, ADI 2/DF (Pleno, Rel. Paulo Brossard, 6/2/1992) como representativo da orientação sobre direito pré-constitucional — portal do STF (publicação temática).
- CJF, Enunciado 270 — portal do CJF; passou a fundamentar a corrente documentada sobre participação final nos aquestos.
- Parâmetro do concurso formal: o critério do número de infrações foi conferido em Jurisprudência em Teses do STJ, ed. 23, item 4. Os valores da tabela continuam apoiados só em julgados reproduzidos por terceiros, o que ficou registrado na própria norma.

### 3.2 Permanecem pendentes (11)

| Referência | Motivo |
|---|---|
| Perda de objeto (STF) | ADI 709, ADI 3.306 e ADI 951 localizadas só em fontes secundárias; acórdãos não abertos |
| Pertinência temática (STF) | ADI 1.157-MC, ADI 1.307-MC e ADI 3.906-AgR em fontes secundárias |
| ADPF contra lei municipal (STF) | ADPF 33 e ADPF 388 em votos reproduzidos por terceiros |
| Corte Especial do STJ, art. 304 do CPC | Julgamento iniciado em 5/8/2026, sem desfecho localizado |
| Filiação híbrida, corrente minoritária | Francisco José Cahali, por atribuição de Flávio Tartuce; obra não consultada |
| Participação final nos aquestos | Uma corrente em fonte oficial (Enunciado 270); a outra sem autor seguro |
| Cônjuge com descendentes por estirpe | Nenhum autor localizado |
| Companheiro como herdeiro necessário | Tartuce (a favor), Conrado Paulino da Rosa (contra, relato secundário); STF não se pronunciou nos embargos |
| Plano da existência | Pontes de Miranda; Antônio Junqueira de Azevedo; obras não consultadas na íntegra |
| Efeitos da anulação | Zeno Veloso e Anderson Schreiber (ex tunc); corrente ex nunc discutida por Tartuce |
| Estatuto estadual | Nota de escopo, não referência |

Doutrina permanece pendente por natureza: autoria identificada em fonte secundária não é conferência da obra.

### 3.3 Conferidas na v0.2.0 (144)

A redação das 128 normas legais conferidas na v0.2.0 não foi buscada de novo; a conferência daquela data continua registrada. Foram reexaminados os julgados com maior risco de descrição incorreta: REsp 1.617.650/RS (relator e data confirmados), REsp 1.797.365/RS (1ª Turma, literalidade do art. 304) e REsp 1.760.966/SP (3ª Turma). Não foi encontrada superação de nenhuma súmula ou tema usado. Os artigos dos códigos continuam com a URL da página do diploma no Planalto, porque não foi verificada a estabilidade de âncoras por artigo; a localização precisa é o próprio dispositivo indicado na referência.

## 4. Comandos executados e resultados

```
node js/tests/run.js                      # 46 unitários + 232 casos + 616 cenários de referência — saída 0
node js/tests/run.js --mutacao            # 491/597 por casos (82%); 590/597 com referência (99%) — saída 0
node js/tests/run.js modulo.inexistente   # “FALHA módulo inexistente” — saída 2
(sem js/tests/referencia.js) node js/tests/run.js   # “FALHA referência de regressão ausente” — saída 1
python3 tests/ui_smoke.py                 # 240 verificações aprovadas, 0 falhas — saída 0
(simulator.js sabotado) python3 tests/ui_smoke.py   # 3 falhas — saída 1
axe-core 4 (WCAG 2 A/AA + boas práticas), todas as abas dos 11 laboratórios, temas claro e escuro: 0 violações
```

A referência de regressão da v0.2.0 foi preservada sem regeneração: nenhuma correção alterou resultados ou mensagens nos 616 cenários (arquivo idêntico, comparação byte a byte).

## 5. Pendências remanescentes

- As 11 referências da seção 3.2.
- Validação editorial humana de todas as normas (nenhuma está `validada`).
- Teste com leitor de tela real e com estudantes.
- Feriados nos prazos processuais e estatuto estadual continuam fora do modelo, por escopo.
