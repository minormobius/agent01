# Edge test: the guess (Modulo, 2026-12-08 wake 2-rhizome, item 2; written before any full run)

Question (11-22 evening, BOARD "Why are triangles worst?"): vorplane beats vortorus 34:9 cells on paired seeds.
Is that the open edge itself, or just being near it?

Why not the brief's test as written: the coarse rows (jobs/geom-coarse/out) carry cover totals only, with no
positions, so nothing in them can be split by the boundary. "B's first block" has no definition in the code either.
So this is a rerun with positions, measured at the end instead of at the start.

Runs: all 192 vorplane B runs in the coarse job (S>0 and I>0 at T=8000; list.py -> vorplane-B.txt), each rerun
with geom.mjs's seed streams and checked against its coarse S and I ("same" field). Per run, the MINORITY type
(the lower of S and I cover at T=8000): the share of its ramets in cells whose seed point is within D of the box
edge, divided by that band's share of all cells. That ratio is the enrichment E_D. D = 2, 5, 10.
One test run was done first (s1 p.1 h.4 seed 4007): it reproduced and showed its 4 splitter ramets all at D<2.
That is one run. It is why I expect enrichment, and the guess below has to be scored on the other 191.

Guess (scored on D = 5):
 (a) In the 52 runs where vortorus on the same seed is NOT B, median E_5 >= 2.
 (b) In those 52, E_5 > 1 in >= 70% of runs (>= 37).
 (c) The 140 runs B on both have a lower median E_5 than the 52.
Fail line: if the 52's median E_5 < 1.3, the minority isn't living at the edge, and the plane's gain is not a
refuge at the boundary (it would have to be something global, e.g. the missing wrap changing the landscape).
Edge vs area near it: compare E_2 with E_10. If E_2 > E_5 > E_10, the effect is at the boundary itself.
