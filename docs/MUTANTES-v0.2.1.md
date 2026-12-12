# Classificação dos mutantes sobreviventes (v0.2.0 → v0.2.1)

Base: os 35 mutantes que sobreviviam à suíte combinada (casos jurídicos + regressão de referência) na v0.2.0. Comando: `SOBREVIVENTES=1 node js/tests/run.js --mutacao`.

Resultado na v0.2.1: 28 passaram a ser detectados por casos novos; 7 sobrevivem e são equivalentes. Nenhum mutante foi tratado como “deficiência do mecanismo de teste”. Registra-se, porém, uma limitação do mecanismo: ele não altera textos das mensagens (`say.x`) nem as visões, que dependem da revisão editorial e do teste de interface.

| Módulo | Mutante | Classificação | Justificativa | Teste acrescentado | Situação |
|---|---|---|---|---|---|
| calc | art. 115: maior de 70 reduz antes da sentença | Equivalente | `maior70` só é visível a partir da sentença; antes dela o motor usa o padrão `false`, e o mutante não muda nenhum resultado possível. | — | sobrevive (equivalente) |
| calc | art. 110, §1º: pena concreta antes da sentença | Equivalente | `transitoAcusacao` só é visível a partir da sentença; antes dela vale `false`. | — | sobrevive (equivalente) |
| civil.invalidade | termoInicialTxt: coação ↔ incapacidade (2) | Alteração textual pedagogicamente relevante | O texto informa ao aluno o termo inicial do art. 178. | 2 casos v0.2.1 | detectado |
| civil.sucessoes | temDesc: netos > 0 → > 1 | Semanticamente relevante | Um único neto deixaria de herdar. | caso “um único neto” | detectado |
| civil.sucessoes | classe: irmãos > 0 → > 1 | Semanticamente relevante | Um único irmão iria para “outros colaterais”. | caso “um único irmão” | detectado |
| civil.sucessoes | concDesc: pctPart > 0 → > 1 | Semanticamente relevante (fronteira) | 1% de bens particulares já gera concorrência. | caso “1% de particulares” | detectado |
| civil.sucessoes | cabecas (6 mutantes) | Alteração textual pedagogicamente relevante | A mensagem do art. 1.832 mostraria o número errado de cabeças. | 3 casos de contagem | detectado |
| civil.sucessoes | herdNec: ascendentes > 0 → > 1 | Semanticamente relevante | Um só ascendente deixaria de gerar legítima. | caso “um só ascendente” | detectado |
| civil.sucessoes | herdNec: and → or (companheiro) | Semanticamente relevante (escolha do modelo sob controvérsia) | Mudaria a posição do modelo sobre o companheiro como herdeiro necessário. | caso do companheiro | detectado |
| civil.sucessoes | classeTxt: rótulo de colaterais4 | Alteração textual | Rótulo da classe exibido. | caso “outros colaterais” | detectado |
| civil.sucessoes | m-netos: gt → ge | Equivalente | A regra só roda dentro da classe de descendentes; com zero filhos e zero premortos, netos ≥ 0 e netos > 0 coincidem. | — | sobrevive (equivalente) |
| civil.sucessoes | m-netos: 0 → 1 | Lacuna efetiva | Com um só neto a mensagem sumiria. | caso “um único neto” | detectado |
| civil.sucessoes | m-hib: 2 → 1; m-hib1: 2 → 1; m-hib1: 0 → 1 | Lacuna efetiva | Mensagem errada com origem híbrida e um só filho. | caso “híbrida com um filho” | detectado |
| civil.sucessoes | m-hib1: gt → ge | Equivalente | Com zero filhos a origem fica oculta e vale “comuns”, então a condição já é falsa. | — | sobrevive (equivalente) |
| pc.recursos | m-ai: and → or | Equivalente; deficiência de configuração inócua | `and` com um único operando; trocar por `or` não muda nada. | — | sobrevive (equivalente) |
| pc.recursos | m-uteis: gt → ge; 0 → 1 | Equivalente (hipótese justificada) | O prazo nunca é menor que 5 dias úteis no modelo. | — | sobrevive (equivalente) |
| pc.recursos | m-rec: 0 → 1 | Lacuna efetiva | Um único dia de recesso deixaria de ser avisado. | caso “intimação em 19/01” | detectado |
| pc.tutelas | indet: and → or | Semanticamente relevante | Estabilização sem reação apareceria como indeterminada. | caso “sem reação” | detectado |
| penal.concurso | fracCont: denominador 60 → 61/59 (2) | Alteração textual pedagogicamente relevante | A fração exibida ao aluno sairia errada. | caso “fração exibida” | detectado |
| penal.concurso | limite40: 480 → 481 | Lacuna de fronteira | Pena de 480,5 meses deixaria de acionar o art. 75. | caso “40 anos e meio mês” | detectado |
| penal.concurso | minTotal (4 mutantes) | Semanticamente relevante | Erraria a conta da Súm. 723. | 2 casos da Súm. 723 | detectado |
| penal.concurso | sursis: 12 → 13 | Semanticamente relevante | Admitiria a suspensão com mínimo de 12,83 meses. | caso “12,83 impede” | detectado |
