# Processo administrativo disciplinar · C0 e curadoria da C5

[Laboratório ca.pad](../../js/modules/ca/pad.js) · [cálculo padClock](../../js/domain/calc.js) · base do levantamento original `da92236` · v0.2.63 · 13/12/2026 em Fortaleza (14/12 UTC).

**Escopo aprovado em 13/12/2026 (Fortaleza)** pela [decisão do mantenedor no PR #60](https://github.com/junior-aguiar-eng/Lume-Lab/pull/60#issuecomment-7684469355). PAD-1 e PAD-2 aprovadas. PAD-3 adiada. Os casos fictícios tratam de servidores civis regidos pela Lei 8.112/1990, sem crime, causas especiais ou outro procedimento. Não se aplicam automaticamente a estados ou militares.

## Curadoria de PAD-1 e PAD-2

**Parecer do [#86](https://github.com/junior-aguiar-eng/Lume-Lab/pull/86) · 16/12/2026 · [base 0c5f570](https://github.com/junior-aguiar-eng/Lume-Lab/tree/0c5f570) · v0.2.71.** O [#63](https://github.com/junior-aguiar-eng/Lume-Lab/pull/63) ajustou as premissas e o [#64](https://github.com/junior-aguiar-eng/Lume-Lab/pull/64) integrou os contrastes.

**Decisão jurídica de 16/12/2026.** O mantenedor `junior-aguiar-eng` validou as duas sínteses e aprovou separadamente a explicação de `q-sit`. O [PR de `fix/pad-recordacao` para a main](https://github.com/junior-aguiar-eng/Lume-Lab/pulls?q=is%3Apr+head%3Afix%2Fpad-recordacao) registra a decisão comunicada ao Codex. O estado `validada` aplica-se aos dois contrastes. Cada ficha de fonte mantém o estado `conferida`.

| Item aprovado | Decisão e limite |
|---|---|
| **PAD-1** · [ciência](#pad-1--quem-precisa-conhecer-o-fato) | Manter `integracao`. O art. 142, § 1º, isolado deixa o destinatário em aberto. A Súmula 635 identifica a autoridade competente para instaurar. Exigir que o enunciado estabeleça essa competência e a ciência do mesmo fato. |
| **PAD-2** · [interrupção](#pad-2--o-prazo-fica-interrompido-até-a-decisão-final) | Manter `restricao`. No PAD ordinário federal, passados mais de 140 dias desde a publicação da primeira portaria válida e tempestiva, sem decisão até a consulta, a leitura isolada mantém a interrupção. Na aplicação sumular, o prazo integral volta a correr no 141º dia. |
| **Recordação ativa** · `q-sit` | Usar a explicação abaixo para uma decisão durante a interrupção, até o 140º dia. Preservar gabaritos, alternativas, datas e o cálculo. |

### Evidências conferidas em 16/12/2026

- [Lei 8.112/1990, texto atualizado da Câmara](https://www2.camara.leg.br/legin/fed/lei/1990/lei-8112-11-dezembro-1990-322161-normaatualizada-pl.html), arts. 142, 143, 151, I, 152, 167, 169, § 1º, 238 e 252. O art. 151, I, vincula a instauração à **publicação** do ato que constitui a comissão. Uma ordem interna ou a assinatura da portaria pode preceder a publicação. O texto da Câmara serviu de base para os dispositivos, inclusive quando o endereço original da ficha no Planalto não respondeu.
- [Súmula 635, Informativo 649 do STJ, p. 1](https://processo.stj.jus.br/docs_internet/informativos/PDF/Inf0649.pdf#page=1), Primeira Seção, julgamento em 12/06/2019, DJe de 17/06/2019. Conferidos os três elementos do enunciado — ciência da autoridade competente, primeiro ato válido de instauração e retomada integral após 140 dias.
- [AgInt no MS 28.186/DF, inteiro teor](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202103531100&dt_publicacao=21/03/2023), rel. Min. Assusete Magalhães, Primeira Seção, julgamento em 14/03/2023, DJe de 21/03/2023, itens III a VI da ementa e conclusão do voto. O caso distingue a notícia de outros fatos da ciência da infração investigada e a ordem de instaurar da publicação da portaria. A decisão confirma a retomada por inteiro. Tratava de demissão. Os 180 dias dos exemplos decorrem do art. 142, III, para advertência.

Os exemplos tratam de servidores públicos civis federais e de fatos posteriores à vigência da lei. Não se identificou modulação expressa nos trechos examinados. Esta análise não fixa a publicação da súmula como início da orientação. O recorte exclui infração também capitulada como crime, regimes estaduais ou militares, procedimentos especiais e a hipótese reservada de PAD-3.

### Gabaritos e exercícios

No [módulo](../../js/modules/ca/pad.js), as perguntas de leitura literal e de aplicação usam o mesmo cenário. Em PAD-1, `q-ciencia-lei` → `aberto` e `q-ciencia` → `competente`. Em PAD-2, `q-interrupcao-lei` → `interrompido` e `q-interrupcao` → `integral`. A linha do tempo exibe a aplicação sumular. A leitura literal é um exercício de interpretação, sem recomendar uma solução concorrente para o caso.

| Rodada | Parecer e desfecho | Conferência independente do calendário |
|---|---|---|
| `relatorio-2025-09-10` | `esgotado` · `impede` | Ciência do reitor em 10/09/2025. Os 180 dias vencem em 09/03/2026, antes da consulta de 10/04/2026. |
| `relatorio-2025-12-10` | `aberto` · `prossegue` | A ciência passa para 10/12/2025. Vencimento em 08/06/2026, depois da mesma consulta. A notícia de junho à chefia não muda. |
| `portaria-pad` | `interrompe` · `prossegue` | Ciência em 10/01/2023. A publicação válida em 02/12/2024 antecede o fim do biênio. O 140º dia é 21/04/2025, o 141º é 22/04. Em 12/05/2026, o novo biênio está em curso. |
| `portaria-investigacao` | `investiga` · `impede` | Mesmas datas, mas só houve coleta preliminar. Vencimento em 10/01/2025. A investigação não é uma sindicância formal nem resolve PAD-3. |

Os vencimentos são nominais. Por exemplo, o simulador projeta 21/04/2027 para o novo biênio de `portaria-pad`. Se não houver expediente no vencimento, aplicar o art. 238 antes de concluir pela prescrição. O exemplo pergunta sobre maio de 2026 e independe desse ajuste. O 141º dia já é o primeiro do novo prazo.

### Resultado dos testes e ajuste aprovado

A comparação das duas leituras em 14 cenários reproduziu os marcos das tabelas e as exclusões. Em PAD-1, datas iguais não disparam o contraste. Uma instauração futura não altera a consulta. Em PAD-2, a decisão no 140º dia evita a retomada. Decisões no 141º ou no último dia nominal ainda são tempestivas no exemplo. No dia seguinte ao vencimento, com expediente no último dia, a decisão é tardia. Uma decisão ainda futura não encerra a contagem na data consultada.

**Verificação de `q-sit`.** Em `#ca-pad`, escolha advertência, ciência em 10/01/2025, instauração em 12/02/2025, decisão final em 02/07/2025 e consulta em 30/12/2025. O resultado é “Decidida a tempo”. Em Recordação ativa, a resposta “Não” é correta. Na v0.2.71, a explicação mostrava “Vencimento nominal: —”. O [relógio](../../js/domain/calc.js) deixa o vencimento em branco porque não há novo período a contar.

**Texto aprovado**

> A decisão final ocorreu durante a interrupção, até o 140º dia. O prazo não voltou a correr. Por isso, não há novo vencimento a calcular.

A explicação depende de decisão já ocorrida, interrupção válida e ausência de novo vencimento. Mudar a decisão para 03/07/2025 (141º dia) mantém a resposta “Não” e exibe o vencimento nominal de 29/12/2025. As demais consultas com vencimento calculável preservam a data. A questão `q-140` mantém a resposta de 140 dias e fica oculta diante de instauração futura ou tardia.

**Impacto.** O [índice](../README.md#localizar-usos-de-uma-fonte) localizou as quatro fichas diretas (`l8112-142`, `l8112-142-3`, `l8112-152` e `stj-sum635`) e a auxiliar `l8112-238` apenas em `ca.pad`, sem etapas de casos integrados. Todas têm o estado `conferida`. As perguntas de recordação foram conferidas também no código, pois o índice de exercícios cobre rodadas e grupos de microcasos. Registrar a decisão sobre cada contraste e sobre `q-sit` no PR antes de alterar a interface ou os estados editoriais.

## Triagem das regras

| Regra e fonte atual | A letra produz o mesmo desfecho? | Encaminhamento |
|---|---|---|
| `m-ini` · art. 142, § 1º, e Súmula 635 | A lei não identifica quem precisa conhecer o fato. O STJ identifica a autoridade competente para abrir o procedimento. | PAD-1 · `integracao` |
| `m-int` · art. 142, §§ 3º e 4º, e Súmula 635 | Na primeira instauração válida de PAD ordinário, sim quanto à interrupção. Sem decisão após 140 dias, não quanto à duração. | PAD-2 · `restricao` sobre a duração |
| `m-int` · origem dos 140 dias, arts. 152 e 167 | A soma dos prazos de conclusão, prorrogação e julgamento explica o limite, mas os artigos não fixam sozinhos o efeito prescricional. | Mesmo PAD-2. Não duplicar a contagem. |
| `m-crime` · art. 142, § 2º, e CP, art. 109 | Sim no recorte de pena máxima em abstrato, sem condenação ou causa especial. A regra remete à lei penal. | Sem contraste. O #63 já distinguiu a remissão legal da simplificação sobre a pena máxima. |

Não há `controversia` nem `excecao` infralegal. A leitura de `m-semins` e `m-dec` também depende da Súmula 635. Ambas estão classificadas como jurisprudência. O aviso `m-pmal` delimita o regime. A investigação preliminar do caso guiado e uma sindicância formal não são necessariamente o mesmo ato.

## PAD-1 · Quem precisa conhecer o fato?

**Classificação validada · `integracao`.** Em 10/06/2025, a chefia imediata tomou ciência documentada de infração punível com advertência. Não tinha competência para abrir o procedimento. Em 10/12/2025, o relatório chegou ao reitor, única autoridade competente. Não houve instauração. Pergunta em 10/04/2026, como na rodada `relatorio-2025-12-10` do laboratório.

| Leitura | É possível fixar o início e concluir pela prescrição? |
|---|---|
| Art. 142, III e § 1º, isolado | Prazo de 180 dias. A expressão “data em que o fato se tornou conhecido” não escolhe entre os dois destinatários. Sem marco único, não calcular um vencimento literal. |
| Súmula 635 do STJ | Ciência em 10/12/2025. Vencimento nominal em 08/06/2026. Prazo em curso na consulta. |

**Por que isso importa.** Usar 10/06/2025 no simulador leva a 07/12/2025 como vencimento nominal e a “Prescrita” em abril. É uma simulação do erro de escolher a chefia como marco. A lei não manda usar a primeira notícia ou a data da infração. O dever de apuração do art. 143 não resolve por si a competência para instaurar.

**Controle e limite.** Se a própria chefia for a autoridade competente e não houver outro marco, as leituras convergem. O cálculo recebe `dataCiencia` como marco qualificado. A notícia anterior em `dataChefia` só serve à comparação. Preservar esse significado. As perguntas pareadas exigem duas ciências em dias diferentes, com identificação da competência de cada destinatário. Estudos antigos não recebem uma ciência anterior presumida. Se a competência estiver em disputa, deixar a conclusão em aberto.

## PAD-2 · O prazo fica interrompido até a decisão final?

**Classificação validada · `restricao`.** A autoridade competente conhece a infração em 10/01/2025. A primeira portaria válida de PAD ordinário é publicada em 12/02/2025, antes do vencimento original em 09/07/2025. Cabe apenas advertência. Em 30/12/2025 ainda não houve decisão. Admita expediente em 29/12/2025 e ausência de causa adicional de suspensão ou interrupção.

| Leitura | Situação em 30/12/2025 |
|---|---|
| Art. 142, §§ 3º e 4º, isolado, com a expressão “até a decisão final proferida por autoridade competente” | Prazo ainda interrompido. Sem decisão final, não há data de retomada nem novo vencimento determinado por essa leitura. |
| Súmula 635 do STJ | Prescrita. A interrupção terminou no 140º dia, 02/07/2025. O primeiro dia do novo prazo integral foi 03/07. Os 180 dias terminaram em 29/12/2025. |

**Memória de cálculo.** O limite de 140 dias corresponde a 60 para conclusão, até 60 de prorrogação quando justificada e 20 para julgamento. O art. 167 conta estes últimos do recebimento do processo. O limite sumular não pressupõe uma prorrogação concedida em cada processo. O vencimento nominal do exemplo é a publicação mais 140 e mais 180 dias corridos. Não somar outro dia ao tomar o 141º como primeiro dia contado. O simples excesso do prazo de julgamento não anula o PAD (art. 169, § 1º) nem consuma sozinho a prescrição.

| Fronteira de regressão | Texto isolado | Aplicação esperada |
|---|---|---|
| Sem decisão em 02/07, 140º dia | Interrompido | Interrompido |
| Decisão final em 02/07 | Decidida a tempo | Decidida a tempo, sem retomada |
| Sem decisão em 03/07, 141º dia | Interrompido | Em curso por inteiro, sem aproveitar apenas o saldo |
| Sem decisão em 29/12 | Interrompido | Último dia nominal, ainda em curso |
| Primeira instauração só em 10/07, após o vencimento original, com expediente em 09/07 | Prescrita | Prescrita, sem reabertura |

O motor reproduz a coluna aplicada. O contraste exige instauração efetiva, tempestiva e válida, mais de 140 dias transcorridos e ausência de decisão até a consulta. Quando já houve decisão, o simulador considera a data do julgamento sem exibir o par de leituras.

## PAD-3 · Hipótese reservada para sindicância investigativa

Em 10/01/2025, a autoridade competente conhece infração sujeita a advertência. Em 12/05/2025 instaura formalmente sindicância exclusivamente investigativa, sem acusação e sem poder sancionador. Não há outro ato até 11/08/2025. Uma leitura ampla da palavra “sindicância” no § 3º manteria a interrupção. Pela Súmula 635, falta caráter punitivo e o prazo nominal terminou em 09/07/2025, dia com expediente na hipótese.

**Adiamento confirmado.** Seria uma `restricao` se a leitura ampla for aceita. O campo `instaurado` representa apenas PAD ordinário. Não o reutilizar para sindicância. A simples coleta preliminar de informações já exemplificada em `portaria-investigacao` não basta para contrapor as leituras. Examinar a natureza do ato, os arts. 143 a 146 e o regime da sindicância antes de ampliar o laboratório. A primeira instauração punitiva válida é o controle positivo quanto à interrupção. Não transferir automaticamente os 140 dias a outros ritos.

## Fontes, tempo e providências do levantamento original

- [Lei 8.112/1990, texto atualizado da Câmara](https://www2.camara.leg.br/legin/fed/lei/1990/lei-8112-11-dezembro-1990-322161-normaatualizada-pl.html), arts. 1º, 142 a 146, 152, 167, 169, § 1º, 238 e 252. Vigência desde a publicação em 12/12/1990. A contagem exclui o começo e inclui o vencimento. Sem expediente no vencimento, o art. 238 prevê prorrogação ao primeiro dia útil seguinte. O laboratório não conhece o calendário da repartição.
- [STJ, Informativo 649, p. 1](https://processo.stj.jus.br/docs_internet/informativos/PDF/Inf0649.pdf#page=1), Súmula 635, Primeira Seção, j. 12/06/2019, DJe 17/06/2019. Enunciado lido na publicação institucional de 21/06/2019. O [SCON](https://scon.stj.jus.br/SCON/sumstj/toc.jsp?sumula=635.num.) não respondeu nesta rodada. Sem modulação expressa no enunciado. O DJe não foi adotado como início automático da tese. Os casos são posteriores e não resolvem transições históricas.
- [CP, art. 109](https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-2848-7-dezembro-1940-412868-normaatualizada-pe.html), texto atualizado da Câmara. Conferência limitada ao enquadramento da pena abstrata. A existência de persecução penal, pena concreta e causas especiais fica fora das propostas.
- Os quadros são sínteses, salvo os fragmentos entre aspas. A v0.2.71 já inclui o art. 142 na lei seca e explicita os requisitos na ficha `stj-sum635`. O texto do art. 142, III, reproduz a grafia “quanto á advertência” da Câmara. Manter a distinção entre transcrição e síntese.

**Decisão de escopo no #60.** PAD-1 aprovada como `integracao` e PAD-2 como `restricao`. Ajustes de fontes, lei seca e enunciados autorizados em separado, preservando `padClock` e os estudos anteriores.
