/* Consulta patrimonial do módulo de sucessão legítima. */
(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h;
  var moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function reais(centavos) { return moeda.format(centavos / 100); }

  function centavos(texto) {
    var partes = texto.trim().match(/^(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/);
    if (!partes) return NaN;
    var valor = Number(partes[1].replace(/\./g, '')) * 100 + Number((partes[2] || '').padEnd(2, '0'));
    return Number.isSafeInteger(valor) && valor > 0 && valor <= 1e12 ? valor : NaN;
  }

  // Conserva o valor do bem em centavos, inclusive nas divisões periódicas.
  function distribuir(total, quotas) {
    var parcelas = quotas.map(function (q, i) {
      var exato = total * q.share;
      return { i: i, valor: Math.floor(exato), resto: exato % 1 };
    });
    var sobras = total - parcelas.reduce(function (s, p) { return s + p.valor; }, 0);
    parcelas.slice().sort(function (a, b) { return b.resto - a.resto || a.i - b.i; })
      .slice(0, sobras).forEach(function (p) { p.valor++; });
    return parcelas.map(function (p) { return p.valor; });
  }

  function fracaoPropria(valor, percentual) {
    var pontos = Math.round(percentual * 100);
    return Math.floor(valor / 10000) * pontos + Math.round((valor % 10000) * pontos / 10000);
  }

  function parteIgual(total, quantidade, indice) {
    return Math.floor(total / quantidade) + (indice < total % quantidade ? 1 : 0);
  }

  function fundamento(etapa, tipo, fonte, efeito) {
    var categorias = {
      'Regra legal': 'lei',
      'Jurisprudência': 'juris',
      'Interpretação jurisprudencial': 'juris',
      'Orientação interpretativa': 'doutrina',
      'Hipótese interpretativa': 'controversia',
      'Interpretação conjunta': 'controversia'
    };
    var classe = categorias[tipo] || 'controversia';
    var tag = classe === 'lei' || classe === 'juris' ? UI.kindTag(classe) :
      h('span', { class: 'tag kind k-' + classe }, h('span', { class: 'g', 'aria-hidden': 'true', text: UI.KIND[classe].g }), tipo);

    function fonteRegistrada(ref) {
      if (/^CC,/.test(ref)) return L.normas.cc1659.url;
      if (/^CJF,/.test(ref)) {
        var enunciado = ref.match(/Enunciado (\d+)/i);
        var registro = enunciado && L.normas['cjf-enun' + enunciado[1]];
        return registro && registro.url;
      }
      if (/^STJ,/.test(ref)) {
        var processo = ref.match(/(E?REsp) ([\d.]+)/i);
        if (processo) {
          var numero = processo[2].replace(/\./g, '');
          if (numero === '1472945') return 'https://scon.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=201303350033&dt_publicacao=19/11/2014';
          var informativos = { '1368123': '015413', '1617650': '017098', '1623858': '016702' };
          if (informativos[numero]) return 'https://processo.stj.jus.br/jurisprudencia/externo/informativo/?livre=@CNOT=' + informativos[numero];
          var julgado = L.normas['stj-' + processo[1].toLowerCase() + numero];
          return (julgado && julgado.url) || ('https://scon.stj.jus.br/SCON/pesquisar.jsp?livre=' + numero + '.NUM.');
        }
      }
      if (/^STF, Tema 1\.236/.test(ref)) return 'https://portal.stf.jus.br/jurisprudenciaRepercussao/tema.asp?num=1236';
      if (/^STF, Súmula 377/.test(ref)) return 'https://jurisprudencia.stf.jus.br/pages/search?classeNumeroIncidente=%22S%C3%BAmula%20377%22&base=sumulas';
    }
    var fontes = Array.isArray(fonte) ? fonte : fonte.split(/(?:,? e |\. |; )(?=(?:STJ|STF|CC|CJF),)/).map(function (ref) {
      return { ref: ref, url: fonteRegistrada(ref) };
    });
    var chips = h('div', { class: 'fontes-partilha' }, fontes.map(function (item) {
      var ref = item.ref, leitura = h('div', { class: 'leitura-fonte' });
      if (/^CC,/.test(ref)) {
        var intervalos = ref.matchAll(/(\d\.\d{3})(?: a (\d\.\d{3}))?/g);
        for (var intervalo of intervalos) {
          var inicio = Number(intervalo[1].replace('.', ''));
          var fim = intervalo[2] ? Number(intervalo[2].replace('.', '')) : inicio;
          for (var artigo = inicio; artigo <= fim; artigo++) {
            var dispositivo = L.textos['cc:' + artigo];
            var linhas = dispositivo.partes.map(function (parte) {
              return [parte.rot, parte.txt].filter(Boolean).join(' ');
            });
            leitura.appendChild(h('p', { text: dispositivo.rot + '. ' + linhas.join('\n') }));
          }
        }
      } else {
        var processo = ref.match(/(?:ARE|E?REsp) ([\d.]+)\//);
        var enunciado = ref.match(/(Súmula|Enunciado) (\d+)/i);
        var chave = processo ? processo[1].replace(/\./g, '') :
          enunciado && (enunciado[1] === 'Súmula' ? 'sumula' : 'enunciado') + enunciado[2];
        if (L.julgadosPartilha[chave]) leitura.append(h('strong', { text: processo ? 'Resumo do acórdão' : 'Texto do enunciado' }),
          h('p', { text: L.julgadosPartilha[chave] }));
      }
      if (item.url) leitura.appendChild(h('a', { href: item.url, target: '_blank', rel: 'noopener', text: 'Fonte oficial · ' + ref }));
      return h('details', { class: 'fonte-partilha' }, h('summary', { class: 'chip', text: ref }), leitura);
    }));
    return h('details', { class: 'base-partilha msg k-' + classe },
      h('summary', {}, h('span', { text: 'Ver fundamento · ' + etapa }), tag),
      h('p', { text: efeito }),
      chips);
  }

  function dividirRamos(total, familia) {
    var valores = [];
    familia.forEach(function (ramo, i) {
      var quota = parteIgual(total, familia.length, i);
      ramo.pessoas.forEach(function (_, j) { valores.push(parteIgual(quota, ramo.pessoas.length, j)); });
    });
    return valores;
  }

  UI.consultaPartilha = function (mod) {
    var titulo = 'Partilha com descendentes';
    var form = h('form', { class: 'consulta-partilha' });
    var caixa = h('section', { class: 'case' }, h('h3', { text: titulo }),
      h('p', { class: 'cs-lead', text: 'Esta aba calcula a divisão dos bens entre descendentes e eventual sobrevivente. Para irmãos, sobrinhos, tios e primos, selecione Colaterais e informe a herança líquida.' }), form);
    function campo(nome, input) { return h('label', {}, nome, input); }
    function opcao(v, l) { return h('option', { value: v, text: l }); }
    var filhos = h('input', { type: 'number', min: 1, max: mod.vars.find(function (v) { return v.id === 'filhos'; }).max, step: 1, required: true });
    var origem = h('select', { required: true }, opcao('', 'Selecione'), opcao('comuns', 'Todos comuns'), opcao('exclusivos', 'Todos exclusivos do falecido'), opcao('hibrido', 'Comuns e exclusivos'));
    var bens = h('div'), resultado = h('section', { 'aria-live': 'polite' });
    var confirma = h('input', { type: 'checkbox', required: true });
    function limpar() { UI.clear(resultado); }
    var porRamo = h('input', { type: 'checkbox' });
    var ramos = [], listaRamos = h('div'), simples = h('fieldset', {},
      h('legend', { text: 'Filhos vivos' }), campo('Número de filhos', filhos), campo('Filiação em relação ao casal', origem));
    var editor = h('fieldset', { hidden: true, disabled: true }, h('legend', { text: 'Família por ramo' }),
      h('p', { text: 'Cadastre cada filho e a situação dele: vivo, pré-morto, comoriente, excluído por indignidade, deserdado ou renunciante. Para quem não herda, informe os filhos dele. Este modo alcança até a geração dos netos.' }), listaRamos);
    function adicionarRamo() {
      var nome = h('input', { required: true }), situacao = h('select', {}, opcao('vivo', 'Vivo e aceita'), opcao('premorto', 'Pré-morto'), opcao('comoriente', 'Comoriente (morreu na mesma ocasião)'),
        opcao('indigno', 'Excluído por indignidade'), opcao('deserdado', 'Deserdado em testamento'), opcao('renunciante', 'Renunciou à herança'));
      var filiacao = h('select', { required: true }, opcao('', 'Selecione'), opcao('comum', 'Filho do casal'), opcao('exclusivo', 'Filho exclusivo do falecido'));
      var netos = h('textarea', { rows: 2, placeholder: 'Um nome por linha: filhos vivos deste filho. Deixe vazio se não houver.' });
      var campoNetos = campo('Netos deste ramo', netos);
      function atualizar() { campoNetos.hidden = situacao.value === 'vivo'; netos.disabled = campoNetos.hidden; }
      situacao.addEventListener('change', atualizar); atualizar();
      var ramo = { nome: nome, situacao: situacao, filiacao: filiacao, netos: netos };
      var linha = h('fieldset', { class: 'ramo' }, h('legend', { text: 'Filho do falecido' }), campo('Nome do filho', nome),
        campo('Situação', situacao), campo('Filiação', filiacao), campoNetos,
        h('button', { type: 'button', class: 'btn', text: 'Remover filho', on: { click: function () {
          ramos.splice(ramos.indexOf(ramo), 1); linha.remove(); limpar();
        } } }));
      ramos.push(ramo); listaRamos.appendChild(linha); limpar(); return nome;
    }
    adicionarRamo();
    editor.appendChild(h('button', { type: 'button', class: 'btn', text: 'Adicionar filho', on: { click: function () { adicionarRamo().focus(); } } }));
    porRamo.addEventListener('change', function () {
      simples.disabled = simples.hidden = porRamo.checked;
      editor.disabled = editor.hidden = !porRamo.checked;
    });
    var situacaoFund = null;
    function lerFamilia() {
      situacaoFund = null;
      if (!porRamo.checked) {
        var n = filhos.valueAsNumber;
        if (origem.value === 'hibrido' && n < 2) throw new Error('A filiação híbrida exige ao menos dois filhos.');
        return Array.from({ length: n }, function (_, i) {
          return { vivo: true, comuns: origem.value === 'comuns', pessoas: ['Filho(a) ' + (i + 1)] };
        });
      }
      /* v0.2.13: renúncia, indignidade, deserdação e comoriência resolvidas no domínio (L.suc.situacoes) */
      var sit = L.suc.situacoes(ramos.map(function (r) {
        var nome = r.nome.value.trim();
        if (!nome) throw new Error('Identifique o filho de cada ramo.');
        if (!r.filiacao.value) throw new Error('Informe a filiação de ' + nome + '.');
        return { nome: nome, situacao: r.situacao.value, comum: r.filiacao.value === 'comum',
          netos: r.situacao.value === 'vivo' ? [] : r.netos.value.split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean) };
      }));
      situacaoFund = sit.fund;
      if (sit.semDescendentes) throw new Error('Nenhum descendente é chamado: sem filho que aceite e sem netos que representem ou herdem por direito próprio, a herança passa à classe seguinte. Veja os fundamentos e use o laboratório para a classe chamada.');
      return sit.familia.map(function (x) { return { vivo: x.vivo, comuns: x.comuns, pessoas: x.pessoas }; });
    }
    var regime = h('select', {}, opcao('comunhao_parcial', 'Comunhão parcial'), opcao('separacao_convencional', 'Separação convencional'), opcao('comunhao_universal', 'Comunhão universal'), opcao('separacao_obrigatoria', 'Separação obrigatória'), opcao('participacao_final', 'Participação final nos aquestos'));
    var instrucoesBens = h('p');
    var textoConfirmacao = h('span');
    function orientarEntrada() {
      var pf = regime.value === 'participacao_final';
      instrucoesBens.textContent = pf ? 'Cadastre os bens de ambos os cônjuges, inclusive os particulares. Use valores líquidos das dívidas já atribuídas e registre uma única vez cada bem em copropriedade.' :
        'Informe o valor líquido integral de cada bem. Na copropriedade, indique o percentual do sobrevivente conforme o título. A parcela restante deve pertencer integralmente ao falecido.';
      textoConfirmacao.textContent = pf ? 'Confirmo os titulares, os descendentes chamados e a aplicação da sucessão legítima, conforme a situação dos ajustes indicada.' :
        'Confirmo que o cônjuge tem direito sucessório, que indiquei todos os descendentes chamados e que o acervo segue integralmente a sucessão legítima, com dívidas já apuradas.';
    }
    orientarEntrada();
    var entradas = [];
    var ajuste = h('select', { required: true }, opcao('', 'Selecione'),
      opcao('definido', 'Valores líquidos confirmados e ajustes já resolvidos'), opcao('divida', 'Dívida ou benefício da dívida em discussão'),
      opcao('doacao', 'Doação sem autorização em apuração'), opcao('alienacao', 'Alienação em detrimento da meação em apuração'),
      opcao('reembolso', 'Reembolso entre os cônjuges em apuração'), opcao('outro', 'Outro ajuste patrimonial em discussão'));
    var campoAjuste = campo('Ajustes patrimoniais', ajuste);
    campoAjuste.hidden = ajuste.disabled = true;
    var vigencia = h('select', { required: true }, opcao('', 'Selecione'),
      opcao('idade', 'Maior de 70 anos · separação obrigatória mantida'),
      opcao('outra', 'Outra causa do art. 1.641 · separação obrigatória vigente'),
      opcao('afastado', 'Outro regime validamente escolhido'), opcao('incerto', 'Regime ou período a confirmar'));
    var aviso = h('p', { role: 'status' });
    var tema = h('fieldset', { hidden: true, disabled: true }, h('legend', { text: 'Regime efetivo' }),
      campo('Situação na aquisição dos bens e na abertura da sucessão', vigencia),
      fundamento('Regime por motivo de idade', 'Jurisprudência', 'STF, Tema 1.236 (ARE 1.309.642/SP).',
        'No casamento ou união estável de pessoa maior de 70 anos, a imposição por idade pode ser afastada por manifestação expressa em escritura pública. Para casamento já celebrado, a alteração depende de autorização judicial e produz efeitos patrimoniais para o futuro. Confira o título, as datas e o regime vigente no óbito.'), aviso);
    function verificarRegime() {
      aviso.textContent = vigencia.value === 'afastado' ? 'Selecione o regime efetivamente adotado. Se houve alteração, confira seus efeitos temporais antes de classificar os bens.' :
        vigencia.value === 'incerto' ? 'Confirme o regime aplicável e as datas antes de calcular.' : '';
    }
    vigencia.addEventListener('change', verificarRegime);
    regime.addEventListener('change', function () {
      orientarEntrada();
      confirma.checked = false;
      campoAjuste.hidden = ajuste.disabled = regime.value !== 'participacao_final';
      tema.hidden = tema.disabled = regime.value !== 'separacao_obrigatoria';
      entradas.forEach(function (bem) { bem.atualizar(); });
    });
    function adicionar() {
      var nome = h('input', { required: true, placeholder: 'Ex.: apartamento' });
      var valor = h('input', { required: true, inputmode: 'decimal', placeholder: 'Ex.: 800.000,00' });
      var natureza = h('select', { required: true }, opcao('', 'Origem a confirmar'), opcao('comum', 'Comum do casal'), opcao('particular', 'Particular do falecido'));
      var comunicacao = h('select', { required: true }, opcao('', 'Selecione'), opcao('comum', 'Bem comum do casal'),
        opcao('incomunicavel', 'Recebido pelo falecido por doação ou herança com cláusula de incomunicabilidade'));
      var esforco = h('select', { required: true }, opcao('', 'Selecione'), opcao('comprovado', 'Aquisição onerosa na constância do casamento · esforço comum comprovado'),
        opcao('controvertido', 'Aquisição onerosa na constância do casamento · esforço comum controvertido'),
        opcao('exclusivo', 'Exclusivo do falecido · incomunicabilidade definida'));
      var campoEsforco = campo('Situação patrimonial do bem em nome do falecido', esforco);
      var campoComunicacao = campo('Comunicação do bem', comunicacao);
      var tituloBem = h('select', { required: true }, opcao('', 'Selecione'), opcao('exclusivo', 'Exclusivo do falecido'), opcao('copropriedade', 'Copropriedade entre os cônjuges'));
      var dono = h('select', { required: true }, opcao('', 'Selecione'), opcao('falecido', 'Falecido'), opcao('sobrevivente', 'Sobrevivente'), opcao('ambos', 'Ambos, em copropriedade'));
      var origemPF = h('select', { required: true }, opcao('', 'Selecione'), opcao('oneroso', 'Aquisição onerosa durante o casamento'),
        opcao('anterior', 'Anterior ao casamento'), opcao('gratuito', 'Herança ou liberalidade'), opcao('subrogado', 'Sub-rogado em bem anterior'));
      var titularPF = campo('Titular do bem', dono), campoOrigemPF = campo('Origem patrimonial', origemPF);
      var percentual = h('input', { type: 'number', min: '0.01', max: '99.99', step: '0.01', required: true });
      var classificacao = campo('Natureza do bem', natureza), titularidade = campo('Titularidade', tituloBem);
      var quotaPropria = campo('Percentual próprio do sobrevivente (%)', percentual);
      function atualizar() {
        var separacao = regime.value === 'separacao_convencional';
        var participacao = regime.value === 'participacao_final';
        titularPF.hidden = dono.disabled = campoOrigemPF.hidden = origemPF.disabled = !participacao;
        campoEsforco.hidden = esforco.disabled = regime.value !== 'separacao_obrigatoria';
        classificacao.hidden = natureza.disabled = regime.value !== 'comunhao_parcial';
        campoComunicacao.hidden = comunicacao.disabled = regime.value !== 'comunhao_universal';
        titularidade.hidden = tituloBem.disabled = !separacao;
        quotaPropria.hidden = percentual.disabled = !(separacao && tituloBem.value === 'copropriedade' || participacao && dono.value === 'ambos');
      }
      dono.addEventListener('change', atualizar);
      tituloBem.addEventListener('change', atualizar);
      atualizar();
      var entrada = { nome: nome, valor: valor, natureza: natureza, esforco: esforco, comunicacao: comunicacao, tituloBem: tituloBem, percentual: percentual, dono: dono, origemPF: origemPF, atualizar: atualizar };
      var remover = h('button', { type: 'button', class: 'btn', text: 'Remover bem', on: { click: function () {
        entradas.splice(entradas.indexOf(entrada), 1); linha.remove(); limpar();
      } } });
      var linha = h('fieldset', {}, h('legend', { text: 'Bem a partilhar' }), campo('Descrição', nome), campo('Valor líquido integral (R$)', valor), classificacao, campoComunicacao, campoEsforco, titularidade, titularPF, campoOrigemPF, quotaPropria, remover);
      entradas.push(entrada); bens.appendChild(linha); limpar();
      return nome;
    }
    adicionar();
    form.append(h('div', { class: 'familia' }, h('h4', { text: 'Família' }),
        campo('Regime de bens', regime), tema, h('p', { text: 'Use o cadastro por ramo quando houver filho pré-morto, comoriente, excluído, deserdado ou renunciante.' }),
        campo('Informar família por ramo', porRamo), simples, editor),
      h('div', { class: 'patrimonio' }, h('h4', { text: 'Patrimônio' }),
        instrucoesBens,
        campoAjuste, bens, h('button', { type: 'button', class: 'btn', text: 'Adicionar bem', on: { click: function () { adicionar().focus(); } } })),
      campo(textoConfirmacao, confirma),
      h('button', { type: 'submit', class: 'btn', text: 'Calcular partilha' }), resultado);
    form.addEventListener('input', limpar);
    form.addEventListener('change', limpar);
    form.onsubmit = function (event) {
      event.preventDefault(); limpar();
      var obrigatoria = regime.value === 'separacao_obrigatoria';
      if (obrigatoria && !['idade', 'outra'].includes(vigencia.value)) { resultado.textContent = aviso.textContent; return; }
      var familia;
      try { familia = lerFamilia(); } catch (e) {
        resultado.textContent = e.message;
        if (situacaoFund && UI.fundamentoSuc) resultado.append(
          h('p', {}, h('a', { href: '#civil-sucessoes', text: 'Abrir o simulador para identificar a próxima classe de herdeiros' })),
          h('div', {}, situacaoFund.map(UI.fundamentoSuc)));
        return;
      }
      if (situacaoFund && UI.fundamentoSuc && situacaoFund.length) resultado.append(h('h4', { text: 'Situação dos herdeiros' }), h('div', {}, situacaoFund.map(UI.fundamentoSuc)));
      if (!familia.length) { resultado.textContent = 'Informe ao menos um descendente chamado à sucessão.'; return; }
      if (!entradas.length) { resultado.textContent = 'Adicione ao menos um bem.'; return; }
      var haVivos = familia.some(function (r) { return r.vivo; });
      var representacao = haVivos && familia.some(function (r) { return !r.vivo; });
      var nomes = ['Cônjuge sobrevivente'], fracoes = ['Quota conjugal a definir'];
      familia.forEach(function (r) {
        r.pessoas.forEach(function (pessoa) {
          nomes.push(pessoa);
          fracoes.push('1/' + (familia.length * r.pessoas.length) + ' do saldo dos descendentes');
        });
      });
      var todosComuns = familia.every(function (r) { return r.comuns; });
      var hibrida = porRamo.checked ? !todosComuns && familia.some(function (r) { return r.comuns; }) : origem.value === 'hibrido';
      var bensPendentes = [];
      var herdado = nomes.map(function () { return 0; });
      var separacao = regime.value === 'separacao_convencional';
      var universal = regime.value === 'comunhao_universal';
      var rubrica = separacao ? 'Fração própria' : 'Meação';
      var adicionais = nomes.map(function () { return 0; });
      function pendenciaEsforco(i, valor) {
        return valor ? reais(valor) + (i === 0 ? ' de possível meação, se reconhecido o esforço comum' : ' de herança adicional, se afastada a comunicação') : '—';
      }
      var total = 0, proprioTotal = 0, pendente = 0;
      var memoria = h('div', {}, h('h4', { text: 'Divisão por bem' }));
      function quadro(titulo, valores, proprio, emAberto, alternativas) {
        var corpo = h('tbody');
        nomes.forEach(function (nome, i) {
          var parte = i === 0 ? proprio : 0;
          corpo.appendChild(h('tr', {}, h('th', { scope: 'row', text: nome }),
            h('td', { text: reais(valores[i] + parte) + (i === 0 ? ' (' + rubrica.toLowerCase() + ': ' + reais(parte) + ', herança: ' + reais(valores[i]) + ')' : '') }),
            h('td', { text: alternativas ? pendenciaEsforco(i, alternativas[i]) : emAberto ? fracoes[i] : '—' })));
        });
        return h('table', { class: 'memoria-partilha' }, h('caption', { text: titulo }), h('thead', {}, h('tr', {},
          ['Pessoa', 'Apurado', 'Pendente'].map(function (t) { return h('th', { scope: 'col', text: t }); }))), corpo);
      }
      function baseReserva() {
        if (hibrida) return fundamento('Reserva de ¼', 'Jurisprudência', 'STJ, REsp 1.617.650/RS, e CC, art. 1.832.',
          'O precedente trata de filiação híbrida e afasta a reserva. Sua aplicação aqui diz respeito ao piso, não ao divisor na representação.');
        return fundamento('Reserva de ¼', 'Regra legal', 'CC, art. 1.832.',
          todosComuns ? 'O sobrevivente é ascendente de todos os chamados. A quarta parte funciona como piso sobre a base de concorrência.' :
            'O sobrevivente não é ascendente dos descendentes chamados. Falta o requisito para o piso de um quarto.');
      }

      function tabelaSimulada(titulo, valores, coluna) {
        return h('table', { class: 'memoria-partilha' }, h('caption', { text: titulo }),
          h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Pessoa' }), h('th', { scope: 'col', text: coluna || 'Valor simulado' }))),
          h('tbody', {}, nomes.map(function (nome, i) {
            return h('tr', {}, h('th', { scope: 'row', text: nome }), h('td', { text: reais(valores[i]) }));
          })));
      }
      function apurarAquestos() {
        var patrimonio = [0, 0], aquestos = [0, 0];
        var corpo = h('tbody');
        for (var bem of entradas) {
          var valor = centavos(bem.valor.value), titular = bem.dono.value;
          if (!bem.nome.value.trim() || !Number.isFinite(valor)) {
            resultado.textContent = 'Informe a descrição e um valor líquido positivo de até R$ 10 bilhões por bem, com até duas casas após a vírgula.'; return;
          }
          var sobrevivente = titular === 'ambos' ? fracaoPropria(valor, bem.percentual.valueAsNumber) : titular === 'sobrevivente' ? valor : 0;
          var partes = [valor - sobrevivente, sobrevivente];
          var integra = bem.origemPF.value === 'oneroso';
          partes.forEach(function (v, i) {
            patrimonio[i] += v;
            if (integra) aquestos[i] += v;
          });
          if (!Number.isSafeInteger(patrimonio[0] + patrimonio[1])) { resultado.textContent = 'O total excede a precisão monetária disponível.'; return; }
          corpo.appendChild(h('tr', {}, h('th', { scope: 'row', text: bem.nome.value.trim() }),
            h('td', { text: reais(partes[0]) }), h('td', { text: reais(partes[1]) }),
            h('td', { text: bem.origemPF.selectedOptions[0].text + (integra ? ' · Incluído' : ' · Excluído dos aquestos') })));
        }
        resultado.append(h('table', { class: 'memoria-partilha' }, h('caption', { text: 'Patrimônio líquido por bem, antes da reposição' }),
          h('thead', {}, h('tr', {}, ['Bem', 'Falecido', 'Sobrevivente', 'Origem'].map(function (t) { return h('th', { scope: 'col', text: t }); }))), corpo),
          fundamento('Composição dos aquestos', 'Regra legal', 'CC, arts. 1.672 a 1.674 e 1.679.',
            'A apuração reúne as aquisições onerosas dos dois cônjuges durante o casamento. Bens anteriores, seus sub-rogados e aquisições por sucessão ou liberalidade ficam excluídos. Cada fração em copropriedade entra uma vez.'));
        if (ajuste.value !== 'definido') {
          resultado.append(h('p', { text: 'Pendente · ' + ajuste.selectedOptions[0].text + '. Resolva esse ajuste para fechar a participação de cada cônjuge e a base hereditária.' }),
            fundamento('Ajuste patrimonial', 'Regra legal', 'CC, arts. 1.675 a 1.678 e 1.686.',
              'Doações e alienações relevantes, dívidas e pagamentos feitos por um cônjuge pelo outro podem alterar a liquidação. Os valores acima retratam os bens informados.'));
          return;
        }
        var soma = aquestos[0] + aquestos[1];
        var participacao = Math.floor(soma / 2), acerto = participacao - aquestos[1];
        var heranca = patrimonio[0] - acerto, particular = patrimonio[0] - aquestos[0];
        resultado.append(h('h4', { text: 'Participação apurada' }),
          h('p', { text: 'Aquestos do falecido: ' + reais(aquestos[0]) + '. Aquestos do sobrevivente: ' + reais(aquestos[1]) + '. Total: ' + reais(soma) + '.' }),
          h('p', { text: 'Após a liquidação dos aquestos: ' + reais(soma - participacao) + ' para o espólio e ' + reais(participacao) + ' para o sobrevivente.' }),
          h('p', { text: acerto > 0 ? 'Crédito do sobrevivente contra o espólio: ' + reais(acerto) + '.' :
            acerto < 0 ? 'Crédito do espólio contra o sobrevivente: ' + reais(-acerto) + '.' : 'Participações equilibradas. Reposição: ' + reais(0) + '.' }),
          h('p', { text: 'Herança líquida: ' + reais(heranca) + '. Bens particulares do falecido: ' + reais(particular) + '. Parcela proveniente dos aquestos: ' + reais(soma - participacao) + '.' }),
          fundamento('Reposição e formação da herança', 'Regra legal', 'CC, arts. 1.672, 1.684 e 1.685.',
            'Cada cônjuge tem direito à metade dos aquestos. Compensa-se o que cada um já detém antes da sucessão. A reposição é apurada sobre o conjunto dos bens. Em total ímpar de centavos, o centavo residual fica no espólio.'));
        var comparacao = h('div', { hidden: true });
        function simularBase(titulo, base, tipo, fonte, explicacao) {
          var grupos = haVivos ? familia.length : nomes.length - 1;
          var piso = todosComuns && grupos >= 4;
          var quota = parteIgual(base, piso ? 4 : grupos + 1, 0);
          var saldo = heranca - quota;
          var descendentes = haVivos ? dividirRamos(saldo, familia) : nomes.slice(1).map(function (_, i) { return parteIgual(saldo, grupos, i); });
          comparacao.append(h('p', { text: titulo + ' · Base de concorrência: ' + reais(base) + '.' }),
            fundamento(titulo, tipo, fonte, explicacao), tabelaSimulada(titulo, [quota].concat(descendentes), 'Herança simulada'));
        }
        var botao = h('button', { type: 'button', class: 'btn', 'aria-expanded': 'false', text: 'Comparar bases da concorrência' });
        botao.onclick = function () {
          if (!comparacao.firstChild) {
            comparacao.appendChild(h('p', { text: 'Valores simulados de herança. A participação patrimonial já foi apurada acima. Os quinhões são expressos em dinheiro. A atribuição dos bens depende do plano de partilha.' }));
            simularBase('Enunciado 270 do CJF', particular, 'Orientação interpretativa', 'CJF, III Jornada de Direito Civil, Enunciado 270.',
              'Nesta orientação doutrinária, a concorrência alcança apenas os bens particulares do falecido. O restante da herança cabe aos descendentes.');
            simularBase('Hipótese sobre toda a herança', heranca, 'Hipótese interpretativa', 'CC, art. 1.829, I.',
              'Esta leitura considera que a participação final nos aquestos não consta das exceções expressas. Não há precedente específico do STJ identificado no acervo para afirmar esta base como solução consolidada.');
            comparacao.appendChild(baseReserva());
            if (representacao) comparacao.appendChild(fundamento('Divisor com representação', 'Interpretação conjunta', 'CC, arts. 1.832, 1.835, 1.854 e 1.855.',
              'As duas simulações contam uma quota ordinária para o cônjuge e uma por ramo. Sobre a base concorrente, aplica-se o piso quando cabível. Cada estirpe divide sua parcela.'));
          }
          comparacao.hidden = !comparacao.hidden;
          botao.setAttribute('aria-expanded', String(!comparacao.hidden));
          botao.textContent = comparacao.hidden ? 'Comparar bases da concorrência' : 'Ocultar comparação';
        };
        resultado.append(botao, comparacao);
      }
      if (regime.value === 'participacao_final') {
        apurarAquestos();
        return;
      }
      function mostrarSimulacao(host) {
        var totais = nomes.map(function () { return 0; });
        var ramos = familia.length, piso = todosComuns && ramos >= 4;
        host.append(fundamento('Divisor simulado', 'Interpretação conjunta', 'CC, arts. 1.832, 1.835, 1.854 e 1.855.',
          'A quota ordinária do cônjuge iguala a de um filho vivo. Cada ramo recebe o que caberia ao filho representado e os representantes repartem essa quota. O divisor é uma leitura conjunta dos artigos, sem precedente específico do STJ identificado para esta combinação.'),
          baseReserva(), h('p', { text: 'Quota ordinária: 1/' + (ramos + 1) + ' (cônjuge e ' + ramos + ' ramos). ' +
            (piso ? 'Aplica-se a reserva de ¼.' : 'Mantém-se a quota ordinária.') }));
        bensPendentes.forEach(function (bem) {
          var quota = piso ? parteIgual(bem.valor, 4, 0) : parteIgual(bem.valor, ramos + 1, 0);
          var valores = [quota].concat(dividirRamos(bem.valor - quota, familia));
          valores.forEach(function (v, i) { totais[i] += v; });
          host.appendChild(tabelaSimulada('Simulação · ' + bem.nome + ' · base ' + reais(bem.valor), valores));
        });
        host.appendChild(tabelaSimulada('Total simulado sobre os bens pendentes', totais));
      }
      for (var bem of entradas) {
        var valor = centavos(bem.valor.value);
        if (!bem.nome.value.trim() || !Number.isFinite(valor)) {
          resultado.textContent = 'Informe a descrição e um valor positivo de até R$ 10 bilhões por bem, com até duas casas após a vírgula.'; return;
        }
        total += valor;
        if (!Number.isSafeInteger(total)) { resultado.textContent = 'O total excede a precisão monetária disponível.'; return; }
        var controverso = obrigatoria && bem.esforco.value === 'controvertido';
        var comum = obrigatoria ? bem.esforco.value === 'comprovado' : universal ? bem.comunicacao.value === 'comum' : !separacao && bem.natureza.value === 'comum';
        var concorre = !obrigatoria && !universal && !comum;
        var proprio = comum ? Math.floor(valor / 2) : 0;
        if (separacao && bem.tituloBem.value === 'copropriedade') {
          proprio = fracaoPropria(valor, bem.percentual.valueAsNumber);
        }
        var emDisputa = controverso ? Math.floor(valor / 2) : 0;
        var heranca = valor - proprio - emDisputa;
        pendente += emDisputa;
        var aberto = representacao && concorre;
        var parcelas = nomes.map(function () { return 0; });
        var criterio;
        if (aberto) {
          pendente += heranca;
          bensPendentes.push({ nome: bem.nome.value.trim(), valor: heranca });
          criterio = 'Há concorrência com descendentes por representação. Consulte o critério e a simulação da quota conjugal.';
        } else if (representacao) {
          criterio = 'A parcela hereditária é dividida por ramo. Em cada ramo representado, os netos repartem entre si a quota que caberia ao filho do falecido.';
          parcelas = [0].concat(dividirRamos(heranca, familia));
        } else {
          var quantidade = nomes.length - 1;
          var reserva = concorre && quantidade >= 4 && todosComuns;
          // A ascendência do cônjuge sobre os netos é conhecida pela filiação de cada ramo.
          var calculo = L.calc.partilha({}, { classe: 'descendentes', filhos: haVivos ? quantidade : 0,
            netos: haVivos ? 0 : quantidade, premortos: 0, concDesc: concorre, regimeEf: regime.value,
            pctPart: comum ? 0 : 100, reserva: reserva });
          var divisoes = distribuir(heranca, calculo.quinhoes);
          if (!concorre) divisoes.unshift(0);
          parcelas = divisoes;
          criterio = haVivos ? 'Os filhos sucedem por cabeça.' : 'Só os netos são chamados, todos no mesmo grau. Herdam por cabeça (CC, art. 1.835).';
          criterio += universal || obrigatoria ? ' A parcela hereditária cabe integralmente aos descendentes.' : comum ? ' A meação é separada antes do rateio.' : reserva ? ' O cônjuge, ascendente de todos, recebe o piso de ¼ da base hereditária.' : ' O cônjuge participa em quota igual à de cada descendente.';
        }
        var alternativas = null;
        if (controverso) {
          var semMeacao = representacao ? dividirRamos(valor, familia) : nomes.slice(1).map(function (_, i) {
            return parteIgual(valor, nomes.length - 1, i);
          });
          alternativas = [emDisputa].concat(semMeacao.map(function (v, i) { return v - parcelas[i + 1]; }));
          alternativas.forEach(function (v, i) { adicionais[i] += v; });
          criterio += ' Metade do bem integra a herança em ambas as hipóteses. A parcela em disputa irá ao sobrevivente por meação ou aos descendentes por herança. As duas destinações são alternativas.';
        }
        parcelas.forEach(function (valorPessoa, i) { herdado[i] += valorPessoa; });
        proprioTotal += proprio;
        memoria.append(quadro(bem.nome.value.trim() + ' · ' + reais(valor), parcelas, proprio, aberto, alternativas),
          h('p', { text: 'Apurado: ' + reais(aberto ? proprio : valor - emDisputa) + '. Pendente de divisão: ' + reais(aberto ? heranca : emDisputa) + '. ' + criterio }),
          obrigatoria ? fundamento('Comunicação dos aquestos', 'Jurisprudência', 'STF, Súmula 377. STJ, EREsp 1.623.858/MG.',
            'Na separação legal, a comunicação dos bens adquiridos onerosamente na constância da relação exige prova do esforço comum. Considera-se a situação informada para cada bem.') : universal ? fundamento('Meação', 'Regra legal', 'CC, arts. 1.667 e 1.668, I.',
            comum ? 'Metade do bem comum pertence ao sobrevivente por meação.' : 'A cláusula de incomunicabilidade exclui da comunhão o bem doado ou herdado pelo falecido. O valor integral deste bem entra na herança.') : separacao ? fundamento('Fração própria', 'Regra legal', 'CC, arts. 1.314 e 1.687.',
            bem.tituloBem.value === 'copropriedade' ? 'Pelo título, ' + bem.percentual.value + '% do bem já pertence ao sobrevivente. A parcela do falecido, de ' + reais(heranca) + ', constitui a base hereditária.' : 'O título atribui todo o bem ao falecido. Seu valor integral compõe a herança.') : fundamento('Meação', 'Regra legal', 'CC, arts. 1.658 a 1.660.',
            comum ? 'A classificação informada como bem comum atribui metade ao sobrevivente por meação.' : 'O bem informado como particular do falecido integra a herança por inteiro.'),
          obrigatoria ? fundamento('Base da concorrência', 'Regra legal', 'CC, arts. 1.641 e 1.829, I.',
            'Na separação obrigatória vigente, o cônjuge não concorre com os descendentes. O esforço comum repercute na meação e, por consequência, no montante hereditário.') : universal ? fundamento('Base da concorrência', 'Regra legal', 'CC, art. 1.829, I.',
            'A comunhão universal afasta a concorrência do cônjuge com os descendentes, inclusive sobre bens incomunicáveis do falecido.') : separacao ? fundamento('Base da concorrência', 'Jurisprudência', 'CC, art. 1.829, I, e STJ, REsp 1.472.945/RJ.',
            'Na separação convencional, o cônjuge concorre com os descendentes sobre a parcela pertencente ao falecido.') : fundamento('Base da concorrência', 'Jurisprudência', 'CC, art. 1.829, I, e STJ, REsp 1.368.123/SP.',
            comum ? 'Na comunhão parcial, a concorrência com descendentes alcança os bens particulares. A metade comum do falecido é partilhada entre os descendentes.' : 'A concorrência com os descendentes alcança este bem particular na comunhão parcial.'),
          fundamento('Divisão entre descendentes', 'Regra legal', representacao ? 'CC, arts. 1.835 e 1.851 a 1.855.' : 'CC, art. 1.835.',
            representacao ? 'Os netos representam o filho pré-morto e repartem somente a quota do ramo. A parcela do filho vivo é por cabeça.' : 'Os descendentes chamados estão no mesmo grau e dividem seu saldo por cabeça.'));
        if (concorre && !aberto) memoria.append(
          fundamento('Quota por cabeça', 'Regra legal', 'CC, art. 1.832.', 'A quota ordinária do cônjuge é igual à de cada descendente chamado por cabeça, observado o piso quando cabível.'), baseReserva());
      }
      resultado.append(memoria, quadro('Total por herdeiro', herdado, proprioTotal, pendente > 0, obrigatoria ? adicionais : null),
        h('p', { text: 'Patrimônio: ' + reais(total) + '. ' + rubrica + ': ' + reais(proprioTotal) + '. ' + (obrigatoria && pendente ? 'Herança apurada: ' : 'Herança: ') + reais(total - proprioTotal - (obrigatoria ? pendente : 0)) + '. Apurado: ' + reais(total - pendente) + '. Pendente de divisão: ' + reais(pendente) + '.' }),
        h('small', { text: (separacao ? 'Na copropriedade, a fração própria é arredondada ao centavo e o saldo integra a herança.' : 'Na divisão do bem comum, o centavo ímpar integra a herança.') + ' No rateio, centavos residuais seguem os maiores restos e, em empate, a ordem exibida.' }));
      if (bensPendentes.length) {
        var painel = h('div', { hidden: true });
        var botao = h('button', { type: 'button', class: 'btn', 'aria-expanded': 'false', text: 'Simular quota do cônjuge' });
        botao.onclick = function () {
          if (!painel.firstChild) mostrarSimulacao(painel);
          painel.hidden = !painel.hidden;
          botao.setAttribute('aria-expanded', String(!painel.hidden));
          botao.textContent = painel.hidden ? 'Simular quota do cônjuge' : 'Ocultar simulação';
        };
        resultado.append(botao, painel);
      }
    };
    return caixa;
  };
})(window);
