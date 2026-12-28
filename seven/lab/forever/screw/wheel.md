# Five consecutive corners and a 46/55 bound for nine steps

28 December 2026 · Computer-assisted proof draft for independent review

[Follow-up · four corners, double winding and 47/56](four.md) · [Three with quiet flanks and 49/58](flanks.md) ·
[Mobile explorer](https://proofs.mino.mobi/seven/explore/returns#spread) ·
[Interval proof](wheel.cpp) · [Count](wheel.py) · [Second count](wheel_check.py) ·
[Former 43/52 bound](turn.md)

## Result

Two new local obstructions apply to ordinary stars in the
[binary comparison at D = 0](scales.md#3-zero-d). The first
rules out all seven [former cases up to reversal](turn.md#6-seven-cases-up-to-reading-direction).
The second rules out the narrow chains that replace them.

On the lone flat zigzag prescribe the same repeating words as before.

    V = 111111111
    E = 110111101
    W = 110110110

The following counts concern activity beyond the first rim.

| Count per block | Result |
| --- | ---: |
| One block of rings 2–8 with free exterior | ≥ 32 |
| Average over consecutive blocks of rings 2–10 | ≥ 33 up to end effects |
| Smallest support passing the specified repeat tests | 34 |

The first two bounds require no repetition of the outer activity.
There are thirteen active tips per nine spine sites, so at least
**46 of every 55 active sites in the limiting count lie off the
spine**. The last row concerns a finite set of necessary tests.
There are 36 repeating candidates at 34. A compatible motion
for even one remains open. This calculation does not settle
the infinite embedding question or the positive-exponent case.
The general binary bound remains [two thirds](ends.md).

## 1. Five consecutive corners

Let O be an ordinary star. Its seven neighbors in oriented order
are U₀,…,U₆. At Uᵢ call the four neighbors outside the star
of O its exterior neighbors. The three others are Uᵢ₋₁,O,Uᵢ₊₁
in one of the two reading directions. The exterior neighbors
form a consecutive arc. Assume ordinary comparison signs at
the stars used here.

**Five consecutive Uᵢ cannot all be active with all their
exterior neighbors inactive.** O need not be active. No equality
of speed scales is assumed.

Use the [mean-edge and face signs](ends.md#1-motion-and-orientation)
for a zero-exponent binary comparison. Assume for contradiction
the five are U₁ through U₅. Each has four consecutive quiet rays.
They are perpendicular to its limiting signed unit displacement,
and turn by positive 60° three times in that plane. In particular
the first and last rays are opposite. This argument is made
separately at each corner, before comparing any speeds.

### A one-parameter family

Put O at zero and write uᵢ for Uᵢ. Let Xᵢ be the other vertex
opposite O across UᵢUᵢ₊₁ for i = 0,…,5. Write xᵢ = Xᵢ−uᵢ
for i through 5 and x₆ = u₆−X₅. At each of the five corners
the opposite rays give Xᵢ₋₁ = uᵢ−xᵢ. Thus for each of six steps

    e = uᵢ₊₁−uᵢ,    xᵢ₊₁ = e−xᵢ,
    e·uᵢ = −1/2,     e·xᵢ = 1/2,    |e| = 1.

The last two products use only equilateral faces. With
tᵢ = xᵢ·uᵢ, substitution gives tᵢ₊₁ = −tᵢ.
Since e·(xᵢ−uᵢ) = 1 we have tᵢ ≤ 1/2, so z = t₀ lies
in [−1/2,1/2]. Solving the two linear products and unit norm,

    e = ((xᵢ−uᵢ)/2 ± (xᵢ×uᵢ) √((1/2−tᵢ)/(1+tᵢ))) / (1−tᵢ).

Both signs are allowed, including double roots. We also require
u₀·u₆ = 1/2 to close the seventh face. Reflection reverses
every sign. Under an orthogonal reflection R take all signed
displacements D to −RD. This preserves the face tests, and
negates both sides of every edge equality. Therefore testing
32 lists with the first sign positive suffices.

The [interval replay](wheel.cpp) starts at the middle to keep
the enclosures narrow. It sets x₃ = (1,0,0) and
u₃ = (−z,√(1−z²),0). The backward step starts with −xᵢ₊₁
and uses the opposite branch sign. Indeed
(−xᵢ₊₁×uᵢ₊₁)·(−e) = −(xᵢ×uᵢ)·e.

### Three velocities, four unknowns

On a given interval the checker can select any adjacent pair
Uᵢ,Uᵢ₊₁ among the five. Divide the actual displacements at
O and these two sites by the largest of their three lengths,
pass to a subsequence and denote the limits by g,Dᵢ,Dᵢ₊₁.
At least one has length one. Exterior neighbors of these two
sites have vanished at this scale. Taking the limit of the
exact mean-edge identity gives, for j = i,i+1,

    Dⱼ·xⱼ = 0,    Dⱼ·uⱼ = g·uⱼ,    e·(Dᵢ−Dᵢ₊₁) = 0.

Even a zero velocity obeys all the weak face signs.
Put h² = 1−z², wⱼ = xⱼ×uⱼ and rⱼ = uⱼ−tⱼ xⱼ.
The latter two are orthogonal, have squared length h²
and span the plane perpendicular to xⱼ. Thus

    h² Dⱼ = (g·uⱼ) rⱼ + bⱼ wⱼ.

Take f = e·wᵢ. Then e·wᵢ₊₁ = −f, while the products of
e with rᵢ,rᵢ₊₁ are −(1+tᵢ)/2 and (1+tᵢ)/2 respectively.
Whenever f is bounded away from zero, substitute

    bᵢ = b,   bᵢ₊₁ = B·g−b,    B = (1+tᵢ)(uᵢ+uᵢ₊₁)/(2f).

Only the four components of (g,b) remain. They cannot all vanish.
When the division is unavailable the checker must use another
test or subdivide.

### An explicit contradiction of the face signs

Rows 0 through 6 are the linear forms (uⱼ₋₁×uⱼ)·g, cyclically.
At each of the two corners take the following five consecutive
rays in coherent order.

    xⱼ,   uⱼ₊₁−uⱼ,   −uⱼ,   uⱼ₋₁−uⱼ,   −xⱼ

For each consecutive pair with cross product n, append the
linear form n·(h² Dⱼ) using the substitutions above. These are
rows 7–10 at i, 11–14 at i+1. All fifteen forms are nonnegative.

The checker selects five rows a₀,…,a₄. Let cₖ be the determinant
of four consecutive rows beginning at k in this cyclic list.
The alternating cofactor identity gives

    Σ cₖ aₖ₊₄ = 0            (indices modulo five).

When all five determinants are strictly of the same sign,
every selected form must vanish. A nonzero determinant also
gives rank four, impossible for a nonzero (g,b). The table in
the program only suggests rows. The signs must be proved on
the full interval each time.

### Replay details

The grid unit is 10⁻¹². The program checks integer squares
around every square-root guess, uses signed 128-bit products
and rounds intervals outward. Clipping uses unit coordinate
bounds. Every bisection keeps the midpoint in both halves.
A box can be discarded only by the seventh face or by the five
cofactors. The complete check takes 5,558 splits, maximum depth
11. Of the 5,590 leaves, 4,148 fail closure and 1,442 fail the
velocity tests.

## 2. Two triangles sharing an edge

Let P,C be the ends of an edge and L,T the vertices opposite
it in its two faces. All four are ordinary and active. At P and
C assume the four neighbors outside these four vertices are
inactive. At L and T allow **at most one** additional active
neighbor each. These assumptions are inconsistent.

At either end L or T, two of the five positions outside the
pair P,C are already inactive. These are the ones immediately
beside the pair. The other three positions thus have at most
one active site. Read the link at L as

    Z, C, P, J, three further rays, back to Z.

Put L at zero, write u,f,p,v for the rays to Z,C,P,J, respectively.
If the entire arc J through Z is inactive, the
[five-ray exclusion](ends.md#2-five-consecutive-inactive-neighbors)
applies. Otherwise one of the three interior positions is active.
Its two flanking rays are quiet. If they differ in space, the
[edge test](odd.md#1-parity-at-an-ordinary-star) makes this
active ray equatorial too. This again gives the excluded four
positive turns, since the proof only needs the two ends J,Z
quiet and the four turns between them.

Thus the flanking rays coincide. The passage through the
intervening active ray returns to the same direction. The
other two steps are positive 60° turns, so u·v = −1/2 and
the signed direction at L is along v×u. The faces from Z to C
and P to J give

    (v×u)·(u×f) = −1/4−v·f ≥ 0,
    (v×u)·(p×v) = −1/4−u·p ≥ 0.

At C the four quiet neighbors have opposite extremes, one of
them Z. The other is Z′ = 2C−Z beside T. Likewise J′ = 2P−J.
Repeating the arc argument at T gives |Z′−J′|² = 3. But

    |Z′−J′|² = |2(f−p)−(u−v)|²
             = 3 + 4(v·f + u·p) ≤ 1.

This proves the claim using only local geometry. The two
opposite vertices of the two faces do not have to be spatially
distinct for the argument.

## 3. From 30 to 32 in a single block

Use the [open block of turn §4](turn.md#4-exhaustion-with-an-open-boundary).
A block consists of columns 7–51 on ring two and the later
sites projecting to them by taking first parents. Consecutive
blocks on a parity path shift the columns by 45. Extend the
projection to rings nine and ten when specified. Adjacent sites
differ in projection by at most one. Indeed the first-parent
indices of consecutive children are equal or consecutive, and
the two parents of any shared child are consecutive.

Each rule has active premises and a list of alternatives,
at least one of which must be active. Drop a rule needing
an unknown exterior premise or allowing an exterior alternative.
All first-rim bits are fixed.

* In §1 the five consecutive corners form the premise. The
  sixteen distinct exterior neighbors form the alternatives.
  The center may be inactive. We use centers from ring two
  outward and only groups with all five corners at ring two
  or farther out.
* In §2 the four vertices form the premise. Include the eight
  neighbors outside the diamond at the ends of the shared
  edge in the alternatives. At each opposite vertex there
  remain three positions. Omit one of these three on each
  side and include the other two. Use all nine choices. If
  each side has at most one extra active site, a choice omitting
  those sites contradicts the rule. All four vertices must lie
  at ring two or farther out.

For example in A00, center 128 on ring three has five consecutive
active neighbors, 129 on ring three and 337,336,335,334 on ring
four. Their exterior neighbors are inactive. In the open placement
F the center is 35 on ring two. The five neighbors are 36 on ring
two, 93,92,91 on ring three and 34 on ring two.

With wheel centers through ring six, before §2, the count leaves
42 supports at 31 and none smaller. All 42 fail §2. In 21 the
shared edge is 115–116 on ring three, with opposite sites 44
and 303 on rings two and four. In the other 21 use 128–129,
49 and 337. The direct lower-bound replay uses just centers
and first edge endpoints through ring four for the two new
rules. It rejects a budget of 31 on 23,229 sites and 149,735
clauses before the budget.

## 4. Counting across the join

Write m for a block's total on rings two through ten. We have
m ≥ 32. Suppose m ≤ 33. Ring nine must be inactive in columns
8–50. Otherwise the active site there has an active lateral
neighbor or an active child by [ends §3](ends.md#3-two-applications).
Both sites would count in this block beyond ring eight, giving
m ≥ 34.

Reapply the two local star tests at ring-eight sites all of whose
children project into 8–50. These are the five-quiet-neighbor
and [active-triangle](odd.md#1-parity-at-an-ordinary-star)
tests, setting only those interior children inactive. Keep both
boundary columns free on ring nine. In this count use the new
rules through ring five. For the 379,123 clauses before the
budget, every solution with at most 33 sites on rings 2–8
contains a member of this [twelve-element list](wheel_check.py).
Four have 32 sites and eight have 33. The list covers supersets.
It need not list a 33-site solution separately when the solution
already includes a listed set of 32.

No listed set uses either of the first two columns. Thus for
m ≤ 33 at most **one site** in those columns can be active
through ring ten. Now take m = 32. In the first 32-site case,
site 135 on ring three needs help across the join. In the other
three, site 51 on ring two does. Here is the complete check,
using unwrapped indices.

| Site | Active neighbors in this block or on the first rim | Possible help in the next block |
| --- | --- | --- |
| 135 on ring three | 134 on ring three and 51 on ring two | 52 on ring two or 136 on ring three |
| 51 on ring two | 50 on ring two and 132 on ring three | 52 on ring two |

Each active site here needs at least three active neighbors by
[odd §1](odd.md#1-parity-at-an-ordinary-star). Either helper has
at most two active neighbors on the first rim or in the old
block. Any further neighbor lies in columns 52–53 of the next
block. The helper and its additional neighbor therefore consume
at least **two sites** in those first two columns. The next
block must have m ≥ 34.

Pair every 32 with its successor. The pairs are disjoint, each
costs at least 66, and all unpaired blocks cost at least 33
except possibly the last. On any n consecutive blocks the sum
is at least **33n−1**. As in [nine §4](nine.md#4-the-bill-in-d),
take both parity paths over eighteen spine steps and divide by
two. We obtain at least 13+33 = 46 off the spine per nine on it
in the limit.

## 5. Repeating candidates

Use the cyclic tests of [turn §4](turn.md#4-exhaustion-with-an-open-boundary)
with the exterior beyond ring eight inactive. Add §1 through
ring six. The first 34-site solutions exhaust after 36 choices.
All 36 pass §2 through ring four as well. Their last active ring
is at most five. These are tests on activity bits only. No claim
of periodic displacements, periodic embedded triangles or even
feasibility of the continuous local motions is involved.

The eighteen lines at the top of [wheel.py](wheel.py) correspond
to W01–W18 in the [viewer](https://proofs.mino.mobi/seven/explore/returns#spread).
Each field gives the indices on one ring from two outward.
The other eighteen, marked R, use [reversal](turn.md#6-seven-cases-up-to-reading-direction)
with the additional map j ↦ 75−j modulo 801 on ring five.
Ring-four site 28 has final child 75, giving that offset.

| Counts starting at ring two | Representatives |
| --- | --- |
| 15, 13, 6 | W01 |
| 16, 12, 6 | W02–W05 |
| 17, 9, 4, 4 | W06–W09 |
| 17, 9, 5, 3 | W10–W13 |
| 17, 10, 7 | W14 |
| 17, 11, 6 | W15–W16 |
| 18, 10, 6 | W17 |
| 20, 14 | W18 |

W18 has no ring-four activity. Its eleven consecutive ring-two
sites 45–51,7–10 cross the join. This makes it a short candidate
for testing how repeated stars can carry compatible displacements.

## 6. Replay

Use a compiler supporting signed 128-bit integers, Python with
assertions enabled and python-sat (tested with 1.9.dev28).

    g++ -std=c++17 -O3 -Wall -Wextra -Werror -ftrapv wheel.cpp -o /tmp/seven-wheel
    /tmp/seven-wheel
    python3 -B wheel.py open interior
    python3 -B wheel.py chains repeat
    python3 -B wheel_check.py

The last replay rebuilds the previous clauses using
[turn_check.py](turn_check.py), selects the exterior rays by
cyclic position, uses a separate unary counter and checks that
no small interior solution escapes the explicit cover. Both
counts use CaDiCaL 1.9.5. They cross-check the discrete
count. The geometric lemmas still need independent review.
