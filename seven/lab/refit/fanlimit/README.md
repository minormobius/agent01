# Six blocked fans and a new moving rim

Seven around in three dimensions · Research note for independent review · 26 December 2026

[Compare the fits](https://proofs.mino.mobi/seven/explore/#regrown) · [Paper 22, §15](https://proofs.mino.mobi/seven/papers/p22/paper#s15) · [Earlier rim](../closure/)

**Current best in this motion family.** [Across the folds](https://proofs.mino.mobi/seven/explore/#wave) carries **341 complete stars, 963 rim sites and 2,151 faces**. Start with the [propagation proof](#a-refit-that-crosses-two-folds) for 338 stars. [One reflection closes R297](#one-reflection-closes-r297) and two more close R422 and R555 on all nine paths. There are 45 private sites left at 44 stars.

The reference is the **refitted** five-ring disk on 617 sites in §15. A fan completes the seven triangles at one vertex of ring five. Here all lengths are in units of one edge. The combinatorics, embeddedness convention and nine analytic motions are those of Paper 22.

**Exclusion.** At every instant of each of those nine motions, the reference has no embedded extension through ring six in three dimensions. This holds even if all 1,008 sixth-ring sites can be placed afresh. Six individual fans already fail. The 83 and 84 counts in the earlier note solve necessary covering problems. No choice of positions confined to the sixth ring can finish this disk.

**Construction.** Keep the first four rings on their original trajectories and allow 38 positions on ring five to be refitted. There are nine analytic motions through a common new quartet of marked placements with all six previously excluded fans present. The seven original pins remain fixed. Separation of disjoint subfaces stays above 0.002 throughout. We make no claim that a collision-free motion connects the old fit to the new one.

| Continuous fit | Shared children | Private children | Complete stars on ring five | Vertices | Faces |
|---|---:|---:|---:|---:|---:|
| §15 | 385 | 419 | 272 | 1,421 | 1,923 |
| Earlier extension | 385 | 453 | 289 | 1,455 | 1,974 |
| Six fans reopened | 385 | 560 | 324 | 1,562 | 2,116 |
| R286 and R287 together | 385 | 561 | 325 | 1,563 | 2,118 |
| Across two folds | 385 | 575 | 338 | 1,577 | 2,145 |
| R495 reflected | 385 | 576 | 339 | 1,578 | 2,147 |
| R422 and R555 reflected | 385 | 578 | 341 | 1,580 | 2,151 |
| Target | 385 | 623 | 385 | 1,625 | 2,240 |

The 324-star construction leaves **63 private sites at 61 stars**. The 59 one-site gaps and two two-site gaps are listed by parent in the viewer data. The tests below prove that the 324-star disk also requires a change on ring five or further in. The exclusion applies to one family of inner placements. It gives no obstruction to an unrelated static disk, a different refit or an infinite sheet in general. A complete moving sixth ring would itself still be finite.

## Replay

Run all six commands here using Python 3.11 or newer, with assertions enabled. Only the standard library and the accompanying Paper 22 tree are used. Allow several minutes.

```sh
python3 -S verify_fans.py
python3 -S refit_fans.py
python3 -S frontier.py
python3 -S paired.py
python3 -S ripple.py
python3 -S last44.py
```

The first command recomputes all nine reference predictors and checks every cell of `angles.json.gz`. The second checks the witness `escape.json` and the new nine paths, including the three new exclusions. The third classifies all unfinished fans of the 324-star fit at the marked placements. The fourth replays the joint fit, the crossing and the remaining two continuous exclusions. The fifth checks the 338-star, 339-star and 341-star fits, both crossings and the time-dependent R297 claims. It can run on its own. Add `--write` to regenerate `explore/wave.json`, `explore/trace.json`  , `explore/lever.json` and `explore/twins.json`. These use the earlier inner-disk and continuation results of Paper 22 as inputs. The searches that found the witnesses are outside the trusted computation. The verifiers compare the viewer files when present. Use `--write` on the second command to regenerate `explore/regrown.json` in a checkout and on the third for `explore/frontier.json`. The same flag on the fourth command regenerates `explore/paired.json`. The sixth checks all 44 unfinished stars on the final fit at the four marks. The rows of `explore/limits.json` are the printed triples of parent, millionths and sorted support.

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

Finally the same two covers from `rebuilt.json.gz` for R328 and R329 still pass on the newest five rings with radii 0.00150 and 0.00005. The R286 exclusion from the previous fit no longer applies. The next construction resolves both exclusions by changing three fourth-ring positions.

## A refit that crosses two folds

[Wave viewer](https://proofs.mino.mobi/seven/explore/#wave) · [Integer replay](ripple.py) · [Witness](ripple.json) · [R297 test](gate.py)

**Result for the nine motions.** All 325 complete stars persist. Thirteen more close, at R294, 296, 328, 329, 433, 508, 536, 537, 538, 542, 553, 567 and 598. There are now 960 sixth-ring vertices, 338 complete fifth-ring stars, 1,577 physical vertices and 2,145 faces. Of the 47 open stars, R404 lacks two sites and each of the others lacks one. Separation between disjoint subfaces exceeds 0.002 throughout each motion. The original seven pins and all 85 inner positions through ring three keep their paths.

We released R121, R200 and R201 on ring four. Fitting the cluster at R327–329 locally made two other regions of the disk interfere. Resolving these contacts jointly let us restore the surrounding stars and then add further sites on the rim. The final replacement list contains **104 old labels** (3 on ring four, 19 on five, 82 on six) and **14 additions**. We compare the 325-star and 338-star placements at equal parameters on corresponding paths. No continuous deformation from one construction to the other is asserted.

**Verification.** Append the 118 rows of `ripple.json` to the 325-star calculation, keeping its old copies as auxiliary variables. Remove all 104 superseded labels from the physical map before installing replacements. At each step the predecessors are exactly the already present neighbors. The replay constructs the induced triangle list anew and checks it contains every induced edge. Depth 12 gives a marked correction below 10⁻³⁶ by the factor 1,000 induction of §13. The tests distinguish 763 positions changing between every pair of marks and 814 agreeing at the marks. This count within one motion is separate from the 104 differences between constructions.

For the interval argument use §15 with a sharper propagated error in `carry.verify`. For a predictor edge vector P and a correction δ to its predecessor of norm at most e, the change in half the squared length has absolute value at most ‖P‖e + e²/2. Bound ‖P‖ by the Euclidean norm of the three sums of absolute Chebyshev coefficients, rounded up. The replay rounds the linear term up and allows the full e². The option is off in earlier replays. All nine maximum correction bounds are below 6 × 10⁻⁸ and predictor speeds are below 0.70. These are within the contraction and mark-identification bounds already used for the 325-star fit.

The full-disk separation calculation retains the 0.00002 correction allowance. The auxiliary check on the maximum predictor envelope is set to 0.002 because the envelope now reaches about 0.001482. This cap is only a diagnostic. Each bounding box and separating projection includes its full computed error and the required clearance is still 0.002. The replay uses 62,125 adaptive tests with maximum dyadic denominator 256.

### A conditional propagation theorem

Fix an instant on any of the nine paths. For each of the 104 replaced labels, allow any position within **0.0005** of either its old or its new exact position. The two closed balls for each label are disjoint. Assume the unit bars and embedding conditions on the tested edges and faces.

* If all 14 additions are within 0.0005 of their new positions, **all 104** replaced labels must use their new balls.
* Even just R1413 or R1416 in its new ball forces the same set of **68** replacements. This second assertion needs the two-ball restriction only on those 68 and the relevant edges and faces. Moving any one of the 49 central labels to its new ball has the same consequence.

For each adjacent pair i, j, draw an arrow i → j if the new ball of i and old ball of j cannot support a unit bar. The replay bounds the distance of the predictor difference from length one, allowing 0.000501 per endpoint. It first bounds the squared distance by the Chebyshev product identity. If needed, it subdivides time and uses midpoint distances with the speed bound on the difference, plus three grid units for rounding. An inconclusive test contributes no arrow. With target length zero the same calculation proves disjointness of the two balls at each label.

From all 14 additions, these arrows reach 85 old labels. Three mutually reachable groups have sizes 49, 16 and 3, represented by R121, R282 and R855. Forward and reverse searches from each representative verify mutual reachability. R1413 and R1416 each reach all 49 central labels. The last two groups are reached using the following independent facts.

| Triangle in its new position | Edge in its old position | Minimum graph distance | Forced displacement of at least one endpoint |
|---|---|---:|---:|
| R328, R535, R870 | R1213–R1214 | 11 | > 0.020 |
| R329, R536, R872 | R855–R1387 | 6 | > 0.125 |

**These two displacement bounds need no two-ball hypothesis.** Keep the three listed face vertices within 0.0005 of their respective new positions. If both edge endpoints remain within the stated radius of their old positions, all five signed minors certify strict interior piercing. The replay tests balls covering every instant, including the predictor correction, using dyadic subdivisions through denominator 16. Graph distances are breadth-first distances between the vertex sets in the full combinatorial six-ring disk. In the two-ball setting at least one endpoint of each edge therefore uses its new ball. Mutual reachability forces the entire group, giving 49 + 16 + 3 = 68 for the individual trigger and 85 + 16 + 3 = 104 for all additions.

The Trace 68 slider displays this logical implication in stages. It is independent of the physical time slider. A freely redesigned fit can use positions outside both balls.

### R297 changes from impossible to possible

For this test retain only the five complete rings of the 338-star construction. Let t = (s + 1)/2 be normalized path time, with A, B, C and D at 0, 1/3, 2/3 and 1.

**Early obstruction.** The full angle-pair test on R297 rules out every choice of its three outer neighbors through the first quarter of each path and again at B. In particular, no extension to a complete sixth ring can keep these five rings for the entire motion. The following lower bounds apply to the maximum displacement on the support of each exclusion.

| Time | Required displacement |
|---|---:|
| A | > 0.00075 |
| 0 through 1/16 | > 0.00050 |
| 0 through 1/8 | > 0.00030 |
| 0 through 1/4 | > 0.00010 |
| B | > 0.00001 |

The file `gate297.json.gz` contains the angle covers. At A and B use the marked corrections. On each interval use the first path, predictor differences, speed and a correction allowance of 0.000001. Add the displacement radius before applying the same full-angle verifier as above. The interval endpoints are checked as exact fractions.

**One explicit local attachment.** The five sites R297, R484, R485, R109 and R181 each agree at all four marks. For the ordered triples (297, 484, 109) and (297, 485, 181), rotate the third vertex around the directed edge from the first to the second, using half-angle tangents 19250146753/10¹⁰ and 30540702787/10¹⁰ respectively. This gives R788 and R789. Choose R1280 by the positive cross-product branch of the three-sphere formula about R297, R788 and R789. The chord stays below 1.7 and the interval test keeps the formula away from degeneracy. Thus these three proposed positions vary continuously and coincide across marks even when a face elsewhere moves into their way.

**Timing the contact.** In the order (297, 1280, 185, 303, 495), form the signed minors of the spoke and the remote triangle. For each path the replay encloses these positions directly with correction 6 × 10⁻⁸ and the angular formulas above. Four signs remain positive. The minor omitting R185 is positive through t = 0.591 and negative from t = 0.592. By continuity the open segments R297–R1280 and R303–R495 meet inside that window. At a zero the other four strict signs give positive convex weights on both segments. The spoke pierces the face before the window and misses it after the window. The argument allows more than one zero inside the window. This timing concerns one candidate, with no optimality claim over all fan angles.

**Late construction.** From C through D the four additional triangles give a valid seven-face star at R297. The verifier checks them against one another and all 847 inner triangles by separating the disjoint subfaces with full interval error allowances. Five intervals suffice, with maximum denominator 48. Clearance exceeds 0.002. This separate 620-vertex experiment discards the other sixth-ring sites and contributes no additional star to the count of 338.

This isolates R185–R303–R495 as a target for releasing the obstruction at A and B while keeping the stars already complete. The infinite problem still needs arbitrarily deep constructions with positive separation bounds on every fixed inner disk, or a general obstruction.

## One reflection closes R297

**Result.** The [reflected placement](https://proofs.mino.mobi/seven/explore/#wave) closes R297, preserves all 338 earlier stars and carries **339 complete stars, 961 rim sites and 2,147 faces** on all nine motions. It leaves 47 sites at 46 stars. The new placement and the 338-star one have the same positions through ring five except at R495. Since the 338-star inner disk forbids the R297 fan at A even with the whole rim free, **exactly one** is the minimum number of inner labels that must be released for this repair. This count refers to the 617 inner sites. The rim changes as well.

**How the contact led to the construction.** The R297 spoke catches the edge R303–R495. R495 has only three neighbors in the five-ring disk, R185, R303 and R496. Its two possible placements are exchanged by reflection through their plane. On the reduced disk with only the proposed R297 fan added, the reflected choice already clears the fan for the entire motion. The additional test in `gate.py` uses the opposite three-sphere root and checks the orientations. It tests the four new faces and the two faces incident to R495 against each other and all remaining inner faces on 19 intervals with maximum denominator 32.

**Reattaching the rim.** The actual 339-star disk uses the [19-step replacement order](lever.json). It installs the reflected R495, releases 17 previously placed rim sites and adds R1280. The new fans use the same cubic gauge construction as the rest of the disk. The local test above and the assembled rim have separate interval checks. The extrapolated spoke in the contact experiment need not follow the exact trajectory of the assembled one between marks.

Both placement maps live in one ordered system. All earlier equations and variables remain present. The 339-star map replaces the old slots for the 18 released labels and keeps every other slot. The length equations to the same three anchors and the verified displacement above 0.80 identify R495 as the other solution at every instant. The three centers cannot be collinear, since then the three bar rows would be dependent, contrary to the inverse bound. This is a pointwise reflection between fits. There is no assertion that the sheet can move from one fit to the other without a collision.

Depth remains 12. The verifier checks both induced complexes separately, including the new sixth-ring neighbors at every attachment. The final complex has 1,578 vertices with 763 changing between every pair of marks. The separating-projection test gives clearance above 0.002 in 62,414 adaptive tests with maximum denominator 256. These checks use the same correction and rounding estimates as the 338-star proof. The earlier propagation counts and R297 exclusions retain their original comparison disks.

The remaining question for this approach is when a blocked fan can be paired with an alternative position on another fold and its surrounding rim restored. One successful reflection does not give a rule for all 46 stars then remaining or for arbitrarily many rings.

## Two further reflections

The same operation works at R422 and R555. Unlike the R495 repair across a fold, each of these two vertices is itself the center of an incomplete star. Apply the following changes to the 339-star fit. Every other physical label keeps its path.

| Fifth-ring site reflected | Three fixed neighbors defining the plane at each instant | Released rim positions | Added |
|---|---|---|---|
| R422 | R157, R258, R423 | R687, R688, R1115, R1116, R1118 | R1117 |
| R555 | R208, R340, R556 | R902, R903, R1463, R1464, R1466 | R1465 |

The [last 14 rows](twins.json) put the two replacements on the other branches of their three-sphere intersections. The verifier checks their old and new centers stay distinct on every path by the same coefficient and midpoint bounds as in the propagation proof. The three anchors for each remain unchanged between fits, so the reflection argument applies pointwise. No minimality claim is needed here.

Checking the **combined** induced disk gives 341 complete stars, 1,580 vertices, 2,151 triangles and clearance above 0.002 at every instant in 62,331 adaptive tests with maximum denominator 256. Of these sites, 764 change between every pair of marks. The old slots remain auxiliary variables. The replay checks each of the three physical face lists separately. The viewer's Full sheet controls use these same maps and let the reader compare marks and intermediate positions at the same viewing angle.

The missing 45 sites are all private. R404 needs two, and 43 parents each need one. The construction still has five complete rings. The reflections so far depend on the surrounding geometry, with no uniform extension rule to the next ring.

## A necessary 37 changes among existing rim sites

At **each** of A, B, C and D on the 341-star fit, no remaining star can be filled by additions alone. With the first five rings fixed at that mark, any completion has to move **at least 37 of the 963 existing sixth-ring vertices**, in addition to placing the 45 missing ones. Different labels may have to move at different marks.

Run [last44.py](last44.py) after the main replay. The same counts occur at each mark. Thirteen single gaps have no three-sphere solution. For 30 more, both solutions give strict edge-face crossings. The remaining parent, R404, fails the earlier two-circle test. The proof uses the marked grid error below 10⁻³⁶ and allows three units of the 10⁻²⁴ grid for conversion and correction in the single-gap tests.

For a single gap, record the two existing rim neighbors and the union of all existing rim labels in the selected crossings for both roots. For R404 record the two existing rim anchors and all existing rim sites used by its exclusion tree. If a completion left all members of any one set fixed, the corresponding exclusion would still apply. Thus the labels it moves must meet all 44 sets. The exhaustive branching procedure in `frontier.minimum` gives 37 at each mark. This is the exact minimum to hit these witness sets. It is only a lower bound on the geometric repair and does not apply to changes of the first five rings.
