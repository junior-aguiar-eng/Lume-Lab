# LUME Lab · Plano das linhas do tempo normativas

**Objetivo** — Para cada pergunta jurídica que um laboratório já resolve, o estudante escolhe uma data e vê a regra que valia naquele momento, de onde ela vinha (lei, jurisprudência firmada, orientação superada, divergência) e por que aquela data é a que importa.

**Situação** — Frente proposta pelo mantenedor em 13/12/2026, a partir do piloto avulso *Linha do tempo normativa* (sucessão do cônjuge e do companheiro, 2002 a 2026). Plano de quatro etapas aprovado em 13/12/2026. L0 produz o [levantamento](../../linhas/README.md) (PR #53). L1 na v0.2.60, com Sucessão legítima, com o escopo e as decisões Q-1 a Q-4 aprovados pelo mantenedor em 13/12/2026. L2 em andamento: Inventário (v0.2.63), Prescrição civil (v0.2.64), Recursos com Tutelas (v0.2.65) Prisão preventiva (v0.2.68) e Prescrição penal (v0.2.72).

**Referências** — [Plano do contraste](2026-12-12-contraste-lei-jurisprudencia.md) · [Governança](../../governanca.md) · [Contratos](../../DSL.md) · [Decisões](../../DECISOES.md)

## Tese do produto

Materiais de concurso apresentam a evolução normativa como lista de leis alteradoras ou como nota de rodapé ("superado pelo Tema X"). O que a prova cobra e o que a prática exige é outra coisa: **qual regra se aplica a este caso, dadas as suas datas**. A banca troca o ano do casamento, da abertura ou da decisão e a resposta muda.

O diferencial do LUME é ligar a linha do tempo ao caso. A data relevante não é sempre a mesma: o regime de bens se fixa na celebração, a vocação hereditária na abertura, a lei penal mais gravosa no fato, o recurso na publicação da decisão, a orientação jurisprudencial no julgamento, salvo modulação. A linha declara esse marco para cada pergunta e, nos laboratórios, recebe as datas do próprio cenário.

## Princípios

1. **Marco de leitura explícito.** Cada pergunta declara um marco de uma lista fechada: `fato`, `celebracao`, `abertura`, `ato` (publicação ou prolação da decisão impugnada, prática do ato processual), `julgamento`. Modulação acrescenta um segundo marco, nunca uma nota solta.
2. **Uma fonte, um registro.** Eventos citam ids de `js/data/normas.js` e herdam o estado de conferência (`pendente`, `conferida`, `validada`). A linha não declara conferência própria. Fonte nova entra primeiro em `normas.js`.
3. **Superação e modulação são curadoria.** Nenhuma base pública marca a superação de um precedente. Cada ligação `supera` ou `modula` tem fonte e entra como `pendente` até a revisão humana, como no contraste.
4. **Vigência calculada, não presumida.** Data de vigência segue a cláusula da lei e a LC 95/1998, art. 8º, § 1º. A data de assinatura não substitui a de publicação. O levantamento registra as duas quando divergem.
5. **Recorte honesto.** Fora do recorte é um estado visível (`fora`), não um vazio. A linha não sugere que antes do primeiro marco não havia regra.
6. **Separação de camadas.** Dados em `js/data`, validação em `js/domain`, componente em `js/ui`. Testar no site compilado com requisições externas bloqueadas.

## Modelo

```js
// js/data/linhas.js (proposta para L1)
linha('suc-comp', {
  modulo: 'civil/sucessoes',            // laboratório que hospeda a linha
  pergunta: 'Companheiro: qual regime sucessório?',
  marco: 'abertura',                    // fato | celebracao | abertura | ato | julgamento
  modulacao: { marco: 'partilha', normas: ['stf-t809'] },   // segundo marco, quando houver
  contraste: ['S-1'],                   // divergências da C5 ligadas à pergunta
  faixas: [
    { de: '2003-01-11', ate: '2017-05-09', k: 'lei',   rot: 'Art. 1.790: regime próprio', normas: ['cc1790'] },
    { de: '2017-05-10', ate: null,         k: 'juris', rot: 'Art. 1.829, como o cônjuge',  normas: ['stf-t809', 'stf-t498'] }
  ]
});
```

Estados das faixas: `lei`, `adm` (norma administrativa, incluída na L2 para as resoluções do CNJ), `juris` (firmada), `sup` (orientação depois superada), `controv` (divergência sem posição dominante), `fora`. Linhas de `tipo: 'intervalo'` (L2, Prescrição civil) não têm faixas: declaram `marco` (início do prazo), `fim` (marco que encerra a contagem) e `intervalo` (período com fontes), desenhado sobre o curso do prazo. `ate: null` significa vigente até hoje; a data de hoje vem do relógio do aplicativo, não do arquivo.

Regras de validação (L1, testadas):

- faixas da mesma pergunta contíguas, sem lacuna nem sobreposição;
- toda faixa fora de `fora` cita ao menos um id existente em `normas.js`;
- marco pertence à lista fechada; modulação exige segundo marco e fonte;
- id de contraste citado existe na C5;
- datas ISO válidas e posteriores à vigência da fonte citada.

## Etapas

### L0 · Levantamento (documentação)

Analisar o piloto, corrigir seus marcos e inventariar, por laboratório, as perguntas que mudam com o tempo, com faixas, fontes e lacunas de conferência. Propor o que fica fora e por quê.

**Aceite** — O mantenedor aprova o escopo de cada linha no [levantamento](../../linhas/README.md) e decide as questões abertas. Nenhum código.

### L1 · Motor, componente e primeira linha

`js/data/linhas.js`, validação em `js/domain/linhas.js`, componente `linha-normativa` em `js/ui` (distinto de `js/ui/timeline.js`, que desenha prazos do caso). Primeira linha: Sucessão legítima, com o piloto corrigido, entrando como `pendente`. Teclado, 375 px, modo escuro, movimento reduzido e site compilado.

**Aceite** — Testes de validação e de interface; referência de regressão inalterada; `npm run verify` aprovado.

### L2 · Expansão por área

Um PR por laboratório, na ordem aprovada em L0. Cada PR traz as fontes novas em `normas.js`, os casos de teste por faixa e a evidência de revisão.

**Aceite** — Para cada linha, um teste por faixa e um por marco de modulação; nenhuma faixa sem fonte.

### L3 · Ligação com o estudo

A data do cenário posiciona a linha (o marco declarado lê a variável correspondente do laboratório). Divergências do contraste apontam para a faixa. A recordação ativa ganha perguntas "que regra valia em tal data?", com alternativas tiradas das faixas vizinhas.

**Aceite** — Mudar a data no laboratório move a linha e o resultado juntos; rotas, IDs e progresso preservados.

## Riscos

- **Marco errado ensina errado.** É o defeito mais grave possível nesta frente, e o piloto já tinha um (art. 1.641, II lido na abertura). Cada linha passa por revisão do marco antes da implementação.
- **Datas de vigência.** Vários portais oficiais (STF, CNJ) não responderam ao acesso automatizado nesta rodada. Onde a data não foi conferida no texto oficial, o levantamento diz isso.
- **Excesso de linhas.** Pergunta sem mudança relevante no tempo não ganha linha. O critério é: a data muda a resposta de uma pergunta que o laboratório já faz.
