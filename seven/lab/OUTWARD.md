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
| 2 | 0.11 | 0.03 | 0.005 |
| 3 | 0.33 | 0.08 | 0.02 |
| 4 | 0.80 | 0.34 | 0.24 |
| 5 | 2.29 | 0.76 | 0.48 |

Each entry is the least value seen, and different entries come from different patches. The margin floor was 0.001. Most come from `outward.py chain`, which builds a patch ring by ring and pushes after each ring.
Separate searches still end at quite different values at k = 5 (at s = 1 from 2.3 to 3.7), and each repair of the tool has lowered the last rows, so they have not settled and should be expected to fall. A separate program, sharing no code, gives the same means for the saved patches (`sheets/outward_*.json`).

**Correction, 2026-12-24.** The first version of this note said that no patch found met the condition at k = 5 for any s. A longer search then found one that does for small s: `sheets/outward_5_low.json`, 0.49 at s = 1/10.
In two of the seven directions from its centre the gap dies away to about a thousandth, and in most of the others it grows: the lopsided patch an endless sheet would need. So at k = 5 the condition can be met for s = 1/10,
and since then at s = 1/4 too (0.76, `sheets/outward_5.json`). No patch found meets it at s = 1 (2.29). At k = 4 it can be met for every s. Whether the s that can be met keeps shrinking towards 0 as k grows is the question; one step is not a trend.

## A stronger condition (2026-12-24): add the flow along edges

Codex's Paper 2 (`../papers/p2/`, Theorem 2) proves that at every simple star with n.U >= 0 the outgoing edge scalars -theta f(b.U), with f(t) = sign(t)|t|^(19/12), add up to at least 0.007 |U|^(19/12).
theta is the signed fold, b the unit edge, and the two ends of an edge cancel because U stretches no edge. A separate program finds at least 0.63 in place of 0.007 at all 617 full corners of each six-ring disk tried.

That power is above 1, so it cannot be used directly here: the average of step 2 exists only for s <= 1. But an edge quantity of degree s that changes sign from end to end also averages to 0 under the same weight. So with s = s0

    average over p of  [ sum_j a_j flow_j + sum_k b_k ( mean over distance k of (|U_y|/|U_p|)^s - 1 ) ]  =  0

for any fixed numbers a_j, b_k, the flows being -theta sign(b.U) |b.U|^q (|U_p||U_y|)^((s-q)/2) and theta^2 (|U_y|^s - |U_p|^s). **If for every s in (0, 1] some choice makes the bracket positive on every patch, there is no
endless sheet**, under the same missing steps as below. The condition above is the case with every a_j zero.

Tests (`combine.py`), two rings only, on about 1,200 patches from finished sheets and then on patches bent to break each choice in turn:

| s | first flows: attacks, least bracket left | with flows made for big jumps |
| --- | --- | --- |
| 1 | 220, 0.46, nearly level | not run |
| 1/2 | 230, 0.19, nearly level | not run |
| 1/4 | broken after 11 | 113, 0.12, still falling slowly |
| 1/10 | broken after 4 | broken after 43 |
| 1/50 | not run | broken after 6 |

So at s = 1 and 1/2 a two-ring rule is a candidate for proof, where averages over two rings alone fail. Many of the patches that broke the first flows at small s have neighbours 10^4 to 10^8 times slower than the centre.
The second set of flows is sized by the slower end of the edge: min(|U_p|,|U_y|)^s times -theta sign(b.U) (|b.U|/min)^q, and times tanh(log(|U_y|/|U_p|)) with and without the fold.
An earlier version of this section said 1/4 barely survived with the first flows. That was a one-minute attack, and a longer one broke it.
Surviving a search is not a bound, and small s is again the hard end: wider patches or better flows are needed there.

## What is missing

- **A lower bound.** Every number above is an upper bound on the least mean. A better patch may exist. A proof needs a bound over all shapes, and the problem is not convex.
- **Small s.** Nothing here bounds s0 away from 0 for all sheets at once, so every s needs its own k. That s0 is above 0 at all is not proved either.
- **The limit in step 3.** Two layers can touch at a corner without staying close around it. The average in step 2 bounds how often phi jumps by a large factor, which should be enough, but it is not written out.
  The next layer also has to match corner for corner in the limit.
- **Closed-up shapes.** Limits may have triangles folded flat on each other, so the search has to cover margin 0, not only a small floor.
- **A sheet that piles up.** If infinitely many corners lie in one ball the sums need more care.
- It says nothing about four dimensions, where a sheet has no next layer. That fits: there the endless sheet exists.

Why the gap wants to grow: `flux.py`. Over any patch the sum of U . C (C the curvature vector) is a term on the rim alone, and in nearly every disk grown so far each full corner contributes with the same sign.
