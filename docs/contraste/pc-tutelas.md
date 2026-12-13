# Tutelas provisórias · contraste C0

Levantamento de 13/12/2026 sobre [pc.tutelas](../../js/modules/pc/tutelas.js) na main `ce8f7d2`, v0.2.54. O mantenedor aprovou o escopo em 13/12/2026. Preservar as duas correntes e limitar o contraste à contestação tempestiva com oposição inequívoca, sem agravo. A v0.2.56 distingue a oposição tempestiva sem agravo e o aditamento após intimação específica. A árvore reserva o nó `seg` à linha A e a ficha da Corte Especial segue pendente. A v0.2.57 incorpora o contraste. TUT-1 altera apenas a estabilização na linha A. A linha B coincide com a leitura estrita e conserva o alerta de controvérsia. O par de recordação acompanha a diferença efetiva. As perguntas abaixo documentam o levantamento original.

## TUT-1 · Contestação sem agravo e estabilização

**Escopo aprovado · `controvertida` · `pendente`.** Pela leitura estrita do art. 304, o réu precisa recorrer para impedir a estabilização. Uma linha do STJ admite que a oposição inequívoca em contestação também impeça a estabilização. Outra exige o agravo. Recomenda-se preservar o seletor de corrente e marcar a diferença apenas quando a escolha efetivamente mudar o resultado.

### Regras examinadas

| Regra e superfície | A letra dá o mesmo resultado? | Tratamento |
|---|---|---|
| `base.estabiliza`, `estabTxt`, `indet`, `m-cont` (`controversia`), resultado `estab`, nós `ct`, `seg`, `st` e caso `c1` | Com contestação isolada, diverge na linha A e coincide na B | TUT-1. Preservar o aviso de controvérsia nas duas linhas. |
| `m-ag`, `m-estab`, casos práticos de agravo e silêncio | Sim, para agravo tempestivo e inércia total | Controles. Sem novo contraste. |
| `m-ante` e nó `d` | O prazo legal está previsto. O módulo não calcula o início do aditamento | Nota de procedimento em revisão própria. |
| `m-urg`, `m-irrev`, `m-cau`, `m-ev`, `m-ev-lim`, `m-ev-nolim` | O módulo aplica a vedação do art. 300, § 3º, sem ponderar irreversibilidade recíproca. Na evidência pressupõe configurada a hipótese legal | Fora do art. 304 quando não houver antecipada antecedente concedida. |

Os casos de recordação sobre agravo e silêncio também citam precedentes, mas não simulam contestação isolada. Não há exceção infralegal no módulo. O [CPC vigente](https://normas.leg.br/?urn=urn:lex:br:federal:lei:2015-03-16;13105), arts. 300, 303 a 305, 311, 994 e 1.015, I, distingue defesa e recurso. O art. 304, caput e § 1º, associa a ausência do respectivo recurso à estabilidade e à extinção. O § 6º afasta a coisa julgada. O biênio da ação prevista no § 2º começa com a ciência da decisão extintiva (§ 5º).

### Precedentes conferidos no inteiro teor

- **Linha A.** No [REsp 1.760.966/SP](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201801452716&dt_publicacao=07/12/2018), 3ª Turma, rel. Min. Marco Aurélio Bellizze, j. 04/12/2018, DJe 07/12/2018, a contestação pediu a revogação da medida. A leitura sistemática evita impor agravo apenas para demonstrar resistência. A 4ª Turma, rel. Min. Maria Isabel Gallotti, adotou a mesma orientação no [REsp 2.025.626/RS](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202202850493&dt_publicacao=05/09/2024) e no [REsp 1.938.645/CE](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202101489065&dt_publicacao=06/09/2024), julgados em 04/06/2024, publicados respectivamente em 05 e 06/09/2024.
- **Linha B.** No [REsp 1.797.365/RS](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201900408487&dt_publicacao=22/10/2019), 1ª Turma, j. 03/10/2019, DJe 22/10/2019, prevaleceu a distinção entre resistir à pretensão principal e recorrer da decisão provisória. O relator Min. Sérgio Kukina ficou vencido. A Min. Regina Helena Costa redigiu o acórdão. Os [embargos de declaração](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201900408487&dt_publicacao=28/06/2023), julgados em 26/06/2023, corrigiram a consequência do provimento, com restabelecimento da sentença, preservando a tese.

**Vigência e incerteza.** Os acórdãos acima aplicam o CPC de 2015. Não identifiquei modulação temporal específica nesses julgados de Turma. A ficha `stj-ce304` menciona o início de julgamento em 05/08/2026. Essa indicação segue sem confirmação independente. Além da pesquisa auxiliar no ForgeLex, examinei os 2.320 registros distintos dos [espelhos da Corte Especial](https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-corte-especial) nos 11 arquivos mensais de janeiro a novembro de 2026. A busca por estabilização, tutela antecedente, art. 304 e números dos precedentes não localizou acórdão que uniformize a questão. O levantamento não cobre publicações de dezembro nem permite afirmar que o julgamento continua em curso.

### Caso de controle

Uma distribuidora obtém em 2026 tutela antecipada antecedente para restabelecer acesso ao seu sistema de vendas. A inicial indica a opção pelo art. 303. Dentro do prazo do agravo, a fornecedora oferece contestação com pedido expresso de revogação da medida, sem recorrer. Considere regulares os demais atos e o aditamento do autor, quando exigível. Não extrapolar para defesa genérica ou tardia.

| Resultado | Leitura estrita do art. 304 | Linha A | Linha B |
|---|---|---|---|
| Concessão original | Mantida como premissa | Igual | Igual |
| Estabilização | Sim | Não | Sim |
| Processo | Extinto por estabilidade | Prossegue nas premissas do caso | Extinto por estabilidade |
| Contraste de desfecho | Referência | Exibir | Omitir |

**Reprodução.** Em `#pc-tutelas`, mantenha os requisitos iniciais e use `reacao=contestacao`. Com `corrente=a` e depois `b`, o motor reproduziu as duas colunas aplicadas. A leitura estrita coincide com B. Em C5, conservar os fatos e a corrente escolhida e variar apenas o efeito jurídico da ausência de recurso. Mostrar o contraste em `estab`, sem alterar a concessão da tutela.

**Controles executados.** O agravo impediu a estabilidade. O silêncio a produziu. Na antecipada incidental o resultado foi “Não se aplica”. Sem perigo, não houve concessão a estabilizar.

### Decisões pedidas ao revisor

1. Aprovar TUT-1 como `controvertida`, com comparação apenas na linha A e sob oposição tempestiva e inequívoca? A etiqueta atual “Apenas contestação” não explicita essas premissas.
2. Autorizar ajuste separado da árvore e das fontes? O nó `seg` atribui o prosseguimento também à linha que exige recurso, embora o ramo de contestação chegue ali só por A. O nó `d` apresenta o aditamento antes da reação como sequência obrigatória. O REsp 1.938.645/CE exige intimação específica para aditar na passagem à tutela definitiva. No REsp 2.025.626/RS, a inércia do autor após essa intimação levou à extinção **sem estabilização**. Impedir a estabilidade, por si só, não garante prosseguimento até sentença de mérito.
3. Acrescentar à explicação `m-cont` os dois precedentes da 4ª Turma, identificar a redatora do acórdão da 1ª Turma e manter o desfecho da Corte Especial em aberto até localizar fonte oficial?
