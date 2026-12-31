# Three pairs rule out a sixth disk with the common fifth disk fixed

31 December 2026 · Computer-assisted proof draft for independent audit

[Angle and intersection checker](long_straight_pair6.py) · [Witnesses](long_straight_pair6.json) · [Repair bound](long_straight_paircost.py) · [Reflection data](long_straight_paircost.json)

**For every 0 < k ≤ 10⁻⁶, the [fifth disk admitting all 147 individual single gaps](long_straight_all147.md) cannot extend to a sixth disk.** This conclusion applies even when every sixth-ring position is free. The obstruction uses three disjoint pairs of centers. No pair admits both complete stars. Hence at most **144** of these singles can hold simultaneously. The [lower bound is 137](long_straight_137joint.md), with all 385 bridges present.

The fixed geometry matters. These results leave the unrestricted tiling problem open. Even a single change to the old geometry requires checking which exclusions survive.

## The forced bridges

A single gap has three old faces around its center t. To close the link we must put a new tip on each of its two boundary edges and join both tips through a last new vertex. For the indicated bridge in each row let u and v be unit rays from t to the other end and the old opposite, respectively. Every successful completion has its tip on the following arc, measured from t.

    u/2 + d ((v − u/2)(1 − z²) + 2s z (u × v))/(1 + z²)

| Center | Other end | Old opposite | d | s | Necessary z | Joint collision boxes | Empty boxes |
|---|---|---|---|---|---|---:|---:|
| 291 | 385 | 106 | − | − | [0.322, 0.372] | 203 | 6 |
| 345 | 569 | 176 | − | + | [0.005, 0.052] | 887 | 0 |
| 235 | 588 | 116 | − | − | [0.291, 0.422] | 16 | 4 |
| 236 | 589 | 116 | + | − | [0.755, 0.881] | 953 | 10 |
| 311 | 531 | 204 | − | − | [0.328, 0.344] | 354 | 0 |
| 344 | 407 | 177 | − | − | [0.166, 0.340] | 431 | 5 |

The rows give outer bounds. For the consecutive pairs **291/345, 235/236 and 311/344**, the bridge triangles intersect throughout the product of the two indicated arcs. This last calculation takes **2, 94 and 1** terminal rectangles respectively. The two triangles in each pair have six distinct labels. The [single-gap partition](long_straight_compat6.py) checks that the two prescribed tips per center are distinct across all 147 centers.

## Why every angle is accounted for

The four charts d,s ∈ {−1,+1}, 0 ≤ z ≤ 1 cover the full unit-tip circle since v − u/2 and u × v are orthogonal with the same norm. The [first filter](long_straight_gates.py) excludes the complement of the listed surviving intervals in the data for **both** edges. Each exclusion uses an intersection of a disjoint edge and face in the old disk plus the trial bridge. It encloses oriented volumes by quadratic Bernstein coefficients after clearing the positive denominator.

For the surviving pairs of rays A,B, put q = A·B. A unit last ray C must have A·C = B·C = 1/2. Equal rays violate injectivity. For q < −1/2 the sum of the two equations contradicts Cauchy–Schwarz. Otherwise the only possibilities are

    C = (A+B ± √((2+4q)/(1−q)) (A × B)) / (2(1+q)).

The [joint test](long_straight_paths.py) covers every remaining rectangle outside the claimed arc, sometimes excluding a whole range on the other edge first. It includes the double root when q = −1/2. Bounds use outward integer intervals. Each nonempty terminal rectangle requires an intersection proof for each root. In a paired test two edges or faces give complementary weak signs of one determinant with the other required signs strict. Equality still gives contact. Every test checks the indices of the edge and face against the actual subcomplex.

Two cancellations prevent lost signs near coincidences. On chart d = +1, z = 0 identifies the tip and the old opposite. With both labels in a determinant, subtract the old column and [remove the positive factor](long_straight_528.py) z/(1+z²). At 344, use the [two-coincidence calculation](long_straight_free6.md#the-exceptional-corner-at-344) on the first chart (+,−), x ∈ [0,0.024], and the second (+,+), y ∈ [0.680,0.740]. Here h = x + |y − 1/√2| ≤ 0.060. The two sides take 59 and 65 rescaled boxes, included in the 431. Only the positive root with a certified positive determinant needs the additional division. The other root retains its direct enclosure. The previous 344 control still takes 31 and 77 boxes.

## Consequences for refitting

For each pair collect all old labels used by either projection, including both sets of anchors. This gives 47, 43 and 37 sites in table order. The middle set is disjoint from the other two. Agreement on a whole set would preserve its proof, so a successful repair must change a position in each set.

In the same coordinates, mark the old labels whose positions change. A marked vertex with four noncoplanar neighbors must have a marked neighbor among those four. Three fixed noncollinear neighbors force any changed vertex to its mirror image. If that gives an intersection then a neighbor or a label in the intersection witness must also change. The [enumeration](long_straight_cost6.py) uses 8,240 four-neighbor and 210 reflection implications. Branching on the first changed label of an unsatisfied requirement rules out at most three changes in 663 nodes. Thus completing all six centers requires **at least four old positions to move**, allowing changes anywhere inside the disk. At budget four, 350 distinct sets satisfy these necessary conditions. Their geometric feasibility requires separate tests.

The 137 assignment is also inclusion maximal with its existing fans fixed. Its missing center 345 is excluded by 291 alone. For each of its other nine missing centers at least one [earlier obstruction group](long_straight_stuck6.md#the-exchange-conditions) survives unchanged, since none of those nine proofs requires the released 292, 305 or 345.

## Replay

After the [fifth-disk prerequisites](long_straight_disk5.md), run `python3 -BS long_straight_paircost.py` with assertions enabled. This reconstructs the common disk, verifies 23 seed and 124 separate closures as controls, checks all three pairs, and enumerates the repair requirements. To check only the pair exclusions after reconstruction run `python3 -BS long_straight_pair6.py`. The earlier control is `python3 -BS long_straight_free6.py`.

The next test is to decide which four-site sets admit the old edges, then to refit the six centers without losing their neighbors.
