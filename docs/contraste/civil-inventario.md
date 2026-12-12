# Contraste · civil.inventario

> **C0 e C5** do [plano de contraste](../superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md). Levantamento e revisão do mantenedor em 12/12/2026.
>
> **Estado** · O mantenedor confirmou I-1 e I-2 do piloto, aprovou I-3 e I-4 e excluiu o Tema 1.200 do contraste. As quatro sínteses continuam em `pendente` até validação da redação final. As conferências das fontes têm registro próprio em `js/data/normas.js`.
>
> **Pesquisa auxiliar:** o índice do STJ consultado pelo ForgeLex (espelhos de acórdãos dos Dados Abertos do STJ, com hash da fonte oficial) serviu só para localizar e cruzar precedentes. Isso não substitui a conferência editorial.

## Critério

Uma regra entra no contraste se a letra do dispositivo levar a um desfecho diferente do que o laboratório mostra, ou se não levar a desfecho nenhum. Fundamento `juris` que só interpreta a lei sem mudar o resultado fica fora (princípio 3 do plano).

## Regras com fundamento jurisprudencial, controvertido ou infralegal

| Regra ou mensagem | Fundamento | A letra daria o mesmo resultado? | Classificação proposta |
|---|---|---|---|
| `via` → `testOk` · `m-testamento-stj` | REsp 1.808.767, 2.181.097 e 1.951.456 e AgInt nos EDcl no AREsp 2.460.192, Res. CNJ 35, art. 12-B | **Não.** O art. 610, caput, do CPC manda ao juízo o inventário com testamento | Divergência I-1 · `ampliacao` |
| `via` → `incOk` · `m-incapaz-res`, `m-incapaz-lei` | Res. CNJ 35, art. 12-A | **Não.** CPC 610, caput, e CC 2.016 levam ao juízo o inventário e a partilha com incapaz | Divergência I-2 · `controvertida` |
| `m-incapaz-test` (`extraControv`) | Res. CNJ 35, art. 12-B, III e IV | Não, pelos mesmos dispositivos | Absorvida por I-1 e I-2 |
| `textos` → `inventarianteTxt` (`ordem: 'fundada'`) · `m-ordem-fundada` | REsp 2.082.386 | **Não.** O art. 617 do CPC fixa uma ordem sem prever exceção | Divergência I-3 · `ampliacao` |
| `m-ordem-sem` | REsp 2.082.386 | Sim. Nomeação fora da ordem e sem razão é impugnável pela letra | Fora |
| `ataque-res` (`ataque: 'preterido'`, partilha julgada) · `m-preterido` | CC 124.274; REsp 1.857.852 | **Não.** O art. 658, III, do CPC torna rescindível a partilha julgada que preteriu herdeiro | Divergência I-4 · `restricao` |
| `prazo-peticao` · `m-preterido` (prazo) | Tema 1.200 do STJ; CC 205 | Sim. Os arts. 205, 189 e 1.784 do CC levam a dez anos contados da abertura | Fora por decisão do revisor |
| `prazo-anulacao` · `m-anulacao` | CPC 657; CC 2.027; REsp 2.181.097 | Sim. Um ano, como na letra | Fora |
| `m-atraso` | Súmula 542 do STF | Sim. A súmula admite a multa estadual; não muda resultado calculado | Fora |
| `m-formalidade-amig` | nota do modelo (`simpl`) | Não se aplica | Fora |

## Divergências

### I-1 · Escritura com testamento

**Dispositivo:** CPC, art. 610, caput: havendo testamento ou interessado incapaz, o inventário é judicial (conferido em 10/12/2026, Planalto).

**Aplicação:** STJ, REsp 1.808.767/RJ (4ª T., Rel. Min. Luis Felipe Salomão, j. 15/10/2019), admite escritura com testamento se os interessados forem capazes, concordes e assistidos, com testamento registrado judicialmente ou com autorização expressa do juízo. Res. CNJ 35/2007, art. 12-B, no texto compilado até a Res. 695/2026 (conferido em 11/12/2026).

**Consolidação:** a pesquisa auxiliar localizou o REsp 1.951.456 (3ª T., Rel. Min. Nancy Andrighi, j. 23/8/2022), que contrapõe expressamente a leitura literal do art. 610 à sistemática e teleológica, e o AgInt nos EDcl no AREsp 2.460.192 (3ª T., Rel. Min. Marco Aurélio Bellizze, j. 20/5/2024), que reafirma o REsp 1.808.767 como jurisprudência da Corte. O REsp 2.181.097 (4ª T., Rel. Min. João Otávio de Noronha, j. 28/4/2025), já citado em `m-testamento-stj` e conferido em 11/12/2026, também afirma que a partilha extrajudicial vale com testamento, se os herdeiros forem capazes e concordes. As duas Turmas de direito privado convergem. Conferidos em 12/12/2026 os inteiros teores do [REsp 1.951.456/RS](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202102372993&dt_publicacao=25/08/2022) e do [AgInt nos EDcl no AREsp 2.460.192/RN](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202302916076&dt_publicacao=23/05/2024). O agravo foi desprovido com aplicação das Súmulas 7 e 83. A convergência das Turmas não equivale a tese vinculante. O modelo segue o art. 12-B e exige autorização expressa em sentença transitada em julgado.

**Situação:** `ampliacao`. A aplicação admite a escritura numa hipótese que a letra exclui.

**Substituição literal (C1):** na regra `via-testamento`, `lei: { testOk: ['eq', '$testamento', 'nao'] }`.

**Caso fictício:** Helena morre deixando testamento já registrado em juízo, com autorização expressa para a via extrajudicial. Os três filhos são capazes, concordam e têm advogado.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Via do inventário | Via judicial obrigatória | Escritura pública ou via judicial, à escolha |

### I-2 · Escritura com interessado incapaz

**Dispositivo:** CPC, art. 610, caput (conferido em 10/12/2026), e CC, art. 2.016: a partilha é sempre judicial se algum herdeiro for incapaz.

**Aplicação:** Res. CNJ 35/2007, art. 12-A (compilado até a Res. 695/2026, conferido em 11/12/2026): admite escritura com interessado incapaz, com quinhão pago em parte ideal de cada bem e manifestação favorável do Ministério Público.

**Por que `controvertida`** · A autorização vem exclusivamente da norma administrativa do CNJ. Discute-se o alcance do poder regulamentar diante do CPC e do CC (CF, arts. 22, I, e 103-B). A revisão não identificou precedente vinculante do STF ou do STJ que resolva essa compatibilidade.

**Apresentação** · “Como se aplica na prática?” abrange o ato administrativo. O modelo pressupõe ausência de disposição sobre os bens do incapaz e exige manifestação favorável do Ministério Público para a eficácia da escritura.

**Substituição literal (C1):** `lei: { incOk: ['not', '$incapaz'] }`.

**Caso fictício:** Otávio morre sem testamento. Herdam a viúva e dois filhos, um deles com 15 anos. Todos concordam, têm advogado, o quinhão do menor é pago em parte ideal de cada bem e o Ministério Público concorda.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Via do inventário | Via judicial obrigatória | Escritura pública, eficaz após o Ministério Público |

### I-3 · Ordem de nomeação do inventariante

**Dispositivo:** CPC, art. 617: "O juiz nomeará inventariante na seguinte ordem" (conferência em `normas.js`).

**Aplicação** · O [REsp 2.082.386/SC](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202301617550&dt_publicacao=15/09/2023), da 3ª Turma, julgado em 12/9/2023 e reconferido em 12/12/2026, admite excepcionalmente a inversão por razões fundadas e afasta a livre escolha pelo juiz.

**Situação:** `ampliacao`. A aplicação admite nomeação fora da ordem que a letra não prevê.

**Critério** · A razão fundada muda o resultado da nomeação. Se a ordem foi respeitada ou a inversão carece de motivo, as leituras coincidem.

**Substituição literal** · `excecao-ordem` usa `lei: { admiteInversao: false }`. A comparação exige que a via aplicada seja judicial obrigatória.

**Caso fictício:** a viúva convivia com o falecido, mas está internada sem condições de administrar. O juiz nomeia o filho mais velho, que já administra os imóveis, e fundamenta a decisão.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Inventariante | Nomeação impugnável: ordem legal desrespeitada | Alteração admitida, se fundamentada |

### I-4 · Herdeiro preterido na partilha julgada

**Dispositivo:** CPC, art. 658, III: é rescindível a partilha julgada por sentença "se preteriu herdeiro ou incluiu quem não o seja"; prazo de dois anos do trânsito (CPC, art. 975).

**Aplicação** · O [CC 124.274/PR](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201201849037&dt_publicacao=20/05/2013) (2ª Seção, rel. Min. Raul Araújo, j. 8/5/2013, registro 2012/0184903-7) trata da competência para a petição de herança e da posição do herdeiro que ficou fora do inventário. O [REsp 1.857.852/SP](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202000097505&dt_publicacao=22/03/2021) (3ª Turma, j. 16/3/2021) examina a falta de citação de litisconsorte necessário. Ambos tratam de homologação, conforme os inteiros teores reconferidos em 12/12/2026. Para a partilha julgada, o laboratório aplica o limite subjetivo da coisa julgada (CPC, art. 506) em conjunto com a petição de herança (CC, art. 1.824). Essa extensão é uma leitura sistemática do modelo.

**Situação:** `restricao`. A aplicação tira do art. 658, III, o herdeiro que não foi parte, hipótese que a letra abrange.

**Alcance:** a divergência só dispara na partilha julgada (`consenso` falso). Na partilha amigável o CPC não prevê preterição de herdeiro entre os vícios do art. 657, e a letra também leva à petição de herança.

**Substituição literal** · `via-preterido` reserva a petição de herança na leitura literal à partilha amigável. Na julgada, a rescisória usa o biênio a partir do trânsito. Se o trânsito informado antecede a morte ou sucede a ação, o painel pede a conferência da data e omite o vencimento literal. O cálculo aplicado preserva a transição do CC e o RJET.

**Caso fictício:** Rui morre em 10/11/2020. A partilha é julgada por sentença, com trânsito em 15/3/2022, sem a citação de Bia, filha reconhecida depois. Bia ajuíza a ação em 10/6/2024.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Ataque à partilha | Decaiu o direito à rescisória (dois anos) | Partilha ineficaz perante o preterido: cabe petição de herança |
| Último dia para agir | 15/3/2024 | 10/11/2030 (data nominal, sem ajuste de fim de semana) |

## Fora do contraste

**Prazo da petição de herança (Tema 1.200).** O plano listou esta regra como `integracao`. O levantamento não confirma a divergência. A pesquisa auxiliar localizou o mérito do tema (REsp 2.029.809 e 2.034.650, 2ª Seção, Rel. Min. Marco Aurélio Bellizze, j. 22/5/2024, DJe 28/5/2024), com a tese: o prazo prescricional da petição de herança conta-se da abertura da sucessão, e sua fluência não é impedida, suspensa nem interrompida pela ação de reconhecimento de filiação. O fundamento é a vertente objetiva da *actio nata* (CC, art. 189) somada à *saisine* (CC, art. 1.784); o prazo de dez anos vem do art. 205. A letra, portanto, já leva ao mesmo desfecho. O tema encerrou divergência entre as Turmas (EAREsp 1.260.418, 2ª Seção, j. 26/10/2022), o que é controvérsia superada, e não diferença entre lei e aplicação. A revisão confirmou a manutenção como `juris` comum.

## Observações

1. **Inventário e partilha.** O art. 2.016 do CC trata da partilha; o art. 610 do CPC, do inventário. A leitura literal de I-2 usa os dois. O painel mantém essa distinção.
2. **Hipótese descartada.** Cogitou-se que `stj-resp2181097` estaria trocado em `m-testamento-stj`, por ser o precedente da anulação. O registro em `normas.js` mostra que o acórdão trata dos dois pontos. A citação está correta.
