# Concurso de crimes · C0

Levantamento em 13/12/2026 sobre [penal.concurso](../../js/modules/penal/concurso.js) na main `b05646b`, v0.2.57. **CON-1, CON-2 e CON-3 aprovadas como `integracao` pelo mantenedor em 13/12/2026.** A v0.2.58 ajusta fontes e explicações em separado. CON-3 se restringe ao requisito objetivo. A revisão abaixo documenta o recorte aprovado. As duas primeiras comparam uma faixa legal com a pena calculada por uma tabela. A terceira pergunta como aferir o limite da suspensão condicional do processo. Nenhum cálculo ou estado editorial foi alterado.

## Implementação C5 · v0.2.59

O motor conserva a pena aplicada. Nas duas primeiras integrações, a leitura literal fornece `penaMin` e `penaMax` e deixa `penaFinal` nula quando a lei só determina a faixa. Se a soma já limita a pena a um único valor, as leituras coincidem e o par da pena não aparece. Na continuidade específica, mantém-se a faixa didática original.

Em CON-3, se cada mínimo já superar doze meses, a resposta é negativa mesmo sem agregação. Nos demais cenários, a leitura literal não determina o resultado agregado. A resposta aplicada se limita ao requisito objetivo e não decide a concessão. Com dois delitos de mínimo de seis meses em concurso material, o total de doze ainda atende ao limite. No concurso formal impróprio, os mínimos se somam.

Os painéis e os pares de recordação de pena e suspensão são independentes. A lei seca inclui os arts. 69 a 71 do CP e o art. 89 da Lei 9.099/1995.

## Regras examinadas

| Regra ou mensagem | A letra resolve o mesmo resultado? |
|---|---|
| `frac60Formal`, `exasFormal`, `m-formal` (juris), `m-ben` | O art. 70 delimita o intervalo e o teto. A tabela por quantidade de infrações vem da jurisprudência. Ver CON-1. |
| `frac60Cont`, `m-cont` (juris), caso dos livros | O art. 71, caput, delimita o intervalo. A Súmula 659 do STJ seleciona a fração. Ver CON-2. |
| `minTotal`, `sursis`, `m-sursis`, `m-nsursis` (juris) | O art. 89 não detalha a aferição no concurso. Ver CON-3. |
| `m-497` (juris) e `m-119` | O art. 119 manda considerar a pena de cada crime isoladamente. A Súmula 497 do STF exclui o acréscimo da continuidade no cálculo da prescrição. A mensagem não calcula prescrição. Sem contraste neste módulo. |
| `m-mat`, `m-imp`, `m-esp`, `m-40` | Soma, critérios da continuidade específica e limite de cumprimento decorrem dos arts. 69 a 71 e 75. A fração inicial de 1/6 na específica é premissa didática do simulador. Não estender a tabela comum a essa hipótese. O limite de cumprimento não corta a pena da condenação. |

Não há mensagem de controvérsia nem exceção infralegal autônoma. A espécie do concurso é entrada do estudante, não uma conclusão sobre os fatos.

## CON-1 · Concurso formal próprio · `integracao` aprovada · pendente

O [CP, art. 70](https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-2848-7-dezembro-1940-412868-normaatualizada-pe.html) prevê aumento de 1/6 a 1/2, limitado à soma do art. 69. O [REsp 2.046.123/MT](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202204019615&dt_publicacao=27/10/2023), Sexta Turma, rel. Min. Sebastião Reis Júnior, j. 24/10/2023, item 11 da ementa, reproduz a escala completa e aplica 1/2 a seis crimes. O [HC 352.613/SP](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201600845425&dt_publicacao=05/04/2017), Quinta Turma, rel. Min. Ribeiro Dantas, j. 28/03/2017, aplica 1/5 a três. Recomendo atualizar a ficha `juris-fracoes` em PR separado após validação. A Súmula 659 trata de outro instituto.

**Controle.** Uma única conduta de Ana resulta em três crimes, sem desígnios autônomos, com penas individuais idênticas de 60 meses. No laboratório, escolher `formal_proprio`, três crimes e 60 em ambos os campos. A lei admite **70 a 90 meses**. O motor aplica 1/5 e resulta em **72 meses**. Se forem dois crimes com penas de 60 e 6 meses, o teto reduz tanto o mínimo quanto o máximo a 66 meses. O motor dá 66. Nesse caso, não sinalizar divergência no resultado final.

## CON-2 · Continuidade comum · `integracao` aprovada · pendente

O art. 71, caput, prevê aumento de 1/6 a 2/3. A [Súmula 659 do STJ](https://scon.stj.jus.br/SCON/sumstj/toc.jsp?sumula=659), Terceira Seção, 13/09/2023, gradua o aumento. A [ficha completa](https://scon.stj.jus.br/SCON/sumstj/doc.jsp?livre=%22659%22.num.&b=SUMU&p=false&l=10&i=1&operador=AND) confirma **DJe de 18/09/2023** na referência e no campo de publicação (RSSTJ 49, p. 427). O resumo exibe 8/9/2023, anterior ao julgamento.

| Crimes reconhecidos | 2 | 3 | 4 | 5 | 6 | 7 ou mais |
|---|---|---|---|---|---|---|
| Formal próprio, julgados acima | 1/6 | 1/5 | 1/4 | 1/3 | 1/2 | 1/2 |
| Continuidade comum, Súmula 659 | 1/6 | 1/5 | 1/4 | 1/3 | 1/2 | 2/3 |

**Controle.** Reconhecidas sete infrações de Bruno em continuidade comum, com pena individual de 60 meses, a lei permite **70 a 100 meses**. Em `continuado`, sete crimes e `especifico=false`, o motor retorna **100 meses**. Essa precisão adicional depende do número conhecido de delitos. Em continuidade específica, com dois crimes e penas idênticas de 60 meses, o motor mantém a faixa de 70 a 120 meses. Não criar contraste com a Súmula 659 nesse ramo.

**Limite da simulação.** O [AgRg no HC 1.117.534/SC](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202603166180&dt_publicacao=30/11/2026), Sexta Turma, item 5, exige unidade de desígnios além da semelhança objetiva. O caso dos livros já pressupõe unidade de plano. Recomendo explicitar esse requisito em `m-cont`. Comparar soma e continuidade por falta de liame exigiria novos fatos e aprovação própria.

## CON-3 · Suspensão condicional do processo · `integracao` aprovada · pendente

A [Lei 9.099/1995, art. 89](https://www2.camara.leg.br/legin/fed/lei/1995/lei-9099-26-setembro-1995-348608-normaatualizada-pl.html), fixa pena mínima igual ou inferior a um ano. Não especifica nesse dispositivo como agregar os mínimos. A [Súmula 243 do STJ](https://scon.stj.jus.br/SCON/sumstj/toc.jsp?sumula=243), Corte Especial, j. 11/12/2000, afasta o benefício se a soma ou a exasperação ultrapassar um ano. Na continuidade, considerar o mínimo de 1/6 para este exame, mesmo quando a fração da dosimetria for superior.

**Controle.** Clara responde por dois delitos em concurso material, cada um com mínimo de oito meses. Isoladamente, o art. 89 não dá uma regra expressa para o conjunto. Se cada crime fosse examinado em separado, ambos caberiam no limite. Essa hipótese não autoriza o benefício. Em `material`, dois crimes e `penaMinima=8`, o motor soma 16 meses e afasta a suspensão. Recomendo mostrar **critério de agregação não explicitado no art. 89** na leitura literal e **não** na aplicada. Os demais requisitos ficam fora. Na continuidade do exemplo anterior, com mínima individual de dez meses, o motor obtém 10 × 7/6, abaixo de doze. Usar a tabela de 2/3 aqui inverteria a resposta indevidamente.

**Alcance das fontes.** O [REsp 2.193.376/SP](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202500219072&dt_publicacao=16/12/2025) trata de ANPP. O voto reproduz o HC 188.386 do STF sobre a Súmula 723 e o aumento mínimo no crime continuado. Usar essa passagem somente como corroboração. Os [EDcl no AgRg no REsp 2.048.054/SP](https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202300138570&dt_publicacao=09/03/2026), item 5, aplicam a Súmula 497 do STF. A consulta direta aos verbetes [723](https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=30&sumula=2651) e [497](https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=30&sumula=2108) retornou HTTP 403. Conferência direta pendente.

## Vigência, modulação e perguntas da revisão original

Fontes oficiais consultadas em 13/12/2026. Casos fictícios contemporâneos, conforme os arts. 69 a 71 e 119 na redação da Lei 7.209/1984 e o art. 89 vigente. Não identifiquei modulação expressa nos precedentes examinados. As datas dos julgados não funcionam como cortes automáticos. O alerta de 40 anos exige cautela para fatos anteriores à vigência da Lei 13.964/2019, em 23/01/2020.

1. Aprovar CON-1 e CON-2 como integrações, mostrando **faixa legal versus valor determinado**, sem inventar uma pena literal única? A faixa já contém a pena aplicada. Se o critério da C5 exigir desfechos incompatíveis, manter apenas a explicação da gradação.
2. Aprovar CON-3 como integração restrita ao requisito objetivo ou considerá-la aplicação conjunta dos dispositivos legais, sem contraste? Não simular deferimento automático.
3. Autorizar em separado a atualização da ficha de frações, a ressalva de unidade de desígnios e a delimitação da Súmula 723 à continuidade em `m-nsursis`?
