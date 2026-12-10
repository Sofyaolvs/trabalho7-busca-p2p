'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { parseConfig, validateConfig, loadConfigFile } = require('../src/config');
const { Network } = require('../src/network');
const { search } = require('../src/search');
const { createRng } = require('../src/rng');
const { generate, TYPES } = require('../src/topologies');

function mkNet(edges, res) {
  const nodes = [...new Set(edges.flat().concat(Object.keys(res)))];
  const resources = new Map(Object.entries(res).map(([k, v]) => [k, new Set(v)]));
  return new Network({ nodes, edges, resources });
}
const validate = (text) => { const { cfg, errors } = parseConfig(text); return validateConfig(cfg, errors); };

const TRI = `num_nodes: 3
min_neighbors: 2
max_neighbors: 2
resources:
  n1: r1
  n2: r2
  n3: r3
edges:
  n1, n2
  n2, n3
  n3, n1
`;

// ---------- validação ----------
test('config válida é aceita', () => {
  const r = validate(TRI);
  assert.ok(r.ok, r.errors.join('; '));
  assert.strictEqual(r.network.nodes.length, 3);
});

test('exemplos do repositório', () => {
  assert.ok(loadConfigFile(path.join(__dirname, '../examples/rede12.txt')).ok);
  assert.ok(loadConfigFile(path.join(__dirname, '../examples/rede4.json')).ok);
  for (const f of ['particionada', 'laco', 'sem_recursos', 'graus']) {
    assert.ok(!loadConfigFile(path.join(__dirname, `../examples/invalidos/${f}.txt`)).ok, f);
  }
});

test('rede particionada é rejeitada', () => {
  const r = validate(TRI.replace('n3, n1', 'n3, n3x').replace('n3: r3', 'n3: r3\n  n3x: r9').replace('num_nodes: 3', 'num_nodes: 4'));
  assert.ok(!r.ok);
});

test('laço é rejeitado', () => {
  const r = validate(TRI + '  n2, n2\n');
  assert.ok(!r.ok);
  assert.match(r.errors.join('\n'), /ele mesmo/);
});

test('nó sem recursos é rejeitado', () => {
  const r = validate(TRI.replace('n3: r3', 'n3:'));
  assert.ok(!r.ok);
  assert.match(r.errors.join('\n'), /não possui recursos/);
});

test('nó que só aparece nas arestas (sem recursos) é rejeitado', () => {
  const r = validate(TRI.replace('n3: r3\n', '').replace('num_nodes: 3', 'num_nodes: 3'));
  assert.ok(!r.ok);
  assert.match(r.errors.join('\n'), /n3.*não possui recursos/);
});

test('limites de grau são verificados nos dois sentidos', () => {
  assert.match(validate(TRI.replace('max_neighbors: 2', 'max_neighbors: 1')).errors.join('\n'), /acima do máximo/);
  assert.match(validate(TRI.replace('min_neighbors: 2', 'min_neighbors: 3').replace('max_neighbors: 2', 'max_neighbors: 3')).errors.join('\n'), /abaixo do mínimo/);
});

test('num_nodes inconsistente e parâmetros ausentes', () => {
  assert.match(validate(TRI.replace('num_nodes: 3', 'num_nodes: 5')).errors.join('\n'), /num_nodes/);
  assert.ok(!validate(TRI.replace('min_neighbors: 2\n', '')).ok);
});

test('aresta duplicada gera aviso, não erro', () => {
  const r = validate(TRI + '  n2, n1\n');
  assert.ok(r.ok);
  assert.strictEqual(r.network.edges.length, 3);
  assert.ok(r.warnings.length === 1);
});

test('formato JSON equivalente', () => {
  const r = validate(JSON.stringify({ num_nodes: 3, min_neighbors: 2, max_neighbors: 2, resources: { n1: ['r1'], n2: 'r2', n3: ['r3'] }, edges: [['n1', 'n2'], ['n2', 'n3'], ['n3', 'n1']] }));
  assert.ok(r.ok, r.errors.join('; '));
});

// ---------- buscas (contagens calculadas à mão) ----------
test('flooding em cadeia: 3 consultas + 3 respostas', () => {
  const net = mkNet([['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4']], { n1: ['a'], n2: ['b'], n3: ['c'], n4: ['d'] });
  const r = search(net, { node: 'n1', resource: 'd', ttl: 5, algo: 'flooding' });
  assert.deepStrictEqual([r.found, r.holder, r.queryMessages, r.hitMessages, r.totalMessages, r.nodesInvolved, r.distance, r.foundAtTick],
    [true, 'n4', 3, 3, 6, 4, 3, 6]);
});

test('flooding em quadrado: duplicata é contada (2+2 consultas, 1+1 respostas)', () => {
  const net = mkNet([['n1', 'n2'], ['n1', 'n3'], ['n2', 'n4'], ['n3', 'n4']], { n1: ['a'], n2: ['b'], n3: ['c'], n4: ['d'] });
  const r = search(net, { node: 'n1', resource: 'd', ttl: 3, algo: 'flooding' });
  assert.strictEqual(r.queryMessages, 4);
  assert.strictEqual(r.hitMessages, 2);
  assert.strictEqual(r.totalMessages, 6);
  assert.strictEqual(r.nodesInvolved, 4);
});

test('TTL limita o alcance: ttl=2 não alcança nó a 3 saltos', () => {
  const net = mkNet([['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4']], { n1: ['a'], n2: ['b'], n3: ['c'], n4: ['d'] });
  const r = search(net, { node: 'n1', resource: 'd', ttl: 2, algo: 'flooding' });
  assert.strictEqual(r.found, false);
  assert.strictEqual(r.totalMessages, 2); // n1->n2, n2->n3
  const r3 = search(net, { node: 'n1', resource: 'd', ttl: 3, algo: 'flooding' });
  assert.strictEqual(r3.found, true);
});

test('ttl=1 só alcança vizinhos diretos, que ainda verificam seus recursos', () => {
  const net = mkNet([['n1', 'n2'], ['n2', 'n3']], { n1: ['a'], n2: ['b'], n3: ['c'] });
  const r = search(net, { node: 'n1', resource: 'b', ttl: 1, algo: 'flooding' });
  assert.deepStrictEqual([r.found, r.totalMessages], [true, 2]);
});

test('recurso no próprio nó: 0 mensagens', () => {
  const net = mkNet([['n1', 'n2']], { n1: ['a'], n2: ['b'] });
  for (const algo of ['flooding', 'informed_flooding', 'random_walk', 'informed_random_walk']) {
    const r = search(net, { node: 'n1', resource: 'a', ttl: 5, algo }, createRng(1));
    assert.deepStrictEqual([r.found, r.totalMessages, r.nodesInvolved, r.source], [true, 0, 1, 'local'], algo);
  }
});

test('recurso inexistente: busca termina sem encontrar, flooding gera tráfego finito', () => {
  const net = mkNet([['n1', 'n2'], ['n2', 'n3'], ['n3', 'n1']], { n1: ['a'], n2: ['b'], n3: ['c'] });
  const r = search(net, { node: 'n1', resource: 'zzz', ttl: 10, algo: 'flooding' });
  // n1->n2, n1->n3 (t1); n2->n3, n3->n2 (t2, duplicatas)
  assert.deepStrictEqual([r.found, r.totalMessages, r.nodesInvolved], [false, 4, 3]);
});

test('ttl=0 não envia mensagens', () => {
  const net = mkNet([['n1', 'n2']], { n1: ['a'], n2: ['b'] });
  const r = search(net, { node: 'n1', resource: 'b', ttl: 0, algo: 'flooding' });
  assert.deepStrictEqual([r.found, r.totalMessages], [false, 0]);
});

test('--no-stop: flooding continua até o fim e conta mais mensagens', () => {
  const net = mkNet([['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n5'], ['n5', 'n6']], { n1: ['a'], n2: ['b'], n3: ['c'], n4: ['d'], n5: ['e'], n6: ['f'] });
  const base = { node: 'n1', resource: 'b', ttl: 10, algo: 'flooding' };
  const stopped = search(net, base);
  const full = search(net, base, null, { stopOnFound: false });
  assert.ok(stopped.found && full.found);
  assert.ok(full.totalMessages >= stopped.totalMessages);
});

test('random walk é determinístico para uma mesma semente e respeita o TTL', () => {
  const g = generate({ type: 'random', n: 40, seed: 3 });
  const net = validateConfig(g).network;
  const a = search(net, { node: 'n1', resource: 'r1', ttl: 15, algo: 'random_walk' }, createRng(7));
  const b = search(net, { node: 'n1', resource: 'r1', ttl: 15, algo: 'random_walk' }, createRng(7));
  assert.deepStrictEqual(a, b);
  assert.ok(a.queryMessages <= 15);
});

test('random walk em cadeia: caminhante nunca volta quando há alternativa', () => {
  const net = mkNet([['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4']], { n1: ['a'], n2: ['b'], n3: ['c'], n4: ['d'] });
  const r = search(net, { node: 'n1', resource: 'd', ttl: 3, algo: 'random_walk' }, createRng(1));
  assert.deepStrictEqual([r.found, r.queryMessages, r.hitMessages], [true, 3, 3]);
});

test('multiple walkers enviam k consultas iniciais', () => {
  const net = mkNet([['n1', 'n2'], ['n1', 'n3'], ['n1', 'n4']], { n1: ['a'], n2: ['b'], n3: ['c'], n4: ['d'] });
  const r = search(net, { node: 'n1', resource: 'zzz', ttl: 1, algo: 'random_walk' }, createRng(1), { walkers: 3 });
  assert.strictEqual(r.totalMessages, 3);
});

// ---------- buscas informadas ----------
test('busca informada: resposta popula o cache do caminho e reduz custo futuro', () => {
  const net = mkNet([['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n5']], { n1: ['a'], n2: ['b'], n3: ['c'], n4: ['d'], n5: ['e'] });
  const first = search(net, { node: 'n1', resource: 'e', ttl: 6, algo: 'informed_flooding' });
  assert.strictEqual(first.totalMessages, 8);
  for (const n of ['n1', 'n2', 'n3', 'n4']) assert.strictEqual(net.cacheGet(n, 'e'), 'n5', n);
  // nova busca a partir de n1: já sabe onde está -> 0 mensagens
  const again = search(net, { node: 'n1', resource: 'e', ttl: 6, algo: 'informed_flooding' });
  assert.deepStrictEqual([again.found, again.totalMessages, again.source, again.holder], [true, 0, 'cache', 'n5']);
});

test('busca informada: nó intermediário com cache responde sem propagar', () => {
  const net = mkNet([['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n5'], ['n5', 'n6']], { n1: ['a'], n2: ['b'], n3: ['c'], n4: ['d'], n5: ['e'], n6: ['f'] });
  search(net, { node: 'n1', resource: 'f', ttl: 8, algo: 'informed_flooding' }); // popula n1..n5
  net.caches.get('n1').delete('f'); // origem desconhece
  const r = search(net, { node: 'n1', resource: 'f', ttl: 8, algo: 'informed_flooding' });
  // n1->n2 (1); n2 tem cache -> responde n2->n1 (1)
  assert.deepStrictEqual([r.found, r.source, r.totalMessages], [true, 'cache', 2]);
});

test('buscas não informadas não alteram os caches', () => {
  const net = mkNet([['n1', 'n2'], ['n2', 'n3']], { n1: ['a'], n2: ['b'], n3: ['c'] });
  search(net, { node: 'n1', resource: 'c', ttl: 5, algo: 'flooding' });
  assert.strictEqual(net.cacheSize(), 0);
});

test('busca informada nunca usa mais mensagens que a não informada na 1ª execução', () => {
  const net = validateConfig(generate({ type: 'random', n: 60, seed: 5 })).network;
  const rng = createRng(11);
  for (let i = 0; i < 30; i++) {
    const node = net.nodes[rng.int(net.nodes.length)];
    const resource = `r${rng.int(50) + 1}`;
    net.clearCaches();
    const plain = search(net, { node, resource, ttl: 6, algo: 'flooding' });
    const inf = search(net, { node, resource, ttl: 6, algo: 'informed_flooding' });
    assert.deepStrictEqual([inf.found, inf.totalMessages], [plain.found, plain.totalMessages]);
  }
});

test('entradas inválidas geram erro', () => {
  const net = mkNet([['n1', 'n2']], { n1: ['a'], n2: ['b'] });
  assert.throws(() => search(net, { node: 'x', resource: 'a', ttl: 1, algo: 'flooding' }), /não existe/);
  assert.throws(() => search(net, { node: 'n1', resource: 'a', ttl: -1, algo: 'flooding' }), /ttl/);
  assert.throws(() => search(net, { node: 'n1', resource: 'a', ttl: NaN, algo: 'flooding' }), /ttl/);
  assert.throws(() => search(net, { node: 'n1', resource: 'a', ttl: 1, algo: 'bfs' }), /algoritmo/);
});

// ---------- geradores ----------
test('todas as topologias geradas passam na validação', () => {
  for (const type of TYPES) {
    for (const seed of [1, 2, 3]) {
      const r = validateConfig(generate({ type, n: 100, seed }));
      assert.ok(r.ok, `${type}/${seed}: ${r.errors.join('; ')}`);
    }
  }
});

test('nome de nó no lugar do recurso: usa um recurso que só aquele nó possui', () => {
  const net = mkNet([['a', 'b'], ['b', 'c']], { a: ['x'], b: ['y'], c: ['x', 'z'] });
  assert.strictEqual(net.resolveResource('c'), 'z'); // 'x' também está em a; 'z' só em c
  assert.strictEqual(net.resolveResource('b'), 'y');
  assert.strictEqual(net.resolveResource('x'), 'x'); // id de recurso continua valendo
  assert.strictEqual(net.resolveResource('inexistente'), 'inexistente');
});
