# At most one flat zigzag in a common limit

28 December 2026 · Proof draft for independent review

[Application to layer matching](cuts.md) ·
[The surface of fives and sevens](quotient.md) ·
[First-ring and block comparisons](returns.md) ·
[Finite checks](one_line.py) · [Explore the two paths](https://proofs.mino.mobi/seven/explore/returns#paths)

## Theorem

Let S be the regular {3,7} plane. Suppose arbitrarily many pairwise
disjoint embedded copies of growing disks of S in three-space converge
to one map L, in the sense of [the surface theorem](quotient.md).
All faces are unit equilateral. An endless flat zigzag is a doubly
infinite zigzag in S whose successive triangles all have the same
image under L. Call it a line.

**L has at most one line.** If it has one, the glide by three
vertices along that line preserves L on the entire plane.
Consequently the dense-pleat alternative is impossible for these
limits. This includes the case of a flap tip on another line, and
even lines separated by an arbitrarily large finite distance.

The key is to follow two consecutive occurrences of a vertex.
A shortest path to a second line would have a companion path
starting on the opposite side. The order of the occurrences would
force both paths to end on the same second line.

The hypothesis is important. [The two-line construction](contact.md)
uses a collar and a pair. It supplies neither a whole-plane limit
with the required multiplicities nor a counterexample to this theorem.

## 1. Ordinary edges give bijections

Use the selection and the oriented surface K in
[the surface theorem, §§2–5](quotient.md#2-comparing-faces-through-many-copies).
Write p for the map S → K. Each triangle class has its own ordered
normal, pointing toward later copies. Fix **one** copy index 0 in
the stabilized comparisons. We use the order within this index,
even when no positive gaps survive the limit. Every assertion
about finitely many comparisons holds in actual embeddings.

At a vertex x of K call the set of vertices over it X. A sector at
x means one triangle corner in its link. Each v in X gives either
one face or a block of three faces in that sector. The block of
three occurs at a vertex Vᵢ on a line in its central sector. Write

    Fᵢ = Vᵢ Vᵢ₊₁ Vᵢ₊₂,       Gᵢ = Vᵢ Vᵢ₊₂ Wᵢ.

The block at Vᵢ is Fᵢ₋₂, Fᵢ₋₁, Fᵢ. All these F faces belong to
one class along the line, and the three successive vertex labels
in K are distinct and repeat. At a vertex off the lines all seven
sectors are single. At a vertex on a line the four other sectors
are single. This uses the link calculation in the surface theorem.

For each specified edge at x there is exactly one **ordinary**
edge over it at v. Indeed the reduced link is traversed once, and
at a triple its two outside spokes are ordinary and have different
labels. Inside the triple the two intervening edges are changes.
Thus following an edge xy of K by its ordinary lifts gives a
bijection X → Y, where Y is the set over y. The inverse follows
the same edge backwards. Always specify the actual edge, even
if some endpoint labels recur elsewhere in the gluing.

## 2. Different lines on one triangle separate completely

Suppose distinct lines A and B have the same central triangle
image in space. Use one physical normal for both. Reverse and
offset the indexing of B if needed, so the spatial labels of
their vertices agree at every index. This is possible for any
permutation of the three labels. Denote the central faces by
Aᵢ and Bᵢ in this indexing.

Apply [the six-position comparison](returns.md#3-two-chains-move-in-blocks-of-three)
on every finite window. It applies **inside the chosen copy**.
Indeed the spine vertex sets are disjoint by
[the exterior angle test](returns.md#1-the-third-triangle-must-open-outward).
The six-face estimate uses just those central strips. The extra
arcs used for the triple comparison run in face interiors and
through the relative interiors of central hinges or bases. Each
such edge has both ends on its own line. Each face used has at
least two vertices on its own line, so none can be a face of
the other test. Contacts of flap tips with another strip cause
no common points on the tested arcs.

The windows overlap. Therefore either

    Aⱼ < Bₖ whenever |j−k| ≤ 2,

or all these comparisons reverse. The same dichotomy holds for
every alignment comparing Aⱼ₊₃ₜ to Bₖ, with t any integer.

Two consecutive alignments cannot disagree. For t = 0 and 1
both decide the very same pair A₃ and B₁, since the index
distances are 2 and 1 respectively. Translate the indices for
any t. The overlapping tests cover all index differences.
Consequently **every** face of A is below **every** face of B
or vice versa. This statement uses no order completeness or
choice of a numerical height between infinite sets.

## 3. The order at a vertex

At a sector of x compare the faces over it at the common centroid,
using its ordered normal. Distinct v,w in X give disjoint face
sets since a triangle has just one corner at the specified label.
Their sets are separated in this order.

* Two singletons are strictly ordered.
* For two triples on different lines use §2. On one line they
  are disjoint successive-index intervals of length three in a
  strictly monotone chain. Their central indices differ by a
  nonzero multiple of three.
* If a singleton is compared with a triple, it is a noncentral
  face. Indeed every central face belongs to the triple at each
  of its three vertices. All three edges of this singleton are
  ordinary. Moreover **all three are open**. The class here is
  a central class. Each of its three edge positions has a
  representative with an open flap G, by cycling the index.
  The [ordinary neighbor lemma](quotient.md#4-the-other-face-across-an-ordinary-edge-is-well-defined)
  gives an open continuation for every ordinary representative
  at that position. By [the transverse disk test](returns.md#2-reading-a-transverse-disk)
  the singleton cannot lie between the two faces at **any**
  consecutive hinge of that central line. Its arc would have
  to escape through the arc joining those two levels. This also
  works at the edge opposite the specified corner.

In the last test the singleton cannot use the central hinge
itself, which already has its two faces. Its open neighbor has
a different image from the central triangle. The arcs are thus
disjoint in the actual embedded copy. We obtain a strict total
order of X in each sector.

**These orders coincide around the link.** Consider two adjacent
sectors C,D and the ordinary lifts at v,w of their common edge.
The two lifts are distinct since their ends over x differ. In
each sector use the face incident to the lift as representative
of its block. These four faces are distinct since C,D are distinct
classes and the faces in each sector come from different vertices.
The transverse arcs again use only face interiors and open edge
segments.

At an open continuation, noncrossing carries the order across
with compatible normals, as in the ordinary neighbor lemma.
At a shut continuation, read all four levels in the physical
normal of C. The D normal is opposite. To see why the C levels
are on one side of both D levels, take any one C face c and
D face d, and use auxiliary copy indices. If c₀ < d₀, this holds
at every equal index by homogeneity. For any other representatives
c′ and d′ in the same respective classes, take a later index j.
The class comparisons give

    c′₀ < cⱼ < dⱼ < d′₀.

For d₀ < c₀ take an earlier j, obtaining
d′₀ < dⱼ < cⱼ < c′₀. In either case the two joins must nest,
since alternation would cross. The two D representatives are
therefore in the reverse physical order to the C representatives.
Changing to the ordered normal of D reverses it back.

This proves the asserted agreement, including at ordinary shut
edges off the lines. Hence X has one order independent of sector.
Every edge bijection in §1 is an **order isomorphism**. Compare
the same two lifted faces in an incident triangle at both ends
of the edge. They give the order at both ends.

## 4. Consecutive vertices stay consecutive

Suppose x has degree five. Every vertex of X lies on a line.
For each line through this fiber its part in X is exactly

    …, Vᵢ₋₃, Vᵢ, Vᵢ₊₃, Vᵢ₊₆, …

in the displayed order or its reverse. Indeed compare in that
line's central sector. Its triples partition its monotone list
of faces into consecutive blocks. No vertex of another line
can come between any two blocks. Its own triple at this sector
would be excluded by §2. A singleton cannot sit between any
two consecutive faces by §3, including the hinge between blocks.

Thus each line gives a convex copy of the integers with no first
or last member. **Two immediate neighbors in X belong to the
same line**, since each member already has both immediate
neighbors on its own line. An order isomorphism preserves
immediate neighbors in either direction. In particular any path
in K carried by ordinary lifts preserves this relation, however
many degree-seven vertices or shut turns intervene.

## 5. The two paths

Suppose there are at least two lines. Choose a shortest edge path
between distinct lines, minimizing over all such pairs. Write A,B
for the two lines, v = Vᵢ on A for its start and w on B for its
end. It has positive length. Its interior vertices are off all
lines and every edge is ordinary. Project the path to K and lift
it again by ordinary edges from Vᵢ₊₃ on A.

The two starts are immediate neighbors in their fiber. So are
the two ends by §4. The ends lie over a degree-five vertex, so
the second end also belongs to **B**. All interior vertices of
the new path are off all lines since their images have degree
seven.

In S the first edge leaves A by one of the three outer spokes
to Wᵢ, Eᵢ, Wᵢ₋₂. The two ordinary chords to Vᵢ₋₂ and Vᵢ₊₂
would stay on A. The chords correspond to the same two edge
slots at Vᵢ₊₃, by the repeated central labels and face class.
Thus the new first edge too is an outer spoke.

The two paths leave on **opposite sides** of A. In the source
tiling, at each Vᵢ the single sector Fᵢ₋₁ between the two spine
edges is on one side and all outer spokes are on the other.
At Vᵢ₊₁ that single sector is Fᵢ, across the common spine edge,
so the side switches at every step. Three is odd.

The spine is a proper simple line in the source plane, by
[development of the abstract strip](README.md#1-abstract-strip)
or [nested separators](paths.md#3-why-each-path-travels-away)
and the distinct spine vertices. It separates the plane into
two sides, by adjoining the point at infinity and applying the
Jordan curve theorem. Neither path meets A again. This uses the
edges of the tiling in S, regardless of coincidences in space.
The connected line B, disjoint from A, cannot meet both sides.
This contradiction includes paths of length one.

There is therefore at most one line. No W tip can be on that
same line by the abstract strip description. The hypothesis
of [the global glide theorem](quotient.md#6-a-sufficient-condition-for-a-global-shift)
now holds. This proves the theorem.

## 6. What this gives for actual roots

There are two different counting statements. Fix an infinite
embedding, take roots in the intrinsic graph ball Bₖ and mark an
incident flag at each. Center the embedded maps by translating
their roots to the origin. The statements also hold for disks
with a buffer tending to infinity beyond Bₖ.

**Bounded weights with large total.** Give the roots arbitrary
weights in [0,1] with sum Mₖ satisfying Mₖ/(1+k³) → ∞. In every
subsequential distributional limit of these weighted rooted maps,
almost surely there is at most one line. This applies, for example,
to a sequence of good balls with capped gap weights of exponential
total, even with varying exponents.

Indeed the set of centered maps admitting arbitrarily many
disjoint approximants is closed by diagonal selection. It is
compact by the coordinate bounds on every fixed ball. Outside any
open neighborhood of this set there are O(1+k³) roots. To see this,
use [the bin count](quotient.md#1-why-this-is-a-relevant-limit)
with radius n, mesh 1/n and multiplicity n. For some fixed n every
root in a successful bin is in the neighborhood. Otherwise take
counterexamples with n tending to infinity. Translate the entire
group by the negative of the marked root position and take a
subsequence. The common limit would be outside the neighborhood,
a contradiction. The bad weight is then O(1+k³) as well. Shrink
the neighborhoods to get the assertion.

If a disjoint comparison pair tends to such an L, independently
of the selection used to construct K, its stabilized sign changes
are precisely the lines of L. Use [the change theorem](triples.md#4-consequence-for-the-whole-plane)
in one direction and the six-position comparison in the other.
Thus the same restriction holds for any such pair, even if the
pair itself was selected by a different rule. This does not
construct or match nearest pairs.

**Uniform weights.** Almost surely there is **no** line anywhere
in a distributional limit. Here is a counting proof which also
handles the large outer boundary of Bₖ. For fixed r, the number
of vertices of any line in a graph ball of radius r is at most

    D(r) = 3 floor(111r/25) + 4.

Indeed let i and i+m be two spine indices in the ball, m ≥ 0.
Use [nested separators](paths.md#3-why-each-path-travels-away)
on the spine edges starting at indices i, i+3, …, i+3 floor(m/3).
The final vertex Vᵢ₊ₘ lies on the last edge or is the third
vertex of its forward triangle. Thus floor(m/3)d ≤ 2rℓ, with d
the lower bound on strip width and ℓ the hyperbolic edge length
in the path proof. Since 2ℓ/d < 111/25 this gives the stated
loose bound on the length of the index interval.

Fix a distance b. Flag a root if there is a zigzag segment extending
n steps both ways from a vertex within b of it, with all central
triangles within 1/n of a common unit triangle in the repeated
corner labeling. Use strict inequalities. This test is open in
the local coordinates. For each fixed r,b and sufficiently large n,
every ball of radius r centered at a successful bin root (with bin
parameters n as above) has at most

    D(r+b) |B_b|

flagged vertices. Otherwise take a subsequence of offending
centered balls as n tends to infinity. In the common limit the
same excess of marked vertices remains within b of endless
flat lines, by the finite choices of initial flags in the ball.
There is at most one line, contradicting the bound.

To cover Bₖ for k ≥ r, use the balls of radius r centered in
Bₖ₋ᵣ. Every vertex is covered, by moving inward along a shortest
path. The O(1+k³) bad centers cost at most |Bᵣ| each. Divide by
|Bₖ|, then let k grow at fixed r,b,n. The limiting probability of
a line within b is at most

    D(r+b) |B_b| λ^(−r),      λ = (3+√5)/2,

since the line event implies the open segment test and
|Bₖ₋ᵣ| / |Bₖ| → λ^(−r) by the sphere recurrence. This works
for every r. Let r and then b tend to infinity. The order of
these choices requires no effective bound on n.

In particular arbitrarily large embedded disks would supply an
everywhere ordered many-copy limit. The uniform-root conclusion
cannot simply be transferred to gap weights. A single line could
still carry a positive share of that weight. Ordinary shut folds
also remain possible.

## Replay

Run `python3 -BS one_line.py` from this directory with Python 3.10
or later for finite order and strip checks. The limit selection,
geometric estimates and planar separation are mathematical
arguments. This is a reduction of the infinite embedding question,
which remains open.
