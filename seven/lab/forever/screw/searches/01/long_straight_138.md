# The remaining centers lie on two short paths

The shrinking-fold construction now reaches **138 of 147** fifth-ring closures. All nine remaining centers belong to two disjoint paths in the fourth boundary cycle. The [verification](long_straight_138.py) checks the induced edges as well as the counts.

| Path | Centers missing one vertex | Centers missing two | Vertices still needed | Faces still needed |
|---|---|---|---:|---:|
| 191–29–28–27–108 | 29, 27 | 191, 28, 108 | 8 | 13 |
| 168–169–170–230 | 170 | 168, 169, 230 | 7 | 11 |

The partial disk has 602 vertices, 1,424 edges, 823 triangles and 223 full stars. It contains the fourth disk. Its first three rings keep their previous positions, including the arbitrarily narrow central fold.

## Construction

From the [122-star placement](long_straight_122.md), refit short contiguous segments of the fourth boundary together with their incident bridge tips and any affected fifth-ring fans. Start by closing 137, 202, 22, 36, 118, 156, 181, 212, 129 and 116. Then recompute the choices in the new geometry for 115, 125, 155, 163 and 97. Finally close 126 by moving 126 and 125 and rebuilding the local fifth-ring positions. A total of 193 existing labels are used for refits, including 50 fourth-ring vertices. The 16 new stars add 32 points.

For discovery, order the released vertices so that each has two or three neighbors already positioned. On a circle try angles around the projection of the old point onto the new circle. At a three-sphere intersection try both branches. After a collision record the labels in the two triangles. On exhausting the choices at a label, include its anchor dependencies and return the conflict to an earlier choice on which it depends. This prunes a numerical search and provides no proof of exhaustion. The [integer recipes](long_straight_138.json) suffice to reproduce the successful choices.

The [replay](long_straight_122.py) constructs exact unit edges in the listed order. The separation claim concerns the final patch. Intermediate refits need only determine the subsequent coordinates. It checks all 213,503 pairs affected by this batch with 216,144 strict partition tests on each of the same two controls as at 122. At the explicit positive sample the independent labeling and direct grid tests cover all 338,253 face pairs and 344,682 partitions.

Run `python3 -BS long_straight_138.py` with assertions enabled after the [earlier baseline](long_straight_111.md#replay-and-next-question). The script includes the 122-star construction. The family statement remains local for sufficiently small positive openings, plus the separate sample at k = 10⁻⁶. All nine residuals are search gaps. Their locations suggest trying very small rotations about current projected guides, especially near the close pair 48 and 167. The two paths need joint collision checks even though they are combinatorially disjoint. A repeatable extension with global separation remains open.
