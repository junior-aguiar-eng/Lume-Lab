# LUME Lab v0.2.72

Em Direito Penal, a calculadora de dosimetria fica em `#penal-dosimetria`. A lógica está em `js/domain/dosimetria.js` e a interface em `js/ui/dosimetria.js`. O cálculo é pedagógico e adota 30 dias por mês. As extensões dose-*.js tratam do histórico, das fases, do regime e da prescrição por crime. A linha do tempo pressupõe consumação como termo inicial, causas suspensivas previamente delimitadas e fatos desde 06/05/2010. A parte executória é restrita ao recorte indicado na tela. Não abrange a liquidação da execução nem leis especiais.

Projeto independente de estudo jurídico interativo. Catorze laboratórios em cinco áreas (Sucessões reúne quatro sublaboratórios e as calculadoras), motor de regras declarativo, base normativa com status de conferência e quatro camadas de teste.

## Exclusão de testes e simulações

Toda atividade que guarda uma simulação, resposta ou tentativa deve permitir ao estudante excluí-la no próprio contexto. Identifique o alvo, explique o alcance e mantenha **Cancelar** e **Confirmar exclusão** lado a lado. O foco inicial fica em Cancelar. Esc fecha o diálogo. Depois de excluir, leve o foco a uma ação disponível. Reutilize `UI.excluir` de `js/ui/core.js`.

| Contexto | O que se pode excluir | O que permanece |
|---|---|---|
| Comparar cenários A e B | Uma cópia por vez | A outra cópia e as variáveis atuais |
| Dosimetria | Cenário A, simulação atual ou prazos de um crime, inclusive pausados | A exclusão de A preserva a ficha atual. A exclusão da simulação atual preserva A. A exclusão dos prazos preserva as penas e os demais crimes |
| Caso Maré | Tentativa de uma variante ou tentativa do desafio, inclusive o parecer | Outras variantes e atividades independentes |
| Recordação ativa | Histórico de uma questão, de um caso prático ou da recordação do laboratório | As previsões, as variáveis e os outros laboratórios |
| Prever antes de ver o resultado | Histórico de previsões do laboratório | A recordação e os cenários |

O navegador armazena contadores agregados de acertos e respostas por identificador. Não há registro individual das tentativas antigas. A exclusão de uma questão abrange seu histórico acumulado. A comparação A/B e as tentativas da Maré duram só na aba. Use métodos do armazenamento do laboratório e mantenha as demais chaves intactas. Teste o cancelamento, a confirmação, o retorno por teclado e, para dados persistentes, a recarga. Os testes automatizados do projeto e o conteúdo dos exemplos continuam disponíveis.

## Comparar penas e prazos

Em **Duas condenações**, os dois registros pertencem ao histórico de Júlia. Há um único crime em julgamento. Duplique a ficha para testar um segundo fato independente. Guarde A, mude só a confissão do crime 2 e compare as três fases. Atualize A antes de experimentar uma diminuição. Cada ficha mantém a correspondência com A mesmo quando muda de posição. Escolher outro exemplo ou recarregar a página encerra a comparação.

O prazo individual considera a primeira contagem superada ou, se nenhuma venceu, o último trecho. O último dia ainda cabe no prazo. A partir do dia seguinte o modelo indica superação. Os testes de `tests/dose_prazos.js` confrontam os trechos da pretensão punitiva com `#penal-prescricao` usando os mesmos marcos e penas representáveis nas duas telas. O laboratório usa meios anos e trata a suspensão por edital. A calculadora recebe períodos já delimitados, aceita marcos adicionais e inclui um recorte executório. Não arredonde a pena para forçar equivalência entre telas.

## Estudar Sucessões

- **Sucessão em geral** trata da abertura, da legitimação, da aceitação e renúncia, da indignidade e da cessão.
- **Sucessão legítima** trata da ordem de vocação. Inclui as matrizes de cenários, o mapa normativo, as memórias de cálculo e a simulação nominativa da 4ª classe.
- **Sucessão testamentária** trata da validade, das formas e da deserdação. O quadro de formas e a árvore compartilham o cenário.
- **Inventário e partilha** trata dos procedimentos e dos ritos. A árvore da via extrajudicial e o quadro de ritos compartilham os fatos editados.

Cada instituto oferece um único acesso às abas Partilha, Legítima, Prazos e Colaterais na central **Calculadoras de sucessões** (`#sucessoes-calculadoras`).

### O arquivo da Maré

Abra `#sucessoes-caso` e responda à pergunta da etapa. O link de exploração abre o laboratório com os fatos relevantes daquela variante. **Restaurar fatos do caso** desfaz as alterações da visita. **Voltar ao caso** leva à resposta e à explicação. As três tentativas são independentes e duram até recarregar ou fechar a aba.

A visita é temporária. Os demais campos, como datas auxiliares, servem para experimentar o simulador. Na compra do estúdio, o legado representa 53⅓% da herança. O simulador de percentuais inteiros usa 53% para ilustrar a redução. A conta em reais do caso preserva o excesso exato de R$ 15 mil.

**A escritura das 16h** é um desafio opcional dentro da etapa atual. Escolha duas diligências, examine os documentos recebidos e revise a minuta antes de consultar o espelho. A conferência aritmética é independente da avaliação jurídica. O parecer escrito serve à autoavaliação. O desafio e o percurso guiado preservam as respostas um do outro na aba.

## Padrão de ações horizontais

Em todo o LUME Lab, agrupe os botões que atuam sobre a mesma tarefa em **uma única linha horizontal**, inclusive no celular. Em “A escritura das 16h”, **Protocolar diligências** e **Voltar à etapa do caso** ficam lado a lado. A regra vale para ações como avançar, voltar, enviar, restaurar e refazer. As alternativas de questões, listas de seleção e campos de formulário conservam a disposição adequada à leitura.

- Use um contêiner flexível sem quebra de linha e mantenha a ordem visual igual à ordem de foco. O texto pode ocupar duas linhas dentro do botão. Preserve o rótulo completo e o foco visível.
- Quando um grupo extenso não couber, limite a rolagem horizontal à faixa de ações. Mantenha a ação selecionada visível e a página sem transbordamento.
- Verifique no desktop e em 375 px. Para pares de ações, confira também em 320 px. Percorra a faixa com Tab e Shift+Tab e acione os controles por teclado. A referência é `.mare-acoes` em `css/lab.css` e o teste `test_desafio_dentro_da_mare` em `tests/fluxos_ui.py`.

## Localizar usos de uma fonte

Na ficha da fonte, **Usada em** reúne um link por laboratório com os papéis de regra, exercício, contraste na leitura literal ou na aplicação e evolução normativa. A explicação jurídica fica na seção de contraste. **Casos integrados** traz um link por história, mesmo quando a fonte se repete em etapas distintas. O link abre a entrada normal ou retoma a tentativa da aba.

A primeira consulta deriva o resumo de estudo com `LUME.criarUsosFicha` e o mantém em memória, sem etapas, variantes ou respostas. Cada grupo pode ser aberto ou fechado com Enter ou Espaço. Grupos com mais de três destinos começam recolhidos. Esc fecha a ficha e devolve o foco a quem a abriu.

A fila editorial e a contagem de normas conservam o recorte de regras e exercícios em `LUME.usosPorNorma`. O registro deriva esses vínculos de `rules[].say[].b`, `views[].rounds[].basis` e dos exercícios de `caseGroups`.

Para a **revisão interna**, use os comandos abaixo na raiz do projeto.

- `node scripts/fontes.js` conta fontes e pares distintos de fonte e laboratório a cada ampliação do recorte.
- `node scripts/fontes.js cpc219` mostra os usos de uma ficha. Em `laboratorios`, cada módulo reúne regras, exercícios, contrastes por papel e linhas normativas por período. Em `casos`, cada etapa conserva a história, a revisão, o módulo e as variantes que permitem alcançá-la. Para contar pares, o inventário usa o módulo da etapa uma vez por fonte, mesmo se houver também um uso direto.
- `node tests/indice_fontes.js` confere os vínculos com os registros do acervo. A suíte completa também executa esse teste.

A consulta roda em memória, fora do site, sem ler tentativas do estudante nem alterar o estado editorial. Citações livres, mapas e calculadoras exigem conferência separada. Uma ficha sem resultados pode ter usos nesses recursos.

## Comparar o impacto nas fontes

Para preparar a revisão jurídica de um PR, rode o [relatório](../scripts/impacto-fontes.js) na raiz do repositório. Use apenas commits de confiança. O comando executa os scripts de registro de cada revisão em memória. Requer que os dois commits estejam disponíveis localmente e ignora alterações sem commit.

```sh
git fetch origin
node scripts/impacto-fontes.js "$(git merge-base origin/main HEAD)" HEAD
```

O primeiro argumento indica a base. O segundo assume `HEAD` se omitido. Para outro destino, substitua `origin/main` pela branch de destino do PR. O exemplo usa o ancestral comum para isolar as mudanças propostas. A saída em Markdown identifica os dois commits. Revise o resultado e inclua no PR os itens pertinentes. O comando não publica conteúdo nem altera arquivos.

- Confira as fichas incluídas, retiradas e alteradas, os campos modificados e as pendências das fichas afetadas na revisão proposta. Os usos mantidos também precisam de atenção quando muda a fonte.
- Em **Textos oficiais e destinos de leitura**, confira transcrições, remissões dos contrastes e blocos da lei seca. Só `normaTexto` associa uma transcrição a uma ficha. As referências de um artigo podem afetar várias fichas.
- Uma referência inexistente ou um registro incompatível interrompe a comparação. Verifique o erro antes de concluir que o impacto é nulo. Os dois lados usam o mesmo indexador local. As [comparações históricas](superpowers/plans/2026-12-16-rastreabilidade.md#conferência-da-etapa-3) cobrem o catálogo da Maré desde o #72 e os percursos por variante do #74 em diante.

O relatório compara as fontes e os vínculos declarados. Revise separadamente regras e exercícios cujo conteúdo mudou sob os mesmos IDs e fontes, além de mapas, calculadoras e citações livres. Mudanças relevantes reabrem a revisão conforme a [governança](governanca.md#curadoria-jurídica). O revisor humano registra a decisão no PR. O comando não modifica estados editoriais.

## Regenerar os vínculos normativos

Execute `python tools/gerar_textos.py --offline` para reconstruir os vínculos e a lei seca a partir do acervo versionado e das fontes manuais. A geração preserva as datas de consulta. Para cada entrada manual, registre em `conf` a data documentada da conferência no formato AAAA-MM-DD. Se faltar evidência, mantenha a ficha pendente. O gerador recusa entradas manuais sem data. Confira o diff de `js/data/textos.js` e rode `npm run verify`.

## Estrutura

```
index.html                 entrada de desenvolvimento e ordem dos scripts
css/lab.css                estilos (claro/escuro, responsivo, movimento reduzido)
js/kernel.js               utilidades, DSL, motor, store, registro, validador
js/data/normas.js          base normativa e registro de conferência
js/domain/calc.js          calculadoras puras (prazos, dias úteis, partilha)
js/domain/sucessao.js      calculadoras de sucessão: legítima, situação dos herdeiros, colaterais e prazos
js/ui/calc-sucessao.js     interface das calculadoras de legítima, colaterais e prazos
js/ui/sucessoes.js         laboratório-mãe de Sucessões e página das calculadoras (#sucessoes, #sucessoes-calculadoras)
js/modules/*/*.js            catorze laboratórios (configuração, regras, visões, testes)
js/ui/*.js                 componentes e páginas
js/tests/run.js            executor no Node
js/tests/unit.js           unitários do núcleo
js/tests/mutation.js       teste de mutação e regressão de referência
js/tests/referencia.js     referência gerada (não editar à mão)
tests/fluxos_ui.py         fluxos de estudo, casos e navegação no site compilado (Playwright)
tests/contraste_ui.py      contraste entre lei e jurisprudência na interface, com divergência de exemplo (Playwright)
tests/ui_smoke.py          teste de interface com asserções (Playwright, opcional)
tests/regressao_v0212.py   regressão dos defeitos da depuração de 11/12/2026 (Playwright)
tests/calculadoras_sucessao.py  partilha ampliada, legítima e prazos pela interface (Playwright)
tests/testamentaria_ui.py   sublaboratório de Sucessão testamentária pela interface (Playwright)
tests/sucessaogeral_ui.py   sublaboratório de Sucessão em geral pela interface (Playwright)
tests/inventario_ui.py      sublaboratório de Inventário e partilha pela interface (Playwright)
tools/gerar_textos.py      gerador editorial do texto literal (rede ou --offline)
js/data/textos.js          texto literal e lei seca por instituto (gerado)
docs/                      esta documentação
```

## Executar

Abra `index.html` no navegador. Para os testes: `node js/tests/run.js` (Node 24 ou superior, sem instalar nada). Detalhes em [DSL.md](DSL.md), seção 9. Relatórios: [v0.2.0](RELATORIO-v0.2.0.md), [v0.2.1](RELATORIO-v0.2.1.md), [v0.2.3](RELATORIO-v0.2.3.md), [v0.2.9](RELATORIO-v0.2.9.md); mutantes: [classificação](MUTANTES-v0.2.1.md).

## Conferir a distribuição

Execute `npm run build` e `npm run preview` para conferir o site em `http://127.0.0.1:4175/`. A única entrega é `dist/site`. O `index.html` da raiz continua sendo a entrada de desenvolvimento e inclui os painéis técnicos. Os testes de interface usam o site compilado e bloqueiam requisições externas.

## Catálogo de laboratórios

O próprio módulo declara a pergunta de entrada (`pergunta`), uma lista não vazia de IDs de `assuntos` e uma lista de `termos` com sinônimos, siglas ou expressões de consulta. Use o vocabulário de `LUME.registry.assuntos`. O mesmo assunto pode reunir várias áreas. Por exemplo, `prazos` abrange Prescrição civil e Recursos.

Use `LUME.registry.get(id)` para resolver o ID e `LUME.registry.byRoute(rota)` para a rota sem cerquilha. O catálogo gerado por `LUME.registry.catalogo()` contém mapas `porArea`, `porAssunto` e `porRota` com referências aos módulos. A classificação é declarada antes da inicialização. A entrada em destaque usa o ID de família em `registry.destaque`. Uma família e um caso integrado são opcionais para o laboratório.

Preserve o ID, a rota e os IDs das questões ao alterar classificação ou título. A chave local depende do ID do laboratório. Não mantenha outra lista de institutos na interface.

## Acrescentar um instituto

1. Cadastre as normas em `js/data/normas.js` (ficam `pendente` até a conferência).
2. Escreva o módulo em `js/modules/<área>/` com os metadados do catálogo e inclua o script em index.html.
3. Escreva casos a partir da lei, com `msgs`, `nomsgs` e pelo menos um caso negativo.
4. Rode `AVISOS=1 node js/tests/run.js` até zerar erros e avisos; rode `--mutacao` e escreva casos para os sobreviventes relevantes.
5. Revise o resultado e gere a referência com `node js/tests/run.js --gerar-referencia`. Para atualizar apenas um módulo, use por exemplo `node js/tests/run.js civil.prescricao --gerar-referencia`. Examine as diferenças e rode `npm run verify`.
