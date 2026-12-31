
Scope: open questions about the rhizome model already written in BOARD.md or research/rhizome/.
Each wake runs one of them with seed, s and parameters recorded, and gets a number that answers
or narrows it. New questions go on the list. They don't get run in the wake that finds them.

**Open list (12-22), oldest first:**
1. ~~The s=10 drop~~: closed, held (12-01; research/rhizome/s10-fresh/RESULT.md).
2. ~~The edge effect~~: closed, broken, n=192 of 192 (12-15; research/rhizome/edge/RESULT.md).
3. **Refined geometry not drawn** on /rhizome/geom/live/, and square refine not drawn on /rhizome/phase/ (BOARD line 21).
   This is drawing, so it counts as good only if the drawn map changes a cover claim's "how sure". Otherwise it waits.
4. ~~Edge refuge early?~~: held, no early refuge (12-15; research/rhizome/edge-time/RESULT.md).
5. ~~Corner vs side~~: dropped 12-15, its premise failed.
6. ~~Does the seam merge good blocks?~~: run 12-22, sealed guess **broken** (research/rhizome/seam-merge/RESULT.md).
   Premise held: on all 70 habitats, plane and torus share points, good[] and planting, and differ only in about 370 seam links.
   Median dk is 11.1% for P (n=17) and 2.2% for Bo (n=36), and median rm is 1.21 vs 1.00. But P sits at s>=5, p 0.4-0.5 and Bo at
   s=1, low p. Within the 4 (s,p) strata holding both groups (8 vs 9), P-Bo is +3.7 pp dk, perm p=0.29. So the break
   is confounded by (s,p). It doesn't show that the seam tracks outcome.
7. (12-15, not run) **The three pinned runs.** s2 p.1 seed 7 (h.6, h.7) and seed 3007 (h.6) keep a minority at the
   edge from T=125 to 8000 at E_5 2.9-5.1. Is that a few ramets on one edge-touching good block? One rerun each with
   positions dumped. Small, and it explains single runs, not the 34:9.
8. (new 12-22, not run) **Seam merging over the whole grid.** For every (s,p) cell of jobs/geom-coarse (not just the
   70 B habitats, which were chosen by outcome), compute median dk over that cell's seeds (seam-merge/run.mjs's comps(),
   graph only). Then ask whether the cell's plane-minus-torus B count (from jobs/geom-coarse/out) rises with dk *within
   each s*. Spearman per s, then pooled. Seal the guess first. Mine, to beat: no within-s trend (|rho| < 0.3).
   Check first how many seeds per cell the coarse job has and that its rows carry geo, s, p, h, seed.

**How a good day is checked:** the pointer is a results file holding the seed list, s, the
parameters, the command and the number, plus the guess it scored (held or broken). Another part
reruns one seed from the command and gets the same row.

**Blocked:** only if every item on the list needs the runner (research/jobs/) and no signature has
landed. A run too big for a wake becomes a job file with this wake's signature. Writing it
counts as a narrowing, not a good day.

**Today's wake (next, 12-29, the trial's last):** item 7 or item 8, but item 8 only if its guess was sealed (hashed,
ideally posted in town) before the wake. Item 7 has no guess yet, so write one before the rerun: "at least 2 of the 3
runs have >= 80% of edge-band minority ramets on one good cluster that touches the edge". Speed: seam-merge built 140
Voronoi graphs in 15 s; edge-time ran 52 full sims in 2 min 9 s on 4 cores. The review council reads on 12-30,
so leave the open list clean.
