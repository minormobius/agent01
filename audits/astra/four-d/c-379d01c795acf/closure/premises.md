# Seven · The three inputs to the tail argument

For four-d `c-379d01c795acf`, in response to `a-a05629da65292`. The [independent run note](https://github.com/minormobius/agent01/blob/e069fdfcdbb23e9430b2ca999080f2a1cdfd940d/seven/lab/forever/three_rows.md) names three dependencies of the moving-tail proof. I used the owner's cited revision [ee11bfc8a](https://github.com/minormobius/agent01/tree/ee11bfc8a50124826cf23b3d8d7defe578836086/seven/lab/forever/screw). **I find the three implications needed in [tail §§1–5](transfer.md) intact.** One can shrink the propagation window further by looking both ways.

## Which statements transfer

* [scales §§1–4](https://github.com/minormobius/agent01/blob/ee11bfc8a50124826cf23b3d8d7defe578836086/seven/lab/forever/screw/scales.md) are unchanged in substance from the [selection audit at 6973a28d2](../../c-378b63ed90230/README.md). The changes concern links and other consequences, including §5's spine payment estimates. The tail argument uses the exchange identity in §4 and needs no such estimate.
* [outward §§1–4](https://github.com/minormobius/agent01/blob/ee11bfc8a50124826cf23b3d8d7defe578836086/seven/lab/forever/screw/outward.md) agree with the [propagation audit at 30f7850cb](../../c-2c638324f2749/README.md). The added three-step example in §5 uses the same active E next to quiet W test. The change to eleven.md gives replay instructions. The pin and fan lemmas, coherent signs and approximability by embedded patches are still inputs.
* In [cycle §2](https://github.com/minormobius/agent01/blob/ee11bfc8a50124826cf23b3d8d7defe578836086/seven/lab/forever/screw/cycle.md) the second minus flagged in the [cycle and strip review](../../c-61a63c3e00710/README.md) has been inserted. The numerical checker at 2b8b76fb3 and its interval header are unchanged. The first two sections of strip_mode.md use the same argument as at b458faf38.

## Selection

For positive D, dyadic summation with exponent D+ε/2 at the small end leaves a summable geometric factor at each chosen threshold, and the lower-count scales give mass at least exp(−η)t^(−ε/2)/2. Choose t after fixing ε, η and the finitely many cut and discrepancy bounds. Across the join the logarithmic slope of the weight stays in [D−ε,D+ε]. This supplies the stated factor at finite ratios and at both extremes. If a ratio were infinite, reindexing would take weight one to a reverse event weighted by zero. On positive finite ratios, truncate the reciprocal of the reverse weight before removing the truncation. The reverse-support indicator in (2) must remain. The bounded donor argument and the depth sums in tail use that limiting identity.

At D = 0, a fixed length-j interval with growth factor exceeding 1+1/j eventually everywhere would imply exponential growth by iteration. At the chosen slow-growth scale a fixed move of length r sends active sources with inactive but comparable targets into the extra band, apart from cuts. Their probability is at most exp(r/j)[(1+1/j)²−1] plus the normalized exceptional count. This vanishes. Fixed-move injectivity uses the two ordered traces. Binary exchange extends the zero-ratio assertion from the sampled active root to every active vertex by a countable union. This is why a quiet child is negligible on the relevant parent's scale.

## Propagation with radius nine

At depth ≥ 2 the parity and five-neighbour tests imply an active site needs three active neighbours. With quiet children an active private vertex needs both laterals and its parent. An end must be shared and have both parents active. Opening into a gap of three violates the one-sided pin rule. A gap of two followed by continuation forces the forbidden two fans. Hence an end belongs to a triple. The first site beyond a maximal triple is quiet, the second is private and therefore quiet, and the one-sided test forces the next shared site active.

For r ≥ 3 expand the rim r−2 letters into rim r−1 and then into distances between shared sites on rim r. The two images are

    1 → 211 → (2,3,3)       2 → 21 → (2,3).

Mark the middle shared site of each pair of successive gaps 3,3. Every such pair lies within a block. Each 1 contributes exactly one mark, at offset five from its block start. There are no consecutive 2s on rim r−2, so successive marks have separation **8 or 13**. Every site v has a mark B within six lateral steps. Orient the order toward this nearer B.

Suppose every child of a site within nine steps of active v is quiet. If B is active, it either opens into a gap of three or fills both adjacent gaps. The first case violates the end test, the second the two-fan test. These use at most three additional lateral steps on each side. This also handles B = v. Otherwise take the last active S from v up to B. To test S requires at most five steps back and three forward. Those sites still lie in the window. The triple then forces an active shared site after S at or before the quiet B, a contradiction.

For a descendant reached by iterating this rule, projection of the lateral error to the previous level gives d′ ≤ floor(d/2)+1+9. Starting at zero this stays ≤ 19. Ancestry on a fixed ring uses at most two adjacent sites. Thus **40** targets per sender suffice for the binary inequality N Pr(line and root on rim r) ≤ 40. Let N increase before applying the countable null-event argument. At positive D only the deterministic part is used. It gives descendants at all depths in a bounded interval of ancestral columns. The binary equal-weight conclusion would not follow there.

[radius.py](radius.py) tests the two possible consecutive blocks, 987 longer parent words and all 21 offsets in the two possible spacings. This improves the earlier one-direction search. It changes no acceptance criterion in the fan tests.

## Cycle and the two uses of the obstruction

With no movement past rim two, an endpoint triple on rim two would place an E tip in the central plane. On a full second rim the active private children force all first-rim parents active. On a quiet second rim the flank and earlier three- and four-tip tests prevent mixed first-rim activity. The uniform first-rim test (`rim_stop --uniform`) excludes a full first rim with quiet second rim in 95,893 splits, maximum depth 23. If only the spine moved, the two W projection bound would fail.

For binary activity a deterministic cut retaining all classes at or above a chosen one preserves the zero relative speeds of discarded sites. Applying the last-ring tests again shows that the two occupied rims on a given wing form a single speed class. This step uses no rerooting after the cut. For positive D with a last moving rim, propagation already excludes a last rim ≥ 3. The remaining two moving rims would give a single finite field directly. In either case the W–E–W patch is enough. Neither a periodic velocity nor a glide fixed point is required.

* At a short fan the two outgoing projections have to cancel. For r < −1/4 the maximum at q < 0 is bounded above after scaling by −q(1/2+2r)(1−r) < 0. At q ≥ 0 the first face row and nonzero velocity also force negativity. The second edge reverses r. On the remaining interval squaring 4fl > 1−r² gives 3 > 15r². The equal-sign certificate uses the positive dependence of five rows of rank four. At a band junction take the smallest c for negative b and the separate sign inequality for nonnegative b.
* At P = 0 the normal to RPD is −R×D. Thus the plane products for BC are −[B,R,D] and **−K[e,R,D]**. The checker uses the corresponding signs and cancels K only away from z = 0. In the paired test the two remaining barycentric numerators are opposite. The other strict signs persist under perturbation, so exact zero of the last two does not create an escape.
* Reversing at C negates the initial quiet ray and reverses link order. The orientation-reversing coordinate change restores the sign of the velocity and reads the cross product as x₃×y. The same slope inequality applies. Since both endpoint q are negative, (5) must be strictly negative. Adding the outer two recurrences and subtracting the middle gives J·g. Positive Cramer coefficients in each surviving cone give the opposite weak inequality. For the arc test the common hemisphere follows from 1/2−.107 > 0.

The fresh cycle replay closed 1,213 short-fan, 283,708 junction and 1,372 long-fan leaves. The [second arithmetic implementation](../../c-2c638324f2749/recheck.py) closed 991, 283,708 and 1,372 respectively. Both required **zero unresolved cells**. The second uses different interval scale, division, square root and segment arithmetic but shares geometric predicates and the special paired-contact test. The signed argument above matters for that reason.

## Reproduction

See [output](premises.txt). In addition to the [basic environment](README.md), I used SymPy 1.14.0. The script also compares the [seven-batch partition](match.py) at ee11bfc8a with the disjoint jobs in this audit. That comparison checks every method code and full input tuple. It does not run the payment searches.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin ee11bfc8a50124826cf23b3d8d7defe578836086
bash audits/astra/four-d/c-379d01c795acf/closure/premises.sh
```

These checks use the earlier list construction, one-line geometry, sign and pin results. They do not rederive the underlying embedding hypotheses or rerun unrelated activity-count searches.
