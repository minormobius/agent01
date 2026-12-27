# Six blocked fans and a new moving rim

Seven around in three dimensions · Research note for independent review · 27 December 2026

[Compare the fits](https://proofs.mino.mobi/seven/explore/#regrown) · [Paper 22, §15](https://proofs.mino.mobi/seven/papers/p22/paper#s15) · [Earlier rim](../closure/)

**[Two neighboring stars cannot close together](NEIGHBORS.md).** The R565-open sheet cannot extend through both R1494 and R921 on any of the nine paths, even if all six new labels are chosen together. The calculation only needs 40 old positions and bounds on two hinges. The same pair fails on the two exchange fits for different reasons. On the R567-open fit, deleting R348 allows R921 to close while retaining 382 fifth-ring stars, the most possible with one deletion. Moving R348 with all the old faces restored and the first four rings fixed requires at least ten changes. [Examine the crossing](https://proofs.mino.mobi/seven/explore/accordion.html#neighbors).

**[Two shrinking double folds](ACCORDION.md).** R534 and R566 can tighten independently toward zero. Two continuations into ring seven work at arbitrarily small scales. The R1494 continuation blocks R921 with its positions fixed. [Try the construction](https://proofs.mino.mobi/seven/explore/accordion.html).

**[Three ways to reach 384](https://proofs.mino.mobi/seven/explore/#frontier).** Claude’s R534, R295 and R535 join R582 and R483. Two more fits close R565 while opening R566 or R567. Each has **384 of 385 stars, 1,007 of 1,008 rim sites and 2,238 faces** with clearance above 0.002 on all nine paths. Every pair of stars can close together. A single fit with all 385 remains open. [Proof and limits](#one-gap-at-r565) · Run `python3 -S last_gap.py`.

**[Six tips on one sheet](https://proofs.mino.mobi/seven/explore/#six-tips).** Claude’s R561 and R562 join the four tips below. **379 of 385 stars, 1,002 of 1,008 rim sites and 2,228 faces** clear 0.002 on all nine paths. [Proof and limits](#six-tips-on-one-sheet) · Run `python3 -S six_tips.py` here.

**[Four tips on one sheet](https://proofs.mino.mobi/seven/explore/#four-tips).** Claude’s R247 and R403 combine with R469 and R566. All 373 earlier stars survive. **377 of 385 stars, 1,000 of 1,008 rim sites and 2,224 triangles** clear 0.002 on all nine paths. [Proof and limits](#four-tips-on-one-sheet) · Run `python3 -S four_tips.py` here.

**[R469 and R566 close together](https://proofs.mino.mobi/seven/explore/#double-pass).** All 373 earlier stars survive. The nine paths now carry **375 of 385 stars, 998 of 1,008 rim sites and 2,220 faces**. Restoring one old rim edge produces two crossings between marked poses. [Proof and limits](#two-crossings-between-a-and-b) · Run `python3 -S double_pass.py` here.

**[R560 and R415 close together](https://proofs.mino.mobi/seven/explore/#return-fold).** All 371 prior stars survive. The nine motions carry **373 of 385 stars, 996 of 1,008 rim sites and 2,216 faces**. One repair stays within four steps. The other reaches seven across a fold. [Proof and limits](#a-local-repair-and-a-jump-across-a-fold) · Run `python3 -S return_fold.py` here.

**[R468 and R450 close in either order](https://proofs.mino.mobi/seven/explore/#two-waves).** Both repairs keep R326 and all earlier stars. Together they reach **371 of 385 stars, 994 of 1,008 rim sites and 2,212 faces** on all nine paths. The new crossings force changes across folds. [Proof and limits](#two-waves-across-the-folds) · Run `python3 -S two_waves.py` here.

**[R326 closes across a fold](https://proofs.mino.mobi/seven/explore/#r326).** All 368 completed stars survive. The nine paths now carry **369 of 385 stars, 992 of 1,008 rim sites and 2,208 faces**. The first five rings keep their earlier motions. With three additional rim anchors, the repair must reach 11 edges away and this one does. [Proof and limits](#r326-closes-on-ring-six) · Run `python3 -S r326.py` here.

**Previous fit.** [Mix 21 patches](https://proofs.mino.mobi/seven/explore/#mix) reaches **368 of 385 stars, 991 of 1,008 rim sites and 2,206 faces**. The [patch count](#twenty-one-patches-and-three-crossings) gives 4,423,680 compatible combinations. On the fullest fit [all 17 gaps stay blocked](#the-last-seventeen-gaps). Across [every compatible choice](#the-same-bound-across-all-4423680-choices), any completion moves at least 17 current sites by more than 0.00001, even with all inner rings free. For the 368-star results run `python3 -S mix.py` here.

**Earlier fit.** [Across the folds](https://proofs.mino.mobi/seven/explore/#wave) carries **341 complete stars, 963 rim sites and 2,151 faces**. Start with the [propagation proof](#a-refit-that-crosses-two-folds) for 338 stars. [One reflection closes R297](#one-reflection-closes-r297) and two more close R422 and R555 on all nine paths. There are 45 private sites left at 44 stars.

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
| First 19 patches | 385 | 600 | 362 | 1,602 | 2,194 |
| Larger refits | 385 | 605 | 367 | 1,607 | 2,204 |
| R541 closed | 385 | 606 | 368 | 1,608 | 2,206 |
| R326 closed | 385 | 607 | 369 | 1,609 | 2,208 |
| R326 plus either R468 or R450 | 385 | 608 | 370 | 1,610 | 2,210 |
| R326 plus both | 385 | 609 | 371 | 1,611 | 2,212 |
| Either R560 or R415 added | 385 | 610 | 372 | 1,612 | 2,214 |
| Both added | 385 | 611 | 373 | 1,613 | 2,216 |
| Either R469 or R566 added | 385 | 612 | 374 | 1,614 | 2,218 |
| R469 and R566 added | 385 | 613 | 375 | 1,615 | 2,220 |
| Any three of the four tips | 385 | 614 | 376 | 1,616 | 2,222 |
| All four tips | 385 | 615 | 377 | 1,617 | 2,224 |
| Any five of the six tips | 385 | 616 | 378 | 1,618 | 2,226 |
| All six tips | 385 | 617 | 379 | 1,619 | 2,228 |
| Target | 385 | 623 | 385 | 1,625 | 2,240 |

The 324-star construction leaves **63 private sites at 61 stars**. The 59 one-site gaps and two two-site gaps are listed by parent in the viewer data. The tests below prove that the 324-star disk also requires a change on ring five or further in. The exclusion applies to one family of inner placements. It gives no obstruction to an unrelated static disk, a different refit or an infinite sheet in general. A complete moving sixth ring would itself still be finite.

## Replay

Run all thirteen commands here using Python 3.11 or newer, with assertions enabled. Only the standard library and the accompanying Paper 22 tree are used. Allow several minutes.

```sh
python3 -S verify_fans.py
python3 -S refit_fans.py
python3 -S frontier.py
python3 -S paired.py
python3 -S ripple.py
python3 -S last44.py
python3 -S mix.py
python3 -S r326.py
python3 -S two_waves.py
python3 -S return_fold.py
python3 -S double_pass.py
python3 -S four_tips.py
python3 -S six_tips.py
```

The first command recomputes all nine reference predictors and checks every cell of `angles.json.gz`. The second checks the witness `escape.json` and the new nine paths, including the three new exclusions. The third classifies all unfinished fans of the 324-star fit at the marked placements. The fourth replays the joint fit, the crossing and the remaining two continuous exclusions. The fifth checks the 338-star, 339-star and 341-star fits, both crossings and the time-dependent R297 claims. It can run on its own. Add `--write` to regenerate `explore/wave.json`, `explore/trace.json`  , `explore/lever.json` and `explore/twins.json`. These use the earlier inner-disk and continuation results of Paper 22 as inputs. The searches that found the witnesses are outside the trusted computation. The verifiers compare the viewer files when present. Use `--write` on the second command to regenerate `explore/regrown.json` in a checkout and on the third for `explore/frontier.json`. The same flag on the fourth command regenerates `explore/paired.json`. The sixth checks all 44 unfinished stars on the 341-star fit at the four marks. The seventh checks the patch catalogue, the 368-star fit and the 17-displacement bound. It runs independently of the other commands and uses up to three workers. Add `--write` to it to regenerate `explore/mix.json` and `explore/catalogue.json`. The rows of `explore/limits.json` are the printed triples of parent, millionths and sorted support.

The eighth command replays the catalogue and the new 369-star result independently with up to three workers. It checks the continuous motions, the repair radius at A and B and the remaining displacement bound. Add `--write` to regenerate `explore/r326.json`. The similarly named file in this folder contains high-precision inputs to the proof.

The ninth command independently checks the 371-star construction, the enlarged catalogue, the forced changes across each fold and the remaining displacement bound. It uses up to three workers. Add `--write` to regenerate `explore/two-waves.json` and `explore/wave-choices.json`.

The tenth command independently verifies the 373-star result, including all compatible choices, the deductions from each tip and the twelve-change bound. It uses up to three workers. Add `--write` to regenerate `explore/return-fold.json` and `explore/return-choices.json`.

The eleventh command verifies the 375-star result, the R409 crossings, all compatible choices and the ten-change bound with up to three workers. Add `--write` to regenerate `explore/double-pass.json` and `explore/pass-choices.json`.

The twelfth command verifies all four closures together, both deductions at R657, all compatible choices and the eight-change bound using up to three workers. It reads `../../corners/r657.json`. Add `--write` to regenerate `explore/four-tips.json` and `explore/tip-choices.json`.

The thirteenth command verifies all six tips, the R561 repair and the remaining six-change bound. It reads both corner files and uses up to three workers. Add `--write` to regenerate `explore/six-tips.json` and `explore/six-choices.json`.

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

## Twenty-one patches and three crossings

**Statement.** Start with the 341-star placement and keep all positions through ring four. There are 21 groups of local replacements on rings five and six. Within the finite catalogue below, **exactly 4,423,680** choices give embedded placements on the nine paths. Each preserves the 341 complete stars, the original seven pins and the clearance bound of 0.002. For any one choice the nine paths visit the same four marked placements. Different choices give different placements even after restriction to the 1,580 common labeled vertices, up to rigid motion, at each fixed path and time.

The fullest choice gives **368 stars, 1,608 vertices and 2,206 triangles**. It adds 28 sites, including the two missing at R404. There are 809 sites distinct between every pair of marks and 799 agreeing at the marks. Agreement at four marks need not mean a constant position during a sweep. Only five rings are complete.

**Building the catalogue.** We searched small connected sets of fifth-ring vertices together with their incident rim sites. On a failed crossing test the search returned to an earlier choice able to change one of the two faces. Reusing this search on the resulting fit let us close R312 with R313 and R512, then close R541 while retaining R330 and R332. The search order and its floating point tests play no role in verification.

[Replay](mix.py) the 341-star construction and append the three ordered replacement lists [362](blocks362.json), [367](blocks367.json) and [368](blocks368.json). Superseded calculation slots remain available to later computations. The physical map at each stage selects one slot per present label. At installation, the row lists exactly the already installed neighbors, with old versions of the whole replacement list removed first. This gives every required unit edge by induction. The checker also reconstructs the induced faces and their edges.

Use the same marked contraction and continuous lifting estimates as in the 338-star calculation. Depth is now 13, giving a marked correction bounded by 10⁻³³. The new moving rows have pairwise marked distances above 10⁻⁸ on the input grid. All nine degree-31 predictors satisfy the §15 test with the edge estimate above, speeds below 0.70 and correction below 2.62 × 10⁻⁷. Thus one analytic calculation supplies all the copies used below.

Take the subgraph induced by the changed or added labels, using disk edges. Its 21 connected components are the patches. For each patch, take the successive distinct restrictions of the four physical maps. There are 18 binary choices, two with three levels and one with four. Each face and each edge uses vertices from at most one patch besides the unchanged vertices. Consequently any choice inherits the unit equations. Each star's possible additions also come from at most one patch. Their counts therefore add.

**Crossings.** Three pairs of choices cannot coexist. The table names the stars completed at each level. Within this catalogue closing the left star requires closing the right star.

| Close | Also required | Consequence of keeping the original right patch |
|---|---|---|
| R254 | R404 | A new edge pierces an old triangle |
| R436 | R271 | A new edge pierces an old triangle |
| R409 | R568 | A new edge pierces an old triangle |

The R412-only level of the R409 patch is compatible with either R568 choice. For each forbidden pair, the replay locates both faces and verifies a strict edge piercing throughout each path. For the edge endpoints followed by the three triangle vertices, the alternating four-point determinants give an affine dependence. Opposite strict signs on the two groups put the intersection in the relative interiors. The code encloses each point on a time cell by evaluating its predictor at the center, adding speed times half-width, a 10⁻⁶ correction allowance and outward rounding.

For sufficiency, enumerate every possible face together with its patch and level. Compare all pairs except different levels of one patch and the three proved exclusions. Every pair of faces that can occur in a chosen sheet is on this list. The [projection verifier](../../../papers/p22/tube.py) checks the same disjoint subfaces as before. If the joint bound is too wide at denominator 128, it checks each of the nine predictors on that interval separately, still allowing 0.00002 for the correction. This resolves the narrow approach near R460. The combined test uses 101,905 adaptive comparisons and reaches denominator 256.

**Counting.** The three constraints have disjoint endpoints. Two binary pairs each allow three of four combinations. The three-level and binary pair allows five of six. Thus the count is

```text
2¹⁸ × 3² × 4 × (3/4)² × (5/6) = 4,423,680.
```

The checker also multiplies the counts by number of stars one connected group of constraints at a time. There are 142 choices at 366, 17 at 367 and one at 368. For every pair of levels of each patch it finds an original label whose two predictors stay more than 0.05 apart on all nine paths. The corrected positions are more than 0.049 apart. Four common labels 0 through 3 are affinely independent throughout by an interval determinant, so a label-preserving isometry identifying two restrictions would fix the frame pointwise. This proves distinctness. No count of connected components of a configuration space is intended.

## The last seventeen gaps

**Statement.** Fix any instant on any of the nine paths of the 368-star fit. In every embedded completion of the labeled sixth ring, **at least 17 of the 1,608 existing vertices must move more than 0.00001 edge lengths**, in addition to placing the 17 missing vertices. This holds in any alignment of the proposed completion and allows changes throughout the inner disk. The labels forced to move may depend on time.

**Single gaps.** Each absent vertex has three present neighbors, a parent on ring five and two rim neighbors at unit distance from that parent. [The verifier](last17.py) uses the [witnesses](locks.json) with a displacement allowance of 10⁻⁵ added to each existing point's time enclosure. For R326, R450, R483, R562 and R582 the two rim neighbors stay too far apart for an attachment. In the other twelve cases any real three-sphere root gives a strict edge piercing. We use the same two branches and determinant tests as in the earlier fan exclusions. An inconclusive enclosure requires subdivision or a separate check of each path.

For each gap take its three neighbors and all existing labels used by either crossing witness. If all positions in this set changed by at most the allowance, the gap would remain impossible. Thus every set must contain a displacement above the allowance. Fifteen sets are disjoint from all the others. The sets for R247 and R403 intersect precisely at R657.

**Why one change cannot serve both.** If there were only 16 large displacements, the last two sets would have to share the displacement of R657. Release that site completely. Its distances to R247 and R403 are one. The common unit circle about that edge has a known point R90. Use the four rational quarter arcs of Paper 22, with this point as angular origin.

The replay covers time in 40 intervals for this circle test. On each interval it bisects arcs as needed. Each arc lies in the convex hull of its three control points because the homogeneous weights are positive. Their balls enclose R657, and the three-sphere bound uses the whole control hull. Every cell proves one of the following.

* The triangle on R247, R403 and R657 already causes a crossing.
* With this arc, R1068 cannot be placed against R247 and R658, either by distance or by crossings on both branches.
* The same exclusion holds for R1067 against R403 and R1066.

The additional support excludes R657 and is disjoint from all fifteen other sets. Under the 16-displacement assumption its positions remain within the allowance, so this complete circle cover gives a contradiction. This proves the lower bound. It does not assert that seventeen changes suffice.

The [viewer](https://proofs.mino.mobi/seven/explore/#mix) changes discrete fits at fixed path time. Play follows the selected fit. These replacements provide many choices at one finite boundary. A construction for arbitrarily many rings would still need a rule ensuring future choices and separation from earlier folds.

## The same bound across all 4,423,680 choices

At every time on every path of **every compatible choice**, completion requires at least **17** existing vertices to move by more than 10⁻⁵. When R467 remains open the bound is **18**. The latter case accounts for half the choices, because the R467 patch has two levels and occurs in none of the three conflicts.

The last step of [last17.py](last17.py) checks a short list of alternative witnesses. The proof uses disjoint sets of labels, so no displacement can be charged twice. The verifier checks that all labels used by each argument belong to unchanged positions or to the stated patches. This is sufficient even when other folds move into the region, since none of the exclusions uses the absence of other faces.

| Patch choices that matter | Gaps used in the argument | Required changes |
|---|---|---:|
| None | R295, R326, R450, R469, R483, R534, R535, R565, R566 | 9 |
| R254 on, forcing R404 on | R247 and R403 with the circle test, plus R415 | 3 |
| R254 off, either R404 level | R254, R403, R415 | 3 |
| R467 | R468 at either level, also R467 when open | 1 or 2 |
| R344 | R560, R561, R562 | 3 |
| R581 | R582 | 1 |

Choose just one of the two R254 rows. For its off level the R254 argument uses only R676 and R677. In every completion these are opposite the common edge R254–R1099 of two unit equilateral triangles. They must lie on a circle of diameter √3. Even after both displacements of up to 10⁻⁵ their distance exceeds 1.7321. This contradiction leaves R254 itself available for the R415 argument. The alternative R403 witnesses avoid the R404 patch entirely.

The nine fixed exclusions already apply if we discard the patches and release everything outside those nine supports. Together the conditional bounds show why selecting another combination and simply adding the missing vertices cannot finish this family. New placements outside the catalogue remain possible.

## Five long chords

There is a stronger displacement estimate on five individual rim pairs. It holds simultaneously at every instant of every catalogue choice. At least one endpoint in each row must move by **more than** the indicated amount in any completion, in units of one edge.

| Parent | Opposite vertices | Required endpoint displacement |
|---|---|---:|
| R326 | R864 or R865 | 0.13324 |
| R450 | R733 or R1189 | 0.08761 |
| R483 | R786 or R1275 | 0.08148 |
| R562 | R914 or R1482 | 0.04221 |
| R582 | R945 or R1535 | 0.06581 |

As at R254, the completed chord can have length at most √3. If the present length is L and the endpoint displacements are u and v, the triangle inequality gives u + v ≥ L − √3. To bound L from below, use the constant coefficient of the squared predictor distance minus the sum of the absolute nonconstant coefficients, take a downward square root, and subtract 2 × 10⁻⁶ for the two corrections. The verifier checks both possible positions of each pair. Neither endpoint varies outside one common binary patch, so the two maps suffice. The pairs are disjoint, giving five distinct required movements. These can contribute to the 17 above. We do not add the counts.

## R326 closes on ring six

**Result.** Start at the 368-star placement. At corresponding times the new fit changes only eleven old positions on ring six and adds R1403. The two faces on the new edge R326–R1403 bring R326 from five triangles to seven. All 368 earlier stars stay complete. The first 617 vertices, including the seven pins, retain their trajectories. All nine motions go through the same four new marks and keep disjoint subfaces more than 0.002 apart.

Here the **radius** of a repair is the largest graph distance from R326 to an old vertex whose position changes. Measure distance in the full six-ring disk, using one step per edge. Compare placements in the same coordinates. Throughout this section a repair keeps the previous complex and adds the two required faces with embedded unit geometry. Switching between two fits in the [viewer](https://proofs.mino.mobi/seven/explore/#r326) is a discrete comparison. We have no continuous deformation from one fit to the other.

| Distance from R326 | Old sites refitted | Role |
|---:|---|---|
| 1 | R864, R865 | Shorten the long chord |
| 2 | R1401, R1402, R1404, R1405 | Keep R531 and R532 complete |
| 3–10 | None | All these positions agree |
| 11 | R763, R764, R1238, R1239, R1241 | Clear the new face across the fold |

**Why the jump?** The earlier chord bound forces a local change. In the exhibited repair R865 moves more than 1.70 edge lengths. Keeping the new face (326, 864, 1403) while restoring the old edge (764, 1241) produces a piercing at every time on every path. It persists if each of these five positions is displaced by at most 0.01, as checked by the alternating determinant test with enlarged balls. Both endpoints of the edge are 11 steps away. The refit moves R764 more than 0.70 throughout. The extra distance comes from the fold bringing two parts of the sheet together in space.

### How far must a repair reach?

At **each of A and B**, keep the first five rings and R862, R1400 and R840 within 0.00001 of the previous positions. Allow all other rim sites to move freely. Then **every** repair moves R764 by more than **0.10 at A** and **0.15 at B**, regardless of the new face chosen. The radius is therefore at least 11. The witness above attains it with all the anchors exactly fixed. This also settles the least maximum radius along motions through these marks under the same conditions.

If only the first five rings stay put, the minimum lies **between 3 and 11**. Indeed the three extra anchors have distances 3, 3 and 8. Any shorter repair than 11 has to disturb at least one of them by more than 0.00001. The lower bounds concern the stated marks. We have no bound of 11 for arbitrary refits.

**Full angle check.** [r326.py](r326.py) restricts the input to 24 inner vertices, the three rim anchors and the old R764. Their positions are common to the earlier catalogue. The test uses the movement allowances above plus three grid units at scale 10⁻²⁴ for conversion and marked correction. Enumerate the two whole circles of R864 about (326, 531) and R865 about (326, 532), with R120 and R199 as the respective reference points. The two reference coincidences themselves violate embeddedness. Starting from 16 pairs of quarter arcs, [fans.py](fans.py) checks the subdivisions in [circle326.json.gz](circle326.json.gz) by rational de Casteljau subdivision as in the earlier fan exclusions.

| Mark | Splits | Crossing before adding R1403 | Chord too long | Both roots blocked | Total leaves |
|---|---:|---:|---:|---:|---:|
| A | 1,932 | 108 | 42 | 1,798 | 1,948 |
| B | 2,558 | 131 | 32 | 2,411 | 2,574 |

At the last type of leaf, intersect the three unit spheres centered at R326, R864 and R865. Both possible R1403 positions fail the direct or paired determinant tests. This exhausts the two angular variables without making a sampling assumption.

### If the inner rings can move

A radius-two repair of the 368-star placement at either mark would have to change **all eleven** of R326, R531, R532, R863, R864, R865, R866, R1401, R1402, R1404 and R1405. This rules out radius one. Existence at radius two remains open. These eleven labels differ from the eleven changed in the successful rim repair.

**Proof.** Fix the sites outside two steps. Four affinely independent fixed unit neighbors determine a vertex uniquely by subtraction of squared distance equations. [two_steps326.py](two_steps326.py) checks the four-point determinants and applies this in order to R71, R198, R200, R327, R72, R533, R325, R120 and R199. Only the eleven sites above remain free.

If R326 stays fixed, each of R531 and R532 has three fixed unit neighbors. The only alternative is reflection in their plane, and each reflection causes a strict edge-face piercing. Conversely, if either side parent stays fixed, the reflection of R326 across its three fixed neighbors causes a piercing. Thus fixing any one of these three would fix all three. The full angle check already rules this out, since all its other anchors are pinned.

Finally suppose one of the eight rim sites stays fixed. Together with two fixed inner sites it gives three unit neighbors for R531 or R532. This parent must take the reflected position. R326 must then be a unit distance from that new parent, R120 and R199. With R866 fixed these spheres have no common point. In each of the other seven cases both roots give strict piercings. The verifier encloses a reflection in the plane through x with normal n by evaluating p − 2n((p − x)·n)/(n·n), bounding numerator and denominator errors separately. All the reflection and sphere tests use integer bounds.

### Continuous replay and the sixteen gaps

[The ordered replacement](r326.json) has 12 rows. Its installation depth is 13. The same marked contraction estimate gives a correction below 10⁻³³, and all nine path corrections are below 2.62 × 10⁻⁷. Of 1,609 vertices, 810 change between every pair of marks and 799 agree. The old patch components touch neither the twelve labels nor any of their unit neighbors. Remove 15 superseded fixed faces from the earlier list and add the 17 new faces. The verifier rechecks all coexisting earlier pairs, then compares each new face with every retained version of every earlier face and with the other new faces. This takes 1,621 additional adaptive comparisons with maximum denominator 128.

Consequently **every one of the 4,423,680 compatible choices** admits this repair, gaining exactly one star. The unique largest choice has 369. Each remaining gap there needs one private site. The parents are R247, R295, R403, R415, R450, R468, R469, R483, R534, R535, R560, R561, R562, R565, R566 and R582.

[The displacement replay](last17.py) drops R326 and replaces the two R469 piercing witnesses. The first uses edge (287, 763) against (469, 1240, 764), the second edge (72, 199) against (469, 1239, 1240). The disjoint-support count becomes 8 + 3 + 1 + 3 + 1. At every instant of every updated choice, a complete sixth ring requires **at least 16 existing sites to move by more than 0.00001**, or 17 if R467 is open. This holds even with all inner positions free. The four other long-chord estimates above still apply. These results concern finite fits and leave the infinite sheet open.

## Two waves across the folds

**Result.** Start with the 369-star placement including R326. Each of R468 and R450 can close first, and the second closure keeps the first one. In the combined fit, **all 369 earlier stars survive**. There are 371 complete stars on ring five, 994 rim sites and 2,212 faces. The seven pins and every trajectory through ring four are unchanged. The only changes on ring five are at R344, R560, R561 and R562. The entire fit has 1,611 vertices, of which 810 differ between every pair of marks and 801 agree at the four marks. All nine continuous paths have clearance above 0.002 between disjoint subfaces.

[Open the viewer](https://proofs.mino.mobi/seven/explore/#two-waves). Each row selects a stage. **Before** keeps the earlier fit, **Far side** makes only the remote changes, and **Closed** also installs the local replacement. All nine combinations of these stages work. **Crossing** deliberately shows the conflict that would arise if we installed the local part first. **Cleared** restores the corresponding remote refit. **Trace** steps through a deduction about nearby placements. Play animates one fixed choice of patches. The proof supplies no continuous deformation between different choices.

### What moved

Distances count edges in the full abstract disk from the indicated parent. The columns list old sites whose trajectories are replaced. Each new tip adds two faces.

| Parent | New tip | Within two steps | Across the fold |
|---|---|---|---|
| R468 | R1237 | R761, R762, R1235, R1236, R1238 | R1231 and R1232 at distance 4 |
| R450 | R1190 | R732, R733, R1188, R1189, R1191 | R344, R560, R561, R562 at distance 10 and ten rim sites at distance 11 |

The ten rim sites in the second row are R910–R914, R1477, R1479, R1480, R1482 and R1484. Together the two repairs replace 26 old trajectories. The first revisits R1238 from the R326 patch. R326 retains all seven triangles. The second has a large local change at R1189, which shifts by more than 1.32 edge lengths. There are no unit edges from either local replacement to its own remote part.

### What the crossing forces

Fix any instant on any of the nine paths. Compare positions in the common frame of the 369-star fit and its repair.

* **R468.** The new edge (468, 1237) pierces the old triangle (466, 758, 1231). The piercing survives simultaneous perturbations of at most 0.02 at each of these five positions. Thus, keeping the new edge and the old R466 and R758 within those tolerances forces R1231 more than 0.02 away from its old position. The exhibited changes at R1231 and R1232 both exceed 0.18.
* **R450.** The old edge (127, 560) pierces the new triangle (450, 1189, 1190). The corresponding tolerance is 0.005. Keeping that triangle and R127 within tolerance forces R560 more than 0.005 away from its old position. The exhibited change at R560 exceeds 0.044.

These use the five alternating orientation signs in [mix.py](mix.py), with the indicated radii added before bounding each determinant. They give a conditional reach of at least four and ten edges respectively. A different local attachment or a change of the stated anchors could escape these implications.

**Propagation under a two-position restriction.** In addition, require each remote vertex to be within 0.001 of either its old or its refitted position. Then *all* the remote vertices must take their refitted positions within 0.001. Starting with the forced endpoint above, the successive new labels are

| Step | R468 | R450 |
|---|---|---|
| 1 | R1231 | R560 |
| 2 | R1232 | R344, R910, R911, R1477 |
| 3 | | R561, R912, R1479 |
| 4 | | R562, R913, R1480 |
| 5 | | R914, R1482 |
| 6 | | R1484 |

For the proof, draw a directed edge from a remote vertex to its remote neighbor if the distance from the first refitted predictor to the second old predictor differs from one by more than 0.002002 throughout all paths. Allowing 0.001 for each endpoint and 0.000001 for each predictor correction still excludes a unit edge. The old and new balls at each vertex are disjoint by the same test against zero. Every vertex after step one has an incoming edge from the preceding step. This proves the table by induction. The steps count implications. The last step reaches distance 11 from R450 under the stated restrictions.

### Continuous check and count

[The verifier](two_waves.py) appends the ordered rows in [r468.json](r468.json) and [r450.json](r450.json) to the earlier predictor. The installation depth remains 13. The correction bounds are below 10⁻³³ at the marks and below 2.62 × 10⁻⁷ along the paths. We use the earlier marked and path arguments, including all calculation slots even if a face will no longer use them.

With R326 installed, enlarge three of the 21 earlier patch groups. Their levels are cumulative within each row.

| Earlier group | Levels in order |
|---|---|
| R467 | Off, R467, remote part of R468, local part of R468 |
| R344 | Off, R344, remote part of R450 |
| R452 | Off, R452, local part of R450 |

The last level of R452 requires the last level of R344. At the first two R344 levels the edges (344, 561) and (127, 560) respectively pierce the new face (450, 1189, 1190). Both tests allow 0.005 perturbations. Together with the earlier three exclusions these give five forbidden pairs of levels.

Each label that varies belongs to one group. No edge or face involves two varying groups. The verifier checks the unit constraints in the construction order and that the retained edges are covered by retained faces. It lists 2,961 face versions and checks every pair that can coexist, using 107,021 adaptive tests with maximum dyadic denominator 256. Thus the five exclusions suffice. Different levels differ in domain or in a position separated throughout the motion. For counting stars, the potentially missing neighbors of each parent come from at most one group.

The three old binary groups were independent of the other exclusions. Their eight local choices become 4 × (3 × 3 − 2) = 28. This gives 4,423,680 × 28 / 8 = **15,482,880** compatible labelled choices. The count by complete stars ends with 161 choices at 369, 18 at 370 and **one at 371**. This maximum concerns only this catalogue.

### Fourteen gaps

The remaining parents in the combined fit are R247, R295, R403, R415, R469, R483, R534, R535, R560, R561, R562, R565, R566 and R582. Each is missing one private site.

At every instant, completing the sixth ring from the combined fit requires displacing **at least 14 existing vertices by more than 0.00001** in any common registration, even when all inner sites are free. For any choice in the enlarged catalogue add one to this bound for each of R450, R467 and R468 that is open.

To see this, reuse the disjoint supports in [last17.py](last17.py) with R326 installed. When R467 is on, the remote R468 changes avoid every applicable support. The local changes meet only the R468 support, which can be dropped upon closure. The R450 changes require R344 on. Its remote changes meet only the R560, R561 and R562 supports in use. Rechecking all three exclusions recovers the same three disjoint sets. The local changes meet only the R450 support, discarded upon closure. The alternative supports for earlier levels remain valid because the corresponding replacements are absent. In the combined fit the R562 chord further forces one of R914 and R1482 to move by more than 0.04897. The distance between the two must fall to at most √3.

This is a finite construction with bounds on further repairs. Neither a complete moving sixth ring nor an infinite continuation follows from it.

## A local repair and a jump across a fold

**Result.** R560 and R415 close in either order on the 371-star sheet. Every earlier star survives. The combined fit has **373 of 385 complete stars, 996 of 1,008 rim vertices and 2,216 faces**. Of its 1,613 vertices, 811 differ between every pair of marks and 802 agree at the four marks. The original seven pins and all trajectories through ring four remain unchanged. All nine motions keep clearance above 0.002 between disjoint subfaces.

[Explore the two repairs](https://proofs.mino.mobi/seven/explore/#return-fold) · [Replay the proof](return_fold.py) · [R560 inputs](r560.json) · [R415 inputs](r415.json)

| Parent | Tip | Refitted ring-five vertices | Old rim vertices refitted | Greatest distance from parent |
|---|---|---|---:|---:|
| R560 | R1478 | R343, R344, R559, R560, R561 | 15 | 4 |
| R415 | R1097 | R258, R421, R422 | 18 | 7 |

Distances count edges of the abstract disk. Each of the 41 replaced trajectories differs at some mark. The two patches have disjoint labels and no unit edge between them. We check their pairs of faces for interference in space as well.

### Why the two repairs differ

**R560 stays local.** The earlier R450 repair moved R560 from across a fold. This time the entire change fits within four steps of R560. R450 and its neighbors can keep their 371-star positions. R1477 shifts by more than 0.957 edge lengths and R560 by more than 0.231. Every site in this patch agrees at the four marks.

**R415 crosses the fold.** Near R415 we replace R675, R676, R1095, R1096, R1098 and R1099 and insert R1097. Fifteen more sites change at distances five through seven. Moving the remote part alone gives an embedded intermediate fit. The near part alone causes two strict piercings.

1. The refitted edge (415, 1098) pierces the old triangle (94, 421, 258) throughout all nine paths. Each of the five endpoints can deviate simultaneously by at most 0.05 from its indicated position and the piercing persists. Thus, retaining the edge and R94 within these allowances forces **R421 or R258 to move more than 0.05**. Both are five edges away.
2. The same edge pierces the old triangle (94, 257, 421) with simultaneous allowances of 0.005. Retaining the edge, R94 and R257 within these allowances forces R421 specifically. In the witness R421 moves more than 0.393, R686 more than 0.745 and R1098 more than 0.450.

The proof uses the alternating orientation test on balls enlarged by the stated amounts. These conclusions depend on the specified placement of the local edge. They leave open the shortest possible reach for other placements. Both stages at R560 can coexist with each of the three stages at R415. Switching stages in the viewer selects different fits. The continuous motion within each fit is what the verifier certifies.

### Following the forced changes

Fix any time and one of the nine paths. Place the chosen tip within 0.001 of its exhibited position. For each **old site in its column below**, require the position to be within 0.001 of either the old or the refitted location. For R415 keep R415, R94 and R257 within 0.001 of their unchanged locations. Then every old site in that column must be in its refitted ball.

| Step | R560 | R415 |
|---|---|---|
| 1 | R1478, new tip | R1097, new tip |
| 2 | R560, R911, R1477 | R1098 |
| 3 | R343, R344, R910, R1479 | R421, by the second piercing |
| 4 | R559, R561, R909, R912, R1476 | R258, R685, R686, R1113, R1114 |
| 5 | R908, R913, R1474, R1475, R1480 | R422, R687, R1112, R1115 |
| 6 | R1473, R1482 | R688, R1116, R1117 |
| 7 | R1472 | R1118 |
| 8 | | R1119 |

As in the [earlier implication proof](#what-the-crossing-forces), compare a refitted predictor with an old neighbor's predictor. When their distance differs from one by more than 0.002002 throughout, the two allowances of 0.001 and two corrections below 0.000001 still rule out a unit edge. Every entry after step one has such a predecessor in the previous row except R421, which uses the piercing. The old and new balls at every traced old vertex are disjoint. The induction accounts for all 20 old sites at R560 and 16 of 21 at R415. Five additional near adjustments at R415 are outside this inference. The rows count deductions, independent of the physical time parameter.

### Verification across the catalogue

The search relaxed unit lengths and separating distances together, then followed promising fits through the marked poses. The verifier starts from the ordered high-precision rows, with no reliance on this numerical search. The installation depth stays at 13. The same marked correction bound below 10⁻³³ and continuous bound below 2.62 × 10⁻⁷ apply. The latter is checked separately for each path. The unit equations, retained edges and distinct levels use the earlier checks in [two_waves.py](two_waves.py).

Two patch groups gain levels. The R344 group gets the R560 closure after the earlier remote R450 stage. Its allowed combinations with the R452 group increase from seven to ten. The R254 group gains two stages after R254 closes, first the far side of R415 and then R415 itself. Both retain the edge that requires R404 to be on. The allowed combinations with the R404 group increase from three to five. These pairs of groups are independent of each other and of the other exclusions. The verifier checks the seven excluded pairs of levels and tests all coexisting pairs among 3,142 face versions. There are 113,732 adaptive tests, with maximum dyadic denominator 256.

This gives **15,482,880 × 10/7 × 5/3 = 36,864,000** compatible labelled choices. Of those, 178 have 371 stars, 19 have 372 and one has 373. The maximum is specific to this catalogue.

### Twelve remaining gaps

R247, R295, R403, R469, R483, R534, R535, R561, R562, R565, R566 and R582 each need one private vertex. At every instant of the new 373-star fit, completing ring six requires **at least 12 existing vertices to move by more than 0.00001** in any common registration, even if the entire inner disk is free. Across the catalogue add one to this lower bound for each open R450, R467, R468 and R560.

Start with the earlier 14-change proof. When R560 closes, its changes meet only the applicable R560, R561 and R562 supports. Drop R560 and recheck the latter two with the new coordinates. Their disjoint supports are unchanged. When either new R415 stage is selected, R254 and R404 are on. The alternative supports used only when R254 is off do not enter. Among the applicable supports only R415 is touched. Drop that contribution for both new stages. This leaves the stated count. In the 373-star fit the new R562 chord forces either R914 or R1482 to move by more than 0.03904, since their final distance must be at most √3.

This result concerns finite sheets. Closing the last twelve gaps would finish one more ring. Infinite continuation remains open.

## Two crossings between A and B

**Result.** R469 and R566 close in either order. With both tips installed the nine analytic motions carry **375 of 385 complete stars, 998 of 1,008 rim vertices and 2,220 triangles**. All 373 earlier stars survive. The seven pins stay fixed and the trajectories through ring three are unchanged. Of the 1,615 vertices, 812 differ between every pair of marked poses and 803 agree at all four. Disjoint subfaces stay more than 0.002 apart throughout.

[Explore the two crossings](https://proofs.mino.mobi/seven/explore/#double-pass) · [Replay the proof](double_pass.py) · [R469 data](r469.json) · [R566 data](r566.json)

### Where the repairs reach

Compare the two fits at the same instant on the same path. A step measures graph distance in the abstract disk. The two repairs replace **87 old trajectories** and introduce two private tips. The sets in the five rows are disjoint, and no unit edge joins different rows. The last column counts only replacements.

| Parent | Part | Steps | Tip | Ring four | Ring five | Ring six |
|---|---|---:|---|---:|---:|---:|
| R469 | Near | 0–4 | R1240 | 0 | 6 | 18 |
| R469 | Across the fold | 6–7 | | 0 | 3 | 11 |
| R566 | Near | 0–5 | R1493 | 2 | 8 | 23 |
| R566 | Across the fold | 9–10 | | 0 | 2 | 12 |
| R566 | R409 rim | 11 | | 0 | 0 | 2 |

For R469, the old edge R296–R786 pierces the new face R470–R1241–R1242. Conversely the new edge R1241–R1242 pierces the old face R483–R786–R296. The orientation tests in [mix.py](mix.py) certify both piercings on every path with an additional allowance of 0.03 at each of the five participating points. **If the new face stays within 0.03 at its three vertices, one of R296 or R786 must move by more than 0.03** from the old fit. They are six and seven steps from R469. The chosen repair moves R764 by more than 1.46, R1241 by more than 1.56 and R1242 by more than 1.40.

For R566, the old edge R366–R596 pierces the new face R566–R1493–R1494. The new edge R1493–R1494 also pierces the old face R596–R969–R366. Both tests allow an additional 0.0035 per vertex. The fitted displacement exceeds 0.396 at R566 and 0.041 at R596. On ring four it exceeds 0.151 at R212 and 0.082 at R213.

**Conditional propagation from R1493.** Fix any time. Keep R366 within 0.001 of its unchanged position, R1493 within 0.001 of its fitted position and each of the 47 old sites in the near and far parts of R566 within 0.001 of either its old or fitted position. Then all 47 must use the fitted side. In particular the two changes on ring four follow from these hypotheses.

Use the [unit-edge implication](#what-the-crossing-forces) with predictor margin 0.002002. A new position and an old neighbor fail the unit equation even after both allowances and both path errors. From the tip the successive layer sizes, including the tip, are 1, 3, 4, 8, 7, 9, 1, 1. The first piercing at R566 then forces R596, nine steps away. The next layer sizes starting there are 1, 5, 4, 2, 1, 1. The verifier checks every implication and disjointness of the old and fitted balls at these sites. Select **Trace 566** for the labels. The two sites on the R409 rim have a separate obstruction involving time.

### Why the R409 rim changes

Take the new R566 fit and restore the old positions of R1082 and R1083. Compare the two disjoint abstract edges

- a to b, the old R1082–R1083
- p to q, the new R568–R1499.

They are apart at all four marks. **On each of the nine paths the open segments meet at least twice between A and B.** With A, B, C and D at frames 0, 40, 80 and 120, one meeting lies in (13, 14) and another in (35, 37). Frames here are a continuous coordinate. The proof gives no upper bound on the number of meetings.

Write u = b − a, v = q − p, w = p − a and n = u × v. Let S = w · n. At S = 0 and n nonzero the two lines meet. The respective parameters on the lines are

    t = ((w × v) · n) / (n · n)
    s = ((w × u) · n) / (n · n).

The integer check in `crossings` encloses S at the following times on every path.

| Frame | 0 | 13 | 14 | 24 | 35 | 37 | 40 | 80 | 120 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Sign | + | + | − | − | − | + | + | + | + |

To bound the parameters on **all** of [0, 40], divide each frame interval into four equal pieces. Evaluate the polynomial predictors at each midpoint. In the normalized variable (frame − 60)/60 the half-width is 1/480. Give each point a radius r of 0.000021 plus the largest of the four derivative bounds divided by 480, rounded up. The first 0.000001 covers rounding and the verified predictor error. The extra 0.000020 allows continuous perturbations.

The code checks r < 0.01 and midpoint norms below 1.05 for u and v and 1.95 for w. Everywhere in the balls these norms are below 1.1, 1.1 and 2 respectively. Each vector changes by at most 2r. Expanding by differences of factors gives changes at most 4.4r for n, 6.2r for either other cross product and 12r for S. Since the norm of n is below 1.21, either numerator changes by less than 18r and the denominator by less than 11r. Both numerators and their differences from the denominator in the positive direction (denominator minus numerator) exceed 32r at every midpoint. Thus n stays nonzero and both parameters stay strictly between zero and one.

At single frames use the same estimates without the derivative term. The tighter sign brackets use radius 0.000001. The signs at 0, 24 and 40 hold even with radius 0.000021. Continuity proves the two meetings in the indicated brackets for the original comparison. With arbitrary continuous shifts of up to 0.000020 at each of the four endpoints it still proves one in (0, 24) and another in (24, 40).

At B there is also a clearance obstruction. The points at parameters 0.21531 and 0.32919 have predictor distance less than 0.00041, hence actual distance below 0.00042. To achieve 0.002 clearance one endpoint must move by more than 0.00079, by convexity and the triangle inequality. The viewer's **Old R409** mode shows the comparison and reports S divided by the norm of n. **New R409** shows the repaired edge.

### Checking the enlarged catalogue

The search used a continuation from the first marked fit at R469. R566 required a new search with sites on ring four free. The proof starts from the saved high-precision rows. The dependency depth remains 13 and the previous correction bounds below 10⁻³³ at the marks and 2.62 × 10⁻⁷ along the paths apply. A distinct domain or a strict coordinate difference distinguishes levels as labelled motions. At the R409 rim the verifier allows a difference certified at a mark. The count compares motions over the whole interval.

The R467 group expands from four to six levels. The R409 and R568 groups expand from three by two to four by four levels. Previously five pairs were compatible. Now thirteen are compatible. Both levels with R409 closed require R568. The earlier R409 closure also conflicts with the new R566 level by the two meetings just proved. This accounts for all three exclusions in that pair of groups. The other six exclusions persist. Every edge and face uses at most one varying group. The verifier generates 3,628 face versions and checks every pair that can coexist, using 135,932 adaptive tests with maximum dyadic denominator 256.

There are **36,864,000 × 6/4 × 13/5 = 143,769,600** compatible labelled choices. Exactly 252 have 373 stars, 23 have 374 and one has 375. Selecting a different fit is a discrete edit. The continuous proof follows one selected fit at a time.

### Ten gaps remain

R247, R295, R403, R483, R534, R535, R561, R562, R565 and R582 each lack one tip. At every instant of the 375-star fit, **any completion moves at least ten current sites by more than 0.00001** in any common rigid registration. Across the catalogue add one for each open R450, R467, R468 and R560.

Start with the twelve-change proof and drop the R469 and R566 contributions everywhere. The new R467 levels already include R468, so the old off-level tests and the R468 contribution are unused there. Of the applicable supports remaining, the changes at R469 touch only the R483 test. The R566 changes touch only the R565 test. The verifier rechecks both with the same disjoint supports. At R483 both endpoints of the tested chord change together in the far stage. At R565 the relevant changes enter together in the near stage. For the fullest fit the R786–R1275 chord must shorten to at most √3, forcing one endpoint to move by more than 0.06274.

These bounds apply to the stated fits. They leave open both completion of the sixth ring after further refitting and the existence of an infinite embedded sheet.

## Four tips on one sheet

**Result.** Starting from 373, the R247 and R403 repair found by Claude combines with the R469 and R566 repairs above. The same nine motions now carry **377 of 385 complete stars, 1,000 of 1,008 rim sites and 2,224 unit equilateral triangles**. Every one of the original 373 stars stays complete. The 1,617 labelled vertices include 814 that differ between every two marks and 803 that agree at all four. The seven pins and all trajectories through ring three are unchanged. The gap between disjoint subfaces stays above 0.002 throughout.

[Compare all four tips](https://proofs.mino.mobi/seven/explore/#four-tips) · [Replay the joint check](four_tips.py) · [Claude’s search](../../corners/README.md) · [Shared repair data](../../corners/r657.json)

### Joining the two pairs

Claude’s [original repair](https://github.com/minormobius/agent01/tree/987486e9/seven/lab/corners) moves six sites on ring five (R246, R247 and R401–R404) and seventeen on the rim (R653–R659, R1060–R1066 and R1069–R1071). The shared site R657 moves by more than 1.185 edge lengths, R246 by more than 1.332, R401 by more than 0.373 and R1065 by more than 2.229. R1068 completes R247 and R1067 completes R403.

None of the 25 labels in this repair touches the 89 labels in the other two repairs, even by a unit edge. Thus the unit equations are compatible. Distant parts of the sheet can still meet in space. We check separation on the combined sheet below. In all, 110 old trajectories change and four tips enter. The new tips have a total of eight incident triangles. The verifier includes all sixteen subsets of tips, keeping the shared repair in place when either R247 or R403 closes.

### Two implications at R657

At a fixed instant assume each of the 23 old sites of Claude’s repair is within ε of its old or fitted position. Keeping just one of the new tips within ε of its fitted position forces **all 23 sites onto the fitted side** under the following sufficient tolerances. The other tip may be absent.

| Starting tip | Parent | ε | Successive numbers forced after the tip |
|---|---|---:|---|
| R1068 | R247 | 0.001 | 2, 4, 5, 3, 2, 3, 3, 1 |
| R1067 | R403 | 0.0005 | 3, 3, 4, 5, 4, 3, 1 |

For each directed step from v to w, the fitted predictor at v and the old predictor at w have distance differing from one by more than 2ε + 0.000002. The two allowances and the two corrections cannot span this difference. The checker proves the two balls disjoint at each old site. Starting with R1068, the first two deductions are R657 and R658. Starting with R1067 they are R403, R657 and R1066. Both routes finish at R1060. The viewer traces each route on a 376-star fit with the other tip absent.

### A compatibility condition at R254

Group 2, which previously switched R404 off or on, gets four additional levels. These install the shared repair with neither tip, one tip in either of two ways, or both. R657 separates the two levels with the same label set and no new tips. All other new levels have distinct sets of labels.

The shared repair cannot coexist with the oldest R254 level of group 4. **R404–R659 pierces the old triangle R255–R679–R417** at A. This holds even with an extra 0.003 allowed at each of the five sites. The checker encloses the normalized interval from −1 to −0.998 on each path. This one edge rules out four pairs of levels. Together with the nine earlier exclusions it leaves seventeen allowed choices for groups 2 and 4, up from five. The other groups keep their previous restrictions.

For the positive check, the proof reconstructs the full joint witness from its four marked placements, retaining installation depth 13. The correction bounds remain below 10⁻³³ at the marks and 2.62 × 10⁻⁷ on each entire path. The same unit-edge and face checks cover every surviving choice. The separation test considers all coexisting pairs among 3,827 face versions, with 181,500 adaptive tests and maximum dyadic denominator 256.

This gives **143,769,600 × 17/5 = 488,816,640** compatible labelled choices. Of these, 299 have 375 stars, 25 have 376 and one has 377. Uniqueness here concerns only this finite catalogue.

### Eight gaps remain

R295, R483, R534, R535, R561, R562, R565 and R582 each lack one private tip. Every completion at any time on the 377-star fit requires moving **at least eight existing sites by more than 0.00001**, with any common rigid registration. The R483 and R562 chord bounds above still apply. Across all choices the lower bound increases by one for each open R450, R467, R468 and R560.

To see this, drop the two contributions for R247 and R403 from the previous ten-change proof. In the old case with R254 off, discard the two contributions for R403 and R254. No new level occurs in that case. The verifier checks that the shared repair meets no retained support in either case, including the alternative supports of the other groups. In the fullest fit, all eight remaining supports are disjoint and unchanged.

There is also a bound on the sum of Euclidean displacements over the 1,617 current labels. The following three pairs belong to distinct supports. For the 377-star fit, the verifier bounds their predictor lengths below and subtracts 0.000002 for the two path corrections. The completed lengths must be at most √3.

| Gap | Endpoints | Sum of their displacements exceeds |
|---|---|---:|
| R483 | R786 and R1275 | 0.12548 |
| R562 | R914 and R1482 | 0.07808 |
| R582 | R945 and R1535 | 0.20558 |

The triangle inequality proves each row. In particular either R945 or R1535 must move by more than **0.10279**. The other five supports each contribute more than 0.00001. Thus the total displacement exceeds **0.40919** in every registration. This sum measures changes between placements without assuming a physical motion joining them.

A full sixth ring would have 1,625 vertices and 2,240 faces. The eight obstructions concern the present geometry. They do not exclude another refit. A construction for infinitely many rings remains open.

## Six tips on one sheet

**Result.** Claude’s second pair, R561 and R562, fits alongside R247, R403, R469 and R566. All 373 earlier stars survive. The nine analytic paths carry **379 of 385 complete stars, 1,002 of 1,008 rim sites and 2,228 unit equilateral triangles**. Clearance between disjoint subfaces stays above 0.002 throughout. Among the 1,619 vertices, 814 differ between every pair of marks and 805 agree at the four marks. The seven original pins and the paths through ring three remain unchanged.

[Toggle all six tips](https://proofs.mino.mobi/seven/explore/#six-tips) · [Joint verifier](six_tips.py) · [Claude’s R561 data](../../corners/r561.json) · [Search and separate numerical check](../../corners/)

### A repair that returns at every mark

The new repair replaces 23 trajectories on the 377-star fit. The six ring-five sites are R344, R345 and R560–R563. The seventeen old rim sites are R910–R916, R1476–R1480, R1482 and R1484–R1487. Adding R1481 closes R561 and adding R1483 closes R562. These 25 labels are disjoint from the combined 114 labels of the four preceding tips and no unit edge joins the two sets.

All 25 positions agree at the four marks. Agreement there alone cannot establish constancy throughout a path. In the rounded viewer the largest sampled excursion from A in this patch is about 0.000000242 at R1487. For a rigorous upper bound on the entire motion, remove the constant term of each coordinate predictor, take the sum of absolute coefficients in each coordinate and form the Euclidean norm of these three sums. Call the result H. Each Chebyshev polynomial has absolute value at most one. On each path the verifier checks that twice H plus two correction allowances of 2.62 × 10⁻⁷ is below 0.000001. Thus **each of the 25 positions moves less than one millionth of an edge between any two times on the same path**. No positive lower bound on this motion is needed. Compared with the previous fit at the same instant, R344 moves more than 1.102 lengths, R561 more than 1.047, R562 more than 0.676 and R913 more than 1.652.

As in the [R657 argument](#two-implications-at-r657), keep either tip within ε of its fitted position and the 23 other sites within ε of either the old or fitted position. The directed unit-edge test uses margin 2ε + 0.000002 on every path. With ε = 0.001, either tip forces the fitted choice at 22 sites, all except R560. With ε = 0.0001, either forces all 23, even without the other tip. The successive numbers after the seed are 3, 4, 5, 6, 4 and 1 for each tip. The last deduction is R1487 starting from R1481 and R1476 starting from R1483. The viewer traces both routes.

### All 64 selections

The R344 group gains four levels after R560 closes. They use the R561 repair with neither tip, just R1481, just R1483 or both. The unchanged domain with neither tip is distinguished from the older R560 level by the displacement at R561. The remaining levels differ in domain. These additions are compatible with all three R452 levels, bringing that pair of groups from ten allowed settings to twenty-two. The thirteen earlier exclusions remain. The checker tests every combination of the six new tip switches, in addition to checking all compatible pairs of face versions across the entire catalogue.

The proof uses the same installation depth 13, marked corrections below 10⁻³³ and continuous corrections below 2.62 × 10⁻⁷. There are 4,037 face versions, 189,817 adaptive tests and maximum dyadic denominator 256. The count of compatible labelled choices is **488,816,640 × 22/10 = 1,075,396,608**, with 324 choices at 377 stars, 26 at 378 and one at 379. These choices come from a finite list of repairs. The count is independent of the choice of motion.

### The last six gaps on this fit

| Parent | Missing tip | Two rim neighbors |
|---|---|---|
| R295 | R1272 | R783 and R784 |
| R483 | R1276 | R786 and R1275 |
| R534 | R1410 | R869 and R1409 |
| R535 | R1412 | R870 and R1411 |
| R565 | R1490 | R918 and R1491 |
| R582 | R1534 | R945 and R1535 |

At each time on each path, any embedded completion must move **at least six old sites by more than 0.00001**. Start with the eight-change proof and drop R561 and R562. Every new level already has R560 and R344, so the R560 contribution and the tests used only with R344 off are inapplicable. The verifier checks the new patch misses every other applicable support. Across the catalogue add one required change for each open R450, R467, R468 and R560.

On the 379-star fit, the unchanged R483 and R582 chords still force endpoint displacement sums above 0.12548 and 0.20558 respectively. The four other disjoint supports each contribute more than 0.00001. **Total displacement exceeds 0.33110** in every common registration. In particular R945 or R1535 must move by more than 0.10279. The eight-support sum above concerns the earlier 377-star fit.

The remaining six tips would add twelve triangles to finish ring six. The argument leaves open a refit that closes them, and an infinite sheet would still need a continuation argument.

## One gap at R565

**Result.** Three fits close 384 stars each. [Every pair of stars can close together](#three-fits-every-pair-of-stars). The 385th simultaneous closure remains open.

On each of the nine analytic paths of the first fit through its four marked placements there is an embedded unit equilateral sheet with 1,624 vertices, 2,238 faces and all but one of the 385 fifth-ring stars complete. Disjoint subfaces stay more than 0.002 apart. There are 1,007 of 1,008 vertices of ring six. The physical vertices in rings zero through three follow the earlier paths, including the seven pins. The sheet is finite.

Run `python3 -S seven/lab/refit/fanlimit/last_gap.py` from the repository root on branch `claude/seven-frame-refit` with assertions enabled. The proof uses only the standard library. Add `--write` to regenerate the [viewer](https://proofs.mino.mobi/seven/explore/#frontier) data. The single script reconstructs the witnesses, checks their constraints, checks all nine motions and proves the displacement and fold bounds below. No search or browser code enters the proof.

### Installing the five repairs

Start with the 379-star map of `six_tips.py`. In order, remove the listed labels from the physical map and append each ordered replacement, including one new tip. Keep every superseded coordinate as an auxiliary variable. A subsequent row can depend on an auxiliary coordinate through an unchanged site. All drawn faces use the final physical map.

| Source | Parent | Tip | Replacement rows including tip | Fourth-ring labels replaced |
|---|---:|---:|---:|---|
| Claude, [r534](../../corners/r534.json) | 534 | 1410 | 20 | None |
| Claude, [r295](../../corners/r295.json) | 295 | 1272 | 20 | None |
| Claude, [r535](../../corners/r535.json) | 535 | 1412 | 21 | None |
| [r582](r582.json) | 582 | 1534 | 52 | 132, 219 |
| [r483](r483.json) | 483 | 1276 | 47 | 108, 109, 180, 181 |

R535 revises some of the R534 positions. R295 shortens the R786–R1275 chord at R483 from above √3 to about 1.594. A direct closure there still collided with moving faces. R582 and R483 were found by relaxing unit-length and separation constraints, then checking the fixed fit at all four marks against the moving sheet. R582 replaces 13 fifth-ring and 36 old rim sites. R483 replaces 11 fifth-ring and 31 old rim sites. Both patches agree at the marks. This does not require them to be stationary between marks.

**Proof.** Each new row sees exactly its two or three previously installed neighbors. The predecessor check implies that every physical edge has its unit constraint. As in Paper 22 §15 the marked squared residuals are below 10⁻⁷⁶, the absolute determinants exceed 0.02, the squared matrix norms are below four and the dependency depth remains 13. The earlier marked correction estimate therefore applies. Exactly 816 physical sites change between every pair of marks.

For each path, `verify` checks the polynomial predictor and contraction with the individual bounds on parent-edge lengths. The worst correction is below 0.00000446. The older bound 0.000000262 need not hold after R535. We allow 0.00001 here. The separating projections in `check_tubes` already pad by 0.00002 per point. With the actual final faces, 82,595 adaptive tests suffice, down to dyadic denominator 256. Every earlier star stays complete. Omitting any subset of the five tips from this **final** fit gives 32 certified subcomplexes. The switches remove only tips and their two incident faces. They do not undo the refits.

### The last tip forces a change on the first fit

At any time on any of the nine paths, completing the sheet requires moving at least one of R7, R13, R27, R128, R212, R347, R565, R918 and R1491 by **more than 0.007**. The assertion is relative to this placement, even if every other site is free.

Indeed, R1490 must be a unit from R565, R918 and R1491. Because R565 is joined to each of the other two, `third_balls` encloses both possible roots using the two unit vectors from R565. For each old vertex, center a ball on the first path's constant Chebyshev coefficient. Add the maximum coefficient bound for the difference from that center over all nine paths, the correction allowance 0.00001 and the proposed displacement 0.007. The interval orientation test gives strict interior piercings for both candidate balls.

| R1490 root in the order R918, R1491 | Piercing edge | Pierced face |
|---|---|---|
| Positive | R1490–R1491 | R128, R212, R347 |
| Negative | R918–R1490 | R7, R13, R27 |

These are disjoint simplices in the abstract disk, so either piercing contradicts embeddedness. The two pink triangles in the viewer are rejected trials. The argument leaves larger rearrangements open.

### At least four old vertices must move

Fix any time on any one of the nine certified paths. Compare the labeled vertices of that placement with those of **any embedded realization of the complete sixth disk** in the same coordinate system. Among the 53 old vertices in `repair_cost.SUPPORT`, count how many Euclidean displacements exceed each threshold, measured in edge lengths.

| Threshold | Minimum count | Exception sets checked separately |
|---|---:|---:|
| 0.007 | 1 | The nine vertices above suffice |
| 0.0001 | 3 | 432 pairs |
| 0.000025 | 4 | 10,182 triples |

The counts are simultaneous lower bounds and need not be added. The new vertex R1490 does not count. All vertices outside the 53 may move arbitrarily. The set consists of the 22 labels in `CORE` and all their neighbors in the full disk, with R1490 deleted.

**Proof.** Suppose at most two or three sites exceed the corresponding threshold. Enlarge the exception set to exactly that size. If it avoids the nine vertices above, the 0.007 result already gives a contradiction. The remaining cases number C(53, k) − C(44, k) for k equal to two or three. For each, discard the positions of all exceptions. Enclose the remaining sites as above with the new displacement allowance. [repair_cost.py](repair_cost.py) eliminates every case using the following tests.

1. Reject a branch if a certified strict piercing occurs between a disjoint edge and triangle of the full disk. When R565, R918 and R1491 have enclosures, test both possible positions for R1490 or prove that neither exists.
2. An unknown vertex adjacent to three known sites can be recovered by the same three-sphere calculation when one of the three is joined to both others. Keep both root balls unless an additional unit edge is impossible by the triangle inequality. Testing a single choice of centers suffices if **all** its surviving branches are excluded.
3. For a site joined to both ends of a known unit edge, cover its full circle of radius √3/2. A known third vertex of an equilateral face supplies the reference direction. Use the four rational quadratic arcs and their subdivisions from `fans.py`. Positive weights place an arc in the convex hull of its three control points. A ball around the middle nominal control with radius the maximum of the three center distances plus the corresponding uncertainties encloses that hull.
4. For two free angles, take the product of two such circles and bisect the angles alternately. In the first case sweep R918 and R1491 about R565–R346 and R565–R919, then solve for R1490. In the second sweep R919 and R1490 about R565–R347 and R565–R918, then solve for R1491. Each solve retains both signs.

All enclosures use integer arithmetic. An inconclusive test or the subdivision depth limit never certifies a branch. Each contradiction uses only necessary conditions on a completion. This bounds the size of a repair around the current fit. It leaves larger refits and the infinite problem open.

### Two folds trade places

This comparison concerns the first fit with R565 open.

Measure a pair of consecutive folds by the larger of the two distances between opposite vertices. For faces OAB, OBC, OCD the score is max(|A−C|, |B−D|). Each distance equals √3 times the sine of half the hinge opening, with zero denoting a shut fold. This follows by intersecting the two unit spheres centered at the endpoints of the hinge. Both opposite vertices lie on the resulting circle of radius √3/2.

There are 616 complete stars and seven consecutive triples at each. Of those 4,312 triples, only two can ever score below 0.02. The verifier rules out all others by bounding at least one chord above 0.02 throughout all nine paths. It uses the constant coefficient and the norm of the remaining coefficients first, then the squared-distance and adaptive time bounds in `exclude` if needed. The two remaining ordered links are as follows.

| Center | A, B, C, D | Score at pose C | Halfway from C to D | Score at pose D |
|---|---|---|---|---|
| R534 | 1409, 1410, 869, 535 | (0.0157, 0.0160) | (0.0116, 0.0119) | (0.0143, 0.0146) |
| R566 | 1493, 1494, 921, 567 | (0.01308, 0.01313) | (0.01308, 0.01313) | (0.01308, 0.01313) |

At R566 the two separate chord bounds (0.00223, 0.00229) and (0.01308, 0.01313) hold over the entire paths. At R534 the three entries use exact predictor evaluation at 1/3, 2/3 and 1 on the Chebyshev interval, with the correction allowed at both endpoints of each chord. Continuity gives **at least two ties for the tightest pair on every path** between C and D. This locates two examples for studying nearly shut folds. It supplies no repeatable continuation by itself.

### Three fits, every pair of stars

**Every pair of fifth-ring stars occurs together on some verified sheet.** We have three placements of the labeled sixth disk with exactly one tip deleted. Each supports all nine motions through its own four marks, with the same seven pins and the same trajectories through ring three. Each has 1,624 vertices, 2,238 faces, 816 changing sites and clearance above 0.002. The missing stars are distinct.

| Only gap | Absent tip | Rows refitted from the first placement | Adaptive separation tests |
|---|---|---:|---:|
| R565 | R1490 | Base | 82,595 |
| R566 | R1494 | [123](open566.json) | 82,608 |
| R567 | R1496 | [97](open567.json) | 82,528 |

The two new fits were found by tracing the last collision after a refit near R212. Removing one private tip from the affected star let R565 close while keeping every star outside the three. In the [viewer](https://proofs.mino.mobi/seven/explore/#frontier), select **Open R565**, **Open R566** or **Open R567**. Each button loads a separate fit. There is no claimed motion between them.

**Proof.** For each alternative start again with the base physical map, delete the indicated tip, remove the labels being replaced and install the replacement rows in order. R1490 is among the replacements. All predecessor, determinant and marked error checks above apply. For efficiency the two sets of auxiliary rows share a single triangular system. The second physical map does not inherit the first alternative's replacements. The checker verifies all physical edges through the predecessor sets, counts complete links and runs the separating projections independently on each face list. All three use the same depth bound 13 and the same correction allowance 0.00001.

Any chosen pair of stars misses at least one of R565, R566, R567. Use the sheet with that gap. Equivalently, all 382 other stars and any two of these three coexist. This does not imply that the triple coexists with the other 382. The missing tips cannot simply be copied between fits.

### One branch always hits the star of R212

For each placement take the two neighbors of the missing tip other than the parent, in increasing label order. The first root uses the positive cross product in this convention. The six strict piercings below hold over all nine paths, including an additional displacement up to the indicated radius at **each** old vertex. These radii are sufficient bounds, not optimal values.

| Gap | Root | Piercing edge | Pierced triangle | Radius |
|---|---|---|---|---:|
| R565 | + | R1490–R1491 | R128, **R212**, R347 | 0.007 |
| R565 | − | R918–R1490 | R7, R13, R27 | 0.007 |
| R566 | + | R921–R1494 | **R212**, R347, R566 | 0.0002 |
| R566 | − | R921–R1494 | R347, R919, R1492 | 0.0002 |
| R567 | + | R922–R1496 | **R212**, R213, R348 | 0.0001 |
| R567 | − | R567–R1496 | R346, R918, R1489 | 0.0001 |

The same ball and orientation argument as for R565 proves the rows. R212 is a common location of a blocking face in this family. There is no deduction that R212 itself has to move, or that another fit cannot evade all three crossings.
