# Erro de tipo e erro de proibição · C0

Levantamento em 13/12/2026 sobre [penal.erro](../../js/modules/penal/erro.js) na main `b05646b`, v0.2.57. **Sem proposta de contraste no recorte atual.** Não há regra marcada como jurisprudência, controvérsia ou exceção infralegal. Examinei também o cálculo, as explicações e os dois pares de casos. O mantenedor confirmou em 13/12/2026 a exclusão deste recorte da C5 e aprovou a ressalva sobre a culpa concreta, incorporada na v0.2.58.

## Regras examinadas

| Regra ou caso | Fundamento e resultado nas duas leituras |
|---|---|
| `base.excluiDolo`, `culposo`, `atipico`, `m-tipo`, `m-culposo`, `m-atipico` | CP, arts. 18 e 20, caput. O erro sobre elemento do tipo exclui o dolo. Se evitável, a punição por culpa depende de previsão legal e do preenchimento dos elementos da forma culposa. |
| Aquisição por Helena | CP, art. 180, § 3º. No caso fictício com desproporção evidente entre valor e preço, o cenário supõe caracterizada a culpa. No outro faltam sinais de origem criminosa. O furto descoberto depois não prova por si a culpa na aquisição. |
| `isenta`, `reduz`, `m-prob`, `m-isenta`, `m-reduz` | CP, arts. 21 e 65, II. Distinguir desconhecimento da lei da falta de consciência da ilicitude. Erro inevitável isenta de pena. No evitável, o simulador exibe a possibilidade de diminuição de 1/6 a 1/3. Não calcula fração nem decide sobre obrigatoriedade. |
| Pesca por Lia | Lei 9.605/1998, art. 34, e CP, art. 21. O caso pressupõe defeso válido e conhecido o contexto fático. A dúvida é sobre o alcance jurídico da proibição. A resposta específica da autoridade e a consulta dispensada são indícios para apreciar a evitabilidade. Nenhum ato concreto de defeso altera o cálculo. |
| `m-pessoa` e organograma | CP, art. 20, § 3º. O erro de identificação não isenta de pena. Consideram-se as condições da pessoa visada. “Sem alteração” refere-se à responsabilização, sem individualização da pena. Não confundir com erro na execução do art. 73. A classificação em camadas é didática. |

## Conferência e limites

Fontes oficiais consultadas em 13/12/2026 — [CP compilado](https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-2848-7-dezembro-1940-412868-normaatualizada-pe.html) e [Lei 9.605/1998](https://www2.camara.leg.br/legin/fed/lei/1998/lei-9605-12-fevereiro-1998-365397-normaatualizada-pl.html). O [AgRg no AREsp 3.201.772/SP](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202600921326&dt_publicacao=14/10/2026) discute os óbices das Súmulas 182 e 7 do STJ. Não extrair daí uma regra material de reconhecimento do erro ou de desclassificação para receptação culposa. A pesquisa é dirigida às regras implementadas e não esgota a jurisprudência.

Em `#penal-erro`, reproduzi com o motor as cinco saídas. Em erro de tipo, com modalidade culposa prevista, alternar a evitabilidade muda o resultado de fato atípico para responsabilidade culposa. Em erro de proibição, muda de isenção para possível redução. Em erro sobre a pessoa, permanece a responsabilidade. As diferenças decorrem dos fatos ou do tipo de erro. Não identifiquei tese com modulação que altere essas saídas.

**Pergunta original.** Manter Erro fora da C5 neste recorte? Recomendo explicitar, em ajuste separado, que `previstoCulposo` e evitabilidade não substituem o exame dos requisitos da culpa no caso concreto. Não criar automaticamente uma nova hipótese para descriminantes putativas (CP, art. 20, § 1º) ou para erro de execução.
