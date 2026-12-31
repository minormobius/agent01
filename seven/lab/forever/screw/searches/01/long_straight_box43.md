# Forty-three coordinate boxes forbid a pair of complete stars

31 December 2026 · Computer-assisted proof draft for independent audit

[Coordinates](long_straight_box43.json) · [Integer checker](long_straight_box43.py) · [Three pair exclusions](long_straight_pair6.md)

Consider the labeled fifth disk of the {3,7} tiling, with the labels from the [reference links](long_straight_disk5.json). Each entry in the coordinate file gives an old vertex and three closed intervals in units of 10⁻¹⁰. Allow a common Euclidean isometry before testing containment.

**No injective facewise affine exact unit realization containing both full stars at 235 and 236 can put those 43 labels in the indicated boxes.** Every other label may move. The statement applies to any occurrence of this labeled subcomplex in a larger placement. There is no claim that every placement must contain such an occurrence.

The [common fifth disk](long_straight_all147.md) fits inside these boxes with at least **1/200,000** to spare in every coordinate, uniformly for 0 < k ≤ 10⁻⁶. In particular, after any rigid alignment, completing both stars requires at least one of these 43 vertices to move by more than 0.000005 in Euclidean distance. The constant is a certified lower bound. Optimality is unknown.

## Check

The first part of the verifier uses only the combinatorics, the interval file and the contact witnesses. All unlisted coordinates are left unset. For every possible unit geometry inside the boxes the [circle and two-root tests](long_straight_pair6.md#why-every-angle-is-accounted-for) force the bridge on 235–588 onto chart (−,−) from 0.291 to 0.422 and the bridge on 236–589 onto chart (+,−) from 0.755 to 0.890. At 235 there are 16 collision rectangles and four empty rectangles. At 236 the two stages take 451 and 563 collision rectangles and 9 and 3 empty ones. The enlarged product takes 101 boxes to certify contact between disjoint bridge triangles.

The second part reconstructs the family and checks the claimed margin by integer comparisons. Run `python3 -BS long_straight_box43.py` here. To verify the forbidden configuration independently of that reconstruction run `python3 -BS -c 'from long_straight_box43 import forbidden; forbidden()'`.
