# Retomada do LUME Lab

**Conferência de 12/12/2026** · [main em d3d88c0](https://github.com/junior-aguiar-eng/Lume-Lab/commit/d3d88c0) · v0.2.41 · site desligado.

Antes de editar, confira a [main](https://github.com/junior-aguiar-eng/Lume-Lab/commits/main/) e os [PRs abertos](https://github.com/junior-aguiar-eng/Lume-Lab/pulls). Este registro descreve a revisão indicada acima. Siga o [protocolo de retomada](../CONTRIBUTING.md#continuidade-entre-conversas) se houver commits posteriores.

## Próxima ação

**Processo Civil · v0.2.42** em revisão no [PR #25](https://github.com/junior-aguiar-eng/Lume-Lab/pull/25), de `fix/a1-processo-civil` para `main`, sem dependências. Confira o fundamento do agravo e as duas correntes sobre contestação. O desfecho na Corte Especial sobre o art. 304 aguarda conferência. Após a integração, avance à linha 3, variando a espécie de concurso e comparando as duas aquisições de Helena em Erro.

1. **A1.2 · v0.2.41** foi integrada à `main` no [PR #23](https://github.com/junior-aguiar-eng/Lume-Lab/pull/23). O [#22](https://github.com/junior-aguiar-eng/Lume-Lab/pull/22) entrou em `fix/a1-1-prazos-civis` depois da integração do [#21](https://github.com/junior-aguiar-eng/Lume-Lab/pull/21). Confira na main a versão e o bloqueio da consulta anterior ao termo inicial. A revisão humana das sínteses permanece pendente.
2. **A1 · linha 2** do [plano de evolução](superpowers/plans/2026-12-11-evolucao.md) verifica Recursos e Tutelas. Confira o PR dessa linha antes de retomar.
3. Em paralelo, **C5 · expansão do contraste** está em revisão no [PR #24](https://github.com/junior-aguiar-eng/Lume-Lab/pull/24), com destino à `main`. Ele altera `js/modules/civil/sucessaogeral.js` (regra `contraste-infracional`), `js/modules/civil/testamentaria.js` (regra `contraste-testemunhas` e tratamento de `nulo_forma`), `js/data/normas.js` (REsp 1.938.984 e 1.583.314), `js/tests/unit.js` e `tests/contraste_ui.py`. Coordene edições nesses trechos. Depois dele vem a correção da falta de assinatura em Testamentária, autorizada em PR próprio. As perguntas de contraste na recordação ativa e a contagem na página inicial seguem abertas na C5.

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
