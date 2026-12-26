# Six blocked fans and a new moving rim

Seven around in three dimensions · Research note for independent review · 26 December 2026

[Compare the fits](https://proofs.mino.mobi/seven/explore/#regrown) · [Paper 22, §15](https://proofs.mino.mobi/seven/papers/p22/paper#s15) · [Earlier rim](../closure/)

**Current best in this motion family.** A second refit closes R286 beside R287 while keeping all 324 previously complete stars. The nine paths now carry **325 complete stars, 946 rim sites and 2,118 faces**. R328 and R329 still preclude completion with these five rings fixed. See the final section for the interaction between two separated regions of the sheet.

The reference is the **refitted** five-ring disk on 617 sites in §15. A fan completes the seven triangles at one vertex of ring five. Here all lengths are in units of one edge. The combinatorics, embeddedness convention and nine analytic motions are those of Paper 22.

**Exclusion.** At every instant of each of those nine motions, the reference has no embedded extension through ring six in three dimensions. This holds even if all 1,008 sixth-ring sites can be placed afresh. Six individual fans already fail. The 83 and 84 counts in the earlier note solve necessary covering problems. No choice of positions confined to the sixth ring can finish this disk.

**Construction.** Keep the first four rings on their original trajectories and allow 38 positions on ring five to be refitted. There are nine analytic motions through a common new quartet of marked placements with all six previously excluded fans present. The seven original pins remain fixed. Separation of disjoint subfaces stays above 0.002 throughout. We make no claim that a collision-free motion connects the old fit to the new one.

| Continuous fit | Shared children | Private children | Complete stars on ring five | Vertices | Faces |
|---|---:|---:|---:|---:|---:|
| §15 | 385 | 419 | 272 | 1,421 | 1,923 |
| Earlier extension | 385 | 453 | 289 | 1,455 | 1,974 |
| Six fans reopened | 385 | 560 | 324 | 1,562 | 2,116 |
| R286 and R287 together | 385 | 561 | 325 | 1,563 | 2,118 |
| Target | 385 | 623 | 385 | 1,625 | 2,240 |

The 324-star construction leaves **63 private sites at 61 stars**. The 59 one-site gaps and two two-site gaps are listed by parent in the viewer data. The penultimate section proves that the 324-star disk also requires a change on ring five or further in. The exclusion applies to one family of inner placements. It gives no obstruction to an unrelated static disk, a different refit or an infinite sheet in general. A complete moving sixth ring would itself still be finite.

## Replay

Run all four commands here using Python 3.11 or newer, with assertions enabled. Only the standard library and the accompanying Paper 22 tree are used. Allow several minutes.

```sh
python3 -S verify_fans.py
python3 -S refit_fans.py
python3 -S frontier.py
python3 -S paired.py
```

The first command recomputes all nine reference predictors and checks every cell of `angles.json.gz`. The second checks the witness `escape.json` and the new nine paths, including the three new exclusions. The third classifies all unfinished fans of the 324-star fit at the marked placements. The fourth replays the joint fit, the crossing and the remaining two continuous exclusions. These use the earlier inner-disk and continuation results of Paper 22 as inputs. The searches that found the witnesses are outside the trusted computation. The verifiers compare the viewer files when present. Use `--write` on the second command to regenerate `explore/regrown.json` in a checkout and on the third for `explore/frontier.json`. The same flag on the fourth command regenerates `explore/paired.json`. The rows of `explore/limits.json` are the printed triples of parent, millionths and sorted support.

## How much has to move?

For each row, compare any proposed embedded completion with the reference at the chosen path and time, in any common rigid registration. Some site in the full support of that row must move by **strictly more** than its radius. Other sites may move arbitrarily. The verifier prints the full supports. If rings zero through four stay in place, the site must come from the last column.

| Parent | Radius | Full support size | Ring-five part |
|---|---:|---:|---|
| 352 | 0.00425 | 19 | 352, 573, 574 |
| 327 | 0.00325 | 20 | 327, 328, 533, 534 |
| 276 | 0.00075 | 21 | 276, 343, 450, 451, 560 |
| 346 | 0.00020 | 27 | 346, 564, 565 |
| 287 | 0.00015 | 18 | 286, 287, 316, 466, 467, 468, 469, 470, 515 |
| 303 | 0.00010 | 30 | 296, 297, 303, 304, 313, 484, 493, 494, 495, 496, 511, 512 |

The first two **full** supports are disjoint. Even allowing all inner sites to move, two distinct changes are necessary. The six ring-five parts are pairwise disjoint. With the first four rings retained, at least six different sites must move. These radii are certified lower bounds on necessary movement, with no optimality claim.

## Proof of the exclusion

### All angles and both roots

For each listed parent i the verifier reconstructs its neighbors from the canonical disk. Write l and r for its boundary neighbors and u and v for the old third vertices on the two boundary edges. A completion needs shared children a on (i,l) and b on (i,r), and a private child j at unit distance from i, a and b. The six old and new triangles used here are checked against the disk.

Use the same letters for positions. Put m = (i+l)/2. All choices of a are

    m + α(u−m) + β ((l−i) × (u−m)),     α² + β² = 1.

Indeed the two radius vectors are orthogonal with length √3/2. The same formula gives b. The first quarter circle has homogeneous quadratic Bézier controls (1,1,0), (1,1,1), (2,0,2) in weight, cosine numerator, sine numerator order. This gives (1−t²,2t)/(1+t²) for 0 ≤ t ≤ 1. Rotate to cover the other quarters. All weights are positive. Subdivision at the midpoint retains this property, so every arc point is a convex combination of its three ordinary controls.

Set P = a−i, Q = b−i, H = 1+P·Q. A unit X = j−i must have X·P = X·Q = 1/2. Cauchy gives 2H ≥ 1. At H = 2 the children coincide. For 1/2 ≤ H < 2, resolve X along P+Q and perpendicular to both vectors to get

    K = √((4H−2)/(2−H))
    X = (P+Q ± K(P×Q))/(2H).

Both roots are checked, including their meeting at H = 1/2. Each time interval starts with all 16 pairs of quarter circles. Tree tags 0 and 1 halve the first or second arc, with both subtrees required. The leaves give the following exhaustive alternatives.

| Tag | Reason | Cells |
|---|---|---:|
| 2 | A forbidden contact already occurs without j | 62,384 |
| 3 | Even the upper bound for 2H is below 1 | 514 |
| 4 | A forbidden contact is proved for each root | 74,593 |

These 137,491 cells are covers of continuous domains. No angle grid is used for the conclusion.

### Enclosing the private child

H is affine separately in P and Q. Bound it by the extreme enclosures at the nine control pairs. For a root test every control denominator has positive lower bound, and the upper bound on H is strictly below 2. Bound the increasing K by outward-rounded endpoints, clipping the lower argument to 1/2. At fixed K the numerator and denominator of X are separately affine in P and Q. Thus the ratio for an actual pair is a convex combination of the nine control ratios with weights proportional to the original product weights times the respective positive denominators. Each control ratio is affine in K. A single ball enclosing the resulting 18 endpoints suffices for each sign. This step does not assume that control points are on the unit sphere.

Here are the radius bounds used in `fans.py`, in real units before rounding.

* For one circle control put E = rᵢ+rₗ, with r denoting position radii. Its radius is at most |1−α|E/2 + |α|rᵤ + |β| (|u−m|E + rᵤ + E/2), where the norm uses the centers. Expand the difference of the two cross products using the actual unit edge for the term multiplying the radius error.
* For control centers P,Q with errors e,f both dot and cross products have error at most d = e|Q| + f|P| + ef. For the center ratio w at an endpoint K, subtract the fractions using the actual denominator. The error is at most ((e+f+Kd)/2 + |w|d)/(H−d). Enclose the 18 resulting balls and add the center and radius for i.
* The integer scale is 10²⁴. Integer square roots rounded up by one bound lengths. Flooring three coordinates costs less than two grid units in Euclidean norm. The extra three units in the radius calculations cover this and the scalar floor. The ratio estimate also allows two units inside the bound for |w|.

### Proving contact

A witness gives five distinct labels, a canonical edge followed by a canonical triangle. The five alternating minors obtained by omitting successive columns (1,p) give an affine dependence. Reverse the signs of its final three coefficients. If they now have one weak sign and some are nonzero, the edge meets the closed face. Indeed the two sides give nonnegative combinations of equal positive mass. Dividing by that mass gives the same point in both simplices.

For a signed four-point determinant, expand in the four position errors by multilinearity. Each one-error term costs the radius times twice the opposite triangle area. Each two-error term costs the radius product times the opposite edge length. Bound each three-error term by its radius product. The four-error term vanishes. Strict signs must survive the sum of these bounds at every required control combination. Separate affinity then gives the signs at actual arc points.

Two refinements from the [earlier proof](../closure/) handle boundary cases. A control exactly equal to u contributes zero to a determinant containing both a and u, and similarly for b and v. Every admissible arc point has positive weight on a noncoincident control, since actual coincidence already violates injectivity. The second refinement pairs two witnesses with four strict minors each. After sorting the exceptional minor's labels and correcting permutation parity, its required signs must be opposite for exactly the same determinant. Either sign implies contact, and zero works for both.

### Time coverage

The reference replay verifies the degree-31 Chebyshev predictors and allows 0.00002 for the §15 correction. Summing absolute coefficients per component and taking the vector norm bounds a polynomial uniformly. For the first four rows the center at each vertex is the first predictor's constant coefficient. Bound the difference from that center across all nine predictors. For the last two rows, cover [−1,1] with 16 and 499 intervals respectively. The replay checks consecutive rational endpoints exactly. For the interval [(k−1)/m,(k+1)/m], evaluate the first predictor at k/m. Add a speed bound divided by m, the maximum uniform difference from the first predictor, the correction allowance, and two grid units for rounding. The speed bound uses |T′ₙ| ≤ n².

Finally enlarge every position ball by the row's stated radius. Only the old labels actually read by the fan and its witnesses enter its support. The old faces must be unit triangles, but no motion equations are imposed on the competing placement. This proves the pointwise displacement claims.

## Construction and verification

The search freed neighboring fifth-ring sites in small groups and tried both branches at each three-center step. Two-center steps sampled a common angular choice at the four marks. The six local solutions were combined, then the group around 327 was widened to restore the missing shared children. After compatible parts of the old rim were reused, the search repeatedly released one or both shared children of an unfinished fan, replacing affected private children of previously completed neighbors in the same step. This last operation increased the complete-star count from 283 to 324.

The final witness stands alone. In the triangular order of §15 retain the calculation for the original 617 vertices. Keep the old copies of the 38 released sites only as auxiliary variables so that unaffected positions continue to follow exactly the original paths. Append 38 replacements and 945 sixth-ring sites in the recorded dependency order. The verifier checks the full set of already present neighbors at each step. Only the replacement copies enter the final induced faces. Every induced edge belongs to a face. At least 37 of the 38 released sites change from the reference at every mark. The count 38 is the size of the refit, with no movement claim for the last site.

Use the cubic gauges and contraction of Paper 22 §§13 and 15. At all four marks the squared bar residuals are below 10⁻⁷⁶, the absolute three-row determinants exceed 0.02 and squared Frobenius norms are below four. Dependency depth is at most 11, giving marked corrections below 10⁻³⁹. Equal marked data with agreeing predecessors give the same corrected position by uniqueness. For all other appended positions the marked centers are pairwise more than 10⁻⁵ apart. In the displayed complex 745 positions differ between each pair of marks and 817 agree.

For all nine paths the integer replay checks predictor speed below 0.70, correction below 0.00002 and the common marked neighborhoods. The adaptive separating projections of §15 check the actual induced triangles only. There are 63,006 interval tests, with maximum dyadic denominator 256. This certifies clearance above 0.002 between disjoint subfaces also between the marks. The rendered samples play no role in the proof.

## Where the 324-star rim stops

**Again allow all sixth-ring positions to change.** The same continuous test on the rebuilt five rings excludes at least three parents. Thus this new five-ring fit cannot be kept either. The second replay applies the identical ball and angle verifier to the new predictors, with the physical index map applied first. The trees are in `rebuilt.json.gz`. Each row requires a displacement exceeding the given radius somewhere in its support. If the first four rings stay in place, only the listed sites can supply that displacement.

| Parent | Radius | Time intervals | Ring-five part |
|---|---:|---:|---|
| 286 | 0.00150 | 8 | 284, 285, 286, 288, 289, 465, 467, 468, 471 |
| 328 | 0.00150 | 16 | 285, 327, 328, 329, 532, 533, 535, 536, 537 |
| 329 | 0.00005 | 103 | 327, 328, 329, 330, 532, 533, 535, 536, 537, 538 |

The parts for 286 and 329 are disjoint. Holding the first four rings forces at least two fresh fifth-ring changes. An immediate search target is a joint refit around 286–287 and another around 327–329, with the formerly blocked parents required to stay complete.

**Keep all 1,562 sites at their new marked placements.** The exact number of additional complete stars possible at A, B and C is zero. At D it is one, at R330 only. Thus 324 is optimal for a common set of complete stars under this constraint, and 325 is attained separately at D. This statement concerns completed stars, allowing for the possibility of adding isolated parts of a fan.

For each one-site gap the two neighbors on ring six are known. Use the same two-root formula, now with a single ball per neighbor. Rounding the marked coordinates to the 10²⁴ grid and including their correction costs less than two grid units. At every mark 12 gaps fail the length test. For 47 more at A, B and C, or 46 at D, the verifier exhibits a crossing on each branch and checks all five strict signs with ball errors included. At D the remaining branch at R330 puts R1421 within 10⁻¹⁸ of the recorded grid point. Rounding to the separation test's 10¹⁵ grid therefore still costs less than two units per point. Direct separation of the enlarged complex exceeds 0.0004. The site is omitted from all connecting motions.

At R404 and R537 two private children are missing. Each runs on a circle about its fixed edge. The earlier [two-circle test](../closure/README.md) applied to `pairs.json` excludes every angle pair at all four marks by length or crossing. Its fixed input error requirement is met by the marked correction estimate above.

Taking the sixth-ring labels read by each exclusion gives necessary sets of positions to change when holding the new five rings. For each mark, the minimum number of labels meeting all these particular sets is 47. To check it, take any unhit set, branch on which of its labels to select, and delete all sets containing that label. Every cover occurs in one of those branches. The stronger three exclusions above already rule out every repair confined to ring six, so the cover count serves only to describe this restricted test.

## Closing 286 while keeping 287

The obstruction at 286 can be escaped. The joint fit gives all nine motions, with the same seven pins, the same four inner rings, every previously present label and one new private vertex, **R1235**. The label set therefore retains all 324 complete stars and finishes R286 as well. It leaves 62 private sites missing at 60 stars. This differs from the 325-star static example at D, which fills R330 on the earlier fit.

The key interaction is visible in [Old edge and New edge](https://proofs.mino.mobi/seven/explore/#regrown). If R1409 alone is restored to its previous position, the edge R534–R1409 passes through the interior of the new triangle R105–R286–R468 **at every instant on every path**. The sheet folds so that a change around 286 requires attention at 534. This claim concerns the specified replacement geometry. A different design could avoid that contact.

The new order in `pair286.json` releases eight fifth-ring labels, 286–289 and 468–471, and twenty earlier sixth-ring positions. It also installs R1235. As before, old copies are retained only as auxiliary variables. The proof checks the new order against all previously present physical neighbors, and checks the full induced edge and triangle sets. Depth stays at 11 with the same residual and inverse bounds. Of the 1,563 physical vertices, 746 change between every pair of marks. The nine-path test gives separation above 0.002 in 62,919 adaptive tests, with maximum dyadic denominator 256.

To check the crossing independently of the rendering, take R534, the retained auxiliary copy of R1409, and the three new face vertices in the indicated order. Enclose each of the five positions using the same speed and correction bounds on 512 equal subintervals per path. All five signed minors have the same strict sign throughout. This proves interior contact. The actual new R1409 passes the separation test.

Finally the same two covers from `rebuilt.json.gz` for R328 and R329 still pass on the newest five rings with radii 0.00150 and 0.00005. The R286 exclusion from the previous fit no longer applies. A joint refit around 327–329 remains open.
