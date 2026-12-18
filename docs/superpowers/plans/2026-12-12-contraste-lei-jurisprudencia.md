# LUME Lab · Plano do contraste entre lei e jurisprudência

**Objetivo** — Quando a jurisprudência muda o desfecho que a letra da lei daria, o estudante vê as duas respostas lado a lado, a razão da diferença e a situação do dispositivo.

**Situação** — Escopo aprovado em 12/12/2026 como ampliação do [plano de evolução](2026-12-11-evolucao.md). C0 produziu os [levantamentos](../../contraste/README.md). C1 e C2 entregaram o motor e a interface. A aplicação a divergências reais depende de revisão jurídica. Consulte o [estado atual](../../STATUS.md) antes de avançar.

**Referências** — [Plano de evolução](2026-12-11-evolucao.md) · [Governança](../../governanca.md) · [Contratos](../../DSL.md) · [Contribuição](../../../CONTRIBUTING.md)

## Problema

Hoje o motor calcula um único resultado, e esse resultado já embute a jurisprudência. A natureza da fonte aparece só nos fundamentos, que são os cartões abaixo do resultado (`say.k`).

O filtro de fundamentos (`js/ui/simulator.js`) esconde as explicações por natureza, mas não altera o resultado. Quem desmarca "Interpretação jurisprudencial" para estudar a lei vê o desfecho jurisprudencial sem justificativa.

A lei seca do instituto mostra o texto literal. O aviso "interpretado por" só aparece onde um mapa liga o precedente ao artigo (`interpretes`, em `js/ui/core.js`). Isso acontece hoje apenas em Sucessão legítima.

Exemplo: em Inventário, `testOk` libera a escritura com testamento quando há autorização do juízo. O caput do art. 610 do CPC manda ao inventário judicial. A escritura vem do REsp 1.808.767 e do art. 12-B da Resolução CNJ 35. O resultado "Via do inventário" mostra só a via, sem indicar que se afasta da letra do art. 610. A lei seca do art. 610 também não traz aviso.

## Princípios

1. **Contraste, não versão sem jurisprudência.** Um modo de letra pura ensinaria direito que não vale, como o art. 1.790 do CC, declarado inconstitucional no Tema 809. A leitura literal aparece sempre ao lado da situação do dispositivo.
2. **O comportamento atual continua o padrão.** O resultado de hoje passa a se chamar aplicação. A referência de regressão (`js/tests/referencia.js`), as rotas, os IDs e as chaves de progresso permanecem iguais.
3. **Divergência é diferença de desfecho.** Nem todo fundamento `juris` é divergência. A maioria interpreta a lei sem mudar o resultado que a letra daria. Só entra no contraste a regra em que a leitura literal produziria resultado diferente ou nenhuma resposta.
4. **Classificação é ato jurídico.** Cada divergência tem fonte, situação e estado de curadoria próprios. Um teste técnico não a torna conferida nem validada (governança e AGENTS.md).

## Modelo

### Situação do dispositivo

| Situação | Sentido | Exemplo para conferir |
|---|---|---|
| `inconstitucional` | Texto declarado incompatível com a Constituição; a leitura literal não se aplica | CC 1.790 × Temas 809 e 498 do STF |
| `interpretacao-conforme` | Texto mantido, com sentido fixado pelo tribunal | CC 1.641, II × Tema 1.236 do STF |
| `ampliacao` | A aplicação admite hipótese que a letra exclui | CPC 610 × REsp 1.808.767 e Res. CNJ 35, art. 12-B |
| `restricao` | A aplicação exclui hipótese que a letra abrange | A identificar na fase C0 |
| `integracao` | A lei não resolve; a jurisprudência fixa a solução | Marco registral da pauliana imobiliária (INV-2) |
| `controvertida` | Não há posição dominante; o laboratório escolhe uma corrente e a declara | CPC 610 e CC 2.016 × Res. CNJ 35, art. 12-A (incapaz) |

Os exemplos são hipóteses de trabalho. A classificação de cada um passa pela fase C0.

### Registro de divergências

Cada módulo declara `divergencias[]`. Um índice global (`L.divergencias`) reúne todas para a lei seca.

```js
divergencias: [{
  id: 'inv-testamento-escritura',
  situacao: 'ampliacao',
  lei: ['cpc610'],                                  // normas da leitura literal
  aplicacao: ['stj-resp1808767', 'cnj-res35-12b'],  // normas que produzem o desfecho aplicado
  textos: ['cpc:610'],                              // dispositivos da lei seca afetados
  porque: 'Síntese da razão da diferença, redigida e conferida na fase C0.',
  st: 'pendente'                                    // pendente | conferida | validada
}]
```

### Regra com leitura literal

A regra ganha dois campos opcionais. `div` liga a regra a uma divergência. `lei` substitui chaves de `set` na leitura literal.

```js
{ id: 'via', div: 'inv-testamento-escritura',
  set: { testOk: ['or', ['eq', '$testamento', 'nao'], ['and', ['eq', '$testamento', 'sim'], '$autorizacao']] },
  lei: { testOk: ['eq', '$testamento', 'nao'] } }
```

Na `integracao`, a leitura literal pode devolver `null`. A interface exibe "A lei não resolve expressamente", não um valor.

### Motor

`L.engine.run(mod, state, { leitura: 'lei' })` usa `lei` no lugar de `set` nas regras marcadas. Sem a opção, nada muda.

O store calcula as duas leituras só quando o módulo declara divergências. `store.result` continua sendo a aplicação. `store.resultLei` traz a leitura literal, e `store.contraste` lista os resultados que diferem, com as divergências disparadas.

Se a leitura literal falhar, o erro aparece só no contraste e não bloqueia a aplicação.

## Sequência de entregas

### C0 · Levantamento jurídico, sem código

Pode correr em paralelo a S1, porque não altera arquivos de código.

- [x] Em cada módulo, listar as regras com fundamento `juris`, `controversia` ou `excecao` vindo de ato infralegal. Para cada uma, responder: a letra da lei daria o mesmo resultado? Registrar a resposta em `docs/contraste/<área>-<instituto>.md`.
- [x] Para cada divergência confirmada, registrar dispositivo, precedente ou ato, situação, razão, vigência, modulação e resultado esperado nas duas leituras para um caso fictício.
- [x] Marcar como `pendente` tudo o que não tiver fonte oficial consultada. Registrar incertezas, como o alcance do art. 12-A da Resolução CNJ 35 diante do art. 610 do CPC.

Levantamentos feitos nos quatro sublaboratórios, aguardando o revisor jurídico: [civil-sucessaogeral](../../contraste/civil-sucessaogeral.md), [civil-sucessoes](../../contraste/civil-sucessoes.md), [civil-testamentaria](../../contraste/civil-testamentaria.md) e [civil-inventario](../../contraste/civil-inventario.md).

**Aceite** — Os quatro sublaboratórios de Sucessões estão levantados, com as divergências separadas das interpretações que não mudam o desfecho. O revisor jurídico registra no PR a decisão sobre cada classificação.

### C1 · Motor e contratos

Depende de C0 para o piloto. Pode começar após S1, para não colidir com mudanças em `js/modules/civil/sucessoes.js`.

- [x] Em `js/kernel.js`, implementar `leitura` em `L.engine.run`, `divergencias[]`, `div` e `lei`, e o cálculo duplo no store.
- [x] Em `js/tests/unit.js`, verificar que:
  - cada `div` aponta para uma divergência declarada;
  - cada divergência referencia normas e textos existentes;
  - as chaves de `lei` existem em `set`;
  - a leitura padrão é idêntica à de hoje, comparada com a referência.
- [x] Exigir que cada divergência tenha um caso de teste em que as duas leituras diferem: `tests[].lei` com os valores esperados da leitura literal. Acrescentar um mutante em `js/tests/mutation.js` que remove a substituição e precisa ser detectado.
- [x] Documentar os campos nas seções 6 e 11 de `docs/DSL.md`.

**Aceite** — `npm run verify` passa sem regenerar a referência. Um módulo sem divergências tem o mesmo custo de execução de hoje.

Motor e contratos entregues sem divergência real em módulo: os testes usam um módulo de exemplo fora do registro. A primeira divergência entra em C4, depois da decisão do revisor sobre a C0.

### C2 · Contraste no resultado

- [x] Em `js/ui/simulator.js`, marcar o resultado que diverge com um sinal discreto ("⚖ lei e aplicação divergem"), no mesmo lugar e no mesmo formato em todos os resultados. O sinal abre um painel recolhido com duas perguntas, sempre nesta ordem:
  - **O que a lei diz?** O desfecho pela letra do dispositivo, com o artigo citado. Na situação `integracao`, "A lei não resolve expressamente".
  - **Como se aplica na prática?** O desfecho aplicado, com o precedente ou a norma administrativa pertinente. Identificar expressamente a origem administrativa em I-2. Na situação `controvertida`, dizer que não há entendimento consolidado e qual corrente o laboratório adota.
  - Uma linha com a razão da diferença, a situação do dispositivo e o estado da divergência.
- [x] Na situação `inconstitucional`, mostrar a leitura literal riscada, com o aviso de que não se aplica.
- [x] Corrigir o filtro de fundamentos. Se o estudante esconder a jurisprudência enquanto o resultado depende dela, exibir um aviso que leve ao contraste.
- [x] Levar o rótulo para a faixa de resultados das demais visões (`renderStrip`, em `js/ui/shell.js`).
- [x] Em comparação e árvore, marcar o ramo ou a coluna que só existe pela aplicação.

**Diretriz visual** — O contraste é discreto e consistente. O resultado continua protagonista. O sinal usa o mesmo peso tipográfico das marcas existentes (como `cond`), não tem cor de alerta e não desloca o layout. O painel abre recolhido em toda visita, cabe em poucas linhas e não repete o texto dos fundamentos. Fica visível só quando a divergência foi disparada pelo cenário atual.

Interface entregue em `js/ui/contraste.js`, com ganchos no simulador, na faixa (`renderStrip`), no resumo do cenário, na comparação e na árvore. Resultado que só a letra mostra entra como linha "não se aplica neste cenário". `tests/contraste_ui.py` injeta, só na memória da página, uma divergência de exemplo em Inventário e cobre teclado, 375 px e site compilado com requisições externas bloqueadas. A parte do aceite que depende do piloto fica para C4, quando entrar a primeira divergência aprovada.

**Aceite** — No piloto, o estudante identifica em qualquer visão quando o desfecho depende de jurisprudência, sem que o painel concorra com o resultado. A verificação cobre teclado, 375 px e site compilado com requisições externas bloqueadas.

### C3 · Lei seca com aplicação

- [x] Em `js/ui/core.js`, mostrar em cada artigo da lei seca um quadro recolhido "Como se aplica na prática?", vindo de `L.divergencias`, com a situação, os precedentes e o link para o laboratório que usa a divergência.
- [x] Manter as ligações `interpreta` dos mapas como fonte adicional e eliminar duplicatas.
- [x] Na ficha da norma, listar as divergências em que ela participa, como leitura literal ou como aplicação.

Entregue em `js/ui/contraste.js` (`quadroTexto` e `fichaNorma`), com ganchos em `blocoTexto` e `UI.openNorma`. Sem divergência, a lei seca e a ficha ficam como antes. `tests/contraste_ui.py` cobre o art. 610 com a divergência de exemplo injetada; o aceite com dado real fica para C4.

**Aceite** — Ao abrir o art. 610 do CPC na lei seca de Inventário, o estudante vê que a escritura com testamento decorre do REsp 1.808.767 e da Resolução CNJ 35, com o estado de conferência.

### C4 · Piloto

Inventário e Sucessão legítima, porque concentram as situações mais distintas.

| Módulo | Divergências candidatas |
|---|---|
| civil/inventario.js | Escritura com testamento (`ampliacao`); escritura com incapaz (`controvertida`); prazo da petição de herança do herdeiro preterido (`integracao`) |
| civil/sucessoes.js | Companheiro como cônjuge (`inconstitucional`); afastamento da separação obrigatória do maior de 70 anos (`interpretacao-conforme`) |

- [x] Implementar só as divergências aprovadas em C0, cada uma com o teste das duas leituras. Aprovadas em 12/12/2026: I-1, I-2, S-1 e S-2. Os commits seguem por módulo, porque I-1 e I-2 dividem a regra da via, e S-1 e S-2, o mesmo módulo.
- [x] Abrir o contraste nos dois módulos e verificar texto, situação e retorno ao resultado. Feito em `tests/contraste_ui.py`, que já roda no `npm run verify` com requisições externas bloqueadas.

Notas de implementação: em Inventário, `testOk` e `incOk` passaram a regras próprias (`via-testamento` e `via-incapaz`), porque cada regra se liga a uma só divergência; os valores e a ordem não mudaram. S-1 mostra a leitura do art. 1.790 só em texto, na regra `contraste-1790`, sem recalcular a partilha. A referência de regressão não foi regenerada.

**Aceite** — As cinco divergências, ou as que C0 aprovar, aparecem no resultado e na lei seca, e os percursos existentes não mudam.

### C5 · Expansão e treino

- [ ] Estender, módulo a módulo, a Sucessão em geral, Testamentária e depois as demais áreas, na ordem da A1 do plano de evolução. Feito em Sucessão em geral (G-1) e Testamentária (T-1), por decisão de 12/12/2026; T-2 saiu do contraste. Os levantamentos C0 de [Invalidade](../../contraste/civil-invalidade.md) e [Prescrição Civil](../../contraste/civil-prescricao.md) tiveram o escopo aprovado em 12/12/2026. A v0.2.50 implementa INV-1 (`restricao`) e [INV-2](../../contraste/civil-pauliana.md) (`integracao`). O marco registral vale apenas para a doação imobiliária registrada perante credor terceiro sem evidência de ciência anterior. A [revisão de Inventário](../../contraste/civil-inventario.md) na v0.2.51 atualiza I-1 e I-2, inclui I-3 e I-4 e mantém o Tema 1.200 fora do contraste. A v0.2.52 inclui S-3 e as modulações em S-1 e S-2. A v0.2.54 implementa PCIV-1 (`restricao`) e distingue o prazo residual dos prazos específicos. Curadoria pendente. Em 13/12/2026, C0 identificou [REC-1](../../contraste/pc-recursos.md) e [TUT-1](../../contraste/pc-tutelas.md), aprovados pelo mantenedor em 13/12/2026. A v0.2.57 inclui os dois contrastes, textos do CPC e perguntas pareadas. A C0 de [Concurso de Crimes](../../contraste/penal-concurso.md) e [Erro](../../contraste/penal-erro.md) teve escopo aprovado em 13/12/2026. A v0.2.58 ajusta as fontes e explicações. Erro fica fora da C5. A v0.2.59 inclui CON-1, CON-2 e CON-3, totalizando 17 divergências. O [levantamento de Medidas Cautelares](../../contraste/pp-cautelares.md) propõe CAUT-1 a CAUT-3 sobre revisão periódica, iniciativa de ofício e pedido de cautelares diversas, com escopo aprovado em 14/12/2026. A v0.2.61 separa decretação e manutenção. A v0.2.62 incluiu CAUT-1 a CAUT-3 e levou o índice a 20 divergências.

- [x] Registrar a [decisão do mantenedor no PR #60](https://github.com/junior-aguiar-eng/Lume-Lab/pull/60#issuecomment-7684469355) sobre [CTL-1 a CTL-3](../../contraste/ca-controle.md), [PAD-1, PAD-2 e a reserva de PAD-3](../../contraste/ca-pad.md). Ajustes prévios integrados pelo [#63](https://github.com/junior-aguiar-eng/Lume-Lab/pull/63) na v0.2.66. O [#64](https://github.com/junior-aguiar-eng/Lume-Lab/pull/64) integrou os cinco contrastes na v0.2.67, com testes nas duas leituras e perguntas pareadas. O parecer #90 registra a conferência posterior e a ressalva sobre os votos da ADI 2/DF.
- [x] Registrar a decisão jurídica sobre [PAD-1 e PAD-2](../../contraste/ca-pad.md#curadoria-de-pad-1-e-pad-2) e a explicação aprovada para `q-sit`. Manter PAD-3 adiada.
- [x] Registrar a decisão jurídica sobre a [curadoria de CTL-1 a CTL-3](../../contraste/ca-controle.md#curadoria-de-ctl-1-a-ctl-3), as fichas do STF e a redação de `q-acao`. Implementação integrada pelo [#91](https://github.com/junior-aguiar-eng/Lume-Lab/pull/91).
- [x] Registrar a [decisão do mantenedor no #92](https://github.com/junior-aguiar-eng/Lume-Lab/pull/92) sobre a [curadoria de CAUT-1 a CAUT-3](../../contraste/pp-cautelares.md#curadoria-de-caut-1-a-caut-3), as explicações de iniciativa e pedido e as fichas. Implementação em revisão na branch `fix/prisao-preventiva-curadoria`.
- [x] Nos módulos com recordação ativa, acrescentar perguntas de contraste: "pela letra da lei" e "como se aplica hoje". Usar casos fictícios e distratores plausíveis. Feito nos seis laboratórios com divergência (I-1, I-2, I-3, I-4, S-1, S-2, S-3, G-1, T-1, INV-1, INV-2, PCIV-1), com o botão "Sortear cenário com divergência"; ver [docs/contraste](../../contraste/README.md#recordação-ativa-do-contraste-c5).
- [x] Na página inicial, contar as divergências conferidas junto aos números existentes. Por decisão do mantenedor (12/12/2026), o início mostra o total como recurso da ferramenta, "12 pontos em que lei e aplicação divergem", sem o estado de conferência; a contagem por estado fica nos [levantamentos](../../contraste/README.md).

**Aceite** — Cada módulo com divergência aprovada tem contraste, teste das duas leituras e evidência de revisão jurídica no PR.

## Riscos

| Risco | Mitigação |
|---|---|
| Classificar como divergência uma interpretação que não muda o desfecho | Critério do princípio 3 e decisão registrada em C0 |
| Apresentar leitura literal inválida como opção de estudo | Situação obrigatória e tratamento visual de `inconstitucional` |
| Regressão silenciosa no resultado atual | Leitura padrão comparada com a referência sem regenerá-la |
| Precedente superado ou modulado | Vigência e modulação no registro; a mudança reabre a revisão (governança) |
| Interface carregada | Diretriz visual de C2: sinal discreto, painel recolhido, só com divergência disparada |

## Decisões do mantenedor

Registradas em 12/12/2026.

1. **Escopo.** Aprovado. C0 em paralelo a S1; C1 em diante após S1.
2. **Rótulos.** Perguntas didáticas: "O que a lei diz?" e "Como se aplica na prática?".
3. **Exibição.** Contraste discreto mas consistente, suficientemente esclarecedor, sem tirar o protagonismo da ferramenta. Ver a diretriz visual de C2.
