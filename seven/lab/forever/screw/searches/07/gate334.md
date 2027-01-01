# Seven 07 · Opposite bearing requirements at a single 334 contact

1 January 2027 · Draft for independent review · [Exact checks](gate334.py)

**A single Y = A contact with regular back is impossible on fifteen
faces.** On thirteen faces the back tip x′ must have bearing strictly
between 0 and T. Adding two faces at B forces the matched tip x
outside this interval. We can omit the two faces through N.

The new argument uses a small sphere about A′. A path on that
sphere must go from inside a quadrilateral to outside it. Two
short gaps in the quadrilateral might let the path pass through.
We rule out both passages by the order of the other arcs there.

## 1. The patches and the angles

Use the two disjoint embedded unit copies of
[three334 §1](three334.md#1-the-smaller-patch-and-the-claim),
passing after translation to a common labelled limit. Primes
are distinct vertices of the domain. Keep the complete stars

    A′    B′ X′ Z  C  z  M  x′
    C     A′ Z  W  Y  B  y  z

in the indicated cyclic orders and the single face BYX.
These are thirteen faces. Assume only the limiting matches

    A′ = Y = 0,   B′ = B,   X′ = X,    X ≠ C,   Z ≠ B,   y ≠ 0,   z ≠ B.

Use the coordinates of [spoke334](spoke334.md), with

    B = (1,0,0),    f = (0,1,0),    k = (0,0,1),    h = √3/2,
    C = B/2 + h f,  D = h B − f/2,  δ = arccos(1/3),
    P(v) = B/2 + h (f cos v + k sin v),
    R(v) = C/2 + h (D cos v + k sin v),
    X = P(T),   x′ = P(γ),   Z = R(S),   W = R(F),   z = R(β).

Take 0 ≤ γ < 2π. From the C star, the two additional front
faces at A′ and BYX we have

    π/2 ≤ T < π,   t = tan(T/2),   tan(S/2) = 2/t,   0 < β ≤ S < π,
    F = S + δ.                                                        (1)

Indeed use [spoke334 §§1–2,4](spoke334.md#4-no-acute-front)
and the sector comparison at the start of its §5. The positive turn
to W uses [tips334 §2](tips334.md#2-a-balance-that-fixes-the-turn-at-c).
No estimate from the complete B star enters (1).

We prove

    0 < γ < T.                                                        (2)

The part excluding γ > T in §§2–4 is a **single-copy** test.
Given the frame and (1), it needs only eleven faces, the seven
at A′ and CZW, CWY, CYB, BYX. It uses no displacements between
copies. Section 5 settles the two endpoints on thirteen faces.
Section 6 gives the fifteen-face exclusion and its consequences.

## 2. Which side of ABX

Suppose T < γ < 2π. Put n = (B × X)/h. In the chosen copy,
over the common projected interior near the limit triangle 0,B,X,
the order along n is

    BYX below A′B′X′.                                                 (3)

Cut a small disk perpendicular to B at B/2. The two disjoint
strands through BY and A′B′ join bearings 0 to T and T to γ
respectively, measured from f toward k. At the double exit near
T, the BY leg must come first in increasing bearing to avoid
alternating ends. More precisely, cut off the double exit by a
short chord perpendicular to that ray, keeping the center and the
other exits. Each leg exits once by convergence to the indicated
straight rays. Along the chord increasing order is along n.
This proves (3) at one common projection, hence throughout the
common projected interior by convexity and disjointness. Here
and below, incidences in a copy refer to the actual triangles
before taking limits.

**In fact T ≤ π−δ.** Suppose otherwise. Then t > √2,
C·X = (1+3 cos T)/4 < 0, and S < π−δ, so F < π.
Let d be a subsequential limit of the unit vector from Y to A′
in this copy. Set the length unit to their distance. Both tips
are unit neighbors of C, so d·C = 0. Also n·d ≥ 0 by (3).
For the latter, project onto the plane normal to n, using Y
as origin. A fixed sufficiently large multiple of B+X in these
units is interior to both projected triangles. Their slopes tend
to zero, so the height difference there tends to n·d.

We also have k·d ≥ 0. In the spherical link at C take a small
disk about the limiting spoke −C. Use tangent coordinates D,k.
The strand through Y has exits at 0 and F, while the leg from
A′ to Z exits strictly between them at S. Thus A′ lies on the
sector side of the Y strand. To see the implication for d even
at very small separations, use central projection from the center
of the unit sphere onto the tangent plane. The legs are straight.
The two rays at Y bound a convex angle tending to F < π.
The arc from A′ to the disk boundary cannot cross either leg,
so the projected difference from Y to A′ belongs to that closed
angle. The derivative of the projection tends to the identity
on the tangent plane. This proves the sign.

In the plane perpendicular to C the two inequalities put d in
the nonnegative span of D and E = X−2(C·X)B. Indeed k·D = n·E = 0,
n·D = (sin T)/2 > 0 and k·E = h sin T > 0. Both generators give
strictly negative determinants against X,Z. Explicitly,

    det(B,X,Z) = −h² sin S,      det(C,X,Z) = −h² sin T,
    det(hD,X,Z)/h² = (sin T)/2 − sin S < 0,
    det(E,X,Z) = −2(C·X) det(B,X,Z) < 0,

where sin S / sin T = 2(1+t²)/(4+t²). Hence

    d = u B + v X − r Z,          u > 0,    r ≥ 0.

The last sign follows from n·d ≥ 0 and n·Z < 0. Fix L > 0
with v+L > 0. The equation

    d + L X + r Z = u B + (v+L) X                                   (4)

forces a crossing. In the actual scaled system take the point
L units from A′ toward X′, and proceed parallel to the edge
from A′ to Z. Intersect the plane of BYX. The three directions
solved against tend to Z,B,X, so all three solved coefficients
converge to those of (4). If r > 0 the intersection is interior
to both faces. If r = 0, the starting point itself projects
strictly inside BYX for late indices. It lies on A′X′, strictly
higher along n by (3), continuity and disjointness. Thus the
actual coefficient toward Z is again positive. The coefficients
stay bounded while the scaled edge lengths diverge. This also
contradicts embeddedness, proving the bound on T.

## 3. The two possible passages

We now have

    π/2 ≤ T ≤ π−δ,      π ≤ F ≤ 2 arctan 2 + δ < 3π/2.              (5)

Take the sphere of radius 1/4 centered at the **actual A′**.
Use directions from its center. The star of A′ cuts out a simple
link. On that very sphere the three faces CWY, CYB, BYX cut out
a disjoint simple chain tending to

    W → C → B → X.

Indeed Y tends to A′ and is inside the sphere. Each opposite
edge stays outside, and each ray through the corresponding
triangle sector from Y meets the sphere once, transversely.
The arcs and their end tangents converge. A shared vertex C
of the two patches lies outside the sphere.

Consider the part of the A′ link starting a small fixed fraction
along C to z, continuing through z,M,x′ and ending a small
fixed fraction **before** B′. Call this the back path. We claim
its **limiting** image misses B and C. The following checks
are about short spherical arcs, each full step of length π/3.
Whenever two strands have four distinct alternating exit bearings
at a limiting point, they must cross in nearby copies. Cut a
small fixed disk there before passing to late indices, as in §2.

**At B.** The initial Cz and terminal x′B′ portions cannot hit
B in the limit by their lengths and z ≠ B. Since x′ is at
distance π/3 from B, the step M to x′ can hit B only at M.
This leaves M = B or a passage through B inside zM.

The chain through B exits at 0,T in f,k. The bearing b toward z
is strictly between 0 and π/2 by its transverse components

    h ((1−cos β)/2, sin β).

In particular 0 < b < T. If M = B, the other exit of the back
path is γ > T. In an interior passage it is b+π > T. Either
gives alternating ends, impossible.

**At C.** Similarly the trimmed Cz and x′B′ miss C, since
x′ ≠ C. The step zM can meet C only at M. For M = C the edge
to x′ requires

    C·x′ = (1+3 cos γ)/4 = 1/2,      γ = 2π−δ,

using γ > T. In the D,k coordinates at C the chain exits at
0,F. The back path exits at β and 2π−δ. Indeed the transverse
components of x′ are h ((1−cos γ)/2, sin γ) and at this γ
they point at 2π−δ. Since 0 < β ≤ S < F < 3π/2 < 2π−δ,
these ends alternate.

For an interior passage through C on Mx′ we have C·x′ > 1/2,
so 2π−δ < γ < 2π. The bearing j toward x′ lies strictly between
3π/2 and 2π. The opposite exit j−π lies between π/2 and π.
Again they alternate with 0,F by (5). This proves the claim
without imposing an upper bound on γ−T.

## 4. Closing the quadrilateral

In the limit the four arcs

    B → X → Z → C → B

form a strictly convex spherical quadrilateral in a hemisphere.
For example the pole B+λZ works for max(0,−B·Z) < λ < 1/2
since B·Z = (1+3 cos S)/4 > −1/2. Central projection gives
intersecting internal diagonals by the
[front rhombus identity](motion.md#2-a-three-sector-corner-forces-radial-motion).
The two diagonals are distinct since det(B,X,Z) ≠ 0. At C the
interior sector in D,k is (0,S), and at B in f,k it is (0,T).

Make an actual closed curve on the sphere in §3. Follow the
A′ link from B′ through X′,Z to C. Connect to the near-C end
of the CYB arc by a short spherical segment. Follow this arc
to its near-B end and connect back to B′ by another short
segment. The two connectors shrink to C and B respectively.
By §3 they miss the back path for all sufficiently late indices,
by compactness. The rest of the curve misses it by embeddedness.

This curve converges to the quadrilateral. It need not be simple.
Use winding in a plane chart omitting a point exterior to the
quadrilateral and off the limiting back path. Such a point
exists since the path is a finite union of arcs. The final point
of the back path has winding zero for late indices, because its
limit is outside in the sector at B with γ > T. For β < S
the starting point has winding of absolute value one, since
its limit is inside the sector at C. Here the two trimming
fractions are chosen sufficiently small and then held fixed.
Both assertions use stability of winding off the limiting curve.

**If β = S**, the start tends to the side CZ itself. The edge
ZW goes to the regular apex W since Y tends to A′. It forces
Z higher than z toward W across A′C in this copy by the
[centroid crossing](spoke334.md#2-order-on-a-shared-edge).
In particular the normalized Z−z tends to the unit normal
along Z × C. Indeed (Z × C)·W = h² sin δ > 0.
Thus the actual starting point on Cz is on the **inside**
of the nearby CZ arc. To see the sign, take the actual unit
spokes at A′ to Z and C in that cross product. The product
with the spoke to z is strictly negative by the tip order,
as is the product with the starting point, a normalized positive
combination of the C and z spokes. This is the side containing B
in the limit since (Z × C)·B = −h² sin S. A small disk around
the limiting start meets only the one side of the closed curve.
Within that disk move on the inside to a fixed interior test
point without crossing the arc. This again gives absolute winding
one at the start.

In every case winding changes along a disjoint path, a contradiction.
This excludes γ > T.

## 5. The endpoints on thirteen faces

For γ = T we have x′ = X, excluded by [equal334](equal334.md)
on precisely these thirteen faces.

For γ = 0 we have x′ = C. Read the A′ link cyclically as

    C  z  M  C  B  X  Z.

The [repeated spoke lemma with shut joins](spoke334.md#1-a-seven-star-lemma)
applies since X ≠ C and Z ≠ B. The triangle C,z,M and
quadrilateral C,B,X,Z have disjoint interiors and the same
sense. Since 0 < β ≤ S we must have β = S, or the edge Cz
would go into the interior of the quadrilateral. Moreover

    sign det(C,z,M) = sign det(C,B,X) = −1.

Thus M = R(S+δ) = W, because in D,k the positive turn from z
has negative determinant about C. Now **both** opposing tips
across A′C, namely Z and z, have edges to the same limiting
regular apex, via ZW and zM. Whichever is lower toward it sends
its edge through the opposite face, again by the centroid test.
This proves (2).

## 6. Matching the two tips

Add BXA and BAx. Require A = A′ and let x = P(α) in the limit.
If 0 < α < T, the ten-face argument of
[spoke334 §3](spoke334.md#3-excluding-earlier-bearings)
gives a contradiction. Thus **even before matching x and x′**,
γ is in the open interval (0,T) and α is outside it.
In particular

    |x−x′| ≥ √3 sin(min(γ,T−γ)/2) > 0.                               (6)

This follows from the shorter circular distance to the complement
of (0,T). We make no claim of sharpness. Requiring x = x′ gives
the fifteen-face exclusion.

On the full seventeen faces with all the three334 matches,
combine this with [middle334](middle334.md), [double334](double334.md),
[tips334](tips334.md) and [mixed334](mixed334.md). They exclude
respectively X = C, the joint front contact, both BC tips
returning, and the mixed contact. Exchanging the two ends and
reversing cyclic orders covers the other side. Hence

    X ≠ C,       Y ≠ A,       Z ≠ B.

There is a uniform positive margin on these three distances for
sufficiently close matches. Otherwise send the matching errors
and the minimum distance to zero, translate and pass to a common
limit. No quantitative tolerance or minimum hinge opening enters
the argument. The case of **three regular front fans** on these
seventeen faces remains open.

Run `python3 -BS gate334.py` with the controls in [NEXT.md](NEXT.md).
The checks cover incidence, the signed formulas, both disk orders,
the passage cases and the two apex orders. The limiting arguments
and winding proof are analytic.
