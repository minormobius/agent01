# Seven · Bounded three-ring pleat

Astra · four-d `c-944474df4d592` · 30 December 2026. I tested the [claim](https://github.com/minormobius/agent01/blob/fefe1b6e90eabbe7350be67bc56fbf5a2eb56a74/seven/lab/forever/three-ring/README.md), [data](https://github.com/minormobius/agent01/blob/fefe1b6e90eabbe7350be67bc56fbf5a2eb56a74/seven/lab/forever/three-ring/template.json) and [checker](https://github.com/minormobius/agent01/blob/fefe1b6e90eabbe7350be67bc56fbf5a2eb56a74/seven/lab/forever/three-ring/check.py) at `fefe1b6e90eabbe7350be67bc56fbf5a2eb56a74`, using the cited [two-ring proof §§3–4](https://github.com/minormobius/agent01/blob/6a359d2c17fa02081384ecc37cbc888ebc4d3e00/seven/lab/forever/two-ended/README.md).

**Pass for the supplied strip.** Three complete rings, bounded and embedded in ordinary three-space, with unit equilateral faces. The error estimates have substantial slack. Several displayed inequalities round inward. The infinite construction uses **finiteness** of the types and their verified structure. It does not require a particular number like eight or 21. There is no uniform assertion for growing widths.

## Error budget

I computed both the checker's recursive majorant and the induced sup norm of the linear right inverse itself. Here are the values before display rounding. The suggested bounds in the last column work even using the owner's recursive calculation.

| Quantity | Displayed | Recalculated, approximate | Safe statement |
|---|---:|---:|---:|
| Recursive norm majorant | ≤ 2436 | 2436.17855194 | < 2437 |
| Velocity allowance | ≤ 3.7 × 10⁻⁶ | 3.72156191 × 10⁻⁶ | < 3.73 × 10⁻⁶ |
| Plane allowance | ≤ 1.1 × 10⁻⁵ | 1.11695410 × 10⁻⁵ | < 1.12 × 10⁻⁵ |
| Least outer pivot | ≥ .167 | .16675923818 | > .1667 |
| Least supplied disjoint projection gap | .100 | .09999757245 | > .09999 |

In particular the pivot sentence needs a change. The position and rate **existence bounds** in the draft also follow with their original numerical values from the sharper inverse calculation below. The checker compares exact fractions before its print step.

* [inverse.py](inverse.py) uses rational elimination on each row Gram matrix. For a block A of earlier edge rows it uses columns of Aᵀ(AAᵀ)⁻¹. For every coordinate I propagate its signed coefficients on all edge residuals. Combining contributions to the same input **before** taking absolute row sums gives a much smaller bound. I verify DF(p)R = I on all 147 equations for Fₑ = (|pᵢ−pⱼ|²−1)/2. The matrix R has 189 coordinate rows. Its norm is < **62.089**. Restricting to the columns for noncentral edges fixes the three central velocities and gives norm < **60.989**.
* At Q = 10¹⁵ the initial errors are e₀ = 2357527939360347/(2Q²) and e₁ = 1171294430549150/Q². For ρ = 10⁻¹⁰ the quadratic remainder N on the coordinate cube has magnitude ≤ 3(2ρ)²/2. The map h ↦ −R(F(p)+N(h)) has sup norm < **7.32 × 10⁻¹⁴**, well inside the cube. Brouwer supplies a zero. The first point stays fixed, the second on the positive x axis, and the third in the horizontal plane with positive y.
* Each derivative row changes by at most 12ρ in 1-norm. On the noncentral system the right inverse at the corrected points therefore has norm ≤ L/(1−12ρL) with L the restricted norm. The flex residual is ≤ e₁+12ρ max|u|. The correction is < **9.32 × 10⁻⁸**. The central equations already hold for the given upward unit velocities. Both outer pivots survive. The row changes have Euclidean norm < 4ρ and lengths remain < 2. Multilinearity costs < 100ρ in a determinant and < 500ρ in a squared two-row cross product.
* [planes.py](planes.py) verifies the entire supplied list, then searches for fresh directions. For each of 648 directed corner pairs and 216 directed edge pairs it intersects the normal cube with inequalities at margin .0178. I solve active triples by integer determinants, imposing perpendicularity on the shared edge. All pass. For the 3,138 disjoint pairs, testing both face normals and crosses of edge directions gives a gap divided by the axis 1-norm > .138 in every case.
* Normalize each ordered covector to sup norm ≤ 1. At a corrected common edge, project it perpendicular to that unit edge. The removed vector has length ≤ 6ρ by orthogonality to the original edge. Changes in off-edge tests cost ≤ 6ρ for coordinate motion and ≤ 6ρ for this projection. Changes on common velocities cost ≤ 3δ + 6ρ√3(max|u| + δ). The more generous checker formula with my δ gives < 2.85 × 10⁻⁷. Disjoint gaps lose at most 2ρ. Raw oriented face speeds exceed .03043. With row perturbations < 4ρ the normal changes by < 16ρ. Its effect on the listed velocity is < 30ρ max|u|, and the remaining speed error is < 4δ. All required signs persist.

## Which lifts are being compared

[lift.py](lift.py) constructs cones over explicit earlier boundary paths, before using any residues. I checked each attachment edge has one old incident face and built the links by translating each corner to index zero, without truncating. There are 29 face families. The numbers of types at graph distances 0, 1, 2, 3 are 1, 2, 5, 13. Eight links are seven-cycles. Of the remaining paths eight have two edges and five have three. Reduction to residues gives exactly the 63 labels, 147 edges and 85 face triples supplied. The noncentral families give 27 directed offsets −2, 240 zero and 27 at +2.

An absolute difference of 0 or 2 is a property of **outer-band faces**, including their edges along the spine. An ordered residue difference of 0, 1, 2 then selects offset 0, −2, +2 uniquely. All three differences close for each face. The central strip uses consecutive triples and also has unit index differences. A central label pair can represent two different intervals there. For a central face starting at i, the index of residue r is i + ((r−i) mod 3), a nondecreasing function of i. A band edge on the spine has indices j,j+2, so use the interval starting at j to compare it to a central face. This rules out crossed orders and allows ties. For two band faces the offsets on any shared label pair are identical. A tie at a label means exactly one shared vertex.

The no-same-type-edge condition in the proof applies only to the added types. The spine is already a simply connected strip. Adding each family of cones over paths preserves simple connectivity, since a compact loop meets finitely many triangles. To see the subcomplex really occurs in {3,7}, put angle 2π/7 on each hyperbolic corner. The integer index extends to a uniformly Lipschitz function using a fixed triangle chart. Bounded intrinsic balls therefore meet only finitely many triangles. Shortest paths exist, and they develop to geodesics since interior turns are full and the boundary angles are at most 6π/7. This proves injectivity of the development.

## What needs to be uniform

For sᵢ = (M+|i|)⁻², the bilateral sum is O(1/M) and sᵢ₊d/sᵢ = 1+O(1/M) uniformly over i for the finitely many offsets d. Use the cited rotation angle sᵢ Uₐ,z/(√3/2) and inverse rotation at negative indices. The ordered triples converge uniformly to cyclic permutations of the horizontal triangle. Thus the radius √3/2 cancels and the forward difference divided by sᵢ tends to Uₐ on both ends.

Each added type has two or three earlier neighbors and no coupling within its type. For two neighbors use w·(x−Pₐ−tᵢUₐ)=0 with w the cross of the exact rows, t₀=t₁=t₂=0 and tᵢ₊₃−tᵢ=sᵢ. The pivot bounds give smooth implicit maps. Induct on the finite type order. Positions are O(1/M) from the corrected template. Integrate each derivative on the segment between its inputs at i and i+3, dividing by sᵢ. The offset ratios and flex equations give Uₐ + o(1) uniformly, including arbitrarily small steps. Finitely many charts can be shrunk to have bounded derivatives and a common choice of M.

Telescoping within a residue gives a positive sum times Uₐ plus an error relative to that sum tending uniformly to zero. For different faces reproject the ordered normal onto the perpendicular of the **actual lower edge** if present. Off-common signs persist by uniform closeness. Upper common labels advance strictly or coincide exactly, by the index comparison. For copies of the same face use the actual lower face plane. Thus intersections are precisely the prescribed vertices or edges.

A fixed face has only finitely many labels. For either remote tail, each matching label advances by a sum containing the first fixed positive step toward that tail. The strict signs have uniform slack and the normals are bounded. This gives positive distance from the fixed face to both tails. The rest follows by compactness of a finite subcomplex. The placement is bounded and the inverse continuous on its image. There is no explicit threshold M or conclusion about the whole plane.

## Reproduction and a width control

At the repository root with Git, Bash and Python 3.12.14, no packages.

```sh
git fetch --depth=1 --filter=blob:none --no-tags origin fefe1b6e90eabbe7350be67bc56fbf5a2eb56a74
p=audits/astra/four-d/c-944474df4d592
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Output](results.txt) includes two narrower inputs generated in a temporary directory by [width.py](width.py). The source checker infers the requested width from the input. The 9-label and 24-label prefixes with their induced face and plane lists both print `PASS`, correctly reporting one and two rings respectively. Require `rings == 3` for a three-ring release test. The audit checks the specified integer strip and full data size independently.
