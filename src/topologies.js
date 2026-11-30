'use strict';
// Geradores de topologias P2P (usados nos experimentos e para criar arquivos de exemplo).
// Todas as redes geradas satisfazem as regras de validação do enunciado (conexas, grau em
// [min, max], sem laços, todo nó com ao menos um recurso).

const { createRng } = require('./rng');

const nodeName = (i) => `n${i + 1}`;

function isConnected(n, adj) {
  const seen = new Set([0]);
  const stack = [0];
  while (stack.length) {
    const u = stack.pop();
    for (const v of adj[u]) if (!seen.has(v)) { seen.add(v); stack.push(v); }
  }
  return seen.size === n;
}

const toAdj = (n, edges) => {
  const adj = Array.from({ length: n }, () => new Set());
  for (const [a, b] of edges) { adj[a].add(b); adj[b].add(a); }
  return adj;
};

function ringEdges(n) {
  const e = [];
  for (let i = 0; i < n; i++) e.push([i, (i + 1) % n]);
  return e;
}

function gridEdges(n) {
  const cols = Math.ceil(Math.sqrt(n));
  const e = [];
  for (let i = 0; i < n; i++) {
    if ((i + 1) % cols !== 0 && i + 1 < n) e.push([i, i + 1]);
    if (i + cols < n) e.push([i, i + cols]);
  }
  return e;
}

function randomEdges(n, rng, { avgDegree = 4, cap = 8 } = {}) {
  const deg = new Array(n).fill(0);
  const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const set = new Set();
  const edges = [];
  const add = (a, b) => { set.add(key(a, b)); edges.push([a, b]); deg[a]++; deg[b]++; };
  const order = rng.shuffle([...Array(n).keys()]);
  const attached = [order[0]];
  for (let i = 1; i < n; i++) { // árvore geradora aleatória respeitando o teto de grau
    const cand = attached.filter((x) => deg[x] < cap);
    add(order[i], rng.pick(cand));
    attached.push(order[i]);
  }
  const target = Math.round((n * avgDegree) / 2);
  let guard = 0;
  while (edges.length < target && guard++ < n * 200) {
    const a = rng.int(n); const b = rng.int(n);
    if (a === b || set.has(key(a, b)) || deg[a] >= cap || deg[b] >= cap) continue;
    add(a, b);
  }
  for (let a = 0; a < n; a++) { // garante grau mínimo 2
    guard = 0;
    while (deg[a] < 2 && guard++ < n * 50) {
      const b = rng.int(n);
      if (a === b || set.has(key(a, b)) || deg[b] >= cap) continue;
      add(a, b);
    }
  }
  return edges;
}

function smallWorldEdges(n, rng, { k = 4, p = 0.1, cap = 8 } = {}) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const set = new Set();
    const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
    let edges = [];
    for (let i = 0; i < n; i++) for (let j = 1; j <= k / 2; j++) edges.push([i, (i + j) % n]);
    edges.forEach(([a, b]) => set.add(key(a, b)));
    edges = edges.map(([a, b]) => {
      if (rng.next() >= p) return [a, b];
      for (let t = 0; t < 20; t++) {
        const c = rng.int(n);
        if (c !== a && !set.has(key(a, c))) { set.delete(key(a, b)); set.add(key(a, c)); return [a, c]; }
      }
      return [a, b];
    });
    const adj = toAdj(n, edges);
    const ok = adj.every((s) => s.size >= 2 && s.size <= cap) && isConnected(n, adj);
    if (ok) return edges;
  }
  throw new Error('não foi possível gerar rede small-world válida');
}

function scaleFreeEdges(n, rng, { m = 2 } = {}) {
  const edges = [];
  const targets = []; // lista com repetição proporcional ao grau
  for (let i = 0; i <= m; i++) for (let j = i + 1; j <= m; j++) { edges.push([i, j]); targets.push(i, j); }
  for (let v = m + 1; v < n; v++) {
    const chosen = new Set();
    while (chosen.size < m) chosen.add(rng.pick(targets));
    for (const t of chosen) { edges.push([v, t]); targets.push(v, t); }
  }
  return edges;
}

const TYPES = {
  ring: (n) => ringEdges(n),
  grid: (n) => gridEdges(n),
  random: (n, rng) => randomEdges(n, rng),
  small_world: (n, rng) => smallWorldEdges(n, rng),
  scale_free: (n, rng) => scaleFreeEdges(n, rng),
};

/**
 * Gera uma configuração completa.
 * @param {object} o  { type, n, resources (nº de recursos distintos), replication (nº de nós por recurso), seed }
 */
function generate({ type, n = 100, resources = 50, replication = 2, seed = 1 }) {
  if (!TYPES[type]) throw new Error(`topologia '${type}' desconhecida (use: ${Object.keys(TYPES).join(', ')})`);
  const rng = createRng(seed);
  const rawEdges = TYPES[type](n, rng);
  const edges = rawEdges.map(([a, b]) => [nodeName(a), nodeName(b)]);

  const res = Array.from({ length: n }, () => new Set());
  for (let r = 0; r < resources; r++) {
    const holders = rng.shuffle([...Array(n).keys()]).slice(0, Math.min(replication, n));
    for (const h of holders) res[h].add(`r${r + 1}`);
  }
  for (let i = 0; i < n; i++) if (res[i].size === 0) res[i].add(`r${rng.int(resources) + 1}`);

  const adj = toAdj(n, rawEdges);
  const maxDeg = Math.max(...adj.map((s) => s.size));
  const minDeg = Math.min(...adj.map((s) => s.size));
  return {
    num_nodes: n,
    min_neighbors: Math.min(2, minDeg),
    max_neighbors: maxDeg,
    resources: res.map((s, i) => [nodeName(i), [...s]]),
    edges,
  };
}

module.exports = { generate, TYPES: Object.keys(TYPES) };
