# LUME Lab v0.2.9: sincronização das alterações do Codex

Data: 10/12/2026. A versão recebida do Codex foi feita sobre a v0.2.8 publicada, que não sofreu alteração posterior. Por isso não houve colisão de arquivos e tudo foi sincronizado. A v0.2.8 foi preservada antes da sincronização.

## 1. O que veio do Codex

- **Recordação ativa com casos práticos** nos onze laboratórios: um seletor alterna entre "Cenário do laboratório" e "Casos práticos". Cada caso tem fatos, pergunta sobre o desfecho, pergunta sobre o fundamento com quatro teses, regra, explicação e base normativa. Um teste unitário valida o gabarito único de cada caso contra o motor.
- **Calculadora de partilha** (`js/ui/partilha-legitima.js`, com textos de apoio em `js/data/julgados-partilha.js`): fica no diálogo "Abrir calculadoras", na aba de microcasos de Sucessão legítima. Trabalha com valores em centavos, meação por regime, cadastro por ramo (pré-mortos e netos) e memória de cálculo com fundamentos. Tem teste próprio em `tests/partilha_ramos.py`.
- **Microcasos com estado próprio.** Isso resolve o caso "Sem descendentes" (Pedro), que antes herdava os dois filhos do cenário padrão.
- **Lei seca de Sucessão ampliada** com os regimes de bens: arts. 1.314, 1.658 a 1.660, 1.667, 1.668, 1.672 a 1.679 e 1.684 a 1.687. A seção de jurisprudência ficou separada da de legislação.
- **Normas novas ou revistas**:
  - CPP, arts. 282, 310 e 312: os §§ 5º e 6º do art. 310 e o § 3º do art. 312, acrescentados pela Lei 15.272/2025, foram confirmados por mim na API do Senado.
  - Lei 8.112, art. 238; CF, art. 220, § 6º; CPC, art. 949; CC, arts. 3º, 4º, 151, 1.659 e 1.660; CP, arts. 10 e 180, § 3º; Lei 9.605, art. 34.
  - REsp 2.025.626/RS.
  - REsp 1.760.966/SP, que ganhou URL de inteiro teor no STJ.
- **Correções de cálculo e de conteúdo**: o Codex corrigiu cinco problemas, listados na seção 3.
- **`scripts/gerar-html.js`**, que gera `dist/LUME-Lab.html` em arquivo único.

## 2. Correções feitas nesta sincronização

| Problema | Arquivo | Correção | Teste |
|---|---|---|---|
| Com a decisão datada antes da instauração, ou com a instauração antes da ciência, o PAD afirmava "Decidida a tempo" ou "Prescrita", embora o próprio laboratório avisasse que o resultado perdia sentido jurídico | js/modules/ca-pad.js | A situação passa a ser "Sem conclusão: datas fora de ordem" | Caso "Decisão anterior à instauração", agora com a situação esperada; 6 cenários de referência atualizados (seção 4) |
| A mutação "prazo em dobro ≥ 0" sobrevivia: o aviso de prazo em dobro da Fazenda podia aparecer numa impugnação diferida sem que nenhum caso falhasse | js/modules/pc-recursos.js | Caso novo para impugnação diferida com prazo em dobro, sem aviso de prazo | A mutação passou a ser detectada |
| O título da calculadora encostava no rótulo "Família" | css/lab.css | Espaçamento abaixo do título | Inspeção visual |

## 3. Diferenças da referência de regressão introduzidas pelo Codex (44 cenários)

Cada linha compara a v0.2.8 com a versão do Codex. As mudanças se agrupam em cinco correções de mérito:

- **PAD:** a decisão proferida dentro do prazo passa a encerrar a análise ("Decidida a tempo"), sem um limite que não existe mais. A instauração posterior à prescrição não interrompe. A contagem recomeça no 141º dia (retomada). Uma instauração ainda futura em relação à data de referência é desconsiderada.
- **Prescrição civil:** um ato interruptivo com data posterior à de referência é ignorado. Uma suspensão iniciada depois de esgotado o prazo não tem efeito. Uma suspensão com datas invertidas deixa de produzir mensagem de causa.
- **Recursos:** a interlocutória fora do rol, sem urgência, não abre prazo autônomo (CPC, art. 1.009, § 1º). Ela vai para preliminar de apelação ou contrarrazões. Antes, o laboratório contava 15 dias úteis.
- **Erro de proibição evitável:** "Responde pelo crime. A pena poderá ser reduzida de um sexto a um terço", fiel ao "poderá" do art. 21 do CP.
- **Cenários novos** foram acrescentados à referência pelos casos novos.

| Laboratório | Cenário | Diferença |
|---|---|---|
| ca.pad | `{"instaurado":true,"dataInstauracao":"2020-01-01","decidido":true,"dataDecisao":"2020-05-20"}` | situ: "Em curso" → "Decidida a tempo"; limite: "2024-02-10" → "—" |
| ca.pad | `{"instaurado":true,"dataInstauracao":"2020-01-01","decidido":true,"dataDecisao":"2020-05-21"}` | situ: "Em curso" → "Decidida a tempo"; ret: "—" → "2020-05-21" |
| ca.pad | `{"penalidade":"advertencia","dataInstauracao":"2019-09-01"}` | seg: "2020-01-19" → "—"; mensagens: sai m-int/juris, m-int/juris |
| ca.pad | `{"instaurado":true,"dataInstauracao":"2020-05-01","decidido":true,"dataDecisao":"2020-01-01"}` | situ: "Em curso" → "Decidida a tempo"; limite: "2024-02-10" → "—" |
| ca.pad | `{}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"decidido":true,"dataDecisao":"2019-09-01"}` | situ: "Em curso" → "Decidida a tempo"; limite: "2024-02-10" → "—" |
| ca.pad | `{"dataInstauracao":"2018-01-01"}` | ret: "—" → "2018-05-22" |
| ca.pad | `{"penalidade":"suspensao","crime":true,"penaAbs":10,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":true,"penaAbs":4,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":10,"instaurado":true,"dataInstauracao":"2018-01-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2018-05-22" |
| ca.pad | `{"penalidade":"demissao","crime":true,"penaAbs":4,"instaurado":true,"dataInstauracao":"2019-09-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2020-01-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":6,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":true,"penaAbs":4,"instaurado":true,"dataInstauracao":"2019-09-01","decidido":false,"dataDecisao":"2019-09-01"}` | ret: "—" → "2020-01-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":2,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":4,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":true,"dataDecisao":"2024-03-01"}` | situ: "Em curso" → "Decidida a tempo"; ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":4,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"advertencia","crime":false,"penaAbs":10,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2019-09-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":1,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":true,"penaAbs":4,"instaurado":true,"dataInstauracao":"2018-01-01","decidido":true,"dataDecisao":"2024-03-01"}` | situ: "Em curso" → "Decidida a tempo"; ret: "—" → "2018-05-22" |
| ca.pad | `{"penalidade":"advertencia","crime":false,"penaAbs":14,"instaurado":true,"dataInstauracao":"2018-01-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2018-05-22" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":10,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":4,"instaurado":true,"dataInstauracao":"2019-09-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2020-01-20" |
| ca.pad | `{"penalidade":"demissao","crime":true,"penaAbs":4,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2019-09-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":10,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":true,"dataDecisao":"2024-03-01"}` | situ: "Em curso" → "Decidida a tempo"; ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":true,"penaAbs":4,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":true,"dataDecisao":"2024-03-01"}` | situ: "Em curso" → "Decidida a tempo"; ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":2,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2019-09-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":14,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"suspensao","crime":false,"penaAbs":4,"instaurado":true,"dataInstauracao":"2019-06-01","decidido":false,"dataDecisao":"2024-03-01"}` | ret: "—" → "2019-10-20" |
| ca.pad | `{"penalidade":"demissao","crime":false,"penaAbs":4,"instaurado":true,"dataInstauracao":"2019-09-01","decidido":false,"dataDecisao":"2019-09-01"}` | ret: "—" → "2020-01-20" |
| ca.pad | `{"penalidade":"suspensao","dataCiencia":"2023-01-10","dataInstauracao":"2024-12-02","referencia":"2025-04-21"}` | cenário novo |
| ca.pad | `{"penalidade":"suspensao","dataCiencia":"2023-01-10","dataInstauracao":"2024-12-02","referencia":"2025-04-22"}` | cenário novo |
| ca.pad | `{"penalidade":"advertencia","dataCiencia":"2024-12-01","dataInstauracao":"2024-12-02","referencia":"2025-10-18"}` | cenário novo |
| civil.prescricao | `{"suspensao":true,"suspAberta":false,"suspIni":"2021-01-10","suspFim":"2020-01-10"}` | mensagens: sai sus-conjugal/lei |
| civil.prescricao | `{"dataInicio":"2019-03-15","referencia":"2021-03-15","interrompe":true,"dataInterrupcao":"2024-03-15"}` | cenário novo |
| civil.prescricao | `{"dataInicio":"2019-03-15","referencia":"2023-04-15","suspensao":true,"suspIni":"2022-04-15","suspAberta":true}` | cenário novo |
| pc.recursos | `{"decisao":"int_fora_rol","inutilidade":false}` | dias: 15 → "Sem prazo autônomo"; fim: "2027-02-02" → null; corridos: 54 → "—"; mensagens: sai m-uteis/lei, m-rec/lei, m-feriado/simpl |
| pc.recursos | `{"decisao":"int_fora_rol","inutilidade":false,"viaAcordao":"especial","prerrogativa":"nenhuma"}` | dias: 15 → "Sem prazo autônomo"; fim: "2027-02-02" → null; corridos: 54 → "—"; mensagens: sai m-uteis/lei, m-rec/lei, m-feriado/simpl |
| pc.recursos | `{"dataIntimacao":"2027-01-19"}` | cenário novo |
| pc.recursos | `{"prerrogativa":"dobro_litis","dataIntimacao":"2026-03-06"}` | cenário novo |
| pc.recursos | `{"decisao":"int_fora_rol","inutilidade":false,"prerrogativa":"dobro_litis","dataIntimacao":"2026-12-21"}` | cenário novo |
| pc.recursos | `{"decisao":"int_fora_rol","inutilidade":true,"dataIntimacao":"2026-06-15"}` | cenário novo |
| penal.erro | `{"natureza":"proibicao","evitavel":true}` | consequencia: "Responde, com pena reduzida de um sexto a um terço" → "Responde pelo crime. A pena poderá ser reduzida de um sexto a um terço" |
| penal.erro | `{"natureza":"proibicao","evitavel":true,"previstoCulposo":false}` | consequencia: "Responde, com pena reduzida de um sexto a um terço" → "Responde pelo crime. A pena poderá ser reduzida de um sexto a um terço" |
| penal.erro | `{"natureza":"proibicao","evitavel":true,"previstoCulposo":true}` | consequencia: "Responde, com pena reduzida de um sexto a um terço" → "Responde pelo crime. A pena poderá ser reduzida de um sexto a um terço" |

## 4. Diferenças introduzidas nesta sincronização (6 cenários do PAD)

Os seis cenários têm datas fora de ordem: instauração anterior à ciência, ou decisão anterior à instauração. Em todos, a situação passou de "Prescrita" ou "Decidida a tempo" para "Sem conclusão: datas fora de ordem". Os demais campos não mudaram. A regeneração também acrescentou à referência os cenários dos casos que ainda não estavam nela; só houve acréscimos, nenhuma alteração.

## 5. Verificação

- `node js/tests/run.js`: 294 testes; saída 0.
- `node js/tests/run.js --mutacao`: 507/612 detectados pelos casos (83%), 603 (99%) com a referência. Os 7 sobreviventes são equivalentes:
  - m-netos e m-hib1, de `gt` para `ge`, como já documentado;
  - m-ai, de `and` para `or` com um só operando;
  - quatro mutações "0→1" em condições `dias > 0`, porque o prazo nunca vale 1 dia.
- `python3 tests/ui_smoke.py`: 680 verificações, 0 falhas.
- `python3 tests/partilha_ramos.py`: 10 testes, OK.
- Auditoria de acessibilidade com axe-core: sem violações nos onze laboratórios, nos casos práticos e no diálogo da calculadora, nos temas claro e escuro, em 1440 px e 390 px.

## 6. O que não foi verificado

- **Fontes da Câmara:** as novas fontes do Codex (páginas da Câmara dos Deputados) e os números de registro dos REsps 2.025.626 e 1.760.966 não foram reabertos por mim. Só os dispositivos do CPP foram confirmados, pela API do Senado.
- **Lei 15.358/2026:** o Senado também registra alteração no art. 310 do CPP por essa lei (DOU 25/3/2026). Não conferi se a síntese do art. 310 já a reflete.
