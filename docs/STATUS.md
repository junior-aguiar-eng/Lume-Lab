# Retomada do LUME Lab

**Conferência de 12/12/2026** · [main em e00a04d](https://github.com/junior-aguiar-eng/Lume-Lab/commit/e00a04d) · v0.2.45 · site desligado.

Antes de editar, confira a [main](https://github.com/junior-aguiar-eng/Lume-Lab/commits/main/) e os [PRs abertos](https://github.com/junior-aguiar-eng/Lume-Lab/pulls). Este registro descreve a revisão indicada acima. Siga o [protocolo de retomada](../CONTRIBUTING.md#continuidade-entre-conversas) se houver commits posteriores.

**A1 · aceite técnico concluído.** O [PR #30](https://github.com/junior-aguiar-eng/Lume-Lab/pull/30) integrou Controle e PAD e reuniu as evidências dos 14 laboratórios. O [registro de encerramento](https://github.com/junior-aguiar-eng/Lume-Lab/pulls?q=is%3Apr+head%3Adocs%2Fa1-encerramento) segue de `docs/a1-encerramento` para `main`, sem dependências.

## Ponto de partida do #31

1. Em [C5](superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md#c5--expansão-e-treino), conferir as fontes das seis divergências de Sucessões. A contagem na página inicial deve excluir as pendentes. Testar também o caso de nenhuma divergência conferida.
2. Para expandir o contraste, iniciar o levantamento C0 de Invalidade e Prescrição Civil, sem alterar o código. Comparar a leitura literal com a aplicação no mesmo caso fictício e registrar fontes, vigência, modulação e dúvidas nos [levantamentos](contraste/README.md).

## Próxima ação · C0 civil

O [PR #31](https://github.com/junior-aguiar-eng/Lume-Lab/pull/31) já entrou na `main`. O levantamento do item 2 está no [PR #33](https://github.com/junior-aguiar-eng/Lume-Lab/pull/33), de `docs/c0-invalidade-prescricao` para `main`, sem dependências. O [PR #32](https://github.com/junior-aguiar-eng/Lume-Lab/pull/32) trata da página inicial em paralelo.

Decidir se [PCIV-1](contraste/civil-prescricao.md) entra como restrição do triênio e se [Invalidade](contraste/civil-invalidade.md) fica fora do contraste. Revisar a ressalva dos prazos especiais e o alcance da Súmula 195. Registrar a decisão jurídica no PR antes de implementar. Recursos e Tutelas formam o próximo par para levantamento.

## O que já entrou

- **Controle e PAD** · A ADPF usa fundamentos próprios e o PAD bloqueia cronologias inválidas. A síntese da Lei 9.882 aguarda validação humana. Os vencimentos do PAD federal são nominais.
- **C5** · O [PR #29](https://github.com/junior-aguiar-eng/Lume-Lab/pull/29) integrou as perguntas pareadas de lei e aplicação na recordação ativa.
- **Processo Penal** · O [PR #28](https://github.com/junior-aguiar-eng/Lume-Lab/pull/28) distinguiu admissibilidade e cabimento da preventiva e verificou o art. 312. A síntese do art. 313 aguarda validação humana. Os incisos V e VI estão fora da simulação.
- **Penal** · O [PR #27](https://github.com/junior-aguiar-eng/Lume-Lab/pull/27) limitou a continuidade específica à soma e verificou os casos de Erro. A validação humana da síntese do art. 71 e a conferência da tabela de frações do concurso formal seguem pendentes.
- **Testamentária** · O [PR #26](https://github.com/junior-aguiar-eng/Lume-Lab/pull/26) distinguiu a impressão digital da falta de assinatura. A referência preserva os 91 cenários de Testamentária.
- **Processo Civil** · O [PR #25](https://github.com/junior-aguiar-eng/Lume-Lab/pull/25) integrou Recursos e Tutelas. O desfecho na Corte Especial sobre o art. 304 aguarda conferência.
- **Civil** · O [PR #19](https://github.com/junior-aguiar-eng/Lume-Lab/pull/19) retirou o reinício após ato tardio. O #21 aplicou o RJET e ajustou vencimentos em dias não úteis. O [#23](https://github.com/junior-aguiar-eng/Lume-Lab/pull/23) trouxe à main as explicações e o bloqueio de datas incompatíveis do #22. A validação humana das sínteses continua pendente. Antes de regenerar a referência de cada módulo, confira as diferenças.
- **Sucessões** · [S1](https://github.com/junior-aguiar-eng/Lume-Lab/pull/9) liga a vocação à partilha. [S2](https://github.com/junior-aguiar-eng/Lume-Lab/pull/10) conecta o Caso Maré aos quatro laboratórios e inclui o desafio. O [PR #13](https://github.com/junior-aguiar-eng/Lume-Lab/pull/13) registra o padrão horizontal.
- **P1 e exclusão de testes** · O [PR #16](https://github.com/junior-aguiar-eng/Lume-Lab/pull/16) entrou na branch do [PR #15](https://github.com/junior-aguiar-eng/Lume-Lab/pull/15). A integração do #15 levou à main a comparação de fases e prazos por crime e a exclusão de cenários e tentativas. O título do #15 menciona 0.2.37. Os arquivos integrados já indicam 0.2.38.
- **Contraste** · C0 levantou as divergências. [C1](https://github.com/junior-aguiar-eng/Lume-Lab/pull/11) implementou a leitura literal, [C2](https://github.com/junior-aguiar-eng/Lume-Lab/pull/14) levou o contraste à interface e [C3](https://github.com/junior-aguiar-eng/Lume-Lab/pull/18), à lei seca e à ficha da norma. O [piloto C4](https://github.com/junior-aguiar-eng/Lume-Lab/pull/20) entrou na main. O [PR #24](https://github.com/junior-aguiar-eng/Lume-Lab/pull/24) expandiu o contraste para Sucessão Geral e Testamentária.
- **Verificação técnica** · A [rotina de qualidade da main](https://github.com/junior-aguiar-eng/Lume-Lab/actions/runs/48936860368) corresponde à revisão acima. Consulte o PR de cada frente para ver o resultado do último commit.

## Pendências e limites

- A revisão humana da síntese do art. 15 da Resolução CNJ 35 continua pendente. Conferir prova de pagamento, comunicação ao fisco e ressalva de prazo tributário. No contraste, I-1, I-2, S-1, S-2, G-1 e T-1 seguem `pendente` até a conferência das fontes; as questões abertas estão nos [levantamentos](contraste/README.md).
- Preserve a separação do LUME e o funcionamento offline. A publicação exige autorização própria. Consulte [decisões](DECISOES.md), [roteiro](ROADMAP.md) e [histórico](CHANGELOG.md).

Ao encerrar a etapa, atualize a revisão, a versão, o que entrou, os PRs com destino e dependências, os testes, as pendências e a próxima ação. Mantenha este arquivo curto.
