# Order alone allows exponentially many independent loops

29 December 2026 · Proof draft for audit · [Finite checks](order_model.py) ·
[The rate that needs explaining](rank_growth.md) ·
[What unit lengths add](order_loops.md)

**A counterexample to an order-only argument.** There is a
continuous injective realization of the abstract {3,7} plane
in three-space with all the following properties.

* The flags split into ordered lists, uniformly bounded in number
  per spatial unit ball. Every change of marking sends a whole
  list increasingly onto a whole list. Root position is
  bi-Lipschitz in the list scalar. Even the scalar changes
  are bi-Lipschitz, with constants depending on the move.
* The vertex packing and true gap counting exponents satisfy
  **0 < d = D < 1/5**. Both endpoints of every gap are
  unattained. One orbit of ordered gaps, together with its
  reversal, suffices.
* In that one quotient, balls about a **fixed** gap contain
  exponentially many independent cycles. The cut deficits in
  [rank growth](rank_growth.md) are exponential too, witnessed
  inside one fixed spatial cube.
* The exponential routing to sparse exceptions is particularly
  simple. Each gap can step toward one distinguished vertex,
  increasing width by a fixed factor per step.

[The flat version](order_flat.md) uses the same ordered action
and counting argument with a different base. It gives flat
triangles and lengths arbitrarily close to one.

The faces here are **curved topological triangles**. Their
edges need not have unit length. The construction gives no
equilateral sheet. It tests the implications of order, packing,
spatial injectivity and the quotient topology. Throughout,
injectivity permits accumulation on the image, as in the
original question.

## 1. A surface with room for repeated handles

Use [the genus-two triangulation](rank.py) with twelve vertices.
The three edges on 0,2,10 form a simple nonseparating loop.
The [check](order_model.py) splits each of its vertices along
the two arcs of its link. The result has 15 vertices, 45 edges,
28 triangles, two boundary circles and connected dual graph.
It is a genus-one surface with two holes.

Make a doubly infinite chain B of these blocks, gluing successive
boundary circles by the original identification. This cyclic
cover has degree seven at each vertex. Its universal cover X
is the {3,7} plane, for example by giving the triangles the
regular hyperbolic metric of angles 2π/7 and developing.
Realize B as a smooth, properly embedded chain of handles in
three-space, periodic by translation. One construction attaches
one small handle on the side of a standard cylinder in each
unit slab, using identical collars on the ends. Transport the
triangulation to it by a homeomorphism on each block, matching
the circle parametrizations. A fixed tubular neighborhood
exists by compactness modulo translation. Use straight unit
normal fibers in it. We can scale the construction and the
neighborhood together so even the distance between adjacent
vertices in the tube is at most one.

Take four consecutive blocks as a compact band K and a base
vertex o inside it. The group G of the universal covering is
free of countably infinite rank. A free basis for π₁(K,o)
extends to one of G. Indeed the next block has free basis
consisting of one boundary loop and two handle generators.
Attaching along that boundary eliminates just the boundary
generator. Exhaust in both directions. This proves both
injectivity at each step and the basis assertion. Let a,b
be two of the extra basis elements.

## 2. Ordered labels with a free orbit and an orbit with loops

We construct an action of G by increasing homeomorphisms of
[0,1]. There will be two distinct dense orbits in (0,1).

* Choose a closed middle-thirds Cantor set C inside (0,1),
  using affine coordinates [0,1] on its hull. The generators
  of π₁(K) fix C pointwise. On C require a and b to act by
  t ↦ t/3 and t ↦ (2+t)/3 in hull coordinates. These restrictions
  extend to increasing homeomorphisms by interpolation in the
  complementary intervals, including the two outer intervals.
  For q at hull coordinate 1/4 the positive words of length n
  give 2ⁿ distinct points of C. All are fixed by π₁(K).
* We can choose the extensions and all other generators so that
  Gq is dense and there is a point p with **free dense orbit**.

Here are details of the second assertion. Use the product of the
spaces of allowed homeomorphisms, with uniform convergence of
maps and inverses. The prescriptions on C are closed, the spaces
are complete in the indicated metric and the countable product
is Baire. Requiring some element to take q into a prescribed
open interval is open and dense, since an unused free generator
can do so. The same argument makes the action topologically
transitive, using countably many pairs of basis intervals.

For each nonempty reduced word and each basis interval I require
that some point of I be moved. This too is open and dense.
Choose an initial point whose finite itinerary avoids C and
the prescribed images of C at every step, possible by avoiding
finitely many closed nowhere dense preimages. Perturb along
the itinerary to make its points distinct in succession. For
a forward letter one may vary the chosen output in an open
interval by a small increasing postcomposition, fixing all
previously specified outputs for that generator. For an inverse
letter use the same procedure on the inverse. The current input
is fresh since the itinerary so far has distinct points and an
immediate cancellation is forbidden. The perturbations can
be made arbitrarily small, preserving the finite avoidances.
Thus no nonidentity word fixes an interval in a generic action.

For such an action the dense-orbit points form a dense countable
intersection of open sets by transitivity. Delete the countably
many nowhere dense fixed sets and the countable orbit Gq.
Choose p there. In particular actual layers never have a
stabilizer, although every element of Gq has a large one.

## 3. Put the gaps into the actual order

Write H = Stab(q), S = `H\X` for the quotient by the left
action, and fix lifts of all base vertices to X. Here and below
the quotient notation means left orbits. Use the lift of o as
basepoint upstairs. Over a base vertex v write a lift as γṽ.
The actual order parameter of this lift is γ⁻¹p. A vertex of S
over v is indexed by y = γ⁻¹q, since equality of these parameters
is exactly equality of the left H-cosets. Write l(v,y) for
intrinsic graph distance in S from the basepoint to that vertex.

Set M = 2¹⁶ and assign a gap of size

    w(v,y) = c M^(−l(v,y)),        y in Gq,

where c is small and positive. Each distance shell of index
k ≥ 1 in S contains at most 7·6^(k−1) vertices. All weights
together sum to at most c(1 + 7/(M−6)). Put the actual vertex
at normal height

    Tᵥ(γ⁻¹p),        Tᵥ(t) = Σ_{y<t} w(v,y)

over v. Choose c so all heights lie in the tube. This is
strictly increasing because Gq is dense. The closure of the
actual heights has precisely the indicated gaps. Indeed Gp is
dense and disjoint from Gq, so each jump has both one-sided
limits and neither is attained. Their widths sum to the whole
span, leaving no further open interval. The scalar is the
normal coordinate, and distances in a fiber equal scalar
distances.

Use one list per base flag. At each marking choose the lift
rooted at the specified lift of its vertex. Under any fixed flag
change the parameter changes by t ↦ η⁻¹t, where η depends only
on the base flag and the move. This follows from commuting
reindexing with the left deck action. Hence the correspondence
is increasing and onto, and matches the jumps in order. A move
of intrinsic length k changes l by at most k. By summing widths
of all jumps between any two parameters, differences of heights
change by a factor between M⁻ᵏ and Mᵏ. There are no cuts.

To place the faces, over a point of each base triangle use
barycentric interpolation of the three lift heights in the
normal coordinate of the tube. These maps agree on shared
edges. Two lifts of the same triangle over any interior point
are strictly ordered because all three vertex orders agree.
The same holds for edges and vertices. The tube separates
points with distinct base projections. This gives the claimed
continuous injective map of the plane. It also shows why one
cannot infer planarity of the gap quotient from planarity of
the actual sheet.

## 4. Exact stabilizer and packing

Consider the two absolute traces at the jump q over o.
At every lifted vertex they read the left and right limits at
the corresponding transported jump. Each element of H preserves
both arrays. Conversely, any tiling symmetry preserving the
arrays preserves the base projection at every vertex, by
uniqueness of tube coordinates. The original triangulation
has distinct neighbors and no repeated faces. Thus preserving
all projected vertices preserves the covering map and gives
a deck transformation in G. Its value at the marked jump
forces it into H by strict ordering. All other jumps are
obtained by changing the flag, allowing separately the reversed
order. The quotient used here is therefore exactly the common
stabilizer quotient of a pair of full traces.

A spatial unit ball meets only boundedly many vertex fibers
by periodicity and properness. Distinct fibers have uniformly
separated compact normal intervals. The number of jumps of
size ≥ t even globally is O(t^(−log(6)/log(M))). This exponent
is below 1/5. For any b strictly between the gap exponent D
and one, in each fiber the sum of jumps below t is O(t^(1−b))
by dyadic summation. Deleting the longer jumps leaves O(t⁻ᵇ)
pieces of that total length, giving d ≤ b. Separated left
endpoints give D ≤ d by actual approximation. Thus d = D.

Fix based edge paths for a,b and their inverses of maximum
length L in B. The convention on deck transformations may
require reversing words. Every one of the 2ⁿ marks of §2 is
reachable over o within Ln steps in S. Their gaps have size
at least c M^(−Ln) in one fiber. Hence

    0 < log(2)/(L log M) ≤ D = d ≤ log(6)/log M < 1/5.

Each step down a shortest path to the root multiplies the
width by M. Even the weighted cut (2) of [gap flow](gap_flow.md)
holds here at s ≥ 1/5 with the seven basepoint markings as
exceptions per order. Use one flag change along a parent edge
for each flag, with a bijection of the seven markings for each
chosen parent edge. Each parent flag receives at most seven
children, of combined mass at most 7 M^(−s) times its mass.
Charge children in A with parent outside A to their edge minima.
The internal charges cost at most 7 M^(−s) μₛ(A), strictly
less than μₛ(A). Include inverses of the finitely many moves.

## 5. Exponential rank and cut loss at one fixed center

Over each of the 2ⁿ marks the whole band K lifts isomorphically
into S since π₁(K) fixes the mark. The lifts are disjoint
components of the preimage of K. They lie within Ln + O(1)
of the basepoint using paths in K. In each choose two interior
curves with algebraic intersection one. Curves in different
copies miss one another. The resulting 2·2ⁿ classes are
independent even in ambient homology by the intersection
pairing. They are represented by loops in the induced ball
after enlarging the constant by a fixed amount, using the
edge graph of K. Thus the image subgroup in the ball test
has at least that first Betti number.

Each copy has 45 vertices strictly inside the band and their
full cut has 15 edges, checked below. Take the union of these
interiors. All midpoint images lie over one fixed compact band,
which we can fit in the cube of side 28,000. The deficit is at
least

    (2.236060 · 45 − 15) 2ⁿ > 85 · 2ⁿ.

Run `python3 -BS order_model.py`. It checks the seam, the
block counts for chains of lengths 1 through 24 and all 65,536
addresses at generation 16. The infinite action uses the
Baire argument above. No numerical approximation to a free
action is assumed.
