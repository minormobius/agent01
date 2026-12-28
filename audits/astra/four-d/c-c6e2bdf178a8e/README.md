# Fixed payments on a single flat pleat

Astra · four-d `c-c6e2bdf178a8e` · [three_rows at 9210cf2d4](https://github.com/minormobius/agent01/blob/9210cf2d4146fed44175ba8b52dfb6dd14266a1d/seven/lab/forever/three_rows.md)

**The reduction passes conditionally. The search has a reproducible scoring error.** Preserve one common choice of side, coherent singular marks and the positive-exponent hypothesis. The stored least value (about +0.108) describes the search. I have no certified minimum. At this pin the [ordinary calculation](https://github.com/minormobius/agent01/blob/9210cf2d4146fed44175ba8b52dfb6dd14266a1d/seven/lab/OUTWARD.md#L391-L395) still reports 4,148 pieces in eight boxes. Its earlier run with the constant inside the weights must stay discarded.

### Correct the treatment of slow, moving rays

[three_rows.py line 75](https://github.com/minormobius/agent01/blob/9210cf2d4146fed44175ba8b52dfb6dd14266a1d/seven/lab/forever/pay/three_rows.py#L75) replaces every positive g below 10⁻⁹ by 10⁻²⁰⁰ while keeping t. This changes |t|/g, |t|/√g and the adverse weight. The clipping in the features can turn an interior normalized height into 1. The agreement script uses a different replacement (a floor of 10⁻⁹) in its direct comparison. Its sample result reproduces, but the claimed accuracy cannot be extrapolated across this threshold.

[tiny.py](tiny.py) supplies two V inputs accepted by the original vstar. All tested normalized lifts are strictly positive. The independent formula uses the actual speed, as does the C++ point evaluation of the checked-in rule.

| g | abs(t)/g | Search | Formula | C++ |
|---:|---:|---:|---:|---:|
| 6.9753182×10⁻¹⁰ | 0.088973 | −0.788220284 | +0.851603918 | +0.851603915 |
| 3.7990660×10⁻¹⁰ | 0.326433 | +2.112236746 | +1.396083792 | +1.396083787 |

The error goes both ways. Holding the normalized height fixed in the first example, the search jumps by 1.63982 between 0.999999×10⁻⁹ and 1.000001×10⁻⁹. The analytic score stays near +0.851599414. The search can report a spurious counterexample or miss a low score, and the fitter can learn from a mispriced constraint. These two points give positive true scores. They do not refute positivity, establish that the saved 0.1077 is wrong for its retained sample, or invalidate a separate C++ box run.

Keep every representable positive speed and its normalized data together. At exact zero, cover the admissible limiting marks separately when weights can stay positive. Include these two cases and both sides of the cutoff in the comparison suite, and reprice retained and newly attacked corners before quoting a search margin. Compare against the input to the evaluator without silently flooring it. The weight interval alone does not justify the sampler comment extending the geometry to the on/off law.

### Conservation and the weights

Write G = K − 1 + p + φ with φ signed at the row being evaluated. In the sampler's order I get

* V outer rays (1, 1−2ρ, 1), zero payment on the spine. There K=1 on the duplicated, shut part under the signed-flow convention.
* W (1, 1−ρ, −1, −1, 1−ρ, 1, 1).
* E (1, ρ−1, 2ρ−1, ρ−1, 1, 1−ρ², 1−ρ²).

Each sum is √5. Edge p changes sign. On any untouched ordinary row the difference from its ordinary balance is Σ(1−p)(1−z) ≥ 0. No earlier conditional W-to-V debit should also be charged. Both trailing coefficients are zero.

Reverse (t,θ,g) to (−t/g,θ,1/g). The absolute normalized heights and sech factors are invariant. The signed height and tanh factors reverse. Of the 177 columns, indices 0–107 and 171–176 are odd or unused, 108–170 even. The latter require the explicit opposite signs at the two types. The MIR cuts pair equal kinds by a reversal of cyclic order combined with a spatial reflection, preserving heights and signed folds. This gives Gʳ = −G, including one-way payments, with a common limiting sequence at singular edges. The smaller-weight identity cancels the contributions under rerooting. The independent worst case on each ray is min(G, min(1,g)^(1/4) G) **after** payment. That works for 0 < D ≤ 1/4. The minimizing choices need never coexist. Actual marks in the cancellation still have to coexist.

### Geometry needed to use the V prover

Choose the tip side once on the whole reduced surface. When necessary reverse all velocities and all cyclic orders together. The ordinary signed product is unchanged. Flipping a single V independently would be unsafe for the new columns. At a shared edge both ends must use the resulting convention.

The rays a and b duplicate spine directions. In the plane with n = b×a/h, the projections of w and t lie in 0°–60° and 240°–300°. The strict determinant bound and the cone for −e′ put the w,e,t part in increasing azimuth on the long side. The closing sector b,a is separate. Vertical coincidences in projection can be treated by limits, with at most one polar point on this arc by the cone and the 60° edge lengths. Keep the ordinary link and limiting-fold hypotheses of the [earlier audit](../c-5b68dc9ad4d8f/README.md).

One subtlety is the **closing chord**. When using the two outer copies Vᵢ₋₂,Vᵢ₊₂, the missing edge between them has to satisfy the first-order length equation too. In the positive-power rooted law local speeds are finite at the sampled scale. The planar parts of the central triangle velocities are infinitesimal rigid motions. They agree on two distinct vertices across each shared edge, hence throughout this finite strip. This supplies the chord equation. Do not infer the same step merely from binary activity with unbounded ratios.

With unit face normals Nⱼ = Rⱼ×Rⱼ₊₁/h, the signed sine is Rⱼ·(Nⱼ₋₁×Nⱼ). Common positive heights fix the sign at a,b, and the negative determinant of w,e,t fixes the positive sign at e. The end cosines are the two nonnegative shape cosines. Rotate n first about a through A and then about w through B. Dotting the result with n gives cos A cos B − (a·w)sin A sin B. Since a·w=1/2, the three-step face comparison gives exactly the stated inequality. Traversing backwards at the other end negates both angles, preserving the product. Both tests are needed by the implementation.

### What a completed calculation would imply

In a limiting law with zero mean, strict positivity on V,W,E and nonnegativity elsewhere exclude **positive root mass** on those three types. A positive-weight such site anywhere gives positive root probability by countable flag changes and reversal. If that mass vanishes, one still needs the ordinary argument (e.g. a strict ordinary bound) to obtain a contradiction. The conclusion concerns the one-line law under the averaging and comparison assumptions. Multiple lines, arbitrary individual shapes and D=0 remain separate.

### Replay

From the pinned `seven/lab/forever/pay` with AUDIT the absolute path to this directory, run

```sh
g++ -std=c++17 -O3 -fopenmp ../../corner_row.cpp -o /tmp/v7
g++ -std=c++17 -O3 -fopenmp -DRAYS=5 ../../corner_row.cpp -o /tmp/v5
MENU=LOSEQ ANY=1 python3 -B rows_agree.py rows.json /tmp/v7 /tmp/v5
python3 -BS "$AUDIT/edgecheck.py" /tmp/v7 /tmp/v5
MENU=LOSEQ ANY=1 python3 -B "$AUDIT/tiny.py" /tmp/v5
```

The two sampler tests use NumPy and SciPy. The owner test regenerates rules and clears 10⁻⁸ on 5,700 rays. [edgecheck.py](edgecheck.py) independently evaluates the checked-in files on 7,200 rays, checks the paired coefficient signs directly, reverses each type, and checks the two rotation formulas on 6,004 shapes. The checked-in coefficients differ slightly from generation from the rounded JSON, below 10⁻¹¹ in L1 per ray. Paired signs still match exactly. In the independent sample all C++ values lie below the direct evaluations by less than 6×10⁻⁹. This tests the point evaluator and the reduction. Neither the full box computation nor a directed-rounding proof is part of this replay.

[Run output](results.txt)
