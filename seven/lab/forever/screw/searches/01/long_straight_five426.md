# Keeping 426 raises the cost of 568 and 569 to at least five

2 January 2027 · Computer-assisted lower bound for independent audit

[Exact four-move fit](long_straight_gate426.md) · [First 25 exclusions](long_straight_keep426.md) · [Verifier](long_straight_five426.py) · [Two-angle calculation](long_straight_five426.cpp)

Fix either reference fifth disk under [322 or 317](long_straight_gain322.md)
for any 0 < k ≤ 10⁻⁶. After any rigid alignment, count unequal old positions
in the [137-label region](long_straight_keep426.md). Allow all other
positions to move. In an injective facewise affine unit placement of the
fifth disk with the indicated stars completed, the bounds are

| Stars required | Cost among the 137 positions |
|---|---:|
| 568, 569 | Exactly 4, attained even with all 385 bridges |
| 426, 568, 569 | **At least 5**, even with all other bridges optional |

Thus the loss of 426 is universal at the minimum cost for 568 and 569.
It persists if all four moving labels can be chosen anew. The result
does not establish that five suffice or exclude a different fifth disk.

## Last two supports

The previous screen leaves just indices 12 and 15 of the
[27 four-sets](long_straight_choices568.json). Both move the ends of
the same bridge. Let o = 176. Use the following labels.

| Index | a | b | t | d | J | L | r | q |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 12 | 344 | 407 | 569 | 568 | 177 | 343 | 345 | 175 |
| 15 | 345 | 566 | 568 | 569 | 175 | 567 | 344 | 177 |

The four moving positions are a,b,t,d. First turn **t** about o–r
from q, then **d** about o–t from r. Both circles are exact because
o,r,q and o,r,t are equilateral. Solve a from o,d,J, then b from
J,a,L, admitting both sphere signs at each step. This parameterizes
every possible realization of the six affected old faces

    o r t      o t d      o a d      o J a      J a b      J L b

The centers are distinct by injectivity. If a sphere enclosure fails,
retain the possibility unless an impossible distance was proved.
For each accepted root intersect the enclosure twice with the
[unit sphere identity](long_straight_seven413.md). After each step
test all available affected faces against each other and the induced
old faces on the fixed part of the region.

For a turn with axis vector u and initial ray v, the positive chart at
signed parameter z gives the initial position plus

    D = ((u − 2v) z + 2 u × v) z / (1 + z²).

The negative chart gives the far axis endpoint minus v minus D. Intersect
these expressions with the standard [rotation formula](long_straight_free311.md).
The positive chart at zero would identify t with q or d with r. Therefore
the [scaled determinant](long_straight_gate426.md) is valid for both old
turns even on intervals incident to zero.

## Computation

Use both signed halves of both charts. Bisect the first angle down to
width 1/512, stopping early on a forced contact. For each surviving
interval sweep the entire second circle, stopping on exclusion or at
the same width. In case 15, 32 cells have the positive a sign and
14 more have the first parameter below −278/512 on the negative chart.
Subdivide each of these 46 cells into 8 × 8 and repeat the old checks.
All are excluded.

Both reference disks still pass the old projection. The verifier inverts
the two reference turns by interval arithmetic. For v and w the old and
new rays perpendicular to the axis and s the sign of v·w, the formula is
z = s (u × v)·w / (s v·w + 3/4). The cells containing the unaltered
reference have indices (39,47) and (−261,−30) respectively.

| Index | Second-angle tests | Coarse cells | Final cells | Charts | First indices | Second indices |
|---:|---:|---:|---:|---|---|---|
| 12 | 4368 | 703 | 703 | +,− | 22…40 | 28…101 |
| 15 | 11502 | 1034 | 988 | −,+ | −278…−218 | −33…−10 |

An index i denotes [i/512,(i+1)/512]. For each first interval, group
the second intervals from left to right in bands of total width at most
4/512, filling gaps. Now **forget a and b**. Retain no contact using
either of them. Require only the fan at t, with bridge tips over t–r
and t–d free. Apply the [three-angle test](long_straight_free311.md)
including both signs for the last point. On an unresolved band bisect
the second interval if it exceeds 1/512, otherwise bisect both intervals.
A failed subdivision at the depth limit aborts the verifier.

| Index | Fan required | Certified bands | Product visits in successful covers |
|---:|---:|---:|---:|
| 12 | 569 | 196 | 2684542 |
| 15 | 568 | 329 | 2267152 |

This eliminates the remaining two supports. Neither calculation requires
the second fan or compatibility of its shared tip with the first.

## Replay

    python3 -BSu long_straight_five426.py --fine --chain

Omit the chain flag to take the preceding reductions as inputs. Omit
the fine flag for 40 fractional bits instead of 44. One calculation
covers both families after the verifier checks the common incidences
and identical enclosures on the 137 positions.
