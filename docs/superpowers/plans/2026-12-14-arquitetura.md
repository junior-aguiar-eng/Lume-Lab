# LUME Lab · Plano de arquitetura para expansão do acervo

**Plano aprovado pelo mantenedor em 14/12/2026 (UTC) · ARQ-5 em revisão**

Base de análise · [v0.2.67, main em 6ed3891](https://github.com/junior-aguiar-eng/Lume-Lab/tree/6ed3891) · 14 laboratórios, 5 áreas, 66 exercícios e 1 caso integrado. O [PR #65](https://github.com/junior-aguiar-eng/Lume-Lab/pull/65) do Claude estava em rascunho e ficou fora dessa base.

## Decisão central

Cada laboratório deve funcionar sozinho. O estudante encontra o instituto por área, assunto ou busca. Ao abrir uma história, percorre uma sequência de decisões que pode atravessar áreas e voltar a um laboratório já visitado. A qualidade de um caso depende do que se aprende ao relacionar as etapas. Não haverá meta de incluir todos os laboratórios em narrativas.

**Limite da execução.** O mantenedor aprovou os contratos da [ARQ-4A](https://github.com/junior-aguiar-eng/Lume-Lab/pull/70) e autorizou a migração da Maré. O mantenedor aprovou V1 a V3 e condicionou V4 às fontes e ao bloqueio do percurso tardio. A programação do caso aguarda esses pré-requisitos e autorização.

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

**4A · Contratos integrados pelo #70.** Os [testes Node](../../../tests/casos_integrados.js) exercitam o [contrato](../../DSL.md#62-casos-integrados) com Civil → Processo Civil → Civil e um segundo caso que reutiliza Invalidade. A consulta por módulo deve devolver dois casos para Invalidade, um para Tutelas e nenhum para PAD. Reordenar etapas conserva o destino por ID. Recusar identificadores repetidos, rotas ocupadas, fatos desconhecidos, entradas inválidas e referências ausentes. Reproduzir com `node js/tests/run.js`. Comparar as duas distribuições com a main em `a4a6520`.

**4B · Migração integrada pelo [#72](https://github.com/junior-aguiar-eng/Lume-Lab/pull/72).** A [declaração da Maré](../../../js/data/caso-mare.js) identifica cada etapa e os fatos fornecidos. A [sessão](../../../js/ui/casos.js) controla a visita temporária, a restauração e o retorno à resposta. Os cálculos sucessórios e o desafio documental continuam específicos da história. Rotas preservadas em `#sucessoes-caso` e `#sucessoes-caso/desafio`. Comparar com a ARQ-3 em `a4a6520` e com a base da migração em `6856665`.

**Aceite.** Reexecutar as 3 variantes nas 4 etapas, com acerto, erro, restauração, retorno por teclado e histórico do navegador. Confirmar a independência de “A escritura das 16h”. Excluir uma tentativa somente após confirmação e preservar as demais. Testar duas etapas do mesmo módulo e um caso sintético entre áreas. A Maré permanece utilizável mesmo que o piloto seja adiado.

### 5 · Validar um caso entre Direito Civil e Processo Civil

**Parecer de 14/12/2026** · [O guindaste de Elisa](../../casos/guindaste.md), pontos V1 a V4 registrados no [#73](https://github.com/junior-aguiar-eng/Lume-Lab/pull/73).

**Implementação autorizada em 16/12/2026.** Após o [#74](https://github.com/junior-aguiar-eng/Lume-Lab/pull/74), a branch `feat/arq5-guindaste` amplia, em narrativa separada, o exercício [A cessão do guindaste](https://github.com/junior-aguiar-eng/Lume-Lab/blob/6ed3891/js/modules/civil/invalidade.js#L24-L43). As duas versões já existentes continuam disponíveis.

| Etapa | Laboratório | Pergunta do estudante |
|---|---|---|
| 1 | Invalidade | Como qualificar o vício e qual fato determina o início do prazo? |
| 2 | Prescrição e decadência | O ajuizamento ocorreu no último dia ou depois dele? |
| 3 | Tutelas provisórias | Na variante tempestiva, que prova do risco de alienação justificaria pedir proteção cautelar? |
| 4 | Recursos e prazos | Dada uma decisão interlocutória expressa sobre a tutela e a intimação, qual via impugnativa e qual prazo examinar? |

A cessação da ameaça e a data de ajuizamento alimentam o cálculo. O risco de alienação, a prova disponível, a decisão e a intimação seguem as premissas aprovadas. A tempestividade isolada não demonstra urgência. A variante tardia termina na etapa 2 com explicação do recorte didático. Nenhuma etapa deverá inferir automaticamente o conteúdo da decisão judicial.

**Antes de programar.** Submeter narrativa, cronologia, documentos fictícios, alternativas, fontes oficiais, gabaritos, hipóteses excluídas e tratamento de fatos insuficientes. Exigir decisão humana identificável sobre esses itens. Se faltar capacidade em um módulo, delimitar a hipótese ou propor a ampliação separadamente.

**Após validação específica.** Implementar um único caso. Testar mudança de um fato por vez, data de fronteira, ausência de prova, retorno à etapa correta e consistência com cada laboratório. Medir se o estudante consegue justificar o que mudou entre ramos antes de propor outras narrativas.

### 6 · Decidir a distribuição com base em medições

**Medir desde 0, repetir após 3 e 5.** A simulação anterior chegou a 514 links de menu e 82.513 px de altura no celular com 500 registros. Esses números descrevem a navegação. Para avaliar carregamento, usar também amostras com volumes representativos de regras, textos legais e exercícios, separando dados simulados dos reais.

Medir tamanho bruto e comprimido do site, tamanho do arquivo avulso, tempo até a primeira interação, memória e abertura de rotas em ambiente reproduzível. Comparar 14, 100 e 500 entradas, em início frio e uso repetido. Propor os limites de carregamento após a linha de base.

**Critério de decisão.** Se as metas acordadas forem atendidas, manter a distribuição atual. Se houver gargalo comprovado, testar primeiro no site estático o carregamento por área com catálogo e índice de fontes disponíveis desde a abertura. A versão de arquivo único deve continuar plenamente utilizável sem rede. Qualquer mudança de formato offline exige decisão própria.

## Integração e reversão

- Seguir a [governança](https://github.com/junior-aguiar-eng/Lume-Lab/blob/6ed3891/docs/governanca.md) e o [protocolo de continuidade](https://github.com/junior-aguiar-eng/Lume-Lab/blob/6ed3891/CONTRIBUTING.md). Após aprovação, registrar o plano e as decisões aceitas no projeto.
- Abrir PRs pequenos para a `main`. Criar cada branch dependente após o squash anterior e a conferência da nova base. Coordenar arquivos compartilhados com o Claude, em especial registro, testes, documentos e versão. O mantenedor decide a numeração e a integração.
- Executar testes dirigidos, `npm run check`, `git diff --check` e `npm run verify` antes da integração. Conferir CI na ponta do PR e na nova `main`. Examinar mudanças de referência antes de qualquer regeneração.
- Diante de perda de progresso, fonte incorreta, regressão de cálculo ou quebra de rota, interromper a sequência e corrigir ou reverter por PR. Evitar migração destrutiva de dados locais.
- Permanecem fora desta proposta novas disciplinas, novos motores jurídicos, contas, servidor, troca de framework, trilhas personalizadas e publicação do site.

## Referência da ARQ-0 · v0.2.67

- [x] Inventariar a base em `6ed3891` e medir o catálogo. Reproduzir com `npm run offline` e `python tests/escala.py` no ambiente de testes. A saída JSON lista IDs, rotas, chaves, campos, exercícios e suas fontes por módulo. As cópias em memória ficam restritas ao ensaio.
- [x] Conferir as rotas históricas, a recuperação de um estudo com placar e os testes de exclusão e da Maré em `tests/html_avulso.py`. Ver resultados no PR de `chore/arq0-compatibilidade`.
- [x] Avaliação do primeiro bloco e aprovação da ARQ-3 pelo mantenedor em 14/12/2026. O parecer sobre a narrativa e os gabaritos consta da etapa 5.

| Entradas | Links no menu avulso | Cartões iniciais | Altura a 375 px | Altura a 1.280 px |
|---:|---:|---:|---:|---:|
| 14 reais | 28 | 16 | 8.763 px | 5.163 px |
| 100 no total | 114 | 102 | 21.800 px | 10.372 px |
| 500 no total | 514 | 502 | 82.513 px | 34.643 px |

Chromium 156, janela de 812 px de altura. O arquivo avulso ocupa 1.699.743 bytes. A base tem 180 campos e 105 pares únicos de fonte e laboratório nos exercícios. Desses, 14 só aparecem nos exercícios quando comparados com as mensagens de regras. Essa diferença entre origens permanece válida mesmo após a correção da ficha na ARQ-1.

A chave de estudo é `lume.lab.<id>` com estado e placar. A preferência do menu usa `lume.lab.menuLateral`. As três variantes da Maré, o desafio e as comparações A/B duram só na aba. Nenhuma migração prevista.

## Ensaio da ARQ-3 · navegação

Na branch `feat/arq3-navegacao`, executar `npm run offline` e `python tests/escala.py`. Referência de 14/12/2026 em Linux x86-64, Chromium 156.0.8078.79 sem interface gráfica, Python 3.12.14 e Node 24.22.3. Janela com 812 px de altura. O arquivo avulso tem 1.716.439 bytes.

| Entradas | Links no menu | Cartões no catálogo por vez | Altura do início a 375 px | Altura do início a 1.280 px |
|---:|---:|---:|---:|---:|
| 14 reais | 5 | 14 | 5.621 px | 3.092 px |
| 100 no total | 5 | 24 | 5.621 px | 3.092 px |
| 500 no total | 5 | 24 | 5.621 px | 3.092 px |

O início teve 273 elementos em todas as medições. Com 500 entradas, o p95 foi de **33,9 ms a 375 px** e **35,1 ms a 1.280 px**. Após dez buscas de aquecimento, mediram-se 30 consultas por largura, do evento de entrada até o segundo quadro de animação, como aproximação da atualização visível. A saída em JSON conserva as amostras de cada execução. A meta de 200 ms continua indicativa, sem limite obrigatório na CI.

O ensaio abre por teclado uma rota do segundo lote e verifica a restauração da busca, do foco e da posição. As cópias usam o conteúdo dos módulos existentes. O custo de carregar centenas de conjuntos distintos de regras e textos continua em aberto.

## Ensaio da ARQ-5 · 16/12/2026

Com os dois casos integrados, o mesmo ensaio no Chromium 156 manteve cinco links de menu e a altura inicial de 5.621 px a 375 px e 3.092 px a 1.280 px nas três escalas. O primeiro lote trouxe 14 cartões reais ou 24 com 100 e 500 entradas. Com 500 entradas, o p95 das buscas foi de 33,5 ms e 33,6 ms, respectivamente. A simulação mede o catálogo com cópias em memória. O custo de centenas de conteúdos distintos e a aprendizagem com o piloto continuam em aberto.
