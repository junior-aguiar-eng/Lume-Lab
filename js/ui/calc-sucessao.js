/* Interface das calculadoras de legítima e de prazos sucessórios (v0.2.13). O cálculo fica em js/domain/sucessao.js. */
(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, U = L.util, h = UI.h, S = L.suc;
  var moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function reais(c) { return moeda.format(c / 100); }
  /* "1.234,56", "1234,56", "1234" ou vazio (zero, quando admitido) -> centavos */
  function centavos(texto, vazioZero) {
    var t = String(texto || '').trim();
    if (!t) return vazioZero ? 0 : NaN;
    var m = t.match(/^(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/);
    if (!m) return NaN;
    var v = Number(m[1].replace(/\./g, '')) * 100 + Number((m[2] || '').padEnd(2, '0'));
    return Number.isSafeInteger(v) && v <= 1e14 ? v : NaN;
  }
  UI.centavosSuc = centavos;
  function opcao(v, l) { return h('option', { value: v, text: l }); }
  function campo(rotulo, input, ajuda) { return h('label', {}, h('span', { class: 'cs-rot', text: rotulo }), input, ajuda ? h('small', { class: 'cs-ajuda', text: ajuda }) : null); }
  function dinheiro(ph) { return h('input', { inputmode: 'decimal', placeholder: ph || 'Ex.: 250.000,00', autocomplete: 'off' }); }
  function hojeLocal() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  /* ---------- fundamento expansível com as fontes (usável dentro do diálogo modal) ---------- */
  function fonte(id) {
    var n = L.normas[id], leitura = h('div', { class: 'leitura-fonte' });
    if (!n) return h('span', { class: 'chip', text: id });
    var lits = (L.normaTexto && L.normaTexto[id]) || [];
    lits.forEach(function (k) {
      var t = L.textos[k]; if (!t) return;
      leitura.appendChild(h('p', { text: t.sigla + ', ' + t.rot + '. ' + t.partes.map(function (p) { return [p.rot, p.txt].filter(Boolean).join(' '); }).join('\n') }));
    });
    if (!lits.length) leitura.appendChild(h('p', { text: n.sint }));
    var st = L.status(n);
    if (!UI.editor()) { var fo = UI.fonteOficial(n, 'cs-st'); if (fo) leitura.appendChild(fo); return h('details', { class: 'fonte-partilha' }, h('summary', { class: 'chip', text: n.ref }), leitura); }
    leitura.appendChild(h('p', { class: 'cs-st' }, UI.statusTag(st), n.conf ? ' Conferida em ' + U.fmtDate(n.conf) + '. ' : ' ', n.url ? h('a', { href: n.url, target: '_blank', rel: 'noopener', text: 'Fonte oficial · ' + (n.fonte || n.ref) }) : (n.fonte || '')));
    return h('details', { class: 'fonte-partilha' }, h('summary', { class: 'chip st-' + st, text: n.ref }), leitura);
  }
  UI.fundamentoSuc = function (f) {
    return h('details', { class: 'base-partilha msg k-' + f.kind },
      h('summary', {}, h('span', { text: 'Ver fundamento · ' + f.etapa }), UI.kindTag(f.kind)),
      h('p', { text: f.texto }),
      f.normas.length ? h('div', { class: 'fontes-partilha' }, f.normas.map(fonte)) : null);
  };
  function fundamentos(lista) { return h('div', { class: 'cs-funds' }, h('h4', { text: 'Fundamentos' }), lista.map(UI.fundamentoSuc)); }
  function tabela(titulo, cab, linhas, rodape) {
    return h('table', { class: 'memoria-partilha' }, h('caption', { text: titulo }),
      h('thead', {}, h('tr', {}, cab.map(function (c) { return h('th', { scope: 'col', text: c }); }))),
      h('tbody', {}, linhas.map(function (l) { return h('tr', {}, l.map(function (c, i) { return i === 0 ? h('th', { scope: 'row', text: c }) : h('td', { text: c }); })); })),
      rodape ? h('tfoot', {}, h('tr', {}, rodape.map(function (c, i) { return i === 0 ? h('th', { scope: 'row', text: c }) : h('td', { text: c }); }))) : null);
  }
  function fracao(num, den) { return num + '/' + den; }

  /* =================================================================
     Calculadora da legítima
     ================================================================= */
  UI.consultaLegitima = function () {
    var form = h('form', { class: 'consulta-suc', novalidate: true }), resultado = h('section', { class: 'cs-res', 'aria-live': 'polite' });
    function limpar() { UI.clear(resultado); }
    var abertura = h('input', { type: 'date', min: U.MIN_DATE, max: U.MAX_DATE, required: true });
    var criterioInfo = h('p', { class: 'cs-info' });
    var classe = h('select', {}, opcao('descendentes', 'Descendentes'), opcao('desc_conjuge', 'Descendentes em concorrência com o cônjuge'), opcao('ascendentes', 'Ascendentes'),
      opcao('asc_conjuge', 'Ascendentes em concorrência com o cônjuge'), opcao('conjuge', 'Só o cônjuge'), opcao('nenhum', 'Nenhum herdeiro necessário'));
    var nDesc = h('input', { type: 'number', min: 1, max: 20, step: 1, value: 2 });
    var conjAsc = h('input', { type: 'checkbox', checked: true });
    var asc = h('select', {}, opcao('ambos_pais', 'Pai e mãe'), opcao('um_pai', 'Só um dos pais'), opcao('grau2', 'Avós ou ascendentes mais remotos'));
    var cNDesc = campo('Número de descendentes (por cabeça)', nDesc, 'Netos que representam um filho pré-morto: use a calculadora de partilha.');
    var cConjAsc = campo('O cônjuge é ascendente de todos os descendentes', conjAsc), cAsc = campo('Ascendentes vivos', asc);
    var bens = dinheiro('Ex.: 1.000.000,00'), dividas = dinheiro('0,00'), funeral = dinheiro('0,00');
    var listaDoacoes = h('div'), doacoes = [], listaInst = h('div'), inst = [], listaLeg = h('div'), legs = [];

    function herdeirosAtuais() { try { return S.fracoesNecessarios({ classe: classe.value, nDesc: nDesc.valueAsNumber, conjugeAscendente: conjAsc.checked, ascendentes: asc.value }).herdeiros; } catch (e) { return []; } }
    function criterioAtual() { return U.isDate(abertura.value) ? S.criterioColacao(abertura.value) : null; }
    function atualizarHerdeiros() {
      var c = classe.value;
      cNDesc.hidden = nDesc.disabled = !(c === 'descendentes' || c === 'desc_conjuge');
      cConjAsc.hidden = conjAsc.disabled = c !== 'desc_conjuge';
      cAsc.hidden = asc.disabled = !(c === 'ascendentes' || c === 'asc_conjuge');
      var hs = herdeirosAtuais();
      doacoes.forEach(function (d) { d.opcoes(hs); d.atualizar(); });
    }
    function atualizarCriterio() {
      var cr = criterioAtual();
      criterioInfo.textContent = cr ? 'Valor da colação: ' + cr.texto : 'Informe a data da abertura da sucessão: ela define o critério de valor da colação.';
      doacoes.forEach(function (d) { d.atualizar(); });
    }

    function novaDoacao() {
      var desc = h('input', { placeholder: 'Ex.: apartamento doado ao filho' });
      var donatario = h('select', {});
      var data = h('input', { type: 'date', min: U.MIN_DATE, max: U.MAX_DATE });
      var natureza = h('select', {}, opcao('comum', 'Liberalidade comum'), opcao('ordinaria', 'Gasto ordinário com descendente menor, casamento ou defesa criminal'), opcao('remuneratoria', 'Doação remuneratória de serviços'));
      var dispensa = h('input', { type: 'checkbox' }), ambos = h('input', { type: 'checkbox' });
      var vAto = dinheiro(), vCor = dinheiro('Igual ao valor do ato, se vazio'), vAb = dinheiro(), alienado = h('input', { type: 'checkbox' }), vAl = dinheiro();
      var havia = h('input', { type: 'checkbox', checked: true }), pat = dinheiro('Ex.: 2.000.000,00');
      var cDispensa = campo('Doador dispensou da colação (no título ou em testamento)', dispensa);
      var cCor = campo('Valor do ato corrigido até a abertura (R$)', vCor), cAb = campo('Valor do bem na abertura da sucessão (R$)', vAb);
      var cAlien = campo('O donatário já alienou o bem', alienado), cAl = campo('Valor da alienação corrigido até a abertura (R$)', vAl);
      var cHavia = campo('Havia herdeiro necessário na data da doação', havia), cPat = campo('Patrimônio do doador na data da doação (R$)', pat);
      var tipoInfo = h('p', { class: 'cs-info' });
      var reg = {};
      reg.opcoes = function (hs) {
        var atual = donatario.value, jaPreenchido = donatario.options.length > 0; UI.clear(donatario);
        hs.forEach(function (x) { donatario.appendChild(opcao(x.id, x.nome)); });
        donatario.appendChild(opcao('neto_nao_herdeiro', 'Descendente que não seria herdeiro na data (ex.: neto com o pai vivo)'));
        donatario.appendChild(opcao('terceiro', 'Terceiro (não herdeiro necessário)'));
        if (!jaPreenchido) return;
        if (![].some.call(donatario.options, function (o) { return o.value === atual; })) donatario.prepend(opcao('', 'Selecione novamente o donatário'));
        donatario.value = [].some.call(donatario.options, function (o) { return o.value === atual; }) ? atual : '';
      };
      reg.atualizar = function () {
        var hs = herdeirosAtuais(), herdeiro = hs.filter(function (x) { return x.id === donatario.value; })[0];
        var podeColacionar = herdeiro && (herdeiro.tipo === 'desc' || herdeiro.tipo === 'conj');
        var ordinaria = natureza.value !== 'comum';
        cDispensa.hidden = dispensa.disabled = !podeColacionar || ordinaria;
        var colaciona = podeColacionar && !dispensa.checked && !ordinaria;
        var cr = criterioAtual();
        cCor.hidden = vCor.disabled = !(colaciona && cr && cr.id === 'cc2004');
        cAb.hidden = vAb.disabled = !(colaciona && cr && (cr.id === 'cpc73' || (cr.id === 'cpc639' && !alienado.checked)));
        cAlien.hidden = alienado.disabled = !(colaciona && cr && cr.id === 'cpc639');
        cAl.hidden = vAl.disabled = !(colaciona && cr && cr.id === 'cpc639' && alienado.checked);
        var imputa = !!donatario.value && !ordinaria && !colaciona;
        cHavia.hidden = havia.disabled = !imputa; cPat.hidden = pat.disabled = !imputa || !havia.checked;
        tipoInfo.textContent = ordinaria ? 'Não vem à colação nem é imputada à parte disponível.' : colaciona ? 'Adiantamento da legítima: vem à colação.' :
          'Sai da parte disponível: é testada contra metade do patrimônio do doador na data da doação.';
      };
      [donatario, natureza, dispensa, alienado, havia].forEach(function (el) { el.addEventListener('change', reg.atualizar); });
      reg.ler = function (k) {
        var nome = 'Doação ' + (k + 1), d = { descricao: desc.value.trim(), donatario: donatario.value, natureza: natureza.value, dispensa: !dispensa.disabled && dispensa.checked, ambosConjuges: ambos.checked, data: data.value || null };
        if (!d.donatario) throw new Error(nome + ': selecione o donatário.');
        function val(el, rot, opcional) { if (el.disabled) return undefined; var v = centavos(el.value, false); if (!el.value.trim() && opcional) return undefined; if (!Number.isFinite(v)) throw new Error(nome + ': informe ' + rot + ' (ex.: 120.000,00).'); return v; }
        d.valorAto = val(vAto, 'o valor no ato da doação'); d.valorAtoCorrigido = val(vCor, 'o valor corrigido', true); d.valorAbertura = val(vAb, 'o valor do bem na abertura');
        d.alienado = !alienado.disabled && alienado.checked; d.valorAlienacaoCorrigido = val(vAl, 'o valor da alienação corrigido');
        d.haviaNecessario = havia.disabled ? true : havia.checked; d.patrimonioNaData = val(pat, 'o patrimônio do doador na data');
        if (!pat.disabled && !d.data) throw new Error(nome + ': informe a data da doação.');
        return d;
      };
      var fs = h('fieldset', { class: 'cs-item' }, h('legend', { text: 'Doação em vida' }), campo('Descrição', desc), campo('Donatário', donatario), campo('Data da doação', data), campo('Natureza', natureza), tipoInfo,
        cDispensa, campo('Feita pelos dois cônjuges (confere-se por metade)', ambos), campo('Valor no ato da liberalidade (R$)', vAto), cCor, cAlien, cAb, cAl, cHavia, cPat,
        h('button', { type: 'button', class: 'btn', text: 'Remover doação', on: { click: function () { doacoes.splice(doacoes.indexOf(reg), 1); fs.remove(); limpar(); } } }));
      reg.opcoes(herdeirosAtuais()); reg.atualizar();
      doacoes.push(reg); listaDoacoes.appendChild(fs); return desc;
    }
    function novaDisposicao(tipo) {
      var nome = h('input', { placeholder: tipo === 'quota' ? 'Ex.: sobrinho Pedro' : 'Ex.: legado do carro a Ana' });
      var valor = tipo === 'quota' ? h('input', { type: 'number', min: 0.01, max: 100, step: 0.01, placeholder: 'Ex.: 30' }) : dinheiro();
      var pref = h('input', { type: 'checkbox' });
      var reg = { ler: function (k) {
        var r = { nome: nome.value.trim() || (tipo === 'quota' ? 'Herdeiro instituído ' + (k + 1) : 'Legado ' + (k + 1)), preferencia: pref.checked };
        if (tipo === 'quota') { r.pct = valor.valueAsNumber; if (!(r.pct > 0 && r.pct <= 100)) throw new Error(r.nome + ': percentual entre 0 e 100.'); }
        else { r.valor = centavos(valor.value, false); if (!Number.isFinite(r.valor)) throw new Error(r.nome + ': informe o valor do legado.'); }
        return r;
      } };
      var lista = tipo === 'quota' ? inst : legs, host = tipo === 'quota' ? listaInst : listaLeg;
      var fs = h('fieldset', { class: 'cs-item' }, h('legend', { text: tipo === 'quota' ? 'Herdeiro instituído' : 'Legado' }), campo('Beneficiário', nome),
        campo(tipo === 'quota' ? 'Percentual da herança líquida (%)' : 'Valor do legado (R$)', valor), campo('O testador mandou inteirá-lo com preferência', pref),
        h('button', { type: 'button', class: 'btn', text: 'Remover', on: { click: function () { lista.splice(lista.indexOf(reg), 1); fs.remove(); limpar(); } } }));
      lista.push(reg); host.appendChild(fs); return nome;
    }

    form.append(
      h('div', { class: 'cs-col' },
        h('fieldset', {}, h('legend', { text: 'Sucessão' }), campo('Data da abertura da sucessão (óbito)', abertura), criterioInfo,
          campo('Herdeiros necessários chamados', classe), cNDesc, cConjAsc, cAsc),
        h('fieldset', {}, h('legend', { text: 'Bens na abertura da sucessão' }), h('p', { class: 'cs-info', text: 'Informe só o patrimônio do falecido, já separada a meação do cônjuge.' }),
          campo('Bens existentes (R$)', bens), campo('Dívidas do falecido (R$)', dividas), campo('Despesas do funeral (R$)', funeral)),
        h('fieldset', {}, h('legend', { text: 'Testamento' }), listaInst,
          h('button', { type: 'button', class: 'btn', text: 'Adicionar herdeiro instituído', on: { click: function () { novaDisposicao('quota').focus(); } } }), listaLeg,
          h('button', { type: 'button', class: 'btn', text: 'Adicionar legado', on: { click: function () { novaDisposicao('legado').focus(); } } }))),
      h('div', { class: 'cs-col' },
        h('fieldset', {}, h('legend', { text: 'Doações em vida' }), listaDoacoes,
          h('button', { type: 'button', class: 'btn', text: 'Adicionar doação', on: { click: function () { novaDoacao().focus(); } } }))),
      h('div', { class: 'cs-acoes' }, h('button', { type: 'submit', class: 'btn primary', text: 'Calcular a legítima' })), resultado);

    [classe, nDesc, conjAsc, asc].forEach(function (el) { el.addEventListener('change', atualizarHerdeiros); el.addEventListener('input', atualizarHerdeiros); });
    abertura.addEventListener('change', atualizarCriterio); abertura.addEventListener('input', atualizarCriterio);
    form.addEventListener('input', limpar); form.addEventListener('change', limpar);
    atualizarHerdeiros(); atualizarCriterio();

    form.onsubmit = function (ev) {
      ev.preventDefault(); limpar();
      var r;
      try {
        if (!U.isDate(abertura.value)) throw new Error('Informe a data da abertura da sucessão.');
        var b = centavos(bens.value, false); if (!Number.isFinite(b)) throw new Error('Informe o valor dos bens existentes (pode ser 0,00).');
        var dv = centavos(dividas.value, true), fu = centavos(funeral.value, true);
        if (!Number.isFinite(dv) || !Number.isFinite(fu)) throw new Error('Dívidas e funeral: use valores como 15.000,00 ou deixe em branco.');
        r = S.legitima({ abertura: abertura.value, herdeiros: { classe: classe.value, nDesc: nDesc.valueAsNumber, conjugeAscendente: conjAsc.checked, ascendentes: asc.value },
          bens: b, dividas: dv, funeral: fu, doacoes: doacoes.map(function (d, k) { return d.ler(k); }),
          instituidos: inst.map(function (d, k) { return d.ler(k); }), legados: legs.map(function (d, k) { return d.ler(k); }) });
      } catch (e) { resultado.appendChild(h('p', { class: 'cs-erro', role: 'alert', text: e.message })); return; }
      mostrarLegitima(r, resultado);
    };
    return h('section', { class: 'case cs-calc' }, h('h3', { text: 'Calcular legítima e parte disponível' }),
      h('p', { class: 'cs-lead', text: 'Apura a legítima, confere as doações em vida e reduz o que o testamento deixa além da parte disponível. Valores em reais, com centavos.' }), form);
  };

  function mostrarLegitima(r, host) {
    var base = [['Bens existentes, menos dívidas e funeral', r.insolvente ? reais(r.liquido) + ' (insuficiente)' : reais(r.liquidoUtil)], ['Doações trazidas à colação', reais(r.colacao)]];
    if (r.temNecessarios) base.push(['Legítima (metade dos bens existentes + colação)', reais(r.legitima)], ['Parte disponível na abertura', reais(r.disponivelMorte)]);
    else base.push(['Parte disponível (não há legítima)', reais(r.disponivelMorte)]);
    if (r.excessoImputado) base.push(['Excesso de doações imputado na disponível', reais(r.excessoImputado)]);
    if (r.totalDisposicoes) base.push(['Disponível que resta para o testamento', reais(r.disponivelTestamento)]);
    if (r.voltaMonte) base.push(['Excesso de doações inoficiosas que volta ao monte', reais(r.voltaMonte)]);
    host.append(h('h4', { text: 'Resultado' }), tabela('Apuração', ['Etapa', 'Valor'], base));
    if (r.herdeiros.length) {
      var linhas = r.herdeiros.map(function (x) {
        return [x.nome, fracao(x.num, x.den), reais(x.quotaLeg), reais(x.colacao), reais(x.recebeLeg), reais(x.sobra), x.inoficioso ? reais(x.inoficioso) : '—',
          reais(x.recebeLeg + x.sobra + x.colacao - x.inoficioso)];
      });
      host.appendChild(tabela('Herdeiros necessários', ['Herdeiro', 'Fração', 'Quota da legítima', 'Já recebeu (colação)', 'Recebe da legítima', 'Recebe da sobra e de reduções', 'Devolve por redução', 'Total com a doação'], linhas));
    }
    if (r.disposicoes.length) {
      host.appendChild(tabela('Testamento', ['Disposição', 'Tipo', 'Valor pretendido', 'Redução', 'Valor efetivo'], r.disposicoes.map(function (d) {
        return [d.nome + (d.pref ? ' (preferência)' : ''), d.grupo === 'quota' ? 'Quota de ' + String(d.pct).replace('.', ',') + '%' : 'Legado', reais(d.valor), reais(d.reducao), reais(d.valor - d.reducao)];
      }), ['Total', '', reais(r.totalDisposicoes), reais(r.excessoTestamento), reais(r.efetivoTestamento)]));
    }
    if (r.reducaoDoacoes.length) host.appendChild(tabela('Doações reduzidas por inoficiosidade', ['Doação', 'Excesso reduzido'], r.reducaoDoacoes.map(function (x) { return [x.nome, reais(x.excesso)]; })));
    if (r.legitimosNaoNecessarios) host.appendChild(h('p', { text: 'Sobra para os herdeiros legítimos não necessários (por exemplo, colaterais): ' + reais(r.legitimosNaoNecessarios) + '.' }));
    host.appendChild(h('p', { class: 'cs-conf', text: 'Conferência: ' + reais(r.conferencia.entradas) + ' entram na partilha (bens líquidos e reduções) e ' + reais(r.conferencia.saidas) + ' têm destino.' }));
    host.appendChild(fundamentos(r.fund));
  }

  var exemplosColaterais = [
    { rotulo: 'Família de Ana · R$ 120 mil', totalTexto: '120.000,00', irmaos: [
      { nome: 'Ana', bilateral: true, filhos: null },
      { nome: 'Bruno', bilateral: true, filhos: ['Lia', 'Rui'] }
    ], tios: ['Teresa'], primos: ['Paulo'] },
    { rotulo: 'Irmãos e sobrinhos por representação', irmaos: [
      { nome: 'Ana', bilateral: true, filhos: null },
      { nome: 'Bruno', bilateral: false, filhos: null },
      { nome: 'Caio', bilateral: true, filhos: ['Lia', 'Rui'] }
    ], tios: ['Teresa'], primos: ['Paulo'] },
    { rotulo: 'Só sobrinhos chamados', irmaos: [
      { nome: 'Caio', bilateral: true, filhos: ['Lia', 'Rui'] },
      { nome: 'Dora', bilateral: false, filhos: ['Eva'] }
    ], tios: ['Teresa'], primos: ['Paulo'] },
    { rotulo: 'Tios têm preferência sobre primos', tios: ['Teresa', 'Tomás'], primos: ['Paulo'] },
    { rotulo: 'Colaterais de 4º grau', primos: ['Paulo', 'Clara'], outrosQuartoGrau: ['Sofia, tia-avó'] }
  ];
  var rascunhoColaterais = {};

  UI.consultaColaterais = function () {
    var form = h('form', { class: 'consulta-suc consulta-colaterais', novalidate: true });
    var lista = h('div'), fichas = [], resultado = h('section', { class: 'cs-res', 'aria-live': 'polite' });
    var tios = h('textarea', { rows: 2 }), primos = h('textarea', { rows: 2 }), outros = h('textarea', { rows: 2 });
    var total = dinheiro('Ex.: 300.000,00');
    var exemplos = h('div', { class: 'scenario-presets', role: 'group', 'aria-label': 'Casos para simular' },
      exemplosColaterais.map(function (e) {
        return h('button', { type: 'button', class: 'btn', text: e.rotulo, on: { click: function () {
          preencher(e, e.totalTexto || total.value);
          apurar();
        } } });
      }));
    function nomes(el) { return el.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean); }
    function ler() {
      return {
        irmaos: fichas.map(function (f) {
          return { nome: f.nome.value, bilateral: f.tipo.value ? f.tipo.value === 'bilateral' : null, filhos: f.filhos ? nomes(f.filhos) : null };
        }),
        tios: nomes(tios), primos: nomes(primos), outrosQuartoGrau: nomes(outros), totalTexto: total.value
      };
    }
    var lab = UI.stores['civil.sucessoes'];
    var env = lab && !lab.result.invalid ? lab.result.env : null;
    var irmaos = S.irmaosDaVocacao(env);
    var aviso = h('p', { class: 'cs-lead' });
    var importar = h('button', { type: 'button', class: 'btn', on: { click: function () {
      preencher({ irmaos: irmaos }, total.value);
      apurar();
    } } });
    var acao = h('div', {}, importar);
    function mudou() {
      var dados = ler();
      rascunhoColaterais = dados;
      UI.clear(resultado);
      var vivos = dados.irmaos.filter(function (i) { return i.filhos === null; });
      var preenchido = dados.irmaos.length || dados.tios.length || dados.primos.length || dados.outrosQuartoGrau.length;
      var coincide = irmaos.length && vivos.length === irmaos.length &&
        vivos.filter(function (i) { return i.bilateral === true; }).length === env.irmaosG &&
        vivos.filter(function (i) { return i.bilateral === false; }).length === env.irmaosU;
      acao.hidden = !irmaos.length || !!coincide;
      importar.textContent = preenchido ? 'Substituir parentes pelos irmãos da vocação' : 'Usar irmãos da vocação';
      if (irmaos.length) {
        aviso.textContent = 'Vocação · bilaterais: ' + env.irmaosG + ' · unilaterais: ' + env.irmaosU + '. ' +
          (coincide ? 'Os irmãos vivos coincidem com a vocação. ' +
            (dados.irmaos.length > vivos.length ? 'Os ramos acrescentados alteram o divisor.' : 'Acrescente um ramo se um irmão pré-morto deixou filhos.') :
            preenchido ? 'O cadastro difere da vocação. Substituir remove os parentes cadastrados e mantém o valor da herança.' :
            'Use as quantidades do laboratório e edite os nomes sugeridos.');
      } else if (env && env.classe === 'colaterais4') {
        aviso.textContent = 'A vocação indicou outros colaterais, sem irmãos vivos. Informe os ramos de sobrinhos, tios ou parentes de 4º grau para determinar os quinhões.' +
          (vivos.length ? ' O cadastro inclui irmãos vivos e simula outra hipótese.' : '');
      } else {
        aviso.textContent = env ? 'Na vocação, o resultado é “' + env.classeTxt + '”. Aqui você testa a 4ª classe separadamente.' :
          'Cadastre os parentes ou escolha um exemplo para começar.';
      }
    }
    function adicionar(ramo, anterior) {
      var nome = h('input', { autocomplete: 'off', value: anterior ? anterior.nome : '' });
      var tipo = h('select', {}, opcao('', 'Selecione'), opcao('bilateral', 'Bilateral · pai e mãe em comum'), opcao('unilateral', 'Unilateral · apenas um genitor em comum'));
      if (anterior && typeof anterior.bilateral === 'boolean') tipo.value = anterior.bilateral ? 'bilateral' : 'unilateral';
      var filhos = ramo ? h('textarea', { rows: 3 }) : null;
      if (filhos && anterior) filhos.value = anterior.filhos.join('\n');
      var ficha = { nome: nome, tipo: tipo, filhos: filhos };
      var box = h('fieldset', { class: 'cs-item' }, h('legend', { text: ramo ? 'Ramo de irmão pré-morto' : 'Irmão vivo' }),
        campo(ramo ? 'Nome do irmão pré-morto' : 'Nome do irmão vivo', nome), campo('Parentesco com o falecido', tipo),
        ramo ? campo('Filhos aptos a herdar', filhos, 'Um nome por linha. Inclua apenas os filhos diretos deste irmão.') : null,
        h('button', { type: 'button', class: 'btn ghost', text: ramo ? 'Remover ramo' : 'Remover irmão', on: { click: function () {
          fichas.splice(fichas.indexOf(ficha), 1); box.remove(); mudou();
          (ramo ? botaoRamo : botaoIrmao).focus();
        } } }));
      fichas.push(ficha); lista.appendChild(box);
      return nome;
    }
    function preencher(dados, totalTexto) {
      fichas.length = 0; UI.clear(lista);
      (dados.irmaos || []).forEach(function (i) { adicionar(i.filhos !== null, i); });
      tios.value = (dados.tios || []).join('\n');
      primos.value = (dados.primos || []).join('\n');
      outros.value = (dados.outrosQuartoGrau || []).join('\n');
      total.value = totalTexto || '';
      mudou();
    }
    function apurar() {
      var dados = ler(), r;
      UI.clear(resultado);
      try {
        dados.total = total.value.trim() ? centavos(total.value, false) : null;
        r = S.colaterais(dados);
      } catch (e) {
        if (e.name !== 'EntradaSucessao') throw e;
        resultado.appendChild(h('p', { class: 'cs-erro', role: 'alert', text: e.message }));
        return;
      }
      var chamada = {
        irmaos: 'Irmãos vivos herdam por cabeça',
        representacao: 'Irmãos vivos e sobrinhos por representação',
        sobrinhos: 'Sobrinhos herdam por direito próprio',
        tios: 'Tios são os colaterais chamados',
        'quarto-grau': 'Colaterais de 4º grau herdam por cabeça',
        'sem-colaterais': 'Nenhum colateral cadastrado é chamado'
      }[r.modo];
      if (!r.quotas.length && env && (env.classe === 'colaterais' || env.classe === 'colaterais4')) {
        resultado.appendChild(h('p', { class: 'cs-erro', role: 'alert',
          text: 'A vocação indica colaterais. Cadastre os parentes para apurar a divisão individual.' }));
        return;
      }
      resultado.appendChild(h('h4', { text: chamada }));
      if (r.quotas.length) {
        resultado.appendChild(h('p', {}, h('strong', { text: 'Divisor em pesos · ' }), r.somaPesos));
        var comValor = r.total !== null;
        if (comValor) resultado.appendChild(h('p', { text: 'Valor individual = ' + reais(r.total) + ' × fração de cada herdeiro.' }));
        var colunas = ['Pessoa', 'Parentesco e forma de sucessão', 'Cálculo', 'Quinhão exato', '% da herança'].concat(comValor ? ['Valor'] : []);
        var linhas = r.quotas.map(function (q) {
          return [q.nome, q.vinculo + ' · ' + q.titulo, q.conta, fracao(q.num, q.den), U.pct(q.num / q.den)].concat(comValor ? [reais(q.valor)] : []);
        });
        var rodape = ['Total', '', '', '1/1', '100%'].concat(comValor ? [reais(r.total)] : []);
        resultado.appendChild(h('div', { class: 'cs-tabela-col', tabindex: '0', role: 'region', 'aria-label': 'Tabela de quinhões com rolagem' },
          tabela('Memória de cálculo por pessoa', colunas, linhas, rodape)));
        if (comValor) resultado.appendChild(h('p', { class: 'cs-conf', text: 'As frações são exatas. Se sobrarem centavos no rateio em reais, eles vão para as maiores sobras fracionárias, com desempate pela ordem exibida.' }));
      }
      if (r.excluidos.length) resultado.appendChild(h('div', { class: 'cs-tabela-col', tabindex: '0', role: 'region', 'aria-label': 'Tabela de parentes sem quinhão' },
        tabela('Parentes cadastrados sem quinhão', ['Pessoa', 'Parentesco', 'Motivo'], r.excluidos.map(function (p) {
          return [p.nome, p.vinculo, p.motivo];
        }))));
      resultado.appendChild(fundamentos(r.fund));
    }
    var botaoIrmao = h('button', { type: 'button', class: 'btn', text: 'Adicionar irmão vivo', on: { click: function () {
      adicionar(false).focus(); mudou();
    } } });
    var botaoRamo = h('button', { type: 'button', class: 'btn', text: 'Adicionar ramo pré-morto', on: { click: function () {
      adicionar(true).focus(); mudou();
    } } });
    form.append(
      h('div', { class: 'cs-col' }, h('fieldset', {}, h('legend', { text: 'Irmãos e filhos de irmãos pré-mortos' }), lista, h('div', { class: 'acoes-estudo' }, botaoIrmao, botaoRamo))),
      h('div', { class: 'cs-col' }, h('fieldset', {}, h('legend', { text: 'Outros parentes e valor da herança' }),
        campo('Tios (3º grau)', tios, 'Um nome por linha.'),
        campo('Primos-irmãos (4º grau)', primos, 'Um nome por linha.'),
        campo('Tios-avós e sobrinhos-netos (4º grau)', outros, 'Um nome por linha.'),
        campo('Herança líquida em reais (opcional)', total, 'Informe o valor disponível para repartir.'))),
      h('div', { class: 'cs-acoes' }, h('button', { type: 'submit', class: 'btn primary', text: 'Calcular quinhões dos colaterais' })), resultado);
    form.addEventListener('input', mudou);
    form.addEventListener('change', mudou);
    form.onsubmit = function (e) { e.preventDefault(); apurar(); };
    preencher(rascunhoColaterais, rascunhoColaterais.totalTexto);
    return h('section', { class: 'case cs-calc' },
      h('h3', { text: 'Partilha entre colaterais' }),
      h('p', { class: 'cs-lead', text: 'Simule a 4ª classe quando não houver descendentes, ascendentes, cônjuge ou companheiro com direito sucessório. O cadastro de ramos trata a representação por pré-morte.' }),
      aviso, acao,
      h('details', { class: 'cs-lead' },
        h('summary', { text: 'Como comparar cenários sem perder a referência' }),
        h('p', { text: 'O laboratório e a central compartilham o cadastro até recarregar a página. A edição limpa o resultado e preserva a vocação. Os exemplos substituem os parentes.' }),
        h('p', { text: 'Na família de Ana, Bruno faleceu antes e deixou Lia e Rui. Remova Ana para simular a pré-morte dela sem filhos. Depois remova o ramo de Bruno e, por fim, apague o nome da tia. Recalcule a cada passo e observe quem passa a herdar.' })),
      exemplos, form);
  };

  UI.defComponent('colaterais', {
    meta: { nome: 'Simulador de colaterais', funcao: 'Apura a preferência entre parentes colaterais, a representação e a quota individual.', config: [], mecanismo: 'calculadora de partilha na 4ª classe' },
    render: function (ctx) { ctx.host.appendChild(UI.consultaColaterais()); }
  });

  /* =================================================================
     Calculadora de prazos sucessórios
     ================================================================= */
  var CAMPOS = [
    ['obito', 'Abertura da sucessão (óbito)'], ['aberturaTestamento', 'Abertura do testamento'], ['registroTestamento', 'Registro do testamento'],
    ['cienciaVicio', 'Ciência do vício da disposição testamentária'], ['cessao', 'Cessão de quota hereditária a estranho'], ['cienciaRenuncia', 'Ciência da renúncia pelo credor do herdeiro'],
    ['registroDoacao', 'Registro da doação questionada'], ['encerramentoInventario', 'Encerramento do inventário'], ['partilhaAmigavel', 'Ato da partilha amigável'],
    ['cessacaoCoacao', 'Cessação da coação'], ['cessacaoIncapacidade', 'Cessação da incapacidade'], ['transitoPartilha', 'Trânsito em julgado da sentença de partilha'],
    ['primeiroEdital', 'Primeira publicação do edital (herança jacente)'], ['intimacaoReserva', 'Intimação da decisão que remeteu às vias ordinárias']
  ];
  var NATUREZA = { prescricao: 'Prescrição', decadencia: 'Decadência', processual: 'Prazo processual', marco: 'Marco temporal' };
  UI.consultaPrazos = function () {
    var form = h('form', { class: 'consulta-suc', novalidate: true }), resultado = h('section', { class: 'cs-res', 'aria-live': 'polite' }), inputs = {};
    function limpar() { UI.clear(resultado); }
    var datas = h('fieldset', {}, h('legend', { text: 'Datas do caso' }), h('p', { class: 'cs-info', text: 'Preencha as que existirem. Cada prazo usa a sua data de partida; os demais aparecem como sem dados.' }));
    CAMPOS.forEach(function (c) { inputs[c[0]] = h('input', { type: 'date', min: U.MIN_DATE, max: U.MAX_DATE }); datas.appendChild(campo(c[1], inputs[c[0]])); });
    var ref = h('input', { type: 'date', min: U.MIN_DATE, max: U.MAX_DATE, value: hojeLocal() });
    var nasc = h('input', { type: 'date', min: U.MIN_DATE, max: U.MAX_DATE }), rjet = h('input', { type: 'checkbox', checked: true });
    form.append(
      h('div', { class: 'cs-col' }, datas),
      h('div', { class: 'cs-col' }, h('fieldset', {}, h('legend', { text: 'Contagem' }), campo('Data de referência (hoje, por padrão)', ref),
        campo('Nascimento do titular, se era menor de 16 anos', nasc, 'Contra o absolutamente incapaz não corre prescrição nem decadência.'),
        campo('Aplicar o regime emergencial da pandemia (Lei 14.010/2020)', rjet))),
      h('div', { class: 'cs-acoes' }, h('button', { type: 'submit', class: 'btn primary', text: 'Calcular os prazos' })), resultado);
    form.addEventListener('input', limpar); form.addEventListener('change', limpar);
    form.onsubmit = function (ev) {
      ev.preventDefault(); limpar();
      var d = {}; Object.keys(inputs).forEach(function (k) { if (inputs[k].value) d[k] = inputs[k].value; });
      var r;
      try {
        if (!Object.keys(d).length) throw new Error('Informe ao menos uma data, começando pela abertura da sucessão.');
        r = S.prazos({ datas: d, referencia: ref.value, nascimentoTitular: nasc.value || null, rjet: rjet.checked });
      } catch (e) { resultado.appendChild(h('p', { class: 'cs-erro', role: 'alert', text: e.message })); return; }
      mostrarPrazos(r, resultado);
    };
    return h('section', { class: 'case cs-calc' }, h('h3', { text: 'Calcular prazos sucessórios' }),
      h('p', { class: 'cs-lead', text: 'Termo inicial, vencimento e situação de cada prazo do inventário, da aceitação, da exclusão, do testamento, da partilha e das ações do herdeiro.' }), form);
  };

  function estadoTexto(p) {
    if (p.estado === 'nao-iniciado') return 'Ainda não iniciado';
    if (p.estado === 'em-curso') return 'Em curso · faltam ' + p.restante + (p.restante === 1 ? ' dia' : ' dias');
    if (p.estado === 'vence-hoje') return 'Vence na data de referência';
    if (p.estado === 'encerrado') return 'Encerrado há ' + (-p.restante) + (p.restante === -1 ? ' dia' : ' dias');
    if (p.estado === 'futuro') return 'Ainda não atingido · faltam ' + p.restante + ' dias';
    return 'Já atingido';
  }
  function mostrarPrazos(r, host) {
    var grupos = [], porGrupo = {}, faltam = [];
    r.prazos.forEach(function (p) {
      if (p.falta) { faltam.push(p); return; }
      if (!porGrupo[p.cat.grupo]) { porGrupo[p.cat.grupo] = []; grupos.push(p.cat.grupo); }
      porGrupo[p.cat.grupo].push(p);
    });
    host.appendChild(h('h4', { text: 'Resultado' }));
    if (!grupos.length) host.appendChild(h('p', { text: 'Nenhum prazo pôde ser calculado com as datas informadas.' }));
    grupos.forEach(function (g) {
      host.appendChild(h('div', { class: 'cs-grupo' }, h('h5', { text: g }), porGrupo[g].map(function (p) {
        var kind = p.cat.kind || 'lei';
        return h('article', { class: 'cs-prazo st-' + p.estado },
          h('div', { class: 'cs-prazo-top' }, h('strong', { text: p.cat.nome }), h('span', { class: 'cs-estado', text: estadoTexto(p) })),
          h('p', { class: 'cs-datas' }, NATUREZA[p.cat.natureza] + (p.fim ? ' · ' + p.rotulo + ' · de ' + U.fmtDate(p.inicio) + ' a ' : ' · Fato inicial em '), h('strong', { text: U.fmtDate(p.fim || p.inicio) })),
          p.notas.length ? h('ul', { class: 'cs-notas' }, p.notas.map(function (n) { return h('li', { text: n }); })) : null,
          UI.fundamentoSuc({ etapa: p.cat.nome, kind: kind, normas: p.cat.normas, texto: p.cat.texto }));
      })));
    });
    if (faltam.length) {
      var nomes = {}; CAMPOS.forEach(function (c) { nomes[c[0]] = c[1]; });
      host.appendChild(h('details', { class: 'cs-faltam' }, h('summary', { text: faltam.length + ' prazos sem a data necessária' }),
        h('ul', {}, faltam.map(function (p) { return h('li', { text: p.cat.nome + ' — informe: ' + nomes[p.falta].toLowerCase() }); }))));
    }
    host.appendChild(fundamentos(r.fund));
  }
})(window);
