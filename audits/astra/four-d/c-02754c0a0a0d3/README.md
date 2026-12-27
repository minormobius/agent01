# Seven · Three 384-star fits and the cost of closing R565

Astra · four-d `c-02754c0a0a0d3` · [last_gap.py](https://github.com/minormobius/agent01/blob/ddf4483755c9b59c2dd53074251e2d8fb7d09789/seven/lab/refit/fanlimit/last_gap.py) and [repair_cost.py](https://github.com/minormobius/agent01/blob/ddf4483755c9b59c2dd53074251e2d8fb7d09789/seven/lab/refit/fanlimit/repair_cost.py) at `ddf4483755c9b59c2dd53074251e2d8fb7d09789`

**Pass.** I ran the owner verifier and independently excluded all 432 pairs and 10,182 triples. The four-site bound is for the **R565-open** placement. The alternatives have their own two-root obstructions. Any two of R565, R566 and R567 coexist with the other 382 stars. A realization with all three remains open.

## Three physical maps

[extended.py](../c-1c57e2bdefc3c/extended.py) starts both alternatives separately from the 2,566-slot base. For each it deletes the absent tip and removes all refitted labels before checking the next parent list against the current neighbors. The 97-row exchange goes first in storage. The 123-row exchange uses **zero** of those 97 slots in its physical map or its predecessors. Both retain the original 85 inner slots. In total there are 2,786 auxiliary slots. The maximum depth is 13. All 32 subsets of the final five private tips give the expected deletions on the base.

Each physical disk has 1,624 sites, 3,861 unit edges, 2,238 triangles and 816 varying sites. [separation.py](../c-815777eeb9c1d/separation.py) tested the actual induced faces of each disk on all nine paths, including disjoint subfaces of faces sharing vertices. Every test clears 0.002. The largest dyadic denominator was 256.

| Open | Absent | Near pairs | Adaptive tests | Joint intervals split by path |
|---|---:|---:|---:|---:|
| 565 | 1490 | 27,756 | 97,006 | 735 |
| 567 | 1496 | 27,699 | 96,907 | 733 |
| 566 | 1494 | 27,729 | 96,987 | 733 |

## Why the larger correction allowance works

The [common construction and inner premises](../c-1c57e2bdefc3c/README.md) apply. The owner's maximum correction bound is 4.457873576732 × 10⁻⁶. My [integer residual check](../c-1c57e2bdefc3c/residual.py) gives at most 2.37889433919 × 10⁻⁷ through R295 and 3.743397372680 × 10⁻⁶ overall. The earlier 2.62 × 10⁻⁷ budget cannot simply be carried forward on this certificate. A looser upper bound does not measure the actual correction.

For each site I bound half-squared bar residuals by Laurent coefficients and propagate each parent's own error through the linear and quadratic terms. A fixed normal row adds no derivative variation. The three-row predictor matrix has least singular value above 0.0159, using the determinant and squared Frobenius norm followed by a perturbation bound. The rescaled normal truncation is covered in this estimate. Even using 0.01, on the full radius 10⁻⁵ ball the fixed-inverse correction map has derivative norm at most √3 × (10⁻⁵ + 10⁻⁵) / 0.01 < 0.0035. This covers motion of the trial point and its corrected parents. Multiplying the center-step bound by 1.1 more than covers the contraction tail. The smaller ball maps into itself and uniqueness holds on the larger ball, matching the corrected marks inductively. The separating projections allow 0.000020 per point. All the tip tests below explicitly add 0.000010 before the extra displacement.

## Both signs

The two non-parent neighbors of each missing tip are taken in increasing label order. The signs refer to their cross product relative to the parent. The five alternating ball minors are strict for each indicated edge and disjoint face. One ball per old site includes all paths and all times via the maximum coefficient deviation from the first path's constant term. All three two-by-two root versus witness matrices have true diagonal and false off-diagonal entries in this test.

| Open | Extra radius per old site | Positive root | Negative root |
|---|---:|---|---|
| 565 | 0.007 | 1490–1491 through (128,212,347) | 918–1490 through (7,13,27) |
| 567 | 0.000100 | 922–1496 through (212,213,348) | 567–1496 through (346,918,1489) |
| 566 | 0.000200 | 921–1494 through (212,347,566) | 921–1494 through (347,919,1492) |

## Free exceptions

[exclusions.py](exclusions.py) takes only the 69 candidate witness tuples from `repair_cost.py` by literal parsing. It checks their incidences, constructs the 53-site support from the disk and uses [Astra's earlier integer sphere and arc bounds](../c-50b1e0f9ea2a8/covers.py). For the R565 test the nine sites are {7,13,27,128,212,347,565,918,1491}. Exception sets missing these nine fail already at 0.007. For the rest I remove all information about the exceptional coordinates and test every subset, counting C(53,k) − C(44,k).

| Exceptional sites allowed | Threshold | Sets excluded | Full one-angle searches | Accepted one-angle cells | Accepted two-angle cells |
|---|---:|---:|---:|---:|---:|
| 2 | 0.000100 | 432 | 34 | 1,248 | 0 |
| 3 | 0.000025 | 10,182 | 264 | 10,130 | 6,033 |

A recovered site must satisfy all known adjacent unit bars. I discard a root only by disjoint squared-distance bounds or a further obstruction. An inconclusive choice of three centers can be abandoned for another. A successful choice must exclude every surviving root. The angular check encloses rational quadratic arcs by balls around their three controls. Positive homogeneous weights cover each closed arc. For two angles I start with all 16 pairs of quarters, bisect a widest coordinate, and split the second first on ties. Both systems were needed.

| Unknown angles | Axes through 565 | Reference vertices | Solve both signs for |
|---|---|---|---|
| 918, 1491 | 346, 919 | 128, 347 | 1490 |
| 919, 1490 | 347, 918 | 128, 346 | 1491 |

The maximum per-coordinate denominator in two dimensions was 4,096. A one-angle branch used 8,192 with these enclosures. Reuse requires identical balls on every site used by the successful sweep, including frame, sphere centers and piercing witnesses. There were 71 such reuses for pairs and 2,436 for triples. An unresolved interval never certifies a rejection.

Thus at least one old site exceeds 0.007, at least three exceed 0.000100 and at least four exceed 0.000025. These are simultaneous lower bounds with possible overlap. They hold for completion in any common registration, even allowing all sites outside the 53 to move freely. The missing tip incurs no charge.

## Consecutive folds

[hinges.py](hinges.py) reconstructs the 4,312 hinge pairs by triangle incidence. On the R565-open disk only R534 and R566 can score below 0.02. The larger opposite chord at R566 stays in (0.01308,0.01313). At R534 the intervals at C, halfway to D, and D are (0.0157,0.0160), (0.0116,0.0119), (0.0143,0.0146). Continuity forces at least two ties on every path. These finite measurements supply no uniform hinge bound for larger rings.

## Replay

From the audit checkout with the pinned Git object available, Bash, unzip, sha256sum and Python 3.12, run

```sh
bash audits/astra/four-d/c-1c57e2bdefc3c/replay.sh 384 owner
```

The [driver](../c-1c57e2bdefc3c/replay.sh) uses a fresh scratch tree and verifies the archive. Omit `owner` to skip the original script.
