# Seven 07 · Both escapes stop at neighboring stars

30 December 2026 · Proof draft using the one-corner result ·
[Exact checker](nextstar.py) · [Two local constructions](shut.md)

At the four-edge band of [inner §2](inner.md#2-what-a-second-layer-would-require)
one can fit infinitely many disjoint completed corners by allowing
changes of order at shut hinges. **Completing four neighboring stars
excludes even a pair converging to the same limit.** No hinge
clearance, common direction, global order or exclusion of endless
pleats is required.

Use the eleven-occurrence path and the new fan at O with spokes
U,P,W,Q,V as in [shut §1](shut.md#1-which-two-hinges). In addition
require complete seven-stars at U,V,P,Q with the usual incidences
of the triangular tiling. Write B = X₃ and C = X₄. In particular,
in the direction tested below, the link at U reads

    O → A → B → C → S → Z → P → O.

The reflected case uses the corresponding link at V. Only U and
sometimes P need to be complete in the displayed direction.
These are conditions on a fixed finite neighborhood. All its
corresponding positions must converge to a common limit, with
only the old eleven occurrences constrained to their 10⁻⁷ box
after one common choice of frame in the limit.

## 1. Both cases force Z back to O

We use two local inputs about disjoint embedded unit patches.

* At a complete seven-star a change of comparison sign cannot be
  an **isolated** shut hinge, meaning that both adjacent hinges
  at this vertex are open. For a star with no three consecutive
  shut folds this is the one-corner implication of
  [the pleat theorem, step 2](https://github.com/minormobius/agent01/blob/d01fbf331d2f7ba25409379ae7ba72040cee0f4d/seven/lab/forever/pleats.md#proof)
  used in [triples §3](../../triples.md#3-the-other-end-of-the-edge).
  If there are three consecutive shut folds, their four faces
  traverse a single spherical arc four times and return to the
  starting direction. The other three arcs form a spherical
  equilateral triangle. Its two intermediate vertices cannot
  turn back, and any turn at its ends is adjacent to the triple.
  There is no isolated shut hinge anywhere in that star.
* A face cannot have all three edges shut. Indeed the three
  neighbors would each tend to that triangle. Over a small fixed
  central disk every two neighbors have to straddle the center
  face in height by the [three consecutive faces test](../../paths.md#three-consecutive-faces)
  at their common corner. This test uses just those three faces.
  Three neighbors cannot be pairwise on opposite sides.

Suppose the pair of sequences exists. Fix face signs on a
subsequence, positive on the old faces. By [shut §§1–5](shut.md)
we have only the following two cases up to reflection.

1. **U,P shut at O.** The sign changes across OU. At its end U,
   the adjacent edges are UA and UP. The hinge on UA is open
   since B ≠ O. Thus UP has to be shut.
2. **P,W shut at O.** The sign changes across OP. At its end P,
   the adjacent edges are PU and PW. The latter cannot shut,
   since OPW already has its other two edges shut. Thus PU has
   to be shut.

In either case the opposite tips of UP are O and Z. Consequently
Z = O in the limit. No assertion about their relative speeds is
used. In particular this argument only needs UP to **shut**, even
if one does not know the comparison sign on UZP.

## 2. Two choices for S, each with a forbidden comparison

Use O as origin. Write a = −U, b = C−U and c = a·b. These are
unit vectors a,b with .61 < c < .62. Since S is a unit neighbor
of U,C,Z and Z = O, the two solutions are

    t = 1/(2+2c),
    S₋, S₊ = U + t(a+b) ∓ √((1−t)/(1−c²)) (a × b).

In particular the minus choice subtracts the multiple of a × b.
The checker verifies |B−S|² > .30 for both choices. Thus the hinge
on UC is open. The hinge on US is open too since C ≠ Z. Starting
on the old face UBC, order therefore stays positive on **both**
UCS and USZ. The corresponding double-area normals at U are

    n₁ = b × (S−U),          n₂ = (S−U) × a.

We get a contradiction using just n₁ at S₋ and just n₂ at S₊.

Indeed let v be the field of differences II minus I on the seven
centers J = {−3,…,3}, divided by its maximum absolute coordinate
and taken to a subsequential limit as in [inner §§2–3](inner.md#3-confining-the-velocity-at-0).
The old 21 comparisons are nonnegative, some comparison is at
least 1/6, and the eleven bar rows vanish. The positive face being
tested gives n·v₂ ≥ 0 by the same corner estimate at U. Its other
vertices need not be in J.

The two rows of weights in [nextstar.py](nextstar.py) certify

    n·v₂ + Σ λᵢ (old comparisons) + Σ μⱼ (bar rows) = e·v,
    min λᵢ ≥ .002,             ‖e‖₁ < .0001.

Here v₂ is at U, with all three components retained. The left side
is at least .002/6 and the right side is at most .0001 in absolute
value. This excludes both choices and proves the claim.

The weights were found by linear programming and rounded to
multiples of 10⁻⁹. The replay uses the same row order as
[inner.py](inner.py) and outward rational intervals from
[shut.py](shut.py). It evaluates the entire residual row over
the old box, including the square root and the chosen normal.
The two absolute sums are in fact below 9·10⁻⁶ and 11·10⁻⁶
respectively, in both readings. Interval evaluations of repeated
labels do not cancel their errors. No symmetry or equality of
positions of distinct lifts is assumed.

## 3. Finite consequence

Fix the indicated finite patch. There is a positive lower bound
on the maximum corresponding vertex distance between disjoint
embedded copies whose old positions both lie in the prescribed
box in one frame. Here one may use coordinates relative to each
copy's own O for testing the box, keeping the same axes and using
actual positions for the pair distance. Otherwise translate each
pair together to fix the first O. The finite unit graph is connected,
so a subsequence gives exactly the forbidden common limit.
Consequently there is a uniform finite packing bound with O in
any unit ball, by packing the bounded coordinate tuples. The
distance bound is qualitative.

In particular, in a whole-plane limit supplied by disjoint pairs
this specific old strip cannot occur, even if changes elsewhere
run along endless zigzags. This says nothing about sufficiently
different four-edge shapes. The local examples of [shut §7](shut.md#7-infinitely-many-disjoint-copies-including-on-the-lifted-path)
do not have the required neighboring stars.

Run the checks from this directory.

    python3 -BS fourchain.py
    python3 -BS inner.py
    python3 -BS shut.py
    python3 -BS nextstar.py
