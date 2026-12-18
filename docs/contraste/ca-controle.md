# Controle de constitucionalidade · C0 e curadoria da C5

[Laboratório ca.controle](../../js/modules/ca/controle.js) · base do levantamento original `da92236` · v0.2.63 · 13/12/2026 em Fortaleza (14/12 UTC).

**Escopo aprovado em 13/12/2026 (Fortaleza)** pela [decisão do mantenedor no PR #60](https://github.com/junior-aguiar-eng/Lume-Lab/pull/60#issuecomment-7684469355). Os três contrastes preservam os limites abaixo. O mantenedor validou as três sínteses em 18/12/2026. Os casos são fictícios. Nenhuma das leituras isoladas serve como orientação para propor a ação.

## Curadoria de CTL-1 a CTL-3

**Parecer do [#90](https://github.com/junior-aguiar-eng/Lume-Lab/pull/90) · 18/12/2026 (UTC)** · [main em cbb40a8](https://github.com/junior-aguiar-eng/Lume-Lab/tree/cbb40a8) · v0.2.72. O [#60](https://github.com/junior-aguiar-eng/Lume-Lab/pull/60#issuecomment-7684469355) aprovou o escopo, o [#63](https://github.com/junior-aguiar-eng/Lume-Lab/pull/63) ajustou as premissas e o [#64](https://github.com/junior-aguiar-eng/Lume-Lab/pull/64) integrou os contrastes. Este parecer compara as sínteses e os gabaritos atuais de `#ca-controle` com as fontes.

**Decisão jurídica de 18/12/2026.** O mantenedor `junior-aguiar-eng` validou os três contrastes, a atualização das fichas e, em separado, o ajuste de `q-acao`. O [PR de `fix/controle-curadoria` para a main](https://github.com/junior-aguiar-eng/Lume-Lab/pulls?q=is%3Apr+head%3Afix%2Fcontrole-curadoria) registra a decisão comunicada ao Codex. O estado `validada` pertence às três divergências. As três fichas de jurisprudência ficam como `conferida`.

| Item aprovado | Decisão e limites | Resposta pelo texto isolado → aplicação |
|---|---|---|
| **CTL-1** · `ctl-pertinencia` | Manter `restricao` só para a confederação sindical com ausência comprovada de vínculo em ADI. | Integra o rol → não tem legitimidade para esta ADI. |
| **CTL-2** · `ctl-recepcao` | Manter `restricao` só quanto à ADI contra a redação original anterior à CF/1988. | Sim, na hipótese didática que só considera a origem da lei → não, trata-se de recepção. |
| **CTL-3** · `ctl-revogacao` | Manter `integracao` para revogação integral de lei permanente nas condições abaixo. | Sem resposta expressa → ação prejudicada, sem julgamento da validade da norma. |
| **Recordação ativa** · `q-acao` | Distinguir a identificação da via da admissibilidade. | Preservar as alternativas e o gabarito de cada cenário. |

### CTL-1 · A categoria da autora e a prova do vínculo

A [CF, art. 103, IX](https://www2.camara.leg.br/legin/fed/consti/1988/constituicao-1988-5-outubro-1988-322142-normaatualizada-pl.html), e a [Lei 9.868/1999, art. 2º, IX](https://normas.leg.br/api/public/binario/148444f1-e003-4d83-8a4d-d9e6d1ff8b7f/texto), incluem a confederação sindical. O STF exige que a autora demonstre a relação entre suas atribuições estatutárias e a matéria impugnada. O contraste restringe a conclusão que se extrairia apenas da presença no rol.

- Na [ADI 7.907 AgR/DF](https://jurisprudencia.stf.jus.br/pages/search/sjur559687/false), rel. Alexandre de Moraes, j. 30/03/2026, publ. 15/04/2026, pp. 9–11, os interesses de policiais civis não guardavam relação direta com a disciplina do financiamento eleitoral. A defesa genérica da lisura do processo eleitoral não bastou. O Plenário negou provimento ao agravo por unanimidade.
- Na [ADI 7.898/RJ](https://jurisprudencia.stf.jus.br/pages/search/sjur567154/false), rel. Cármen Lúcia, j. 22/06/2026, publ. 02/07/2026, p. 13 e ata, o impacto do feriado estadual sobre o comércio justificou a legitimidade da confederação. O pedido foi julgado improcedente. Reconhecer o vínculo permite superar esse requisito, sem antecipar o mérito.

**Aplicação aprovada.** No exemplo fictício do comércio e da promoção de docentes, pressupor expressamente que a confederação é regular, representativa e não tem relação com a matéria. Com prova insuficiente, conservar a resposta condicional. Com relação direta demonstrada ou com o PGR, não há esse contraste. Preservar `legitimado=especial` nos estudos antigos. Não transportar a prova específica para ADC, ADPF ou outros legitimados.

### CTL-2 · O ano da lei e os requisitos da ADPF

O art. 102, I, “a”, da CF descreve a origem dos atos sujeitos a ADI no STF. O “sim” de `q-ant-lei` depende da hipótese expressa de ignorar a data. Uma incompatibilidade material da lei anterior com a nova Constituição se resolve pelo juízo de recepção. A ADPF tem fundamento próprio no art. 102, § 1º, e na [Lei 9.882/1999, arts. 1º, caput e parágrafo único, I, 2º, I, e 4º, § 1º](https://normas.leg.br/api/public/binario/4d9c2b66-123b-4730-a7c4-0b057c6eb1a5/texto).

- [ADI 2/DF](https://jurisprudencia.stf.jus.br/pages/search/sjur114170/false), rel. Paulo Brossard, j. 06/02/1992, DJ 21/11/1997. O Plenário, por maioria, não conheceu da ação contra leis anteriores a 1988. A ementa emprega “revogação”. O precedente antecede a Lei 9.882. **Limite documental** · Conferi a ementa e a ata oficiais. O registro não forneceu o texto dos votos e o [link do inteiro teor](https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?numero=2&classe=ADI) retornou HTTP 403.
- [ADI 5.565 AgR/DF](https://jurisprudencia.stf.jus.br/pages/search/sjur473118/false), rel. Luiz Fux, j. 05/09/2022, publ. 06/12/2022, pp. 16–17 e ata. O voto do relator rejeita decidir em ADI a não recepção do art. 85, II, do CTN e cita a ADI 2. Havia também atos secundários e alteração normativa. O agravo foi desprovido por unanimidade, com ressalvas de três ministros. Usar esse fundamento específico, sem atribuir o desfecho inteiro à questão temporal.
- [ADPF 1.029/RJ](https://jurisprudencia.stf.jus.br/pages/search/sjur533107/false), rel. Edson Fachin, j. 26/03/2025, publ. 30/05/2025, pp. 36–39 e 212. O voto examina a eficácia dos outros meios diante de normas estaduais anteriores e alterações sucessivas. A modulação a partir da publicação da ata, com ressalvas para processos pendentes e fatos geradores anteriores ou contemporâneos ainda sem pagamento, pertence ao mérito tributário daquele caso. Não cria data de corte para a via de controle.

**Aplicação aprovada.** Em `imprensa-1985`, considerar a redação original, a lesão ao art. 220, § 6º, a relevância da controvérsia e a inexistência de outro meio eficaz para saná-la de forma abrangente. A data da intimação não altera o ano da lei. Na versão de 2005, cabe ADI. Fora do exercício guiado, indicar ADPF sob condição. A exclusão da ADI, sozinha, não comprova a subsidiariedade. Preservar as exclusões da lei municipal, do parâmetro exclusivamente estadual e da alteração material posterior no contraste.

### CTL-3 · Quando a revogação esvazia o objeto

A CF e a Lei 9.868 não dizem expressamente que toda revogação superveniente prejudica a ADI. O art. 21, IX, do RISTF, reproduzido na [ADI 1.597 AgR/DF](https://jurisprudencia.stf.jus.br/pages/search/sjur460104/false), rel. Rosa Weber, j. 21/02/2022, publ. 07/03/2022, p. 11, atribui ao relator o julgamento do pedido que perdeu o objeto. A questão do contraste é **quando ocorre essa perda**. A jurisprudência integra o texto nesse ponto.

- [ADI 1.302/RN](https://jurisprudencia.stf.jus.br/pages/search/sjur437420/false), rel. Ricardo Lewandowski, redator para o acórdão Roberto Barroso, j. 31/08/2020, publ. 01/12/2020, pp. 10–14 e 21. A emenda estadual de 2014 retirou a previsão questionada após o voto do relator em 2007. A maioria reconheceu a perda do objeto. O início do julgamento foi discutido na divergência. A comunicação antes do início do julgamento é uma delimitação prudente do exemplo fictício. Não constitui requisito universal extraído desse acórdão.
- [ADI 7.257 ED/SC](https://jurisprudencia.stf.jus.br/pages/search/sjur539297/false), rel. André Mendonça, j. 10/06/2025, publ. 28/08/2025, itens 4–6 e pp. 10–14. A Assembleia comunicou a alteração somente nos embargos, após o mérito. O Plenário rejeitou os embargos por maioria. Reservar também indícios de fraude e o exaurimento de norma temporária impugnada a tempo, incluída em pauta e com julgamento iniciado antes de esgotada a eficácia.
- [ADI 6.396 AgR-segundo/DF](https://jurisprudencia.stf.jus.br/pages/search/sjur550020/false), rel. Nunes Marques, j. 02/12/2025, publ. 10/12/2025, pp. 7–12. A reprodução do conteúdo em ato posterior exige verificar o aditamento da inicial. A continuidade, por si, não assegura o prosseguimento.
- Na [ADI 2.571 ED/DF](https://jurisprudencia.stf.jus.br/pages/search/sjur544248/false), rel. André Mendonça, j. 22/09/2025, publ. 08/10/2025, pp. 10–11, o STF distinguiu os efeitos concretos residuais, discutíveis pelas vias ordinárias.

**Aplicação aprovada.** Considerar uma ADI do PGR contra lei estadual permanente, integralmente revogada e com a revogação comunicada antes do início do julgamento, sem reprodução da norma ou indícios de fraude. O resultado se limita à perda de objeto. Com ressalvas ou dados insuficientes, manter a análise individual. Não estender a resposta a ADC, ADPF ou representação estadual. Não há decisão de mérito a modular no cenário proposto.

### Decisão separada sobre a recordação ativa

Em `#ca-controle`, escolha a confederação sem vínculo. Em seguida, teste o PGR com revogação integral sem ressalvas. Antes do ajuste, nos dois cenários, `q-acao` perguntava “Que ação ou via cabe neste cenário?” e aceitava “ADI”. O resultado principal explica a ilegitimidade ou a perda do objeto, mas a questão isolada pode sugerir que a ação é admissível. A mesma ambiguidade surge quando a ADPF ainda depende de requisitos.

**Redação aprovada para `q-acao`**

> Qual é a ação ou via em análise neste cenário?

Manter as alternativas, o identificador e o gabarito. Acrescentar à explicação atual, só na via concentrada perante o STF, a frase “Consulte a situação para verificar a legitimidade, os requisitos da ação e a permanência do objeto.” A mudança não atribui prioridade entre preliminares nem modifica a solução dos exercícios guiados. Testar também uma ADI admissível e manter a explicação atual no controle difuso e na via estadual.

### Evidência técnica e limites da revisão

- Em 18/12/2026, consultei os dispositivos acima, as [publicações da Lei 9.868](https://legis.senado.leg.br/norma/551744) e [da Lei 9.882](https://legis.senado.leg.br/norma/551758) e os registros do [STF](https://jurisprudencia.stf.jus.br/pages/search). Os julgados citados são do Plenário. As páginas remetem à numeração do inteiro teor indexado pelo STF. A pesquisa auxiliar de ementas na Exordial serviu para localizar precedentes. As referências são sínteses. A consulta foi dirigida aos fundamentos e às ressalvas relevantes. A limitação da ADI 2 está indicada acima.
- No levantamento do #90, reproduzi as duas leituras com `L.engine.run` e as entradas de `L.enumerate(mod, 15000)`. Das 13.824 combinações brutas, incluindo campos ocultos, 64 acionaram CTL-1, 768 acionaram CTL-2, 384 acionaram CTL-3 e 12.608 não acionaram contraste. Os pares `q-pert`, `q-ant` e `q-prej` deram as respostas da tabela. A contagem não representa casos jurídicos distintos.
- O [índice de fontes](../README.md#localizar-usos-de-uma-fonte) localizou as oito fichas diretas apenas em `ca.controle`, sem etapas de casos integrados. A revisão inclui os dois exercícios de imprensa e os pares de recordação. O material do editor permanece separado da experiência do estudante conforme o [#89](https://github.com/junior-aguiar-eng/Lume-Lab/pull/89).
- **Fichas** · `stf-pertinencia` e `stf-perda-objeto` passam de `pendente` a `conferida`. Em `stf-recepcao`, preservada como `conferida`, a ADI 5.565 AgR dá apoio direto ao recorte. O campo editorial `ed` registra a pendência dos votos da ADI 2. As cinco fichas legislativas permanecem iguais.

### Compatibilidade e verificação da implementação

A categoria `universal` dos estudos anteriores não identifica o autor. O seletor agora permite escolher expressamente o PGR (`legitimado=pgr`). Para reproduzir CTL-3, selecione a via concentrada, lei estadual, CF, PGR e revogação integral nas condições aprovadas. Fora desse recorte, o resultado da aplicação permanece igual e o par de perguntas de CTL-3 não aparece. A identificação do PGR é um limite do contraste pedagógico, sem criar requisito geral para perda do objeto.

A comparação com a base do #90 preservou os resultados da aplicação e o gabarito de `q-acao` nas 13.824 combinações anteriores. Com a opção do PGR, `L.enumerate(mod, 20000)` produz 17.280 combinações brutas, incluindo campos ocultos. CTL-1 aparece em 64, CTL-2 em 960 e CTL-3 em 48. Para que os recortes mais específicos continuem disponíveis no sorteio, `L.cenariosContraste` combina a amostra de 600 entradas com os cenários de teste que declaram a leitura literal. O sorteio continua exigindo que as respostas do par sejam diferentes.

## Levantamento original de escopo

As tabelas abaixo registram o comportamento da versão examinada em 13/12/2026, anterior aos ajustes e à implementação dos contrastes. Para examinar o comportamento atual, use a [curadoria da C5](#curadoria-de-ctl-1-a-ctl-3).

### Triagem das regras

| Regra e fonte atual | A letra produz o mesmo desfecho? | Encaminhamento |
|---|---|---|
| `m-pert` · `stf-pertinencia` | Sem vínculo, não. O rol não explicita o requisito. | CTL-1 · `restricao` |
| `m-ant` · `stf-recepcao` | Para a disponibilidade da ADPF, sim. Para a exclusão da ADI, o art. 102, I, a, isolado não distingue a época da edição. | CTL-2 · `restricao` apenas quanto à ADI |
| `m-prej` · `stf-perda-objeto` | A lei especial não decide expressamente o efeito da revogação superveniente. | CTL-3 · `integracao` em recorte estrito |
| `m-frac` · SV 10 | Na arguição acolhida do caso da livraria, sim. O art. 949, II, do CPC já manda remeter. | Manter como fundamento. Separar afastamento implícito por incompatibilidade constitucional de mera interpretação ou inaplicabilidade aos fatos. |
| `m-stf` · art. 52, X | A competência do Senado está no texto. A simulação não escolhe tese sobre a eficácia geral de um RE. | Preservar o debate. Não equiparar efeitos entre as partes, força do precedente e suspensão da execução da lei. |
| `m-adpf-mun` · `stf-adpf-municipal` e subsidiariedade | Sim. A lei municipal não integra o objeto da ADI no STF. A Lei 9.882 já a inclui e exige examinar outro meio eficaz. | Manter a resposta condicional. A mera existência de ações individuais não decide se a lesão pode ser sanada de forma ampla, geral e imediata. |

São seis regras, com sete fundamentos `juris` ou `controversia`. Não há `excecao` de origem infralegal. As demais regras legais de competência, legitimação, eficácia e modulação não geram contraste por si.

## CTL-1 · Quem pode propor esta ADI?

**Proposta de `restricao`.** Uma confederação sindical nacional de trabalhadores do comércio, regularmente constituída e representativa, questiona em 2026 lei federal vigente de 2025 que disciplina apenas os requisitos de promoção de docentes federais. Está demonstrada a ausência de relação com as finalidades da confederação. Discute-se só a legitimidade ativa.

| Leitura | Resultado para a confederação |
|---|---|
| CF, art. 103, IX, e Lei 9.868, art. 2º, IX, lidos apenas como rol | Enquadra-se na categoria legitimada. O rol não exige expressamente esse vínculo. |
| STF, ADI 7.907 AgR, Pleno, rel. Min. Alexandre de Moraes, j. 30/03/2026, publ. 15/04/2026 | Falta pertinência temática. A autora não tem legitimidade para esta ADI. |
| Motor com `legitimado=especial` | “Admissível, se provada a pertinência temática”. O motor não recebe a prova e mantém `indet=true`. |

**Limites.** Com relação direta comprovada, as leituras convergem nesse ponto. Com prova insuficiente, manter a indicação condicional. O PGR dispensa essa demonstração. Não inferir ausência do vínculo de um campo vazio. Distinguir o tipo de autor da prova do vínculo e preservar a condição dos estudos antigos. Começar pela confederação sindical em ADI. A extensão a outros legitimados, ADC e ADPF pede exame próprio.

## CTL-2 · Cabe ADI contra a redação anterior à Constituição?

**Proposta de `restricao`.** No caso `imprensa-1985`, o PGR impugna hoje a exigência de licença para imprimir um jornal. A lei federal de 1985 continua aplicada em sua redação original. Há controvérsia relevante, lesão à liberdade de imprensa e ausência de outro meio eficaz para saná-la em caráter geral. O parâmetro é a CF de 1988, art. 220, § 6º.

| Leitura | A ADI está disponível? |
|---|---|
| Hipótese de leitura ampla do art. 102, I, a, sem corte temporal | Sim, pelo critério isolado da origem federal. O texto não ordena escolher ADI nem exclui a ADPF. |
| STF, ADI 2/DF, Pleno, rel. Min. Paulo Brossard, j. 06/02/1992, e ADI 5.565 AgR, Pleno, j. 05/09/2022 | Não. Examina-se a recepção material perante a nova Constituição. Satisfeitas as condições da Lei 9.882, cabe ADPF. |
| Motor com `momento=anterior_cf88` | Indica ADPF e ressalva os requisitos. O campo “Ação ou via” não exibe separadamente a disponibilidade da ADI. |

**Limites.** Na versão de 2005, cabe ADI e não há contraste. A data de uma intimação não muda a edição da norma. Excluir reedição, alteração material, confronto com emenda posterior e parâmetro exclusivamente estadual. Sem preceito fundamental ou com outro meio eficaz, a exclusão da ADI não assegura ADPF. A ADI 2 precede a Lei 9.882. A base para a ADPF está nos arts. 1º e 4º, § 1º, e o STF examinou norma estadual anterior à Constituição na ADPF 1.029, Pleno, j. 26/03/2025, publ. 30/05/2025.

**Decisão.** Manter o contraste apenas sobre a disponibilidade da ADI. O cabimento de ADPF contra direito anterior já consta da Lei 9.882.

## CTL-3 · O que acontece com a ADI após a revogação?

**Proposta condicionada de `integracao`.** O PGR questiona no STF uma lei estadual permanente de 2024 em face da CF. Em 2026, antes de iniciado o julgamento, a lei é integralmente revogada sem reprodução do conteúdo. A revogação é comunicada de imediato e não há indícios de fraude.

| Leitura | A revogação prejudica o exame da ADI? |
|---|---|
| CF, art. 102, I, a, e Lei 9.868, disciplina da ADI | Sem resposta expressa para o fato superveniente. Não presumir prosseguimento ou julgamento de mérito. |
| STF, ADI 1.302, Pleno, j. 31/08/2020, publ. 01/12/2020 | Em regra, sim. Perda superveniente do objeto, sem decisão sobre a validade da lei. |
| Motor com `momento=revogada` | “Ação prejudicada” em toda via concentrada, inclusive fora do recorte. |

**Exclusões.** Sem revogação, nenhum contraste. Reservar para análise individual a reprodução do conteúdo, a revogação parcial, os indícios de fraude e a comunicação só após o mérito. Na lei temporária, distinguir o exaurimento após impugnação tempestiva, inclusão em pauta e início do julgamento. O levantamento indicou a ADI 7.257 ED, Pleno, j. 10/06/2025, publ. 28/08/2025, itens 4 a 6. Não estender automaticamente a ADC, ADPF ou representação estadual. O art. 21, parágrafo único, da Lei 9.868 trata da perda de eficácia da cautelar em ADC, questão distinta.

## Fontes, tempo e limites da consulta inicial

- Textos oficiais lidos na data do levantamento, em síntese. [CF](https://www2.camara.leg.br/legin/fed/consti/1988/constituicao-1988-5-outubro-1988-322142-normaatualizada-pl.html), arts. 52, X, 97, 102, 103, 125, § 2º, e 220, § 6º. Parâmetro original de 05/10/1988, com redações atuais do art. 102, I, a (EC 3/1993), e do caput do art. 103 (EC 45/2004). [CPC](https://www2.camara.leg.br/legin/fed/lei/2015/lei-13105-16-marco-2015-780273-normaatualizada-pl.html), arts. 948 e 949, aplicável desde 18/03/2016.
- [Lei 9.868](https://normas.leg.br/api/public/binario/148444f1-e003-4d83-8a4d-d9e6d1ff8b7f/texto), arts. 2º, 14, III, 21, 27 e 31, vigência desde 11/11/1999. [Lei 9.882](https://normas.leg.br/api/public/binario/4d9c2b66-123b-4730-a7c4-0b057c6eb1a5/texto), publicação original, arts. 1º, 2º, I, 4º, § 1º, 10, § 3º, 11 e 14, vigência desde 06/12/1999.
- O [portal temático](https://portal.stf.jus.br/publicacaotematica/vertema.asp?lei=5235) e a [SV 10](https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=26&sumula=1216) retornaram HTTP 403. A ADI 2 vem da ficha existente. Para os demais julgados acima, consultei ementas pela Exordial. Naquela etapa faltava conferir o inteiro teor no [STF](https://jurisprudencia.stf.jus.br/pages/search), inclusive a atualidade e eventual modulação de cada tese. Datas de julgamento ou publicação não foram usadas como corte. Os quóruns de modulação de efeitos de mérito não resolvem as perguntas de admissibilidade.

## Ajustes prévios autorizados no #60 e integrados pelo #63

1. Rever `base` quando se combinam lei estadual anterior a 1988 e parâmetro estadual. O motor indica ADPF no STF mesmo sem parâmetro federal. Sinalizar o limite e consultar a disciplina estadual. Preservar o caso de lei posterior contra a CE.
2. Em `m-frac` e `q-frac`, delimitar a incompatibilidade constitucional, o acolhimento e a ausência de pronunciamento anterior do plenário ou órgão especial do próprio tribunal ou do Plenário do STF (CPC, art. 949, parágrafo único). O caso guiado já explicita esse limite. Na ADC, explicitar a premissa de controvérsia judicial relevante, hoje ausente da entrada (Lei 9.868, art. 14, III).
3. Levar à revisão separada as referências e os textos ausentes da lei seca, inclusive CF, arts. 102 e 103. Manter os estados atuais do acervo. Não regenerar a referência em C0.

**Decisão de escopo no #60.** CTL-1 e CTL-2 aprovadas como `restricao`. CTL-3 aprovada como `integracao` no recorte estrito. O #64 integrou as duas leituras e os testes de exclusão.
