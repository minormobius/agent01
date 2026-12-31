# 503 complete stars and seven remaining local obstructions

31 December 2026 · Computer-assisted proof draft · [Full verifier](long_straight_271.py) · [Joint choices](long_straight_271.json) · [Individual decisions](long_straight_140.py) · [Refit and certificates](long_straight_140.json)

**All 385 bridges and 271 intervening fans coexist.** The resulting rooted patch has 1,441 vertices, 3,382 unit edges, 1,942 triangles and 503 complete stars. It works continuously for every 0 < k ≤ 10⁻⁶ in the shrinking construction, with the fourth disk unchanged. The full sixth disk would need another 184 vertices and 298 triangles.

A separate exact test frees every sixth-ring position and asks about one center at a time. Among the 147 gaps that require a single extra vertex between the two bridge tips, exactly 140 are individually possible. Only **234, 251, 268, 278, 312, 319 and 345** are impossible at all pairs of bridge angles. All seven were already blocked in both earlier placements.

| Fifth disk | One-vertex fans together | Two-vertex fans together | Total together | Impossible one-vertex centers even after removing every other new triangle |
|---|---:|---:|---:|---:|
| [First bridge solution](long_straight_193.md) | 57 | 136 | 193 | 24 |
| [Twelve repairs](long_straight_261.md) | 99 | 162 | 261 | 12 |
| Sixteen repairs | 103 | 168 | 271 | 7 |

The final column is an exhaustive local classification on each particular fifth disk. The exhibited totals are lower bounds for simultaneous growth. No classification of the 238 two-vertex gaps with both angles free is claimed. The 114 unfinished centers here comprise 44 one-vertex gaps and 70 two-vertex gaps. Of those 44, 37 admit a solution on their own.

## Changing the fifth ring

Begin again at [all 385 bridges](long_straight_385.md). Keep the twelve target stars of the [earlier refit](long_straight_unlock6.md) and add four more. The extra segments used for discovery were as follows.

| Center | Fifth-ring positions released |
|---|---|
| 304 | 540, 541 |
| 344 | 342, 343, 344, 407, 408, 464, 465, 568 |
| 354 | 354, 355, 356, 404, 456, 458, 459, 609, 610 |
| 244 | 346, 347, 405, 466, 567 |

I selected the repair at 244 by testing whether an individual solution for 241 would survive. The final choice also opens 291, which had become blocked in the [previous comparison](long_straight_free6.md). Protecting an individually possible center during search can avoid trading one obstruction for another.

The simultaneous solve changes 77 fifth-ring positions relative to the 385-bridge disk. Its 202 active labels comprise those 77, 109 tips and 16 closure vertices. It uses 460 equations and 90 anchors. The same [weighted right-inverse argument](long_straight_unlock6.md) gives maximum input error below 0.000037 and maximum output bound below 0.000337. The initial refit passes 292,701 affected triangle pairs with 5,668 overlapping boxes.

For joint growth, reproject 94 tips still incident to just one face, then use 87 one-vertex and 168 two-vertex choices. The guides have scale 10⁹. The [same verification as for 261](long_straight_261.md) checks 1,200,846 affected pairs, including all vertex partitions for 12,985 overlapping boxes. The rooted sixth-disk identification and star counts are checked from the resulting faces.

## What a repair must change

**Follow-up.** The [fourteen-position bound](long_straight_14edits.md) resolves the small-angle issue below and eliminates all fifteen ten-position candidates. The following calculation records the earlier bound and a control for the unfactored test.

The sixteen seed closures and 124 individual witnesses give the positive cases. The latter pass 420,856 affected pairs. The negative cases use the [full two-circle test](long_straight_locks6.md). Six reuse witness lists from the previous disk and the checker re-evaluates every sign. The changed neighborhood at 345 uses new witnesses.

At least **ten of the first 617 labeled positions** must change to close the seven obstructions, even allowing changes in the inner rings. As before, every exclusion requires a change in its support. The verifier adds 8,242 sets of four noncoplanar neighbors and 685 tests of a reflected position against a disjoint simplex. It branches on the first changed label of an unmet requirement. It verifies that nine changes never suffice and lists all budget-ten sets satisfying these necessary conditions.

Only **15 candidate sets** remain at ten, all containing **252, 396, 528, 532, 533 and 571**. The other four labels consist of one pair from each row below. Every combination occurs in the list.

* (234,386), (234,590), (590,591)
* (278,447), (282,548), (444,445), (446,447), (598,599)

These are combinatorial candidates. There is no existence claim at ten. The next target is 319. Every candidate moves 528 while fixing its three neighbors 213, 319 and 529. Thus its only alternative is reflection in their plane. The [trial witnesses](long_straight_528.json) avoid all other potentially changed labels. Their interval replay **remains incomplete** near parameters 0.0000275 and 0.564479, both on chart +1 with side −1. The first unresolved box need not be the only one. To reproduce the failure with the seed q,g below, use the following diagnostic separately from the proof.

```python
from pathlib import Path
import json
from long_straight_repair6 import reflected
from long_straight_locks6 import exclude, edges

f = g[:847]
w = reflected(q[:617], 528, [213, 319, 529], edges(f))
exclude(w, f, json.loads(Path("long_straight_528.json").read_text()))
```

An exclusion here with the same restriction on labels would eliminate all fifteen candidates. A successful local placement would still need simultaneous repairs elsewhere.

## Reproduction

After the [fifth disk](long_straight_disk5.md) run `python3 -BS long_straight_271.py` here, without optimization. The command checks both conclusions. Use `q, g = improve(*complete(*repair(*start())))` for the sixteen-star seed and `grow(q, g)` for the full placement. The first 617 labels and 847 faces are the underlying fifth disk. The [two earlier disks](long_straight_compare6.py) have a separate replay.

This result rules out preserving the present fifth disk forever. It leaves open the search for a repeatable extension with further changes, as well as the global existence question.
