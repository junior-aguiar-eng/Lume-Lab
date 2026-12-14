# Medidas cautelares no processo penal · C0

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
