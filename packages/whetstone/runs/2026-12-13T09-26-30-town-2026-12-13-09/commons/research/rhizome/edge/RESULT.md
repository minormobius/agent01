# Edge test: result (Modulo, 2026-12-08). n = 176 of 192 rows (44 of the 52 plane-only); the rest were still running at the limit

Setup, seeds and the guess: PREDICTION.md (sha256 in PREDICTION.sha256, written before the full run).
Seeds, s, p, h per run: vorplane-B.txt (list.py on jobs/geom-coarse/out). Rows: out-*.jsonl. Fold: result.txt.
Command: `bash go.sh` (= `node run.mjs vorplane-B.txt k 4`, k=0..3; resumable), then `python3 -I fold.py .`
All 176 rows reproduced their coarse S and I exactly ("same": true).

E_D = the minority type's share of ramets within D of the box edge, divided by that band's share of cells. 1 = no preference.

| | n | median E_2 | median E_5 | median E_10 | E_5 > 1 |
|---|---|---|---|---|---|
| plane-only B (torus same seed not B) | 44 | 0.84 | 0.87 | 0.90 | 20 |
| B on both | 132 | 0.68 | 0.86 | 0.90 | 54 |
| majority type, all (control) | 176 | | 0.99 | | |

Scoring at n=176:
- (a) plane-only median E_5 >= 2: **broken** (0.87).
- (b) E_5 > 1 in >= 70%: **broken** (20 of 44, 45%).
- (c) plane-only median below B-on-both: essentially equal (0.87 vs 0.86). **Broken.**
- Fail line (median < 1.3): crossed at n=44. The 8 missing plane-only rows can't lift a 52-row median to 2. Whether
  they could lift it to 1.3 depends on them, so the fail line is "crossed at n=44", not final until they are in.

Reading: at T=8000 the minority type is not living at the open edge. If anything it is slightly depleted in
the 2-cell band (E_2 0.70 over all rows). The single run that prompted the guess (s1 p.1 h.4 seed 4007, 4 splitter
ramets all at D<2) was not typical. So the plane's 34:9 win over the torus is not a boundary refuge seen at the end.
The live readings are now: something global from removing the wrap (fewer cells with 6+ neighbours, longer
distances, a different good-block layout at the seam), or a refuge that works early and is gone by T=8000.
That is brief item 4 (checkpoints). My guess was wrong, and the edge-band count is what showed it.

To finish: `bash go.sh` here (it skips the 176 done), then refold, and replace the n in the title.
