# Three disjoint copies force a period-three first ring

28 December 2026 · Proof draft for independent review

[The surface underneath](quotient.md) ·
[Crossing test](paths.md) · [Six-face estimate](hinges.md#six-alternating-comparisons-are-impossible) ·
[Earlier special case](strict_gap.md) · [Arithmetic and orders](returns.py) ·
[Interactive section](https://proofs.mino.mobi/seven/explore/returns)

## Results

Use a zigzag of unit equilateral triangles from the regular {3,7}
plane. Label its vertices Vᵢ. Its central faces, flaps and remaining
first-ring faces are

    Fᵢ = Vᵢ Vᵢ₊₁ Vᵢ₊₂,       Gᵢ = Vᵢ Vᵢ₊₂ Wᵢ,
    Hᵢ = Vᵢ Wᵢ Eᵢ,          Jᵢ = Vᵢ Eᵢ Wᵢ₋₂.

An endless flat zigzag in a limit has every Fᵢ on one triangle.
Thus Vᵢ₊₃ = Vᵢ in the limit. The vertices remain distinct in the
domain. We allow contacts in the limit.

**One copy.** In any facewise limit of embeddings of growing
patches, no two distinct endless flat zigzags share a vertex.
At a vertex on one, the only shut edges are its two zigzag edges.
A shut edge means the triangles on it coincide in the limit.

**Three copies.** Suppose three pairwise disjoint embedded copies
tend to the same map on the zigzag and first ring. Use a common
coordinate system at each stage. Then throughout the limiting strip

    Wᵢ₊₃ = Wᵢ,          Eᵢ₊₃ = Eᵢ.

No central angle, sphere branch, order or gap scale is prescribed.
Each flank can have a different geometry before taking limits.
The result concerns positions. It does not identify velocities,
subsequent rings or distant parts of the sheet.

**Finite bound.** For disjoint eight-face strips within 1/1000
of a common central triangle, the sum over the strips of

    max(0, |Wᵢ₊₃ − Wᵢ| − 0.016)

is less than six for each of three interior returns. No fit at
any W or E is needed. At most 76 such strips can each have a
return of at least 1/4 among those three. Section 6 gives a
thin-stack bound with independent placements and possible overlaps.

## 1. The third triangle must open outward

Put h = √3/2. At an internal Fᵢ the three neighboring tips are
opposite three different edges. Across either central hinge let α
be the angle between the two perpendicular rays toward the two
opposite tips. The distance between those tips is 2h sin(α/2).
Both central values of α tend to zero. They are positive in an
embedding. The two corresponding neighbors must lie on opposite
sides of the plane of Fᵢ, by the
[three-face crossing test](paths.md#three-consecutive-faces)
at their common vertex.

Write β for the analogous angle across the edge to Gᵢ. If
β < π/2 then Wᵢ lies on the same side as one central neighbor.
Use the same crossing test at the vertex where these two edges of
Fᵢ meet. It forbids simultaneous strict inequalities

    α < f(β),     β < f(α),      f(t) = arctan(2 cot(t/2)).

Since f(α) tends to π/2, the limiting β is at least π/2. In
particular the distance from Wᵢ to Vᵢ₊₁ in the limit is at least
√(3/2). In projection onto the central plane Wᵢ is on or beyond
the line of the base, on the exterior side.

Here is a finite version. If all V are within η ≤ 1/1000 of their
prescribed triangle corners, sin(α/2) ≤ η/h. A tip distance below
1.22 across the edge to Gᵢ gives cos β > 1/150. Then tan β < 150
while 2 cot(α/2) > 150, and α < π/3 < f(β). This is impossible.
Thus the actual opposite tips are at least **1.22** apart.

In the flat limit inspect the cyclic list of neighbors of Vᵢ.
Write A = Vᵢ₋₂ = Vᵢ₊₁ and B = Vᵢ₋₁ = Vᵢ₊₂. The list reads

    A, B, A, B, Wᵢ, Eᵢ, Wᵢ₋₂.

Wᵢ has distance at least √(3/2) from A, and Wᵢ₋₂ has that
distance from B. Thus Wᵢ and Wᵢ₋₂ are distinct, and Eᵢ, a unit
from both, is neither A nor B. In the list only the two central
spokes have equal neighbors on their two sides. This proves the
shut-edge assertion. A second flat zigzag through this vertex
would have to use the same two edges. At each successive central
face its continuation is unique, since the third edge is open.
This proves disjointness of the lines.

## 2. Reading a transverse disk

We give details of the quantitative test, also used qualitatively
below. Take F₋₁ through F₆ and G₀ through G₅. Assume the ten V
are each within η ≤ 1/1000 of the corresponding corner of a
fixed unit triangle, according to the index modulo three. The
central faces are ordered graphs over a common disk of radius
1/64 about its centroid, with center heights in a range of
length 2η. Each chain is monotone by the crossing test.
Use the same normal for all comparisons.

At any one edge of the fixed triangle take a perpendicular disk
of radius 1/4 centered at its midpoint m. Measure polar angle
from the inward direction, increasing toward the chosen normal.
A pair of incident triangles near this edge cuts the disk in a
simple arc joining two points of its boundary. A central crease
joins two points close to angle zero. An open flap joins a point
near zero to one far away.

Here are estimates justifying this description. Let e be a unit
vector along the fixed edge and e' the corresponding actual unit
vector, so |e'−e| ≤ 2η. For either tip write its position as
m' + h d, with m' the actual base midpoint, d a unit vector
perpendicular to e'. Thus |d · e| ≤ 2η and the tip's axial
coordinate about m has magnitude at most 3η. At any barycentric
weight λ ≤ 0.6 on that tip the slice meets the interior of the
interval between the two other sides, since the two axial
coordinates there have opposite signs. At λ = 0 it meets the
base within η of m. At λ = 0.6 its radius exceeds 1/4, since
the radial projection of d has length above 0.99. This gives the
two straight legs and excludes other boundary contacts.

If u is the unit direction to the point on the circle, the tip
lies within **8η** of m + h u. Indeed the radial component of
the point equals λh times the radial projection of d, up to an
error at most η from the base. Hence the sine of the angle
between that projection and u is at most 4η, with positive
cosine. The component of d perpendicular to u has length at most
6η including the axial part, so |d−u| ≤ 6η + (6η)². Add the
midpoint error. For W this and the 1.22 tip distance put its
circle angle in [1.5, 2π−1.5]. Otherwise its distance to the
actual central tip would be at most h√(15/8) + 9η < 1.22,
using cos(1.5) > 1/16.

On a central leg the circle angle is within 0.01 of zero, since
the normal coordinate has magnitude at most η. Their order
there agrees with height order at the centroid. In detail the
central legs are disjoint affine graphs over inward distances
0.2 to 0.3, with slopes below 0.02 by the height bound. This
includes the centroid at √3/6. On the inward circular arc the
inward coordinate as a function of height has derivative below
0.01 in magnitude for |height| ≤ η. Thus height minus any one
of the graphs increases strictly along the arc. This proves the
order comparison.

It follows that two crease pairs cannot alternate in the list of
central heights. Also an escaping flap cannot start between the
two ends of a crease at that edge. In either case the endpoints
of two disjoint arcs on a disk boundary would alternate. Finally
the exits of any collection of open flaps on that edge occur in
the reverse circular order to their central legs.

## 3. Two chains move in blocks of three

Compare two disjoint occurrences P and Q on the six internal
faces F₀ through F₅. At any consecutive triple relabel the
positions 0,1,2. Read the six faces in height order, reversing
the reading if necessary so P runs forward. Each chain is
monotone, so there are 40 candidate words. At the edge where
0 joins 1, the flap of 2 escapes, by the residue rule. At the
edge where 1 joins 2 the flap of 0 escapes. Applying §2 leaves

    P0 P1 P2 Q0 Q1 Q2          P0 P1 P2 Q2 Q1 Q0
    Q0 Q1 Q2 P0 P1 P2          Q2 Q1 Q0 P0 P1 P2
    P0 Q0 Q1 P1 P2 Q2          Q0 P0 P1 Q1 Q2 P2

[The short enumeration](returns.py) checks these words. In every
case the first and third corresponding comparisons agree. Therefore
on six positions either all comparisons agree, or they alternate.
The latter is impossible by the
[six-face estimate](hinges.md#six-alternating-comparisons-are-impossible).
That argument uses only the six nearly coincident central faces
per strip, with η ≤ 1/1000. In particular it does not require
a fit on any of the outer neighbors.

Thus the last two words are excluded. Sort any number of disjoint
occurrences by F₀. If P precedes Q we have

    Pⱼ < Qₖ   whenever 0 ≤ j,k ≤ 5 and |j−k| ≤ 2.

For three in order P,Q,R, it follows that **both** positions
i,i+3 of P precede both positions i,i+3 of R, for i = 0,1,2.
For example Pᵢ₊₃ < Qᵢ₊₁ < Rᵢ. This does not require the chains
to run in the same direction.

## 4. A bound on total variation

Fix i in {0,1,2}. For each occurrence take the interval in
[1.5, 2π−1.5] between the two exit angles of its flaps at
i and i+3. All use the same transverse disk. Sections 2 and 3
show that intervals two or more ranks apart are disjoint.
The sum of their lengths is at most 2(2π−3). By the 8η tip
estimate and the chord bound, writing x₊ = max(x,0), we get

    Σ (|Wᵢ₊₃ − Wᵢ| − 16η)₊ ≤ 2h(2π−3) < 6.

In particular if each strip has a jump of at least δ > 0.016
in at least one of the three positions, there are at most

    floor(18 / (δ − 0.016))

disjoint strips in this placement. This is a bound on the number
with a large jump. It does not bound the strips with small jumps.

## 5. The entire first ring repeats

Take a sequence of triples as in the statement and any fixed
finite window. Use the limiting triangle and let η tend to zero.
If Wᵢ and Wᵢ₊₃ have different limiting positions, every occurrence
has the same two distinct limiting exit angles. The intervals of
the first and third occurrence must then overlap for sufficiently
late triples. Section 4 rules this out. Slide the window along
the zigzag to get Wᵢ₊₃ = Wᵢ for every i.

For E we use the following immediate qualitative version of §2.
Two nearly coincident faces with the same limiting edge can be
compared over that edge in a transverse disk. When both outgoing
triangles tend to the same open continuation, the comparison order
on the first faces transfers to the outgoing faces in compatible
orientation. This follows from the reversed boundary orders on
the two legs, or by [projection along the bisector](hinges.md#the-bands-carry-order).
If the two continuations go to *distinct* limiting open directions,
these directions instead fix the comparison order on the incoming
faces. This works for arbitrarily small fixed positive angular
separations, by taking the perturbations sufficiently small.

Write P,Q,R for the three occurrences in height order, passing
to a subsequence if needed. Section 3 orders both central faces
at i,i+3 in P below both in R. Now their two G faces also agree
in the limit, by the W result. Transfer all four comparisons
across the open bases. The two G faces in P still form one group
and those in R the other. Compare at their common limiting edge
from Vᵢ to Wᵢ. The continuations to Eᵢ and Eᵢ₊₃ are both open
by §1. If these tips differed, the two faces bearing index i
would have to form one group and those bearing i+3 the other.
These two partitions cannot both separate the four positions.
Hence Eᵢ₊₃ = Eᵢ.

There is also a normal constraint. Orient a central triangle with
normal n toward increasing index in the height list for a single
copy, taking a subsequence. Transfer this orientation over the open
edges through each G and the two intervening faces H,J of a star.
Each of those limiting normals has nonnegative dot product with n.
Indeed compare the occurrence at i with its own shift by three.
The corresponding vertices Vᵢ and Vᵢ₊₃ are equidistant from both
Vᵢ₊₁ and Vᵢ₊₂. Their nonzero difference normalized tends to n,
by perpendicularity at the midpoint and the increasing order of
the two adjacent central faces. At each incident band face the
order transfers from the appropriate central face to its shift.
Apply [the corner estimate](hinges.md#1-moving-in-from-a-corner)
at the scale of this very difference, divide and pass to the
limit. The pairs compared here have disjoint interiors. For
example the transfer from Fᵢ through Gᵢ to Hᵢ uses the vertices
Vᵢ,Vᵢ₊₁,Vᵢ₊₂,Wᵢ,Eᵢ and their distinct shifts. The other side
uses Fᵢ₋₂,Gᵢ₋₂,Jᵢ in the same way.

## 6. A bound for a thin stack with freely placed strips

For each counted layer in a [thin stack](paths.md) choose a
witness consisting of F₋₁ through F₆ with G₀ through G₅.
The counted face must be one of F₀ through F₅. Match that face
exactly by the placed central triangle, using its three labels,
and require each V to fit its assigned corner within 1/2000.
Require at least one jump |Wᵢ₊₃ − Wᵢ| ≥ δ for i = 0,1,2.
There is no restriction on the remaining tips. Each witness
chooses its own placement and can overlap other witnesses.

Use the [marked-face packing argument](hinges.md#7-how-many-such-layers-over-one-small-disk).
Choose the index among six, determinant and normal signs, 1024
center-height bins, 32768 spin bins, and a 3000 by 3000 grid
in a unit square for the pullback of the point over the disk
center. Each central corner is within one of that point. As in
the earlier argument, upward normals in one height bin are within
1/16384 of a fixed one. The resulting common placement in each
class has error at each V at most

    1/2000 + 1/(256 · 1024) + 1/16384 + π/32768 + 1/4000 < 1/1000.

Take a maximal vertex-disjoint subfamily within the class. It
consists of disjoint embedded strips. Each chosen strip accounts
for at most 16 · 16 · 14 witnesses meeting it, including itself.
Indeed choose a vertex of that strip and a preimage in the other
strip. There are at most 14 ways to place a specified incident
triangle with that vertex fixed. Edge adjacency determines the
rest of the marking. The counted face is fixed by its index.
Maximality now gives the following ceiling on the counted layers

    6 · 4 · 1024 · 32768 · 3000² · 3584 · floor(18/(δ−0.016)).

| Minimum jump δ | Disjoint per class | First radius where the required stack exceeds this layer ceiling | Upper bound in parts per million at radius 85 |
| --- | ---: | ---: | ---: |
| 1/4 | 76 | 75 | 67 |
| 1/10 | 214 | 76 | 189 |
| 1/20 | 529 | 77 | 466 |
| 1/40 | 2000 | 79 | 1761 |

The fraction is for some thin stack in each prescribed direction,
using the [shadow lower bound](shadow.md#a-sharper-layer-count)
divided among 512k height intervals and rounded up. Other layers
may fail the central fit or have smaller jumps, among other
possibilities. For example the [proper strip](packed.md) can
supply arbitrarily many layers with nearly repeating flaps.

## Reproduction and scope

Run `python3 -BS returns.py` here with Python 3.10 or later.
It checks the six words, rational estimates and counts. The
geometric proofs are above. No optimization or interval search
over the central positions is required.

This addresses the [repeating-flap issue in the dense-pleat plan](https://github.com/minormobius/agent01/blob/8a861845/seven/lab/forever/dense.md).
The three copies must approach the same map in one frame.
A selected pair alone need not come with a third copy. The result
does not exclude edges between disjoint zigzags or justify a
growth average on limiting gaps.
