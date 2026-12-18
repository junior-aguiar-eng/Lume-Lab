# Prisão preventiva · C0 e curadoria da C5

[Laboratório de Processo Penal](../../js/modules/pp/cautelares.js) · `#pp-cautelares` · [base do parecer em e3d35f5](https://github.com/junior-aguiar-eng/Lume-Lab/tree/e3d35f5) · v0.2.72 · 18/12/2026 (UTC).

## Curadoria de CAUT-1 a CAUT-3

**Decisão jurídica de 18/12/2026.** O [escopo aprovado em 14/12](#decisões-do-mantenedor-em-14122026) orientou a implementação integrada pelo [#59](https://github.com/junior-aguiar-eng/Lume-Lab/pull/59). No [parecer #92](https://github.com/junior-aguiar-eng/Lume-Lab/pull/92), o mantenedor `junior-aguiar-eng` aprovou os três recortes e, separadamente, as explicações e as fichas. A [implementação sobre bdb73f3](https://github.com/junior-aguiar-eng/Lume-Lab/pulls?q=is%3Apr+head%3Afix%2Fprisao-preventiva-curadoria) registra as divergências como `validada`. Em CAUT-3, a validação recai sobre a apresentação da controvérsia. Os exemplos são fictícios.

| Decisão aprovada | Premissa decisiva | Recordação · referência → aplicação |
|---|---|---|
| CAUT-1 · `caut-revisao` · manter `interpretacao-conforme` | A preventiva decorre da condenação em apelação, encerrada a cognição plena, sem trânsito. Incide o dever periódico? | `q-fase-lei` sim → `q-fase` não |
| CAUT-2 · `caut-iniciativa` · manter `restricao` | Lei Maria da Penha expressamente aplicável e nenhuma provocação. O juiz pode decretar a preventiva de ofício? | `q-lmp-lei` sim, pelo art. 20 isolado → `q-lmp` não |
| CAUT-3 · `caut-pedido` · manter `controvertida` | Em audiência de custódia, o MP pede liberdade com cautelares do art. 319. Isso basta para o juiz examinar a preventiva? | `q-pedido-lei` não, na leitura estrita → `q-pedido` sim, na corrente ampla selecionada |
| Explicações | Corrigir a contradição de `m-prov` e atribuir as correntes aos julgados examinados. | Preservar os gabaritos das nove perguntas |
| Fichas | Conferir cinco sínteses pendentes e completar a referência ao art. 282, § 2º. | Decisão distinta da validação dos contrastes |

### CAUT-1 · O que muda no 91º dia

Em **Manutenção**, marque 91 dias desde a última decisão. Com a apelação ainda pendente ou a ação originária por prerrogativa de foro em curso, as duas leituras indicam atraso. No 89º dia, a revisão está no prazo. No 90º, vence naquele dia. Se a prisão decorrer da condenação em apelação nas condições da tabela, apenas a leitura isolada do [art. 316, parágrafo único, do CPP](https://legis.senado.leg.br/norma/528776/publicacao/34620736) aponta atraso no 91º dia. O resultado aplicado para a revisão é “Inaplicável”.

**Pendência documental da C0 resolvida quanto ao dispositivo.** Comparei as decisões e ementas da [ADI 6.581, DOU de 13/05/2022](https://legis.senado.leg.br/norma/35565743/publicacao/35853811), e da [ADI 6.582, DOU de 22/09/2022](https://legis.senado.leg.br/norma/35565818/publicacao/36361196), nas republicações oficiais. O Plenário do STF julgou ambas em 08/03/2022, rel. Edson Fachin, redator para o acórdão Alexandre de Moraes. Os três comandos coincidem. A comparação não abrange todos os votos.

A interpretação conforme em controle concentrado delimita o dever periódico. O simples envio dos autos ao tribunal não encerra a cognição. Onde o dever incide, a revisão fundamentada é de ofício. Vencido o prazo sem revisão, deve-se instar o juízo competente a reexaminar a legalidade e a atualidade dos fundamentos. O atraso não produz soltura automática nem presume a legalidade da prisão. Por isso, `q-rev` mantém “Não”. Onde o dever periódico cessa, permanece o controle do título cautelar. A simulação não autoriza execução antecipada.

### CAUT-2 · Ausência de provocação

Selecione **Decretação inicial**, iniciativa do próprio juiz e aplicação da Lei Maria da Penha. Com os demais campos no padrão, o [art. 20 da Lei 11.340/2006](https://www2.camara.leg.br/legin/fed/lei/2006/lei-11340-7-agosto-2006-545133-normaatualizada-pl.html), lido isoladamente, admite a iniciativa. O resultado aplicado é “Não cabível”. Os [arts. 282, § 2º, e 311 do CPP](https://legis.senado.leg.br/norma/528776/publicacao/34620736) exigem provocação. A [Súmula 676 do STJ](https://processo.stj.jus.br/jurisprudencia/externo/informativo/?livre=%40CNOT%3D021208), aprovada pela Terceira Seção em 11/12/2024, abrange a decretação e a conversão do flagrante. O marco legislativo é 23/01/2020, quando entrou em vigor a Lei 13.964/2019.

O [RHC 145.225/RO](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202100978596&dt_publicacao=22/03/2022), 6ª Turma, rel. Rogerio Schietti Cruz, julgado por maioria em 15/02/2022, afasta a iniciativa autônoma mesmo sob a lei especial (item 2). **A Turma manteve a prisão** porque o MP havia solicitado outras cautelares e a maioria entendeu suficiente essa provocação (itens 1 e 3 a 5). O caso concreto se aproxima de CAUT-3. Afastar a iniciativa autônoma não equivale a declarar o art. 20 inconstitucional.

Marcar apenas violência doméstica para garantir medida protetiva (art. 313, III) não seleciona a lei especial. O inciso alcança outros grupos. A concessão da proteção tem disciplina própria. No exercício de Lia, o envio do flagrante não supre a iniciativa, mas a representação policial expressa permite examinar a preventiva mesmo com o silêncio do promotor. Preservar `q-ofi` com “Não”.

### CAUT-3 · A extensão do pedido

Selecione **Custódia · MP pede apenas cautelares do art. 319**. Não há representação policial, outro pedido ou manifestação posterior. A leitura estrita é a referência didática. O art. 311 não resolve expressamente se uma medida mais grave pode substituir a solicitada. A [Terceira Seção no RHC 131.263/GO](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202001850303&dt_publicacao=15/04/2021) vedou a conversão de ofício. A Súmula 676 também veda essa iniciativa. A controvérsia reside em qual manifestação a afasta.

| Inteiro teor consultado no STJ | Razão decisiva e alcance |
|---|---|
| [AgRg no HC 1.093.285/SP](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202601676205&dt_publicacao=09/10/2026), 5ª Turma, rel. Messod Azulay Neto, 24/09/2026, itens 6 a 11 | Em violência doméstica contra a mulher, a conversão ultrapassou o pedido. A Turma preservou o relaxamento, as cautelares alternativas e a possibilidade de nova decretação regular. O item 11 invoca a orientação da Terceira Seção em apoio à leitura estrita. |
| [AgRg no HC 1.095.343/MG](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202601805246&dt_publicacao=09/09/2026), 5ª Turma, mesmo relator, 02/09/2026, itens 4 e 5 | Em investigação sobre arma de fogo, exigir pedido específico protege a separação entre acusar e julgar. A solução estrita também aparece fora da violência doméstica. |
| [AgRg no HC 1.116.419/DF](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202603090001&dt_publicacao=21/09/2026), 6ª Turma, rel. Nilsoni de Freitas, 16/09/2026, itens 5 a 9 | Em violência doméstica contra a mulher, a iniciativa do MP permitiu ao juiz escolher a medida. A manutenção da preventiva também dependeu do risco concreto à vítima e da insuficiência das alternativas. |

Os três julgamentos foram unânimes. São decisões de Turma em casos concretos. A leitura estrita encontra apoio relevante na fundamentação do acórdão paulista. O acórdão do DF enfrenta diretamente o mesmo tipo de pedido e admite a solução ampla. A sequência das publicações não demonstra superação. Não identifiquei modulação expressa nos dispositivos examinados nem uniformização específica na pesquisa delimitada abaixo.

Com os demais requisitos presentes, a corrente ampla permite a prisão em tese. **Marque agora que as alternativas bastam.** Ambas as leituras rejeitam a preventiva. Na estrita falta pedido específico. Na ampla falha a subsidiariedade (art. 282, § 6º). O contraste aparece só em `motivo`. A pergunta sobre a provocação continua admitindo respostas diferentes. Ao voltar à corrente estrita, desaparece o contraste. O modelo não cumula CAUT-2 e CAUT-3 e ignora a iniciativa inicial na manutenção.

### Decisões separadas sobre explicações e fichas

**Explicações.** Antes da correção, em `m-prov`, o resultado aplicado rejeitava a preventiva de ofício, mas a mensagem dizia “Aqui o requerimento ou a representação pede expressamente a prisão preventiva.” Reproduzi a contradição no site compilado a 375 e 1.280 px. Ela ocorria também sem a lei especial. O mantenedor aprovou a seguinte redação.

> Neste cenário, nenhum legitimado pediu medida cautelar e a autoridade policial não apresentou representação. Desde a Lei 13.964/2019, o juiz não pode decretar a preventiva nem converter o flagrante em preventiva por iniciativa própria.

Em `corrente`, `m-pedido`, na explicação do contraste e no par `q-pedido`, vincular cada leitura ao precedente que a ilustra. Usar “Leitura estrita · 5ª Turma, AgRg no HC 1.093.285/SP” e “Leitura ampla · 6ª Turma, AgRg no HC 1.116.419/DF”. Conservar a explicação de que o pedido só abre o exame na segunda leitura. Evitar atribuir às Turmas posição permanente. Em `q-dec`, manter o gabarito de cabimento em tese. Na manutenção, o resultado não obriga a conservar a prisão.

**Fichas.** O [índice de fontes](../README.md#localizar-usos-de-uma-fonte) aponta dez fichas nos contrastes, todas em `pp.cautelares`, sem etapas de casos integrados. As seis fichas atualizadas registram a consulta de 18/12/2026.

- Passaram de `pendente` a `conferida` a síntese de `lmp20` e as de `stj-rhc145225`, `stj-hc1093285`, `stj-hc1095343` e `stj-hc1116419`. O RHC distingue o item 2 dos itens 3 a 5. Nos agravos, a síntese identifica a corrente e a ausência de outro pedido de prisão no cenário didático.
- Em `cpp282`, a referência aos §§ 4º e 6º passou a incluir o § 2º, já presente na lei seca. A síntese explica a iniciativa das partes e, na investigação, o requerimento do MP ou a representação policial. Preserva a subsidiariedade e o dever de justificar a insuficiência das alternativas.
- Manter `cpp282`, `cpp311`, `cpp316`, `stj-sum676` e `stf-adi6581` como `conferida`. Preservar o identificador da ADI 6.581 usado na linha do tempo. A ADI 6.582 corrobora o dispositivo e fica documentada aqui.

### Verificação e limites

Em 18/12/2026, comparei os dispositivos legais, o enunciado oficial e os fundamentos pertinentes nos inteiros teores do STJ vinculados acima. O [catálogo da Terceira Seção](https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-terceira-secao) ainda terminava no arquivo de novembro de 2026, já incluído na [busca da C0](#verificação-no-motor-e-pendências-separadas). A busca complementar nos portais oficiais e nos espelhos de novembro da [5ª](https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-quinta-turma) e da [6ª Turma](https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-sexta-turma) não cobre todas as publicações de dezembro. Reexaminar CAUT-3 se houver pronunciamento uniformizador sobre esse pedido. Permanecem fora da decisão o saneamento posterior, a imputação culposa com condenação anterior dolosa e a ampliação do art. 313 no simulador.

**Reprodução técnica.** Em `L.enumerate(mod, 900000)`, executei `L.engine.run` em modo estrito com a leitura padrão e com `leitura: 'lei'`. Comparei o cabimento, o prazo, os campos divergentes de `L.contraste` e os gabaritos aplicáveis das nove perguntas. A grade usa penas de 2, 4 e 8 anos e intervalos de 89, 90 e 91 dias. As 884.736 combinações incluem campos ocultos e não representam casos jurídicos distintos.

| Contraste | Combinações | Campos que mudaram |
|---|---:|---|
| CAUT-1 | 147.456 | Apenas `rev` |
| CAUT-2 | 55.296 | 2.322 com `decisao` e `motivo`, 52.974 só com `motivo` |
| CAUT-3 | 55.296 | 2.322 com `decisao` e `motivo`, 52.974 só com `motivo` |
| Nenhum | 626.688 | Nenhum |

Não houve sobreposição de contrastes. A comparação com a base `bdb73f3` nas mesmas entradas preservou os resultados das duas leituras e os nove gabaritos. Os testes da implementação verificam a mensagem de ausência de provocação com e sem lei especial e sua ausência em pedido de alternativas, representação e manutenção. A recordação de CAUT-3 relaciona cada resposta ao respectivo acórdão. O [registro da decisão no #92](https://github.com/junior-aguiar-eng/Lume-Lab/pull/92) segue a [governança](../governanca.md#curadoria-jurídica).

## Levantamento original da C0

Levantamento de 13/12/2026 sobre [Prisão preventiva](../../js/modules/pp/cautelares.js) (`pp.cautelares`), main `06d36c7`, v0.2.59. **Escopo dos três contrastes aprovado em 14/12/2026.** O STF delimitou a incidência da revisão periódica. O STJ afastou a decretação de ofício na Lei Maria da Penha e há divergência sobre o pedido de cautelares mais brandas. Cada contraste exige uma distinção factual ausente dos controles atuais. As observações sobre o motor abaixo descrevem a versão pesquisada.

## CAUT-1 · Até quando se exige a revisão de 90 dias?

**Classificação `interpretacao-conforme` · escopo aprovado.** Contrastar somente a incidência do dever periódico, sem concluir pela liberdade ou pela legalidade da custódia. O [CPP, art. 316, parágrafo único](https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-3689-3-outubro-1941-322206-normaatualizada-pe.html), exige que o órgão emissor revise de ofício, em decisão fundamentada, a necessidade de manutenção da preventiva a cada 90 dias, “sob pena de tornar a prisão ilegal”. O dispositivo não enuncia o limite de fase fixado pelo STF.

O [dispositivo final da ADI 6.581, republicado integralmente no DOU de 13/05/2022](https://legis.senado.leg.br/norma/35565743/publicacao/35853811), registra a interpretação conforme dada pelo Plenário em 08/03/2022, rel. Min. Edson Fachin, redator para o acórdão Min. Alexandre de Moraes. Três pontos importam para a simulação.

1. A inobservância do prazo não revoga automaticamente a preventiva. O juízo competente deve ser instado a reavaliar a legalidade e a atualidade dos fundamentos. Permanece o dever de revisão de ofício. A defesa não precisa formular pedido para que esse dever exista.
2. A obrigação periódica alcança o fim da cognição plena pelo tribunal de segundo grau. O STF excluiu as prisões cautelares decorrentes de condenação de segunda instância ainda sem trânsito em julgado. A mera chegada do processo ao tribunal não basta.
3. A revisão também se aplica nos processos com prerrogativa de foro. Não equiparar julgamento originário por tribunal a julgamento de apelação.

**Caso fictício.** Em 2026, um tribunal condena Ana ao julgar uma apelação, encerra a cognição plena e, diante de requerimento específico e fundamentos cautelares concretos, decreta a preventiva. A condenação ainda não transitou em julgado. Passaram 100 dias desde a decisão, sem reavaliação. A prisão tem título cautelar próprio. Não se presume execução antecipada da pena.

| Mesmos fatos | Resultado sobre a revisão periódica |
|---|---|
| Leitura isolada do art. 316, parágrafo único, sem o limite de fase | Revisão em atraso. A leitura ampla alcançaria também essa prisão. |
| Interpretação conforme do STF | Revisão nonagesimal inaplicável a esse título. A legalidade e a necessidade da prisão continuam sujeitas a controle. |
| Motor atual com `diasSemRevisao=100` e demais entradas padrão | “Cabível” e “Em atraso”. Não há como indicar a fase nem a origem do título. |

**Controle negativo.** Se Ana ainda estiver na instrução em primeira instância sob preventiva há 100 dias, as duas leituras exigem revisão e apontam atraso. O texto legal fala em ilegalidade, sem determinar expressamente revogação automática. Não criar uma resposta literal de soltura automática para produzir contraste em `q-rev`. Também não transformar a inexistência de revogação automática em presunção de legalidade.

**Vigência e modulação.** A regra foi introduzida pela Lei 13.964/2019, em vigor desde 23/01/2020. O [registro do Senado](https://legis.senado.leg.br/norma/35565743) indica publicação original em 16/03/2022 e republicação em 13/05/2022. Não identifiquei modulação temporal expressa no dispositivo consultado. Não usar as datas de publicação como marcos automáticos. O [AgRg no RHC 234.886/MG](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202601120400&dt_publicacao=11/09/2026) cita conjuntamente as ADIs 6.581 e 6.582 sobre a ausência de revogação automática. A consulta direta à [ADI 6.582](https://portal.stf.jus.br/processos/detalhe.asp?incidente=6027729) retornou HTTP 403. A fonte primária usada para delimitar a fase foi a decisão final da ADI 6.581, não as propostas de voto de 2021 referidas na ficha `stf-adi6581`.

## CAUT-2 · Iniciativa do juiz na Lei Maria da Penha

**Classificação `restricao` · escopo aprovado.** O [art. 20 da Lei 11.340/2006](https://www2.camara.leg.br/legin/fed/lei/2006/lei-11340-7-agosto-2006-545133-normaatualizada-pl.html) ainda traz “de ofício”. No [RHC 145.225/RO](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202100978596&dt_publicacao=22/03/2022), Sexta Turma, rel. Min. Rogerio Schietti Cruz, j. 15/02/2022, **item 2**, o STJ afastou a iniciativa judicial autônoma mesmo nesse âmbito, à luz do sistema acusatório posterior. No caso concreto havia pedido de outras cautelares, circunstância decisiva para o resultado de manutenção da prisão. Por isso, o item 2 deve ser lido com os itens 3 a 5 e com a Súmula 676. Não atribuir ao acórdão o relaxamento da prisão nem uma declaração de inconstitucionalidade do art. 20.

**Caso fictício.** Na instrução de processo por violência doméstica e familiar contra uma mulher, a preventiva é necessária para garantir medida protetiva de urgência. Há risco atual demonstrado, fundamentação concreta e insuficiência de alternativas. Ninguém pediu cautelar nem houve representação policial.

| Leitura | A iniciativa do juiz, por si, permite decretar a preventiva? |
|---|---|
| Texto isolado do art. 20, com a legenda “leitura isolada, afastada pelo STJ” | Sim, nesse aspecto formal. Não é orientação para decidir o caso. |
| Arts. 3º-A, 282 e 311 do CPP após a Lei 13.964/2019 e orientação do STJ | Não. O contexto não dispensa provocação. |

**Limites.** A posição aplicada vale para o regime vigente desde 23/01/2020. Não identifiquei modulação expressa. O art. 313, III, do CPP também contempla outros grupos. Não inferir incidência da Lei Maria da Penha apenas de `violDomestica=true`. É preciso identificar o âmbito da lei especial. Não confundir decretação de preventiva com concessão de medida protetiva. Se o revisor considerar que a questão se esgota na sucessão de leis, reservar o ponto à [linha do tempo normativa](../linhas/README.md#prisão-preventiva--ppcautelares--prioridade-5) e preservar a explicação no módulo.

## CAUT-3 · Pedido limitado a medidas diversas da prisão

**Classificação `controvertida` · escopo aprovado.** A questão é a suficiência da provocação. O [RHC 131.263/GO](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202001850303&dt_publicacao=15/04/2021), Terceira Seção, j. 24/02/2021, exige provocação prévia e formal e dá peso à leitura estrita. A Súmula 676 veda a atuação de ofício, mas sua própria ficha relaciona julgados que divergem sobre o que conta como iniciativa judicial. Dois acórdãos unânimes de setembro de 2026, ambos em violência doméstica contra a mulher e posteriores à súmula, permitem isolar o ponto.

**Caso fictício.** Na audiência de custódia, o MP pede liberdade provisória com cautelares do art. 319. Não há outro pedido nem representação policial. O juiz vê perigo atual e considera insuficientes as alternativas. Admitem-se preenchidos os demais requisitos. Não houve nova manifestação depois da decisão.

| Leitura do mesmo pedido | Resultado no requisito de provocação |
|---|---|
| Art. 311 lido estritamente como requerimento de preventiva. [AgRg no HC 1.093.285/SP](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202601676205&dt_publicacao=09/10/2026), Quinta Turma, rel. Min. Messod Azulay Neto, j. 24/09/2026, DJEN 09/10/2026, itens 6 a 10 | Não satisfeito. A decisão excede o pedido. Não cabe converter nessas condições. |
| Provocação da jurisdição cautelar. [AgRg no HC 1.116.419/DF](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202603090001&dt_publicacao=21/09/2026), Sexta Turma, rel. Min. Nilsoni de Freitas, j. 16/09/2026, DJEN 21/09/2026, itens 5 e 6 | Satisfeito. A escolha fundamentada pode recair na preventiva, sem imposição automática. |

**Limites.** Os dois julgados aplicam o regime posterior à Lei 13.964/2019. Não identifiquei modulação específica. A cronologia dos acórdãos de Turmas diferentes não demonstra superação. A amostra não autoriza tratar as posições como equivalentes em força ou afirmar uniformização. Explicitar a leitura estrita de referência e permitir escolher a corrente. Exibir contraste só se mudar o resultado. O pedido de alternativas precisa de opção própria. Não classificar como silêncio, pedido expresso de prisão ou prova de suficiência das alternativas. Não disparar CAUT-2 e CAUT-3 juntos. Excluir pedido de liberdade sem cautelares, ratificação posterior e manutenção de prisão já decretada.

## Inventário das regras e limites do contraste

| Regra, visão ou pergunta | A letra conduz ao mesmo resultado? |
|---|---|
| `provOk`, `m-prov` (juris), nós `n1` e `x1`, `q-ofi`, audiência de Lia | Sim. Lidos em conjunto, os arts. 282, §§ 2º e 4º, 310, II, e 311 exigem provocação para decretar ou converter. A Súmula 676 do STJ confirma a vedação. Usar apenas o art. 310, II, criaria uma autorização de ofício que o sistema não dá. |
| `contempOk`, `m-cont` (controvérsia), nó `n4` | Sim. Arts. 312, § 2º, e 315, § 1º. A atualidade dos motivos exige valoração dos fatos. Não há prazo numérico a comparar. Os 90 dias de revisão não medem a contemporaneidade. |
| `revisaoVencida`, `m-rev` (lei e juris), `rev`, `q-rev` | O atraso e a revogação são perguntas distintas. A diferença calculável proposta em CAUT-1 está no alcance do dever. A pergunta de recordação atual sobre revogação conserva a resposta “não”. |
| `fumus`, `temPeric`, `fundOk`, `m-fumus`, `m-per`, `m-fund` | Arts. 312 e 315. O modelo recebe a prova, os indícios e a valoração do perigo como premissas. A gravidade abstrata não substitui fatos concretos. Sem diferença autônoma identificada. |
| `admissivel`, `soDuvida`, `m-adm`, `m-duvida` | Art. 313, I a III e § 1º. Quatro anos exatos não satisfazem o inciso I. Se só houver dúvida de identidade, a identificação impõe liberdade imediata, salvo outra hipótese que recomende a manutenção. As omissões abaixo são limites de cobertura legislativa. |
| `bloqueio`, `cabe`, `m-sub`, `m-ok`, `q-dec`, caso das alternativas | Arts. 282, § 6º, 310, II, 312, 313, 315 e 319. A insuficiência das alternativas requer justificação individualizada. O primeiro impedimento exibido organiza a explicação. A superação das condições simuladas não obriga a decretar prisão. |

Não há regra de exceção fundada em ato infralegal no módulo. A revisão cobre os cenários atuais de prisão preventiva, sem estender as conclusões a todas as cautelares pessoais.

## Provocação e contemporaneidade

A [Súmula 676 do STJ](https://scon.stj.jus.br/SCON/sumstj/doc.jsp?livre=%22676%22.num.&b=SUMU&p=false&l=10&i=1&operador=AND), Terceira Seção, j. 11/12/2024, DJe 17/12/2024, interpreta a disciplina da Lei 13.964/2019. A exigência não nasceu com a publicação da súmula. Nos precedentes examinados não identifiquei modulação específica.

- **Pedido de medida mais branda.** No [AgRg no HC 1.095.343/MG](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202601805246&dt_publicacao=09/09/2026), Quinta Turma, itens 4 e 5, o pedido do MP limitado a cautelares diversas não supriu a falta de pedido de prisão. Essa é a linha estrita de CAUT-3. A opção atual `requerimento` deve explicitar que se pede a preventiva. A representação expressa da autoridade policial no caso de Lia é fundamento independente.
- **Manifestação posterior.** No [AgRg no RHC 225.939/GO](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202504127613&dt_publicacao=08/09/2026), Sexta Turma, itens 2 e 3, houve pedido posterior efetivo de manutenção e novo exame judicial da necessidade da custódia. A Turma distinguiu a Súmula 676 e reconheceu saneamento. Não presumir convalidação pelo silêncio ou pelo mero transcurso do tempo. O caso exige uma segunda decisão, ausente da simulação inicial. Reservar eventual contraste para levantamento próprio.
- **Atualidade.** O [AgRg no HC 1.099.011/RJ](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202601980101&dt_publicacao=28/09/2026), Quinta Turma, item 7, relaciona contemporaneidade à persistência dos motivos. Recomendo substituir em `m-cont` a indicação genérica de controvérsia pela distinção entre data do fato e perigo atual. Não encontrei nesse recorte duas escalas temporais rivais.

## Verificação no motor e pendências separadas

Em `#pp-cautelares`, mantendo os demais campos no padrão, reproduzi os resultados abaixo. A grade de sondagem de `L.enumerate` gerou 27.648 estados. Em 258 houve atraso. Não houve diferença entre leituras no código atual, que ainda não declara contrastes. Essa constatação técnica não valida as regras jurídicas.

| Alteração | Saída observada |
|---|---|
| `provocacao=deOficio` e depois `representacao` | “Não cabível” por provocação ilegítima e depois “Cabível”. |
| `contemporaneo=false` | “Não cabível” por perigo não contemporâneo. |
| `diasSemRevisao=90` e depois `91` | “Em dia” e depois “Em atraso”. No 90º dia, explicitar que o prazo vence nesse dia. |
| `diasSemRevisao=100` e `medidasSuficientes=true` | “Não cabível” e revisão oculta. Se já houver prisão, a suficiência superveniente das alternativas exige reexame. |
| `doloso=false` e `condenadoDoloso=true` | “Cabível” pelo inciso II. A entrada negativa para dolo não esclarece o tipo da imputação atual. Aprofundar a hipótese de delito culposo antes de validar ou alterar a combinação. |

**Antes da C5.** Separar exame inicial e prisão já decretada. Hoje `revisaoVencida` depende de `cabe`. Isso faz o simulador mostrar “Em dia” mesmo em uma consulta inicial e ocultar a revisão quando falha um requisito atual. Para o segundo exame, distinguir a fase, o título e o tempo desde a decretação ou a última revisão. Não inferir a fase pelos dias nem tratar “Cabível” como ordem de manutenção. Para a primeira implementação, excluir do contraste situações de fase ou título incertos.

**Cobertura legal.** O CPP compilado incorpora as alterações da Lei 15.272/2025 nos arts. 310 e 312 e da Lei 15.358/2026 no art. 310. Os incisos V e VI do art. 313, incluídos pelas Leis 15.358/2026 e 15.487/2026, permanecem fora do simulador. O § 1º também prevê falta de elementos suficientes à identificação. O § 2º impede antecipação de pena e decretação como efeito imediato da investigação ou da denúncia. Registrar esses limites sem classificar lacunas de implementação como divergências jurisprudenciais.

**Pesquisa em 13/12/2026.** Além do CPP, da decisão publicada e da súmula anotada, consultei os espelhos de outubro e novembro de 2026 da [Terceira Seção](https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-terceira-secao), [Quinta](https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-quinta-turma) e [Sexta Turmas](https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-sexta-turma) do STJ. A triagem dos seis arquivos reuniu 17.173 registros distintos por ID. Os meses identificam os arquivos, não necessariamente as datas dos julgamentos. Conferi os inteiros teores dos julgados citados acima. Para verificar eventual uniformização, ampliei a busca nas ementas da Terceira Seção aos 23 arquivos mensais de janeiro de 2025 a novembro de 2026 (1.399 IDs no conjunto). Pesquisei prisão preventiva em associação com pedido específico, provocação, medidas mais brandas, Súmula 676 e RHC 145.225. Não localizei decisão que resolvesse expressamente CAUT-3 nessa busca. A pesquisa não cobre todas as publicações de dezembro.

## Decisões do mantenedor em 14/12/2026

1. CAUT-1 aprovada como `interpretacao-conforme` limitada à incidência da revisão. Sem revogação automática ou presunção de legalidade.
2. CAUT-2 aprovada como `restricao` exclusivamente com Lei Maria da Penha expressa. Identificar a leitura isolada afastada pelo STJ e distinguir medidas protetivas.
3. CAUT-3 aprovada como `controvertida` na audiência de custódia descrita. Referência estrita e escolha de corrente. Mostrar apenas diferença de resultado, sem cumular com CAUT-2.
4. PR prévio autorizado. A v0.2.61 agrupa fase e título em uma seleção de pares conhecidos para impedir combinações incoerentes. Estudos anteriores abrem no exame inicial, sem inferência pelos dias. Preservar foro originário e o recorte do art. 313.
5. Aprovados os ajustes de fontes, provocação, contemporaneidade e revisão. Saneamento posterior e imputação culposa com condenação anterior por crime doloso exigem estudos próprios. A aprovação do escopo não substitui a conferência das fichas e da implementação.
