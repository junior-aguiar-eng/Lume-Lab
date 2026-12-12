# Contraste · civil.prescricao

Levantamento C0 de 12/12/2026 · [Prescrição e decadência](../../js/modules/civil/prescricao.js) · [Critério do plano](../superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md#princípios)

**PCIV-1 · `restricao` aprovada em 12/12/2026 · curadoria `pendente`.** No inadimplemento contratual sem prazo especial, o STJ restringe o alcance da expressão “reparação civil” do art. 206, § 3º, V, do CC à responsabilidade extracontratual. O prazo geral do art. 205 passa a reger o exemplo. O motor já aplica esse resultado.

## Regras examinadas

| Regra | A letra produz o mesmo desfecho? | Proposta |
|---|---|---|
| Tabela `P`, `prazo`, `relogio`, `pz-contratual` (`juris`) e `sintese` | Uma leitura isolada e ampla de “reparação civil” abrange também a contratual. No caso abaixo, o triênio já terminou e o decênio ainda corre. | PCIV-1. A restrição recai sobre a incidência do triênio, embora o prazo aplicável fique maior. |
| `pz-extracontratual` e `pz-geral` | Sim. A reparação extracontratual comum segue o triênio. O prazo residual é decenal. | Não duplicar PCIV-1. |
| `m-susp-dec-inc` (`excecao`), `m-susp-dec` e `m-int-dec` | Sim. O art. 207 ressalva disposição legal contrária. O art. 208 remete expressamente ao art. 198, I, para a decadência. | Exceção legislativa, sem contraste. A incapacidade absoluta atual corresponde aos menores de 16 anos (art. 3º). |
| `m-int`, `m-int-tarde`, `m-renuncia`, `m-rjet` e `m-calendario` | Os arts. 191 e 202 do CC, o art. 240 do CPC e o art. 3º da Lei 14.010/2020 fornecem regras próprias. O ato tardio isolado não prova renúncia. | Sem segunda saída jurisprudencial no recorte. A estimativa do calendário não é divergência. |

Não há mensagem `controversia` nem exceção infralegal. A única mensagem `juris` é gerada para `contratual`. Aluguéis, enriquecimento sem causa, dívida líquida, alimentos, fato do produto ou serviço e anulação têm opções próprias de base legal. O termo inicial é informado pelo estudante.

## PCIV-1 · Mesmo inadimplemento, dois prazos

Uma empresa contratou outra para adequar uma linha de produção. Em 10/03/2022, a prestadora descumpriu definitivamente a obrigação. Nesse dia a contratante conheceu o dano e já podia exigir reparação. Pede perdas e danos a apurar. Não há relação de consumo, cobrança de dívida líquida documentada, prazo especial, suspensão ou interrupção. Consulta em 12/12/2026.

| Leitura | Prazo e último dia estimado | Situação em 12/12/2026 |
|---|---|---|
| “leitura ampla do texto, afastada pelo STJ” (art. 206, § 3º, V) | 3 anos · 10/03/2025 | Prescrição consumada |
| Aplicação do art. 205 conforme a Corte Especial | 10 anos · 10/03/2032 | Em curso |

Em `#civil-prescricao`, use `pretensao=contratual`, `dataInicio=2022-03-10`, `referencia=2026-12-12`, `interrompe=false` e `suspensao=false`. O motor retornou **10 anos, em curso, 10/03/2032**. A primeira linha é um contrafactual jurídico calculado para os mesmos fatos. A v0.2.54 mostra essa comparação no painel. A linha do tempo exibe o prazo aplicado e a faixa de resultados identifica a hipótese afastada.

Como controles independentes, mantendo as datas, o motor retornou 10/03/2025 para `extracontratual` e 10/03/2027 para `divida`. Alterar a natureza da pretensão muda o caso. Os testes mantêm `contratual` nas duas leituras e conferem prazo, vencimento, situação e linha do tempo. Um ato interruptivo em 10/03/2026 reinicia apenas o prazo decenal, pois o triênio hipotético já teria terminado.

## Fundamento e limites

1. O [Código Civil vigente](https://www2.camara.leg.br/legin/fed/lei/2002/lei-10406-10-janeiro-2002-432893-normaatualizada-pl.html), arts. 189, 205 e 206, § 3º, V, não qualifica expressamente a expressão “reparação civil” como extracontratual. A leitura ampla tem apoio no voto vencido. Não é a única leitura possível do Código nem uma opção de prazo disponível à parte.
2. No [EREsp 1.281.594/SP](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201102118907&dt_publicacao=23/05/2019), Corte Especial, 15/05/2019, DJe 23/05/2019, rel. Min. Benedito Gonçalves, rel. para acórdão Min. Felix Fischer, prevaleceu por 7 a 5 a leitura sistemática. Os itens III a VI da ementa vinculam as perdas e danos à obrigação principal e ressalvam prazo diferenciado. O julgamento uniformiza jurisprudência em embargos de divergência. Não o apresentar como repetitivo.
3. O [REsp 2.099.022/RS](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202303441158&dt_publicacao=27/11/2025), Terceira Turma, rel. Min. Humberto Martins, 24/11/2025, publicação em 27/11/2025, reafirma a distinção e afasta a prescrição trienal na pretensão indenizatória contratual.
4. **Vigência e modulação.** O exemplo começa sob o CC de 2002, depois do julgamento de 2019 e da pausa do RJET. O item 2 da ementa do [AgInt nos EREsp 1.602.681/ES](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201503204500&dt_publicacao=27/05/2021), Corte Especial, rel. Min. Luis Felipe Salomão, 25/05/2021, DJe 27/05/2021, registra expressamente que a Corte Especial não concedeu efeitos prospectivos ao EREsp 1.281.594/SP. O item 3 afasta a modulação pedida naquele caso diante da oscilação jurisprudencial anterior. O julgamento de 2019 não reinicia a contagem.

**Decisão do mantenedor.** PCIV-1 aprovada como `restricao` do art. 206, § 3º, V, com a legenda “leitura ampla do texto, afastada pelo STJ”. A v0.2.54 explicita a ressalva “salvo prazo específico” em `pz-contratual` e na ficha `stj-eresp1281594`. A identificação final da ficha já corrige a data para 15/05/2019.

Pesquisa em 12/12/2026 com apoio do ForgeLex e leitura dos inteiros teores oficiais vinculados. A classificação aprovada não altera o estado das fontes no laboratório.
