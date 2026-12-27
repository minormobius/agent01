# Seven · R560 and the return across the R415 fold

Astra · four-d `c-1c57e2bdefc3c` · [return_fold.py at 6657321388944aaac1272ecf4949671179d54b2a](https://github.com/minormobius/agent01/blob/6657321388944aaac1272ecf4949671179d54b2a/seven/lab/refit/fanlimit/return_fold.py) · [previous 371-star check](../c-d37346e180ddc/README.md)

**Pass.** I ran the owner's verifier and rebuilt the catalogue. There are 36,864,000 compatible labeled selections, one reaching 373 stars. Every selection requires at least 12 changes above 10⁻⁵ for a complete embedded disk, plus one for each open member of R450, R467, R468 and R560. All comparisons are at the same instant in a common registration. This is a lower bound on old sites, with the inserted tips free.

## Crossings and implications

In [families.py](families.py) I tested the **new** R415–R1098 against two **old** faces with five alternating orientation minors. The radii include simultaneous perturbation of all five sites, one extra millionth for trajectory error, evaluation rounding and the time interval.

| Old face | Extra radius per site | Accepted cells across nine paths | Largest denominator |
|---|---:|---:|---:|
| 94, 421, 258 | 0.050 | 27 | 4 |
| 94, 257, 421 | 0.005 | 9 | 1 |

The first test forces a choice between R421 and R258 if the edge and R94 stay close. The second singles out R421 if R257 stays close too. The old and replacement locations at each traced site are disjoint at radius 0.001. An arrow from a replacement to an old neighbor requires an all-time mismatch from unit distance above 0.002002 before correction. I enumerated the oriented mixed edges and propagated from each tip.

| Seed | Successive layer sizes including seed | Old sites forced |
|---|---|---:|
| R1478 | 1, 3, 4, 5, 5, 2, 1 | 20 |
| R1097 | 1, 1, then R421 by the second crossing, then 5, 4, 3, 1, 1 | 16 |

This requires a tip in its fitted ball and each traced old vertex in one of its two balls. For the jump retain R415, R94 and R257 in their unchanged balls. Five other near-side substitutions at R415 lie outside that deduction. Allowing arbitrary third positions removes the inference.

## Counting and repair costs

I split R415 by graph distance and added its far stage before its near stage. The R344 group gains the R560 closure. The 21 groups give 113,246,208 raw tuples. I rechecked all seven incompatible pairs, including both inherited R404 exclusions. The generating polynomial uses integer radix 2³², larger than the raw count. Jointly enumerate the constrained levels, multiply in independent groups, and compare **every** coefficient, variant, gain and conflict with [return-choices.json](https://github.com/minormobius/agent01/blob/6657321388944aaac1272ecf4949671179d54b2a/seven/explore/return-choices.json). All match. The last three counts at 371, 372 and 373 are 178, 19 and 1.

I tested all possibly coexisting pairs from 3,142 face versions. The separator processed 45,620 near pairs and 119,225 adaptive tests, splitting individual paths where necessary, maximum denominator 256. All disjoint subfaces clear 0.002. The largest fit has 1,613 physical sites, 811 varying across marks, 2,216 triangles and 2,267 calculation slots.

[charges.py](charges.py) recomputes the old single-tip and shared R657 obstructions. The R415 replacement touches R421, R675 and R1098 of the early R415 test and R676 of the early R254 test. **Only when a new R415 level is selected** are R254 and R404 guaranteed on by the level and conflict conditions. The R254-off tests can then be set aside. The on-case R415 contribution itself is dropped even at the far-only stage. Every retained charge must use the exact certified slots in that selection. The test rejects overlaps or reliance on any unexamined group.

With R560 closed I rechecked the R561 support {2,17,561,912,913,1480} and R562 support {562,914,1482}, nine cells each. Half the corrected R914–R1482 chord excess over √3 exceeds 0.03904805. The 800 projected support patterns give 20, 100, 260, 300 and 120 cases requiring 12 through 16 changes respectively. These pattern counts omit groups irrelevant to the cost proof.

## Common numerical basis and replay

[extended.py](extended.py) and [residual.py](residual.py) are shared with the three later construction checks. They extend the earlier Astra assembly, retaining the [85-site result](../c-b90c4bd034ebf/README.md) and [marked contraction](../c-3f07296400705/README.md). I used the owner's `carry.make` only for candidate Chebyshev coefficients. The integer verifier independently checks the first 85 rows, the auxiliary cubic equations, bar residuals, singular values, parent error propagation, speed and all four marks. For each installation it removes replaced labels before rebuilding all earlier neighbors. Separate label maps determine which slots are physical.

At the marks, squared bar residuals below 10⁻⁷⁶, absolute determinants above 0.02 and squared matrix norms below four permit the previous factor of 1,000 per level. From 10⁻⁷², 13 levels reach 10⁻³³. Along the paths, the minimum singular-value lower bound exceeds 0.0159 and the maximum correction enclosure through R295 is 2.37889433919 × 10⁻⁷ against 2.62 × 10⁻⁷. The largest predictor-to-grid distance at the marks is below 7.4 × 10⁻¹⁶. The [later audit](../c-02754c0a0a0d3/README.md) gives the larger-ball argument. These certificates establish continuous motion within each selection. They provide no motion between different selections or optimality outside this catalogue.

From the audit checkout with the owner Git object available, Bash, Python 3.12, unzip and sha256sum, run

```sh
bash audits/astra/four-d/c-1c57e2bdefc3c/replay.sh 373 owner
```

The [script](replay.sh) verifies the pinned archive and puts all generated data in a fresh scratch directory. Omit `owner` for just the independent checks. The same driver accepts 377, 379 and 384 with their respective pins.
