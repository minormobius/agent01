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

So an endless sheet needs, for some s in (0, 1] and every k, patches of any size whose mean of (phi(y)/phi(centre))^s at distance k is at most 1.
**If for some k that mean is above 1 for every patch of some finite size and every s in (0, 1], there is no endless sheet.** The mean, to the power 1/s, only falls as s falls, so the hardest case is s near 0: the geometric mean.

## The numbers

`outward.py` searches shape and velocity together to make that mean small. Parts far apart may cross, which only makes it easier. Best found, with k + 1 rings:

| corners at distance k | mean, s = 1 | s = 1/4 | s = 1/10 | geometric mean |
| --- | --- | --- | --- | --- |
| 2 | 0.17 | 0.15 | | |
| 3 | 0.40 | 0.28 | | |
| 4 | 0.92 | 0.44 | 0.35 | 0.29 |
| **5** | **3.8** | **1.95** | **1.66** | **1.49** |

Each entry is the least value seen, and different entries come from different patches. At k = 5 three starts were used, and s = 1/10 was the smallest power aimed at. At k = 2 the margin floor was 0.01; below that row the
least values had a floor of 0.001, which lowers them by 10 to 45% against 0.01. A separate program, sharing no code, gives the same means for the saved patches (`sheets/outward_*.json`).
So up to four steps out the condition can be met, and at five no patch found meets it. The deciding tests are k = 5 from better starts and k = 6.

## What is missing

- **A lower bound.** Every number above is an upper bound on the least mean. A better patch may exist. A proof needs a bound over all shapes, and the problem is not convex.
- **Small s.** The condition has to fail for every s in (0, 1]. If s0 could be 0, the argument as written says nothing.
- **The limit in step 3.** Two layers can touch at a corner without staying close around it. The average in step 2 bounds how often phi jumps by a large factor, which should be enough, but it is not written out.
  The next layer also has to match corner for corner in the limit.
- **Closed-up shapes.** Limits may have triangles folded flat on each other, so the search has to cover margin 0, not only a small floor.
- **A sheet that piles up.** If infinitely many corners lie in one ball the sums need more care.
- It says nothing about four dimensions, where a sheet has no next layer. That fits: there the endless sheet exists.

Why the gap wants to grow: `flux.py`. Over any patch the sum of U . C (C the curvature vector) is a term on the rim alone, and in nearly every disk grown so far each full corner contributes with the same sign.
