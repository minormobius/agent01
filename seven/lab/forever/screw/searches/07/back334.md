# Seven 07 · The repeated tip must be on the front of 334

31 December 2026 · Draft for independent review · [Exact checks](back334.py)

Use [regular334 §1](regular334.md#1-the-rim-signs) with the
same four lifted stars and no clearance assumption. In any common
limit of the indicated disjoint pairs,

    X = C,     Y = A     or     Z = B.                                (1)

These are the front contacts. Thus excluding just these three
equalities by any fixed positive margin gives a uniform tolerance,
even if the back three collapses. We do not assume the return is
forced. The cases in (1) remain open.

## 1. Which ends of which edges

Suppose both front threes are regular. By [regular334](regular334.md)
exactly one back tip returns. Use names with y = A and z ≠ B.
We can exchange A,B, reversing order and handedness together. The
names indicate positions, with these conventions about actual lifts.

* On the **first AB edge** use the full stars at both ends and the
  shared X,x. The B link is C Y X A x N y. The comparison on ByC
  is positive even if its C is an outer occurrence, since Y ≠ A.
* At the **central C** use its two actual rim neighbors, called
  A,B here. Both have full stars. In the original names the A
  here is A′. The vertex y is joined to this B and to C,z. The
  A here is joined to C,z and has its own spoke toward the B
  label. Thus both approaching tips y,A across Cz have an edge
  toward the B position.

If the original contact is z = B, the relabelled B of the first
test is the original first A. The relabelled A of the second test
is the original B. All statements below about common directions
and angles refer to the limit. No correspondence between velocities
of different lifts is used.

Write T,S for the front turn angles at AB and the other two edges
in the convention of [motion §4](motion.md#4-the-334-case-on-one-trace).
Thus

    t = tan(T/2),     s = tan(S/2),     ts = 2,     0 < t ≤ √2 ≤ s.

At the first AB use coordinates

    A = 0,    B = (1,0,0),    C = (1/2,h,0),    h = √3/2,    k = (0,0,1),
    P(a) = B/2 + h (0,cos a,sin a),
    R(a) = C/2 + h (cos a D + sin a k),                 D = (h,−1/2,0),
    X = P(T),    x = P(α),    Z = R(S),    z = R(β).

Use angles in [0,2π). The same coordinates apply to the limiting
labels at the central C.

## 2. Bounds at the first edge

At B the triangle loop A,x,N,A and quadrilateral A,C,Y,X,A give
a **strictly negative** product toward A, exactly as in
[regular334 §5](regular334.md#5-both-back-tips-cannot-return-together).
The proof there at B uses only y = A. The triangle runs clockwise
too. Therefore N = P(α+δ) where δ = arccos(1/3), by the unit
chord and the sign of det(A−B,x−B,N−B).

The interiors of the two polygons on the B sphere cannot overlap.
Both are convex in the same hemisphere and have the same sense.
At a common interior point their windings in that chart would
sum to two, which persists on nearby simple links and is impossible.
In the tangent plane at the repeated A spoke their interior
sectors are (0,T) and (α,α+δ), using P angles modulo 2π. Hence

    T ≤ α ≤ 2π−δ.                                                     (2)

At the A end of the first AB a limiting displacement direction
must have nonnegative product toward B by the edge equation.
Its vertical component is strictly negative by motion (3).
Scale it to d = (U B + V C)/h − k. Then V ≥ −2U. The first
and last unit normal products on the front three are

    g₁ = −cos T − V sin T ≥ 0,        g₃ = −cos S − U sin S ≥ 0.

Moreover g₂ = −1+g₁+g₃ ≥ 0. In particular

    (2 sin T − sin S) U ≥ 1 + cos T + cos S ≥ 1/3.

Indeed sin S/sin T = 2(1+t²)/(4+t²) ≤ 1, and the cosine sum
equals −6/(5+t²+s²). Thus U > 0.

The back comparison at AB gives cos α + V sin α ≥ 0.
For T < α < π this contradicts V ≤ −cot T. At α = T it forces
g₁ = 0, which by motion (3) and the nonnegative product toward
B forces g₂ = g₃ = 0 as well. The value π is impossible directly.
Thus

    π < α ≤ 2π−δ.                                                     (3)

## 3. A test from the two spokes toward B

Work at the central C. Since z ≠ B we have β ≠ 0. Across Cz
the direction of y−A tends on a subsequence to ±n, where

    n = (C × z)/h = sin β D − cos β k.

This follows from the two equal distances to each hinge endpoint.
Use |y−A| as unit length about the actual A. Local edges grow
without bound. Each intersection below uses a strict positive
combination on three independent rays. Solving the corresponding
linear system with the actual directions preserves positivity
and boundedness. Thus we get actual interior intersections for
all sufficiently close placements.

The orthogonal projection of B onto the span of C,z is

    (1−cos β) C/2 + cos β z.

If cos β > 0, both coefficients are positive and n·B ≠ 0.
One of the B spokes must pierce the opposite Cz face, whichever
way the two tips separate. Indeed the tip on the side opposite
the sign of n·B sends its B ray toward the other's plane,
and the impact has the two displayed positive coefficients
divided by |n·B|. Consequently cos β ≤ 0.

Return briefly to the first A. If β ≠ S the hinge on its C
spoke is open. The positive back comparison there gives
cos β + U sin β ≥ 0. Since U > 0 and U ≤ −cot S, this and the
case β = S give

    π/2 ≤ β ≤ S.                                                      (4)

## 4. Only the shut rim angle can remain

Still at the central C, suppose first that y−A points along +n.
Put L = −cot S = (s²−1)/(2s), F = −cot β. Then 0 ≤ F ≤ L.
Direct substitution gives

    n + r C = u B + v X,
    r = (sin β/h)(1/2 + F cot T),
    u = (sin β/h)(1 − t F/2),          v = −cos β/(h sin T).

Here u,r > 0. Indeed tL = 1−1/s² and
L cot T = ((t−s)²−1)/8 ≥ −1/8. For β > π/2 the edge yC
therefore enters the front ABX face of the A star in this test.
Its B endpoint label on ABX need not be the B adjacent to y.

At β = π/2 we have v = 0. In the actual system also solve
with the back tip x in place of X. The leading values of r,u
are the same positive numbers. The two signed coefficients of
the third ray have opposite signs or both vanish, since the
X and x rays lie strictly on opposite sides of the plane parallel
to the actual B and y-to-C directions by (3). Use the nonnegative
answer. Even a hit on the AB edge violates embeddedness.

We must therefore have the direction −n. If β < S, then

    Z = (1−cos(S−β)) C/2 + cos(S−β) z + h sin(β−S) n.

Both tangential coefficients are positive by (4), and the normal
one is negative. The A-to-Z edge pierces the yCz face as in §3.
This proves β = S.

## 5. The individual middle normals at C

Suppose s > √2. At the central C both axial products toward the
rim neighbors must be nonnegative on its limiting direction.
Indeed at each neighbor every nonzero direction has strictly
negative product toward C by motion (3), so apply the one-edge
rule twice. In the median frame of motion §4 let the vertical
component be η. The face CBy tends to CBA and gives η ≤ 0.
At η = 0 the two front edge tests would make both in-plane
inward components nonpositive, forcing the direction to vanish
by the axial products. Scale to η = −1.

Use U₀,V₀ for the inward perpendicular components to CA,CB at
this center. The front bounds give U₀,V₀ ≤ L. Since Z = z,
the opposite CA comparison gives U₀ = L. The product toward A
gives V₀ ≥ −L/2. Hence the direction in the median frame is

    (L+V₀, (L−V₀)/(2h), −1).

Write W = (m,0,n₀) in this frame, with n₀ > 0, and q = −m/n₀.
By motion §4 we have q ≤ 1/√2. The two middle comparisons
together give L+V₀ ≤ q, so q > 0. Now retain just the Z × W
test with Z = (h/(1+s²), −(2s²−1)/(2(1+s²)), 2hs/(1+s²)).
It gives

    L + V₀ + p(L−V₀) ≤ q,       p = (1+2s q)/(2s²−1).

Here p < 1 since s²−1 > s/√2 ≥ s q. Using V₀ ≥ −L/2 gives
(1+3p)L/2 ≤ q. But

    (1+3p)L/2 − q = (s²+1)(s²−1−s q) / (2s(2s²−1)) > 0.

This excludes s > √2.

Finally s = √2 gives x·Z = cos α/2 + sin α/√2 in the A frame
of §1. The common unit neighbor M of x,z on the A sphere requires
x·Z ≥ −1/2. By (3) this is possible only at α = 2π−δ. Indeed
with λ = (2π−α)/2 the inequality reduces to
cos λ ≥ √2 sin λ, with 0 < λ < π/2. At equality x+Z = C is the
unique choice for M.

Now use the full A star adjacent to the central C, where this
limiting position is prescribed too. The face CAz has all three
edges shut. Across CA the opposite tips Z,z coincide, across Cz
we have y = A, and across Az we have M = C. This violates
[nonbranching](../../triples.md#1-three-local-facts) and proves (1).

Run `python3 -BS back334.py` with the controls from regular334.
The replay checks the trigonometric identities after clearing
denominators, the projection and intersection formulas, the middle
normal and the boundary coordinates. The sign and winding arguments
use the actual embedded stars as above.
