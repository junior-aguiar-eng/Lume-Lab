/* Base normativa do laboratório. Sínteses são paráfrases pedagógicas, não texto oficial.
   st: 'pendente' (sem conferência; motivo em `pend`) | 'conferida' (redação comparada com fonte oficial; data em `conf`, origem em `fonte`/`url`) | 'validada' (validação editorial humana).
   tipo: lei | sumula | tema | juris | doutrina */
(function (G) {
  'use strict';
  var L = G.LUME = G.LUME || {};
  var N = L.normas = L.normas || {};
  function n(id, ref, tipo, sint, st, obs) { N[id] = { id: id, ref: ref, tipo: tipo, sint: sint, st: st || 'pendente', obs: obs || '' }; }

  /* ---- Constituição ---- */
  n('cf5-xxx', 'CF, art. 5º, XXX', 'lei', 'Garante o direito de herança.');
  n('cf226-3', 'CF, art. 226, §3º', 'lei', 'Reconhece a união estável entre homem e mulher como entidade familiar.');
  n('cf5-xl', 'CF, art. 5º, XL', 'lei', 'A lei penal não retroagirá, salvo para beneficiar o réu.');
  n('cf5-lvii', 'CF, art. 5º, LVII', 'lei', 'Presunção de não culpabilidade até o trânsito em julgado.');
  n('cf5-lxi', 'CF, art. 5º, LXI', 'lei', 'Prisão só em flagrante ou por ordem escrita e fundamentada de autoridade judiciária competente.');
  n('cf102-i-a', 'CF, art. 102, I, a', 'lei', 'Competência originária do STF para ADI de lei ou ato normativo federal ou estadual e ADC de lei ou ato normativo federal.');
  n('cf102-2', 'CF, art. 102, §2º', 'lei', 'Decisões definitivas de mérito em ADI e ADC têm eficácia contra todos e efeito vinculante.');
  n('cf103', 'CF, art. 103', 'lei', 'Rol de legitimados para ADI, ADC e ADO.');
  n('cf103-2', 'CF, art. 103, §2º', 'lei', 'Ação direta de inconstitucionalidade por omissão: ciência ao poder competente; prazo de 30 dias para órgão administrativo.');
  n('stf-perda-objeto', 'STF, ADI 1.302 e ADI 7.257 ED', 'juris', 'Em regra a revogação integral da norma impugnada prejudica a ADI. Fraude, reprodução do conteúdo, exaurimento de norma temporária ou comunicação após o julgamento exigem exame próprio.');
  n('cf97', 'CF, art. 97', 'lei', 'Cláusula de reserva de plenário: declaração de inconstitucionalidade por maioria absoluta do tribunal ou do órgão especial.');
  n('cf52-x', 'CF, art. 52, X', 'lei', 'Compete ao Senado suspender a execução de lei declarada inconstitucional por decisão definitiva do STF.');
  n('cf125-2', 'CF, art. 125, §2º', 'lei', 'Estados instituem representação de inconstitucionalidade de leis estaduais ou municipais contra a Constituição Estadual, no Tribunal de Justiça.');
  n('lei9868-2', 'Lei 9.868/1999, art. 2º, IX', 'lei', 'O rol dos legitimados para propor ADI inclui a confederação sindical e a entidade de classe de âmbito nacional.');
  n('lei9868-14', 'Lei 9.868/1999, art. 14, III', 'lei', 'A inicial da ADC deve indicar a existência de controvérsia judicial relevante sobre a aplicação da disposição questionada.');
  n('lei9868-27', 'Lei 9.868/1999, art. 27', 'lei', 'Modulação de efeitos: por 2/3 dos ministros, por segurança jurídica ou excepcional interesse social.');
  n('lei9882-10', 'Lei 9.882/1999, art. 10, § 3º', 'lei', 'A decisão em ADPF tem eficácia contra todos e vincula os demais órgãos do Poder Público.');
  n('lei9882-11', 'Lei 9.882/1999, art. 11', 'lei', 'Ao declarar a inconstitucionalidade em ADPF, o STF pode, por dois terços de seus membros, restringir os efeitos ou fixar outro momento de eficácia por segurança jurídica ou excepcional interesse social.');
  n('lei9882-1', 'Lei 9.882/1999, art. 1º', 'lei', 'ADPF contra ato do Poder Público e contra lei federal, estadual ou municipal, inclusive anterior à Constituição.');
  n('lei9882-4', 'Lei 9.882/1999, art. 4º, §1º', 'lei', 'Subsidiariedade: a ADPF não é admitida havendo outro meio eficaz de sanar a lesividade.');
  n('lei9882-2', 'Lei 9.882/1999, art. 2º, I', 'lei', 'Podem propor ADPF os legitimados para a ação direta de inconstitucionalidade.');
  n('stf-pertinencia', 'STF, pertinência temática na ADI', 'juris', 'Para legitimados especiais, como a confederação sindical, o STF exige relação direta entre as finalidades institucionais do autor e o objeto da impugnação.');
  n('stf-adpf-municipal', 'Orientação do STF sobre ADPF contra lei municipal', 'juris', 'A ADPF é admitida contra lei municipal quando o parâmetro é a Constituição Federal, em razão da ausência de ADI contra lei municipal e da exigência de subsidiariedade.', 'pendente');
  N['stf-adpf-municipal'].ed = 'Conferir precedente de referência antes de citar.';
  n('stf-recepcao', 'STF, ADI 2/DF e ADI 5.565 AgR/DF', 'juris', 'A incompatibilidade material da redação original de lei anterior à Constituição de 1988 com o novo parâmetro é questão de recepção. Não cabe ADI para resolvê-la. A ADPF depende de seus próprios requisitos.');
  n('lei12063', 'Lei 9.868/1999, arts. 12-A a 12-H (Lei 12.063/2009)', 'lei', 'Procedimento da ação direta de inconstitucionalidade por omissão.');
  n('sv10', 'Súmula Vinculante 10', 'sumula', 'Viola a reserva de plenário a decisão de órgão fracionário que afasta a incidência de lei sem declará-la inconstitucional.');

  /* ---- Código Civil: sucessões ---- */
  n('cc1784', 'CC, art. 1.784', 'lei', 'Aberta a sucessão, a herança transmite-se desde logo aos herdeiros (saisine).');
  n('cc1829', 'CC, art. 1.829', 'lei', 'Ordem da vocação: descendentes (com cônjuge, conforme o regime), ascendentes (com cônjuge), cônjuge, colaterais.');
  n('cc1830', 'CC, art. 1.830', 'lei', 'Direito sucessório do cônjuge afastado se separados judicialmente ou de fato há mais de dois anos, salvo prova de que a convivência se tornara impossível sem culpa do sobrevivente.');
  n('cc1831', 'CC, art. 1.831', 'lei', 'Direito real de habitação do cônjuge sobre o imóvel da residência da família, se único do gênero a inventariar, qualquer que seja o regime.');
  n('cc1832', 'CC, art. 1.832', 'lei', 'Em concorrência com descendentes, cônjuge recebe quinhão igual ao dos que sucedem por cabeça, nunca menos que a quarta parte se for ascendente dos herdeiros com que concorrer.');
  n('cc1833', 'CC, art. 1.833', 'lei', 'Entre os descendentes, os de grau mais próximo excluem os mais remotos, salvo representação.');
  n('cc1835', 'CC, art. 1.835', 'lei', 'Na linha descendente, filhos sucedem por cabeça; os demais descendentes, por cabeça ou por estirpe, conforme o grau.');
  n('cc1836', 'CC, art. 1.836', 'lei', 'Ascendentes: grau mais próximo exclui o mais remoto, sem distinção de linhas; em igualdade de grau, metade para cada linha.');
  n('cc1837', 'CC, art. 1.837', 'lei', 'Concorrendo com ascendente de 1º grau, o cônjuge recebe um terço; metade se houver um só ascendente ou se maior for o grau.');
  n('cc1838', 'CC, art. 1.838', 'lei', 'Na falta de descendentes e ascendentes, a sucessão defere-se por inteiro ao cônjuge.');
  n('cc1839', 'CC, art. 1.839', 'lei', 'Sem cônjuge sobrevivente nos termos da lei, são chamados os colaterais até o quarto grau.');
  n('cc1840', 'CC, art. 1.840', 'lei', 'Entre colaterais, os mais próximos excluem os mais remotos, salvo representação para filhos de irmãos.');
  n('cc1841', 'CC, art. 1.841', 'lei', 'Irmãos bilaterais herdam o dobro do que couber a cada irmão unilateral.');
  n('cc1844', 'CC, art. 1.844', 'lei', 'Sem cônjuge, companheiro nem parente sucessível, a herança é devolvida ao Município, ao Distrito Federal ou à União.');
  n('cc1822', 'CC, art. 1.822', 'lei', 'Declarada a vacância, os bens passam ao ente público após cinco anos da abertura da sucessão, sem prejuízo de herdeiros que se habilitem antes.');
  n('cc1845', 'CC, art. 1.845', 'lei', 'São herdeiros necessários os descendentes, os ascendentes e o cônjuge.');
  n('cc1846', 'CC, art. 1.846', 'lei', 'Pertence aos herdeiros necessários, de pleno direito, a metade dos bens da herança (legítima).');
  n('cc1851', 'CC, art. 1.851', 'lei', 'Representação: parentes chamados a suceder em todos os direitos em que o representado sucederia se vivo fosse.');
  n('cc1852', 'CC, art. 1.852', 'lei', 'A representação dá-se na linha reta descendente, nunca na ascendente.');
  n('cc1855', 'CC, art. 1.855', 'lei', 'O quinhão do representado parte-se por igual entre os representantes.');
  n('cc1641', 'CC, art. 1.641', 'lei', 'Regime obrigatório da separação de bens, entre outros casos, para o maior de 70 anos.');
  n('cc1790', 'CC, art. 1.790', 'lei', 'Regime sucessório próprio do companheiro, restrito aos bens adquiridos onerosamente na união estável. Declarado inconstitucional pelo STF (Temas 809 e 498); o texto continua publicado e serve só à leitura literal.');
  n('cpc610', 'CPC, art. 610', 'lei', 'Inventário judicial se houver testamento ou interessado incapaz; se todos forem capazes e concordes, pode ser feito por escritura pública.');
  n('l9278-7', 'Lei 9.278/1996, art. 7º, parágrafo único', 'lei', 'Dissolvida a união por morte, o companheiro sobrevivente tem direito real de habitação sobre o imóvel da residência da família, enquanto não constituir nova união ou casamento.');
  n('stf-t809', 'STF, Tema 809 (RE 878.694)', 'tema', 'Inconstitucional a distinção de regimes sucessórios entre cônjuges e companheiros; aplica-se o art. 1.829 do CC a ambos. Art. 1.790 declarado inconstitucional.', 'conferida', 'Julgado em conjunto com o Tema 498 (RE 646.721).');
  n('stf-t498', 'STF, Tema 498 (RE 646.721)', 'tema', 'Mesma tese do Tema 809, aplicada à união estável homoafetiva.', 'conferida');
  n('stj-resp1368123', 'STJ, REsp 1.368.123/SP (2ª Seção, DJe 8/6/2015)', 'juris', 'No regime da comunhão parcial, o cônjuge concorre com os descendentes apenas quanto aos bens particulares do falecido.', 'conferida', 'Acórdão do Min. Raul Araújo (vencida a Min. Nancy Andrighi).');
  n('stj-resp1472945', 'STJ, REsp 1.472.945/RJ (3ª T., Rel. Min. Ricardo Villas Bôas Cueva, j. 23/10/2014)', 'juris', 'No regime da separação convencional de bens, o cônjuge sobrevivente concorre com os descendentes.', 'conferida', 'Orientação que superou a posição do REsp 992.749/MS.');
  n('stj-resp992749', 'STJ, REsp 992.749/MS (3ª T.)', 'juris', 'Entendimento anterior, superado: afastava a concorrência do cônjuge casado em separação convencional.', 'conferida', 'Linha vencida; mantida no laboratório como contraste.');
  n('stj-resp1617650', 'STJ, REsp 1.617.650/RS (3ª T., j. 11/6/2019, Inf. 651)', 'juris', 'A reserva da quarta parte (art. 1.832) não se aplica quando o cônjuge concorre com descendentes comuns e exclusivos (filiação híbrida).', 'conferida', 'Algumas fontes secundárias grafam o número como 1.617.501.');
  n('cjf-enun527', 'CJF, Enunciado 527 (V Jornada de Direito Civil)', 'doutrina', 'Na filiação híbrida, não se reserva a quarta parte da herança ao cônjuge sobrevivente.', 'conferida');
  n('stf-t1236', 'STF, Tema 1.236 (ARE 1.309.642)', 'tema', 'Nos casamentos e uniões estáveis envolvendo pessoa maior de 70 anos, o regime de separação do art. 1.641, II, do CC pode ser afastado por expressa manifestação de vontade das partes, mediante escritura pública.', 'conferida', 'Conferir o instrumento exigido (escritura pública) antes de citar.');
  n('dout-hibrido', 'Corrente minoritária sobre filiação híbrida', 'doutrina', 'Parte da doutrina sustenta a reserva da quarta parte também na sucessão híbrida, tratando todos como descendentes comuns.', 'pendente');
  n('dout-pf', 'Divergência sobre participação final nos aquestos', 'doutrina', 'O art. 1.829, I, não menciona o regime de participação final; há correntes que o equiparam à comunhão parcial e outras à separação.', 'pendente');
  n('dout-repr', 'Divergência sobre o quinhão do cônjuge com descendentes em representação', 'doutrina', 'Não há solução legal expressa para o cálculo da quota do cônjuge quando há descendentes por estirpe.', 'pendente');
  n('dout-comp-nec', 'Companheiro como herdeiro necessário', 'doutrina', 'Debate-se se o companheiro integra o rol do art. 1.845 após o Tema 809.', 'pendente');

  /* ---- Código Civil: prescrição, decadência, invalidade ---- */
  n('cpc216', 'CPC, art. 216', 'lei', 'Sábados, domingos e dias sem expediente são feriados para efeito forense.');
  n('feriados-fixos', 'Leis 662/1949, 6.802/1980 e 14.759/2023', 'lei', 'Feriados nacionais fixos no recorte do Código Civil de 2002, conforme a Lei 10.607/2002, inclusive 12 de outubro e, desde 2024, 20 de novembro.');
  n('cc132', 'CC, art. 132', 'lei', 'Cômputo: exclui-se o dia do começo e inclui-se o do vencimento; prazos em anos expiram no dia de igual número ao do início.');
  n('cc189', 'CC, art. 189', 'lei', 'Violado o direito, nasce a pretensão, extinta pela prescrição nos prazos legais.');
  n('cc197', 'CC, art. 197', 'lei', 'Não corre prescrição entre cônjuges na constância da sociedade conjugal, entre outras relações.');
  n('cc198', 'CC, art. 198, I', 'lei', 'Não corre prescrição contra os incapazes de que trata o art. 3º (na redação vigente, os menores de 16 anos).');
  n('cc199', 'CC, art. 199', 'lei', 'Também não corre prescrição pendendo condição suspensiva, prazo não vencido ou ação de evicção.');
  n('cc202', 'CC, art. 202', 'lei', 'A interrupção da prescrição só ocorre uma vez; a prescrição interrompida recomeça a correr da data do ato que a interrompeu, ou do último ato do processo para a interromper (parágrafo único).');
  n('cc191', 'CC, art. 191', 'lei', 'A renúncia à prescrição pode ser expressa ou tácita, e só valerá, sendo feita, sem prejuízo de terceiro, depois que a prescrição se consumar.');
  n('cc209', 'CC, art. 209', 'lei', 'É nula a renúncia à decadência fixada em lei.');
  n('cc210', 'CC, art. 210', 'lei', 'Deve o juiz, de ofício, conhecer da decadência quando estabelecida por lei.');
  n('cc211', 'CC, art. 211', 'lei', 'Se a decadência for convencional, a parte a quem aproveita pode alegá-la em qualquer grau de jurisdição; o juiz não pode suprir a alegação.');
  n('cpc487', 'CPC, art. 487, II e parágrafo único', 'lei', 'O juiz resolve o mérito ao decidir sobre decadência ou prescrição, ouvidas antes as partes, salvo improcedência liminar.');
  n('cc205', 'CC, art. 205', 'lei', 'Prazo geral de prescrição: dez anos, quando a lei não fixar prazo menor.');
  n('cc206-2', 'CC, art. 206, §2º', 'lei', 'Prescreve em dois anos a pretensão para haver prestações alimentares, a partir do vencimento.');
  n('cc206-3-i', 'CC, art. 206, §3º, I', 'lei', 'Prescreve em três anos a pretensão relativa a aluguéis de prédios urbanos ou rústicos.');
  n('cc206-3-iv', 'CC, art. 206, §3º, IV', 'lei', 'Prescreve em três anos a pretensão de ressarcimento de enriquecimento sem causa.');
  n('cc206-3-v', 'CC, art. 206, §3º, V', 'lei', 'Prescreve em três anos a pretensão de reparação civil.');
  n('cc206-5-i', 'CC, art. 206, §5º, I', 'lei', 'Prescreve em cinco anos a pretensão de cobrança de dívidas líquidas constantes de instrumento público ou particular.');
  n('cdc27', 'CDC, art. 27', 'lei', 'Prescreve em cinco anos a pretensão de reparação por fato do produto ou do serviço, a partir do conhecimento do dano e de sua autoria.');
  n('cpc240', 'CPC, art. 240, §§ 1º a 4º', 'lei', 'A interrupção da prescrição, operada pelo despacho que ordena a citação, ainda que proferido por juízo incompetente, retroage à propositura se o autor adotar em dez dias as providências necessárias para viabilizar a citação. A demora exclusiva do serviço judiciário não o prejudica. A retroação também alcança a decadência e os demais prazos extintivos legais, sem reiniciar o prazo decadencial.');
  n('cpc312', 'CPC, art. 312', 'lei', 'A ação é proposta com o protocolo da petição inicial. Os efeitos do art. 240 quanto ao réu dependem de citação válida.');
  n('stj-eresp1281594', 'STJ, EREsp 1.281.594/SP (Corte Especial, 15/5/2019)', 'juris', 'A pretensão de reparação por inadimplemento contratual segue o prazo geral de dez anos do art. 205, salvo prazo específico. A Corte Especial restringe o triênio do art. 206, § 3º, V, à reparação extracontratual.', 'conferida', 'Decisão por maioria (7 a 5).');
  n('cc207', 'CC, art. 207', 'lei', 'Salvo disposição legal em contrário, não se aplicam à decadência as normas que impedem, suspendem ou interrompem a prescrição.');
  n('cc208', 'CC, art. 208', 'lei', 'Aplica-se à decadência o disposto nos arts. 195 e 198, I.');
  n('cc166', 'CC, art. 166', 'lei', 'É nulo o negócio jurídico celebrado por absolutamente incapaz, de objeto ilícito ou indeterminável, sem forma prescrita ou com preterição de solenidade essencial, entre outros casos.');
  n('cc138', 'CC, art. 138', 'lei', 'O erro deve ser substancial e perceptível por pessoa de diligência normal nas circunstâncias do negócio.');
  n('cc167', 'CC, art. 167', 'lei', 'É nulo o negócio simulado, subsistindo o que se dissimulou se válido na substância e na forma. Preservam-se os direitos dos terceiros de boa-fé em face dos contratantes.');
  n('cc168', 'CC, art. 168', 'lei', 'A nulidade pode ser alegada por qualquer interessado ou pelo Ministério Público quando lhe couber intervir. Ao conhecer do negócio ou de seus efeitos, o juiz deve pronunciar a nulidade provada.');
  n('cc169', 'CC, art. 169', 'lei', 'O negócio nulo não é suscetível de confirmação, nem convalesce pelo decurso do tempo.');
  n('cc170', 'CC, art. 170', 'lei', 'Conversão substancial: o negócio nulo que contiver os requisitos de outro subsiste como este, se o fim a que visavam as partes permite supor que o teriam querido.');
  n('cc171', 'CC, art. 171', 'lei', 'É anulável o negócio por incapacidade relativa do agente ou por vício de erro, dolo, coação, estado de perigo, lesão ou fraude contra credores.');
  n('cc172', 'CC, art. 172', 'lei', 'O negócio anulável pode ser confirmado pelas partes, salvo direito de terceiro.');
  n('cc174', 'CC, art. 174', 'lei', 'É escusada a confirmação expressa quando o negócio já foi cumprido em parte pelo devedor ciente do vício.');
  n('cc177', 'CC, art. 177', 'lei', 'A anulabilidade não tem efeito antes de julgada por sentença, não se pronuncia de ofício e só os interessados a podem alegar.');
  n('cc178', 'CC, art. 178', 'lei', 'É de quatro anos o prazo decadencial para pleitear a anulação: coação, do dia em que cessar; erro, dolo, fraude, estado de perigo e lesão, do dia em que se realizou o negócio jurídico; incapaz, do dia em que cessar a incapacidade.');
  n('cc179', 'CC, art. 179', 'lei', 'Sem prazo legal para anular, será de dois anos, a contar da data da conclusão do ato.');
  n('cc182', 'CC, art. 182', 'lei', 'Anulado o negócio, as partes são restituídas ao estado anterior; se impossível, indenizam-se com o equivalente.');
  n('cc158', 'CC, art. 158', 'lei', 'Negócios gratuitos de devedor insolvente, ou por ele reduzido à insolvência, podem ser anulados pelos credores quirografários anteriores.');
  n('stj-sum195', 'STJ, Súmula 195', 'sumula', 'Em embargos de terceiro não se anula ato jurídico por fraude contra credores.');
  n('dout-inexist', 'Plano da existência (doutrina)', 'doutrina', 'O Código não trata da inexistência; a doutrina a situa no plano da existência, anterior à validade.');
  n('dout-efeitos-anul', 'Eficácia temporal da anulação (doutrina)', 'doutrina', 'Há divergência sobre se a sentença anulatória opera efeitos ex tunc ou apenas desconstitui para o futuro, com ressalvas.');

  /* ---- Processo Civil ---- */
  n('cpc294', 'CPC, art. 294', 'lei', 'A tutela provisória pode fundamentar-se em urgência ou evidência; a de urgência pode ser cautelar ou antecipada, antecedente ou incidental.');
  n('cpc297', 'CPC, art. 297', 'lei', 'O juiz pode determinar as medidas adequadas à efetivação da tutela provisória. Aplicam-se, no que couber, as normas do cumprimento provisório da sentença.');
  n('cpc300', 'CPC, art. 300', 'lei', 'Tutela de urgência exige probabilidade do direito e perigo de dano ou risco ao resultado útil; a antecipada não é concedida se houver perigo de irreversibilidade (§3º); caução possível (§1º).');
  n('cpc301', 'CPC, art. 301', 'lei', 'Para assegurar o direito, a cautelar admite arresto, sequestro, arrolamento de bens, registro de protesto contra alienação de bem ou outra medida idônea.');
  n('cpc303', 'CPC, art. 303', 'lei', 'Tutela antecipada antecedente: petição limitada ao pedido de tutela; aditamento em 15 dias ou prazo maior; sem aditamento, extinção sem resolução do mérito.');
  n('cpc304', 'CPC, art. 304', 'lei', 'A tutela antecipada antecedente torna-se estável se não houver recurso; o processo é extinto; qualquer parte pode propor ação para rever, em dois anos; não faz coisa julgada.');
  n('cpc305', 'CPC, art. 305', 'lei', 'Tutela cautelar antecedente: a petição indica a lide e seu fundamento, a exposição sumária do direito e o perigo de dano ou risco ao resultado útil. A estabilização do art. 304 refere-se à tutela antecipada concedida nos termos do art. 303, e não à cautelar.');
  n('cpc311', 'CPC, art. 311', 'lei', 'Tutela da evidência, independentemente de perigo de dano: abuso do direito de defesa, tese repetitiva com prova documental, depósito, prova documental sem contraprova razoável. Liminar apenas nos incisos II e III.');
  n('stj-resp1760966', 'STJ, REsp 1.760.966/SP (3ª T., 4/12/2018)', 'juris', 'A contestação, como manifestação inequívoca de resistência, também impede a estabilização da tutela antecedente; a interpretação não se limita ao agravo de instrumento.', 'conferida', 'Seguido em precedentes posteriores (ex.: REsp 1.938.645/CE, 4ª T., 2024).');
  n('stj-resp1797365', 'STJ, REsp 1.797.365/RS (1ª T., j. 3/10/2019)', 'juris', 'Orientação diversa: somente o agravo de instrumento obsta a estabilização, na literalidade do art. 304.', 'conferida', 'Linha contrária à do REsp 1.760.966/SP.');
  n('stj-ce304', 'STJ, Corte Especial — embargos de divergência sobre o art. 304 (julgamento iniciado em 5/8/2026)', 'juris', 'A Corte Especial passou a examinar se a contestação, sem agravo, basta para impedir a estabilização. Conferir o desfecho antes de citar.', 'pendente');
  N['stj-ce304'].ed = 'Notícia de imprensa; resultado não verificado.';
  n('cpc219', 'CPC, art. 219', 'lei', 'Na contagem de prazo em dias, estabelecido por lei ou pelo juiz, computam-se somente os dias úteis.');
  n('cpc220', 'CPC, art. 220', 'lei', 'Suspende-se o curso do prazo processual de 20 de dezembro a 20 de janeiro, inclusive.');
  n('cpc224', 'CPC, art. 224', 'lei', 'Exclui-se o dia do começo e inclui-se o do vencimento; o prazo começa no primeiro dia útil após a intimação.');
  n('cpc180', 'CPC, arts. 180, 183 e 186', 'lei', 'Ministério Público, Fazenda Pública e Defensoria Pública têm prazo em dobro para manifestar-se.');
  n('cpc229', 'CPC, art. 229', 'lei', 'Litisconsortes com procuradores distintos, de escritórios diferentes, têm prazos contados em dobro, salvo autos eletrônicos.');
  n('cpc995', 'CPC, art. 995', 'lei', 'Em regra, o recurso não impede a eficácia da decisão. Há exceções legais e judiciais. O relator pode suspendê-la se houver probabilidade de provimento e risco de dano grave, de difícil ou impossível reparação, decorrente dos efeitos imediatos.');
  n('cpc1003', 'CPC, art. 1.003, caput e §§ 1º e 5º', 'lei', 'O prazo recursal tem como marco a intimação dos advogados, da sociedade de advogados, da Advocacia Pública, da Defensoria Pública ou do Ministério Público. Se a decisão é proferida em audiência, consideram-se intimados nessa ocasião. Exceto para embargos de declaração, o prazo para interpor e responder recursos é de 15 dias.');
  n('cpc1009', 'CPC, art. 1.009', 'lei', 'Da sentença cabe apelação; interlocutórias não agraváveis ficam em preliminar de apelação ou nas contrarrazões.');
  n('cpc1012', 'CPC, art. 1.012', 'lei', 'A apelação tem efeito suspensivo, com as exceções do §1º.');
  n('cpc1015', 'CPC, art. 1.015', 'lei', 'Rol de decisões interlocutórias agraváveis, entre elas as sobre tutelas provisórias (I) e mérito do processo (II).');
  n('cpc1019', 'CPC, art. 1.019, I', 'lei', 'O relator pode atribuir efeito suspensivo ao agravo de instrumento; não há efeito suspensivo automático.');
  n('cpc1023', 'CPC, art. 1.023', 'lei', 'Embargos de declaração: prazo de cinco dias.');
  n('cpc1026', 'CPC, art. 1.026', 'lei', 'Embargos de declaração não têm efeito suspensivo e interrompem o prazo para outros recursos.');
  n('cpc1029', 'CPC, art. 1.029, §5º', 'lei', 'Pedido de efeito suspensivo a recurso extraordinário ou especial: antes do juízo de admissibilidade, ao presidente ou vice-presidente do tribunal recorrido; depois, ao tribunal superior ou ao relator, conforme o momento. Não há efeito suspensivo automático.');
  n('cpc1070', 'CPC, art. 1.070', 'lei', 'O prazo de 15 dias aplica-se ao agravo previsto em lei ou em regimento interno contra decisão de relator ou outra decisão unipessoal proferida em tribunal.');
  n('stj-t988', 'STJ, Tema 988 (REsp 1.696.396/MT e 1.704.520/MT)', 'tema', 'O rol do art. 1.015 é de taxatividade mitigada: cabe agravo de instrumento quando a urgência decorrer da inutilidade do julgamento da questão na apelação.', 'conferida', 'Corte Especial, 5/12/2018.');

  /* ---- Direito Penal ---- */
  n('cp20', 'CP, art. 20, caput e §3º', 'lei', 'O erro sobre elemento constitutivo do tipo legal exclui o dolo, mas permite a punição por crime culposo, se previsto em lei. O erro sobre a pessoa contra quem o crime é praticado não isenta de pena: consideram-se as qualidades da pessoa visada.');
  n('cp21', 'CP, art. 21', 'lei', 'O desconhecimento da lei é inescusável. O erro sobre a ilicitude do fato, se inevitável, isenta de pena; se evitável, poderá diminuí-la de um sexto a um terço.');
  n('lei15160', 'Lei 15.160/2025 (DOU 4/7/2025)', 'lei', 'Alterou os arts. 65 e 115 do CP: a idade do agente (menor de 21 na data do fato ou maior de 70 na data da sentença) deixa de atenuar a pena e de reduzir pela metade o prazo prescricional quando o crime envolver violência sexual contra a mulher. Vigência na data da publicação.');
  n('stj-sum659', 'STJ, Súmula 659 (3ª Seção, 2023)', 'sumula', 'A fração de aumento do crime continuado é fixada pelo número de delitos: 1/6 para dois, 1/5 para três, 1/4 para quatro, 1/3 para cinco, 1/2 para seis e 2/3 para sete ou mais infrações.');
  n('cp69', 'CP, art. 69', 'lei', 'Concurso material: somam-se as penas de crimes de ações ou omissões distintas.');
  n('cp70', 'CP, art. 70', 'lei', 'Concurso formal: pena do crime mais grave aumentada de um sexto até metade; desígnios autônomos, penas somadas; cúmulo material benéfico quando mais favorável ao réu.');
  n('cp71', 'CP, art. 71', 'lei', 'Crime continuado: pena de um só crime aumentada de um sexto a dois terços; em crimes dolosos com violência ou grave ameaça contra vítimas diferentes, até o triplo, respeitada a soma das penas (art. 70, parágrafo único) e o limite de cumprimento (art. 75).');
  n('cp75', 'CP, art. 75', 'lei', 'O tempo de cumprimento das penas privativas de liberdade não pode ser superior a 40 anos.');
  n('cp119', 'CP, art. 119', 'lei', 'No concurso de crimes, a extinção da punibilidade incide sobre a pena de cada um, isoladamente.');
  n('juris-fracoes', 'STJ, REsp 2.046.123/MT e HC 352.613/SP', 'juris', 'No concurso formal próprio, o STJ gradua o aumento pelo número de crimes. Para dois, 1/6. Para três, 1/5. Para quatro, 1/4. Para cinco, 1/3. Para seis ou mais, 1/2. Respeita-se o teto da soma.', 'conferida');
  n('stj-sum243', 'STJ, Súmula 243', 'sumula', 'O benefício da suspensão do processo não é aplicável em concurso de crimes quando a soma ou a exasperação da pena mínima ultrapassar um ano.');
  n('stf-sum723', 'STF, Súmula 723', 'sumula', 'Não se admite suspensão condicional do processo por crime continuado se a soma da pena mínima da infração mais grave com o aumento mínimo de um sexto superar um ano.');
  n('lei9099-89', 'Lei 9.099/1995, art. 89', 'lei', 'Suspensão condicional do processo: crimes com pena mínima igual ou inferior a um ano.');
  n('cp107', 'CP, art. 107, IV', 'lei', 'A prescrição extingue a punibilidade.');
  n('cp109', 'CP, art. 109', 'lei', 'Prescrição antes do trânsito em julgado regula-se pelo máximo da pena: 20, 16, 12, 8, 4 ou 3 anos, conforme a pena.');
  n('cp110', 'CP, art. 110, §1º', 'lei', 'Após sentença condenatória com trânsito para a acusação (ou improvido seu recurso), a prescrição regula-se pela pena aplicada, sem termo inicial anterior à denúncia.');
  n('lei12234', 'Lei 12.234/2010', 'lei', 'Afastou a prescrição retroativa em termo anterior à denúncia ou queixa.');
  n('cp111', 'CP, art. 111', 'lei', 'A prescrição antes de transitar em julgado a sentença começa a correr do dia em que o crime se consumou.');
  n('cp115', 'CP, art. 115', 'lei', 'Prazos de prescrição reduzidos pela metade se o criminoso era menor de 21 anos ao tempo do crime ou maior de 70 na data da sentença, salvo se o crime envolver violência sexual contra a mulher (ressalva incluída pela Lei 15.160/2025).');
  n('cp116', 'CP, art. 116', 'lei', 'Antes do trânsito em julgado, a prescrição não corre: enquanto pendente questão prejudicial em outro processo; enquanto o agente cumpre pena no exterior; na pendência de embargos de declaração ou de recursos aos Tribunais Superiores, quando inadmissíveis; enquanto não cumprido ou rescindido o acordo de não persecução penal. Depois do trânsito, não corre enquanto o condenado está preso por outro motivo.');
  n('cp117', 'CP, art. 117', 'lei', 'Interrompem a prescrição: recebimento da denúncia ou queixa, pronúncia, decisão confirmatória da pronúncia, publicação de sentença ou acórdão condenatórios recorríveis, início ou continuação do cumprimento da pena e reincidência. Salvo no caso do início ou continuação do cumprimento da pena, todo o prazo recomeça do dia da interrupção (§2º); a interrupção, salvo nos incisos V e VI, produz efeito para todos os autores (§1º).');
  n('cpp366', 'CPP, art. 366', 'lei', 'Citado por edital, o acusado que não comparece nem constitui defensor tem suspensos o processo e o curso do prazo prescricional.');
  n('stj-sum415', 'STJ, Súmula 415', 'sumula', 'O período de suspensão do prazo prescricional é regulado pelo máximo da pena cominada.');
  n('stj-sum438', 'STJ, Súmula 438', 'sumula', 'É inadmissível a extinção da punibilidade pela prescrição da pretensão punitiva com fundamento em pena hipotética.');
  n('stj-sum220', 'STJ, Súmula 220', 'sumula', 'A reincidência não influi no prazo da prescrição da pretensão punitiva.');
  n('stf-sum497', 'STF, Súmula 497', 'sumula', 'No crime continuado, a prescrição regula-se pela pena imposta na sentença, sem o acréscimo da continuação.');
  n('stf-hc176473', 'STF, HC 176.473/RR (Plenário, 27/4/2020)', 'juris', 'O acórdão condenatório sempre interrompe a prescrição (CP, art. 117, IV), inclusive quando apenas confirma a condenação, mantendo, reduzindo ou aumentando a pena.', 'conferida', 'Rel. Min. Alexandre de Moraes.');

  /* ---- Processo Penal ---- */
  n('cpp282', 'CPP, art. 282, §§ 2º, 4º e 6º', 'lei', 'O juiz decreta cautelares a requerimento das partes ou, na investigação, por representação policial ou a requerimento do MP. Descumprida a cautelar, pode haver substituição ou cumulação e, em último caso, preventiva. A insuficiência das alternativas exige fundamentação individualizada.');
  n('cpp310', 'CPP, art. 310', 'lei', 'Na audiência de custódia o juiz aprecia o relaxamento, a conversão ou a liberdade provisória. O perigo para a instrução ou para a prova é circunstância que recomenda a conversão (§ 5º, VI). O § 6º exige decisão fundamentada, com exame das circunstâncias dos §§ 2º e 5º e dos critérios do art. 312, § 3º.');
  n('cpp311', 'CPP, art. 311', 'lei', 'A preventiva é decretada pelo juiz a requerimento do MP, do querelante ou do assistente, ou por representação da autoridade policial.');
  n('cpp312', 'CPP, art. 312', 'lei', 'Preventiva: prova da existência do crime, indício suficiente de autoria e perigo gerado pela liberdade, para garantia da ordem pública ou econômica, instrução ou aplicação da lei penal; o descumprimento de cautelar pode justificar a prisão (§ 1º), que exige fatos concretos novos ou contemporâneos (§ 2º).');
  n('cpp313', 'CPP, art. 313', 'lei', 'Exige os requisitos do art. 312. Abrange crime doloso com pena privativa de liberdade máxima superior a quatro anos (I), condenação definitiva por outro crime doloso com a ressalva do art. 64, I, do CP (II), violência doméstica e familiar contra as pessoas indicadas no inciso III para garantir medidas protetivas de urgência e dúvida ou elementos insuficientes sobre a identidade civil (§ 1º). O inciso V trata de crime cometido por integrante de organização criminosa ultraviolenta, grupo paramilitar ou milícia privada no contexto da atuação ou para a consecução das condutas previstas no art. 2º da Lei 15.358/2026. O VI abrange crimes contra a dignidade sexual de criança ou adolescente ou os dos arts. 240 a 241-D e 244-A do ECA. O § 2º veda antecipar a pena ou prender como efeito imediato da investigação ou da apresentação ou recebimento da denúncia.');
  n('cpp315', 'CPP, art. 315', 'lei', 'A decisão que decreta, substitui ou denega a preventiva será sempre motivada e fundamentada.');
  n('cpp316', 'CPP, art. 316, parágrafo único', 'lei', 'Decretada a preventiva, o órgão emissor revisará de ofício a necessidade da manutenção a cada 90 dias, em decisão fundamentada, sob pena de tornar a prisão ilegal.');
  n('cpp319', 'CPP, art. 319', 'lei', 'Rol de medidas cautelares diversas da prisão.');
  n('stj-sum676', 'STJ, Súmula 676', 'sumula', 'Em razão da Lei 13.964/2019, não é mais possível ao juiz, de ofício, decretar ou converter prisão em flagrante em prisão preventiva.', 'conferida');
  n('stf-adi6581', 'STF, ADI 6.581 (8/3/2022)', 'juris', 'A revisão alcança o fim da cognição plena em segundo grau e abrange processos com prerrogativa de foro. Exclui-se a prisão cautelar decorrente de condenação em segunda instância sem trânsito. O atraso exige reavaliação, sem revogação automática.', 'conferida');
  n('stj-hc1099011', 'STJ, AgRg no HC 1.099.011/RJ', 'juris', 'A contemporaneidade depende da persistência dos motivos da prisão, além da data do fato.', 'conferida');

  /* ---- Administrativo ---- */
  n('l8112-142', 'Lei 8.112/1990, art. 142', 'lei', 'A ação disciplinar prescreve em cinco anos para demissão e afins, dois para suspensão e 180 dias para advertência. O § 1º conta da data em que o fato se tornou conhecido, sem identificar quem deve conhecê-lo.');
  n('l8112-142-3', 'Lei 8.112/1990, art. 142, §§3º e 4º', 'lei', 'A abertura de sindicância ou a instauração de processo disciplinar interrompe a prescrição até a decisão final; cessada a interrupção, o prazo volta a correr.');
  n('l8112-142-2', 'Lei 8.112/1990, art. 142, §2º', 'lei', 'Os prazos de prescrição previstos na lei penal aplicam-se às infrações disciplinares capituladas também como crime.');
  n('l8112-152', 'Lei 8.112/1990, arts. 152 e 167', 'lei', 'Processo disciplinar concluído em 60 dias da publicação do ato que constitui a comissão, prorrogáveis por igual prazo quando as circunstâncias o exigirem (art. 152); a autoridade julga em 20 dias do recebimento do processo (art. 167).');
  n('stj-sum635', 'STJ, Súmula 635', 'sumula', 'O prazo começa quando a autoridade competente para instaurar o procedimento conhece o fato. O primeiro ato válido de instauração de sindicância punitiva ou de processo disciplinar interrompe a prescrição. Após 140 dias de interrupção, o prazo volta a correr por inteiro.', 'conferida', 'Primeira Seção, j. 12/06/2019, DJe 17/06/2019.');
  n('est-pmal', 'Estatuto estadual aplicável ao servidor', 'doutrina', 'Para servidores estaduais e militares, o prazo e o regime de interrupção dependem da lei estadual própria; a Lei 8.112 vale como referência federal.', 'pendente', 'O laboratório não incorpora o estatuto estadual.');
  n('l8112-238', 'Lei 8.112/1990, art. 238', 'lei', 'Os prazos da lei contam-se em dias corridos, excluído o dia inicial e incluído o do vencimento, com prorrogação ao primeiro dia útil seguinte se o vencimento cair em dia sem expediente.');
  n('cf220-6', 'CF, art. 220, § 6º', 'lei', 'A publicação de veículo impresso de comunicação independe de licença de autoridade.');
  n('cpc949', 'CPC, art. 949', 'lei', 'O órgão fracionário prossegue se rejeitar a arguição de inconstitucionalidade. Se a acolher, submete a questão ao plenário ou ao órgão especial, salvo pronunciamento anterior desses órgãos ou do plenário do STF sobre a questão.');
  n('cc3', 'CC, art. 3º', 'lei', 'Os menores de dezesseis anos são absolutamente incapazes de exercer pessoalmente os atos da vida civil.');
  n('cc4', 'CC, art. 4º, I', 'lei', 'Quem completou dezesseis anos e ainda não completou dezoito é relativamente incapaz, ressalvada a emancipação.');
  n('cc151', 'CC, art. 151', 'lei', 'A coação que vicia a vontade deve incutir fundado temor de dano iminente e considerável à pessoa do paciente, à sua família ou aos seus bens.');
  n('cc1659', 'CC, art. 1.659, I', 'lei', 'Na comunhão parcial, excluem-se os bens que cada cônjuge já possuía ao casar e os que lhe sobrevierem por doação ou sucessão, além dos sub-rogados em seu lugar.');
  n('cc1660', 'CC, art. 1.660, I', 'lei', 'Na comunhão parcial, integram a comunhão os bens adquiridos onerosamente durante o casamento, ainda que só em nome de um dos cônjuges, observadas as exclusões legais.');
  n('cp10', 'CP, art. 10', 'lei', 'Inclui-se o dia do começo na contagem do prazo penal. Dias, meses e anos contam-se pelo calendário comum.');
  n('cp180-3', 'CP, art. 180, § 3º', 'lei', 'Configura receptação culposa adquirir ou receber coisa que, pela natureza, pela desproporção entre valor e preço ou pela condição de quem a oferece, deve presumir-se obtida por meio criminoso.');
  n('lei9605-art34', 'Lei 9.605/1998, art. 34, caput', 'lei', 'Tipifica a pesca em período proibido ou em lugar interditado por órgão competente.');
  /* ---- Registro de conferência (v0.2.0, 10/12/2026) ----
     conferida = redação comparada com a fonte oficial indicada nesta data; NÃO equivale a validação editorial.
     Pendências levam o motivo em `pend`. Nenhuma norma está 'validada': isso exige revisão humana. */
  var DIA = '2026-12-10';
  var F = {
    cp: ['Planalto — Código Penal compilado', 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm'],
    cpp: ['Planalto — Código de Processo Penal compilado', 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del3689compilado.htm'],
    cc: ['Planalto — Código Civil compilado', 'https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm'],
    cpc: ['Planalto — Código de Processo Civil', 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm'],
    cf: ['Planalto — Constituição compilada', 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicaocompilado.htm'],
    l8112: ['Planalto — Lei 8.112/1990 consolidada', 'https://www.planalto.gov.br/ccivil_03/leis/l8112cons.htm'],
    l9868: ['Planalto — Lei 9.868/1999', 'https://www.planalto.gov.br/ccivil_03/leis/l9868.htm'],
    l9882: ['Planalto — Lei 9.882/1999', 'https://www.planalto.gov.br/ccivil_03/leis/l9882.htm'],
    l9099: ['Planalto — Lei 9.099/1995', 'https://www.planalto.gov.br/ccivil_03/leis/l9099.htm'],
    l9278: ['Planalto — Lei 9.278/1996', 'https://www.planalto.gov.br/ccivil_03/leis/l9278.htm'],
    cdc: ['Planalto — CDC compilado', 'https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm'],
    l15160: ['Planalto — Lei 15.160/2025; normas.leg.br — publicação original e texto por dispositivo', 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15160.htm'],
    stj: ['STJ — Súmulas (SCON)', 'https://scon.stj.jus.br/SCON/sumstj/'],
    stf: ['STF — Aplicação das Súmulas', 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp']
  };
  function conf(fonte, ids) { ids.forEach(function (id) { var x = N[id]; if (!x) throw new Error('norma inexistente no registro de conferência: ' + id); x.st = 'conferida'; x.conf = DIA; x.fonte = F[fonte][0]; x.url = F[fonte][1]; }); }
  function pend(id, motivo) { var x = N[id]; if (!x) throw new Error('norma inexistente: ' + id); x.pend = motivo; }
  conf('cp', ['cp20', 'cp21', 'cp69', 'cp70', 'cp71', 'cp75', 'cp107', 'cp109', 'cp110', 'cp111', 'cp115', 'cp116', 'cp117', 'cp119']);
  conf('cpp', ['cpp282', 'cpp310', 'cpp311', 'cpp312', 'cpp313', 'cpp316', 'cpp366']);
  conf('cc', ['cc132', 'cc158', 'cc166', 'cc169', 'cc170', 'cc171', 'cc172', 'cc174', 'cc177', 'cc178', 'cc179', 'cc182', 'cc189', 'cc191', 'cc197', 'cc198', 'cc199', 'cc202', 'cc205', 'cc206-2', 'cc206-3-i', 'cc206-3-iv', 'cc206-3-v', 'cc206-5-i', 'cc207', 'cc208', 'cc209', 'cc210', 'cc211', 'cc1641', 'cc1784', 'cc1822', 'cc1829', 'cc1830', 'cc1831', 'cc1832', 'cc1833', 'cc1835', 'cc1836', 'cc1837', 'cc1838', 'cc1839', 'cc1840', 'cc1841', 'cc1844', 'cc1845', 'cc1846', 'cc1851', 'cc1852', 'cc1855']);
  conf('cpc', ['cpc180', 'cpc219', 'cpc220', 'cpc224', 'cpc229', 'cpc294', 'cpc300', 'cpc303', 'cpc304', 'cpc305', 'cpc311', 'cpc487', 'cpc1009', 'cpc1012', 'cpc1015', 'cpc1019', 'cpc1023', 'cpc1026', 'cpc1029', 'cpc1070']);
  conf('cf', ['cf5-xxx', 'cf5-xl', 'cf5-lvii', 'cf5-lxi', 'cf52-x', 'cf97', 'cf102-i-a', 'cf102-2', 'cf103', 'cf103-2', 'cf125-2']);
  conf('l8112', ['l8112-142', 'l8112-142-3', 'l8112-142-2', 'l8112-152']);
  conf('l9868', ['lei9868-27', 'lei12063']);
  conf('l9882', ['lei9882-1', 'lei9882-2', 'lei9882-4']);
  conf('l9099', ['lei9099-89']);
  conf('l9278', ['l9278-7']);
  conf('cdc', ['cdc27']);
  conf('l15160', ['lei15160']);
  conf('stj', ['stj-sum195', 'stj-sum220', 'stj-sum243', 'stj-sum415', 'stj-sum438', 'stj-sum659']);
  conf('stf', ['sv10']);
  ['lei9882-10', 'lei9882-11'].forEach(function (id) {
    N[id].st = 'conferida';
    N[id].conf = '2026-12-12';
    N[id].fonte = 'Senado Federal — Lei 9.882/1999';
    N[id].url = 'https://legis.senado.leg.br/norma/551758/publicacao/15674921';
  });
  N.cpp313.conf = '2026-12-12';
  N.cpp313.fonte = 'Câmara dos Deputados — Código de Processo Penal atualizado';
  N.cpp313.url = 'https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-3689-3-outubro-1941-322206-normaatualizada-pe.html';
  N.cp71.conf = '2026-12-12';
  N.cp71.fonte = 'Câmara dos Deputados — Código Penal atualizado';
  N.cp71.url = 'https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-2848-7-dezembro-1940-412868-normaatualizada-pe.html';
  var cpcCamara = 'https://www2.camara.leg.br/legin/fed/lei/2015/lei-13105-16-marco-2015-780273-normaatualizada-pl.html';
  ['cpc240', 'cpc297', 'cpc301', 'cpc312', 'cpc995', 'cpc1003', 'cpc1070'].forEach(function (id) {
    N[id].st = 'conferida';
    N[id].conf = id === 'cpc1070' ? '2026-12-12' : '2026-12-14';
    N[id].fonte = 'Câmara dos Deputados — Código de Processo Civil atualizado';
    N[id].url = cpcCamara;
  });
  /* ARQ-5 · recortes de apoio ao parecer de O guindaste de Elisa. */
  n('cc152', 'CC, art. 152', 'lei', 'A gravidade da coação depende das circunstâncias, inclusive sexo, idade, condição, saúde e temperamento da pessoa coagida.');
  n('cc153', 'CC, art. 153', 'lei', 'A ameaça do exercício normal de um direito e o simples temor reverencial não configuram coação.');
  n('cc157', 'CC, art. 157', 'lei', 'A lesão requer premente necessidade ou inexperiência e manifesta desproporção das prestações ao tempo da celebração. Suplemento suficiente oferecido ou redução do proveito aceita pela parte favorecida evita a anulação.');
  n('cc173', 'CC, art. 173', 'lei', 'A confirmação deve conter a substância do negócio e a vontade expressa de mantê-lo.');
  n('cc175', 'CC, art. 175', 'lei', 'A confirmação expressa ou a execução voluntária nos termos dos arts. 172 a 174 extingue as ações ou exceções de que o devedor dispunha contra o negócio anulável.');
  n('cc482', 'CC, art. 482', 'lei', 'A compra e venda pura torna-se obrigatória e perfeita quando as partes acordam sobre objeto e preço.');
  n('cpc10', 'CPC, art. 10', 'lei', 'Em qualquer grau de jurisdição, as partes devem poder se manifestar sobre o fundamento da decisão, inclusive em matéria de ofício.');
  n('cpc203', 'CPC, art. 203, § 2º', 'lei', 'É interlocutória a decisão judicial que não se enquadra na definição de sentença do § 1º.');
  n('cpc296', 'CPC, art. 296', 'lei', 'A tutela provisória mantém a eficácia na pendência do processo e pode ser revogada ou modificada a qualquer tempo. Durante a suspensão do processo, conserva a eficácia salvo decisão judicial em contrário.');
  n('cpc298', 'CPC, art. 298', 'lei', 'O juiz deve motivar de modo claro e preciso a decisão que concede, nega, modifica ou revoga tutela provisória.');
  n('cpc332', 'CPC, art. 332, § 1º', 'lei', 'O juiz pode julgar liminarmente improcedente o pedido se verificar desde logo a decadência ou a prescrição.');
  ['cc152', 'cc153', 'cc157', 'cc173', 'cc175', 'cc482', 'cpc10', 'cpc203', 'cpc296', 'cpc298', 'cpc332'].forEach(function (id) {
    var civil = id.startsWith('cc');
    N[id].st = 'conferida';
    N[id].conf = '2026-12-16';
    N[id].fonte = 'Câmara dos Deputados — Código ' + (civil ? 'Civil' : 'de Processo Civil') + ' atualizado';
    N[id].url = civil ? 'https://www2.camara.leg.br/legin/fed/lei/2002/lei-10406-10-janeiro-2002-432893-normaatualizada-pl.html' : cpcCamara;
  });
  /* conferidas na v0.1.0 em fontes públicas; mantidas, com a origem registrada */
  ['stf-t809', 'stf-t498', 'stf-t1236', 'stf-hc176473', 'stf-adi6581', 'stj-resp1368123', 'stj-resp1472945', 'stj-resp992749', 'stj-resp1617650', 'stj-eresp1281594', 'stj-resp1760966', 'stj-resp1797365', 'stj-t988', 'stj-sum676', 'stj-sum635', 'cjf-enun527'].forEach(function (id) { var x = N[id]; x.conf = x.conf || DIA; x.fonte = x.fonte || 'Conferência v0.1.0 em portais dos tribunais e notícias institucionais'; });
  /* C5 · escopo aprovado, fichas ainda pendentes de curadoria (docs/contraste/civil-*.md). */
  n('cc165', 'CC, art. 165', 'lei', 'Anulado o negócio fraudulento, a vantagem reverte ao acervo sobre o qual se efetua o concurso de credores.');
  n('cc1245', 'CC, art. 1.245', 'lei', 'A propriedade imobiliária entre vivos se transfere com o registro do título. Até o registro, o alienante continua havido como dono.');
  n('cc1246', 'CC, art. 1.246', 'lei', 'O registro produz efeitos desde a apresentação e prenotação do título no protocolo.');
  n('cpc790', 'CPC, art. 790, VI', 'lei', 'Respondem pela execução os bens cuja alienação ou oneração em fraude contra credores foi anulada em ação autônoma.');
  ['cc165', 'cc1245', 'cc1246', 'cpc790'].forEach(function (id) {
    var fonte = F[id === 'cpc790' ? 'cpc' : 'cc'];
    N[id].fonte = fonte[0]; N[id].url = fonte[1];
    pend(id, 'Texto literal disponível na lei seca. Síntese da ação pauliana aguarda conferência editorial.');
  });
  n('lmp20', 'Lei 11.340/2006, art. 20', 'lei', 'O texto prevê prisão preventiva do agressor de ofício, a requerimento do MP ou mediante representação policial. O STJ afasta a iniciativa autônoma para decretar a prisão, inclusive na Lei Maria da Penha.', 'conferida');
  N.lmp20.url = 'https://www2.camara.leg.br/legin/fed/lei/2006/lei-11340-7-agosto-2006-545133-normaatualizada-pl.html';
  N.lmp20.fonte = 'Câmara dos Deputados, Lei Maria da Penha atualizada';
  N.lmp20.conf = '2026-12-18';
  function cautelar(id, ref, sintese, registro, publicacao) {
    n(id, 'STJ, ' + ref, 'juris', sintese, 'conferida');
    N[id].url = 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=' + registro + '&dt_publicacao=' + publicacao;
    N[id].fonte = 'STJ, inteiro teor publicado em ' + publicacao;
    N[id].conf = '2026-12-18';
  }
  cautelar('stj-rhc145225', 'RHC 145.225/RO (6ª T., itens 2 a 5)', 'A vedação à preventiva de ofício alcança a Lei Maria da Penha (item 2). A maioria manteve a prisão porque considerou suficiente a provocação do MP ao pedir outras cautelares (itens 3 a 5).', '202100978596', '22/03/2022');
  cautelar('stj-hc1093285', 'AgRg no HC 1.093.285/SP (5ª T., itens 6 a 10)', 'Na leitura estrita, sem outro pedido de prisão ou representação policial, a conversão do flagrante em preventiva excede o pedido do MP limitado a cautelares diversas, mesmo em violência doméstica contra a mulher.', '202601676205', '09/10/2026');
  cautelar('stj-hc1095343', 'AgRg no HC 1.095.343/MG (5ª T., itens 4 e 5)', 'Na leitura estrita, pedir apenas cautelares diversas não supre a falta de pedido específico de preventiva ou de representação policial pela prisão.', '202601805246', '09/09/2026');
  cautelar('stj-hc1116419', 'AgRg no HC 1.116.419/DF (6ª T., itens 5 e 6)', 'Na leitura ampla, o pedido do MP de liberdade com cautelares diversas permite examinar a preventiva mesmo sem pedido de prisão. O juiz deve demonstrar a necessidade da prisão e a insuficiência das alternativas.', '202603090001', '21/09/2026');
  function pauliana(id, ref, sintese, registro, publicacao) {
    n(id, 'STJ, ' + ref, 'juris', sintese);
    N[id].url = 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=' + registro + '&dt_publicacao=' + publicacao;
    N[id].fonte = 'STJ, inteiro teor do acórdão publicado em ' + publicacao;
    pend(id, 'Precedente localizado no levantamento C0. A síntese e seus limites aguardam conferência editorial.');
  }
  pauliana('stj-resp971884', 'REsp 971.884/PR (3ª T., 22/03/2011)', 'O voto retificado limitou a ineficácia das doações à credora e ao montante do débito. Fatos sob o CC/1916.', '200701780294', '16/02/2012');
  pauliana('stj-resp1100525', 'REsp 1.100.525/RS (4ª T., 16/04/2013)', 'A pauliana busca a ineficácia relativa até o valor do débito perante o autor. O caso envolve alienações sucessivas e indenização por equivalente.', '200802351775', '23/04/2013');
  pauliana('stj-agint1561103', 'AgInt no REsp 1.561.103/SP (4ª T., 29/06/2020)', 'Reitera a ineficácia relativa limitada ao crédito do autor. No caso, determinou novo exame da má-fé na subaquisição.', '201501222835', '03/08/2020');
  pauliana('stj-resp118051', 'REsp 118.051/SP (3ª T., 08/06/2000)', 'Na doação de imóveis, prevaleceu o registro sobre a lavratura da escritura para iniciar a decadência sob o CC/1916.', '199700072444', '01/08/2000');
  pauliana('stj-agint2206778', 'AgInt no AREsp 2.206.778/SP (4ª T., 02/10/2023)', 'O voto manteve o registro da doação como marco do quadriênio. Cabia a quem alegou ciência anterior do credor prová-la.', '202202857174', '05/10/2023');
  pauliana('stj-agint2206114', 'AgInt no AREsp 2.206.114/SP (4ª T., 12/03/2024)', 'Manteve o registro como marco. O tribunal local não estabeleceu que o credor soubesse ou pudesse saber da alienação antes dele.', '202202847508', '14/03/2024');
  pend('cf226-3', 'Não conferido nesta rodada: dispositivo não determina cálculo; aguarda conferência no texto compilado da CF.');
  pend('cpp315', 'Não conferido nesta rodada; texto não foi localizado no trecho examinado da página compilada.');
  pend('cpp319', 'Não conferido nesta rodada; o laboratório cita apenas a existência do rol.');
  pend('cpc610', 'Não conferido nesta rodada; dispositivo não determina cálculo.');
  pend('cc1790', 'Cadastrado na C4 do contraste para a leitura literal riscada. Texto exibido a partir do normas.leg.br, sem conferência editorial desta ficha.');
  pend('lei12234', 'A página da Lei 12.234/2010 no Planalto não respondeu. Os efeitos (CP, arts. 109, VI, e 110, §1º) foram conferidos no texto compilado do CP.');
  pend('stf-adpf-municipal', 'Orientação descrita sem precedente identificado; requer indicação de acórdão representativo pelo editor.');
  pend('stj-ce304', 'Julgamento iniciado em 5/8/2026 na Corte Especial; nenhum desfecho localizado em busca de 10/12/2026.');
  ['dout-hibrido', 'dout-pf', 'dout-repr', 'dout-comp-nec', 'dout-inexist', 'dout-efeitos-anul', 'est-pmal'].forEach(function (id) { pend(id, 'Posição doutrinária ou nota do modelo: não há fonte oficial a conferir; depende de revisão editorial e indicação de autores.'); });

  /* ---- v0.2.1 (10/12/2026): pendências revisadas ---- */
  F.cpp2 = F.cpp;
  F.l12234 = ['Planalto — Lei 12.234/2010', 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2010/lei/l12234.htm'];
  F.cjf270 = ['CJF — Enunciado 270 (III Jornada de Direito Civil)', 'https://www.cjf.jus.br/enunciados/enunciado/531'];
  /* resolvidas por conferência em fonte oficial */
  conf('cf', ['cf226-3']); conf('cpp', ['cpp315', 'cpp319']); conf('cpc', ['cpc610']); conf('l12234', ['lei12234']);
  N.cpp319.sint = 'Entre as cautelares diversas da prisão, o inciso II permite restringir o acesso a lugares determinados para evitar novas infrações e o III permite proibir contato com pessoa determinada quando circunstâncias do fato justificam o afastamento.';
  n('cjf-enun270', 'CJF, Enunciado 270 (III Jornada de Direito Civil)', 'doutrina', 'O art. 1.829, I, só assegura concorrência com descendentes na separação convencional ou, na comunhão parcial e na participação final nos aquestos, se houver bens particulares, e a concorrência se restringe a eles.');
  conf('cjf270', ['cjf-enun270']);
  /* Controle de constitucionalidade · fundamentos e limites em docs/contraste/ca-controle.md. */
  function acordaoSTF(id, processo, documento, nota) {
    var ficha = N[id];
    ficha.st = 'conferida';
    ficha.conf = '2026-12-18';
    ficha.fonte = 'STF, Tribunal Pleno, ' + processo;
    ficha.url = 'https://jurisprudencia.stf.jus.br/pages/search/' + documento + '/false';
    ficha.obs = nota;
  }
  acordaoSTF('stf-pertinencia', 'ADI 7.907 AgR/DF, j. 30/03/2026, pp. 9–11', 'sjur559687',
    'Na ADI 7.907 AgR/DF, faltou vínculo entre os fins da confederação e o financiamento eleitoral. Na ADI 7.898/RJ (22/06/2026, p. 13), o impacto do feriado sobre o comércio justificou a legitimidade da autora. O pedido foi julgado improcedente.');
  acordaoSTF('stf-recepcao', 'ADI 5.565 AgR/DF, j. 05/09/2022, pp. 16–17', 'sjur473118',
    'O voto do relator remete à ADI 2/DF (06/02/1992). A ADPF exige lesão ou ameaça a preceito fundamental e subsidiariedade. A modulação tributária na ADPF 1.029/RJ (26/03/2025) não define o cabimento da ação.');
  N['stf-recepcao'].ed = 'ADI 2/DF (sjur114170) com ementa e ata oficiais conferidas. Falta conferir os votos. O link do inteiro teor retornou HTTP 403 em 18/12/2026.';
  acordaoSTF('stf-perda-objeto', 'ADI 1.302/RN, j. 31/08/2020, pp. 10–14 e 21', 'sjur437420',
    'Na ADI 1.302/RN, a alteração veio após o voto do relator. A ADI 7.257 ED/SC (10/06/2025, itens 4–6) examina as exceções. Se o conteúdo se repete, verifique o aditamento da inicial (ADI 6.396 AgR-segundo/DF, 02/12/2025). Efeitos concretos residuais podem ser discutidos nas vias ordinárias (ADI 2.571 ED/DF, 22/09/2025).');
  /* súmulas: URL individual de cada enunciado */
  [['stj-sum195', 195], ['stj-sum220', 220], ['stj-sum243', 243], ['stj-sum415', 415], ['stj-sum438', 438], ['stj-sum659', 659]].forEach(function (x) { N[x[0]].url = 'https://scon.stj.jus.br/SCON/sumstj/toc.jsp?sumula=' + x[1] + '.num.'; });
  N['stf-sum497'].url = 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=30&sumula=2108';
  N['stf-sum723'].url = 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=30&sumula=2651';
  N.sv10.url = 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=26&sumula=1216';

  /* ---- v0.2.3: rastreabilidade das 16 referências conferidas sem URL (10/12/2026) ----
     Só recebe URL o que teve fonte efetivamente identificada. Os portais do STF e do STJ recusaram acesso automatizado
     nesta rodada; onde o endereço segue padrão oficial já usado na base, isso fica dito na própria fonte. */
  (function () {
    function src(id, fonte, url) { N[id].fonte = fonte; if (url) N[id].url = url; }
    src('cjf-enun527', 'CJF, publicação oficial da V Jornada de Direito Civil (2012), enunciado 527', 'https://cjf.jus.br/cjf/corregedoria-da-justica-federal/centro-de-estudos-judiciarios-1/publicacoes-1/jornadas-cej/vjornadadireitocivil2012.pdf/@@download/file/VJornadadireitocivil2012.pdf');
    src('stf-adi6581', 'STF, Plenário, dispositivo final da ADI 6.581, republicado no DOU de 13/05/2022', 'https://legis.senado.leg.br/norma/35565743/publicacao/35853811');
    src('stj-hc1099011', 'STJ, Quinta Turma, item 7, DJEN 28/09/2026', 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202601980101&dt_publicacao=28/09/2026');
    N['stj-hc1099011'].conf = N['stf-adi6581'].conf = '2026-12-13';
    src('stj-t988', 'STJ, Tema 988 no sistema de repetitivos', 'https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&tipo_pesquisa=T&cod_tema_inicial=988&cod_tema_final=988');
    [['stj-sum676', 676], ['stj-sum635', 635]].forEach(function (x) { src(x[0], 'STJ, SCON, súmula ' + x[1] + ' (mesmo padrão de endereço das demais súmulas do STJ na base; página não aberta nesta rodada)', 'https://scon.stj.jus.br/SCON/sumstj/toc.jsp?sumula=' + x[1] + '.num.'); });
    var SEM = 'Conferência v0.1.0 em portais dos tribunais e notícias institucionais. URL oficial direta não cadastrada: ';
    ['stf-t809', 'stf-t498', 'stf-t1236'].forEach(function (id) { src(id, SEM + 'a página do tema no portal do STF depende do número de incidente, não localizado em fonte verificável nesta rodada'); });
    src('stf-hc176473', SEM + 'a página do processo no portal do STF depende do número de incidente, não localizado; julgamento confirmado em notícia institucional reproduzida por terceiros e em informativos');
    ['stj-resp1368123', 'stj-resp1472945', 'stj-resp992749', 'stj-resp1617650', 'stj-eresp1281594', 'stj-resp1760966', 'stj-resp1797365'].forEach(function (id) { src(id, SEM + 'o acórdão no STJ é localizado pelo número de registro, não identificado em fonte verificável nesta rodada'); });
  })();

  /* ---- v0.2.4: documentos oficiais enviados pelo usuário em 10/12/2026 ----
     Peças do STF verificáveis no serviço de autenticação do tribunal pelo código e senha impressos no rodapé;
     impressos do SCON/STJ; endereço do Portal de Precedentes do STJ informado pelo usuário. */
  (function () {
    var AUT = 'http://www.stf.jus.br/portal/autenticacao/autenticarDocumento.asp';
    function stf(id, peca, cod, senha, extra) { N[id].fonte = 'STF, ' + peca + ' — documento oficial; autenticação no portal do STF pelo código ' + cod + ' e senha ' + senha + (extra ? '. ' + extra : ''); N[id].url = AUT; N[id].conf = DIA; }
    stf('stf-hc176473', 'acórdão do HC 176.473/RR (Plenário, 27/4/2020, Rel. Min. Alexandre de Moraes), ementa com a tese', '93C5-E667-771F-2D98', '9F92-0AFE-3C4D-AC14');
    stf('stf-t809', 'acórdão dos ED no RE 878.694/MG (Plenário, sessão virtual de 19 a 25/10/2018), que transcreve a tese do Tema 809', 'B462-A810-8BD9-145B', '5BC6-ED7A-3BC1-BF5D', 'Os embargos limitaram a repercussão geral ao art. 1.829 do CC');
    stf('stf-t498', 'acórdão dos segundos ED no RE 646.721/RS (Plenário, sessão virtual de 19 a 25/10/2018)', 'C3B9-C2CB-78B1-D2DA', '4B60-F497-B38E-88EB', 'Confirma que a repercussão geral se restringe ao art. 1.829 do CC nas uniões estáveis homoafetivas; a redação integral da tese foi conferida no RE 878.694');
    N['stf-t1236'].fonte = 'Conferência v0.1.0 em portais dos tribunais e notícias institucionais. Documento oficial recebido (extrato de ata do ARE 1.309.642 de 18/10/2023, código CFDA-8245-43AF-840C, senha 866E-9E67-BBB3-6BAE) só registra a suspensão do julgamento após as sustentações orais: confirma processo e relator, não a tese. URL oficial direta não cadastrada';
    [['stj-sum676', 676, 'Terceira Seção, j. 11/12/2024, DJe 17/12/2024'], ['stj-sum635', 635, 'Primeira Seção, j. 12/6/2019, DJe 17/6/2019']].forEach(function (x) {
      N[x[0]].fonte = 'STJ, SCON, súmula ' + x[1] + ' (' + x[2] + '); enunciado conferido em impresso do SCON de 10/12/2026'; N[x[0]].conf = DIA;
    });
    N['cjf-enun527'].fonte += '; texto conferido também em impresso do SCON/STJ, Enunciados Científicos, V Jornada de Direito Civil, Família e Sucessões (10/12/2026)';
    N['stj-t988'].fonte = 'STJ, Tema 988. Inteiros teores dos REsp 1.696.396/MT e 1.704.520/MT, Corte Especial, DJe 19/12/2018. A tese só alcança interlocutórias proferidas após a publicação.';
    N['stj-t988'].conf = '2026-12-13';
  })();

  /* ---- v0.2.5: segundo lote de documentos enviados pelo usuário (10/12/2026) ----
     Três impressos do SCON tinham o mesmo número de outros processos (AREsp 1.760.966/MG, AREsp 1.617.650/RS, HC 992.749/RS)
     e não foram usados como fonte dos precedentes da base. */
  (function () {
    var IT = 'https://ww2.stj.jus.br/processo/revista/inteiroteor/?num_registro=';
    var PADRAO = ' URL no padrão oficial de inteiro teor por número de registro; página não aberta nesta rodada porque o portal recusa acesso automatizado';
    N['stj-resp1368123'].fonte = 'STJ, inteiro teor do REsp 1.368.123/SP (registro 2012/0103103-3; documento 1303827; Segunda Seção, j. 22/4/2015, DJe 8/6/2015; Rel. Min. Sidnei Beneti, acórdão do Min. Raul Araújo, vencida a Min. Nancy Andrighi), recebido do usuário.' + PADRAO;
    N['stj-resp1368123'].url = IT + '201201031033'; N['stj-resp1368123'].conf = DIA;
    N['stj-resp1472945'].fonte = 'STJ, ementa e acórdão do REsp 1.472.945/RJ (registro 2013/0335003-3; documento 38729942; Terceira Turma, por maioria, vencido o Min. Moura Ribeiro), recebido do usuário.' + PADRAO;
    N['stj-resp1472945'].url = IT + '201303350033'; N['stj-resp1472945'].conf = DIA;
    N['stj-resp1797365'].fonte = 'Conferência v0.1.0 em portais dos tribunais e notícias institucionais. Número de registro (2019/0040848-7) localizado em decisão oficial do STJ que transcreve a ementa (REsp 2.103.265/RJ, Rel. Min. Herman Benjamin, DJe 27/2/2024).' + PADRAO;
    N['stj-resp1797365'].url = IT + '201900408487';
    N['stj-resp1760966'].fonte += '. A Terceira Turma como órgão julgador também consta de decisão oficial do STJ que o cita (REsp 2.103.265/RJ, DJe 27/2/2024). O impresso recebido como “AREsp 1.760.966” é outro processo (MG, 2020) e não foi usado';
    N['stj-resp1617650'].fonte += '. O impresso recebido como “1.617.650” é outro processo (RE no AgInt nos EDcl no AREsp 1.617.650/RS, sobre o art. 229 do CPC) e não foi usado';
    N['stj-resp992749'].fonte += '. O impresso recebido como “992.749” é o HC 992.749/RS (2025), outro processo, e não foi usado';
    N['stj-eresp1281594'].fonte += '. O impresso recebido (AREsp 1.425.020/MS) apenas menciona o julgamento em voto transcrito; não serve como fonte do próprio EREsp';
    N['stf-t1236'].fonte = 'STF, extrato de ata do ARE 1.309.642 de 1º/2/2024 (Plenário, unanimidade), com a tese do Tema 1.236 — documento oficial; autenticação no portal do STF pelo código 53E6-CDB9-8E68-B257 e senha FC09-6946-0B8A-5C1D';
    N['stf-t1236'].url = 'http://www.stf.jus.br/portal/autenticacao/autenticarDocumento.asp'; N['stf-t1236'].conf = DIA; N['stf-t1236'].obs = 'Tese fixada em 1º/2/2024; a escritura pública é requisito expresso.';
  })();

  /* ---- v0.2.10: espelhos de acórdãos do Portal de Dados Abertos do STJ (CC BY), consultados em 10/12/2026 ----
     Registro, órgão, relator e datas conferidos no espelho oficial; ementa comparada com a síntese.
     O link de inteiro teor é montado pelo número de registro e pela data de publicação (padrão do SCON). */
  (function () {
    var IT = 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=';
    function stj(id, ref, conj, reg, pub, extra) {
      var n = N[id]; if (ref) n.ref = ref;
      n.fonte = 'STJ, Portal de Dados Abertos, espelho do acórdão (' + conj + '), registro ' + reg.slice(0, 4) + '/' + reg.slice(4, 11) + '-' + reg.slice(11) + ', DJe ' + pub + (extra ? '. ' + extra : '');
      n.url = IT + reg + '&dt_publicacao=' + pub; n.conf = DIA;
    }
    stj('stj-resp992749', 'STJ, REsp 992.749/MS (3ª T., Rel. Min. Nancy Andrighi, j. 1º/12/2009)', 'Terceira Turma', '200702295979', '05/02/2010', 'Orientação depois superada pelo REsp 1.472.945/RJ e pelo AgRg nos EREsp 1.472.945 (2ª Seção, j. 24/6/2015)');
    stj('stj-resp1617650', null, 'Terceira Turma', '201602017406', '01/07/2019');
    stj('stj-resp1760966', 'STJ, REsp 1.760.966/SP (3ª T., Rel. Min. Marco Aurélio Bellizze, j. 4/12/2018)', 'Terceira Turma', '201801452716', '07/12/2018');
    stj('stj-eresp1281594', 'STJ, EREsp 1.281.594/SP (Corte Especial, Rel. Min. Benedito Gonçalves, redator para o acórdão Min. Felix Fischer, j. 15/5/2019)', 'Corte Especial', '201102118907', '23/05/2019', 'A data de julgamento estava registrada como 14/5/2019 e foi corrigida pelo espelho oficial');
    N['stj-eresp1281594'].conf = '2026-12-12';
    N['stj-eresp1281594'].fonte = 'STJ, inteiro teor do EREsp 1.281.594/SP, registro 2011/0211890-7, DJe 23/5/2019, ementa e voto vencedor';
    stj('stj-resp1368123', null, 'Segunda Seção', '201201031033', '08/06/2015');
    stj('stj-resp1472945', null, 'Terceira Turma', '201303350033', '19/11/2014', 'Orientação confirmada pela Segunda Seção no AgRg nos EREsp 1.472.945 (j. 24/6/2015, DJe 29/6/2015)');
    stj('stj-resp1797365', 'STJ, REsp 1.797.365/RS (1ª T., red. p/ acórdão Min. Regina Helena Costa, vencido o relator Min. Sérgio Kukina, j. 3/10/2019)', 'Primeira Turma', '201900408487', '22/10/2019', 'Embargos de declaração acolhidos em 26/6/2023 (DJe 28/6/2023), sem efeitos modificativos, só para corrigir a consequência do provimento (restabelecimento da sentença); a tese foi mantida');
  })();
  N['juris-fracoes'].obs = 'REsp 2.046.123/MT, 6ª Turma, itens 10 e 11, DJe 27/10/2023. O HC 352.613/SP, 5ª Turma, DJe 05/04/2017, aplica 1/5 para três crimes. A Súmula 659 trata da continuidade comum.';
  N['juris-fracoes'].fonte = 'STJ, inteiro teor do REsp 2.046.123/MT';
  N['juris-fracoes'].url = 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202204019615&dt_publicacao=27/10/2023';
  N['juris-fracoes'].conf = '2026-12-13';
  N['stj-sum659'].fonte = 'STJ, Terceira Seção, j. 13/09/2023. O campo de publicação e a referência da ficha completa indicam DJe 18/09/2023. O resumo exibe 8/9 por engano.';
  N['stj-sum659'].url = 'https://scon.stj.jus.br/SCON/sumstj/doc.jsp?livre=%22659%22.num.&b=SUMU&p=false&l=10&i=1&operador=AND';
  N['stj-sum659'].conf = '2026-12-13';
  n('stj-hc1117534', 'STJ, AgRg no HC 1.117.534/SC', 'juris', 'Além das condições objetivas semelhantes, a continuidade delitiva exige unidade de desígnios.', 'pendente');
  N['stj-hc1117534'].fonte = 'STJ, Sexta Turma, item 5, DJEN 30/11/2026';
  N['stj-hc1117534'].url = 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202603166180&dt_publicacao=30/11/2026';
  ['stf-sum497', 'stf-sum723'].forEach(function (id) {
    pend(id, 'Consulta direta ao verbete pendente. Aplicação corroborada em acórdão do STJ no levantamento de 13/12/2026.');
  });
  N['stj-resp1617650'].ref = 'STJ, REsp 1.617.650/RS (3ª T., Rel. Min. Paulo de Tarso Sanseverino, j. 11/6/2019, Inf. 651)';
  ['cc138', 'cc167', 'cc168'].forEach(function (id) {
    pend(id, 'Síntese da revisão de Civil. Aguardando conferência editorial da redação e das ressalvas.');
  });

  /* permanecem pendentes, com motivo atualizado */
  pend('stf-adpf-municipal', 'Representativos identificados em votos de ministros reproduzidos por terceiros: ADPF 33 (Pleno, DJ 27/10/2006) e ADPF 388 (Pleno, j. 9/3/2016). Acórdãos não abertos no portal do STF.');
  pend('stj-ce304', 'Embargos de divergência na Corte Especial com julgamento iniciado em 5/8/2026. Os espelhos consultados em 13/12/2026 (janeiro a novembro) não confirmaram desfecho. Enquanto isso, o laboratório mantém as duas linhas (REsp 1.760.966/SP e REsp 1.797.365/RS) como controvérsia.');
  pend('dout-hibrido', 'Doutrina. Autor identificado: Francisco José Cahali (atribuição feita por Flávio Tartuce, GenJurídico, 28/2/2020). A corrente majoritária, contrária à reserva, é atribuída a Tartuce, Caio Mário e Maria Helena Diniz. Obras originais não consultadas.');
  pend('dout-pf', 'Doutrina. Uma corrente está documentada em fonte oficial: o Enunciado 270 do CJF equipara a participação final à comunhão parcial (concorrência só sobre bens particulares). A corrente que admite concorrência sobre todo o acervo foi localizada só em textos secundários, sem autor identificado com segurança.');
  pend('dout-repr', 'Doutrina. Nenhum autor que trate especificamente da quota do cônjuge com descendentes por estirpe foi localizado em busca de 10/12/2026. A indeterminação do modelo é mantida.');
  pend('dout-comp-nec', 'Doutrina. Os embargos de declaração no RE 878.694 foram rejeitados sem pronunciamento sobre o art. 1.845 (relato da RBDCivil, v. 23, 2020). A favor da inclusão do companheiro: Flávio Tartuce (IBDFAM). Contra: Conrado Paulino da Rosa (relato secundário). Obras originais não consultadas.');
  pend('dout-inexist', 'Doutrina. Autores identificados: Pontes de Miranda (Tratado de Direito Privado, t. IV) e Antônio Junqueira de Azevedo (Negócio jurídico: existência, validade e eficácia, 4. ed., Saraiva). Sumário e trechos vistos em repositório da USP; obras não consultadas na íntegra.');
  pend('dout-efeitos-anul', 'Doutrina. Pela eficácia ex tunc, com base no art. 182: Zeno Veloso (Invalidade do negócio jurídico, Del Rey, 2005) e Anderson Schreiber (Código Civil comentado). A corrente ex nunc, fundada no art. 177, é discutida por Flávio Tartuce (Migalhas, 30/6/2021). Obras originais não consultadas.');
  pend('est-pmal', 'Nota do modelo, não referência: o estatuto estadual não foi incorporado por decisão de escopo.');
  n('stj-resp1938645', 'STJ, REsp 1.938.645/CE (4ª Turma, rel. Min. Maria Isabel Gallotti, j. 4/6/2024)', 'juris', 'A oposição em contestação impede a estabilização. O autor deve ser intimado especificamente para aditar a inicial.', 'pendente');
  N['stj-resp1938645'].fonte = 'STJ, inteiro teor, DJe 6/9/2024, consulta de 13/12/2026';
  N['stj-resp1938645'].url = 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202101489065&dt_publicacao=06/09/2024';
  n('stj-resp2025626', 'STJ, REsp 2.025.626/RS (4ª Turma)', 'juris', 'A contestação que manifesta oposição à tutela antecipada antecedente impede sua estabilização.');
  F.stj2025626 = ['STJ — inteiro teor do REsp 2.025.626/RS', 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202202850493&dt_publicacao=05/09/2024'];
  F.stj1760966 = ['STJ — inteiro teor do REsp 1.760.966/SP', 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201801452716&dt_publicacao=07/12/2018'];
  conf('stj2025626', ['stj-resp2025626']);
  conf('stj1760966', ['stj-resp1760966']);
  /* Fontes oficiais consultadas para as fichas usadas nos casos práticos. */
  /* v0.2.19 (11/12/2026): estas fichas eram conferidas nas páginas da Câmara dos Deputados. Passaram ao normas.leg.br, a mesma fonte do gerador
     de textos: texto por dispositivo (CC, CPC e CF) ou compilação vigente que o próprio normas.leg.br serve (CP, CPP e Leis 8.112 e 9.605). */
  (function () {
    var D19 = '2026-12-11', NL = 'normas.leg.br (Congresso Nacional), ';
    var FN = {
      cc: [NL + 'Código Civil, texto por dispositivo, versão vigente em 11/12/2026', 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:2002-01-10;10406'],
      cpc: [NL + 'Código de Processo Civil, texto por dispositivo, versão vigente em 11/12/2026', 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:2015-03-16;13105'],
      cf: [NL + 'Constituição Federal, texto por dispositivo, versão vigente em 11/12/2026', 'https://normas.leg.br/?urn=urn:lex:br:federal:constituicao:1988-10-05;1988'],
      cp: [NL + 'Código Penal, compilação vigente mantida pela Câmara dos Deputados, consultada em 11/12/2026', 'https://normas.leg.br/?urn=urn:lex:br:federal:decreto.lei:1940-12-07;2848'],
      cpp: [NL + 'Código de Processo Penal, compilação vigente mantida pela Câmara dos Deputados, consultada em 11/12/2026', 'https://normas.leg.br/?urn=urn:lex:br:federal:decreto.lei:1941-10-03;3689'],
      l8112: [NL + 'Lei 8.112/1990, compilação vigente mantida pela Câmara dos Deputados, consultada em 11/12/2026', 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:1990-12-11;8112'],
      l9605: [NL + 'Lei 9.605/1998, compilação vigente mantida pela Câmara dos Deputados, consultada em 11/12/2026', 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:1998-02-12;9605']
    };
    function confNL(f, ids) { ids.forEach(function (id) { var x = N[id]; if (!x) throw new Error('norma inexistente: ' + id); x.st = 'conferida'; x.conf = D19; x.fonte = FN[f][0]; x.url = FN[f][1]; }); }
    confNL('cc', ['cc3', 'cc4', 'cc151', 'cc1659', 'cc1660']);
    confNL('cpc', ['cpc949']);
    confNL('cf', ['cf220-6']);
    confNL('cp', ['cp10', 'cp180-3']);
    confNL('cpp', ['cpp282', 'cpp310', 'cpp312', 'cpp319']);
    N.cpp282.conf = '2026-12-18';
    N.cpp282.fonte = 'Congresso Nacional, Código de Processo Penal, art. 282, §§ 2º, 4º e 6º, conferido na compilação do Senado Federal';
    confNL('l8112', ['l8112-238']);
    confNL('l9605', ['lei9605-art34']);
    N.cpp310.sint = 'Em até 24 horas da prisão, o juiz promove audiência de custódia por videoconferência em tempo real (redação da Lei 15.358/2026; presencial só por força maior, § 13) e decide fundamentadamente pelo relaxamento, pela conversão ou pela liberdade provisória. O perigo para a instrução ou para a prova recomenda a conversão (§ 5º, VI). O § 6º exige decisão fundamentada, com exame das circunstâncias dos §§ 2º e 5º e dos critérios do art. 312, § 3º.';
    N.cpp310.ref = 'CPP, art. 310';
  })();
  /* ---- v0.2.13 · normas das calculadoras de legítima, situação dos herdeiros e prazos sucessórios ----
     Conferidas em 11/12/2026: leis federais pelo texto por dispositivo do normas.leg.br (o mesmo usado na lei seca);
     Lei 14.010/2020 pelo Planalto; súmulas do STF pelo portal do STF; acórdãos do STJ pelo espelho oficial no Portal de Dados Abertos do STJ. */
  (function () {
    var D13 = '2026-12-11';
    var NL = 'normas.leg.br (Congresso Nacional), texto por dispositivo, versão vigente em 11/12/2026';
    var URL_CC = 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:2002-01-10;10406', URL_CPC = 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:2015-03-16;13105';
    var IT13 = 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=';
    function lei(id, ref, sint, url) { n(id, ref, 'lei', sint, 'conferida'); N[id].conf = D13; N[id].fonte = NL; N[id].url = url; }
    function cc(id, ref, sint) { lei(id, 'CC, ' + ref, sint, URL_CC); }
    function cpc(id, ref, sint) { lei(id, 'CPC, ' + ref, sint, URL_CPC); }
    cc('cc1842', 'art. 1.842', 'Na falta de irmão bilateral concorrente, irmãos unilaterais herdam em partes iguais.');
    cc('cc1843', 'art. 1.843', 'Sem irmãos, chamam-se os filhos de irmãos antes dos tios. Se concorrem apenas sobrinhos, a divisão é por cabeça e o filho de irmão bilateral tem o dobro da quota do filho de irmão unilateral.');
    cc('cc1853', 'art. 1.853', 'Na linha colateral, só representam os filhos de irmãos quando concorrem com irmãos do falecido.');
    cc('cc1854', 'art. 1.854', 'Os representantes recebem, em conjunto, a quota que o representado herdaria se vivo fosse.');
    cc('cc8', 'art. 8º', 'Comoriência: morrendo duas ou mais pessoas na mesma ocasião, sem prova de quem morreu antes, presumem-se mortas simultaneamente.');
    cc('cc544', 'art. 544', 'Doação de ascendente a descendente, ou de um cônjuge ao outro, importa adiantamento do que lhes cabe por herança.');
    cc('cc549', 'art. 549', 'É nula a doação na parte que exceder o que o doador, no momento da liberalidade, poderia dispor em testamento (doação inoficiosa).');
    cc('cc1792', 'art. 1.792', 'O herdeiro não responde por encargos superiores às forças da herança; cabe a ele provar o excesso, salvo se houver inventário.');
    cc('cc1795', 'art. 1.795', 'Coerdeiro que não soube da cessão de quota a estranho pode havê-la para si, depositando o preço, até 180 dias após a transmissão.');
    cc('cc1796', 'art. 1.796', 'Prevê a instauração do inventário em 30 dias da abertura da sucessão (o CPC, posterior, fixa dois meses).');
    cc('cc1800', 'art. 1.800, § 4º', 'Prole eventual: não concebido o herdeiro esperado em dois anos da abertura da sucessão, os bens reservados cabem aos herdeiros legítimos, salvo disposição em contrário.');
    cc('cc1804', 'art. 1.804', 'Aceita a herança, a transmissão é definitiva desde a abertura da sucessão; havendo renúncia, a transmissão tem-se por não verificada.');
    cc('cc1806', 'art. 1.806', 'A renúncia da herança deve constar de instrumento público ou termo judicial.');
    cc('cc1807', 'art. 1.807', 'Vinte dias após aberta a sucessão, o interessado pode pedir ao juiz prazo de até 30 dias para o herdeiro dizer se aceita, sob pena de a herança ser havida por aceita.');
    cc('cc1810', 'art. 1.810', 'Na sucessão legítima, a parte do renunciante acresce à dos outros herdeiros da mesma classe; sendo ele o único, devolve-se à classe seguinte.');
    cc('cc1811', 'art. 1.811', 'Ninguém representa o renunciante; mas, se ele for o único da classe ou todos renunciarem, os filhos dele herdam por direito próprio e por cabeça.');
    cc('cc1813', 'art. 1.813', 'Credores prejudicados pela renúncia podem, com autorização judicial, aceitar a herança em nome do renunciante, habilitando-se em 30 dias do conhecimento do fato.');
    cc('cc1814', 'art. 1.814', 'Causas de indignidade: homicídio doloso (ou tentativa) contra o autor da herança e familiares próximos, acusação caluniosa ou crime contra a honra, e violência ou fraude contra a liberdade de testar.');
    cc('cc1815', 'art. 1.815', 'A exclusão por indignidade é declarada por sentença; o direito de pedi-la extingue-se em quatro anos da abertura da sucessão; o MP tem legitimidade no caso de homicídio.');
    cc('cc1815a', 'art. 1.815-A', 'Nos casos do art. 1.814, o trânsito em julgado da sentença penal condenatória exclui de imediato o indigno, sem a sentença do art. 1.815 (Lei 14.661/2023).');
    cc('cc1816', 'art. 1.816', 'Os efeitos da exclusão são pessoais: os descendentes do excluído sucedem como se ele tivesse morrido antes da abertura da sucessão.');
    cc('cc1820', 'art. 1.820', 'Herança jacente: um ano após a primeira publicação do edital, sem herdeiro habilitado nem habilitação pendente, é declarada vacante.');
    cc('cc1824', 'art. 1.824', 'Petição de herança: o herdeiro pode demandar o reconhecimento do direito sucessório e a restituição da herança contra quem a possua.');
    cc('cc1847', 'art. 1.847', 'A legítima calcula-se sobre os bens existentes na abertura da sucessão, abatidas dívidas e despesas do funeral, somando-se depois os bens sujeitos a colação.');
    cc('cc1849', 'art. 1.849', 'O herdeiro necessário contemplado com a parte disponível ou com legado não perde a legítima.');
    cc('cc1850', 'art. 1.850', 'Para excluir os colaterais, basta que o testador disponha do patrimônio sem os contemplar.');
    cc('cc1854', 'art. 1.854', 'Os representantes só herdam o que herdaria o representado, se vivo fosse.');
    cc('cc1857', 'art. 1.857', 'Toda pessoa capaz pode testar; a legítima dos herdeiros necessários não pode ser incluída no testamento.');
    cc('cc1859', 'art. 1.859', 'O direito de impugnar a validade do testamento extingue-se em cinco anos do registro.');
    cc('cc1909', 'art. 1.909', 'Disposições testamentárias com erro, dolo ou coação são anuláveis em quatro anos de quando o interessado conheceu o vício.');
    cc('cc1961', 'art. 1.961', 'Os herdeiros necessários podem ser deserdados em todos os casos em que podem ser excluídos por indignidade.');
    cc('cc1964', 'art. 1.964', 'A deserdação só pode ser ordenada em testamento, com expressa declaração de causa.');
    cc('cc1965', 'art. 1.965', 'Cabe ao herdeiro instituído, ou a quem aproveite, provar a causa da deserdação, em quatro anos da abertura do testamento.');
    cc('cc1966', 'art. 1.966', 'O que o testador não destinar da quota disponível pertence aos herdeiros legítimos.');
    cc('cc1967', 'art. 1.967', 'Disposições que excedem a disponível são reduzidas: primeiro as quotas dos herdeiros instituídos, proporcionalmente; depois os legados, na proporção do valor; salvo preferência fixada pelo testador.');
    cc('cc1992', 'art. 1.992', 'O herdeiro que sonegar bens da herança, ou omiti-los na colação, perde o direito que sobre eles lhe cabia.');
    cc('cc1994', 'art. 1.994', 'A pena de sonegados só se impõe em ação movida pelos herdeiros ou pelos credores da herança.');
    cc('cc1996', 'art. 1.996', 'Só se argui sonegação depois de o inventariante declarar que não há outros bens, ou de o herdeiro declarar que não os possui.');
    cc('cc2002', 'art. 2.002', 'Descendentes que concorrem à sucessão do ascendente comum devem conferir as doações recebidas; o valor conferido entra na legítima sem aumentar a disponível.');
    cc('cc2003', 'art. 2.003', 'A colação iguala as legítimas dos descendentes e do cônjuge; sem bens suficientes no acervo, os bens doados são conferidos em espécie ou pelo valor.');
    cc('cc2004', 'art. 2.004', 'O valor de colação é o atribuído no ato de liberalidade; benfeitorias, rendimentos e perdas posteriores ficam com o donatário.');
    cc('cc2005', 'art. 2.005', 'Dispensam-se da colação as doações que o doador mandar sair da disponível, sem excedê-la (valor ao tempo da doação); presume-se assim a feita a descendente que não seria herdeiro necessário.');
    cc('cc2006', 'art. 2.006', 'A dispensa da colação pode ser dada em testamento ou no próprio título de liberalidade.');
    cc('cc2007', 'art. 2.007', 'Doações com excesso sobre o disponível no momento da liberalidade são reduzidas; com várias doações a herdeiros necessários, reduz-se a partir da última.');
    cc('cc2010', 'art. 2.010', 'Não vêm à colação os gastos ordinários com o descendente menor (educação, sustento, tratamento, enxoval) nem as despesas de casamento e de defesa criminal.');
    cc('cc2011', 'art. 2.011', 'Doações remuneratórias de serviços feitos ao ascendente não estão sujeitas a colação.');
    cc('cc2012', 'art. 2.012', 'Doação feita por ambos os cônjuges confere-se por metade no inventário de cada um.');
    cc('cc2028', 'art. 2.028', 'Prazos reduzidos pelo CC/2002 seguem a lei anterior se, na entrada em vigor do novo Código, já havia transcorrido mais da metade do tempo antigo.');
    cc('cc2027', 'art. 2.027', 'A partilha é anulável pelos vícios dos negócios jurídicos; o direito de anulá-la extingue-se em um ano.');
    cpc('cpc611', 'art. 611', 'O inventário deve ser instaurado em dois meses da abertura da sucessão e ultimado nos doze meses seguintes, prorrogáveis pelo juiz.');
    cpc('cpc615', 'art. 615', 'Requerer o inventário incumbe a quem está na posse e administração do espólio, no prazo do art. 611.');
    cpc('cpc628', 'art. 628', 'Herdeiro preterido pode pedir admissão antes da partilha; havendo necessidade de prova não documental, vai às vias ordinárias com reserva do quinhão.');
    cpc('cpc639', 'art. 639', 'O herdeiro obrigado à colação confere os bens ou o valor; os bens conferidos calculam-se pelo valor ao tempo da abertura da sucessão.');
    cpc('cpc640', 'art. 640', 'Renunciante e excluído devem conferir as liberalidades para repor a parte inoficiosa; o donatário escolhe os bens que bastem para a legítima e a disponível.');
    cpc('cpc657', 'art. 657', 'A partilha amigável é anulável por dolo, coação, erro essencial ou intervenção de incapaz, em um ano contado conforme o vício.');
    cpc('cpc658', 'art. 658', 'A partilha julgada por sentença é rescindível pelos vícios do art. 657, por preterição de formalidades ou se preteriu herdeiro ou incluiu quem não o seja.');
    cpc('cpc668', 'art. 668', 'A tutela de reserva no inventário perde eficácia se a ação não for proposta em 30 dias da intimação.');
    cpc('cpc975', 'art. 975', 'O direito à rescisão extingue-se em dois anos do trânsito em julgado da última decisão do processo.');
    var PL = 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/lei/L14010.htm';
    n('l14010-3', 'Lei 14.010/2020, art. 3º', 'lei', 'Prazos prescricionais impedidos ou suspensos da vigência da lei (12/6/2020) a 30/10/2020; a regra aplica-se também à decadência.', 'conferida');
    n('l14010-16', 'Lei 14.010/2020, art. 16', 'lei', 'Sucessões abertas a partir de 1º/2/2020: termo inicial do prazo do art. 611 do CPC dilatado para 30/10/2020; inventários iniciados antes disso têm o prazo de 12 meses suspenso até 30/10/2020.', 'conferida');
    ['l14010-3', 'l14010-16'].forEach(function (id) { N[id].conf = D13; N[id].fonte = 'Planalto, texto da Lei 14.010/2020 (DOU 12/6/2020; vigência na publicação, art. 21)'; N[id].url = PL; });
    n('stf-sum542', 'STF, Súmula 542', 'sumula', 'Não é inconstitucional a multa instituída pelo Estado-membro como sanção pelo retardamento do início ou da ultimação do inventário.', 'conferida');
    n('stf-sum149', 'STF, Súmula 149', 'sumula', 'É imprescritível a ação de investigação de paternidade, mas não a de petição de herança.', 'conferida');
    N['stf-sum542'].conf = N['stf-sum149'].conf = D13;
    N['stf-sum542'].fonte = N['stf-sum149'].fonte = 'STF, Aplicação das Súmulas no STF (portal do STF)';
    N['stf-sum542'].url = 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=30&sumula=3345';
    N['stf-sum149'].url = 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=30&sumula=1986';
    function stj13(id, ref, tipo, sint, orgao, reg, pub, extra) {
      n(id, ref, tipo, sint, 'conferida');
      N[id].conf = D13; N[id].url = IT13 + reg + '&dt_publicacao=' + pub;
      N[id].fonte = 'STJ, Portal de Dados Abertos, espelho do acórdão (' + orgao + '), registro ' + reg.slice(0, 4) + '/' + reg.slice(4, 11) + '-' + reg.slice(11) + ', DJe ' + pub + (extra ? '. ' + extra : '');
    }
    stj13('stj-t1200', 'STJ, Tema 1.200 (REsp 2.029.809 e 2.034.650, 2ª Seção, Rel. Min. Marco Aurélio Bellizze, j. 22/5/2024)', 'tema',
      'O prazo prescricional da petição de herança conta-se da abertura da sucessão, e a ação de reconhecimento de filiação não o impede, suspende nem interrompe, independentemente do trânsito em julgado.',
      'Segunda Seção', '202203082686', '28/05/2024', 'Recurso repetitivo; embargos de declaração rejeitados em 2026 (DJEN 18/5/2026 e 31/8/2026)');
    stj13('stj-resp1196946', 'STJ, REsp 1.196.946 (3ª T., Rel. Min. Sidnei Beneti, j. 19/8/2014)', 'juris',
      'A prescrição da ação de sonegados é de dez anos e conta do encerramento do inventário, porque até lá podem vir novas declarações.', 'Terceira Turma', '201001002110', '05/09/2014');
    stj13('stj-resp1698732', 'STJ, REsp 1.698.732 (3ª T., Rel. Min. Nancy Andrighi, j. 12/5/2020)', 'juris',
      'Se a ocultação impediu os herdeiros de identificar o bem durante o inventário, o prazo da ação de sonegados não conta das declarações nem do encerramento, mas da ciência inequívoca da lesão.', 'Terceira Turma', '201700107975', '18/05/2020');
    stj13('stj-resp1933685', 'STJ, REsp 1.933.685 (3ª T., Rel. Min. Nancy Andrighi, j. 15/3/2022)', 'juris',
      'A pretensão de nulidade de doação inoficiosa prescreve em vinte anos (CC/1916) ou dez anos (CC/2002), contados do registro do ato, salvo ciência inequívoca anterior do prejudicado.', 'Terceira Turma', '202100085781', '31/03/2022');
    stj13('stj-resp2057707', 'STJ, REsp 2.057.707 (4ª T., Rel. Min. Maria Isabel Gallotti, j. 20/2/2024)', 'juris',
      'Valor da colação pelo critério temporal: antes do CC/2002, valor ao óbito; entre o CC/2002 e o CPC/2015, valor da liberalidade corrigido até a abertura; depois do CPC/2015, valor na abertura ou, se alienado o bem, valor da alienação corrigido.', 'Quarta Turma', '202202869684', '29/02/2024');
    stj13('stj-resp2189038', 'STJ, REsp 2.189.038 (3ª T., Rel. Min. Nancy Andrighi, j. 9/6/2025)', 'juris',
      'A antinomia entre o CC e o CPC sobre o valor da colação resolve-se só pelo critério da temporalidade, não pelo da especialidade.', 'Terceira Turma', '202404792404', '12/06/2025');
    n('cjf-enun644', 'CJF, Enunciado 644 (VIII Jornada de Direito Civil)', 'doutrina', 'O bem doado em adiantamento de legítima é colacionado pelo valor atual na abertura da sucessão, se ainda for do donatário; se já alienado, pelo valor da alienação atualizado.', 'conferida');
    N['cjf-enun644'].conf = D13; N['cjf-enun644'].fonte = 'CJF, Enunciados aprovados na VIII Jornada de Direito Civil (2018); texto também transcrito no REsp 2.057.707';
    N['cjf-enun644'].url = 'https://cjf.jus.br/cjf/corregedoria-da-justica-federal/centro-de-estudos-judiciarios-1/publicacoes-1/jornadas-cej/viii-enunciados-publicacao-site-com-justificativa.pdf/@@download/file/Enunciados%20VIII%20Jornada%20Direito%20Civil.pdf';
  })();
  /* ---- v0.2.15 · sublaboratório de Sucessão testamentária ---- */
  (function () {
    var D15 = '2026-12-11', URL_CC = 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:2002-01-10;10406';
    var IT15 = 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=';
    function cc(id, ref, sint) { n(id, 'CC, ' + ref, 'lei', sint, 'conferida'); N[id].conf = D15; N[id].fonte = 'normas.leg.br (Congresso Nacional), texto por dispositivo, versão vigente em 11/12/2026'; N[id].url = URL_CC; }
    cc('cc1848', 'art. 1.848', 'Cláusulas de inalienabilidade, impenhorabilidade e incomunicabilidade sobre a legítima exigem justa causa declarada no testamento; é vedada a conversão dos bens da legítima em outros de espécie diversa.');
    cc('cc1860', 'art. 1.860', 'Não podem testar os incapazes nem quem, no ato, não tiver pleno discernimento; podem testar os maiores de dezesseis anos.');
    cc('cc1861', 'art. 1.861', 'A incapacidade superveniente não invalida o testamento, e a capacidade superveniente não valida o testamento do incapaz.');
    cc('cc1864', 'art. 1.864', 'Testamento público: escrito pelo tabelião, lido ao testador e a duas testemunhas a um só tempo e assinado por todos.');
    cc('cc1865', 'art. 1.865', 'Se o testador não souber ou não puder assinar, o tabelião o declara e uma das testemunhas assina a rogo.');
    cc('cc1868', 'art. 1.868', 'Testamento cerrado: escrito pelo testador ou a seu rogo e por ele assinado, entregue ao tabelião e aprovado na presença de duas testemunhas.');
    cc('cc1876', 'art. 1.876', 'Testamento particular: escrito de próprio punho ou por processo mecânico, lido e assinado na presença de pelo menos três testemunhas, que o subscrevem.');
    cc('cc1875', 'art. 1.875', 'Falecido o testador, o testamento cerrado é apresentado ao juiz, que o abre, manda registrar e ordena seu cumprimento, se não houver vício externo que o torne nulo ou suspeito de falsidade.');
    cc('cc1877', 'art. 1.877', 'Morto o testador, o testamento particular é publicado em juízo, com citação dos herdeiros legítimos.');
    cc('cc1878', 'art. 1.878', 'Confirma-se o testamento particular se as testemunhas forem contestes; faltando algumas, basta uma, se houver prova suficiente a critério do juiz.');
    cc('cc1879', 'art. 1.879', 'Em circunstâncias excepcionais declaradas na cédula, o testamento particular de próprio punho e assinado, sem testemunhas, pode ser confirmado a critério do juiz.');
    cc('cc1962', 'art. 1.962', 'Além das causas do art. 1.814, autorizam a deserdação dos descendentes: ofensa física, injúria grave, relações ilícitas com madrasta ou padrasto e desamparo do ascendente doente.');
    cc('cc1963', 'art. 1.963', 'Além das causas do art. 1.814, autorizam a deserdação dos ascendentes: ofensa física, injúria grave, relações ilícitas com o cônjuge do filho ou do neto e desamparo do descendente doente.');
    cc('cc1968', 'art. 1.968', 'Legado de prédio divisível reduz-se dividindo-o; se indivisível, conforme o excesso passe ou não de um quarto do valor, fica na herança ou com o legatário, com reposição em dinheiro.');
    cc('cc1973', 'art. 1.973', 'Sobrevindo descendente sucessível que o testador não tinha ou não conhecia quando testou, rompe-se o testamento em todas as disposições, se o descendente lhe sobreviver.');
    cc('cc1974', 'art. 1.974', 'Rompe-se também o testamento feito na ignorância de existirem outros herdeiros necessários.');
    cc('cc1975', 'art. 1.975', 'Não se rompe o testamento se o testador dispuser da sua metade sem contemplar os herdeiros necessários de cuja existência saiba, ou quando os exclua dessa parte.');
    n('cpc736', 'CPC, art. 736', 'lei', 'Qualquer interessado, exibindo traslado ou certidão do testamento público, pode requerer ao juiz que ordene seu cumprimento, observado o art. 735 no que couber.', 'conferida');
    N.cpc736.conf = D15; N.cpc736.fonte = 'normas.leg.br (Congresso Nacional), texto por dispositivo, versão vigente em 11/12/2026'; N.cpc736.url = 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:2015-03-16;13105';
    function stj(id, ref, sint, orgao, reg, pub) {
      n(id, ref, 'juris', sint, 'conferida'); N[id].conf = D15; N[id].url = IT15 + reg + '&dt_publicacao=' + pub;
      N[id].fonte = 'STJ, Portal de Dados Abertos, espelho do acórdão (' + orgao + '), registro ' + reg.slice(0, 4) + '/' + reg.slice(4, 11) + '-' + reg.slice(11) + ', publicação ' + pub;
    }
    stj('stj-resp1633254', 'STJ, REsp 1.633.254 (2ª Seção, Rel. Min. Nancy Andrighi, j. 11/3/2020)', 'As formalidades do testamento se examinam à luz da vontade do testador: importa saber se a falta da formalidade gera dúvida sobre essa vontade. Admitiu testamento particular com impressão digital no lugar da assinatura.', 'Segunda Seção', '201602761090', '18/03/2020');
    stj('stj-resp1444867', 'STJ, REsp 1.444.867 (3ª T., Rel. Min. Ricardo Villas Bôas Cueva, j. 23/9/2014)', 'Flexibilizam-se as formalidades das testemunhas do testamento particular quando escrito e assinado pelo testador e as circunstâncias indicam sua vontade; testamento apócrifo não se confirma.', 'Terceira Turma', '201303448800', '31/10/2014');
    stj('stj-resp1618754', 'STJ, REsp 1.618.754 (3ª T., Rel. Min. Nancy Andrighi, j. 26/9/2017)', 'A assinatura do testador é requisito essencial do testamento particular; não se admite assinatura a rogo, sobretudo havendo dúvida sobre a vontade.', 'Terceira Turma', '201602036273', '13/10/2017');
    /* C5 do contraste: localizado no espelho dos Dados Abertos do STJ por pesquisa auxiliar; conferência editorial pendente */
    n('stj-resp1583314', 'STJ, REsp 1.583.314 (3ª T., Rel. Min. Nancy Andrighi, j. 21/8/2018)', 'juris', 'A leitura do testamento particular a duas testemunhas, e não a três, é vício puramente formal que, sem dúvida sobre a capacidade ou a vontade do testador, não invalida o testamento. O acórdão diz consolidada a flexibilização das formalidades para preservar a vontade.');
    N['stj-resp1583314'].url = IT15 + '201600402892&dt_publicacao=23/08/2018';
    pend('stj-resp1583314', 'Cadastrado na C5 do contraste para a divergência T-1. Ementa localizada no espelho dos Dados Abertos do STJ (Terceira Turma, registro 2016/0040289-2, publicação 23/08/2018) por pesquisa auxiliar; sem conferência editorial desta ficha.');
    /* Falta de assinatura do testador (decisão do mantenedor de 12/12/2026): localizados no espelho dos Dados Abertos do STJ por pesquisa auxiliar; conferência editorial pendente */
    n('stj-resp2115909', 'STJ, REsp 2.115.909 (3ª T., Rel. Min. Moura Ribeiro, j. 16/6/2026)', 'juris', 'A flexibilização das formalidades do testamento particular não alcança a falta de assinatura do testador. O art. 1.879 exige documento de próprio punho e assinado; prova oral não cria testamento onde a lei exige forma escrita e assinada.');
    N['stj-resp2115909'].url = IT15 + '202304248110&dt_publicacao=24/06/2026';
    pend('stj-resp2115909', 'Cadastrado na correção da falta de assinatura em Testamentária. Ementa localizada no espelho dos Dados Abertos do STJ (Terceira Turma, registro 2023/0424811-0, publicação 24/06/2026) por pesquisa auxiliar; sem conferência editorial desta ficha.');
    n('stj-resp163617', 'STJ, REsp 163.617 (3ª T., Rel. Min. Carlos Alberto Menezes Direito, j. 7/10/1999)', 'juris', 'Não se admite testamento cerrado datilografado por outra pessoa sem a assinatura do testador, requisito essencial da forma. Julgado sob o art. 1.638, II, do CC/1916, correspondente ao art. 1.868 do CC/2002.');
    N['stj-resp163617'].url = IT15 + '199800083448&dt_publicacao=24/04/2000';
    pend('stj-resp163617', 'Cadastrado na correção da falta de assinatura em Testamentária. Ementa localizada no espelho dos Dados Abertos do STJ (Terceira Turma, registro 1998/0008344-8, publicação 24/04/2000) por pesquisa auxiliar. Julgado na vigência do CC/1916; a correspondência com o art. 1.868 do CC/2002 é inferência do cadastro, sem conferência editorial.');
    stj('stj-resp1615054', 'STJ, REsp 1.615.054 (3ª T., Rel. Min. Nancy Andrighi, j. 3/8/2017)', 'O rompimento é medida extrema, só admitida se o testador não sabia do descendente; provado que sabia, não há rompimento, e as disposições que excedem a disponível são reduzidas.', 'Terceira Turma', '201601901688', '10/08/2017');
    stj('stj-resp2221439', 'STJ, REsp 2.221.439 (3ª T., Rel. Min. Moura Ribeiro, j. 14/9/2026)', 'Sobrevindo herdeiro necessário que a testadora desconhecia, o testamento sobre todo o acervo rompe-se por inteiro; o art. 1.975 exige ciência do herdeiro e não autoriza simples redução.', 'Terceira Turma', '202502311390', '17/09/2026');
    stj('stj-resp1169639', 'STJ, REsp 1.169.639 (4ª T., Rel. Min. Luis Felipe Salomão, j. 11/12/2012)', 'O art. 1.973 só incide se, ao testar, o falecido não tinha prole ou não a conhecia; já havendo descendente, o superveniente não rompe o testamento, salvo prova de que o testador testaria de outro modo.', 'Quarta Turma', '200902324329', '04/02/2013');
    stj('stj-resp1185122', 'STJ, REsp 1.185.122 (3ª T., Rel. Min. Massami Uyeda, j. 17/2/2011)', 'Ajuizar interdição ou incidente de remoção contra o testador é exercício regular do direito de ação, não injúria grave para fins de deserdação.', 'Terceira Turma', '201000470288', '02/03/2011');
  })();
  /* ---- v0.2.16 · sublaboratório de Sucessão em geral ---- */
  (function () {
    var D16 = '2026-12-11', NL = 'normas.leg.br (Congresso Nacional), texto por dispositivo, versão vigente em 11/12/2026';
    var URL_CC = 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:2002-01-10;10406', URL_CPC = 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:2015-03-16;13105';
    var IT = 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=';
    function lei(id, ref, sint, url) { n(id, ref, 'lei', sint, 'conferida'); N[id].conf = D16; N[id].fonte = NL; N[id].url = url; }
    function cc(id, ref, sint) { lei(id, 'CC, ' + ref, sint, URL_CC); }
    cc('cc2', 'art. 2º', 'A personalidade civil começa do nascimento com vida, mas a lei põe a salvo, desde a concepção, os direitos do nascituro.');
    cc('cc80', 'art. 80', 'Consideram-se imóveis para os efeitos legais os direitos reais sobre imóveis e as ações que os asseguram, e o direito à sucessão aberta.');
    cc('cc1785', 'art. 1.785', 'A sucessão abre-se no lugar do último domicílio do falecido.');
    cc('cc1787', 'art. 1.787', 'Regula a sucessão e a legitimação para suceder a lei vigente ao tempo da abertura.');
    cc('cc1793', 'art. 1.793', 'O direito à sucessão aberta e o quinhão do coerdeiro podem ser cedidos por escritura pública; é ineficaz a cessão de direito sobre bem da herança considerado singularmente e a disposição de bem do acervo, pendente a indivisibilidade, sem autorização judicial.');
    cc('cc1794', 'art. 1.794', 'O coerdeiro não pode ceder sua quota a estranho se outro coerdeiro a quiser, tanto por tanto.');
    cc('cc1798', 'art. 1.798', 'Legitimam-se a suceder as pessoas nascidas ou já concebidas no momento da abertura da sucessão.');
    cc('cc1799', 'art. 1.799', 'Na sucessão testamentária, podem ainda ser chamados os filhos ainda não concebidos de pessoas indicadas pelo testador, vivas na abertura, as pessoas jurídicas e as fundações cuja organização o testador determinar.');
    cc('cc1805', 'art. 1.805', 'A aceitação expressa faz-se por declaração escrita; a tácita resulta de atos próprios de herdeiro. Atos oficiosos, conservatórios ou de administração provisória e a cessão gratuita, pura e simples, aos demais coerdeiros não importam aceitação.');
    cc('cc1808', 'art. 1.808', 'Não se pode aceitar ou renunciar a herança em parte, sob condição ou a termo; legados e quinhões de títulos diversos podem ser deliberados separadamente.');
    cc('cc1809', 'art. 1.809', 'Falecendo o herdeiro antes de declarar se aceita a herança, o poder de aceitar passa aos herdeiros dele, salvo vocação sob condição suspensiva ainda não verificada.');
    cc('cc1812', 'art. 1.812', 'São irrevogáveis os atos de aceitação ou de renúncia da herança.');
    cc('cc1817', 'art. 1.817', 'Valem as alienações onerosas a terceiros de boa-fé e os atos de administração do herdeiro antes da sentença de exclusão; o excluído restitui frutos e é indenizado das despesas de conservação.');
    cc('cc1818', 'art. 1.818', 'O indigno sucede se o ofendido o reabilitou expressamente em testamento ou ato autêntico; sem isso, contemplado em testamento por quem conhecia a causa, sucede no limite da deixa.');
    lei('cpc792', 'CPC, art. 792', 'É fraude à execução a alienação ou oneração de bem quando tramitava contra o devedor ação capaz de reduzi-lo à insolvência, entre outros casos; a alienação é ineficaz em relação ao exequente.', URL_CPC);
    function stj(id, ref, sint, orgao, reg, pub) {
      n(id, ref, 'juris', sint, 'conferida'); N[id].conf = D16; N[id].url = IT + reg + '&dt_publicacao=' + pub;
      N[id].fonte = 'STJ, Portal de Dados Abertos, espelho do acórdão (' + orgao + '), registro ' + reg.slice(0, 4) + '/' + reg.slice(4, 11) + '-' + reg.slice(11) + ', publicação ' + pub;
    }
    stj('stj-resp1943848', 'STJ, REsp 1.943.848 (3ª T., Rel. Min. Nancy Andrighi, j. 15/2/2022)', 'O rol do art. 1.814 é taxativo, sem hipóteses criadas por analogia, mas admite interpretação não literal: exclui-se o herdeiro que praticou ato infracional análogo ao homicídio doloso contra os pais.', 'Terceira Turma', '202101790877', '18/02/2022');
    /* C5 do contraste: localizado no espelho dos Dados Abertos do STJ por pesquisa auxiliar; conferência editorial pendente */
    n('stj-resp1938984', 'STJ, REsp 1.938.984 (3ª T., Rel. Min. Nancy Andrighi, j. 15/2/2022)', 'juris', 'É juridicamente possível o pedido de exclusão, por indignidade, do herdeiro que praticou ato infracional análogo ao homicídio doloso contra os pais. O acórdão registra a severa controvérsia doutrinária sobre a taxatividade do rol do art. 1.814 e sobre os métodos para interpretá-lo.');
    N['stj-resp1938984'].url = IT + '202101519743&dt_publicacao=18/02/2022';
    pend('stj-resp1938984', 'Cadastrado na C5 do contraste como registro da controvérsia doutrinária (decisão do mantenedor de 12/12/2026). Ementa localizada no espelho dos Dados Abertos do STJ (Terceira Turma, registro 2021/0151974-3, publicação 18/02/2022) por pesquisa auxiliar; sem conferência editorial desta ficha.');
    stj('stj-resp1622331', 'STJ, REsp 1.622.331 (3ª T., Rel. Min. Ricardo Villas Bôas Cueva, j. 8/11/2016)', 'A aceitação, expressa ou tácita, é irrevogável; pedir a abertura do inventário e arrolar bens, com advogado constituído, importa aceitação tácita e impede renúncia posterior.', 'Terceira Turma', '201201793492', '14/11/2016');
    stj('stj-resp1402675', 'STJ, REsp 1.402.675 (3ª T., Rel. Min. Nancy Andrighi, j. 12/12/2017)', 'Renúncia em favor de pessoa determinada é renúncia translativa, isto é, cessão de direitos hereditários; o surgimento posterior de herdeiro desconhecido configura erro substancial que a invalida.', 'Terceira Turma', '201303017790', '18/12/2017');
    stj('stj-resp1252353', 'STJ, REsp 1.252.353 (4ª T., Rel. Min. Luis Felipe Salomão, j. 21/5/2013)', 'A renúncia à herança pelo devedor já citado, que o torna insolvente, é fraude à execução, ineficaz perante o exequente; mesmo translativa e gratuita, dispensa prova de má-fé do beneficiado.', 'Quarta Turma', '201100624849', '21/06/2013');
    stj('stj-resp1809548', 'STJ, REsp 1.809.548 (3ª T., Rel. Min. Ricardo Villas Bôas Cueva, j. 19/5/2020)', 'A cessão de direitos hereditários sobre bem singular, por escritura pública e sem direito de incapazes, não é nula: tem eficácia condicionada à atribuição do bem ao cedente na partilha e transmite a posse.', 'Terceira Turma', '201901065955', '27/05/2020');
  })();
  /* ---- v0.2.17 · sublaboratório de Inventário e partilha ---- */
  (function () {
    var D17 = '2026-12-11', NL = 'normas.leg.br (Congresso Nacional), texto por dispositivo, versão vigente em 11/12/2026';
    var URL_CC = 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:2002-01-10;10406', URL_CPC = 'https://normas.leg.br/?urn=urn:lex:br:federal:lei:2015-03-16;13105';
    var IT = 'https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=';
    function lei(id, ref, sint, url) { n(id, ref, 'lei', sint, 'conferida'); N[id].conf = D17; N[id].fonte = NL; N[id].url = url; }
    function cc(id, ref, sint) { lei(id, 'CC, ' + ref, sint, URL_CC); }
    function cpc(id, ref, sint) { lei(id, 'CPC, ' + ref, sint, URL_CPC); }
    cc('cc2016', 'art. 2.016', 'A partilha é sempre judicial se os herdeiros divergirem ou se algum deles for incapaz.');
    cc('cc2017', 'art. 2.017', 'Na partilha, observa-se a maior igualdade possível quanto ao valor, à natureza e à qualidade dos bens.');
    cc('cc2019', 'art. 2.019', 'Bens insuscetíveis de divisão cômoda que não caibam num só quinhão são vendidos judicialmente, salvo adjudicação a todos ou a quem a requerer, repondo a diferença em dinheiro; havendo mais de um interessado, faz-se licitação.');
    cc('cc2021', 'art. 2.021', 'Bens remotos, litigiosos ou de liquidação morosa ou difícil podem ser reservados para sobrepartilha, partilhando-se os demais, com o consentimento da maioria dos herdeiros.');
    cc('cc2022', 'art. 2.022', 'Ficam sujeitos a sobrepartilha os bens sonegados e quaisquer outros da herança de que se tiver ciência após a partilha.');
    cpc('cpc506', 'art. 506', 'A sentença faz coisa julgada entre as partes e não prejudica terceiros.');
    N.cpc506.conf = '2026-12-12';
    N.cpc506.fonte = 'normas.leg.br (Congresso Nacional), texto por dispositivo, versão vigente em 12/12/2026';
    cpc('cpc612', 'art. 612', 'O juiz do inventário decide as questões de direito cujos fatos estejam provados por documento; as que dependem de outras provas vão às vias ordinárias.');
    cpc('cpc617', 'art. 617', 'Ordem de nomeação do inventariante: cônjuge ou companheiro que convivia com o falecido, herdeiro na posse, qualquer herdeiro, herdeiro menor por seu representante, testamenteiro, cessionário, inventariante judicial e pessoa estranha idônea.');
    cpc('cpc642', 'art. 642', 'Antes da partilha, o credor do espólio com prova literal pode pedir o pagamento de dívida vencida; concordando as partes, separam-se dinheiro ou bens suficientes.');
    cpc('cpc654', 'art. 654', 'Pago o imposto de transmissão e juntada a certidão negativa de dívida com a Fazenda, o juiz julga a partilha por sentença; dívida garantida não impede o julgamento.');
    cpc('cpc659', 'art. 659', 'A partilha amigável entre partes capazes é homologada de plano; transitada a homologação, expedem-se formal e alvarás e intima-se o fisco para o lançamento administrativo do imposto.');
    cpc('cpc662', 'art. 662', 'No arrolamento, não se conhecem questões sobre lançamento, pagamento ou quitação de taxas judiciárias e tributos de transmissão; o imposto é lançado administrativamente.');
    cpc('cpc664', 'art. 664', 'Espólio de valor igual ou inferior a mil salários mínimos processa-se por arrolamento, com estimativa de valores e plano de partilha do inventariante; provada a quitação dos tributos, o juiz julga a partilha.');
    cpc('cpc665', 'art. 665', 'O arrolamento do art. 664 cabe também havendo interessado incapaz, se concordarem todas as partes e o Ministério Público.');
    cpc('cpc669', 'art. 669', 'Sujeitam-se à sobrepartilha os bens sonegados, os descobertos após a partilha, os litigiosos ou de liquidação difícil ou morosa e os situados em lugar remoto.');
    function cnj(id, ref, sint) {
      n(id, ref, 'lei', sint, 'conferida'); N[id].conf = D17;
      N[id].fonte = 'CNJ, Resolução 35/2007, texto compilado até a Resolução 695/2026'; N[id].url = 'https://atos.cnj.jus.br/files/compilado133356202608286a918e449c75c.pdf#page=' + (id === 'cnj-res35-15' ? 6 : 5);
    }
    cnj('cnj-res35-12a', 'Resolução CNJ 35/2007, art. 12-A (Res. 571/2024)', 'Admite inventário por escritura com interessado menor ou incapaz se o quinhão ou a meação dele forem pagos em parte ideal de cada bem, sem ato de disposição sobre esses bens, e se o Ministério Público se manifestar a favor, condição de eficácia; impugnação leva ao juízo.');
    cnj('cnj-res35-12b', 'Resolução CNJ 35/2007, art. 12-B (Res. 571/2024)', 'Admite inventário por escritura com testamento se todos estiverem assistidos por advogado, houver autorização expressa do juízo sucessório na ação de abertura e cumprimento, por sentença transitada, e todos forem capazes e concordes, observado o art. 12-A se houver incapaz; vedada se o testamento reconhecer filho ou contiver declaração irrevogável.');
    cnj('cnj-res35-15', 'Resolução CNJ 35/2007, art. 15 (Res. 695/2026)', 'A escritura dispensa a prova de recolhimento prévio do ITCMD. Isso não dispensa o imposto devido. O tabelião registra a declaração das partes sobre as obrigações tributárias, a apuração e o recolhimento conforme a lei estadual ou distrital, inclusive eventuais isenções ou não incidências. Já recolhido o imposto, não se aplica a comunicação do § 2º. Sem recolhimento prévio, o tabelião comunica a lavratura ao fisco em cinco dias ou conforme a legislação tributária.');
    function stj(id, ref, sint, orgao, reg, pub) {
      n(id, ref, 'juris', sint, 'conferida'); N[id].conf = D17; N[id].url = IT + reg + '&dt_publicacao=' + pub;
      N[id].fonte = 'STJ, Portal de Dados Abertos, espelho do acórdão (' + orgao + '), registro ' + reg.slice(0, 4) + '/' + reg.slice(4, 11) + '-' + reg.slice(11) + ', publicação ' + pub;
    }
    stj('stj-resp1808767', 'STJ, REsp 1.808.767 (4ª T., Rel. Min. Luis Felipe Salomão, j. 15/10/2019)', 'Cabe inventário extrajudicial mesmo havendo testamento, se os interessados forem capazes, concordes e assistidos por advogado, desde que o testamento tenha sido registrado judicialmente ou haja autorização expressa do juízo.', 'Quarta Turma', '201901146094', '03/12/2019');
    stj('stj-resp2181097', 'STJ, REsp 2.181.097 (4ª T., Rel. Min. João Otávio de Noronha, j. 28/4/2025)', 'A anulação de partilha amigável por vício de consentimento sujeita-se ao prazo decadencial de um ano; a partilha extrajudicial vale mesmo com testamento, se os herdeiros forem capazes e concordes.', 'Quarta Turma', '202404239657', '05/05/2025');
    function inteiroTeor(id, ref, sint, orgao, reg, pub) {
      stj(id, ref, sint, orgao, reg, pub);
      N[id].conf = '2026-12-12';
      N[id].fonte = 'STJ, inteiro teor do acórdão (' + orgao + '), registro ' + reg + ', publicação ' + pub;
    }
    inteiroTeor('stj-resp1951456', 'STJ, REsp 1.951.456/RS (3ª T., Rel. Min. Nancy Andrighi, j. 23/8/2022)', 'Com interessados capazes e concordes, admite-se inventário extrajudicial se houver prévio registro judicial do testamento ou autorização expressa do juízo competente.', 'Terceira Turma', '202102372993', '25/08/2022');
    inteiroTeor('stj-aresp2460192', 'STJ, AgInt nos EDcl no AREsp 2.460.192/RN (3ª T., Rel. Min. Marco Aurélio Bellizze, j. 20/5/2024)', 'Reitera a possibilidade de escritura com testamento nas condições indicadas pelo STJ. O agravo foi desprovido com incidência das Súmulas 7 e 83.', 'Terceira Turma', '202302916076', '23/05/2024');
    inteiroTeor('stj-resp2082386', 'STJ, REsp 2.082.386 (3ª T., Rel. Min. Nancy Andrighi, j. 12/9/2023)', 'A ordem do art. 617 do CPC deve ser observada, sem discricionariedade, mas pode ser alterada excepcionalmente se houver razões fundadas.', 'Terceira Turma', '202301617550', '15/09/2023');
    inteiroTeor('stj-resp1857852', 'STJ, REsp 1.857.852 (3ª T., Rel. Min. Nancy Andrighi, j. 16/3/2021)', 'A coisa julgada da partilha não alcança terceiros, como o litisconsorte necessário não citado; a sentença homologatória é ineficaz em relação a ele.', 'Terceira Turma', '202000097505', '22/03/2021');
    inteiroTeor('stj-cc124274', 'STJ, CC 124.274/PR (2ª Seção, Rel. Min. Raul Araújo, j. 8/5/2013)', 'A sentença homologatória da partilha não faz coisa julgada em relação a herdeiro que não participou do inventário; seu meio é a ação de petição de herança.', 'Segunda Seção', '201201849037', '20/05/2013');
  })();
  /* Acórdãos de mérito, inteiros teores na Pesquisa de Jurisprudência do STF. */
  (function () {
    function merito(id, processo, documento, trecho, alcance) {
      var ficha = N[id];
      ficha.conf = '2026-12-12';
      ficha.fonte = 'STF, Tribunal Pleno, ' + processo + ', inteiro teor, ementa, item ' + trecho;
      ficha.url = 'https://jurisprudencia.stf.jus.br/pages/search/' + documento + '/false';
      ficha.obs = alcance;
    }
    var partilha = 'A decisão alcança inventários judiciais sem trânsito em julgado da sentença de partilha e partilhas extrajudiciais ainda sem escritura pública.';
    merito('stf-t809', 'RE 878.694/MG, j. 10/5/2017', 'sjur379763', 4, partilha);
    merito('stf-t498', 'RE 646.721/RS, j. 10/5/2017', 'sjur373165', 3, partilha);
    merito('stf-t1236', 'ARE 1.309.642/SP, j. 1/2/2024', 'sjur499440', 10, 'A decisão tem efeitos prospectivos e preserva situações jurídicas definitivamente constituídas. A mudança consensual de regime segue os requisitos legais.');
  })();
  /* Dosimetria · sínteses pedagógicas */
  [
    [11, 'Desprezam-se frações de dia na pena privativa de liberdade.'],
    [33, 'Regime inicial de reclusão conforme quantidade da pena, reincidência e critérios do art. 59.'],
    [44, 'No crime doloso, a substituição requer pena de até quatro anos, ausência de violência ou grave ameaça à pessoa e exame de suficiência e reincidência, observado o § 3º.'],
    [59, 'A pena-base é individualizada entre os limites cominados à vista das oito circunstâncias judiciais.'],
    [61, 'A reincidência é agravante. Não se reutiliza circunstância que constitui ou qualifica o crime.'],
    [65, 'A confissão espontânea da autoria perante a autoridade é atenuante (III, d).'],
    [67, 'O concurso de agravantes e atenuantes exige ponderar circunstâncias preponderantes.'],
    [68, 'Fixam-se a pena-base, a intermediária e a definitiva, nessa ordem. Na Parte Especial, o parágrafo único permite limitar causas concorrentes de mesmo sentido à mais intensa.'],
    [77, 'Suspensão da execução condicionada aos requisitos do artigo, subsidiária à substituição. Limite ordinário de dois anos e especial de quatro anos.'],
    [155, 'O furto mediante concurso de duas ou mais pessoas tem pena de reclusão de dois a oito anos e multa (§ 4º, IV).']
  ].forEach(function (par) {
    var id = 'cp' + par[0];
    n(id, 'CP, art. ' + par[0], 'lei', par[1], 'conferida');
    N[id].fonte = 'Câmara dos Deputados · Código Penal atualizado';
    N[id].conf = '2026-12-11';
    N[id].url = 'https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-2848-7-dezembro-1940-412868-normaatualizada-pe.html';
  });
  [[231, 'A atenuante não reduz a pena aquém do mínimo legal.'],
   [241, 'Uma mesma condenação não pode servir como agravante de reincidência e circunstância judicial negativa.'],
   [269, 'Admite-se o semiaberto para reincidente com pena até quatro anos e circunstâncias judiciais favoráveis.'],
   [440, 'Fixada a base no mínimo legal, a gravidade abstrata por si só não justifica regime mais rigoroso.']
  ].forEach(function (par) {
    var id = 'stj-sum' + par[0];
    n(id, 'STJ, Súmula ' + par[0], 'sumula', par[1]);
    N[id].url = 'https://scon.stj.jus.br/SCON/sumstj/toc.jsp?sumula=' + par[0] + '.num.';
  });
  n('stj-t585', 'STJ, Tema 585', 'tema', 'Confissão e reincidência simples, inclusive específica, admitem compensação integral. A multirreincidência exige ponderação distinta.');
  N['stj-t585'].url = 'https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&tipo_pesquisa=T&cod_tema_inicial=585&cod_tema_final=585';
  /* ---- L1 · linhas do tempo: fontes da Sucessão legítima (13/12/2026) ---- */
  (function () {
    var D = '2026-12-13', PL = 'https://www.planalto.gov.br/ccivil_03/';
    function planalto(id, ref, sint, fonte, url) { n(id, ref, 'lei', sint, 'conferida'); N[id].conf = D; N[id].fonte = 'Planalto, ' + fonte; N[id].url = PL + url; }
    var CC = 'texto compilado do Código Civil (Lei 10.406/2002)', URL_CC = 'leis/2002/l10406compilada.htm';
    planalto('cc1639', 'CC, art. 1.639', 'Os nubentes estipulam o regime antes do casamento; o regime vigora desde a data do casamento (§ 1º); a alteração exige autorização judicial em pedido motivado de ambos, ressalvados direitos de terceiros (§ 2º).', CC, URL_CC);
    planalto('cc2041', 'CC, art. 2.041', 'As regras do CC/2002 sobre a ordem da vocação hereditária (arts. 1.829 a 1.844) não se aplicam à sucessão aberta antes de sua vigência; prevalece o CC/1916.', CC, URL_CC);
    planalto('cc2044', 'CC, art. 2.044', 'O Código entra em vigor um ano após a publicação.', CC + '. Publicado no DOU de 11/1/2002; a vigência em 11/1/2003 é a data adotada pelo laboratório, com registro da divergência sobre 10 ou 11/1/2003', URL_CC);
    N.cc2044.obs = 'A contagem do ano (10 ou 11/1/2003) já foi discutida; o laboratório adota 11/1/2003.';
    planalto('l12344', 'Lei 12.344/2010', 'Eleva para 70 anos a idade do art. 1.641, II, do CC. Vigência na data da publicação (art. 2º).', 'texto da Lei 12.344, de 9/12/2010 (DOU 10/12/2010)', '_ato2007-2010/2010/lei/l12344.htm');
    planalto('cc1916-258', 'CC/1916, art. 258, parágrafo único, II', 'Separação obrigatória no casamento do maior de sessenta e da maior de cinquenta anos.', 'texto da Lei 3.071/1916 (revogada pela Lei 10.406/2002)', 'leis/l3071.htm');
    planalto('l8971-2', 'Lei 8.971/1994, art. 2º', 'Companheiro sobrevivente: usufruto de um quarto dos bens se houver filhos, de metade se não houver filhos mas houver ascendentes; totalidade da herança na falta de descendentes e ascendentes. Vigência na publicação (art. 4º).', 'texto da Lei 8.971, de 29/12/1994 (DOU 30/12/1994)', 'leis/l8971.htm');
    n('cc1641-ii-orig', 'CC, art. 1.641, II (redação original)', 'lei', 'Separação obrigatória no casamento da pessoa maior de sessenta anos, até a Lei 12.344/2010.', 'pendente');
    N['cc1641-ii-orig'].pend = 'Redação original não comparada com o DOU de 11/1/2002; a idade de sessenta anos decorre da ementa da Lei 12.344/2010, que eleva a idade para setenta.';
    n('cc1916-1806', 'CC/1916, art. 1.806', 'lei', 'Vigência do Código Civil de 1916 em 1º/1/1917.', 'pendente');
    N['cc1916-1806'].pend = 'A página do Planalto aponta a vigência para o art. 1.806, mas o texto do artigo não foi lido nesta rodada.';
    n('stj-agrg-eresp1472945', 'STJ, AgRg nos EREsp 1.472.945/RJ (2ª Seção, j. 24/6/2015, DJe 29/6/2015)', 'juris', 'A Segunda Seção mantém a concorrência do cônjuge casado em separação convencional com os descendentes.', 'pendente');
    N['stj-agrg-eresp1472945'].pend = 'Datas reproduzidas da conferência do REsp 992.749 e do REsp 1.472.945; o acórdão do agravo não foi lido nesta rodada.';
    n('stj-eresp1623858', 'STJ, EREsp 1.623.858/MG (2ª Seção, Rel. Des. conv. Lázaro Guimarães, j. 23/5/2018)', 'juris', 'No regime da separação legal, comunicam-se os bens adquiridos na constância do casamento, desde que comprovado o esforço comum.', 'pendente');
    N['stj-eresp1623858'].pend = 'Tese, órgão, relator e data conferidos no Dizer o Direito (Informativo 628 do STJ, comentário de 9/2018); acórdão oficial não lido nesta rodada.';
    N['stj-eresp1623858'].url = 'https://www.dizerodireito.com.br/2018/09/no-regime-de-separacao-legal-de-bens.html';
    n('stf-sum377', 'STF, Súmula 377', 'sumula', 'No regime de separação legal de bens, comunicam-se os adquiridos na constância do casamento.', 'pendente');
    N['stf-sum377'].pend = 'Enunciado não comparado com o portal do STF nesta rodada (o portal não responde ao acesso automatizado).';
  })();
  /* ---- L2 · linhas do tempo: fonte da Prescrição civil (14/12/2026) ---- */
  n('cc1916-177', 'CC/1916, art. 177 (redação da Lei 2.437/1955)', 'lei', 'As ações pessoais prescrevem ordinariamente em vinte anos, contados da data em que poderiam ter sido propostas.', 'conferida');
  N['cc1916-177'].conf = '2026-12-14'; N['cc1916-177'].url = 'https://www.planalto.gov.br/ccivil_03/leis/l3071.htm';
  N['cc1916-177'].fonte = 'Planalto, texto da Lei 3.071/1916 (revogada): a redação de vinte anos para as ações pessoais traz a nota "Redação dada pela Lei nº 2.437, de 1955"; a original previa trinta anos';
  /* Revisão de Controle e PAD. O registro de conferência não substitui a curadoria humana. */
  ['lei9868-2', 'lei9868-14'].forEach(function (id) {
    N[id].st = 'conferida';
    N[id].conf = '2026-12-14';
    N[id].fonte = 'Câmara dos Deputados, Lei 9.868/1999, texto atualizado via normas.leg.br';
    N[id].url = 'https://normas.leg.br/api/public/binario/148444f1-e003-4d83-8a4d-d9e6d1ff8b7f/texto';
  });
  N['l8112-142'].conf = '2026-12-14';
  N['l8112-142'].fonte = 'Câmara dos Deputados, Lei 8.112/1990, art. 142 e § 1º, texto atualizado';
  N['l8112-142'].url = 'https://www2.camara.leg.br/legin/fed/lei/1990/lei-8112-11-dezembro-1990-322161-normaatualizada-pl.html';
  N['stj-sum635'].conf = '2026-12-14';
  N['stj-sum635'].fonte = 'STJ, Informativo 649, de 21/06/2019, p. 1, enunciado da Súmula 635';
  N['stj-sum635'].url = 'https://processo.stj.jus.br/docs_internet/informativos/PDF/Inf0649.pdf#page=1';

  /* ---- L2 · linhas do tempo: fontes do Inventário (14/12/2026) ---- */
  (function () {
    var D = '2026-12-14';
    n('lei11441', 'Lei 11.441/2007, art. 1º (CPC/1973, art. 982)', 'lei', 'Havendo testamento ou interessado incapaz, o inventário é judicial; se todos forem capazes e concordes, inventário e partilha podem ser feitos por escritura pública, com assistência de advogado. Vigência na publicação (art. 4º).', 'conferida');
    N.lei11441.conf = D; N.lei11441.fonte = 'Planalto, texto da Lei 11.441, de 4/1/2007 (DOU 5/1/2007)'; N.lei11441.url = 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/lei/l11441.htm';
    n('cnj-res35-15-orig', 'Resolução CNJ 35/2007, art. 15 (redação original)', 'lei', 'O recolhimento dos tributos incidentes deve anteceder a lavratura da escritura.', 'conferida');
    N['cnj-res35-15-orig'].conf = D; N['cnj-res35-15-orig'].fonte = 'CNJ, texto original da Resolução 35, de 24/4/2007 (vigência na publicação, art. 54)'; N['cnj-res35-15-orig'].url = 'https://www.cnj.jus.br/wp-content/uploads/2016/07/rescnj_35.pdf';
    N['cnj-res35-15-orig'].obs = 'A linha do tempo começa na data do ato.';
    N['cnj-res35-15-orig'].ed = 'A data de publicação no DJ não foi localizada (entre 24/4 e 3/5/2007).';
    n('cnj-res571', 'Resolução CNJ 571/2024', 'lei', 'Altera a Resolução CNJ 35/2007 e inclui os arts. 12-A (interessado incapaz) e 12-B (testamento). Vigência na publicação (art. 3º).', 'pendente');
    N['cnj-res571'].pend = 'Texto e cláusula de vigência conferidos no PDF oficial do CNJ; a data do DJe (30/8/2024) vem do Portal DORI, porque a página do ato no CNJ não responde ao acesso automatizado.';
    N['cnj-res571'].url = 'https://atos.cnj.jus.br/files/original2309432024083066d251371bc21.pdf';
    n('cnj-res695', 'Resolução CNJ 695/2026', 'lei', 'Altera o art. 15 da Resolução CNJ 35/2007 e dispensa a prova de recolhimento prévio do ITCMD na escritura. Vigência na publicação (art. 2º).', 'pendente');
    N['cnj-res695'].pend = 'Data do ato (26/8/2026) e publicação no DJe de 28/8/2026 (edição 206/2026) conferidas no IRIB; cláusula de vigência em reprodução do texto. O portal de atos do CNJ não responde ao acesso automatizado.';
  })();
  /* ---- L2 · linhas do tempo: fontes de Recursos (14/12/2026) ---- */
  (function () {
    var D = '2026-12-14', U = 'https://www.stj.jus.br/sites/portalp/Leis-e-normas/Enunciados-administrativos';
    n('stj-ea2', 'STJ, Enunciado administrativo 2', 'lei', 'Aos recursos interpostos com fundamento no CPC/1973, relativos a decisões publicadas até 17 de março de 2016, exigem-se os requisitos de admissibilidade nele previstos, com as interpretações dadas até então pela jurisprudência do STJ.', 'conferida');
    n('stj-ea3', 'STJ, Enunciado administrativo 3', 'lei', 'Aos recursos interpostos com fundamento no CPC/2015, relativos a decisões publicadas a partir de 18 de março de 2016, exigem-se os requisitos de admissibilidade recursal na forma do novo CPC.', 'conferida');
    ['stj-ea2', 'stj-ea3'].forEach(function (id) {
      N[id].conf = D; N[id].url = U;
      N[id].fonte = 'STJ, página oficial dos Enunciados administrativos (texto e datas de corte conferidos em 14/12/2026)';
      N[id].obs = 'Na linha do tempo, o marco é a data de publicação da decisão recorrida.';
      N[id].ed = 'A data da sessão do Plenário que aprovou o enunciado não consta da página oficial e não foi usada como marco.';
    });
  })();
  /* ---- L2 · linhas do tempo: fontes da Prisão preventiva (14/12/2026) ---- */
  (function () {
    var D = '2026-12-14';
    function pl(id, url, fonte) { N[id].conf = D; N[id].url = url; N[id].fonte = fonte; }
    n('cpp311-5349', 'CPP, art. 311 (redação da Lei 5.349/1967)', 'lei', 'Em qualquer fase do inquérito policial ou da instrução criminal, cabe a preventiva decretada pelo juiz de ofício, a requerimento do MP ou do querelante, ou mediante representação da autoridade policial.', 'conferida');
    pl('cpp311-5349', 'https://www.planalto.gov.br/ccivil_03/leis/1950-1969/l5349.htm', 'Planalto, texto da Lei 5.349, de 3/11/1967 (DOU 7/11/1967)');
    n('l12403', 'Lei 12.403/2011', 'lei', 'Reforma as cautelares pessoais do CPP. Vigência 60 dias após a publicação (art. 3º); DOU de 5/5/2011, em vigor desde 4/7/2011 (LC 95/1998, art. 8º, § 1º).', 'conferida');
    pl('l12403', 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12403.htm', 'Planalto, texto da Lei 12.403, de 4/5/2011 (DOU 5/5/2011); data de vigência calculada pela regra da LC 95/1998, art. 8º, § 1º');
    n('cpp311-12403', 'CPP, art. 311 (redação da Lei 12.403/2011)', 'lei', 'Em qualquer fase da investigação policial ou do processo penal, cabe a preventiva decretada pelo juiz de ofício, se no curso da ação penal, ou a requerimento do MP, do querelante ou do assistente, ou por representação da autoridade policial.', 'conferida');
    pl('cpp311-12403', 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12403.htm', 'Planalto, texto da Lei 12.403/2011, art. 1º');
    n('cpp310-12403', 'CPP, art. 310, II (redação da Lei 12.403/2011)', 'lei', 'Ao receber o auto de prisão em flagrante, o juiz converte a prisão em preventiva quando presentes os requisitos do art. 312 e inadequadas ou insuficientes as cautelares diversas. O texto não menciona requerimento.', 'conferida');
    pl('cpp310-12403', 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12403.htm', 'Planalto, texto da Lei 12.403/2011, art. 1º');
    n('l13964', 'Lei 13.964/2019', 'lei', 'Retira do art. 311 do CPP a decretação de ofício e cria a revisão nonagesimal (art. 316, parágrafo único). Vigência após 30 dias da publicação (art. 20); DOU de 24/12/2019, edição extra, em vigor desde 23/1/2020 (LC 95/1998, art. 8º, § 1º).', 'conferida');
    pl('l13964', 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/lei/l13964.htm', 'Planalto, texto da Lei 13.964, de 24/12/2019 (DOU 24/12/2019, edição extra; partes vetadas promulgadas no DOU de 30/4/2021); data de vigência calculada pela regra da LC 95/1998, art. 8º, § 1º');
    n('stj-rhc131263', 'STJ, RHC 131.263/GO (3ª Seção, j. 24/2/2021)', 'juris', 'Por maioria, a conversão do flagrante em preventiva exige requerimento do MP ou representação da autoridade policial; o juiz não converte de ofício. A 6ª Turma admitia a conversão e ficou vencida.', 'pendente');
    N['stj-rhc131263'].url = 'https://www.conjur.com.br/2021-fev-24/stj-proibe-conversao-oficio-prisao-flagrante-preventiva/';
    N['stj-rhc131263'].pend = 'Órgão, data, maioria, tese e divergência anterior entre as Turmas conferidos em notícia do Conjur de 24/2/2021. O inteiro teor no SCON (DJe 15/4/2021) não aceita acesso automatizado.';
  })();
  /* ---- Linhas do tempo: rodada de pendências (14/12/2026) ---- */
  (function () {
    var D = '2026-12-14', INF628 = 'https://scon.stj.jus.br/docs_internet/informativos/PDF/Inf0628.pdf';
    function ok(id, fonte, url) { var x = N[id]; x.st = 'conferida'; x.conf = D; x.fonte = fonte; if (url) x.url = url; delete x.pend; }
    N['stj-rhc131263'].ref = 'STJ, RHC 131.263/GO (3ª Seção, Rel. Min. Sebastião Reis Júnior, j. 24/2/2021)';
    ok('stj-rhc131263', 'Dizer o Direito, comentário ao Informativo 686 do STJ (relator, órgão, data e tese), e Conjur de 24/2/2021 (maioria e divergência anterior entre as Turmas). O inteiro teor no SCON não aceita acesso automatizado', 'https://www.dizerodireito.com.br/2021/04/o-que-acontece-se-o-juiz-decretar.html');
    N['stj-eresp1623858'].ref = 'STJ, EREsp 1.623.858/MG (2ª Seção, Rel. Des. conv. Lázaro Guimarães, j. 23/5/2018, DJe 30/5/2018)';
    ok('stj-eresp1623858', 'STJ, Informativo 628 (publicação oficial): órgão, relator, unanimidade, datas e tese destacada', INF628);
    ok('stf-sum377', 'Enunciado transcrito no inteiro teor do EREsp 1.623.858/MG, conforme o Informativo 628 do STJ (publicação oficial). O portal do STF não responde ao acesso automatizado', INF628);
    ok('cc1790', 'Planalto, texto compilado do Código Civil (consulta de 13/12/2026), com as notas "Vide RE 646.721" e "Vide RE 878.694"', 'https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm');
    N['stj-ce304'].ref = 'STJ, Corte Especial, EREsp 1.797.365/RS (Rel. Min. Mauro Campbell Marques; julgamento iniciado em 5/8/2026)';
    N['stj-ce304'].url = 'https://www.migalhas.com.br/quentes/461757/contestacao-substitui-agravo-contra-manutencao-de-liminar-stj-julga';
    N['stj-ce304'].pend = 'Conferido em 14/12/2026 (Migalhas): o relator votou pelo não conhecimento dos embargos, por falta de similitude entre os acórdãos, e o Min. João Otávio de Noronha pediu vista. Nenhum desfecho localizado. Se prevalecer o não conhecimento, a Corte Especial não resolverá o mérito da divergência.';
    N['stj-agrg-eresp1472945'].pend = 'Acórdão do agravo não localizado em fonte aberta. Achado de 14/12/2026: a Segunda Seção já afirmara a concorrência na separação convencional, na fundamentação (não na tese destacada) do REsp 1.368.123/SP, j. 22/4/2015, DJe 8/6/2015 (Informativo 563). A resposta da faixa não muda; a curadoria decide se o marco da Seção recua para 22/4/2015.';
  })();
  /* ---- Linhas do tempo: segunda rodada de pendências (14/12/2026) ---- */
  (function () {
    var x = N['cc1641-ii-orig'];
    x.st = 'conferida'; x.conf = '2026-12-14'; delete x.pend;
    x.fonte = 'MPF/PGR, Parecer AGEP-STF/PGR 573170/2023 no ARE 1.309.642/SP (Tema 1.236), de 3/7/2023: a separação obrigatória do CC/2002 "se destinava inicialmente às pessoas maiores de 60 anos" até a Lei 12.344/2010. Fonte oficial do conteúdo; a letra do DOU de 11/1/2002 não foi lida, porque Planalto, Câmara e Senado servem a página truncada ou não aceitam o acesso automatizado';
    x.url = 'https://www.mpf.mp.br/pgr/arquivos/2023/ARE1309642_CPTMCTF.pdf';
    N['cc1916-1806'].pend = 'Tentativas de 14/12/2026 sem sucesso: a página do Planalto chega truncada antes do art. 1.806; Câmara e Senado não exibem o artigo ao acesso automatizado; o download direto foi recusado pela rede. A data de 1º/1/1917 aparece em fontes secundárias.';
  })();
  /* ---- Linhas do tempo: terceira rodada de pendências (16/12/2026) ---- */
  (function () {
    var D = '2026-12-16', U = 'https://www.migalhas.com.br/arquivos/2015/11/art20151110-04.pdf';
    var F = 'STJ, inteiro teor do REsp 1.294.404/RS (3ª T., Rel. Min. Ricardo Villas Bôas Cueva, j. 20/10/2015, DJe 29/10/2015; registro 2011/0280653-0, documento 1455397), em cópia do acórdão publicada pelo Migalhas. O voto cita o precedente como orientação da Segunda Seção';
    n('stj-resp1382170', 'STJ, REsp 1.382.170/SP (2ª Seção, Rel. Min. Moura Ribeiro, red. p/ acórdão Min. João Otávio de Noronha, j. 22/4/2015, DJe 26/5/2015)', 'juris', 'O cônjuge casado em separação convencional é herdeiro necessário e concorre com os descendentes; a lei só afasta a concorrência na separação legal do art. 1.641.', 'conferida');
    N['stj-resp1382170'].conf = D; N['stj-resp1382170'].fonte = F; N['stj-resp1382170'].url = U;
    var x = N['stj-agrg-eresp1472945'];
    x.ref = 'STJ, AgRg nos EREsp 1.472.945/RJ (2ª Seção, Rel. Min. Antonio Carlos Ferreira, j. 24/6/2015, DJe 29/6/2015)';
    x.st = 'conferida'; x.conf = D; x.fonte = F; x.url = U; delete x.pend;
    N['cnj-res695'].url = 'https://atos.cnj.jus.br/files/original132829202608286a918cfd903c8.pdf';
    N['cnj-res695'].pend = 'Texto e cláusula de vigência (art. 2º: na data da publicação) conferidos em 16/12/2026 no PDF oficial do CNJ, enviado pelo mantenedor. O PDF não traz a data do DJe: 28/8/2026 vem do IRIB e coincide com a data do arquivo no portal de atos do CNJ, sem confirmação direta da edição do DJe.';
    N['cnj-res571'].pend = 'Texto e cláusula de vigência (art. 3º: na data da publicação) conferidos no PDF oficial do CNJ, reconferido em 16/12/2026 em cópia enviada pelo mantenedor. O PDF não traz a data do DJe: 30/8/2024 vem do Portal DORI e coincide com a data do arquivo no portal de atos do CNJ, sem confirmação direta da edição do DJe.';
  })();
  /* ---- Linhas do tempo: CC/1916, art. 1.806 (16/12/2026) ---- */
  (function () {
    var x = N['cc1916-1806'];
    x.st = 'conferida'; x.conf = '2026-12-16'; delete x.pend;
    x.fonte = 'Planalto, versão de impressão da Lei 3.071/1916 (l3071impressao.htm), impressa em PDF pelo mantenedor em 16/12/2026: "Art. 1.806. O Código Civil entrará em vigor no dia 1º de janeiro de 1917." (DOU de 5/1/1916)';
    x.url = 'https://www.planalto.gov.br/ccivil_03/leis/l3071impressao.htm';
    /* Datas do DJe/CNJ informadas pelo mantenedor em 16/12/2026; texto já conferido no PDF oficial. */
    [['cnj-res571', '30/8/2024', 'Portal DORI'], ['cnj-res695', '28/8/2026', 'IRIB']].forEach(function (r) {
      var y = N[r[0]];
      y.st = 'conferida'; y.conf = '2026-12-16'; delete y.pend;
      y.fonte = 'CNJ, PDF oficial da resolução (texto e cláusula de vigência na publicação); publicação no DJe/CNJ em ' + r[1] + ' confirmada pelo mantenedor em 16/12/2026, coincidente com o ' + r[2] + ' e com a data do arquivo no portal de atos do CNJ';
    });
  })();
  /* ---- L2 · linhas do tempo: fontes da Prescrição penal (16/12/2026) ---- */
  (function () {
    var D = '2026-12-16', U7209 = 'https://www.planalto.gov.br/ccivil_03/leis/1980-1988/l7209.htm';
    function pl(id, url, fonte) { N[id].conf = D; N[id].url = url; N[id].fonte = fonte; }
    n('cp109-vi-7209', 'CP, art. 109, VI (redação da Lei 7.209/1984)', 'lei', 'A prescrição ocorre em dois anos se o máximo da pena é inferior a um ano. Substituída pela Lei 12.234/2010, que elevou o prazo para três anos.', 'conferida');
    pl('cp109-vi-7209', U7209, 'Planalto, texto da Lei 7.209, de 11/7/1984 (DOU 13/7/1984), art. 1º');
    n('cp110-2-7209', 'CP, art. 110, § 2º (redação da Lei 7.209/1984)', 'lei', 'A prescrição pela pena aplicada (§ 1º) pode ter por termo inicial data anterior à do recebimento da denúncia ou da queixa. Revogado pela Lei 12.234/2010 (art. 4º).', 'conferida');
    pl('cp110-2-7209', U7209, 'Planalto, texto da Lei 7.209, de 11/7/1984 (DOU 13/7/1984), art. 1º');
    n('l11596', 'Lei 11.596/2007', 'lei', 'Deu ao art. 117, IV, do CP a redação "pela publicação da sentença ou acórdão condenatórios recorríveis". Vigência na publicação (art. 3º), no DOU de 30/11/2007.', 'conferida');
    pl('l11596', 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/lei/l11596.htm', 'Planalto, texto da Lei 11.596, de 29/11/2007 (DOU 30/11/2007)');
    N.lei12234.ref = 'Lei 12.234/2010 (DOU 6/5/2010)';
    N.lei12234.sint = 'Elevou para três anos o prazo do art. 109, VI, e vedou a prescrição pela pena aplicada com termo inicial anterior à denúncia ou queixa (art. 110, § 1º), revogando o § 2º. Vigência na publicação (art. 3º), no DOU de 6/5/2010.';
    N.lei12234.conf = D;
    N.lei12234.fonte = 'Planalto, texto da Lei 12.234, de 5/5/2010, com a nota de publicação no DOU de 6/5/2010';
  })();
  Object.keys(N).forEach(function (id) { var x = N[id]; if (x.st === 'pendente' && !x.pend) x.pend = 'Sem conferência registrada.'; });
})(typeof window !== 'undefined' ? window : globalThis);
