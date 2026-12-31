# Seven 07 · A shut 334 return needs a repeated tip in a three-sector fan

31 December 2026 · Draft for independent review · [Exact checks](regular334.py)

Use the four lifted stars and label matches for 334 in
[lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns).
Drop the clearance condition. Suppose two disjoint embedded unit
copies exist with both matching errors tending to zero. Pass to
a common labelled limit after translation.

**At least one three-sector fan b,p,q,c has p = c or q = b.**
Here b,c are the two rim spokes at that corner. Hence a uniform
positive exclusion tolerance exists if just these six tip distances
are bounded below, even allowing shut folds everywhere else.
We also exclude a double contact in the back three when both front
threes avoid contacts. We give no numerical tolerance.

## 1. The rim signs

Use the front of [motion §4](motion.md#4-the-334-case-on-one-trace).
Write X,Y,Z for the front tips of AB,BC,CA and x,y,z for their back
tips. The link orders, omitting the return to the first entry, are

    A     B X Z C z M x
    B     C Y X A x N y
    C     A Z W Y B y z

The path is A,B,C,A′. The first row applies at both A and A′,
with distinct occurrences. Labels in formulas for the limit are
positions. Bars, displacements and tests of intersection always
use actual incidences. In particular X,x on the first AB are
shared by the first A and B, and C has both B and A′ as neighbors.

Call a three regular when its two internal spoke hinges are open.
Suppose both front threes are regular, so

    X ≠ C,     Y ≠ A,     Z ≠ B.

Stabilize the face comparisons on a subsequence. Use the local
facts in [tetra244 §1](tetra244.md#1-which-tips). A comparison
can change only at a shut fold. At each complete star a change
must have an adjacent change. No face has three shut edges.

Choose positive front comparisons through AB. Both front threes
at the first A and B are positive. AB cannot change sign, since
the adjacent changes at **both** ends would have to use the back
face ABx and shut all its edges. Let t > 0 be the front half-angle
parameter at AB after reflection if needed. By motion §§2,4 the
other two front parameters equal s = 2/t. Nonzero directions at
the ends of AB have to permit opposite or zero axial products by
the one-edge equation. Hence t ≤ √2 and s ≥ √2.

In the median coordinates of motion §4, with C at zero,

    A·Y = B·Z = (2−s²)/(2(1+s²)) ≤ 0,       |Y−Z| ≥ 1.

So W can equal neither A nor B. All internal hinges of the front
four at C are open. This propagates the positive comparisons to
the whole front at C and the front three at A′. A change at BC
or CA′ would again shut all three edges of the back face. Thus
both comparisons on each of the three actual rim edges are positive.
No comparison on a missing edge between B and A′ is needed.

## 2. If the back three is regular

Assume y ≠ A and z ≠ B. The back three at C has positive
comparisons and parameters u,v on CA,CB with uv = 2. For u,v < 0
the proof of [lift §§2–3](lift.md#2-the-open-range) applies verbatim.
It uses only the regular threes, the rim comparisons just proved
and the bars AB, BC, CA′.

Suppose u,v > 0. Choose an end of the first AB with nonnegative
axial product toward the other, calling the chosen end A for this
paragraph. Its vertical component relative to ABC is strictly
negative by motion (3). The two comparisons at its spoke toward C
give u ≤ s, with u denoting the corresponding back parameter.
Here the back comparison is also positive if this is the first A
and the spoke ends at a different occurrence of C **provided that
hinge is open**. If it is shut then u = s already. Thus the
inequality holds in either case.

At C write ξ for the component along the median toward AB and
η for the vertical component along the oriented normal to ABC.
If u < s the two comparisons on CA give η ≤ 0. If u = s then
v = 2/s ≤ s and strict inequality at CB gives the same conclusion.
If both equal s, both front end comparisons are equalities as the
back normals oppose them. The middle back comparison then gives
η ≤ 0 by the middle identity in motion §2, reading the back in
front order and reversing the inequality. In every case η = 0
would squeeze both inward perpendicular components to zero.
So η < 0.

The bounds of motion §4 now read, for W = (m,0,n) in its frame,

    −η/√2 ≤ −(u+v)η/4 ≤ ξ ≤ (m/n)η ≤ −η/√2.

Consequently u = v = √2 and m = −1/√3. The equality case in the
discriminant there forces s = √2 as well. All four parameters
are √2. The two rim folds at C shut simultaneously.

## 3. What the first AB permits

Rotate the frame, keeping C at the origin. Put g = 1/√2 and
w = (0,0,1). The symmetric limit of §2 is

    A = (g,−1/2,−1/2),     B = (g,1/2,−1/2),     W = w,
    Z = z = A+w,           Y = y = B+w,          X = (2g,0,0).

These formulas use the original names. The vertical w in this
frame is **not** the normal to ABC. That normal points along
(1/2,0,g).

At the first AB both limiting axial products toward the other
end are nonpositive by motion (3). At least one vanishes. The
corresponding nonzero direction is along −w. Indeed the two
front normals other than that of ABX must have zero product by
(3). Their planes intersect in the spoke toward Z or Y, parallel
to w, and the ABX normal has negative product with w.

At this endpoint use horizontal axes J toward the other end and
H = (−1,0,0). Thus J is either (0,1,0) or (0,−1,0). Denote the
endpoint by O, its spoke toward C by c and the intermediate back
tip M or N by F. Write

    c = g H + J/2 + w/2,      x−O = l H + J/2 + m w,
    F−O = p H + q J + w/2,    l²+m² = p²+q² = 3/4.

The last height follows from adjacency to the back tip on the
C edge, which is O+w. The hinge on the x spoke is open since
F−O has height 1/2 and J has height zero. Thus the two comparisons
on the steps J to x−O to F−O are positive in surface orientation.
Their products with −w and the unit bar xF give

    l ≥ 0,        p/2 − l q ≥ 0,        l p + q/2 = (1−m)/2.         (1)

Here reversing the reading at B compensates for reversing J.

**Azimuth test.** Measure horizontal angles from J toward H.
If a step advances strictly through the azimuth of c with total
advance less than π, the spherical arc of that step must contain c.
This is the strict case of [pole §3](pole.md#3-the-azimuth-interval-left-at-a).
Indeed project along the actual displacement of O between copies.
The two centers project together. At the azimuth of the other
copy's c spoke the step has a unique ray, tending to the unique
limiting reading. If the limiting heights per projected radius
were distinct, compare the higher ray at the lower center with
the lower one at the upper center. Their intersection radius is
the center separation divided by the height difference per radius,
tending to zero. Both rays extend a fixed distance in the triangles,
a contradiction.

If l > g the first step strictly passes the azimuth of c.
But a strict interior point of its short arc has product greater
than 1/2 with J, whereas c·J = 1/2. Hence l ≤ g and |m| ≥ 1/2.

* If m ≤ −1/2, the horizontal product in (1) is at least 3/4,
  the largest possible. Thus m = −1/2, l = g and x = C−w.
* If m ≥ 1/2, let φ,ψ be the angles of x−O and c. We have
  0 ≤ φ ≤ ψ < π/2. The last two constraints in (1) place the
  angle θ of F−O in (φ,φ+π/2). Indeed the product is positive
  and at most 1/4, strictly below the product of horizontal lengths.
  If φ < ψ < θ, the second step must contain c in its interior,
  impossible because every such point has height greater than 1/2
  by normalizing a strict convex combination. If θ ≤ ψ then
  q ≥ 1/2 and p > 0. Equation (1) forces l = 0 and m = 1/2,
  impossible. Thus φ = ψ, giving l = g, m = 1/2 and x = C.

The test may use the **first** A without needing its C neighbor
to be the actual central C. In both cases the conclusion is about
the shared x, so we can now work solely at B and C.

## 4. Both positions of x fail

Set n = Y × B = (−1/2,g,0). In one embedded copy the actual
y−Y tends to zero with direction parallel to n, since y,Y are
distinct unit tips across BC. The sign is forced. If the direction
were +n/|n|, rescale about the actual Y by |y−Y|/|n| as unit.
In the limit

    n + (3g/2)(Z−Y) = (g/2)(W−Y) + (g/2)(C−Y).                      (2)

Thus the edge yz would enter the interior of CWY. Here and below,
the three ray directions in each displayed intersection are
independent. Solving the same three-by-three system in nearby
copies gives strictly positive coefficients tending to those
shown. The rescaled unit edges tend to infinite length, so the
intersections are interior for all sufficiently close copies.
We conclude that y−Y points asymptotically along −n.

**If x = C−w**, the limiting N must be C. Indeed the spokes
x−B and y−B have product −1/2, so their only common unit neighbor
on the B sphere is their sum. The three consecutive faces BCY,
ByC, BNy now lie over the same disk with heights strictly monotone
by the [crossing test](../../paths.md#three-consecutive-faces).
The first is higher than the second along n by the sign of y−Y,
so the third is lower still. As N and C are unit tips across By,
their difference N−C must point asymptotically along −n as well.
For these height comparisons evaluate the two affine planes at
the projected opposite tip, on the same side of the projected
hinge as the disk. Rescale about the actual C as in (2). Now

    −n + (g/2) B = g A + (g/2) Z.

The edge NB enters CA′Z, a contradiction.

**If x = C**, the unit bars to B,x,y give exactly two possibilities

    N−B = (−g,1/2,1/2)    or    (g/3,−5/6,1/2).

In the first case rescale about Y using the sign already proved.
We have

    −n + (3g/2)(N−Y) = (g/2)(C−Y) + (g/2)(B−Y).

The edge yN enters BCY. In the second case the positive BCY and
ByC comparisons put the B direction in the plane of B and w.
Write it as λ B + μ w. The faces ABx (read as B A x), BxN,
BNy and BYX all have positive comparisons. The two intervening
hinges on x,N are open since N ≠ A and x ≠ y. In that order
their oriented cross products with this direction give

    −g μ,     g μ,     −g λ,     g λ.

They cannot all be nonnegative for a nonzero direction. This
exhausts §3 and proves the necessity of a three-sector contact.

## 5. Both back tips cannot return together

Still assume the front threes regular. If y = A and z = B, the
B link contains the triangle loop A,x,N,A. The comparisons along
it are positive. The AB back face is positive by §1 and the
hinges on x,N are open since N,x are adjacent to y = A. The
three spokes toward A,x,N have pairwise products 1/2. Thus the
B direction lies either in their nonnegative span or its negative,
by the three oriented normal tests. Its product toward A is
strictly signed. The same argument at the first A uses the loop
B,M,x,B, starting from the same AB back comparison.

To see that these signs are negative, close the regular front
three at each end by the back face on its C edge. This is the
spherical quadrilateral of [motion §3](motion.md#3-the-244-case-fails-at-the-edge-opposite-the-two)
because the back tip there is the other AB endpoint. At the first
A the comparison on that back face is positive since Z ≠ B.
The quadrilateral is strictly convex in a hemisphere and runs
clockwise, by the positive front parameter. Its four outward
normal tests put the nonzero direction in the negative of its
positive cone. The triangle loop cannot have the opposite sense.
In fact the triangle and quadrilateral lie in a common open
hemisphere by [short_returns §2](short_returns.md#2-two-parallel-edges-force-a-shut-hinge)
using the repeated AB spoke as pole with a small correction.
Thus the two signed cones cannot meet unless both have the same
sense. Both products along AB are strictly negative, violating
the one-edge equation.

## Replay and scope

Run `python3 -BS regular334.py` together with `motion.py`,
`clearance.py`, `tetra244.py` and `uniform244.py` here. The new
checks cover the rim bounds, symmetric frame, horizontal products,
candidate tips, transverse intersections and final normals.
The order, azimuth and compactness arguments are analytic.

The remaining limits have X = C, Y = A or Z = B on the front,
or exactly one of y = A and z = B with the front regular. We
have no claim that a 334 return is forced.
