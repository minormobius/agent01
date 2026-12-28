# A surface of fives and sevens under the flat zigzags

28 December 2026 · Proof draft for independent review

[First-ring theorem](returns.md) · [Changes follow flat zigzags](triples.md) ·
[Finite checks](quotient.py) · [Explore the return](https://proofs.mino.mobi/seven/explore/returns)

## Statement

Take arbitrarily many pairwise disjoint embedded copies of growing
disks of the regular {3,7} plane in three-space. All the copies at
each stage approach one and the same limiting map L, uniformly on
each fixed ball. All faces are unit equilateral. The limit may have
coincidences. Section 1 explains why any infinite embedding supplies
such limits.

After selection there is a connected oriented triangle surface K,
without boundary, with **five or seven triangles at each vertex**.
The map L factors through K, isometrically on each individual face.
K is an abstract gluing of triangles with a possibly noninjective
map to space. We do not assume a simplicial complex with distinct
vertex sets for distinct triangles.

* The preimages of vertices of degree five are exactly the vertices
  on endless flat zigzags. Each zigzag maps onto a single face.
* At every other vertex the seven triangles map around a seven-star
  once. On a zigzag the three consecutive central triangles map to
  one sector of a five-star. The other four sectors occur once each.
* Whether a first-ring vertex belongs to another flat zigzag
  repeats every three steps along the original zigzag.
* If no W tip of any flat zigzag lies on a flat zigzag, the shift
  by three along **any** one is a symmetry of the **entire limiting
  map**. This permits contacts at E tips. Without this hypothesis
  we obtain the surface and the first-ring conclusions.

This concerns an infinite multiplicity limit. It does not assert
periodic positions in an embedding, equal motions on different
preimages, compactness of K or existence of an embedding.

**Follow-up.** [The two-path argument](one_line.md) rules out a second
line in these limits, removing the hypothesis on W.

## 1. Why this is a relevant limit

Root the tiling at a vertex with a marked incident flag. In a
hypothetical infinite embedded plane consider roots within graph
radius k. For any fixed r, greedily keeping roots at pairwise
distance greater than 2r loses at most a constant factor depending
on r. Their r-balls are disjoint. The roots grow exponentially in
number, and their positions are within Euclidean radius k of the
initial vertex. Bin these positions into cubes of side ε. There
are O(1+k³) bins at fixed ε. Bin the finitely many relative
coordinates of an r-ball as well. They lie in a bounded box
depending only on r. Roots in a common bin now agree to within
2√3 ε at each corresponding vertex without individual translations
or rotations.

For each n use r = n and ε = 1/n and take k large enough to obtain
at least n copies together. Translate the entire group once.
A diagonal subsequence gives L on the plane, by boundedness at
every fixed index. The same argument works on arbitrarily large
embedded disks, using inner roots whose r-balls are complete.

At fixed r, ε and multiplicity m there is a stronger count. In a
bin unable to supply m disjoint r-balls a maximal 2r-separated
set has fewer than m roots. Its 2r-balls cover all the roots in
that bin. Thus **at most O(1+k³) roots** in the whole graph ball
belong to such bins, with constants depending on r, ε and m.
This counts roots without weights. No estimate on the fraction
of a gap-weighted sum is implied.

## 2. Comparing faces through many copies

Every face has a limiting triangle of positive area. Compare faces
with the same limiting image by height over its centroid in one
fixed normal direction. Distinct faces are strictly ordered there
for sufficiently late stages. The comparisons are consistent on
each fixed finite set by embeddedness, including when faces of a
single copy share an edge.

Arrange for the order pattern on any fixed finite list to stabilize
and to depend only on the order of the copy indices. For clarity,
color a pair of copies in increasing index order by all comparisons
on the list within each copy and between the two. There are finitely
many colors. Finite Ramsey selection gives a homogeneous sublist of
arbitrary prescribed length. Increase the test lists and required
lengths together and pass to a diagonal subsequence. Single-copy
comparisons stabilize too, by using interior indices. Use rational
indices as notation for these patterns. Any finite calculation with
them holds in sufficiently late members of the selected sequence.

For faces f,g with identical image use the following equivalence.
Choose the normal so that copies fᵢ increase in height with i.
Require for every i < j

    {fᵢ, gᵢ} < {fⱼ, gⱼ},

meaning both members on the left lie below both on the right.
Call this one class. It is symmetric and reflexive. For transitivity
use an intermediate index t between i and j. For example if f,g
and g,h are equivalent, fᵢ < gₜ < hⱼ and hᵢ < gₜ < fⱼ.
Thus a class has an ordered normal pointing toward later copies.
It has three corner positions and three specified edge positions.
Equal images alone do not define a class.

Orient the source plane. Give a face sign + or − according as its
oriented normal agrees or disagrees with its ordered normal. These
are exactly the comparison signs for a pair of copies in index order.

## 3. Edges at which the sign changes

Here we use the [earlier pleat result](triples.md#4-consequence-for-the-whole-plane),
including its cited one-corner result. It applies to any two selected
copies since they are disjoint, approach the same whole-plane map
and have stabilized signs. Changes run on endless flat zigzags.
Conversely every endless flat zigzag consists of changes. Indeed
the [six-position comparison](returns.md#3-two-chains-move-in-blocks-of-three)
holds in every fixed window for late stages. Physical orders are
the same on all central faces, whereas source orientations alternate.
By [the exterior angle bound](returns.md#1-the-third-triangle-must-open-outward)
these lines share no vertices.

Across a change the two incident faces are in the same class.
Their images coincide and both increase in the same physical
direction. The two intervals between adjacent levels for two
copies cannot alternate at the common crease and cannot nest by
the common order. Equivalently apply the three-position block
comparison along the line. Transitivity puts the entire line of
central triangles in one class.

Call an edge of a source face ordinary if the face sign does not
change across it. This includes some edges folded fully shut.
For **each** of the three edge positions of a class there is
an ordinary representative. Indeed a face outside a line has
all its edges ordinary. On a line, the ordinary edge of Fᵢ is
Vᵢ Vᵢ₊₂. It visits all three positions in three steps.

## 4. The other face across an ordinary edge is well defined

Fix two representatives f,g of the same class with the same
ordinary edge position. Denote their respective neighbors there
by u,v. We prove u and v equivalent. Throughout use a small disk
perpendicular to the limiting edge at its midpoint as in
[the transverse comparison](returns.md#2-reading-a-transverse-disk).
Ordering a group of faces on the incoming ray at the disk boundary
is equivalent to ordering over the limiting centroid. This also
holds on each outgoing ray separately.

**Both open.** If the two outgoing directions differed they would
separate the incoming positions of f from those of g in every
comparison across different copies. This contradicts fᵢ < gⱼ
and gᵢ < fⱼ for i < j. Thus the outgoing triangles coincide in
the limit. Noncrossing carries the order of the incoming groups
to the outgoing groups with compatible normal, proving the claim.

**One shut.** Suppose f turns back into u. The source orientations
are opposite on the common limiting triangle, and this is an
ordinary edge. Thus uᵢ decreases while fᵢ increases. Either fᵢ < uᵢ
for every i or uᵢ < fᵢ throughout. In the first case take i < j < k.
Then

    fᵢ < gⱼ < fₖ < uₖ < uᵢ.

So gⱼ cannot escape through an open edge. In the other case use
k < j < i, which gives uᵢ < uₖ < fₖ < gⱼ < fᵢ. Thus v must also
be a turn back.

**Both shut.** Suppose fᵢ < uᵢ and vᵢ < gᵢ. For d < i < j < k we
have vⱼ < v_d < g_d < fᵢ and gⱼ < fₖ < uₖ < uᵢ, with fᵢ < gⱼ.
The two joins therefore alternate, which is impossible. Exchanging
f,g handles the other disagreement.

With both turns to the higher side, fᵢ < gⱼ < uᵢ for i < j, using
a later k as above. Nonalternation then gives vⱼ < uᵢ. Interchanging
the two representatives gives uⱼ < vᵢ. This is precisely equivalence
with the normal reversed. The lower side follows by reversing the
normal and the index order simultaneously. Only comparisons between
different copies were needed at the crease.

Thus we have a unique neighbor, with a unique endpoint matching
by the two spatial labels. Crossing back gives the original class.
Neighbors are distinct, since at an open edge their images differ
and at an ordinary shut edge their ordered normals are opposite.
The ordered normals orient the two faces compatibly, by the equal
source signs along the representative edge.

## 5. The link at a glued vertex

Take one triangle for each class. Glue along the ordinary edge
matchings from §4. Each corner has two incident edge positions.
Walking across one and leaving by the other defines the walk
around its glued vertex. More explicitly the link graph has a
node per triangle corner at that vertex and one connection across
each of its two incident edges. It is connected by the definition
of vertex equivalence. It has degree two and no loops by §4.

Follow the seven source faces around a vertex. Off a line every
step crosses an ordinary edge, and each face is entered and left
by different edge positions. On a line three consecutive faces
give the same corner of the same triangle class. Compress them
to one step. The outside spokes of this triple have the **two
different** labels A,B of the [cyclic list](returns.md#1-the-third-triangle-must-open-outward).
So in this case too the walk always leaves by the other edge.

This gives a closed walk without immediate reversal of length
seven or five. A connected degree-two graph admitting such a walk
is a cycle whose length divides the walk length. A loop is excluded
and both lengths are prime. The link is therefore a single cycle
of precisely the prescribed size traversed once. In particular
one glued vertex cannot have both types of preimage. This proves
the surface assertion. Connectivity follows from the connected
source. The image positions define a continuous map on K and
the indicated vertex and triangle maps give the factorization.

All ordinary neighbors of corresponding Fᵢ and Fᵢ₊₃ are now the
same classes at the same edge positions. This identifies Gᵢ and
Gᵢ₊₃. The edges to H and J are open by the first-ring theorem,
so the same conclusion holds there. Therefore paired W and E
vertices agree as **vertices of K**, and their degrees agree.
A tip lying on another line forces the same kind of incidence
at every translate of that index by three. This is stronger than
equality of their positions in space.

## 6. A sufficient condition for a global shift

Assume no W tip is on a line. At every degree-five corner in K
read the degrees of its neighboring vertices in cyclic order.
The first-ring description gives, up to starting point and direction,

    5, 5, 7, d, 7       with d equal to 5 or 7.

Hence exactly one pair of consecutive neighbors both have degree
five. The sector they delimit is the compressed central sector.
A source face is central exactly when its class is this distinguished
sector at one of its corners. This is because at a source vertex
on a line only its three central faces traverse that sector, and
a vertex off the lines has degree seven downstairs.

On a chosen zigzag let T be the combinatorial symmetry sending
Vᵢ to Vᵢ₊₃. It exists by flag transitivity of the regular tiling,
matching an ordered central triangle to the ordered triangle three
steps ahead. The continuation is forced along the strip. The
classes and corner labels of the entire strip are T-invariant.

Propagate this assertion across edges. From a matched noncentral
face every edge is ordinary in both copies, so §4 matches the
neighbor and its labels. If that neighbor is central, its mate
is central too by the distinguished sector test. We have entered
through the unique ordinary edge of both. The other two edges
are changes. Across either, the neighboring triangle is in the
same class with the third label forced. Its next changed edge
is also determined: the turn must alternate at consecutive ends
of the zigzag. More explicitly if the entered central face is
Vᵢ Vᵢ₊₁ Vᵢ₊₂ with ordinary edge Vᵢ Vᵢ₊₂, the next changed
edge after Vᵢ₊₁ Vᵢ₊₂ contains Vᵢ₊₂ and the new vertex.
Thus whole strips match in both directions. Their ordinary sides
lead back out by §4. Induction along finite face paths proves

    L(Tv) = L(v)     for every vertex v.

The assumption concerns W, the apex across a central base.
An E-to-E contact alone does not violate it. When W belongs to
another line, the distinguished sector test can become ambiguous.
No global shift conclusion is claimed in that case.

## Replay and open issues

Run `python3 -BS quotient.py` with Python 3.10 or later to check
the finite order implications for turn backs, the two link
lengths and the distinguished sector test. The compactness and
geometric arguments are mathematical ones. The global conclusions
use the prior pleat theorem as specified in §3.

This is a structural reduction for many-copy limits. It does not
transport the gap to the nearest layer to K or prove a growth
inequality there. In particular the [weight issue](https://github.com/minormobius/agent01/blob/8a861845/seven/lab/forever/halves.md)
remains. The reduction also leaves open the possibility of a
surface with no flat lines at all.
