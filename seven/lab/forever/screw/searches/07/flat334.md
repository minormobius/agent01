# Seven 07 · The flat reversal in 334 is impossible

1 January 2027 · Draft for independent review · [Exact cover](flat334.py)

For two disjoint embedded unit copies on the four lifted stars of
[lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns), let
both matching errors tend to zero. Allow all hinges to shut. In
any common labelled limit for 334,

    X = C,     exactly one of Y = A and Z = B holds.

Indeed [axial334](axial334.md) gives the first equality and
[both334](both334.md) excludes both side contacts together.
Here we exclude the last case of [ends334 §6](ends334.md#6-the-flat-case-forces-three-changes)
when both side contacts are absent. By compactness, **just two
fixed positive lower bounds on |Y−A| and |Z−B| suffice for a
uniform positive exclusion tolerance**. We leave the single side
contact open.

## 1. Two places to read the stars

Suppose both side contacts are absent. Name the ends as in ends334
§6, exchanging A,B and reversing link orders if necessary. Use

    A     B X Z C z M x
    B     C Y X A x N y
    C     A Z W Y B y z.

At the central C write A′ for its actual complete neighbor on
the nonflat side and B for the complete neighbor on the flat side.
The other test uses the actual AB edge with **both ends complete**.
There B may be the same B, or after exchange A may be A′ with a
different B. Transfer only limiting positions between the two tests.

Put C at zero, a = A, b = B, h = √3/2, k = (a × b)/h. By ends334,

    X = C,   y = A,   Y = q = b−a,   Z = z = p,
    p = (1+r)a/2 − r b + h s k,    0 ≤ r ≤ 1/3,    s = √(1−r²).

At the central C the hinges A′C and Cz are shut. Thus M ≠ C since
otherwise CA′z has all three edges shut. Also M ≠ B and x ≠ p by
b·p ≤ 1/4. We use unit limiting displacement directions between
copies, the weak face normal tests and linearized bars as in
[tetra244 §§1–2](tetra244.md#1-which-tips). We may normalize
separately on any set of vertices by its largest displacement.

## 2. The central order and a strict sign

Choose positive comparisons on the front four at C. All seven
comparisons on the central B star are positive by ends334 §5.
In each copy the normalized X−C across BY tends to **−k**.
Indeed it must tend subsequentially to ±k by the bars. Write

    W = b + J(a+b) + h D k,
    D² = −4J(1+J),    3sD = 1+3r−3(1−r)J

by the three constraints on W. Hence D > 0 and −2/3 < J < 0.
For J ≤ −2/3 the right side is at least 3+r, impossible even
for r = 0 since then D < 1 on this interval. Now

    −2J p + (1+r)W = [1+r+(1+3r)J] b + h[(1+r)D−2Js] k.

All four coefficients are positive, including the b coefficient
since r ≤ 1/3. A positive height would therefore put the edge XB
through CZW. In units |X−C| divide the equation by the k coefficient.
The directions b,p,W are independent since they span b,k and
p has nonzero a coefficient in the a,b,k basis.
Strict positivity persists when solving in the actual copies.

For the unit displacement U at C we claim

    b·U < 0.                                                         (1)

CYB has normal −h k and is lower along it than XBY. Hence
(2b−a)·U ≤ 0 by [ends334 §1](ends334.md#1-use-both-ends).
If b·U ≥ 0 the horizontal part of U is therefore a nonnegative
combination of a and 2a−b. Also k·U ≤ 0. Write

    n = p × W,    w = W × q,
    n·k = h[1+r+(1+3r)J]/2 > 0,     n·a = −h²[rD+s(1+J)] < 0,
    w = −D(a+b)/2 + h(1+2J) k.

Both normals have nonnegative product with U. The horizontal
part cannot vanish by n. If 1+2J ≥ 0 use w immediately. Otherwise
combine n and w with positive weights cancelling their vertical
components. This horizontal normal is perpendicular to W and
negative on a. It is negative on 2a−b too, since the oriented
horizontal areas of (a,W) and (2a−b,W) are h(1+J) and h(2+3J).
This proves (1).

## 3. Orienting the little triangle at B

Use the left-handed orthonormal basis

    i = a−b,   f = −(a+b)/(2h),   k,      e = −b = i/2 + h f.

The loop A,x,N,y at B limits to a spherical triangle with spokes
i, j = x−b, l = N−b of pairwise product 1/2. Write

    j = i/2 + h(f cos α + k sin α),
    l = i/2 + h(f cos θ + k sin θ),     δ = arccos(1/3).

We show that angles can be taken with

    δ ≤ α ≤ 2π,      θ = α−δ,      det(i,j,l) > 0.                     (2)

First take j,l different from e. In the central B link consider
a small disk about i. One strand runs from X through A toward x,
the other from C through y toward N. At the exits toward e in
increasing bearing from f toward k, the X leg precedes the C leg.
Indeed at their other ends near e the difference X−C points toward
−k by §2. Along the common limiting arc from e to i the two short
arcs keep that transverse order. To see this, project to longitude
along the great circle and use height along k. The starting
longitudes differ by little-oh of |X−C|, and the slopes tend
uniformly to zero. Compare at the later starting longitude, then
use disjointness up to a transverse cut near i, as in
[both334 §1](both334.md#1-two-disks-at-the-first-ab).

Nonalternation in the disk gives 0 < θ < α < 2π. The difference
is δ or 2π−δ. In the latter case j,l straddle bearing zero with
both cosines positive. The short arc jl then crosses the interior
of ie transversely. A positive combination cancelling k has
positive f component and after normalization has i product
strictly above 1/2. This is impossible in simple approximating
links. Thus (2) holds.

For j = e or l = e use the tetrahedral test of ends334 §5.
Here are details since horizontal motion need not be axial
in general. At B the opposed normals of BYX and BCY make the
unit direction horizontal. The three triangle tests put it in
the span of i,j,l with all coefficients of weak sign
σ = sign det(i,j,l). The nonhorizontal spoke drops out.
If j = e the xN edge forces x higher than X toward N across BA
by the centroid crossing. If l = e it forces N higher than C
toward x across By. In the respective readings X,A,x and N,y,C
the first face is higher along its oriented normal precisely
for σ positive. The [directional test](shut.md#3-a-directional-test-at-a-shut-hinge)
therefore gives nonpositive product with σ(e−i/2). This kills
the e coefficient. The direction is σ i. Since e·i = 1/2,
(1) and the actual BC bar require σ positive. Normalizing on
B,C, neither end alone can survive because both axial products
are nonzero. This proves (2) with α = 2π or θ = 0 respectively.

## 4. The edge with both ends complete

From here use this AB edge and choose the subtraction giving
positive comparisons at **this** B. All seven agree as before.
Only the positions in (2) have been carried over. At A the faces
ABX, AXZ, AzM, AMx, AxB have positive comparisons since AX, Ax,
AM are open. We need no sign on the middle face AZC.

Use unit direction V at A. At B the direction is horizontal
and in the nonnegative span of i,j,l by (2). Its i product is
strictly positive. Thus by the AB bar i·V ≥ 0, allowing A to
move on a larger scale than B. Put

    m = (a × p)/h,    u = p−a,    v = x−a,    w = M−a,    n = w × v.

The necessary tests on V are

    i·V ≥ 0,    k·V ≥ 0,
    −m,    u × w,    n,    f sin α − k cos α                          (3)

where each vector on the last line must have nonnegative
product with V.

We first dispose of 3π/2 ≤ α ≤ 2π. Write

    M = λ(a+p) + μ m,    μ² = 3λ(1−λ).

This follows from the two unit distances to a,p. We have λ > 0
since M ≠ C. In fact λ < 1/2. Write d = (1−cos α)/2 in [0,1/2],
so x = d(a+b) + h k sin α. The unit distance Mx gives

    λ[3/2−(a+p)·x] = 1/2−a·x + μ m·x.

The bracket is positive since a·x ≤ 3/4 and p·x ≤ 3/8. If λ ≥ 1/2,

    1/4 + 3d/8 ≤ 1/4 + (a−p)·x/2 ≤ μ m·x ≤ max(3d/4,1/4).

Here m·x = −h(s d + r sin α), with opposite signs in the sum,
and |μ| ≤ h. This is impossible for d > 0 and at d = 0 we have
x = 0 and λ = 1/3.

For α < 2π the last row of (3) gives f·V ≤ 0. At 2π the same
conclusion follows at A by the BA directional test of §3.
The X face in the reading at B is higher along k, hence
the x face, first at A in the order x,B,X, is higher along −k.
The transverse spoke at A is again h f. Thus a·V ≥ 0 and

    (a+p)·V > 0

by a = i/2 − h f and p = (1−r)a/2 + r i + h s k.
Now u × w = (1−2λ)h m + μ(a+p)/(2h). By (3) this requires μ > 0.

Return to the **central C** in one copy. Project M onto the plane
of C,A′,Z in the limit. Its three weights are 1−2λ, λ, λ,
all positive. If z is lower than Z along m, the actual edge zM
pierces CA′Z. Otherwise y is higher than A′ along m by the
[monotone heights](../../paths.md#three-consecutive-faces)
on CA′Z, CzA′, Cyz. The actual edge A′M then pierces Cyz.
In each case rescale by the corresponding tip separation across
CA′ or Cz. Its direction tends to the unit normal by the bars,
and the positive interior weights and μ > 0 give the crossing
as in [both334 §3](both334.md#3-an-edge-crossing-at-the-tetrahedron).
This excludes the quadrant including both endpoints.

## 5. The bar xN limits how much x can move

Return to the joint edge of §4. Put t = cot(α/2), so it remains
to test −1 ≤ t ≤ √2. For t ≥ −1/4 use the following additional
bounds. In units of the B displacement write

    R = i·U_B > 0,    J = j·U_B,    T = l·U_B.

For t > 0 we have U_B along i, hence J = T = R/2. Indeed both
other spokes have positive height, except at θ = 0 where the
tetrahedral argument of §3 still removes e on this lift.
For −1/4 ≤ t ≤ 0 we still have J ≥ T and J > 0.
Here π ≤ α ≤ π+2 arctan(1/4) < π+δ/2, so
cos α ≤ cos θ < 0. The horizontal direction has nonpositive
f component since it is in the triangle cone.

On x and N the two incident triangle tests at each vertex give

    U_x = b₁ i + b₂ j + b₃ l,     b₁,b₃ ≥ 0,
    U_N = c₁ i + c₂ j + c₃ l,     c₁,c₂ ≥ 0.

The Bx, BN and xN bars give

    j·U_x = J,   l·U_N = T,    l·U_x + j·U_N = J+T,
    l·U_x = J/2 + (b₁+3b₃)/4,    j·U_N = T/2 + (c₁+3c₂)/4.           (4)

These equations justify the scale. First normalize on B,x,N
by the largest displacement. If B vanishes, J = T = 0 on
this scale, forcing all six coefficients zero.

Two consequences follow. First i·U_x = J/2 + (3b₁+b₃)/4 ≥ J/2.
For t > 0 the Ax bar now gives the extra test

    (5i/4 − j)·V ≥ 0.                                                 (5)

Indeed j·U_A = R + J − i·U_x ≤ 5R/4 if A is on this scale.
If A dominates, the AB and Ax bars give i·V = j·V = 0.

Second, b₃ ≤ 4J/3 by (4) and T ≤ J. We can improve this to
2J/3 if sin θ and cos θ are both positive. In this case t > 0.
The ByC and BNy tests at y give

    k·U_y ≤ 0,     sin θ f·U_y ≤ cos θ k·U_y ≤ 0.

The By and Ny bars control the i,l products, hence U_y is
bounded on this scale too. Indeed a dominant y would have
both products zero, forcing both remaining components zero
by the displayed signs. Thus i·U_y = R, l·U_y ≤ R/2 and

    i·U_N = R + T − l·U_y ≥ R,     j·U_N ≥ (i·U_N + T)/3 ≥ J.

The middle bound follows by expanding in c₁,c₂,c₃ using c₂ ≥ 0.
This proves the improvement by (4).

At x the AMx comparison requires

    0 ≤ n·U_x = (n·i)(J + b₁/2) + L b₃,    L = n·(l−i/2),

since n·j = n·i. Thus for n·i < 0 we must have

    3 n·i + 4 L ≥ 0,                                                   (6)
    3 n·i + 2 L ≥ 0     if sin θ, cos θ > 0.

These inequalities concern the actual x and N of the same B.
In particular the proof never needs a bound on the motion of X
relative to C across their shut hinge.

## 6. Covering the remaining angles

Run `python3 -BS flat334.py`. It bisects the closed rectangle

    0 ≤ r ≤ 1/3,    −1 ≤ t ≤ √2

using [outward integer intervals](neighbor.py) of mesh 10⁻¹².
Here are all formulas for the test. In the left-handed i,f,k basis
put c = cos α = 1−2/(1+t²), d = sin α = 2t/(1+t²). Then

    u = ((3r−1)/4, h(1+r)/2, hs),    v = (−1/2, h c, h d),
    g = u·v,     w = H(u+v) + F(v × u),
    H = 1/(2+2g),    F = ±√((g+1/2)/(1−g))/(1+g).

Indeed w is a unit vector with both products 1/2. We have g < 1
by x ≠ p. Below −1/2 there is no solution. The two branches
include equality. The physical normals in (3) are computed using

    −m = (−hs,−s/2,r),
    u × w = H(u × v) + F(v−g u),    n = H(u × v) + F(u−g v).

For (6), the cosine and sine of θ are (c+2√2 d)/3 and
(d−2√2 c)/3. The script uses extra tests only on intervals
wholly in their ranges.

For the cone test take both signs of the f component of V,
so the three unknown magnitudes are nonnegative. Replace each
row coefficient by its upper endpoint. Drop nonpositive terms
in the middle component or cancel that component between rows
of opposite signs. A row strictly negative on both remaining
coordinates kills both. Two rows (u,v),(x,z) with u,z < 0,
v,x ≥ 0 and uz > vx do the same. In each case a strictly negative
middle coefficient then kills the last coordinate, contrary
to unit length.

| Sign of F | No w | Cone (3), (5) | First row of (6) | Second row of (6) |
|---|---:|---:|---:|---:|
| + | 38 | 122 | 130 | 73 |
| − | 37 | 19 | 98 | 2 |

Every cell closes. Together with §4 this excludes the reversal
in both orders of the four lifts.
