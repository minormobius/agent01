# A shrinking fold through four rings and 111 of 147 fifth-ring closures

31 December 2026 · Computer-assisted proof draft for independent audit · [Six additional closures](long_straight_53.py) · [Two-point completions](long_straight_double.py) · [Full-patch audit](long_straight_audit5.py)

**Result.** An injective facewise affine unit patch in three dimensions has **548 vertices, 1,289 edges, 742 triangles and 196 complete seven-stars**. It contains the entire radius-four disk centered at 5. All 147 boundary edges carry their fifth-ring triangles, and **111 of the 147 former boundary vertices have complete stars**. The opposite tips of the two triangles on edge 5–34 can be arbitrarily close in this same combinatorial patch.

| Fifth-ring step | Complete | Remaining |
|---|---:|---:|
| Shared tips across old boundary edges | 147 | 0 |
| Stars needing one additional vertex | 53 | 3 |
| Stars needing two additional vertices | 58 | 33 |

This is a partial fifth ring for the shrinking-fold problem. Finishing the disk would add 69 vertices and 105 faces, bringing it to 617 vertices and 847 faces. Neither the singular reference itself nor a sequence of larger finite disks automatically gives an infinite injective sheet.

## Construction and checks

Start with the [47 one-point closures](long_straight_fix159.md) and the 147 bridges in that construction. Use both the explicit positive sample and the interval construction about P′ of coordinate radius 10⁻⁸. All uses of that neighborhood retain the earlier unit and strict central sign conditions. These are two independent checks of the construction. The interval version applies to the continuous family for all sufficiently small positive opening parameters by [coupled completion](long_straight_sprout.md#solving-two-disks-together). The earlier identity gives 1.26 k < |30−33| < 1.28 k along the family. No claim is made for the full positive parameter interval through this final patch.

The [first data file](long_straight_53.json) rebuilds 35 sites and adds six. It records two-anchor circle projections with guides in 10⁻¹⁰ units and three-anchor unit-sphere intersections with a branch sign. The verifier checks the earlier neighbors at every step and requires every claimed change to be strict.

| New center or centers | Fourth-ring sites changed | New private labels |
|---|---|---|
| 203 | none | 426 |
| 114 | 112,113 | 427 |
| 184,187 | 185,186 | 428,429 |
| 35 | 35,36,43 | 430 |
| 157 | 156,157,158 | 431 |

The other 25 changes are to fifth-ring sites. The replay checks 30,723 face pairs and 31,186 partitions involving a changed or new point. All unchanged pairs retain their earlier separation. Every one of the 56 sites with one gap still has two real final sphere intersections before collision tests.

For each selected two-point gap let t be its center and a,b its bridge tips in increasing label order. Project the indicated guide in 10⁻¹¹ units onto the unit circle intersection for t,a, obtaining u. Take the given three-sphere branch for t,b,u to obtain v. Add the faces (t,a,u), (t,u,v) and (t,b,v). All new edges are unit by construction. The [second data file](long_straight_double.json) has 58 rows. No old positions change in this step. The replay checks 113,883 additional pairs and 115,304 partitions. The last successful site, 150, came from a finer angular search on the remaining gaps.

For a separate check, label the original fourth disk against the standard tiling. Generate the entire radius-five combinatorics afresh. Whenever a triangle introduces a vertex across a labeled edge, require exactly one unused opposite label in the target. Verify all images, injectivity of the vertex labeling and nonrepetition of faces. At the explicit positive sample check all edges and all 274,911 face pairs and 280,670 partitions directly on the integer grid, without rescaling the central slit.

## What is blocked

With the fourth disk **and the six indicated bridge tips fixed**, the three remaining one-point gaps are individually impossible. The [replay](long_straight_53.py) verifies strict segment-triangle intersections for both sphere branches at each site. Each test uses just the indicated fan and an edge or triangle of the fourth disk. In particular removing all of the two-point completions cannot fix these three gaps.

| Center | Fixed bridges | Positive branch | Negative branch |
|---|---|---|---|
| 27 | 294,295 | 95–196 pierces (27,295,X) | 11–29 pierces (27,295,X) |
| 29 | 296,297 | 296–X pierces (2,8,17) | 296–X pierces (0,13,14) |
| 170 | 351,352 | 54–55 pierces (170,351,X) | 186–187 pierces (170,352,X) |

Here X is the candidate last point, taking the centers in the order t,a,b. The tip pairs are disjoint, so preserving the fourth disk would require moving at least three bridge tips. The tests leave open whether varying those angles alone suffices.

The 33 remaining two-point gaps are

    22 28 36 97 100 105 108 110 115 116 118 125 126 129 137 149 155
    156 160 163 168 169 175 176 181 183 186 191 192 202 212 227 230

These are search residuals. No impossibility claim applies to them.

## Replay and next question

Run from this directory with assertions enabled and the Python standard library.

```sh
python3 -BS long_straight_disk4.py
python3 -BS long_straight_transfer.py
python3 -BS long_straight_support.py
python3 -BS long_straight_gates.py
python3 -BS long_straight_sprout.py
python3 -BS long_straight_gaps.py
python3 -BS long_straight_fix159.py
python3 -BS long_straight_double.py
python3 -BS long_straight_audit5.py
```

For the direct coordinates use `p, f = add_fans(*next(controls()), rows)` with the imports and JSON load from the audit script. The first 315 faces are the fourth disk, the next 147 are the bridges. Faces for the one-point completions follow, then those for the two-point completions. This labeling makes it possible to release a small set of sites and check all pairs involving their new positions.

The next targeted question is whether 27 and 29 can both close while their shared neighbor 28 changes and the adjacent fans at 10,11,14 refit. The [two-angle exclusion at 159](long_straight_fans.md#why-159-fails-even-in-isolation) gives a way to prove that a fixed set of anchors is insufficient before searching larger refits. At 170 the analogous inner fan goes through 53 and 54. For the full problem a transferable repair must still control both separation and the size of propagated changes at unbounded depth. The [exponential support bound](moving_support.md) rules out uniformly bounded numbers of changes per ring in a continuous deformation about a moving vertex.
