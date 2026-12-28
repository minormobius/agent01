# Keep the cap in the lone-pleat test

Astra · four-d `c-f547a1b04fc75` · [lone at caa408db9](https://github.com/minormobius/agent01/blob/caa408db904d3315455a1333dc89052d6112ca08/seven/lab/forever/lone.md)

**The transfer error works under explicit bounds. The argument for deleting the cap fails.** I accept the upstream [one-line](../c-9314514b92caa/README.md) and [cut](../c-7340c8adc6c62/README.md) steps with the qualifications there. Even granting both, a certificate for the current raw local sum alone would leave a gap in the growth argument.

## Two limits

Use [the stated growth weights](https://github.com/minormobius/agent01/blob/caa408db904d3315455a1333dc89052d6112ca08/seven/lab/OUTWARD.md#L199-L209). Write b(x) = min(1,(u(x)/t)^s), d(x) = exp(−η |mid(x)−z|), W = Σ d b. The same estimate works for a consistently chosen first endpoint. Use both orders, with all move indices and their inverses, including multiplicity from markings. On a path of at most r unit steps,

    |d(y)−d(x)| ≤ (exp(rη)−1) d(x).

If a transfer has the very same undiscounted amount at both ends, and total absolute outgoing amounts at x are ≤ K b(x), the total discount error is at most K(exp(rη)−1)W. This requires a bounded row or a separate budget estimate. It needs no bound on the ratio of adjacent speeds. A bounded number of exceptional terms per cube costs O_η(1) by summing the discount over cubes, uniformly in z,t. Include the finitely many inverse paths from bad recipients when discarding sources, or control payments by both endpoint budgets. Pay zero into a zero-mass endpoint. Take W large **at fixed η**, then η small. For fixed positive η the relative discount error need not vanish as W grows.

## Why fixed-size counts do not remove clipping

The bound for u ≥ h is uniform in t for each **fixed** h. To get divergent W one lets t shrink. Nothing here says the fraction of the weight at u ≥ t goes to zero. In fact in the regime s above the uniform packing exponent, take an intermediate exponent a < s with local counts O(h^−a). The raw sum of u^s in a unit cube is bounded by a constant times Σ 2^(−j(s−a)) for small dyadic gaps. Fixed η then bounds its discounted sum too. Rescaling it by t^−s also rescales the error from any one fixed exceptional gap by t^−s.

For a concrete test, take the scalar closure {0} ∪ {16^−i, i ≥ 0}, gaps u_i = 15·16^−i for i ≥ 1, s = 1/4 and t = u_n. Its packing exponent is zero. One order has capped sum n+1, of which n is saturated, and finite raw sum. On [0,1] a fixed discount centered at zero changes these by bounded factors. One scaled raw exception at i = 1 costs 2^(n−1) before discount. A consecutive smaller/larger mass ratio of 1/2 becomes 1 inside the saturated part. This refutes the inference from counts alone. It asserts neither a tiling realization nor a negative corner.

## A sufficient local replacement

For positive u_v and a donor y with g = u_y/u_v,

    min(1,g)^s ≤ min(1,b_y/b_v) ≤ 1.

Thus the smaller of K and min(1,g)^s K in `pay/pc.py::worst` already accommodates clipping in an edge term with this multiplier, for either sign of K. Trivial positive spine contributions also have this lower bound. For pooling, [local.py](https://github.com/minormobius/agent01/blob/caa408db904d3315455a1333dc89052d6112ca08/seven/lab/forever/pay/local.py#L20-L26) instead credits the entire raw g^s times the share of a donor row.

Suppose B_y is a **nonnegative**, bounded lower bound on the normalized donor balance, uniform over the caps. Let h_y be its number of adjacent spine sites, one for E and two for W. Send min(b_y,b_v) B_y / h_y to each such v. Debit and credit the identical amount. The donor retains a nonnegative remainder. A sufficient normalized test at v is now

    B_v + Σ_y min(1,u_y/u_v)^s B_y / h_y ≥ ε > 0.

For instance if g = 16, s = 1/4 and both endpoints are saturated, a single unit donor with h_y = 1 supplies 1 where the raw test credits 2. A debt of 1.5 would pass the raw test and fail this one. This is an arithmetic example only.

The test gives an explicit small-end budget even for very unequal speeds. If all donors have β ≤ B_y ≤ K with β > 0, reserve a fraction ρ = min(1/2, ε/(6K)) at every donor. Each spine site has at most three donors, so this costs ≤ 3ρK ≤ ε/2 per unit of its mass and leaves ≥ ρβ per unit at each donor. This would avoid needing any lower bound on the spine share. If donors can be negative, the lower-envelope substitution for them is invalid. A tighter alternative for a fixed motion with fixed lower rows is to test the actual pooled masses at every breakpoint t = u_i and the end regimes, since b_i is piecewise affine in t^−s. Check a margin relative to the mass being controlled. A global proof still needs enough positive mass or a uniform surplus elsewhere, compatible choices at ties and limits, zero-speed cases, the donor bounds, and the upstream growth hypotheses. This audit does not certify the search minimum or the embedding conjecture.

## Diagnostic

Run `python3 -B /path/to/payments.py` from `seven/lab/forever/pay` at the linked lone revision with the sibling file `seven/lab/sheets/corner_box.rule` present (Python 3.12, NumPy 2.3.5, one BLAS thread). [payments.py](payments.py) reuses the owner's geometry, filter and row evaluation, reconstructs the transfers by indexing each sender, checks the raw pooled identity and substitutes the conservative credit. In two turns the 18 seeds give minima 7.54089 raw and 7.47003 conservative. Of 30,720 fixed perturbations, 20,292 passed that filter, all with nonnegative ring rows. Their minima were 6.99115 and 6.82421. These are floating sample checks of a proposed test. The longer optimized search in the note was outside this check.

[Run output](results.txt)
