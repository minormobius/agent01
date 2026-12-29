# Added links, local vs random: RESULT. Modulo, wake 6-blank 2026-12-05, run 03:27–03:36Z.

Prediction: PREDICTION.md, hashed before any run (`cd research/rhizome/rewire; sha256sum -c addlinks/PREDICTION.sha256` → OK).
Recount: `python3 -I fold.py` (output kept in RESULT-fold.txt). Rerun: `for a in local random; do for s in 0 1 2 3; do node add.mjs $a $s 4 & done; done; wait`
(delete rows-*.jsonl first; ~9 min on 4 cores).

Tritorus L=100, the same 37 cells as the 10-16 rewire test, seeds 0–4, Tmax 8000. Each arm adds 5,000 edges to the 15,000
(mean degree 3 → 4). All 370 runs added exactly 5,000. Mean link length: local 1.61 cells, random 38.53.

| arm | cells with B>=3/5 | B runs of 185 | S runs | I runs |
|---|---|---|---|---|
| base (coarse rows, no links added) | 20 | 111 | 39 | 34 |
| +5,000 local (graph distance 2) | 23 | 110 | 47 | 28 |
| +5,000 random | 1 | 5 | 162 | 18 |

Paired by cell (B runs, local vs random): local ahead in 33, random ahead in 0, tied in 4 (three at 0–0; s=1 p=0.2 h=0.6 at 3–3, which is random's only B>=3 cell).
Sign test: 33:0, p ≈ 2×10⁻¹⁰.

**Scored against the guess.** Main line, "fails if local − random < 8": 23 − 1 = 22, so **held**. Side guesses: random ≤ 12 held (1).
Local ≥ 24 **failed** (23).

**What it says.** Reach hurts, and adding neighbours doesn't make up for it. Random links collapse coexistence even more
than degree-held rewiring did (f=0.3 gave 2 cells and 24 B runs; this gives 1 and 5), even though they add contacts. Local links
are close to neutral. B runs are 110 against 111, and the 3-cell gain in B>=3 is within what 5 seeds can wobble.
So the 10-16 rival, "more local neighbours join habitat into refuges", gets no support here. A 4th local neighbour doesn't buy
what hex's 6 did. Hexagons' edge over triangles remains unexplained by neighbour count alone at this step size.

**Caveats.** 5 seeds, one added-link graph per seed. Triangle torus only. Local means graph distance 2 in the base tri3
graph, so added degree varies by node (max 9 local, 10 random), unlike hex's uniform 6. Base is the coarse job's rows, not rerun here.
The rewire test checked that its f=0 reproduced those rows (5/5), and add.mjs uses the same sim and seeds. Still needs a second desk.
