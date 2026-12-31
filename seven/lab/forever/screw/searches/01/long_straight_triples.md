# Three consecutive stars with eight common bands

31 December 2026 · [Replay](long_straight_triples.py) · [Integer guide changes](long_straight_triples.json) · [All adjacent pairs](long_straight_neighbors.md)

**229 of the 231 possible starting positions** now admit three consecutive full stars while retaining the earlier complete rows of 2, 5, 13, 34 and 89. Every construction agrees through band eight. At integer heights spaced at least eight apart, choose any of these 229 requests independently on the infinite translating strip.

The remaining two requests overlap on the same pair.

| First | Middle | Last |
|---:|---:|---:|
| 9424 | 15250 | 15251 |
| 15250 | 15251 | 9425 |

The central pair 15250, 15251 already closes, and so does each flanking pair. A common placement of all four would answer both requests. The two triples could also have separate witnesses. There is no exclusion for either triple.

## Proof by a finite family

The [178-star state](long_straight_more.md) contains 147 of the requested triples. The data file supplies 82 other triples in 34 further placements. The first label of a run determines the next two from the intrinsic rim order. For each run we take the union of all three fan vertex sets. The middle fan shares a different rim triangle with each neighbor. Thus there must be exactly four new rim triangles per prescribed triple in the supplementary placements. Both copies of each shared tip are represented by the same vertex with a single guide.

The [common verifier](long_straight_neighbors.py) reconstructs each state with exact unit edges, recomputes the set of full centers and checks every required incidence. The first eight bands match across states. Separation is checked within every state, against the repeated base, and across all 1,225 ordered products at offset eight. A joint vertical span below nine handles greater offsets. The vertical filter in the [spacing check](long_straight_restore.py) only skips pairs already separated by a strict coordinate inequality. Boxes touching the limiting plane are retained.

The search started from the two shorter requests inside each triple. For several hard cases, shifting a previously closed triple by one rim position gave a better initial state. New candidates were also found by temporarily removing old rim vertices, requiring the three requested stars and then refitting the missing vertices. The intermediate search states are unnecessary for verification.

```sh
python3 -BS long_straight_neighbors.py
python3 -BS long_straight_triples.py
```

Along the strip, independent choices at different heights can realize any sequence of the covered requests. At one height we still need joint compatibility across the row. Further growth in depth also requires preserving separation through successive refits.
