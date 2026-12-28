# Four quiet arcs force an edge conflict or a double turn

28 December 2026 · Computer-assisted proof draft for independent review

[Mobile explorer](https://proofs.mino.mobi/seven/explore/returns#corners) ·
[Interval proof](four.cpp) · [Count](four.py) · [Five-corner argument](wheel.md)

## Result

In a [binary comparison at exponent zero](scales.md#3-zero-d),
let O have seven ordinary neighbors in cyclic order. Call the
four neighbors of a corner outside this star its exterior.
Use ordinary comparison signs at O and the corners and require
that each corner used has only ordinary neighbors.

**Four consecutive corners cannot all be active with all their
exterior neighbors inactive.** This uses the fact that the limit
comes from embedded disks. Even a limit with coincident vertices
has to pass the winding test below.

This rules out **all 36** [former 34-site repeats](wheel.md#5-repeating-candidates).
In W18, take center 9 on ring two and its four children 23–26
on ring three. The eleven consecutive active sites across the
join cannot rescue these corners. The obstruction is local.
It needs no periodic speeds, no zigzag and no restriction to a
particular first rim.

The counting application below specializes to the lone flat
zigzag with V = 111111111, E = 110111101, W = 110110110.
The other binary patterns, positive exponents and the existence
of an infinite embedded plane remain separate questions.

## 1. Five steps with two free ends

Write the neighbors in order U₀,…,U₆ with the four stipulated
corners U₁,…,U₄. Each needs at least three active neighbors by
[odd §1](odd.md#1-parity-at-an-ordinary-star). Thus O, U₀ and
U₅ are active too. U₆ can have either status.

Put O at zero. Write uᵢ for Uᵢ, Xᵢ for the vertex opposite O
across UᵢUᵢ₊₁ for i = 0,…,4, xᵢ = Xᵢ−uᵢ and x₅ = u₅−X₄.
All Xᵢ are inactive. At each of the four corners, the exterior
rays turn by 60° three times about the signed displacement.
The extreme rays are opposite, so Xᵢ₋₁ = uᵢ−xᵢ there.
This gives the [five-corner recurrence](wheel.md#1-five-consecutive-corners)
with one fewer step. For i = 0,…,4,

    tᵢ = xᵢ·uᵢ = (−1)ⁱ z,       −1/2 ≤ z ≤ 1/2,
    eᵢ = uᵢ₊₁−uᵢ,               xᵢ₊₁ = eᵢ−xᵢ,
    eᵢ = ((xᵢ−uᵢ)/2 ± (xᵢ×uᵢ) √((1/2−tᵢ)/(1+tᵢ))) / (1−tᵢ).

For clarity, eᵢ has products −1/2 with uᵢ and 1/2 with xᵢ.
Hence tᵢ₊₁ = −tᵢ, and 1 = eᵢ·(xᵢ−uᵢ) gives tᵢ ≤ 1/2.
Both signs of t occur. Reflection reverses all branch signs
and carries signed displacements D to −RD for reflection R.
This preserves normal inequalities and edge equalities. There
are sixteen lists to test with the first sign positive.

The program starts at x₃ = (1,0,0), u₃ = (−z,√(1−z²),0).
To step backward it uses −xᵢ₊₁ and the opposite branch sign,
as in the five-corner replay.

## 2. Two tests for the motion

For each of the four interior corners j the following are five
successive rays in the coherent order.

    xⱼ,  uⱼ₊₁−uⱼ,  −uⱼ,  uⱼ₋₁−uⱼ,  −xⱼ.

The four consecutive cross products n have nonnegative products
with its signed direction. At j = 0 retain only the first four
rays, using u₆ as predecessor. At j = 5 retain only the last four
rays with u₆ as successor. Even at the ends the direction is
perpendicular to xⱼ because X₀ and X₄ are inactive.

### An edge with two outward pulls

At two adjacent interior corners test whether their **outgoing**
edge products are forced to have the same strict sign. This is
impossible by [the mean-edge rule](ends.md#1-motion-and-orientation).
For a target a, the outgoing edge or its negative, take two
available normals n,m. If the three numbers

    xⱼ·(n×m),    xⱼ·(n×a),    xⱼ·(a×m)

have the same strict sign, the projection of a to the plane
perpendicular to xⱼ is a strictly positive combination of the
two independent projected normals. A unit direction in this
plane satisfying both face inequalities has strictly positive
product with a. Use the same choice of sign at both ends.
This test covers every list on 0.26 ≤ |z| ≤ 0.5, including
the singular end values. It also covers some entire lists.

### Seven velocities in four variables

On the remaining intervals divide the actual displacements at
O and U₀,…,U₅ by their maximum length. Pass to a subsequence
and denote the limits by g,D₀,…,D₅. At least one has norm one.
All Xᵢ have vanished on this scale. We deliberately leave U₆
out of the normalization. With h² = 1−z², wⱼ = xⱼ×uⱼ,
rⱼ = uⱼ−tⱼxⱼ and fⱼ = eⱼ·wⱼ, the exact mean-edge equations
give

    h²Dⱼ = (g·uⱼ) rⱼ + bⱼ wⱼ,
    bⱼ₊₁ = (1+tⱼ)(uⱼ+uⱼ₊₁)·g / (2fⱼ) − bⱼ.

Indeed Dⱼ·xⱼ = 0 and Dⱼ·uⱼ = g·uⱼ, and rⱼ,wⱼ form an
orthogonal basis of squared length h². The products of eⱼ
with rⱼ,rⱼ₊₁ are −(1+tⱼ)/2 and (1+tⱼ)/2. Its products
with wⱼ,wⱼ₊₁ are fⱼ and −fⱼ. Substitute into
eⱼ·(Dⱼ−Dⱼ₊₁) = 0. Use this test only where every |fⱼ| ≥ 1/32.

Thus all velocities are linear in (g,b₀), which cannot vanish.
Rows 0–6 are the inequalities (uⱼ₋₁×uⱼ)·g ≥ 0 with cyclic
indices. Rows 7+4j through 10+4j use the four normals above
against h²Dⱼ. Replace a missing row by zero. Except for the
all-plus list, omit all rows requiring u₆ as well.

The checker selects five rows with all five cyclic four-row
determinants strictly of one sign. By the
[cofactor identity](wheel.md#an-explicit-contradiction-of-the-face-signs)
this forces all five forms to vanish and gives rank four.
The table merely suggests which inequalities to try. The
determinants must pass on the entire closed interval.

## 3. Why winding matters

Only the all-plus list needs the last ray. Throughout
−0.26 ≤ z ≤ 0.26, the checker verifies 0 ≤ t = u₀·u₅ ≤ 3/4.
The two possible unit rays with products 1/2 against both are

    u₆ = ((u₀+u₅)/2 ± (u₀×u₅) √((1/2+t)/(1−t))) / (1+t).

The plus choice fails the velocity test. For the minus choice
put a = −(u₀+u₁+u₂). On **the whole connected interval**,
the checker proves

    a·(uⱼ×uⱼ₊₁) > 0          for all seven edges, cyclically.

This axis is a geometric test direction, independent of the
motion. Project the spherical link orthogonally perpendicular
to a. Each short great-circle arc is the radial normalization
of a straight chord. The strict tests keep its projection away
from zero and give a positive turn less than π. The sum divided
by 2π is an integer, continuous in z even as the axis varies,
so one evaluation suffices.

At z = 0 the first six rays read A,B,C,A,B,C where

    A = (0,1,0),     B = (1/2,1/2,1/√2),     C = (−1/2,1/2,1/√2).

The minus choice gives u₆ = 2(A+C)/3 − B. The projections of
A,B,C sum to zero and are equally long, hence successive
turns are 120°. The last ray projects to −5/3 times the
projection of B. The seven turns are five of 120° and two of
60°. Their sum is **720°**.

This integer persists under small perturbations of the rays
with the axis fixed. But each approximating embedded star has
a simple closed link on a small sphere about its center. A
simple loop avoiding the poles has longitude winding 0 or ±1.
For instance stereographically project from one pole. The
other pole maps to the origin and the Jordan curve has index
0 or ±1 there. This excludes the minus choice even though the
limiting link itself need not be simple.

## 4. Replay of the local theorem

    g++ -std=c++17 -O3 -Wall -Wextra -Werror -ftrapv four.cpp -o /tmp/seven-four
    /tmp/seven-four

[The shared arithmetic](wheel_interval.h) encloses operations
outward on a 10⁻¹² grid with signed 128-bit products, integer
verification of each square root and clipping of unit coordinates.
Each of the sixteen lists starts with three closed intervals
cut at ±0.26. Both children of every split contain the midpoint.
There are 8,611 splits, maximum depth 16, and 8,659 leaves.
4,203 use the edge test and 4,456 use cofactors. In 861 of the
latter leaves the other completion is excluded by winding.
The program requires the winding inequalities on **every**
middle leaf of the all-plus list, with no early return there
by the edge test.

## 5. A demand that can travel through many blocks

Use the blocks of [wheel §4](wheel.md#4-counting-across-the-join),
numbered along a single parity path. In one block let m count
active sites on rings 2–10 projecting to columns 7–51 by first
parents. Set h = 1 if site 7 on ring two or site 19 on ring
three is active, and h = 0 otherwise. Let h′ be the same bit
in the next block. In this block's numbering h′ tests site
52 on ring two or 136 on ring three. The shifts are 45 and 117.

**We claim m ≥ 34 + 2h − 2h′.** In particular a cost of 32
followed by any number of 34s need not be analyzed by listing
all possible strings of blocks. The two missing units must
be paid when the bit first drops back to zero.

Here are the three finite checks. Use the open formula of
[wheel §3](wheel.md#3-from-30-to-32-in-a-single-block).
For the new rule take each center from rings 2–5. Select
four consecutive corners, all on rings 2–8. If all are active
at least one of the thirteen distinct exterior sites must be
active. Drop a clause with an unknown premise or an unknown
alternative outside the block. First-rim bits are fixed.
Use the *interior* version of wheel §4 only where specified.
It applies when ring nine in columns 8–50 is inactive.

Write S for the following 32 sites.

| Ring | Sites |
| --- | --- |
| 2 | 13–20, 28–35, 48–51 |
| 3 | 39–41, 78–80, 130–135 |

1. **If m ≤ 33, the support contains S.** The old open count
   gives at least 32 through ring eight. Thus at most one
   further site is available on rings nine and ten. An active
   interior site of ring nine needs an active lateral neighbor
   or child, both options within this block. This permits the
   interior count. Of the [twelve covering sets](wheel_check.py)
   in wheel §4 only S remains. Each 33-site set fails a new
   clause. Each other 32-site set fails four clauses with no
   common positive literal, so a single addition cannot rescue it.
2. **An entry h = 1 costs at least 34 through ring eight.**
   Require one of the two entry sites and use the open count.
   A budget of 33 is unsatisfiable.
3. **If h = 1 and m ≤ 35, the support contains S together with
   two more sites.** Part 2 leaves at most one site on rings
   nine and ten, justifying the interior count again. The two
   extra sites are either ring-two 7 and ring-three 19, or
   ring-three 19 and ring-four 50. For this check require an
   entry, forbid both indicated 34-site subsets and use a budget
   of 35. No solution remains.

In parts 1 and 3 there is room for at most one addition to the
indicated set. We prove h′ = 1. At 135 on ring three the only
active neighbors in that set are ring-two 51 and ring-three 134.
If h′ = 0 the third active neighbor must be one of 353,354,355
on ring four. With no further additions, each has at most two
available active neighbors. In particular 355 can use 135 and
possibly 356 outside the block, but 136 is inactive. This
contradicts [odd §1](odd.md#1-parity-at-an-ordinary-star).

Together with m ≥ 32, parts 1–3 prove the claim for all four
choices of h,h′. Summing on n successive blocks gives at least
34n−2. As in [nine §4](nine.md#4-the-bill-in-d), count both
parity paths over eighteen spine steps and divide by two in
the limit. The thirteen active tips and at least 34 further
active sites give **47 off the spine per nine on it**, hence
**47/56** of the weight off the spine. No repeat assumption on
the activity beyond the first rim was used.

## 6. Testing repeats separately

Require the outer activity bits to repeat in the same block and
all sites beyond ring eight to be inactive. Use the previous
[cyclic formula](wheel.md#5-repeating-candidates) and add the
four-corner rule through centers on ring six. On 23,229 sites
there are 403,722 clauses before the budget. All 36 former
placements at 34 fail and none pass at 35. The count at 36 is
**90**, paired into 45 by reversal. In the table the numbers
are counts of active sites on successive rings.

| Rings 2–8 | Placements |
| --- | ---: |
| 17, 8, 2, 1, 2, 3, 3 | 48 |
| 17, 8, 2, 1, 1, 3, 4 | 16 |
| 18, 8, 1, 1, 2, 3, 3 | 14 |
| 17, 8, 1, 2, 2, 3, 3 | 8 |
| 17, 8, 1, 2, 1, 3, 4 | 4 |

**All 90 fail at the middle of the three active sites on ring
seven.** The replay finds four corners there and checks all
thirteen exterior neighbors. Those on ring nine are inactive
by the repeat hypothesis. The others lie inside the block.
This last step would be invalid with an arbitrary exterior.
The [viewer](https://proofs.mino.mobi/seven/explore/returns#spread)
labels the pairs T01–T45 in lexicographic order of the sorted
site lists, taking the earlier member first. R denotes reversal.

## 7. Counting replay

Use Python 3 with assertions and python-sat. Run the earlier
[wheel replay](wheel.md#6-replay) first for its lower bound and
twelve-member cover.

    python3 -B four.py short former
    python3 -B four.py entry carry
    python3 -B four_check.py
    python3 -B four.py repeat

The two open counts in [four.py](four.py) use 157,878 and
387,266 clauses before the entry requirement and budget.
[The second replay](four_check.py) constructs links and
exterior arcs separately and uses an independent unary counter.
Both use CaDiCaL 1.9.5. The geometry and SAT reductions
remain subject to independent audit.

[Next · three corners with quiet flanks](flanks.md)
