/* Microecossistema: Erro no Direito Penal. Módulo declarativo: a configuração abaixo é JSON puro (sem funções) e é a amostra usada no playground de configuração. */
(function (G) {
  'use strict';
  var L = G.LUME;
  function camera(precoSuspeito) {
    return {
      id: precoSuspeito ? 'camera-preco-vil' : 'camera-preco-regular', title: 'A câmera de segunda mão',
      state: { natureza: 'tipo', evitavel: precoSuspeito, previstoCulposo: true },
      facts: 'Helena, particular, comprou uma câmera usada de uma pessoa que se apresentou como proprietária. Dias depois, a polícia constatou que o bem havia sido furtado. A instrução afastou o conhecimento da origem criminosa e a aceitação desse risco. ' +
        (precoSuspeito ? 'O preço era um décimo do valor de mercado, sem defeito ou justificativa. A sentença reconheceu que essa desproporção era manifesta para Helena e que as cautelas exigíveis teriam revelado a irregularidade.' : 'O preço correspondia à avaliação de mercado. O vendedor exibiu documentação de procedência aparentemente regular. A sentença reconheceu que Helena tomou as cautelas exigíveis e não tinha como perceber a origem ilícita.') +
        ' Discute-se a responsabilidade pela aquisição da câmera.',
      outcome: { label: 'Que decisão cabe quanto à receptação?', correct: ['if', '$culposo', 'culpa', 'atipico'],
        options: [{ v: 'culpa', l: 'Reconhecer a modalidade culposa.' }, { v: 'atipico', l: 'Afastar a tipicidade penal da aquisição.' }] },
      question: 'Qual fundamento explica a consequência penal do erro?', correct: ['if', '$culposo', 'culpa', 'atipico'],
      options: [
        { v: 'proibicao', l: 'Helena sabia tratar-se de produto de crime, mas desconhecia ser proibida a aquisição.', feedback: 'A prova afasta o conhecimento da origem criminosa. O engano incidiu sobre um fato, e não sobre sua proibição.' },
        { v: 'culpa', l: 'O erro afasta o dolo, mas as circunstâncias da aquisição preenchem a figura culposa prevista em lei.', feedback: 'O § 3º do art. 180 exige circunstâncias indicativas de origem criminosa. A simples descoberta posterior do furto não as substitui.' },
        { v: 'objetiva', l: 'A descoberta do furto basta para imputar a forma dolosa, ainda que a procedência parecesse legítima.', feedback: 'A constatação de que a coisa era produto de crime não prova a consciência desse elemento no momento da aquisição.' },
        { v: 'atipico', l: 'O erro exclui o dolo e as cautelas efetivamente adotadas afastam também a culpa.', feedback: 'A sentença já reconheceu que Helena percebeu a desproporção manifesta entre preço e valor e deixou de tomar as cautelas exigíveis. A prova afasta o dolo, mas sustenta a culpa na aquisição.' }
      ],
      issue: 'O engano sobre a origem do bem deixa subsistir responsabilidade por culpa?',
      rule: 'O art. 20, caput, do CP exclui o dolo quando o agente erra sobre elemento do tipo, ressalvada a punição culposa prevista em lei. O art. 180, § 3º, contempla, entre outras hipóteses, a aquisição em que a desproporção entre valor e preço impõe presumir a origem criminosa.',
      explanation: precoSuspeito ? 'A sentença excluiu dolo e assentou negligência diante de preço manifestamente incompatível. A conclusão decorre das condições da compra conhecidas por Helena.' : 'O preço era regular, e a documentação não suscitava suspeita perceptível com as cautelas exigíveis. A descoberta posterior do furto não altera as circunstâncias da compra.',
      conclusion: precoSuspeito ? 'Cabe reconhecer receptação culposa pela aquisição.' : 'A aquisição é atípica. Cabe absolver Helena da imputação de receptação.', basis: ['cp20', 'cp180-3']
    };
  }

  function pesca(consultaDisponivel) {
    return {
      id: consultaDisponivel ? 'pesca-consulta' : 'pesca-informacao-oficial', title: 'A consulta sobre o defeso',
      state: { natureza: 'proibicao', evitavel: consultaDisponivel },
      facts: 'Lia pescou durante período de defeso válido. Conhecia a espécie, a data, o local e todos os fatos da captura. Compreendeu equivocadamente o alcance jurídico da proibição e acreditou que a pesca naquela área era permitida. ' +
        (consultaDisponivel ? 'A autoridade competente oferecia consulta específica e esclarecimento imediato para o trecho. Lia percebeu que o mapa levantava dúvida, mas decidiu confiar na leitura de um conhecido e dispensou a consulta.' : 'Antes de pescar, Lia submeteu à autoridade competente a data, as coordenadas e a espécie exatas. O órgão informou por escrito que a proibição não se aplicava àquela captura. A orientação interpretava equivocadamente o alcance jurídico da norma. Lia não recebeu licença nem autorização excepcional. O processo demonstrou que nenhuma cautela razoável lhe permitiria identificar o equívoco.') +
        ' A tipicidade e a ilicitude objetiva da conduta foram reconhecidas. A defesa pede o exame da culpabilidade.',
      outcome: { label: 'Qual consequência penal se ajusta aos fatos provados?', correct: ['if', '$isenta', 'isencao', 'reducao'],
        options: [{ v: 'reducao', l: 'É possível reduzir a pena pelo erro evitável.' }, { v: 'isencao', l: 'Cabe a isenção de pena.' }] },
      question: 'Como qualificar o erro diante das fontes de informação disponíveis?', correct: ['if', '$isenta', 'inevitavel', 'evitavel'],
      options: [
        { v: 'tipo', l: 'Trata-se de erro de tipo, pois Lia desconhecia a espécie que estava capturando.', feedback: 'Lia identificou corretamente a espécie, o lugar e a data. A controvérsia recai sobre a compreensão da proibição.' },
        { v: 'inevitavel', l: 'Nas circunstâncias provadas, era inexigível que Lia alcançasse consciência da ilicitude.', feedback: 'A inevitabilidade exige examinar a informação que a agente podia obter com a diligência exigível.' },
        { v: 'absoluto', l: 'A publicação da norma exclui qualquer discussão sobre a possibilidade concreta de compreender a ilicitude.', feedback: 'A regra de que o desconhecimento da lei é inescusável convive com o tratamento específico do erro sobre a ilicitude no art. 21.' },
        { v: 'evitavel', l: 'Lia podia alcançar a consciência da ilicitude mediante esclarecimento concretamente acessível.', feedback: 'É preciso identificar uma cautela razoavelmente exigível que ainda permitisse superar o erro na situação narrada.' }
      ],
      issue: 'A crença concreta na licitude da pesca podia ser superada nas circunstâncias do caso?',
      rule: 'O art. 34, caput, da Lei 9.605/1998 tipifica a pesca no período em que ela é proibida. Reconhecida a ilicitude objetiva, o art. 21 do CP exige examinar se a agente podia compreender o caráter ilícito da conduta. O erro inevitável isenta de pena. Quando evitável, a pena poderá ser diminuída de um sexto a um terço.',
      explanation: consultaDisponivel ? 'Lia notou a dúvida e pôde esclarecê-la diretamente com a autoridade. Ao dispensar a consulta, manteve um equívoco que as circunstâncias permitiam superar.' : 'Lia informou os dados exatos a quem tinha competência para esclarecê-la. A conclusão de inevitabilidade decorre dessa diligência e da prova de que a orientação equivocada não era reconhecível por outro meio razoável.',
      conclusion: consultaDisponivel ? 'Cabe reconhecer erro de proibição evitável e examinar a diminuição prevista no art. 21, de um sexto a um terço.' : 'Cabe reconhecer erro de proibição inevitável e isentar Lia de pena.', basis: ['cp21', 'lei9605-art34']
    };
  }

  L.registry.register({
    "id": "penal.erro", "area": "penal", "titulo": "Erro de tipo e erro de proibição",
    "pergunta": "O erro exclui o dolo ou a culpabilidade?",
    "assuntos": ["crime"], "termos": ["dolo", "culpabilidade", "erro sobre a ilicitude do fato"],
    "sub": "Em que camada do crime o erro opera, e com que consequência",
    "oque": "Escolha a natureza do erro e se ele era evitável. Veja se ele atinge o dolo, a culpabilidade ou nenhuma delas, e o que sobra de responsabilidade.",
    "vars": [
      { "id": "natureza", "label": "Sobre o que recai o erro", "type": "select", "def": "tipo", "options": [{ "v": "tipo", "l": "Elemento constitutivo do tipo (erro de tipo)" }, { "v": "proibicao", "l": "Ilicitude do fato (erro de proibição)" }, { "v": "pessoa", "l": "A pessoa contra quem o crime é praticado" }] },
      { "id": "evitavel", "label": "O erro era evitável", "type": "bool", "def": false, "showWhen": ["ne", "$natureza", "pessoa"] },
      { "id": "previstoCulposo", "label": "O crime tem modalidade culposa", "type": "bool", "def": true, "showWhen": ["eq", "$natureza", "tipo"] }
    ],
    "rules": [
      {
        "id": "base", "set": {
          "camada": ["map", "$natureza", { "tipo": "tipicidade", "proibicao": "culpabilidade", "pessoa": "nenhuma" }],
          "excluiDolo": ["eq", "$natureza", "tipo"],
          "isenta": ["and", ["eq", "$natureza", "proibicao"], ["not", "$evitavel"]],
          "reduz": ["and", ["eq", "$natureza", "proibicao"], "$evitavel"],
          "culposo": ["and", ["eq", "$natureza", "tipo"], "$evitavel", "$previstoCulposo"],
          "atipico": ["and", ["eq", "$natureza", "tipo"], ["not", ["and", "$evitavel", "$previstoCulposo"]]],
          "consequencia": ["if", "$isenta", "Isento de pena", ["if", "$reduz", "Responde pelo crime. A pena poderá ser reduzida de um sexto a um terço", ["if", "$culposo", "Responde por crime culposo", ["if", "$atipico", "Fato atípico", "Responde pelo crime, sem alteração"]]]]
        }
      },
      { "id": "m-tipo", "when": ["eq", "$natureza", "tipo"], "say": [{ "k": "lei", "t": "Erro de tipo exclui o dolo", "x": "O agente não sabe que realiza elemento do tipo. Faltando o dolo, o fato não é punido como doloso.", "b": ["cp20"] }] },
      { "id": "m-culposo", "when": "$culposo", "say": [{ "k": "lei", "t": "Responde por culpa", "x": "O erro era evitável, e a lei prevê a modalidade culposa. O cenário pressupõe culpa demonstrada. A evitabilidade e a previsão legal, por si sós, não bastam. Verifique no caso concreto a imprudência, a negligência ou a imperícia (CP, art. 18, II).", "b": ["cp20"] }] },
      { "id": "m-atipico", "when": "$atipico", "say": [{ "k": "lei", "t": "Fato atípico", "x": "Erro inevitável, ou sem modalidade culposa: não há crime doloso nem culposo.", "b": ["cp20"] }] },
      { "id": "m-prob", "when": ["eq", "$natureza", "proibicao"], "say": [{ "k": "lei", "t": "Erro de proibição atua na culpabilidade", "x": "O agente sabe o que faz, mas ignora que é proibido. A potencial consciência da ilicitude é elemento da culpabilidade.", "b": ["cp21"] }, { "k": "lei", "tone": "warn", "t": "Desconhecer a lei não basta", "x": "O simples desconhecimento da lei é inescusável. Ele pode, no máximo, atenuar a pena.", "b": ["cp21"] }] },
      { "id": "m-isenta", "when": "$isenta", "say": [{ "k": "lei", "t": "Erro inevitável", "x": "Quem, com a diligência exigível, não teria como saber da ilicitude fica isento de pena.", "b": ["cp21"] }] },
      { "id": "m-reduz", "when": "$reduz", "say": [{ "k": "lei", "t": "Erro evitável", "x": "O erro poderia ter sido evitado com um mínimo de reflexão ou informação. A pena poderá ser diminuída de um sexto a um terço.", "b": ["cp21"] }, { "k": "simpl", "tone": "warn", "t": "Faixa de redução", "x": "Cabe ao juiz examinar a redução nas circunstâncias do caso e, se aplicá-la, fixar a fração entre um sexto e um terço.", "b": [] }] },
      { "id": "m-pessoa", "when": ["eq", "$natureza", "pessoa"], "say": [{ "k": "lei", "t": "Erro sobre a pessoa", "x": "Não isenta de pena. Consideram-se as qualidades da pessoa visada, e não as da vítima real.", "b": ["cp20"] }] }
    ],
    "results": [
      { "id": "camada", "label": "Camada do crime atingida", "expr": ["map", "$camada", { "tipicidade": "Tipicidade (dolo)", "culpabilidade": "Culpabilidade", "nenhuma": "Nenhuma" }], "type": "kpi" },
      { "id": "consequencia", "label": "Consequência", "expr": "$consequencia", "type": "kpi", "cond": "a evitabilidade do erro é juízo do julgador sobre o caso; aqui é premissa que você marcou.", "condWhen": ["ne", "$natureza", "pessoa"] }
    ],
    "key": ["camada", "consequencia"],
    "predict": { "result": "consequencia", "pergunta": "Qual a consequência penal do erro neste cenário?" },
    "invariants": [
      { "id": "uma-consequencia", "t": "As consequências possíveis são mutuamente exclusivas", "expr": ["le", ["add", ["if", "$isenta", 1, 0], ["if", "$reduz", 1, 0], ["if", "$culposo", 1, 0], ["if", "$atipico", 1, 0]], 1] }
    ],
    "views": [
      { "id": "lab", "type": "simulator", "title": "Laboratório" },
      {
        "id": "org", "type": "organogram", "title": "Estrutura do crime",
        "root": {
          "id": "crime", "label": "Crime", "sub": "Conceito analítico tripartido", "a": true, "b": [],
          "children": [
            { "id": "ft", "label": "Fato típico", "sub": "Conduta, resultado, nexo, tipicidade", "a": ["eq", "$camada", "tipicidade"], "b": ["cp20"], "children": [{ "id": "dolo", "label": "Dolo ou culpa", "sub": "O erro de tipo ataca o dolo", "a": ["eq", "$camada", "tipicidade"], "b": ["cp20"] }] },
            { "id": "il", "label": "Ilicitude", "sub": "Ausência de excludentes", "a": false, "b": [] },
            { "id": "cu", "label": "Culpabilidade", "sub": "Imputabilidade, potencial consciência da ilicitude, exigibilidade", "a": ["eq", "$camada", "culpabilidade"], "b": ["cp21"], "children": [{ "id": "pcl", "label": "Potencial consciência da ilicitude", "sub": "O erro de proibição ataca este elemento", "a": ["eq", "$camada", "culpabilidade"], "b": ["cp21"] }] }
          ]
        }
      },
      {
        "id": "flow", "type": "tree", "title": "Como o erro opera",
        "nodes": [
          { "id": "n1", "label": "Sobre o que recai o erro?", "kind": "q", "ask": "natureza", "text": "Tipo, ilicitude ou pessoa.", "b": ["cp20", "cp21"] },
          { "id": "n2", "label": "Evitável?", "kind": "q", "ask": "evitavel", "text": "Com a diligência exigível, o agente poderia ter evitado o erro?", "b": ["cp20", "cp21"] },
          { "id": "n3", "label": "Há modalidade culposa?", "kind": "q", "ask": "previstoCulposo", "text": "Só importa para o erro de tipo evitável.", "b": ["cp20"] },
          { "id": "e1", "label": "Fato atípico", "kind": "end", "text": "Dolo excluído e sem punição por culpa.", "b": ["cp20"] },
          { "id": "e2", "label": "Crime culposo", "kind": "end", "text": "Erro evitável, com modalidade culposa.", "b": ["cp20"] },
          { "id": "e3", "label": "Isento de pena", "kind": "end", "text": "Erro de proibição inevitável.", "b": ["cp21"] },
          { "id": "e4", "label": "Possível redução de 1/6 a 1/3", "kind": "end", "text": "Erro de proibição evitável.", "b": ["cp21"] },
          { "id": "e5", "label": "Responde pelo crime", "kind": "end", "text": "Erro sobre a pessoa não isenta.", "b": ["cp20"] }
        ],
        "edges": [
          { "f": "n1", "t": "e5", "l": "Pessoa", "w": ["eq", "$natureza", "pessoa"] },
          { "f": "n1", "t": "n2", "l": "Tipo ou ilicitude", "w": ["ne", "$natureza", "pessoa"] },
          { "f": "n2", "t": "n3", "l": "Tipo", "w": ["eq", "$natureza", "tipo"] },
          { "f": "n2", "t": "e3", "l": "Proibição, inevitável", "w": "$isenta" },
          { "f": "n2", "t": "e4", "l": "Proibição, evitável", "w": "$reduz" },
          { "f": "n3", "t": "e2", "l": "Sim e evitável", "w": "$culposo" },
          { "f": "n3", "t": "e1", "l": "Atípico", "w": "$atipico" }
        ]
      },
      { "id": "recall", "type": "recall", "title": "Recordação ativa", rounds: [camera(false), pesca(true), camera(true), pesca(false)] }
    ],
    "recall": [
      { "id": "q-camada", "q": "Em que camada do crime este erro opera?", "opts": [{ "v": "tipicidade", "l": "Tipicidade" }, { "v": "culpabilidade", "l": "Culpabilidade" }, { "v": "nenhuma", "l": "Nenhuma" }], "correct": "$camada", "expl": "Consequência: {consequencia}.", "b": ["cp20", "cp21"] }
    ],
    "cases": [{ "id": "c1", "titulo": "O erro e o que ele atinge", "partes": ["O erro recai sobre ", { "v": "natureza" }, ". ", { "t": "Consequência: {consequencia}." }], "pergunta": "Troque a natureza do erro e depois a evitabilidade." }],
    "tests": [
      { "n": "Erro de tipo exclui o dolo; erro de proibição não", "s": { "natureza": "tipo" }, "e": { "excluiDolo": true, "camada": "tipicidade" }, "msgs": ["m-tipo"], "nomsgs": ["m-prob", "m-pessoa"] },
      { "n": "Erro de proibição inevitável isenta, não reduz", "s": { "natureza": "proibicao", "evitavel": false }, "e": { "excluiDolo": false, "reduz": false, "isenta": true }, "msgs": ["m-isenta"], "nomsgs": ["m-reduz", "m-tipo"] },
      { "n": "Erro sobre a pessoa não exclui dolo nem isenta", "s": { "natureza": "pessoa" }, "e": { "excluiDolo": false, "reduz": false, "culposo": false }, "msgs": ["m-pessoa"], "nomsgs": ["m-isenta", "m-reduz", "m-atipico", "m-culposo"] },
      { "n": "Erro de tipo evitável sem forma culposa: atípico, sem culposo", "s": { "natureza": "tipo", "evitavel": true, "previstoCulposo": false }, "e": { "culposo": false }, "msgs": ["m-atipico"], "nomsgs": ["m-culposo"] },
      { "n": "Erro de tipo inevitável: atípico", "s": {}, "e": { "atipico": true, "culposo": false }, "msgs": ["m-tipo", "m-atipico"] },
      { "n": "Erro de tipo evitável com culposo: responde por culpa", "s": { "evitavel": true, "previstoCulposo": true }, "e": { "culposo": true }, "msgs": ["m-culposo"] },
      { "n": "Erro de tipo evitável sem culposo: atípico", "s": { "evitavel": true, "previstoCulposo": false }, "e": { "atipico": true } },
      { "n": "Erro de proibição inevitável isenta", "s": { "natureza": "proibicao", "evitavel": false }, "e": { "isenta": true, "camada": "culpabilidade" }, "msgs": ["m-prob", "m-isenta"] },
      { "n": "Erro de proibição evitável permite redução", "s": { "natureza": "proibicao", "evitavel": true }, "e": { "reduz": true }, "msgs": ["m-reduz"] },
      { "n": "Erro sobre a pessoa não isenta", "s": { "natureza": "pessoa" }, "e": { "camada": "nenhuma", "isenta": false, "atipico": false }, "msgs": ["m-pessoa"] }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
