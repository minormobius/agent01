# Seven 07 · Both side tips cannot return in 334

1 January 2027 · Draft for independent review · [Exact checks](both334.py)

Keep the four lifted stars in [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns)
and allow shut folds. Use [regular334 §1](regular334.md#1-the-rim-signs)
for the two copies, the limit and the letters. The front tips of AB,
BC,CA are X,Y,Z. The back tips are x,y,z. Recall the link orders

    A     B X Z C z M x
    B     C Y X A x N y
    C     A Z W Y B y z.

**The joint limit Y = A and Z = B is impossible, including X = C.**
This does not require any clearance on the back. Combined with
[back334](back334.md), this leaves X = C or a single side contact.
We do not identify A with A′ or assume a return occurs.

## 1. Two disks at the first AB

Work inside a single copy. Assume both equalities. First we show

    X = C     or     x = C.                                           (1)

The three consecutive faces BYX, BXA, XAZ at X tend to ABX.
Their heights over a small interior disk in that plane are strictly
monotone in the given order by the [crossing test](../../paths.md#three-consecutive-faces).
Thus the actual vectors Y−A and Z−B, normalized separately, tend
on a subsequence to **opposite** unit normals of ABX. Each is
asymptotically normal by the two unit bars across the relevant
hinge. The sign follows by evaluating the two adjacent affine
heights at the projection of the opposite tip, on the same side
of the projected hinge as the disk.

Suppose X,x,C are pairwise distinct. Look at the spherical link
at B in a small disk about the limiting spoke to A. Two strands
pass through this disk, one from C through Y toward X and one
from X through A toward x. In the link at the first A, use the
corresponding disk about the limiting spoke to B. The two strands
go from C through Z toward X and from X through B toward x,
ignoring their traversal directions. The C in this second test
is the outer occurrence on the first A star.

Use the same physical axes in the plane perpendicular to AB for
both disks. Project the unit sphere near each pole orthogonally
to this plane. The three exit bearings toward C,X,x in the limit
are identical in the two charts, since all three tips lie on
the unit-neighbor circle of AB. They are distinct. Each strand
exits once on each of its two legs near the indicated bearings,
by smooth convergence of the short arcs. Fix the disk radius
small before taking the sequence limit.

The two exits toward X must be in the **same** transverse order
in both disks, labelling them by the other exit of their strand
(C or x). Indeed the other two exits are separated from each
other and from the X pair. Only one of the two orders avoids
alternating ends, since the strands are disjoint.

But in the first disk the C strand starts its X leg at Y and
the x strand at A. In the second they start at Z and B. Hence
their orders are opposite. To see this even at arbitrarily
different scales, take horizontal along the common X bearing and
vertical along the limiting normal of ABX. The starting differences
have vertical components asymptotic to their lengths with opposite
signs, horizontal components little-oh of those lengths. On the
X legs the graph slopes tend uniformly to zero in a small disk.
Comparing at the later starting abscissa thus preserves each sign.
Cut each disk by a short vertical chord near its rightmost
point, keeping the center and the two other limiting exits.
The X legs exit across that chord, so the disjoint graphs keep
that order to the exits. This is a contradiction.

The remaining coincidence X = x is impossible because ABX already
has both AX and BX shut. This proves (1). The disk argument needs
no positive lower bound on any of the approaching tip differences.

## 2. One back tip has to return

Now use the central C. The first four faces have limiting link
A,B,W,A,B. Here W has unit distances to A,B,C, so ABCW is a regular
tetrahedron. These four comparisons have one sign because their
three internal hinges are open. Choose it positive.

If y ≠ A and z ≠ B, every other hinge at C is open as well.
Split the oriented link into the spherical triangle B,W,A,B and
the quadrilateral A,B,y,z,A. They share the same directed arc
A to B. The quadrilateral is the regular three-sector fan closed
by that arc. It is strictly convex in a hemisphere. Both loops lie
in a common hemisphere by [short_returns §2](short_returns.md#2-two-parallel-edges-force-a-shut-hinge)
using the repeated A spoke. The nonzero C direction has weak
nonnegative normal products with every edge of both polygons.
Thus both have the same sense. Indeed the inward tests put the
direction in the positive cone and the outward tests in its
negative, and the hemisphere separates those cones away from zero.

Consequently the two interiors overlap beside their common arc.
Their sum has winding of magnitude two at an interior point there,
impossible for the nearby simple links. This uses the winding in
the hemisphere chart and a point off all limiting arcs.

If both y = A and z = B, the portion Y,B,y,z,A,Z at C alternates
between A and B for five faces. That gives four consecutive shut
folds, impossible by [triples §1](../../triples.md#1-three-local-facts).
So exactly one return occurs. Call it y = A, exchanging names
A,B and reversing link order and handedness together if necessary.

From now on B is the actual neighbor of the central C, with its
own complete star. In the reversed case this is the original A′.
In particular the next tests use the Y shared by these two stars.
Only the limiting equalities from §1 are carried over to this lift.

## 3. An edge crossing at the tetrahedron

Across BC the tips Y and y both tend to A. The face comparisons
agree. Indeed at C the two flanking hinges on Y and y are open
since W ≠ B and z ≠ B. An isolated change is impossible by the
one-corner rule recalled in [tetra244 §1](tetra244.md#1-which-tips).

We will use the following intersection test several times. Suppose
U,V are the tips of two triangles across an actual edge DE and
both tend to F. Let H be a regular tetrahedral apex over DEF.
In one copy, if U is lower than V toward H, then an edge from U
toward a vertex limiting to H must hit VDE. Indeed normalize U−V
by its length. It tends to the normal pointing away from H by
the unit bars. The projection of H is the centroid. Writing h
for the altitude √(2/3) and n for the unit normal toward H gives

    −n + (H−F)/h = (D−F)/(3h) + (E−F)/(3h).

Rescale about V by |U−V| as length unit. The three directions
are independent and all coefficients are strictly positive, so
the corresponding intersection persists by solving the three
linear equations in the actual directions. It is interior to both
the edge and the face for all sufficiently close copies. As in §1,
the order of opposite tips is read on a common interior disk.

Since YW is an edge, **Y must be higher than y toward W**.
If X = C, the three faces ByC, BCY, BYX at B are monotone in
height toward W by the same crossing test as in §1. Thus BYX is
higher than BCY. Across BY we have X higher than C. But CW is
an edge. The intersection test now forces CW through BYX.

## 4. The other choice in (1)

Suppose x = C instead. At B the link interval x,N,y,C limits
to the triangle loop C,N,A,C. Thus N is a regular tetrahedral
apex over ABC too.
All three comparisons on that loop are positive. The last is ByC,
and the hinges at y,N are open since N ≠ C and x ≠ y.

Let k be the unit normal of ABC in that order. At C the triangle
loop B,W,A,B of §2 puts the product toward B in the strict sign of

    det(B−C,W−C,A−C) = (√3/2) k·(W−A).

At B the corresponding product toward C has the strict sign of

    det(C−B,N−B,A−B) = −(√3/2) k·(N−A).

Indeed the three oriented face normals at either center are a
signed dual basis. The nonzero direction lies in the positive
span of its tetrahedron spokes or the negative of that span.
Each spoke has positive product with every generator. By the
actual BC bar the two strict signs must be opposite, even when
one displacement is arbitrarily slow relative to the other.

This forces N and W onto the same side, hence N = W in the limit.
But yN is an edge from the lower tip toward W. It pierces BCY
by §3. This completes the exclusion.

## Replay

Run `python3 -BS both334.py` here with the controls in
[regular334](regular334.md) and [back334](back334.md).
It checks the two exit orders for both cyclic orders of bearings,
the normal and projection identities and both tetrahedron signs.
The local order, winding and compactness arguments are analytic.
