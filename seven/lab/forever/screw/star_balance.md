# Half weight on the low rays removes the square-root loss at a pole

29 December 2026 · [Three-ray geometry](star_chain.md#1-height-geometry) ·
[Checker](star_balance.cpp) · [Replay](star_balance.py)

## 1. Three boxes reduce to one

Use zero-based indices in the round-three export of
[seven-data](https://github.com/minormobius/agent01/tree/1d1fe134b1ff57398e62e771b1557667f46bb75e/tmp/corner12/r03).
The verifier compares the **integer enclosures** used in the proof.

* Reading 641 in order (0,6,5,4,3,2,1) gives 344 exactly.
* Reading 821 in order (3,2,1,0,6,5,4) gives 344 with the
  first neighbour restricted from [3/8,1/2] to [7/16,1/2].

The [symmetries of the star](star_start.md#quotient-of-the-initial-grid)
preserve the score. A proof on 344 therefore covers all three. The
geometric estimate here makes no assumption about the speeds and
does not by itself prove a payment inequality.

For this box call rays 0, 3, 5 high and the others low. Write D=−θ,
as all heights are positive. On the whole box, including exact poles,

    −.720909 < Σ_high D + ½ Σ_low D < −.627422.

The width certified below is under .094 radians. The sum over high
folds alone has an enclosure of width .823 by the previous method.
The extra low folds are essential to the cancellation.

## 2. A uniform estimate on a single face

Let the heights be x≥3/4 and y, with J²=3/4−x²−y²+xy≥0.
Write φ for their longitude difference and T(x,y) for the inclination
at x, using the [assigned angles](ordinary_angles.md) at a pole.
Then

    ρ(x,y) = φ − T(x,y) − ½ T(y,x) − π/4
    −.746(1−x) ≤ ρ(x,y) ≤ (1/2)(1−x).

For x≥31/32 the lower coefficient improves to −.546. The sharp
coefficient on **every** cap in this range is given below.

Thus the whole expression has error of order 1−x even though its
individual angles can have square-root changes or an undetermined
polar split. The same estimate holds at the south pole after
reflecting both heights.

**Proof.** Legality gives −1/4≤y≤19/20. Indeed the two extremes
x/2 ± √(3(1−x²)/4) move inward from (3±√21)/8 as x increases
from 3/4. The [polar identity](star_chain.md#1-height-geometry)
and the half-angle formula give a convenient expression for ρ.
Put

    q = y+1/2,   v = x−y/2,   R = √(3(1−y²)/4),
    H = 3(1+x)/4 − (y−x/2)q,   W = R+v.
    ρ = atan2(J,W) − atan2(qJ,H)
      = atan2(J(H−qW), HW+qJ²).

Here v, W and H are positive and each of the first two angles is
in [0,π/2). This formula extends continuously by zero at J=0.
At x=1 legality gives y=1/2 and the relation φ−T(x,y)=π/2
gives that same value independently of the polar split.

Inside the ellipse differentiation gives

    ρₓ = (y−x/2) / ((1+x)J),
    ρᵧ = ((1−y/2)x + y²−y/2−3/4) / ((1−y²)J).

At fixed x every nonzero extreme over the permissible y is on
one of the curves

    y± = (1+x ± √((1−x)(13−x)))/4.

Put z=1−x. For 0<z≤1/4 let

    r± = (y±−x/2)/√z = (√z ± √(12+z))/4.
    J²/z = 3(2−z)/4 − r±².

Since |r₋|≤r₊≤1, both curves are interior. At a stationary y
the derivative along the curve in z is

    −ρₓ = −r± / ((2−z)√(3(2−z)/4−r±²)).

The minus branch has positive derivative, at most 1/2. Indeed

    r₋² = .75 + (z−√(z(12+z)))/8 ≤ .75(1−z)

because 7z≤√(z(12+z)). Hence J²/z≥.75 and
r₋²≤(1−z/2)² J²/z. This derivative tends to 1/2 as z goes
to zero. Thus the stated upper coefficient is sharp.

On the plus branch the negative derivative increases in magnitude.
The numerator r₊ increases and both factors of the denominator
decrease. Consequently the positive function

    C(z) = −ρ(1−z, y₊(1−z))/z

is increasing, as the average of that magnitude over [0,z].
Both branches have value zero at z=0 by continuity, and the
limits of their derivatives are finite. Since the remaining
candidates on J=0 have value zero, **−C(b) is the sharp lower
coefficient on x≥1−b** for every 0<b≤1/4. Equality occurs at
x=1−b and y=y₊. In particular the extremal pair for b=1/4
is (3/4,7/8). No scan over possible y is required.

The interval checker evaluates this formula at nine cap sizes.
Here are the first four rational enclosures. All entries after
the first column are in trillionths.

| b | C(b) lower | C(b) upper |
|---|---:|---:|
| 1/4 | 745812563896 | 745812564200 |
| 1/8 | 626454013968 | 626454014320 |
| 1/16 | 573857744496 | 573857745088 |
| 1/32 | 545981140864 | 545981141888 |

## 3. Sharp bounds on a rectangle

To enclose ρ on a closed rectangle in the cap, include zero for
its possible intersection with J=0. On each x side include both
ends and the two candidates y±. On each y side the only additional
candidate is x=2y. There is no interior stationary point, since at
x=2y the numerator of ρᵧ is 3(y−1/2)/2. Values at illegal corners
with J clamped to zero contribute only zero. The checker intersects
the resulting hull with a direct interval evaluation of ρ.

For the one low-low face write

    L(a,b) = φ(a,b) − (T(a,b)+T(b,a))/2.

On 1/4≤a≤1/2≤b≤3/4 the legality quadratic is strictly positive.
The derivative in a has numerator

    (1−a/2)b + a²/2 − a/2 − 1/4

over (1−a²)J. At b=1/2 that numerator is
(1−a)(1/2−a)/2 and it increases with b. Hence L increases
with a. By exchanging the arguments, L decreases with b.
Two corners of the rectangle suffice on this smaller domain.

For the larger domain [−1/4,19/20]² the checker includes the four
corners and stationary points along each side. With b fixed the
remaining candidates are

    a = (1+b ± √(b²−6b+3))/2.

The two derivative numerators differ by
(a−b)((a+b)−3)/2. Thus the only interior critical point is
a=b=1/2, a saddle. At this point the Hessian is a positive
multiple of the matrix with diagonal −1/4 and off-diagonal
3/4. On J=0 the product (b−a/2)(a−b/2) equals
−3(1/2−ab)/4. If ab<1/2 the inclinations have opposite signs
and L=0. If ab>1/2 they are both positive and L=π/2. Equality
ab=1/2 on J=0 would require a pole. Include [0,π/2] whenever
the rectangle might meet the ellipse boundary. Intersect the
final hull with a direct interval enclosure.

## 4. Close the sum

Each inclination occurs once. Weight the high folds by 1 and the
low folds by 1/2. The six high-low faces contribute π/4+ρ apiece
and the face between rays 1 and 2 contributes L. Subtracting the
longitude sum 2π gives exactly

    Σ_high D + ½ Σ_low D = L(t₁,t₂) − π/2 + Σ_faces with high endpoint ρ.

To reproduce the rational endpoints use

    python3 -BS star_balance.py

The optional `--archive PATH` compares all 48 input parts to the
pinned export. The bounds below are in trillionths of a radian.

| Term | Lower | Upper |
|---|---:|---:|
| ρ₀₆, ρ₀₁, ρ₃₄ each | −267879469 | 7512415321 |
| ρ₃₂ | −8277646253 | 66 |
| ρ₅₄, ρ₅₆ each | −763690916 | 14857183302 |
| L₁₂ | 860496110190 | 891122507927 |
| Full weighted sum | −720908883098 | −627422206233 |

One application is to subtract λD on the high rays and λD/2
on the low rays when computing a lower price at each speed.
For λ≥0, add λ times the **lower** endpoint above to the sum of
the resulting lower prices. At a fixed weight and speed the
modified price is still affine in D, so the endpoint argument
in the [price table](star_strip.md#3-three-points-suffice-for-a-multiplier)
still applies.

## 5. Comparison on the earlier lists

Run the same driver with `--compare` to measure the effect.
In each of the first three lists choose the first cyclic shift
that makes heights 0,3,5 at least 3/4, trying the original
heights before simultaneous negation. Skip rows with no such
choice. Each other ray is adjacent to one of these three and so
lies in [−1/4,19/20]. Here the sum to bound is

    Γ = −Σ wᵢθᵢ,     wᵢ=1 on 0,3,5 and 1/2 on the other rays.

Use the actual signed folds throughout. A negative low height
changes the relation between −θ and the price variable D, but
has no effect on this angular identity. The six high-low face
terms and L still give Γ as in §4.

After trimming and the [chain geometry](star_chain.md#1-height-geometry),
first add the fold intervals. Also use the simultaneous relation
Σ sᵢθᵢ ∈ R of that geometry to intersect the sum with

    −R − Σ (wᵢ−sᵢ)θᵢ.

Compare this baseline with its intersection with the bound above.
The last two columns count strict reductions of the interval width.

| List | Eligible | Pass geometry | Narrower | Below half width |
|---|---:|---:|---:|---:|
| Round 1 | 861 | 848 | 848 | 838 |
| Round 2 | 12,189 | 12,048 | 12,048 | 11,992 |
| Round 3 | 147 | 147 | 147 | 147 |
| Total | 13,197 | 13,043 | 13,043 | 12,977 |

On every one of these 13,043 rows the intersection was nonempty.
This is a tightening of the angular constraint. It credits zero new
payment exclusions. Rows in different lists may overlap.
[Mode 3 of the chain](star_tilt.md) uses the information to prove
payment exclusions in a separate replay.

## 6. Sharp constants down to height 1/2

The same proof gives the exact extremal ratios beyond the cap
used in the comparison. For **1/2 < x ≤ 1** the uniform bounds are

    −(π/2)(1−x) ≤ ρ(x,y) ≤ U(1−x),
    U = 2ρ(1/2,−1/4),    .507045627506 ≤ U ≤ .507045627572.

Both constants are sharp as limits. The interval for U comes from
the same integer replay. The lower endpoint x=1/2 requires special
care when the other endpoint of the face can carry a polar jump.

**Lower bound.** For x>1/2 legality now gives −1/2<y<1. We
still have v>0 and H≥3(x−1/2)/2>0. On 0<z<1/2 we have
r₊²<9/8<3(2−z)/4, so the two extrema remain interior and the
increasing-average argument still applies. At x=1/2+δ with δ
decreasing to zero, the plus curve satisfies

    y₊ = 1−2δ/5+O(δ²),     J² = 3δ/5+O(δ²).

Hence φ tends to π/2, T(x,y₊) to π/2 and T(y₊,x) to zero.
This gives ρ tending to −π/4 and C(z) tending to π/2.

**Upper bound.** Put r=−r₋>0 and
A=r/√(3(2−z)/4). The positive derivative of the minus branch is

    f(z) = A / ((2−z)√(1−A²)).

It is convex. Indeed (log r)′=−1/(2√(z(12+z))) is increasing,
so log A is convex. The function u↦u−½log(1−exp(2u)) is
increasing and convex for u<0. Composing it with log A and
adding −log(2−z) proves convexity of log f and thus of f.
The limits at both endpoints are finite.

For z>0 the ratio ρ(1−z,y₋)/z is the integral of f(tz) in t
from zero to one. This is convex in z and therefore bounded by
its two endpoint values 1/2 and U. In particular on any smaller
cap 0≤z≤b with b<1/2 the sharp upper coefficient is the larger
of 1/2 and ρ(1−b,y₋(1−b))/b. This also explains why the upper
coefficient 1/2 in §2 cannot hold throughout the larger range.

**The endpoint.** At x=1/2 and y<1 the bounds follow by
continuity from the legal interior, including the limit at
y=−1/2. At (x,y)=(1/2,1), the polar identity instead gives

    ρ = T(y,x)/2 − π/4 ∈ [−π/2,0].

Thus if this last point is included, one can use −π in place of
−π/2 as the lower coefficient there. No limiting argument should
restrict an independently assigned polar jump. The tests in §5
only use the smaller domain of §2.
