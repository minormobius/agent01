# Choosing the weights from the growth of genuine gaps

28 December 2026 · Proof draft for independent review

[Stronger binary count · at least 2/3 off the spine](ends.md) ·
[Ordered lists and cuts](cuts.md) · [Unbounded counts](intervals.md) ·
[Paper 6](https://proofs.mino.mobi/seven/papers/p6/paper) ·
[Signed flow](credit.md) · [Finite checks](scales.py)

## Result

Suppose there is an injective unit equilateral realization of the
whole {3,7} plane in three-space. Use **all** the ordered gaps of
the lists in [cuts §5](cuts.md#5-traces-and-the-missing-target-term),
retaining both orders. Let N(t) be the supremum over spatial unit
balls of the number of distinct labels with midpoint in the ball
and root displacement u at least t. Define

    D = limsup as t ↓ 0 of log N(t) / log(1/t).

There is a choice of limiting comparison law with the following
properties, without assuming a uniform fold margin.

* If **D > 0**, the relative weight of a vertex with speed ratio g
  to the root is **exactly g^D**. No vertex has infinite ratio
  to the sampled root, almost surely. Zero is allowed. An
  integrable transfer may use the full donor weight.
* If **D = 0**, weights can be taken **binary**. The root is
  active. Each inactive vertex is infinitely slow relative to
  every active vertex, meaning that its speed ratio tends to zero.
  An active vertex may still have limiting ratio zero. At least **half** the probability
  is off the flat line, counting line-free roots as off the line.
  The same bound holds conditional on the line event when it
  has positive probability.

The conclusion concerns one selected law. Other cap choices
may behave differently.
[Astra's objection](https://github.com/minormobius/agent01/blob/f123f5b64757d27dc5286cf663dcd3781bd26ae1/audits/astra/four-d/c-f547a1b04fc75/README.md)
to deleting a cap at a preassigned exponent still applies.
The selection is related to Paper 6, especially its zero-power
counting argument. Here we work just with genuine gaps, including
order reversals and possible symmetries of their two traces.
We do not obtain D ≤ 1/4 from this argument.

**Follow-up.** The [closed-set argument](diffuse.md) and
[ordinary certificate](star_frontier.md) give d = D < 1/4
subject to the preceding results, even with order reversals.

## 1. Counts

By [intervals §5](intervals.md#5-from-counts-to-mass), N(t) is unbounded
as t decreases. It is O(1/t) by bounded root variation per list
and boundedly many lists per unit ball. Thus 0 ≤ D ≤ 1.
Choose units of displacement so all u ≤ 1. This constant rescaling
has no effect on D or ratios.

In fact D ≤ d for the uniform local packing exponent of the vertex
images, and **D = d whenever d < 1**. For the first inequality,
in each list the left endpoints of gaps counted at t have scalar
spacing at least a constant times t. They can be approximated by
actual flags with roots still separated at a constant multiple of t.
Only boundedly many lists and a bounded spatial enlargement are
needed. Conversely, if d < 1, each list's compact scalar closure
has length zero. Otherwise its packing numbers, and hence those
of the vertex images, would have exponent at least one.

For any D < b < 1 the number of scalar gaps of length at least t
in one list is O(t^−b), uniformly. Scalar length and u are comparable,
and within a list a labeled pair determines its gap. The gaps below t
have total length O(t^(1−b)) by a dyadic sum. Delete the open gaps
of length at least t from the scalar span. If the closure is null,
the remaining O(t^−b) closed intervals have total length O(t^(1−b)).
They contain O(t^−b) points of any t-separated scalar sample.
Assign one flag to each vertex in a spatial sample and use the
scalar lower bound list by list. This gives d ≤ b as claimed.

For fixed η > 0 introduce the discount w = exp(−η |midpoint−z|).
The supremum of the discounted count over z is between exp(−η)N(t)
and C(η)N(t), by summing over unit cubes. The same upper estimate
works for counts of exceptional labels bounded per unit ball.

## 2. Positive D

Fix 0 < ε < D/2. For a scale t in (0,1) use the increasing function

    b(u) = u^(D−ε)                      for u ≥ t,
           t^(−2ε) u^(D+ε)              for u < t.

Set b(0) = 0. The two formulas agree at t. The weight is at most
one and its logarithmic slope lies between D−ε and D+ε.
The discounted mass W = Σ w b is finite at each fixed scale,
uniformly in z, by summing the small end in dyadic bins with
N(h) = O(h^(−D−ε/2)). This works even at D = 1.

Choose arbitrarily small t with N(t) ≥ t^(−D+ε/2).
Center at a ball carrying at least half that count. Then

    W ≥ exp(−η) N(t) t^(D−ε) / 2 ≥ exp(−η) t^(−ε/2) / 2.

Take ε and η to zero, choosing t sufficiently small at each step
that W dominates the discounted exceptional counts for increasingly
many tests in §4. No assertion of divergence at the critical
exponent itself is needed.

For any two positive displacements of ratio g, their weight ratio
lies between g^(D−ε) and g^(D+ε), in either order. Therefore
the smaller-endpoint factor zᵢⱼ = min(1,bⱼ/bᵢ) at a positive i
converges to min(1,g^D), including at zero and infinity.
The estimate uses both branches, even across the moving threshold.

## 3. Zero D

For fixed η, let M(L) be the supremum over centers of the discounted
count at t = exp(−L). It increases without bound and log M(L) = o(L).
For any positive integer j there are arbitrarily large L with

    M(L+j) ≤ (1+1/j) M(L).

Otherwise iteration at step j contradicts subexponential growth.
Take η = 1/j and use a center giving at least M(L)/(1+1/j)
at L, with L chosen large enough for the exceptional counts in §4.
Set b(u) = 1 for u ≥ exp(−L) and zero otherwise. Call vertices
of the ordered pair active where b = 1.

For a fixed flag change, consider sampled active roots with an
inactive target of speed ratio at least exp(−j). Its displacement
is in [exp(−L−j),exp(−L)). Except at cuts the corresponding
positive labels are distinct and lie in the extra band.
Their discounted number at the chosen center is at most

    M(L+j) − M(L)/(1+1/j).

A move of distance r costs a factor exp(rη) when switching
discounts. Dividing by sampled mass shows that the probability
tends to zero. Hence a fixed inactive target has limiting ratio
zero to the sampled root. Section 4 allows us to move the root
to **any active vertex** in the same state.

On the geometric progression uᵢ = 15·16^(−i) used in the audit,
successive ratios are 1/16. The zero branch gives weight one to
both ends of almost every such step. It does not assign the
fourth-root factor 1/2.

## 4. Marking, reversibility and full payments

Sample the ordered pair of traces with probability w b(u)/W.
Center the first placement at its root. On the abstract tiling
record both centered placements, directions of displacements
(zero for a zero displacement), ratios of magnitudes on all
ordered vertex pairs in [0,∞], and the directed factors zᵢⱼ.
Use zero for 0/0 and infinity for positive over zero before
clipping the weight ratios at one. In §3 record all activity bits as well. Further bounded
marks may be included if assigned consistently on changing the
flag. This is a countable product of compact spaces, using the
distance bound on each placement coordinate. Pass to a weak limit.
Write Tₐ for changing the flag by a and recentering. It just
reindexes the arrays and translates the placements.

For each fixed flag change a, let i = ao and k = a⁻¹o. For
bounded Borel F the limiting law satisfies

    E [ zₒᵢ F(Tₐ X) ] = E [ zₒₖ F(X) ].                       (1)

Indeed before taking limits, the common undiscounted weight
is min(bₒ,bᵢ). When positive, changing the flag maps the label
to the target ordered label, except at boundedly many cuts per
unit ball. It is one-to-one since the inverse change recovers
both traces, and both orders are kept. Use the inverse cuts
for omitted targets. Even a symmetry fixing the pair causes
no loss for this fixed change. A zero endpoint costs nothing.
The difference for continuous F is bounded by its supremum times

    exp(rη)−1 + Cₐ(η)/W,

where r is the displacement in the tiling. For step j include
the first j moves and their inverses, requiring their combined
discounted exception bounds divided by W to be below 1/j.
Also include the bounded counts for discrepancies above 1/j
on the first j windows, by [bounded variation](cuts.md#5-traces-and-the-missing-target-term).
The two centered placements thus agree in the limit.
Continuity on marked arrays proves (1) for continuous F,
then equality of finite measures gives the Borel version.
The same diagonal choice allows the [many-copy selection](https://github.com/minormobius/agent01/blob/d11e324a3365be67356fe2d0e27285a176698821/seven/lab/forever/crowded.md).
A trace which is not attained is itself approximated by arbitrarily
many disjoint marked balls. For attained traces in a thin cell
only boundedly many actual flags are possible per unit ball.
Each can be an endpoint of at most two gaps per list, before
counting the orders. Thus the common shape is a many-copy limit.

In §2 put Gᵢ = uᵢ/uₒ in the recorded ratio array. In (1)
the event Gᵢ = ∞ on the left maps to Gₖ = 0 on the right,
where zₒₖ = 0. The left factor there is one. Thus Gᵢ is finite
almost surely, simultaneously at every vertex. Restrict to
0 < Gₖ < ∞ in F and multiply it by 1/zₒₖ using truncation.
The reversed ratio is reciprocal on this set. This yields
for nonnegative F

    E [ Gᵢ^D F(Tₐ X)  1{Gᵢ>0} ] = E [ 1{Gₖ>0} F(X) ].           (2)

In particular E Gᵢ^D ≤ 1. The unit directions multiplied by Gᵢ
give a single normalized velocity field, with zero at collapsed
sites. The shared edge projections follow by taking limits
in the mean-edge equations. For §3, (1) gives (2) with the
left multiplier replaced by the activity bit at i and the
right indicator by the bit at k. Applying this to null events
and using countably many moves proves the last assertion of §3.

For example, restrict to the invariant event of a unique line.
Let B be bounded nonnegative donor rows at its first ring,
using the actual limiting z in their definition. Take F
supported on the donor with the specified incidence to a
spine recipient, with value B/h where h is two for W and one
for E. Sum (2) over the flag changes to neighbors, counting
all markings and dividing by seven. In the positive branch a
spine root can therefore count

    Σⱼ Gⱼ^D Bⱼ / hⱼ

in its local score. Each donor loses only the shares going to
positive-speed recipients. In the zero branch count Bⱼ/hⱼ
from each active donor and debit only for active recipients.
These are identities **in the selected limit**. Even in the
positive branch one need not bound a raw transfer to a tiny
recipient at finite scales. Integrability follows from (2).
This argument uses a new sampling law and does not justify
such payments under a fixed cap.

## 5. Consequences for the lone line

For **every positive D**, [the signed estimate](credit.md#every-exponent-through-one)
applies at a spine root whenever Gₑ ≤ 200^(−1/D). For D ≤ 1/4
the larger cutoff 42^(−1/D) works too. This includes every
zero-speed E even if the original speed ratios decay arbitrarily
slowly. For D = 0 the same estimate applies whenever E is
inactive. Indeed E then has ratio zero, and any W with positive
ratio is active. An **active** E of zero relative speed outside the
[paired-edge tests](saturation.md) is still
an open case for this original law. [A further selection](records.md)
removes all these sites when their speed classes have an active
upper bound. Otherwise normal motions force strictly more than
half the mass off the line.

For the mass bound at D = 0, call a sampled spine vertex sparse
if it has exactly one active W and no active E. There is always
at least one active W by [the projection bound](spokes.md).
At a sparse root the other W and E have zero speed relative to
the root, so the truncated quantity r in [the isolation proof](adjacent.md#2-two-shape-inequalities)
is at most one. All four spine neighbors then have speed ratio
at least H(1) > 0, hence are active. None can be sparse, by
the opposite edge projections in [adjacent §3](adjacent.md#3-counting-weight).
These statements use the same ordered comparison throughout,
including when the two active speeds are on different scales.

Counting all four neighbors gives at most two sparse senders
per nonsparse spine vertex, since the two possible senders
on either side are adjacent. Thus at most a third of spine
roots are sparse. That would give an average of at least 5/3
units below and an off-line fraction of 5/11. Choosing **one
specific neighbor** improves it to 1/2. For each sparse root V
take its unique inactive W. Let V′ be the other spine vertex
touching that W, two steps along the line. V′ is active and
cannot be sparse. Since at least one W at V′ is active, it
has exactly one inactive W, the same one. Its E must be active
as well. This assignment is injective. The inactive W at V′
identifies the unique possible sender.

Send one unit from each spine root to each active W and two to
its active E, if any. Sparse roots send one unit. Their assigned
neighbors send three units. All remaining spine roots send at
least two. The binary identity (1) applied to the assignment
shows that the probabilities of a sparse root and of an assigned
neighbor agree. Both properties are detectable from the marked
state and the assignment follows an edge of the tiling.
Consequently the expected amount sent is at least twice the
probability of a spine root. Each off-line receiver gets at most
two by [uniqueness of the line](one_line.md). Applying (1)
to these payments gives

    2 Pr(root on the spine) ≤ 2 Pr(root off the spine).

Conditioning throughout on presence of the line preserves the
identities. The argument needs no lower bound on the probability
of landing on the spine.

## What remains

The exponent of genuine gaps is unknown. The selection does not
settle large exponents, ordinary signed margins, all singular
folds or the line-free case. It removes the continuously varying
cap from a necessary law of a hypothetical sheet. It supplies
neither a contradiction nor a construction.

Run `python3 -BS scales.py` for algebraic cross-checks. The
scale selection and measure identities above are analytic.
