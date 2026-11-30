'use strict';
// Algoritmos de busca em redes P2P não estruturadas, simulados em passos de tempo discretos:
// toda mensagem enviada no passo t é entregue no passo t+1.
//
// Algoritmos: flooding, informed_flooding, random_walk, informed_random_walk.
//
// Regras do modelo (documentadas também no README):
//  * TTL = nº máximo de saltos da consulta. Cada nó que recebe a consulta decrementa o TTL;
//    se ele chegar a 0, o nó ainda verifica seus recursos mas não retransmite.
//  * Flooding: o nó repassa a consulta a todos os vizinhos, exceto o que a enviou. Consultas
//    repetidas (mesmo id de busca) são descartadas na chegada, mas a mensagem JÁ foi contada.
//  * Random walk: cada "caminhante" segue para um único vizinho aleatório (evita voltar ao
//    remetente quando há outra opção). Opção `walkers` = nº de caminhantes paralelos (padrão 1).
//  * Quem possui o recurso (ou, nas buscas informadas, quem tem a localização no cache) não
//    retransmite mais: responde com uma mensagem "hit" que volta salto a salto pelo caminho
//    reverso até o nó de origem. Cada salto da resposta conta como mensagem.
//  * Busca informada: ao passar por um nó, a resposta grava recurso -> localização no cache dele
//    (inclusive no nó de origem). Caches persistem entre buscas na mesma Network.
//  * A busca termina assim que o nó de origem recebe a primeira resposta. Contam-se todas as
//    mensagens entregues até esse passo (inclusive as consultas ainda em voo, como no flooding).
//    Sem resposta, a busca termina quando não há mais mensagens em trânsito.

const ALGOS = ['flooding', 'informed_flooding', 'random_walk', 'informed_random_walk'];

function search(net, opts, rng, extra = {}) {
  const { node, resource, ttl, algo } = opts;
  const { stopOnFound = true, walkers = 1, trace = false } = extra;

  if (!net.hasNode(node)) throw new Error(`nó '${node}' não existe na rede`);
  if (!ALGOS.includes(algo)) throw new Error(`algoritmo '${algo}' inválido (use: ${ALGOS.join(', ')})`);
  if (!Number.isInteger(ttl) || ttl < 0) throw new Error(`ttl deve ser um inteiro >= 0 (recebido '${ttl}')`);
  if (typeof resource !== 'string' || !resource) throw new Error('resource_id é obrigatório');
  if (!Number.isInteger(walkers) || walkers < 1) throw new Error('walkers deve ser um inteiro >= 1');
  const isWalk = algo.endsWith('random_walk');
  if (isWalk && !rng) throw new Error('random_walk exige um gerador aleatório (rng)');
  const informed = algo.startsWith('informed');

  const result = {
    algo, node, resource, ttl,
    found: false, holder: null, source: null, // source: 'local' | 'cache' | 'resource'
    queryMessages: 0, hitMessages: 0, totalMessages: 0,
    nodesInvolved: 0, distance: null, foundAtTick: null, ticks: 0, events: trace ? [] : undefined,
  };
  const involved = new Set([node]);

  // Resposta local (0 mensagens)
  if (net.has(node, resource)) {
    return Object.assign(result, { found: true, holder: node, source: 'local', distance: 0, foundAtTick: 0, nodesInvolved: 1 });
  }
  if (informed && net.cacheGet(node, resource) !== undefined) {
    return Object.assign(result, { found: true, holder: net.cacheGet(node, resource), source: 'cache', distance: 0, foundAtTick: 0, nodesInvolved: 1 });
  }

  const pred = new Map([[node, null]]); // nó -> de quem recebeu a consulta pela 1ª vez (árvore de caminho reverso)
  const depth = new Map([[node, 0]]);
  const seen = new Set([node]); // usado só no flooding

  let current = [];
  const send = (list, m) => list.push(m);

  if (ttl >= 1) {
    if (isWalk) {
      const nb = net.neighbors(node);
      for (let w = 0; nb.length > 0 && w < walkers; w++) send(current, { type: 'query', from: node, to: rng.pick(nb), ttl });
    } else {
      for (const v of net.neighbors(node)) send(current, { type: 'query', from: node, to: v, ttl });
    }
  }

  let tick = 0;
  let done = false;
  while (current.length > 0 && !done) {
    tick++;
    const next = [];
    for (const m of current) {
      result.totalMessages++;
      if (m.type === 'query') result.queryMessages++; else result.hitMessages++;
      involved.add(m.from); involved.add(m.to);
      if (trace) result.events.push({ tick, type: m.type, from: m.from, to: m.to });
      const v = m.to;

      if (m.type === 'hit') {
        if (informed) net.cacheSet(v, resource, m.holder);
        if (v === node) {
          if (!result.found) {
            Object.assign(result, { found: true, holder: m.holder, source: m.source, distance: m.distance, foundAtTick: tick });
            if (stopOnFound) done = true;
          }
        } else {
          send(next, { type: 'hit', from: v, to: pred.get(v), holder: m.holder, source: m.source, distance: m.distance });
        }
        continue;
      }

      // --- consulta ---
      if (!isWalk) {
        if (seen.has(v)) continue; // duplicata: já contada, descartada
        seen.add(v);
      }
      if (!pred.has(v)) { pred.set(v, m.from); depth.set(v, depth.get(m.from) + 1); }

      let holder = null; let source = null;
      if (net.has(v, resource)) { holder = v; source = 'resource'; }
      else if (informed && net.cacheGet(v, resource) !== undefined) { holder = net.cacheGet(v, resource); source = 'cache'; }

      if (holder !== null) {
        send(next, { type: 'hit', from: v, to: pred.get(v), holder, source, distance: depth.get(v) });
        continue;
      }

      const rem = m.ttl - 1;
      if (rem <= 0) continue;
      const nb = net.neighbors(v);
      if (isWalk) {
        const options = nb.length > 1 ? nb.filter((x) => x !== m.from) : nb;
        send(next, { type: 'query', from: v, to: rng.pick(options), ttl: rem });
      } else {
        for (const x of nb) if (x !== m.from) send(next, { type: 'query', from: v, to: x, ttl: rem });
      }
    }
    current = next;
  }

  result.ticks = tick;
  result.nodesInvolved = involved.size;
  return result;
}

module.exports = { search, ALGOS };
