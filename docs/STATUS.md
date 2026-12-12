# Retomada do LUME Lab

**Conferência de 12/12/2026** · [main em d3d88c0](https://github.com/junior-aguiar-eng/Lume-Lab/commit/d3d88c0) · v0.2.41 · site desligado.

Antes de editar, confira a [main](https://github.com/junior-aguiar-eng/Lume-Lab/commits/main/) e os [PRs abertos](https://github.com/junior-aguiar-eng/Lume-Lab/pulls). Este registro descreve a revisão indicada acima. Siga o [protocolo de retomada](../CONTRIBUTING.md#continuidade-entre-conversas) se houver commits posteriores.

## Próxima ação

1. **A1 · linha 2 · v0.2.42** em revisão no [PR de fix/a1-processo-civil](https://github.com/junior-aguiar-eng/Lume-Lab/pulls?q=is%3Apr+head%3Afix%2Fa1-processo-civil), diretamente para `main`, sem dependências. Confira no site e no HTML avulso o fundamento do agravo e a mudança de corrente sobre a contestação. A decisão da Corte Especial sobre o art. 304 permanece por conferir.
2. Após a integração, siga a **linha 3** do [plano de evolução](superpowers/plans/2026-12-11-evolucao.md). Em Concurso, varie a espécie mantendo a pena e o número de crimes. Em Erro, compare as duas variantes da aquisição por Helena e identifique a premissa decisiva.
3. **C5 · expansão** segue em paralelo no [rascunho #24 do Claude](https://github.com/junior-aguiar-eng/Lume-Lab/pull/24) para `main`, com G-1 e T-1. Ao sincronizar o STATUS, preserve as duas frentes. Veja no PR as pendências da revisão e da assinatura em Testamentária.

## O que já entrou

- **Civil** · O [PR #19](https://github.com/junior-aguiar-eng/Lume-Lab/pull/19) retirou o reinício após ato tardio. O #21 aplicou o RJET e ajustou vencimentos em dias não úteis. O [#23](https://github.com/junior-aguiar-eng/Lume-Lab/pull/23) trouxe à main as explicações e o bloqueio de datas incompatíveis do #22. A validação humana das sínteses continua pendente. Gere a referência por módulo. A geração global removeria 40 cenários de Testamentária e exige revisão separada.
- **Sucessões** · [S1](https://github.com/junior-aguiar-eng/Lume-Lab/pull/9) liga a vocação à partilha. [S2](https://github.com/junior-aguiar-eng/Lume-Lab/pull/10) conecta o Caso Maré aos quatro laboratórios e inclui o desafio. O [PR #13](https://github.com/junior-aguiar-eng/Lume-Lab/pull/13) registra o padrão horizontal.
- **P1 e exclusão de testes** · O [PR #16](https://github.com/junior-aguiar-eng/Lume-Lab/pull/16) entrou na branch do [PR #15](https://github.com/junior-aguiar-eng/Lume-Lab/pull/15). A integração do #15 levou à main a comparação de fases e prazos por crime e a exclusão de cenários e tentativas. O título do #15 menciona 0.2.37. Os arquivos integrados já indicam 0.2.38.
- **Contraste** · C0 levantou as divergências. [C1](https://github.com/junior-aguiar-eng/Lume-Lab/pull/11) implementou a leitura literal, [C2](https://github.com/junior-aguiar-eng/Lume-Lab/pull/14) levou o contraste à interface e [C3](https://github.com/junior-aguiar-eng/Lume-Lab/pull/18), à lei seca e à ficha da norma. O [piloto C4](https://github.com/junior-aguiar-eng/Lume-Lab/pull/20) entrou na main.
- **Verificação técnica** · A [rotina de qualidade da main](https://github.com/junior-aguiar-eng/Lume-Lab/actions/runs/48931660329) passou na revisão acima. Consulte o PR de cada frente para ver o resultado do último commit.

## Pendências e limites

- A revisão humana da síntese do art. 15 da Resolução CNJ 35 continua pendente. Conferir prova de pagamento, comunicação ao fisco e ressalva de prazo tributário. No contraste, o mantenedor aprovou I-1, I-2, S-1 e S-2 para o piloto, todas `pendente` até a conferência das fontes; seguem abertas as questões listadas nos [levantamentos](contraste/README.md#decisão-do-revisor-para-o-piloto-c4).
- Preserve a separação do LUME e o funcionamento offline. A publicação exige autorização própria. Consulte [decisões](DECISOES.md), [roteiro](ROADMAP.md) e [histórico](CHANGELOG.md).

Ao encerrar a etapa, atualize a revisão, a versão, o que entrou, os PRs com destino e dependências, os testes, as pendências e a próxima ação. Mantenha este arquivo curto.
