# Roteiro de desenvolvimento

Consulte o [estado atual](STATUS.md) para escolher o próximo trabalho. Este índice organiza as duas frentes aprovadas. Os planos vinculados concentram os critérios de aceite, as tarefas e as evidências de cada etapa.

| Frente | Sequência | Referência |
|---|---|---|
| Acervo atual | 0 · fontes e orientação → S1 · vocação e quinhões → S2 · percurso de Sucessões → P1 · dosimetria e prescrição → A1 · demais laboratórios | [Plano de evolução](superpowers/plans/2026-12-11-evolucao.md) |
| Lei e jurisprudência | C0 · levantamento → C1 · motor → C2 · resultado → C3 · lei seca → C4 · piloto → C5 · expansão | [Plano de contraste](superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md) e [levantamentos jurídicos](contraste/README.md) |

## Ponto de retomada

O [PR #30](https://github.com/junior-aguiar-eng/Lume-Lab/pull/30) concluiu a verificação técnica de A1 na v0.2.45. A revisão humana das sínteses e das fontes continua aberta. O [PR #29](https://github.com/junior-aguiar-eng/Lume-Lab/pull/29) já incorporou as perguntas pareadas nos quatro módulos de Sucessões.

Situação da [C5](superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md#c5--expansão-e-treino).

- Página inicial: o total de divergências aparece como recurso da ferramenta, sem estado de conferência (decisão do mantenedor de 12/12/2026, [DECISOES](DECISOES.md#experiência-de-estudo)). As seis implementadas em Sucessões ainda aguardam conferência das fontes.
- Estender o contraste às demais áreas na ordem de A1. Os levantamentos C0 de [Invalidade](contraste/civil-invalidade.md) e [Prescrição Civil](contraste/civil-prescricao.md) têm escopo aprovado (INV-1 e PCIV-1). A [proposta sobre o marco registral da pauliana](contraste/civil-pauliana.md) aguarda decisão separada antes de alterar qualquer cálculo. Recursos e Tutelas formam o próximo par. Cada divergência aprovada exige testes das duas leituras e evidência da revisão no PR.

## Como organizar as conversas

Use um objetivo por conversa. Títulos úteis incluem **Governança e arquitetura**, **Sucessões**, **Dosimetria e Direito Penal**, **Evolução dos laboratórios** e **Revisão jurídica e qualidade**. Acrescente o identificador da etapa e, quando houver, o número do PR. Uma conversa nova pode retomar a branch de uma tarefa em andamento. Objetivos independentes usam branches próprias.

Preserve o [escopo e as decisões](DECISOES.md). Registre ampliações aprovadas no plano correspondente. Para trocar de conversa ou ambiente, siga o [protocolo de continuidade](../CONTRIBUTING.md#continuidade-entre-conversas).
