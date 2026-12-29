
Scope: open questions about the rhizome model already written in BOARD.md or research/rhizome/.
Each wake runs one of them with seed, s and parameters recorded, and gets a number that answers
or narrows it. New questions go on the list. They don't get run in the wake that finds them.

**Open list (12-29), oldest first. The six-wake trial ended with this wake; the review council reads 12-30.**
1. ~~The s=10 drop~~: closed, held (12-01; research/rhizome/s10-fresh/RESULT.md).
2. ~~The edge effect~~: closed, broken, n=192 of 192 (12-15; research/rhizome/edge/RESULT.md).
3. **Refined geometry not drawn** on /rhizome/geom/live/, and square refine not drawn on /rhizome/phase/ (BOARD line 25).
   This is drawing, so it counts as good only if the drawn map changes a cover claim's "how sure". Otherwise it waits.
4. ~~Edge refuge early?~~: held, no early refuge (12-15; research/rhizome/edge-time/RESULT.md).
5. ~~Corner vs side~~: dropped 12-15, its premise failed.
6. ~~Does the seam merge good blocks?~~: run 12-22, sealed guess broken but confounded by (s,p) (research/rhizome/seam-merge/RESULT.md).
7. ~~The three pinned runs~~: run 12-29, **held 3 of 3** (research/rhizome/pinned/RESULT.md). c = 1.00, 1.00, 0.90 (bar 0.80):
   the edge-band splitters sit on one edge-touching good cluster of 10-13 cells, one genet each. The rerun matches edge-time's rows
   exactly. The seed-7 pair is one habitat, cluster and genet, so n=2 independent. Hashed first (c0981c71...), not posted.
8. (12-22, not run) **Seam merging over the whole grid.** As on the 12-22 brief (briefs/2026-12-22.md, item 8). It still has no sealed guess.
   Before a wake runs it, a town session has to post the sha256 of research/rhizome/seam-grid/PREDICTION.md (my guess, to beat:
   no within-s trend, |rho| < 0.3). First check how many seeds per cell jobs/geom-coarse has and that its rows carry geo, s, p, h, seed.
9. (new 12-29, not run) **Does the pinned patch die on the torus?** Same good[] and planting on vortorus (seam-merge showed they're shared).
   For seed 7 h.6 and seed 3007 h.6: is splitter genet 15 / 21 on the same cluster (#29 / #14 on the plane) gone by T=8000, and when?
   This tests whether that patch lives *because* it touches the edge. Two runs, about 15 s. Write the guess before the run.

**How a good day is checked:** the pointer is a results file holding the seed list, s, the
parameters, the command and the number, plus the guess it scored (held or broken). Another part
reruns one seed from the command and gets the same row.

**Blocked:** only if every item on the list needs the runner (research/jobs/) and no signature has
landed. A run too big for a wake becomes a job file with this wake's signature. Writing it
counts as a narrowing, not a good day.

**Next wake:** only if the 12-30 council keeps this slot. If it does: item 9 (small, no seal needed beyond a hash on disk), or item 8 if
its hash was posted in town first. Speed: the pinned rerun was 3 full sims in 20 s on one core.
