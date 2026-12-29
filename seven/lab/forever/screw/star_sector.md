# A monotone formula for the transverse speed

29 December 2026 · [Velocity chain](star_chain.md#2-one-velocity-coordinate-per-face) ·
[State proof](star_strip.md) · [Integer bounds](star_sector.h) · [Replay](star_strip.py)

The two projection intervals at a ray and its fold interval bound the
speed by evaluating a single function at two opposite corners. One
needs the two nonnegative normal components for this to work. The
usual quotient for the speed alone is poorly behaved at a flat face.

## 1. The sector of allowed velocities

Write p for transverse speed and θ for the signed fold, after the sign
normalization of [the state proof](star_strip.md#1-what-gets-shared).
Set c=cos θ. Multiply **both** projections by the sign of θ, choosing
either sign at zero. Call the results x,y. The normal conditions give

    x+cy ≥ 0,     y+cx ≥ 0,     x+y ≥ 0.

For |c|<1 the chain identities give

    p² = x² + (y+cx)²/(1−c²).

At c=−1 the coherent shut fold has x=y=p. At c=1 we have x=−y
and only p≥|x|. These assertions include p=0.

Define the following function on arbitrary finite x,y and −1≤c≤1.
Take the supremum over a,b≥0 with a+b>0 and omit zero denominators.

    H(x,y,c) = sup max(0, ax+by) / √(a²+b²−2cab).

**Lemma.** H is nondecreasing in each of the three variables.
On allowed velocities H=p when c<1, and H≤p at c=1.

Indeed, at each a,b the numerator is nondecreasing in x and y.
The denominator decreases with c. At c=1 only a=b drops out.
If x+y>0 the supremum there is infinite by approach to a=b.
If x+y≤0 the omitted numerator vanishes. Thus monotonicity
also holds across this last step.

For −1<c<1 the positive definite matrix with diagonal 1 and
off-diagonal −c defines the squared denominator. By Cauchy–Schwarz
the unconstrained supremum squared is

    (x²+2cxy+y²)/(1−c²).

For feasible x,y the maximizing direction (x+cy,y+cx) is
nonnegative in both coordinates. If this vector is zero, then
x=y=p=0. This proves the equality. At c=−1 the denominator is
a+b. At c=1, x=−y makes the quotient at most |x|, attained in
one of the two coordinate directions. This proves the lemma.

## 2. Evaluation even at infeasible corners

Swap x,y if necessary so x≥y. Then H² is given by the following
ordered list.

1. If x≤0 return zero.
2. If c=−1 or y+cx≤0 return x².
3. If c=1 return infinity.
4. Otherwise return x²+(y+cx)²/(1−c²).

For step 2 with y+cx≤0, ax+by≤x(a−cb), and the denominator
dominates |a−cb|. Equality is attained at b=0. In step 4 the
other coefficient x+cy is at least y+cx because x≥y. The
matrix argument therefore still applies.

Use H at the three lower endpoints to bound p below. Use it
at the three upper endpoints to bound p above **only if the
upper endpoint for c is strictly below 1**. This last exception
is essential because p can exceed H at c=1. Add the squared
height bounds before taking square roots to get speed bounds.
Intersect with the [original tests](star_chain.md#2-one-velocity-coordinate-per-face).

The [code](star_sector.h) uses millionths for x,y,c. The extra
squared term in units of 10⁻¹² is (10⁶y+cx)²/(10¹²−c²)
when the arguments denote the stored integers. Use 128-bit
products, floor below and ceiling above. Saturating a lower bound
at 1000² is safe. Reaching the cap on the upper side suppresses
the bound. A negative infinite lower argument drops its direction
from the supremum. A positive infinite upper argument suppresses
the upper bound. The square root is checked by adjacent integer
squares. These steps also cover intervals meeting a singular fold.

## 3. Tighten the input intervals

Let u=max(0,xₗ,yₗ), v=max(xᵤ,yᵤ), w=min(xᵤ,yᵤ), using
subscripts for lower and upper endpoints. For the true values
let A=max(x,y), B=min(x,y). The sector inequalities give
A≥u, A≤v, B≤w and B≥−cA.

* If v<0 there is no solution.
* If w<0 we need c>0 and v>0, and c≥−w/v. At v=∞ use c≥0.
* If 0≤w<u then c≥−w/u. This is automatic for c≥0 and
  follows from w≥−cA and A≥u for c<0.
* If the upper cosine cᵤ is negative, both projections are at
  least −cᵤu and at most w/(−cᵤ). Ignore an infinite upper bound.

All cuts are outward. Empty intersections reject a transition.

The sector build also runs 24,372 regression tests. Set x=i/7
and y=j/7 for integers from −13 to 13, c=k/17 from −1 to 1.
Keep all triples satisfying the sign conditions and the extra
equality at c=1. At that singular cosine test p²=x²+1. At every
other cosine use the exact rational p². With four choices of
padding, including half-lines, check that the cuts preserve the
point and that the speed interval contains its square. The lemma
proves the bound independently of these tests.

## 4. The second table and its overlap with the first

Use method 24 of [the shared checker](star_strip.cpp). Divide the
nonnegative quarters into eight slices each, with these offsets
from their left endpoints in units of 1/256, then reflect to
negative heights.

    0   2   6  11  18  27  38  50  64
    0  12  24  35  45  53  59  62  64
    0   2   5  10  18  28  39  51  64
    0  13  26  37  46  54  60  63  64

Keep the same ordering by distance from zero. Use 16 projection
cells with finite cuts

    −3.2, −1.48, −.96, −.69, −.442, −.245, −.105, −.032, 0,
    .057, .18, .365, .58, .84, 1.23.

The magnitude of a finite cut plus a face sum is below 4.36.
Thus each projection cell contains a value well below the switch
at 500 in magnitude. Within each transition split D at zero and
into closed pieces of width at most 1/6+10⁻¹². Adjacent pieces
share an endpoint. On each piece use §§1–3 above and apply
[the three-point price argument](star_strip.md#3-three-points-suffice-for-a-multiplier)
with the same outward bounds on S and D+S. Keep the least
cost over the pieces. Use the first six multipliers from the
uniform table. The state elimination proof is unchanged.

For methods 25–27, intersect this table with the uniform 16-slice
table. Each hypothetical witness survives in **both** sets of
height slices, regardless of how its projections are labelled.
Intersect their closed unions separately on each ray. If even one
intersection is empty, there is no witness. Otherwise take the
smallest closed interval containing each intersection and rerun
the chain on the product. This includes isolated common endpoints
and allows a zero-width interval. The checker compares the actual
height endpoints printed by the sector calculation against the
grid used to interpret the masks. The respective chain budgets
are the same as for methods 17–19 of [the first table](star_strip.md#6-pass-only-the-surviving-heights-to-the-general-checker).

Run the standalone and combined parts separately with

    python3 -BS star_strip.py --sector
    python3 -BS star_strip.py --joint

Without a selector the driver runs every assigned proof. The
[progress table](star_start.md) deducts overlaps with whole-box
chain proofs.
