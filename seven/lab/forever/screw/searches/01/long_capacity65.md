# Which sixth-band fans can be reached from the five inner rings of rim65?

30 December 2026 · [Integer replay](long_capacity65.py) · [Certificates and guides](long_capacity65.json) · [Parent strip](long_joined.md)

**Exactly 75 of 89 centers are individually possible. Exactly 66 of the 89 neighboring pairs are possible.** This fixes the 144 vertex orbits of the inner strip of [rim65](long_rim65.json) and discards every point of the sixth band. A positive result uses one common placement for the listed center or pair at every screw step. A negative result applies even to a single occurrence in an asymmetric extension.

| Test on this inner strip | Lower bound | Upper bound |
|---|---:|---:|
| Centers completed at the same index | 65 | 75 |
| Consecutive completed centers on the lifted rim | 41 | 43 |

The first lower bound includes every outside triangle at the rim. Retaining all of those points would block each of the other 24 fans. Freeing the sixth band restores ten possibilities, each in its own placement.

## Replay

Use Python 3.10 or later with assertions enabled. The first command needs only the standard library. The second also regenerates the tree for 127 with NumPy before replaying it. Discovery on this machine matched the stored tree.

    python3 -BS long_capacity65.py
    OPENBLAS_NUM_THREADS=1 python3 -B long_capacity65.py --regenerate

For each of the first thirteen exclusions one can also run the ordinary [search](long_link.py), for instance with a fresh output path

    OPENBLAS_NUM_THREADS=1 python3 -B long_link.py long_rim65.json 109 /tmp/center109.json

No sampling or optimizer output is assumed correct. Each positive record appends integer guides and signs to the same 143 choices after the spine point. The checker reconstructs the unit triangles, compares the enclosures of all inner points and verifies injectivity over the infinite strip. The added witnesses each require offsets through 8. The parent requires offsets through 10.

## Counts and the two ends of the run

* The ten additional individual completions are 58, 68, 71, 92, 96, 99, 103, 112, 121 and 126.
* The fourteen individual exclusions are 55, 57, 62, 77, 85, 89, 91, 100, 107, 108, 109, 127, 138 and 139. The old points in the tests can move independently by up to 10⁻⁹ per coordinate in the marked frame, except at 127 where the replay uses 10⁻¹². Old unit triangles are required throughout.
* These exclusions account for 23 neighboring pairs. Of the other 66, the parent realizes 55 together. Nine have separate pair witnesses. The last two occur in the same new placement of **84, 99, 65**. In particular 99 and 65 now agree on tip 188. This was [impossible on the previous inner strip](long_shared.md).
* The only index change in the directed rim cycle starts at 55, which is blocked. Delete the fourteen exclusions and count successive allowed labels. The unique longest interval starts after 100 and ends before 108. It contains the 41 centers already realized from 66 through 84, followed by 99 and 65. The three-center witness by itself need not agree with the first 40.

Relative to [pair](long_free.md), 81 becomes possible while 109 and 127 become impossible. Improving the simultaneous lower bound can reduce the number of individual options. All neighboring pairs with possible endpoints now pass, so any further incompatibility must involve more than a neighboring pair or occur between more distant centers.

## The last exclusion at 127

Use the [four-angle proof](long_free.md) with two refinements. The edge circles at 127 have tips 215 and 216. For 216 refine the positive semicircle to depth 16. The only intervals needing further consideration there, in units of 1/65536, are [27115,27143] and [47718,47722]. The entire complement is tested anew using signed volumes. The negative semicircle still uses the depth-eight partition with its indices rescaled by 256. The extra depth field is forbidden for grids with nonempty shared-tip exemptions.

For the middle triangle OXY, determinants against a fixed old face are affine separately in X and Y. Check them on the two control hulls, or on all products of their control points. Sometimes no single piercing remains strict throughout a box. Instruction −9 selects two segment-triangle tests. In each test the checker proves strict common sign for the two segment numerators and two of the three barycentric numerators. Sort the labels of the remaining determinant, accounting for permutation parity and the required sign. The two resulting conditions are D ≥ 0 and −D ≥ 0 for the **same** determinant D.

At least one test holds, including when D vanishes. Its segment meets the closed triangle at an interior point of the segment. The two abstract triangles share at most one vertex, so this is forbidden. This extends the [two-test argument](long_triple.md) to a moving middle triangle against the inner strip.

For discovery, if U is the left edge spoke, X·U = 1/2 implies X·Y − 1/2 = X·(Y−U). When Y nearly equals U, the angular derivative along X's circle is small. The search spends fewer subdivisions on that angle. The exact verifier is independent of this heuristic.

| Centers | Starting products | Splits | Distance | Side | Middle | Paired middle | Cone | Paired cone |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Other thirteen | 1,917 | 3,188 | 2,419 | 1,187 | 379 | 0 | 640 | 480 |
| 127 | 286 | 3,020 | 1,614 | 1,318 | 52 | 82 | 217 | 23 |

The two rows total 8,411 terminal product boxes, after 414 strict and 39 paired outer cuts and 293 preliminary side cuts. As controls, the previous 127 placement passed on its original geometry and rejected this exclusion. Repeating the same sign in the first paired middle test or deleting the first positive arc of 216 also failed verification.

The fixed-strip bounds leave open whether 99 can join the 41-center run or whether the inner geometry can be changed to allow all 89. An infinite strip of finite width still leaves the whole-plane problem open.
