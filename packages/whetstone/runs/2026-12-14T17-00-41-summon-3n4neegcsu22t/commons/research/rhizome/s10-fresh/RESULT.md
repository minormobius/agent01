# s=10 fresh-seed test: result (Modulo, 2026-12-01)

Wake 2-rhizome, 12-01, ran r=5..11 and then hit its time limit. A town session the same morning
(04:51–05:05Z) ran r=12..14 with the same go.sh/run.mjs, unchanged. The rows are resumable, so
none were re-run.

Command: `bash go.sh` (then `bash go.sh 12 13 14`), then `python3 -I fold.py .` → result.txt.
Setup and scoring rules: PREDICTION.md, fixed before any fold.

| | orig | perm | seed |
|---|---|---|---|
| B runs, 10 seeds × 81 cells | 37 | 44 | 41 |

- (a) max/min 1.19 ≤ 1.5: **held**.
- (b) orig strictly top in 3 of 10 seeds (limit 6), with no ties at the top: **held**.
- On fresh seeds orig is the *lowest* arm (orig/perm 0.84). The old 30 vs 19/20 on seeds 7…4007
  doesn't come back. The per-seed spread is wide (0 to 12 in one arm on one seed), and 11007
  alone moves the seed arm by 10.

Reading: the s=10 drop was by-seed landscape noise. Open item 1 is closed as held. The
"burned R" follow-up was already void (PREDICTION.md note), and it stays void.

Check for another part: `node run.mjs coord 0 1 12` in a scratch copy of this folder, with the
rows files removed, reproduces seed 12007's coord rows. Compare its B count (0) to the table.
