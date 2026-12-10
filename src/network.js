'use strict';
// Estrutura de dados da rede P2P não estruturada (grafo não direcionado) + cache de cada nó.

class Network {
  constructor({ nodes, edges, resources, cfg = {} }) {
    this.nodes = nodes.slice();
    this.edges = edges.map(([a, b]) => [a, b]);
    this.cfg = cfg;
    this.adj = new Map(this.nodes.map((n) => [n, []]));
    for (const [a, b] of this.edges) { this.adj.get(a).push(b); this.adj.get(b).push(a); }
    this.resources = new Map(this.nodes.map((n) => [n, new Set(resources.get(n) || [])]));
    // cache de cada nó: recurso -> nó que o possui (usado pelas buscas informadas)
    this.caches = new Map(this.nodes.map((n) => [n, new Map()]));
  }

  neighbors(n) { return this.adj.get(n); }
  degree(n) { return this.adj.get(n).length; }
  has(n, resource) { return this.resources.get(n).has(resource); }
  hasNode(n) { return this.adj.has(n); }

  holders(resource) { return this.nodes.filter((n) => this.has(n, resource)); }
  // Aceita um id de recurso ou o nome de um nó: "n9" vira um recurso que o n9 possui
  // (de preferência um que só ele tem, para a busca ter que chegar até ele).
  resolveResource(x) {
    if (this.nodes.some((n) => this.has(n, x)) || !this.hasNode(x)) return x;
    const own = [...this.resources.get(x)];
    return own.find((r) => this.holders(r).length === 1) || own[0] || x;
  }

  allResources() { return [...new Set(this.nodes.flatMap((n) => [...this.resources.get(n)]))].sort(); }

  cacheGet(n, resource) { return this.caches.get(n).get(resource); }
  cacheSet(n, resource, holder) { this.caches.get(n).set(resource, holder); }
  clearCaches() { for (const c of this.caches.values()) c.clear(); }
  cacheSize() { let s = 0; for (const c of this.caches.values()) s += c.size; return s; }

  stats() {
    const degs = this.nodes.map((n) => this.degree(n));
    return {
      nodes: this.nodes.length,
      edges: this.edges.length,
      minDegree: Math.min(...degs),
      maxDegree: Math.max(...degs),
      avgDegree: degs.reduce((a, b) => a + b, 0) / degs.length,
      resources: this.allResources().length,
    };
  }
}

module.exports = { Network };
