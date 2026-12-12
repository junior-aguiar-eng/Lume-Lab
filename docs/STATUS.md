# Retomada do LUME Lab

**Conferência de 12/12/2026** · [main em f34aeeb](https://github.com/junior-aguiar-eng/Lume-Lab/commit/f34aeeb) · v0.2.44 · site desligado.

Antes de editar, confira a [main](https://github.com/junior-aguiar-eng/Lume-Lab/commits/main/) e os [PRs abertos](https://github.com/junior-aguiar-eng/Lume-Lab/pulls). Este registro descreve a revisão indicada acima. Siga o [protocolo de retomada](../CONTRIBUTING.md#continuidade-entre-conversas) se houver commits posteriores.

**Controle e PAD · v0.2.45** em revisão no [PR de fix/a1-controle-pad](https://github.com/junior-aguiar-eng/Lume-Lab/pulls?q=is%3Apr+head%3Afix%2Fa1-controle-pad) para `main`, sem dependências. A linha 5 de A1 encerra a sequência de verificações técnicas dos laboratórios.

## Próxima ação

1. Confira os dois casos `c1`. Alterne lei federal e municipal, depois CF e Constituição Estadual. No PAD, compare a decisão em 22 e 23/04/2027 e tente uma decisão anterior à portaria. A síntese da Lei 9.882 aguarda validação humana. O PAD usa vencimentos nominais da Lei 8.112.
2. Após a integração, confira as evidências dos 14 módulos no PR e registre o aceite no [plano de evolução](superpowers/plans/2026-12-11-evolucao.md). Mantenha as pendências jurídicas separadas da verificação técnica.
3. Na recordação ativa de Testamentária, ponha duas testemunhas no particular e responda o par "O que a lei diz?" e "Qual o entendimento jurisprudencial?". Na C5 seguem abertos a contagem na página inicial e o levantamento C0 das outras áreas.

## O que já entrou

- **C5** · O [PR #29](https://github.com/junior-aguiar-eng/Lume-Lab/pull/29) integrou as perguntas pareadas de lei e aplicação na recordação ativa.
- **Processo Penal** · O [PR #28](https://github.com/junior-aguiar-eng/Lume-Lab/pull/28) distinguiu admissibilidade e cabimento da preventiva e verificou o art. 312. A síntese do art. 313 aguarda validação humana. Os incisos V e VI estão fora da simulação.
- **Penal** · O [PR #27](https://github.com/junior-aguiar-eng/Lume-Lab/pull/27) limitou a continuidade específica à soma e verificou os casos de Erro. A validação humana da síntese do art. 71 e a conferência da tabela de frações do concurso formal seguem pendentes.
- **Testamentária** · O [PR #26](https://github.com/junior-aguiar-eng/Lume-Lab/pull/26) distinguiu a impressão digital da falta de assinatura. A referência preserva os 91 cenários de Testamentária.
- **Processo Civil** · O [PR #25](https://github.com/junior-aguiar-eng/Lume-Lab/pull/25) integrou Recursos e Tutelas. O desfecho na Corte Especial sobre o art. 304 aguarda conferência.
- **Civil** · O [PR #19](https://github.com/junior-aguiar-eng/Lume-Lab/pull/19) retirou o reinício após ato tardio. O #21 aplicou o RJET e ajustou vencimentos em dias não úteis. O [#23](https://github.com/junior-aguiar-eng/Lume-Lab/pull/23) trouxe à main as explicações e o bloqueio de datas incompatíveis do #22. A validação humana das sínteses continua pendente. Gere a referência por módulo. A geração global removeria 40 cenários de Testamentária e exige revisão separada.
- **Sucessões** · [S1](https://github.com/junior-aguiar-eng/Lume-Lab/pull/9) liga a vocação à partilha. [S2](https://github.com/junior-aguiar-eng/Lume-Lab/pull/10) conecta o Caso Maré aos quatro laboratórios e inclui o desafio. O [PR #13](https://github.com/junior-aguiar-eng/Lume-Lab/pull/13) registra o padrão horizontal.
- **P1 e exclusão de testes** · O [PR #16](https://github.com/junior-aguiar-eng/Lume-Lab/pull/16) entrou na branch do [PR #15](https://github.com/junior-aguiar-eng/Lume-Lab/pull/15). A integração do #15 levou à main a comparação de fases e prazos por crime e a exclusão de cenários e tentativas. O título do #15 menciona 0.2.37. Os arquivos integrados já indicam 0.2.38.
- **Contraste** · C0 levantou as divergências. [C1](https://github.com/junior-aguiar-eng/Lume-Lab/pull/11) implementou a leitura literal, [C2](https://github.com/junior-aguiar-eng/Lume-Lab/pull/14) levou o contraste à interface e [C3](https://github.com/junior-aguiar-eng/Lume-Lab/pull/18), à lei seca e à ficha da norma. O [piloto C4](https://github.com/junior-aguiar-eng/Lume-Lab/pull/20) entrou na main. O [PR #24](https://github.com/junior-aguiar-eng/Lume-Lab/pull/24) expandiu o contraste para Sucessão Geral e Testamentária.
- **Verificação técnica** · A [rotina de qualidade da main](https://github.com/junior-aguiar-eng/Lume-Lab/actions/runs/48935209283) corresponde à revisão acima. Consulte o PR de cada frente para ver o resultado do último commit.

## Pendências e limites

- A revisão humana da síntese do art. 15 da Resolução CNJ 35 continua pendente. Conferir prova de pagamento, comunicação ao fisco e ressalva de prazo tributário. No contraste, I-1, I-2, S-1, S-2, G-1 e T-1 seguem `pendente` até a conferência das fontes; as questões abertas estão nos [levantamentos](contraste/README.md).
- Preserve a separação do LUME e o funcionamento offline. A publicação exige autorização própria. Consulte [decisões](DECISOES.md), [roteiro](ROADMAP.md) e [histórico](CHANGELOG.md).

Ao encerrar a etapa, atualize a revisão, a versão, o que entrou, os PRs com destino e dependências, os testes, as pendências e a próxima ação. Mantenha este arquivo curto.
