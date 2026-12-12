# Retomada do LUME Lab

**Conferência de 12/12/2026** · [main em b9bc433](https://github.com/junior-aguiar-eng/Lume-Lab/commit/b9bc433) · v0.2.45 · site desligado.

Antes de editar, confira a [main](https://github.com/junior-aguiar-eng/Lume-Lab/commits/main/) e os [PRs abertos](https://github.com/junior-aguiar-eng/Lume-Lab/pulls). Este registro descreve a revisão indicada acima. Siga o [protocolo de retomada](../CONTRIBUTING.md#continuidade-entre-conversas) se houver commits posteriores.

**C0 civil · escopo aprovado pelo mantenedor em 12/12/2026.** O [PR #33](https://github.com/junior-aguiar-eng/Lume-Lab/pull/33) integrou os levantamentos iniciais. O [PR #34](https://github.com/junior-aguiar-eng/Lume-Lab/pull/34) (`docs/c0-pauliana`) segue para `main`, sem dependências. Inclui a ineficácia relativa e a confirmação expressa da ausência de efeitos prospectivos no precedente contratual.

## Próxima ação

1. Concluir a revisão separada do termo inicial da pauliana imobiliária antes de alterar qualquer cálculo. [INV-1](contraste/civil-invalidade.md) e [PCIV-1](contraste/civil-prescricao.md) foram aprovadas como `restricao` e aguardam implementação em C5, com curadoria `pendente`. Preservar a ressalva dos prazos contratuais especiais. Recursos e Tutelas formam o próximo par para levantamento.
2. Em C5, conferir as fontes das seis divergências de Sucessões e os enunciados da leitura literal na recordação ativa. O estado de conferência fica nos [levantamentos](contraste/README.md).

## O que já entrou

- **Página inicial** · O [PR #32](https://github.com/junior-aguiar-eng/Lume-Lab/pull/32) apresentou as ferramentas e o total de divergências, sem métricas de testes ou conferência, conforme as [decisões](DECISOES.md#experiência-de-estudo).
- **A1 · aceite técnico** · O [PR #30](https://github.com/junior-aguiar-eng/Lume-Lab/pull/30) integrou Controle e PAD e reuniu as evidências dos 14 laboratórios; o [PR #31](https://github.com/junior-aguiar-eng/Lume-Lab/pull/31) registrou o encerramento.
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
- **Verificação técnica** · A [rotina de qualidade da main](https://github.com/junior-aguiar-eng/Lume-Lab/actions/runs/48937952270) corresponde à revisão acima. Consulte o PR de cada frente para ver o resultado do último commit.

## Pendências e limites

- A revisão humana da síntese do art. 15 da Resolução CNJ 35 continua pendente. Conferir prova de pagamento, comunicação ao fisco e ressalva de prazo tributário. No contraste, I-1, I-2, S-1, S-2, G-1 e T-1 seguem `pendente` até a conferência das fontes; as questões abertas estão nos [levantamentos](contraste/README.md).
- **Depuração ponta a ponta · em revisão.** O [PR #35](https://github.com/junior-aguiar-eng/Lume-Lab/pull/35), de `claude/determined-hopper-o8antj`, leva a v0.2.46 para `main`, sem dependências. Ele corrige a trava das variáveis decisivas em Inventário, a gravação local corrompida, o transbordamento dos microcasos e as faixas de ações. Nenhuma referência de regressão mudou.
- **RJET nos prazos sucessórios · decisão jurídica pendente.** Sucessão em Geral (exclusão, preferência e credores), Testamentária (deserdação e validade) e Inventário (anulação da partilha, petição de herança e abertura) contam os prazos sem a suspensão da Lei 14.010/2020. A calculadora de prazos de Sucessões, a Prescrição Civil e a Invalidade aplicam essa suspensão. Exemplo: óbito em 10/01/2018 leva a exclusão a 10/01/2022 no laboratório e a 31/05/2022 na calculadora. Aplicar a suspensão altera um caso de Sucessão em Geral (ação de indignidade depois de quatro anos) e 4 cenários de referência (3 de Sucessão em Geral e 1 de Testamentária). A abertura do inventário não foi simulada. Também falta decidir se esses laboratórios prorrogam o vencimento em fim de semana, como faz a Civil, e como Recursos trata a intimação eletrônica em dia não útil (Lei 11.419/2006, art. 5º, § 2º).
- Preserve a separação do LUME e o funcionamento offline. A publicação exige autorização própria. Consulte [decisões](DECISOES.md), [roteiro](ROADMAP.md) e [histórico](CHANGELOG.md).

Ao encerrar a etapa, atualize a revisão, a versão, o que entrou, os PRs com destino e dependências, os testes, as pendências e a próxima ação. Mantenha este arquivo curto.
