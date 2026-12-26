# Exactly 17 more complete fans on all nine paths

Research note for independent review · Seven around in three dimensions · 26 December 2026

[Rotate the sheet](https://proofs.mino.mobi/seven/explore/#rim) · [Paper 22, §§13–17](https://proofs.mino.mobi/seven/papers/p22/paper#s15)

Start at the **refitted** rim in Paper 22 §15. Its first 617 vertices form a five-ring disk. It already has 804 vertices of ring six and finishes 272 of 385 stars centered on ring five. A fan here is the missing outward part of one such star. Finishing it requires all its prescribed vertices and unit triangles, with no unintended contacts.

## Two different constraints

* **Retain all 804 sites at their prescribed positions.** Exactly 18 more fans can be finished simultaneously at each mark. Exactly 17 more can be finished with one common set of labels throughout all nine motions.
* **Allow repairs to those 804 sites.** At any one of the four marks, completing ring six with the first five rings fixed requires changing at least **83** of the 804 positions. At D the bound is **84**. A common list of allowed changes must therefore have at least 84 sites. The [subsequent six-fan exclusion](../fanlimit/) proves that no number of sixth-ring changes suffices with these five rings fixed. The counts remain minima for the listed covering conditions.

Neither statement bounds a different refit of the inner disk. The first counts completed stars. It places no upper bound on how many isolated vertices or partial fans might be added. The infinite problem remains open.

| Placement | Sites on ring six | Total vertices | Total triangles | Complete stars on ring five | Separation above |
|---|---:|---:|---:|---:|---:|
| §15 input | 804 | 1,421 | 1,923 | 272 | 0.002 |
| Nine paths | 838 | 1,455 | 1,974 | 289 | 0.002 |
| Each mark separately | 840 | 1,457 | 1,977 | 290 | 0.0004 |

## Reproduce the checks

Run `python3 -S replay.py` from this directory with Python 3.11 or newer. The verifier uses the standard library and the Paper 22 files in this tree. It requires assertions. Add `--marks` to omit continuous verification. The optional `--write` flag regenerates the compact viewer data in a full checkout. The printed errors for the paths are in units of 10⁻¹⁸. As in the original rim verifier, the earlier inner-disk and nine-path results of Paper 22 are inputs.

### Why only 17 can persist

Of the 113 unfinished stars, Paper 22 excludes 22 with one child missing and 49 with two missing. We recheck those exclusions. The new tests block another 24 at each mark. Twenty-three are blocked at all four. Parent 402 is blocked at A and B, while 429 is blocked at C and D. This leaves the following 17 common possibilities.

    395  401  407  417  423  434  443  454  467
    470  477  488  492  501  510  511  522

Every motion visits all four marks. A common set can therefore contain at most these 17 parents. The constructions below attain the bound. The separate static placements also attain the 18-parent bound, adding 429 at A and B or 402 at C and D. One cannot interpolate these two different label sets as a single fan.

### Covering the last angular cases

For parent i let a and b be its fixed shared children. Each missing child x or y runs on the circle of unit distances from i and a or from i and b respectively. We use the rational quarter circles, positive homogeneous coordinates, subdivision and integer rounding of Paper 22 §16. Each leaf of a product of two arc intervals is checked on all nine pairs of controls. Each tested scalar is affine in either free point separately. Thus its value at the represented pair is a convex combination of its nine values. The length test excludes zero for 2(x−i)·(y−i)−1. Other leaves certify a forbidden intersection.

For five different labels in edge-then-face order, form the affine dependence given by the five alternating 4-by-4 minors of the matrix with columns (1,p). Reverse the last three signs. When all five resulting numbers have a common weak sign and at least one is nonzero, the edge and the closed triangle intersect. Indeed the signed equation gives two nonnegative combinations with the same positive total weight. Divide both by that weight. Boundary contact also violates injectivity.

The following two refinements to the strict test matter near degenerate placements.

1. **A repeated point at an endpoint.** At the circle origin x equals the old third vertex l of the triangle on (i,a). Such a placement violates injectivity. At an exact control with (w,p,q)=(w,w,0), any minor containing both x and l is identically zero. The same holds on the other circle. We omit only these structural zero values when checking a strict sign. Every valid point has positive weight on at least one noncoincident control on each relevant arc. Thus a minor strict at all the other pairs retains that strict sign. A numerical value near zero never authorizes this omission.
2. **Two alternative contacts.** Sometimes a single minor changes sign where the crossing moves from one triangle to the next. Verify the other four strict signs in each of two witnesses. After sorting the remaining four labels of the exceptional minor and accounting for permutation parity, require exactly the same determinant with opposite required signs. Either sign proves one of the contacts. At zero both weak-sign tests work. The proof uses the actual determinant of the placement here. No estimate of its sign is needed.

In `bounds.py` each ordinary signed test requires absolute value above 10⁻¹² in unit coordinates. We use the same 10⁻²⁴ projections and error below 10⁻¹⁵ as §16. All tested edges and faces belong to the full disk. An obstruction uses only the two shared endpoints and the already placed outer labels in its witnesses. Several covers for the same parent may use different labels. In `blocks.json` and `more.json` keys modulo 1000 give the parent. A null entry skips that mark. Only covers verified at all four marks enter the common counting argument.

### A failed chain, then the repair bound

The 53-site trial holds 781 and 1270 fixed. Site 782 is at unit distance from 294, 481 and 1270. The original point and its reflection through those three centers exhaust the options. For each choice, missing child 1269 must have unit distances to 294, 781 and 782. Both possible answers cause an edge to pierce an inner triangle. The verifier checks all 16 cases across the four marks. Consequently **781 or 1270 must move**. This is constraint 999.

For that calculation we first reflect on the 10⁻⁸⁰ grid as in §17 and round to 10⁻²⁴. For the last child use the two-sphere-direction formula of §15 with H above 0.6 and cross product length above 0.1. On the segment from the exact directions to the rounded directions both buffers exceed 0.59 and 0.09 respectively. The derivative bound 10⁴ from §15 gives final coordinate error below 10⁻¹⁸. Even with that allowance the determinant signs tested above 10⁻¹² persist by expanding in three rows of length below 32.

Each row (0,S) in `count.py` requires at least one site of S to move. A row (i,S) requires this only if i moves. For the latter, four affinely independent fixed neighbors determine i uniquely. Three noncollinear neighbors allow only its reflection as an alternative. The program verifies a proper crossing using only the permitted labels. A required edge remains present even if another vertex of an incident triangle changes.

The certificate retains 69 unconditional rows and 79 implications. Split them into components by shared labels, including the antecedents. In each component branch over the possible chosen labels v in one unconditional row. Charge one for v, delete every row it satisfies, and activate each implication with antecedent v. This accounts for every possible repair. With no unconditional rows remaining one can stop changing sites. Thus the recursion computes the exact minimum for these rows. The 52 components require

    30 × 1 + 18 × 2 + 1 × 3 + 3 × 4 = 81.

The supplied set in `cost.json` attains 81 for these conditions. Its 17 individual forced-reflection tests show no proper crossing at each mark. Testing reflections together rejects this example at every mark.

### Joint tests raise 81 to 83, and to 84 at D

A reflection can be harmless by itself but cross another reflected triangle. The additional tests in `joint.py` are conditional on changes at all the sites in the antecedent. Each reproves its contacts from the marked coordinates. The tolerances for reflections and for the two candidate positions of a missing child are the same as for chain 38.

* If 948 and 949 both move, then 1539 must move. Otherwise both sites reflect in their three fixed neighbors. Edge (583,948) pierces triangle (358,949,1539) at every mark.
* If 988 moves, then one of 969, 970 and 1603 must move. Otherwise 988 reflects and the two unit options at 1573 both fail. Edge (373,988) pierces (366,970,1573) in one case. Edge (227,371) pierces (366,969,1573) in the other.
* At D, if 817 and 828 both move, then one of 1327 and 1344 must move. Otherwise the reflected edge (502,817) pierces (312,509,828).

The stronger certificate selects 163 ordinary conditions using the same geometric tests as above. Add the first two joint conditions at all marks and the third at D. The exact recursion now handles a set of antecedents. When charging v, remove it from every remaining antecedent. An empty antecedent makes the row unconditional. If a row has v on the right, discard it as satisfied. This accounts for every possible choice of the changed labels, including extra changes outside a witness.

| Marks | Component minima with multiplicities | Sum |
|---|---|---:|
| A, B, C and D | 26 × 1 + 18 × 2 + 1 × 3 + 3 × 4 + 1 × 6 | 83 |
| D with its additional contact | 25 × 1 + 17 × 2 + 1 × 3 + 4 × 4 + 1 × 6 | 84 |

The two lists in `joint.json` attain these counts for the corresponding systems of 165 and 166 conditions. The explorer highlights the 84-site list on the original sheet. Of those 84 sites, 14 have three fixed neighbors each. We can simultaneously put all 14 at their reflected positions while omitting the other 70. The retained triangles have separation above 0.0001 at all marks, checked with the same projection test and rounding allowance as the static extra fans. This is a partial repair. The subsequent exclusion rules out a joint fit of the remaining 70 released sites and the 204 original holes while the five rings stay fixed.

### Attaining the angular bounds

The construction adds two private children and three faces per fan. The four marked coordinates and predecessor lists in `qadd.json` extend the verified order of §15. The replay checks every earlier neighbor, the induced triangles and the completed stars. At the marks, squared length errors are below 10⁻⁷⁶, the absolute three-row determinants exceed 0.02 and squared Frobenius norms are below four. Dependency depth stays at most 11. The contraction of §13 therefore bounds marked errors by 10⁻³⁹. The seven original pins remain fixed. Eleven new sites agree at the marks and 23 differ between every pair of marks, for a total of 688 changing sites.

Use the same cubics, gauges and degree-31 predictors as §§13 and 15. The old equations and their order are unchanged. The replay verifies speed below 0.70, correction below 0.00002 and adaptive separating projections for every pair of disjoint subfaces over all nine paths. The verifier uses integer arithmetic for these bounds. It does not infer continuity from the animation samples.

For each separate 18th pair in `last.json`, the same marked checks add two further steps, so the error is at most 10⁻³³. The static separation replay allows 2 × 10⁻¹⁵ per point after rounding. It includes the other 17 fans. These four extra fits have no claimed connecting motion.
