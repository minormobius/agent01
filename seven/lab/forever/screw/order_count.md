# Irregular layer changes must have the full gap exponent

29 December 2026 · Proof draft for audit · [Three-layer test](order_loops.md) ·
[Finite checks](order_count.py) · [Growth](rank_growth.md)

Assume the earlier reductions for an injective unit {3,7} plane.
The [loop test](order_loops.md) needs a bound on the exceptions
to one-dimensional regularity. We show **how many exceptions
a putative sheet needs**, at actual positive gaps. At D > 0
we use only the positive-power theory. The conclusion at D = 0
also uses [the binary transfer](rank_limits.md). The counting
argument also works separately with [the fractional power
test](order_power.md) in place of the three-layer test.

## 1. Count a failure at a particular gap

Use α = 1/3. Fix one order of a gap x in a list L and
one of the 49 changes g to a neighbor with a specified marking.
Require that xg be a positive gap in a target list J. Use
the first trace of the ordered pair for the test. Take
actual flags approaching that endpoint in L and look at
their matched scalars in J. Measure distances in both lists
from the corresponding endpoint with positive sign. Call
the incidence (L,x,g,J) bad if this scalar correspondence
fails the bi-Lipschitz or three-point condition of
[§2](order_loops.md#2-mark-edges-by-a-test-on-triples)
on every sufficiently small tail. When an endpoint is attained,
treat the incidence as good. The stabilizer there is trivial
so the whole graph already passes the cut bound. The constant in that test
may be arbitrarily large but must be finite on some tail.

The target germ exists even if a cut for g separates the
two ends of x. Indeed the changed flags converge to the
first trace of xg. The enlarged-list convexity argument of
[§1](order_loops.md#1-returns-at-the-end-of-a-gap) brackets
them in J by two actual members straddling the target gap.
The target gap is positive so they approach the required
endpoint on the only available side. Apply the same argument
backwards. This proves that the germs correspond cofinally.
The test does not involve transporting actual points through
the interior of a gap.

Let N_bad(t) be the supremum over spatial unit balls of the
number of such incidences at source midpoints in the ball
with **both** displacements at least t. Then

    N_bad(t) is unbounded as t decreases to zero,
    limsup log N_bad(t) / log(1/t) = D.                         (1)

The upper estimate is immediate. There are boundedly many lists
in a fixed bounded spatial enlargement, and within a list a label
determines its scalar gap. The number of moves is fixed.

## 2. Weighted lower estimate

At a step of the [selection](scales.md) use the original
discounted flag masses, W their total and Mᵥ the mean of
seven flag masses at v, giving total T = W/7. Work separately
on each ordered-pair orbit. At each positive vertex choose one
positive marking and a realizing list as witness. Use the first
trace and this list's linear scalar at that vertex. All nonzero
flag masses at v agree because only the two root positions
enter the weight.

These choices fit the loop argument simultaneously on any
finite graph of occupied vertices. Start with an actual tail
for one gap in the orbit. For any chosen lift of another
vertex move to its witness marking. As in §1 the images
are eventually in its witness list and cofinal at its
first trace. Different lifts amount to reindexing by a
stabilizer element. Hence a marked graph edge gives precisely
the scalar germ from its source witness to its target witness.
Non-witness vertices outside this graph are unnecessary.

Let Bₘ be the sum of min(Mᵥ,M_w) over unmarked undirected
internal edges, counting parallel edges. Apply the marked-edge
bound to finite positive superlevel sets, then integrate.
By [the 49-move comparison](rank.md#3-apply-the-cut-before-passing-to-a-limit)
and the [strict lower payment](rank_escape.md#1-select-on-the-proposed-exception)
of the limiting law,

    (4.764940 − o(1)) T ≤ Σ_{v→w} min(Mᵥ,M_w)
                         ≤ (7−√5) T + 2 Bₘ.

Thus liminf Bₘ/T ≥ (4.764940−7+√5)/2 > .000503.
Each edge counted has a bad incidence of weight at least
that minimum, using the smaller witness mass. Take one
direction per edge. There is no reuse because a source label
and a fixed move determine the edge, even for parallel edges.

If D > 0 and the exponent in (1) were strictly smaller, choose
p strictly between them. Each smaller witness mass is bounded
by the spatial discount at the source times exp(η) times
min(u(x),u(xg))^p, at all late stages. This uses the lower
logarithmic slope D−δ ≥ p in the selection and u ≤ 1. The
sum is bounded uniformly in the spatial center for fixed η
by dyadic summation in the unit cubes. Take the selection
scales small enough to dominate these bounds as η decreases,
as for the original cut exceptions. This would give Bₘ = o(T).
At D = 0 the same contradiction follows from bounded counts
per spatial unit ball, with exponent zero and the binary
weights. This proves (1).

## 3. A polynomial obstruction independent of derivative estimates

For fixed L,g,J, consider the planar set of scalar pairs
(t(A),s(Ag)) for actual A in L with Ag in J. Suppose a
nonzero real polynomial F of total degree k vanishes there.
It is enough that the **same** F vanish on some actual tail
at each incidence being counted, with different neighborhoods
allowed. Then there are at most

    4k(k−1) bad incidences                                         (2)

for that list pair and move. This bound has no scale parameter.

Remove repeated factors and all factors in only one variable.
The latter vanish at only finitely many samples since both
scalar coordinates are strict on actual flags. The resulting
polynomial still vanishes on sufficiently small tails and by
continuity at the limiting pairs. If only a constant remains
there are no such tails. Otherwise the square-free polynomial
has no common component with either partial derivative over
the complex numbers. Indeed each irreducible factor depends
on both variables, and differentiation in either lowers
the degree in that variable. Nonreal univariate factors would
have been removed together with their conjugates.

Unless one partial vanishes, the implicit function theorem
gives a unique analytic correspondence near the limiting pair
with nonzero derivative. With the positive distance conventions
it is increasing on the tail. It passes (2) of the loop test
by bounded derivative of its log slope on a smaller interval
and the mean value theorem. Thus a bad pair is among at most
2k(k−1) points by Bézout applied to the two derivative tests.
A scalar can border at most two complementary intervals,
proving (2).

For a unit ball and threshold t define k to be the least
common degree bound allowing a polynomial per L,g,J on all
the relevant actual tails with both widths ≥ t, and infinity
if impossible. Take K(t) to be its supremum over balls.
Equations (1) and (2) show

    K(t) is unbounded,    limsup log K(t) / log(1/t) ≥ D/2.

Indeed there are uniformly boundedly many triples of lists
and moves for one ball. In particular a uniform subpower
bound for these local degrees would **force D = 0**, and
a uniform constant would exclude the binary case as well.
This concerns exact local relations. Interpolating finitely
many endpoint pairs does not suffice.

## 4. A consequence for the actual positions in three-space

In particular there is no uniform cover of the vertex positions
per unit ball by a bounded number of rationally parametrized
curves of bounded degree. Here a curve has coordinates Pᵢ(t)/Q(t)
with all degrees at most m and nonzero denominator at the
points used. This conclusion uses the unit edge equation.

Indeed use a bounded enlargement of each ball to cover also
the targets. Take a pair of curves X(t),Y(s) from the covers.
Constant curves supply only isolated samples on a strict list.
For two nonconstant curves the polynomial A(t,s) obtained
by clearing denominators in

    |X(t)−Y(s)|² − 1

is nonzero, of degree at most 4m. Otherwise each curve would
be contained in a sphere about every point of the other one.
Both real affine spans have dimension at least two since an
infinite subset of a sphere cannot lie on a line. Their direction
spaces would be perpendicular by subtracting the four distance
equations for any two pairs of points. This is impossible
in three dimensions.

Project to the two linear scalars U(t),V(s) for the lists.
The monomials Uⁱ Vʲ, i+j ≤ k, after multiplying by the product
of the two denominators to power k, have degree at most 2mk.
Modulo A the dimension of polynomials through degree N = 2mk
is at most 4m(N+1), by subtracting the dimension of multiples
of A. For k = 20m² this is strictly less than (k+1)(k+2)/2.
A nontrivial linear dependence gives the required polynomial
in the two scalars, valid at every matched pair on the two
curves. Multiply over the finitely many curve pairs to obtain
a uniform degree bound, contradicting §3.

This also explains why [the order example](order_model.md)
can use straight vertex paths. The exact distance constraint
on its edges is missing. Here we have not derived a polynomial
degree bound for the unrestricted sheet.

## Checks

Run `python3 -BS order_count.py`. It checks the weighted
comparison with missing markings, the dimensional count and
sample singularities of a polynomial relation. The run used
1,024 marking arrays, 16,484 charges, 1,000 degree bounds
and 52,020 slope comparisons. The arguments
about the selected laws and the analytic germs require review.
