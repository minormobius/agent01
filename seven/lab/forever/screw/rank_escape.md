# A fixed amount of topology cannot account for the gaps

29 December 2026 · Proof draft for independent audit ·
[Checks](rank_escape.py) · [Surface cuts](rank.md) ·
[Infinite speed ratios](rank_limits.md) · [Genuine gaps](scales.md)

**Result.** Assume an injective unit equilateral placement of the
whole {3,7} plane. Use both orders of the [positive gap labels](cuts.md#5-traces-and-the-missing-target-term).
For each orbit let S be the quotient of the tiling by the common
stabilizer of the two absolute placements. Put

    h = 2.235060,     q = 7−h = 4.764940,
    Δ(S) = sup { h |A| − |∂A| : A a finite vertex set in S }.

Count edges with multiplicity. For **every fixed finite C** there
is a uniform bound on the number of distinct positive labels with
midpoint in a spatial unit ball and Δ(S) ≤ C.

In particular this holds for **any fixed bound on the number of
generators of the common stabilizer**, including nonabelian groups.
There must be unbounded local counts after discarding all those
orbits, since the [full count is unbounded](intervals.md#5-from-counts-to-mass).
The constant in the local bound may depend on C and the placement.
The conclusion does not require one single orbit with Δ infinite.
It permits different finite ranks tending to infinity.

[The spatial refinement](rank_windows.md) requires deficits even
for sets whose images lie inside one fixed-size cube.

The proof uses the earlier selection and spine results, the
[ordinary grid certificate](star_frontier.md) and its
[extension at exponent zero](rank_limits.md). The new step is
that an individual flag cannot retain a positive fraction of
the mass of its own orbit in the selected limit.

## 1. Select on the proposed exception

Suppose the conclusion fails for C. Restrict the positive lists
of labels to **whole label orbits** with Δ ≤ C, retaining both
orders. Here the orbit includes changes of marking with zero or
missing labels, to which we assign zero mass. We only filter the
resulting labels. No new gaps are formed by deleting entries of
an ordered list.

Use [scales §§1–4](scales.md) with counts and exponent D computed
afresh on this family. All the required inputs persist. The
counts increase without bound by assumption and the variation
bound gives O(1/t). A retained source can lose a positive target
under a fixed move only at one of the old exceptions, since the
target is in the same orbit. The extra-band injection at D = 0
and the power estimates at D > 0 therefore still apply. The
diagonal choices give the same local geometry and exchange
identities, with no assumption on equality between this D and
the packing exponent.

Line-freeness of the individual nonabelian traces alone
would not justify passage to a line-free limit. Use the general
results, [the one-line theorem](one_line.md), [binary exclusion](cycle.md)
and [moving-tail contradiction](tail.md). These use the selected
comparison and reversal properties just listed. Thus the selected
law is almost surely line-free. The local estimates give

    E Σⱼ zₒⱼ = E Σⱼ zₒⱼ Kₒⱼ > q.                               (1)

Use the ordinary K for D > 0, where D < 1/4 by
[ordinary angles §5](ordinary_angles.md#5-the-line-free-alternative).
For D = 0 use the complementary signed payments of
[the limit argument](rank_limits.md). The strict inequality is
the payment-sum threshold of the grid, before rounding the
margin for B.

## 2. Retain the exact identifications

At a selection step write mₓ for the discounted sampling mass
of a flag label. Put Wₛ = Σₓ∈ₛ mₓ and W = Σₛ Wₛ. Work on
occupied orbits. In addition to the [usual marks](scales.md#4-marking-reversibility-and-full-payments)
record at the sampled flag x

    a = mₓ/Wₛ,        a_g = m_(xg)/Wₛ,        1{xg = xk}

for all fixed changes g,k. The equality bits concern exact
equality of the ordered absolute placements, including the
reindexed labels absent from the positive list. These are
countably many compact marks. Pass to a joint subsequential
limit, keeping the same names for limiting variables.

The equality relation remains an equivalence invariant under
simultaneous right changes. It defines a subgroup Λ by taking
the class of the identity. The limiting flags modulo the
recorded equalities are its left cosets Λg. Any fixed finite
collection of different classes is distinct eventually along
a realizing sequence, so the sum of their a_g is at most one.
This holds simultaneously for every finite collection. There
may be further coincidences of limiting positions. **Do not
identify them.**

The action of Λ is free on vertices, edges and faces by the
[flag argument](rank.md#1-a-cut-on-a-surface). Each recorded
symmetry preserves the approximating ordered pair eventually.
Hence it preserves all limiting positions, ratios and directions
of positive motions. At a moving vertex the direction fixes
the choice of normal orientation because the normals span space
and their signed products are nonnegative. The signed turns
are fixed as well. At a nonpolar return use the inclination
sum. At a polar return the jump cannot be 2π since the other
arcs have positive total advance by [ordinary angles §3](ordinary_angles.md#3-longitude-including-repeated-visits).
This distinguishes it from the zero jump. Thus the edge payments
used below are well defined on the recorded quotient.

For each fixed g the ratio of spatial discounts tends to one.
A positive target missing at g has vanishing source probability
by the cut estimates, also in the restricted selection. In the
positive branch (all ratios finite almost surely), writing Gᵥ
for the speed at v relative to the root gives

    a_g = a Gᵥᴰ,      v = go.

At Gᵥ = 0 the ratio tends to zero since the exponents stay
bounded away from zero. In the binary branch a_g = a at every
active target and a_g = 0 otherwise. Indeed activity means
the target weight before discount is exactly one. The
equalities hold simultaneously by countability. They can
also be read off from convergence of joint finite arrays
off the exceptional events.

## 3. No atom within an orbit

Suppose a > 0. At D > 0, picking one flag per vertex of the
recorded quotient shows Σᵥ Gᵥᴰ ≤ 1/a. In particular the speeds
are bounded and their powers p = 19/12 are summable since
p > D. They give a nonzero infinitesimal field on the quotient.

At D = 0 there are at most 1/a active flags on that quotient.
Take the fastest class among its finitely many active vertices,
normalize the velocities at this scale and give every slower or
inactive vertex zero velocity. This is well defined by the
[ordered speed classes](records.md#3-selecting-the-active-classes).
On each edge divide the mean-edge identity by a representative
speed of this class. Both velocities have finite limits, so the
result is again an infinitesimal field. It is nonzero, has
finite support and obeys the ordinary angle identities at
every moving vertex. This step does not change root probabilities
or condition an exchange identity.

Both alternatives contradict the same local inequality. Use only
[the two-variable sector bound of Paper 2](../../../papers/p2/paper.tex),
with f(t) = sign(t)|t|ᵖ. At a moving vertex v let bᵥw be the
outgoing unit ray along an edge and Vᵥ the velocity. Set

    Jᵥw = −θᵥw f(bᵥw · Vᵥ),        Jᵥw = 0 at a stationary v.

On each of the seven arcs use the sector bound for the unit
direction, including the assigned polar advances. The terms
1.163(φ−2π/7) sum to zero. The inclinations sum to the
common signed fold, even at a shut hinge. Multiplying by
|Vᵥ|ᵖ gives

    Σ_w Jᵥw ≥ .007 |Vᵥ|ᵖ,          |Jᵥw| ≤ π |Vᵥ|ᵖ.

This uses the arc inequality with the selected angle data,
without requiring simple limiting links. Reversing an edge
negates the projected speed by first-order length preservation.
At a stationary endpoint the projection at the other end is
zero too. The directed sum converges absolutely, hence cancels
in pairs. This contradicts the strictly positive total divergence.
We have proved **a = 0 almost surely**.

## 4. Pay a fixed cut loss once per orbit

At each selection step let Pₛ = supₓ∈ₛ mₓ. For 0 < δ < 1,

    Σₛ Pₛ / W ≤ δ + Pr(mₓ/Wₛ ≥ δ).

Indeed an orbit of small peak costs at most δ Wₛ. Otherwise
its maximum is attained by summability and is counted among
the large atoms. By §3 the probability tends to zero for every
fixed δ. Thus Σₛ Pₛ = o(W).

Average the seven flag masses at each vertex to obtain Mᵥ,
and T = W/7. In each orbit integrate the cut inequality for
Aₜ = {v : Mᵥ ≥ t}, t > 0. The additive loss C occurs only up
to the largest Mᵥ, at most Pₛ. Therefore

    Σ_{vw edges} |Mᵥ−M_w| ≥ h T − C Σₛ Pₛ = h T − o(T).

Twice the sum of undirected minima is 7T minus this variation.
As in [rank §3](rank.md#3-apply-the-cut-before-passing-to-a-limit),
averaging the 49 flag pairs across each edge can only reduce
the minimum. The spatial discount error and missing-target
error vanish. It follows that E Σ z ≤ 7−h = q, contrary to (1).

## 5. Consequences

By the [ambient defect cap](rank.md#2-charging-only-essential-loops),
a quotient with defect dₛ has Δ(S) ≤ 6√5 dₛ. A bound on the number
of generators bounds its first Betti number and hence dₛ in
both the compact and noncompact cases. This proves the stated
rank consequence. In particular every single finitely generated
orbit has uniformly bounded counts in spatial unit balls.

For arbitrarily large C there must be labels admitting finite
domains with

    h |A| − |∂A| > C,
    D(A) > (1−h/√5)|A|/6 + C/(6√5).

The coefficient of |A| exceeds 75 per million. Deleting any
one vertex from A reduces the first deficit by at most h+7.
Consequently one can require the domain to avoid any prescribed
number r of vertices by starting with C larger by (h+7)r.
This statement concerns total defect. It does not assume that
one connected component supplies all of it.

The argument also applies if the retained family is any union
of whole orbits with a uniform additive cut loss. In particular
a collection of orbits with infinitely generated stabilizers
would still be excluded if they satisfy that cut bound.

## 6. Reproduction

Run `python3 -BS rank_escape.py`. The test uses the genus-two
surface from [rank.py](rank.py). It checks all 4,096 subsets
(317 with positive deficit), all 24,576 single-vertex removals,
512 weighted cuts with the 49 flag pairs and 7,775 mass arrays
at nine thresholds each. It reruns the original integer sector
certificate of Paper 2, with 184,238 rectangles accepted, 11,864
outside, depth 20 and lower bound 68723904/68719476736 > .001.
The limiting arguments and the deduction from the earlier
certificates require mathematical review.
