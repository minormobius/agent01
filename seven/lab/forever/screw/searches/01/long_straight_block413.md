# At the minimum price of 413, both 292 and 305 must go

2 January 2027 · Computer-assisted theorem for independent audit

[Verifier](long_straight_block413.py) · [Integer projection](long_straight_block413.cpp) · [Labels and contacts](long_straight_block413.json) · [Three-change construction](long_straight_attain413.py) · [Current disks](long_straight_gain326.md)

On either 326/323 reference, at any 0 < k ≤ 10⁻⁶ and after any
rigid alignment, count displacements among the 77 old positions
in `region`. Require an injective facewise affine unit placement
of the fifth disk with 413 complete. All other old positions and
the **whole sixth ring** may be chosen freely.

* The minimum count is **three**. The only possible triple at
  this cost is **305,413,542**, and it works.
* At that minimum **neither 292 nor 305 can be complete**.
  Keeping even one of them while completing 413 costs at least
  **four** among the 77. Attainability at four remains open.

Both reference disks already have 292 and 305 complete. The 77
avoid all [fourteen previous changes](long_straight_remaining325.md).
Thus this bound also applies when those are entirely released.
It overlaps the supports of the 15/13 calculation. Adding the new
inequality to that linear relaxation still rounds up to 15/13.

## Five possible triples

Replay the left calculation of [the earlier cost-three proof](long_straight_six413.md).
Use the shortened contact list for 413, its erasure of 292 and 385,
and the turn of 434 with 435 free. The first two free-fan tests
take 48,644 and 33,330 visits. The turn projects to 539 cells
with 24 discarded leaves and the enclosing fan tests take 134,766
visits. Inside the original 42 labels, 172 checked implications
rule out two changes in 70 calls. At budget three in the 77,
all three changes must therefore lie in the 42. The larger region
allows 258 implications and leaves five triples in 118 calls.

One is 291,292,385. The first two must be the reflections in
105,106,551 and 106,107,434 respectively, by the three fixed
unit distances at each. Then edge 105–291 pierces face 107,292,434
independently of 385. This leaves four continuous cases.

## Project the old geometry before considering new tips

Each remaining triple has a pivot a on the full circle about oj
through the original a. Its two neighbors v,c must be unit sphere
roots on (o,a,k) and (j,a,l) in that order. Here k in a table
heading denotes a vertex label. Test the five affected triangles
oja, oav, okv, jac and jlc against old faces on the respective
labels in `axes`, and against one another where relevant.

| a | o,j | v,k | c,l | Old leaves discarded | Grid intervals retained |
|---:|---|---|---|---:|---:|
| 291 | 106,105 | 385,292 | 551,550 | 65 | 554 |
| 292 | 106,107 | 385,291 | 434,435 | 100 | 6,757 |
| 304 | 198,197 | 413,305 | 541,540 | 72 | 570 |
| 305 | 198,199 | 413,304 | 542,543 | 107 | 491 |

Use both [rational circle charts and the paired determinant test](long_straight_free311.md).
Zero turn is included for each old pivot, with no cancellation
of its displacement. A metric impossibility discards both signs
of the corresponding root. Each unresolved sign is kept unless
an independent test already excludes it. The four bits encode
(++),(+−),(−+),(−−) for v,c. Subdivide down to 1/32768.
The following are necessary **closed enclosures** in those units.

| a | Chart | Signs | Enclosure | Subintervals | 413 product visits |
|---:|---|---|---|---:|---:|
| 291 | T+ | −− | [−434,120] | 5 | 205,064 |
| 292 | T+ | +− | [−107,434] | 5 | 207,750 |
| 292 | T+ | −− | [7846,14062] | 17 | 562,682 |
| 304 | T+ | −+ | [−454,116] | 73 | 1,706,664 |
| 305 | T+ | +− | [−90,216] | 73 | 3,154,532 |
| 305 | T− | −− | [−23504,−23264] | 2 | feasible in part |

For each subinterval enclose a and reconstruct both signed roots
with the [sphere equations](long_straight_threeangles.py). On T+
allow both tips at 413 to turn independently on 413–304 and
413–305 from 198. Turn the first interior about 413 and the first
tip from 304. Try both roots for the remaining interior. Use the
original 413 list with twelve more contacts for pivot 304 and
nine more for pivot 305 at lower endpoints ≥205. The [full fan
cover](long_straight_free311.cpp) rejects every T+ case, including
the entire second band at 292.

## Why the surviving band cannot keep either neighbor

On T− split at −23376. The two tests below use only old faces and
the single indicated star in each case. The [two-angle cover](long_straight_price569.cpp)
ranges over the full independent circles of both tips and both
possible interior roots. In particular no position on the new
413 fan is supplied to either test.

| Center | First axis, origin | Second axis, origin | Visits on the two intervals |
|---:|---|---|---:|
| 305 | 305–413, 198 | 305–542, 199 | 2,528 and 1,590 |
| 292 | 292–385, 106 | 292–434, 107 | 2,748 and 2,682 |

Both tests close. For the control in the opposite direction,
discard the sixth ring and use T− at −0.71526772 for 305, with
both negative roots. The [witness](long_straight_attain413.py)
completes 413 on both actual fifth disks. It verifies nonzero
displacements at all three labels, checks 8,465 affected face
pairs including 227 overlapping boxes, and gives 621 vertices,
1,472 edges and 852 faces on each.

## Replay

    python3 -BSu long_straight_block413.py --parallel
    python3 -BSu long_straight_block413.py --parallel --fine

The two grids use 40 and 44 fractional bits. Remove `--parallel`
for a single worker. The verifier checks equal input enclosures
on the 77 labels and identical incidences before reusing a cover
across disks. Final transfers and 547 change no fifth-disk
coordinates. Projection and fan counts agreed at both precisions.
The positive-chart runs were checked in batches, matching the
173 input boxes and contact lists in the replay. The 40-bit batch
used a stricter cap of 60,000 visits per box, with maximum 59,296.

The next question is whether one extra old displacement can
recover both stars. These finite restrictions alone impose no
bound on the number of changes in an unrestricted construction.
