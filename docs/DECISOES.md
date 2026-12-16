# Decisões permanentes do LUME Lab

Estas decisões orientam entregas no computador e na nuvem. Ao rever uma decisão, registre aqui a mudança, a razão e o PR correspondente. Mantenha o andamento das tarefas em [STATUS.md](STATUS.md).

## Produto e arquitetura

- O LUME Lab tem repositório, acervo e evolução próprios, separados do LUME. O código é público. A publicação do site permanece desligada até autorização expressa do mantenedor.
- Em 16/12/2026 o mantenedor definiu o site estático como única entrega. A retirada do HTML avulso elimina a segunda compilação e concentra os testes na versão destinada aos estudantes. A decisão vale também para as etapas de arquitetura. Preserve os links diretos, os identificadores e o progresso local. O Git sincroniza arquivos versionados. Os dados de estudo do navegador ficam no dispositivo.
- Mantenha as fontes, regras, cálculos e interface nas camadas descritas no [guia técnico](README.md) e nos [contratos dos módulos](DSL.md). Preserve as cinco áreas e o escopo do [roteiro](ROADMAP.md).
- [Arquitetura do acervo](superpowers/plans/2026-12-14-arquitetura.md), aprovada em 14/12/2026 (UTC). Preservar a autonomia de cada laboratório e separar sua classificação do ID. Casos podem atravessar áreas e reutilizar módulos. Um laboratório pode participar de vários casos ou de nenhum.
- Em 16/12/2026 o mantenedor aprovou o [experimento da ARQ-6C](https://github.com/junior-aguiar-eng/Lume-Lab/pull/81) e adiou a adoção do carregamento por assunto. O site preserva a distribuição atual. Uma mudança futura exige nova autorização.
- Navegação aprovada em 14/12/2026. O menu tem cinco destinos (Início, Laboratórios, Casos integrados, Calculadoras e Sobre o projeto). A busca local combina área e assunto, exibe até 24 resultados por página e preserva o retorno ao resultado. A consulta fica na memória da aba, fora da URL e do armazenamento persistente. A exploração iniciada na Maré conserva o retorno à etapa.
- Casos integrados · proposta aprovada em 14/12/2026. Identificar cada etapa dentro do caso, mesmo que repita um módulo. Resolver por caso, revisão, variante e etapa. Derivar os vínculos a partir das etapas. Com os [contratos aprovados no #70](https://github.com/junior-aguiar-eng/Lume-Lab/pull/70), o mantenedor autorizou a migração da Maré. Manter a [tentativa](DSL.md#62-casos-integrados) na aba e a exploração temporária separada do estudo livre. A ARQ-4B foi integrada pelo [#72](https://github.com/junior-aguiar-eng/Lume-Lab/pull/72).
- ARQ-5 · Parecer do mantenedor em 14/12/2026 sobre o [#73](https://github.com/junior-aguiar-eng/Lume-Lab/pull/73). A versão tardia do guindaste termina na segunda etapa. Liberar os laboratórios civis depois da resposta sobre o prazo. D4 sustenta a análise do risco e D5 fornece a decisão expressa. Preservar o fechamento sem gravar texto livre. O [#74](https://github.com/junior-aguiar-eng/Lume-Lab/pull/74) atendeu às condições sobre as fontes e a restrição do percurso por variante. Em 16/12/2026, o mantenedor autorizou implementar este piloto.

## Experiência de estudo

- Agrupe ações da mesma tarefa em uma linha horizontal, inclusive no celular. As alternativas de questões seguem o formato mais legível. Consulte o [padrão de ações](README.md#padrão-de-ações-horizontais).
- Ofereça um único acesso por destino. Na central de Sucessões, partilhas, prazos e colaterais continuam acessíveis dentro da calculadora. Preserve rotas antigas mesmo quando retirar atalhos redundantes.
- Toda simulação, tentativa ou comparação guardada pelo estudante precisa de exclusão no próprio contexto. Identifique o que será apagado, permita cancelar e preserve os demais estudos. Explique quando o histórico contém apenas totais acumulados.
- Para estudantes avançados, construa casos em que um fato ou uma prova mude a solução. Peça uma decisão fundamentada, apresente alternativas plausíveis e explique o efeito da premissa alterada. Diferencie erro jurídico de erro aritmético e mostre como refazer a conta.
- No contraste, use “Como se aplica na prática?” e identifique a origem da resposta. A aplicação pode decorrer de norma administrativa, como em [Inventário, I-2](contraste/civil-inventario.md#i-2--escritura-com-interessado-incapaz). Decisão do mantenedor em 12/12/2026.
- A página inicial apresenta o site e as ferramentas ao estudante. Números de conferência de fontes, casos de teste, estados das normas e outras notas de desenvolvimento ficam na documentação e nas páginas sobre o projeto, não na vitrine. Decisão do mantenedor em 12/12/2026, no [PR #32](https://github.com/junior-aguiar-eng/Lume-Lab/pull/32).
- Nas linhas do tempo normativas, cada pergunta declara o marco que lê a data (fato, celebração, abertura, ato, julgamento), e a modulação entra como segundo marco. Períodos que suspendem prazos, como a Lei 14.010/2020, aparecem como intervalo sobreposto. Pergunta sem precedente de referência sobre o marco fica fora da linha. Decisão do mantenedor em 13/12/2026 ([levantamento](linhas/README.md#3-decisões-do-mantenedor)).
- Integre desafios à narrativa existente. Preserve a etapa guiada e a tentativa independente. Em [O arquivo da Maré](README.md#o-arquivo-da-maré), a investigação documental e o parecer ampliam a história sem abrir outra aba.

## Revisão e colaboração

- Rastreabilidade ([#82](https://github.com/junior-aguiar-eng/Lume-Lab/pull/82), 16/12/2026) · Separe os usos diretos de cada laboratório das referências em etapas de casos. Uma citação em uma história não cria uma regra do laboratório nem confere validação jurídica à fonte. Preserve essa distinção na ficha e na revisão interna.
- Indique a fonte, as hipóteses, as exceções, o grau de conferência e as controvérsias. Testes técnicos verificam o comportamento programado. A validação jurídica exige revisão humana identificável conforme a [governança](governanca.md).
- Codex, Claude e colaboradores humanos seguem o mesmo [protocolo de continuidade](../CONTRIBUTING.md#continuidade-entre-conversas). Separe os objetivos por branch, declare dependências entre PRs e preserve o trabalho paralelo.
