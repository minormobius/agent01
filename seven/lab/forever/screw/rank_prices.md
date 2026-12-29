# Which speed jumps can cost expansion?

29 December 2026 · [Surface cut](rank.md) · [Ordinary theorem](star_frontier.md) ·
[Prices](rank_prices.cpp) · [Two rays](rank_pair.cpp) · [Replay](rank_prices.py)

Suppose the original selected law is line-free almost surely.
Write ε = .0010079 and use the defect R₀ of [rank §3](rank.md#3-apply-the-cut-before-passing-to-a-limit).
At positive exponent the ordinary theorem gives **6√5 R₀ ≥ ε**.
Here we bound the extra loss at exponent zero. The assumptions on
angles, selection and edge comparison are those of [rank §4](rank.md#4-how-the-remaining-tests-enter).
The [independent review](https://github.com/minormobius/agent01/blob/622b5910a324bb8225f2b3b744820e0016545c77/audits/astra/four-d/c-379d01c795acf/followup/rank/README.md)
of that argument also suggested bounding the signed coefficients
separately to handle six jumps. We use the geometry of a whole
link to go further.

## 1. Reassign a payment only when both ends have jumps

At an active root classify the seven neighbours by limiting
speed ratio to the root.

* J has infinite ratio, called a jump.
* C has finite strictly positive ratio.
* S has ratio zero. This includes active sites in a slower class.

Put k = #J. At J and S use payments K of 2 and 0 respectively.
On a C edge **whose two ends each see at least one jump** use
K = 1 in both directions. On other C edges retain the
[ordinary rule](star.md#1-exact-rule-and-domain).

This is a bounded Borel rule on the marked state. Each J and C
is active. Reversal on every active edge still gives K + K′ = 2,
so for H = √5−7 + Σ z K we still have E H ≤ 6√5 R₀. At k = 0
all the C edges retain the ordinary rule and each stationary
payment is zero. Thus H > ε by the full ordinary bound.

When k > 0 every C next to a J in the link necessarily pays
one. Indeed, the triangle gives a common neighbour faster than
both endpoints by the [ordered ratios](records.md#3-selecting-the-active-classes).
For any other C let n be the number of adjacent S positions.
We prove the following lower bounds, valid also if the payment
was reset to one.

| n | 0 | 1 | 2 |
|---|---:|---:|---:|
| K at C | −3.080 | −.490 | .001 |

Each J contributes two, each S zero. It suffices to get a sum
of 4.765, since 4.765 + √5 − 7 > ε.

## 2. A bound on short longitude paths

Write λ = π/3 and h = √3/2. Along any path in the link, each
step has spherical length λ. Use colatitudes Hᵢ = acos tᵢ, and
the nonnegative longitude increments of [ordinary angles](ordinary_angles.md),
including the allocated angles at poles. For a step with longitude
φ < λ, the spherical cosine identity gives

    cos λ = cos(Hᵢ−Hⱼ) cos²(φ/2) + cos(Hᵢ+Hⱼ) sin²(φ/2),
    G(φ) ≤ |Hᵢ−Hⱼ| ≤ λ,      G(v) = 2 acos(cos(λ/2) / cos(v/2)).

At a pole the colatitude change is λ. The function λ−G is
increasing and convex on [0,λ], by convexity of sec and the
concave decreasing arccosine on [0,1]. It vanishes at zero.
Thus for total longitude α < λ the sum of the losses is at
most λ−G(α), by applying the chord from 0 to α to every step.
The net colatitude change differs from an integer multiple
of λ by at most that amount. The integer has the parity of
the number of steps, since it is the sum of their signs.

On an odd path the endpoint spherical distance δ therefore
satisfies δ ≥ G(α). Equivalently, when δ < π,

    cos α ≤ 3/(1 + cos δ) − 1.

On an even path with endpoint heights 0 and a put L = asin |a|.
The distance from L to the even multiples of λ is
min(L,2λ−L) = λ−|λ−L|. Thus G(α) ≤ |λ−L| and

    α ≥ Γ(a) = acos(3/(1 + cos(λ−L)) − 1).

This last bound holds for α ≥ λ too, since Γ ≤ λ.
Here cos(λ−L) = √(1−a²)/2 + h|a|. Concavity in |a| permits
a lower bound on Γ by the smaller of its values at the endpoints
of the absolute-height interval.

## 3. The scalar tests

Reflect the signs if needed so the ray being priced has
height x ≥ 0. Let θ be the signed fold after reflection,
D = −θ, p = √(1−x²), q = p/√3. At zero height with positive
finite speed the fold coefficient vanishes. Write σ = π/2−T
for the angle corresponding to either inclination T at x.
Then σ lies in [0,π]. The adjacent height y and longitude φ obey

    y = x/2 + hp cos σ,       φ = atan2(sin σ, q−x cos σ).

These follow by dividing the two arguments for longitude by hp.
Allow [0,π] when both vanish. At x = 1 take φ = π−σ by
[the polar convention](star_chain.md#1-height-geometry).
For the two sides put s = σ₁ + σ₂ = π−θ and
α = 2π−φ₁−φ₂, the sum of the other five arcs.

If x > 1/2 then c = x−q > 0. The angle A = π−φ vanishes
at σ = 0 and

    dA/dσ = (x−q cos σ) / (sin² σ + (x cos σ−q)²) ≤ 1/c.

The denominator minus c times the numerator is
(1−x²) sin² σ + q(x+q)(1−cos σ) ≥ 0. Thus **s ≥ c α**.
The endpoints of the five-step path have dot product
cos δ = (1−3 cos θ)/4 = (1+3 cos s)/4 by the angle between
their transverse projections.

For any 0 < c₀ ≤ c and 0 < v < λ, a sufficient test for s ≥ c₀v is

    cos v · (5 + 3 cos(c₀v)) > 7 − 3 cos(c₀v).

Otherwise s < c₀v would give α < v. The odd-path inequality
would force cos α ≤ (7−3 cos s)/(5+3 cos s), contradicting the
display. The code takes c₀ from the lower endpoint of x, uses
trial v in thousandths, and bounds the two cosines below by the
Taylor sums through degrees six and two respectively. Each accepted
trial suffices by itself. This gives D ≥ −π + c₀v.

With an adjacent S its height is zero by the edge equation,
so x ≤ h. Its inclination is −β where
β = atan2(x/2,√(3/4−x²)) increases from 0 to π/2.
For n = 1 take D in β + [−π/2,π/2]. For n = 2 use D = 2β.

The [scalar verifier](rank_prices.cpp) bisects a,r in [0,1]²
with the definitions of the rule. For a fast neighbour x = a,
and for a slow one x = ar. Evaluate K directly in the first
case and as 2 minus the reversed fast expression in the second.
This bounds the actual binary payment, even if the ordinary
minimum over fractional weights would be smaller. The closed
endpoints of the parameter squares only enlarge the test.
All arithmetic uses the existing outward intervals at scale 10¹².

| n | Slow visits | Depth | Fast visits | Depth |
|---|---:|---:|---:|---:|
| 0 | 2,849 | 22 | 155 | 14 |
| 1 | 1,743 | 20 | 29 | 6 |
| 2 | 649 | 21 | 5 | 2 |

## 4. The finite count and the last stationary case with three jumps

The scalar bounds give the following inventory before the pair
test. The columns count cyclic words up to reversal, the smallest
sum, and the possibilities with sum below 4.765 both with and
without symmetry reduction.

| k | Classes | Minimum sum | Classes left | Labelled left |
|---|---:|---:|---:|---:|
| 1 | 36 | −8.320 | 36 | 448 |
| 2 | 60 | −3.240 | 27 | 287 |
| 3 | 46 | 1.840 | 2 | 21 |
| 4 | 26 | 6.920 | 0 | 0 |
| 5 | 9 | 10 | 0 | 0 |
| 6 | 2 | 12 | 0 | 0 |
| 7 | 1 | 14 | 0 | 0 |

At k = 3 the two classes are CCCCJJJ and CCCJJJS.
Write the second in order A B C S J J J, with A,B,C comparable.
A pays one, and the jumps pay six. We need B and C together
to pay at least −2.235.

Use x = t_B ≥ 0 by reflection. Parametrize its two inclinations
by u,w in [0,π] as in §3. This gives a = t_A, y = t_C and the
longitudes from B to A and C. Reject |y| > h. The sum of those
two longitudes, the longitude from C to S and Γ(a) cannot exceed
2π by the remaining four arcs. The folds at B and C are
π−u−w and T(y,x)+T(y,0) respectively. C cannot be polar.

[The pair test](rank_pair.cpp) uses these three parameters, with
the [chain price table](star_chain.md#3-a-price-table-with-a-proof-of-its-interpolation-errors)
in mode 5. The table minimum over all speeds with no added charge
bounds F and hence K from below. Raise this bound to the scalar
floor for each ray, then cap it at one to allow reassignment.
Closed bisection takes **6,101 visits**, 4,575 price tests and
depth 26. The smallest sum on accepted price leaves is
−2.234878. This leaves only **CCCCJJJ** at k = 3.

## 5. Consequence and replay

Let p₁, p₂, p₃ be the probabilities of the remaining words for
their respective k after §4, under the original selection. A
remaining word need not be geometrically realizable. The minimum
sums above and √5 > 2.236 give

    6√5 R₀ + (13.084+ε)p₁ + (8.004+ε)p₂ + (2.924+ε)p₃ ≥ ε.

Indeed H > ε on all other words, including k = 0. On these
three events H is above −13.084, −8.004 and −2.924 respectively.
Average and apply §1. All probabilities are sampling masses.
Nothing here proves they vanish.

Run the following with Python 3.11 or later and g++ in this directory.

    python3 -BS rank_prices.py

Use `--counts` to check the enumeration alone. Both compiled
checks use signed overflow trapping with assertions enabled.
