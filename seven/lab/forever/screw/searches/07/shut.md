# Seven 07 · Two shut hinges let the inner corner through

30 December 2026 · Draft for independent review ·
[Exact replay](shut.py) · [Open hinges](inner.md) · [Old band](fourchain.md)

**There are exactly two ways for the order to reverse, up to reflection.
Both occur.** In the same box of old shapes as [inner §2](inner.md#2-what-a-second-layer-would-require),
two disjoint embedded copies approaching a common limit must shut
two adjacent hinges at 0. Exactly one face has its order reversed.
In particular, copies with coherent order on all faces are excluded
without any hinge clearance. Allow changes of order and even an
infinite sequence of pairwise disjoint copies can converge to the
same completed corner.

This classifies the limiting folds at **one** completed inner corner
on nine old faces. The examples also work on the closed eight-face
band. No extension of these new layers to the remaining three
inner stars or to the whole tiling is claimed.

## 1. Which two hinges

Keep the oriented patch, reference frame, old coordinate box of
radius 10⁻⁷ and unit edges of inner §2. Write O = X₀ = 0 in the
limit. Around O read the link as

    H → A → U → P → W → Q → V → H,
    H = X₋₁,    A = X₁,    U = X₂,    V = X₋₂.

The four new faces are the successive pairs from U to V with O.
A hinge named by a spoke is **shut** if its two neighboring spokes
coincide in the limit. In an embedded approximant each link is
simple, even if several arcs coincide in the limit.

Take sequences of pairs of disjoint embedded copies converging
on these marked vertices to a common limit. On a subsequence fix
the comparison sign on each face, by comparing at the center of
the limiting triangle in its oriented normal direction. This sign
holds over the whole common projected interior. It can change
across an edge only at a shut hinge by the [transverse disk argument](../../triples.md#1-three-local-facts).
All old faces have positive vertical normal in the limit, so no
old internal hinge is shut. Call the copies I, II with II above I
on the old faces.

Let T be the southern unit neighbor of O,U,V. The complete list
of possibilities, allowing also reversal of the indices and
reflection of y, is

| Shut spokes | P | W | Q | Only negative face |
| --- | --- | --- | --- | --- |
| U, P | A | U | T | OUP |
| P, W | T | U | T | OPW |

The equalities apply only in the limit. In both rows deleting a
backtrack leaves the same five-spoke link H,A,U,T,V. This reduced
surface projects injectively on the closed band. The backtrack
can be opened by an arbitrarily small exact unit perturbation.

## 2. The direction forced by the old faces

Normalize the difference II minus I by its maximum coordinate
magnitude on the seven centers X₋₃ through X₃. As in inner §§2–3,
the old comparisons and the eleven old bar equations alone imply
a nonzero limit at O with positive last coordinate. Hence with
h the actual vertical gap at O, eventually h > 0 and along a
subsequence

    O(II) − O(I) = h (d + o(1)),      d = (a,b,1),
    −.045 < a < .040,    |b| < .040,    a ± b < .040.         (1)

Every positive face OST gives (S × T)·d ≥ 0 by the corner estimate,
and a negative face gives the reverse inequality. In particular
(A × U)·d and (V × H)·d are nonnegative. No equality of velocities
between repeated occurrences is used.

For c = U·V the common unit neighbors of O,U,V are

    k = 1/(2+2c),
    T, R = k(U+V) ± √((1−k)/(1−c²)) (U × V).

Take the plus sign for T. The interval checks in [shut.py](shut.py)
give .53 < c < .54, A·V and H·U below .02, and

    T_z < −.99,     Rₓ > .95,     U·(V × T) > .6,
    (U × R)·d, (R × V)·d < −.40,
    (U × T − A × U)·d, (T × V − V × H)·d > .017.

In particular both comparisons through T are **strict**. The
checker uses the whole rectangle for (a,b) in (1) for the
displayed differences, including both reflected readings.

## 3. A directional test at a shut hinge

Consider three successive limiting spokes X,Y,X. Put

    r = X × Y,       m = X−Y/2.

Assume the two face comparisons are positive. Then r·d = 0.
Measure height along r in both copies. The first strand means
the face from X to Y, the second the face returning from Y to X.
Their relative height in one copy can be read over any common
interior point of the limiting triangle, for all sufficiently
late indices.

* If the first strand is lower in both copies, then m·d ≥ 0.
* If the first strand is higher in both copies, then m·d ≤ 0.

**Proof.** Use orthonormal coordinates along Y, m and r, with
origin at O(I). Write the coordinates as x,y,z. The hinge in
each copy is nearly the x axis. Choose s tending to zero with
h ≪ s and s times the largest angular error of either hinge
direction from Y equal to o(h). For example take
s = h/√(h+e) for that maximum error e. In the plane x = s,
the two hinge points have y coordinates satisfying

    y(II) − y(I) = h (m·d/|m| + o(1)).

Indeed the slopes are O(e), and the two origins differ by
h(d+o(1)). From each hinge point its two triangle sections
extend as graphs in increasing y up to y = s/2. This follows
from the limiting directions Y and X = Y/2 + m, since the
opposite edges stay away from the origin and h/s tends to zero.
At y = s/2 all four graphs are interior. Their comparisons agree
with the fixed interior tests by convexity of each pair's common
projection and disjointness away from the prescribed hinge.

When the first strand is lower, II's two values are strictly
between I's two values there. The comparisons use r for the first
strand and −r for the second. If y(II) ≤ y(I), move back to
y(I). The two outer graphs meet while the inner ones are still
defined, forcing an intersection between copies. Thus y(II) > y(I).
The other case interchanges inside and outside. Divide by h and
take the limit. This uses only the motion of the center, even
when the other vertices separate much faster.

**How to recognize the lower first strand.** Suppose the link
runs L → X → Y → X → K, with

    r·L ≤ 0,     r·K > 0,     L ≠ Y.

Then the first strand is lower. On the unit sphere of directions
at the center of either approximant, take a small circular disk
about X. In positive bearing order around X the limiting exits
are L, Y, K, since positive rotation at Y's bearing goes toward
X × Y. Equality on the L side puts its bearing opposite Y's.
The two exits near Y must occur in traversal order, first then
second, between the L and K exits. The opposite order would give
alternating endpoints of two disjoint arcs inside the disk.
Thus the first exit is lower in the r direction. More explicitly,
on a fixed small circle the coordinate along r increases through
the limiting Y exit. The two arcs along XY keep that transverse
order to the midpoint of the arc, since they are disjoint and
converge smoothly to the same short arc. Intersecting a meridian
normal to the face there reads the same order as the triangle
graphs. For a sphere centered at the actual vertex this also
follows by radial normalization of the graphs through that vertex.

## 4. Why coherent order always fails

Assume all comparisons are positive. If there are no shut hinges,
[inner §§4–6](inner.md#4-the-two-tips-beside-the-rim) give the
crossing of OW with 345. We consider every possible shut spoke.

**U shut.** Then P = A. In each actual patch write the angle of
P about OU from A as θ in (0,2π), with positive direction U × A,
using actual spokes relative to the actual center. It tends to
zero from the positive side. Indeed angles just below 2π are
blocked at U by the old link from A toward X₃, exactly as in the
radial cap test of inner §4. For clarity, starting at A−U the
old arc sweeps a fixed clockwise interval of azimuth about −U,
strictly inside the cap of radius π/3 after the first endpoint.
The new radial arc runs out to that radius. This excludes even a
sequence of arbitrarily small clockwise angles in the approximants.

Thus P lies strictly below the old OAU face in its oriented normal
direction, since (A × U)·P = −(3/4) sin θ in actual coordinates.
In §3 take X = A, Y = U. The first strand is higher. This would
give (A−U/2)·d ≤ 0, whereas inner §4 gives a lower bound of .68.
Reflection excludes V shut as well.

**P shut.** Then W = U, so Q is a common neighbor of O,U,V.
By §2 it is T. Project along d as in inner §4, writing lower-case
letters for projected spokes. Since U and V are open, the same
tip proof gives

    pₓ < −|pᵧ|,    qₓ < −|qᵧ|,    P_z, Q_z < −.98.

Now uₓ > 0 and det(u,p) = 0 by the two opposite face normals.
Thus u and p are opposite rays. Their spokes both have negative
last coordinate, so d = −αU−βP for α,β > 0. Put r = U × P.
Then

    r·A = −(A × U)·d / β ≤ 0,    r·T = (U × T)·d / β > 0.

Also A ≠ P. The lower-first test of §3 applies to A,U,P,U,T.
It requires (U−P/2)·d ≥ 0, but this product is −3α/4.
Reflection excludes Q shut.

**W shut.** Then P = Q = T by §2. Again use the tip bounds above.
Since T·W = 1/2, inner §5 gives −.70 < W_z < −.30 and |W_h| > .714,
where the subscript h here denotes horizontal coordinates.
The projected w is nonzero and collinear with p by the opposite
normals. On the same ray it lies in the left cone, giving
Wₓ < −.44 and the forbidden crossing with 345 by inner §§5–6.
On the opposite ray write d = −αT−βW with α,β > 0.
For r = T × W we have

    r·U = −(U × T)·d / β < 0,    r·V = (T × V)·d / β > 0.

Apply §3 to U,T,W,T,V. Again (T−W/2)·d = −3α/4 is impossible.
This finishes the coherent case.

## 5. Classifying changes of sign

There must be an even positive number of changes around O. Each
requires a shut hinge. In order along the new fan, the five
possible shut conditions are

    U        P        W        Q        V
    P=A      W=U      P=Q      W=V      Q=H.

The only compatible pairs are neighbors in this row and the
two ends U,V. Indeed U ≠ V, A·V ≠ 1/2 and H·U ≠ 1/2. No
three conditions are compatible. Hence exactly two hinges shut
and both must change sign.

The end pair cannot do this. Here P = A, Q = H. In the link
H,A,U,A,W the bearings toward H and W at A are distinct since
W·H = 1/2. Both differ from the bearing toward U since H·U < .02
and W ≠ U. Intersect both copies with the **same** small sphere
about the limiting center. They give disjoint simple links tending
arc by arc to the limiting link. Look only at the two strands
along AU in each copy. At the A end the two first strands must
be grouped together and the two returning strands together, by
their exits to H and W and noncrossing in a small end disk.
At the U end each copy joins its own two strands. These joins
force nesting, since alternating endpoints would cross. Thus the
physical order of the two copies on the returning strands is
opposite to that on the first strands. Their oriented signs agree.
As in the [band comparison in triples §2](../../triples.md#2-what-can-happen-at-a-triple),
one can read the orders on a transverse meridian at the midpoint.
The graphs have slopes tending to zero, so their order on that
meridian agrees with their height order on the common projection.
This rules out a change at U.

For adjacent changes only the intervening face is negative.
After reflection the pair is U,P or P,W. In both cases W = U
and Q is a common unit neighbor of O,U,V. The positive OQV
comparison rules out R. This proves the list.

## 6. Opening both double folds exactly

Take the true old eight-face band of [fourchain §2](fourchain.md#2-exact-equations-and-the-projection)
in the frame of inner §2. Include the two reduced faces OUT and
OTV. The checker verifies that all ten faces project to positive
double area above .01 and tests all 45 pairs using supporting
edges as in fourchain §2. Thus the reduced placement is a graph.
The two limit maps in §1 have this same image, with one face
traversed three times.

Let Rot(S,s) denote positive rotation by s about the unit vector
S through O. For small s > 0 use the following exact choices.

| Pair | P(s) | W(s) |
| --- | --- | --- |
| U,P | Rot(U,s) A | Rot(P(s),−s) U |
| P,W | Rot(U,s) T | Rot(P(s),s) U |

Use Q(s) equal to the southern common tip from §2 with W(s)
in place of U. All four triangles have exact unit edges.
For example U·P(s) = 1/2 and the second rotation preserves this
product with P(s). The velocities at zero are

    p′ = U × P(0),    w′ = p′ in the first row, −p′ in the second,
    q′ = −(T·w′)/(U·(V × T)) (V × T).

For the last formula differentiate the three sphere equations.
The denominator is bounded away from zero by §2.

**Why the opened faces are embedded.** The following finite test
proves this for every sufficiently small positive s, without a
numerical choice of opening angle. Compare every new triangle f
with every old one g and every previous new one. A limiting vertex
is named by its reduced label, so W has label U and Q has label T.
Let C be the set of common reduced labels of f and g. If these
are all actual shared vertices, strict projected separation persists
by the support tests. Otherwise find a vector n perpendicular to
the differences of the points in C, with

1. n·(a−b) > 0 at zero for vertices a of f, b of g whenever
   at least one of the two labels is outside C,
2. n·(a′−b′) > 0 whenever the vertices are distinct in the domain
   but have the same reduced label.

Here a,b stand for the respective positions. To see sufficiency,
for each common label take the midpoint of its two moving copies.
Project n orthogonally off the span of differences of these
midpoints to get n(s). This tends to n since a common edge or
triangle is nondegenerate at zero. Now every midpoint has the same
height along n(s). By condition 2, each split pair has its f
vertex strictly above this level and its g vertex strictly below
for small s > 0. An unsplit pair stays at that level. Condition 1
keeps all remaining differences strictly positive. Thus the only
possible intersections are on the actual common simplex, by taking
products of barycentric weights.

The replay uses rational seed vectors, projecting off a common
unit edge or selecting a signed normal for a common triangle.
It checks the strict signs by outward interval arithmetic. The
numbers of pairs requiring this test are

| Pair | Common point | Common edge | Common triangle |
| --- | ---: | ---: | ---: |
| U,P | 3 | 6 | 3 |
| P,W | 4 | 4 | 3 |

The same checks work in the reflected reading. In particular the
construction tolerates small variations of the old geometry.

## 7. Infinitely many disjoint copies, including on the lifted path

The reduced graph and all its distinct vertical translates are
pairwise disjoint. Choose heights 2⁻ʲ for j ≥ 1. Each translated
compact graph has positive distance from the union of all the
others, since including height zero makes the remaining set of
heights compact. Around each use a neighborhood of radius less
than a third of this distance and less than 2⁻ʲ. Choose s > 0
separately in each neighborhood by §6. The resulting embedded
copies are pairwise disjoint and converge to the required limit.

For the eleven-occurrence path of inner §2 we must also separate
the repeated occurrences of the old vertices. Use [fourchain §§3–5](fourchain.md#3-independent-shifts-on-countably-many-cuts)
to take an embedded lift of the old band as close to its projection
as desired. Nine consecutive faces along its lifted strip have
exactly the prescribed incidences. Use the actual O as origin and
form T and the rotations from the actual U,V,A. The old patch
is already embedded. None of the labels repeated in this path
(3,4,5 modulo eight) occurs among O,U,V,A,H or the new vertices.
Thus the checks of new faces against old ones apply unchanged,
using each occurrence separately within its reference box.
Choose the old approximation and then the opening small enough
to stay in the designated translated neighborhood. This proves
attainability also without closing the strip in any approximant.

**Consequence for traces.** With the hypotheses of the [change
theorem](../../triples.md#4-consequence-for-the-whole-plane), a
change forces an endless zigzag mapped to one triangle. Hence
a line-free trace cannot carry this completed corner even with
shut hinges. The local examples here do not show that the forced
zigzag can continue through complete neighboring stars.

Run the checks from this directory in order.

    python3 -BS fourchain.py
    python3 -BS inner.py
    python3 -BS shut.py
