/* LUME Lab — UI/linha normativa (L1): para cada pergunta do laboratório, a regra que valia na data que importa para ela.
   Lê js/data/linhas.js pelo domínio js/domain/linhas.js. Distinto de js/ui/timeline.js (prazos do caso).
   As datas digitadas ficam só na tela: nada é guardado nem enviado. */
(function (G) {
  'use strict';
  var L = G.LUME, UI = L.ui, h = UI.h, svg = UI.svg, clear = UI.clear, LN = L.linhas;

  var PADRAO = { fato: '2019-03-10', celebracao: '2008-06-14', abertura: '2016-03-02', ato: null, julgamento: null, partilha: '' };
  var DICA = {
    celebracao: 'Regime de bens e idade',
    abertura: 'Lei que rege a sucessão',
    julgamento: 'Orientação dos tribunais',
    partilha: 'Deixe em branco se não houve',
    fato: 'Termo inicial do prazo ou data do fato',
    ato: 'Data em que o ato foi praticado'
  };
  var PAD = 14, BAR_Y = 22, BAR_H = 22;

  function br(s) { return s ? s.split('-').reverse().join('/') : '—'; }
  function ano(s) { return +s.slice(0, 4); }
  function dn(s) { var p = s.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5; }
  function estadoTag(k) {
    var nome = LN.ESTADOS[k] || (k === 'sem-data' ? 'Sem data' : k);
    return h('span', { class: 'tag ln-k ln-' + k, text: nome });
  }
  function periodo(f) { return br(f.de) + ' a ' + (f.ate ? br(f.ate) : 'hoje'); }

  UI.defComponent('linha-normativa', {
    meta: { nome: 'Linha do tempo normativa', funcao: 'Mostra, para cada pergunta do laboratório, a regra que valia na data que importa para ela (celebração, abertura, julgamento) e a modulação, quando houver.', config: ['dados em js/data/linhas.js, filtrados pelo módulo'], mecanismo: 'linha do tempo normativa' },
    render: function (ctx) {
      var W = 980, host = ctx.host, ROT = (ctx.cfg && ctx.cfg.marcos) || {}, lins = LN.porModulo(ctx.mod.id), hoje = LN.hoje(), marcos = LN.marcosDe(lins), datas = {}, abertos = {};
      if (!lins.length) { host.appendChild(h('p', { class: 'muted', text: 'Este laboratório ainda não tem linha do tempo normativa.' })); return; }
      function restaurar() { marcos.forEach(function (m) { datas[m] = PADRAO[m] === null ? hoje : (PADRAO[m] || ''); }); }
      restaurar();

      host.appendChild(h('p', { class: 'ln-aviso' },
        h('strong', { text: 'Em curadoria. ' }),
        'Marcos, superações e modulações aguardam revisão humana. Cada fonte mantém o estado de conferência registrado na base normativa.'));

      var inputs = {};
      var form = h('fieldset', { class: 'ln-datas' }, h('legend', { text: 'Datas do caso' }),
        h('div', { class: 'ln-campos' }, marcos.map(function (m) {
          var nome = ROT[m] || (m === 'partilha' ? 'Partilha definitiva' : LN.MARCOS[m]), id = 'ln-' + ctx.mod.id.replace('.', '-') + '-' + m;
          inputs[m] = h('input', { type: 'date', id: id, min: '1900-01-01', max: '2199-12-31', value: datas[m], 'aria-describedby': id + '-d', on: { change: function (e) { datas[m] = e.target.value; desenhar(); } } });
          return h('div', { class: 'ln-campo' }, h('label', { for: id, text: nome }), inputs[m], h('small', { id: id + '-d', text: DICA[m] || '' }));
        })),
        h('div', { class: 'acoes-estudo' },
          inputs.julgamento ? h('button', { type: 'button', class: 'btn ghost', text: 'Julgamento hoje', on: { click: function () { datas.julgamento = hoje; inputs.julgamento.value = hoje; desenhar(); } } }) : null,
          h('button', { type: 'button', class: 'btn ghost', text: 'Restaurar datas', on: { click: function () { restaurar(); marcos.forEach(function (m) { inputs[m].value = datas[m]; }); desenhar(); } } })));
      host.appendChild(form);

      host.appendChild(h('ul', { class: 'ln-legenda', 'aria-label': 'Legenda das faixas' }, ['lei', 'adm', 'juris', 'sup', 'controv', 'fora'].filter(function (k) { return k === 'fora' || lins.some(function (l) { return (l.faixas || []).some(function (f) { return f.k === k || (f.mod && f.mod.k === k); }); }); }).map(function (k) {
        return h('li', {}, h('i', { class: 'ln-sw ln-' + k, 'aria-hidden': 'true' }), LN.ESTADOS[k]);
      }).concat(lins.some(function (l) { return l.tipo === 'intervalo'; }) ? [h('li', {}, h('i', { class: 'ln-sw ln-iv', 'aria-hidden': 'true' }), 'Período de suspensão'), h('li', {}, h('i', { class: 'ln-sw ln-curso', 'aria-hidden': 'true' }), 'Curso do prazo')] : [])));

      var lista = h('div', { class: 'ln-lista' });
      host.appendChild(lista);

      function eixo() {
        var ds = ['1990-01-01'], fim = hoje;
        marcos.forEach(function (m) { if (LN.iso(datas[m])) { if (datas[m] < ds[0]) ds[0] = datas[m]; if (datas[m] > fim) fim = datas[m]; } });
        var d0 = Math.min(dn('1990-01-01'), dn(ds[0]) - 365), d1 = dn(fim) + 365;
        return { d0: d0, d1: d1, x: function (s) { return PAD + (Math.max(d0, Math.min(d1, dn(s))) - d0) / (d1 - d0) * (W - 2 * PAD); } };
      }

      /* Linha de intervalo: o período de suspensão aparece sobreposto ao curso do prazo, e não como faixa sucessiva. */
      function barraIntervalo(lin, res, ax, s) {
        var iv = lin.intervalo;
        s.appendChild(svg('rect', { class: 'ln-seg ln-fora', x: PAD, y: BAR_Y, width: W - 2 * PAD, height: BAR_H, rx: 3 }));
        if (res.data && LN.iso(res.data) && res.fimData && LN.iso(res.fimData) && res.fimData >= res.data) {
          var a = ax.x(res.data), b = Math.max(ax.x(res.fimData), a + 2);
          s.appendChild(svg('rect', { class: 'ln-curso', x: a, y: BAR_Y + 6, width: b - a, height: BAR_H - 12, rx: 2 }));
        }
        var ia = ax.x(iv.de), ib = Math.max(ax.x(LN.seguinte(iv.ate)), ia + 3);
        s.appendChild(svg('rect', { class: 'ln-iv', x: ia, y: BAR_Y - 3, width: ib - ia, height: BAR_H + 6, rx: 2 }, svg('title', { text: br(iv.de) + ' a ' + br(iv.ate) + ': ' + iv.rot })));
      }

      function barra(lin, res, ax) {
        var seg = res.faixa && res.faixa.mod && LN.iso(datas[res.faixa.mod.marco]) ? datas[res.faixa.mod.marco] : null, H = seg || lin.tipo === 'intervalo' ? 88 : 70;
        var s = svg('svg', { class: 'ln-svg', viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', focusable: 'false' });
        if (lin.tipo === 'intervalo') barraIntervalo(lin, res, ax, s);
        var x0 = lin.faixas ? ax.x(lin.faixas[0].de) : PAD;
        if (x0 > PAD) s.appendChild(svg('rect', { class: 'ln-seg ln-fora', x: PAD, y: BAR_Y, width: x0 - PAD, height: BAR_H, rx: 3 }));
        (lin.faixas || []).forEach(function (f, i) {
          var a = ax.x(f.de), b = ax.x(f.ate ? LN.seguinte(f.ate) : hoje);
          if (b - a < 0.5) return;
          var g = svg('g', { class: 'ln-seg-g' + (res.faixa === f ? ' atual' : ''), on: { click: function () { abrir(lin.id, i); } } });
          g.appendChild(svg('rect', { class: 'ln-seg ln-' + f.k, x: a, y: BAR_Y, width: b - a, height: BAR_H, rx: 3 }));
          g.appendChild(svg('title', { text: periodo(f) + ': ' + f.rot }));
          s.appendChild(g);
        });
        var y0 = new Date(ax.d0 * 864e5).getUTCFullYear(), y1 = new Date(ax.d1 * 864e5).getUTCFullYear(), passo = (y1 - y0) * 34 > W ? 10 : 5;
        for (var y = Math.ceil(y0 / passo) * passo; y <= y1; y += passo) {
          var xt = ax.x(y + '-01-01');
          s.appendChild(svg('line', { class: 'ln-tick', x1: xt, x2: xt, y1: BAR_Y + BAR_H, y2: BAR_Y + BAR_H + 5 }));
          s.appendChild(svg('text', { class: 'ln-ticktxt', x: xt, y: H - 6, 'text-anchor': 'middle', text: String(y) }));
        }
        /* O segundo marco escreve a data abaixo da barra, para não colidir com o principal. */
        function marca(data, cls, rot, baixo) {
          var xm = ax.x(data);
          s.appendChild(svg('line', { class: 'ln-marca ' + cls, x1: xm, x2: xm, y1: BAR_Y - 6, y2: BAR_Y + BAR_H + (baixo ? 12 : 6) }));
          s.appendChild(svg('text', { class: 'ln-marcatxt ' + cls, x: xm, y: baixo ? BAR_Y + BAR_H + 24 : BAR_Y - 9, 'text-anchor': xm > W - 60 ? 'end' : xm < 60 ? 'start' : 'middle', text: rot }));
        }
        if (res.data && LN.iso(res.data)) marca(res.data, 'principal', br(res.data));
        if (seg) marca(seg, 'segundo', 'partilha ' + br(seg), true);
        if (lin.tipo === 'intervalo' && res.fimData && LN.iso(res.fimData)) marca(res.fimData, 'segundo', (ROT[lin.fim] || LN.MARCOS[lin.fim]).toLowerCase() + ' ' + br(res.fimData), true);
        return s;
      }

      function abrir(id, i) { abertos[id] = i; desenhar(); var el = lista.querySelector('[data-faixa="' + id + '-' + i + '"]'); if (el) el.focus(); }

      /* A largura do desenho acompanha a do painel, para o texto do eixo manter o tamanho real no celular. */
      function desenhar() {
        W = Math.max(280, Math.min(980, (lista.clientWidth || 1012) - 34));
        var ax = eixo();
        clear(lista);
        lins.forEach(function (lin) {
          var res = LN.resolver(lin, datas, hoje), nomeMarco = ROT[lin.marco] || LN.MARCOS[lin.marco];
          var conf = res.normas ? LN.conferencia(res.normas, L.normas) : null;
          var resposta = res.k === 'sem-data' || (res.k === 'fora' && !res.rot)
            ? h('p', { class: 'ln-resp' }, estadoTag(res.k), res.k === 'fora' ? 'Antes do recorte desta linha' : 'Sem data para ler')
            : h('div', { class: 'ln-resp' },
                h('p', { class: 'ln-rot' }, estadoTag(res.k), res.rot, res.modulada ? h('span', { class: 'tag ln-mod', text: 'modulação' }) : null),
                h('p', { class: 'ln-fontes' }, UI.basisChips(res.normas), ' ', UI.statusTag(conf)));
          var det = lin.tipo === 'intervalo' ? h('details', { class: 'ln-faixas' }, h('summary', { text: 'Período da linha' }),
            h('ol', {}, h('li', {}, h('span', { class: 'ln-per', text: br(lin.intervalo.de) + ' a ' + br(lin.intervalo.ate) }), h('span', { class: 'ln-frot', text: lin.intervalo.rot }), h('span', { class: 'ln-fb' }, UI.basisChips(lin.intervalo.normas))))) : h('details', { class: 'ln-faixas', open: abertos[lin.id] !== undefined },
            h('summary', { text: 'Faixas da linha (' + lin.faixas.length + ')' }),
            h('ol', {}, lin.faixas.map(function (f, i) {
              return h('li', { class: (res.faixa === f ? 'atual ' : '') + (abertos[lin.id] === i ? 'sel' : ''), tabindex: '-1', 'data-faixa': lin.id + '-' + i },
                h('span', { class: 'ln-per', text: periodo(f) }), estadoTag(f.k), h('span', { class: 'ln-frot', text: f.rot }),
                res.faixa === f ? h('span', { class: 'sr', text: ' (faixa da data informada)' }) : null,
                h('span', { class: 'ln-fb' }, UI.basisChips(f.normas)),
                f.mod ? h('p', { class: 'ln-fmod' }, h('strong', { text: 'Modulação: ' }), 'se a ' + LN.MARCOS_MOD[f.mod.marco].toLowerCase() + ' ocorreu até ' + br(f.mod.ate) + ', ' + f.mod.rot.replace(/^[^:]*:\s*/, '') + '. ', UI.basisChips(f.mod.normas)) : null);
            })));
          det.addEventListener('toggle', function () { if (!det.open) delete abertos[lin.id]; });
          lista.appendChild(h('article', { class: 'ln-q', 'aria-labelledby': 'lnq-' + lin.id },
            h('header', { class: 'ln-qh' },
              h('h3', { id: 'lnq-' + lin.id, text: lin.pergunta }),
              lin.tipo === 'intervalo'
                ? h('span', { class: 'ln-le' }, 'Lê as datas: ', h('strong', { text: nomeMarco.toLowerCase() }), ' e ', h('strong', { text: (ROT[lin.fim] || LN.MARCOS[lin.fim]).toLowerCase() }))
                : h('span', { class: 'ln-le' }, 'Lê a data: ', h('strong', { text: nomeMarco.toLowerCase() }), res.data && LN.iso(res.data) ? ' (' + br(res.data) + ')' : '')),
            h('div', { class: 'ln-wrap' }, barra(lin, res, ax)),
            resposta,
            res.avisos.length ? h('ul', { class: 'ln-avisos' }, res.avisos.map(function (a) { return h('li', { text: a }); })) : null,
            h('p', { class: 'ln-porque' }, h('strong', { text: 'Por que esta data. ' }), lin.porque),
            (lin.contraste || []).length ? h('p', { class: 'ln-ct muted', text: 'Divergência entre lei e aplicação registrada no laboratório para esta pergunta.' }) : null,
            det));
        });
      }
      desenhar();
      var largura = lista.clientWidth, t = null;
      function redimensionar() { clearTimeout(t); t = setTimeout(function () { if (lista.clientWidth !== largura) { largura = lista.clientWidth; desenhar(); } }, 120); }
      G.addEventListener('resize', redimensionar);
      if (ctx.onDispose) ctx.onDispose(function () { G.removeEventListener('resize', redimensionar); clearTimeout(t); });
    }
  });
})(window);
