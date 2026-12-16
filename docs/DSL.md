# LUME Lab v0.2.8 — gramática, contratos e convenções

Este documento descreve o que o código faz hoje. A tabela de operadores é gerada a partir de `L.dsl.DOC` em `js/kernel.js`, e um teste unitário falha se algum operador ficar sem documentação.

## 1. Gramática da DSL

```
expr      := literal | referência | [operador, arg1, …, argN]
literal   := número finito | true | false | null | texto que não começa com "$"
referência:= "$" identificador          (identificador: [A-Za-z][A-Za-z0-9_]*)
```

Avaliação estrita:

- referência a nome inexistente, ou a valor `undefined`, lança `LumeError('ref')`;
- operador desconhecido ou aridade fora do intervalo lança `LumeError('dsl')`;
- operadores lógicos e `if` exigem condição booleana (não há “verdadeiro por conveniência”);
- aritmética exige números finitos e recusa resultado não finito; divisão por zero é erro;
- comparação de ordem exige dois números ou dois textos (datas ISO `AAAA-MM-DD` comparam como texto);
- `map` sem chave e sem valor padrão é erro; os valores da tabela são literais e não são avaliados;
- `and`, `or` e `if` avaliam só o necessário (curto-circuito), o que permite proteger leituras condicionais.

A mesma verificação de forma (operador, aridade, formato de `map` e `step`) roda de modo estático em `L.dsl.check`, chamado pelo validador em todas as expressões do módulo, inclusive as das visões.

## 2. Catálogo de operadores

| Operador | Forma | Resultado | Erro quando |
|---|---|---|---|
| `lit` | `["lit", x]` | devolve x sem avaliar (inclusive textos com $ e objetos) | — |
| `and` | `["and", c1, c2, …]` | verdadeiro se todas forem; curto-circuito | condição não booleana |
| `or` | `["or", c1, c2, …]` | verdadeiro se alguma for; curto-circuito | condição não booleana |
| `not` | `["not", c]` | negação | condição não booleana |
| `if` | `["if", c, a, b?]` | a se c, senão b (ou null se b faltar); só o ramo escolhido é avaliado | condição não booleana |
| `eq` | `["eq", a, b]` | igualdade estrita entre escalares | operando indefinido, não finito ou objeto |
| `ne` | `["ne", a, b]` | desigualdade estrita entre escalares | idem |
| `gt` | `["gt", a, b]` | a > b; dois números ou dois textos (datas ISO comparam como texto) | tipos mistos, nulo ou não finito |
| `ge` | `["ge", a, b]` | a ≥ b | idem |
| `lt` | `["lt", a, b]` | a < b | idem |
| `le` | `["le", a, b]` | a ≤ b | idem |
| `in` | `["in", x, v1, v2, …]` | x é igual a algum vi | operando não escalar |
| `add` | `["add", a, b, …]` | soma | operando não numérico; resultado não finito |
| `sub` | `["sub", a, b]` | a − b | idem |
| `mul` | `["mul", a, b, …]` | produto | idem |
| `div` | `["div", a, b]` | a ÷ b | b = 0 (divisão por zero); operando não numérico |
| `min` | `["min", a, …]` | menor valor | operando não numérico |
| `max` | `["max", a, …]` | maior valor | operando não numérico |
| `floor` | `["floor", a]` | arredonda para baixo | não numérico |
| `ceil` | `["ceil", a]` | arredonda para cima | não numérico |
| `round` | `["round", a]` | arredonda ao inteiro mais próximo (0,5 para cima) | não numérico |
| `abs` | `["abs", a]` | valor absoluto | não numérico |
| `between` | `["between", x, min, max]` | min ≤ x ≤ max, limites incluídos | não numérico |
| `map` | `["map", chave, {tabela}, padrão?]` | valor da tabela para a chave; os valores da tabela são literais | chave ausente sem padrão |
| `step` | `["step", x, [[limite, valor, "gt"\|"ge"], …], padrão?]` | primeira faixa satisfeita (x > limite, ou ≥ com "ge") | x não numérico; nenhuma faixa sem padrão |
| `cat` | `["cat", a, b, …]` | concatena textos e números | nulo, objeto ou não finito |
| `sumf` | `["sumf", lista, "campo"]` | soma do campo numérico nos itens da lista | não é lista; campo não numérico |
| `len` | `["len", x]` | tamanho de lista ou texto | não é lista nem texto |
| `count` | `["count", lista, "campo", valor]` | quantos itens têm campo igual a valor | não é lista |


## 3. Entradas

Cada variável declara `type`: `select`, `bool`, `int`, `num` ou `date`. Antes de qualquer regra, o motor verifica:

| Tipo | Aceita | Recusa |
|---|---|---|
| `select` | um `v` de `options` | qualquer outro valor |
| `bool` | `true`, `false` | texto, número |
| `int` | número inteiro entre `min` e `max` | fracionário, fora dos limites, vazio |
| `num` | número finito entre `min` e `max` | fora dos limites, vazio, texto |
| `date` | `AAAA-MM-DD` existente no calendário gregoriano, de 1900-01-01 a 2199-12-31 | 30/02, 31/04, 29/02 de ano comum, vazio, formato parcial, fora do domínio |

Uma data condicional com `showWhen` e `def: ''` exige preenchimento quando visível. Use `notAfter` para limitar a data à de outro campo anterior visível, inclusive.

Uma data pode declarar `notBefore: 'dataInicio'` com o ID de outra data já declarada. Quando ambas estão visíveis, a segunda aceita a mesma data ou uma posterior. Uma inversão torna o cenário inconclusivo e indica o campo a corrigir antes de avaliar as regras.

Variável oculta (`showWhen` falso) usa o padrão `def`, e um valor guardado inválido nela não bloqueia o cálculo. Com qualquer entrada visível inválida, `engine.run` devolve `{ invalid: true, errors: [...] }`, sem resultados nem mensagens. A interface mostra o motivo no próprio campo (com `aria-invalid`) e não exibe resultado em nenhuma visão.

## 4. Motor

`L.engine.run(mod, state, { strict, leitura })`:

1. calcula visibilidade e entradas em ordem de declaração;
2. executa as regras em ordem: `when` → `call`/`with`/`out` → `set` → `say`;
3. avalia os resultados; resultado com `hideWhen` verdadeiro não é avaliado (valor `null`).

Com `leitura: 'lei'`, cada regra que declara `lei` usa essas expressões no lugar das chaves correspondentes de `set` (leitura literal; seção 6.1). O resultado traz `leitura` (`'aplicacao'` ou `'lei'`) e `divs`, a lista das divergências cuja substituição mudou algum valor no cenário. Sem a opção, ou com `leitura: 'aplicacao'`, o motor se comporta como antes; outro valor é erro de configuração.

O store (`L.createStore`) só executa a leitura literal quando o módulo declara `divergencias`. `store.result` continua sendo a aplicação; `store.resultLei` traz a leitura literal, e `store.contraste` (calculado por `L.contraste(mod, aplicacao, lei)`) devolve `{ ok, res, divs }`: `res` lista os resultados que diferem (`id`, `label`, `fmt`, `aplicacao`, `lei`, `ocultoAplicacao`, `ocultoLei`, `semResposta`), e `divs`, as declarações das divergências disparadas. Se a leitura literal falhar, `contraste.ok` é falso e o erro fica em `contraste.erro`, sem afetar a aplicação. Em módulo sem divergências, `resultLei` e `contraste` são `null`.

Erro de configuração ou de cálculo vira `{ invalid: true, errors: [{ kind: 'motor', where, msg }] }`. Desde a v0.2.12, data calculada fora de 1900–2199 vira `kind: 'limite'` (consequência do cenário, não defeito), e a falha de `showWhen` causada por entrada já recusada não é registrada: a variável dependente fica oculta e só o erro de entrada aparece. Com `strict: true` (usado nos testes), o erro é relançado.

## 5. Contrato das calculadoras

Uma calculadora é `L.calc[nome] = function (args, env, mod) { return { … } }`, pura e sem DOM. Ela:

- recebe em `args` os valores de `with` já avaliados, e pode ler `env` (entradas e derivados anteriores);
- devolve um objeto cujas chaves estão todas em `L.calcMeta[nome].provides` (o validador usa essa lista para checar dependências);
- não decide questão jurídica: qual prazo, regime ou regra incide vem do módulo;
- lança `LumeError('calc')` diante de entrada impossível (divisão por zero, contagem sem fim, prazo não inteiro), em vez de devolver número;
- não devolve número não finito (o motor rejeita).

| Calculadora | Fornece |
|---|---|
| `span` | `last`, `over`, `restam` |
| `prazoCivil` | `calendario`, `last`, `over`, `diasRjet`, `especial` |
| `prazoSuc` | `last`, `over`, `restam`, `semRjet`, `diasRjet`, `dilatado`, `transicao` |
| `prescPenal` | `tlBars`, `tlMarks`, `prescrita`, `segPrescrita`, `termoAbs`, `termoCon`, `usaConcreta`, `metade`, `etaria`, `ordemOk`, `limite`, `termoTxt`, `pausa` |
| `prescCivil` | `tlBars`, `tlMarks`, `prescrita`, `limite`, `restam`, `efInt`, `efSusp`, `intTarde`, `pausa`, `termoTxt`, `interrompeNaoAplica`, `suspNaoAplica`, `intAntes`, `ordemOk` |
| `padClock` | `tlBars`, `tlMarks`, `prescrita`, `limite`, `termoTxt`, `seg140`, `ordemOk` |
| `diasUteis` | `fim`, `fimUtil`, `corridos`, `fdsDias`, `recDias`, `tlBars`, `tlMarks` |
| `partilha` | `indet`, `faixa`, `quinhoes`, `conjShare`, `descShare` |


Domínio temporal: 1900-01-01 a 2199-12-31 (`U.MIN_DATE`, `U.MAX_DATE`). `U.dn` e `U.fromDn` recusam datas fora dele; `U.addDays` exige número inteiro de dias; `U.addTerm` exige anos, meses e dias inteiros e recusa (erro `data`) o prazo cujo ano intermediário, antes do ajuste em dias, sai do domínio. `U.wd(data)` e `U.wdn(número de dia)` devolvem o dia da semana sempre em 0–6 (0 = domingo), inclusive antes de 1970. O intervalo cobre qualquer fato ou prazo útil nos laboratórios e evita a interpretação de anos 0–99 pelo calendário nativo.

Convenções de tempo: `U.addTerm` aplica o art. 132, §3º, do CC (dia de igual número ou o imediato); o modo `penal` de `span` inclui o dia do começo (CP, art. 10); dias úteis excluem sábados, domingos e o recesso de 20/12 a 20/01 (CPC, arts. 219 e 220), sem feriados. `prazoSuc` conta em dias corridos, como `span` civil, e aplica a Lei 14.010/2020: no regime padrão, soma os dias de 12/6 a 30/10/2020 em que o prazo corria (art. 3º, inclusive decadência); com `regime: 'art16'`, conta o prazo do art. 611 do CPC de 30/10/2020 para sucessões abertas de 1º/2/2020 em diante. Com `antigo` (anos do CC/1916), aplica antes a transição do art. 2.028 por meio de `L.cc2028`, a mesma função da calculadora de Sucessões: `transicao` vale `antigo`, `novo` ou vazio. Não prorroga o vencimento em fim de semana, ao contrário de `prazoCivil`.


### 5.1 Calculadoras de sucessão (v0.2.13)

`js/domain/sucessao.js` expõe `L.suc`, fora do motor de regras, porque trabalha com listas (doações, legados, filhos por ramo) que a DSL não expressa. As funções são puras e testadas em `js/tests/unit.js`:

- `L.suc.legitima(entrada)`: legítima, parte disponível, colação (critério de valor pela data da abertura, segundo o STJ), doações imputadas à disponível e testadas no momento da liberalidade, igualação das legítimas, redução das disposições testamentárias (CC 1.967) e conferência de que todo valor tem destino.
- `L.suc.situacoes(ramos)`: resolve vivo, pré-morto, comoriente, indigno, deserdado e renunciante no formato de família da calculadora de partilha.
- `L.suc.prazos(entrada)`: catálogo `L.suc.CATALOGO` de prazos sucessórios, com contagem do art. 132, transição do art. 2.028, suspensão da Lei 14.010/2020 e adiamento para o titular absolutamente incapaz.

Valores em centavos (inteiros) e rateio pelo maior resto, sem perda de centavo. Cada resultado traz `fund`: lista de fundamentos com o tipo da afirmação (regra legal, jurisprudência, controvérsia, simplificação) e as normas da base.

## 6. Estrutura de um módulo

| Campo | Conteúdo |
|---|---|
| `id`, `area`, `titulo`, `sub`, `oque` | identificação e instrução de uma linha |
| `vars[]` | `id`, `label`, `type`, `def`, `options`, `min`, `max`, `step`, `probe`, `showWhen`, `notBefore`, `notAfter`, `help` |
| `rules[]` | `id`, `when`, `call`, `with`, `out`, `set`, `say[{k, tone, t, x, b, fm, ed, when}]`, `div`, `lei` (seção 6.1) |
| `results[]` | `id`, `label`, `type` (`kpi`, `row`, `dist`), `expr` ou `var`, `fmt`, `hideWhen`, `cond` (texto da premissa valorativa) e `condWhen` (quando o resultado é condicional; sem ele, sempre) |
| `key`, `predict` | resultados-chave; pergunta de previsão |
| `invariants[]` | `id`, `t`, `when`, `expr` |
| `views[]` | `simulator`, `timeline`, `tree`, `combiner`, `comparison`, `organogram`, `map`, `recall`, `microcase`, `linha-normativa` (dados em `js/data/linhas.js`; `marcos` renomeia os campos de data, por exemplo `{ ato: 'Lavratura da escritura' }`; linhas de `tipo: 'intervalo'` desenham um período sobreposto ao curso do prazo) |
| `recall[]`, `cases[]` | Nas perguntas, `correct` deve produzir um dos `opts`. Os textos de `q` e `expl` aceitam `{nome}`. Em `expl`, uma expressão em lista pode escolher o texto antes da substituição dos campos, na mesma leitura de `correct`. Para `leitura`, `div` e `par`, consulte a seção 6.1. Nos microcasos, use em `{t}` somente nomes existentes no ambiente. |
| `divergencias[]` | `id`, `situacao`, `lei[]`, `aplicacao[]`, `textos[]`, `porque`, `st` (seção 6.1) |
| `tests[]` | `n`, `s`, `e`, `shares`, `msgs`, `nomsgs`, `invalid`, `lei` (valores esperados na leitura literal) |

Natureza do resultado: **determinado** (padrão); **condicional** (`cond`: depende de premissa que o aluno afirma e que, no caso real, exige prova ou juízo do julgador); **controvertido** (mensagem `controversia`, com a corrente escolhida declarada); **indeterminado** (`indet: true` no ambiente; o modelo mostra faixa ou aviso, nunca número).

Proveniência (`say.k`): `lei`, `excecao`, `juris`, `doutrina`, `controversia`, `simpl`. `fm: true` marca hipótese fora do modelo. `ed: true` marca aviso editorial (por exemplo, julgado em verificação): aparece só no modo editor e continua valendo nos testes e na referência. O ambiente expõe `indet: true` quando o resultado é juridicamente indeterminado.

### 6.1 Contraste entre lei e jurisprudência

Registra as regras em que a letra do dispositivo levaria a desfecho diferente do aplicado, conforme o [plano de contraste](superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md) e os levantamentos em `docs/contraste/`. Só entram divergências aprovadas pelo revisor jurídico; interpretação que não muda o desfecho não é divergência.

```js
divergencias: [{
  id: 'inv-testamento-escritura',    // minúsculas e hífen; único em todo o acervo
  situacao: 'ampliacao',             // inconstitucional | interpretacao-conforme | ampliacao | restricao | integracao | controvertida
  lei: ['cpc610'],                   // normas da leitura literal
  aplicacao: ['stj-resp1808767'],    // normas que produzem o desfecho aplicado
  textos: ['cpc:610'],               // dispositivos de L.textos afetados (opcional)
  porque: 'Síntese da razão da diferença.',
  st: 'pendente'                     // pendente | conferida | validada, com o mesmo sentido da seção 10
}],
rules: [{ id: 'via', div: 'inv-testamento-escritura',
  set: { testOk: ['or', ['eq', '$testamento', 'nao'], ['and', ['eq', '$testamento', 'sim'], '$autorizacao']] },
  lei: { testOk: ['eq', '$testamento', 'nao'] } }],
tests: [{ n: 'testamento autorizado', s: { testamento: 'sim' }, e: { testOk: true }, lei: { testOk: false } }]
```

- `div` liga a regra a uma divergência declarada; `lei` substitui chaves de `set` só na leitura literal. As demais chaves e as regras seguintes recebem o valor substituído normalmente.
- Se duas divergências afetam resultados distintos, `resultados` pode listar os IDs dos resultados aos quais a explicação se aplica. Sem a lista, o painel usa a divergência em todos os resultados alterados, como antes. Na `integracao`, `hipotese` pode identificar uma leitura isolada para exibir o valor comparativo junto do aviso de que a lei não resolve expressamente o ponto. Ver `civil.invalidade`. Quando o resultado literal é nulo, `hipotese` pode explicar a lacuna ou apresentar um intervalo usando os campos da leitura literal, como `{pisoLegal|meses}` em `penal.concurso`. Na `restricao`, `hipotese` identifica uma leitura mais ampla afastada pelo precedente. A legenda acompanha o valor no painel e na faixa de resultados, sem declarar lacuna. Ver `civil.prescricao`.
- Na `integracao`, uma chave de `lei` pode valer `null`: a leitura literal não tem resposta, e as expressões seguintes devem tratar esse valor.
- O validador exige: `div` declarada; `lei` só com `div` e só com chaves existentes em `set`; expressões de `lei` com variáveis já definidas; situação, estado, normas e textos existentes; cada divergência usada por alguma regra; e, para cada divergência, ao menos um caso com `lei` em que ela dispara e as duas leituras diferem. A varredura executa também a leitura literal.
- O teste de mutação retira a substituição e altera as expressões de `lei`; os casos com `lei` precisam detectar esses mutantes.
- Um teste técnico verde não torna a divergência `conferida` nem `validada` (seção 10).
- Na interface (`js/ui/contraste.js`), a divergência disparada pelo cenário marca o resultado que muda com o sinal recolhido "⚖ lei e aplicação divergem". O painel responde "O que a lei diz?" e "Como se aplica na prática?", com as normas de `lei` e `aplicacao`, `porque`, situação e estado. Na faixa das demais visões aparece o mesmo rótulo; na comparação e na árvore, a coluna ou o nó que só a aplicação aciona recebe "só na aplicação", e o que só a letra aciona, "pela letra da lei". Módulo sem divergência não exibe nada.
- Na recordação ativa, `div` mostra a pergunta só quando a divergência dispara no cenário, e `leitura: 'lei'` avalia `when`, `q`, `correct` e `expl` na leitura literal. `par` liga a pergunta literal à pergunta da aplicação: as duas aparecem juntas, e a literal não aparece sem o par, com os rótulos "O que a lei diz?" e "Como se aplica na prática?", e, respondidas ambas, a razão (`porque`) e o estado da divergência. O validador exige `div` declarada, `div` em toda pergunta literal, `par` só na pergunta literal e apontando pergunta da aplicação, e confere resposta e textos em cada leitura na varredura; pergunta de contraste que nunca aparece gera aviso. O botão "Sortear cenário com divergência" escolhe, na amostra de `L.enumerate`, um cenário em que uma pergunta literal aparece com o seu par e responde diferente dele; `store.replace(estado)` troca o cenário inteiro. As respostas usam as mesmas chaves de progresso e a mesma exclusão por questão.

```js
recall: [
  { id: 'q-via', q: 'O inventário pode ser feito em cartório?', opts, correct: ['if', '$extraOk', 'sim', 'nao'], expl: '{viaTxt}.' },
  { id: 'q-via-lei-test', leitura: 'lei', div: 'inv-testamento-escritura', par: 'q-via',
    q: 'O senhor Ivo deixou testamento, e o juízo autorizou a via extrajudicial. Pela letra do art. 610 do CPC, o inventário pode ser feito em cartório?',
    opts, correct: ['if', '$extraOk', 'sim', 'nao'], expl: '{viaTxt}: havendo testamento, o art. 610 manda ao juízo.', b: ['cpc610'] }
]
```

- Na lei seca, o artigo citado em `textos`, ou ligado a uma norma de `lei` por `L.normaTexto`, ganha o quadro recolhido "Como se aplica na prática?", com situação, `porque`, normas de `aplicacao`, estado e link para o laboratório. As ligações `interpreta` dos mapas entram no mesmo quadro, sem repetir normas. A ficha da norma lista as divergências em que ela é leitura literal ou aplicação.

### 6.2 Casos integrados

O site carrega [o contrato](../js/domain/casos.js), [a declaração da Maré](../js/data/caso-mare.js) e [a do guindaste](../js/data/caso-guindaste.js). Os [percursos sintéticos](../tests/casos_integrados.js) ficam nos testes. O contrato é independente das famílias e dos microcasos de cada laboratório.

`LUME.criarCatalogoCasos(casos, paginas)` recebe uma lista de declarações e um objeto com as rotas de página já ocupadas. Também reserva o início, os módulos e as rotas atuais das famílias. Uma configuração inválida lança `LumeError` de tipo `config`. O catálogo não registra páginas nem altera os módulos.

| Elemento | Declaração |
|---|---|
| Caso | `id`, `revisao` inteira positiva, `titulo`, `rota` sem cerquilha, `fatos`, `variantes` e `etapas` em ordem. Uma revisão ativa por ID. |
| Fatos | Objeto com nomes no formato das variáveis da DSL. Valores de texto não vazio, números finitos ou booleanos. |
| Variante | `id` único no caso e `fatos` com substituições de chaves existentes. Use `{}` para repetir a base. O campo opcional `ateEtapa` indica o ID da última etapa permitida, inclusive. |
| Etapa | `id` único no caso, `modulo` pelo ID, `premissas` em texto, `entradas`, `fontes` por ID de norma e `resultados` por ID do módulo. As listas e as entradas precisam de conteúdo. |

IDs de caso, etapa e variante e rotas usam letras minúsculas ASCII, dígitos e hífens, começando por letra. A ordem das etapas define o percurso, sem participar da identidade. Em `entradas: { perigo: 'risco' }`, o campo `perigo` de Tutelas recebe o fato `risco` da variante. Use `entradasPorVariante: { renuncia: { forma: 'formaRenuncia' } }` para acrescentar campos exclusivos de uma variante. Repetir uma entrada comum é erro. Para cada variante, `checkInput` verifica os valores e `engine.run` confere o conjunto, inclusive a ordem das datas. Um campo declarado pela etapa precisa estar visível para que o motor use seu valor. A existência de uma referência não valida o mérito jurídico.

- `porId` e `porRota` indexam os casos. Trate as declarações como configuração de leitura. Para alterar o acervo, reconstrua o catálogo.
- `casosDoModulo(id)` devolve cada história uma vez, mesmo que repita o laboratório. Um módulo sem caso devolve uma lista vazia.
- `etapasDaVariante(casoId, varianteId)` devolve a sequência permitida, somente para leitura, ou `null` para referência desconhecida. Sem `ateEtapa`, a variante percorre a lista completa. O catálogo recusa um limite ausente da lista, uma etapa que nenhuma variante alcança ou entradas específicas de variante fora do seu percurso.
- `resolver({ caso, revisao, variante, etapa })` devolve a etapa, o módulo e uma cópia das entradas em `dados`. Referências desconhecidas, posteriores ao limite da variante ou de outra revisão devolvem `null`. Respostas do estudante não alimentam os fatos.

Antes de `boot`, use [`UI.registrarCaso(caso, render, dica)`](../js/ui/casos.js). A lista usa `resumo` ou a contagem de etapas, a central pode exibir `pergunta` e a variante pode oferecer `nome`. A opção `desafio` habilita o link com o argumento `/desafio`. A função `render(host, argumento)` devolve o elemento focalizável da resposta, quando houver. A função opcional `dica(etapaId, varianteId)` orienta a exploração.

Cada sessão guarda na aba uma tentativa por variante e respostas por ID de etapa. Use `tentativa.etapas` para navegar e contar etapas. A tentativa rejeita a seleção e a resposta fora desse percurso, mesmo quando o laboratório se repete. Sem resposta válida, `sessao.explorar(etapa)` devolve `null`. Após responder, `sessao.explorar(etapa)` leva à rota normal do laboratório com estudo temporário. O histórico guarda a referência e uma chave aleatória da resposta. Trocar a resposta, excluir a tentativa ou recarregar invalida a visita. Referências antigas abrem o estudo livre. A sessão restaura o estudo e a aba do laboratório ao sair. O desafio da Maré conserva sua própria tentativa.

## 7. Convenções de identificação

- Módulo: `area.instituto` (`civil.sucessoes`); rota: o mesmo com hífen (`#civil-sucessoes`).
- Variáveis, derivados e resultados: camelCase ASCII; resultados não são visíveis no ambiente das regras. Valores derivados usados em textos, recordação ou microcasos devem ser criados em `set` (convenção: regra final `sintese`).
- Regras: prefixo `m-` para regras que só emitem mensagem; `pz-`, `sus-` e semelhantes para famílias.
- Normas: `cc1832`, `cpc1003`, `cp109`, `l8112-142-3`, `stj-sum659`, `stf-t809`, `dout-…` para doutrina.

## 8. Dependências entre componentes

```
index.html → kernel.js → data/normas.js → domain/calc.js → modules/*/*.js
          → tests/unit.js, tests/mutation.js (para a página Testes)
          → ui/core.js → ui/{simulator,graph,timeline,tables,recall}.js → ui/shell.js → ui/infra*.js
```

O núcleo (`kernel`, `normas`, `calc`, `modules`, `tests`) não usa DOM e roda no Node. A interface depende do núcleo; o núcleo não depende da interface. Nenhuma biblioteca externa; só as fontes Inter e Source Serif 4 do Google Fonts, com alternativas locais.

## 9. Testes

```
node js/tests/run.js                    # unitários + casos + varredura + visões + referência
node js/tests/run.js civil.sucessoes    # um módulo
node js/tests/run.js --mutacao          # teste de mutação (regras e calculadoras)
AVISOS=1 node js/tests/run.js           # avisos do validador e regras sem caso
node js/tests/run.js --gerar-referencia # regrava a referência, só depois de revisar a mudança
python3 tests/ui_smoke.py               # interface: 240 asserções, saída 1 em falha (opcional; requer Playwright)
```

O executor sai com código 1 em qualquer falha, inclusive execução sem testes, módulo sem casos ou ausência de `js/tests/referencia.js`; com identificador de módulo inexistente, sai com código 2. A página Testes roda os mesmos arquivos no navegador.

## 10. Política de validação normativa

| Status | Significado | Quem atribui |
|---|---|---|
| `pendente` | síntese sem conferência; campo `pend` explica o motivo | padrão |
| `conferida` | síntese comparada com a fonte oficial; grava `conf` (data), `fonte` e `url` | rotina de conferência |
| `validada` | revisão editorial humana do enunciado, do enquadramento e das exceções | editor jurídico |

Regras: nada é marcado `validada` por automação; texto doutrinário e orientação sem precedente indicado permanecem `pendente`; mudança de lei, súmula ou tema que toque a norma deve voltar o status a `pendente` (revalidação por gatilho ainda não implementada). O status aparece ao lado da afirmação apenas no **modo editor**.

### 10.1 Modo editor e visão do estudante

O site publicado (`dist/site`) é sempre a visão do estudante: as referências mostram a síntese, o texto legal, a nota ao estudante (`obs`) e, para normas `conferida` ou `validada`, a fonte oficial com a data da consulta. Não aparecem selos de status, motivo da pendência (`pend`), nota editorial (`ed`) nem mensagens `say` com `ed: true`.

O ambiente de desenvolvimento (`index.html` servido da raiz do repositório) é o modo editor: mostra selos, fila de validação, motivo da pendência, notas editoriais e o seletor local de status. Para revisar a visão do estudante sem gerar o site, acrescente `?aluno` à URL (por exemplo, `http://127.0.0.1:8000/?aluno#pc-tutelas`). O pacote publicado não tem chave para ligar o modo editor; os dados de status continuam no código-fonte do pacote, mas não são exibidos.

Na base normativa, `obs` é texto para o estudante e `ed` guarda a anotação de curadoria. Texto de módulo, linha do tempo ou caso não deve mencionar conferência, acervo ou revisão interna; use `ed` ou `say.ed`.


## 11. Texto literal e lei seca (v0.2.8)

`js/data/textos.js` é gerado por `tools/gerar_textos.py`; não se edita à mão. Ele define três estruturas:

- `L.textos[chave]` — um dispositivo (`cc:1829`, `cf:5-xxx`, `tese:809`): `dip`, `sigla`, `rot`, `urn`, `partes[{id, rot, txt, hist?, desde?}]`, `fonte`, `url`, `conf`, `nota?`. `hist` lista as versões em ordem de data (`data`, `tipo`, `txt`, `por`); a última é a vigente e igual a `txt`.
- `L.normaTexto[idDaNorma]` — liga um registro da base normativa aos dispositivos que têm texto literal.
- `L.leiSeca[idDoMódulo]` — `titulo`, `criterio` e `blocos[{t, itens[chave]}]`: o recorte de leitura do instituto.

`L.divergencias[id]` reúne, no registro, as divergências declaradas pelos módulos (seção 6.1), com o campo `modulo` de origem, para que a lei seca mostre a aplicação de cada dispositivo, inclusive por norma administrativa. Identificador repetido entre módulos impede o registro.

A síntese da base (`L.normas[id].sint`) continua sendo paráfrase pedagógica e nunca substitui nem se mistura com o texto literal. O realce “no cenário atual” vem das normas citadas pelas mensagens disparadas, e “interpretado por” vem das ligações `interpreta` do mapa do laboratório.
