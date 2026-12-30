# Seven 07 · Completing the opposite star forces order at a shut crease

30 December 2026 · Draft for independent review ·
[Interval checks](order.py) · [Shut family](fifth.md) ·
[Critical packing](tangent.md)

At the shut endpoint H = 0 the eight-face disk admits **linear**
packing, of order 1 + η/d. With the five stars it is **quadratic**,
of order 1 + η²/d. Both counts use exactly the same six marked
vertices. In the upper bound all free spokes can vary.

The key result is about two copies. In any common labelled limit
at this endpoint, the order across BC must agree on the two faces
UBC and BDC once the stars at U,B,C,D are complete. In particular
the [nesting bound](fifth.md#1-an-upper-bound-at-a-shut-crease)
then needs no sign hypothesis. The proof uses the two stars whose
centers coalesce. A reversal would put a triangle of each copy
inside the other's thin wedge. The two tests at B would force a
motion forbidden by the three marked faces at U.

## 1. The disks and the counts

Use [the dial frame](dial.md#1-what-is-prescribed), with

    h = √3/2,      k = (0,0,1),      a = (1,0,0),      b = (1/2,h,0),
    o = (1/2,y,z₀),    c = (r,(1−r)/(2h),f),    y = (w−1/4)/h,
    z₀,f > 0,     |o| = |c| = 1,      .83 ≤ w ≤ .87,     −.4 ≤ r ≤ −.365,
    e = b+c,      N = b × c,      N₀ = o × a,      N₁ = a × b.

Use the following oriented unit equilateral faces, affine on each
triangle, with no identifications except by label.

    UOA UAB UBC BDC UCS USZ UZP UPO
    AGB BGF BFE BED
    CDI CIL CLV CVS
    DEX DXY DYW DWI
    AOR ART ATJ AJG

Use the first row for eight faces, the first four rows for twenty
and all five for twenty-four. The complete stars of the twenty
are U,B,C,D. The last row completes A.

Fix the template positions U = D = 0, O = o, A = a, B = b, C = c.
For each disk let n count the maximum number of embedded copies
at mutual set distance at least d > 0 with each of those six
vertices within η of its position in one common frame. There are
absolute K and η₀ > 0 such that for 0 < η ≤ η₀,

    1 + floor(η/(42d))       ≤ n₈  ≤ 1 + 2η/d,
    1 + floor(hη²/(36d))     ≤ n₂₄ ≤ n₂₀ ≤ K(1 + 24η²/d).            (1)

K and η₀ in the last upper bound are qualitative. Both constructions
work for 0 < η ≤ .01. These are local disk counts.

## 2. A putative reversal

Take pairs of disjoint copies of the twenty faces converging to a
common labelled map with the marked positions above. Compare the
copies at each face interior along its oriented limiting normal,
passing to a subsequence fixing all signs. Name the copies 1,2 so
that 2 is positive on UBC. This also gives positive comparisons
on UAB and UOA since UB and UA stay open. Suppose 2 is **negative**
on BDC. We will derive a contradiction.

We use the following facts about shut hinges, where shut means
coincident incident triangles in the limit.

* A change of sign requires a shut hinge. No triangle can have
  three shut sides. Along three successive triangles folded onto
  one, heights are strictly monotone in traversal order over a
  common interior disk. See [triples §1](../../triples.md#1-three-local-facts)
  and the [crossing test](../../paths.md#three-consecutive-faces).
* At a complete seven-star changes come in runs of two. With no
  three consecutive shut hinges this is the one-corner result in
  [pleats, step 2](https://github.com/minormobius/agent01/blob/d01fbf331d2f7ba25409379ae7ba72040cee0f4d/seven/lab/forever/pleats.md#proof).
  With a triple use [triples §2](../../triples.md#2-what-can-happen-at-a-triple),
  including the possible changes 1,2 or 2,3. This local version
  allows the middle edge's other endpoint to be on the boundary.
  In particular every singly covered open piece of the link has
  the same face sign at that star. The intervening face of each
  run is covered also by its two neighbors.

At B the change on BC must continue on BD since UB is open.
Thus E = C in the limit. CD must stay open, since BDC already
has two shut sides. At C the change on BC therefore continues
on CU, giving S = B. At U it continues on US since UB is open,
giving Z = C. At D the change on DB continues on DE since CD
is open, giving X = B. The two links in the limit, in oriented
order and with lower case denoting directions, are now

    U     o a b c b c p           (O A B C S Z P)
    D     c b c b Y W I           (C B E X Y W I).

In the D row the last three letters denote their limiting vectors.
In particular I ≠ b because CD stays open. The singly covered
parts at U have sign + and those at D sign −. Indeed UBC and
BDC are each at an end of a run, with UB and CD open respectively.

In each actual copy D approaches U from the negative side of UBC,

    (D−U)/|D−U| → −N/h.                                            (2)

The unit bars to B,C give just the two normal possibilities.
The positive approach is ruled out by [the UO contact test](neighbor.md#2-first-contact-is-with-uo).
Its coefficients λ > μ > 0 and ν > 0 are strict at the limit
and persist for the actual spokes based at U. For small positive
opening the three coefficients of o in the actual b,c,D−U basis
are positive with sum tending to infinity. This would intersect
UO with BDC. Thus in increasing height along N the central chain
in each copy reads

    DEX < BED < BDC < UBC < UCS < USZ.                             (3)

Here and below orders over one interior point of the common
limiting triangle hold over any fixed compact interior disk for
all sufficiently late pairs, by disjointness of face interiors.

## 3. Which side of the opposite star?

Inside the open ball of radius 1/4 about zero each of the U and D
stars cuts the ball into two sides. Indeed its center is inside,
its opposite edges are outside, and radial projection from the
center gives a simple closed curve on the sphere. The positive
side locally follows the oriented face normal. All four stars
are pairwise disjoint **inside the ball**, even within one copy,
since common boundary simplices of the two stars stay outside.
Each of the other stars is connected there and stays on one side.

We record some details about the limiting spherical arcs. All have
length π/3.

**At U.** The support is the five arcs of the cycle o a b c p.
Here p is one of the two unit common tips of c,o, with product
1/2 against each. The five arcs lie on pairwise distinct great
circles. Also N₀·N < 0. Both checks are in [order.py](order.py)
on the whole rectangle. In particular the interior of oa has
a singly covered open subarc. The only repeated arc is bc.

**At D.** There is a singly covered open subarc outside the
great circle of bc. To see this, group the remaining four arcs
of the path b Y W I c by great circle. Suppose there is no
such subarc. On any other circle, ignoring finitely many
intersections, every portion must be covered at least twice.
There cannot be four arcs on this other circle since it would
contain b and c. Two or three equal-length short arcs there
must all coincide. Indeed cut outside their union and compare
the leftmost and rightmost ends, each attained at least twice.
There can be at most one such group of three, and both its
endpoints would have to lie on the bc circle by parity of
incidences off that circle. Two points at distance π/3 determine
their great circle, so this too is impossible. Removing pairs
leaves an even number of arcs on the bc circle with odd endpoint
incidences just at b and c. This is impossible on the six-step
cycle there. More explicitly, steps of length π/3 stay within
each orbit of rotation by π/3. In the orbit of b the edge count
is odd by the alternating coloring, and in every other orbit
it is even.

Choose a direction strictly inside bc sufficiently near c. Avoid
all stray intersections with other great circles. At D the only
arcs there are the first three in the row above and possibly
the next, b Y with Y = c. Indeed in units of π/3 on this circle,
b = 0 and c = 1. If Y is on it then Y = ±1. If I is on it then
I = 2 since I ≠ b. Thus WI and IC cannot cover points just below
1. For YW to do so would require Y = c and W = b, giving five
successive coincident faces at D, impossible by the
[four-layer bound](../../paths.md#five-successive-faces-are-impossible-at-a-complete-star).
In the optional fourth face DXY the height is below DEX by the
same monotonicity as (3).

**The two sides in one copy.** Use a short transverse line along
N through a small positive multiple of this chosen direction in
the ball. The only intersections near that point are exactly the
strands just listed and the three at U. Thus BDC is the highest
D strand and UBC the lowest U strand. By (3) the D star lies
on the negative side of its own U star, and the U star on the
negative side of its own D star. The latter normal at BDC points
down.

**The two supports differ in both directions.** No point q of a
singly covered open subarc of oa away from all other arcs can
belong to the limiting D link. Otherwise take actual D directions
q′ tending to q. Write ρ = |D−U|. At distance Lρ along this ray,
the vector from U, divided by ρ, tends by (2) to

    Lq − N/h.

For large fixed L this lies strictly on the positive side of
the U cone. Its direction is in a neighborhood with only the
oa sector and its product with N₀ is positive. This side test
persists for the actual cones by convergence, contradicting the
negative side just proved. Conversely, if the entire D link
lay in the U support, each D arc would have to equal one of
the five U arcs. Their great circles are distinct and the
lengths equal. The seven steps would give an odd closed walk
on the five-cycle avoiding oa, impossible on the remaining
path. The five vertices are distinct by the same great-circle
test and the unit edges.

**Two copies.** Relative to U of copy 1, both D stars are on
the negative side. Indeed they have points tending to the same
point away from the limiting U cone by the preceding paragraph.
A small ball there misses the U star. Meanwhile U of copy 2
is on the positive side, by the sign on a singly covered part
of oa. Relative to D of copy 2, both U stars are on the negative
side by the missing oa subarc. D of copy 1 is on the positive
side by the negative comparison on a singly covered part of D.
These single-strand comparisons use an interior point of the
corresponding face at a small fixed radius, where all other
sectors of that star stay away.

Return to the transverse line near c. The segment from BDC to
UBC of copy 2 must hit the U star of copy 1. The same segment
in copy 1 must hit the D star of copy 2. Both segments shrink
to the chosen interior point. Thus we have **two trapped faces**.

* Between BDC and UBC of 2 lies a face of 1 with corner B or S
  tending to b.
* Between BDC and UBC of 1 lies a face of 2 with corner B or X
  tending to b, including the possible fourth face DXY.

The orders persist over compact interior subsets of the limiting
triangle. No assertion about how the four stars interleave
elsewhere is needed.

## 4. The two tests at B

Here is the elementary wedge test we need. Two triangles with
common edge BC tend to the same triangle with corners 0,b,c.
A disjoint third one tends to that triangle too, between their
heights over a fixed interior point. Let T be its corner tending
to b. Then every limit v of (T−B)/|T−B| satisfies

    N·v = 0,                 e·v ≤ 0.                             (4)

For the first assertion compare at the matched corners by the
[corner estimate](../../hinges.md#1-moving-in-from-a-corner).
The two opposite comparisons with the same upward direction give
both inequalities. Equivalently, move each corner a fraction
4|T−B| toward its own centroid. The centroid difference is o(1),
so the new difference is T−B + o(|T−B|), shorter than the in-face
clearance. A perpendicular foot is inside, with the same order
as at a fixed interior point by continuity toward the centroid.

For the second assertion use axes along c−b, −e/√3, N/h with
origin B. Put l = |T−B|. Let ε tend to zero bounding the errors
of the edge directions. Cut at first coordinate
s = l/√(l+ε), so l ≪ s and εs = o(l). Both the crease and the
corresponding edge of the third face meet this plane. Their
second coordinates differ, third minus crease, by

    l (−e·v/√3 + o(1)).

Indeed both edge slopes are O(ε). All three sections are graphs
toward increasing second coordinate up to s/2. This follows by
rescaling by s about B, since the limiting rays toward c and 0
make angle π/3. At s/2 the third graph is strictly between the
other two by convexity of the common projection and disjointness.
It cannot extend back as far as the crease, where the other two
graphs meet. This proves (4).

Write u_J for the displacement of label J from copy 1 to copy 2.
In the first trap, T−B in (4) is −u_B or

    −u_B + (S₁−B₁).

In the second it is u_B or

    u_B + (X₂−B₂).

Each correction is asymptotically normal to the limiting triangle
when divided by its own length. Indeed S and B have unit bars
to U,C and X and B have unit bars to D,E. Subtract squared
lengths and use the two independent limiting bar directions.
Neither correction can dominate |u_B| along a subsequence, by
the first part of (4). Both are therefore O(|u_B|) when used.
Since e is orthogonal to N, the second part of (4) gives

    e·u_B = o(|u_B|).                                             (5)

This step allows the folds to open at different rates.

### Contradiction with the three old faces

Normalize u_U,u_A,u_B by their maximum length and pass to limits
V,V_A,V_B. By (5), e·V_B = 0. By the positive UBC comparison,
N·V_B ≥ 0. Put

    g = a/2 + 2r b,       F_A = b−a/2,       F_B = a+(2r−1)b.

Both F_B and N are perpendicular to c−b. Since F_B·N = h f > 0,
on the plane perpendicular to e we have

    F_B·V_B = (h f / |N|²) N·V_B ≥ 0.

The three linearized bars of UAB give

    g·V = F_A·V_A + F_B·V_B.

Also F_A = (h/z₀) N₀ + (y/z₀) N₁. At U and A the two products
with N₀,N₁ are nonnegative by the old face comparisons. Thus
g·V ≥ 0. A nonzero V is excluded by
[dial §§2–3](dial.md#3-the-forbidden-directions-at-u), which
uses the full U star with arbitrary limiting free spokes. Indeed
these three inequalities give the forbidden cone there, using
the first value of L. The proof only needs the direction at U
and the signs on UOA,UAB,UBC, with no sign prescribed on BDC.

So V = 0. Both products at A must vanish and the UA bar gives
V_A = 0. The UB and AB bars now force V_B parallel to k. But
e·k = f > 0, hence V_B = 0 too, contradicting normalization.
This proves the order assertion.

## 5. Packing

**Twenty faces.** By compactness there are uniform positive
thresholds on η and on pairwise differences at the unmarked
vertices below which the two face signs agree. Otherwise take
both thresholds tending to zero and pass to a common limit
of the templates and the two labelled disks. All coordinates
are bounded by the finite edge paths. Sections 2–4 apply.

Partition the unmarked positions into K bounded-diameter cells
small enough for this comparison within each cell. In one cell
take the section through e/2 normal to c−b. Use coordinates
along −e/√3 and N/h, denoted by y and z here. The crease points
have |y| ≤ 2η. In fact their positions are convex combinations
of B,C and both template endpoints have y = 0. The two graphs
from each crease toward y = 1/8 have slopes of magnitude ≤ 6η
for sufficiently small η. Each marked face normal differs from
its limiting cross product by at most 4η by the unit edges,
so the slope is bounded by 4η/(h−4η).

At y = 1/8 all intervals between the two heights are nested,
by coherent order and [fifth §1](fifth.md#1-an-upper-bound-at-a-shut-crease).
Their strict containment persists back to the inner crease,
which must have larger y than the outer crease. There the
inner point is within 6η times the y difference of the nearer
outer graph, by taking half the width. Consequently the crease
coordinates in this cell are d/(6η) apart. This gives the last
bound of (1). Deleting the last four faces preserves separation.

**Twenty-four faces.** Use [fifth §2](fifth.md#2-the-family-and-its-exact-distance-law)
with λ = t²/2. The marked positions move by less than 3t since
the translation has norm at most √3 t + h t²/2 and the extra
motion of D has norm at most h t. Take t² equally spaced by
2d/h in [η²/18, η²/9], starting at the left end. The exact gap
is h/2 times the difference of squared times, proving the lower
bound.

**Eight faces.** Every UBC projects over the template centroid
along N for small η. The heights there are within η of the
template plane, giving the upper bound.

For the lower bound keep the U star from the same family before
translation. In the notation of [fifth §3](fifth.md), put

    p = o/2 − o × a,     s = turn(c,b,−20),      z = L₋(s,p),
    v = e + (3/10)N.

Here turn uses the tangent of the half angle, and L₋ is the
minus common tip of [neighbor §3](neighbor.md#3-completing-the-links).
The only other face BDC folds onto UBC at time zero. The U star
is a graph along v. Indeed [order.py](order.py) checks each
oriented cross product against v is greater than 1/10. Adjacent
projected sectors therefore lie on opposite sides of their
shared ray. For every nonadjacent pair the checker separates
the sectors in projection using [fourstars.py](fourstars.py).
Thus the seven sectors go once around and extend by homogeneity
to a continuous graph on the whole plane perpendicular to v.
Its slopes are less than 20 since |v| < 2 and all cross products
have length h. The graph is globally 20-Lipschitz by restricting
to line segments.

Translations of this limiting set along v by lengths differing
by l are at distance at least l/√401. Indeed the vertical
difference plus 20 times the horizontal distance bounds l from
above, using absolute values. Use lengths in [−η/2,η/2] spaced
by 42d. In every copy use the same small positive opening time
t ≤ min(d/4,η/4,1/250) from fifth, retaining just these eight
faces and replacing the common translation by the chosen one.
Each disk is embedded. Only D changes before translation, by
less than t, so all six marks fit and the loss of distance is
at most 2t. This proves (1). In this construction the two
oriented comparisons across BC are opposite. For example the
translated UBC planes are ordered along N, and the BDC normals
approach −N.

### Replay

Run with Python 3.10 or later and assertions enabled.

    python3 -BS order.py
    python3 -BS dial.py
    python3 -BS neighbor.py
    python3 -BS fifth.py

The first uses the outward integer intervals of neighbor.py on
the full parameter rectangle without subdivision. It checks the
great circles, the strict sign at oa and the seven projected
sectors. The others replay the forbidden cone, contact and
embedded family inputs. The topological and packing arguments
are analytic.
