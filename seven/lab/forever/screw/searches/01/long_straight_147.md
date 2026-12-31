# A complete fifth disk with an arbitrarily narrow central fold

All **147** centers of the fourth ring now have seven faces each. Together with the inner stars this gives an injective unit placement of the entire radius-five disk about 5, with 617 vertices, 1,463 edges, 847 triangles and 232 complete stars. The outer cycle has 385 vertices. Of those, 147 have three incident triangles and 238 have two.

The point of this construction is the central fold. Vertices 30 and 33 on opposite sides of edge 5–34 can approach each other arbitrarily closely while the disk stays injective. The limiting placement itself identifies them.

## A sharp repair relative to the 146-star controls

Keep the labeling of [the preceding disk](long_straight_146.md). The [four-angle bound](long_straight_chord.md) proves that at least two of its fourth-disk positions have to change to complete the star at 28, even allowing the entire fifth ring to move. **Two suffice** at each control.

1. Reflect 29 through 11,14,191. Choose the positive three-sphere branch for 28 about 11,27 and the new 29. Both displacements exceed √2. This sets the new link endpoints before any fifth-ring angles are chosen.
2. Refit 380,287,574,575 on the segment near 22 and 23. This avoids a collision encountered in the search with the triangle (22,23,287). No necessity claim is made for this particular refit.
3. Rebuild 614 and 295 beside 27. Insert the new 615 and 616, then solve for 296 against 28,29,616. Rebuild 602,297,607,608 to keep the neighboring stars complete.

Thus eleven existing fifth-ring positions change in addition to 28 and 29. The three new faces are (28,295,615), (28,615,616) and (28,296,616). Every previous combinatorial face survives. Minimality refers only to the number of changed fourth-disk sites relative to the specified starting placements.

## Verification

The [recipe](long_straight_147.json) uses the [circle guides and three-sphere signs](long_straight_122.md#reusable-verification). The [replay](long_straight_147.py) reconstructs the two controls and checks the shortfall before applying the repair. On each it tests 19,205 affected pairs using 19,404 strict separations. The unit equalities hold by construction, with the already placed neighbors checked at every step.

On the explicit sample at k = 10⁻⁶, the rooted identification finds all 617 vertices and all 847 faces of the standard disk. A second separation test from the final coordinates alone passes **358,281 pairs and 364,910 partitions**. On the interval control, separation of unchanged pairs is inherited. Its input box of radius 10⁻²⁰ around P′ includes the [coupled family](long_straight_sprout.md#quantifiers) for sufficiently small positive k by continuity. The central star stays fixed throughout the outer repairs. The [central identity](long_straight_slit.md) gives 1.26 k < |30−33| < 1.28 k. These checks alone do not fill the parameter interval up to the explicit sample.

Run `python3 -BS long_straight_147.py` with assertions enabled after the [baseline checks](long_straight_111.md#replay-and-next-question). To reuse the explicit coordinates and faces take `p, f = next(complete())` from the replay.

The next questions are how large an inner perturbation admits completion and which of the 385 boundary edges can accept a sixth-ring triangle. The earlier blocked edges show why successive finite completions alone do not imply unbounded continuation.
