# Every consecutive triple at a cost of at most one earlier star

31 December 2026 · [Verifier](long_straight_backfill.py) · [Guide changes](long_straight_backfill.json) · [The 229 with the previous row intact](long_straight_triples.md)

For each chosen integer height on the infinite translating strip, prescribe **one** three-star interval in the 233-center row. All 231 choices are possible independently at spacings of at least eight. The first eight bands agree. The rows of 2, 5, 13 and 34 remain complete. The row of 89 stays complete in 229 cases. The two additional witnesses each leave one center with five of its seven faces.

| Requested interval | Template | Earlier center with five faces | Missing vertex | Three neighbors in order |
|---|---|---:|---:|---|
| 9424, 15250, 15251 | 169 | 5824 | 15248 | 5824, 15247, 9423 |
| 15250, 15251, 9425 | A | 3599 | 15249 | 3599, 9423, 9424 |

Apply the integer edits to the indicated template through band ten, deleting the null entry. The new vertices are exactly the union of the requested fans. The replay constructs the points by unit sphere intersections, enumerates induced faces and counts incidences. It checks both new states together with the previous 35 against the common base, within each state and in all 1,369 ordered products at offset eight. A common vertical span strictly below nine separates larger offsets.

## A quantitative lower bound for repairing each witness

Even moving **every** retained vertex a little cannot restore the two missing faces. In the first witness at least one coordinate of a retained vertex must change by more than 0.001. In the second the bound is 0.002. Coordinates are measured in the displayed frame with edge length one. These are local bounds on these witnesses. There may be other placements with all 89 stars.

Let the three neighbors be a, b, c in table order. Write u = b − a, v = c − a and n = u × v. The common unit sphere intersections are

    m = (|u|² (v × n) + |v|² (n × u)) / (2 |n|²)
    x = a + m ± n sqrt((1 − |m|²) / |n|²).

Subtracting the squared distances fixes the projection m onto the plane of u and v. The remaining equation fixes the two possible signed heights. The verifier bounds both denominators and the radicand strictly away from zero throughout each coordinate box.

| Vertex | Sign | Radius per coordinate | Retained triangle | New triangle |
|---:|:---:|---:|---|---|
| 15248 | + | 0.002 | 15249, 9424, 24673 | 5824, 15247, 15248 |
| 15248 | − | 0.001 | 2226, 1375, 3601 | 5824, 15247, 15248 |
| 15249 | + | 0.005 | 15250, 24674, 39925 | 3599, 15249, 9424 |
| 15249 | − | 0.002 | 5808, 15206, 9397 | 3599, 15249, 9424 |

Independently enlarge all coordinates of the three neighbors and the retained triangle by the indicated radius. Compute x with outward rounding. For each row an edge of the retained triangle crosses the relative interior of the new triangle. The [five signed volumes](long_edge.py) have a common strict sign, so both segment weights and all three triangle weights at intersection are positive. This holds even without imposing the other unit constraints. Taking the smaller radius for the two branches proves the stated bounds. More specifically, repairs on each branch must move a neighbor or a vertex of that branch's retained triangle beyond its listed radius.

Run with assertions enabled.

```sh
python3 -BS long_straight_backfill.py
```

The next search can force a move on the six specified vertices for each branch before fitting the rest. The goal is to preserve all 89 and then make overlapping requests compatible in one placement. The simultaneous record here remains 178 of 233. Infinite growth across the width is open.
