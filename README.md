# LUME Lab

Laboratórios jurídicos para experimentar hipóteses de estudo. O LUME Lab é um projeto independente, com acervo, navegação, testes e publicação próprios. O [guia técnico](docs/README.md) descreve os módulos e o motor.

## Retomar o desenvolvimento

Comece pelo [estado atual](docs/STATUS.md). Consulte as [decisões permanentes](docs/DECISOES.md) e o [roteiro de desenvolvimento](docs/ROADMAP.md). O [protocolo de continuidade](CONTRIBUTING.md#continuidade-entre-conversas) inclui uma mensagem para iniciar outra conversa no computador ou na nuvem.

## Navegação

| Seção | Conteúdo |
|---|---|
| [Direito Civil](js/modules/civil/) | Sucessões, invalidade e prescrição |
| [Processo Civil](js/modules/pc/) | Recursos, prazos e tutelas |
| [Direito Penal](js/modules/penal/) | Concurso, erro e prescrição |
| [Processo Penal](js/modules/pp/) | Prisão preventiva |
| [Constitucional e Administrativo](js/modules/ca/) | Controle de constitucionalidade e processo disciplinar |

**Ferramentas** · [Dosimetria](js/domain/dosimetria.js) · [Calculadoras de sucessões](js/domain/sucessao.js) · [Caso integrado](js/ui/caso-mare.js)

**Projeto** · [Plano de evolução](docs/superpowers/plans/2026-12-11-evolucao.md) · [Governança e revisão jurídica](docs/governanca.md) · [Sincronizar PC e nuvem](CONTRIBUTING.md) · [Criar módulos](docs/DSL.md) · [Histórico](docs/CHANGELOG.md) · [Segurança](SECURITY.md)

## Executar localmente

Use Node 24 e Python 3.12. O site não precisa de servidor de aplicação nem de dependências JavaScript adicionais.

```sh
npm ci --ignore-scripts
npm run check
npm run preview
```

Abra http://127.0.0.1:4175/. O comando de prévia serve somente o diretório de publicação. Para desenvolvimento, use o index da raiz em ambiente local. Ele mantém os painéis técnicos.

| Comando | Resultado |
|---|---|
| npm run build | Site em dist/site com scripts e estilos identificados por hash |
| npm run offline | HTML autocontido com recursos técnicos em dist/LUME-Lab.html |
| npm test | Testes do motor, dos módulos e das extensões de dosimetria |
| npm run verify | Testes, duas compilações e verificação em Chromium |

Antes de executar a verificação completa, instale as ferramentas de navegador em um ambiente Python isolado.

```sh
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
npm run verify
```

Se o Chromium já estiver instalado, configure CHROMIUM_PATH com o caminho do executável. A verificação de rotas usa os arquivos compilados com chamadas externas bloqueadas.

## Distribuição e dados

O repositório é público. O GitHub Pages permanece desligado. A verificação de qualidade não publica o site. Use casos fictícios e confira as referências jurídicas. O progresso fica no navegador e não é sincronizado pelo Git.

Na prévia local, abra `#sucessoes`, `#sucessoes-caso`, `#sucessoes-calculadoras` ou `#penal-dosimetria` depois do endereço base. O HTML avulso também funciona sem conexão.
