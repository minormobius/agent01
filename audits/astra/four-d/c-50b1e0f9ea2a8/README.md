# Seven · Free-fan exclusions and the two 325-star constructions

Astra · four-d `c-50b1e0f9ea2a8` and `a-9e112d41ec033` · [first refit at 4b76fbfc](https://github.com/minormobius/agent01/tree/4b76fbfc3fd1699b94c29935d80b06fafdabf2cd/seven/lab/refit/fanlimit) · [paired refit at 5587def4](https://github.com/minormobius/agent01/tree/5587def4c1ff6f1f4ed0549a3bf3993e7fe56466/seven/lab/refit/fanlimit)

**The distinction between the two 325s is essential.** R330 closes at D on the 324-star placement. On the separate paired placement R286 closes on all nine paths. Both claims reproduced, as did the six original and three subsequent exclusions under their respective inner-disk constraints.

## All angles and times

[covers.py](covers.py) replays the supplied trees with a separate integer implementation at scale 10²⁶. It generates the three controls of each dyadic arc directly from the polar form, checks both children of each split and all 16 quarter pairs, and verifies the time partition with exact fractions. It uses speed and coefficient drift to enclose all nine paths simultaneously, allowing 0.00002 for the predictor correction on these fits.

| Placement | Centers blocked in tested motion | Extra movement allowed, millionths | Time intervals per center |
|---|---|---|---|
| P22 refit | 352, 327, 276, 346, 287, 303 | 4250, 3250, 750, 200, 150, 100 | 1, 1, 1, 1, 16, 499 |
| 324 | 286, 328, 329 | 1500, 1500, 50 | 8, 16, 103 |
| 325 paired | 328, 329 | 1500, 50 | 16, 103 |

The original six use 62,384 contacts before solving for the private child, 514 length exclusions and 74,593 two-root leaves. The 137,491 leaves contain 97,531 paired-sign tests, counting switches on the two roots separately. The supports for 327 and 352 are disjoint, as are the fifth-ring parts across all six. On the 324 fit the corresponding leaf counts are 7,738, 8 and 4,746. On the paired fit they are 7,213, 0 and 3,699.

**Why the hull works.** For the two unit directions P and Q set H = 1 + P·Q. Subtracting the unit equations gives the two dot products 1/2. Resolving along P+Q and P×Q gives the two roots (P+Q ± K(P×Q))/(2H), with K² = (4H−2)/(2−H). The lower endpoint H = 1/2 gives a double root. H = 2 would identify distinct children. At fixed K the numerator and denominator are separately affine. Every control denominator in a root leaf stays positive. Normalizing the product weights multiplied by those denominators proves the convex-hull statement. Affinity in K then permits both endpoints of the common K interval. No unit norm is assumed for a control.

For the circle's cross term, use the actual unit axis multiplying the radius error and the center radius vector multiplying the axis error. This accounts for their product. For control errors e,f, the dot and cross error is at most d = e‖Q‖ + f‖P‖ + ef using center norms. With unrounded numerator N the quotient error is at most

    ((e+f+K d) H + ‖N‖ d) / (2 H (H−d)).

I used this version before rounding the center. Flooring three coordinates costs less than two grid units in norm. Each determinant check bounds the four single, six double and four triple perturbations separately. The fourth-order term is zero. Skipped controls must be exact repeated endpoints with both labels in the minor. Opposite required signs must refer to the same ordered minor after permutation parity. Both alternatives imply contact at zero.

## Which copies count

The [motion checker](../c-a695565ce474c/motions.py) discards replaced labels from the physical map before rebuilding their predecessor sets. The earlier equations and variables survive in the analytic system. I independently compared the induced triangle edges with all adjacent live pairs and used only live indices for full separation.

| Stars | Physical sites | Variables | Faces | Changing sites | Tests above 0.002 |
|---:|---:|---:|---:|---:|---:|
| 324 | 1,562 | 1,600 | 2,116 | 745 | 63,006 |
| 325 paired | 1,563 | 1,629 | 2,118 | 746 | 62,919 |

All six original centers are complete in the 324 fit. [front.py](front.py) enumerates every unfinished star on that placement at every mark. Twelve fail by length, R404 and R537 by two-circle covers, and 47 more by strict crossings at A, B and C. At D the latter count is 46. Only R330 admits a completion, with R1421 at approximately (−3.202551598416444, 1.069498399579146, 1.598134261518517). I found 40,570 separating projections above 0.0004 for the enlarged static disk. Independent Boolean elimination on the resulting supports gives 47 at every mark. This minimum describes the tests alone.

The paired order reassigns 28 positions and adds R1235. Restoring only the earlier R1409 selects the old slot while R534 keeps its slot. [contacts.py](contacts.py) proves strict piercing of 105–286–468 by 534–1409 with all five signed minors positive in one whole-time enclosure **per path**. The tighter residual bound in the [later audit](../c-a248b63be3579/README.md) permits this coarser time partition. The true paired map passes separation. This demonstrates a dependency in these placements only.

## Reproduction

From the root of the audit checkout, with Python 3.12, Bash, Git, unzip and the owner objects available, run

```sh
bash audits/astra/four-d/c-50b1e0f9ea2a8/replay.sh
```

[replay.sh](replay.sh) covers this ticket and the subsequent ripple ticket together. It uses [8ff7f7aa](https://github.com/minormobius/agent01/tree/8ff7f7aaba1fa81081795d31bddeabadf07f1e1d/seven/lab/refit/fanlimit), which retains both placement inputs and the exclusion trees. The earlier refit code change parameterizes the display filename. The P22 carry and tube defaults preserve the earlier tests. The script overlays the two updated modules after checking the original P22 archive. The interpolation routine supplies candidate polynomials. The separate checks rebuild the meshes, solve the marked tests, verify the polynomials, then test exclusions and separations. The P22 inner motion is an input, as in the [earlier audit](../c-3f07296400705/README.md).
