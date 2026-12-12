# Contraste · civil.testamentaria (Sucessão testamentária)

> **Fase C0** do [plano de contraste](../superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md). Levantamento jurídico, sem alteração de código. Data: 12/12/2026.
>
> **Estado:** em 12/12/2026, o mantenedor confirmou T-1 como `ampliacao`, também para os testamentos público e cerrado, e decidiu tratar o art. 1.973 pela leitura de "descendente sucessível", o que tira T-2 do contraste. Autorizou ainda corrigir a falta de assinatura em PR próprio ([decisão](README.md#decisão-do-revisor-para-a-expansão-c5)). T-1 segue `pendente`: a decisão define o escopo e não confere as fontes. As conferências citadas são as que já constam de `js/data/normas.js`; nenhuma fonte foi marcada como conferida neste levantamento.
>
> **Pesquisa auxiliar:** o índice do STJ consultado pelo ForgeLex (espelhos de acórdãos dos Dados Abertos do STJ, com hash da fonte oficial) serviu só para localizar e cruzar precedentes. Isso não substitui a conferência editorial.

## Critério

Uma regra entra no contraste se a letra do dispositivo levar a um desfecho diferente do que o laboratório mostra, ou se não levar a desfecho nenhum. Fundamento `juris` que só interpreta a lei sem mudar o resultado fica fora (princípio 3 do plano). Exceções previstas no próprio Código (`excecao`, como os arts. 1.865 e 1.879) não são divergência.

## Regras com fundamento jurisprudencial, controvertido ou de exceção

| Regra ou mensagem | Fundamento | A letra daria o mesmo resultado? | Classificação proposta |
|---|---|---|---|
| `validade` (`testemunhas`) e `sintese` → `dispoTxt` · `m-testemunhas` | REsp 1.444.867; REsp 1.633.254 | **Não.** Sem o número mínimo de testemunhas, a forma não foi observada e o testamento é nulo (CC 166, IV) | Divergência T-1 · `ampliacao` |
| `validade` (`sem_assinatura`) · `m-assinatura` | REsp 1.618.754; REsp 1.633.254 | **Não**, no particular e no público com impressão digital | Achado corrigido em PR próprio; candidata a divergência futura |
| `efeitos` → `rompido` (`jaTinha`) · `m-ja-tinha` | REsp 1.169.639 | **Depende da leitura** do pronome no art. 1.973 | Candidata T-2 · `restricao`, com dúvida |
| `m-conhecia` | REsp 1.615.054; CC 1.975 | Sim. "Não o conhecia" está na letra | Fora |
| `m-rompe` (rompimento não é redução) | REsp 2.221.439; CC 1.973 a 1.975 | Sim | Fora |
| `m-deserd-injuria` | REsp 1.185.122 | Sim, no resultado. O laboratório não modela o ajuizamento de ação como fato | Fora |
| `m-deserd-efeito` | doutrina | A letra não resolve, e o resultado não é calculado | Fora |
| `m-rogo`, `m-excepcional` | CC 1.865; CC 1.879 | Exceções da própria lei | Fora |

## Divergências

### T-1 · Testemunhas abaixo do mínimo

**Dispositivo:** CC, arts. 1.864, II (público: duas testemunhas), 1.868, I (cerrado: duas), e 1.876, §§ 1º e 2º (particular: três). Pelo art. 166, IV, é nulo o negócio que não reveste a forma prescrita.

**Aplicação:** STJ, REsp 1.444.867 (3ª T., j. 23/9/2014) e REsp 1.633.254 (2ª Seção, Rel. Min. Nancy Andrighi, j. 11/3/2020), conferidos em `normas.js`: as formalidades do testamento se examinam à luz da vontade do testador. Vício puramente formal, sem dúvida sobre a capacidade ou a vontade, não invalida o testamento. A pesquisa auxiliar localizou o REsp 1.583.314 (3ª T., Rel. Min. Nancy Andrighi, j. 21/8/2018), que diz consolidada essa orientação e confirmou um testamento particular lido a duas testemunhas. Esse acórdão não está em `normas.js` e entra em C1 como fonte `pendente`.

**Situação:** `ampliacao`. A aplicação admite a validade numa hipótese que a letra fulmina.

**Alcance a registrar:** os precedentes tratam do testamento particular. O laboratório aplica a mesma leitura ao público e ao cerrado. Ou o revisor confirma a extensão, ou a divergência se limita ao particular, e o resultado do público e do cerrado com testemunhas a menos passa a "Nulo" também na aplicação. Essa segunda hipótese mudaria a regra atual e exigiria PR próprio, com caso de regressão.

**Implementação (C5):** a regra `contraste-testemunhas`, logo depois de `validade`, troca `testemunhas` por `nulo_forma` só na leitura literal. `rompido`, `dispoTxt`, `deserdTxt` e `clausulaTxt` passaram a tratar `nulo_forma` como `nulo`, o que não muda a aplicação, em que esse valor não ocorre. O REsp 1.583.314 foi cadastrado como `pendente`.

**Substituição literal proposta na C0:** exige um valor novo de `validade` na leitura literal (por exemplo, `nulo_forma`, com o texto "Nulo: forma não observada"). O valor `nulo` hoje carrega o texto da incapacidade. A substituição atinge `validade` e, por consequência, `eficaz`, `formaPendente`, `dispoTxt`, `deserdTxt` e `clausulaTxt`. É a divergência que mais testa o contrato de C1: o mapa de textos precisa aceitar a chave nova sem alterar a leitura padrão.

**Caso fictício:** Rosa escreve e assina de próprio punho um testamento particular, que lê a duas testemunhas. Ninguém duvida de sua capacidade nem de sua vontade. Ela tem dois filhos e deixa 40% a uma amiga.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Validade do testamento | Nulo: forma não observada | Vício formal: testemunhas abaixo do mínimo (validade depende da prova da vontade) |
| Disposições a terceiros | Ineficazes: o testamento é nulo | Eficácia pendente. Se a forma for reconhecida, até 40% cabem na parte disponível |

### T-2 · Descendente superveniente com prole anterior (candidata, com dúvida)

**Dispositivo:** CC, art. 1.973: sobrevindo descendente sucessível ao testador, "que não o tinha ou não o conhecia quando testou", rompe-se o testamento em todas as disposições, se o descendente sobreviver ao testador.

**Aplicação:** STJ, REsp 1.169.639 (4ª T., Rel. Min. Luis Felipe Salomão, j. 11/12/2012; conferido em `normas.js`): o rompimento só incide se, ao testar, o falecido não tinha prole ou não a conhecia. Havendo descendente, o superveniente não rompe o testamento, salvo prova de que o testador testaria de outro modo. A busca auxiliar não localizou outros acórdãos sobre o ponto.

**Por que a dúvida:** o pronome "o" admite duas leituras. Referido a "descendente sucessível" em sentido genérico, sustenta a solução do STJ, que seria então interpretação da letra, sem divergência. Referido ao próprio descendente que sobrevém, leva ao rompimento sempre que nasce filho depois do testamento. A classificação `restricao` só cabe se o revisor adotar a segunda leitura como literal.

**Substituição literal (C1), se aprovada:** na regra `efeitos`, `lei: { rompido: ['and', ['ne', '$validade', 'nulo'], ['in', '$fato', 'desc_novo', 'ignorancia']] }`.

**Caso fictício:** Davi testa deixando metade da herança a um sobrinho, quando já tinha uma filha. Depois nasce um segundo filho, e Davi morre sem alterar o testamento.

| Resultado | Pela letra (segunda leitura) | Na aplicação |
|---|---|---|
| Disposições a terceiros | Ineficazes: o testamento se rompeu | Valem: 50% cabem na parte disponível |

## Achado de modelagem (corrigido em PR próprio)

**Falta de assinatura.** Sem a assinatura do testador (fora do testamento público com assinatura a rogo), o laboratório classifica o vício como grave, mas trata as disposições como de eficácia pendente. Os precedentes citados seguem outra linha. O REsp 1.618.754 (3ª T., 2017) diz que a assinatura é requisito essencial do testamento particular e não admite assinatura a rogo. O REsp 1.633.254 (2ª Seção, 2020) admitiu só a impressão digital no lugar da assinatura, quando não há dúvida sobre a vontade. Como o laboratório não pergunta se houve impressão digital, ele aplica a toda falta de assinatura uma solução que o STJ deu só a essa hipótese. Isso é questão de fidelidade da regra atual, não de contraste. Proposta: corrigir em PR próprio, com a opção "impressão digital" e caso de regressão, antes de qualquer contraste sobre assinatura.

**Correção (decisão do mantenedor de 12/12/2026).** A pergunta "Há impressão digital do testador no lugar da assinatura" aparece só no particular comum e no público sem assinatura a rogo. O resultado agora é este:

| Forma | Sem assinatura, com impressão digital | Sem assinatura e sem impressão digital |
|---|---|---|
| Particular comum | Vício formal, pendente da prova da vontade (REsp 1.633.254) | Nulo (REsp 1.618.754) |
| Público | Com assinatura a rogo, válido (art. 1.865). Sem ela, vício formal, pelo critério do REsp 1.633.254 e pela fé pública do tabelião | Nulo |
| Cerrado | Nulo: o art. 1.868 exige a assinatura do testador (REsp 163.617, julgado sob o CC/1916) | Nulo |
| Particular excepcional | Nulo: o art. 1.879 exige texto de próprio punho e assinado (REsp 2.115.909) | Nulo |

Pontos que ficam registrados:
- O AREsp 2.281.675, lembrado pelo mantenedor para o cerrado, existe (AgInt, 4ª T., j. 29/5/2023). Mas a ementa só aplica as Súmulas 7 e 83 a vícios formais genéricos e não trata de impressão digital. Por isso o cerrado ficou nulo, sem exceção.
- No público sem assinatura a rogo, a impressão digital como vício formal estende ao público o critério firmado para o particular. Não foi localizado precedente específico.
- O art. 1.872 (quem não sabe ou não pode ler não testa na forma cerrada) e a assinatura eletrônica qualificada continuam fora do modelo.
- Os REsp 2.115.909 e 163.617 entraram em `normas.js` como `pendente`.
- A falta de assinatura no particular e no público com impressão digital pode virar divergência de contraste (pela letra, nulo), se o revisor aprovar.

## Perguntas ao revisor jurídico

1. T-1: confirma `ampliacao`? A leitura vale também para os testamentos público e cerrado?
2. T-2: qual leitura do art. 1.973 o laboratório deve tratar como literal? Se for a do STJ, a candidata sai do contraste.
3. Achado de modelagem: autoriza corrigir o tratamento da falta de assinatura em PR próprio?
