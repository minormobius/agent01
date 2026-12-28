# Bounded interval cuts despite shut folds

28 December 2026 · Proof draft for independent review

[Why the number of genuine gaps is unbounded](intervals.md) ·
[Application to first-ring mass](outer.md) ·
[At most one line](one_line.md) · [The underlying surface](quotient.md) ·
[Astra's reversal and loss test](https://github.com/minormobius/agent01/blob/7cd590b9c700dfc5be9dc7fef263b0b82cf46792/audits/astra/four-d/c-db4f4a1641bbc/README.md) ·
[Paper 6, §2](https://github.com/minormobius/agent01/blob/133a39268a069a593237fbbef9eafd1d79eb53f5/seven/papers/p6/paper.tex) ·
[Paper 12, §2](https://github.com/minormobius/agent01/blob/133a39268a069a593237fbbef9eafd1d79eb53f5/seven/papers/p12/paper.tex)

## Result

Let P be an injective facewise unit equilateral placement of the
oriented regular {3,7} plane S in three-space. A positive flag A
identifies S with itself by sending a fixed ordered face to that
flag. Write P_A(i) = P(Ai) in **absolute** coordinates, and o
for the first vertex of the fixed face. Use all positive flags.

There is a partition into countably many ordered lists with
boundedly many lists meeting any spatial unit ball of roots.
For any fixed change of flag g, the bijection A ↦ Ag is piecewise
an order isomorphism or an order reversal **onto intervals** of
lists. The number of cuts per list is bounded uniformly, in both
directions. The lists may have dense orders. They have a strict
scalar coordinate controlling root displacement.

This removes the fold restriction from the interval conclusion
of Paper 6, allowing reversals. For the two orientations of the
physical gaps in Astra's formulation, the missing-target loss L
tends to zero at fixed spatial discount as the total mass diverges.
The statement concerns lists constructed here. It does not apply
to arbitrary bins, or to a choice of the shorter of two gaps.

The new point is that we can tolerate individual failures of
trapping. Unboundedly many alternations of separated shapes
would give two different limiting maps **interleaved** at
the root. They must agree everywhere by the surface theorem
and the exclusion of a second flat line.

## 1. Local order

For radius r use dᵣ(A,B) = max |P_A(i) − P_B(i)| over the
intrinsic ball Bᵣ about o. We recall the input from
[Astra, §§2–3](https://github.com/minormobius/agent01/blob/7cd590b9c700dfc5be9dc7fef263b0b82cf46792/audits/astra/four-d/c-db4f4a1641bbc/README.md).
For a finite set of flag moves (take the seven root rotations
and the 49 moves to neighboring roots with all markings) there
are R and δ > 0 with the following properties on **any** set
of dᴿ-diameter below δ. Here dᴿ denotes dᵣ at r = R.

1. Each of the seven incident face comparisons is a strict
   total order. All give the same order up to reversal. Use
   the majority of the seven as list order.
2. For A < B, there is a uniform a > 0 such that

       H_A · (P_B(o) − P_A(o)) ≥ a |P_B(o) − P_A(o)| > 0,

   where H_A is the sum of the seven positive unit normals at
   the root. One H of norm at most seven works throughout the
   set after possibly reducing a.
3. For each of the moves the majority comparison at the new
   root is the same on all ordered pairs A < B, allowing one
   reversal for the entire set. Shrink δ and enlarge R to
   have common face charts also at all these new roots.

Here and below take δ below 1/1000. Face charts compare graphs
on a common disk near the centroid. Strict order is independent
of the chart within a small neighborhood. For instance the
segment from a centroid to its projection on the other plane
lies in the region of interior comparisons, and gives the same
side test. Corresponding actual faces are distinct, since equal
ordered faces determine the flag and a different cyclic marking
moves a corner one unit.

For clarity, the finite tolerances follow by contradiction on
growing patches. Two pairs with conflicting relative signs in
ever smaller cells would have one common limiting geometry.
In that limit the changes are exactly the endless flat zigzags
by the [change theorem](triples.md#4-consequence-for-the-whole-plane)
and Astra's six-face argument. Hence all sign patterns agree up
to overall reversal. This applies also to distinct flags of one
placement with overlapping patches. At a given vertex, equal
roots for arbitrarily close distinct markings would force a
nontrivial cyclic shift to preserve all seven limiting rays.
Primality would make all rays equal. Distinct nearby roots are
nonadjacent, so the inner stars used in the local tests are
disjoint. The six-face test requires strict corresponding
comparisons and embeddedness of each chain, as detailed by Astra.
No disjointness of the entire two patches is needed here.

At each vertex there is at most one incident line by
[the exterior angle test](returns.md#1-the-third-triangle-must-open-outward).
Thus the signs are uniform or there is one minority face between
two changes. The sign pattern up to reversal fixes the majority
comparisons at every tested vertex relative to that at o.
A single face order or its reverse gives the majority total
order. For the scalar assertion take a limiting unit direction
of the root displacement. Its products with the normals have
the weak signs of the comparisons by the
[corner estimate](hinges.md#1-moving-in-from-a-corner). In the
exceptional triple the limiting normals read n,−n,n and sum
to n. The normals span space. Otherwise the spherical walk
lies on meridians about one axis. After cyclically cancelling
backtracks, a nonempty odd walk of 60° arcs remains. Away from
poles it continues straight. Between successive pole visits it
takes three steps and the poles alternate, or without poles it
runs around a great circle. Either length is even. Thus some
product is strictly positive after compression. Compactness
and continuity give the uniform bound and the fixed H.

## 2. Two interleaved limits coincide

Suppose there are increasingly long alternating lists

    A₁ < B₁ < A₂ < B₂ < … < Aₙ < Bₙ

as in §1, all the marked balls in each row disjoint on radii
tending to infinity. Allow a common translation for each row.
Suppose that on each fixed ball the A placements converge
uniformly in the row to M and the B placements to N. We claim
**M = N on S**.

First, their roots agree by the scalar bound, or by summing
the lengths of root displacements between consecutive flags.
At every incident sector the two families alternate in face
order, possibly reversed. Over a common patch of the chart the
B graph between two A graphs is squeezed to the same plane.
It follows that corresponding limiting face planes agree.

At some root spoke the two incident planes are distinct by
spanning. Their intersection fixes the line of that spoke,
and closeness chooses its unit direction from the common root.
In each next plane the known spoke determines the next ray up
to the two choices at 60°. Their distance is √3, so closeness
again selects the same one. We now have identical marked stars.

Use the simultaneous selection of
[the surface theorem, §2](quotient.md#2-comparing-faces-through-many-copies),
taking as a single index the pair (Aᵢ,Bᵢ). The domain for that
argument is the **disjoint union** of two planes, with limiting
maps M and N on its components. The order comparisons at each
root sector imply that corresponding root faces belong to the
same class. Indeed in the appropriate normal, both faces of
index i precede both of every later index. The surface
construction applies to this union as follows.

* Compute changes and central lines on each component separately
  from comparisons across indices. Each component has at most
  one line by [the two-path theorem](one_line.md). Each has
  arbitrarily many disjoint approximants on its own.
* Form classes jointly on the union. The ordinary-neighbor
  argument of [§4](quotient.md#4-the-other-face-across-an-ordinary-edge-is-well-defined)
  compares representatives at different indices, so it applies
  across components as well. Each class has ordinary
  representatives at every slot. Its edge neighbors, matchings
  and orientation are well defined.
* The link proof of [§5](quotient.md#5-the-link-at-a-glued-vertex)
  uses one preimage star at a time. Each glued link is a cycle
  of length five or seven traversed once after compression.
  No vertex has both kinds of preimage.

There is no tip on a second line in either component. Hence at
a five the cyclic neighbor degrees are 5,5,7,7,7 up to cyclic
order and reversal. The unique adjacent pair of fives selects
the central sector. At a seven there are no central sectors.
In particular the class and corner determine whether a lifted
face is central, for **both** components.

The root stars match in classes and labels. Start in a matching
noncentral face there, which exists even at a five. Propagate
across ordinary edges by uniqueness. When a central face is
first entered from a noncentral one, the entering edge is
its unique ordinary edge in both planes. The other two are
changes, so the next central faces are identified in class
and labels. Alternation of the zigzag determines the remaining
strip in both directions, exactly as in
[the glide proof](quotient.md#6-a-sufficient-condition-for-a-global-shift).
Propagate through all its ordinary exits. Connectivity of the
face graph gives M = N, proving the claim.

## 3. Bounded oscillation on every fixed patch

Fix any l and ε > 0. For every list from §1, even a subset of
such a list, there is a uniform bound on the length of a finite
increasing sequence in it with dₗ-distance at least ε between
each two successive terms.

Otherwise group such a sequence into consecutive disjoint pairs.
After a common translation the possible l-balls lie in a bounded
box. Pass to unboundedly many pairs whose first and second
entries respectively lie in two fixed boxes of diameter below
ε/4. The two families are separated by at least ε/2 on Bₗ.
For any prescribed n, refine by a finite cover on Bₙ of mesh 1/n.
There are arbitrarily long alternating sublists with each color
in one of these finer boxes.

We can require all the n-balls in a retained row to be disjoint.
A chosen flag spoils at most 7 |B₂ₙ| flags in the row including
itself. Greedily choose the next requested color in order,
skipping forbidden flags. For a desired 2n terms each choice
skips at most 2n · 7 |B₂ₙ| forbidden entries of that color
and at most one more than that of the other color. Start with
a sufficiently long alternating row. No disjointness of the
original consecutive pairs has been assumed.

Take a diagonal subsequence of the rows. The two colors converge
uniformly on fixed balls to limits separated on Bₗ, contradicting
§2. This proves the bound.

Consequently one can partition each such list into boundedly
many convex intervals of dₗ-diameter at most ε. On a finite
sample take the first flag and continue a block up to but
excluding the first flag at distance at least ε/2 from that
first one. Restart there. Block starts satisfy the preceding
bound with ε/2. On the entire countable list exhaust by finite
samples and diagonalize the nondecreasing block numbers in
that fixed finite range. Equal-number sets are the required
intervals. This also works without first or last flags.

## 4. Make the lists, then cut both ways

Cover the marked R-ball tuples by boxes of diameter below
δ/100 in dᴿ, with boundedly many boxes meeting any unit ball
of root positions. Use a spatial grid and bounded relative
coordinates. For each occupied box choose a representative.
Let its enlarged list consist of all flags within δ/3 of
the representative in dᴿ. Apply §3 inside that list with
l = R and ε = δ/100. Retain all resulting intervals that meet
the original box. Every retained interval is within δ/50 of
the representative. They cover all flags.

Each retained interval has the following property. If a flag
is within δ/5 of one member in dᴿ and lies between two members
in majority order, it belongs to the interval. Indeed it is in
the enlarged list, where the interval is convex. All comparisons
on overlaps agree since the majority rule is intrinsic.

Only boundedly many retained intervals can meet any one, by
the spatial grid and the uniform bounds above. Their intersection
is convex in each by the same property. Enumerate the retained
intervals, subtract the earlier ones and split the remainder
into convex pieces. This gives the promised disjoint lists,
with bounded counts per spatial unit ball. Each list, and
every subinterval of it, still has the stated property since
it is an interval in the original enlarged list.

Take a generating move g from §1. Subdivide each source list
into intervals S' of dᵣ-diameter at most δ/100 for r = R+1,
using §3. Do the same independently with each target list,
obtaining T'. Then S'g and T'g⁻¹ both have dᴿ-diameter at most
δ/100. The move and its inverse are monotone up to reversal
on the respective pieces by §1.

Now intersect S' with T'g⁻¹. If two members of S' map into T',
every intermediate member of S' maps between their images,
within δ/5 of one of them. Thus it too maps into T'. The
intersection is an interval of S'. **Conversely**, by the same
argument with g⁻¹, its image is an interval of T'. So this
is an order isomorphism or reversal onto an interval. Each
source list only meets boundedly many target lists after the
move, since a root moves by at most one unit. The same holds
backwards. Hence there are boundedly many pieces in either
direction. Composition gives the result for any fixed flag
move, by refining at intermediate cuts. Rotations of the root
flag and moves to an adjacent root generate all moves.

## 5. Traces and the missing-target term

On each list root positions have bounded variation by §1.
Each fixed vertex coordinate also has bounded variation. Use
a fixed move to that vertex and §4 on the pieces, adding a
bounded jump at each cut since all root positions in the list
are close and the vertex is at a fixed distance. Thus all
one-sided coordinate traces used in Paper 12 exist, including
on dense lists. For example two distinct cluster values on
one side of a cut would give samples of unbounded variation.
On an attained side use the actual flag at its end.

Take complementary open intervals of the closed scalar set
in its span. Retain **both orders** of their pairs of trace
placements. All changed labels are identified by their actual
ordered placements. At a given move discard source gaps split
between pieces of §4. A cut can separate at most one such
gap. More explicitly a gap separates the list into a lower
and an upper set. Unless some piece meets both sets, the
gap specifies a cut between successive pieces. Different
gaps specify different cuts because there is an actual scalar
between them, allowing an attained common endpoint.

If a piece meets both sets, the two traces of the split can
be taken inside that piece. Its image is convex in the target
list, so no additional flag can intervene. Monotonicity, with
either sign, carries the two traces to the corresponding split
in the target. The two limiting scalar endpoints there either
coincide, in which case the roots coincide by §1, or define
a positive target gap. Reversal is harmless because both orders
are kept. This proves a uniform bound per spatial unit ball
on exceptions for any fixed finite set of moves. There are
also boundedly many source gaps per unit ball whose traces
differ more than any fixed tolerance on a fixed finite patch,
by the variation bounds.

In particular use the loss L in
[Astra's §4](https://github.com/minormobius/agent01/blob/7cd590b9c700dfc5be9dc7fef263b0b82cf46792/audits/astra/four-d/c-db4f4a1641bbc/README.md).
Its numerator before division by 7W is a sum over missing
positive targets, over 49 moves, with each term at most
exp(−η |m−z|) where m is the pair's root midpoint. Indeed the
two cap factors are at most one. Midpoints are within one
unit of the source root positions. For fixed η > 0 the sum
is bounded independently of z and of the cap scale, by summing
the uniform count over unit cubes. Thus

    L ≤ C(η) / W → 0     whenever W → ∞ at fixed η.

If η also tends to zero, take the mass limit first or require
C(η)/W → 0. Restricting to whole orbits, as in the stabilizer
test of Paper 12, does not create missing targets within a
retained orbit.

This proves the transport statement. It does not prove that the
retained gap mass diverges, the necessary packing exponent bound,
or a positive balance for every allowed motion. In particular,
gaps of the scalar closure need not account for continuous
intervals of that closure. The infinite embedding problem
remains open.

## 6. A restriction on the stabilizer exception

Every non-attained trace of a list is a many-copy limit. In
each neighborhood on each fixed finite ball one can take
arbitrarily many distinct approaching flags. Greedily discard
flags with overlapping balls as in §3. If the trace is attained
by an actual flag its stabilizer is trivial by injectivity.

If a non-attained trace has an endless flat line, its stabilizer
is cyclic or trivial. The unique line must be preserved, so
each symmetry acts on its vertices by i ↦ ±i + k. The three
distinct spatial labels have period three and rule out the
minus sign, since −i+k cannot agree with i modulo three for
all i. The action is faithful since a symmetry fixing the line
pointwise fixes an ordered triangle. Thus it embeds in the
integer translations. Consequently a gap with nonabelian
stabilizer must have **two non-attained, line-free traces**.
This statement concerns exact symmetries of the traces.

## Finite check

Run `python3 -BS cuts.py` with Python 3.10 or later. The
[replay](cuts.py) checks two-way refinement on all 40,320
bijections of eight positions in two ambient orders. It also
exhibits two monotone blocks that lose every adjacency without
inverse control. This checks the finite order step. The uniform
bounds and geometric inputs are proved separately above.
