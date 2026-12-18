# Contraste entre lei e jurisprudência · levantamentos

Resultados da fase C0 do [plano de contraste](../superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md). Cada arquivo traz a tabela das regras examinadas, as divergências com caso fictício nas duas leituras e as perguntas ao revisor jurídico.

## C0 de Constitucional e Administrativo · escopo aprovado em 13/12/2026 (Fortaleza)

| Levantamento | Decisão do mantenedor |
|---|---|
| [Controle de constitucionalidade](ca-controle.md) | CTL-1 · pertinência temática. CTL-2 · ADI e direito anterior à Constituição. CTL-3 · perda do objeto da ADI por revogação, com exclusões. |
| [Processo administrativo disciplinar](ca-pad.md) | PAD-1 · ciência da autoridade competente. PAD-2 · limite de 140 dias no PAD ordinário federal. Adiada PAD-3, sindicância investigativa. |

A [decisão do mantenedor no PR #60](https://github.com/junior-aguiar-eng/Lume-Lab/pull/60#issuecomment-7684469355) aprovou CTL-1, CTL-2 e PAD-2 como `restricao`, CTL-3 e PAD-1 como `integracao`. A v0.2.66 separa os ajustes de fontes e premissas. A v0.2.67 acrescentou os cinco contrastes. Em 16/12/2026, o mantenedor validou as [sínteses de PAD-1 e PAD-2](ca-pad.md#curadoria-de-pad-1-e-pad-2). Em 18/12/2026, validou [CTL-1 a CTL-3](ca-controle.md#curadoria-de-ctl-1-a-ctl-3).

## C0 de Processo Penal · escopo aprovado em 14/12/2026

[Medidas cautelares · prisão preventiva](pp-cautelares.md) — CAUT-1 aplica `interpretacao-conforme` sobre o alcance da revisão periódica do art. 316, parágrafo único, do CPP. CAUT-2 trata da iniciativa de ofício no art. 20 da Lei Maria da Penha e CAUT-3 do pedido de cautelares mais brandas. Os campos de fase e título, incidência da lei especial e corrente delimitam o contraste. A falta de revisão não implica revogação automática. O mantenedor aprovou o escopo e os ajustes prévios em 14/12/2026. A v0.2.62 inclui os três contrastes na C5. Em 18/12/2026, o mantenedor validou [CAUT-1 a CAUT-3](pp-cautelares.md#curadoria-de-caut-1-a-caut-3) e aprovou as explicações e as fichas no [#92](https://github.com/junior-aguiar-eng/Lume-Lab/pull/92).

## C0 penal · escopo aprovado em 13/12/2026

| Levantamento | Decisão do mantenedor |
|---|---|
| [Concurso de crimes](penal-concurso.md) | CON-1 e CON-2 · faixa legal e fração pelo número de delitos. CON-3 · aferição do limite da suspensão condicional do processo. Três integrações aprovadas. Ajustes editoriais na v0.2.58. |
| [Erro de tipo e de proibição](penal-erro.md) | Fora da C5. A v0.2.58 explicita os requisitos da culpa. |

A v0.2.59 integra CON-1, CON-2 e CON-3 na C5. O índice passa a 17 divergências. As três sínteses ficam pendentes de conferência editorial.

## C0 de Processo Civil · escopo aprovado em 13/12/2026

| Levantamento | Escopo aprovado | Ponto para decisão |
|---|---|---|
| [Recursos e prazos](pc-recursos.md) | REC-1 · `ampliacao` | Tema 988, urgência por inutilidade da apelação e marco da prolação após 19/12/2018. |
| [Tutelas provisórias](pc-tutelas.md) | TUT-1 · `controvertida` | Art. 304, contestação tempestiva com oposição expressa e ausência de agravo. Só a linha A diverge da leitura estrita. |

O mantenedor aprovou os recortes e as correções separadas. A v0.2.57 incorpora as duas divergências na C5, com curadoria pendente. Os levantamentos também identificam ajustes independentes sobre cronologia, enunciados e fontes.

## Decisão do revisor para o piloto (C4)

Em 12/12/2026, o mantenedor aprovou para o piloto **I-1, I-2, S-1 e S-2**. As quatro entram com estado `pendente`: a aprovação define o escopo do piloto e não confere as fontes nem as sínteses. I-3, I-4 e S-3 não foram aprovadas para o piloto. G-1, T-1 e T-2 ficam para a C5.

Os acórdãos de mérito dos Temas 809, 498 e 1.236 foram conferidos em 12/12/2026. A ficha do art. 1.790 do CC continua pendente.

## Decisão do revisor para a expansão (C5)

Em 12/12/2026, o mantenedor decidiu:

- **Inventário** · A [revisão](civil-inventario.md) confirmou I-1 e I-2, incluiu I-3 e I-4 e manteve o Tema 1.200 como `juris` comum. As quatro sínteses aguardam validação.
- **G-1** confirmada como `ampliacao`, com a ressalva de que o rol do art. 1.814 continua taxativo. O painel cita o REsp 1.938.984 como registro da controvérsia doutrinária.
- **T-1** confirmada como `ampliacao`. A leitura vale também para os testamentos público e cerrado, embora os precedentes tratem do particular.
- **T-2** sai do contraste. O laboratório lê o art. 1.973 com o pronome referido a "descendente sucessível" em sentido genérico, que é a leitura do STJ. Sem leitura literal com outro desfecho, não há divergência.
- **Fraude à execução** fica fora do contraste, como proposto.
- **Falta de assinatura do testador:** autorizada a correção em PR próprio, separado do contraste.

G-1 e T-1 entram com estado `pendente`. Os REsp 1.938.984 e 1.583.314 foram cadastrados em `normas.js` também como `pendente`: a ementa de cada um foi localizada no espelho dos Dados Abertos do STJ por pesquisa auxiliar, sem conferência editorial.

| Sublaboratório | Divergência proposta | Situação |
|---|---|---|
| [Sucessão em geral](civil-sucessaogeral.md) | G-1 · Ato infracional análogo ao homicídio (CC 1.814, I × REsp 1.943.848) | `ampliacao` · **no contraste (C5)** |
| [Sucessão legítima](civil-sucessoes.md) | S-1 · Companheiro (CC 1.790 × Temas 809 e 498) | `inconstitucional` · **no piloto** |
| | S-2 · Maior de 70 anos (CC 1.641, II × Tema 1.236) | `interpretacao-conforme` · **no piloto** |
| | S-3 · Base da concorrência na comunhão parcial (CC 1.829, I × REsp 1.368.123) | `integracao` · **no contraste (C5)** |
| [Sucessão testamentária](civil-testamentaria.md) | T-1 · Testemunhas abaixo do mínimo (CC 1.876 e 166, IV × REsp 1.633.254) | `ampliacao` · **no contraste (C5)** |
| | T-2 · Descendente superveniente com prole anterior (CC 1.973 × REsp 1.169.639) | fora: o laboratório adota a leitura do STJ |
| [Inventário](civil-inventario.md) | I-1 · Escritura com testamento (CPC 610 × REsp 1.808.767 e Res. CNJ 35, art. 12-B) | `ampliacao` · **no piloto** |
| | I-2 · Escritura com incapaz (CPC 610 e CC 2.016 × Res. CNJ 35, art. 12-A) | `controvertida` · **no piloto** |
| | I-3 · Ordem do inventariante (CPC 617 × REsp 2.082.386) | `ampliacao` · **no contraste (C5)** |
| | I-4 · Preterido sem citação na partilha julgada (CPC 658, III × CPC 506 e CC 1.824) | `restricao` · **no contraste (C5)** |

**Saiu do contraste:** o prazo da petição de herança (Tema 1.200), que o plano listava como `integracao`. A letra dos arts. 189, 205 e 1.784 do CC já leva ao mesmo desfecho. Também saíram T-2 e a fraude à execução, por decisão do revisor na C5.

**Pré-requisitos e achados que pedem PR próprio:** o art. 1.790 do CC (S-1) foi cadastrado na C4; o tratamento da falta de assinatura do testador foi corrigido em PR próprio, conforme a [decisão de 12/12/2026](civil-testamentaria.md#achado-de-modelagem-corrigido-em-pr-próprio) (Testamentária); a v0.2.53 corrige a base da habitação do companheiro em `m-hab` (Sucessão legítima).

## C0 civil · decisão do mantenedor em 12/12/2026

| Laboratório | Escopo aprovado | Orientação para implementação |
|---|---|---|
| [Invalidade](civil-invalidade.md) | INV-1 · `restricao` · `pendente` | Comparar anulação e reversão ao acervo (CC, arts. 165 e 171, II, e CPC, art. 790, VI) com ineficácia perante a credora até o limite do crédito. A Súmula 195 fica fora. O termo inicial imobiliário está fora de INV-1. |
| [Invalidade · pauliana imobiliária](civil-pauliana.md) | INV-2 · `integracao` · `pendente` | Contar quatro anos do registro da doação na matrícula para o credor terceiro sem evidência de ciência anterior. Reservar os casos fora desse recorte para análise individual. |
| [Prescrição Civil](civil-prescricao.md) | PCIV-1 · `restricao` · `pendente` | Usar a legenda “leitura ampla do texto, afastada pelo STJ” para o triênio do art. 206, § 3º, V. Ressalvar prazo específico ao aplicar o decênio contratual. |

A aprovação de escopo preserva o estado `pendente` das fontes e sínteses. A v0.2.50 inclui INV-1 e INV-2. A v0.2.54 implementa PCIV-1 sem mudar a pretensão.

## Recordação ativa do contraste (C5)

Cada divergência no contraste ganhou, na recordação ativa do seu sublaboratório, uma pergunta "pela letra da lei" pareada com a pergunta de aplicação já existente ("como se aplica hoje"). O par só aparece quando a divergência dispara no cenário. O enunciado literal traz um caso fictício curto, e as alternativas são as mesmas da pergunta de aplicação, para que a diferença venha da leitura e não das opções.

| Divergência | Pergunta literal | Par da aplicação |
|---|---|---|
| I-1 | `q-via-lei-test` · testamento com autorização do juízo, pela letra do art. 610 do CPC | `q-via` |
| I-2 | `q-via-lei-inc` · incapaz com quinhão em parte ideal e MP de acordo, pela letra do CPC e do CC | `q-via` |
| I-3 | `q-ordem-lei` · viúva internada e filho que administra os bens | `q-ordem` |
| I-4 | `q-ataque-lei` · filha não citada na partilha julgada | `q-ataque` |
| S-1 | `q-1790-lei` · como o companheiro sucede pela letra do art. 1.790 | `q-1790-hoje`, nova, com as mesmas alternativas |
| S-3 | `q-base-lei` · base da concorrência na comunhão parcial | `q-base` |
| S-2 | `q-conc-lei` · casamento aos 72 anos com a separação obrigatória afastada por escritura | `q-conc` |
| G-1 | `q-indig-lei` · ato infracional análogo ao homicídio, pela letra do art. 1.814, I | `q-indig` |
| T-1 | `q-val-lei` · testemunhas abaixo do mínimo da forma | `q-val` |
| INV-1 | `q-efeito-lei` · alcance da anulação na pauliana | `q-efeito` |
| CTL-1 | `q-pert-lei` · legitimidade apenas pelo rol | `q-pert` |
| CTL-2 | `q-ant-lei` · origem da norma sem corte temporal | `q-ant` |
| CTL-3 | `q-prej-lei` · efeito da revogação na ADI | `q-prej` |
| PAD-1 | `q-ciencia-lei` · destinatário da notícia | `q-ciencia` |
| PAD-2 | `q-interrupcao-lei` · duração da interrupção | `q-interrupcao` |
| CAUT-1 | `q-fase-lei` · incidência da revisão | `q-fase` |
| CAUT-2 | `q-lmp-lei` · iniciativa no art. 20 isolado | `q-lmp` |
| CAUT-3 | `q-pedido-lei` · leitura estrita do pedido | `q-pedido` |
| CON-1 | `q-formal-lei` · intervalo com teto da soma | `q-formal` |
| CON-2 | `q-cont-lei` · intervalo na continuidade comum | `q-cont` |
| CON-3 | `q-limite-lei` · agregação dos mínimos | `q-limite` |
| REC-1 | `q-rec-lei` · impugnação diferida pelo rol estrito | `q-rec` |
| TUT-1 | `q-estab-lei` · estabilização por ausência de recurso | `q-estab` |
| PCIV-1 | `q-pciv-lei` · triênio pela leitura ampla afastada pelo STJ | `q-pciv` |
| INV-2 | `q-marco-lei` · celebração como hipótese de leitura isolada | `q-marco` |

O rótulo “Como se aplica na prática?” abrange a norma administrativa do CNJ em I-2. Em S-1, as alternativas resumem os incisos I a III do art. 1.790 sem distinguir filhos comuns e exclusivos. Os testes conferem as respostas nas duas leituras. A redação jurídica das perguntas continua pendente de validação.

## Contagem na página inicial (C5)

A faixa de números do início mostra o total de divergências do índice global (`L.divergencias`) como recurso da ferramenta: "25 pontos em que lei e aplicação divergem". Por decisão do mantenedor em 12/12/2026, a página inicial não exibe estados de conferência; ver [decisões permanentes](../DECISOES.md#experiência-de-estudo). O estado de cada divergência segue nas tabelas acima: a aprovação do escopo e a conferência editorial são etapas distintas.
