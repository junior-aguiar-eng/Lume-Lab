# Contraste · civil.sucessaogeral (Sucessão em geral)

> **Fase C0** do [plano de contraste](../superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md). Levantamento jurídico, sem alteração de código. Data: 12/12/2026.
>
> **Estado:** a divergência abaixo está `pendente`. Em 12/12/2026, o mantenedor confirmou G-1 como `ampliacao`, com a ressalva do rol taxativo; o painel cita o REsp 1.938.984 como registro da controvérsia doutrinária, e a fraude à execução fica fora do contraste ([decisão](README.md#decisão-do-revisor-para-a-expansão-c5)). A decisão define o escopo e não confere as fontes. As conferências citadas são as que já constam de `js/data/normas.js`; nenhuma fonte foi marcada como conferida neste levantamento.
>
> **Pesquisa auxiliar:** o índice do STJ consultado pelo ForgeLex (espelhos de acórdãos dos Dados Abertos do STJ, com hash da fonte oficial) serviu só para localizar e cruzar precedentes. Isso não substitui a conferência editorial.

## Critério

Uma regra entra no contraste se a letra do dispositivo levar a um desfecho diferente do que o laboratório mostra, ou se não levar a desfecho nenhum. Fundamento `juris` que só interpreta a lei sem mudar o resultado fica fora (princípio 3 do plano).

## Regras com fundamento jurisprudencial

| Regra ou mensagem | Fundamento | A letra daria o mesmo resultado? | Classificação proposta |
|---|---|---|---|
| `indignidade` → `causaLegal` (`infracional`) · `m-ind-infracional` | REsp 1.943.848 | **Não.** O art. 1.814, I, fala em homicídio doloso; ato infracional não é crime | Divergência G-1 · `ampliacao` |
| `m-ind-rol` | CC 1.814; REsp 1.943.848 | Sim. A taxatividade é a da letra | Fora |
| `m-tacita` | REsp 1.622.331 | Sim. Concretiza os "atos próprios da qualidade de herdeiro" do art. 1.805 | Fora |
| `atos` → `atoTxt` (`renuncia_favor`) · `m-translativa` | REsp 1.402.675; REsp 1.252.353 | Sim. O art. 1.805, § 2º, a contrario, e o art. 1.793 tratam a renúncia em favor de pessoa certa como aceitação seguida de cessão | Fora (já sinalizado por `cond`) |
| `m-cred-trans` | REsp 1.252.353; CC 1.813 | Sim, no resultado. O acórdão extrai do art. 1.813 a proteção dos credores também na renúncia translativa | Fora |
| `sintese` → `credTxt` (`execucao`) · `m-execucao` | REsp 1.252.353; CPC 792 | Interpretação sistemática dos arts. 1.813 do CC e 792 do CPC, sem leitura literal com outro desfecho claro | Fora, com nota |
| `cessao-res` → `cessaoTxt` (`bem`) · `m-cessao-bem` | REsp 1.809.548 | Sim, no resultado. O art. 1.793, § 2º, diz "ineficaz"; o STJ acrescenta validade e posse, que não são calculadas | Fora (já sinalizado por `cond`) |

## Divergência

### G-1 · Ato infracional análogo ao homicídio

**Dispositivo:** CC, art. 1.814, I: são excluídos da sucessão os herdeiros que houverem sido autores, coautores ou partícipes de homicídio doloso, ou tentativa deste, contra o autor da herança, seu cônjuge, companheiro, ascendente ou descendente.

**Aplicação:** STJ, REsp 1.943.848 (3ª T., Rel. Min. Nancy Andrighi, j. 15/2/2022, DJe 18/2/2022; conferido em `normas.js`). O rol é taxativo, sem analogia nem interpretação extensiva, mas não exige leitura literal: o ato infracional análogo ao homicídio doloso, praticado pelo filho adolescente contra os pais, está abrangido pelo art. 1.814, I. A pesquisa auxiliar confirmou o acórdão. A própria ementa diz que a leitura literal levaria ao resultado oposto: como tecnicamente não houve homicídio, o herdeiro não seria excluído. No mesmo dia, o REsp 1.938.984 (3ª T.) julgou o pedido juridicamente possível e registrou a "contundente divergência" doutrinária sobre o tema.

**Situação:** `ampliacao`. A aplicação alcança hipótese que a letra, no sentido técnico-penal, exclui. O STJ evita o termo "interpretação extensiva" e fala em interpretação teleológica. O painel deve reproduzir essa ressalva, para não sugerir que o rol deixou de ser taxativo.

**Consolidação:** um precedente de Turma. Não foi localizado julgamento da 2ª Seção. O painel deve dizer "entendimento da 3ª Turma do STJ", e não "jurisprudência consolidada".

**Implementação (C5):** a regra `contraste-infracional`, logo depois de `indignidade`, repete `causaLegal` na aplicação e, na leitura literal, retira o ato infracional do homicídio: `['and', '$causaLegal', ['not', ['and', ['eq', '$causa', 'homicidio'], '$infracional']]]`. O efeito é o da substituição proposta abaixo, sem duplicar a lista de causas.

**Substituição literal proposta na C0:** na regra `indignidade`, `lei: { causaLegal: ['and', ['in', '$causa', 'homicidio', 'calunia', 'fraude'], ['not', ['and', ['eq', '$causa', 'homicidio'], '$infracional']]] }`. `excluido` e `indTxt` derivam de `causaLegal` na regra seguinte, de modo que a substituição se propaga sem outra mudança.

**Caso fictício:** Teo, com 17 anos, mata a mãe dolosamente e responde por ato infracional. O irmão propõe a ação de exclusão um ano depois da abertura da sucessão. Não há perdão.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Indignidade | Não há exclusão: o ato não está no rol legal | Excluído, se a causa for provada na ação |

## Fora do contraste, com nota

**Renúncia e fraude à execução.** O REsp 1.252.353 (4ª T., Rel. Min. Luis Felipe Salomão, j. 21/5/2013, confirmado na pesquisa auxiliar) declara ineficaz perante o exequente a renúncia do devedor citado que o torna insolvente, combinando o art. 1.813 do CC com o então art. 593, III, do CPC/1973. Pode-se sustentar que a renúncia abdicativa não é "alienação" para o art. 792 do CPC atual, o que levaria o credor só à via do art. 1.813, com o prazo de trinta dias. O acórdão, porém, apoia-se no próprio art. 1.813, e o levantamento não encontrou leitura literal consolidada com outro desfecho. Proposta: manter como `juris` comum. A conferência do correspondente atual do art. 593, III (art. 792, V, do CPC) fica como pendência editorial.

**Cessão de bem singular.** O art. 1.793, § 2º, declara ineficaz a cessão de bem da herança considerado singularmente. O REsp 1.809.548 acrescenta que a cessão é válida, tem eficácia condicionada à partilha e transmite a posse. O resultado do laboratório ("Ineficaz perante os coerdeiros até a partilha") é compatível com a letra, e o `cond` do resultado já identifica a leitura do STJ.

## Perguntas ao revisor jurídico

1. G-1: confirma `ampliacao`, com a ressalva de que o STJ mantém o rol taxativo?
2. G-1: o painel deve citar o REsp 1.938.984 como registro da controvérsia doutrinária?
3. Fraude à execução: confirma a exclusão do contraste?
