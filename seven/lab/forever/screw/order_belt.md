# A correction must tear apart arbitrarily close copies

29 December 2026 · Proof draft for audit · [Checks](order_belt.py) ·
[The near-unit surface](order_flat.md) · [Explicit small-motion bounds](order_lock.md)

**Claim.** Write P for the ordered near-unit construction and X
for its abstract simply connected tiling. There is no injective
unit equilateral placement Q of X for which the correspondence

    P(x) ↦ Q(x),    x a vertex,

is uniformly continuous on each separate fiber over a base
vertex. No uniform modulus across fibers is required. Q may
move points by any amount, reorder the layers and identify
points of the completion away from the actual vertices.

Equivalently, if an exact Q exists, in at least one fixed
fiber there are pairs of vertices arbitrarily close in P
whose Q distances stay bounded below by a positive constant.
This also excludes displacements Q−P uniformly continuous
on each fiber. It does not exclude a discontinuity at a
missing limit point, or a construction with a different
arrangement of layers.

There is a second conclusion about retaining the original
order, even allowing jumps at the missing points. No open
parameter interval meeting the distinguished Cantor set can
stay in one sufficiently small ordered flag chart in its
original order, in either direction. See §5 for the precise
hypothesis.

**Dependencies.** The six-face calculation below is elementary.
Sections 2–3 use the previous sign, single-line and local order
lemmas. The last step of §4 also uses the earlier packing theorem
unless one assumes a sufficiently strong modulus such as a
Lipschitz bound. These are conditional deductions pending
review of the inputs. The [two-copy obstruction](order_lock.md)
is independent of all of these inputs.

## 1. The six faces of a tunnel

Take the compact band K of [the flat construction](order_flat.md#3-a-single-gap-with-exponentially-many-handles-in-a-ball)
and any one of its six complete tunnels. The belt consists of
the six side triangles of an octahedron. Label the vertices
by three pairs of opposites, one of each pair on each mouth.
The faces choose one sign per pair. Remove the all-plus and
all-minus faces. All twelve edges are still present.

A unit placement of this belt, allowed to have coincidences,
has two possibilities.

* **Regular.** If the opposite pairs all have distinct ends,
  their difference vectors are mutually perpendicular by
  subtracting the four squared edge lengths between two pairs.
  Each pair of midpoints has difference perpendicular to both
  associated axes by averaging the same equations. Along each
  of the three axes all midpoints therefore have the same
  coordinate. They coincide. The three squared half-lengths
  sum in pairs to one, so each is 1/2.
* **Collapsed.** If one opposite pair coincides, choose the
  signs on the remaining two pairs to be different. The
  two triangles obtained using either end of the collapsed
  pair coincide with opposite orientations. They share the
  edge between the other two vertices in the abstract belt.

Here is the obstruction. Consider two sufficiently close
placements of the same type, counting the choice of collapsed
pair or regular handedness as part of the type. They cannot
be **strictly ordered in a common oriented sense on all six
faces** over fixed disks around the corresponding centroids.

For the collapsed type the two coincident faces just described
demand opposite strict inequalities. For the regular type
let aᵢ,bᵢ be corresponding centroids, nᵢ,mᵢ their oriented
unit normals. Compare on the line through (aᵢ+bᵢ)/2 in
direction nᵢ+mᵢ. Both intersections are interior and in the
comparison region for sufficiently close placements. The
difference of line parameters is

    (nᵢ+mᵢ)·(bᵢ−aᵢ) / (2(1+nᵢ·mᵢ)).

Its sign is the sign in the common chart. Indeed the line
has positive product with both normals, so the second plane
is above the first precisely when the first intersection
lies on its negative side. For centers A,B and a common
signed inradius r, aᵢ = A+r nᵢ and bᵢ = B+r mᵢ. Hence

    Σᵢ (nᵢ+mᵢ)·(bᵢ−aᵢ) = Σᵢ (nᵢ+mᵢ)·(B−A) = 0.              (1)

The six normals sum to zero in each pose since the deleted
faces are opposite. The six strict signs cannot agree. This
is an exact finite identity, including relative rotations.

## 2. Only countably many limits can close the whole band

Use the same covering X → B as for P. Fix the based subgroup
J of its deck group given by loops in K. It is noncyclic,
since two curves in the interior intersect once and remain
independent in homology in B. Fix lifts of the six faces in
one connected lift of K. A map of X invariant under J gives
a well-defined placement of the belt, since paths in K to
the same vertex differ by such a loop.

For the proposed exact Q consider the maps Aγ(x) = Q(γx)
for deck transformations γ. Use absolute positions and the
topology of convergence on finite patches. Let Y be any
limit invariant under J. No actual Aγ is invariant under J.
Every neighborhood of Y contains infinitely many different
Aγ, with roots escaping every finite subset of X. Thus Y has
arbitrarily many disjoint approximations on growing disks,
by greedy selection. These are copies inside one injective Q.

**No change of sign.** By [the single-line theorem](one_line.md)
there is at most one endless zigzag of triangles coinciding
in Y. If there were one, J would preserve it, since J preserves
Y. Its action on the line is faithful. An element acting
trivially there fixes a vertex, impossible for a nonidentity
deck transformation. A torsion-free subgroup of the symmetries
of a bi-infinite path is cyclic or trivial, a contradiction.
The line is a path by [the escape estimate](paths.md#3-why-each-path-travels-away).

Choose a small comparison disk about each limiting face
centroid in its plane, with consistently oriented normals.
There is a neighborhood U of Y and a finite R such that
for any two actual Aγ in U with roots farther than R apart
in X, all six comparisons have the same sign. Otherwise
take pairs converging to Y with root distances tending to
infinity and conflicting signs. Their growing disks can be
taken disjoint. Stabilize the signs on each fixed face by
diagonal selection. By [the sign theorem](triples.md#4-consequence-for-the-whole-plane)
a change would force a line. This is impossible. The signs
are strict on the disks by disjointness of the corresponding
face interiors. Shrink U to make the comparisons of §1 valid
for any same-type limits in U.

**Counting limits.** Root at a corner of the first belt face,
marked with that face. Shrink U further so that the actual
flags in U satisfy [local order](cuts.md#1-local-order).
Their heights h at the first comparison center give a strict
total order up to reversal. At most two different J-invariant
limits in U can have a given h. Indeed on this small list
each fixed finite patch has a unique limit along either side
of a scalar cut by [bounded oscillation](cuts.md#3-bounded-oscillation-on-every-fixed-patch).
Two different cluster values on one side would supply
arbitrarily long alternating sequences separated on a fixed
patch. A single actual occurrence at the cut cannot supply
a J-invariant limit.

In U there cannot even be four distinct h values of J-invariant
limits of one type. Otherwise approximate the middle two
first by two actual flags, farther apart than R and strictly
between the extreme h values. Approximate the two extremes
by sequences of actual flags far from the middle two.
All consecutive comparisons agree on all six disks. The
middle two give a strict inequality at every point of every
disk that survives passage to the two outer limits. This
contradicts §1 for those limits.

There are only finitely many types. Thus every such Y has
a neighborhood meeting the J-invariant limits in a finite
set. In particular these limits form a countable set by
second countability. In a compact set of rooted placements
the J-invariant limits are even finite, by closedness.

## 3. What the original action forces

Recall [the ordered action](order_model.md#2-ordered-labels-with-a-free-orbit-and-an-orbit-with-loops)
used for P. Write G for the deck group. The actual parameters
are t = γ⁻¹p in a free dense orbit. For x in X put

    A(t)(x) = Q(γx),             A(gt)(x) = A(t)(g⁻¹x).         (2)

The group J fixes a Cantor set C pointwise. Two elements act
on C by the two middle-thirds contractions in hull coordinates.
The jump labels are Gq, with q at hull coordinate 1/4. Thus
q has Cantor points on both sides arbitrarily close to it,
by the expansion .020202… in base three.

Suppose for every fixed x the positions A(t)(x) have both
one-sided limits in the interior and are continuous across
all parameters outside Gq, meaning the two limits agree
there and agree with the actual value when present. This
follows from the proposed uniform continuity in §4. Each
trace at t in C outside Gq is a J-invariant map by (2).
In particular all its values as a whole map belong to the
countable set of §2.

On C minus Gq the map to traces is continuous in the finite
patch topology. For each coordinate this follows by approximating
any nearby trace by actual samples. This domain is a dense
Gδ in C and a Baire space. Since the image is countable,
some trace has a relatively open, nonempty set of preimages
there, by covering with closed point preimages. Choose a
Cantor cylinder in that region, with Gq omitted. A positive
word g in the two contractions takes all of C into this
cylinder before the omission, and preserves the complement
of Gq. By (2) the trace is therefore **constant on all of
C minus Gq**, since precomposition by g⁻¹ is invertible.

Approach q from both sides through C minus Gq. The two
one-sided maps at q are equal. Equation (2) and monotonicity
of every g now identify both sides at **every** member
of Gq, since the whole jump set is this single orbit.
Consequently every coordinate of A extends continuously
through all of (0,1).

## 4. Why uniform continuity fails

For any fixed x, the old position P(γx) is a base point plus
a fixed vector times a [jump height](order_model.md#3-put-the-gaps-into-the-actual-order).
Its argument is t changed by one fixed element of G, since
x differs by a deck transformation from the chosen lift of
its base vertex. Its only jumps occur at Gq. A uniformly
continuous correction on that vertex fiber extends continuously
to its compact closure, with no assumption of injectivity
there. This proves the one-sided and continuity hypotheses
of §3, even if the extension identifies the two ends of a gap.

By §3 the corrected coordinate extends to a continuous curve
on (0,1). It is nonconstant by injectivity on actual vertices.
It lies in the closure of the exact vertex positions. A
nonconstant subarc on a compact interval requires at least
a constant times 1/r separated points at scale r by projection
onto a line. Approximating by actual positions loses at most
a constant scale factor. This contradicts [the packing theorem](diffuse.md)
d < 1/4. This last use of the earlier results needs only d < 1.

For a fiberwise Lipschitz correction no packing theorem for Q
is needed. The old closure on each fiber has length zero
because its jumps exhaust its span. Its Lipschitz image
cannot contain a nonconstant continuous curve. The same
argument works for a Hölder exponent greater than log(6)/log(M)
using [the old covering bound](order_model.md#4-exact-stabilizer-and-packing).

A further version avoids the packing theorem for a generic
choice of the original action. In the [Baire construction](order_model.md#2-ordered-labels-with-a-free-orbit-and-an-orbit-with-loops)
also require the translates of one pair of distinct points of
C to be dense among ordered pairs in (0,1). This is a countable
intersection of open dense conditions. In each basic open set
one unused free generator can send the pair into any two given
disjoint intervals in order. The continuous A of §3 is constant
on C by density there. Equation (2) gives equality on all the
translated pairs, hence by continuity on every pair. This
variant is an additional generic choice, unnecessary for the
argument using d < 1.

## 5. Even retaining one ordered interval is restrictive

Instead of continuity, suppose that for some open interval I
meeting C, the actual A(t) for t in I lie in a single small
chart of [local order](cuts.md#1-local-order), with the
order given by t or its reverse. Use any one fixed marking.
This hypothesis includes the required closeness on its
finite marked ball. No smallness relative to B is assumed.

The bounded oscillation result gives a left limit in every
coordinate at every interior cut. At each s in C ∩ I this
left trace is J-invariant by (2), since elements fixing s
take left approaches to left approaches. Distinct cuts have
distinct traces by strict order at a face comparison point,
using two intermediate actual flags. This produces uncountably
many J-invariant limits, contradicting §2. This argument does
not require the computational packing bound.

## 6. Where a discontinuous correction would need new gaps

Suppose instead that every coordinate of A has finite
one-sided limits throughout (0,1) and is continuous at actual
parameters relative to the actual set. Allow jumps even where
P has none. Then the union S of the jump sets is countable.
For a fixed coordinate, on a compact interior interval there
can be only finitely many jumps larger than a fixed tolerance.
An accumulation from either side would contradict the
one-sided limit there. Now use countably many coordinates,
thresholds and intervals. Equation (2) gives G-invariance of
S, since all vertices are included.

Repeat the Baire argument on C minus S. Its common trace
has to agree from both sides at q, so S misses **every**
original jump Gq. Yet S cannot be empty by the continuous
curve contradiction of §4. Thus in this class every old
jump must close and a new orbit of jumps must appear. This
leaves open whether such a change of order can be realized.

Run `python3 -BS order_belt.py`. It checks the six face
orientations, the three collapse cases, the line comparison
and zero sum for 512 rational poses and the two-sided address
through 128 digits. The arguments about limits, earlier sign
theorems, the action and packing remain mathematical inputs
for review.
