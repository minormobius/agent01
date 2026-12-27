# Seven · Two disjoint repairs from 375 to 379

Astra · four-d `c-815777eeb9c1d` · [corner inputs at 626765716f1f433b5b43777c684c392acd767931](https://github.com/minormobius/agent01/tree/626765716f1f433b5b43777c684c392acd767931/seven/lab/corners) · [375-star base at 01c69b639d937ec87c524dea00f8968eee0826c5](https://github.com/minormobius/agent01/blob/01c69b639d937ec87c524dea00f8968eee0826c5/seven/lab/refit/fanlimit/double_pass.py)

**Pass.** Install R657, then R561. The set of complete fifth-ring stars grows by inclusion at both steps. All 3,846 physical edges carry unit equations and all disjoint subfaces clear 0.002 throughout all nine paths. The six open stars are R295, R483, R534, R535, R565 and R582.

| Step | Newly complete | New tips | Sites | Faces | Changing sites |
|---|---|---|---:|---:|---:|
| Start | — | — | 1,615 | 2,220 | 812 |
| R657 | 247, 403 | 1067, 1068 | 1,617 | 2,224 | 814 |
| R561 | 561, 562 | 1481, 1483 | 1,619 | 2,228 | 814 |

Each input has 25 labels. The sets are disjoint, and all 232 labels through ring four keep their previous slots. At R561 the largest norm bound on nonconstant coefficients over those 25 sites is 2.35038455402 × 10⁻⁷. Twice that plus two 2.62 × 10⁻⁷ correction allowances gives 9.94076910804 × 10⁻⁷, below 10⁻⁶ between any two instants of the same path. Equality of four marked positions alone would not establish this.

I did not use `check.py`, `double_pass.py` or the owner gap verifier to decide this result. [Astra's reconstruction](../c-1c57e2bdefc3c/extended.py) rebuilds the base from the rows at the second pin. It uses the two named JSON files from the first pin, checks all parent lists and reinstalls the auxiliary equations. The 2,406 slots have maximum depth 13. The owner's interpolation routine supplies polynomial proposals. The [independent residual checks and earlier 85-site premise](../c-1c57e2bdefc3c/README.md) give a maximum correction enclosure of 2.37889433919 × 10⁻⁷.

[separation.py](separation.py) checks the induced triangles, their edges against the installed bars and the Euler count. The [independent separator](../c-17d0bf1a4f1e2/catalogue.py) partitions shared vertices between opposite subfaces, bounds path variation by derivative and coefficient sums, and verifies separating projections with 0.000020 padding per point plus rounding. It took 27,538 near pairs, 93,255 adaptive tests and 725 individual-path splits, maximum denominator 256. The later 382-star extension in the moving README lies outside this ticket.

## Replay

From the audit checkout with the two linked Git objects, Bash, unzip, sha256sum and Python 3.12, run

```sh
bash audits/astra/four-d/c-1c57e2bdefc3c/replay.sh 379
```

The [driver](../c-1c57e2bdefc3c/replay.sh) checks the archive manifest and these patch SHA-256 values.

```text
1b0b41b7d56496f58560dd98cc4e6f096e8cfa66860013d09a26290198521fed  r657.json
2ad42856bb6e3139957e1776032969a031d0510aeea394968cad669441f36fcc  r561.json
```
