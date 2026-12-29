# Scaling a certified fold charge

29 December 2026 · [Weighted faces](star_charge.md) ·
[General checker](star_chain.cpp) · [Replay](star_strip.py)

A single geometric bound gives a family of lower bounds for the
ordinary payment sum. Large positive heights offer one reason to
try a larger multiplier. At unit speed and height near one, the
coefficient R of D in the [rule](star.md#1-exact-rule-and-domain)
is near 1.69. The unit multiplier subtracts at most one. Moving
more of this angle dependence into the geometric estimate can
sharpen the minimum on a wide fold interval. At other speeds or
heights the same change can lower the estimate. The choice of
multiplier affects the work needed for the proof.

## 1. Identity on a closed height box

Take any coefficients allowed by the
[face argument](star_charge.md#4-from-faces-to-payments).
Use m=16 and the same sign conventions, including all choices
at a pole. Let cᵢ=|aᵢ|/16. The geometry bounds

    C = Σ cᵢ Dᵢ ∈ G/16.

For any real λ≥0 and any compatible motion we have

    Σ Fᵢ = λ C + Σ (Fᵢ − λ cᵢ Dᵢ)
         ≥ λ inf(G)/16 + Σ (Fᵢ − λ cᵢ Dᵢ).

The fold term stays outside the minimum over speed weights.
Thus it also applies at rest and when an unbounded speed is
enclosed by a bin containing reciprocal zero. If a height is
zero, use the same endpoint sign in C and in the corresponding
transition. At a strictly straddling interval the coefficient
is zero.

The ordinary fold contraction uses G before scaling. For any
fixed speed, height and weight each corrected transition price
is affine in D. Thus the two endpoints still suffice. On a fixed
D slice the correction is constant in both interpolation variables,
so all [curvature reserves](star_curve.md) are unchanged. The
[walk argument](star_chain.md#4-excluding-an-entire-closed-walk)
applies at the threshold decreased by the restored lower bound.
One successful choice of λ for a whole product suffices. Adding
scores from different λ tests would count the same payments twice.

## 2. Integer implementation

Use λ=p/4. Let d denote an endpoint of D in millionths.
The [checker](star_chain.cpp) subtracts

    ceil(p |aᵢ| d / 64)

from each endpoint price in millionths. The geometry already
provides the integer b=floor(inf(G) · 10⁶/16) in the same units,
where G here is measured in radians. Restore floor(pb/4).
These directed roundings hold with either sign of d and b.
For p=4 they reproduce the previous integer expressions exactly.

The largest p used is 7. With |d|≤3,142,000 and |aᵢ|≤16,
the numerator has magnitude at most 351,904,000. The endpoint
correction has magnitude at most 5,498,500. Together with the
knot bound of 13 and the interpolation reserves each finite
transition costs less than 19 in absolute value. Seven terms
give less than 133, below the sentinel 200. The checker asserts
|b|<23·10⁶ before scaling. The corrected target therefore has
magnitude below 91·10⁶, including the larger targets in the
positive controls. Products for rounding use signed 64-bit
integers. All replay builds check signed overflow.

## 3. Replay assignments

The following modes use the [sector speed bounds](star_cone.md)
and retain both branches of the [polar test](star_chain.md#78-a-closed-bound-on-the-nonpolar-part-of-a-box).
Only the scale factor changes. Each code in the table uses
50,000 visits, 64 cells, 16 passes, switch 500 and the
[exact height rule](star_strip.md#8-exact-heights-at-a-forced-unit-difference).

| Mode | λ | Uniform table | Two tables | Three tables |
|---:|---:|---:|---:|---:|
| 11 | 3/2 | 44 | 52 | 60 |
| 12 | 7/4 | 45 | 53 | 61 |
| 13 | 5/4 | 46 | 54 | 62 |

The [plan](star_strip.plan) supplies only method choices. The
geometry and masks are regenerated from the original grid.
For comparison mode 10 uses λ=1 with the same speed proof.

    python3 -BS star_edges.py
    python3 -BS star_masks.py

The first test retained all 56 known motions under each of the
14 modes. The second checked 882 forced-height and near-equality
cases, including the nine new codes. These checks complement the
proof of the inequalities above.

On representative 23927 the uniform 16-slice table leaves a
product on which mode 5 ran out of its 45,000 visits.
Mode 11 proves the same product in 38,843 visits at depth 30.
This example changes the speed calculation as well as the
multiplier. On representative 20794 mode 12 still ran out
of its 50,000 visits.
