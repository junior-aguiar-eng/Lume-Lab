# Retomada do LUME Lab

**Conferência de 12/12/2026** · [main em 014b3bf](https://github.com/junior-aguiar-eng/Lume-Lab/commit/014b3bf) · v0.2.51 · site desligado.

Antes de editar, confira a [main](https://github.com/junior-aguiar-eng/Lume-Lab/commits/main/) e os [PRs abertos](https://github.com/junior-aguiar-eng/Lume-Lab/pulls). Este registro descreve a revisão indicada acima. Siga o [protocolo de retomada](../CONTRIBUTING.md#continuidade-entre-conversas) se houver commits posteriores.

**C0 civil · escopo aprovado pelo mantenedor em 12/12/2026.** O [PR #33](https://github.com/junior-aguiar-eng/Lume-Lab/pull/33) integrou os levantamentos iniciais. O [PR #34](https://github.com/junior-aguiar-eng/Lume-Lab/pull/34) integrou a ineficácia relativa e a confirmação expressa da ausência de efeitos prospectivos no precedente contratual.

O [PR #39](https://github.com/junior-aguiar-eng/Lume-Lab/pull/39) registrou a aprovação do marco registral de INV-2, com os limites do [levantamento](contraste/civil-pauliana.md).

O [PR #40](https://github.com/junior-aguiar-eng/Lume-Lab/pull/40) integrou INV-1 e INV-2 em Invalidade. Estudos antigos mantêm a celebração como marco até a seleção explícita da doação imobiliária registrada.

O [PR #41](https://github.com/junior-aguiar-eng/Lume-Lab/pull/41) integrou I-1 a I-4 em Inventário e manteve o Tema 1.200 fora do contraste.

**C5 em revisão · v0.2.52** · [Sucessão legítima](https://github.com/junior-aguiar-eng/Lume-Lab/pulls?q=is%3Apr+head%3Afeat%2Fc5-sucessao-legitima) parte da main, sem dependências. S-1 e S-2 trazem os limites temporais conferidos no STF. S-3 inclui o contraste da base na comunhão parcial. Consulte os [casos e fontes](contraste/civil-sucessoes.md) e os resultados de `npm run verify` no PR.

**Habitação · v0.2.53** · O [PR de habitação](https://github.com/junior-aguiar-eng/Lume-Lab/pulls?q=is%3Apr+head%3Afix%2Fhabitacao-companheiro) depende do [PR #42](https://github.com/junior-aguiar-eng/Lume-Lab/pull/42). Teste de fundamento por vínculo e verificação completa no PR. Após integrar a base, confira o destino e o diff antes do próximo merge.

**C5 · v0.2.54** · O [PR de Prescrição Civil](https://github.com/junior-aguiar-eng/Lume-Lab/pulls?q=is%3Apr+head%3Afeat%2Fc5-prescricao-civil) depende do [PR #43](https://github.com/junior-aguiar-eng/Lume-Lab/pull/43). [PCIV-1](contraste/civil-prescricao.md) usa o mesmo caso nas duas leituras. A legenda identifica a leitura ampla afastada pelo STJ. Os testes incluem o ato posterior ao triênio, a linha do tempo, a lei seca e a exclusão com cancelamento. Resultados de `npm run verify` no PR.

## Próxima ação

1. Revisar na ordem Sucessão legítima, Habitação e Prescrição Civil. Após cada integração, conferir o destino, as diferenças em relação à main e a CI do PR seguinte. Recursos e Tutelas formam o próximo par de levantamentos C0.
2. Conferir fontes e enunciados das doze divergências nos [levantamentos](contraste/README.md). INV-2 não determina o prazo se há ciência anterior, falta de registro, cancelamento ou conflito de prenotação.

## O que já entrou

- **Sucessões** · O [PR #38](https://github.com/junior-aguiar-eng/Lume-Lab/pull/38) corrigiu a apresentação dos prazos de transição na calculadora sem mudar vencimentos. O [PR #36](https://github.com/junior-aguiar-eng/Lume-Lab/pull/36) aplicou a Lei 14.010/2020 aos prazos sucessórios. O [PR #37](https://github.com/junior-aguiar-eng/Lume-Lab/pull/37) unificou a transição do art. 2.028 do CC em `L.cc2028`, usada pela calculadora e pelo Inventário. A [auditoria](AUDITORIA-CC2028.md) registra as ressalvas editoriais.
- **Depuração** · O [PR #35](https://github.com/junior-aguiar-eng/Lume-Lab/pull/35) corrigiu a trava das variáveis decisivas em Inventário, a gravação local corrompida, o transbordamento dos microcasos e as faixas de ações (v0.2.46).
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
- **Verificação técnica** · A [rotina de qualidade da main](https://github.com/junior-aguiar-eng/Lume-Lab/actions/runs/49035270138) corresponde à revisão acima. Consulte o PR de cada frente para ver o resultado do último commit.

## Pendências e limites

- A revisão humana da síntese do art. 15 da Resolução CNJ 35 continua pendente. Conferir prova de pagamento, comunicação ao fisco e ressalva de prazo tributário. No contraste, I-1, I-2, I-3, I-4, S-1, S-2, S-3, G-1, T-1, INV-1, INV-2 e PCIV-1 seguem `pendente` até a revisão final das sínteses e fontes. As questões abertas estão nos [levantamentos](contraste/README.md).
- **Prazos sucessórios.** Continuam pendentes: a prorrogação do vencimento em fim de semana nos laboratórios sucessórios e na calculadora (CC, art. 132, § 1º); a intimação eletrônica em dia não útil em Recursos (Lei 11.419/2006, art. 5º, § 2º); a eventual incidência da Lei 14.010 sobre o prazo da rescisória; e os prazos de outros laboratórios para fatos anteriores a 2003.
- Preserve a separação do LUME e o funcionamento offline. A publicação exige autorização própria. Consulte [decisões](DECISOES.md), [roteiro](ROADMAP.md) e [histórico](CHANGELOG.md).

Ao encerrar a etapa, atualize a revisão, a versão, o que entrou, os PRs com destino e dependências, os testes, as pendências e a próxima ação. Mantenha este arquivo curto.
