'use strict';
// Leitura e validação do arquivo de configuração da rede P2P.
// Formatos aceitos: o formato texto do enunciado (estilo YAML) e JSON equivalente.

const fs = require('fs');

function splitList(s) {
  return s.split(',').map((x) => x.trim()).filter((x) => x.length > 0);
}

function parseText(text) {
  const cfg = { num_nodes: null, min_neighbors: null, max_neighbors: null, resources: [], edges: [] };
  const errors = [];
  let section = null;
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);

  lines.forEach((raw, idx) => {
    const lineNo = idx + 1;
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) return;

    const header = line.match(/^(num_nodes|min_neighbors|max_neighbors|resources|edges)\s*:\s*(.*)$/);
    if (header) {
      const [, key, value] = header;
      if (key === 'resources' || key === 'edges') {
        section = key;
        if (value) errors.push(`linha ${lineNo}: '${key}:' não deve ter valor na mesma linha`);
      } else {
        section = null;
        if (!/^-?\d+$/.test(value)) errors.push(`linha ${lineNo}: '${key}' deve ser um número inteiro (recebido '${value}')`);
        else cfg[key] = parseInt(value, 10);
      }
      return;
    }

    if (section === 'resources') {
      const m = line.match(/^([^:,\s]+)\s*:\s*(.*)$/);
      if (!m) { errors.push(`linha ${lineNo}: esperado '<no>: r1, r2, ...' mas veio '${line}'`); return; }
      cfg.resources.push([m[1], splitList(m[2])]);
    } else if (section === 'edges') {
      const parts = splitList(line);
      if (parts.length !== 2) { errors.push(`linha ${lineNo}: esperado '<no_a>, <no_b>' mas veio '${line}'`); return; }
      cfg.edges.push(parts);
    } else {
      errors.push(`linha ${lineNo}: conteúdo fora de uma seção reconhecida: '${line}'`);
    }
  });
  return { cfg, errors };
}

function parseJson(text) {
  const errors = [];
  let obj;
  try { obj = JSON.parse(text); } catch (e) { return { cfg: null, errors: [`JSON inválido: ${e.message}`] }; }
  const cfg = {
    num_nodes: obj.num_nodes ?? null,
    min_neighbors: obj.min_neighbors ?? null,
    max_neighbors: obj.max_neighbors ?? null,
    resources: [],
    edges: [],
  };
  const res = obj.resources;
  if (Array.isArray(res)) {
    errors.push("'resources' deve ser um objeto {no: [recursos]}");
  } else if (res && typeof res === 'object') {
    for (const [node, list] of Object.entries(res)) {
      const arr = Array.isArray(list) ? list.map(String) : splitList(String(list));
      cfg.resources.push([node, arr]);
    }
  }
  if (Array.isArray(obj.edges)) {
    for (const e of obj.edges) {
      const pair = Array.isArray(e) ? e.map(String) : splitList(String(e));
      if (pair.length !== 2) errors.push(`aresta inválida: ${JSON.stringify(e)}`);
      else cfg.edges.push(pair);
    }
  }
  return { cfg, errors };
}

/** Faz o parse (sem validar as regras da rede). */
function parseConfig(text) {
  const trimmed = text.replace(/^﻿/, '').trim();
  return trimmed.startsWith('{') ? parseJson(trimmed) : parseText(text);
}

/**
 * Valida a configuração segundo as regras do enunciado:
 *  1. rede não particionada;
 *  2. grau de cada nó entre min_neighbors e max_neighbors;
 *  3. nenhum nó sem recursos;
 *  4. nenhuma aresta de um nó para ele mesmo.
 * Além disso confere a consistência do próprio arquivo (num_nodes, nós desconhecidos, campos ausentes).
 * Retorna { ok, errors, warnings, network }.
 */
function validateConfig(cfg, parseErrors = []) {
  const errors = [...parseErrors];
  const warnings = [];
  if (!cfg) return { ok: false, errors, warnings, network: null };

  for (const key of ['num_nodes', 'min_neighbors', 'max_neighbors']) {
    if (!Number.isInteger(cfg[key])) errors.push(`parâmetro '${key}' ausente ou inválido`);
  }
  if (Number.isInteger(cfg.min_neighbors) && cfg.min_neighbors < 0) errors.push('min_neighbors não pode ser negativo');
  if (Number.isInteger(cfg.min_neighbors) && Number.isInteger(cfg.max_neighbors) && cfg.min_neighbors > cfg.max_neighbors) {
    errors.push(`min_neighbors (${cfg.min_neighbors}) é maior que max_neighbors (${cfg.max_neighbors})`);
  }

  // Recursos por nó
  const resources = new Map();
  for (const [node, list] of cfg.resources) {
    if (resources.has(node)) errors.push(`nó '${node}' aparece mais de uma vez em 'resources'`);
    resources.set(node, new Set([...(resources.get(node) || []), ...list]));
  }

  // Arestas (não direcionadas): self-loops são erro; duplicadas são aviso e descartadas
  const edgeKeys = new Set();
  const edges = [];
  const mentioned = new Set(resources.keys());
  for (const [a, b] of cfg.edges) {
    mentioned.add(a); mentioned.add(b);
    if (a === b) { errors.push(`aresta de '${a}' para ele mesmo (laço) não é permitida`); continue; }
    const k = a < b ? `${a}\u0000${b}` : `${b}\u0000${a}`;
    if (edgeKeys.has(k)) { warnings.push(`aresta duplicada '${a}, ${b}' ignorada`); continue; }
    edgeKeys.add(k);
    edges.push([a, b]);
  }

  // Conjunto de nós
  const nodes = [...mentioned];
  if (Number.isInteger(cfg.num_nodes) && nodes.length !== cfg.num_nodes) {
    errors.push(`num_nodes = ${cfg.num_nodes}, mas o arquivo referencia ${nodes.length} nós distintos`);
  }

  // Regra 3: nós sem recursos
  for (const n of nodes) {
    const r = resources.get(n);
    if (!r || r.size === 0) errors.push(`nó '${n}' não possui recursos`);
  }

  // Grafo
  const adj = new Map(nodes.map((n) => [n, new Set()]));
  for (const [a, b] of edges) { adj.get(a).add(b); adj.get(b).add(a); }

  // Regra 2: graus
  if (Number.isInteger(cfg.min_neighbors) && Number.isInteger(cfg.max_neighbors)) {
    for (const n of nodes) {
      const d = adj.get(n).size;
      if (d < cfg.min_neighbors) errors.push(`nó '${n}' tem ${d} vizinho(s), abaixo do mínimo (${cfg.min_neighbors})`);
      if (d > cfg.max_neighbors) errors.push(`nó '${n}' tem ${d} vizinho(s), acima do máximo (${cfg.max_neighbors})`);
    }
  }

  // Regra 1: conectividade
  if (nodes.length > 0) {
    const seen = new Set([nodes[0]]);
    const stack = [nodes[0]];
    while (stack.length) {
      const u = stack.pop();
      for (const v of adj.get(u)) if (!seen.has(v)) { seen.add(v); stack.push(v); }
    }
    if (seen.size !== nodes.length) {
      const unreachable = nodes.filter((n) => !seen.has(n));
      errors.push(`a rede está particionada: ${unreachable.length} nó(s) inalcançável(is) a partir de '${nodes[0]}' (${unreachable.slice(0, 8).join(', ')}${unreachable.length > 8 ? ', ...' : ''})`);
    }
  }

  if (errors.length) return { ok: false, errors, warnings, network: null };

  const { Network } = require('./network');
  return { ok: true, errors, warnings, network: new Network({ nodes, edges, resources, cfg }) };
}

function loadConfigFile(path) {
  const text = fs.readFileSync(path, 'utf8');
  const { cfg, errors } = parseConfig(text);
  return validateConfig(cfg, errors);
}

/** Serializa uma rede/descrição no formato texto do enunciado. */
function serializeConfig({ num_nodes, min_neighbors, max_neighbors, resources, edges }) {
  const out = [`num_nodes: ${num_nodes}`, `min_neighbors: ${min_neighbors}`, `max_neighbors: ${max_neighbors}`, 'resources:'];
  for (const [n, list] of resources) out.push(`    ${n}: ${[...list].join(', ')}`);
  out.push('edges:');
  for (const [a, b] of edges) out.push(`    ${a}, ${b}`);
  return out.join('\n') + '\n';
}

module.exports = { parseConfig, validateConfig, loadConfigFile, serializeConfig };
