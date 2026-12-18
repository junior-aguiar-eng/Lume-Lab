# Roteiro de desenvolvimento

Consulte o [estado atual](STATUS.md) para escolher o próximo trabalho. Este índice organiza as quatro frentes aprovadas. Os planos vinculados concentram os critérios de aceite, as tarefas e as evidências de cada etapa.

| Frente | Sequência | Referência |
|---|---|---|
| Arquitetura | ARQ-0 a [ARQ-6C](superpowers/plans/2026-12-16-arq6c.md) integradas · adoção do carregamento por assunto adiada → [rastreabilidade das fontes](superpowers/plans/2026-12-16-rastreabilidade.md) · três etapas integradas | [Plano e medições](superpowers/plans/2026-12-14-arquitetura.md#ensaio-da-arq-6a) |
| Acervo atual | 0 · fontes e orientação → S1 · vocação e quinhões → S2 · percurso de Sucessões → P1 · dosimetria e prescrição → A1 · demais laboratórios | [Plano de evolução](superpowers/plans/2026-12-11-evolucao.md) |
| Lei e jurisprudência | C0 · levantamento → C1 · motor → C2 · resultado → C3 · lei seca → C4 · piloto → C5 · expansão | [Plano de contraste](superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md) e [levantamentos jurídicos](contraste/README.md) |
| Linhas do tempo (frente própria, aprovada em 13/12/2026; L1 na v0.2.60; L2 de Inventário na v0.2.63, de Prescrição civil na v0.2.64, de Recursos com Tutelas na v0.2.65 de Prisão preventiva na v0.2.68 e de Prescrição penal na v0.2.72) | L0 · levantamento → L1 · motor e Sucessão legítima → L2 · expansão por área → L3 · ligação com casos, contraste e recordação | [Plano das linhas do tempo](superpowers/plans/2026-12-13-linhas-do-tempo.md) e [levantamento L0](linhas/README.md) |

## Ponto de retomada

**Arquitetura.** O [#80](https://github.com/junior-aguiar-eng/Lume-Lab/pull/80) consolidou o site como única entrega. O [#81](https://github.com/junior-aguiar-eng/Lume-Lab/pull/81) integrou o experimento isolado. O mantenedor adiou a adoção. O [#82](https://github.com/junior-aguiar-eng/Lume-Lab/pull/82) integrou a proposta de rastreabilidade. O [#83](https://github.com/junior-aguiar-eng/Lume-Lab/pull/83) integrou o índice da etapa 1. O [#84](https://github.com/junior-aguiar-eng/Lume-Lab/pull/84) levou os destinos à ficha do estudante. O [#85](https://github.com/junior-aguiar-eng/Lume-Lab/pull/85) integrou o [relatório de impacto](README.md#comparar-o-impacto-nas-fontes) para revisão jurídica dos PRs.

O [PR #30](https://github.com/junior-aguiar-eng/Lume-Lab/pull/30) concluiu a verificação técnica de A1 na v0.2.45. A revisão humana das sínteses e das fontes continua aberta. O [PR #29](https://github.com/junior-aguiar-eng/Lume-Lab/pull/29) já incorporou as perguntas pareadas nos quatro módulos de Sucessões.

**Curadoria jurídica do acervo.** O mantenedor validou [PAD-1 e PAD-2](contraste/ca-pad.md#curadoria-de-pad-1-e-pad-2) e aprovou a explicação de `q-sit` para decisões durante a interrupção. O [#87](https://github.com/junior-aguiar-eng/Lume-Lab/pull/87) integrou a implementação. A [curadoria de CTL-1 a CTL-3](contraste/ca-controle.md#curadoria-de-ctl-1-a-ctl-3) foi aprovada pelo mantenedor, inclusive quanto às fichas do STF e à pergunta `q-acao`. O [#91](https://github.com/junior-aguiar-eng/Lume-Lab/pull/91) integrou a implementação. O [parecer de Prisão preventiva](contraste/pp-cautelares.md#curadoria-de-caut-1-a-caut-3) aguarda decisão sobre os três contrastes, as explicações e as fichas.

Situação da [C5](superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md#c5--expansão-e-treino).

- Página inicial: o total de divergências aparece como recurso da ferramenta, sem estado de conferência (decisão do mantenedor de 12/12/2026, [DECISOES](DECISOES.md#experiência-de-estudo)). A revisão editorial das sínteses continua nos levantamentos de cada módulo.
- Estender o contraste às demais áreas na ordem de A1. A v0.2.50 integrou [INV-1](contraste/civil-invalidade.md) e [INV-2](contraste/civil-pauliana.md). A v0.2.51 atualiza I-1 e I-2 e inclui I-3 e I-4 em [Inventário](contraste/civil-inventario.md). A v0.2.52 inclui as notas de modulação de S-1 e S-2 e integra S-3 em [Sucessão legítima](contraste/civil-sucessoes.md). A v0.2.53 corrige a fundamentação da habitação em PR próprio. A v0.2.54 implementa [PCIV-1](contraste/civil-prescricao.md). Os levantamentos C0 de [Recursos](contraste/pc-recursos.md) e [Tutelas](contraste/pc-tutelas.md) tiveram escopo aprovado em 13/12/2026. A v0.2.55 aplica a modulação e a v0.2.56 ajusta enunciados, árvore e fontes. A v0.2.57 incorpora REC-1 e TUT-1, totalizando 14 divergências. A C0 de [Concurso de Crimes](contraste/penal-concurso.md) e [Erro](contraste/penal-erro.md) teve escopo aprovado em 13/12/2026. A v0.2.58 ajusta as fontes e explicações. Erro fica fora da C5. A v0.2.59 inclui CON-1, CON-2 e CON-3, totalizando 17 divergências. A C0 de [Medidas Cautelares](contraste/pp-cautelares.md) teve CAUT-1 a CAUT-3 aprovadas em 14/12/2026. A v0.2.61 separa decretação e manutenção. A v0.2.62 inclui CAUT-1 a CAUT-3, com 20 divergências no índice e curadoria editorial pendente. Cada divergência aprovada exige testes das duas leituras e evidência da revisão no PR.

A C0 de [Controle de Constitucionalidade](contraste/ca-controle.md) e [PAD](contraste/ca-pad.md) teve escopo aprovado no [PR #60](https://github.com/junior-aguiar-eng/Lume-Lab/pull/60#issuecomment-7684469355). Os ajustes prévios da v0.2.66 antecedem CTL-1 a CTL-3, PAD-1 e PAD-2 na v0.2.67 integrada pelo [#64](https://github.com/junior-aguiar-eng/Lume-Lab/pull/64), com 25 divergências. PAD-3 segue adiada. Na ADI 2/DF, falta conferir o inteiro teor dos votos.

## Como organizar as conversas

Use um objetivo por conversa. Títulos úteis incluem **Governança e arquitetura**, **Sucessões**, **Dosimetria e Direito Penal**, **Evolução dos laboratórios** e **Revisão jurídica e qualidade**. Acrescente o identificador da etapa e, quando houver, o número do PR. Uma conversa nova pode retomar a branch de uma tarefa em andamento. Objetivos independentes usam branches próprias.

Preserve o [escopo e as decisões](DECISOES.md). Registre ampliações aprovadas no plano correspondente. Para trocar de conversa ou ambiente, siga o [protocolo de continuidade](../CONTRIBUTING.md#continuidade-entre-conversas).
