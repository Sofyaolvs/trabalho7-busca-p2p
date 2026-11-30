'use strict';
const pptxgen = require('pptxgenjs');
const R = require('../experiments/results/results.json');

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9'; // 10 x 5.625
pres.title = 'Algoritmos de Busca em Sistemas P2P';

const NAVY = '12263F', TEAL = '1B7F8C', AMBER = 'F2A33A', LIGHT = 'F4F7FA', INK = '1E293B', MUTED = '64748B', WHITE = 'FFFFFF';
const HEAD = 'Cambria', BODY = 'Calibri';
const ALGO_COLORS = { flooding: '12263F', informed_flooding: '1B7F8C', random_walk: 'D9822B', informed_random_walk: 'B83B5E' };
const ALGOS = ['flooding', 'informed_flooding', 'random_walk', 'informed_random_walk'];
const TOPS = ['ring', 'grid', 'random', 'small_world', 'scale_free'];
const TOP_PT = { ring: 'anel', grid: 'grade', random: 'aleatória', small_world: 'mundo pequeno', scale_free: 'livre de escala' };

function base(title, n) {
  const s = pres.addSlide();
  s.background = { color: WHITE };
  s.addText(title, { x: 0.5, y: 0.3, w: 9, h: 0.7, fontFace: HEAD, fontSize: 28, bold: true, color: NAVY, margin: 0, isTextBox: true, valign: 'middle' });
  s.addText(String(n), { x: 9.0, y: 5.2, w: 0.5, h: 0.3, fontFace: BODY, fontSize: 10, color: MUTED, align: 'right', margin: 0, isTextBox: true });
  return s;
}
function card(s, x, y, w, h, head, body, color = TEAL) {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, fill: { color: LIGHT }, line: { color: 'E2E8F0', width: 0.75 }, rectRadius: 0.08 });
  s.addText(head, { x: x + 0.2, y: y + 0.12, w: w - 0.4, h: 0.4, fontFace: HEAD, fontSize: 16, bold: true, color, margin: 0, isTextBox: true });
  s.addText(body, { x: x + 0.2, y: y + 0.55, w: w - 0.4, h: h - 0.65, fontFace: BODY, fontSize: 13, color: INK, margin: 0, valign: 'top', isTextBox: true });
}
const bullets = (arr) => arr.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < arr.length - 1, paraSpaceAfter: 6 } }));
const f1 = (v) => v.toFixed(1);
const pct = (v) => `${Math.round(v * 100)}%`;
const E1 = (type, algo, ttl) => R.E1.find((r) => r.type === type && r.algo === algo && r.ttl === ttl);

const chartBase = {
  catAxisLabelFontFace: BODY, valAxisLabelFontFace: BODY, catAxisLabelFontSize: 11, valAxisLabelFontSize: 11,
  catAxisLabelColor: MUTED, valAxisLabelColor: MUTED, valGridLine: { color: 'E2E8F0', size: 0.75 }, catGridLine: { style: 'none' },
  showLegend: true, legendPos: 'b', legendFontFace: BODY, legendFontSize: 11, legendColor: INK,
  showCatAxisTitle: true, catAxisTitleFontSize: 11, catAxisTitleColor: MUTED, showValAxisTitle: true, valAxisTitleFontSize: 11, valAxisTitleColor: MUTED,
};

// 1. capa
{
  const s = pres.addSlide();
  s.background = { color: NAVY };
  s.addText('Computação Distribuída', { x: 0.7, y: 0.8, w: 8.6, h: 0.4, fontFace: BODY, fontSize: 16, color: AMBER, margin: 0, isTextBox: true });
  s.addText('Implementação de Algoritmos de Busca em Sistemas P2P', { x: 0.7, y: 1.3, w: 8.6, h: 1.6, fontFace: HEAD, fontSize: 38, bold: true, color: WHITE, margin: 0, valign: 'top', isTextBox: true });
  s.addText('Flooding, passeio aleatório e buscas informadas em redes não estruturadas', { x: 0.7, y: 3.1, w: 8.6, h: 0.6, fontFace: BODY, fontSize: 18, color: 'CBD5E1', margin: 0, isTextBox: true });
  s.addText('Trabalho 7 · Prof. Nabor C. Mendonça', { x: 0.7, y: 4.7, w: 8.6, h: 0.4, fontFace: BODY, fontSize: 14, color: 'CBD5E1', margin: 0, isTextBox: true });
}

// 2. equipe
{
  const s = base('Equipe', 2);
  const names = ['[Nome do integrante 1]', '[Nome do integrante 2]', '[Nome do integrante 3]', '[Nome do integrante 4 — se houver]'];
  names.forEach((n, i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.4 + Math.floor(i / 2) * 1.5;
    s.addShape(pres.ShapeType.roundRect, { x, y, w: 4.3, h: 1.2, fill: { color: LIGHT }, line: { color: 'E2E8F0', width: 0.75 }, rectRadius: 0.08 });
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.25, y: y + 0.25, w: 0.7, h: 0.7, fill: { color: TEAL } });
    s.addText(String(i + 1), { x: x + 0.25, y: y + 0.25, w: 0.7, h: 0.7, fontFace: HEAD, fontSize: 22, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
    s.addText(n, { x: x + 1.15, y: y + 0.25, w: 3, h: 0.7, fontFace: BODY, fontSize: 16, color: INK, valign: 'middle', margin: 0, isTextBox: true });
  });
  s.addText('Grupo de 3–4 alunos conforme o enunciado.', { x: 0.5, y: 4.6, w: 9, h: 0.4, fontFace: BODY, fontSize: 12, color: MUTED, margin: 0, isTextBox: true });
}

// 3. funcionalidades
{
  const s = base('O que o programa faz', 3);
  card(s, 0.5, 1.2, 4.3, 3.7, '1 · Carrega e valida a rede', bullets([
    'Entrada no formato do enunciado (ou JSON)',
    'Rede não particionada',
    'Grau de cada nó entre min e max',
    'Nenhum nó sem recursos',
    'Sem arestas de um nó para ele mesmo',
    'Relata todos os problemas de uma vez',
  ]));
  card(s, 5.2, 1.2, 4.3, 3.7, '2 · Executa buscas', bullets([
    'Parâmetros: node_id, resource_id, ttl, algo',
    'flooding · informed_flooding · random_walk · informed_random_walk',
    'Saída: mensagens totais (consultas + respostas) e nós envolvidos',
    'Opcionais: console interativo, gráfico e animação HTML da rede',
  ]), AMBER);
}

// 4. algoritmos
{
  const s = base('Algoritmos e modelo de mensagens', 4);
  card(s, 0.5, 1.2, 4.3, 1.75, 'Flooding', 'Cada nó repassa a consulta a todos os vizinhos (menos o remetente). Duplicatas são descartadas, mas já foram contadas.', NAVY);
  card(s, 5.2, 1.2, 4.3, 1.75, 'Random walk', 'Um caminhante vai a um vizinho aleatório por vez. Opção de k caminhantes em paralelo.', 'D9822B');
  card(s, 0.5, 3.15, 4.3, 1.75, 'Busca informada', 'Cada nó guarda um cache recurso → dono. A resposta que passa por ele o atualiza; quem tem a localização no cache responde sem propagar.', TEAL);
  card(s, 5.2, 3.15, 4.3, 1.75, 'Contagem', 'TTL decrementa a cada salto. A resposta volta pelo caminho reverso, salto a salto. Conta-se tudo até a origem receber a 1ª resposta.', 'B83B5E');
}

// 5. demo CLI
{
  const s = base('Uso e arquitetura', 5);
  s.addShape(pres.ShapeType.roundRect, { x: 0.5, y: 1.2, w: 5.3, h: 3.7, fill: { color: NAVY }, rectRadius: 0.08 });
  s.addText([
    { text: '$ node src/cli.js rede12.txt \\', options: { breakLine: true } },
    { text: '    --search n1 r13 6 flooding', options: { breakLine: true } },
    { text: '', options: { breakLine: true } },
    { text: 'resultado: ENCONTRADO em n8', options: { breakLine: true } },
    { text: 'mensagens totais: 20', options: { breakLine: true } },
    { text: '  (consultas 18, respostas 2)', options: { breakLine: true } },
    { text: 'nós envolvidos: 12', options: { breakLine: true } },
    { text: '', options: { breakLine: true } },
    { text: '$ node src/cli.js rede.txt -i', options: { breakLine: true } },
    { text: 'p2p> search n2 r17 5 informed_random_walk' },
  ], { x: 0.7, y: 1.35, w: 4.9, h: 3.4, fontFace: 'Courier New', fontSize: 12, color: 'E2E8F0', margin: 0, valign: 'top', isTextBox: true });
  s.addText('Módulos (Node.js, sem dependências)', { x: 6.1, y: 1.2, w: 3.4, h: 0.4, fontFace: HEAD, fontSize: 16, bold: true, color: TEAL, margin: 0, isTextBox: true });
  s.addText(bullets([
    'config.js: leitura e validação',
    'network.js: grafo + caches',
    'search.js: os 4 algoritmos',
    'viz.js: animação em HTML',
    'topologias.js: geradores',
    '27 testes automatizados',
  ]), { x: 6.1, y: 1.7, w: 3.4, h: 3.0, fontFace: BODY, fontSize: 14, color: INK, margin: 0, valign: 'top', isTextBox: true });
}

// 6. metodologia
{
  const s = base('Como comparamos', 6);
  const stats = [[`${R.params.N}`, 'nós por rede'], [`${R.params.NRES}`, 'recursos distintos'], [`${R.params.SEEDS} × ${R.params.QUERIES}`, 'instâncias × buscas'], ['5', 'topologias']];
  stats.forEach(([big, small], i) => {
    const x = 0.5 + i * 2.3;
    s.addShape(pres.ShapeType.roundRect, { x, y: 1.2, w: 2.1, h: 1.3, fill: { color: LIGHT }, line: { color: 'E2E8F0', width: 0.75 }, rectRadius: 0.08 });
    s.addText(big, { x, y: 1.3, w: 2.1, h: 0.7, fontFace: HEAD, fontSize: 30, bold: true, color: TEAL, align: 'center', margin: 0, isTextBox: true });
    s.addText(small, { x, y: 2.0, w: 2.1, h: 0.35, fontFace: BODY, fontSize: 12, color: MUTED, align: 'center', margin: 0, isTextBox: true });
  });
  s.addText(bullets([
    'Topologias: anel, grade, aleatória, mundo pequeno, livre de escala (todas validadas pelo próprio programa)',
    'Cada recurso fica em 2 nós; origem e recurso sorteados; mesma sequência para todos os algoritmos',
    'Métrica: mensagens totais até a origem ser informada (ou a busca terminar), taxa de sucesso e nós envolvidos',
    'Buscas informadas mantêm o cache ao longo das 300 buscas',
  ]), { x: 0.5, y: 2.85, w: 9, h: 2.2, fontFace: BODY, fontSize: 14, color: INK, margin: 0, valign: 'top', isTextBox: true });
}

// 7/8. gráficos de TTL (topologia aleatória)
const ttls = [...new Set(R.E1.map((r) => r.ttl))];
function ttlChart(n, title, key, fmt, valTitle, type = 'random') {
  const s = base(title, n);
  const data = ALGOS.map((a) => ({ name: a, labels: ttls.map(String), values: ttls.map((t) => (key === 'successRate' ? E1(type, a, t)[key] * 100 : E1(type, a, t)[key])) }));
  s.addChart(pres.charts.LINE, data, {
    x: 0.5, y: 1.1, w: 9, h: 3.9, ...chartBase, chartColors: ALGOS.map((a) => ALGO_COLORS[a]), lineSize: 2.5, lineDataSymbolSize: 7,
    catAxisTitle: 'TTL', valAxisTitle: valTitle, valAxisLabelFormatCode: fmt, ...(key === 'successRate' ? { valAxisMaxVal: 100, valAxisMinVal: 0 } : {}),
  });
  return s;
}
ttlChart(7, 'Taxa de sucesso × TTL (rede aleatória)', 'successRate', '0"%"', 'buscas bem-sucedidas (%)');
ttlChart(8, 'Mensagens por busca × TTL (rede aleatória)', 'msgs', '0', 'mensagens por busca');

// 9. tabela por topologia (TTL 16)
{
  const s = base('Topologias comparadas (TTL = 16)', 9);
  const H = (t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY }, align: 'center', valign: 'middle' } });
  const rows = [[H('Topologia'), ...ALGOS.map((a) => H(a.replace('_', ' ').replace('_', ' ')))]];
  TOPS.forEach((t, i) => {
    const fill = { color: i % 2 ? WHITE : LIGHT };
    rows.push([{ text: `${TOP_PT[t]} (${R.topologies[t].edges} arestas)`, options: { bold: true, fill, color: INK } },
      ...ALGOS.map((a) => { const r = E1(t, a, 16); return { text: `${f1(r.msgs)} msgs · ${pct(r.successRate)}`, options: { align: 'center', fill, color: INK } }; })]);
  });
  s.addTable(rows, { x: 0.5, y: 1.2, w: 9, colW: [2.4, 1.65, 1.65, 1.65, 1.65], rowH: 0.5, fontFace: BODY, fontSize: 12, border: { type: 'solid', color: 'E2E8F0', pt: 0.75 } });
  s.addText('Cada célula: mensagens médias por busca · taxa de sucesso. O custo do flooding cresce com o número de arestas; o random walk gasta no máximo TTL mensagens de consulta, mas pode falhar.', { x: 0.5, y: 4.3, w: 9, h: 0.7, fontFace: BODY, fontSize: 13, color: MUTED, margin: 0, valign: 'top', isTextBox: true });
}

// 10. aprendizado do cache
{
  const s = base('O cache reduz o custo ao longo do tempo', 10);
  const labels = R.E3[0].windows.map((_, i) => `${i * 100 + 1}–${(i + 1) * 100}`);
  s.addChart(pres.charts.LINE, R.E3.map((r) => ({ name: r.algo, labels, values: r.windows })), {
    x: 0.5, y: 1.1, w: 6.2, h: 3.9, ...chartBase, chartColors: ALGOS.map((a) => ALGO_COLORS[a]), lineSize: 2.5, lineDataSymbolSize: 6,
    catAxisTitle: 'janela de buscas', valAxisTitle: 'mensagens por busca', catAxisLabelFontSize: 9,
  });
  const fl = R.E3.find((r) => r.algo === 'flooding').windows, inf = R.E3.find((r) => r.algo === 'informed_flooding').windows;
  s.addText(String(Math.round((1 - inf[9] / fl[9]) * 100)) + '%', { x: 7.0, y: 1.4, w: 2.5, h: 0.9, fontFace: HEAD, fontSize: 48, bold: true, color: TEAL, margin: 0, isTextBox: true });
  s.addText('menos mensagens no flooding informado nas últimas 100 de 1000 buscas, em relação ao flooding puro', { x: 7.0, y: 2.3, w: 2.5, h: 1.3, fontFace: BODY, fontSize: 13, color: INK, margin: 0, valign: 'top', isTextBox: true });
  s.addText('Rede aleatória, TTL 16, 50 recursos.', { x: 7.0, y: 3.8, w: 2.5, h: 0.6, fontFace: BODY, fontSize: 11, color: MUTED, margin: 0, valign: 'top', isTextBox: true });
}

// 11. replicação
{
  const s = base('Mais réplicas, menos mensagens', 11);
  const reps = [...new Set(R.E2.map((r) => r.replication))];
  s.addChart(pres.charts.BAR, ALGOS.map((a) => ({ name: a, labels: reps.map((r) => `${r} nó(s)`), values: reps.map((rp) => R.E2.find((x) => x.algo === a && x.replication === rp).msgs) })), {
    x: 0.5, y: 1.1, w: 6.2, h: 3.9, barDir: 'col', barGapWidthPct: 60, ...chartBase, chartColors: ALGOS.map((a) => ALGO_COLORS[a]),
    catAxisTitle: 'nós que possuem cada recurso', valAxisTitle: 'mensagens por busca',
  });
  const rw1 = R.E2.find((x) => x.algo === 'random_walk' && x.replication === 1), rw20 = R.E2.find((x) => x.algo === 'random_walk' && x.replication === 20);
  s.addText(bullets([
    `Random walk, TTL 16: sucesso de ${pct(rw1.successRate)} com 1 réplica contra ${pct(rw20.successRate)} com 20`,
    'Flooding sempre encontra (TTL 16 cobre a rede), mas o custo cai quase 4× com muitas réplicas',
  ]), { x: 7.0, y: 1.4, w: 2.5, h: 3.4, fontFace: BODY, fontSize: 13, color: INK, margin: 0, valign: 'top', isTextBox: true });
}

// 12. caminhantes + inexistente
{
  const s = base('Caminhantes e recurso inexistente', 12);
  const H = (t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY }, align: 'center' } });
  const t1 = [[H('caminhantes'), H('sucesso'), H('msgs/busca'), H('passos até achar')]];
  R.E4.forEach((r, i) => { const fill = { color: i % 2 ? WHITE : LIGHT }; t1.push([r.walkers, pct(r.successRate), f1(r.msgs), f1(r.steps)].map((v) => ({ text: String(v), options: { align: 'center', fill, color: INK } }))); });
  s.addText('Random walk, TTL 64 (rede aleatória)', { x: 0.5, y: 1.1, w: 4.4, h: 0.4, fontFace: HEAD, fontSize: 15, bold: true, color: TEAL, margin: 0, isTextBox: true });
  s.addTable(t1, { x: 0.5, y: 1.55, w: 4.4, colW: [1.1, 0.9, 1.1, 1.3], rowH: 0.42, fontFace: BODY, fontSize: 12, border: { type: 'solid', color: 'E2E8F0', pt: 0.75 } });
  const t2 = [[H('topologia'), H('flooding'), H('random walk')]];
  TOPS.forEach((t, i) => {
    const fill = { color: i % 2 ? WHITE : LIGHT };
    const a = R.E5.find((r) => r.type === t && r.algo === 'flooding'), b = R.E5.find((r) => r.type === t && r.algo === 'random_walk');
    t2.push([{ text: TOP_PT[t], options: { bold: true, fill, color: INK } }, { text: f1(a.msgs), options: { align: 'center', fill, color: INK } }, { text: f1(b.msgs), options: { align: 'center', fill, color: INK } }]);
  });
  s.addText('Recurso inexistente, TTL 16 (msgs/busca)', { x: 5.2, y: 1.1, w: 4.3, h: 0.4, fontFace: HEAD, fontSize: 15, bold: true, color: TEAL, margin: 0, isTextBox: true });
  s.addTable(t2, { x: 5.2, y: 1.55, w: 4.3, colW: [1.7, 1.2, 1.4], rowH: 0.42, fontFace: BODY, fontSize: 12, border: { type: 'solid', color: 'E2E8F0', pt: 0.75 } });
  s.addText('Mais caminhantes encontram o recurso em menos passos, ao custo de mais mensagens. Num recurso que não existe, o flooding varre toda a rede (menos no anel, onde o TTL 16 limita o alcance); o random walk custa exatamente o TTL.', { x: 0.5, y: 4.3, w: 9, h: 0.8, fontFace: BODY, fontSize: 13, color: MUTED, margin: 0, valign: 'top', isTextBox: true });
}

// 13. conclusões
{
  const s = pres.addSlide();
  s.background = { color: NAVY };
  s.addText('Conclusões', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontFace: HEAD, fontSize: 32, bold: true, color: WHITE, margin: 0, isTextBox: true });
  const rnd = (a, t) => E1('random', a, t);
  s.addText(bullets([
    `Flooding é rápido e confiável, mas caro: ${f1(rnd('flooding', 16).msgs)} msgs/busca na rede aleatória, e quase a rede toda envolvida`,
    `Random walk gasta poucas mensagens (${f1(rnd('random_walk', 16).msgs)}), porém com sucesso de só ${pct(rnd('random_walk', 16).successRate)} em TTL 16`,
    `O cache melhora ambos: flooding cai para ${f1(rnd('informed_flooding', 16).msgs)} msgs e o random walk sobe para ${pct(rnd('informed_random_walk', 16).successRate)} de sucesso`,
    'A topologia importa: o custo do flooding acompanha o número de arestas; o anel torna tudo lento',
    'O TTL é o botão que equilibra custo e alcance',
  ]), { x: 0.7, y: 1.4, w: 8.6, h: 3.4, fontFace: BODY, fontSize: 16, color: 'E2E8F0', margin: 0, valign: 'top', isTextBox: true });
}

// 14. demo
{
  const s = base('Roteiro da demonstração ao vivo', 14);
  const steps = [['Validar', 'rede válida e as 4 inválidas (partição, laço, sem recursos, graus)'], ['Buscar', 'flooding × random walk na rede de 12 nós'], ['Aprender', 'repetir a busca informada e ver o cache zerar o custo'], ['Animar', 'abrir o HTML com --viz e reproduzir as mensagens']];
  steps.forEach(([h, t], i) => {
    const y = 1.2 + i * 0.95;
    s.addShape(pres.ShapeType.ellipse, { x: 0.5, y, w: 0.6, h: 0.6, fill: { color: i % 2 ? AMBER : TEAL } });
    s.addText(String(i + 1), { x: 0.5, y, w: 0.6, h: 0.6, fontFace: HEAD, fontSize: 18, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
    s.addText([{ text: h + ' — ', options: { bold: true, color: NAVY } }, { text: t, options: { color: INK } }], { x: 1.3, y, w: 8.2, h: 0.6, fontFace: BODY, fontSize: 16, valign: 'middle', margin: 0, isTextBox: true });
  });
}

pres.writeFile({ fileName: 'Trabalho7-Busca-P2P.pptx' }).then((f) => console.log('gerado', f));
