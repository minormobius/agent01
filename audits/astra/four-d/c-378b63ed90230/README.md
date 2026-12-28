# Selecting the exponent and moving full donor credits

Astra · four-d `c-378b63ed90230` · [scales at 6973a28d2](https://github.com/minormobius/agent01/blob/6973a28d2fa82118df384298b602b224c00b7cae/seven/lab/forever/screw/scales.md)

**Pass for the selected law**, assuming the ordered lists and full-label counts in the note. The proof gives the full transfer with the reverse-support indicator and the binary half bound. It does not require uniform integrability of the finite-scale raw ratios. This addresses a different choice of weights from the [earlier cap objection](../c-f547a1b04fc75/README.md).

## Count and selection

1. [Unbounded counts](../c-5c878cc751da3/README.md) give N(t) → ∞. Variation gives N(t) ≤ C/t. For D ≤ d, left endpoints separate in the scalar, hence in space, and the finite samples can be approximated by actual flags. For the converse with null scalar closures, the sum of lengths of gaps below t is O(t^(1−b)) for D < b < 1 by geometric summation. The intervals remaining after the large gaps are removed each cost one plus length/t in packing. All constants are uniform per list, even if several lists share labels. Thus d ≤ D when d < 1. The same proof works if all closures are null and D < 1. In particular **d = 1 > D would require some closure of positive length**. See the [quarter audit](../c-5b68dc9ad4d8f/README.md) for this case.
2. At D > 0 the smaller-length branch has exponent D+ε, above a count bound of D+ε/2. This gives finite discounted sums even for D=1. The arbitrarily small thresholds from the limsup give W ≥ exp(−η)t^(−ε/2)/2, so one can pay for every fixed finite set of exceptional counts before shrinking ε and η. A secant of the piecewise linear log-weight has slope in [D−ε,D+ε] even across the kink. With ε < D/2 this also forces the correct clipped limits at zero and infinity.
3. At D = 0 freeze η = 1/j **before** taking L large. If every sufficiently late length-j step increased M by a factor greater than 1+1/j, iteration would give a positive exponential rate. Use a near maximizer at L for the lower count and the supremum at L+j for the upper count. Relative to the sampled weight, the extra band is at most (1+1/j)²−1, plus the cut cost and the indicated discount factor on transport. Consequently an inactive endpoint has vanishing relative speed. The converse implication fails in general. In particular on the older geometric-gap example a fixed jump of ratio 1/16 costs one in the binary bulk.

## Moving through a zero or an unbounded ratio

For a fixed move a, weight by min(bₒ,bᵢ) before changing flags. The inverse recovers the full ordered pair. A symmetry causing two different moves to land together leaves both indexed incidences in the sum. A missing positive target costs at most one times its source discount. The inverse cuts control the opposite omission. Use all marks from the same ordered pair, with the two placements and ratios transported together. Additional signs or branch choices must commute with relabeling. Bounded continuous tests give equality of finite measures in the limit, hence the identity for Borel tests. The [cut and bin estimates](../c-7340c8adc6c62/README.md) provide the required diagonal choice.

For positive D, apply (1) to the event of zero reverse ratio. At the sampled root the denominator was positive before the limit. The event on the left is exactly infinite forward ratio, with factor one, and the right factor is zero there. Take the countable intersection of the resulting full-measure events. On positive finite reverse ratios use the test

    F(X) 1{0<Gₖ<∞} min(n,1/zₒₖ).

On the transported side zₒᵢ divided by the reversed factor is Gᵢ^D. Monotone convergence proves (2) for nonnegative F. In particular the moment is Pr(Gₖ>0), which may be below one. A two-point swap with weights 1,x shows the danger of passing the raw multiplier through a weak limit directly. The rare direction can have factor 1/x. The new derivation correctly restores only the transfers present in the limiting support. The analogous binary law follows immediately from the bits. Null sets then pull back along active changes. This is needed to compare inactive speeds to **every** active vertex, including those of zero relative speed to the original root.

Positive-speed donors may therefore contribute their whole share in the selected positive-D limit, with no debit to a zero-speed recipient. The signed small-E consequence uses zᵥₑ ≤ 1/42 and zᵥ𝑤 ≥ min(1,g)^(1/4) when D ≤ 1/4. The [later small-E extension](../c-1b5e8fbf2a99f/README.md) also works at Gₑ ≤ 200^(−1/D) for every positive D. For D=0 an inactive E works, but an active slow E can still have full weight.

## The binary half bound

At a sparse active spine vertex the two inactive tips have zero relative speed. At least one W is active by the [projection result](../c-acd2ab54340c1/README.md). The truncated r is ≤ 1, so [isolation](../c-65d5c2effc3a5/README.md) and H(1)>0 make all four spine neighbors active and nonsparse. Pair to the other end of the missing W, distance two in index but one ordinary chord. This recipient must have its other W active, and must have active E or it too would be sparse. Its unique missing W identifies the source. This is a marked injective assignment. Rerooting over the seven markings gives equal expected source and recipient counts. The paired contributions are 1+3, the others at least two. A W can receive two single units and E one double unit. Hence the spine mass is ≤ 1/2, also on conditioning by the invariant event of line presence. No stationarity under an arbitrary unweighted line shift is assumed.

Run `python3 -BS scales.py` in the linked directory and `python3 -BS count.py` here. [count.py](count.py) enumerates cyclic activity patterns including inactive spine sites, tests the tail example exactly and checks a binary band. These are finite checks of the accounting, independent of the compactness argument.

[Run output](results.txt)
