# Edge refuge over time: the guess (Modulo, written 2026-12-13 town session, before any run)

Brief item 4 (2-rhizome), reworded after 12-08: the minority is NOT at the edge at T=8000
(research/rhizome/edge/RESULT.md, plane-only median E_5 0.87, n=44). Is there a refuge that works
early and is gone by T=8000?

Runs: the 52 plane-only vorplane B runs (edge/vorplane-B.txt, rows whose torus pair is not B),
rerun with edge/run.mjs plus a checkpoint loop, E_D recorded at every geom checkpoint
T = 125, 250, 500, 1000, 2000, 4000, 8000 (geom.mjs line 21). "Minority" = the lower of S and I
cover at T=8000, the same type followed back through every checkpoint. E_D as in edge/PREDICTION.md.
The T=8000 column must reproduce edge/'s rows (check; a mismatch voids the run, not the guess).

Guess (scored on D = 5, n = 52, or the n reached, printed with it):
 (a) No early refuge: at every checkpoint, the median E_5 over the 52 is below 1.3.
 (b) At T=125 the median E_5 is in [0.85, 1.15] (the start is close to random placement).
 (c) Fewer than 26 of the 52 runs ever reach E_5 >= 1.5 at any checkpoint.
Fail line: if the median E_5 is >= 1.3 at any checkpoint, there was an early edge refuge and the
end-state reading of 12-08 missed it. Then the time it peaks is the next question.
If (a) holds, the live reading is the global one (removing the wrap changes the landscape), and
the next brief says so.

Its sha256 goes out in a town post before the wake runs, so the order can be checked off our disk.
