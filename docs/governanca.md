# Governança do LUME Lab

## Responsabilidades

O mantenedor indicado em [CODEOWNERS](../.github/CODEOWNERS) decide escopo, integração e versões. Um colaborador pode propor mudanças e apresentar fontes. O revisor jurídico identifica as premissas, confere a interpretação e registra sua decisão no PR. A autoria de código ou aprovação técnica não confere validação jurídica.

## Organização das seções

| Área | Diretório | Institutos |
|---|---|---|
| Direito Civil | [civil](../js/modules/civil/) | Sucessão geral, legítima, testamentária, inventário, invalidade e prescrição civil |
| Processo Civil | [pc](../js/modules/pc/) | Recursos e tutelas |
| Direito Penal | [penal](../js/modules/penal/) | Concurso, prescrição e erro |
| Processo Penal | [pp](../js/modules/pp/) | Prisão preventiva |
| Constitucional e Administrativo | [ca](../js/modules/ca/) | Controle de constitucionalidade e prescrição disciplinar |

Uma seção reúne um problema de estudo. Acrescente uma hipótese ao laboratório existente quando ela compartilha o mesmo conjunto de fatos. Abra uma calculadora quando houver uma operação própria, com entradas, limites, memória e testes. A dosimetria e as ferramentas de sucessões têm entradas próprias no menu e reutilizam funções de domínio.

O caminho de um módulo segue `js/modules/<área>/<instituto>.js`. Seu ID é `área.instituto`. O registro define a rota e as famílias. A verificação compara os arquivos com a lista de scripts do index, a área e o ID. Mantenha os auxiliares compartilhados na raiz de js/modules.

## Curadoria jurídica

| Estado | Evidência |
|---|---|
| pendente | Hipótese em elaboração, com motivo da pendência e limite visível |
| conferida | Comparação com fonte oficial, referência, endereço, data e vigência aplicável |
| validada | Revisão humana identificada, com decisão registrada no PR |

Ao alterar uma regra, registre dispositivo ou precedente, distinção entre síntese e transcrição, exceções, modulação e efeito sobre casos anteriores. Uma mudança de lei, precedente ou redação relevante reabre a revisão dos módulos atingidos. A alteração local de status serve apenas à simulação.

Nos cálculos, explicite unidade, base, frações, arredondamento e hipóteses não cobertas. Teste pelo menos um caso positivo, uma exclusão e um valor de fronteira. Revise cada diferença da referência antes de regenerá-la. Não aceite uma nova referência apenas para eliminar uma falha.

## Memória do projeto

O [estado atual](STATUS.md) orienta a retomada. O [roteiro](ROADMAP.md) reúne os planos e os critérios de aceite. As [decisões](DECISOES.md) registram os compromissos permanentes. Cada responsável segue o [protocolo de continuidade](../CONTRIBUTING.md#continuidade-entre-conversas) e confere a branch de destino antes de declarar uma entrega integrada. Em caso de divergência de versão ou de integração, confira o conteúdo da main remota e o histórico dos PRs.

## Integração e recuperação

O fluxo está em [CONTRIBUTING.md](../CONTRIBUTING.md). A política da main é exigir PR, discussões resolvidas e testes aprovados, sem force push ou exclusão. Para mantenedor único, use zero aprovações obrigatórias e autorrevisão registrada. A regra administrativa é separada dos arquivos versionados. Confira no GitHub se está ativa antes de contar com o bloqueio automático.

Para ativar a proteção, aguarde uma execução aprovada de Verificar LUME Lab. Em Settings → Rules → Rulesets, importe [main.ruleset.json](../.github/main.ruleset.json), confira o nome do teste e salve a regra ativa. A importação depende de acesso administrativo.

Trate alterações incompatíveis, perda de progresso, erro de cálculo e fonte incorreta como impedimentos à publicação. Caso uma regressão chegue à main, abra um PR de reversão com `git revert` ou correção testada. Preserve o histórico.

## Versões e distribuição

Atualize package.json, package-lock.json, js/kernel.js, docs/README.md e [histórico](CHANGELOG.md) em conjunto. Identifique a revisão aprovada com uma tag vX.Y.Z. Código público e publicação do site são decisões distintas. O Pages permanece desligado. Os arquivos de dist são reproduzíveis e ficam fora do controle de versão.

O progresso é local. Não publique dados de estudantes, documentos de clientes, credenciais ou exemplos identificáveis. A abertura do código no GitHub não determina uma licença de redistribuição.
