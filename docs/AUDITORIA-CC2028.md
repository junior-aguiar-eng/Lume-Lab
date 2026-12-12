# Auditoria · petição de herança e art. 2.028 do CC

v0.2.48 · 12/12/2026 · auditoria técnica, sem validação editorial humana.

## Diagnóstico

O PR #36 alinhou à calculadora de Sucessões os prazos dos laboratórios no que se refere à Lei 14.010/2020, mas deixou uma divergência anterior. A calculadora (`js/domain/sucessao.js`) cadastra a petição de herança com prazo atual de dez anos (CC, art. 205) e `cc1916: 20`, e aplica o art. 2.028. O laboratório de Inventário chamava `prazoSuc` com dez anos contados do óbito, sem transição. Para qualquer sucessão aberta antes de 11/01/2003, o laboratório dava prazo diverso do da calculadora e do STJ. No óbito de 28/07/1995, por exemplo, indicava 28/07/2005, quando o termo correto é 11/01/2013. Nenhum caso de teste nem cenário da referência cobria datas anteriores a 2003, e por isso a divergência passou pelos testes.

## Fundamentos

Na lei, a petição de herança, sob o CC/1916, sujeitava-se ao prazo das ações pessoais, de vinte anos (art. 177). O CC/2002 não fixou prazo específico, e incide o geral de dez anos (art. 205). Houve redução, e o art. 2.028 manda aplicar o prazo antigo quando, na entrada em vigor do novo Código, já houver transcorrido mais da metade dele. A doutrina majoritária (Enunciado 50 da I Jornada de Direito Civil, por analogia) e o STJ completam a regra omissa: não transcorrida mais da metade, o prazo novo corre por inteiro a partir da vigência, para evitar a aplicação retroativa da lei nova sobre prazo em curso.

Pelo Tema 1.200 (REsp 2.029.809 e 2.034.650, Segunda Seção), o termo inicial é a abertura da sucessão (vertente objetiva da *actio nata* e *saisine*), e a ação de reconhecimento de filiação não impede, suspende nem interrompe a prescrição. Nos embargos de declaração no REsp 2.034.650 (Segunda Seção, j. 13/05/2026, DJEN 18/05/2026), o STJ registrou que o caso afetado aplicou o "prazo prescricional vintenário residual previsto no Código Civil de 1916, à luz da regra de transição do art. 2.028", com sucessão aberta em 1991 e ação ajuizada em 2020, e afastou a modulação por ausência de alteração de jurisprudência dominante (CPC, art. 927, § 3º). O precedente qualificado, portanto, compõe o termo inicial do Tema 1.200 com a transição do art. 2.028, e é essa composição que o laboratório passa a reproduzir. No AgInt no AREsp 479.648 (Quarta Turma, j. 10/12/2019, DJe 06/03/2020), com sucessão aberta em 28/07/1995, o termo final foi fixado em 11/01/2013, dez anos após a vigência do CC/2002. Os dois acórdãos foram localizados no ForgeLex com verificação por hash da fonte oficial (Portal de Dados Abertos do STJ). Isso é conferência técnica de existência e ementa, e não equivale a conferência editorial do inteiro teor.

## Implementação

A regra passou a uma função única, `L.cc2028.aplicar(inicio, termoNovo, anosAntigo)`, em `js/domain/calc.js`. Ela devolve o vencimento, a regra usada (`antigo`, `novo` ou vazio) e o termo inicial efetivo, que é 11/01/2003 quando corre o prazo novo. A calculadora de Sucessões e `prazoSuc` usam a mesma função. Com isso, petição de herança, sonegados e doação inoficiosa seguem o mesmo critério onde forem calculados. Em `prazoSuc`, a transição vem antes da suspensão de 2020, que incide sobre o intervalo efetivo. Para sucessões anteriores a 2003, o prazo termina no máximo em 11/01/2013, e a Lei 14.010 nunca o alcança. O regime `art16` (art. 611 do CPC) ignora a transição. No Inventário, a regra `prazo-peticao` passa `antigo: 20`, o resultado distingue a prescrição pela transição e a mensagem do prazo explica a regra aplicada, sem perder a tese do Tema 1.200.

Os limites são determinísticos. Com óbito até 10/01/1993, a metade (dez anos) completa-se antes de 11/01/2003 e vale o vintenário: óbito em 10/01/1993, último dia em 10/01/2013. Com óbito em 11/01/1993, a metade completa-se exatamente em 11/01/2003, o que não é "mais da metade", e os dez anos contam da vigência: último dia em 11/01/2013. De 11/01/1993 a 10/01/2003, todo óbito termina em 11/01/2013. A partir de 11/01/2003, não há transição: óbito em 11/01/2003, último dia em 11/01/2013. A função é contínua nas duas fronteiras, sem salto de datas.

## Testes e preservação

- **Casos:** o Inventário ganhou oito casos. Seis cobrem os dias anteriores e os da fronteira em janeiro de 1993 e janeiro de 2003. Os outros dois reproduzem os cenários do Tema 1.200 (sucessão de 1991, ação em 2020) e do AgInt no AREsp 479.648 (sucessão de 1995, ação em 2011).
- **Teste unitário:** compara laboratório, calculadora e `L.cc2028` em nove datas, de 1983 a 2003. Também confirma que o art. 16 ignora a transição e que o RJET continua a valer depois de 2003 (óbito em 10/01/2012, último dia em 31/05/2022).
- **Referência de regressão:** ganhou oito estados e não mudou nenhum dos 78 anteriores.
- **Estudos gravados:** guardam entradas, não resultados. Nenhuma chave, rota ou identificador mudou, e não há migração. Um estudo com óbito anterior a 2003 passa a exibir o prazo corrigido.

## Pendências para validação editorial

- **Data de vigência do CC/2002:** o projeto adota 11/01/2003, como o STJ nos acórdãos citados. Há leitura doutrinária minoritária por 10/01/2003.
- **Metade exata:** tratar a metade exata como insuficiente é leitura literal de "mais da metade". Não localizei precedente sobre o caso de fronteira.
- **Incapacidade absoluta:** o laboratório não modela a incapacidade absoluta do herdeiro (CC/1916, art. 169, I; CC/2002, art. 198, I), que o Tema 1.200 considerou no caso concreto. A calculadora a modela e aplica a transição a partir dos dezesseis anos.
- **Outros prazos de laboratórios com fatos anteriores a 2003:** ficaram fora deste PR. Antes de qualquer cálculo, é preciso conferir no texto do CC/1916 e do CPC/1973:
  - o quinquênio de validade do testamento, que não tinha correspondente no CC/1916;
  - o termo inicial da deserdação, contado da abertura da sucessão no CC/1916 (art. 178, § 9º, IV);
  - o prazo de abertura do inventário, que era o do art. 983 do CPC/1973, em suas redações sucessivas.
- **Conferência das fontes:** os acórdãos citados nesta auditoria não foram cadastrados em `js/data/normas.js`, para não marcar fonte como conferida por inferência. As mensagens citam apenas normas já cadastradas (CC, art. 2.028; CC, art. 205; Tema 1.200; Súmula 149 do STF).
