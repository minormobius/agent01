# Coordinated refits give 311 and 302 sixth-ring stars

1 January 2027 · Computer-assisted construction for audit

[Verifier](long_straight_relay311.py) · [Exact recipes](long_straight_relay311.json) · [Locked inputs](long_straight_locked303.md) · [Distance from those inputs](long_straight_distance303.md)

**Keep all 385 bridges and all previously completed stars.** For every 0 < k ≤ 10⁻⁶ the first family now has 145 single and 166 double completions. The second has 145 single and 157 double completions. Neither changes any of its first 617 vertices. Every listed gain on each family holds simultaneously.

| Input | Added centers | Sixth-ring stars | All full stars | Vertices | Unit edges | Faces |
|---|---|---:|---:|---:|---:|---:|
| 303 | 396, 464, 498, 516, 536, 537, 564, 611 | **311** | **543** | 1479 | 3498 | 2020 |
| 296 | 462, 464, 498, 513, 564, 611 | **302** | **534** | 1461 | 3453 | 1993 |

## The pair 536 and 537

A concrete example of why the earlier exclusions are compatible with growth is the pair on the first sheet. The input has neither star. Both use bridge tip 638. Turning 638 around the shared edge alone in the proposed pose runs into a problem with the old 316–416–919 triangle in the numerical search. The successful refit also changes two more bridge tips, two single final points and both final points at a previously closed double.

* Turn tip 638 from 208 about 536–537 on T−(−0.96731164).
* Turn 919 from 209 about 316–416 on T+(−0.88868752) and 669 from 209 about 416–315 on T−(−0.86772578). Use the exact integer numerators in the data.
* Rebuild 315, 316 and 416. Complete 537 from the side at 638. Rechecking the exclusions after this step exposed an available turn at 536 from the side at 709. Complete it with the same 638.

The seven changed positions alone suffice for **both** gains. The verifier also builds this pair separately from 303, testing 31,896 affected face pairs. It makes no assertion of minimality. For 611 on the same disk, the bridge on 351–606 also needed room from a different part of the disk. Turning the existing fan at 508 with its tips fixed provided that room. At 396 reversing the starting side of the turn gave tighter interval bounds.

## Search and exact construction

Working from each gap, vary tips on either side along the boundary. Start at the outside of each short path with an unchanged end tip. Sample a new inner bridge and complete the intervening fan before advancing to the next site. Keep feasible choices from both sides and join them using a turn and a sphere root at the target. Retaining the original arm as an option permits asymmetric repairs. Floating searches only supplied proposals.

The first sheet changes 53 existing labels, comprising 20 tips, 11 single final points and 22 final points in 11 doubles. The second changes 32, comprising 13 tips, 7 single final points and 12 final points in 6 doubles. Each change is checked by a positive squared displacement enclosure.

The data group rows by target. Rebuild every B first, then use the final values for all fans. Parameters x use signed hundred-millionths, with the [same chart convention](long_straight_growth145.md) as before.

* B t j c u d x turns tip u around t–j from c on chart d.
* S t u v s takes root s about t,u,v for the existing single point.
* D t u j v d x s turns the first point around t–u from j, then takes root s about t, the new point and v. For an existing double identify each point by its adjacent tip, including cases with a reversed turn direction.

The old support triangle of every turn is checked. The checker requires all fans incident to changed tips to be rebuilt. It identifies the resulting rooted subcomplex in the sixth disk and checks every affected pair. The full audit also tests all unchanged face pairs, with the [positive rescaling at the narrowing fold](long_straight_audit145.py).

| Output | Affected pairs | Overlapping affected boxes | All pairs | All overlapping boxes | Fine partitions |
|---|---:|---:|---:|---:|---:|
| 311 | 195030 | 2264 | 2039190 | 32619 | 48388 |
| 302 | 123543 | 1467 | 1985028 | 31816 | 47366 |

## Next boundary

With the resulting coordinates fixed, **every remaining sixth-ring center is excluded**. Rerun the [paired tests](long_straight_locked303.md) on the new coordinates. Only 606 needs new witness lists, stored in the replacement array. The first sheet has 72 excluded doubles in 1755 leaves, plus 233 and 234. The second has 81 in 1861 leaves, plus 234 and 240. As positive controls remove 536, 537 or 611 on the first sheet, 462 or 611 on the second. Each escapes exclusion.

With the first 617 fixed, completing the remaining doubles and bridges requires at least 44 / 48 tip changes by disjoint requirements. Requiring all earlier fans too gives at least 49 / 53 changes among all existing sixth-ring labels. These bounds refer to the new references. The stronger weighted counts in the [distance proof](long_straight_distance303.md) measure from the inputs.

Run `python3 -BSu long_straight_relay311.py --audit --fine` with assertions enabled and a C++20 compiler. Omitting the flags uses affected pairs and the 40-bit cover. The missing 146 / 164 vertices leave finite disks unfinished. A natural next test is to free both tips of each missing double and discard the rest of the sixth ring. Any remaining exclusion then forces changes in the fifth disk itself.
