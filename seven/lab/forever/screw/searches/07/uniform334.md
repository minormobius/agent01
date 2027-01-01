# Seven 07 · A uniform exclusion for 334 even at shut hinges

1 January 2027 · Draft for independent review · [Exact checks](uniform334.py)

**The clearance hypothesis in [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns)
can be deleted for 334.** There exists ε > 0 such that two disjoint
embedded unit copies P,Q of the four lifted stars cannot satisfy
both of these tests.

* All occurrences in P of each prescribed label agree within ε.
* At every marked vertex the two copies agree within ε.

Together with [uniform244](uniform244.md) this gives one tolerance
for both patterns. In particular there are **O(1) actual marked
returns per spatial unit ball** at this fixed tolerance, even with
arbitrarily small openings. The bound is qualitative. It does not
say either pattern occurs.

## 1. What remains of the four stars

Otherwise take both errors to zero, translate and pass to a common
labelled limit. Use [flat334](flat334.md), including its earlier
reductions. Exchange A,B and reverse the link orders if necessary.
The only remaining case has

    X = C,    Y = A,    Z ≠ B.

The links in order are

    A     B X Z C z M x
    B     C Y X A x N y
    C     A Z W Y B y z.

Write A′, B for the two actual complete neighbors of the central C.
At A′ write B′, X′, x′ for its occurrences on the edge toward B.
At B write A, X, x for the occurrences on its edge toward A.
The edges A′B′ and AB are distinct in the domain. **One** has both
ends complete. It is AB before exchange and A′B′ after exchange.
The last argument of §7 uses that edge. When a face name only lists
incidences, the links above specify its orientation. All comparisons
across copies use the actual lift in question.

Use the [sign and bar rules](tetra244.md#1-which-tips). Stabilize
the face comparisons on a subsequence and take positive comparison
on CA′Z. At a vertex on positive faces, the limiting unit direction
of displacement between copies has nonnegative products with their
oriented normals. On sets of vertices we can also divide by the
largest displacement, keeping the weak tests and all linearized bars
within the set. We use the rule that a change of comparison at a
complete star needs an adjacent change.

Put C = 0, A = a, B = b, h = √3/2 and k = (a × b)/h. All positions
in formulas below are limiting positions unless a difference of
approaching tips is specified. Put

    P(t) = a/2 + (b−a/2) cos t + h k sin t,
    Z = p = P(S),    z = P(β),    δ = arccos(1/3),    m = (a × p)/h.

Take angles in [0,2π). We have π/2 ≤ S ≤ 3π/2. Indeed, across
A′Z both C and X′ have an edge toward the b position. If 0 < cos S < 1
the projection of b on the plane of a,p has two positive coefficients
(1−cos S)/2, cos S and b has nonzero normal component. One of
those edges pierces the opposite face, as in [angle334 §1](angle334.md#1-a-projection-using-a-whole-face).
The case cos S = 1 would give Z = B.

At C the first three sectors close up to the spherical triangle
a,p,W,a. Indeed W is a unit neighbor of C,Z,Y. Choose handedness
so that

    W = P(F),     F = S + δ < 2π.

This places W on the positive m side. The first four face signs at
C agree since CZ,CW,CY are open. In particular W ≠ b since
b·p = (1+3 cos S)/4 ≤ 1/4. The triangle's three normals are a
positive multiple of the dual basis in cyclic order. Thus the
nonzero direction at C lies in the nonnegative cone on a,p,W.

## 2. Pinning the exit at z

We claim **z = W or z = b**. First, in each copy the normalized
difference C−X′ tends to +m. The two unit bars to A′,Z give the
normal line, and CW goes to the tetrahedral apex over C,A′,Z.
If C were lower toward W, its edge CW would pierce X′A′Z by
the [centroid test](both334.md#3-an-edge-crossing-at-the-tetrahedron).

If z = p the three faces X′A′Z, CA′Z, CA′z are strictly monotone
in height along m over a common interior disk by the
[crossing test](../../paths.md#three-consecutive-faces). The first
is lower than the second. Hence z is higher than Z along m, and
the actual edge ZW pierces CA′z by the same centroid test.
Here and below, order across a shut hinge transfers between an
interior disk and the two opposite tips. The affine height
difference vanishes on the projected hinge, and the tips project
on the same side of it as the disk. The normalized difference
of the tips tends to a unit normal by the bars.

Suppose now β differs from 0 and S. In the spherical link at A′,
use a small disk about the common direction toward C and X′.
Its exit bearings toward B′,Z,z are 0,S,β. At the double exit
toward Z the X′ leg comes before the C leg in increasing angle,
since the increasing tangent is m. One can compare the two short
arcs as graphs across a transverse cut as in
[both334 §1](both334.md#1-two-disks-at-the-first-ab). The starting
difference is transverse to leading order, and their slopes tend
to zero. This works without a bound on the relative tip speeds.
Nonalternation of the two strands now requires β > S.

* If S < β < F, the radial arc from a to z in the C link crosses
  pW transversely. Indeed a strict positive combination of p,W
  has the β bearing for a suitable ratio. After normalization
  its product with a is strictly above 1/2. This intersection
  would persist inside both arcs.
* If F < β, in the C link use a disk about a. The strand through
  Y goes from W to B and the one through A′ from z to Z.
  Their exits alternate in the order b,p,W,z, impossible.

This proves the claim. In these disk arguments we use only the
indicated disjoint strands. Other visits to the disk are allowed.

## 3. The common exit z = W

First suppose y ≠ a. The link at C splits into the triangle
a,p,W,a and the quadrilateral a,b,y,W,a. The latter is the
regular three-sector fan closed by its rim edge. All hinges at
C are open. The [repeated spoke argument](short_returns.md#2-two-parallel-edges-force-a-shut-hinge)
puts both polygons in a common hemisphere and gives them the
same sense. Indeed in the hemisphere chart both are strictly
convex, and the normal tests put the nonzero C direction in
both cones or both negatives. But both polygons traverse W to a
in the same direction. Their interiors overlap there, giving
winding of magnitude two, impossible in the nearby simple links.

Thus y = a. At C the only shut hinges are CB and Cz, isolated,
so all comparisons are positive. At A′ the change on A′Z would
also be isolated since A′X′ and A′C are open. In particular both
faces of A′Z have positive comparisons.

In the C link disk about a there are three strands, labelled
by Y, y and A′. Their exits in increasing angle are grouped as

    b pair (Y,y),      p single (A′),      W triple (Y,y,A′),

with orders within groups to be determined. In the W triple
the two exits going to z must be adjacent. Indeed in a small
disk about W the two join at z while the third leaves toward p.
An intervening strand would cross their join. The order across
the band between the two disks is preserved up to reversal by
disjointness. The only nonalternating order at a is therefore

    Y, y, A′, A′, y, Y.

In particular y is higher than A′ along m_W = (a × W)/h. This
uses the same transverse cut as §2 on the two legs toward z,
whose starting difference is asymptotically normal by the bars
to C and z.

Read y,z,A′ at C. The first face is higher along its own normal
h m_W. The [directional test](shut.md#3-a-directional-test-at-a-shut-hinge)
gives (a−W/2)·U_C ≤ 0. The three products with a,p,W are
3/4, 1/4, 0. By §1 the direction is W. The opposed normals
on CB make it horizontal. Thus F = π, W = a−b and b·p = 0.

Use the scale of C with U_C = W. By [ends334 §1](ends334.md#1-use-both-ends)
applied to A′Z with tip C, both endpoints are bounded on that
scale. By the CA′ bar and the opposed normals at A′Z,

    U_A′ = a/2 + μ(p−a/2).

The endpoint products with a+p are nonnegative since C is higher
along m. They sum to 2(a+p)·W = 2. Hence

    3(1+μ)/4 = (a+p)·U_A′ ≤ 2,     μ ≤ 5/3.

But the same lemma applied to Cz with tip A′ gives

    0 ≤ (W−2a)·U_A′ = (μ−3)/4.

Indeed the A′ face is higher along its own normal −h m_W.
The two bounds contradict each other.

## 4. The return z = b forces another flat angle

At C the CA′ hinge is open, so both CYB and CzA′ have positive
comparisons. Their normals are opposed, making the direction at
C horizontal. If y ≠ a, the only possible change at C would be
on Cy, isolated. The opposed normals there put the direction
in the plane of b,y as well. If y is nonhorizontal this requires
a direction along b. That is impossible in the signed triangle
cone of §1. Indeed b·a = 1/2, and a unit vector in the positive
cone on a,p,W has product at least 1/2 with a, with equality
only at p or W. Normalize a convex combination and use the
strict norm decrease on nontrivial combinations. Thus we have

    y = a   or   y = b−a.

We use the triangle at A′. All its seven face signs agree with
CA′Z. The only possible shut hinges there are A′Z, A′B′ and
A′z, each isolated. In particular M ≠ B and x ≠ B by unit
edges, and the hinges on M and x′ are open. Write

    i = b−a,   e = −a,   l = M−a,   j = x−a,
    σ = sign det(i,l,j).

In the A′ link the last three sectors read z,M,x′,B′, limiting
to i,l,j,i. Thus the unit direction V at A′ is in σ times the
positive cone on i,l,j. Opposed normals put V in both ABC
and the plane of a,p, by the faces on A′Z and the faces A′B′X′,
A′Cz.

Here is the endpoint test when l or j equals e. It also works
when the two planes coincide. The remaining spoke leads to a
tetrahedral apex over ABC and drops out of V by horizontality.

* For l = e the edge Mx′ forces M higher than C toward x′ across
  A′z. Here σ is the sign of k·x. In the reading C,z,M at A′
  the first face is higher along its normal −h k precisely
  for σ positive.
* For j = e the same edge forces x′ higher than X′ toward M
  across A′B′. Here σ is minus the sign of k·M. In the reading
  x′,B′,X′ the first face is again higher along −h k precisely
  for σ positive.

The centroid test gives both orders in each copy. The directional
test yields σ(e−i/2)·V ≤ 0. Since e−i/2 kills i and has product
3/4 with e, this forces

    V = σ i    when M = C or x = C.                                   (1)

If sin S ≠ 0, the two planes instead require V along e. Since
i·e = 1/2 the same convex combination argument as at C forces
e = l or j. This contradicts (1). We have reduced to

    S = π,    p = a−b.

## 5. Which copy of the edge lies higher?

From now on choose handedness so that W is **above** ABC, keeping
the convention of positive comparisons on CA′Z. Now m = −k and
the W bearing is π−δ. The C triangle has negative determinant,
so its direction is in the negative cone on a,p,W. Its product
with a is strictly negative. If (1) holds, the CA′ bar therefore
forces σ positive, since a·i = −1/2 and neither end has zero
axial product. Thus in the two exceptional cases

    M = C  implies  k·x > 0,        x = C  implies  k·M < 0.            (2)

We compare heights along k within one embedded patch. We need
two orders, one at each of the actual complete neighbors of C.

**At A′.** By the centroid test at A′Z, X′ is below C. This remains
true after the change of handedness because CW points toward W.

**At B.** First CYB is above CA′z. In the C link disk about a,
the two exits toward b belong to A′ and Y, followed by the exits
toward W and p belonging to Y and A′ respectively. Thus the
A′ exit comes first in the b pair. Height along k increases
through bearing zero. The two arcs toward b retain their
order along the common limiting arc. This gives the asserted
face order, for instance by reading at a transverse cut inside
that arc and then over a common interior disk. But B and z are
actual opposite tips across Cy, with y = a or b−a. Their
normalized difference tends to ±k. Hence it tends to **+k**.

Here we used the [corner estimate](../../hinges.md#1-moving-in-from-a-corner)
on two faces within one copy. Whenever both approach the same
triangle and two corresponding corners have normalized difference
tending to a face normal, that difference determines the order.
Move a fraction four times the corner separation toward the
centroid in each triangle. Projection errors from changing shape
are little-oh of the separation. The common projected interiors
overlap there and the height difference retains its sign, which
then holds throughout their common interior.

Apply this again to **BAX and CA′z**, using the same B,z corners.
It gives BAX above CA′z. Using their X,C corners, which are actual
opposite tips across BY, now gives X above C. In particular BAX
and A′B′X′ have opposite orders relative to CA′z, the latter by
the X′,C corners. These comparisons do not assume a common rate
of approach of different tips.

## 6. Two transverse disks force opposite orders

First suppose M ≠ C and x ≠ C. Put f = −(a+b)/(2h). Measure angles
from f toward k in the plane perpendicular to i. Write

    e = i/2 + h f,
    l = i/2 + h(f cos θ + k sin θ),
    j = i/2 + h(f cos α + k sin α),     0 < θ,α < 2π.

The two angles are distinct by the edge Mx′.

In the A′ link cut a small disk about i. One strand goes from
X′ through B′ toward x′. The other goes from C through z toward M.
Near bearing zero X′ comes first because X′ is below C by §5.
As in [flat334 §3](flat334.md#3-orienting-the-little-triangle-at-b),
read this order along the common arc by disjointness, starting
near e where X′−C is asymptotically transverse. Thus the cyclic
list starts with the x strand then the M strand. Nonalternation
requires

    θ < α.                                                            (3)

Now cut a small disk in the plane perpendicular to i at the
**midpoint of the limiting AB**. One strand comes from the
CA′z face and leaves through A′zM. The other comes from BAX
and leaves through BAx. Each pair of triangles meets the plane
along two segments joining on its actual edge near the center
of the disk. Choose the radius small first. The four legs then
exit once each near the bearings of C,M,C,x. These bearings
are exactly the ones just used, since both M and x are unit
neighbors of a,b in the limit.

The two exits toward C come in the order **M strand, x strand**
by the face order in §5. More explicitly one can cut off the
disk near bearing zero with a short chord parallel to k.
At this fixed transverse cut the two points project to the same
interior point of the limiting triangle, so the comparison holds
even if the two actual edges separate at different rates.
Nonalternation now gives α < θ, contradicting (3).

## 7. The coincident bearings

If M = C, (2) and the centroid test give M higher than C along
k across A′z. Compare A′zM with CYB. Their M,C corners put the
first face above the second. Their z,B corners put it below by
§5. This is impossible.

If x = C then y ≠ a. Otherwise at B the link segment y,C,Y,X,A,x
gives four consecutive shut folds, [impossible on a complete star](../../triples.md#1-three-local-facts).
Thus y = b−a. At B the four faces through C,Y,X,A,x are strictly
monotone over a common interior disk. Since X is higher than C,
the heights increase in this order. In particular x is higher
than X. The normalized x−C also tends to +k, being the sum
before normalization of x−X and X−C with that same limiting
direction.

The tip N is a tetrahedral apex over C,B,y by its bars to
x,B,y. Thus k·N > 0. Indeed if N were below, the edge xN
would pierce CBy by rescaling at C in units |x−C|. This is
the centroid calculation of §2, which needs only the normal
direction of that difference.

Finally use the AB edge with **both** stars complete. At its
A end the edge from the back x tip toward M forces x below X
across that edge since k·M < 0 by (2). At its B end the same
monotone four faces now put x below the local C with normalized
difference tending to −k. Thus xN pierces the local CBy, since
the N label is above. This works even if the C here is an
outer occurrence. Only the signs of the limiting apex heights
were transferred. This finishes the last case.

## 8. Consequence for actual returns

Compactness now gives ε > 0 as claimed. Take the smaller tolerance
for 244 and 334, capped at one. For each of the finitely many
markings, count flags in an embedded sheet with root in a given
spatial unit ball whose repeated labels agree within ε. There
are at most 20 vertices on the four stars, all within five of
the ball center. Use fixed boxes in their coordinates, of
diameter at most ε per vertex. Two such patches in a box cannot
be disjoint. By injectivity each patch there meets the first in
the domain, hence its root is within eight intrinsic steps of
the first root. Bounded degree gives the uniform count as in
[lift §5](lift.md#5-a-power-law-and-a-count-in-the-actual-sheet).
This uses no order hypothesis on the full sheet. The same count
is O(r³) for roots in a spatial ball of radius r ≥ 1.

Run `python3 -BS uniform334.py` here for the two lift incidence lists,
the exit permutations,
the numerical contradiction in §3 and the exact triangle signs
and centroid identities. The disk, scale and incidence arguments
require geometric review. The earlier reductions and replays are
listed in [NEXT.md](NEXT.md).
