/* LUME Lab — UI/recordação ativa e microcasos. */
(function (G) {
  'use strict';
  var L = G.LUME, U = L.util, UI = L.ui, h = UI.h, clear = UI.clear;

  function renderRound(ctx, index, host, rounds) {
    clear(host);
    var round = rounds[index], env = ctx.store.run(round.state).env;
    var title = h('h3', { tabindex: '-1', text: 'Caso ' + (index + 1) + ' de ' + rounds.length + ' · ' + round.title });
    host.appendChild(title);
    host.appendChild(h('p', { class: 'case-text', text: U.tpl(round.facts, env) }));
    var outcome = { id: 'desfecho', label: round.outcome.label, truth: L.dsl.ev(round.outcome.correct, env), options: round.outcome.options };
    var reason = { id: 'fundamento', label: round.question, truth: L.dsl.ev(round.correct, env), options: round.options };
    var questions = [outcome, reason], list = h('div', { class: 'recalls' });
    var submit = h('button', { class: 'btn', type: 'button', disabled: true, text: 'Conferir respostas' });
    questions.forEach(function (q) {
      q.card = h('fieldset', { class: 'rq' }, h('legend', { text: q.label }));
      q.options.forEach(function (opt, i) {
        var input = h('input', { type: 'radio', name: round.id + '-' + q.id, value: opt.v,
          on: { change: function () { q.answer = opt; submit.disabled = !outcome.answer || !reason.answer; } } });
        q.card.appendChild(h('label', { class: 'opt' }, input, h('span', { text: (q === reason ? String.fromCharCode(65 + i) + ') ' : '') + U.tpl(opt.l, env) })));
      });
      list.appendChild(q.card);
    });
    host.appendChild(list);
    var ids = questions.map(function (q) { return ctx.mod.id + ':' + round.id + ':' + q.id; });
    var excluir = UI.excluir('Excluir respostas deste caso',
      'Apaga as respostas e os acertos acumulados apenas deste caso prático. Você poderá respondê-lo de novo.',
      function () { ctx.store.clearProgress(ids); renderRound(ctx, index, host, rounds).focus(); });
    var acoes = h('div', { class: 'acoes-estudo' }, submit);
    if (ids.some(function (id) { return ctx.store.progress[id]; })) acoes.appendChild(excluir);
    host.appendChild(acoes);
    submit.onclick = function () {
      submit.disabled = true;
      var feedback = h('section', { class: 'case', tabindex: '-1', 'aria-label': 'Correção do caso' });
      questions.forEach(function (q) {
        var right = q.answer.v === q.truth;
        q.card.disabled = true;
        q.card.classList.add(right ? 'right' : 'wrong');
        ctx.store.track(ctx.mod.id + ':' + round.id + ':' + q.id, right);
        var label = q === outcome ? 'Desfecho' : 'Fundamento';
        var correct = q.options.find(function (opt) { return opt.v === q.truth; });
        feedback.appendChild(h('p', {}, h('strong', { text: label + (right ? ' correto. ' : ' incorreto. ') }),
          U.tpl(correct.l, env)));
      });
      [['Questão jurídica', round.issue], ['Regra aplicável', round.rule], ['Aplicação aos fatos', round.explanation], ['Conclusão', round.conclusion]].forEach(function (section) {
        feedback.appendChild(h('h4', { text: section[0] }));
        feedback.appendChild(h('p', { text: U.tpl(section[1], env) }));
      });
      var alternatives = h('details', {}, h('summary', { text: 'Examinar as demais teses' }));
      reason.options.forEach(function (opt, i) {
        if (opt.v === reason.truth) return;
        var comment = h('p', {}, h('strong', { text: String.fromCharCode(65 + i) + ') ' }), opt.feedback);
        if (opt === reason.answer) feedback.appendChild(h('p', {}, h('strong', { text: 'Sobre sua escolha. ' }), opt.feedback));
        alternatives.appendChild(comment);
      });
      feedback.appendChild(alternatives);
      feedback.appendChild(h('div', {}, UI.basisChips(round.basis)));
      host.appendChild(feedback);
      host.appendChild(h('div', { class: 'acoes-estudo' }, h('button', { type: 'button', class: 'btn', text: index + 1 < rounds.length ? 'Próximo caso' : 'Praticar novamente',
        on: { click: function () { renderRound(ctx, (index + 1) % rounds.length, host, rounds).focus(); } } }), excluir));
      feedback.focus();
    };
    return title;
  }

  /* Perguntas de contraste: leitura 'lei' responde pela leitura literal; div mostra a pergunta só quando a divergência dispara. */
  function leiturasDe(store) {
    var lei = store.resultLei;
    return { apl: store.result, lei: lei, divs: lei && !lei.invalid ? lei.divs : [] };
  }
  function visivel(q, leituras) {
    if (q.div !== undefined && leituras.divs.indexOf(q.div) < 0) return false;
    var env = q.leitura === 'lei' ? leituras.lei.env : leituras.apl.env;
    return q.when === undefined || !!L.dsl.ev(q.when, env);
  }
  /* Um cenário serve ao sorteio se nele uma pergunta da leitura literal aparece, com o seu par, e responde diferente dele. */
  function contrastaEm(mod, leituras) {
    return (mod.recall || []).some(function (q) {
      if (q.leitura !== 'lei' || !visivel(q, leituras)) return false;
      var par = q.par && (mod.recall || []).filter(function (x) { return x.id === q.par; })[0];
      if (!par) return true;
      if (!visivel(par, leituras)) return false;
      return String(L.dsl.ev(q.correct, leituras.lei.env)) !== String(L.dsl.ev(par.correct, leituras.apl.env));
    });
  }
  var candidatos = {};
  function sortearContraste(mod, store, rnd) {
    if (!candidatos[mod.id]) {
      candidatos[mod.id] = L.enumerate(mod, 600).states.filter(function (st) {
        try {
          var a = L.engine.run(mod, st), b = L.engine.run(mod, st, { leitura: 'lei' });
          return !a.invalid && !b.invalid && contrastaEm(mod, { apl: a, lei: b, divs: b.divs });
        } catch (e) { return false; }
      });
    }
    var atual = JSON.stringify(store.state), lista = candidatos[mod.id].filter(function (st) { return JSON.stringify(st) !== atual; });
    return lista.length ? lista[Math.floor((rnd || Math.random)() * lista.length)] : null;
  }
  UI.sortearContraste = sortearContraste;

  UI.defComponent('recall', {
    meta: { nome: 'Recordação ativa', funcao: 'Pergunta sobre o cenário atual antes de o usuário ver o fundamento. A resposta é conferida pelo motor, e o acerto é registrado.', config: ['recall[{id,q,when,opts,correct,expl,b,leitura,div,par}]'], mecanismo: 'recordação ativa (responder antes de ver a base legal)' },
    render: function (ctx) {
      if (ctx.cfg.rounds) {
        var hostRound = h('div');
        ctx.host.appendChild(hostRound);
        renderRound(ctx, 0, hostRound, ctx.cfg.rounds);
        return;
      }
      var store = ctx.store, mod = ctx.mod, host = ctx.host, answers = {}, sig = null, list = h('div', { class: 'recalls' });
      var temContraste = (mod.recall || []).some(function (q) { return q.div !== undefined; });
      var aviso = h('p', { class: 'muted', role: 'status' });
      var botoes = h('div', { class: 'acoes-estudo' },
        h('button', { type: 'button', class: 'btn', on: { click: function () { aviso.textContent = ''; store.randomize(); } } }, 'Sortear novo cenário'));
      if (temContraste) botoes.appendChild(h('button', { type: 'button', class: 'btn', 'data-sorteio-contraste': '', on: { click: function () {
        var st = sortearContraste(mod, store);
        aviso.textContent = st ? '' : 'Não há outro cenário com divergência entre a lei e a jurisprudência nas perguntas deste laboratório.';
        if (st) store.replace(st);
      } } }, 'Sortear cenário com divergência'));
      host.appendChild(h('div', { class: 'actions' }, botoes,
        h('span', { class: 'muted', text: 'Responda antes de abrir o fundamento. Ao mudar o cenário, as perguntas voltam.' })));
      host.appendChild(aviso);
      host.appendChild(list);
      var prog = h('p', { class: 'muted recall-prog' }); host.appendChild(prog);
      function card(q, env, rotulo) {
        var truth = String(L.dsl.ev(q.correct, env)), ans = answers[q.id], name = 'q-' + q.id;
        var legend = h('legend', {}, rotulo ? h('span', { class: 'rq-lbl', text: rotulo }) : null, h('span', { text: U.tpl(q.q, env) }));
        var el = h('fieldset', { class: 'rq' + (ans !== undefined ? (ans === truth ? ' right' : ' wrong') : ''), 'data-q': q.id }, legend,
          q.opts.map(function (o) {
            var chosen = ans === o.v, isTruth = o.v === truth;
            return h('label', { class: 'opt' + (ans !== undefined ? (isTruth ? ' is-truth' : chosen ? ' is-wrong' : '') : '') }, h('input', { type: 'radio', name: name, value: o.v, checked: chosen, disabled: ans !== undefined, on: { change: function () { answers[q.id] = o.v; store.track(mod.id + ':' + q.id, o.v === truth); } } }), h('span', { text: o.l }));
          }));
        if (ans !== undefined) el.appendChild(h('div', { class: 'rq-fb', role: 'status' }, h('strong', { text: ans === truth ? 'Correto. ' : 'Não é essa. ' }), U.tpl(q.expl || '', env), h('div', {}, UI.basisChips(q.b))));
        if (store.progress[mod.id + ':' + q.id]) {
          el.appendChild(UI.excluir('Excluir histórico desta questão',
            'Apaga apenas as respostas e os acertos acumulados nesta questão. As outras questões ficam preservadas.', function () {
              delete answers[q.id];
              store.clearProgress([mod.id + ':' + q.id]);
              var alvo = list.querySelector('fieldset[data-q="' + q.id + '"] input');
              if (alvo) alvo.focus();
            }));
        }
        return el;
      }
      function update() {
        var env = store.result.env, s = UI.signature(store), leituras = leiturasDe(store);
        if (sig !== s) { answers = {}; sig = s; }
        var qs = (mod.recall || []).filter(function (q) { return visivel(q, leituras); });
        /* a pergunta literal com par só aparece ao lado dele */
        qs = qs.filter(function (q) { return !(q.leitura === 'lei' && q.par) || qs.some(function (x) { return x.id === q.par; }); });
        clear(list);
        if (!qs.length) list.appendChild(h('p', { class: 'muted', text: 'Nenhuma pergunta se aplica a este cenário. Mude as variáveis ou sorteie outro.' }));
        var pares = {};
        qs.forEach(function (q) { if (q.leitura === 'lei' && q.par && qs.some(function (x) { return x.id === q.par; })) (pares[q.par] = pares[q.par] || []).push(q); });
        qs.forEach(function (q) {
          if (q.leitura === 'lei' && pares[q.par] && pares[q.par].indexOf(q) >= 0) return; /* entra no par, antes da pergunta da aplicação */
          if (pares[q.id]) {
            var grupo = h('div', { class: 'rq-par' }), todas = pares[q.id].concat([q]);
            pares[q.id].forEach(function (lit) { grupo.appendChild(card(lit, leituras.lei.env, 'O que a lei diz?')); });
            grupo.appendChild(card(q, env, 'Qual o entendimento jurisprudencial?'));
            if (todas.every(function (x) { return answers[x.id] !== undefined; })) {
              var vistos = {};
              pares[q.id].forEach(function (lit) {
                var d = (mod.divergencias || []).filter(function (x) { return x.id === lit.div; })[0];
                if (!d || vistos[d.id]) return; vistos[d.id] = 1;
                grupo.appendChild(h('p', { class: 'ct-why rq-why' }, h('span', { text: d.porque + ' ' }), UI.statusTag(d.st)));
              });
            }
            list.appendChild(grupo);
            return;
          }
          if (q.leitura === 'lei') list.appendChild(card(q, leituras.lei.env, 'O que a lei diz?'));
          else list.appendChild(card(q, env, q.div !== undefined ? 'Qual o entendimento jurisprudencial?' : null));
        });
        var done = 0, ok = 0; Object.keys(store.progress).forEach(function (k) { if (k.indexOf(mod.id + ':') === 0 && k.indexOf(':predict') < 0) { done += store.progress[k].n; ok += store.progress[k].ok; } });
        prog.textContent = done ? 'Seu histórico neste laboratório: ' + ok + ' acertos em ' + done + (done === 1 ? ' resposta.' : ' respostas.') : '';
        if (done) prog.append(' ', UI.excluir('Excluir histórico de recordação',
          'Apaga os acertos e as respostas da recordação ativa deste laboratório, incluindo os casos práticos. As previsões e os cenários ficam preservados.', function () {
            answers = {};
            store.clearProgress(Object.keys(store.progress).filter(function (id) { return id.startsWith(mod.id + ':'); }));
            host.querySelector('button').focus();
          }));
      }
      ctx.sub(update); update();
    }
  });

  UI.defComponent('microcase', {
    meta: { nome: 'Microcaso experimental', funcao: 'Caso concreto curto com variáveis embutidas no texto. O desfecho aparece em linha e muda quando o aluno troca um fato.', config: ['cases[{id,titulo,partes[],pergunta}]'], mecanismo: 'microcasos experimentais' },
    render: function (ctx) {
      var mod = ctx.mod, host = ctx.host;
      (mod.cases || []).forEach(function (c) {
        var store = c.state ? L.createStore(mod, { persist: false }) : ctx.store;
        if (c.state) store.setMany(c.state);
        var dyn = [], p = h('p', { class: 'case-text' });
        c.partes.forEach(function (x) {
          if (typeof x === 'string') p.appendChild(document.createTextNode(x));
          else if (x.v) { var v = mod.vars.filter(function (q) { return q.id === x.v; })[0], ctl = UI.control(v, store, true); ctl.el.classList.add('inline'); p.appendChild(ctl.el); dyn.push({ sync: function () { ctl.sync(store.result.env[v.id], true);
            if (c.state) {
              var error = store.result.errors.find(function (e) { return e.var === v.id; });
              ctl.err(error && error.msg);
            } } }); }
          else if (x.t) { var sp = h('strong', { class: 'dyn' }); p.appendChild(sp); dyn.push({ sync: function () { var r = store.result;
            if (c.state && r.invalid) sp.textContent = 'Corrija os dados para calcular a partilha.';
            else if (c.state && r.env.indet) sp.textContent = r.env.faixa;
            else sp.textContent = U.tpl(x.t, r.env); } }); }
        });
        host.appendChild(h('article', { class: 'case' }, h('h3', { text: c.titulo }), p, h('p', { class: 'case-q', text: c.pergunta })));
        function update() { dyn.forEach(function (d) { d.sync(); }); }
        ctx.onDispose(store.subscribe(update));
        update();
      });
      (ctx.cfg.caseGroups || []).forEach(function (rounds) {
        var panel = h('article', { class: 'case' });
        host.appendChild(panel);
        renderRound({ mod: mod, store: L.createStore(mod, { persist: false }) }, 0, panel, rounds);
      });
    }
  });
})(window);
