# Retomada do LUME Lab

**Conferência de 12/12/2026** · [main em 503437d](https://github.com/junior-aguiar-eng/Lume-Lab/commit/503437d) · v0.2.38 · site desligado.

Antes de editar, confira a [main](https://github.com/junior-aguiar-eng/Lume-Lab/commits/main/) e os [PRs abertos](https://github.com/junior-aguiar-eng/Lume-Lab/pulls). Este registro descreve a revisão indicada acima. Siga o [protocolo de retomada](../CONTRIBUTING.md#continuidade-entre-conversas) se houver commits posteriores.

## Próxima ação

1. **A1 · linha 1** do [plano de evolução](superpowers/plans/2026-12-11-evolucao.md) é a próxima entrega do acervo. Na conferência acima não havia PR funcional aberto. Verifique novamente antes de criar uma branch.
2. Comece pelos dois microcasos `c1`. Em [invalidade](../js/modules/civil/invalidade.js), varie `defeito` em “O mesmo fato, vícios diferentes”. Em [prescrição civil](../js/modules/civil/prescricao.js), ative `interrompe` e varie `dataInterrupcao` em “Quando a interrupção salva a pretensão”. Registre previsões, resultados e fundamentos no PR. Reproduza divergências em teste antes de corrigir.
3. Em paralelo, **C3 · Lei seca com aplicação** está em revisão no [PR #18](https://github.com/junior-aguiar-eng/Lume-Lab/pull/18), com destino à `main` e sem dependência aberta. Ele altera `js/ui/contraste.js`, `blocoTexto` e `UI.openNorma` em `js/ui/core.js`, `css/lab.css` e `tests/contraste_ui.py`. Coordene edições nesses trechos. Depois dele, **C4 · piloto** depende da decisão do revisor sobre os [levantamentos](contraste/README.md). O aceite com dado real começa pelo art. 610 do CPC em Inventário.

## O que já entrou

- **Sucessões** · [S1](https://github.com/junior-aguiar-eng/Lume-Lab/pull/9) liga a vocação à partilha. [S2](https://github.com/junior-aguiar-eng/Lume-Lab/pull/10) conecta o Caso Maré aos quatro laboratórios e inclui o desafio. O [PR #13](https://github.com/junior-aguiar-eng/Lume-Lab/pull/13) registra o padrão horizontal.
- **P1 e exclusão de testes** · O [PR #16](https://github.com/junior-aguiar-eng/Lume-Lab/pull/16) entrou na branch do [PR #15](https://github.com/junior-aguiar-eng/Lume-Lab/pull/15). A integração do #15 levou à main a comparação de fases e prazos por crime e a exclusão de cenários e tentativas. O título do #15 menciona 0.2.37. Os arquivos integrados já indicam 0.2.38.
- **Contraste** · C0 levantou as divergências. [C1](https://github.com/junior-aguiar-eng/Lume-Lab/pull/11) implementou a leitura literal e [C2](https://github.com/junior-aguiar-eng/Lume-Lab/pull/14) levou o contraste à interface. Os testes de C2 e C3 (`tests/contraste_ui.py`, no `npm run verify`) injetam em memória uma divergência de exemplo, que não é classificação jurídica. Nenhum módulo declara divergência real.
- **Verificação técnica** · A [rotina de qualidade da main](https://github.com/junior-aguiar-eng/Lume-Lab/actions/runs/48926099856) passou na revisão acima. Consulte o PR de cada frente para ver o resultado do último commit.

## Pendências e limites

- A revisão humana da síntese do art. 15 da Resolução CNJ 35 continua pendente. Conferir prova de pagamento, comunicação ao fisco e ressalva de prazo tributário. Os [levantamentos de contraste](contraste/README.md) aguardam decisão jurídica antes da aplicação real.
- Preserve a separação do LUME e o funcionamento offline. A publicação exige autorização própria. Consulte [decisões](DECISOES.md), [roteiro](ROADMAP.md) e [histórico](CHANGELOG.md).

Ao encerrar a etapa, atualize a revisão, a versão, o que entrou, os PRs com destino e dependências, os testes, as pendências e a próxima ação. Mantenha este arquivo curto.
