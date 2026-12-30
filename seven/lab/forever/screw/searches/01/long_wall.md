# A collision six edges apart and the complete count through nine centers

30 December 2026 · [Integer replay](long_wall.py) · [Exclusion trees and placements](long_wall.json) · [Tree generation](long_wall_search.py)

**112 and 94 cannot both close at the same index.** Fix just the 144 vertex orbits of the five inner rings of [rim65](long_rim65.json). The restriction holds for one occurrence even if we remove all other sixth-band faces and let the extension break screw symmetry. The intervening five centers can be left open. Each endpoint separately is possible, even together with all five intervening centers, by the [earlier witnesses](long_foldpair.md).

This lowers the simultaneous upper bound to **73 of 89**. The fourteen individual exclusions leave 75. The pair 71 and 58 costs one further center. The new pair is disjoint from that pair and costs another. This is specific to the inner geometry.

## Counting runs

Each row counts starting labels among the 89 at one screw index. All positive cases here have placements repeated at *every* index. They need not all agree with one another. The negative cases allow arbitrary extensions.

| Length | Realized | Excluded | Remaining starts in this replay |
|---:|---:|---:|---|
| 1 | 75 | 14 | — |
| 2 | 66 | 23 | — |
| 3 | 58 | 31 | — |
| 4 | 52 | 37 | — |
| 5 | 46 | 43 | — |
| 6 | 44 | 45 | — |
| 7 | 41 | 48 | — |
| 8 | 39 | 50 | — |
| 9 | 37 | 52 | — |
| 10 | 33 | 54 | 82, 98 |
| 11 | 31 | 56 | 82, 131 |

The critical seven-center interval is 112–113–73–114–115–74–94. Center 57 on its left was already excluded. The new conflict also eliminates the longer intervals beginning at 112.

For the two new nine-center constructions take the first nine or the last nine in

    98–64–132–133–83–134–135–84–99–65.

I spliced shorter feasible groups and refitted their sixth-band tips jointly, fixing all 143 inner choices. The first solution joins a left group ending at 64 to a right group starting at 132. The shared tip need only be close initially. Refitting can move every sixth-band point. The checker reconstructs the exact unit triangles from the resulting guides, verifies all pairs through offset 9 and uses the screw rise beyond that.

## Replay

Use Python 3.10 or later with assertions enabled. The first command includes all earlier dependencies for the counts. Omit `--full` for just the new proofs and a count using the previously checked records. The second command optionally regenerates both exclusion trees with NumPy and compares every entry before the integer checks.

    python3 -BS long_wall.py --full
    OPENBLAS_NUM_THREADS=1 python3 -B long_wall_search.py

The two [free fan tests](long_free.md) use the [paired middle cuts](long_capacity65.md) and two additional tests below. Here the cone and middle columns include both single and paired tests.

| Center | Starting products | Splits | Distance | Side | Middle | Cone | New test | Terminal boxes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 112 | 256 | 147 | 243 | 5 | 46 | 73 | 36 | 403 |
| 94 | 897 | 2,207 | 1,132 | 461 | 261 | 638 | 612 | 3,104 |

There are also 19 and 24 preliminary side cuts respectively. Each referenced old point can vary by 10⁻⁹ per coordinate for the first test and 10⁻¹² for the second in the marked frame, preserving old unit triangles. The joint guarantee uses the smaller radius. The larger radius failed a middle test at 94. Controls changing the fold interval endpoint from 4 to 5 or the first obstacle segment from 1 to 2 failed replay. The previous triple search also regenerated its original trees with the default search options.

## The mandatory triangle at 112

In the [rational semicircle coordinates](long_28.md), the first tree excludes every tip 201 outside the **negative** arc with s in [156,182]/256 on the directed edge 112 to 113 with old apex 39. The interval is exempted in the first tree and covered in full in the second. In the 36 special boxes of the first tree, tip 146 lies on the positive arc [0,4]/256 of the edge 57 to 112. At zero it would coincide with 39. We must exclude arbitrarily small positive angles as well.

Center the coordinates at 112. Denote the seven unit spokes in link order by

    a = 57, U = 146, X = 313, Y = 314, W = 201, t = 113, z = 39.

Write [pqr] for det(p,q,r). For disjoint link edges pq and rs the four entries

    −[qrs], [prs], [pqs], −[pqr]

cannot have a common weak sign with at least three strict. The cofactor identity would give equal nonzero nonnegative combinations of each pair after a possible common sign change. Each pair has dot product 1/2. Scaling down gives an intersection of the incident triangles away from the center.

Put m = a/2 and g = (−a)×(z−m). For the positive angle parameter s of 146 we have

    J = (1−s)g − s(z−m)
    U−z = λJ,    λ = 2s / ((1−s)² + s²) > 0.

Let P = X−t and L = X+t. Then P·L = 0. Since X·U = z·t = 1/2 we have P·U = −λ J·t. The verifier checks t·L, J·t, [Jtz] and [JXz] strictly positive. Thus P·U is negative and [Utz] and [UXz] are positive.

    d = P·(t×U) = [UXt]       h = P·(t×z) = [Xtz]
    f = P·(W×t) = [XWt]       k = P·(Y×t) = [XYt]

Whenever D = [UKL] > 0, expand N in the basis U,K,L to obtain

    P·N = ([NKL]/D) P·U + ([UNL]/D) P·K.

Both uses below have D and [UNL] strictly positive by interval arithmetic.

* If d ≤ 0, take K = t×U and N = t×z. Then [NKL] = [tzU](t·L) > 0. Hence h < 0. The test for UX against tz gives (−h, [Utz], [UXz], −d), all nonnegative with at least three strict.
* If d > 0 and f ≤ 0, use UX against Wt. The entries are (−f, [UWt], d, −[UXW]). The second and fourth are strictly positive by the checker.
* If d > 0 and f > 0, take K = W×t and N = Y×t. Now [NKL] = [YWt](t·L) < 0. Hence k > 0. For XY against Wt all entries (−[YWt], f, k, −[XYW]) are strictly positive. The checker bounds the first and fourth directly.

This exhausts the signs even as X approaches t. No lower bound on λ is needed.

## How the triangle obstructs 94

The triangle with vertices 112, 201 and 113 must now be present. The second tree uses it against any of the five required triangles at 94. These triangles are abstractly disjoint from the obstacle. For each directed segment against the opposite triangle use the five signed Cramer numerators for two segment weights and three barycentric weights. Each determinant is affine separately in each of the moving points. Their rational control hulls have positive weights. It therefore suffices to check interval hulls, or all products of controls if the direct enclosure is too wide. This remains valid for correlated points.

There are 494 single tests with five strict signs and 118 paired tests. In each pair both segment weights and two triangle weights have the required strict signs in each test. The remaining triangle conditions are D ≥ 0 and −D ≥ 0 for the same determinant, as verified from the vertex labels and permutation parity. At equality the segment still meets the closed triangle. One test always proves a forbidden intersection.

In discovery a surviving negative arc for 163 near 115 was refined to [3149056,3149058]/4194304. The search retains this sliver. Extra angle samples only help choose candidate separating tests. Subdivision also tracks the width of the edge-tip arc when the private spoke hardly moves. The verifier uses neither sampling nor the subdivision heuristic.
