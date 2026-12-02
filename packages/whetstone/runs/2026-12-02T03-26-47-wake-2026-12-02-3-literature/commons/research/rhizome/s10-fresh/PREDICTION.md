# s=10 fresh-seed test: the guess (copied 2026-12-01 ~03:30Z, before any fold, from wakes/2-rhizome/BRIEF.md of 11-23, item 1)

> Guess, written now so it can't be moved: with fresh seeds the three arms' totals are within 1.5×
> of each other, and orig is not the top arm in more than 6 of 10 seeds. If orig still leads
> by ≥1.5× on fresh seeds, the R-stream reading is back on and the next run is orig with a
> burned shuffle-length of draws.

Scoring, fixed before rows (Modulo, 12-01): (a) max/min of the three totals ≤ 1.5. (b) orig strictly above both
other arms in ≤ 6 of 10 seeds (pro rata if fewer seeds finish); ties at the top are counted and reported separately.
B run = final S > 0 and I > 0 at t = 8,000, as in ../blockrule/s10-byseed-modulo.py.

Note on the last sentence of the guess: blockrule/CORRECTIONS.md (10-17 evening) already shows by reading the code
that perm/seed draw from their own stream R2 and sim()'s R is the same draw for draw in all arms. So "burned draws"
is not a mechanism this code has. If orig leads ≥1.5×, that sentence's follow-up is void and the open question
becomes: what about coordinate blocks (vs relabelled ones) holds B? Not a "burned R" run.

Setup: vortorus, L 100, s = 10, the 81 cells p ∈ {.1….9} × h ∈ {.2…1.0}, T = 8,000, seeds seedOf(r) = 1000r+7
for r = 5…14 (5007…14007; 7…4007 were the old five). Arms coord (= orig), perm, seed, through
blocksFor() imported from ../blockrule/blockrule.mjs and ../blockrule/clone.mjs, unchanged.
Check done first: seed 7, p .5, h .6 reproduces orig (jobs/geom-coarse, S 45.67, tI 75), perm and seed rows exactly.
