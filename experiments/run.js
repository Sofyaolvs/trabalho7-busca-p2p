'use strict';
// Experimentos comparativos dos algoritmos de busca em diferentes topologias/configurações.
// Uso: node experiments/run.js   (gera experiments/results/results.json, results.md e *.csv)

const fs = require('fs');
const path = require('path');
const { generate, TYPES } = require('../src/topologies');
const { validateConfig, serializeConfig } = require('../src/config');
const { search, ALGOS } = require('../src/search');
const { createRng } = require('../src/rng');

const OUT = path.join(__dirname, 'results');
fs.mkdirSync(OUT, { recursive: true });

const N = 100;            // nós por rede
const NRES = 50;          // recursos distintos
const SEEDS = 10;         // redes/instâncias independentes por configuração
const QUERIES = 300;      // buscas por instância
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);

function buildNet(type, seed, replication = 2) {
  const cfg = generate({ type, n: N, resources: NRES, replication, seed });
  const v = validateConfig(cfg);
  if (!v.ok) throw new Error(`${type}/${seed}: ${v.errors.join('; ')}`);
  return { net: v.network, cfg };
}

/** Sequência de buscas (origem, recurso) reproduzível: mesma sequência para todos os algoritmos. */
function querySequence(net, seed, count, { missing = false } = {}) {
  const rng = createRng(seed * 7919 + 13);
  const resources = net.allResources();
  return Array.from({ length: count }, () => ({
    node: net.nodes[rng.int(net.nodes.length)],
    resource: missing ? 'inexistente' : resources[rng.int(resources.length)],
  }));
}

/** Executa uma sequência de buscas numa rede (caches persistem entre elas nas buscas informadas). */
function runSequence(net, queries, algo, ttl, seed, walkers = 1) {
  net.clearCaches();
  const rng = createRng(seed * 104729 + 7);
  return queries.map((q) => search(net, { ...q, ttl, algo }, rng, { walkers }));
}

function aggregate(results) {
  const ok = results.filter((r) => r.found);
  return {
    queries: results.length,
    successRate: ok.length / results.length,
    msgs: mean(results.map((r) => r.totalMessages)),
    msgsSuccess: mean(ok.map((r) => r.totalMessages)),
    msgsFail: mean(results.filter((r) => !r.found).map((r) => r.totalMessages)),
    nodes: mean(results.map((r) => r.nodesInvolved)),
    steps: mean(ok.map((r) => r.foundAtTick)),
  };
}

function averageOverSeeds(aggs) {
  const out = {};
  for (const k of Object.keys(aggs[0])) {
    const vals = aggs.map((a) => a[k]).filter((v) => !Number.isNaN(v));
    out[k] = vals.length ? mean(vals) : null;
    if (k === 'msgs') { // desvio padrão entre instâncias
      const m = out[k];
      out.msgsSd = Math.sqrt(mean(vals.map((v) => (v - m) ** 2)));
    }
  }
  return out;
}

const results = { params: { N, NRES, SEEDS, QUERIES, replication: 2 }, E1: [], E2: [], E3: [], E4: [], E5: [], topologies: {} };

// Salva um exemplo de cada topologia (arquivo de configuração no formato do enunciado)
fs.mkdirSync(path.join(__dirname, '..', 'examples', 'topologias'), { recursive: true });
for (const type of TYPES) {
  const cfg = generate({ type, n: N, resources: NRES, replication: 2, seed: 1 });
  fs.writeFileSync(path.join(__dirname, '..', 'examples', 'topologias', `${type}_${N}.txt`), serializeConfig(cfg));
  const s = buildNet(type, 1).net.stats();
  results.topologies[type] = { ...s, avgDegree: +s.avgDegree.toFixed(2) };
}

// ---------- E1: algoritmo × topologia × TTL ----------
const TTLS = [2, 4, 6, 8, 12, 16, 32, 64];
for (const type of TYPES) {
  const nets = Array.from({ length: SEEDS }, (_, s) => buildNet(type, s + 1));
  for (const algo of ALGOS) {
    for (const ttl of TTLS) {
      const aggs = nets.map(({ net }, s) => {
        const q = querySequence(net, s + 1, QUERIES);
        return aggregate(runSequence(net, q, algo, ttl, s + 1));
      });
      results.E1.push({ type, algo, ttl, ...averageOverSeeds(aggs) });
    }
  }
}

// ---------- E2: efeito da replicação do recurso (topologia random, TTL 16) ----------
for (const replication of [1, 2, 5, 10, 20]) {
  const nets = Array.from({ length: SEEDS }, (_, s) => buildNet('random', s + 1, replication));
  for (const algo of ALGOS) {
    const aggs = nets.map(({ net }, s) => aggregate(runSequence(net, querySequence(net, s + 1, QUERIES), algo, 16, s + 1)));
    results.E2.push({ replication, algo, ...averageOverSeeds(aggs) });
  }
}

// ---------- E3: curva de aprendizado do cache (random, TTL 16, 1000 buscas, janelas de 100) ----------
{
  const nets = Array.from({ length: SEEDS }, (_, s) => buildNet('random', s + 1));
  const WINDOW = 100; const TOTAL = 1000;
  for (const algo of ALGOS) {
    const perWindow = Array.from({ length: TOTAL / WINDOW }, () => []);
    nets.forEach(({ net }, s) => {
      const q = querySequence(net, s + 1, TOTAL);
      const r = runSequence(net, q, algo, 16, s + 1);
      for (let w = 0; w < TOTAL / WINDOW; w++) perWindow[w].push(mean(r.slice(w * WINDOW, (w + 1) * WINDOW).map((x) => x.totalMessages)));
    });
    results.E3.push({ algo, windows: perWindow.map((v) => mean(v)) });
  }
}

// ---------- E4: nº de caminhantes no random walk (random, TTL 64) ----------
{
  const nets = Array.from({ length: SEEDS }, (_, s) => buildNet('random', s + 1));
  for (const walkers of [1, 2, 4, 8, 16]) {
    const aggs = nets.map(({ net }, s) => aggregate(runSequence(net, querySequence(net, s + 1, QUERIES), 'random_walk', 64, s + 1, walkers)));
    results.E4.push({ walkers, ...averageOverSeeds(aggs) });
  }
}

// ---------- E5: custo de buscar um recurso inexistente (TTL 16) ----------
for (const type of TYPES) {
  const nets = Array.from({ length: SEEDS }, (_, s) => buildNet(type, s + 1));
  for (const algo of ['flooding', 'random_walk']) {
    const aggs = nets.map(({ net }, s) => aggregate(runSequence(net, querySequence(net, s + 1, 100, { missing: true }), algo, 16, s + 1)));
    results.E5.push({ type, algo, ...averageOverSeeds(aggs) });
  }
}

fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 1));

// ---------- relatórios em Markdown/CSV ----------
const f = (v, d = 1) => (v === null || v === undefined || Number.isNaN(v) ? '—' : v.toFixed(d));
const pct = (v) => `${(v * 100).toFixed(0)}%`;
let md = `# Resultados dos experimentos\n\nParâmetros: ${N} nós, ${NRES} recursos distintos, replicação ${results.params.replication} nós/recurso (padrão), ${SEEDS} instâncias × ${QUERIES} buscas por configuração (origem e recurso sorteados uniformemente; a mesma sequência de buscas é usada para todos os algoritmos).\n\n`;
md += `## E1 — algoritmo × topologia × TTL\n\n`;
for (const type of TYPES) {
  md += `### ${type}\n\n| algoritmo | TTL | sucesso | msgs/busca | msgs (só sucessos) | nós envolvidos |\n|---|---|---|---|---|---|\n`;
  for (const r of results.E1.filter((x) => x.type === type)) md += `| ${r.algo} | ${r.ttl} | ${pct(r.successRate)} | ${f(r.msgs)} | ${f(r.msgsSuccess)} | ${f(r.nodes)} |\n`;
  md += '\n';
}
md += `## E2 — replicação (random, TTL 16)\n\n| nós/recurso | algoritmo | sucesso | msgs/busca |\n|---|---|---|---|\n`;
for (const r of results.E2) md += `| ${r.replication} | ${r.algo} | ${pct(r.successRate)} | ${f(r.msgs)} |\n`;
md += `\n## E3 — aprendizado do cache (random, TTL 16, msgs/busca por janela de 100 buscas)\n\n| algoritmo | ${results.E3[0].windows.map((_, i) => `${i * 100 + 1}–${(i + 1) * 100}`).join(' | ')} |\n|---|${results.E3[0].windows.map(() => '---').join('|')}|\n`;
for (const r of results.E3) md += `| ${r.algo} | ${r.windows.map((v) => f(v)).join(' | ')} |\n`;
md += `\n## E4 — caminhantes (random_walk, random, TTL 64)\n\n| caminhantes | sucesso | msgs/busca | passos até achar |\n|---|---|---|---|\n`;
for (const r of results.E4) md += `| ${r.walkers} | ${pct(r.successRate)} | ${f(r.msgs)} | ${f(r.steps)} |\n`;
md += `\n## E5 — recurso inexistente (TTL 16)\n\n| topologia | algoritmo | msgs/busca | nós envolvidos |\n|---|---|---|---|\n`;
for (const r of results.E5) md += `| ${r.type} | ${r.algo} | ${f(r.msgs)} | ${f(r.nodes)} |\n`;
fs.writeFileSync(path.join(OUT, 'results.md'), md);

const csv = ['type,algo,ttl,success_rate,msgs,msgs_sd,msgs_success,nodes,steps_to_find']
  .concat(results.E1.map((r) => [r.type, r.algo, r.ttl, r.successRate, r.msgs, r.msgsSd, r.msgsSuccess, r.nodes, r.steps].join(','))).join('\n');
fs.writeFileSync(path.join(OUT, 'e1.csv'), csv + '\n');
console.log('ok: resultados em', OUT);
