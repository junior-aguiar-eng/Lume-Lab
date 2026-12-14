/* LUME Lab — domínio das linhas do tempo normativas (L1).
   Cada pergunta declara o marco que lê a data (lista fechada) e faixas sucessivas com fontes de js/data/normas.js.
   Este arquivo valida o contrato e resolve, para as datas do caso, a faixa aplicável. Não contém regra jurídica.
   Não confundir com js/ui/timeline.js, que desenha os prazos de um caso. */
(function (G) {
  'use strict';
  var L = G.LUME = G.LUME || {};
  var LN = L.linhas = L.linhas || {};
  LN.dados = LN.dados || [];

  var MARCOS = {
    fato: 'Data do fato',
    celebracao: 'Celebração do casamento',
    abertura: 'Abertura da sucessão',
    ato: 'Prática do ato ou publicação da decisão',
    julgamento: 'Data do julgamento'
  };
  /* Marcos admitidos só como segundo marco de modulação. */
  var MARCOS_MOD = { partilha: 'Partilha definitiva (trânsito da sentença ou lavratura da escritura)' };
  var ESTADOS = { lei: 'Texto legal', adm: 'Norma administrativa', juris: 'Jurisprudência firmada', sup: 'Orientação depois superada', controv: 'Divergência sem posição dominante', fora: 'Fora do recorte' };
  var CONF = { pendente: 0, conferida: 1, validada: 2 };
  LN.MARCOS = MARCOS; LN.MARCOS_MOD = MARCOS_MOD; LN.ESTADOS = ESTADOS;

  var ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
  function iso(s) {
    var m = ISO.exec(s || ''); if (!m) return false;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
  }
  function dia(s) { var m = ISO.exec(s); return Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5); }
  function seguinte(s) { var d = new Date((dia(s) + 1) * 864e5); return d.toISOString().slice(0, 10); }
  LN.iso = iso; LN.seguinte = seguinte;
  LN.hoje = function (agora) { var d = agora || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };

  /* Contrato. ctx: { normas, divergencias (ids de divergências do módulo), modulos (ids registrados) }. Devolve lista de erros. */
  LN.validar = function (lin, ctx) {
    var e = [], p = 'Linha ' + (lin && lin.id) + ': ';
    ctx = ctx || {};
    var N = ctx.normas || {};
    function normas(lista, onde) {
      if (!Array.isArray(lista) || !lista.length) { e.push(p + onde + ' sem fonte'); return; }
      lista.forEach(function (id) { if (!N[id]) e.push(p + onde + ' cita norma inexistente ' + id); });
    }
    if (!lin || !lin.id) return ['Linha sem id'];
    if (!lin.pergunta) e.push(p + 'sem pergunta');
    if (ctx.modulos && ctx.modulos.indexOf(lin.modulo) < 0) e.push(p + 'módulo inexistente ' + lin.modulo);
    if (!MARCOS[lin.marco]) e.push(p + 'marco fora da lista fechada: ' + lin.marco);
    (lin.contraste || []).forEach(function (id) { if (!ctx.divergencias || ctx.divergencias.indexOf(id) < 0) e.push(p + 'divergência de contraste inexistente ' + id); });
    if (lin.tipo === 'intervalo') return e.concat(validarIntervalo(lin, p, normas));
    var fx = lin.faixas || [];
    if (!fx.length) e.push(p + 'sem faixas');
    fx.forEach(function (f, i) {
      var q = 'faixa ' + (i + 1);
      if (!ESTADOS[f.k]) e.push(p + q + ' com estado desconhecido ' + f.k);
      if (!f.rot) e.push(p + q + ' sem rótulo');
      if (!iso(f.de)) { e.push(p + q + ' com início inválido ' + f.de); return; }
      if (f.ate !== null && !iso(f.ate)) { e.push(p + q + ' com fim inválido ' + f.ate); return; }
      if (f.ate !== null && f.ate < f.de) e.push(p + q + ' termina antes de começar');
      if (f.ate === null && i < fx.length - 1) e.push(p + q + ' aberta antes da última faixa');
      if (i > 0 && fx[i - 1].ate && iso(fx[i - 1].ate) && seguinte(fx[i - 1].ate) !== f.de) e.push(p + q + ' não é contígua à anterior (lacuna ou sobreposição)');
      if (f.k !== 'fora') normas(f.normas, q);
      if (f.mod) {
        var m = f.mod, mq = q + ', modulação';
        if (!MARCOS_MOD[m.marco] && !MARCOS[m.marco]) e.push(p + mq + ' com marco desconhecido ' + m.marco);
        if (m.marco === lin.marco) e.push(p + mq + ' repete o marco principal');
        if (!iso(m.ate)) e.push(p + mq + ' sem data de corte válida');
        if (!ESTADOS[m.k] || m.k === 'fora') e.push(p + mq + ' com estado inválido ' + m.k);
        if (!m.rot) e.push(p + mq + ' sem rótulo');
        normas(m.normas, mq);
      }
    });
    if (fx.length && fx[fx.length - 1].ate !== null) e.push(p + 'última faixa deve ficar aberta (ate: null): a data de hoje vem do aplicativo');
    return e;
  };

  /* Linha de intervalo (Q-2 do levantamento): um período que suspende ou impede a contagem, sobreposto ao curso do prazo.
     marco: início do prazo; fim: marco que encerra a contagem observada (ajuizamento, por exemplo). */
  function validarIntervalo(lin, p, normas) {
    var e = [], iv = lin.intervalo || {};
    if (!MARCOS[lin.fim]) e.push(p + 'marco final fora da lista fechada: ' + lin.fim);
    if (lin.fim === lin.marco) e.push(p + 'marco final repete o inicial');
    if (!iso(iv.de) || !iso(iv.ate)) e.push(p + 'intervalo com datas inválidas');
    else if (iv.ate < iv.de) e.push(p + 'intervalo termina antes de começar');
    if (!iv.rot) e.push(p + 'intervalo sem rótulo');
    if (lin.faixas) e.push(p + 'linha de intervalo não tem faixas sucessivas');
    if (!L.rjet || !L.rjet.aplicar) e.push(p + 'cálculo do intervalo indisponível (js/domain/calc.js)');
    normas(iv.normas, 'intervalo');
    return e;
  }
  /* Dias do intervalo dentro do curso [inicio, fim]. Reaproveita o cálculo do RJET usado pelo laboratório (js/domain/calc.js),
     que conta o dia inicial quando o prazo já corria e o exclui quando o prazo nasce dentro do período. */
  function diasNoIntervalo(lin, inicio, fim) {
    var iv = lin.intervalo;
    if (L.rjet && iv.de === L.rjet.inicio && iv.ate === L.rjet.fim) return L.rjet.aplicar(inicio, '2190-01-01', fim).dias;
    throw new Error('Linha ' + lin.id + ': intervalo sem cálculo de dias cadastrado');
  }
  function resolverIntervalo(lin, datas, out) {
    var iv = lin.intervalo, ini = datas[lin.marco], fim = datas[lin.fim];
    out.data = ini || null; out.fimData = fim || null; out.normas = iv.normas;
    function br(s) { return s.split('-').reverse().join('/'); }
    if (!ini || !iso(ini) || !fim || !iso(fim)) { out.k = 'sem-data'; out.avisos.push('Informe as duas datas: ' + MARCOS[lin.marco].toLowerCase() + ' e ' + MARCOS[lin.fim].toLowerCase() + '.'); return out; }
    if (fim < ini) { out.k = 'sem-data'; out.avisos.push('A data final não pode ser anterior à inicial.'); return out; }
    if (ini > iv.ate) { out.k = 'lei'; out.rot = 'Não: o prazo começou depois de ' + br(iv.ate); out.dias = 0; return out; }
    if (fim < iv.de) { out.k = 'lei'; out.rot = 'Não: a contagem terminou antes de ' + br(iv.de); out.dias = 0; return out; }
    out.k = 'lei'; out.dias = diasNoIntervalo(lin, ini, fim);
    out.rot = (ini >= iv.de ? 'Sim: prazo impedido até ' + br(fim < iv.ate ? fim : iv.ate) : 'Sim: prazo suspenso de ' + br(iv.de) + ' a ' + br(fim < iv.ate ? fim : iv.ate)) + ' (' + out.dias + (out.dias === 1 ? ' dia' : ' dias') + ' acrescidos ao termo final)';
    if (ini < iv.de) out.avisos.push('Vale se o prazo ainda corria em ' + br(iv.de) + ', isto é, se não se consumou antes.');
    return out;
  }

  /* Estado de conferência herdado: o mais fraco entre as normas citadas. A linha não declara conferência própria. */
  LN.conferencia = function (ids, N) {
    var pior = 'validada';
    (ids || []).forEach(function (id) { var st = (N[id] && N[id].st) || 'pendente'; if (CONF[st] < CONF[pior]) pior = st; });
    return pior;
  };

  /* Faixa que contém a data, ou null (antes do recorte). */
  LN.faixa = function (lin, data) {
    var fx = lin.faixas;
    for (var i = 0; i < fx.length; i++) if (data >= fx[i].de && (fx[i].ate === null || data <= fx[i].ate)) return fx[i];
    return null;
  };

  /* Resolve a pergunta para as datas do caso. datas: { marco: 'AAAA-MM-DD' }. */
  LN.resolver = function (lin, datas, hoje) {
    var data = datas && datas[lin.marco], out = { linha: lin, marco: lin.marco, data: data || null, faixa: null, k: 'fora', modulada: false, avisos: [] };
    if (lin.tipo === 'intervalo') return resolverIntervalo(lin, datas || {}, out);
    if (!data) { out.k = 'sem-data'; out.avisos.push('Informe a data: ' + MARCOS[lin.marco].toLowerCase() + '.'); return out; }
    if (!iso(data)) { out.k = 'sem-data'; out.avisos.push('Data inválida.'); return out; }
    var f = LN.faixa(lin, data);
    if (!f) { out.avisos.push('Data anterior ao recorte desta linha (' + lin.faixas[0].de.split('-').reverse().join('/') + '). Isso não significa ausência de regra.'); return out; }
    out.faixa = f; out.k = f.k; out.rot = f.rot; out.normas = f.normas;
    if (hoje && data > hoje) out.avisos.push('Data futura: vale a regra vigente hoje, sem prever mudanças.');
    if (f.mod) {
      var d2 = datas[f.mod.marco], nome = (MARCOS_MOD[f.mod.marco] || MARCOS[f.mod.marco]).toLowerCase();
      if (!d2) out.avisos.push('Sem a data do segundo marco (' + nome + '), a modulação não incide.');
      else if (!iso(d2)) out.avisos.push('Data do segundo marco inválida.');
      else if (d2 < data) out.avisos.push('A ' + nome + ' não pode ser anterior a ' + MARCOS[lin.marco].toLowerCase() + '.');
      else if (d2 <= f.mod.ate) { out.modulada = true; out.k = f.mod.k; out.rot = f.mod.rot; out.normas = f.mod.normas; }
    }
    return out;
  };

  LN.porModulo = function (id) { return LN.dados.filter(function (l) { return l.modulo === id; }); };
  /* Marcos usados pelas linhas de um módulo, na ordem da lista fechada e depois os de modulação. */
  LN.marcosDe = function (lins) {
    var usados = {};
    lins.forEach(function (l) { usados[l.marco] = 1; if (l.fim) usados[l.fim] = 1; (l.faixas || []).forEach(function (f) { if (f.mod) usados[f.mod.marco] = 1; }); });
    return Object.keys(MARCOS).concat(Object.keys(MARCOS_MOD)).filter(function (k) { return usados[k]; });
  };
})(typeof window !== 'undefined' ? window : globalThis);
