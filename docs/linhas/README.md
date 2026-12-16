# Linhas do tempo normativas · levantamento L0

Resultado da etapa L0 do [plano das linhas do tempo](../superpowers/plans/2026-12-13-linhas-do-tempo.md). Documento de trabalho: nenhuma linha está aprovada, conferida ou validada. Ids entre crases existem em `js/data/normas.js` e mantêm o estado registrado lá; fontes marcadas **a cadastrar** ainda não estão na base.

Conferência desta rodada (13/12/2026): textos das Leis 11.441/2007, 12.234/2010, 12.344/2010, 12.403/2011, 13.105/2015 (art. 14) e 13.964/2019 no Planalto; Enunciados administrativos 1 a 3 do STJ no portal do STJ; títulos oficiais das Resoluções CNJ 571/2024 e 695/2026 no portal de atos do CNJ. Os portais do STF e as páginas de detalhe do CNJ não responderam ao acesso automatizado. As datas que dependem deles estão marcadas como **a conferir**.

## Implementação L1 · v0.2.60

Motor em `js/domain/linhas.js`, dados em `js/data/linhas.js` e aba **Evolução normativa** em Sucessão legítima (`js/ui/linha-normativa.js`). As sete perguntas abaixo entraram com as correções P-1 a P-7 e `curadoria: 'pendente'`. Diferenças em relação à tabela:

- Idade da separação obrigatória e lei da vocação começam no CC/1916 (1º/1/1917), com o art. 258, parágrafo único, II, conferido no Planalto. A vigência do CC/1916 ficou pendente (`cc1916-1806`).
- Companheiro: a faixa do CC/2002 é a dos Temas 809 e 498; a modulação lê a partilha definitiva até 9/5/2017 e devolve o art. 1.790. A data de referência da modulação (julgamento, 10/5/2017) é ponto de curadoria.
- Fontes novas pendentes, com motivo registrado: redação original do art. 1.641, II; AgRg nos EREsp 1.472.945; EREsp 1.623.858 (conferido só no Dizer o Direito); Súmula 377 do STF; art. 1.806 do CC/1916.
- A linha da Lei 14.010 (Q-2) e a pergunta do art. 116, III, do CP (Q-3) não entram em L1.

## 1. Análise do piloto

O piloto avulso cobre seis perguntas de sucessão do cônjuge e do companheiro entre 2002 e 2026. Acerta o essencial: separa a lei aplicável, lida na abertura (CC, arts. 1.787 e 2.041), da orientação jurisprudencial, lida no julgamento, e registra de onde veio cada dado. O quadro de viabilidade é correto ao dizer que superação e modulação não se automatizam.

Achados que impedem a integração sem correção:

| # | Achado | Correção proposta |
|---|---|---|
| P-1 | A faixa "Separação obrigatória por idade (art. 1.641, II)" é lida **na abertura**. O regime de bens vigora desde a data do casamento (CC, art. 1.639, § 1º), e é nela que se afere a idade. Casamento celebrado em 2008 por nubente de 65 anos permanece em separação obrigatória numa sucessão aberta em 2020. | Marco `celebracao`. A pergunta passa a ser "Qual idade impõe a separação obrigatória a quem se casa nesta data?". |
| P-2 | A Lei 12.344/2010 aparece com início em 9/12/2010. A lei é dessa data, mas foi publicada no DOU de 10/12/2010 e entra em vigor na publicação (art. 2º). | Faixa "> 70 anos" começa em 10/12/2010; a de "> 60 anos" termina em 9/12/2010. |
| P-3 | O Tema 1.236 aparece como mudança da regra de idade a partir de 1º/2/2024. A tese não altera a idade: permite afastar a separação por escritura pública, com efeitos prospectivos. | Faixa própria: "Pode ser afastada por escritura pública?" com marco `celebracao` (pacto antenupcial) e nota sobre a alteração de regime de quem já era casado. Ligação ao contraste S-2. |
| P-4 | A modulação do Tema 809 depende de outra data (trânsito da sentença de partilha ou lavratura da escritura) e aparece só em nota. | Segundo marco `partilha` na pergunta do companheiro. Ligação ao contraste S-1. |
| P-5 | A pergunta do companheiro é lida no julgamento. Antes do Tema 809, o art. 1.790 era a lei aplicável pela data da abertura; depois, a inconstitucionalidade alcança as sucessões abertas antes, observada a modulação. | Marco `abertura` para a lei (CC/1916 e Leis 8.971/1994 e 9.278/1996 antes de 11/1/2003; art. 1.790 depois) e marco `partilha` para a modulação. |
| P-6 | Eventos e fontes estão no próprio HTML, duplicando `stf-t809`, `stf-t498`, `stf-t1236`, `stj-resp992749`, `stj-resp1472945` e `stj-resp1368123`, já conferidos em `normas.js`. | Citar os ids. Cadastrar o que falta: AgRg nos EREsp 1.472.945, EREsp 1.623.858, Súmula 377 do STF, CC, arts. 1.639, 2.041 e 2.044. |
| P-7 | Data de hoje fixa no código (`HOJE = '2026-12-13'`). | Faixa aberta com `ate: null`; a data atual vem do aplicativo. |

O restante do piloto (animação inicial com respeito a movimento reduzido, legenda por forma e cor, leitura por teclado) serve de referência para o componente de L1.

## 2. Inventário por laboratório

Critério: entra a pergunta que o laboratório já faz e cuja resposta muda conforme uma data. Ordem segue A1.

### Sucessão legítima · `civil/sucessoes` · prioridade 1

| Pergunta | Marco | Faixas | Fontes |
|---|---|---|---|
| Lei que rege a vocação | `abertura` | CC/1916 até 10/1/2003 · CC/2002 desde 11/1/2003 | `cc1787`; CC, arts. 2.041 e 2.044 **a cadastrar** |
| Idade da separação obrigatória | `celebracao` | > 60 anos de 11/1/2003 a 9/12/2010 · > 70 anos desde 10/12/2010 | `cc1641`; Lei 12.344/2010 (Planalto, DOU 10/12/2010) **a cadastrar** |
| Separação obrigatória afastável por escritura | `celebracao` | não, até 31/1/2024 · sim, desde 1º/2/2024, prospectivo | `stf-t1236` · contraste S-2 |
| Separação convencional: concorre com descendentes? | `julgamento` | texto do art. 1.829, I · `sup` 3ª T. "não concorre" (REsp 992.749) · 3ª T. "concorre" (REsp 1.472.945) · 2ª Seção (REsp 1.382.170, 22/4/2015; reafirmado no AgRg nos EREsp 1.472.945) | `cc1829`, `stj-resp992749`, `stj-resp1472945`, `stj-resp1382170`, `stj-agrg-eresp1472945` (conferidos em 16/12/2026 no inteiro teor do REsp 1.294.404/RS) |
| Comunhão parcial: base da concorrência | `julgamento` | `controv` até 21/4/2015 · bens particulares desde 22/4/2015 | `stj-resp1368123` · contraste S-3 |
| Companheiro: regime sucessório | `abertura` + `partilha` | Leis 8.971 e 9.278 · art. 1.790 · art. 1.829 (Temas 809 e 498, 10/5/2017), modulado | `cc1790`, `stf-t809`, `stf-t498` · contraste S-1 |
| Separação legal: comunicação dos aquestos | `julgamento` | Súmula 377, leituras divergentes · esforço comum provado (EREsp 1.623.858, 23/5/2018) | Súmula 377 e EREsp **a cadastrar** |

Estado: pronta para L1 depois das correções P-1 a P-7.

### Inventário · `civil/inventario` · prioridade 2

| Pergunta | Marco | Faixas | Fontes |
|---|---|---|---|
| Cabe escritura de inventário? | `ato` (lavratura) | só judicial até 4/1/2007 · escritura entre capazes e concordes, sem testamento, desde 5/1/2007 (Lei 11.441, DOU 5/1/2007, vigência na publicação) · mesma regra no art. 610 do CPC/2015 desde 18/3/2016 | Lei 11.441 **a cadastrar**; `cpc610` |
| Escritura com testamento | `ato` | vedada pela letra · admitida pelo STJ (REsp 1.808.767, j. 15/10/2019) · art. 12-B da Res. CNJ 35 (Res. 571, de 26/8/2024) | `stj-resp1808767`, `cnj-res35-12b` · contraste I-1 |
| Escritura com incapaz | `ato` | vedada · art. 12-A (Res. 571/2024), `controv` quanto à compatibilidade com o CPC | `cnj-res35-12a` · contraste I-2 |
| Prova do ITCMD na escritura | `ato` | exigida · dispensada a prova de recolhimento prévio (Res. 695, de 26/8/2026) | `cnj-res35-15` |

Estado: **implementada na v0.2.63 (L2)**, em curadoria. Vigências adotadas, todas na publicação: Lei 11.441 em 5/1/2007 (Planalto); Res. 571/2024 em 30/8/2024 (cláusula no PDF oficial do CNJ, data do DJe no Portal DORI); Res. 695/2026 em 28/8/2026 (DJe 206/2026, conferido no IRIB). As duas resoluções ficam `pendente` até a leitura do DJe no portal do CNJ. Diferenças em relação à tabela:

- Nova categoria de faixa `adm` (norma administrativa), para as regras da Resolução CNJ 35, que não são texto legal.
- Testamento: entre o REsp 1.808.767 (15/10/2019) e a Res. 571 a faixa é `juris`; a partir de 30/8/2024, `adm` (art. 12-B). Normas de corregedorias estaduais anteriores ficam fora da linha, que registra só normas nacionais.
- ITCMD: a primeira faixa começa em 24/4/2007, data da Res. 35. A publicação no DJ, que marca a vigência, não foi localizada (entre 24/4 e 3/5/2007).
- Antes de 5/1/2007 a linha mostra "fora do recorte": a redação original do art. 982 do CPC/1973 não foi conferida.

### Prescrição civil · `civil/prescricao` · prioridade 3

| Pergunta | Marco | Faixas | Fontes |
|---|---|---|---|
| Prazo reduzido pelo CC/2002 | `fato` + transcurso em 11/1/2003 | regra do art. 2.028 (mais da metade decorrida mantém o prazo antigo) | `cc2028`; auditoria em [AUDITORIA-CC2028](../AUDITORIA-CC2028.md) |
| Suspensão na pandemia | período do prazo | impedimento ou suspensão de 12/6/2020 a 30/10/2020 | `l14010-3` |
| Reparação por inadimplemento contratual | `julgamento` | `controv` entre turmas · dez anos (EREsp 1.281.594, Corte Especial, 15/5/2019) | `stj-eresp1281594`, `cc205`, `cc206-3-v` · contraste PCIV-1 |

Estado: **implementada na v0.2.64 (L2)**, em curadoria. Diferenças em relação à tabela:

- Art. 2.028: a pergunta usa a reparação civil extracontratual (vinte anos no CC/1916, art. 177, na redação da Lei 2.437/1955; três anos no art. 206, § 3º, V). As faixas reproduzem o corte de `L.cc2028`: termo inicial até 10/1/1993 mantém o prazo antigo; de 11/1/1993 a 10/1/2003, três anos contados de 11/1/2003. O recorte começa em 11/1/1983, porque as pretensões anteriores já estavam prescritas antes do CC/2002, salvo causa impeditiva, suspensiva ou interruptiva.
- Lei 14.010 (Q-2): nova linha de tipo `intervalo`, que lê o nascimento da pretensão e o ajuizamento e desenha o período sobreposto ao curso do prazo. Os dias seguem `L.rjet`, o mesmo cálculo do laboratório (141 dias com o prazo já correndo; saldo menor quando o prazo nasce dentro do período ou a ação é ajuizada nele).
- Reparação contratual: `controv` até 14/5/2019 e dez anos a partir do EREsp 1.281.594 (15/5/2019), ligada ao contraste PCIV-1.

### Recursos e prazos · `pc/recursos` · prioridade 4

| Pergunta | Marco | Faixas | Fontes |
|---|---|---|---|
| Código que rege o recurso | `ato` (publicação da decisão) | CPC/1973 para decisões publicadas até 17/3/2016 · CPC/2015 desde 18/3/2016 | STJ, Enunciados administrativos 1, 2 e 3 **a cadastrar**; CPC/2015, art. 14 |
| Interlocutória fora do rol do art. 1.015 | `ato` (prolação) | leitura estrita · taxatividade mitigada para interlocutórias proferidas após a publicação do acórdão do Tema 988 (DJe 19/12/2018) | `cpc1015`, `stj-t988` · contraste REC-1 |

Estado: **implementada na v0.2.65 (L2)**, em curadoria. Diferenças em relação à tabela:

- Código: cadastrados e conferidos no portal do STJ os Enunciados administrativos 2 e 3 (`stj-ea2`, `stj-ea3`), com estado `adm`. O 1 não foi usado, porque trata do regimento interno e não do corte; o art. 14 do CPC fica fora porque o critério da linha vem dos enunciados. O recorte começa na publicação da Lei 13.105 (17/3/2015). A data da sessão do Plenário não consta da página oficial e não é usada.
- Agravo fora do rol: a faixa `lei` vai de 18/3/2016 a 19/12/2018 e mostra só a letra do rol, porque o laboratório não afirma a via segura para decisões anteriores à modulação (`m-historico`). A faixa `juris` começa em 20/12/2018. O teste unitário confere o corte contra a variável `historico` do laboratório.
- As duas perguntas leem um único campo, "Publicação ou prolação da decisão": a admissibilidade usa a publicação; o Tema 988, a prolação.

### Prisão preventiva · `pp/cautelares` · prioridade 5

| Pergunta | Marco | Faixas | Fontes |
|---|---|---|---|
| Decretação ou conversão de ofício | `ato` (decisão) | de ofício também no inquérito (redação original) · Lei 12.403/2011 (vigência 4/7/2011: DOU 5/5/2011 + 60 dias) permite de ofício no curso da ação · Lei 13.964/2019 (vigência 23/1/2020: DOU 24/12/2019 + 30 dias) retira "de ofício" · `controv` sobre a conversão do flagrante · Súmula 676 do STJ (j. 11/12/2024) | `cpp311`, `cpp310`, `stj-sum676`; Leis 12.403 e 13.964 **a cadastrar** |
| Revisão nonagesimal | `ato` | sem regra · art. 316, parágrafo único, desde 23/1/2020 · sem revogação automática (ADI 6.581 e 6.582, 8/3/2022) | `cpp316`, `stf-adi6581` |
| Contemporaneidade e fundamentação | `ato` | art. 312, § 2º, e art. 315, § 2º, desde 23/1/2020 | `cpp312`, `cpp315` |

Estado: pronta. **A conferir:** cálculo das vigências contra a regra da LC 95/1998, art. 8º, § 1º (inclui a data da publicação e o último dia; vigora no dia seguinte). Entre 2020 e 2024 houve divergência entre as Turmas do STJ e precedentes do STF sobre a conversão de ofício; o levantamento da faixa `controv` precisa dos acórdãos de referência.

Estado: **implementada na v0.2.68 (L2)**, em curadoria. Diferenças em relação à tabela:

- Vigências conferidas: DOU de 5/5/2011 + 60 dias dá 4/7/2011 (Lei 12.403, art. 3º); DOU de 24/12/2019, edição extra, + 30 dias dá 23/1/2020 (Lei 13.964, art. 20). Ambas pela LC 95/1998, art. 8º, § 1º.
- Decretação de ofício: o recorte começa na CF/1988, porque a vigência da Lei 5.349/1967 (DOU 7/11/1967), que deu a redação anterior do art. 311, não consta do Planalto.
- A conversão de ofício virou pergunta própria, ligada a CAUT-3. As faixas: texto do art. 310, II, desde 4/7/2011; `controv` de 23/1/2020 a 23/2/2021 (a 6ª Turma admitia a conversão e ficou vencida); RHC 131.263 (3ª Seção, 24/2/2021); Súmula 676 desde 11/12/2024. A ficha do RHC foi conferida no Dizer o Direito (Informativo 686) e no Conjur, porque o SCON não aceita acesso automatizado.
- Revisão nonagesimal lida na data do exame da prisão, ligada a CAUT-1: texto de 23/1/2020 a 7/3/2022; ADI 6.581 desde 8/3/2022, sem modulação expressa.
- Contemporaneidade e fundamentação ficaram fora: os §§ do art. 312 e do art. 315 entram em 23/1/2020 sem resposta que mude por data, e a regra já vale no laboratório. A iniciativa na Lei Maria da Penha (CAUT-2) também ficou fora, porque o intervalo entre 2020 e o RHC 145.225 (2022) precisa de acórdãos de referência.

### Prescrição penal · `penal/prescricao` · prioridade 6

| Pergunta | Marco | Faixas | Fontes |
|---|---|---|---|
| Retroativa antes da denúncia | `fato` | admitida para fatos anteriores à vigência da Lei 12.234 · vedada para fatos a partir dela (vigência na publicação, art. 3º) | `lei12234`, `cp110`, `cf5-xl` |
| Prazo mínimo (pena máxima inferior a um ano) | `fato` | dois anos · três anos | `cp109` |
| Acórdão confirmatório interrompe? | `julgamento` | `controv` · interrompe sempre (HC 176.473, Plenário, 27/4/2020) | `cp117`, `stf-hc176473` |
| Suspensão por embargos e recursos inadmissíveis (art. 116, III) | `fato` ou `ato` | sem regra · desde 23/1/2020 | `cp116` |

Estado: **implementada na v0.2.72 (L2)**, em curadoria. Diferenças em relação à tabela:

- DOU da Lei 12.234 conferido: 6/5/2010, com vigência na publicação (art. 3º). O corte é o mesmo do laboratório de dosimetria (fato anterior a 6/5/2010).
- As faixas anteriores começam na CF/1988, como nas demais linhas penais, e citam as redações da Lei 7.209/1984 (art. 109, VI, e art. 110, § 2º) conferidas no Planalto.
- Entrou a redução etária do art. 115 com a ressalva da Lei 15.160/2025, pela data do fato e com o corte de 4/7/2025 que o laboratório já usa.
- O acórdão confirmatório é lido na data do exame da prescrição, porque a mudança veio de interpretação do Plenário e não de lei nova. A faixa `controv` começa na Lei 11.596/2007 (DOU 30/11/2007), que pôs o acórdão no art. 117, IV. Antes dela a pergunta fica `fora`. **Q-3, decidida em 13/12/2026: pergunta retirada.** Motivo original: a natureza material da causa suspensiva do art. 116, III, e portanto o marco (`fato` ou `ato`), precisa de precedente de referência antes de virar faixa.

### Dosimetria e execução · ferramenta `penal-dosimetria` · prioridade 7

| Pergunta | Marco | Faixas | Fontes |
|---|---|---|---|
| Termo inicial da prescrição executória | `ato` (trânsito para a acusação) + modulação | trânsito para a acusação · trânsito para ambas as partes (Tema 788), com modulação: o novo termo vale quando o trânsito para a acusação ocorreu a partir de 12/11/2020 | `stf-dose788` (`pendente`) |

Estado: depende de conferência. A data de modulação (12/11/2020) foi vista apenas no título de verbete do Buscador Dizer o Direito; o portal do STF não respondeu. Entra só depois da conferência do acórdão do ARE 848.107. **Atualização de 14/12/2026:** tese e modulação conferidas na nota técnica do TRF5 de 13/9/2023 (mérito em 3/7/2023, acórdão publicado em 4/8/2023; trânsito para a acusação após 12/11/2020, sem pena já declarada extinta). A ficha `stf-dose788` passou a conferida; a linha pode entrar.

### Tutelas provisórias · `pc/tutelas` · reserva

Pergunta: a contestação impede a estabilização (art. 304)? Marco `julgamento`; faixas: CPC/2015 desde 18/3/2016 · `controv` entre a 3ª Turma (REsp 1.760.966, 4/12/2018) e a 1ª Turma (REsp 1.797.365, 3/10/2019). Fontes `stj-resp1760966`, `stj-resp1797365` · contraste TUT-1. Proposta: entrar em L2 junto com Recursos, porque a única mudança relevante é a abertura da divergência.

Estado: **implementada na v0.2.65 (L2)**, em curadoria. Três faixas: letra do art. 304 de 18/3/2016 a 3/12/2018, sem precedente do STJ sobre a contestação; `juris` da 3ª Turma de 4/12/2018 a 2/10/2019; `controv` desde 3/10/2019. A última faixa cita também a ficha `stj-ce304` (embargos de divergência na Corte Especial, julgamento iniciado em 5/8/2026), por isso herda a conferência pendente até o desfecho ser verificado. As datas seguem o julgamento dos acórdãos, não o DJe.

### Fora desta frente, com motivo

| Laboratório | Motivo |
|---|---|
| Sucessão em geral | G-1 é um único precedente sem mudança de regra no tempo; o contraste já resolve. |
| Sucessão testamentária | T-1 idem. |
| Invalidade e pauliana | O marco de INV-2 é questão de contagem, já tratada na linha de prazos do caso. |
| Concurso de crimes e Erro | Aguardam a decisão da C0 penal. Reavaliar depois. |
| Controle de constitucionalidade | Leis 9.868 e 9.882 de 1999 sem alteração que mude as respostas do laboratório. |
| Processo disciplinar | Súmula 635 (12/6/2019) consolidou leitura sem superar outra registrada no laboratório. Reavaliar se o levantamento achar orientação anterior divergente. |

## 3. Decisões do mantenedor

**Aprovadas em 13/12/2026**, exatamente como recomendado na conversa da L1:

- **Escopo:** Sucessão legítima em L1; L2 na ordem Inventário, Prescrição civil, Recursos com Tutelas, Prisão preventiva, Prescrição penal e Dosimetria (esta condicionada à conferência do Tema 788).
- **Q-1:** confirmadas P-1 (separação obrigatória lida na celebração) e P-3 (Tema 1.236 como pergunta própria).
- **Q-2:** a Lei 14.010/2020 aparece como intervalo sobreposto ao prazo, e não como faixa sucessiva.
- **Q-3:** a pergunta do art. 116, III, do CP sai da Prescrição penal até haver precedente de referência sobre a natureza da causa suspensiva. A edição 184 da Jurisprudência em Teses do STJ (Pacote Anticrime) não trata do tema.
- **Q-4:** as linhas do tempo são a terceira frente do [roteiro](../ROADMAP.md), separada da C5.

Texto original das perguntas:

1. **Escopo de L1 e L2.** Aprovar Sucessão legítima como linha de L1 e a ordem de L2: Inventário, Prescrição civil, Recursos com Tutelas, Prisão preventiva, Prescrição penal, Dosimetria (condicionada à conferência do Tema 788).
2. **Q-1 · Correções do piloto.** Confirmar P-1 (separação obrigatória lida na celebração) e P-3 (Tema 1.236 como pergunta própria).
3. **Q-2 · Linha de período.** Aceitar que a Lei 14.010 apareça como intervalo sobreposto, e não como faixa sucessiva.
4. **Q-3 · Art. 116, III, do CP.** Definir o marco ou retirar a pergunta até haver precedente de referência.
5. **Q-4 · Frente própria.** Registrar as linhas do tempo como terceira frente do [roteiro](../ROADMAP.md), separada da C5.
