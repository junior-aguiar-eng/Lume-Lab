# Como contribuir

A versão estável fica na `main`. Trabalhe em uma branch por objetivo e proponha a integração em pull request. Consulte a [governança](docs/governanca.md) e os [contratos dos módulos](docs/DSL.md).

## Sincronizar o computador e a nuvem

Na primeira utilização de cada ambiente, clone o repositório. Em ambientes que já têm o projeto, entre na pasta existente.

```sh
git clone https://github.com/junior-aguiar-eng/Lume-Lab.git
cd Lume-Lab
git remote -v
git status -sb
```

Com a árvore limpa, comece um trabalho novo a partir da versão atualizada.

```sh
git switch main
git pull --ff-only origin main
git switch -c feat/nome-da-melhoria
```

Use `fix/` para correções, `docs/` para documentação e `chore/` para manutenção. Ao trocar de ambiente, faça um commit das alterações revisadas e envie a branch. Revise separadamente os arquivos novos.

```sh
npm run verify
git status -sb
git add -p
git diff --cached --check
git diff --cached
git commit -m "Explica a alteração e seu objetivo"
git push -u origin HEAD
```

No segundo ambiente, faça `git fetch origin`, `git switch feat/nome-da-melhoria` e `git pull --ff-only`. Se houver divergência, compare os commits e preserve ambas as versões antes de resolver conflitos. Evite edições simultâneas na mesma branch. Arquivos sem commit e dados do navegador ficam no dispositivo.

## Exclusão de testes e simulações

Ao criar uma atividade que guarda dados do estudante, inclua o caminho de exclusão na mesma entrega. Indique no PR o que é descartado, o que permanece e como testar o cancelamento e a exclusão por teclado. Siga o [guia de exclusão](docs/README.md#exclusão-de-testes-e-simulações).

## Critérios de aceite

1. Descreva a seção e um exemplo que demonstre a mudança. Em correções, reproduza o defeito com um teste.
2. Confirme o comportamento anterior das outras áreas e registre o resultado de `npm run verify`.
3. Nas regras jurídicas, confira fonte oficial e datas, documente divergências e teste a regra e suas exceções. Para localizar o impacto de mudanças nas fontes e nos vínculos, consulte o [relatório sob demanda](docs/README.md#comparar-o-impacto-nas-fontes).
4. No site compilado, verifique celular, teclado e links diretos com requisições externas bloqueadas. Confira o [padrão de ações horizontais](docs/README.md#padrão-de-ações-horizontais) em cada estado da tarefa, inclusive após o envio.
5. Revise o diff, inclusive arquivos gerados intencionalmente. Resolva as discussões e integre por squash após a conferência.

Quando a pessoa responsável é a própria autora do PR, ela registra a autorrevisão. A aprovação jurídica requer análise humana identificável.

## Continuidade entre conversas

### Retomar

1. Leia [AGENTS.md](AGENTS.md), [STATUS.md](docs/STATUS.md), [DECISOES.md](docs/DECISOES.md) e a etapa pertinente do [roteiro](docs/ROADMAP.md). Confira o remoto antes de editar. A pasta do projeto é `Lume-Lab`.
2. Confira o estado local e a referência remota. Esses comandos preservam a árvore de trabalho.

```sh
git remote -v
git status -sb
git fetch origin
git log -5 --oneline origin/main
git show origin/main:package.json
gh pr list --state open --json number,title,baseRefName,headRefName,isDraft,url
```

3. Compare a revisão do STATUS com a ponta de `origin/main`. Se houver diferença, leia o histórico intermediário e confira a versão e os PRs alterados. Para cada PR relevante, use `gh pr view NUMERO`, `gh pr diff NUMERO --name-only` e `gh pr checks NUMERO`, substituindo NUMERO pelo identificador. Sem a CLI, use a página de [pull requests](https://github.com/junior-aguiar-eng/Lume-Lab/pulls). Se o remoto estiver indisponível, indique qual revisão local foi possível verificar.
4. Retome a branch existente quando o trabalho for o mesmo e estiver livre. Para um objetivo novo, siga a sincronização acima. Confira as áreas de sobreposição com outros agentes, em especial motor, estilos, testes, versão e documentos compartilhados. Combine a divisão antes de editar os mesmos trechos. Preserve alterações locais e commits de terceiros.
5. Em PRs encadeados, confira sempre a branch de destino. Se um PR entrou em uma branch intermediária, acompanhe o PR dessa branch até a `main`. Reconfira o diff e os testes após cada integração. Uma verificação verde em um commit anterior não cobre mudanças posteriores.

### Encerrar uma etapa ou trocar de ambiente

- Atualize [STATUS.md](docs/STATUS.md) quando mudar a entrega, a pendência ou a próxima ação. Registre data, revisão da `main`, versão, entrega, branch e PR, dependências, testes e limitações, pendências técnicas e jurídicas e o próximo passo verificável. Substitua informações superadas. O histórico detalhado pertence ao [CHANGELOG](docs/CHANGELOG.md).
- Atualize a etapa no plano pertinente e as decisões permanentes que mudaram. Em trabalho paralelo, preserve as outras frentes do STATUS e confira a versão mais recente antes de integrar. Se o PR ainda estiver aberto, registre a entrega em revisão e deixe o último resultado dos testes no PR.
- Execute as verificações dos critérios de aceite. Revise os arquivos novos, faça commit e envie a branch. Registre no PR o que ficou incompleto e como reproduzir a verificação. Uma tarefa parcial pode ficar em PR de rascunho. Arquivos locais sem commit, credenciais, dados de estudantes e transcrições de conversa ficam fora do registro.
- Ao retomar após o merge, confirme o destino e atualize o ponto de partida da próxima entrega. Evite um PR recursivo só para registrar o próprio commit de documentação.

### Mensagem para uma conversa nova

> Retome o LUME Lab em https://github.com/junior-aguiar-eng/Lume-Lab. Leia AGENTS.md, docs/STATUS.md, docs/DECISOES.md e docs/ROADMAP.md. Confira a main e os PRs abertos, inclusive os do Claude. Continue a próxima etapa indicada no STATUS, preservando o trabalho em andamento e mantendo o site desligado.
