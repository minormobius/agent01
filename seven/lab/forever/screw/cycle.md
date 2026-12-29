# The 15-edge cycle fails already at three first-ring parents

29 December 2026 · Computer-assisted proof draft for independent review

[Glide reduction](strip_mode.md) · [Interval certificate](cycle.cpp) ·
[Symbolic checks](cycle_algebra.py) · [Two long fans](eleven.md) ·
[Outward propagation](outward.md)

**Follow-up.** [The moving-tail argument](tail.md) reduces positive D
with one line to an ordinary seven-star inequality at quarter power.

## Result and scope

**No positive multiplier works** for the two-ring motion of
[strip_mode §4](strip_mode.md#4-the-finite-test-to-run) on an
admissible limiting shape. This includes the case in which the
two projections on a lateral edge vanish together and the product
does not determine a multiplier. We use the homogeneous edge
equations themselves. The contradiction occurs before we have to
go around the cycle.

Here and below an admissible shape includes approximation of each
finite patch by embedded patches, the ordered face normals and the
first-ring restrictions of the lone flat zigzag. An algebraic model
with arbitrary self-crossings would be a different test.

The local obstruction concerns an E between two W sites. Name the
E site L and read the second rim through the following child lists.
The long fan is in the middle.

    first ring            W          L          W
    second ring        F' D' C     C B A P     P D F

The two occurrences of each shared letter denote one site.
Require the parents and the listed children to have nonzero
velocities in a common field satisfying the edge equations and
the one-sided face inequalities. Require every ring-three child
of a listed second-ring site to be stationary.
We will show that this is impossible. At each end of the long
fan, the short fan forces the motion to tilt too far. At the
long parent, the two tilts together violate a face inequality
or the shape crosses itself.

Two consequences, subject to the cited earlier results, follow.

* **At D = 0 the selected comparison law gives probability zero
  to the lone flat zigzag.** By [outward §§4–5](outward.md) all
  sites past ring two are quiet. By [strip_mode §§1–2](strip_mode.md)
  some side has both rings entirely active in a single speed
  class. Normalize the original comparisons at one tip on that
  side. On this finite patch all the required velocities are
  finite and nonzero, and all outward children have velocity zero.
  The mean edges and common signs give precisely the local field
  above. This implication **does not need the glide fixed point**.
* For positive D on the one-line event, motion confined to a
  finite depth is impossible. Use positive limiting speed as
  activity. An outermost moving site at depth at least three
  contradicts [pointwise propagation](outward.md#3-propagation-at-every-depth).
  With no such site the deterministic last-ring argument and
  the first-rim exclusion give the same patch. Thus this branch
  needs an infinite moving tail with the [summability property](strip_mode.md#5-what-changes-at-positive-d).

The line-free cases and the positive-power moving tail remain
open. This is not a resolution of the infinite embedding question.

## 1. A bound from one short fan

Use a parent at the origin with consecutive children at unit
rays u₀,u₁,… . Let eᵢ = uᵢ₊₁−uᵢ and let xᵢ be the ray from
child i to the stationary vertex opposite the parent across
edge i,i+1. At the final child use minus the ray back to the
last such vertex. A private child has four consecutive quiet
rays. The two extreme rays are opposite by the [equatorial
turns](forced.md#equatorial-rays). Thus the [fan recurrence](four.md#1-five-steps-with-two-free-ends)
holds. With rᵢ = xᵢ·uᵢ and wᵢ = xᵢ×uᵢ,

    xᵢ₊₁ = eᵢ − xᵢ,       rᵢ₊₁ = −rᵢ,
    eᵢ = ((xᵢ−uᵢ)/2 + jᵢ wᵢ √((1/2−rᵢ)/(1+rᵢ))) / (1−rᵢ),
    fᵢ = eᵢ·wᵢ = jᵢ √((1/2−rᵢ)(1+rᵢ)),       jᵢ = ±1.

The two successive steps of a short fan give |r₀| ≤ 1/2.
Choose signs of velocities coherently with the indicated link
orders. At the parent use increasing child order. At the first
child the order starts x₀,e₀,−u₀. If g is parent velocity and
Dᵢ is child velocity, put qᵢ = g·uᵢ and bᵢ = Dᵢ·wᵢ. The
mean-edge identity gives Dᵢ·uᵢ = qᵢ and Dᵢ·xᵢ = 0. Therefore

    (1−rᵢ²) Dᵢ = qᵢ (uᵢ−rᵢxᵢ) + bᵢ wᵢ,
    bᵢ₊₁ + bᵢ = (1+rᵢ) (uᵢ+uᵢ₊₁)·g / (2 fᵢ).              (1)

Use the second identity only where fᵢ is nonzero.

### The two ends of one edge

Write r = rᵢ, f = fᵢ, H² = 1−r². At **either** end of this
edge, let q,b be its own coefficients. The two faces along the
edge and the outgoing product there are

    f q + (1+r)b/2 ≤ 0,       r f q + (1+r)b/2 ≤ 0,
    H² D·(ray to the other end) = f b − (1+r)q/2.           (2)

At the first end take x = (1,0,0), u = (r,H,0). Then
e = (1/2,−(1+r)/(2H),f/H), D = (0,q,b)/H. Use x×e
and e×(−u). At the far end use the consecutive rays
−uᵢ₊₁,−e,−xᵢ₊₁. The [symbolic check](cycle_algebra.py)
verifies both substitutions.

If r < −1/4, reflect if needed to take f positive. A spatial
reflection acts on signed velocities by its negative. For q ≥ 0,
the first inequality forces the outgoing product strictly negative,
since q = b = 0 is forbidden. For q < 0 use the second. The
product multiplied by H² is at most

    −q ((1+r)/2 + 2r(1/2−r)) = −q (1/2+2r)(1−r) < 0.

The two outgoing products on the edge must sum to zero.
Applying this contradiction also to the next edge gives

    −1/4 ≤ r₀ ≤ 1/4.                                      (3)

### Tilt at the initial child

Write r = r₀, p = q₀, b = b₀ and j = j₀. We claim

    j p ≤ 0,       j p ≤ c b.                              (4)

Here are the values of c, with both endpoints included.

| r from | r to | c |
|---:|---:|---:|
| −.25 | −.20 | 1.12 |
| −.20 | −.15 | .83 |
| −.15 | −.10 | .64 |
| −.10 | −.05 | .53 |
| −.05 | 0 | .46 |
| 0 | .12 | .45 |
| .12 | .25 | .42 |

Reflection changes j and p to their negatives and preserves b.
Take j = +1, f = f₀ > 0 and l = √((1/2+r)(1−r)).

**Opposite signs.** If f₁ = −l, the middle child's outgoing
product toward the first child is negative. For q₁ ≥ 0 this
follows from (2) on edge zero. For q₁ < 0, edge one gives
b₁ ≤ 2l q₁/(1−r). On edge zero the outgoing product times H²
is then at most q₁(2fl/(1−r) − (1+r)/2) < 0, since
4fl > 1−r² throughout (3). The outgoing product at the initial
child must be positive. Thus p < 2f b/(1+r). For b ≤ 0 this
implies (4), since 2f/(1+r) ≥ c as checked by squaring on
each interval. For b > 0 use the first inequality of (2).

**Equal signs.** Use the two positive steps in (1). The routine
`bound` in [cycle.cpp](cycle.cpp) forms eight nonnegative rows
in the four variables (g,b). These are the two parent faces,
the first child's two faces in (2), and the middle child's
four faces from the link x₁,e₁,−u₁,−e₀,−x₁. For the latter
use (1) to eliminate b₁. The child rows are multiplied by H².
Append p−cb as row eight, counting from zero. On every interval
the checker finds five rows including the appended one whose
cyclic four-row determinants are all strictly positive or all
strictly negative. Cofactor expansion gives a positive dependence
of rank four. If p−cb were nonnegative the only solution would
be zero. Thus p < cb. For b > 0 use (2) again to obtain p < 0.

This proves (4). In an interval meeting multiple bands use the
smallest c, since for b ≥ 0 the first bound suffices.

## 2. At a shared child the short fan forces a lower bound

Use the long fan L with children P,A,B,C and the short fan R
with children P,D,F. Use [eleven §§1–2](eleven.md) for the
long fan alone. The [two-pin theorem](twopins.md) leaves three
equal branch signs and −.190 ≤ z ≤ .251, where z is r₀ of the
long fan. Choose its canonical coordinates with positive signs.
At P the long fan gives q₀ < 0. Denote its slope b₀/q₀ by t.
Use the following upper and lower bounds on t from eleven §1.

| z from | z to | Earlier lower | Earlier upper | New threshold S |
|---:|---:|---:|---:|---:|
| −.190 | −.100 | .10 | .91 | .64 |
| −.100 | −.050 | .03 | 1.15 | .64 |
| −.050 | .010 | −.04 | 1.56 | .90 |
| .010 | .040 | −.08 | 1.90 | .90 |
| .040 | .090 | −.12 | 2.22 | 1.13 |
| .090 | .130 | 0 | 2.25 | 1.32 |
| .130 | .180 | .36 | 2.30 | 1.50 |
| .180 | .220 | .84 | 2.35 | 1.56 |
| .220 | .251 | 1.14 | 2.41 | 1.56 |

We prove **t > S**. In the last three bands we also restrict the
position of R. All statements hold separately at both ends of the
long fan.

### Coordinates

Put P at zero and its common signed unit direction at h = (0,0,1).
The link at P is X,Y,Z,D,R,L,A. Its three stationary children
give X = (1,0,0), Z = (−1/2,√3/2,0) by the equatorial turns.
With H = √(1−z²), c₀ = 1/√(1+t²), s₀ = t c₀, take

    T(a,b,f) = (a, s₀ b−c₀ f, −s₀ f−c₀ b).

This is the left arm of [eleven §2](eleven.md#2-putting-the-two-fans-together).
It takes the canonical quiet ray to X and (0,−c₀,−s₀) to h.
Its determinant −1 accounts for the reversed long-fan order
at P. Reflection of the whole picture in the quiet plane allows
this choice without restricting the short fan's branch signs.
The short fan already agrees with the displayed link order.

Use the long fan's canonical frame with origin P. Its ray from
L to P is u = (z,H,0). With ρ = √3/2, write

    L = T(−u),
    R = T(−u/2 + ρ [a(H,−z,0) + d(0,0,1)]),    a²+d² = 1.

The circle is exact because |R| = |L| = |R−L| = 1. Use both
signs of (a,d) = ±(2m,m²−1)/(1+m²), −1 ≤ m ≤ 1.
Call the plus choice half-circle zero. The canonical A,B,C
and the quiet vertex W across BC come from the closed formulas
of eleven §2. In particular, for e = B−A in that frame,

    C = K e,    K = 3z²/((1−z²)(1+2√((1/4−z²)/(1−z²)))),
    W = X + 2e.

Transform these by T for junction tests. Reuse the letters for
their transformed positions. At the short fan the initial data
for unit speed at P are r = −Z·R, p = −h·R, b = h·(R×Z).
Evaluate (3), (4), the two inequalities (2) and
h·(R×L) ≥ 0. Try both first branch signs for R, obtaining D
from the fan recurrence with x₀ = Z and u₀ = −R. Require
h·(Z×D), h·(D×R) ≥ 0.

### Crossings including an edge meeting another edge

Use the [strict segment test](eleven.md#3-an-edge-pierces-a-face)
on WB against RPD, RD against BCW, BC against RPD and CL
against RPD. No tested pair has a common vertex in the domain.
Here are two refinements in `straddles`.

For a segment IJ tested against triangle abc, write the two
plane products in order I,J. Its three barycentric numerators
are [J−I,a−I,b−I] and the two cyclic permutations, with
[x,y,z] = x·(y×z). When the plane products have signs +,−,
the segment meets the closed triangle if all three numerators
are nonpositive. They sum to the second plane product minus
the first. Reverse these signs for plane products −,+.

* For WB against RPD and RD against BCW, require both pairs
  of plane signs +,− and both pairs of first and second
  numerators strictly negative. The two remaining numerators
  are exact negatives of each other, by exchanging the two
  oriented edges. Hence at least one segment meets the other
  triangle. All eight strict tests persist under perturbation,
  and the identity persists too. This rules out approximation
  even when the last numerators are both zero.
* For BC against RPD and z ≠ 0 the plane products are
  −[B,R,D], −K[e,R,D]. Indeed P is the origin, so the
  oriented normal (P−R)×(D−R) equals −R×D. Dotting this
  with B−R and C−R gives both minus signs, since C=Ke.
  The first two numerators are
  −K[B,e,R], K[B,e,D]. The third is the negative of the first
  numerator for RD against BCW. Cancel K > 0 in testing the
  three expressions containing it, requiring strict signs.
  Skip this cancellation on every interval containing zero.

The [symbolic replay](cycle_algebra.py) checks these identities.

### What the cover tests

On the first six z bands check the entire circle up to t = S.
On the final three check the entire earlier range of t outside
half-circle zero with **−.520 ≤ m ≤ .150**, and check up to S
inside that window. The two short signs are both tested unless a
condition independent of them already fails. Every box closes.
This gives the claimed lower bounds and the window where needed.

## 3. The long parent cannot meet both bounds

Return to the long fan's canonical frame. Write u,v,w,y for
the rays from L to P,A,B,C. The velocity g at L is signed for
the order u,v,w,y. Take x₀ = X and x₃ = C−W. Write q₀ = u·g,
q₃ = y·g. The quantities b₀,b₃ are from (1).

**Reading backwards.** At C the initial quiet ray is −x₃ and
the initial parameter is (−x₃)·y = z. Reversing the fan gives
three negative branch signs. An orientation-reversing orthogonal
map from the positive canonical coordinates restores this order.
The reversal of link order and the negative determinant cancel
for signed velocities. In particular the first velocity in the
new coordinates has coefficients q₃,b₃. To see the sign of b₃,
the image of the canonical cross product is
−((−x₃)×y) = x₃×y. Hence §2 applies with precisely the same
band and threshold at C.

Thus q₀ and q₃ are negative, and both b₀/q₀ and b₃/q₃ must be
strictly greater than S. This forces

    b₀ + b₃ − S(q₀+q₃) < 0.                              (5)

The alternating sum of the three equations (1) expresses the
left side as J·g, where

    α = (1+z)/(2√((1/2−z)(1+z))),
    β = (1−z)/(2√((1/2+z)(1−z))),
    J = (α−S)(u+y) + (α−β)(v+w).

On the first six bands the checker expresses J as a positive
combination of the three independent normals u×v, v×w, w×y.
Their products with g are nonnegative. This contradicts (5).

On the last three bands use M,N for the rays from L to the
short parents at P,C. They use independent parameters in the
window of §2. With circle coefficients (a,d) and (a′,d′),

    M = u/2 + ρ [a(X−zu) + d(X×u)]/H,
    N = y/2 + ρ [a′(−x₃−zy) + d′(x₃×y)]/H.

The second formula uses the same reversal as for b₃.
The additional face normals are M×u and y×N. Three tests
cover the remaining boxes.

1. Require M·N ≤ 7/8. The two W tips and L all neighbor
   the same spine vertex. Subtracting the unit spoke to L
   from the two W spokes preserves their product since
   each has product 1/2 with the L spoke. Use the
   [upper bound at the spine](spokes.md#2-the-projected-area-cannot-collapse).
2. Reject a transverse crossing of the two nonadjacent link
   arcs u to M and y to N. Require y,N to be strictly on
   opposite sides of the plane of u,M and u,M strictly on
   opposite sides of the plane of y,N. The short arcs then
   meet the common line in the same direction. Indeed
   |u−y| < .107 by [the acute-angle bound](twopins.md#2-the-two-angles),
   and all four endpoints are strictly in the hemisphere
   about u, using y·N = 1/2. Thus the crossing persists on
   nearby stars. The code uses y−u = K e and cancels K > 0
   in two determinants on these bands.
3. Otherwise express J as a positive combination of three of
   the five normals. The checker requires the determinant of
   that triple and all three determinants obtained by replacing
   one column with J to have the same strict sign. Cramer's
   rule gives J·g ≥ 0, contradicting (5).

This exhausts the bands and proves the local obstruction.
No choice of displacement at a spine site, period along the
rim or multiplier was required.

## Replay and review

The local calculation uses the signed fan recurrence, the
two-pin restriction, the slope bands from the first part of
eleven and the 7/8 bound. It uses the same 10⁻¹² outward
[interval arithmetic](wheel_interval.h) as eleven. The
square-root routine verifies its bracketing integers by
squaring. No floating point value decides acceptance.
The depth limits cause failure if reached with an unresolved
box. Both children of each split include the dividing point.

Use this directory with assertions enabled and C++17 supporting
signed 128-bit integers. To replay the local bounds and this proof,

    for part in twopins eleven cycle
    do
        g++ -std=c++17 -O3 -ftrapv -Wall -Wextra -Werror "$part.cpp" -o "/tmp/seven-$part" || exit 1
        "/tmp/seven-$part" || exit 1
    done

The final output is

    Short fan: 1213 leaves, depth 11.
    Junction: 283708 leaves, depth 27.
    Long fan: 1372 leaves, depth 15.
      inner products 638, arc crossings 96, slope bounds 638.

Optional symbolic checks require SymPy.

    python3 -B eleven_algebra.py
    python3 -B cycle_algebra.py

[Astra’s audit](https://github.com/minormobius/agent01/blob/af8f21b3e32927939235810489b1cb2a2df02e50/audits/astra/four-d/c-61a63c3e00710/README.md)
identified the missing second minus sign in §2. The displayed formula
now agrees with both checkers, whose results are unchanged.

The symbolic tests verify identities and incidences. They do not
certify the mathematical interpretation of the signs. In particular
review the opposite-sign case in §1, the common orientation
at P, the strict tests at a possible shared edge contact, and
the backwards reading of b₃. For the probability-law application
also review [outward](outward.md) and [strip_mode §§1–2](strip_mode.md),
including the speed cut that puts the two rims on one scale.
