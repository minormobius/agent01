# A slow tip can pay even at full weight

28 December 2026 · Computer-assisted proof draft for independent review

[Integer replay](saturation.py) · [Signed flow](credit.md) ·
[Gap weights](scales.md) · [Two slow tips](two_still.md) ·
[Mobile viewer](https://proofs.mino.mobi/seven/explore/tips?patch=S)

## Main result

Take one spine vertex V on a lone flat zigzag with the signed kernel,
common cap and comparison hypotheses of [the flow proof](credit.md).
Use 0 < s ≤ 1. Take E to be its unshared tip, W the two shared
tips, and write g for speed relative to V. Assume

    gₑ ≤ δ = 256⁻⁴,     x = zᵥₑ = min(1,bₑ/bᵥ).

The weight x can be as large as **one**. We allow limiting ratios,
including the binary law of [the selection argument](scales.md).
For the latter, an active vertex gives weight one and every inactive
vertex has zero speed relative to every active vertex.

**Look at the six neighbors of E other than V.** Call one fast
if its speed is at least 256⁴ times E's. If at least five are
fast, the revised score S at V plus the original balance B at E,
paid with the actual weight, satisfies

    Sᵥ + x Bₑ > 0.0001      for every cap,
    Sᵥ + x Bₑ > 0.022       at full relative weight x = 1.

For this test E is active or has positive weight. For x = 0
the payment is zero and Sᵥ alone exceeds 0.012. The result
does not use the original balances of either W. The sixth
neighbor can have any speed, projection and admissible fold.
In particular the test applies to [finite S](two_still.md)
at corner 0, with fast neighbors 5, 12, 18, 21 and 9 of E6.
It includes the cap settings where the spine alone goes negative.

Here are wider versions with a restriction on the remaining rays.
At E put r = speed of the neighbor divided by the speed of E,
t = projection of the unit E motion on the ray, and
a = |t|/min(1,r). Use limiting marks when r tends to zero.

| Number fast among the six | Each remaining neighbor satisfies |
| --- | --- |
| 5 or 6 | No further condition |
| 4 | r ≤ δ or a ≤ 0.50 |
| 3 | r ≤ δ or a ≤ 0.30 |

The same bounds hold in all three rows. In particular, if
no neighbor is on E's speed scale, four faster neighbors
**including V** suffice. The smaller cases and unrestricted
motions still need work.

## 1. The sum to check

Write ρ = (3−√5)/2. At a W write y = zᵥ𝑤.
By [the signed calculation](credit.md#1-accounting-on-the-weighted-graph),

    Sᵥ = Σ_W y [Kᵥ𝑤 + ρ (1−z𝑤ₑ)] + x (Kᵥₑ−2ρ).

Section 3 below gives Kᵥ𝑤 > −0.33. Since y z𝑤ₑ ≤ x and ρ > 0.33,
each W summand exceeds or equals −0.33 x. Indeed for y ≤ x
the negative term costs at most 0.33 x. Beyond x the lower
bound increases with slope ρ − 0.33.

For positive x, E has zₑᵥ = 1. Let R be the sum of the other
six contributions zₑⱼ Kₑⱼ in its original row. We will prove

    R ≥ 4.210.

The reverse edge E to V is fast as well and gives Kₑᵥ > 1.445.
Hence Bₑ > √5−7+1.445+4.210 > 0.89. E has just one spine
recipient, so x Bₑ costs at most its original row and can be
paid simultaneously with all the earlier flow transfers.
The reversal Kᵥₑ + Kₑᵥ = 2 now gives

    Sᵥ + x Bₑ ≥ x (√5−5−2ρ−0.66+4.210) > 0.022 x.

For x ≥ 1/200 this exceeds 0.0001. Below that threshold
[the earlier bound](credit.md#every-exponent-through-one)
already gives Sᵥ > 0.0015. No positive donor balance is
presupposed here.

## 2. Pairing the six edges

The six rays form a path in the link at E. Use the same
one-sided inclination and edge reversal conventions as in
[the signed proof](credit.md#3-a-signed-estimate-at-one-corner).
In particular, consecutive unit rays have dot product 1/2.
For fast rays zₑⱼ = 1. Otherwise a lower bound for the weighted
contribution is min(0,K). Use h = √3/2.

**Five fast.** Pair rays 1–2, 3–4 and 5–6. The interval
estimates proved below are

    two adjacent fast rays                       >  3.30,
    one fast ray and any adjacent ray             > −2.39.

At most one pair needs the second estimate. This gives
2(3.30)−2.39 = 4.21. Taking six independent worst values
would discard the correlation of the two heights.

**Four fast.** Some two are consecutive in the path.
Count 3.30 for them and 1.445 for each of the other two.
Each of the remaining rays contributes at least −0.97 by
the single-edge bounds below. This gives 4.25.

**Three fast.** Label the fast rays F, the others L if r ≤ δ,
and all remaining ones M. Give the ends of the path an extra
neighbor F on the outside, representing V. For each ray use
the first applicable column in its row.

| Type | Touches L | Touches M | Otherwise |
| --- | ---: | ---: | ---: |
| F | 1.800 | 1.650 | 1.445 |
| L | −0.105 | −0.160 | −0.320 |
| M | −0.060 | −0.060 | −0.060 |

Summing these bounds over all words with three F's gives
at least 4.260. For example FFFMLM gives 4.260. The replay
enumerates all 729 words, keeping those with at least three F's.

### Integer enclosures

Use [the interval kernel](credit.py) on both speed branches
with q = min(r,1/r)^(1/4) and a in [0,1]. For F the upper
branch has q ≤ 1/256 and |t| = a. For L the lower branch
has q ≤ 1/256 and |t| ≤ δ. All roots, angles and powers
use the [earlier integer conventions](credit.md#interval-details).
Each general edge starts with the signed fold in [−π,π].

For adjacent rays of absolute projections u and v, resolving
one along the other gives

    max(0,u/2−h√(1−u²)) ≤ v ≤ u/2+h√(1−u²).

Split the fast projection into 4,096 closed equal bins. Store
a lower endpoint for K on each bin with the entire fast speed
interval. For a starting projection interval of lower endpoint u,
use upper bound 1 if u ≤ 1/2, else the decreasing right side at u.
Take the least fast bound up through the last possible bin.
For two fast rays this gives a sum above 3.304872.
For an arbitrary ray paired with a fast one, recursively bisect
the longer side of the (a,q) box. If u ≥ 0.98 use the increasing
left side as well to discard low fast bins. Add the remaining
fast lower bound to min(0,lower K) on the arbitrary ray.
The two branches take 53 and 206 leaves to clear −2.39.

The wide M bound −0.97 uses a ≤ 0.50. For the table, M uses
a ≤ 0.30, hence |t| ≤ 0.30. To check the improved entries for
L, one inclination has absolute value at most 0.36 next to M
and 0.0001 next to L by the inclination formula. The other
is at most π/2. For example the sine of 0.36 is at least
0.36−0.36³/6, greater than (0.30+δ/2)/(h√(1−δ²)).
For F with |t| ≤ 0.60, even the full angle gives K > 1.80.
Otherwise the inclination toward M, multiplied by the sign of t,
is nonpositive. Toward L it is at most −0.29, and
|t| ≤ h+δ/2 < 0.867 by resolving against the L ray.
Thus the signed fold multiplied by the sign of t is bounded
above by π/2 and π/2−0.29 respectively. These arguments
are needed only at nonpolar rays. General bounds allow every
fold in [−π,π], including limiting values. As in the previous
draft, a global application requires consistent edge marks.

## 3. Two additional ways to clear the spine

Both tests below keep the original balances of **all** the
neighbors. They still assume gₑ ≤ δ. The local geometric
bounds at W in [the earlier proof](credit.md#3-a-signed-estimate-at-one-corner)
apply since δ < 42⁻⁴. Retain two more positive terms
3y⁵/40 + 5y⁷/112 in the asin lower bound at y ≥ 0.
The replay gives Kᵥₑ > −0.315 and these lower bounds for Kᵥ𝑤.

| Minimum W speed relative to V | 0 | 1 | 2 | 2.5 | 3 | 4 | 5 | 8 | 12 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Lower bound | −0.33 | 0 | 0.406 | 0.580 | 0.715 | 0.910 | 1.040 | 1.260 | 1.410 |

**Speed test.** Sᵥ exceeds 0.001 if the two W speeds dominate
any of (12,0), (8,1), (3,2), (2.5,2.5) in either order.
Indeed each speed at least one gives y = 1, so the two W
terms supply at least 1.080 together. The loss at E costs
at most 0.315+2ρ.

**Weight test.** On the same VWE triangle we can also transfer
from E to V the amount

    (2−ρ) min(bᵥ,bₑ) (1−zₑ𝑤).

The flow from E to W is ρ−1, so this uses at most the
increment on that directed edge at E. The W transfer already
uses the opposite direction and both cannot be positive
together on one edge. The two W neighbors use separate
increments. This bounded transfer cancels by the same
smaller-weight identity. Call the enhanced score S⁺.

If y ≤ x/12 for either W, then S⁺ > 0.0001. Indeed x zₑ𝑤 ≤ y,
so the extra transfer supplies at least (2−ρ)(x−y). The other W
costs at most 0.33 x as in §1. Therefore

    S⁺ ≥ (2−ρ−0.33−0.315−2ρ)x − (2−ρ+0.33)y > 0.020 x

for positive x. Again use the old small-weight bound for
x ≤ 1/200. For the binary law this proves **S⁺ > 0.20**
when E is active with zero speed relative to V and one W
is inactive, by taking x = 1 and y = 0.

## Replay and scope

Run `python3 -BS saturation.py` here with Python 3.10 or later.
The script also rebuilds the sample from its exact seeds.
The table tests are sufficient conditions. The sign of the
balance in the remaining configurations is open. In particular
a slow E can have fewer than three fast neighbors away from
the spine, or neighbors on its own scale with large projections.
