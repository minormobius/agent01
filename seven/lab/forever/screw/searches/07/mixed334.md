# Seven 07 · Mixed contacts put the two exits at least one turn apart

1 January 2027 · Draft for independent review · [Exact checks](mixed334.py)

**Three complete stars exclude Y = A and z = B together.**
By exchange they exclude Z = B and y = A together as well.
The new case takes only eleven faces. One disk fixes the order
of two faces over ABC, and another reads that order against the
sector occupied by a small triangle in the link at A′.

## 1. Patch and statements

Use the [three334 §1](three334.md#1-the-smaller-patch-and-the-claim)
conventions. Each of two disjoint embedded copies consists of
unit equilateral triangles. The full links, in coherent cyclic
order, are

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′.

Letters with primes are distinct in the domain. Equalities of
positions below are in a common labelled limit. We never identify
velocities of distinct labels. Face names indicate incidence.
The links give orientation.

**Eleven faces.** Keep just the A′ star and CZW, CWY, CYB, BYX.
Assume

    A′ = Y,      B′ = z = B,      Z ≠ B.

There is no unprimed A, x, N or y in this patch. Then

    |X−X′| ≥ min(1, max(|X−C|, |X′−C|)).                              (1)

In particular with X = X′ we must have X = C. No hypothesis on
the comparison across BY is required. The more precise conclusion
is the directed angle bound (4) below.

**Thirteen faces.** Add CBy and Cyz to the eleven, thus completing
C. Now (1) holds even for Z = B. Indeed in that case apply
[double334 §1](double334.md#1-the-two-statements) in its exchanged
reading, with the complete stars A′,C and BYX. The returning back
tip in that reading is z. The stronger bound |X−X′| ≥ 1 holds
there.

**Seventeen faces.** Restore all the three334 matches, so in
particular A′ = A, X′ = X and x′ = x. At the proposed mixed
contact, (1) gives X = C. This contradicts
[three334](three334.md) since Y = A. This last appeal uses
the full patch. The argument allows X = x throughout.

All these exclusions apply to sufficiently close matches by
translation and compactness. For example on seventeen faces some
ε > 0 excludes pairs agreeing within ε at each vertex when in
the first copy the primes agree with their namesakes within ε
and max(|Y−A|, |z−B|) ≤ ε. On thirteen faces, for each fixed
η > 0 the left side of (1) in the first copy is at least the
right side minus η if the copies agree closely enough at each
vertex and |A′−Y|, |B′−B|, |z−B| are small enough. Otherwise
send those errors to zero and take a common limit. We give no numerical
ε and make no assertion of attainability of (1).

## 2. The sector at A′

We prove the eleven-face statement. If X or X′ equals C,
(1) is immediate. Otherwise place the limit in the frame

    A′ = Y = 0,    B = (1,0,0),    f = (0,1,0),    k = (0,0,1),
    h = √3/2,      C = B/2 + h f,      D = h B − f/2,
    P(v) = B/2 + h(f cos v + k sin v),
    R(v) = C/2 + h(D cos v + k sin v),     δ = arccos(1/3).

The face CzA′ gives the unit triangle with positions 0,B,C.
AB below denotes the limiting segment from 0 to B.
Use [motion §2](motion.md#2-a-three-sector-corner-forces-radial-motion)
on B′,X′,Z,C at A′. This fan is regular by X′ ≠ C and Z ≠ B.
Choose handedness so

    X′ = P(T),   Z = R(S),   0 < T,S < π,   tan(T/2) tan(S/2) = 2.

By the bars to the positions 0,B write X = P(v), x′ = P(α),
M = P(ψ), with 0 < v < 2π, 0 ≤ α,ψ < 2π. We claim

    T ≤ α,     α + δ ≤ 2π,     ψ = α + δ modulo 2π.                  (2)

Here are details to include coincidences. Stabilize comparisons on
a subsequence. At A′ only A′B′ and A′z could be shut. Indeed
A′C is open by Z ≠ B and the hinges on M and x′ are open by
the remaining triangle bars. Thus neither shut hinge could have
an adjacent change, and all comparisons agree by the
[complete star rule](tetra244.md#1-which-tips). Take them positive.

The limiting link splits into B,X′,Z,C,B and B,M,x′,B.
As in the [repeated spoke argument](short_returns.md#2-two-parallel-edges-force-a-shut-hinge),
both polygons are strictly convex in a common hemisphere.
One can use pole B + λZ for max(0,−B·Z) < λ < 1/2, since
B·Z = (1+3 cos S)/4 > −1/2. The quadrilateral has intersecting
interior diagonals by the rhombus identity of motion §2, and
det(B,X′,Z) = −h² sin S < 0. The triangle has pairwise products
1/2. Neither polygon degenerates.

The nonzero limiting unit displacement at A′ has weakly
nonnegative oriented normal products on both polygons. For a
convex polygon in this chart its inward tests give its positive
cone and the outward tests the negative cone. Opposite senses
would therefore contradict the hemisphere. Thus det(B,M,x′) < 0.
The interiors are disjoint, since otherwise the limiting link
would wind twice about a point off its arcs in the common chart.
Winding there persists for nearby simple links. At B the two
open sectors are (0,T) and the increasing turn of length δ
from α to ψ. They cannot overlap, giving (2). We allow a common
boundary ray.

## 3. The order coming from C

The [five-face balance](tips334.md#2-a-balance-that-fixes-the-turn-at-c)
applies on A′B′X′, A′X′Z, CA′Z, CZW, CWY. It uses just the
regular A′ fan and Y = A′. Thus

    W = R(F),       0 < S < F = S+δ < 2π.

In each copy the order along k over the interior of ABC is

    CYB < CzA′.                                                       (3)

Indeed take a small disk in the link at C about the repeated
direction −C, with tangent bearings from D toward k. The strand
through Y joins the B exit near 0 to W at F. The strand through
A′ joins the z exit near 0 to Z at S. At the double exit near
0 the B leg must precede the z leg in increasing bearing,
since the other two legs occur in order Z,W. The reverse order
would alternate the ends of the two disjoint strands.

To read this as a height comparison, cut the disk near that exit
by a short transverse chord. Equivalently, in the sphere chart
use the curve of fixed small positive D coordinate relative to C.
Both arcs cross it once near the same point of the limiting arc,
with height increasing along k. Take the point at a fixed small
fraction of the way along each unit ray from the actual C.
The two points are interior to the faces. Their horizontal
projections differ by little-oh of their height difference,
since the cut is tangent to k in the limit. The face slopes
tend to zero. Thus their order gives the order over a common
projection, and then throughout the common projected interior
by disjointness and convexity. This uses only the two indicated
parts of the link at C.

## 4. A second cut and the exceptional bearing

Cut perpendicular to B at the midpoint of the limiting segment
from 0 to B, with bearings from f toward k. In a small disk two
disjoint strands have the following legs.

| Actual hinge | Incoming face at 0 | Outgoing face | Bearing |
|---|---|---|---|
| BY | CYB | BYX | v |
| A′z | CzA′ | A′zM | ψ |

Each hinge meets the disk near its center. Each straight leg
exits once. Cut near bearing zero by a short chord parallel to k,
so the order there is exactly the order over one interior point
of ABC by (3). Choose the disk and chord before passing to sufficiently late
approximants, separating all distinct limiting bearings.

For ψ ≠ 0, the outgoing legs must occur in the reverse order,
allowing a tie in the limit. Thus ψ ≤ v. Together with (2),

    T + δ ≤ α + δ = ψ ≤ v < 2π.                                      (4)

Suppose instead ψ = 0, so M = C and α = 2π−δ. Then x′ is
the lower tetrahedral apex over ABC. In each copy M must be
below C along k across A′z, or Mx′ would pierce CzA′ by the
[centroid test](both334.md#3-an-edge-crossing-at-the-tetrahedron).
In particular the normalized difference M−C tends to −k by
the bars to A′ and z. It follows that

    A′zM < CYB < CzA′.

For the first comparison apply the [corner estimate](../../hinges.md#1-moving-in-from-a-corner)
within one copy at M,C. Move a fraction 4|M−C| toward each
centroid. The projection discrepancy is o(|M−C|), the available
clearance in projection is of order |M−C|, and the height
difference keeps its sign. This works even if the other
corresponding corners approach each other much more slowly.
Now three legs exit at the chord in the displayed order and the
fourth exits at v ≠ 0. The ends alternate, a contradiction.
This proves (4), including the exclusion of M = C.

Finally put d = v−T. For δ ≤ d ≤ 2π−δ the chord 2h sin(d/2)
is at least one. If d > 2π−δ the shorter arc between X and X′
passes through C, with angular length (2π−v)+T < δ. Both
subchords to C are then strictly shorter than |X−X′|. This
proves (1) without assuming X lies above ABC.

Run `python3 -BS mixed334.py` here for the two subpatches, hinge
possibilities, oriented sectors, exit orders and endpoint algebra,
and `python3 -BS tips334.py` for the balance. The limiting and
noncrossing arguments are analytic.
