# Every positive gap has a path to a sparse exception

29 December 2026 · Proof draft for audit ·
[Checks](gap_flow.py) · [Packing](diffuse.md) · [Selection](scales.md)

Here is a consequence for the **actual lists** of an alleged
embedded unit {3,7} plane. Assume the earlier positive-power
proofs, including the [signed grid](star_frontier.md). We do not
need the binary speed extension or any restriction on stabilizers.

Keep both orders of positive gap labels in absolute coordinates.
There are a finite set of flag changes, a set E of labels with
**uniformly bounded counts per spatial unit ball**, and constants
C, λ > 0 with the following property. Join positive labels when
one of the chosen changes reindexes one to the other. For every
label x there is a path of length n in this graph to some e in E
with

    u(e) ≥ exp(λ n) u(x) / C,                                  (1)

where u is root displacement. In particular **every connected
component meets E**, and x and e have the same ordered-pair
orbit. There is also a bound on total weight, equation (5) below.
The finite changes can skip over vertices with zero displacement.
This does not assert monotone growth on the individual steps.

One can use as E the exceptional labels for finitely many
comparison tests, at fixed tolerances. They include cuts and
large discrepancies. The constants and test sizes obtained
by compactness are not effective.
The [local rank argument](rank_growth.md) uses these paths
to concentrate the necessary topology near sparse exceptions.
[Section 4](#4-control-the-intermediate-displacements) also
bounds the intermediate displacements from below.

## 1. A cut with the smaller weight at each edge

Enumerate finite tests as in [scales §4](scales.md#4-marking-reversibility-and-full-payments).
Take increasing finite symmetric sets of flag changes exhausting
all changes. For stage j let Eⱼ include the following exceptions
for the first j tests, nesting the exceptional sets as well.

* A cut prevents use of the two traces inside a common piece,
  including inverse moves and the extra cuts for the
  [common wedge](ordinary_angles.md#1-one-extra-cut).
* The placements differ by more than 1/j on the first j windows.
* The common shape cannot be approximated to accuracy 1/j on
  the required windows by j disjoint actual patches. For this
  test use the first trace, and include both orders.

Each Eⱼ has a uniform bound per unit ball depending on j. For
the first two items this is [cuts §5](cuts.md#5-traces-and-the-missing-target-term).
For the last, a non-attained trace suffices by approximation.
In any small patch cell, too many different attained flags
would allow greedy disjoint selection. Each attained flag is
an endpoint only a bounded number of times. Use finitely many
cells per spatial ball for each fixed test. Include any further
fixed geometric refinements used in the selected law.

Write μₛ(x) = u(x)ˢ. There exist a stage j, a number s₀ with
D < s₀ < 1/4 and a finite constant H such that for all
s in [s₀,1] and all finite sets A of labels,

    μₛ(A) ≤ H [ μₛ(A ∩ Eⱼ)
               + Σ_{x∈A, y∉A, x~y} min(μₛ(x),μₛ(y)) ].         (2)

Use a simple undirected graph at stage j. It has bounded degree.
Its components may be smaller than the full orbits.

Indeed, if this fails take stages j tending to infinity,
sⱼ in [1/4−1/j,1] and nonempty finite Aⱼ violating (2)
with H = j. Start sufficiently late that 1/4−1/j > D by
[the strict bound](diffuse.md#5-consequences-for-packing-and-displacements).
Pass to sⱼ → s in [1/4,1]. Sample Aⱼ by its normalized μ weight,
with no spatial discount. Use the marked comparisons of scales §4.

For any fixed move the smaller-end factor z is the minimum
of one and the displacement ratio raised to sⱼ. This definition
uses the actual target displacement even when the target label
is absent. A zero target costs zero. At a missing positive target
the source is exceptional. For a target present but outside Aⱼ,
the cost before normalization is precisely the edge minimum
in (2). For fixed move and direction these edges are counted at
most once. When both labels belong to Aⱼ the weighted summands
reindex exactly by the inverse move. The same bounds hold for
that inverse. Hence the error in the smaller-end exchange for
a test bounded by one is at most 2/j.

Pass to a subsequential limit of compact marks. The smaller-end
factors converge to the rule with exponent s, including at zero
and infinity since s > 0. The exceptional probabilities tend to
zero, so the ordinary geometry and many-copy arguments apply.
As in scales §4 exchange excludes infinite ratios from the root
and gives the full positive-power identity. This is impossible
by [the two alternatives](diffuse.md#4-why-this-law-is-impossible):
the line-free face estimate applies at s ≥ 1/4, and a lone line
contradicts the moving-tail and signed grid results. This proves
(2). In particular the cut argument holds for adversarial
subsets, without conditioning a previously selected law.

## 2. Exponential control by the exceptions

Fix the graph and E = Eⱼ from (2). Increase H to at least one.
Let b ≥ 1 bound the degree. For any f ≥ 0 with Σ μₛ f finite,
integrating (2) over its level sets gives

    Σ μₛ f ≤ H Σ_E μₛ f
               + H Σ_{xy} min(μₛ(x),μₛ(y)) |f(x)−f(y)|.       (3)

For finite support this is immediate. For general f truncate to
increasing finite sets. The edge sums converge by domination
by the sum of endpoint masses times endpoint values, summed
over a graph of bounded degree.

Choose κ > 0 with Hb(exp(κ)−1) ≤ 1/2. If f is zero on
whole unused components and positive elsewhere with adjacent
ratios at most exp(κ) in both directions, the last term in (3)
is at most half the left side. Thus

    Σ μₛ f ≤ 2H Σ_E μₛ f.                                      (4)

Fix x and take f(y) = exp(−κ d(x,y)), zero off its component.
Here d is **graph** distance. Take R to be the maximum of 1 and the
intrinsic tiling distances dist(o,go) for the chosen changes g. Passing to a
quotient cannot increase these distances. Each move changes
the spatial midpoint by at most R too. Each graph ball
of radius n therefore meets O((1+n)³) spatial unit cubes.
By s₀ > D the μₛ mass per spatial cube is uniformly bounded
by dyadic summation, uniformly on [s₀,1] after choosing units
with u ≤ 1. Thus f is admissible and

    Σ_y exp(−κ d(x,y)) u(y)ˢ
        ≤ 2H Σ_{e∈E} exp(−κ d(x,e)) u(e)ˢ.                      (5)

Only O((1+n)³) exceptional labels lie within graph distance n,
regardless of the multiplicity of returns to a cube. Therefore
L = sup_x Σ_{e∈E} exp(−κ d(x,e)/2) is finite. The left side
of (5) includes u(x)ˢ. Bound the right by 2HL times the maximum
of exp(−κ d(x,e)/2) u(e)ˢ. This positive maximum is attained
by boundedness of u and local finiteness. Taking s = 1 gives
(1) with λ = κ/2 and C = max(1,2HL).

## 3. A bound relative to each orbit's own scale

A sharper normalization uses the same estimate. On each
component put

    U(x) = max_y u(y) exp(−κ d(x,y)/3).

The maximum exists as above. Its logarithm changes by at most
κ/3 on edges. For any point z in space apply (4) to

    f(x) = exp(−κ |midpoint(x)−z|/(3R)) min(T, U(x)^(−s)).

The ratio condition holds by adding the two logarithmic bounds.
This is integrable for finite T by the spatial μₛ bound. On E,
u(x)ˢ f(x) is at most the spatial exponential, which sums to
a uniform constant there. Let T tend to infinity and restrict
the left side to the ball about z. We obtain

    sup_z Σ_{midpoint(x) in B(z,1)} (u(x)/U(x))ˢ < ∞.           (6)

In particular the number of labels with u(x) ≥ t U(x) in
any unit ball is O(t^(−s₀)), **simultaneously over all
components**, however small their scales. Any maximizing y
for U(x) satisfies U(y) = u(y) by the triangle inequality.
Such maxima have bounded local counts. By (1) they are within
bounded graph distance of E, since κ/2 > κ/3.

This gives concrete restrictions on how densely the remaining
orbits can return. It permits many labels with u(x)/U(x)
arbitrarily small. Nothing here shows that their stabilizers
have bounded rank or that all components are finite.

## 4. Control the intermediate displacements

Take u ≤ 1 as before. For some fixed a > 0 one can choose
the path in (1) with λ = κ/2 so that at **each** step i,

    u(xᵢ) ≥ a u(x)^(4/3) exp(κ i/2),     0 ≤ i ≤ n.              (7)

We may need to increase C. In particular all displacements on
the path exceed a uniform multiple of the starting displacement
to the power 4/3. The exponent can be replaced by 1/(1−s₀).

Fix 0 < a ≤ 1 and call a path admissible if it satisfies
(7). Let j(y) be the minimum length of an admissible path
from x to y, taking infinity if absent. Set f(y) = exp(−κ j(y)).
Its support is finite, since the threshold in (7) eventually
exceeds one, and f(x) = 1. Apply (3) with s = 1. For edges
where the two finite levels differ by at most one use the
absorption of §2. Edges between two absent sites cost zero.

For every remaining edge take the end y of smaller level j
and write z for the other end. Appending this edge would
give level at most j+1 if z met the next threshold. Hence

    u(z) < tⱼ = a u(x)^(4/3) exp(κ(j+1)/2).

The cost on that edge before multiplication by H is at most
exp(−κj) u(z). There are at most b incidences at z, whose
spatial midpoint is within R(j+1) of the starting midpoint.
Throughout this spatial ball the sum of u(z) for u(z) < tⱼ
is at most K (j+2)³ tⱼ^(1−s₀), by the uniform bound on the
sum of u to power s₀. K is independent of j, a and x.
Thus all remaining edges together cost at most

    HbK Σ_{j≥0} exp(−κj) (j+2)³ tⱼ^(1−s₀)
        ≤ K' a^(1−s₀) u(x).

Here (4/3)(1−s₀) ≥ 1 and the exponential series converges.
Choose a once so the last bound is at most u(x)/4.
Since the full left side in (3) is at least u(x), we have

    u(x)/4 ≤ H Σ_{e∈E} exp(−κ j(e)) u(e).

As in §2 the sum of exp(−κ j(e)/2) is at most L, since
j(e) ≥ d(x,e). Taking the maximum gives an admissible path
with (1) for C = max(1,4HL). Loops can be removed since
shortening the path lowers each subsequent threshold.

## Reproduction

Run `python3 -BS gap_flow.py`. The tests verify the finite
cut-to-weighted-sum calculation, exponential absorption, peak
selection and collisions under reversed moves. The run checked
23,040 exchanges, 8,192 subsets, 512 weighted inequalities and
7,680 path cases including 20,314 extra edge charges in §4.
These tests do not replace the compactness proof or supply
numerical constants for an actual embedding.
