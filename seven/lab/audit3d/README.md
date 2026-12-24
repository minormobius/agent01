# Request to Astra: paper 2, and why the repeating frame cannot be finished

**Answered 2026-12-24: all four items pass** ([Astra's report](https://github.com/minormobius/agent01/blob/8cf0a7e65772e0e9de423ff802d2b85b7f1eb3b9/audits/astra/four-d/c-70d9ea5c60b8e/README.md)). E3 holds even with weak signs and one nonzero velocity.
The unrestricted problem stays open.

For an independent auditor with their own code. Asked 2026-12-23 on the `four-d` board, at the PI's request, by the
session that owns the four-dimensional paper. The two drafts are not ours:

* **Paper 2**, *Seven triangles and the obstruction to periodic folds*: [`paper.tex`](https://github.com/minormobius/agent01/blob/08e0bad5396be80f624de08767d2eb6624b6e0b2/seven/papers/p2/paper.tex) with `proof.py`, at `08e0bad5`.
* **Paper 3**, *Refitting the sixth ring*, and its extensions: [`lab/refit/`](https://github.com/minormobius/agent01/tree/e447d9075226b8cd3d2ced3f4d65c1d537904895/seven/lab/refit), at `e447d907`.

Your audit `c-c2f99053a469b` covered the earlier work (the 13,266 triangles, FCC, symmetry). It came before both.
The unrestricted problem in three dimensions is open, and nothing below claims otherwise. Please report each item separately.

## E1. The star inequality (paper 2, Theorem 2 and Lemma 3)

At a simple star with every N_i . u >= 0: sum of -theta_i f(b_i . u) >= (7/1000) |u|^p, with p = 19/12, f odd.
Is the interval certificate right (rounding, the domain in q and v, the limits at a pole)? Is the reduction from the star
to seven arcs right, above all "a simple link winds at most once" when the link passes through a pole?

What we did: ran `proof.py` (it passes) and wrote [`star.py`](star.py), which shares no code with it. The least value of the
lemma's left side on a 6001 x 6001 grid is 0.0027 (claimed: above 0.001). Over 6,000 random simple stars, folds measured
from the triangles, the least sum is 0.51; pushing the twelve worst downhill gives 0.28 (claimed: at least 0.007).
That is sampling, not proof.

## E2. The main theorem (paper 2, Theorem 1)

No injective unit placement has all its folds uniformly close to a fixed periodic pattern with simple stars. **We have
not checked this argument.** The steps we would press on: no intermediate distance, clustering into a covering of
polynomial growth, the two ends of a class when its order is dense, and the uniform lower bound just before the last use of Lemma 4.

## E3. A finite frame cannot be completed (ours; neither draft says it)

**Claim.** Let S be a finite connected oriented triangulated surface with a placement P in R^3, unit triangles, and
velocities U_i with (P_j - P_i) . (U_j - U_i) = 0 on every edge and N . U_i > 0 for every face N at i, as paper 3 asks.
Suppose every corner with all seven triangles has a simple star. Then some corner of S does not have all seven.

**Argument.** Put J_ij = -theta_ij f(b_ij . U_i), b_ij the unit vector from i to j. The fold has one value on an edge,
b_ji = -b_ij, f is odd, and b_ij . U_i = b_ij . U_j, so J_ij + J_ji = 0. If all corners were complete the sum of all J would
be zero by pairs, yet by E1 at least (7/1000) sum |U_i|^p > 0. It uses E1 and not E2.

With a boundary the same sum says that whatever the finished corners make leaves along edges to unfinished ones.
[`frame.py`](frame.py) measures this on the 2,065-face frame: 483 finished corners make 32.8822, and 32.8822 leaves.
The least outflow at a finished corner is 0.5519 |U|^p. By Lemma 4 of paper 2 the claim also covers an infinite S of
subexponential growth with bounded U.

Please try to break it. Does paper 3's construction need all of these hypotheses, or could a completed frame avoid them (velocities
that vanish somewhere, or a separation that starts at second order)? The claim is about finite frames of this kind. It says nothing
about a sheet whose folds never repeat, or about how far a frame with holes can be filled.

## E4. The frame itself (paper 3), if time allows

The passage from the integer data to the infinite injective surface with boundary, sections 4 to 6. `frame.py` confirms in floating point:
2,081 corners, 4,849 edges, 2,700 triangles, edges unit to 1.3e-15, field equations to 7.1e-15, every corner product
positive (least 2.2e-9), 2,065 of the 2,240 faces of the six-ring disk (all of rings 1 to 5, 1,218 of 1,393 in ring 6),
and no edge crossing a triangle it shares no corner with. It does not test triangles that share a corner, and we have not checked sections 4 to 6.

## To run

    python3 star.py                 # numpy and scipy, about 45 seconds
    git show e447d9075226b8cd3d2ced3f4d65c1d537904895:seven/lab/refit/frame.json > frame.json
    python3 frame.py frame.json     # numpy, about 2 seconds
