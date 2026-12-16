# LUME Lab · Plano de arquitetura para expansão do acervo

**Plano aprovado pelo mantenedor em 14/12/2026 (UTC) · ARQ-6C integrada · adoção adiada**

Base de análise · [v0.2.67, main em 6ed3891](https://github.com/junior-aguiar-eng/Lume-Lab/tree/6ed3891) · 14 laboratórios, 5 áreas, 66 exercícios e 1 caso integrado. O [PR #65](https://github.com/junior-aguiar-eng/Lume-Lab/pull/65) do Claude estava em rascunho e ficou fora dessa base.

## Decisão central

Cada laboratório deve funcionar sozinho. O estudante encontra o instituto por área, assunto ou busca. Ao abrir uma história, percorre uma sequência de decisões que pode atravessar áreas e voltar a um laboratório já visitado. A qualidade de um caso depende do que se aprende ao relacionar as etapas. Não haverá meta de incluir todos os laboratórios em narrativas.

**Limite da execução.** Em 16/12/2026, o mantenedor aprovou a [ARQ-6A integrada pelo #78](https://github.com/junior-aguiar-eng/Lume-Lab/pull/78) e autorizou a [proposta da ARQ-6B](2026-12-16-arq6b.md). Após o [#79](https://github.com/junior-aguiar-eng/Lume-Lab/pull/79), autorizou a [ARQ-6C](2026-12-16-arq6c.md) apenas como experimento. O mantenedor aprovou o experimento integrado pelo [#81](https://github.com/junior-aguiar-eng/Lume-Lab/pull/81) e adiou a adoção.

| Bloco | Entregas | Decisão ao final |
|---|---|---|
| Fundamentos | 0 · Referência, 1 · Fontes, 2 · Catálogo | As fontes, rotas e referências continuam confiáveis? |
| Experiência | 3 · Navegação, 4 · Casos e migração da Maré | O estudante encontra o instituto e consegue voltar ao caso sem perder o estudo livre? |
| Prova entre ramos | 5 · Proposta jurídica e piloto | A combinação de áreas produz uma decisão nova e juridicamente defensável? |
| Expansão | 6 · Capacidade e distribuição | As medições justificam mudar a forma de carregar o acervo? |

## Contratos a preservar

| Elemento | Identidade e responsabilidade |
|---|---|
| Laboratório | Conserva o ID `área.instituto`, a rota, as regras e as chaves locais. Sua classificação pode mudar sem alterar o ID. |
| Catálogo | Organiza a área principal, os assuntos, termos de pesquisa e sinônimos. As famílias continuam agrupando laboratórios afins. |
| Caso integrado | Tem ID e revisão próprios. Declara fatos fictícios comuns, variantes e etapas ordenadas. Pode referenciar vários módulos. Cada módulo admite zero ou vários casos. |
| Etapa | Tem ID próprio dentro do caso. Declara o módulo de destino, os fatos que fornece, as premissas, as fontes e os resultados a observar. Duas etapas podem usar o mesmo módulo. |
| Tentativa | Distingue caso, revisão, variante e etapa. A tentativa guiada e o desafio permanecem independentes na aba. Alterações exploratórias são temporárias. |
| Fonte | Mantém o identificador jurídico e o estado editorial. O índice de usos é derivado das referências declaradas, com indicação da origem de cada uso. |

Os módulos continuam responsáveis pelos resultados jurídicos e cálculos que já modelam. O caso organiza a narrativa, as decisões didáticas e as justificativas. Se faltar uma premissa essencial, a etapa pede informação ou registra o limite do modelo. Uma resposta errada não se transforma em fato da etapa seguinte.

## Etapas e critérios de aceite

### 0 · Fixar a referência de compatibilidade

Atualizar a base, conferir os PRs pendentes e registrar a situação encontrada em testes reproduzíveis. Inventariar rotas, IDs, campos, chaves locais, tentativas, links de fontes e comportamento da Maré. Preparar dados fictícios para 100 e 500 entradas de catálogo, separados do acervo de produção.

**Aceite.** Registrar o resultado de `npm run verify` e as medições iniciais em 375 e 1.280 px. Demonstrar abertura de estudos antigos, cancelamento de exclusão e recuperação do estudo livre. Reproduzir a lacuna da etapa 1 na revisão efetivamente usada.

### 1 · Corrigir a rastreabilidade das fontes

O [#83](https://github.com/junior-aguiar-eng/Lume-Lab/pull/83) integrou os vínculos de contrastes, linhas normativas e etapas de casos. O [#84](https://github.com/junior-aguiar-eng/Lume-Lab/pull/84) integrou a ficha do estudante. A [etapa 3](2026-12-16-rastreabilidade.md#conferência-da-etapa-3) compara as revisões para orientar a análise humana.

**Depende de 0.** Começar pela [ficha da norma](https://github.com/junior-aguiar-eng/Lume-Lab/blob/6ed3891/js/ui/core.js#L210-L215). Reunir os usos em mensagens de regras e exercícios, diferenciando cada origem. Em entrega posterior, estender o índice aos contrastes, às linhas do tempo e às etapas de casos. Explicitar os conteúdos ainda sem referências estruturadas.

**Aceite.** Na referência auditada, reconciliar os 105 pares de fonte e módulo dos exercícios, inclusive os 14 omitidos. Preservar os usos anteriores e agrupar duplicatas. Conferir o art. 151 do CC em Invalidade e o art. 178 nos dois módulos civis. Se a base mudar, justificar diferenças no inventário.

**Revisão jurídica.** Uma mudança relevante de fonte ou regra deve listar os módulos, exercícios e etapas potencialmente atingidos e reabrir a revisão pertinente. Registrar hipóteses, exceções, vigência e eventual modulação. Somente o revisor humano registra a validação jurídica no PR.

### 2 · Separar a classificação da identidade

**Depende de 0.** Usar o [registro atual](https://github.com/junior-aguiar-eng/Lume-Lab/blob/6ed3891/js/kernel.js#L437-L455) para gerar o catálogo. Acrescentar assuntos e sinônimos sem duplicar regras ou manter outra lista manual de módulos. Manter a convenção de arquivos e as cinco áreas. Resolver destaques por ID explícito, eliminando a dependência da primeira família cadastrada.

**Aceite.** Todo módulo é localizável por ID e rota. A verificação detecta IDs e rotas duplicados, destino ausente e assunto inválido. Reordenar o catálogo e alterar o nome exibido preservam links diretos, estudos antigos e a entrada da Maré. Um módulo sem caso passa em todas as verificações.

### 3 · Tornar a navegação utilizável com centenas de entradas

**Depende de 2.** Manter o acesso direto aos laboratórios. Oferecer pesquisa local por título e sinônimo, com ou sem acento, filtros por área e assunto e uma entrada para casos. Mostrar resultados em lotes. Preservar a busca, a posição e o foco ao voltar. Evitar montar centenas de links ocultos no menu.

**Metas aprovadas.** Exibir até 24 resultados por lote inicial. Com 500 entradas, localizar um instituto por nome, abrir uma rota direta e voltar à lista filtrada por teclado. Conferir também zero resultados, nomes semelhantes e limpeza dos filtros. Medir a resposta da busca em 30 consultas aquecidas no mesmo ambiente, com meta inicial de 200 ms no percentil 95. Registrar ambiente e valores antes de transformar a meta em requisito de CI.

### 4 · Desvincular casos de famílias e preservar a Maré

**Depende de 1 e 2.** Executar após 3 para evitar alterações simultâneas na navegação. Dividir em duas entregas.

**4A · Contratos integrados pelo #70.** Os [testes Node](../../../tests/casos_integrados.js) exercitam o [contrato](../../DSL.md#62-casos-integrados) com Civil → Processo Civil → Civil e um segundo caso que reutiliza Invalidade. A consulta por módulo deve devolver dois casos para Invalidade, um para Tutelas e nenhum para PAD. Reordenar etapas conserva o destino por ID. Recusar identificadores repetidos, rotas ocupadas, fatos desconhecidos, entradas inválidas e referências ausentes. Reproduzir com `node js/tests/run.js`. Comparar o site com a main em `a4a6520`.

**4B · Migração integrada pelo [#72](https://github.com/junior-aguiar-eng/Lume-Lab/pull/72).** A [declaração da Maré](../../../js/data/caso-mare.js) identifica cada etapa e os fatos fornecidos. A [sessão](../../../js/ui/casos.js) controla a visita temporária, a restauração e o retorno à resposta. Os cálculos sucessórios e o desafio documental continuam específicos da história. Rotas preservadas em `#sucessoes-caso` e `#sucessoes-caso/desafio`. Comparar com a ARQ-3 em `a4a6520` e com a base da migração em `6856665`.

**Aceite.** Reexecutar as 3 variantes nas 4 etapas, com acerto, erro, restauração, retorno por teclado e histórico do navegador. Confirmar a independência de “A escritura das 16h”. Excluir uma tentativa somente após confirmação e preservar as demais. Testar duas etapas do mesmo módulo e um caso sintético entre áreas. A Maré permanece utilizável mesmo que o piloto seja adiado.

### 5 · Validar um caso entre Direito Civil e Processo Civil

**Parecer de 14/12/2026** · [O guindaste de Elisa](../../casos/guindaste.md), pontos V1 a V4 registrados no [#73](https://github.com/junior-aguiar-eng/Lume-Lab/pull/73).

**Piloto integrado em 16/12/2026.** Após o [#74](https://github.com/junior-aguiar-eng/Lume-Lab/pull/74), o [#76](https://github.com/junior-aguiar-eng/Lume-Lab/pull/76) ampliou, em narrativa separada, o exercício [A cessão do guindaste](https://github.com/junior-aguiar-eng/Lume-Lab/blob/6ed3891/js/modules/civil/invalidade.js#L24-L43). As duas versões já existentes continuam disponíveis.

| Etapa | Laboratório | Pergunta do estudante |
|---|---|---|
| 1 | Invalidade | Como qualificar o vício e qual fato determina o início do prazo? |
| 2 | Prescrição e decadência | O ajuizamento ocorreu no último dia ou depois dele? |
| 3 | Tutelas provisórias | Na variante tempestiva, que prova do risco de alienação justificaria pedir proteção cautelar? |
| 4 | Recursos e prazos | Dada uma decisão interlocutória expressa sobre a tutela e a intimação, qual via impugnativa e qual prazo examinar? |

A cessação da ameaça e a data de ajuizamento alimentam o cálculo. O risco de alienação, a prova disponível, a decisão e a intimação seguem as premissas aprovadas. A tempestividade isolada não demonstra urgência. A variante tardia termina na etapa 2 com explicação do recorte didático. Nenhuma etapa deverá inferir automaticamente o conteúdo da decisão judicial.

**Parecer.** A revisão humana de V1 a V4 abrange a narrativa, as alternativas, os fundamentos e as exclusões nas premissas indicadas. O #74 complementou as fontes e limitou o percurso tardio antes da implementação.

**Validação técnica.** Os testes cobrem a data de fronteira, a retirada de D4, o retorno à etapa correta e a consistência com os quatro laboratórios. Antes de propor outras narrativas, medir se o estudante consegue justificar o que mudou entre ramos.

### 6 · Decidir a distribuição com base em medições

**Medir desde 0, repetir após 3 e 5.** A simulação anterior chegou a 514 links de menu e 82.513 px de altura no celular com 500 registros. Esses números descrevem a navegação. Para avaliar carregamento, usar também amostras com volumes representativos de regras, textos legais e exercícios, separando dados simulados dos reais.

Medir tamanho bruto e comprimido do site, tempo até a primeira interação, memória e abertura de rotas em ambiente reproduzível. Comparar 14, 100 e 500 entradas, em início frio e uso repetido. Propor os limites de carregamento após a linha de base.

**Critério de decisão.** Se as metas acordadas forem atendidas, manter a distribuição atual. Se houver gargalo comprovado, testar primeiro no site estático o carregamento por área com catálogo e índice de fontes disponíveis desde a abertura. A partir da decisão de 16/12/2026, a distribuição e os testes de carga abrangem apenas o site estático.

## Integração e reversão

- Seguir a [governança](https://github.com/junior-aguiar-eng/Lume-Lab/blob/6ed3891/docs/governanca.md) e o [protocolo de continuidade](https://github.com/junior-aguiar-eng/Lume-Lab/blob/6ed3891/CONTRIBUTING.md). Após aprovação, registrar o plano e as decisões aceitas no projeto.
- Abrir PRs pequenos para a `main`. Criar cada branch dependente após o squash anterior e a conferência da nova base. Coordenar arquivos compartilhados com o Claude, em especial registro, testes, documentos e versão. O mantenedor decide a numeração e a integração.
- Executar testes dirigidos, `npm run check`, `git diff --check` e `npm run verify` antes da integração. Conferir CI na ponta do PR e na nova `main`. Examinar mudanças de referência antes de qualquer regeneração.
- Diante de perda de progresso, fonte incorreta, regressão de cálculo ou quebra de rota, interromper a sequência e corrigir ou reverter por PR. Evitar migração destrutiva de dados locais.
- Permanecem fora desta proposta novas disciplinas, novos motores jurídicos, contas, servidor, troca de framework, trilhas personalizadas e publicação do site.

## Referência da ARQ-0 · v0.2.67

- [x] Inventariar a base em `6ed3891` e medir o catálogo. Reproduzir com `npm run build` e `python tests/escala.py` no ambiente de testes. A saída JSON lista IDs, rotas, chaves, campos, exercícios e suas fontes por módulo. As cópias em memória ficam restritas ao ensaio.
- [x] Conferir as rotas históricas, a recuperação de um estudo com placar e os testes de exclusão e da Maré em `tests/fluxos_ui.py`. Ver resultados no PR de `chore/arq0-compatibilidade`.
- [x] Avaliação do primeiro bloco e aprovação da ARQ-3 pelo mantenedor em 14/12/2026. O parecer sobre a narrativa e os gabaritos consta da etapa 5.

| Entradas | Links no menu avulso | Cartões iniciais | Altura a 375 px | Altura a 1.280 px |
|---:|---:|---:|---:|---:|
| 14 reais | 28 | 16 | 8.763 px | 5.163 px |
| 100 no total | 114 | 102 | 21.800 px | 10.372 px |
| 500 no total | 514 | 502 | 82.513 px | 34.643 px |

Chromium 156, janela de 812 px de altura. O arquivo avulso ocupa 1.699.743 bytes. A base tem 180 campos e 105 pares únicos de fonte e laboratório nos exercícios. Desses, 14 só aparecem nos exercícios quando comparados com as mensagens de regras. Essa diferença entre origens permanece válida mesmo após a correção da ficha na ARQ-1.

A chave de estudo é `lume.lab.<id>` com estado e placar. A preferência do menu usa `lume.lab.menuLateral`. As três variantes da Maré, o desafio e as comparações A/B duram só na aba. Nenhuma migração prevista.

## Ensaio da ARQ-3 · navegação

A referência histórica usa a branch `feat/arq3-navegacao`. Para medir o site atual, executar `npm run build` e `python tests/escala.py`. Referência de 14/12/2026 em Linux x86-64, Chromium 156.0.8078.79 sem interface gráfica, Python 3.12.14 e Node 24.22.3. Janela com 812 px de altura. O arquivo avulso tem 1.716.439 bytes.

| Entradas | Links no menu | Cartões no catálogo por vez | Altura do início a 375 px | Altura do início a 1.280 px |
|---:|---:|---:|---:|---:|
| 14 reais | 5 | 14 | 5.621 px | 3.092 px |
| 100 no total | 5 | 24 | 5.621 px | 3.092 px |
| 500 no total | 5 | 24 | 5.621 px | 3.092 px |

O início teve 273 elementos em todas as medições. Com 500 entradas, o p95 foi de **33,9 ms a 375 px** e **35,1 ms a 1.280 px**. Após dez buscas de aquecimento, mediram-se 30 consultas por largura, do evento de entrada até o segundo quadro de animação, como aproximação da atualização visível. A saída em JSON conserva as amostras de cada execução. A meta de 200 ms continua indicativa, sem limite obrigatório na CI.

O ensaio abre por teclado uma rota do segundo lote e verifica a restauração da busca, do foco e da posição. As cópias usam o conteúdo dos módulos existentes. O custo de carregar centenas de conjuntos distintos de regras e textos continua em aberto.

## Ensaio da ARQ-5 · 16/12/2026

Com os dois casos integrados, o mesmo ensaio no Chromium 156 manteve cinco links de menu e a altura inicial de 5.621 px a 375 px e 3.092 px a 1.280 px nas três escalas. O primeiro lote trouxe 14 cartões reais ou 24 com 100 e 500 entradas. Com 500 entradas, o p95 das buscas foi de 33,5 ms e 33,6 ms, respectivamente. A simulação mede o catálogo com cópias em memória. O custo de centenas de conteúdos distintos e a aprendizagem com o piloto continuam em aberto.

## Ensaio da ARQ-6A

**Diagnóstico aprovado · 16/12/2026.** Na [base 07c06f2](https://github.com/junior-aguiar-eng/Lume-Lab/tree/07c06f2) o site abriu o catálogo em 206 ms. Com 500 laboratórios simulados, a mediana subiu para 1.049 ms e o JavaScript voltou a ser transferido em todas as cinco repetições. Depois da carga, as medianas de abertura dos dois casos permaneceram abaixo de 34 ms. O principal custo observado está na entrada no aplicativo. A [ARQ-6B](2026-12-16-arq6b.md) compara o peso dos módulos e das fontes.

### Volume e transferência

As medições dos dois formatos abaixo são o registro histórico do [#78](https://github.com/junior-aguiar-eng/Lume-Lab/tree/dbe643f). A comparação com o avulso foi encerrada. Os comandos atuais exercitam apenas o site.

| Laboratórios | Regras | Exercícios | Fichas | Textos | Site bruto | Site gzip | HTML avulso |
|---|---:|---:|---:|---:|---:|---:|---:|
| 14 reais | 329 | 66 | 423 | 219 | 1,62 MB | 0,41 MB | 1,78 MB |
| 100 no total | 2.379 | 480 | 3.021 | 1.564 | 8,10 MB | 1,73 MB | 8,27 MB |
| 500 no total | 11.775 | 2.360 | 15.107 | 7.821 | 38,07 MB | 7,82 MB | 38,23 MB |

MB decimais. O site soma os corpos do HTML, CSS e JS, comprimidos individualmente na coluna gzip. Na segunda visita, com 14 e 100 laboratórios, o Chromium reaproveitou CSS e JS e recebeu apenas 685 bytes de HTML. Com 500, reaproveitou o CSS e recebeu 7.803.240 bytes, dos quais 7.802.555 eram JS. O ensaio registra a transferência efetiva. A causa da diferença de cache e o comportamento em outros navegadores permanecem em aberto.

### Abertura e memória

| Formato | Laboratórios | Primeira visita, ms (mín.–máx.) | Repetição, ms | Heap no catálogo, MB | Heap após rotas, MB |
|---|---:|---:|---:|---:|---:|
| Site | 14 | 206 (186–262) | 209 | 2,61 | 2,82 |
| Site | 100 | 383 (351–432) | 345 | 5,62 | 5,83 |
| Site | 500 | 1.049 (835–1.589) | 943 | 18,96 | 19,15 |
| Avulso | 14 | 217 (202–257) | 209 | 2,67 | 2,88 |
| Avulso | 100 | 444 (408–504) | 461 | 5,68 | 5,89 |
| Avulso | 500 | 1.402 (1.259–1.496) | 1.311 | 19,01 | 19,21 |

Medianas de cinco pares por combinação, 60 visitas. Cada par começa com contexto novo e abre uma segunda página no mesmo contexto. O relógio parte do início da navegação e termina após o clique automático em **Laboratórios** e a exibição do catálogo. Duas chamadas a `requestAnimationFrame` dão oportunidade de pintura. A medição inclui a inicialização e a interação, sem o tempo de leitura humana.

O heap é a memória JS em uso na primeira visita após coleta de lixo forçada, medida pelo Chromium. Exclui o restante do processo. Antes da coleta, o catálogo do site com 500 chegou a **35,01 MB de mediana**. Essa amostra não mede o pico.

| Rota após o catálogo | Faixa das medianas entre escalas, formatos e visitas |
|---|---:|
| Invalidade do negócio jurídico | 25,4–27,9 ms |
| O guindaste de Elisa | 22,9–31,4 ms |
| O arquivo da Maré | 33,1–33,7 ms |
| Último laboratório do registro, variável por escala | 33,0–33,3 ms |

As rotas foram abertas nessa ordem, por mudança de hash, com verificação do destino e dois quadros de animação. Os dois casos são os reais em todas as escalas. Não se mediu o crescimento do número de casos.

### Reprodução e limites

Na raiz, use Node 24, Python 3.12, as [dependências de teste](../../../tests/requirements.txt) e Chromium. Referência em Linux x86-64, Node 24.22.3, Python 3.12.14, Chromium 156.0.8078.79 sem interface, 1.280 × 812 px. A execução usou `CHROMIUM_PATH=/usr/bin/chromium`. Omita a variável para usar o Chromium do Playwright. Evite concorrer com a suíte de regressão durante a medição.

```sh
npm run check
python tests/carga.py > /tmp/lume-arq6a.json
```

O [ensaio](../../../tests/carga.py) lê o site compilado sem alterar `dist`. O JSON inclui cada visita, medianas, ambiente, inventário e bytes. Para uma conferência rápida, use `--pares 1`. Os tempos variam entre máquinas e execuções. O servidor temporário em 127.0.0.1 entrega o site com gzip e permite cache dos recursos por uma hora. A medição local não representa uma conexão de internet ou um celular real.

Ao contrário do ensaio de busca, o [gerador](../../../tests/carga_acervo.js) acrescenta ao código entregue declarações independentes antes do boot. Repete os 14 modelos em ordem, com novos identificadores, regras, exercícios e um volume proporcional de fichas e textos. O último lote parcial reutiliza referências da base quando necessário. Os 14 reais permanecem intactos. Os dados expandidos existem apenas no ensaio. A serialização pode expandir estruturas originalmente compartilhadas, enquanto a repetição de redações pode favorecer compressão e reúso de strings. Os valores de 100 e 500 representam cenários de carga, sem prever o peso exato de conteúdo jurídico inédito.

### Limites propostos para discussão

- Reavaliar o carregamento se a mediana local até o catálogo superar **1 segundo** ou se o site inicial ultrapassar **2 MB gzip**. Este volume sozinho exige cerca de 1,6 s em um enlace ideal de 10 Mbit/s. O limite de 1 s é uma referência de espera local, cerca de cinco vezes a mediana atual.
- Acompanhar separadamente as rotas já carregadas, com referência inicial de **200 ms**, e o reaproveitamento do JS em novas visitas. Antes de fixar um teto de memória, repetir em aparelho de capacidade limitada.
- Os dois formatos com 100 ficaram abaixo do tempo proposto. Com 500, ambos passaram de 1 segundo na primeira visita e o site ultrapassou 2 MB gzip. A proposta da ARQ-6B usa estes limites como referências experimentais. Nenhum limite foi incorporado à CI.
