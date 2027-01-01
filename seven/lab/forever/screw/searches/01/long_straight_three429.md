# Three changes are necessary near 429

1 January 2027 · Computer-assisted lower bounds for independent audit

[First reduction and constructions](long_straight_refit314.md) · [Two moving sites](long_straight_hinges429.py) · [Hinge cover](long_straight_hinges429.cpp) · [Retained stars](long_straight_three429.py) · [Joint cover](long_straight_triad334.cpp) · [Integer weights](long_straight_three429.json)

## Statement

On either fifth disk underlying the 311 and 302 constructions, for every 0 < k ≤ 10⁻⁶, take any rigid alignment and count changes of labelled positions. Allow **all sixth-ring positions to vary**.

* Completing **429, 333, 334 and 337** together requires at least **three** changes in the [77 old positions R](long_straight_pins429.json), even with arbitrary changes outside R. This also holds on the new 314 and 305 sheets since neither changed any position in R.
* Requiring 383 and 484 as well costs at least **five** among the first 617 labels. The free-tip supports at these two sites are disjoint from one another and from R. For comparison the three fans 383, 429, 484 alone have [minimum three](long_straight_single311.md).
* A complete sixth disk requires at least **14 or 12** old changes from the respective 311 and 302 inputs. The prior 13 and 11 bounds used only double fans. The improved costs also use 333, 334 and 337. On the 314 and 305 outputs, subtract the two old changes already made to get **at least 12 or 10 further** by the triangle inequality for the number of unequal labels.

No claim of attainability is made for these lower bounds. They restrict repairs from these families and do not answer the question for general fifth disks.

## From two pairs to one short interval

By the [previous reduction](long_straight_refit314.md), under a budget of two in R the changed set there is either {522,523} or {558,559}. Both are one-angle problems. The first site a turns about i–j starting at c, and b lies on the intersection of the unit spheres around i, a, k. Use the two signed half-angle charts T± of the [free-tip verifier](long_straight_free311.md). For b the positive sign points along (a−i) × (k−i) from the plane of the three centers.

| a | i | j | c | b | k | Necessary turn of a in thousandths | Sign of b |
|---|---|---|---|---|---|---|---|
| 523 | 188 | 333 | 187 | 522 | 332 | T−[40,180] | + |
| 558 | 183 | 337 | 184 | 559 | 338 | T−[−980,−790] or T+[700,764] | + |

The hinge cover checks every chart and both sphere signs against the 83 old faces supported on R. It accepts a box only if a disjoint edge and face necessarily meet, there is no real root, or the box is wholly contained in the indicated ranges with the specified root. Unresolved boxes must subdivide. There are 62 and 334 visits respectively. In this application a is a fresh free turn from c. Just as for a new tip, equality with c is forbidden by injectivity, so the positive-chart cancellation in the orientation test applies. No cancellation is assumed for b. Controls invert the turn and check the root signs on the current pair positions and on 558 before the old reflection.

Over the negative charts, repeat the 429 free-tip test with interval positions for the old pair. No bridge or final vertex is held fixed. The following covers succeeded on both families at both precisions.

| a | T− interval in thousandths | Subintervals | Product visits |
|---|---|---:|---:|
| 523 | [40,180] | 14 | 45168 |
| 558 | [−980,−940] | 8 | 58162 |
| 558 | [−940,−790] | 15 | 92392 |

On the last row omit every witness using 559. This leaves only a = 558 on T+[700,764].

## The three retained stars exclude the positive chart

Use the axes in the [triple argument](long_straight_triad334.md). All quantities below are in thousandths of the signed half-angle parameter. First enclose the entire remaining arc of 558 at once and discard all witnesses involving 559. The local covers leave the following necessary conditions.

* The 333 tip on 429 lies on T−[−180,−8]. Its other tip remains free.
* At 334 the first tip on 560 lies on T−[−20,393] or T+[−875,−750]. The second tip on 429 lies on T−[−180,−8]. Include extra edge and face contacts with the fixed old faces to verify this enclosure.

For the negative first chart at 334, the nested cover against 333 closes in 287 outer leaves and 53929 inner visits. For the positive first chart, split the remaining 558 interval into eight equal pieces. For every surviving pose of 334, two separate bridge tests at 337 exclude the **entire negative chart** on 428 and **T−[−800,−200]** on 558. The two exclusions together use 333 outer leaves. Thus a possible 337 must use the positive chart on 428 with the other tip outside that band.

Restore b = 559 on the positive sphere branch. Over [700,706], each of 120 subintervals has an old edge piercing an old triangle. Over [706,764], cover the restricted 337 fan on 232 subintervals. The two-angle test includes both final signs. It closes in 79348 leaves, with 2019 successful factored tests.

The same cancellation used at 334 now works at 337. Let u and v be the first and second tip vectors from 337, w the final vector and d the ray to 558. The unit vectors w and d both have dot product 1/2 with v. Thus w−d is perpendicular to v and w+d. With n = v × (w+d), whenever u·n is bounded away from zero,

    w − d = λn,     λ = (1/2 − u·d)/(u·n).

If λ = 0 two distinct labels coincide. Otherwise in determinants involving both labels cancel |λ|, testing all possible signs separately. The new `--wing` option uses this identity only for the 337 test with the 558 axis. All other invocations preserve the earlier behavior. This exhausts both candidate pairs.

## Combining the requirements

Use the [integer load checker](long_straight_distance303.py) with the original free-tip supports. The special key −429 denotes the requirement that the number of changes in R is at least three. Its weight contributes three times to the right side and once to each label in R on the left. Substitution paths are forbidden on this row. All ordinary clauses and pin inequalities retain their earlier interpretation. Summing the verified inequalities gives the following bounds, with W the number of changed positions among 617.

| Input | Rows | Distinct pins | Weight of R | Inequality | Consequence |
|---|---:|---:|---:|---|---|
| 311 | 389 | 740 | 30 | 62 W ≥ 837 | W ≥ 14 |
| 302 | 382 | 708 | 44 | 62 W ≥ 687 | W ≥ 12 |

Run `python3 -BSu long_straight_three429.py --fine --chain` here for the input reconstruction, earlier two-site reduction, hinge ranges, remaining triple, free-tip controls and both sets of weights. Omitting `--fine` selects 40 instead of 44 fractional bits. Omitting `--chain` tests just the positive arc after reconstruction. The construction audit is separate.

The next small problem is to classify three old changes at 429. In particular, moving 334 and its two boundary neighbors together would change the very axes of the cover.
