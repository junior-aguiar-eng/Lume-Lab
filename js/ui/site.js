/* Distribuição web do LUME Lab. */
(function (G) {
  'use strict';
  var UI = G.LUME.ui, h = UI.h;
  UI.site = true;
  G.LUME.publico = true;  /* visão do estudante: sem selos nem avisos de curadoria */
  UI.pages['sobre-lab'] = { titulo: 'Sobre o LUME Lab', render: function (host) {
    host.append(h('article', { class: 'page' }, h('h1', { text: 'Sobre o LUME Lab' }),
      h('p', { text: 'Ambiente independente de estudo jurídico. Altere os fatos, compare os resultados e consulte os fundamentos de cada hipótese.' }),
      h('h2', { text: 'Fontes e limites' }),
      h('p', { text: 'As simulações têm limites próprios. Abra as referências para ler a síntese do laboratório, o texto legal e a fonte oficial, com a data da consulta.' }),
      h('h2', { text: 'Dados no navegador' }),
      h('p', { text: 'Use dados fictícios. Algumas preferências, respostas e cenários ficam neste navegador. Use Excluir na própria atividade para descartar apenas o teste ou histórico indicado. Limpar os dados do site pode apagar todo o progresso.' }),
      h('a', { class: 'btn', href: '#home', text: 'Explorar os laboratórios' })));
  } };
  UI.infraOrder.push('sobre-lab');
})(window);
