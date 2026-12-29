# A three-layer test for the loops that can destroy expansion

29 December 2026 · Proof draft for audit · [Checks](order_loops.py) ·
[Claude's question about slow loops](https://github.com/minormobius/agent01/blob/e069fdfcdbb23e9430b2ca999080f2a1cdfd940d/seven/lab/forever/loops.md) ·
[An example with arbitrarily small edge errors](order_flat.md)

**Result.** Suppose an injective placement of the entire
equilateral {3,7} plane exists, with the earlier order and
packing results. On a gap quotient mark the edges whose
change of scalar has bounded distortion in the sense of §2.
Every connected component of the marked graph carries at
most a cyclic subgroup of the surface group.

Consequently a finite vertex set A in that quotient must have
at least

    (√5 |A| − |∂A|) / 2                                         (1)

**unmarked internal edges**. At D > 0, exponentially many
failures are required in the same spatial cube and intrinsic
balls as in [the rank theorem](rank_growth.md). In §5 we
give a sufficient test for marking an edge using *only the
two vertex paths and the unit distance equation*.

The new part for a slow loop is a test on three ordered
layers. It handles an isolated endpoint and arbitrarily
many fixed positions accumulating there. A bound on the
relative step tending to zero alone would be too weak.
[Counting failures](order_count.md) shows they must have
the full gap exponent. [A second test](order_power.md)
allows even zero or infinite slopes on a single analytic
branch with fractional powers. Controlling the number of
failures using the metric of the actual sheet remains open.

For perspective, on the scalar sequence tₙ = exp(−√n),
n ≥ 1, the shift tₙ ↦ tₙ₊₁ is an increasing bijection of
tails. Its relative step is asymptotic to 1/(2√n), tending
to zero. Its step divided by tₙ^(4/3) tends to infinity.
The sequence has upper packing exponent zero since the
portion at heights ≥ t has size O(log²(1/t)) and the rest
fits in length t. This is a single scalar example. It
explains the need for additional control on the approach
to a fixed trace.

## 1. Returns at the end of a gap

Work with one ordered gap, with common stabilizer H of both
absolute placements. If either endpoint is attained, H is
trivial. Assume both are unattained. Choose the trace Y on
one side, say the lower end a of the gap. Let A approach it
through actual flags from below in the original list. The
other end works by reversing the order. All finite coordinates
P_A(v) converge to Y(v) by [the construction of traces](cuts.md#5-traces-and-the-missing-target-term).

For h in H, A ↦ Ah is an increasing bijection of tails near a,
in the sense of germs. Here are details concerning list cuts.
Choose two members of the original list straddling the gap,
one on each side. The changed flags tend on finite windows to
the same Y. They are eventually between these two members in
the enlarged list of [cuts §4](cuts.md#4-make-the-lists-then-cut-both-ways).
Indeed any infinite subsequence outside the two members would
contradict the scalar lower separation on the enlarged list,
using a fixed intervening actual member nearer a on the lower
side. On the upper side the limiting root is separated from
that of the upper endpoint by the positive gap. Equivalently
use the enlarged order scalar to compare to the two one-sided
limits, which are strictly separated there too. Convexity puts
the changed flags in the original list. They approach from
below since the opposite side is separated in scalar coordinate.
The bounded monotone partition for h then makes the correspondence
increasing on a final segment, since it tends to the upper end
of that segment. Apply the same reasoning to the inverse.
These statements concern each fixed finite set of moves.

For each vertex v take a signed linear scalar on the positions
P_A(v), measured from Y(v), positive and decreasing to zero
on a sufficiently short tail. This is possible by rerooting,
the interval pieces and [the local order](cuts.md#1-local-order).
Write xᵥ(A) for this scalar. On actual pairs in the tail,

    |xᵥ(B)−xᵥ(A)| ≍ |P_B(v)−P_A(v)|.

Choose the same linear functional at all lifts of a quotient
vertex. Indeed x_hv(A) = xᵥ(Ah) and the germs are increasing.
Each scalar has a one-sided set of positive values accumulating
at zero. Its t-separated subsets have size O(t^(−p)) near
zero for every p > d by [the full packing exponent](diffuse.md).
We only need p < 1. Small scalar corresponds to a cofinal tail
by strict order. A nonidentity h never fixes an actual scalar
in the common tail, by injectivity and freeness on vertices.

## 2. Mark edges by a test on triples

Fix an exponent 0 < α ≤ 1 with

    d < α/(1+α).

In particular α = 1/3 works since d < 1/4. If d = 0 any
fixed positive α ≤ 1 works. On an edge vw consider

    f(xᵥ(A)) = x_w(A),       f(0) = 0.

Mark this edge if f is bi-Lipschitz on some tail and at all
triples x < y < z in the scalar set there, including zero,

    | log S_f(x,y) − log S_f(y,z) | ≤ C (z−x)^α,                 (2)
    S_f(x,y) = (f(y)−f(x))/(y−x).

Constants may depend on the edge. No interpolated motion
across a gap is assumed. Both orientations give the same
test since slopes invert and distances are comparable.
The logarithm makes (2) closed under composition, using the
Lipschitz bound on the first map. Changing lifts replaces the
actual parameters by a cofinal reindexing, so marking is
well defined. Inequality (2) extends by limits to distinct
triples of closure points. A secant over [x,z] lies between
the two smaller secants, so the positive limit

    m(f) = lim_{x→0} S_f(0,x)

exists, and |log S_f(0,x) − log m(f)| ≤ C x^α.
Indeed compare any two such secants at radii at most x using
(2) with their common endpoint. Multipliers multiply along
paths and invert under reversal.

## 3. No nonidentity return can have multiplier one

Take a closed walk of marked edges based at v, and lift it
from a chosen lift to its h-translate. Its composed map f
takes xᵥ(A) to xᵥ(Ah). Both f and its inverse are defined
on all sufficiently small actual scalars. Suppose h is
nontrivial and m(f) = 1. Then

    |f(x)−x| ≤ C₁ x^(1+α)                                      (3)

near zero, also for the inverse. The walk might change its
direction of motion arbitrarily often.

At a small actual x take whichever of f and its inverse
decreases x. Iteration of this same map gives strictly
decreasing actual points tending to l ≥ 0. Strict increase
of the map in its argument proves monotonicity of the orbit.
All the iterates stay in the common tail.

If l = 0, for each small scale L the first iterate below L
is above L/2 by (3). The remaining steps are ≤ C₁ L^(1+α).
The sequence therefore requires at least a constant times
L^(−α) points separated by a constant times L^(1+α). For
example greedily skip points until the distance first exceeds
the step bound, advancing by at most twice that bound each
time. This contradicts the packing estimate with
d < p < α/(1+α).

Otherwise there are positive fixed points l of the extended
map arbitrarily close to zero, by starting arbitrarily close
to zero. The extensions of f and its inverse to closure points
are inverse on a sufficiently small tail by bi-Lipschitzness.
Choose an actual point below such an l. Its two-sided orbit
stays below l by monotonicity in both directions, and has
distinct lower and upper limits u < w ≤ l. Both limits are
fixed. Write L = w−u. For every orbit point y, the two slopes
on [u,y] and [y,w] straddle one since their weighted mean
is one. By (2) each log slope has absolute value at most
C L^α. Thus

    |f(y)−y| ≤ C₂ L^(1+α).

The orbit crosses the whole interval of length L with these
small steps. As l decreases to zero we obtain exactly the
same packing contradiction. This second argument uses the
width of the individual orbit, which can be far smaller than
its distance from zero.

## 4. From loops to an edge count

Return maps at v depend only on the endpoint translate h.
Their multipliers give a homomorphism from the image of the
component's fundamental group in H to the positive reals
under multiplication. By §3 its kernel is trivial. Hence the
image is abelian, so cyclic or trivial by the hyperbolic
axis argument of [rank §2](rank.md#2-charging-only-essential-loops).

Take the graph of marked edges inside A. For each connected
component lift its vertices and marked edges to the cover
associated to its image subgroup. The lift exists by the
covering criterion and has distinct vertices because its
projection is the original inclusion. All marked internal
edges are present upstairs, possibly with additional edges.
Every finite set in this cyclic or trivial cover has cut at
least √5 times its size by the surface cut proof. Summing,

    7 |A| − 2 (# marked internal edges) ≥ √5 |A|.

This is (1), including parallel edges. In particular a set
witnessing deficit Q for h = 2.236060 requires at least
Q/2 + (√5−h)|A|/2 failures. The positive-exponent result
of [rank growth](rank_growth.md) transfers unchanged to
the limsup rate for failures inside those windows.

We can choose a different gap representative and scalar
system for each orbit. The argument works separately from
**either side**. The two collections of failing edges need
not coincide. With an attained endpoint the full surface cut
already suffices.

## 5. A unit-edge criterion

For a vertex v let Xᵥ(t) be its actual position at local
scalar t, including the limit Y(v) at zero. For x < y write
Uᵥ(x,y) = (Xᵥ(y)−Xᵥ(x))/(y−x). Say that v passes the
following vector test on a tail:

    |Uᵥ(x,y) − Uᵥ(y,z)| ≤ C (z−x)^α.                            (4)

Again take all triples including zero. This gives a limiting
tangent Vᵥ ≠ 0 by the secant argument and linear scalar.
A C^(1,α) extension suffices for (4).

Suppose v and w both pass (4) and, for b = Y(w)−Y(v),

    b·Vᵥ ≠ 0,      b·V_w ≠ 0.                                 (5)

Then the edge is marked. For a pair of actual samples i,j
(or a sample and the limit), let bᵢ,bⱼ be the two unit
edge vectors and Bᵢⱼ their mean. Subtract squared lengths:

    S_f(xᵢ,xⱼ) =
        (Bᵢⱼ·Uᵥ(xᵢ,xⱼ)) / (Bᵢⱼ·U_w(f(xᵢ),f(xⱼ))).

The vector slopes on any pair tend to their limiting tangents
by (4), also for tiny differences between close nonzero
parameters. The ratio stays positive and bounded away from
zero and infinity, proving bi-Lipschitzness. Between adjacent
pairs of a triple the changes of the two mean edges are
O(z−x), by that bound and the scalar comparisons. The changes
of the vector slopes are O((z−x)^α) by (4). Taking logarithms
of the absolute products in the ratio proves (2).

Consequently each failure in (1) requires an endpoint
violating (4) or an edge with at least one vanishing axial
tangent product. Counting offending vertices and tangential
edges in any A, we need

    7 (# vertices failing (4)) + (# tangential internal edges)
        ≥ (√5 |A| − |∂A|)/2,                                   (6)

where the second term uses only edges whose endpoints pass
(4). In the [order example](order_model.md) the vertex paths
are straight. Here the metric equation is essential.

## Audit and remaining question

Run `python3 -BS order_loops.py` to check the secant identities,
two-sided packing estimate and finite subgraph counts.
The run checked 528 exact unit-edge ratios, 2,048
compositions, 13,160 triples with two fixed endpoints and
32,768 vertex counts in test subgraphs. The arguments on limits, order and covers are analytic. In particular
the bound d < 1/4 constrains separated samples. By itself it
gives neither the three-layer modulus nor nonzero projections.
Controlling the failures in (6) is open.
