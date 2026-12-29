# How much topology can prevent expansion?

29 December 2026 · Proof draft for audit · [Finite check](rank.py) ·
[Gap selection](scales.md) · [Ordinary rule](star.md#1-exact-rule-and-domain)

The [stabilizer exception](cuts.md#6-a-restriction-on-the-stabilizer-exception)
concerns two limiting placements that have common symmetries. The
growth term √5 is needed on the quotient by those symmetries.
A quotient can lose expansion. Here is a quantitative replacement
that also works with nonabelian stabilizers.

For any finite set of vertices A on a quotient surface, count cut
edges with multiplicity. Then

    |∂A| ≥ √5 (|A| − 6 D(A)).                                      (1)

One choice for D is the sum of negative Euler characteristics,
counting only components with negative Euler characteristic. A
better choice only charges loops that survive in the surface.
In particular, every component whose loops generate at most a
cyclic subgroup costs **zero**, regardless of the ambient group.

For a line-free law selected from genuine gaps, a uniform ordinary
margin of .0010079 would require more than **75 units of this
defect per million vertices**, averaged by the weights of the
selection. This conclusion at positive exponent is conditional on
the [outstanding products](star_frontier.md). Section 4 gives an
inequality including the probability of these products and a
separate possible loss at exponent zero. The surface cut inequality
itself needs no numerical seven-star assumption.

## 1. A cut on a surface

Use a quotient of the simply connected {3,7} tiling by a group of
orientation-preserving symmetries acting freely on the surface.
We require no edge loops or repeated vertices in a face. Parallel
edges are allowed. For the stabilizer of an ordered pair of trace
placements these conditions hold. An edge has distinct spatial
endpoints, a face has three distinct corners, and a symmetry
fixing a vertex must preserve the cyclic order of its seven
neighbours. A nontrivial rotation would identify all seven, which
consecutive neighbours forbid. Edge and face stabilizers are also
trivial, since they must fix the individual corners. Fixing an
ordered triangle fixes the tiling.

Take all edges and faces spanned by A. Write n,e,f for their
vertex, edge and face counts. Put χ = n−e+f and b = 2e−3f. Then

    b = 3n−3χ−e,        |∂A| = 7n−2e = n+6χ+2b.

First take D₀(A) = Σ_C max(0,−χ(C)) over connected components.
We prove (1) with D₀ by induction on n. The empty case is
immediate. Components add, so suppose A connected. The entire
closed surface has χ = −n/6 and gives equality. In the other
cases A is a proper subset, and for a connected proper subset

    max(0,−χ) = max(0,β₁−1),

where β₁ is the dimension of first homology over the two-element
field. There is no nonzero two-cycle on such a finite subcomplex,
since coefficients on adjacent surface triangles would have to
agree everywhere.

Deleting any collection of vertices that each have a neighbour
outside A cannot increase D₀. Indeed the inclusion of the
remaining complex induces an injection on first homology. If a
remaining cycle bounds a two-chain in A, its coefficients agree
across every edge incident with a deleted vertex, extending
the chain by zero outside A. Around each such vertex they are
therefore all zero. The chain already lies in the remaining
complex. Now use Σ max(0,βᵢ−1) ≤ max(0,Σ βᵢ−1) for the first
Betti numbers of its components.

If a vertex has internal degree d ≤ 2, delete it. Reinstating it
increases the cut by 7−2d ≥ 3 > √5. Induction suffices.
Otherwise let R consist of the m vertices with outside neighbours
and I = A ∖ R. Use primes for the counts of I, and let ℓ count
edges within R. In the cyclic link at a vertex of R, the inside
neighbours form at least one run. Summing the number of runs
over R gives b, since at each vertex we count internal incident
edges minus internal incident triangles. Each run endpoint has
an outside neighbour. With internal degree at least three, at
least two incident edges therefore go to R, even when some runs
are singletons. Thus b ≥ m and ℓ ≥ m.

Every edge meeting I stays inside A. Consequently
e = 7n′−e′+ℓ, and

    b + b′ + n′ = 3m − ℓ − 3χ − 3χ′.

Write ρ = (√5−1)/2, so ρ(2+ρ)=1+ρ. By induction and deletion,

    2b′ ≥ (√5−1)n′ − 6√5 D₀(A) − 6χ′.

Using m ≤ b and ℓ ≥ m in the identity gives
b ≥ n′+b′+3χ+3χ′. Since χ ≥ −D₀(A), this yields

    b ≥ (1+ρ)(n−b) − 3(1+√5)D₀(A),
    b ≥ ρ(n−6D₀(A)).

Here 3(1+√5) = 6(1+ρ). Substitution in the cut formula proves
(1), including the case I empty.

## 2. Charging only essential loops

For a connected component C of A let H be the image of its
fundamental group in that of the surface, up to conjugacy.
Use the connected covering surface S corresponding to H. The
inclusion of C lifts to an embedded copy. It is still induced,
since any edge or face among lifted vertices projects to one in C
and its lift from a given corner is unique. The cut is unchanged.

If S is compact, the whole of S has defect −χ(S). If S is
noncompact, add to the copy of C all finite components of its
vertex complement, calling the result U. Only finitely many
components meet C by an edge. The new set is connected and finite,
and its cut is no larger. First homology of U injects into that
of S. In fact any finite bounding two-chain on S with boundary
in U has constant coefficients around each omitted vertex and
along edges joining omitted vertices. Each omitted component is
infinite, so these coefficients vanish. Thus the chain lies in U.
It follows that we can use the following charge for C.

    d(C) = −χ(S)                         for compact S,
           max(0, β₁(S)−1)               otherwise.

Indeed apply (1) upstairs to the whole compact surface, or to U
in the other case, and decrease the size term to |C|. The first
Betti number is finite since H is finitely generated. Trivial or
cyclic H gives zero. The same holds for abelian H since a free
discrete group action here is by deck transformations of a
hyperbolic surface. Commuting nonidentity elements preserve the
same axis in the hyperbolic plane and the translations on it are
discrete. There are no parabolics in the tiling group, which is
discrete and cocompact.

We can therefore take D(A) = Σ_C min(d(C), max(0,−χ(C))).
For the following argument it is also valid to use D₀ alone.
There is also a useful bound for **all** components in a single
orbit. Let dₛ be the same charge as d(C) but computed on the
ambient quotient surface. If A is nonempty, fill all finite
components of its vertex complement on that surface. In the
compact case take the whole surface. In the noncompact case the
same injection holds for the union of the filled components,
so their total D₀ is at most dₛ. The cut again does not increase.
Thus we may minimize the sum of component charges against dₛ once
per occupied orbit, also when dₛ is infinite. None of these
calculations requires a choice of invariant flow on a nonabelian
group.

## 3. Apply the cut before passing to a limit

Use the **original** [selection on genuine ordered gaps](scales.md#4-marking-reversibility-and-full-payments).
On each orbit of ordered pairs of absolute placements, flags are
identified exactly by the left action of the common stabilizer.
This gives the quotient surface above. Give each flag its sampling
mass m = w b(u), zero if it is absent from the positive labels.
Write Mᵥ for the average of the seven masses at v. Use different
copies of the surface for different orbits. With W the total
flag mass let

    T = Σᵥ Mᵥ = W/7,      Aₜ = {v : Mᵥ ≥ t},
    R = (1/T) ∫₀^∞ D(Aₜ) dt.

Here Aₜ is finite for t > 0, and defects add over the orbits.
The integral is finite since D ≤ D₀ ≤ (7/2)|Aₜ|. The layer
identities for the size and cut and (1) give

    Σ_{vw edges} |Mᵥ−M_w| ≥ √5 T (1−6R),
    (1/T) Σ_{v→w} min(Mᵥ,M_w) ≤ 7−√5+6√5 R.                     (2)

For example, the preceding orbit bound gives

    T R ≤ Σ_{occupied orbits S} dₛ sup_{v in S} Mᵥ.

Thus even nonabelian orbits have negligible cost if the right
side is o(T).

The second sum in (2) is directed. For every directed edge, replacing
the minimum of the averages by the average of the 49 minima can
only decrease the left side. This counts each of the seven
source markings against each of the seven target markings,
including parallel changes. With the normalization by T this is

    (1/W) Σ_flags x Σ_changes a min(mₓ,mₓₐ) / 7,

where there are 49 one-step changes from a flag, seven per
neighbour. At a sampled root the spatial discounts at neighbouring
midpoints differ by a factor between exp(−η) and exp(η). Thus the
last display is at least exp(−η) times the mean sum of the seven
smaller-end factors z, up to a vanishing error. Indeed a positive
target omitted from the gap list costs at most the source mass.
The [cut estimate](cuts.md#5-traces-and-the-missing-target-term)
and the scale choices make this total error o(W) before normalization.
Zero target displacement gives z = 0. Along the selected sequence
the z marks converge in law and are bounded. Let R₀ be the
liminf of R along that sequence. We obtain

    E Σⱼ zₒⱼ ≤ 7−√5 + 6√5 R₀.                                    (3)

This step uses the unconditioned selection. In particular it
does not condition a law on a distinguished root property and
then reuse its original growth bound.

## 4. How the remaining tests enter

Suppose the original selected limit is almost surely line-free.
By [ordinary angles §5](ordinary_angles.md#5-the-line-free-alternative)
its exponent s is below 1/4. Let ε = .0010079. Count a root as
exceptional in either of the following cases.

* A neighbour has infinite speed relative to the root.
* The height vector lies in the [outstanding products](star_frontier.md)
  or one of their symmetry images, including overall sign changes.

Let p be this probability. The first event is null at positive
exponent by [reversal](scales.md#4-marking-reversibility-and-full-payments).
At exponent zero we retain this possible loss. The second test
uses the whole orbit of the closed products, so
it cannot lose a point on a quarter boundary. Then

    6√5 R₀ + (68+ε) p ≥ ε.                                        (4)

To see this, use the [ordinary K](star.md#1-exact-rule-and-domain)
on edges of positive finite speed ratio, and set K = 1 on ratios
zero and infinity. Reversal gives K + K′ = 2. The directed terms
z(K−1) therefore cancel in expectation by the first exchange
identity of scales §4. These are bounded terms. In the formula
for K, the absolute value of P is below 2 and π times the absolute
value of the coefficient of the fold is below 8, by summing the
absolute coefficients. In particular K ≥ −9. Hence

    H = √5−7 + Σⱼ zₒⱼ Kₒⱼ ≥ −68,      E H ≤ 6√5 R₀.

At a nonexceptional root the seven relative velocities are finite.
The [ordinary comparison conditions](ordinary_angles.md) apply
to that star. For clarity, the claim in that reference is stated
for positive exponent. In the binary case use its §§1–4 locally
at the sampled root and at neighbours of positive finite ratio.
The same bounded extra cuts are negligible by scales §3. At these
vertices the traces have nonzero displacements on the approximating
sequence. Choose the errors in approximating the traces by
flags to be o(h), with h the smallest of these displacements. The wedge,
puncture and fold arguments use only the direction at each tested
center and the shared approximating pair. They require no speed
bound on the next ring. For the edge equations on the star,
all eight velocities normalized at the root are finite, so
subtracting the squared lengths and passing to the limit gives
the usual first-order constraints. At an exceptional endpoint
a common fold for any edge of positive finite ratio still follows
from the same two-center argument, which is all cancellation uses.

At positive finite speed ratio g we have
min(1,g)^(1/4) ≤ z ≤ 1, also at exponent zero since inactive
sites have zero relative speed. Thus z K is at least the minimum
of the two endpoint payments. A neighbour of speed zero gives
z K ≥ 0, sufficient for the stationary payment even if it is
active in the binary law. Consequently H ≥ B > ε by the ordinary
proofs outside the listed products, **subject to their stated
arithmetic and geometry hypotheses**. Averaging gives (4).

For example, with p = 0 one needs R₀ ≥ ε/(6√5) > .000075.
With R₀ = 0 one needs p ≥ ε/(68+ε). The second alternative
turns a small list of test products into a quantitative restriction
on the original law. A density here refers to sampling mass, not
the fraction of words in the height grid.

This leaves two independent questions even after a full ordinary
certificate. Can actual ordered gaps carry that much topology?
Can the binary law have infinite neighbouring ratios with positive
probability? The [recentered spine law](recenter.md) has a
different source of growth. The argument above is about selection
on the original labels.

## 5. Restricting the loss at exponent zero

Suppose the law is binary. At the marked root let k be the number
of neighbours whose speed ratio is infinite. Each is active.
Let p₀ be the probability of k = 0 and a height vector in the
outstanding set. For k > 0 let pₖ be the probability of that
number of infinite ratios. Then

    6√5 R₀ + (68+ε)p₀ + Σ_{k=1}^6 (68−11k+ε)pₖ ≥ ε.             (5)

To prove this change the two exceptional values of K to **2 at
infinity and 0 at zero**. They still add to two across each active
edge. At a vertex with finite neighbouring ratios each stationary
payment is still covered. Any vertex with k jumps has

    H ≥ √5−7 + 2k − 9(7−k) > −68 + 11k.

At k = 7 this exceeds the desired margin. Average as before,
discarding the surplus at k = 7. This proves (5).

There is a further geometric restriction on which vertices can
contribute to the sum in (5). Order the active neighbours by
their [relative speed classes](records.md#3-selecting-the-active-classes).
For k > 0 retain only the fastest class among those seven. It
is nonempty and faster than the root. In **each cyclic run**
of this class either every radial fold is flat, or **both signs
of nonzero fold occur**. At both ends of a proper run the absolute
fold is at most π/2. In particular the following cases are forced.

* For a singleton at i, the neighbouring directions satisfy
  bᵢ₋₁ + bᵢ₊₁ = bᵢ. Thus tᵢ₋₁ + tᵢ₊₁ = tᵢ.
* For a two-site run i,j of respective speeds hᵢ,hⱼ in common
  units, hᵢ sin θᵢ + hⱼ sin θⱼ = 0. If either fold is flat,
  both are flat.

Indeed normalize all velocities on this star by the speed of one
member of the fastest class, taking the limit on this finite set.
Only its members move, with finite positive speeds hᵢ. The
center is stationary. Each moving velocity is perpendicular to its
radial edge and the signed normals still have nonnegative products.
Use the two transverse projections Xᵢ,Yᵢ from
[the chain](star_chain.md#2-one-velocity-coordinate-per-face),
taking both zero off the fastest class. The rim equations are now

    Xᵢ + Yᵢ₊₁ = 0.

They follow by subtracting the squared lengths before normalization.
At a moving vertex let α,β in [0,π] be the angles of the velocity
to the two transverse directions. As in §4 the local comparison
at that vertex has the common fold, so α+β = π−θᵢ. Hence

    Xᵢ + Yᵢ = 2hᵢ sin(θᵢ/2) cos((α−β)/2),
    |Xᵢ + Yᵢ| ≥ hᵢ (1−cos θᵢ).

The inequality uses |α−β| ≤ π−|θᵢ|. Thus the sum has precisely
the sign of θᵢ. It telescopes to zero on each run by the rim
equations, with zero projections at the two outer ends. This
proves the sign assertion, also for a run covering the cycle.
At a zero outer projection one angle is π/2, giving the bound
on the fold and the other projection hᵢ sin θᵢ. At a singleton
both projections vanish, so θᵢ = 0. The transverse directions
are then opposite, and both neighbouring unit directions have
radial component 1/2. This gives the vector identity.

These restrictions use the velocity at the **fast** scale only.
They do not supply the finite rim equations at the original root
scale when some neighbouring velocities diverge.

## Finite check

Run `python3 -BS rank.py`. The script constructs a closed genus-two
triangulation from 84 oriented edges. It verifies the seven-cycles
at the vertices, all 4,096 vertex subsets, 5,040 low-degree
deletions and 1,579 applications of the boundary recurrence. It
also checks 256 integer flag weight arrays, including the factors
of seven in (2). On the 127 nonempty fastest sets it checks run
cancellation on 5,407 assignments of internal projections from
{−1,0,1}. The whole surface attains equality in (1) with
n = 12 and D₀ = 2. This is an abstract test surface, with no claim
that it occurs as a gap quotient. The covering and limit arguments
are analytic.
