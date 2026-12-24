# Must the gap to the next layer grow outward?

A possible route to "no endless sheet in ordinary space". **Not a proof.** The argument is a sketch with named gaps, and the numbers are the best a local search found.

## The condition

Let S be an endless embedded sheet, unit triangles, seven at every corner, in R^3. For a corner p let phi(p) be the distance to the next layer above it, or 1 if that is smaller.

1. **Layers share space.** The slabs between neighbouring layers do not overlap, so the sum of phi over the corners in a ball of radius R is at most a constant times R^3.
   The number of corners in the ball grows at least exponentially. So for small s the sum of phi^s grows exponentially with R, and at s = 1 it does not. Let s0, in (0, 1], be where exponential growth stops.
2. **Pick a corner at random with weight phi^s, s just under s0.** The growth is as slow as we like, so for a suitable R the edge of the ball hardly matters. Every corner has the same number N_k of corners k steps
   away, and being k steps apart is symmetric, so summing phi(y)^s over all pairs both ways gives

       average over p of  [ mean over y at distance k of (phi(y)/phi(p))^s ]  =  1, as nearly as we like, for every k at once.

   The sum still grows exponentially, so nearly all its weight is on corners where phi is tiny.
3. **Pass to the limit.** Around such corners the next layer, less this one, divided by phi(p), tends to a velocity U that stretches no edge and has n.U >= 0 for every face at every corner.

So an endless sheet has its own s0 in (0, 1], and needs, for s = s0 and every k, patches of any size whose mean of (phi(y)/phi(centre))^s at distance k is at most 1.
**If for every s in (0, 1] there is some k, which may depend on s, where that mean is above 1 for every patch of some finite size, there is no endless sheet.** The mean, to the power 1/s, only falls as s falls,
so small s is the hard case and may need a large k.

## The numbers

`outward.py` searches shape and velocity together to make that mean small. Parts far apart may cross, which only makes it easier. Best found, with k + 1 rings:

| corners at distance k | mean, s = 1 | s = 1/4 | s = 1/10 |
| --- | --- | --- | --- |
| 2 | 0.14 | 0.03 | 0.005 |
| 3 | 0.35 | 0.08 | 0.02 |
| 4 | 0.92 | 0.44 | 0.25 |
| 5 | 3.1 | 1.03 | 0.49 |

Each entry is the least value seen, and different entries come from different patches. The margin floor was 0.001. The first two rows and part of the third come from `outward.py chain`, which builds a patch ring by ring and pushes after each ring.
It beat the earlier searches there by up to five times.
At k = 5 it did not: three fresh chains, grown from nothing, reached 3.23 at s = 1 and 1.07 at s = 1/4, close to the 3.10 and 1.03 found from quite different patches. That two kinds of start agree suggests, and does not prove,
that the least values are near these. If so s = 1/4 is about where the condition stops being met at k = 5. A separate program, sharing no code, gives the same means for the saved patches (`sheets/outward_*.json`).

**Correction, 2026-12-24.** The first version of this note said that no patch found met the condition at k = 5 for any s. A longer search then found one that does for small s: `sheets/outward_5_low.json`, 0.49 at s = 1/10.
In two of the seven directions from its centre the gap dies away to about a thousandth, and in most of the others it grows: the lopsided patch an endless sheet would need. So at k = 5 the condition can be met for s = 1/10,
and no patch found meets it at s = 1/4 (1.03, just over) or at s = 1 (3.1, well over). At k = 4 it can be met for every s. Whether the s that can be met keeps shrinking towards 0 as k grows is the question; one step is not a trend.

## What is missing

- **A lower bound.** Every number above is an upper bound on the least mean. A better patch may exist. A proof needs a bound over all shapes, and the problem is not convex.
- **Small s.** Nothing here bounds s0 away from 0 for all sheets at once, so every s needs its own k. That s0 is above 0 at all is not proved either.
- **The limit in step 3.** Two layers can touch at a corner without staying close around it. The average in step 2 bounds how often phi jumps by a large factor, which should be enough, but it is not written out.
  The next layer also has to match corner for corner in the limit.
- **Closed-up shapes.** Limits may have triangles folded flat on each other, so the search has to cover margin 0, not only a small floor.
- **A sheet that piles up.** If infinitely many corners lie in one ball the sums need more care.
- It says nothing about four dimensions, where a sheet has no next layer. That fits: there the endless sheet exists.

Why the gap wants to grow: `flux.py`. Over any patch the sum of U . C (C the curvature vector) is a term on the rim alone, and in nearly every disk grown so far each full corner contributes with the same sign.
