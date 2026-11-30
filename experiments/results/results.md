# Resultados dos experimentos

Parâmetros: 100 nós, 50 recursos distintos, replicação 2 nós/recurso (padrão), 10 instâncias × 300 buscas por configuração (origem e recurso sorteados uniformemente; a mesma sequência de buscas é usada para todos os algoritmos).

## E1 — algoritmo × topologia × TTL

### ring

| algoritmo | TTL | sucesso | msgs/busca | msgs (só sucessos) | nós envolvidos |
|---|---|---|---|---|---|
| flooding | 2 | 13% | 4.0 | 3.9 | 4.8 |
| flooding | 4 | 21% | 7.8 | 7.2 | 8.4 |
| flooding | 6 | 30% | 11.6 | 10.7 | 11.6 |
| flooding | 8 | 39% | 15.2 | 14.1 | 14.6 |
| flooding | 12 | 53% | 22.1 | 20.5 | 19.9 |
| flooding | 16 | 65% | 28.2 | 26.0 | 24.2 |
| flooding | 32 | 92% | 46.4 | 44.9 | 34.6 |
| flooding | 64 | 100% | 56.7 | 56.7 | 38.6 |
| informed_flooding | 2 | 13% | 4.0 | 3.8 | 4.8 |
| informed_flooding | 4 | 23% | 7.7 | 6.9 | 8.3 |
| informed_flooding | 6 | 33% | 11.3 | 9.8 | 11.3 |
| informed_flooding | 8 | 42% | 14.5 | 12.5 | 13.9 |
| informed_flooding | 12 | 59% | 19.8 | 17.0 | 17.8 |
| informed_flooding | 16 | 72% | 23.7 | 20.5 | 20.2 |
| informed_flooding | 32 | 97% | 28.6 | 27.5 | 21.1 |
| informed_flooding | 64 | 100% | 27.6 | 27.6 | 19.1 |
| random_walk | 2 | 8% | 2.0 | 1.9 | 2.9 |
| random_walk | 4 | 12% | 4.0 | 3.9 | 4.7 |
| random_walk | 6 | 17% | 6.0 | 6.0 | 6.5 |
| random_walk | 8 | 22% | 7.9 | 7.6 | 8.1 |
| random_walk | 12 | 32% | 11.8 | 11.5 | 11.0 |
| random_walk | 16 | 40% | 15.6 | 15.0 | 13.6 |
| random_walk | 32 | 64% | 29.6 | 28.2 | 21.5 |
| random_walk | 64 | 92% | 48.7 | 47.4 | 27.9 |
| informed_random_walk | 2 | 8% | 2.0 | 1.9 | 2.9 |
| informed_random_walk | 4 | 13% | 4.0 | 3.8 | 4.7 |
| informed_random_walk | 6 | 19% | 5.9 | 5.4 | 6.4 |
| informed_random_walk | 8 | 25% | 7.8 | 7.2 | 7.9 |
| informed_random_walk | 12 | 35% | 11.2 | 9.8 | 10.5 |
| informed_random_walk | 16 | 45% | 14.1 | 11.9 | 12.4 |
| informed_random_walk | 32 | 77% | 21.9 | 18.9 | 15.6 |
| informed_random_walk | 64 | 98% | 22.6 | 21.5 | 13.0 |

### grid

| algoritmo | TTL | sucesso | msgs/busca | msgs (só sucessos) | nós envolvidos |
|---|---|---|---|---|---|
| flooding | 2 | 28% | 13.0 | 13.1 | 10.6 |
| flooding | 4 | 60% | 48.5 | 48.0 | 26.5 |
| flooding | 6 | 81% | 88.3 | 87.4 | 41.7 |
| flooding | 8 | 93% | 120.1 | 119.0 | 53.0 |
| flooding | 12 | 100% | 149.9 | 149.8 | 62.3 |
| flooding | 16 | 100% | 154.6 | 154.6 | 63.6 |
| flooding | 32 | 100% | 154.7 | 154.7 | 63.7 |
| flooding | 64 | 100% | 154.7 | 154.7 | 63.7 |
| informed_flooding | 2 | 31% | 12.9 | 12.9 | 10.5 |
| informed_flooding | 4 | 70% | 42.4 | 40.1 | 23.3 |
| informed_flooding | 6 | 92% | 62.3 | 59.8 | 30.2 |
| informed_flooding | 8 | 98% | 70.5 | 69.4 | 32.5 |
| informed_flooding | 12 | 100% | 76.2 | 76.2 | 33.9 |
| informed_flooding | 16 | 100% | 77.2 | 77.2 | 34.1 |
| informed_flooding | 32 | 100% | 77.3 | 77.3 | 34.2 |
| informed_flooding | 64 | 100% | 77.3 | 77.3 | 34.2 |
| random_walk | 2 | 8% | 2.0 | 2.0 | 2.9 |
| random_walk | 4 | 13% | 4.0 | 3.8 | 4.6 |
| random_walk | 6 | 18% | 5.9 | 5.4 | 6.1 |
| random_walk | 8 | 21% | 7.8 | 6.9 | 7.5 |
| random_walk | 12 | 27% | 11.4 | 9.6 | 9.8 |
| random_walk | 16 | 34% | 14.8 | 12.5 | 11.8 |
| random_walk | 32 | 52% | 26.1 | 20.7 | 17.4 |
| random_walk | 64 | 73% | 41.7 | 33.6 | 23.6 |
| informed_random_walk | 2 | 9% | 2.0 | 2.1 | 2.9 |
| informed_random_walk | 4 | 15% | 4.0 | 3.6 | 4.6 |
| informed_random_walk | 6 | 20% | 5.8 | 5.0 | 6.0 |
| informed_random_walk | 8 | 26% | 7.6 | 6.3 | 7.2 |
| informed_random_walk | 12 | 36% | 10.8 | 8.6 | 9.1 |
| informed_random_walk | 16 | 46% | 13.4 | 10.4 | 10.4 |
| informed_random_walk | 32 | 71% | 19.2 | 13.9 | 12.5 |
| informed_random_walk | 64 | 91% | 21.6 | 17.1 | 12.3 |

### random

| algoritmo | TTL | sucesso | msgs/busca | msgs (só sucessos) | nós envolvidos |
|---|---|---|---|---|---|
| flooding | 2 | 43% | 19.9 | 22.3 | 18.7 |
| flooding | 4 | 99% | 166.0 | 166.4 | 78.8 |
| flooding | 6 | 100% | 238.3 | 238.3 | 85.9 |
| flooding | 8 | 100% | 238.5 | 238.5 | 85.9 |
| flooding | 12 | 100% | 238.5 | 238.5 | 85.9 |
| flooding | 16 | 100% | 238.5 | 238.5 | 85.9 |
| flooding | 32 | 100% | 238.5 | 238.5 | 85.9 |
| flooding | 64 | 100% | 238.5 | 238.5 | 85.9 |
| informed_flooding | 2 | 57% | 19.2 | 20.6 | 17.8 |
| informed_flooding | 4 | 100% | 96.0 | 95.9 | 50.4 |
| informed_flooding | 6 | 100% | 117.5 | 117.5 | 52.1 |
| informed_flooding | 8 | 100% | 117.5 | 117.5 | 52.1 |
| informed_flooding | 12 | 100% | 117.5 | 117.5 | 52.1 |
| informed_flooding | 16 | 100% | 117.5 | 117.5 | 52.1 |
| informed_flooding | 32 | 100% | 117.5 | 117.5 | 52.1 |
| informed_flooding | 64 | 100% | 117.5 | 117.5 | 52.1 |
| random_walk | 2 | 9% | 2.0 | 2.1 | 2.9 |
| random_walk | 4 | 13% | 4.0 | 3.8 | 4.7 |
| random_walk | 6 | 16% | 6.0 | 5.9 | 6.4 |
| random_walk | 8 | 22% | 7.9 | 7.6 | 7.9 |
| random_walk | 12 | 31% | 11.7 | 11.0 | 10.6 |
| random_walk | 16 | 36% | 15.1 | 13.5 | 13.0 |
| random_walk | 32 | 57% | 26.5 | 22.3 | 19.7 |
| random_walk | 64 | 80% | 39.3 | 33.2 | 25.4 |
| informed_random_walk | 2 | 9% | 2.0 | 2.0 | 2.9 |
| informed_random_walk | 4 | 15% | 4.0 | 3.7 | 4.7 |
| informed_random_walk | 6 | 23% | 5.9 | 5.4 | 6.2 |
| informed_random_walk | 8 | 32% | 7.5 | 6.5 | 7.3 |
| informed_random_walk | 12 | 52% | 10.2 | 8.5 | 8.7 |
| informed_random_walk | 16 | 62% | 12.3 | 9.9 | 9.8 |
| informed_random_walk | 32 | 85% | 14.7 | 11.8 | 10.4 |
| informed_random_walk | 64 | 95% | 16.0 | 13.4 | 10.3 |

### small_world

| algoritmo | TTL | sucesso | msgs/busca | msgs (só sucessos) | nós envolvidos |
|---|---|---|---|---|---|
| flooding | 2 | 28% | 16.0 | 15.4 | 11.0 |
| flooding | 4 | 71% | 62.2 | 62.2 | 34.0 |
| flooding | 6 | 96% | 140.2 | 140.1 | 61.4 |
| flooding | 8 | 100% | 188.4 | 188.3 | 71.8 |
| flooding | 12 | 100% | 198.8 | 198.8 | 73.3 |
| flooding | 16 | 100% | 198.9 | 198.9 | 73.3 |
| flooding | 32 | 100% | 198.9 | 198.9 | 73.3 |
| flooding | 64 | 100% | 198.9 | 198.9 | 73.3 |
| informed_flooding | 2 | 32% | 15.9 | 15.1 | 10.8 |
| informed_flooding | 4 | 86% | 50.1 | 48.5 | 27.1 |
| informed_flooding | 6 | 99% | 82.0 | 81.5 | 37.3 |
| informed_flooding | 8 | 100% | 95.2 | 95.1 | 39.6 |
| informed_flooding | 12 | 100% | 97.7 | 97.7 | 40.0 |
| informed_flooding | 16 | 100% | 97.8 | 97.8 | 40.0 |
| informed_flooding | 32 | 100% | 97.8 | 97.8 | 40.0 |
| informed_flooding | 64 | 100% | 97.8 | 97.8 | 40.0 |
| random_walk | 2 | 9% | 2.0 | 2.0 | 2.9 |
| random_walk | 4 | 12% | 4.0 | 3.6 | 4.5 |
| random_walk | 6 | 17% | 5.9 | 5.2 | 5.8 |
| random_walk | 8 | 19% | 7.7 | 6.4 | 7.0 |
| random_walk | 12 | 27% | 11.2 | 8.9 | 9.0 |
| random_walk | 16 | 31% | 14.7 | 12.0 | 10.9 |
| random_walk | 32 | 48% | 26.2 | 20.0 | 16.2 |
| random_walk | 64 | 68% | 42.7 | 32.7 | 22.4 |
| informed_random_walk | 2 | 9% | 2.0 | 2.0 | 2.9 |
| informed_random_walk | 4 | 14% | 3.9 | 3.4 | 4.4 |
| informed_random_walk | 6 | 19% | 5.8 | 4.9 | 5.7 |
| informed_random_walk | 8 | 23% | 7.5 | 6.0 | 6.8 |
| informed_random_walk | 12 | 33% | 10.6 | 7.7 | 8.5 |
| informed_random_walk | 16 | 43% | 13.3 | 9.7 | 9.5 |
| informed_random_walk | 32 | 69% | 19.7 | 14.2 | 11.9 |
| informed_random_walk | 64 | 88% | 23.3 | 17.9 | 12.3 |

### scale_free

| algoritmo | TTL | sucesso | msgs/busca | msgs (só sucessos) | nós envolvidos |
|---|---|---|---|---|---|
| flooding | 2 | 52% | 29.6 | 37.0 | 25.5 |
| flooding | 4 | 100% | 214.3 | 214.3 | 87.8 |
| flooding | 6 | 100% | 245.4 | 245.4 | 90.0 |
| flooding | 8 | 100% | 245.4 | 245.4 | 90.0 |
| flooding | 12 | 100% | 245.4 | 245.4 | 90.0 |
| flooding | 16 | 100% | 245.4 | 245.4 | 90.0 |
| flooding | 32 | 100% | 245.4 | 245.4 | 90.0 |
| flooding | 64 | 100% | 245.4 | 245.4 | 90.0 |
| informed_flooding | 2 | 72% | 24.7 | 26.2 | 21.2 |
| informed_flooding | 4 | 100% | 90.4 | 90.4 | 44.9 |
| informed_flooding | 6 | 100% | 97.7 | 97.7 | 45.4 |
| informed_flooding | 8 | 100% | 97.7 | 97.7 | 45.4 |
| informed_flooding | 12 | 100% | 97.7 | 97.7 | 45.4 |
| informed_flooding | 16 | 100% | 97.7 | 97.7 | 45.4 |
| informed_flooding | 32 | 100% | 97.7 | 97.7 | 45.4 |
| informed_flooding | 64 | 100% | 97.7 | 97.7 | 45.4 |
| random_walk | 2 | 8% | 2.0 | 2.2 | 2.9 |
| random_walk | 4 | 13% | 4.0 | 3.8 | 4.7 |
| random_walk | 6 | 16% | 6.0 | 5.9 | 6.4 |
| random_walk | 8 | 22% | 7.9 | 7.5 | 7.8 |
| random_walk | 12 | 29% | 11.6 | 10.5 | 10.5 |
| random_walk | 16 | 36% | 14.9 | 13.0 | 12.6 |
| random_walk | 32 | 54% | 25.8 | 20.6 | 18.8 |
| random_walk | 64 | 77% | 38.3 | 30.6 | 24.1 |
| informed_random_walk | 2 | 8% | 2.0 | 2.1 | 2.9 |
| informed_random_walk | 4 | 16% | 4.0 | 3.9 | 4.6 |
| informed_random_walk | 6 | 26% | 5.8 | 5.4 | 6.0 |
| informed_random_walk | 8 | 35% | 7.4 | 6.3 | 7.1 |
| informed_random_walk | 12 | 51% | 9.9 | 7.9 | 8.5 |
| informed_random_walk | 16 | 65% | 11.2 | 8.6 | 8.9 |
| informed_random_walk | 32 | 81% | 14.0 | 9.9 | 10.1 |
| informed_random_walk | 64 | 93% | 15.1 | 11.5 | 9.7 |

## E2 — replicação (random, TTL 16)

| nós/recurso | algoritmo | sucesso | msgs/busca |
|---|---|---|---|
| 1 | flooding | 100% | 249.3 |
| 1 | informed_flooding | 100% | 123.8 |
| 1 | random_walk | 31% | 15.1 |
| 1 | informed_random_walk | 54% | 12.7 |
| 2 | flooding | 100% | 238.5 |
| 2 | informed_flooding | 100% | 117.5 |
| 2 | random_walk | 36% | 15.1 |
| 2 | informed_random_walk | 62% | 12.3 |
| 5 | flooding | 100% | 189.5 |
| 5 | informed_flooding | 100% | 97.2 |
| 5 | random_walk | 60% | 14.1 |
| 5 | informed_random_walk | 79% | 10.3 |
| 10 | flooding | 100% | 125.7 |
| 10 | informed_flooding | 100% | 70.8 |
| 10 | random_walk | 85% | 11.6 |
| 10 | informed_random_walk | 93% | 7.9 |
| 20 | flooding | 100% | 62.4 |
| 20 | informed_flooding | 100% | 41.4 |
| 20 | random_walk | 98% | 7.3 |
| 20 | informed_random_walk | 99% | 5.5 |

## E3 — aprendizado do cache (random, TTL 16, msgs/busca por janela de 100 buscas)

| algoritmo | 1–100 | 101–200 | 201–300 | 301–400 | 401–500 | 501–600 | 601–700 | 701–800 | 801–900 | 901–1000 |
|---|---|---|---|---|---|---|---|---|---|---|
| flooding | 238.9 | 239.5 | 237.3 | 234.3 | 234.3 | 238.4 | 241.9 | 236.4 | 241.2 | 239.2 |
| informed_flooding | 181.7 | 102.9 | 67.9 | 42.3 | 31.4 | 26.5 | 20.1 | 15.7 | 14.6 | 11.2 |
| random_walk | 15.3 | 15.0 | 15.0 | 15.1 | 15.1 | 15.3 | 15.4 | 15.2 | 15.2 | 15.1 |
| informed_random_walk | 14.3 | 12.1 | 10.4 | 7.7 | 6.8 | 5.9 | 4.7 | 3.9 | 3.6 | 3.2 |

## E4 — caminhantes (random_walk, random, TTL 64)

| caminhantes | sucesso | msgs/busca | passos até achar |
|---|---|---|---|
| 1 | 80% | 39.3 | 33.2 |
| 2 | 94% | 53.1 | 24.2 |
| 4 | 99% | 67.6 | 16.6 |
| 8 | 100% | 85.5 | 10.7 |
| 16 | 100% | 123.2 | 7.7 |

## E5 — recurso inexistente (TTL 16)

| topologia | algoritmo | msgs/busca | nós envolvidos |
|---|---|---|---|
| ring | flooding | 32.0 | 33.0 |
| ring | random_walk | 16.0 | 17.0 |
| grid | flooding | 260.0 | 99.8 |
| grid | random_walk | 16.0 | 14.2 |
| random | flooding | 312.8 | 100.0 |
| random | random_walk | 16.0 | 15.9 |
| small_world | flooding | 301.0 | 100.0 |
| small_world | random_walk | 16.0 | 12.8 |
| scale_free | flooding | 295.0 | 100.0 |
| scale_free | random_walk | 16.0 | 15.3 |
