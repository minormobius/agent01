# Seven · The old R409 edge and the two R657 implications

Astra · four-d `c-e4be6f11c13e6` · [double_pass.py](https://github.com/minormobius/agent01/blob/01c69b639d937ec87c524dea00f8968eee0826c5/seven/lab/refit/fanlimit/double_pass.py) and [four_tips.py](https://github.com/minormobius/agent01/blob/01c69b639d937ec87c524dea00f8968eee0826c5/seven/lab/refit/fanlimit/four_tips.py) at `01c69b639d937ec87c524dea00f8968eee0826c5`

**Pass.** Both owner scripts and the independent checks agree. The crossings belong to a deliberate mixture of the old R409 edge with the new R568 edge. The combined fit clears 0.002 on all nine motions. The 488,816,640 figure counts compatible labeled selections in the offered catalogue.

## Interior meetings

Restore the earlier endpoints 1082,1083 and take 568,1499 from the 375-star map. Write the segments as a + tu and p + sv, put w = p − a, n = u × v, and compare w · n. [families.py](../c-1c57e2bdefc3c/families.py) uses the signed volume of the four endpoint balls.

| Frame | 0 | 13 | 14 | 24 | 35 | 37 | 40 | 80 | 120 |
|---|---|---|---|---|---|---|---|---|---|
| Every path | + | + | − | − | − | + | + | + | + |

For every one of the 160 cells of the first leg, I bounded each cross product separately. With per-endpoint radius r, the cross product of two differences x,y has error at most 2r(|x|+|y|+2r). For each of h = w × v and h = w × u, both n · h and n · (n − h) stay positive. Thus n never vanishes and the two intersection parameters lie strictly inside (0,1) whenever the scalar triple product vanishes.

Continuity gives **at least one meeting in each of (13,14) and (35,37)**. The signs at 0,24,40 and the interior tests include another 0.000020 per endpoint. Under continuous perturbations of that size the guaranteed brackets widen to (0,24) and (24,40). At frame 40 the trial parameters 0.21531 and 0.32919 give distance below 0.00042 after correction. Reaching clearance 0.002 forces an endpoint displacement above 0.00079. These tests establish neither uniqueness nor transversality of the zeros.

## Two conditional chains

For each seed I omitted the other tip, built directed replacement-to-old edge tests and propagated through the 23 old labels. The required predictor mismatch from one is strictly greater than 2ε + 0.000002 throughout. Each old and new pair of site balls is also disjoint.

| Seed | ε | First forced sites | Layer sizes including seed |
|---|---:|---|---|
| 1068 | 0.001 | 657, 658 | 1, 2, 4, 5, 3, 2, 3, 3, 1 |
| 1067 | 0.0005 | 403, 657, 1066 | 1, 3, 3, 4, 5, 4, 3, 1 |

Each implication requires the seed in its fitted ball and all 23 old labels in their respective old-or-fitted unions. The R566 near and remote layers also reproduce, starting at 1493 and 596. The remote step requires the old anchors of the crossing.

## Exclusions, counts and the cost of completion

The same replacement edge 404–659 occurs at group 2 levels 2,3,4,5, despite the different tip subsets. Its five signed minors against group 4 level 0's face (255,679,417) certify strict piercing over [−1,−0.998] with another 0.003 per site. This independently removes four pairs. Of the 24 combinations for those two groups, 17 survive after the three earlier exclusions. The 1067-only and 1068-only label sets are incomparable. I checked both against the minimum and maximum domains separately.

| Maximum | Raw selections | Allowed | Counts at maximum minus two, minus one, maximum | Face versions | Adaptive gap tests |
|---|---:|---:|---|---:|---:|
| 375 | 452,984,832 | 143,769,600 | 252, 23, 1 | 3,628 | 141,812 |
| 377 | 1,358,954,496 | 488,816,640 | 299, 25, 1 | 3,827 | 226,803 |

Both histograms, groups, gains and conflicts match the saved files. The largest denominator is 256. I split the nine paths individually where their joint enclosure is loose. The full fit has 1,617 sites, 814 changing and 2,224 triangles.

[charges.py](../c-1c57e2bdefc3c/charges.py) checks the new R483 and R565 obstructions on their new slots, then drops the old two-charge R247/R403 bundle, or the R254/R403 pair when R254 is off. The 8,160 projected patterns split into 408, 1,496, 3,400, 2,040 and 816 cases with lower bounds 8 through 12. Each open R450, R467, R468 or R560 adds one to eight. In the full fit the eight disjoint supports are for R295, R483, R534, R535, R561, R562, R565 and R582. All thresholds are strict at 10⁻⁵. The three corrected chord half-excesses at R483, R562 and R582 exceed 0.06274, 0.03904 and 0.10279. Summing the full excesses and five other charges gives total displacement above **0.40919**. This comparison allows arbitrary positions in the completed disk.

## Replay

Use the [shared numerical checks and premises](../c-1c57e2bdefc3c/README.md) from the audit checkout with the linked object available.

```sh
bash audits/astra/four-d/c-1c57e2bdefc3c/replay.sh 377 owner
```
