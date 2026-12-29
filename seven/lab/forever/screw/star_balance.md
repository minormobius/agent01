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

Let the heights be x≥31/32 and y, with J²=3/4−x²−y²+xy≥0.
Write φ for their longitude difference and T(x,y) for the inclination
at x, using the [assigned angles](ordinary_angles.md) at a pole.
Then

    ρ(x,y) = φ − T(x,y) − ½ T(y,x) − π/4
    −(3/5)(1−x) ≤ ρ(x,y) ≤ (1/2)(1−x).

Thus the whole expression has error of order 1−x even though its
individual angles can have square-root changes or an undetermined
polar split. The same estimate holds at the south pole after
reflecting both heights.

**Proof.** Legality gives 1/4≤y≤3/4. The [polar identity](star_chain.md#1-height-geometry)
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

Put z=1−x. For 0<z≤1/32 let
r± = (y±−x/2)/√z = (√z ± √(12+z))/4.
The identity J²/z = 3(2−z)/4 − r±² shows that both curves are
interior. Indeed r₊²≤.84 by √z≤.18 and √(12+z)≤3.47, and

    r₋² = .75 + (z−√(z(12+z)))/8 ≤ .75−2z

since 17z≤√(z(12+z)). At a stationary y the derivative along
the curve in z is −ρₓ. Its absolute value on the plus branch
is at most

    √.84 / ((63/32)√(189/128−.84)) < .6.

On the minus branch the derivative is at most 1/2, since

    r₋² ≤ .75−2z ≤ (1−z+z²/4)(.75+1.25z)
                      ≤ (1−z/2)² J²/z.

The plus branch has negative derivative in z, the minus branch
positive. Both tend to zero in value at z=0. Integrating these
bounds, or applying the mean value theorem away from zero and
passing to the limit, proves the assertion.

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
Two corners of the rectangle suffice.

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
| L₁₂ | 860496110190 | 891122507925 |
| Full weighted sum | −720908883098 | −627422206235 |

One application is to subtract λD on the high rays and λD/2
on the low rays when computing a lower price at each speed.
For λ≥0, add λ times the **lower** endpoint above to the sum of
the resulting lower prices. At a fixed weight and speed the
modified price is still affine in D, so the endpoint argument
in the [price table](star_strip.md#3-three-points-suffice-for-a-multiplier)
still applies.
