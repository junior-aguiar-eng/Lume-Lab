# LUME Lab v0.2.3 — patch de estabilização temporal

Data: 10/12/2026. Intervenção restrita às três pendências apontadas pela verificação independente da v0.2.2. Interface, laboratórios, componentes, arquitetura, DSL e referência de regressão preservados. A v0.2.2 foi congelada antes da alteração. Não houve nova auditoria integral.

## 1. Correções

| # | Problema identificado | Arquivo | Correção | Justificativa | Teste | Resultado | Pendência |
|---|---|---|---|---|---|---|---|
| 1a | `U.wd` usava `(dn + 4) % 7`; antes de 1970 o número de dia é negativo e o resto também. Reproduzido: 1/1/1900 → −6, 27/12/1969 → −1, 15/6/1950 → −3 | js/kernel.js | Novo auxiliar `U.wdn(n)` = `(((n + 4) % 7) + 7) % 7`; `U.wd` passa a usá-lo | O resto em JavaScript mantém o sinal do dividendo | unit “dia da semana antes de 1970” (datas de 1900, 1950, 1964, 1969 e 2199 conferidas contra o calendário do Python; varredura de 1900-01-01 a 1900-03-01) | aprovado | — |
| 1b | `biz` (dias úteis) repetia a mesma expressão: sábado com resto −1 era tratado como dia útil. Reproduzido: 5 dias úteis a partir de 3/1/1969 (sexta) davam 9/1, e não 10/1 | js/domain/calc.js | `biz` passa a usar `U.wdn` | Mesma causa; um ponto único de cálculo evita nova divergência | unit “dias úteis antes de 1970” (inclui o limite de 1900 e um controle de 2026) | aprovado | — |
| 2 | `addTerm` montava o ano intermediário sem checar o domínio; `Date.UTC` lê anos 0–99 como 1900–1999. Reproduzido: `addTerm('2000-01-15', {y: −1950})` → 1950-01-15; `addTerm('2150-06-15', {y: 60, d: −30000})` passava por 2210 e devolvia 2128-04-25 sem erro | js/kernel.js | Erro `data` se o ano intermediário estiver fora de 1900–2199, antes de qualquer `Date.UTC` | O resultado final no domínio não prova que o cálculo foi correto; a validação precisa ocorrer no ponto em que o ano é interpretado | unit “addTerm recusa ano intermediário” (anos 50, 1899, 2200 e 2210; limites válidos em 1900 e 2199; 29/2 em ano bissexto) | aprovado | — |
| 3 | 16 referências `conferida` sem URL | js/data/normas.js | 5 receberam URL; 11 registram na fonte o motivo da ausência | Rastreabilidade sem inventar endereço | inspeção e contagem (seção 2) | 152 conferidas: 141 com URL, 11 sem URL e com motivo | 11 sem URL |

Os três testes novos foram executados contra o núcleo e o calculador da v0.2.2: o executor acusou “unitários 46/49” e saiu com código 1. Contra o código corrigido, todos passam.

## 2. Referências sem URL

Os portais do STF e do STJ recusaram acesso automatizado nesta rodada (erro do próprio servidor), então nenhuma página desses portais foi aberta.

| Referência | Situação | Fonte |
|---|---|---|
| CJF, Enunciado 527 | URL cadastrada | Publicação oficial da V Jornada de Direito Civil no portal do CJF; texto do enunciado confirmado em reprodução que cita essa publicação |
| STF, ADI 6.581 e 6.582 | URL cadastrada | Página do Senado Federal com o acórdão da ADI 6.581 de 8/3/2022 |
| STJ, Tema 988 | URL cadastrada, com ressalva na fonte | Padrão oficial de consulta por tema, o mesmo que aparece em documentos de tribunais para outros temas; página não aberta |
| STJ, Súmulas 676 e 635 | URL cadastrada, com ressalva na fonte | Mesmo padrão SCON das outras seis súmulas do STJ na base; página não aberta |
| STF, Temas 809, 498 e 1.236 | Sem URL, motivo registrado | A página do tema depende do número de incidente, não localizado em fonte verificável |
| STF, HC 176.473 | Sem URL, motivo registrado | Idem; julgamento confirmado por notícia institucional reproduzida por terceiros e por informativos |
| STJ, REsp 1.368.123, 1.472.945, 992.749, 1.617.650, 1.760.966, 1.797.365 e EREsp 1.281.594 | Sem URL, motivo registrado | O acórdão é localizado pelo número de registro, não identificado em fonte verificável |

O status dessas onze referências não foi alterado: a conferência da v0.1.0 continua registrada, agora com a explicação do motivo de não haver endereço.

## 3. Comandos executados

```
node js/tests/run.js              # 49 unitários + 232 casos + 616 cenários de referência — saída 0
node js/tests/run.js --mutacao    # 491/597 por casos (82%); 590/597 com referência (99%) — inalterado
python3 tests/ui_smoke.py         # 292 verificações, 0 falhas — saída 0
(núcleo e calc da v0.2.2) node js/tests/run.js   # unitários 46/49 — saída 1
```

A referência de regressão não foi regenerada: nenhum dos 616 cenários usa datas anteriores a 1970 nem anos intermediários fora do domínio, então todos os resultados continuam idênticos.

## 4. Pendências remanescentes

- 11 referências conferidas sem URL (seção 2).
- As pendências normativas e editoriais registradas na v0.2.1 continuam como estavam.

## 5. Complemento v0.2.4 — documentos oficiais enviados pelo usuário (10/12/2026)

| Referência | Documento recebido | O que confirma | Registro na base |
|---|---|---|---|
| STF, HC 176.473/RR | Acórdão (ementa), código 93C5-E667-771F-2D98 | Plenário, 27/4/2020, Rel. Min. Alexandre de Moraes; tese idêntica à síntese | URL do serviço de autenticação do STF, com código e senha na fonte |
| STF, Tema 809 | ED no RE 878.694/MG, código B462-A810-8BD9-145B | Redação integral da tese (art. 1.829 aos dois regimes); repercussão geral restrita ao art. 1.829 | Idem |
| STF, Tema 498 | Segundos ED no RE 646.721/RS, código C3B9-C2CB-78B1-D2DA | Repercussão geral restrita ao art. 1.829 nas uniões homoafetivas | Idem |
| STF, ADI 6.581 e 6.582 | Extratos de ata de 18 a 25/6/2021 | Teses propostas pelo relator e pedido de vista; não contêm o julgamento final | URL do Senado mantida para a data de 8/3/2022; códigos registrados na fonte |
| STF, Tema 1.236 | Extrato de ata do ARE 1.309.642 de 18/10/2023 | Só a suspensão após as sustentações orais; não contém a tese | Continua sem URL; o limite do documento ficou registrado na fonte |
| STJ, Súmulas 676 e 635 | Impressos do SCON | Enunciado, órgão e datas; sínteses compatíveis | Fonte atualizada |
| CJF, Enunciado 527 | Impresso do SCON, Enunciados Científicos | Texto do enunciado | Fonte complementada |
| STJ, Tema 988 | Endereço do Portal de Precedentes | — (a página é gerada no navegador e não pôde ser lida automaticamente) | URL substituída pelo endereço informado |

As peças do STF foram baixadas pelo portal, mas o identificador do download não aparece no PDF. Por isso, a URL registrada é a do serviço de autenticação, onde o código e a senha do rodapé localizam o documento.

Situação final: 152 referências conferidas, 144 com URL e 8 sem URL. As 8 são os sete julgados do STJ sem número de registro identificado e o Tema 1.236. Testes: 281 no Node e 292 na interface, todos aprovados; referência de regressão inalterada.

## 6. Complemento v0.2.5 — segundo lote de documentos (10/12/2026)

| Documento recebido | Corresponde à referência? | O que confirma | Efeito na base |
|---|---|---|---|
| ARE 1.309.642, extrato de ata de 1º/2/2024 (código 53E6-CDB9-8E68-B257) | Sim, Tema 1.236 | Tese fixada por unanimidade: maior de 70 anos pode afastar a separação do art. 1.641, II, por manifestação expressa, **mediante escritura pública** | URL de autenticação do STF. Correção de conteúdo: a síntese, a mensagem `m-t1236` e o rótulo do controle passaram a mencionar a escritura pública, que antes faltava |
| REsp 1.368.123/SP, inteiro teor (registro 2012/0103103-3) | Sim | Segunda Seção, 22/4/2015, DJe 8/6/2015; Rel. Sidnei Beneti, acórdão de Raul Araújo, vencida Nancy Andrighi; concorrência só sobre bens particulares | Fonte e URL de inteiro teor por registro (padrão oficial; página não aberta) |
| REsp 1.472.945/RJ, ementa e acórdão (registro 2013/0335003-3) | Sim | Terceira Turma, Rel. Villas Bôas Cueva, 23/10/2014, por maioria; cônjuge em separação convencional concorre | Referência completada com relator e data; fonte e URL por registro |
| REsp 2.103.265/RJ (Herman Benjamin, DJe 27/2/2024) | Não é precedente da base | Transcreve a ementa do REsp 1.797.365/RS com o registro 2019/0040848-7 e cita o REsp 1.760.966/SP como da 3ª Turma | URL por registro para o REsp 1.797.365; nota de órgão julgador no REsp 1.760.966 |
| “AREsp 1.760.966” (MG, 2020) | **Não**: outro processo com o mesmo número | — | Não usado; registrado na fonte |
| “AREsp 1.617.650” (RE no AgInt nos EDcl, RS, art. 229 do CPC) | **Não**: outro processo | — | Não usado; registrado na fonte |
| “HC 992.749” (RS, 2025) | **Não**: outro processo | — | Não usado; registrado na fonte |
| AREsp 1.425.020/MS | Não | Só menciona o julgamento sobre prescrição contratual em voto transcrito | Não serve como fonte do EREsp 1.281.594 |
| HC 176.473 e extrato do ARE de 18/10/2023 | Repetidos do lote anterior | — | — |

A mudança no laboratório de Sucessão é só de texto: ids, regras e resultados continuam os mesmos, e a referência de regressão não foi regenerada.

Situação final: 152 referências conferidas, 148 com URL e 4 sem URL. As quatro são o REsp 992.749/MS, o REsp 1.617.650/RS, o REsp 1.760.966/SP e o EREsp 1.281.594/SP. Para fechá-las, falta o inteiro teor ou o número de registro do processo certo. Testes: 281 no Node e 292 na interface, todos aprovados.
