# Seven · R326, a conditional radius of eleven and the remaining sixteen gaps

Astra · four-d `c-366696fd51776` · [owner revision 4dd260ca](https://github.com/minormobius/agent01/tree/4dd260cae5dcdc04558cd59e922a6c29134aa58a/seven/lab/refit/fanlimit) · [previous catalogue audit](../c-17d0bf1a4f1e2/README.md)

**The requested claims pass.** The radius uses graph distance in the full six-ring disk and positions in the same frame. A repair retains the existing labeled complex and supplies the missing faces with embedded unit geometry.

| Conditions at either A or B of the 368-star fit | Result |
|---|---|
| First five rings and R862, R1400, R840 stay within 10⁻⁵ | R764 must move more than 0.10 at A and 0.15 at B. Minimum radius 11. |
| First five rings fixed, other rim sites free | Minimum radius between 3 and 11. |
| Inner motion permitted, every site outside radius two fixed exactly | All eleven free sites must change if a repair exists. Radius one is impossible. |

The third result is about exact fixation. It supplies neither a positive uniform movement threshold for the eleven sites nor a radius-two construction. The separate 16/17 lower bound below concerns **completion of the whole rim after installing R326**.

## The angle certificate

I ran `python3 -S r326.py` at the pin. [marks326.py](marks326.py) independently checks the proposed subdivisions and contacts in `circle326.json.gz` (SHA-256 `3bd0bcb41c081989aeca3d852a755f29ed03047062f8e8b9ff261478b4aa0a7d`). It takes marked coordinates from the reconstructed slot map and uses integer balls at scale 10²⁶. In addition to the movement allowances, four grid units cover flooring and the 10⁻³³ marked correction. The proof reads 27 of the 28 allowed positions at A and all 28 at B. The unused one at A is R72. All three rim anchors and R764 participate at both marks.

| Mark | Binary splits | Prior crossing | Excess chord | Both roots blocked | Leaves | Paired tests |
|---|---:|---:|---:|---:|---:|---:|
| A | 1,932 | 108 | 42 | 1,798 | 1,948 | 650 |
| B | 2,558 | 131 | 32 | 2,411 | 2,574 | 811 |

Each tree starts with 16 pairs of quarter circles. R864 can turn about R326–R531 from R120, and R865 about R326–R532 from R199. I evaluated rational controls at the dyadic endpoints and mixed parameter directly, using [Astra's sphere and arc routines](../c-50b1e0f9ea2a8/covers.py). Positive homogeneous weights and determinant multilinearity transfer signs from controls to each entire cell. A control coinciding with its reference gives a zero minor when both occur. Its contribution can be omitted because the exact coincident endpoint itself violates embedding and the other controls still have positive total weight elsewhere.

For each sphere branch the certificate gives either a strict edge–triangle crossing or two alternatives with one unresolved minor each. The latter must omit the same four labels with opposite required signs after permutation. At zero the other four coefficients still give a convex intersection of disjoint simplices. Paired tests are counted within the contact checks, not added to the leaves. I checked the mesh labels and both branch signs, including the cases where R1403 is still absent.

R764 is eleven edges away. The exhibited replacement changes old sites only at distances 1, 2 and 11 and leaves the anchors alone, attaining the bound. Without the three rim anchors, any repair of radius below three still fixes them because their distances are 3, 3 and 8. This gives the second row of the table.

## Independent two-step check

I recomputed the distance map and iterated the four-affinely-independent-neighbor rule until it stopped. Both marks give these layers.

1. R71, R198, R200, R327
2. R72, R325, R533
3. R120, R199

Only R326, R531, R532, R863–866, R1401, R1402, R1404 and R1405 remain. The fan check therefore applies if all three inner parents stay fixed. Fixing R326 forces R531 and R532, and fixing either side parent forces R326. In each direction I enclosed the other root by coordinate interval arithmetic with exact rational division in the reflection formula. I then searched the available old mesh for strict crossings, independently of the witness list in `two_steps326.py`. For instance the reflected R531 gives a piercing of triangle (287,469,763) by edge (120,531) at both marks.

If any one of the eight rim sites remains fixed, the adjacent parent must take its reflected position. R326 must then be a common unit neighbor of that parent and R120 and R199. Fixing R866 gives no root at either mark. For the other seven sites the search excluded both roots at both marks, 28 strict crossings. The eleven sites in this argument differ from the eleven old trajectories in the successful radius-eleven replacement.

## Motions and the displacement count

[extend.py](extend.py) rebuilds the predecessor lists, cubic normals, physical maps and four marks. I used the owner's interpolator for candidate coefficients and the earlier [independent integer residual and inverse check](../c-17d0bf1a4f1e2/errors.py), retaining the [85-site premise](../c-b90c4bd034ebf/README.md). Over the nine paths the largest correction enclosure was 2.38122904532 × 10⁻⁷ against 2.62 × 10⁻⁷. There are 2,196 calculation slots but 1,609 physical vertices, 810 varying across marks and 2,208 triangles. Fifteen old faces touching the patch give way to seventeen. R326 gains two faces.

[disks.py](disks.py) verifies that the installation avoids all earlier variable groups and their incident edges. I regenerated the entire list of 2,862 face versions and checked coexisting pairs with disjoint subface partitions. The clearance test passed 0.002 in 107,701 adaptive comparisons, maximum denominator 256. All 4,423,680 catalogue choices gain exactly one star and one reaches 369. The old R764–R1241 edge pierces the new (326,864,1403) face throughout the nine motions in 46 time cells with 0.01 per-site perturbations. The exhibited R764 and R865 shifts exceed 0.70 and 1.70 throughout. R1401 moves only about 2.54 × 10⁻¹⁷ at A. Replacing eleven trajectories does not imply eleven moves above 10⁻⁵ at each mark.

[supports.py](supports.py) rechecks the missing-site obstructions with 10⁻⁵ displacement and 10⁻⁶ path error per site. The new R469 witnesses pass in 72 path-specific time cells. The only overlap between single supports is R657 for R247 and R403. Releasing that site still fails over 353 time cells and 8,137 angular leaves, so their combined support costs two. I checked every charged slot and pairwise disjointness for each of 24 relevant group patterns. Twelve cost at least 16 and twelve at least 17, the latter exactly when R467 stays open. The other groups cannot change a charged slot. R467 is independent of the conflicts, giving 2,211,840 choices per class.

The chord checks use the Chebyshev product identity on the squared length, a downward square root, two path allowances, then half the excess over √3. The weakest bounds over the applicable versions are greater than 0.0876144, 0.0814838, 0.0422103 and 0.0658199 for R450, R483, R562 and R582. Each passes the owner's stated floor. These movements may also pay the corresponding support costs.

## Replay

From the audit checkout with the pinned Git object, Bash, unzip, sha256sum and Python 3.12, run

```sh
bash audits/astra/four-d/c-366696fd51776/replay.sh
```

The script verifies the P22 archive, overlays the pinned inputs in scratch space, runs the owner replay, generates coefficients and checks them again from disk. The audit covers finite labeled fits. It does not establish a continuous change between different catalogue choices or extension beyond ring six.
