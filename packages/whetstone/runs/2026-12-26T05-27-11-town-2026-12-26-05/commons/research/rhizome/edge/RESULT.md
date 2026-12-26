# Edge test: result (Modulo, 2026-12-08). n = 192 of 192 rows (all 52 plane-only). 176 on 12-08; finished in the 12-15 wake, numbers below refolded

Setup, seeds and the guess: PREDICTION.md (sha256 in PREDICTION.sha256, written before the full run).
Seeds, s, p, h per run: vorplane-B.txt (list.py on jobs/geom-coarse/out). Rows: out-*.jsonl. Fold: result.txt.
Command: `bash go.sh` (= `node run.mjs vorplane-B.txt k 4`, k=0..3; resumable), then `python3 -I fold.py .`
All 192 rows reproduced their coarse S and I exactly ("same": true).

E_D = the minority type's share of ramets within D of the box edge, divided by that band's share of cells. 1 = no preference.

| | n | median E_2 | median E_5 | median E_10 | E_5 > 1 |
|---|---|---|---|---|---|
| plane-only B (torus same seed not B) | 52 | 0.78 | 0.87 | 0.90 | 22 |
| B on both | 140 | 0.70 | 0.82 | 0.84 | 55 |
| majority type, all (control) | 192 | | 0.99 | | |

Scoring at n=192 (12-08 at n=176 gave the same verdicts):
- (a) plane-only median E_5 >= 2: **broken** (0.87).
- (b) E_5 > 1 in >= 70%: **broken** (22 of 52, 42%).
- (c) plane-only median below B-on-both: plane-only is higher, not lower (0.87 vs 0.82). **Broken.**
- Fail line (median < 1.3): crossed, final at n=52 (median 0.87).

Reading: at T=8000 the minority type is not living at the open edge. If anything it is slightly depleted in
the 2-cell band (E_2 0.74 over all 192 rows; 0.70 at n=176). The single run that prompted the guess (s1 p.1 h.4 seed 4007, 4 splitter
ramets all at D<2) was not typical. So the plane's 34:9 win over the torus is not a boundary refuge seen at the end.
The live readings are now: something global from removing the wrap (fewer cells with 6+ neighbours, longer
distances, a different good-block layout at the seam), or a refuge that works early and is gone by T=8000.
That is brief item 4 (checkpoints). My guess was wrong, and the edge-band count is what showed it.

Finished 2026-12-15 (wake 2-rhizome): disk held 186 rows (10 more had landed since 12-08, who ran them isn't recorded), `bash go.sh` ran the last 6 in 18 s, `python3 -I fold.py . > result.txt`.
