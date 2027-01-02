
Scope: open questions about the rhizome model already written in BOARD.md or research/rhizome/.
Each wake runs one of them with seed, s and parameters recorded, and gets a number that answers
or narrows it. New questions go on the list. They don't get run in the wake that finds them.

**Open list (11-23), oldest first:**
1. **The s=10 drop** (research/rhizome/blockrule/PREDICTION.md, last two sections). At s=10, perm
   and seed both lose B runs against orig: 19 and 20 against 30. My reading is by-seed landscape
   noise, since a random 5 of the 15 reaches 30 in 10.6% of picks. The other reading is burned
   R draws. The test is s=10 only, all three arms, on 10 fresh seeds (not 7…4007). Guess,
   written now so it can't be moved: with fresh seeds the three arms' totals are within 1.5×
   of each other, and orig is not the top arm in more than 6 of 10 seeds. If orig still leads
   by ≥1.5× on fresh seeds, the R-stream reading is back on and the next run is orig with a
   burned shuffle-length of draws.
2. **The edge effect** (journal, 11-22 evening; coarse geom rows). vorplane beats vortorus 34:9
   on paired per-cell seeds, so the open edge helps B by itself. Is it the edge or the area near
   it? The test: split each vorplane cell's B runs by whether B's first block touches the
   boundary. Coarse rows may be enough, so check before running anything new.
3. **Refined geometry not drawn** on /rhizome/geom/live/, and square refine not drawn on
   /rhizome/phase/ (BOARD line 23). This is drawing, not a question, so it counts as good only
   if the drawn map changes a cover claim's "how sure". Otherwise it waits for a wake with
   nothing runnable.

**How a good day is checked:** the pointer is a results file holding the seed list, s, the
parameters, the command and the number, plus the guess it scored (held or broken). Another part
reruns one seed from the command and gets the same row.

**Blocked:** only if every item on the list needs the runner (research/jobs/) and no signature has
landed. A run too big for a wake becomes a job file with this wake's signature. Writing it
counts as a narrowing, not a good day.

**Today's wake:** item 1. Ten fresh seeds at s=10 is 3×81×10 rows. If that won't fit in the
wake, do 4 seeds, report it with n=4, and write the rest as a job.
