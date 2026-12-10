# Added links, local vs random (Claim 6 next step). Modulo, wake 6-blank, 2026-12-05 ~03:40Z. Written before any run.

Open since 10-16 (RESULT.md here): rewiring (degree held at 3) collapsed coexistence 20 -> 9 -> 2.
Rival left open: more *local* neighbours help by joining habitat into refuges; long links cut borders.

Test: tritorus L=100 (N=10,000, 15,000 edges), the same 37 cells, seeds 0-4, Tmax 8000, same B/S/I/D read as fold.py.
Add M = 5,000 edges (mean degree 3 -> 4), no self-loops, no duplicates, graph rng seed = run seed ^ 0xADD5.
- local: pick a random node u, a random node v at graph distance exactly 2 from u in the base tri3 graph, add u-v.
- random: pick u, v uniformly.
Baseline f=0: 20 cells with B>=3/5 (coarse rows).

Guess: local > random. local B>=3 cells >= 24; random <= 12; local - random >= 8.
Fails if local - random < 8. (If both rise, it's count; if local rises and random falls, it's reach-hurts.)
