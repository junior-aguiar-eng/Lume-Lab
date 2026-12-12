# Contraste · civil.sucessoes (Sucessão legítima)

> **Fase C0** do [plano de contraste](../superpowers/plans/2026-12-12-contraste-lei-jurisprudencia.md). Levantamento jurídico, sem alteração de código. Data: 12/12/2026.
>
> **Estado:** todas as divergências abaixo estão `pendente`. Em 12/12/2026, o mantenedor aprovou S-1 e S-2 para o piloto (C4); as demais não entraram. A aprovação define o escopo e não confere as fontes ([decisão](README.md#decisão-do-revisor-para-o-piloto-c4)). As conferências citadas são as que já constam de `js/data/normas.js`, com a data registrada lá; nenhuma fonte foi marcada como conferida neste levantamento.
>
> **Pesquisa auxiliar:** o índice do STJ consultado pelo ForgeLex (espelhos de acórdãos dos Dados Abertos do STJ, com hash da fonte oficial) serviu só para localizar e cruzar precedentes. Isso não substitui a conferência editorial. O índice não cobre o STF.

## Critério

Uma regra entra no contraste se a letra do dispositivo levar a um desfecho diferente do que o laboratório mostra, ou se não levar a desfecho nenhum. Fundamento `juris` que só interpreta a lei sem mudar o resultado fica fora (princípio 3 do plano).

## Regras com fundamento jurisprudencial, controvertido ou de exceção

| Regra ou mensagem | Fundamento | A letra daria o mesmo resultado? | Classificação proposta |
|---|---|---|---|
| `base` (companheiro tratado como cônjuge) · `m-comp` | Temas 809 e 498 do STF | **Não.** O art. 1.790 do CC dá ao companheiro outro regime, sobre outra base | Divergência S-1 · `inconstitucional` |
| `m-comp` (legítima do companheiro) | doutrina (`dout-comp-nec`) | Sim. O art. 1.845 não lista o companheiro, e o modelo não aplica a legítima em favor dele | Fora (controvérsia doutrinária) |
| `base` → `regimeEf` · `m-t1236` | Tema 1.236 do STF | **Não.** O art. 1.641, II, impõe a separação obrigatória ao maior de 70 anos, sem exceção | Divergência S-2 · `interpretacao-conforme` |
| `base` → `concDesc` e partilha na comunhão parcial · `m-parcial` | REsp 1.368.123 (2ª Seção) | **Sem resposta.** O art. 1.829, I, diz quando o cônjuge concorre, mas não sobre quais bens | Divergência S-3 · `integracao` (candidata nova) |
| `m-parcial0` | REsp 1.368.123 | Sim. Sem bens particulares, a própria letra exclui a concorrência | Fora |
| `m-sepconv` | REsp 1.472.945; REsp 992.749 (superado) | Sim. A letra só exclui a separação obrigatória | Fora |
| `m-hib` | REsp 1.617.650; Enunciado 527 do CJF | Sim. A reserva do art. 1.832 exige que o cônjuge seja ascendente dos herdeiros com quem concorre | Fora |
| `m-pf` | doutrina; Enunciado 270 do CJF | A letra não trata do regime; o modelo já mostra faixa indeterminada | Fora (indeterminação doutrinária já exposta) |
| `m-reprc` | doutrina | A letra não resolve; o modelo não calcula | Fora (indeterminação doutrinária já exposta) |
| `m-sepfato-exc` | CC 1.830 (`excecao` legal) | Sim. A exceção está no próprio artigo | Fora |

## Divergências

### S-1 · Companheiro sucede como cônjuge

**Dispositivo:** CC, art. 1.790. O companheiro participa da sucessão quanto aos bens adquiridos onerosamente na vigência da união estável: quota igual à do filho, se concorrer com filhos comuns (I); metade da quota de cada descendente só do autor da herança (II); um terço, se concorrer com outros parentes sucessíveis (III); a totalidade, sem parentes sucessíveis (IV).

**Aplicação:** STF, Tema 809 (RE 878.694) e Tema 498 (RE 646.721), conferidos em 10/12/2026 pelos acórdãos dos embargos de declaração: é inconstitucional a distinção de regimes sucessórios entre cônjuges e companheiros, e aplica-se o art. 1.829 a ambos. Os embargos limitaram a repercussão geral ao art. 1.829.

**Situação:** `inconstitucional`. A leitura literal aparece riscada, com o aviso de que não se aplica.

**Modulação a conferir:** a tese foi modulada para alcançar os processos judiciais sem trânsito em julgado da sentença de partilha e as partilhas extrajudiciais ainda sem escritura pública. A conferência de `normas.js` registrou os acórdãos dos embargos, não o trecho da modulação no acórdão de mérito. Até essa conferência, a modulação não deve aparecer no painel como fato verificado.

**Pré-requisito de C1:** `cc1790` não existe em `js/data/normas.js` nem em `js/data/textos.js`. Precisa ser cadastrado e conferido (Planalto) antes de a divergência ser implementada, com a nota de que o texto continua publicado, mas foi declarado inconstitucional.

**Limite do cálculo:** o art. 1.790 usa outra base (bens onerosos da união) e outra lógica (não depende do regime de bens nem da ordem do art. 1.829). O módulo não tem esse dado; `pctPart` mede bens particulares, que é outra coisa. Proposta: a leitura literal de S-1 é **texto**, sem cálculo de quinhões. Um conjunto `lei` que recalculasse a partilha exigiria entrada nova e daria peso desproporcional a uma regra que não se aplica, contra a diretriz visual do plano.

**Caso fictício:** Caio vivia em união estável com Lia desde 2012 e morre em 2025, sem descendentes nem ascendentes. Deixa dois irmãos bilaterais.

| Resultado | Pela letra (riscada) | Na aplicação |
|---|---|---|
| Classe chamada | 4ª classe, em concorrência com a companheira | 3ª classe: cônjuge ou companheiro |
| Quinhão da companheira | ⅓ dos bens adquiridos onerosamente na união; os irmãos ficam com o restante e com os demais bens | Toda a herança |

### S-2 · Separação obrigatória do maior de 70 anos afastada

**Dispositivo:** CC, art. 1.641, II: é obrigatório o regime da separação de bens no casamento da pessoa maior de 70 anos. Combinado com o art. 1.829, I, o cônjuge casado nesse regime não concorre com descendentes (ambos conferidos).

**Aplicação:** STF, Tema 1.236 (ARE 1.309.642, Plenário, j. 1º/2/2024), conferido pelo extrato de ata: nos casamentos e uniões estáveis de pessoa maior de 70 anos, o regime do art. 1.641, II, pode ser afastado por expressa manifestação de vontade das partes, mediante escritura pública.

**Situação:** `interpretacao-conforme`. O texto continua válido, com o sentido de regra dispositiva fixado pelo tribunal.

**Modulação a conferir:** há registro de que a decisão teria efeitos prospectivos, sem alcançar situações jurídicas definitivamente constituídas. O extrato de ata conferido traz a tese; o alcance temporal precisa ser conferido no acórdão antes de aparecer no painel.

**Simplificação do modelo, a registrar no painel ou em S1:** afastada a separação obrigatória, o módulo passa a tratar o casal como em separação convencional (`regimeEf`). Na realidade, a escritura escolhe o regime, que pode ser outro. A divergência é exata para o desfecho "concorre × não concorre", mas o quinhão mostrado na aplicação pressupõe a separação convencional.

**Substituição literal (C1):** em `base`, `lei: { regimeEf: '$regime' }`.

**Caso fictício:** Jonas, com 72 anos, casa-se com Marta em 2024. Por escritura pública, os dois afastam a separação obrigatória e adotam a separação convencional. Jonas morre em 2025 e deixa dois filhos comuns.

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Cônjuge concorre? | Não concorre | Concorre |
| Quinhão do cônjuge | sem quinhão | ⅓ da herança |

### S-3 · Base da concorrência na comunhão parcial (candidata nova)

**Dispositivo:** CC, art. 1.829, I. O cônjuge concorre com os descendentes, salvo, entre outros casos, se casado na comunhão parcial e o autor da herança não houver deixado bens particulares. A letra diz quando há concorrência, mas não sobre quais bens ela recai.

**Aplicação:** STJ, REsp 1.368.123 (2ª Seção, Rel. Min. Sidnei Beneti, j. 22/4/2015, DJe 8/6/2015; conferido): na comunhão parcial, o cônjuge concorre só sobre os bens particulares, e exclusivamente sobre eles. A pesquisa auxiliar confirmou o acórdão. O julgamento pela 2ª Seção pacificou divergência anterior entre as Turmas. O Enunciado 270 do CJF, em sentido igual, é doutrina.

**Situação:** `integracao`. O painel diz "A lei não resolve expressamente" a base da concorrência e mostra o entendimento da 2ª Seção.

**Dúvida de enquadramento:** sustenta-se também que a letra, ao condicionar a concorrência à existência de bens particulares, já sugere essa base, o que aproximaria a regra de interpretação sem divergência. A proposta é incluir, porque o quinhão mostrado (`conjShare`, `dist`) depende inteiramente do recorte e a letra não o fixa. Decisão do revisor.

**Substituição literal (C1):** sem cálculo. A leitura literal mostra que há concorrência e que a lei não define a base; os quinhões ficam só na aplicação.

**Caso fictício:** Ana, casada com Pedro na comunhão parcial, morre e deixa dois filhos comuns. Metade da herança é formada por um imóvel que Ana recebeu de herança dos pais (bem particular).

| Resultado | Pela letra | Na aplicação |
|---|---|---|
| Cônjuge concorre? | Concorre | Concorre |
| Quinhão do cônjuge | A lei não resolve expressamente a base | ⅓ dos bens particulares (⅙ da herança) |

## Fora do contraste, com nota didática

**Separação convencional.** O REsp 992.749 (3ª T., 2009) afastava a concorrência na separação convencional, contra a letra do art. 1.829, I. A 2ª Seção superou essa linha (AgRg nos EREsp 1.472.945, j. 24/6/2015). Hoje letra e aplicação coincidem. O módulo já mostra a linha superada em `m-sepconv`; não há contraste a exibir.

**Companheiro como herdeiro necessário.** A controvérsia é doutrinária (`dout-comp-nec`, pendente). Os embargos no RE 878.694 não trataram do art. 1.845. O modelo segue a letra e não aplica a legítima em favor do companheiro. Se o STF ou o STJ fixarem tese, a regra `herdNec` passa a ser candidata.

**Participação final e representação.** A letra não resolve, e a divergência é de doutrina, não de jurisprudência. O módulo já mostra o resultado como indeterminado, com faixa. Levar isso ao contraste repetiria o aviso existente.

## A pesquisar (sem afirmação neste levantamento)

**Art. 1.830.** O prazo de dois anos de separação de fato e a ressalva da culpa são criticados na doutrina. A busca auxiliar no índice do STJ não localizou precedente sucessório que afaste a letra; o único resultado (REsp 2.162.739, 4ª T., j. 16/3/2026) trata de partilha em divórcio e afirma que o art. 1.830 não se aplica a ela. Enquanto não houver precedente conferido, a regra segue a letra e fica fora do contraste.

## Achados incidentais (não corrigidos nesta fase)

1. **Habitação do companheiro.** `m-hab` dispara para cônjuge e companheiro (`conjDireito`), mas cita só o art. 1.831, que fala em cônjuge. A base do companheiro já está cadastrada e conferida (`l9278-7`, Lei 9.278/1996, art. 7º, parágrafo único) e aparece no mapa do laboratório, mas a mensagem não a cita. A jurisprudência que estende o art. 1.831 à união estável não está cadastrada. Não muda resultado calculado, então não é divergência; é ajuste de fundamento.
2. **URL do Enunciado 270.** A fonte `cjf270` aponta para `cjf.jus.br/enunciados/enunciado/531`. O número pode ser só o identificador interno do portal, que não segue a numeração dos enunciados. Conferir se a página é de fato o Enunciado 270 antes de usá-lo em C3.
3. **Tema 1.236 e regime escolhido.** Ver a simplificação descrita em S-2.

## Perguntas ao revisor jurídico

1. S-1: confirma `inconstitucional` e a leitura literal só em texto, sem recalcular a partilha pelo art. 1.790?
2. S-1 e S-2: a modulação de cada tema deve aparecer no painel? Se sim, depois de conferida em qual documento?
3. S-2: confirma `interpretacao-conforme` e a nota sobre o regime escolhido na escritura?
4. S-3: a base da concorrência na comunhão parcial é integração ou interpretação sem divergência?
5. Achado 1: autoriza acrescentar `l9278-7` às bases de `m-hab` em PR próprio?
