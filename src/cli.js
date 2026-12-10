#!/usr/bin/env node
'use strict';
// Interface de linha de comando do simulador de busca P2P.

const readline = require('readline');
const path = require('path');
const { loadConfigFile } = require('./config');
const { search, ALGOS } = require('./search');
const { createRng } = require('./rng');
const { writeViz } = require('./viz');
const { generate, TYPES } = require('./topologies');
const { serializeConfig, validateConfig } = require('./config');
const fs = require('fs');

const USAGE = `Uso:
  node src/cli.js <config.txt|config.json> [opções]

Opções:
  --validate                          apenas valida o arquivo e mostra um resumo da rede
  --search <no> <recurso|no> <ttl> [algo]  executa uma busca (pode ser repetida; caches persistem entre elas)
                                      <recurso|no>: id do recurso ou nó que o possui (ex.: n9); algo padrão: flooding
  --interactive, -i                   abre um console para executar várias buscas
  --seed <n>                          semente do gerador aleatório (padrão 1)
  --walkers <k>                       nº de caminhantes nos random walks (padrão 1)
  --no-stop                           não interrompe a contagem ao receber a 1ª resposta
  --json                              saída em JSON
  --viz <arquivo.html>                gera visualização/animação da rede e das buscas executadas
  --generate <tipo> <n> <arquivo>     gera uma rede de exemplo (${TYPES.join(', ')}) e sai
  --help, -h                          esta ajuda

Algoritmos (<algo>): ${ALGOS.join(', ')}
`;

function parseArgs(argv) {
  const o = { searches: [], seed: 1, walkers: 1, stop: true, json: false, interactive: false, validateOnly: false };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const need = (n) => {
      if (i + n >= argv.length) throw new Error(`a opção ${a} espera ${n} argumento(s)`);
      const vals = argv.slice(i + 1, i + 1 + n); i += n; return vals;
    };
    if (a === '--help' || a === '-h') o.help = true;
    else if (a === '--validate') o.validateOnly = true;
    else if (a === '--interactive' || a === '-i') o.interactive = true;
    else if (a === '--json') o.json = true;
    else if (a === '--no-stop') o.stop = false;
    else if (a === '--seed') o.seed = Number(need(1)[0]);
    else if (a === '--walkers') o.walkers = Number(need(1)[0]);
    else if (a === '--viz') o.viz = need(1)[0];
    else if (a === '--search') {
      const [node, resource, ttl] = need(3);
      const algo = ALGOS.includes(argv[i + 1]) ? argv[++i] : 'flooding';
      o.searches.push({ node, resource, ttl: /^-?\d+$/.test(ttl) ? parseInt(ttl, 10) : NaN, algo });
    }
    else if (a === '--generate') { const [type, n, out] = need(3); o.generate = { type, n: parseInt(n, 10), out }; }
    else if (a.startsWith('-')) throw new Error(`opção desconhecida: ${a}`);
    else rest.push(a);
  }
  o.config = rest[0];
  return o;
}

function formatResult(r) {
  const where = r.found
    ? `ENCONTRADO em ${r.holder} (${r.source === 'local' ? 'no próprio nó' : r.source === 'cache' ? 'via cache' : 'no nó dono do recurso'}), a ${r.distance} salto(s), informado no passo ${r.foundAtTick}`
    : 'NÃO encontrado';
  return [
    `busca: ${r.algo}  origem=${r.node}  recurso=${r.resource}  ttl=${r.ttl}`,
    `  resultado ........ ${where}`,
    `  mensagens totais . ${r.totalMessages}  (consultas: ${r.queryMessages}, respostas: ${r.hitMessages})`,
    `  nós envolvidos ... ${r.nodesInvolved}`,
  ].join('\n');
}

function summary(net) {
  const s = net.stats();
  return `Rede válida: ${s.nodes} nós, ${s.edges} arestas, grau mín/méd/máx = ${s.minDegree}/${s.avgDegree.toFixed(2)}/${s.maxDegree}, ${s.resources} recursos distintos.`;
}

function runSearch(net, spec, o, rng, runs) {
  const resolved = net.resolveResource(spec.resource);
  if (resolved !== spec.resource) {
    console.log(`(${spec.resource} possui ${resolved}: buscando ${resolved})`);
    spec = { ...spec, resource: resolved };
  }
  if (!net.allResources().includes(spec.resource)) {
    console.error(`aviso: o recurso '${spec.resource}' não existe em nenhum nó da rede`);
  }
  const r = search(net, spec, rng, { stopOnFound: o.stop, walkers: o.walkers, trace: !!o.viz });
  runs.push(r);
  if (o.json) { const { events, ...rest } = r; console.log(JSON.stringify(rest)); } else console.log(formatResult(r));
  return r;
}

async function repl(net, o, rng, runs) {
  console.log('Console interativo. Comandos:\n  search <no> <recurso|no> <ttl> [algo]   ex.: search n4 n9 3\n  cache [no]    mostra os caches\n  clear         limpa os caches\n  info          resumo da rede\n  node <no>     vizinhos e recursos de um nó\n  quit');
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: 'p2p> ' });
  rl.prompt();
  for await (const line of rl) {
    const [cmd, ...a] = line.trim().split(/\s+/);
    try {
      if (!cmd) { /* nada */ }
      else if (cmd === 'quit' || cmd === 'exit') break;
      else if (cmd === 'search') {
        if (a.length !== 3 && a.length !== 4) throw new Error('uso: search <no> <recurso|no> <ttl> [algo]');
        runSearch(net, { node: a[0], resource: a[1], ttl: /^-?\d+$/.test(a[2]) ? parseInt(a[2], 10) : NaN, algo: a[3] || 'flooding' }, o, rng, runs);
      } else if (cmd === 'cache') {
        const list = a[0] ? [a[0]] : net.nodes;
        for (const n of list) {
          if (!net.hasNode(n)) throw new Error(`nó '${n}' não existe`);
          const c = net.caches.get(n);
          if (c.size) console.log(`${n}: ${[...c].map(([r, h]) => `${r}->${h}`).join(', ')}`);
        }
        console.log(`(${net.cacheSize()} entradas de cache no total)`);
      } else if (cmd === 'clear') { net.clearCaches(); console.log('caches limpos'); }
      else if (cmd === 'info') console.log(summary(net));
      else if (cmd === 'node') {
        if (!net.hasNode(a[0])) throw new Error(`nó '${a[0]}' não existe`);
        console.log(`${a[0]}: vizinhos=[${net.neighbors(a[0]).join(', ')}] recursos=[${[...net.resources.get(a[0])].join(', ')}]`);
      } else console.log(`comando desconhecido: ${cmd}`);
    } catch (e) { console.log(`erro: ${e.message}`); }
    rl.prompt();
  }
  rl.close();
}

async function main() {
  let o;
  try { o = parseArgs(process.argv.slice(2)); } catch (e) { console.error(`erro: ${e.message}\n\n${USAGE}`); process.exit(2); }
  if (o.help || (!o.config && !o.generate)) { console.log(USAGE); process.exit(o.help ? 0 : 2); }

  if (o.generate) {
    const cfg = generate({ type: o.generate.type, n: o.generate.n, seed: o.seed });
    const v = validateConfig(cfg);
    if (!v.ok) { console.error('rede gerada inválida:\n' + v.errors.join('\n')); process.exit(1); }
    fs.mkdirSync(path.dirname(path.resolve(o.generate.out)), { recursive: true });
    fs.writeFileSync(o.generate.out, serializeConfig(cfg), 'utf8');
    console.log(`rede '${o.generate.type}' com ${o.generate.n} nós salva em ${o.generate.out}`);
    return;
  }

  if (!fs.existsSync(o.config)) { console.error(`erro: arquivo '${o.config}' não encontrado`); process.exit(2); }
  const res = loadConfigFile(o.config);
  res.warnings.forEach((w) => console.error(`aviso: ${w}`));
  if (!res.ok) {
    console.error(`Arquivo de configuração INVÁLIDO (${res.errors.length} problema(s)):`);
    res.errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }
  const net = res.network;
  console.log(summary(net));
  if (o.validateOnly) return;

  const rng = createRng(o.seed);
  const runs = [];
  try {
    for (const s of o.searches) runSearch(net, s, o, rng, runs);
  } catch (e) { console.error(`erro: ${e.message}`); process.exit(2); }
  if (o.interactive) await repl(net, o, rng, runs);
  if (o.viz) {
    writeViz(o.viz, net, runs, `Rede P2P — ${path.basename(o.config)}`);
    console.log(`visualização gravada em ${o.viz}`);
  }
}

main().catch((e) => { console.error(`erro: ${e.message}`); process.exit(1); });
