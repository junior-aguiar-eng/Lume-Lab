# Contraste entre lei e jurisprudência · levantamentos

Resultados da fase C0 do [plano de contraste](../superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md). Cada arquivo traz a tabela das regras examinadas, as divergências com caso fictício nas duas leituras e as perguntas ao revisor jurídico.

## Decisão do revisor para o piloto (C4)

Em 12/12/2026, o mantenedor aprovou para o piloto **I-1, I-2, S-1 e S-2**. As quatro entram com estado `pendente`: a aprovação define o escopo do piloto e não confere as fontes nem as sínteses. I-3, I-4 e S-3 não foram aprovadas para o piloto. G-1, T-1 e T-2 ficam para a C5.

Pontos que seguem abertos: as fontes adicionais de I-1 (REsp 1.951.456 e AgInt nos EDcl no AREsp 2.460.192) não foram cadastradas; a modulação dos Temas 809 e 1.236 não aparece no painel até ser conferida no acórdão; a exclusão do Tema 1.200 segue como proposta, sem decisão expressa; o art. 1.790 foi cadastrado em `normas.js` como `pendente`.

| Sublaboratório | Divergência proposta | Situação |
|---|---|---|
| [Sucessão em geral](civil-sucessaogeral.md) | G-1 · Ato infracional análogo ao homicídio (CC 1.814, I × REsp 1.943.848) | `ampliacao` |
| [Sucessão legítima](civil-sucessoes.md) | S-1 · Companheiro (CC 1.790 × Temas 809 e 498) | `inconstitucional` · **no piloto** |
| | S-2 · Maior de 70 anos (CC 1.641, II × Tema 1.236) | `interpretacao-conforme` · **no piloto** |
| | S-3 · Base da concorrência na comunhão parcial (CC 1.829, I × REsp 1.368.123) | `integracao`, com dúvida |
| [Sucessão testamentária](civil-testamentaria.md) | T-1 · Testemunhas abaixo do mínimo (CC 1.876 e 166, IV × REsp 1.633.254) | `ampliacao` |
| | T-2 · Descendente superveniente com prole anterior (CC 1.973 × REsp 1.169.639) | `restricao`, com dúvida |
| [Inventário](civil-inventario.md) | I-1 · Escritura com testamento (CPC 610 × REsp 1.808.767 e Res. CNJ 35, art. 12-B) | `ampliacao` · **no piloto** |
| | I-2 · Escritura com incapaz (CPC 610 e CC 2.016 × Res. CNJ 35, art. 12-A) | `controvertida` · **no piloto** |
| | I-3 · Ordem do inventariante (CPC 617 × REsp 2.082.386) | `ampliacao`, com dúvida |
| | I-4 · Herdeiro preterido na partilha julgada (CPC 658, III × CC 124.274) | `restricao` |

**Saiu do contraste:** o prazo da petição de herança (Tema 1.200), que o plano listava como `integracao`. A letra dos arts. 189, 205 e 1.784 do CC já leva ao mesmo desfecho.

**Pré-requisitos e achados que pedem PR próprio:** o art. 1.790 do CC (S-1) foi cadastrado na C4; rever o tratamento da falta de assinatura do testador, que hoje estende a qualquer caso a solução que o STJ deu à impressão digital (Testamentária); citar em `m-hab` a base da habitação do companheiro, já cadastrada como `l9278-7` (Sucessão legítima).
