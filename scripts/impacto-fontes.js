/* Relatório local para o PR. Execute somente sobre commits de confiança.
   node scripts/impacto-fontes.js <base> [revisão] */
'use strict';
const { execFileSync } = require('node:child_process');
const { isDeepStrictEqual } = require('node:util');
const { carregarAcervo } = require('./fontes.js');

function git(...args) {
  return execFileSync('git', args, {
    cwd: __dirname, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe']
  });
}

function lerRevisao(ref) {
  let sha;
  try {
    sha = git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').trim();
  } catch {
    throw Error('Revisão Git indisponível · ' + ref);
  }
  // Lê blobs do commit fixado. O índice do Git e a árvore de trabalho ficam intactos.
  const L = carregarAcervo(arquivo => git('show', sha + ':' + arquivo));
  return { sha, ...capturar(L) };
}

function listarUsos(L, vinculos) {
  const usos = new Map();
  for (const [modulo, u] of Object.entries(vinculos.laboratorios)) {
    for (const id of u.regras) usos.set(modulo + ' · regra ' + id);
    for (const id of u.exercicios) usos.set(modulo + ' · exercício ' + id);
    for (const c of u.contrastes) {
      const papel = c.papel === 'lei' ? 'leitura literal' : 'aplicação';
      usos.set(modulo + ' · contraste ' + c.id + ' · ' + papel, L.divergencias[c.id].st);
    }
    for (const l of u.linhas) {
      const tipo = l.tipo === 'modulacao' ? 'modulação' : l.tipo;
      const periodo = l.ate ? (l.de ? l.de + ' a ' : 'até ') + l.ate : 'desde ' + l.de;
      const marco = l.marco + (l.fim ? ' até ' + l.fim : '');
      const corte = l.corte ? ' · ' + l.marcoModulacao + ' em ' + l.corte : '';
      usos.set([modulo, 'linha ' + l.id, l.pergunta, tipo, marco, periodo + corte].join(' · '));
    }
  }
  for (const e of vinculos.casos) {
    usos.set('caso ' + e.caso + ' · revisão ' + e.revisao + ' · etapa ' + e.etapa +
      ' · ' + e.modulo + ' · variantes ' + e.variantes.slice().sort().join(', '));
  }
  return usos;
}

function capturar(L) {
  const casos = L.ui.casos;
  // Entre #72 e #74, apenas resolver conhecia as etapas de cada variante da Maré.
  const indice = L.criarIndiceFontes(casos.etapasDaVariante ? casos : {
    porId: casos.porId,
    etapasDaVariante(caso, variante) {
      const { revisao, etapas } = casos.porId.get(caso);
      return etapas.filter(e => casos.resolver({ caso, revisao, variante, etapa: e.id }));
    }
  });
  const fontes = new Map(), textos = new Map();
  for (const [id, dados] of Object.entries(L.textos)) {
    textos.set(id, { dados: structuredClone(dados), usos: new Map(), fichas: new Set() });
  }
  function ligar(id, uso, estado) {
    const t = textos.get(id);
    if (!t) throw Error('Texto inexistente em ' + uso + ' → ' + id);
    t.usos.set(uso, estado);
    return t;
  }
  for (const [id, dados] of Object.entries(L.normas)) {
    const usos = indice[id] ? listarUsos(L, indice[id]) : new Map();
    fontes.set(id, { dados: structuredClone(dados), usos });
  }
  // Só normaTexto vincula uma transcrição a uma ficha. As outras remissões
  // são destinos de leitura independentes, inclusive em textos sem ficha.
  for (const [id, chaves] of Object.entries(L.normaTexto)) {
    if (!fontes.has(id)) throw Error('Ficha inexistente em normaTexto → ' + id);
    for (const k of chaves) ligar(k, 'ficha ' + id).fichas.add(id);
  }
  for (const d of Object.values(L.divergencias)) {
    for (const k of d.textos || []) ligar(k, d.modulo + ' · contraste ' + d.id, d.st);
  }
  for (const [modulo, lei] of Object.entries(L.leiSeca)) {
    for (const b of lei.blocos) for (const k of b.itens) ligar(k, modulo + ' · lei seca · ' + b.t);
  }
  return { fontes, textos };
}

function uniao(a = [], b = []) {
  return [...new Set([...a, ...b])].sort();
}

function diferencas(base, revisao, afetadas = new Map()) {
  const itens = [];
  for (const id of uniao(base.keys(), revisao.keys())) {
    const a = base.get(id), b = revisao.get(id);
    const campos = a && b ? uniao(Object.keys(a.dados), Object.keys(b.dados))
      .filter(k => !isDeepStrictEqual(a.dados[k], b.dados[k])) : [];
    // A revisão de um contraste pode mudar sem remover o vínculo.
    const usos = uniao(a?.usos.keys(), b?.usos.keys()).map(chave => {
      const de = a?.usos.get(chave), para = b?.usos.get(chave);
      const estado = !a?.usos.has(chave) ? 'Incluído' : !b?.usos.has(chave) ? 'Removido' :
        de !== para ? 'Estado alterado' : 'Mantido';
      const status = de && para && de !== para ? de + ' → ' + para : para || de;
      return { estado, uso: status ? chave + ' · ' + status : chave };
    });
    if (a && b && !campos.length && !afetadas.has(id) && usos.every(u => u.estado === 'Mantido')) continue;
    itens.push({ id, antes: a, depois: b, campos, usos, textos: afetadas.get(id) || [] });
  }
  return itens;
}

function comparar(base, revisao) {
  const textos = diferencas(base.textos, revisao.textos);
  const afetadas = new Map();
  for (const t of textos) {
    const a = t.antes?.fichas, b = t.depois?.fichas;
    for (const id of uniao(a, b)) {
      // Mudar outro destino de leitura não modifica uma transcrição compartilhada.
      if (!t.campos.length && a?.has(id) && b?.has(id)) continue;
      if (!afetadas.has(id)) afetadas.set(id, []);
      afetadas.get(id).push(t.id);
    }
  }
  return { fontes: diferencas(base.fontes, revisao.fontes, afetadas), textos };
}

// Citar identificadores e referências como texto, sem importar marcação para o PR.
function citar(valor) {
  return '`' + String(valor).replace(/[`\r\n]/g, ' ') + '`';
}

function relatorio(base, revisao) {
  const { fontes, textos } = comparar(base, revisao);
  const linhas = ['## Impacto nas fontes do LUME Lab', '',
    'Base ' + citar(base.sha) + ' → revisão ' + citar(revisao.sha), '',
    '- Fichas a revisar · ' + fontes.length, '- Textos oficiais ou remissões alterados · ' + textos.length, ''];
  function secao(titulo, itens) {
    if (!itens.length) return;
    linhas.push('### ' + titulo, '');
    for (const item of itens) {
      const a = item.antes?.dados, b = item.depois?.dados;
      const mudanca = !a ? 'Inclusão' : !b ? 'Remoção' : item.campos.length ?
        'Campos alterados · ' + item.campos.map(citar).join(', ') :
        item.textos.length ? 'Impacto de texto oficial ou remissão' : 'Alteração de vínculos';
      linhas.push('#### ' + citar(item.id) + ' · ' + citar((b || a).ref || (b || a).rot), '', mudanca, '');
      if (a?.st || b?.st) {
        const estado = a?.st === b?.st ? b.st : (a?.st || 'ausente') + ' → ' + (b?.st || 'ausente');
        linhas.push('- Estado editorial · ' + citar(estado));
      }
      if (a?.conf !== b?.conf) linhas.push('- Data de conferência · ' + citar(a?.conf || 'ausente') + ' → ' + citar(b?.conf || 'ausente'));
      if (item.textos.length) linhas.push('- Texto oficial ou remissão · ' + item.textos.map(citar).join(', '));
      const mantidos = item.usos.filter(u => u.estado === 'Mantido');
      for (const u of item.usos) {
        if (u.estado !== 'Mantido') linhas.push('- ' + u.estado + ' · ' + citar(u.uso));
      }
      if (mantidos.length > 5) linhas.push('', '<details><summary>Usos mantidos a revisar (' + mantidos.length + ')</summary>', '');
      for (const u of mantidos) linhas.push('- Mantido · ' + citar(u.uso));
      if (mantidos.length > 5) linhas.push('', '</details>');
      if (!item.usos.length) linhas.push('- Sem uso estruturado neste recorte.');
      linhas.push('');
    }
  }
  secao('Fichas e destinos de estudo', fontes);
  secao('Textos oficiais e destinos de leitura', textos);
  const pendentes = fontes.filter(f => f.depois?.dados.st === 'pendente');
  if (pendentes.length) {
    linhas.push('### Fichas afetadas ainda pendentes', '');
    for (const f of pendentes) linhas.push('- ' + citar(f.id) + ' · ' + citar(f.depois.dados.pend || 'Sem motivo registrado'));
    linhas.push('');
  }
  if (!fontes.length && !textos.length) linhas.push('Nenhuma diferença nas fontes e nos vínculos estruturados.', '');
  linhas.push('O relatório não concede validação jurídica. Mudanças relevantes reabrem a revisão dos itens atingidos. ' +
    'O revisor deve registrar no PR a vigência, as exceções, a modulação e o efeito nas hipóteses e nos casos anteriores.', '',
    'Confira separadamente citações livres, mapas, calculadoras e mudanças internas de regras ou exercícios que conservem os vínculos.');
  return linhas.join('\n');
}

module.exports = { capturar, comparar, relatorio };

if (require.main === module) {
  try {
    const [base, revisao = 'HEAD'] = process.argv.slice(2);
    if (!base || process.argv.length > 4) throw Error('Uso · node scripts/impacto-fontes.js <base> [revisão]');
    console.log(relatorio(lerRevisao(base), lerRevisao(revisao)));
  } catch (erro) {
    console.error('Não foi possível comparar as revisões. ' + erro.message);
    process.exitCode = 1;
  }
}
