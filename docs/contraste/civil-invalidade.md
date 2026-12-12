# Contraste · civil.invalidade

Levantamento C0 de 12/12/2026 · [Módulo de Invalidade](../../js/modules/civil/invalidade.js) · [Critério do plano](../superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md#princípios)

**Proposta ao revisor: nenhuma divergência calculável no recorte atual.** A Súmula 195 trata da via processual. O laboratório classifica o vício e calcula a decadência. Não recebe a espécie de ação nem decide se um bem pode permanecer penhorado.

## Regras examinadas

| Regra | Leitura dos dispositivos | Aplicação e proposta |
|---|---|---|
| `classe`, `m-anul`, `m-prazo` e `m-fraude` (`juris`) | O CC, arts. 158 a 161, 171, II, e 178, II, prevê anulabilidade por fraude contra credores e quatro anos desde a realização do negócio. O CPC, art. 790, VI, menciona expressamente ação autônoma. | A Súmula 195 afasta a anulação por esse fundamento nos embargos de terceiro. Mesmo resultado material. Manter fora do contraste e revisar a mensagem processual. |
| `m-sim` e `m-nulo` | A simulação é causa de nulidade no CC atual, arts. 167 a 169. O juiz deve pronunciá-la quando provada, ao conhecer do negócio ou dos seus efeitos. | O reconhecimento incidental de simulação provada é compatível com a letra. Preservam-se o negócio dissimulado válido e os direitos de terceiros de boa-fé. |
| `m-efeitos` (`doutrina`) | O art. 182 manda restituir as partes ao estado anterior ou indenizar pelo equivalente. | O debate temporal da sentença não gera uma segunda saída no motor. Excluir. |

A única mensagem marcada como `juris` é `m-fraude`. Não há mensagem `controversia` nem exceção de origem infralegal. A confirmação, a conversão substancial e a pausa legal de 2020 decorrem da legislação. A estimativa de dias úteis é uma limitação do calendário.

## Caso de controle · doação efetiva

Em 10/03/2023, um devedor doou efetivamente o único bem penhorável e ficou insolvente. Uma credora quirografária anterior pretende anular a doação. Considere provados os pressupostos, sem confirmação do negócio. Consulta em 12/12/2026.

| Leitura | Resultado |
|---|---|
| CC, arts. 158, 171, II, e 178, II | Negócio anulável. Ainda cabe a ação, com último dia estimado em 10/03/2027. |
| Aplicação observada em `#civil-invalidade` | Com `defeito=fraude`, `dataNegocio=2023-03-10`, `confirmado=false` e `referencia=2026-12-12`, o motor retornou anulabilidade e o mesmo limite. Disparou `m-fraude`. |

Se o donatário opuser embargos de terceiro à constrição, surge a questão processual do CPC, arts. 674 e 790, VI. O teste separado com `defeito=simulacao` retornou nulidade, sem limite para a declaração. A segunda execução muda o fato. Não serve como leitura literal da primeira. A ausência de prazo declaratório não resolve eventuais pretensões patrimoniais.

## Ponto para revisão · alcance da Súmula 195

- A [Súmula 195 do STJ e seus precedentes](https://www.stj.jus.br/docs_internet/revista/eletronica/stj-revista-sumulas-2010_14_capSumula195.pdf), Corte Especial, 01/10/1997, DJ 09/10/1997, refere-se ao CC de 1916. Sua formulação veda **anular** o ato por fraude contra credores nos embargos. Hoje o art. 790, VI, do CPC reforça a exigência de ação autônoma para a hipótese ali descrita.
- No [REsp 2.258.979/SC](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202600530064&dt_publicacao=08/10/2026), Quarta Turma, rel. Min. João Otávio de Noronha, julgado em 06/10/2026, publicado em 08/10/2026, o STJ conheceu parcialmente do recurso e negou provimento. A tese 5 da ementa inclui simulação **ou** fraude contra credores. O voto relata que a origem aplicou os arts. 158 e 159, mas fundamenta o conhecimento de ofício na nulidade por simulação, com referência ao REsp 1.927.496/SP. O acórdão ainda aplica as Súmulas 518 e 83 em pontos distintos.
- Essa tensão exige cautela. O julgado não declara cancelada a Súmula 195. Não identifiquei modulação no acórdão. Não generalizar o conhecimento de ofício para toda fraude contra credores nem confundir com fraude à execução (CPC, art. 792).

**Decisão solicitada.** Manter o caso fora do contraste e, em revisão própria, limitar a primeira frase de `m-fraude` à anulação em ação pauliana? Sugestão para discussão — “Em embargos de terceiro, não se anula o negócio por fraude contra credores (Súmula 195). Se houver simulação provada, examine a nulidade pelos arts. 167 e 168 do CC.”

Fontes legislativas consultadas em 12/12/2026 — [CC vigente, Lei 10.406/2002](https://www2.camara.leg.br/legin/fed/lei/2002/lei-10406-10-janeiro-2002-432893-normaatualizada-pl.html) e [CPC vigente, Lei 13.105/2015](https://www2.camara.leg.br/legin/fed/lei/2015/lei-13105-16-marco-2015-780273-normaatualizada-pl.html). Pesquisa auxiliar no ForgeLex e leitura dos documentos oficiais vinculados. Parecer preliminar, sem mudança no cadastro de fontes.
