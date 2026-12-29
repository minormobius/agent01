# One remaining type of comparison law

29 December 2026 · Proof draft for independent review

[Initial selection](scales.md) · [Ordinary angles](ordinary_angles.md) ·
[The quarter-power estimate](tail.md) · [The binary exclusion](cycle.md)

## Statement

Subject to these earlier drafts, **an infinite embedded {3,7} sheet
in three-space requires a line-free comparison law at some exponent
0 ≤ s < 1/4**. One can take a positive-power law or the binary law
at zero, with the flag reversal identities of scales §4. The root
moves, and comparison signs agree across every edge. Individual
ordinary folds can still be shut.

There is extra information if the original selection is supported on
a lone flat zigzag. The new exponent can then be taken ≤ 0.24999,
and the new law carries a marked antisymmetric flow of capacity one
and divergence √5. There is no reason in this argument for the new
exponent to equal the original gap exponent D. The new law samples
a motion deep in a limiting geometry. It need not sample consecutive
gaps of the original lists.

If the original law has positive probability of no line, simply
condition there. [Ordinary angles §5](ordinary_angles.md#5-the-line-free-alternative)
gives the strict bound for D > 0 and at zero there is nothing to
check about the exponent. Otherwise [cycle](cycle.md) gives D > 0.
We treat this last case below. The proof of this reduction does
**not** require the proposed ordinary corner inequality.

## 1. A new counting function

Take one state satisfying [tail §§1–5](tail.md). On the actual
tiling keep the speed g(v) at every vertex, the directions, shape,
comparison signs, relative speed marks and the [flow](credit.md#2-a-flow-on-the-whole-tiling).
Fix the old root as the origin of the horizontal coordinate x.
Put u(v) = min(1,g(v)), and for ε > 0 sufficiently small set

    w(v) = exp(−ε |x(v)|),
    Nε(t) = Σ_{u(v) ≥ t} w(v),       0 < t ≤ 1,
    dε = limsup as t ↓ 0 of log Nε(t) / log(1/t).

By the final exponent step in tail §4,

    Nε(t) ≤ t^(−0.24999) Σ_v w(v) g(v)^0.24999 < ∞.

The moving descendants in a bounded interval of x from tail §5
give Nε(t) → ∞. As ε decreases, dε is nondecreasing and between
0 and 0.24999. Set s = lim as ε ↓ 0 of dε.

We will sample vertices with weights w(v)b(v), taking each of their
seven flags equally. Let W = Σ_v w(v)b(v). The choices have 0 ≤ b ≤ 1
and give finite W as large as desired for each fixed ε. Two kinds of
sets have bounded total w for that ε:

* all vertices up to any fixed depth,
* vertices within any fixed graph distance of {v : g(v) ≥ 1}.

The first follows by column counts. For the second use Nε(1), bounded
degree and |Δx| ≤ 2 per edge. At step j choose ε decreasing to zero
and take W larger than j times both bounds for depth and distance j.
Thus the new root escapes to unbounded depth in probability and the
clipping u = min(1,g) is irrelevant on fixed windows with probability
tending to one.

## 2. The choice of weights

If s > 0 take ε small enough that dε > 0. Choose 0 < h < dε/2
tending to zero and use

    b(v) = u(v)^(dε−h)                   if u(v) ≥ t,
           t^(−2h) u(v)^(dε+h)          otherwise.

Finiteness follows by summing the small-speed dyadic bins with
Nε(y) = O(y^(−dε−h/2)) for these fixed ε,h. At arbitrarily small t,
Nε(t) ≥ t^(−dε+h/2), so W ≥ t^(−h/2). On unclipped windows the
weight ratios between positive speeds are squeezed between the
corresponding powers dε±h in either order. Thus at a sampled root
the smaller-endpoint factor for a target of limiting relative speed
q is min(1,q^s), including 0 and infinity.

If s = 0 every dε is zero. Use b(v) = 1{u(v) ≥ exp(−L)}. At step j
take L arbitrarily large with

    Nε(exp(−L−j)) ≤ (1+1/j) Nε(exp(−L)).

This is possible by subexponential growth in L, and W = Nε(exp(−L))
can meet both requirements in §1. An inactive target with speed at
least exp(−j) times the sampled speed, outside the clipping exceptions,
lies in the extra band on the left. For a fixed flag move of distance r
its probability is at most exp(2rε)/j plus the clipping error, by
bijectivity on flags. Thus in the limit inactive sites have zero speed
relative to the sampled root. Keep the limiting activity bits.

## 3. Passing to the limit

Use the compact marked arrays of [scales §4](scales.md#4-marking-reversibility-and-full-payments)
and include the flow and all smaller-endpoint factors. Recenter the
geometry at each sampled flag. The old origin and its numerical
coordinate are used for sampling only. For a flag change a of
distance r, compare the two sums at the smaller weight of the two
ends, excluding w from that minimum. Reindex by the inverse flag
change. The only discrepancy is the factor w, whose ratio lies in
[exp(−2rε),exp(2rε)]. In particular the error for a bounded continuous
test divided by W is at most its supremum norm times exp(2rε)−1.
There are no cuts or stabilizer identifications in this step.

Along a subsequence the marked laws converge. With i = ao and
k = a⁻¹o the limiting identity is

    E [ zₒᵢ F(Tₐ X) ] = E [ zₒₖ F(X) ].

As in scales §4 it extends to bounded Borel tests. At s > 0 take
F to detect zero relative speed at k. Infinite ratios at i are
therefore null. Removing the truncation on the positive finite
part gives

    E [ qᵢ^s 1{qᵢ>0} F(Tₐ X) ] = E [ 1{qₖ>0} F(X) ]

for nonnegative tests. At zero the factors in the first identity
are activity bits. Reversing null events gives the speed separation
from inactive sites at every active vertex. The antisymmetry,
capacity and divergence conditions on the flow are finite closed
conditions. They survive at every vertex. The flow remains an extra
mark and need not be recoverable from the new geometry alone.

Finally every fixed ball in the new state has coherent comparison
signs. To see the geometric content, take a diagonal sequence of the
sampled windows tending to a state in the support, requiring depth
to tend to infinity. Each finite window then lies off the old line.
Approximate that window in turn by the old actual comparisons, to
arbitrarily small relative error at its finitely many positive speeds.
This is possible even if the chosen center speeds in the old field
tend to zero. For zero speeds retain the old ratio and direction marks
from the approximating comparisons. The same diagonal choice supplies
arbitrarily many disjoint approximations of the shape on fixed balls
from the old many-copy property. All signs agree across ordinary edges
of the sampled windows, including where the velocity vanishes. A new
endless flat zigzag in the limiting shape would force alternating signs
on a fixed central window by the [six-position test](quotient.md#3-edges-at-which-the-sign-changes)
in its [actual-flag version](cuts.md#1-local-order). This is impossible.

## Remaining distinction

The two routes now have the same low-exponent, line-free target.
Only the route that started on the spine has supplied the additional
growth flow here. In the direct route the
[nonabelian stabilizer issue](cuts.md#6-a-restriction-on-the-stabilizer-exception)
has not been disposed of. Excluding line-free laws as such would suffice
for both. Finding one would still require a lift to an embedded sheet.

[Surface cuts and essential loops](rank.md) give a quantitative
restriction on the direct route. The loss of growth is bounded by
an integral of topological charges on finite sets. The result
allows some nonabelian stabilizers. The [limit argument](rank_limits.md)
extends the ordinary payments to binary jumps. The possible
density of the topological charges remains open.
