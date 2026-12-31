# Fourteen changed positions are necessary on the sixteen-repair disk

31 December 2026 · Computer-assisted proof draft · [Verifier](long_straight_14edits.py) · [Certificates](long_straight_14edits.json) · [Reflection at 528](long_straight_528.py)

Fix any member of the [503-star construction](long_straight_271.md), with 0 < k ≤ 10⁻⁶. An injective unit placement completing all seven obstructed fans must differ at **at least fourteen of the first 617 labels**. Comparisons are in common coordinates. This allows changes anywhere on the old disk, including its center. The sixth ring is completely free. The proof only uses the seven individual fans, so it applies in particular to any placement of the full sixth disk.

## Removing the ten-change candidates

Every [earlier candidate](long_straight_271.md#what-a-repair-must-change) moves 528 while fixing 213, 319 and 529. The three unit spheres allow only the original position and its reflection through the plane of these neighbors. We can now verify the [angular exclusion](long_straight_528.json) at 319 after this reflection. Both possible final points fail in each of 228 terminal rectangles.

Here is the detail needed at very small bridge angles. Let u and v be the unit rays to a boundary neighbor and the old opposite vertex. On chart +1 the new ray A satisfies

    A − v = x ((u − 2v)x + 2s (u × v)) / (1 + x²).

At x = 0 the new and old labels would coincide. For positive x, an oriented volume involving both can subtract the old column from the new and drop the positive factor x/(1+x²). The signs used in the [paired contact test](long_straight_locks6.md#exhausting-the-two-circles) are unchanged. The sorted determinant keys always use an old label as origin. When both new tips qualify, both column operations are valid in the same determinant. Interval tests can thus reach x arbitrarily close to zero. The additional calculation is a fallback in the joint test. It leaves earlier checks unchanged.

If 528 moves, either a neighbor moves or some other position used by this proof must change. Adding this implication excludes all fifteen old candidates at ten. Exactly 45 candidate sets remain at eleven under this intermediate test.

## Multiple proofs of the same obstruction

For each center, one proof may use an obstacle that another proof avoids. A repair must invalidate **each** proof. The new data give nine more proofs on the original coordinates and two after reflecting 567 or 415. The latter give conditional requirements just like the one at 528. Each proof checks the triangle incidences, the two entire circles and both roots of the last point. Only the actual labels used in its determinants and link are charged. For instance the four new proofs at 234, 251, 312 and 319 at the start of the file each use only three fifth-ring positions, the center and its two immediate boundary neighbors.

Combine these requirements with the original seven, 8,242 four-neighbor implications and 685 reflection tests. For a budget of fourteen, partition on the nearest changed layer. Force one site in that layer and hold all earlier layers fixed. The other sites on the chosen layer are still free. The [branch search](long_straight_cost6.py) closes all cases through radius four with 1,520, 2,805, 3,649, 35,436 and 394,098 nodes respectively. With these 232 sites fixed it closes budget thirteen in 7,235 nodes and lists **630** sets at fourteen in 34,199 nodes.

Each set contains **(532,533) and (564,565)** plus one pair from each of these five rows.

* (234,386), (234,590), (590,591)
* (251,507), (506,507), (570,571)
* (278,447), (282,548), (444,445), (446,447), (598,599)
* (528,529), (584,585)
* (244,393), (292,385), (346,405), (434,435), (551,567), (566,567), (568,569)

The verifier checks equality with the entire Cartesian product. These are necessary conditions. Feasibility at fourteen would require the actual geometry. For instance 533 can turn around 205–312 but 532 must remain unit distance from 205, 311 and the moving 533. This gives a one-parameter test before checking the new fan at 312.

The [three-angle follow-up](long_straight_swing.md) excludes all 630 sets and raises the lower bound to sixteen.

## Replay

After the [fifth-disk prerequisites](long_straight_disk5.md), run `python3 -BS long_straight_14edits.py` here without optimization. This includes the original 140 positive and seven negative individual decisions, the 528 step and the new lower bound. Simultaneous growth has a [separate replay](long_straight_271.py). The estimate concerns repairs of this particular family. It gives no universal obstruction to growing a different disk.
