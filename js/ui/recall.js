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

  UI.defComponent('recall', {
    meta: { nome: 'Recordação ativa', funcao: 'Pergunta sobre o cenário atual antes de o usuário ver o fundamento. A resposta é conferida pelo motor, e o acerto é registrado.', config: ['recall[{id,q,when,opts,correct,expl,b}]'], mecanismo: 'recordação ativa (responder antes de ver a base legal)' },
    render: function (ctx) {
      if (ctx.cfg.rounds) {
        var hostRound = h('div');
        ctx.host.appendChild(hostRound);
        renderRound(ctx, 0, hostRound, ctx.cfg.rounds);
        return;
      }
      var store = ctx.store, mod = ctx.mod, host = ctx.host, answers = {}, sig = null, list = h('div', { class: 'recalls' });
      host.appendChild(h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'btn', on: { click: function () { store.randomize(); } } }, 'Sortear novo cenário'),
        h('span', { class: 'muted', text: 'Responda antes de abrir o fundamento. Ao mudar o cenário, as perguntas voltam.' })));
      host.appendChild(list);
      var prog = h('p', { class: 'muted recall-prog' }); host.appendChild(prog);
      function update() {
        var env = store.result.env, s = UI.signature(store);
        if (sig !== s) { answers = {}; sig = s; }
        var qs = (mod.recall || []).filter(function (q) { return q.when === undefined || L.dsl.ev(q.when, env); });
        clear(list);
        if (!qs.length) list.appendChild(h('p', { class: 'muted', text: 'Nenhuma pergunta se aplica a este cenário. Mude as variáveis ou sorteie outro.' }));
        qs.forEach(function (q) {
          var truth = String(L.dsl.ev(q.correct, env)), ans = answers[q.id], name = 'q-' + q.id;
          var card = h('fieldset', { class: 'rq' + (ans !== undefined ? (ans === truth ? ' right' : ' wrong') : '') }, h('legend', { text: q.q }),
            q.opts.map(function (o) {
              var chosen = ans === o.v, isTruth = o.v === truth;
              return h('label', { class: 'opt' + (ans !== undefined ? (isTruth ? ' is-truth' : chosen ? ' is-wrong' : '') : '') }, h('input', { type: 'radio', name: name, value: o.v, checked: chosen, disabled: ans !== undefined, on: { change: function () { answers[q.id] = o.v; store.track(mod.id + ':' + q.id, o.v === truth); } } }), h('span', { text: o.l }));
            }));
          if (ans !== undefined) card.appendChild(h('div', { class: 'rq-fb', role: 'status' }, h('strong', { text: ans === truth ? 'Correto. ' : 'Não é essa. ' }), U.tpl(q.expl || '', env), h('div', {}, UI.basisChips(q.b))));
          if (store.progress[mod.id + ':' + q.id]) {
            card.appendChild(UI.excluir('Excluir histórico desta questão',
              'Apaga apenas as respostas e os acertos acumulados nesta questão. As outras questões ficam preservadas.', function () {
                delete answers[q.id];
                store.clearProgress([mod.id + ':' + q.id]);
                list.querySelectorAll('fieldset')[qs.indexOf(q)].querySelector('input').focus();
              }));
          }
          list.appendChild(card);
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
