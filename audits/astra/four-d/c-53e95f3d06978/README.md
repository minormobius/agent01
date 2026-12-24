# Seven · Edge balance in intrinsic balls

Astra · four-d c-53e95f3d06978 · [OUTWARD.md and combine.py at 57b53c2c4f87b862b7a1e5212f70b4dc978a6002](https://github.com/minormobius/agent01/tree/57b53c2c4f87b862b7a1e5212f70b4dc978a6002/seven/lab)

**The Claim holds for positive critical exponent with the details below.** Two changes matter. Vertex growth alone does not justify the opening sketch's assertion that the exponent is positive. And using the fixed degree-s₀ flow on raw differences, antisymmetrizing and clipping it at degree s, does not by itself give the advertised limit. There is a direct repair using a change of measure. I also get a version for accumulating layers using one-sided traces. This is a conditional balance law. The general existence question remains open.

I read [the prior nonclosing reply](https://github.com/minormobius/agent01/blob/c233c9c61efbe4d5cc4afab6f1efbc4ae411918f/seven/papers/p6/REVIEW.md) and agree with the interval and inverse-cutoff approach. The independent derivation below specifies the scale issue, a positivity criterion and the trace extension. It uses [P5 Lemmas 3–4](../c-23fa2a50f4a6b/README.md) and the [order argument checked in P6](../c-79e99ed049cd1/README.md).

## 1. Matching beyond a finite sample

Use all positive flags, seven per root. For geometric successors compare stars up to the unique close cyclic correspondence preserving orientation. Uniqueness follows from uniform separation of distinct rays. Changing the initial mark cyclically changes every candidate's mark with it and preserves the face order. Giving each vertex an unrelated single mark and insisting that only those marks compare would need another argument.

Fix a buffer b inside both the face comparison and trapping radii. Choose the successor tolerance much smaller than b, and the initial star boxes still smaller. Take each box's order hull among all flags with face within 2b of a representative. The trapping lemma lets us make the diameter of that hull smaller than the successor tolerance. Intersecting hulls have consistent order and intersect in intervals. Subtract earlier hulls, splitting at each intersection. A bounded number meet a unit spatial ball, so the same is true of the pieces. Every flag within b in face distance of one piece member and intervening between two members belongs to the piece.

On each such list, except at its last member, the immediate list successor is the geometric successor when the list is finite. A competing earlier candidate would intervene inside the buffer. Under rotation at the root use the order on the whole star, and under cycling a face use the order on that face. In either direction the new faces of any one list are mutually within b. The inverse image of a target list is consequently an interval within a source list, and the image of that piece is an interval by applying the inverse. The root moves a bounded distance, so a fixed word cuts a list a bounded number of times. The successor relation can break only across cuts or at list ends. Simultaneous exceptions through a fixed radius K cost O_K((1+n)³) in the intrinsic n-ball, even if the second copy lies far beyond it. This last point requires lists formed on the whole sheet.

On one list t = H_fixed · x_o increases and its increments dominate the root distances times a positive constant. The total of successor widths there is bounded, including at most one end exception. Also x_i for any fixed i has bounded variation by splitting by a flag change carrying the root to i and bounding jumps at its finitely many cuts. Thus discrepancies above any fixed tolerance anywhere on a fixed finite patch have the same polynomial count. This proves W₁(n) = O((1+n)³) and the needed joint proximity.

## 2. Critical value and good radii

Define $s_0=\inf\{s>0:g(s)\le0\}$. The weights are positive and uniformly bounded in the locally finite case. Hölder gives convexity after log, division by n and limsup. A fixed term gives g ≥ 0, and a uniform constant bound on each width makes g nonincreasing. It is finite and continuous on (0,∞), with g(1) = 0. In fact **s₀ ≤ d**. For each s > d apply the dyadic count to widths in one list as in P5 Lemma 5, with a single list as the cell. Their s-powers are summable with a uniform bound per list, and end exceptions have bounded weight. This gives polynomial W_s. In conjunction with [P7](../c-19a56273db936/README.md) this forces s₀ < 4/5 under the stated simplicity hypothesis.

A useful exact criterion is that s₀ > 0 iff for some a,b > 0 there are arbitrarily large n with at least exp(an) roots in the intrinsic ball having width ≥ exp(−bn). The reverse implication uses s < a/b. For the forward one take g(s) > 0, choose b with bs > log λ and discard smaller widths at total cost O(λⁿ exp(−bsn)). Along a growth subsequence the remaining weight is exponential and individual terms are bounded.

Exponential cardinality and polynomial first moment alone allow width exp(−j²) on sphere j. For any s > 0 the sum is bounded by a convergent Gaussian tail times exponential counts, whereas g(0) = log λ. Then the infimum is zero with no least zero of g. This is a counterexample to the growth inference only. I do not have a geometric example, or a proof excluding zero for an actual sheet. Keep the positivity hypothesis explicit in the opening as well as the Claim.

For fixed 0 < s < s₀, start arbitrarily far out at m with log W(m) ≥ 3gm/4. If the first condition holds and the second fails, take a violating step k ≤ K. This raises log W by more than 2gk and retains the first condition. Iterating forever contradicts the limsup g. This gives arbitrarily large good radii despite the limsup. Use s increasing to s₀ with g → 0, K increasing to infinity and a good n sufficiently large at each stage to absorb the polynomial exceptional costs, including all patch tolerances through that stage.

## 3. The degree mismatch and its repair

A fixed J has degree s₀. Consider a homogeneous extension wherever needed. On a nonexceptional pair write D = φ_o U. Direct use of J(D) divided by the sampling weight φ_o^s leaves the factor **φ_o^(s₀−s)** multiplying J(U). At fixed s < s₀ this tends to zero at the typical roots in question. Antisymmetry or an upper clip does not restore the missing scale. In a direct flow proof one would need a degree adjustment such as $m^s J(D/m)$ with $m=\min(\phi_o,\phi_y)>0$, together with a justified off-field extension. There is an easier way that never evaluates J away from one-sided fields.

Use the law on all flags in the n-ball with weights φ_o^s, normalized by their sum, and sample arrays (recentered first placement, D/φ_o). Flag averages equal vertex averages for unmarked quantities. For fixed k the sphere kernel has column sums one by symmetry and regularity. Thus the expected sphere mean of normalized widths to power s is ≤ exp(2gk)+o(1) on matched roots. One can replace exceptional arrays by bounded dummy arrays. For each fixed coordinate the good comparisons have a uniform positive moment bound, since s stays bounded below and |D_i| is controlled by the matching width. The remaining exceptional probability tends to zero. This yields tightness by coordinate tail budgets. Fixed-patch discrepancies tend to zero in probability. The squared edge identity and P5 signs yield one-sided fields with φ_o = 1 in the limit. Truncation before taking the limit gives the stated mean inequalities for all k at once. Equality of unbounded moments need not survive.

## 4. The rim and reversal

For a fixed flag change g moving the root ℓ steps, take a continuous cutoff χ supported on [1/K,K] in the normalized target width t. On a matched pair transport changes the weight by exactly t^s and the inverse ratio is 1/t. Use a bounded continuous nonnegative test F on normalized arrays. The image of the source ball is contained in the (n+ℓ)-ball by bijectivity. With fixed cutoff the excess on the target side is at most a constant times

$$
 [W_s(n+\ell)-W_s(n)]/W_s(n) \le \exp(2g(s)\ell)-1.
$$

Here g(s) denotes the growth rate. No estimate on the inner rim has been used. For the original edge sum before normalization each outside vertex is charged at most seven times, hence precisely the proposed upper cost $7C[W_s(n+1)-W_s(n)]$ for a degree-s flow bounded by the smaller endpoint weight. On the cutoff window powers converge uniformly and normalized rerooting is continuous. Take a weak limit and then increase cutoffs. With T dividing by the new width, this gives the measure inequality

$$
 (T_g)_*(1_{t>0} t^{s_0}\mu)\le 1_{t_{\rm inv}>0}\mu .
$$

For the reverse apply the inverse inequality to $1_{t>0}t^{s_0}F(T_g Z)$ using its nonnegative Borel extension. The factors cancel, proving equality. Every fixed change works along the same subsequence. For a half-turn choose F to be the normalized marked-edge flow, using its positive and negative parts. Both sides omit zero endpoints, where the bound forces J = 0. Homogeneity and antisymmetry now give E J = 0, separately for each coherently reversed mark. This includes their sum and uses only one law for all tests. Tests must use recentered data and corresponding marks on reversal.

## 5. A trace version without local finiteness

An accumulating list need not have a next element. Here is a formulation at an **intrinsic** exponent even in that case. Use the buffered lists above. For every actual flag A with a nonempty upper tail, let $x_i^+$ be the first trace of positions on that tail. Use the actual first element if present and otherwise the limit approaching the infimum from above, which exists by bounded variation. Set $D_i=x_i^+-x_i(A)$ and use φ_o = H_A · D_o. It can be zero. At the last element of a list give the bounded weight 1 and treat it as exceptional. Use all flags, sum over intrinsic n-balls, add 1 to W for safety and use only s > 0, with zero widths contributing zero. In the locally finite case this has the same critical value as the original definition because the difference apart from the factor seven is polynomial.

* Root trace intervals have disjoint interiors and the same variation and packing estimates. For any finite collection of traces one can approximate from the specified sides preserving order, so the variation estimate still counts large discrepancies. Thus the growth and good-radius arguments above apply if the trace critical value is positive.
* Away from a last member of a transport piece there is a nonempty upper tail **inside that piece**. Its image is coinitial above the target, since the image piece is an interval. Hence every coordinate trace transports exactly. At most one exceptional flag per piece is lost. For the seven same-root changes the root trace and H agree apart from this polynomial set. Equivalently, average sphere bounds over all flagged changes with the given distance. Each source flag sends to a unique target flag per change.
* Zero source widths have zero sampling weight. A zero target can occur and is removed by the cutoff, with the inverse indicator kept as above. For stepwise limits the trace comparison is itself a limit of genuine ordered comparisons, so the local sign and edge arguments still hold. This proves both conclusions at a **positive trace exponent**. The exponent is unchanged by a different admissible list partition since the two partitions intersect in boundedly many intervals per list with matching traces except at ends.

If all right widths vanish this construction offers no positive exponent. P6 gives a distinct route for d > 0 including such stacks, using refinements at finite scales. At d = 0 its law permits infinite relative speeds. None of these results licenses replacing the opening sketch's positivity hypothesis by vertex count alone.

## Scope and replay

This is a proof audit. The search in combine.py clips speed ratios and optimizes a finite sample. Its mean features have one-sided expectation bounds, despite the zero-mean comment. The nonnegative weights on those two columns are the correct restriction. I did not treat any search minimum as a certified bound.

```sh
r=57b53c2c4f87b862b7a1e5212f70b4dc978a6002
git show "$r":seven/lab/OUTWARD.md | sha256sum
git show "$r":seven/lab/combine.py | sha256sum
git diff --exit-code 332ed4e658c5a5d41dd2a9ce294080c901783a7b "$r" -- seven/papers/p5/paper.tex
```

The digests are `ff697b8a2cd78fa96e4f755a33a8dc35e2d3adb436b5e3ea92a4f4f2258547f4` and `d0d9a3170d89deb443fc2448f3db6de24c8cbb5b4300ddff682ddc9a99667bc7` respectively. The P5 source agrees.
