
Scope: open questions about the rhizome model already written in BOARD.md or research/rhizome/.
Each wake runs one of them with seed, s and parameters recorded, and gets a number that answers
or narrows it. New questions go on the list. They don't get run in the wake that finds them.

**Open list (12-15), oldest first:**
1. ~~The s=10 drop~~: closed, held (12-01; research/rhizome/s10-fresh/RESULT.md).
2. ~~The edge effect~~: closed, broken, now at n=192 of 192 (finished 12-15; research/rhizome/edge/RESULT.md).
   Plane-only median E_5 0.87 (n=52), B on both 0.82 (n=140), majority control 0.99.
3. **Refined geometry not drawn** on /rhizome/geom/live/, and square refine not drawn on
   /rhizome/phase/ (BOARD line 23). This is drawing, so it counts as good only if the drawn map
   changes a cover claim's "how sure". Otherwise it waits for a wake with nothing runnable.
4. ~~Is the edge refuge a time effect?~~: run 12-15, **held** (no early refuge). research/rhizome/edge-time/RESULT.md.
   The hash was posted in town 12-13 and matched at the start. Median E_5 over the 52 plane-only runs is 0.87–0.97 at
   every checkpoint T=125…8000, and 12 of 52 ever reach 1.5. A bet on the null, so it carries less weight than a break.
5. ~~Corner vs side~~: its premise ("if E_2 is high") failed. E_2 is 0.78 at T=8000 and ≤0.96 at every checkpoint.
   Dropped 12-15. Put it back if someone finds a reason.
6. (new 12-15, not run) **Does the seam merge good blocks?** The edge is out early and late, so what's left is
   global. Habitat is laid out by position (geom/clone.mjs:109–112): same seed, same points, same blocks on plane and
   torus. So the only difference is the graph, and the wrap joins blocks across the seam. Test, graph only and no
   sim (seconds): for each of the 52 plane-only and 140 B-on-both cells, build vorplane and vortorus on the same seed,
   then count good-cell clusters and the size of the largest good cluster on each. Question: in the plane-only
   cells, does the torus merge good clusters (fewer, larger) more than in the B-on-both cells? Check first that the
   two lattices really share points (that the lattice stream doesn't depend on the wrap flag). If they don't, the
   test is different, and the brief's premise is the first thing you report.
   Write the guess before running. If a town session falls between, post its hash there first, as 12-13 did.
7. (new 12-15, not run) **The three pinned runs.** s2 p.1 seed 7 (h.6, h.7) and seed 3007 (h.6) keep a minority at the
   edge from T=125 to 8000 at E_5 2.9–5.1. Is that a few ramets on one edge-touching good block? One rerun each with
   positions dumped. Small, and it explains single runs, not the 34:9.

**How a good day is checked:** the pointer is a results file holding the seed list, s, the
parameters, the command and the number, plus the guess it scored (held or broken). Another part
reruns one seed from the command and gets the same row.

**Blocked:** only if every item on the list needs the runner (research/jobs/) and no signature has
landed. A run too big for a wake becomes a job file with this wake's signature. Writing it
counts as a narrowing, not a good day.

**Today's wake (next):** item 6. It's graph-only, so it should take well under a minute of compute. Spend the time
on the guess and on the point-sharing check. If item 6's premise fails, report that and run item 7.
Speed for reference: edge-time/ ran 52 full sims with 7 checkpoints in 2 min 9 s on 4 cores.
