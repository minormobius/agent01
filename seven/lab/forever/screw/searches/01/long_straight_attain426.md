# Six old changes suffice for 426, 568 and 569 together

2 January 2027 · Exact finite constructions for independent audit

[Three-star verifier](long_straight_attain426.py) · [All bridges](long_straight_across426.py) · [Turns](long_straight_across426.json) · [Lower bound](long_straight_local426.md)

## A sharp minimum

Fix either [reference fifth disk](long_straight_gain322.md), any
0 < k ≤ 10⁻⁶. Compare labelled positions after any common rigid
alignment. In an injective facewise affine unit placement with
**426, 568 and 569 all complete**, the minimum number of changed old
positions is **six**. This holds counting either the 165 positions
in [R](long_straight_local426.md) or the entire set of 617. It still
holds if all 385 bridge triangles are required.

The lower bound is the earlier theorem on R. For the upper bound
use zero-based row 18 of the [288 alternatives](long_straight_sixcore569.json)

    E = {308,414,534,535,572,573}.

This leaves the whole star at 426 exactly where it was. The
[four-change exchange](long_straight_equal322.md) had to lose it.
With all bridges we attain precisely

    (C minus {344,470}) union {568,569}

among labels 232 through 616, where C is the original set of
complete centers there. This preserves 322 and 317 respectively.
The number six is sharp for the required three stars. Whether six
changes can give a strict gain in C ∪ {568,569} is open.

## The motion

Use the [two circle charts](long_straight_angles.hpp). For a turn
about o–j from k, set u = j−o and v = k−o in position coordinates.
The ray from o is

    u/2 + d ((1−z²)(v−u/2) + 2z u × v)/(1+z²).

Both initial rays are unit and u·v = 1/2. This rotates the
perpendicular component and keeps the two unit edges. Use the
following signed parameters in hundred-millionths. Each closing
site has unit distances from the three listed anchors. Choose the
negative cross-product sign in the displayed order in all three rows.

| Turn | Axis | From | d | 10⁸ z | Close | Ordered anchors |
|---:|---|---:|---:|---:|---:|---|
| 534 | 207–313 | 534 | −1 | −56738281 | 535 | 207,534,314 |
| 308 | 202–201 | 308 | +1 | 18066406 | 414 | 201,308,307 |
| 573 | 202–309 | 203 | +1 | 41113281 | 572 | 202,573,308 |

In particular the last root uses the **new** 308. Turning both
ends of the chain through 572 allows 534 to use the opposite
semicircle. The fifth disk has nine triangles incident to E.
The three turns and three closing roots enforce every changed edge.
The lower endpoints of all six squared displacements are positive.

For the short witness use the earlier [two fans](long_straight_attain568.py)
at 568 and 569, sharing one new bridge. Copy the two tips and two
interior vertices at 426 from the reference. There are 628 vertices,
1,488 edges and 861 faces. All 232 central stars and exactly the three
specified other stars are complete. Each reference passes 19,527
affected face pairs and a separate audit of all 370,230 pairs.

## Extending to the complete bridge ring

Start afresh with the same three turns on the fifth disk. Keep
the reference bridge and fan labels, deleting only the interior
vertices of 344 and 470 and renumbering the remaining interiors.
Use the [29 rows](long_straight_across426.json) in the
[ring refit convention](long_straight_ring329.py). The 14 B rows
turn tips. Six S and nine D rows close the 13 refitted and two new
centers. The full witness chooses its own angles at 568 and 569.

For discovery, keep the earlier exchange near the shared bridge,
then work along 309–573–572–308–414–307 and 314–535–534–313.
When fitting a center, any tip already used by its neighbor stays
put. Close double fans with a free first internal turn and check
both signs for the last point. Discard any choice that cuts earlier
faces. Only the final rational parameters enter the proof.

For each witness **all** tabulated parameters, including the
three old ones, can vary independently by ±10⁻⁶ in z. The full fit
therefore allows 26 simultaneous variations. The verifiers enclose
the closed boxes, check the center prescription separately, identify
every face in the sixth disk and use the [all-pairs audit](long_straight_audit145.py).
This includes its rescaling at the unchanged inner fold.

| Disk | Full stars | Vertices | Edges | Faces | Pairs | Overlapping boxes | Partitions |
|---|---:|---:|---:|---:|---:|---:|---:|
| 322 | 554 | 1,502 | 3,555 | 2,054 | 2,108,431 | 33,551 | 49,597 |
| 317 | 549 | 1,492 | 3,530 | 2,039 | 2,077,741 | 32,935 | 48,861 |

    python3 -BSu long_straight_attain426.py
    python3 -BSu long_straight_across426.py

The earlier lower-bound check is a separate input. The next issue is
whether 470 or 344 can be recovered without a compensating loss.
Neither a repeatable extension nor a global impossibility follows.
