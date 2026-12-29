# Moving the test off the flat zigzag

29 December 2026 · Proof draft for independent review

[Why the tail must move](cycle.md) · [The selected law](scales.md) ·
[Angles at ordinary vertices](ordinary_angles.md) ·
[The strip flow](credit.md#2-a-flow-on-the-whole-tiling) ·
[Arithmetic replay](tail.py)

**Follow-up.** [Recenter inside the tail](recenter.md) to obtain a
line-free law below quarter power, even without the local rule.

## Result

Suppose the selected law at D > 0 gives positive probability to a
unique flat zigzag. Call it the spine and let g be the speed relative
to the moving root. Conditional on this event, almost surely:

1. Motion has **finite total quarter-power weight** after an arbitrarily
   small exponential discount along the spine. There is no discount in
   depth. This holds even if D is close to one.
2. At power one, the total discounted speed at depths ≥ k+1 is at most
   **0.975** times the total at depths ≥ k, for every k ≥ 1. There is a
   nonzero glide-invariant one-sided infinitesimal field with summable
   speed in a glide cell on the same limiting geometry.
3. For every bounded ordinary edge rule as specified in §5, there must
   be moving **ordinary seven-stars arbitrarily far out with score
   arbitrarily close to zero or lower**. This uses the actual motion
   and all seven neighbors together.

The [complete ordinary proof](star_frontier.md) gives a uniform
lower bound of .0010079 for the rule at 1/4 in
[Claude's search](https://github.com/minormobius/agent01/blob/cd39a9731317c9aae10adc1267e651597ec20355/seven/lab/OUTWARD.md).
Its K is bounded by the coefficient sums and adds to two under
edge reversal. At an ordinary moving vertex of depth ≥ 2 its
seven neighbours are off the spine. Thus item 3 contradicts the
bound. Subject to the preceding results and the signed checks,
the moving-tail alternative is excluded. No special payment at
a spine vertex, shared tip or private tip enters this implication.
The [binary one-line case](cycle.md)
uses the earlier finite test. A separate issue in the line-free case
is the availability of the growth term there.

The argument uses the preceding selection, shape, propagation and cycle
drafts, [ordinary angles](ordinary_angles.md), and the computational
**single-face** results of [Paper 11](../../../papers/p11/paper.tex).
It does not assume a dimension bound for a sheet with closed hinges.

## 1. Sum over every depth at once

Use the [collar](credit.md#2-a-flow-on-the-whole-tiling) on both sides.
Give the indexed spine coordinates i ∈ ℤ. Each vertex v has a nonempty
set I(v) of possible spine ancestors by following parents inward, with
I(Vᵢ) = {i}. On a given wing the indices have one parity. Each set is
a singleton or two consecutive sites of this parity. In fact consecutive
sites of any rim together have at most two consecutive parents, by the
overlapping child lists. Iterate this fact. On an edge the union of
the two endpoint sets has diameter at most two in spine indices, also
for the central edges. Put x(v) at the midpoint of the extreme indices,
an integer. Changing the indexing only translates or reflects these
coordinates. In particular the absolute offsets are intrinsic.

For fixed depth r and integer n ≥ 0, apply
[reversal (2)](scales.md#4-marking-reversibility-and-full-payments)
on the line event to pairs (o,v) with root at depth r and
|x(v)−x(o)| = n. We get

    E [ 1{depth(o)=r} Σ_{v at offset n} g(v)^D ] ≤ Cᵣ.           (1)

First bound the target depth, so the moves have bounded range. Average
over the seven target flags and use the inverse indicators. A reverse
root has at most Cᵣ possible sources of depth r, **independently of
the target depth and n**. There are at most two source coordinates,
each within one of a spine ancestor, and at most 4ʳ descendants per
ancestor. For example Cᵣ = 6·4ʳ works. Counting only moving sources
reduces the bound. Remove the depth bound by monotone convergence.
This counts a source once in the reverse sum, without paying for it
again at every possible depth.

Write w(v) = exp(−ε |x(v)−x(o)|). Sum (1) against exp(−ε n), then
take countably many r and positive ε decreasing to zero. In a single
state of full conditional probability we have, for every ε > 0,

    Σ_v w(v) g(v)^D < ∞.

This holds at every s ≥ D in place of D. Use discount εD/s first,
then raise the summable nonnegative sequence to power s/D. In
particular we can start at **s = 1**. No change of exponent in the
probability identity has been made.

## 2. The face estimate

At power s in [1/4,1] use Paper 11's second rule F_* through 0.26
and its first rule F above 0.26. At s = 1 the certified margin η
is 0.023. Throughout the interval we can use η = 0.0001.

Here are details for the uniform margin. Subtract the target times
the sum of speed powers and normalize the fastest speed to one.
On the two quarter intervals the endpoint surplus is at least 0.0003.
The chord error is at most 2.27·0.02²/4 < 0.0003. Above 0.261165890
Paper 11 already gives margin 0.001. On the intervening part of the
first chord put l = 0.259464695, u = 0.261165890, t = (s−l)/(u−l).
The two endpoint surpluses are bounded below by −0.0003 and 0.0009,
since the sum of powers is between one and three. For s ≥ 0.26,

    −0.0003 (1−t) + 0.0009 t − 2.27 ((u−l)/l)² t(1−t) > 0.

For this use of the chord with a negative left bound, note explicitly
that the second derivative estimate also holds for a positive middle
coefficient and negative last coefficient. Either positive coefficient
alone is bounded by the same (5/7 + 2·0.974)π by assigning the edge
costs to slower ends. If both coefficients are positive the expression
decreases to the right endpoint. If neither is positive it is concave.
The calculation does not interpolate across different rules.

Use α = 2π/7 and bᵢ = g(i)^s. At a corner i in an oriented face f let

    Hᵢ(f) = bᵢ (φᵢ−α) − Σ_{j in f, j ≠ i} Kᵢⱼ Tᵢⱼ(f).

Here T is the inclination toward the interior of f, φ is longitude,
and K is the Paper 11 signed edge coefficient at power s, using
outgoing axial projection. Thus Kⱼᵢ = −Kᵢⱼ by the mean-edge equation,
and |Kᵢⱼ| ≤ 0.974 min(bᵢ,bⱼ). Take H = 0 at zero speed. We have

    |Hᵢ(f)| ≤ 6 bᵢ,        Σ_{i in f} Hᵢ(f) ≥ η Σ_{i in f} bᵢ.

Indeed |T| ≤ π/2 and 0 ≤ φ ≤ π. The second inequality is precisely
the single-face certificate. Nonnegative normal components and shared
axial projections are the inputs. At ordinary vertices use the
[angle lemma](ordinary_angles.md) with its polar allocations. At a
spine vertex only individual outer face data are needed. At a polar
endpoint there choose any allowed allocation for that face.

## 3. Uniform contraction in depth

Fix 0 < ε ≤ 10⁻⁷. The weight ratio on each edge is at most
1 + δ with δ = 10⁻⁶. Let

    Mₖ(s) = Σ_{depth(v) ≥ k} w(v) bᵥ,    Rₖ(s) = Mₖ(s) − Mₖ₊₁(s).

For now suppose M₀(s) is finite. At k ≥ 1 take all faces touching
depth ≥ k+1. These have every corner at depth ≥ k. At each such
face, multiplying first by its least w, then using the absolute
corner bound on the differences, gives

    Σ_{i in f} wᵢ Hᵢ(f) ≥ (η − 7δ) Σ_{i in f} wᵢ bᵢ.

Every vertex deeper than k has seven included corners. Every vertex
at k has four or five, according to its parent count. Sum by vertices.
All longitude terms deeper than k cancel. At depth k their total is
at most 3α Rₖ, by nonnegative increments and the full 2π sum.

At an edge with both faces included, the inclinations at each end
sum to the same signed fold when the coefficient is nonzero.
The residual has magnitude ≤ π |wᵢ−wⱼ| min(bᵢ,bⱼ). All such errors
together cost at most 7πδ (Mₖ₊₁ + Rₖ). The edges with just one
included face are exactly the lateral edges of rim k. Each costs at
most 0.974π times the mean of its two weighted powers, using the
inclination bound separately at both ends. Each site has two such
edges. Hence

    [7(η−7δ) − 7πδ] Mₖ₊₁ ≤ [3α + 0.974π + 7πδ] Rₖ.             (2)

All regroupings are absolutely convergent. In particular no assumption
on the last ring of a finite truncation is involved. The bracket on
the right is below 6. That on the left exceeds 0.0006 throughout
and 0.16 at power one. Therefore

    Mₖ₊₁(s) ≤ 0.99991 Mₖ(s),        Mₖ₊₁(1) ≤ 0.975 Mₖ(1).

We also need the initial cut. Take every face meeting depth ≥ 1,
omitting the central triangles. Bound the four spine corners per
site directly by 24 R₀. In the ordinary corner sum, terms on the
three spokes to each spine site cost at most 3π(1+δ) R₀ in total.
All ordinary-to-ordinary edges pair as before. This gives

    [7(η−7δ) − 7πδ] M₁ ≤ 34 R₀.                              (3)

In particular the spine must move. This estimate does not invoke
a longitude identity at a reduced five-star.

## 4. Stepping down to quarter power

The weighted number of sites at depth k is ≤ C(ε) 4ᵏ by the column
count in §1. If M₀(s) is finite and 19999/20000 ≤ a ≤ 1, Hölder's
inequality on that ring gives

    Rₖ(as) ≤ Rₖ(s)^a [C(ε) 4ᵏ]^(1−a).

For k ≥ 1 the right side decays geometrically by (2), because

    0.99991^a 4^(1−a) < 1.

Thus M₀(as) is finite. Starting at one and repeating with the same
factor, shortening the last step, reaches 1/4 in finitely many steps.
Even **0.24999** is reached by one last application from 1/4, without
needing a face inequality at that smaller power. No uniform bound
on the sizes of the sums as the exponent changes was used. At every
certified power (2) and (3) apply anew with the same constants.

## 5. Now move all the weight away from the spine

By the [cycle exclusion](cycle.md) there is a moving site at a depth
r ≥ 3. By [outward §§3–4](outward.md#3-propagation-at-every-depth)
there are moving sites at arbitrarily large depths with ancestors on
rim r within 66 lateral steps of that site. Thus infinitely many moving
sites have x in **one bounded interval**, even though their speeds may
be tiny.

For fixed ε as above put

    cᵢ = min(1,(g(i)/T)^(1/4)),     W = Σᵢ wᵢ cᵢ,     T > 0.

Section 4 gives W < ∞. As T decreases to zero the indicated sites
force W → ∞ by monotone convergence. Every fixed number of inner
rings has weight bounded independently of T by the column count.
They therefore carry a vanishing fraction. This is a new deterministic
sum on one state, with no change of measure on the original gap lists.

### The ordinary test still needed

Choose any uniformly bounded directed edge rule L with
Lᵢⱼ + Lⱼᵢ = 2 on edges between moving ordinary vertices.
Use a consistent rule at both ends and put L = 1 on other edges.
For a moving vertex i of depth ≥ 2 define its conservative score

    Bᵢ = √5 − 7 + Σ_{j moving next to i} min(Lᵢⱼ, mᵢⱼ Lᵢⱼ),
    mᵢⱼ = min(1,g(j)/g(i))^(1/4).

A stationary neighbor contributes zero. Allowing a nonpositive
contribution there as a further lower bound is harmless. On moving
edges the kernel of [thin_tips §1](thin_tips.md#1-which-inequality-fails)
is one candidate, with g(j)/g(i) the speed ratio and θ the common
fold. This use needs only a single ordinary star with its actual seven
neighbor velocities, including their shared lateral constraints.

For every such rule and every d ≥ 2,

    inf { Bᵢ : depth(i) ≥ d and g(i) > 0 } ≤ 0.                 (4)

Indeed use the antisymmetric unit-capacity flow p of
[credit §2](credit.md#2-a-flow-on-the-whole-tiling), of divergence √5.
For cᵢ > 0 let zᵢⱼ = min(1,cⱼ/cᵢ). Then

    Aᵢ = Σⱼ zᵢⱼ (Lᵢⱼ−1+pᵢⱼ)
       = √5−7 + Σⱼ zᵢⱼ Lᵢⱼ + Σⱼ (1−pᵢⱼ)(1−zᵢⱼ) ≥ Bᵢ

at depths ≥ 2, since mᵢⱼ ≤ zᵢⱼ ≤ 1 on moving edges. Define A = 0
at stationary sites. On multiplying by cᵢ the edge terms are exactly
antisymmetric, with absolute values bounded by a constant times
min(cᵢ,cⱼ). Consequently |Σ wᵢ cᵢ Aᵢ| ≤ C (exp(2ε)−1) W, where C
depends only on the rule bound and degree. Discard depths below d
at bounded cost for fixed ε,d. Divide by W, **first** take T down
to zero and **then** ε down to zero. This proves (4).

One can use a smaller test family as well. For any fixed d and positive
tolerance, some actual moving ordinary star beyond d and some **single
common cap** have √5−7 + Σ zᵢⱼ Lᵢⱼ below that tolerance. This follows
from the same inequality before minimizing over weights independently.
A strictly positive uniform lower bound for this common-cap test
would suffice. For minimization over caps, a finite set per star is given in
[the growth note](../../../papers/p14/growth.md).

Equation (4) shifts the possible obstruction away from the exceptional
vertices altogether. It does not prove that a negative star exists or
that a limiting zero is attained at finite speed ratios. The growth
flow here uses the specified spine on the whole tiling. We have not
assumed such a flow descends to an arbitrary gap quotient.

## 6. A repeating field for a construction test

Here is a second consequence, independent of the ordinary
test. Write G for the three-index glide of the [common shape](one_line.md).
The physical signed normals are G-invariant by
[strip_mode §3](strip_mode.md#3-the-glide-and-the-motion). Let U be
the actual velocity field and take one representative v of each glide
orbit with x(v) in {0,1,2}, numbering so x(o) = 0. Use

    Fε(v) = Σ_{j in ℤ} exp(−3ε |j|) U(Gʲv) / M₀(1)

on **all** vertices v. For representatives the weights in this sum
are within a factor exp(2ε) of w(Gʲv). The field satisfies the
homogeneous edge equations and nonnegative face products by linearity.
At all representatives together its sum of norms is at most exp(2ε).
Shifting an index changes any term's coefficient by a relative factor
at most exp(3ε)−1. Thus a coordinatewise subsequential limit as ε ↓ 0
exists and satisfies F(Gv) = F(v).

The limit cannot be zero. By (3) at exponent one at least
0.16/(34+0.16) of the normalized speed is on the spine. At each of
its three representatives the sum of signed normal products bounds
the velocity norm from below by a positive multiple on the one-sided
cone. Indeed the seven face planes have no common axis by the odd-walk
argument in [ordinary angles §3](ordinary_angles.md#3-longitude-including-repeated-visits).
Use compactness on the unit sphere and the minimum over these three
stars. This linear functional prevents cancellation under averaging.
For example we may take the sum over the three representatives before
passing to the limit.

By (2) at exponent one and finite partial sums followed by monotone
convergence, the resulting normalization satisfies

    Σ_{representatives at depth ≥ k} |F(v)| ≤ 0.975^(k−1),    k ≥ 1.

This field has multiplier **one**. It is a necessary linear condition
on the limiting geometry. The initial velocities need not repeat.
We have used the angle and propagation tests on the original motion,
without assuming the averaged field is itself a genuine comparison
or integrates to a flex.

## Replay and scope

Run from this directory with assertions enabled.

    python3 -BS tail.py
    python3 -BS rim_flow.py
    OMP_NUM_THREADS=3 python3 -BS ../../../papers/p11/check.py --stress

The last command rebuilds the two single-face verifiers.
The 16 first-rule runs checked 22,283,346 boxes and the three quarter
runs 4,374,526 boxes here. The arithmetic replay checks the new
interpolation, contraction, exponent step and finite collar counts.
The geometry, selection, limiting sums and reductions remain
mathematical arguments for audit. Neither the local inequality nor
the unrestricted infinite embedding question is settled here.
