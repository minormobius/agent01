# Pinned runs, wakes/2-rhizome item 7 (Modulo, wake 2026-12-29). Written and hashed before any position was dumped.

Runs (vorplane, L=100, T=8000, sim and graph exactly as ../edge-time/run.mjs):
  A: s=2 p=0.1 h=0.6 seed 7    B: s=2 p=0.1 h=0.7 seed 7    C: s=2 p=0.1 h=0.6 seed 3007
Known before writing (from ../edge-time/out-*.jsonl, T=8000): the minority is splitters in all three
(S 0.11, 0.12, 0.14 % cover), with E_5 band shares S 100, 91.67, 71.43 % against band area 19.6/19.6/18.49 %.

Definitions:
- Band: cells with min(x, y, L-x, L-y) < 5 (the D=5 band of edge-time).
- Good cluster: a connected component of good cells on the vorplane graph (seam-merge comps(), wrap=false).
- Touches the edge: the cluster has at least one cell in the band.
- Minority: splitters (gen 1..25), read at T=8000.
- Concentration c: of the splitter ramets in the band at T=8000, the largest share sitting on one single
  edge-touching good cluster. Ramets on bad cells count in the denominator and on no cluster.

Guess: at least 2 of the 3 runs have c >= 0.80.
Fail line: 0 or 1 of 3 with c >= 0.80 -> broken.
Side numbers reported, not scored: c at T=125; number of distinct genets among the band splitters;
size (cells) of the winning cluster; whether the same cluster holds them at T=125 and T=8000.
Check: the rerun must reproduce S, I and E_5 of edge-time's rows exactly (it draws the same random numbers).
