# A signed margin when the unshared tip has little weight

28 December 2026 · Computer-assisted proof draft for independent review

[When the slow tip retains full weight](saturation.md) ·
[An alternative law without a common cap](scales.md) ·
[Kernel replay](credit.py) · [Flow checks](rim_flow.py) ·
[Every common cap on five templates](credit_caps.md) ·
[Two slow tips](two_still.md) · [Weight bound](adjacent.md) ·
[View the limiting geometry](https://proofs.mino.mobi/seven/explore/tips?patch=S)

## Result

Consider a limiting comparison on a lone flat zigzag. At a spine
vertex V let W₁,W₂ be its shared neighbors and E the unshared
neighbor in the first ring. For speed u use a common weight

    b = min(1,(u/T)^s),     0 < s ≤ 1,       T > 0,
    zᵢⱼ = min(1,bⱼ/bᵢ).

Use limits of these ratios along comparisons. In particular speed
ratios tending to zero do not by themselves force z to vanish.
All scores are per unit weight at the specified vertex.

The following lower bounds hold **before using any of the
original neighboring balances**. Here g is relative speed,
and the score is the revised signed balance at V.

| Power | Condition | Score exceeds |
| --- | --- | ---: |
| 0 < s ≤ 1/4 | zᵥₑ ≤ 1/42 | 0.001 |
| 0 < s ≤ 1 | zᵥₑ ≤ 1/200 | 0.0015 |
| 0 < s ≤ 1 | zᵥₑ = 0 | 0.012 |
| 0 < s ≤ 1 | zᵥₑ = 0 and g of one W is zero | 0.024 |

Both W vertices can move in the first three rows. The
motion can change from turn to turn.
The statement includes the case of two vanishing relative
weights from [the previous example](two_still.md) and applies
throughout a nonzero range of weights.

The key is an exact divergence-√5 flow adapted to the unique
zigzag. On each edge W–E a fraction

    ρ = (3−√5)/2 = 0.381966…

of the excess of W's weight over E's can be used at the incident
spine vertex. It costs none of W's old balance. We show that
all such payments are compatible simultaneously on the infinite
tiling, with an exact average cancellation in the limiting law
on the one-line event.

This is **a change to the signed test**. It gives no lower bound
of this kind on the old spine row in isolation. The other E
weights, ordinary seven-corners and the no-line event still
require work. In particular this does not rule out the full sheet.

## 1. Accounting on the weighted graph

Take the [edge kernel K](thin_tips.md#1-which-inequality-fails)
with the same 13 coefficients. On the four edges from V to
other spine vertices take K = 1. The convention on ordinary
edges is Kᵢⱼ + Kⱼᵢ = 2. Indeed t reverses sign with the speed
normalization, g inverts, and the signed fold is the same.
One may also work directly with any bounded family having
this reversal identity. The new local estimate only needs
the specified kernel on V–W and V–E. In applying other corner
estimates the same family must be used throughout.

Let p be the antisymmetric edge flow of §2, of absolute value
at most one and divergence √5. Write B for the original row
with the actual common cap, and A for the revised row before
redistribution. At any vertex i,

    Bᵢ = √5 − 7 + Σⱼ zᵢⱼ Kᵢⱼ,
    Aᵢ = Σⱼ zᵢⱼ (Kᵢⱼ − 1 + pᵢⱼ)
       = Bᵢ + Σⱼ (1−pᵢⱼ)(1−zᵢⱼ).

Every increment is nonnegative. The first formula for A has
exact cancellation across edges after multiplication by bᵢ,
since bᵢ zᵢⱼ is the smaller weight. This explains why the
increments can be kept in the average argument. It also
dominates B with the independent conservative choices of
[the older test](thin_tips.md).

At V the flow to either W is one, to E it is 1−2ρ, and along
the spine it is zero. At W the flow to each adjacent E is
1−ρ. Each W–E edge bounds a unique triangle VWE with a spine
vertex. Transfer from W to this V the amount

    ρ min(bᵥ,b𝑤) (1−z𝑤ₑ).

This is bounded by ρ times the smaller weight on the transfer
edge. The debit per unit at W is ρ z𝑤ᵥ (1−z𝑤ₑ), at most the
increment on W–E. The two payments at W use different edges.
In particular every off-line vertex retains at least its
original B. For a zero weight use zero transfer, or take
limits of the normalized expressions from positive weights.

The resulting spine score is

    Sᵥ = Σ_W zᵥ𝑤 Kᵥ𝑤 + zᵥₑ (Kᵥₑ−2ρ)
         + ρ Σ_W zᵥ𝑤 (1−z𝑤ₑ).

Use zᵥ𝑤 z𝑤ₑ ≤ zᵥₑ, also at limits. This gives the convenient
lower bound

    Sᵥ ≥ Σ_W zᵥ𝑤 (Kᵥ𝑤+ρ) + zᵥₑ (Kᵥₑ−4ρ).                (1)

No term from an original seven-corner balance appears in (1).
If those balances are separately proved nonnegative, their
previous capped shares remain available in addition.

## 2. A flow on the whole tiling

Use the abstract {3,7} plane with a specified bi-infinite zigzag.
It has the two wings of the [strip construction](obstruction.md#geometry-and-counting).
For clarity, starting on either boundary path of the zigzag,
attach a shared child B over each boundary edge and fill the
intervening fans by private children A. The next rim is the
path through the children in order. Repeating this on both sides
gives the full tiling. Indeed the union is simply connected with
seven faces at every vertex. Equipping the triangles with their
regular hyperbolic metric of angle 2π/7 gives a complete surface
by local finiteness, bounded degree and the one triangle shape
(a path escaping every combinatorial ball has unbounded length).
Developing gives the simply connected regular tiling.

On one side count periods per shift by two along the spine,
including one vertex of that side's spine parity. Let nⱼ count
vertices of rim j per period, with n₀ = 1 and n₁ = 2.
The first rim alternates B = W and A = E. Each B on a rim
has two parents, two lateral neighbors and three children.
Each A has one parent, two lateral neighbors and four children.
Starting each block with the shared child on the preceding
edge, the next cyclic word is obtained by

    B ↦ BA,     A ↦ BAA.

Thus there are nⱼ₋₁ B's and aⱼ = nⱼ−nⱼ₋₁ A's, with
nⱼ₊₁ = 3nⱼ−nⱼ₋₁. Put

    Dⱼ = nⱼ + nⱼ₊₁ − √5 Σ(k=0 to j) nₖ = 2ρ^(j+1).

For the identity, D₀ = 3−√5. The difference Dⱼ−Dⱼ₋₁
equals nⱼ₊₁−nⱼ₋₁−√5 nⱼ, which multiplies by ρ at
each step by the recurrence and ρ²−3ρ+1 = 0. The first
difference is 4−2√5. The number of outward edges crossing
the j-th cut is nⱼ+nⱼ₊₁. Dⱼ is how much to subtract from
full outward current on that cut.

**Initial currents.** Take zero on every spine edge, one
from V to W, 1−2ρ from V to E, and 1−ρ from W to E.
On the cut to rim two take one except for the two private
children of E, each getting 1−D₁/2. Then the divergences are

    V     2 + 1−2ρ                          = √5,
    W     3 + 2(1−ρ) − 2                    = √5,
    E     4 − D₁ − (1−2ρ) − 2(1−ρ)         = √5.

**Later radial currents.** Into rim j ≥ 3 send one to each
B from each parent and 1−pⱼ to each A, where
pⱼ = Dⱼ₋₁/aⱼ. These are in [0,1]. On every rim the
divergence still needed from lateral currents sums to zero
over a period, by subtraction of the consecutive cut totals.
Orient the rim along its cyclic word. The current on the next
edge must be the previous current plus the required divergence
at the intervening vertex. Take prefix sums and center their
range about zero. This works within unit capacity if the
prefix sums have range at most two. The centered solution is
independent of starting point and transforms as a flow under
reversal. Thus the assignments require no choice of direction
or phase on either wing.

On rim two the word is BABAA. The increments at B are
√5−1+p₃, at the isolated A they are √5−3+2p₃, and at
both remaining A's subtract D₁/2 from that last increment.
The prefix range is below 1.77 by [the constant check](rim_flow.py).

**All later rims.** In each cyclic word every block of length
k has either the floor or the ceiling of k times its B density
as its number of B's. This holds for BA. Under the substitution,
the distance from a new B to the k-th following B is 3k minus
the number of old B's in the intervening k old letters. By
induction this distance is rounded up or down from
k nⱼ₊₁/nⱼ. If an interval of length l contains m ≥ 1
new B's, the distance between its first and last is at most
l−1. Hence (m−1)nⱼ₊₁/nⱼ < l, giving the upper rounding
bound. The complementary interval gives the lower bound,
and whole periods can be removed first.

For j ≥ 3 the required increments are

    B     √5−1+pⱼ₊₁,
    A     √5−3−pⱼ+2pⱼ₊₁.

Their difference is J = 2+pⱼ−pⱼ₊₁. Since the mean is
zero, any block sum is J times the discrepancy in the B
count. The latter has magnitude at most 1−1/nⱼ by rounding
and integrality. Also aⱼ ≥ nⱼ/2, Dⱼ₋₁ < 1, so
0 < J ≤ 2+2/nⱼ. Thus the range is at most

    (2+2/nⱼ)(1−1/nⱼ) < 2.

This proves the flow simultaneously at every depth. In
particular it is invariant under the symmetries preserving
the zigzag, whether or not any motion repeats.

## 3. A signed estimate at one corner

Take the [five limiting spokes](spokes.md#1-the-two-normals-to-compare)
and a one-sided unit motion U at V. Denote the outgoing
rays to one W and to E by w,e. Let g be the speed at this W
relative to V. Set h = √3/2, ε = 42⁻⁴, x = |w·U|.
Since zᵥₑ ≤ 1/42 and s ≤ 1/4, the speed ratio to E is
at most ε, even with a cap. In particular |e·U| ≤ ε.

The two edges to E imply

    x ≤ h min(1,g) + ε/2.

Indeed for g ≤ 1 let W',E' be normalized velocity vectors
in units of the central speed. Then
w·U = (w+e)·W'/2 + (w−e)·E'/2 by the edge equations.
For g ≥ 1 resolve w perpendicular to e. Both arguments apply
to limiting chords by the mean-edge identity in [adjacent §1](adjacent.md#1-a-capped-local-quantity).
In particular no W ray is polar here.

For the W kernel let θ be its signed fold and put
Θ = sign(w·U) θ, retaining either limiting sign at zero.
One adjacent face has the E ray, the other has an inclination
of at most π/2 in either sign. The [inclination formula](thin_tips.md#3-certifying-the-numbers)
therefore gives

    −π ≤ Θ ≤ π/2 − asin((x/2−ε)/(h √(1−x²))).

At zero projection order the signs by a subsequence, using
the fact that the other projection has magnitude at most ε.
All bounds are closed at grazing faces. For E itself we only
need |θ| ≤ π.

[The integer interval replay](credit.py) proves on these
domains, with g the ratio on the edge being tested,

    E      K > −0.34,
    W      K + ρ > 0,
    W      min(1,g)^(1/4) (K + ρ) > 0.0455    if g ≥ 0.068.

One of the W speeds is at least 0.068 in units of the
central speed by [the two-spoke theorem](spokes.md), since
their sum has lower limit at least (2√2−√3)/8 > 0.137.
As zᵥ𝑤 ≥ min(1,g)^(1/4), inequality (1) yields

    Sᵥ > 0.0455 − (0.34+4ρ)/42 > 0.001.

The conclusion is uniform over the allowed sectors. In
particular fixing any positive cap and taking both speeds
small is unnecessary. Only the stated weight ratio is used.

### Interval details

On each branch g ≤ 1 or g ≥ 1 use
r = min(g,1/g)^(1/4), a = |t|/min(1,g), both in [0,1],
where t is the projection at the root. The variables include
the entire boundary r = 0 with a free in [0,1]. Then
|t|/√g = a r². The hyperbolic tangents are evaluated with
(rᵏ−1)/(rᵏ+1) for k = 4,8,24,2, reversing their signs
on the upper branch. The secants use 2rᵏ/(1+r^(2k)) for
k = 4,1, monotonically increasing. For E only the lower
branch r ≤ 1/42 is needed. Products, roots and π use
[the earlier interval convention](thin_tips.md#3-certifying-the-numbers),
allowing a zero twelfth root by direct assignment.

For W discard boxes with lower x exceeding the upper bound.
The asin argument increases with x, since its derivative has
the sign of 1/2−εx. If its lower-end enclosure starts at
y ≥ 0 use asin(y) ≥ y+y³/6. Otherwise the global lower
bound −ε/h on the argument allows upper angle π/2+10⁻⁶
by asin(v) ≤ 2v for 0 ≤ v ≤ 1/2. No floating angle is used.
The finite covers for E, W below one and W above one have
22, 7,841 and 17 leaves including the extra test below. The comparisons with the target
margins are strict, including endpoints.

### Every exponent through one

Keep the same signed kernel and change the exponent only in
the weights. If 0 < s ≤ 1 and zᵥₑ ≤ 1/200 then gₑ ≤ 1/200.
Repeat the geometric estimates above with ε = 1/200. In the
interval check take r ≤ ε^(1/4) for E. For the negative
argument branch at W use 2ε/h < 0.012 as the addition to π/2.
With m = min(1,g) the second cover proves

    E      K > −0.56,
    W      K + ρ > 0,
    W      m (K + ρ) > 0.012     if g ≥ 0.068.

The three leaf counts are 44, 1,805 and 14. As zᵥ𝑤 ≥ m,
equation (1) gives

    Sᵥ > 0.012 − (0.56+4ρ) zᵥₑ > 0.0015.

In particular Sᵥ > 0.012 if zᵥₑ = 0. These conclusions are
local. They do not assert that the same kernel gives positive
ordinary rows for these exponents.

### Two still tips

This addresses [Claude's two-still question](https://github.com/minormobius/agent01/blob/bb226adc7e0b776c599080de95d8c08d4c1eb208/seven/lab/forever/lone.md#two-tips-that-stand-still)
with the revised score. Suppose zᵥₑ = 0 and one W has zero
limiting relative speed. Denote its ray by w, the other W ray
by t. Since gₑ = 0, the edge equations give

    w·U = e·U = 0,     U = ±(w×e)/h,
    |t·U| = |(w×t)·e|/h.

By the [projected area bound](spokes.md#2-the-projected-area-cannot-collapse)
the numerator is at least (2√2−√3)/8. The edge from the
moving W to E gives |t·U| ≤ h min(1,g) as before, now with
zero error. Consequently

    min(1,g) ≥ (2√2−√3)/6 > 0.182.

The first interval cover additionally checks m(K+ρ) > 0.024
on every W box reaching m ≥ 0.182. Thus Sᵥ > 0.024 by (1).
Neither the balance at the moving W nor the closure of its
other incident triangles is used. The estimate holds for the
[pure-power law](scales.md) at **any positive gap exponent**.
In the binary law it holds for an inactive E with either W
having zero relative speed, since positive speed forces activity.

This does not prove the proposed 0.436 bound for the original
conservative score. In [the limiting example](two_still.md)
the remaining speed lies between 0.873 and 0.875 while the
corner has a deficit. A general lower bound of 0.88 there
would therefore be too large. A still E retaining positive
weight is a different case.

## 4. What cancels in a limiting average

Here is the exact scope of the accounting argument. Use an
edge-reversible law weighted at the smaller endpoint, meaning
that for bounded marked edge functions F,

    E Σⱼ zₒⱼ F(o,j) = E Σⱼ zₒⱼ F(j,o),

where the second evaluation reroots the whole marked state.
Assume the state carries consistent limits of the directed
ratios on the tiling, a common limiting shape and bounded K
with the reversal identity. Restrict to the event that the
shape has a lone flat line anywhere. This event is unchanged
by rerooting. The unique line selects the flow of §2
measurably, also when it lies far from the root.

The sum of A therefore has mean zero on this event. The
transfer of §1 also cancels by the same identity, including
the factor at the third vertex E. Its normalized factors
are bounded and the sum counts each incident triangle exactly
once at either end. Consequently the new spine score and the
retained off-line scores together have mean zero. This
argument on the line event requires no choice of flow on
an unrelated quotient.

For the growing full [two-sided gap laws](cuts.md#5-traces-and-the-missing-target-term)
this edge identity for coherently marked limits follows by
the same smaller-weight pairing as [the cap argument](../../../papers/p14/growth.md).
Record all directed weight ratios on each fixed window from
the same ordered pair of traces. Assign zero when both
weights are zero. One can record additional bounded edge
data provided that their recording commutes with changing
the flag. For the 49 changes reindex by the inverse change,
keeping multiplicities and dividing by seven. Unmatched
positive targets cost bounded mass at fixed discount by the
cuts. A collapsed target has zero smaller weight. Discount
variation on a step costs O(exp(η)−1) times total mass.
First pass to limits with growing finite mass and then let
η decrease to zero. On compact marked windows the equality
passes for continuous tests and hence for bounded Borel
tests by equality of the two finite measures. Record larger
windows by a diagonal subsequence. The [many-copy selection](https://github.com/minormobius/agent01/blob/d11e324a3365be67356fe2d0e27285a176698821/seven/lab/forever/crowded.md)
and [unique line theorem](one_line.md) give the relevant
geometry. This statement of reversibility does not by itself
supply all the ordinary signed kernel limits at singular
folds. The local bound in §3 permits all the indicated
limiting values on its three edges.

## Replay and remaining target

Run `python3 -BS credit.py` and `python3 -BS rim_flow.py`
here with Python 3.10 or later. The second script checks the
early currents and cross-checks eleven rims. The induction
in §2 is the proof at arbitrary depth.

A sufficient next local test on the one-line event, assuming
ordinary nonnegative B rows, is to check the remaining
cases above the applicable weight cutoff with Sᵥ plus
Σⱼ zᵥⱼ Bⱼ/hⱼ, where the sum is over first-ring tips,
hⱼ = 2 for W and 1 for E. These shares are affordable since
the new transfers preserve every original off-line row.
In particular **a very slow E with appreciable capped weight
is still in the remaining test**. The original test on arbitrary motions remains open.
