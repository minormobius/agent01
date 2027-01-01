# Seven 07 · The returning back tips at t > √2

1 January 2027 · Draft for independent review · [Replay](median334.py)

This completes [median334](median334.md) on the same 17 faces.
Assume t > √2, a regular front, and by exchange y = A. We allow
z = B. Use the comparison and bar conventions of median334 §1
and its conclusions through §3. In particular all eight front faces
are positive, even if Y = Z.

## 1. The direction at B

Use the frame with A = A′ = 0, b = B, c = C, f = (c−b/2)/h,
D = (b−c/2)/h. Thus b,f,k are orthonormal with b × f = k. Write

    P(v) = b/2 + h(f cos v + k sin v),    R(v) = c/2 + h(D cos v + k sin v),
    X = P(T),    Z = R(S),    x = P(α),    z = R(β).

Take α,β in [0,2π). All comparisons at B agree. BC is open,
and the hinges on x,N are open by the unit triangle loop from
the A position back to it. The only possible shut hinges BA and
By are isolated.

We claim, with δ = acos(1/3),

    d_B = b,     T ≤ α ≤ 2π−δ,      N = P(α+δ).                       (1)

Indeed split the B link into the quadrilateral A,C,Y,X,A and the
triangle A,x,N,A. As in [mixed334 §2](mixed334.md#2-the-sector-at-a)
both are strictly convex in a common open hemisphere. With i = −b
and e = c−b, a pole is i + λ(Y−B) for max(0,−i·(Y−B)) < λ < 1/2.
Here i·(Y−B) = (1+3 cos S)/4 > −1/2. The front quadrilateral runs
clockwise, by the positive turn at AB. Its normal tests put −d_B
in its closed spherical region. The triangle must have the same
sense since the hemisphere separates a cone from the negative of
the other. Hence −d_B also belongs to the triangle. Their interiors
cannot meet since winding two in that chart persists on nearby
simple links. Thus the sectors (0,T) and (α,α+δ) at i do not overlap,
proving the bearing requirements and the formula for N.

Their only common point is i unless they share an edge out of i.
Indeed the shorter arc from i to any other common point belongs
to both, so must follow a common boundary edge. This leaves the
following possibilities.

* If α = T, write p = X−B. The link reads Y,X,A,x,N here.
  For r = p × i the preceding and following spokes Y−B,N−B
  have strictly negative and positive products with r respectively,
  by the clockwise turns in the two polygons.
* If α+δ = 2π, take p = e. The link reads x,N,y,C,Y, and the
  same signs hold at x−B,Y−B with r = p × i.

In either case the first face is lower along r by the exit test
in [shut §3](shut.md#3-a-directional-test-at-a-shut-hinge). Hence
(p−i/2)·d_B ≥ 0. Since −d_B lies in the nonnegative span of i,p
this kills its p coefficient, completing (1).

Return to the inward components U,V and radial products r_A,r_B
of d_C in [median334 (2)](median334.md#3-what-the-center-can-do).
The BC bar now gives r_B ≥ 0 since e·d_B = −1/2. CBy gives η ≤ 0,
so η < 0 by (2). Scale d_C to η = −1. We have

    −L/2 ≤ U ≤ L,       V ≤ L,       L = −cot S ∈ [0,1/(2√2)).        (2)

Indeed 2U+V ≥ 0. In particular s ≥ 1.

## 2. Two returns

Suppose z = B. Inside one copy the heights over ABC of CBy, Cyz,
CzA′ are strictly monotone by the [crossing test](../../paths.md#three-consecutive-faces).
Thus y−A′ and z−B approach opposite vertical directions when normalized
separately. The bars across the two hinges give normality, and the
signs follow by evaluating the affine height differences at the
opposite tips. By exchange let y−A′ point up.

Then yB enters A′X′Z. Indeed the positive combination

    (1−cos S) X/2 − cos T Z

has zero f component and positive k and b components. Its b component
is (1−cos S)/4 − cos T (1+3 cos S)/4, positive since cos S > −1/3.
Thus k+r b = u X + v Z with r,u,v strictly positive. These three rays
are independent by the opposite f signs and positive heights.

Here and below an intersection at the scale of |y−A′| persists in
actual copies. Center at the actual A′ and use that separation as
unit. Solve the three-ray linear system in the actual directions.
The coefficients stay positive and bounded while the edges in these
units tend to infinite length. This contradicts embeddedness even if
the remaining matching errors converge much more slowly.

## 3. One return and the sign of the angle

Now z ≠ B. CA′ keeps its comparison. A change would require an
adjacent change on A′z at A′ since A′Z is open, and Cz is already
shut since y = A′ in the limit. This would shut all sides of CzA′.
Since Cy is open, all three back comparisons at C agree with the
front. The normals on Cyz and CzA′ are opposite, the latter along

    n = c × z / h = sin β D − cos β k.

In particular d_C is in the plane of c,z. We have sin β ≠ 0 by
η < 0 and

    U = −cot β,          cos β ≤ 0.                                  (3)

For the inequality use [back334 §3](back334.md#3-a-test-from-the-two-spokes-toward-b).
Both y and A′ have an actual spoke toward the B position. The
normalized difference y−A′ tends to ±n by the two bars across Cz.
If cos β > 0 the projection of b onto the c,z plane is
(1−cos β)c/2 + cos β z with both coefficients positive, and n·b ≠ 0.
One of those spokes pierces the opposite face.

Suppose sin β > 0. Normalize together on A′,B,C,y,z.
The bars to C and z from y and A′ give V_y−V_A′ parallel to n,
since both tips have the same limit. If all other vectors vanish,
then V_z lies in the c,z plane by the opposite comparisons and
vanishes by the bars to C,A′, impossible.

The two face tests give n·V_y ≤ 0 ≤ n·V_A′. Since n·b > 0,

    0 ≤ b·V_B = b·V_y ≤ b·V_A′ ≤ 0.

Here the equality uses By, and the last inequality is strict for
nonzero V_A′ by motion (3) since t > √2. By (1), V_B = 0 as well.
Now V_y = 0 by parallelism and n·b ≠ 0. Thus V_C is nonzero and
vertical by its bars to A′ and B. Consequently cos β = 0 and β = π/2.

In this case n = D. At C the first face Cyz of the folded pair
has normal along −n. If y−A′ points along −n in both copies this
first face is higher, so the directional test would require

    ((−c)−(z−c)/2)·(−k) ≤ 0.

The product is h/2. In at least one copy y−A′ therefore points
along D. Then yz enters A′B′X′. In fact D+r z = u b + v X with

    v = 1/[h(sin T−2 cos T)],      r = v sin T,
    u = h + r/4 − v/2.

All are positive since cos T ≤ −1/3, and the determinant is
nonzero by the same denominator. This excludes sin β > 0.

## 4. The remaining side of Cz

Write σ = −sin β > 0, p = −cos β ≥ 0. By (2),(3),

    0 ≤ p/σ ≤ L/2 < 1/(4√2),       0 < S < β < 2π.                    (4)

In each copy the normalized difference y−A′ must tend to −n.
Indeed in the link at C take a small disk about the common spoke
toward A. Use bearings from D toward k in its tangent plane.
One strand goes from B through y toward z, the other from Z
through A′ toward z. The cyclic exits must read B,Z,z from A′,
z from y, since the reverse order at z alternates. Increasing
bearing at β goes along −n. The two starts differ asymptotically
along the normal to the limiting c,z plane, and the two legs to
z have vanishing slopes out of that plane on a small fixed disk.
Thus the order on a transverse chord has the sign of the starting
difference, as in [both334 §1](both334.md#1-two-disks-at-the-first-ab).

Put φ = π + atan(2p/σ). We claim

    T < α ≤ φ.                                                       (5)

At α = T the common unit neighbor M of z and x′ in the A′ link
would require z·X ≥ −1/2. Put u = −tan(β/2) ≥ 1. As in median334 §5
the numerator testing this inequality is
2+2u²+2t²−u²t²−6ut. It decreases in u, and already at u = 1
it is 4+t²−6t < 0 for √2 < t ≤ 2.

If α > φ, the edge yN enters A′x′B′. Put ψ = α+δ ≤ 2π, and let
d = −n = σD−p k. Its projection onto the f,k plane has angle φ
and length l = √(σ²/4+p²). Solving d+r P(ψ) = u b + v P(α) gives

    r = l sin(α−φ)/(h sin δ),      v = l sin(ψ−φ)/(h sin δ),
    u = σh + (r−v)/2.

Both sines are positive unless ψ = 2π and p = 0. In the strict
case u > 0 by (4) and l/(2h sin δ) < σh. The rays are independent
by sin δ > 0.

At that one exception N = C and β = 3π/2. Instead the edge A′x′
enters Cyz. Indeed x′ = (b+c)/3−h sin δ k, z = c/2−h k, and

    (3/h)x′ = D + [3(1−sin δ)/(2h)] c + (3 sin δ/h) z.

All coefficients are strictly positive and x′ is outside the c,z
plane. This proves (5).

## 5. The other end of the shut hinge

All tests at A′ are positive. In fact b·z = (1−3p)/4 < 1/2,
so z ≠ x′ and M ≠ B. With CA′ fixed any remaining possible
changes at A′ are isolated. For the direction at A′ write

    d = (−P b + V c)/h + e k

with local P,V,e. We claim z·d < 0. Directly,

    h z·d = V/2 − (1−3p)P/4 − 3σ e/4.                               (6)

For e ≥ 0 the front tests give V ≤ cot T e and P ≥ −cot S e.
These and p < 1/3 suffice, since the direction is nonzero.
For e < 0 scale to e = −1. Then the CzA′ test gives P ≥ p/σ
and the front and back tests at b give

    V ≤ −cot T,        cos α + V sin α ≥ 0.

By (5) this requires α > π, and then V ≤ −cot α ≤ −2√2
by (4),(5). Thus (6) is again strictly negative.

Normalize now on A′,C,z. At C, with vertical component scaled
to −1, the product toward z is

    r_A/2 + h/σ > 0,

using (3) and the spoke z−c. Indeed r_A = (U+2V)/(2h)
in the notation of (2). Here V is bounded below by −2U
and U ≤ 0, so r_A ≥ 0.

At z read the faces zA′C, zCy. The first normal points along n,
and the first face is higher in both copies by the sign of y−A′
in §4. Apply [shut §3](shut.md#3-a-directional-test-at-a-shut-hinge)
at z. Its slice proof needs only those two faces. Thus

    0 ≥ ((−z)−(c−z)/2)·V_z = −z·V_A′ + (z−c)·V_C/2.

The equality uses the two actual bars. Both terms are nonnegative
and strict at any moving endpoint. So V_A′ = V_C = 0, and V_z
vanishes by the bars and the opposite normal tests. This contradicts
the normalization, finishing the last case.

## Scope and replay

Run `python3 -BS median334.py` with the prior contact checks.
It checks incidences, change possibilities, the four-face identity,
the median, intersection and fan algebra and the two interval covers.
Rational identities use 13 values per variable after clearing the displayed
denominators (degree at most twelve in either variable, linear
direction tests on a basis). The order and limiting arguments
are analytic.

Together with [median334](median334.md), this proves t ≤ √2 on
three stars. In particular for any fixed positive margin, sufficiently
accurate matches exclude front half-angle tangents above √2 by that
margin. For example measure the unsigned turn of X from C about AB
by perpendicular projections onto the plane normal to AB. Otherwise
translation and compactness give a common limit, regular by the
earlier contact exclusions, violating the bound. This gives no
explicit tolerance and leaves equality and smaller t open.
