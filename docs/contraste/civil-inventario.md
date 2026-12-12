# Contraste · civil.inventario

> **Fase C0** do [plano de contraste](../superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md). Levantamento jurídico, sem alteração de código. Data: 12/12/2026.
>
> **Estado:** todas as divergências abaixo estão `pendente`. Em 12/12/2026, o mantenedor aprovou I-1 e I-2 para o piloto (C4); as demais não entraram. A aprovação define o escopo e não confere as fontes ([decisão](README.md#decisão-do-revisor-para-o-piloto-c4)). As conferências citadas são as que já constam de `js/data/normas.js`, com a data registrada lá; nenhuma fonte foi marcada como conferida neste levantamento.
>
> **Pesquisa auxiliar:** o índice do STJ consultado pelo ForgeLex (espelhos de acórdãos dos Dados Abertos do STJ, com hash da fonte oficial) serviu só para localizar e cruzar precedentes. Isso não substitui a conferência editorial.

## Critério

Uma regra entra no contraste se a letra do dispositivo levar a um desfecho diferente do que o laboratório mostra, ou se não levar a desfecho nenhum. Fundamento `juris` que só interpreta a lei sem mudar o resultado fica fora (princípio 3 do plano).

## Regras com fundamento jurisprudencial, controvertido ou infralegal

| Regra ou mensagem | Fundamento | A letra daria o mesmo resultado? | Classificação proposta |
|---|---|---|---|
| `via` → `testOk` · `m-testamento-stj` | REsp 1.808.767; REsp 2.181.097; Res. CNJ 35, art. 12-B | **Não.** O art. 610, caput, do CPC manda ao juízo o inventário com testamento | Divergência I-1 · `ampliacao` |
| `via` → `incOk` · `m-incapaz-res`, `m-incapaz-lei` | Res. CNJ 35, art. 12-A | **Não.** CPC 610, caput, e CC 2.016 levam ao juízo o inventário e a partilha com incapaz | Divergência I-2 · `controvertida` |
| `m-incapaz-test` (`extraControv`) | Res. CNJ 35, art. 12-B, III e IV | Não, pelos mesmos dispositivos | Absorvida por I-1 e I-2 |
| `textos` → `inventarianteTxt` (`ordem: 'fundada'`) · `m-ordem-fundada` | REsp 2.082.386 | **Não.** O art. 617 do CPC fixa uma ordem sem prever exceção | Divergência I-3 · `ampliacao` (candidata nova) |
| `m-ordem-sem` | REsp 2.082.386 | Sim. Nomeação fora da ordem e sem razão é impugnável pela letra | Fora |
| `ataque-res` (`ataque: 'preterido'`, partilha julgada) · `m-preterido` | CC 124.274; REsp 1.857.852 | **Não.** O art. 658, III, do CPC torna rescindível a partilha julgada que preteriu herdeiro | Divergência I-4 · `restricao` (candidata nova) |
| `prazo-peticao` · `m-preterido` (prazo) | Tema 1.200 do STJ; CC 205 | Sim. Os arts. 205, 189 e 1.784 do CC levam a dez anos contados da abertura | Fora, com ressalva (ver abaixo) |
| `prazo-anulacao` · `m-anulacao` | CPC 657; CC 2.027; REsp 2.181.097 | Sim. Um ano, como na letra | Fora |
| `m-atraso` | Súmula 542 do STF | Sim. A súmula admite a multa estadual; não muda resultado calculado | Fora |
| `m-formalidade-amig` | nota do modelo (`simpl`) | Não se aplica | Fora |

## Divergências

### I-1 · Escritura com testamento

**Dispositivo:** CPC, art. 610, caput: havendo testamento ou interessado incapaz, o inventário é judicial (conferido em 10/12/2026, Planalto).

**Aplicação:** STJ, REsp 1.808.767/RJ (4ª T., Rel. Min. Luis Felipe Salomão, j. 15/10/2019), admite escritura com testamento se os interessados forem capazes, concordes e assistidos, com testamento registrado judicialmente ou com autorização expressa do juízo. Res. CNJ 35/2007, art. 12-B, no texto compilado até a Res. 695/2026 (conferido em 11/12/2026).

**Consolidação:** a pesquisa auxiliar localizou o REsp 1.951.456 (3ª T., Rel. Min. Nancy Andrighi, j. 23/8/2022), que contrapõe expressamente a leitura literal do art. 610 à sistemática e teleológica, e o AgInt nos EDcl no AREsp 2.460.192 (3ª T., Rel. Min. Marco Aurélio Bellizze, j. 20/5/2024), que reafirma o REsp 1.808.767 como jurisprudência da Corte. O REsp 2.181.097 (4ª T., Rel. Min. João Otávio de Noronha, j. 28/4/2025), já citado em `m-testamento-stj` e conferido em 11/12/2026, também afirma que a partilha extrajudicial vale com testamento, se os herdeiros forem capazes e concordes. As duas Turmas de direito privado convergem. Os dois acórdãos da 3ª Turma não estão em `normas.js`; entram em C1 como fontes `pendente` até conferência.

**Situação:** `ampliacao`. A aplicação admite a escritura numa hipótese que a letra exclui.

**Substituição literal (C1):** na regra `via`, `lei: { testOk: ['eq', '$testamento', 'nao'] }`.

**Caso fictício:** Helena morre deixando testamento já registrado em juízo, com autorização expressa para a via extrajudicial. Os três filhos são capazes, concordam e têm advogado.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Via do inventário | Via judicial obrigatória | Escritura pública ou via judicial, à escolha |

### I-2 · Escritura com interessado incapaz

**Dispositivo:** CPC, art. 610, caput (conferido em 10/12/2026), e CC, art. 2.016: a partilha é sempre judicial se algum herdeiro for incapaz.

**Aplicação:** Res. CNJ 35/2007, art. 12-A (compilado até a Res. 695/2026, conferido em 11/12/2026): admite escritura com interessado incapaz, com quinhão pago em parte ideal de cada bem e manifestação favorável do Ministério Público.

**Por que `controvertida`:** a divergência vem de ato normativo, sem precedente localizado que a confirme ou a afaste. A busca auxiliar no índice do STJ não encontrou julgado sobre o art. 12-A. O painel deve dizer que não há entendimento jurisprudencial consolidado e que o laboratório segue a resolução, como já faz `m-incapaz-lei`.

**Ponto para o revisor:** se o rótulo "Qual o entendimento jurisprudencial?" for mantido para uma divergência que vem só de resolução, o texto precisa nomear a Resolução CNJ 35 e deixar claro que se trata de norma administrativa, cuja compatibilidade com o CPC é discutida.

**Substituição literal (C1):** `lei: { incOk: ['not', '$incapaz'] }`.

**Caso fictício:** Otávio morre sem testamento. Herdam a viúva e dois filhos, um deles com 15 anos. Todos concordam, têm advogado, o quinhão do menor é pago em parte ideal de cada bem e o Ministério Público concorda.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Via do inventário | Via judicial obrigatória | Escritura pública, eficaz após o Ministério Público |

### I-3 · Ordem de nomeação do inventariante (candidata nova)

**Dispositivo:** CPC, art. 617: "O juiz nomeará inventariante na seguinte ordem" (conferência em `normas.js`).

**Aplicação:** STJ, REsp 2.082.386 (3ª T., j. 12/9/2023; conferido em 11/12/2026): a ordem é obrigatória e não pode ser escolhida livremente, mas admite flexibilização excepcional por razão fundada. A pesquisa auxiliar confirmou o acórdão e a expressão de jurisprudência "consolidada" na ementa.

**Situação:** `ampliacao`. A aplicação admite nomeação fora da ordem que a letra não prevê.

**Dúvida de enquadramento:** pode-se ler a flexibilização como interpretação do verbo "nomeará" sem mudança de desfecho. O resultado `invent` muda ("Alteração admitida, se fundamentada" × nomeação impugnável), por isso a proposta é incluir. Decisão do revisor.

**Substituição literal (C1):** em `textos`, `lei: { inventarianteTxt: ['map', '$ordem', { respeitada: 'Nomeação regular', fundada: 'Nomeação impugnável: ordem legal desrespeitada', sem: 'Nomeação impugnável: ordem legal desrespeitada' }] }`.

**Caso fictício:** a viúva convivia com o falecido, mas está internada sem condições de administrar. O juiz nomeia o filho mais velho, que já administra os imóveis, e fundamenta a decisão.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Inventariante | Nomeação impugnável: ordem legal desrespeitada | Alteração admitida, se fundamentada |

### I-4 · Herdeiro preterido na partilha julgada (candidata nova)

**Dispositivo:** CPC, art. 658, III: é rescindível a partilha julgada por sentença "se preteriu herdeiro ou incluiu quem não o seja"; prazo de dois anos do trânsito (CPC, art. 975).

**Aplicação:** STJ, CC 124.274 (2ª Seção, Rel. Min. Raul Araújo, j. 8/5/2013) e REsp 1.857.852 (3ª T., j. 16/3/2021), ambos conferidos em 11/12/2026: a sentença de partilha não faz coisa julgada contra herdeiro que não participou do inventário; o caminho é a petição de herança (ou a declaração de inexistência), sem rescisória. A pesquisa auxiliar confirmou o REsp 1.857.852. O CC 124.274 não foi localizado no índice consultado: a busca por número devolveu o REsp 124.274 (5ª T., 1999), outro processo. A conferência de `normas.js` continua sendo a referência.

**Situação:** `restricao`. A aplicação tira do art. 658, III, o herdeiro que não foi parte, hipótese que a letra abrange.

**Alcance:** a divergência só dispara na partilha julgada (`consenso` falso). Na partilha amigável o CPC não prevê preterição de herdeiro entre os vícios do art. 657, e a letra também leva à petição de herança.

**Substituição literal (C1):** quando `ataque` for `preterido` e não houver consenso, a leitura literal usa `prazo-rescisoria` (trânsito + 2 anos) e o texto "Ação rescisória da partilha julgada no prazo". Exige que `prazo-rescisoria` também rode nessa hipótese na leitura literal; o contrato de `lei` precisa admitir isso sem alterar a leitura padrão.

**Caso fictício:** Rui morre em 2020. A partilha é julgada por sentença, com trânsito em 10/3/2022, sem a citação de Bia, filha reconhecida depois. Bia ajuíza a ação em 10/6/2024.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Ataque à partilha | Decaiu o direito à rescisória (dois anos) | Partilha ineficaz perante o preterido: cabe petição de herança |
| Último dia para agir | 10/3/2024 | dez anos da abertura (2030) |

## Fora do contraste, com ressalva

**Prazo da petição de herança (Tema 1.200).** O plano listou esta regra como `integracao`. O levantamento não confirma a divergência. A pesquisa auxiliar localizou o mérito do tema (REsp 2.029.809 e 2.034.650, 2ª Seção, Rel. Min. Marco Aurélio Bellizze, j. 22/5/2024, DJe 28/5/2024), com a tese: o prazo prescricional da petição de herança conta-se da abertura da sucessão, e sua fluência não é impedida, suspensa nem interrompida pela ação de reconhecimento de filiação. O fundamento é a vertente objetiva da *actio nata* (CC, art. 189) somada à *saisine* (CC, art. 1.784); o prazo de dez anos vem do art. 205. A letra, portanto, já leva ao mesmo desfecho. O tema encerrou divergência entre as Turmas (EAREsp 1.260.418, 2ª Seção, j. 26/10/2022), o que é controvérsia superada, e não diferença entre lei e aplicação. Proposta: manter como `juris` comum. Se o revisor entender que a ausência de termo inicial no art. 1.824 basta para `integracao`, o painel deve dizer "A lei não resolve expressamente" e citar o Tema 1.200.

## Achados incidentais (não corrigidos nesta fase)

1. **Inventário e partilha.** O art. 2.016 do CC trata da partilha; o art. 610 do CPC, do inventário. A leitura literal de I-2 usa os dois. O texto do painel deve manter essa distinção.
2. **Hipótese descartada.** Cogitou-se que `stj-resp2181097` estaria trocado em `m-testamento-stj`, por ser o precedente da anulação. O registro em `normas.js` mostra que o acórdão trata dos dois pontos. A citação está correta.

## Perguntas ao revisor jurídico

1. I-1: confirma `ampliacao` e a inclusão, como fontes adicionais, do REsp 1.951.456 e do AgInt nos EDcl no AREsp 2.460.192, depois de conferidos?
2. I-2: aceita `controvertida` para divergência que vem de resolução sem precedente localizado? Como o rótulo jurisprudencial deve tratar ato normativo?
3. I-3: a flexibilização da ordem do art. 617 é divergência de desfecho ou interpretação sem mudança de resultado?
4. I-4: confirma `restricao` e a limitação à partilha julgada?
5. Tema 1.200: confirma a exclusão do contraste ou prefere `integracao`?
