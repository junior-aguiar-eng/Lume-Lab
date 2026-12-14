# Controle de constitucionalidade · C0

[Laboratório ca.controle](../../js/modules/ca/controle.js) · main `da92236` · v0.2.63 · 13/12/2026 em Fortaleza (14/12 UTC).

**Escopo aprovado em 13/12/2026 (Fortaleza)** pela [decisão do mantenedor no PR #60](https://github.com/junior-aguiar-eng/Lume-Lab/pull/60#issuecomment-7684469355). Os três contrastes preservam os limites abaixo. A revisão editorial das sínteses e a consulta aos inteiros teores continuam pendentes. Os casos são fictícios. Nenhuma das leituras isoladas serve como orientação para propor a ação.

## Implementação em revisão

Em `#ca-controle`, a v0.2.66 distingue ausência de vínculo e falta de prova, exige seleção da revogação integral sem ressalvas e reserva o parâmetro exclusivamente estadual ao exame local. Na v0.2.67, CTL-1 e CTL-3 mudam a situação. CTL-2 muda apenas a resposta sobre a ADI, mantendo a advertência de subsidiariedade da ADPF. A coluna do motor nos casos abaixo retrata a base do levantamento.

## Triagem das regras

| Regra e fonte atual | A letra produz o mesmo desfecho? | Encaminhamento |
|---|---|---|
| `m-pert` · `stf-pertinencia` | Sem vínculo, não. O rol não explicita o requisito. | CTL-1 · `restricao` |
| `m-ant` · `stf-recepcao` | Para a disponibilidade da ADPF, sim. Para a exclusão da ADI, o art. 102, I, a, isolado não distingue a época da edição. | CTL-2 · `restricao` apenas quanto à ADI |
| `m-prej` · `stf-perda-objeto` | A lei especial não decide expressamente o efeito da revogação superveniente. | CTL-3 · `integracao` em recorte estrito |
| `m-frac` · SV 10 | Na arguição acolhida do caso da livraria, sim. O art. 949, II, do CPC já manda remeter. | Manter como fundamento. Separar afastamento implícito por incompatibilidade constitucional de mera interpretação ou inaplicabilidade aos fatos. |
| `m-stf` · art. 52, X | A competência do Senado está no texto. A simulação não escolhe tese sobre a eficácia geral de um RE. | Preservar o debate. Não equiparar efeitos entre as partes, força do precedente e suspensão da execução da lei. |
| `m-adpf-mun` · `stf-adpf-municipal` e subsidiariedade | Sim. A lei municipal não integra o objeto da ADI no STF. A Lei 9.882 já a inclui e exige examinar outro meio eficaz. | Manter a resposta condicional. A mera existência de ações individuais não decide se a lesão pode ser sanada de forma ampla, geral e imediata. |

São seis regras, com sete fundamentos `juris` ou `controversia`. Não há `excecao` de origem infralegal. As demais regras legais de competência, legitimação, eficácia e modulação não geram contraste por si.

## CTL-1 · Quem pode propor esta ADI?

**Proposta de `restricao`.** Uma confederação sindical nacional de trabalhadores do comércio, regularmente constituída e representativa, questiona em 2026 lei federal vigente de 2025 que disciplina apenas os requisitos de promoção de docentes federais. Está demonstrada a ausência de relação com as finalidades da confederação. Discute-se só a legitimidade ativa.

| Leitura | Resultado para a confederação |
|---|---|
| CF, art. 103, IX, e Lei 9.868, art. 2º, IX, lidos apenas como rol | Enquadra-se na categoria legitimada. O rol não exige expressamente esse vínculo. |
| STF, ADI 7.907 AgR, Pleno, rel. Min. Alexandre de Moraes, j. 30/03/2026, publ. 15/04/2026 | Falta pertinência temática. A autora não tem legitimidade para esta ADI. |
| Motor com `legitimado=especial` | “Admissível, se provada a pertinência temática”. O motor não recebe a prova e mantém `indet=true`. |

**Limites.** Com relação direta comprovada, as leituras convergem nesse ponto. Com prova insuficiente, manter a indicação condicional. O PGR dispensa essa demonstração. Não inferir ausência do vínculo de um campo vazio. Distinguir o tipo de autor da prova do vínculo e preservar a condição dos estudos antigos. Começar pela confederação sindical em ADI. A extensão a outros legitimados, ADC e ADPF pede exame próprio.

## CTL-2 · Cabe ADI contra a redação anterior à Constituição?

**Proposta de `restricao`.** No caso `imprensa-1985`, o PGR impugna hoje a exigência de licença para imprimir um jornal. A lei federal de 1985 continua aplicada em sua redação original. Há controvérsia relevante, lesão à liberdade de imprensa e ausência de outro meio eficaz para saná-la em caráter geral. O parâmetro é a CF de 1988, art. 220, § 6º.

| Leitura | A ADI está disponível? |
|---|---|
| Hipótese de leitura ampla do art. 102, I, a, sem corte temporal | Sim, pelo critério isolado da origem federal. O texto não ordena escolher ADI nem exclui a ADPF. |
| STF, ADI 2/DF, Pleno, rel. Min. Paulo Brossard, j. 06/02/1992, e ADI 5.565 AgR, Pleno, j. 05/09/2022 | Não. Examina-se a recepção material perante a nova Constituição. Satisfeitas as condições da Lei 9.882, cabe ADPF. |
| Motor com `momento=anterior_cf88` | Indica ADPF e ressalva os requisitos. O campo “Ação ou via” não exibe separadamente a disponibilidade da ADI. |

**Limites.** Na versão de 2005, cabe ADI e não há contraste. A data de uma intimação não muda a edição da norma. Excluir reedição, alteração material, confronto com emenda posterior e parâmetro exclusivamente estadual. Sem preceito fundamental ou com outro meio eficaz, a exclusão da ADI não assegura ADPF. A ADI 2 precede a Lei 9.882. A base para a ADPF está nos arts. 1º e 4º, § 1º, e o STF examinou norma estadual anterior à Constituição na ADPF 1.029, Pleno, j. 26/03/2025, publ. 30/05/2025.

**Decisão.** Manter o contraste apenas sobre a disponibilidade da ADI. O cabimento de ADPF contra direito anterior já consta da Lei 9.882.

## CTL-3 · O que acontece com a ADI após a revogação?

**Proposta condicionada de `integracao`.** O PGR questiona no STF uma lei estadual permanente de 2024 em face da CF. Em 2026, antes de iniciado o julgamento, a lei é integralmente revogada sem reprodução do conteúdo. A revogação é comunicada de imediato e não há indícios de fraude.

| Leitura | A revogação prejudica o exame da ADI? |
|---|---|
| CF, art. 102, I, a, e Lei 9.868, disciplina da ADI | Sem resposta expressa para o fato superveniente. Não presumir prosseguimento ou julgamento de mérito. |
| STF, ADI 1.302, Pleno, j. 31/08/2020, publ. 01/12/2020 | Em regra, sim. Perda superveniente do objeto, sem decisão sobre a validade da lei. |
| Motor com `momento=revogada` | “Ação prejudicada” em toda via concentrada, inclusive fora do recorte. |

**Exclusões.** Sem revogação, nenhum contraste. Reservar para análise individual a reprodução do conteúdo, a revogação parcial, os indícios de fraude e a comunicação só após o mérito. Na lei temporária, distinguir o exaurimento após impugnação tempestiva, inclusão em pauta e início do julgamento. Conferir ADI 7.257 ED, Pleno, j. 10/06/2025, publ. 28/08/2025, itens 4 a 6. Não estender automaticamente a ADC, ADPF ou representação estadual. O art. 21, parágrafo único, da Lei 9.868 trata da perda de eficácia da cautelar em ADC, questão distinta.

## Fontes, tempo e limites da consulta

- Textos oficiais lidos na data do levantamento, em síntese. [CF](https://www2.camara.leg.br/legin/fed/consti/1988/constituicao-1988-5-outubro-1988-322142-normaatualizada-pl.html), arts. 52, X, 97, 102, 103, 125, § 2º, e 220, § 6º. Parâmetro original de 05/10/1988, com redações atuais do art. 102, I, a (EC 3/1993), e do caput do art. 103 (EC 45/2004). [CPC](https://www2.camara.leg.br/legin/fed/lei/2015/lei-13105-16-marco-2015-780273-normaatualizada-pl.html), arts. 948 e 949, aplicável desde 18/03/2016.
- [Lei 9.868](https://normas.leg.br/api/public/binario/148444f1-e003-4d83-8a4d-d9e6d1ff8b7f/texto), arts. 2º, 14, III, 21, 27 e 31, vigência desde 11/11/1999. [Lei 9.882](https://normas.leg.br/api/public/binario/4d9c2b66-123b-4730-a7c4-0b057c6eb1a5/texto), publicação original, arts. 1º, 2º, I, 4º, § 1º, 10, § 3º, 11 e 14, vigência desde 06/12/1999.
- O [portal temático](https://portal.stf.jus.br/publicacaotematica/vertema.asp?lei=5235) e a [SV 10](https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=26&sumula=1216) retornaram HTTP 403. A ADI 2 vem da ficha existente. Para os demais julgados acima, consultei ementas pela Exordial. Falta conferir o inteiro teor no [STF](https://jurisprudencia.stf.jus.br/pages/search), inclusive a atualidade e eventual modulação de cada tese. Datas de julgamento ou publicação não foram usadas como corte. Os quóruns de modulação de efeitos de mérito não resolvem as perguntas de admissibilidade.

## Ajustes prévios autorizados em entrega separada

1. Rever `base` quando se combinam lei estadual anterior a 1988 e parâmetro estadual. O motor indica ADPF no STF mesmo sem parâmetro federal. Sinalizar o limite e consultar a disciplina estadual. Preservar o caso de lei posterior contra a CE.
2. Em `m-frac` e `q-frac`, delimitar a incompatibilidade constitucional, o acolhimento e a ausência de pronunciamento anterior do plenário ou órgão especial do próprio tribunal ou do Plenário do STF (CPC, art. 949, parágrafo único). O caso guiado já explicita esse limite. Na ADC, explicitar a premissa de controvérsia judicial relevante, hoje ausente da entrada (Lei 9.868, art. 14, III).
3. Levar à revisão separada as referências e os textos ausentes da lei seca, inclusive CF, arts. 102 e 103. Manter os estados atuais do acervo. Não regenerar a referência em C0.

**Decisão.** CTL-1 e CTL-2 aprovadas como `restricao`. CTL-3 aprovada como `integracao` no recorte estrito. A C5 deve testar as duas leituras e as exclusões.
