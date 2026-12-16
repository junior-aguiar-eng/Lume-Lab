# LUME Lab

Trabalhe em português brasileiro. Leia README.md, CONTRIBUTING.md e a documentação específica da área. Este projeto tem repositório, acervo e publicação independentes.

Ao começar ou retomar uma tarefa, leia [STATUS](docs/STATUS.md), [decisões permanentes](docs/DECISOES.md) e a etapa aplicável do [roteiro](docs/ROADMAP.md). Confira a main remota, as branches e os PRs abertos, inclusive os do Claude. Siga o [protocolo de continuidade](CONTRIBUTING.md#continuidade-entre-conversas) ao encerrar cada etapa ou trocar de ambiente. Registre avanços e pendências sem depender da conversa.

- Antes de editar, confira a branch, o estado local e o objetivo da alteração. Preserve mudanças de outras pessoas.
- Todo teste, cenário ou tentativa que o estudante criar ou guardar deve ter exclusão local e explícita com confirmação. Preserve os demais estudos e teste o cancelamento. Consulte o [guia de exclusão](docs/README.md#exclusão-de-testes-e-simulações).
- Separe fontes em js/data, regras por área em js/modules, cálculos em js/domain e apresentação em js/ui. Use a estrutura de módulos descrita em docs/DSL.md.
- Preserve IDs de módulos, rotas, chaves locais e semântica dos casos. Documente e teste migrações.
- Registre incertezas jurídicas. Não marque uma fonte como conferida por inferência nem trate testes técnicos como validação editorial.
- Use exemplos fictícios e recursos locais. A única entrega é o site estático em `dist/site`. Nunca envie entradas do estudante a serviços externos.
- Mantenha os botões da mesma tarefa em uma faixa horizontal, inclusive no celular. Preserve as alternativas de questões. Siga o [padrão de ações](docs/README.md#padrão-de-ações-horizontais).
- Execute npm run check durante o trabalho e npm run verify antes de integrar. Verifique git diff --check e os arquivos novos. Explique testes que não puder executar.
- Não edite dist nem a referência de regressão à mão. Não publique o site, altere visibilidade ou reescreva histórico sem autorização expressa.
