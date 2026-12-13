# Recursos e prazos · contraste C0

Levantamento de 13/12/2026 sobre [pc.recursos](../../js/modules/pc/recursos.js) na main `ce8f7d2`, v0.2.54. O mantenedor aprovou o escopo em 13/12/2026. A v0.2.55 implementa a premissa contemporânea explícita e exige prolação nos casos históricos. Até 19/12/2018 inclusive, não se deduzem via, prazo ou preclusão pelo Tema 988. A v0.2.56 inclui as duas vias diferidas na recordação e atualiza a ficha do Tema 988. A v0.2.57 incorpora o contraste. REC-1 compara a via, o prazo autônomo e o vencimento. A pergunta literal faz par com `q-rec` apenas quando cabe o agravo excepcional. As perguntas abaixo documentam o levantamento original.

## REC-1 · Agravo fora do rol por inutilidade do exame posterior

**Escopo aprovado · `ampliacao` · `pendente`.** O Tema 988 do STJ permite impugnar imediatamente uma interlocutória que, pela leitura estrita do rol, só seria discutida na apelação ou nas contrarrazões. A diferença está no cabimento e no momento da impugnação. A duração do prazo decorre da lei.

### Regras examinadas

| Regra e superfície | A letra dá o mesmo resultado? | Tratamento |
|---|---|---|
| `base.recurso`, `m-988` (`juris`), comparação, `q-rec` e caso da prensa | Não, quando o exame posterior for inútil | REC-1. O rol permanece taxativo, com mitigação excepcional. |
| `diasBase`, `mult`, `dias`, `conta`, `derivados` | O cabimento da via imediata determina se há prazo próprio | Consequências de REC-1. Reutilizar a mesma contagem nas duas leituras. |
| `m-pre` sem inutilidade e `m-ai` sobre tutela provisória | Sim | A primeira hipótese segue o art. 1.009, § 1º. A segunda já está no art. 1.015, I. |

Não há outras mensagens `juris`, `controversia` ou exceções infralegais no módulo. O calendário simplificado e as prerrogativas legais de prazo ficam fora do contraste.

### Fonte, vigência e modulação

O [CPC vigente](https://normas.leg.br/?urn=urn:lex:br:federal:lei:2015-03-16;13105), arts. 1.009, § 1º, e 1.015, prevê a impugnação diferida na fase de conhecimento se não couber agravo. Excluir do exemplo a redistribuição do ônus da prova (XI), hipóteses expressas em outras leis (XIII), liquidação, cumprimento de sentença, execução e inventário (parágrafo único). A mera inconformidade com uma decisão sobre prova não demonstra urgência.

A Corte Especial julgou os [REsp 1.696.396/MT](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201702262874&dt_publicacao=19/12/2018) e [1.704.520/MT](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201702719246&dt_publicacao=19/12/2018), rel. Min. Nancy Andrighi, em 05/12/2018. O [Tema 988](https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&tipo_pesquisa=T&cod_tema_inicial=988&cod_tema_final=988) exige urgência decorrente da inutilidade do julgamento na apelação. A tese repetitiva alcança **interlocutórias proferidas após a publicação dos acórdãos em 19/12/2018**. O critério temporal é a prolação. A intimação serve à contagem do prazo. A modulação também recomenda cautela com a preclusão, que o voto associa à admissão do agravo interposto. Não inferir perda automática do direito de discutir a questão pela falta de agravo fora do rol.

### Caso de controle

Na fase de conhecimento, o juiz indefere perícia sobre a única prensa que conserva os vestígios do defeito. A decisão foi proferida em 12/06/2026 e a intimação ocorreu em 15/06/2026. A prensa será fundida antes da apelação. Não há redistribuição do ônus nem outra previsão expressa de agravo. A parte não tem prazo em dobro. Para a conta, admita expediente normal nos dias úteis.

| Resultado | Leitura estrita do rol | Aplicação do Tema 988 |
|---|---|---|
| Impugnação | Preliminar de apelação ou contrarrazões | Agravo de instrumento imediato |
| Prazo próprio agora | Sem prazo autônomo | 15 dias úteis (arts. 1.003, § 5º, 219 e 224) |
| Último dia estimado | Sem data | 06/07/2026 |
| Dias corridos até o vencimento | Sem valor | 21 |

**Reprodução.** Em `#pc-recursos`, use `decisao=int_fora_rol`, `inutilidade=true`, `dataIntimacao=2026-06-15` e `prerrogativa=nenhuma`. O motor produziu a coluna aplicada. A coluna estrita é a hipótese jurídica para os mesmos fatos. Em C5, substituir apenas a via por `preliminar` nessa leitura. Preservar a urgência e evitar que a mensagem “sem urgência” explique a coluna estrita.

**Controles executados.** Com a prensa preservada (`inutilidade=false`), o motor devolveu impugnação diferida, sem data. Com `int_tutela`, devolveu agravo por previsão expressa. No caso urgente com `dobro_publico`, calculou 30 dias úteis até 27/07/2026. A aplicação não desconta feriados nem suspensões locais.

### Decisão pedida ao revisor

1. Aprovar REC-1 como `ampliacao` no recorte indicado, mantendo o contraste limitado às decisões em que a apelação seria inútil?
2. Aprovar uma premissa explícita de decisão posterior a 19/12/2018 para o caso contemporâneo e pedir a data de prolação nos casos históricos? Hoje só existe `dataIntimacao`. Com intimação em 17/12/2018 e urgência marcada, o motor também aplicou o Tema 988. A simulação histórica exige correção própria. Uma intimação posterior à publicação, isoladamente, tampouco comprova a data da decisão.

**Ajuste editorial separado.** Em `q-rec`, a alternativa diferida menciona só a preliminar de apelação. Incluir as contrarrazões e perguntar pela via de impugnação, pois a preliminar não constitui recurso independente. Na ficha `stj-t988`, a última nota de acesso ao portal pode ser atualizada após revisão dos links acima.
