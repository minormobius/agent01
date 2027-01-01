# Four independent exchanges cover the five missing singles at exact cost nine

1 January 2027 · Computer-assisted proof draft for independent audit

[The 142-fan reference](long_straight_fiveleft.md) · [All 16 combinations](long_straight_switch142.py) · [Instructions and crossings](long_straight_switch142.json) · [Coupled 233/234 proof](long_straight_pair233.py) · [Contacts](long_straight_pair233.json)

Fix any member of the 142-fan family, 0 < k ≤ 10⁻⁶. Hold its 617 old positions fixed. Require all 385 bridge triangles and the complete stars at **233, 234, 334, 354 and 375**. Among the previously completed 142 single fans, **exactly nine must be disrupted at minimum**. A fan is disrupted if it is dropped or at least one of its three new positions changes. A change to an unused bridge tip is free.

The attaining patch has 141 full single fans. It keeps 133 of the original triples unchanged, refits three and drops six. It fills all five missing singles. The two assignments share **360 bridge tips** and exactly the same fifth disk. Between them every one of the 147 single centers is complete somewhere. Finding one assignment with all 147 remains open.

## Construction

The table gives four independent choices. Any subset can be applied to the reference. Each refitted or added single uses two new tips on the incident unit circles and a final signed unit sphere root. Extra tips in the saved rows have root sign zero and only their bridge is used.

| Complete | Drop | Refit | Changed tips | Minimum disruptions |
|---|---|---|---:|---:|
| 375 | 376 | — | 2 | 1 |
| 334 | 333 | 337 | 4 | 2 |
| 233 and 234 | 235 and 378 | — | 6 | 2 |
| 354 | 352 and 355 | 322 and 353 | 9 | 4 |

The checker verifies the reference and all fifteen other combinations, including interference between exchanges. Eight assignments have 142 singles and eight have 141. The last row determines which size occurs. Applying all four leaves **235, 333, 352, 355, 376 and 378** open. The check of that assignment has 55,315 affected pairs and 972 overlapping boxes. The 133 untouched fans retain their original anchors.

## Lower bound

Each of the following rows is a necessary condition. In a row, keeping the specified triples at their reference positions prevents completing the target. The conditions allow the rest of the patch to be rebuilt. For 352 we use the required bridge across 609–610 as well.

| Target | At least one of these triples must be disrupted |
|---|---|
| 375 | 376 |
| 334 | 326 or 333 |
| 334 | 326 or 337 |
| 334 | 331, 333 or 337 |
| 233 alone, also 234 alone | 235 |
| 233 and 234 together | 236 or 378 |
| 354 | 322 |
| 354 | 353 |
| 354 | 355 |
| 354 with the 609–610 bridge | 352 |

The three requirements for 334 have empty total intersection, so they cost at least two. The two requirements for the pair 233/234 are disjoint and cost at least two. The four singletons for 354 cost four. Together with 376 these groups give nine. The construction attains each cost separately and every sum for a subset of the four rows of the construction table.

The [circle and sphere tests](long_straight_fiveleft.md) give the single-fan exclusions, including three checks at 334 with 908, 577 and 806 terminal crossing boxes. The two additional arguments below explain why a free bridge and a pair of free fans can also be ruled out. Parameters use the [signed tangent half-angle convention](long_straight_paths.py). A chart is written (chart sign, parameter sign, lower and upper absolute parameter in thousandths). All intervals are closed enclosures.

### A bridge forces the fourth disruption at 354

Retain only the triple at 352. For a complete fan at 354, measure the tip across 354–610 from 168. The circle tests and the two-root test at 354 leave only (−,−,125,223). Independently, the tip across 609–610 measured from 168 must lie in (−,+,228,672). These two triangles share 610.

From 610 take rays A, B to 354 and its tip, and C, D to 609 and its tip. The four alternating maximal minors of the matrix with columns A, B, −C, −D all have the same strict sign, verified on 14 subrectangles. They give a dependence with positive coefficients. A positive combination of A and B equals a positive combination of C and D. The vector is nonzero since each pair makes a 60 degree angle. Scaling it down gives a point in both relative interiors. Thus even a freely chosen bridge cannot save this fan while 352 stays fixed.

### The last edge at 233 pierces a face at 234

Retain just the two triples at 378 and 236. The joint tests allow the following rays, in the stated order.

| Center | First bridge | Second bridge | Final root |
|---|---|---|---|
| 233 | to 386 from 109, (−,−,800,907) | to 553 from 110, (−,+,72,149) | positive |
| 234 | to 386 from 109, (−,−,654,909) | to 590 from 115, (−,+,302,350) | either |
| 234 | same | to 590 from 115, (+,−,714,800) | negative |

For sign restrictions the checker accepts a box only when the tested root has the allowed strict orientation or a crossing is certified. It also checks the complements of all the displayed ranges.

Put the origin at 233. Write r for the final ray from 233 and d for the position of 234. Cover the two-parameter rectangle at 233 by 36 rectangles, evaluate the positive root on each, and take a single coordinate box containing all r. This removes the two parameters at 233 from the remaining search.

Write the tested face at 234 as (d, d+a, d+b). In the first 234 row take a toward the second bridge tip and b toward 590. In the other row take a toward the first bridge tip and b toward the final negative root. In both cases the following five numbers have the same strict sign within each tested box.

    d · (a × b)
    (r − d) · (a × b)
    r · (d × a)
    r · ((d + a) × (d + b))
    r · (b × d)

The first two put the plane crossing strictly inside the edge from 0 to r. The last three give strictly positive barycentric coordinates after dividing by their sum. The first face takes one interval test and the second takes 99. Thus both completions together force a change at 236 or 378, in addition to the independent change at 235.

## Replay and scope

Run `python3 -BSu long_straight_switch142.py` from this directory. The proof uses integer outward enclosures and exact unit constructions. The search that supplied the choices is unnecessary for replay.

Nine counts affected original fans. The attaining exchange sacrifices six stars. A full sixth disk would have to refit the affected fans while keeping every center complete, then close the double openings as well. A useful next test is whether 354 and 355 can coexist with **both** triples free on this fixed fifth disk. The fourth obstruction above assumes a fixed triple at 352. None of these exclusions applies to arbitrary fifth disks.
