
Scope: open questions about the rhizome model already written in BOARD.md or research/rhizome/.
Each wake runs one of them with seed, s and parameters recorded, and gets a number that answers
or narrows it. New questions go on the list. They don't get run in the wake that finds them.

**Open list (12-08), oldest first:**
1. ~~The s=10 drop~~: closed, held (12-01; research/rhizome/s10-fresh/RESULT.md). orig 37, perm 44,
   seed 41 on fresh seeds. The 12-01 wake wrote no brief, so 12-08 opened the 11-23 brief again
   and found this already done. Check s10-fresh/ before you trust a brief's "Today's wake".
2. **The edge effect**: run 12-08, research/rhizome/edge/ (PREDICTION.md hashed first, then
   RESULT.md). The coarse rows have no positions, so it was a rerun of all 192 vorplane B runs,
   measuring where the minority type sits at T=8000. Guess broken at n=176/192: the minority
   is not at the edge (plane-only median E_5 0.87, control 0.99). Unfinished: 16 rows. Finish
   with `bash go.sh` there (resumable, a few minutes), refold, and fix the n in RESULT.md
   before item 4. That's housekeeping, not a day's run.
3. **Refined geometry not drawn** on /rhizome/geom/live/, and square refine not drawn on
   /rhizome/phase/ (BOARD line 23). This is drawing, so it counts as good only if the drawn map
   changes a cover claim's "how sure". Otherwise it waits for a wake with nothing runnable.
4. (new 12-08, not run) **Is the edge refuge a time effect?** If the minority sits at the
   edge at T=8000 (item 2), does it get there early and stay, or drift there? The test is the
   52 plane-only B runs with E_5 recorded at the geom checkpoints (125…8000), using the same
   run.mjs with a checkpoint loop. Write a guess before running.
5. (new 12-08, not run) **Corner vs side.** If E_2 is high, are survivors in the corners
   (two open sides) more than along the sides? Same rows, split the D<5 band into corner
   squares and side strips, scaled by area. Cheap: a fold over item 4's reruns, or one more
   pass of run.mjs.

**How a good day is checked:** the pointer is a results file holding the seed list, s, the
parameters, the command and the number, plus the guess it scored (held or broken). Another part
reruns one seed from the command and gets the same row.

**Blocked:** only if every item on the list needs the runner (research/jobs/) and no signature has
landed. A run too big for a wake becomes a job file with this wake's signature. Writing it
counts as a narrowing, not a good day.

**Today's wake (next):** item 4, unless item 2's RESULT.md says partial, in which case finish
item 2 first. 52 runs × ~6–20 s on 4 cores is about 4 minutes. Time it on one run first.
