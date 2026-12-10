# Busca em sistemas P2P não estruturados (Trabalho 7 — Computação Distribuída)

Simulador em Node.js (≥ 18, **sem dependências**) de uma rede P2P não estruturada com quatro algoritmos de busca:
`flooding`, `informed_flooding`, `random_walk` e `informed_random_walk`.

## Uso

```powershell
node src/cli.js examples/rede12.txt --validate
node src/cli.js examples/rede12.txt --search n1 r13 6 flooding
node src/cli.js examples/rede12.txt --search n1 r13 6 informed_flooding --search n1 r13 6 informed_flooding
node src/cli.js examples/rede12.txt --search n4 n9 3         # atalho: origem n4, recurso que está no n9, ttl 3, flooding
node src/cli.js examples/rede12.txt -i                       # console interativo
node src/cli.js examples/rede12.txt --search n1 r13 6 flooding --viz rede.html   # gráfico + animação
node src/cli.js --generate small_world 100 minha_rede.txt    # gera uma rede (ring, grid, random, small_world, scale_free)
```

Opções: `--seed N` (reprodutibilidade), `--walkers K` (caminhantes no random walk), `--no-stop` (não para na 1ª resposta), `--json`.

No lugar do recurso pode-se passar o nó que o possui (ex.: `n9` → `r14`) e o algoritmo é opcional (padrão `flooding`).

Console interativo: `search <no> <recurso|no> <ttl> [algo]` (ex.: `search n4 n9 3`), `cache [no]`, `clear`, `info`, `node <no>`, `quit`.

## Arquivo de configuração

Formato do enunciado (comentários com `#`) ou JSON equivalente (`examples/rede4.json`).
Validações: rede conexa, grau de cada nó entre `min_neighbors` e `max_neighbors`, nenhum nó sem recursos, sem laços.
Também verifica `num_nodes`, parâmetros ausentes e avisa sobre arestas duplicadas. Todos os erros são listados de uma vez
(exemplos inválidos em `examples/invalidos/`).

## Modelo de simulação (decisões de projeto)

* Tempo discreto: toda mensagem enviada no passo *t* é entregue em *t+1*.
* **TTL** = máximo de saltos da consulta; ao chegar a 0 o nó ainda verifica seus recursos, mas não retransmite. `ttl=0` não envia nada.
* **Flooding**: repassa a todos os vizinhos exceto o remetente; consultas duplicadas são descartadas na chegada (a mensagem já conta).
* **Random walk**: cada caminhante vai a um vizinho aleatório (evita voltar ao remetente se houver alternativa).
* Quem tem o recurso (ou, nas buscas informadas, a localização em cache) não retransmite e responde com uma mensagem que volta salto a salto pelo caminho reverso; **cada salto da resposta conta como mensagem**.
* **Busca informada**: a resposta grava `recurso → dono` no cache de todos os nós do caminho (inclusive a origem). Os caches persistem entre buscas na mesma execução. Buscas não informadas não alteram os caches.
* A busca termina quando a origem recebe a primeira resposta; contam-se todas as mensagens entregues até esse passo (inclusive consultas de flooding ainda em voo). Sem resposta, termina quando não há mais mensagens em trânsito.
* Saída: mensagens totais (consultas + respostas), nós envolvidos (origem incluída), salto/passo em que foi encontrado, origem da resposta (dono ou cache).
* Recurso no próprio nó (ou no cache da origem, nas informadas): resposta local, 0 mensagens.

## Testes e experimentos

```powershell
node --test tests/p2p.test.js          # 27 testes (inclui contagens de mensagens calculadas à mão)
node experiments/run.js                # gera experiments/results/{results.json,results.md,e1.csv}
cd slides; npm install; node build.js  # gera Trabalho7-Busca-P2P.pptx a partir dos resultados
```

Os experimentos usam 100 nós, 50 recursos, 10 instâncias × 300 buscas por configuração e comparam: algoritmo × topologia × TTL (E1), replicação (E2), aprendizado do cache (E3), nº de caminhantes (E4) e recurso inexistente (E5).
