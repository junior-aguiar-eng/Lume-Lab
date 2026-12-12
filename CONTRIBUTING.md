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
3. Nas regras jurídicas, confira fonte oficial e datas, documente divergências e teste a regra e suas exceções.
4. Para a interface, verifique celular, teclado, links diretos e versão offline. Confira o [padrão de ações horizontais](docs/README.md#padrão-de-ações-horizontais) em cada estado da tarefa, inclusive após o envio.
5. Revise o diff, inclusive arquivos gerados intencionalmente. Resolva as discussões e integre por squash após a conferência.

Quando a pessoa responsável é a própria autora do PR, ela registra a autorrevisão. A aprovação jurídica requer análise humana identificável.
