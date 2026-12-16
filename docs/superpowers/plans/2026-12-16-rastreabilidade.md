# Onde cada fonte é usada no LUME Lab

**Proposta aprovada pelo mantenedor · 16/12/2026** · [#82](https://github.com/junior-aguiar-eng/Lume-Lab/pull/82) · etapa 3 integrada pelo [#85](https://github.com/junior-aguiar-eng/Lume-Lab/pull/85) · [Base c7bb3ba](https://github.com/junior-aguiar-eng/Lume-Lab/tree/c7bb3ba) · v0.2.71

A [ARQ-1](2026-12-14-arquitetura.md#1--corrigir-a-rastreabilidade-das-fontes) ligou fontes a regras e exercícios. A proposta amplia essa consulta a contrastes, linhas do tempo e etapas de casos. Funciona com o site atual, independentemente da adoção do experimento da ARQ-6C.

## O que o estudante veria

Na ficha da fonte, manter **Usada em**, com um link por laboratório e a indicação dos usos diretos. Reunir os casos em um grupo próprio, com um link por história. Em fichas extensas, deixar os grupos expansíveis por teclado. Conservar a explicação jurídica do contraste que a ficha já exibe. Exibir o papel da fonte sem repetir a explicação.

| Ficha | Exemplo de leitura proposta |
|---|---|
| CC, art. 151 | **Invalidade do negócio jurídico** · Exercício. **Caso integrado** · O guindaste de Elisa. |
| STF, Tema 809 | **Sucessão legítima** · Regra, contraste na aplicação e evolução normativa. A mesma fonte aparece na faixa e na modulação. |
| CPC, art. 219 | **Recursos e prazos** · Regra e exercício. **Caso integrado** · O guindaste de Elisa. A citação na etapa civil da história não torna esse artigo uma regra do laboratório de Prescrição e decadência. |
| CP, art. 109 | Preservar os links para Prescrição da pretensão punitiva e Prescrição no processo disciplinar, mesmo antes de visitar o PAD. |

O link de caso abre a entrada normal da história ou retoma a tentativa da aba. A ficha não revela etapas futuras, provas, respostas ou variantes. Em Elisa, a versão B continua encerrada na segunda etapa, inclusive ao navegar pelo histórico. Uma referência indica onde estudar. Sua presença, isoladamente, não determina a regra aplicável aos fatos do aluno.

## O que a revisão jurídica precisa localizar

O registro completo fica na revisão do projeto. Por exemplo, uma mudança no art. 219 do CPC pede conferir a regra e os dois exercícios de Recursos e prazos, além de duas etapas de Elisa. A etapa de prazo existe nas versões A e B. A de recurso só existe em A. O relatório deve distinguir esses destinos sem criar uma etapa ou uma resposta a partir da citação.

Inventário de leitura da revisão indicada, com 423 fichas cadastradas. Cada linha acumula as anteriores. Contamos uma vez cada combinação de fonte e laboratório. Para examinar o impacto de um caso, usamos o laboratório declarado pela etapa. O vínculo continua identificado como uso pelo caso.

| Referências consideradas | Fontes distintas | Pares distintos | Acréscimo de pares |
|---|---:|---:|---:|
| Regras e exercícios do índice atual | 289 | 311 | — |
| Também os 25 contrastes e as 20 linhas normativas | 320 | 345 | 34 |
| Também as oito etapas de Maré e Elisa | 335 | 362 | 17 |

São **46 fontes e 51 pares adicionais** no recorte ampliado. Os 17 pares exclusivos de etapas precisam permanecer separados dos usos diretos. As 88 fichas sem vínculo nesse recorte podem aparecer em outros recursos, como calculadoras. A contagem não justifica excluir fichas nem alterar sua classificação.

## Entregas propostas

1. **Índice e conferência interna.** Derivar os vínculos das declarações abaixo, preservando o contrato de `LUME.usosPorNorma` e os totais atuais até a conferência. Validar os destinos, deduplicar ocorrências idênticas e conservar papéis diferentes. Comparar a lista com o inventário desta base e explicar alterações posteriores no PR. Entregar primeiro esta etapa para revisão, sem mudança visual.
2. **Ficha do estudante.** A partir do índice conferido, apresentar os dois grupos propostos. Preservar as rotas, o foco ao voltar, o progresso, o texto das fontes e a distinção entre leitura literal e aplicação. Verificar teclado e telas de 320 e 375 px. Nenhum painel técnico ou relatório de desenvolvimento entra na navegação pública.
3. **Impacto de alterações.** Produzir sob demanda, para o PR, a diferença entre a base e a revisão proposta, inclusive usos removidos. Listar fontes modificadas, itens potencialmente afetados e referências pendentes. Uma mudança relevante reabre a revisão pertinente conforme a [governança](../../governanca.md). O revisor humano avalia vigência, exceções, modulação e efeito nas hipóteses e registra sua decisão no PR. O relatório não concede validação jurídica.

| Origem | Dados para reproduzir a conferência e preservar o contexto |
|---|---|
| [Regras e exercícios](../../../js/kernel.js) | Ler as mensagens `rules[].say[].b` e o campo `basis` nas rodadas e nos grupos de exercícios. Conservar o módulo e o ID de cada item. |
| [Contrastes](../../../js/ui/contraste.js) | Em `LUME.divergencias`, distinguir `lei` de `aplicacao` por módulo e divergência. `textos` aponta trechos de lei seca. Preservar essas remissões sem inferir uma ficha jurídica pela coincidência do artigo. |
| [Evolução normativa](../../../js/data/linhas.js) | Em `LUME.linhas.dados`, ler `faixas[].normas`, `faixas[].mod.normas` e `intervalo.normas`. Conservar pergunta, marco e datas. Verificar o Tema 809 na modulação e a Lei 14.010/2020 no intervalo. |
| [Casos](../../../js/domain/casos.js) | Ler `etapas[].fontes` dos casos registrados. Identificar caso, revisão, etapa e módulo. Derivar as variantes permitidas pelo percurso existente. Duas etapas do mesmo módulo permanecem distintas. |

**Critérios de aceite.** Nenhuma perda dos 311 pares iniciais. Nenhum ID inexistente nos vínculos declarados. Uma fonte repetida em vários papéis preserva cada origem sem multiplicar links. Testar o retorno do PAD, as duas versões de Elisa, a Maré e um caso que repita um módulo. Respostas e dados locais do estudante ficam fora do índice e dos relatórios. Citações livres, mapas, calculadoras e inferências automáticas de fundamento ficam fora desta primeira ampliação.

## Conferência da etapa 1

Na [base b801017](https://github.com/junior-aguiar-eng/Lume-Lab/tree/b801017), a [consulta interna](../../README.md#localizar-usos-de-uma-fonte) reproduziu as três linhas do inventário. A comparação preservou os 311 pares originais e os IDs de suas regras e exercícios. Os arquivos compilados do site permaneceram idênticos.

O [teste do índice](../../../tests/indice_fontes.js) confere os vínculos e as variantes com os registros do acervo. Para revisar o art. 219 do CPC, execute `node scripts/fontes.js cpc219`. Em `laboratorios`, confira apenas `pc.recursos`. Em `casos`, confira `prazo` nas variantes `base` e `tardia` e `recurso` apenas em `base`.

## Conferência da etapa 2

O mantenedor integrou a etapa 1 pelo [#83](https://github.com/junior-aguiar-eng/Lume-Lab/pull/83) e autorizou a ficha de estudo. No site compilado, as 423 fichas foram percorridas em 320 px. As 335 com vínculos exibiram 345 links de laboratório e 52 de história. A contagem de histórias considera uma vez cada combinação de fonte e caso, inclusive quando o laboratório também cita a fonte. Já os 17 pares da tabela contam apenas combinações de fonte e laboratório acrescentadas pelas etapas.

- Abra o Tema 809. Confira a explicação em **Como aplicação** e um único link para Sucessão legítima com os papéis de regra, contraste na aplicação e evolução normativa.
- Abra o art. 219 do CPC. Confira um link para Recursos e prazos e outro para Elisa. No art. 132 do CC, expanda os cinco laboratórios pelo teclado e use Esc para voltar ao botão da fonte.
- No fim da versão B de Elisa, explore o prazo. Mesmo o link da ficha do art. 203 do CPC, citado apenas na etapa recursal, volta ao fim da versão B. O [teste de navegação](../../../tests/fluxos_ui.py) verifica também o histórico e a retomada da Maré.

## Conferência da etapa 3

O mantenedor integrou a etapa 2 pelo [#84](https://github.com/junior-aguiar-eng/Lume-Lab/pull/84) e autorizou o [relatório interno](../../README.md#comparar-o-impacto-nas-fontes). Para reproduzir cada comparação, use `node scripts/impacto-fontes.js BASE REVISÃO` com os commits da tabela.

| PR | Base | Revisão | Fichas a revisar | Verificação |
|---|---|---|---:|---|
| #74 | `4144986` | `f476869` | 6 | Seis textos oficiais, inclusive as complementações dos arts. 240 e 1.003 do CPC. |
| #75 | `f476869` | `c4bcd4a` | 6 | Faixas anteriores e novas da separação convencional. As duas pendências do CNJ são históricas e foram resolvidas no #77. |
| #76 | `c4bcd4a` | `07c06f2` | 34 | No art. 219 do CPC, duas etapas incluídas em Elisa, uma regra e dois exercícios mantidos em Recursos. |
| #77 | `dbe643f` | `a1a71ec` | 3 | CC/1916 e Resoluções CNJ 571 e 695 passaram de pendentes a conferidos. |
| #84 | `478f94f` | `c246702` | 0 | A alteração de interface preservou as fontes e os vínculos. |

Os [testes do relatório](../../../tests/impacto_fontes.js) também simulam a retirada integral de uma ficha, a alteração de uma transcrição compartilhada, a troca do estado de um contraste e uma remissão inexistente. A execução é local e sob demanda. A comparação entre `c246702` e `0c5f570` confirmou que a integração do relatório preservou as fontes e seus vínculos.
