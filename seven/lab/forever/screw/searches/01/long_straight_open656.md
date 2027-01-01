# Twenty-eight simultaneous stars and an exact bridge cost

1 January 2027 · Computer-assisted construction and local obstruction for independent audit

[Turn restriction](long_straight_tip656.md) · [Verifier](long_straight_open656.py) · [28-star turns](long_straight_open656.json) · [Remaining singles](long_straight_cuts656.json) · [Original dense sheets](long_straight_refit314.md)

## Result

For every 0 < k ≤ 10⁻⁶ on either reference family, complete the following 28 stars simultaneously.

    314   330 through 342 inclusive   408 409 429 464 465 470 471
    508 509 522 523 534 535 536

* Relative to the fifth disk of 314 or 305 the minimum after rigid alignment is **four old changes**, even if all 385 bridges are required. The sites are 330, 410, 509 and 558.
* Relative to 311 or 302, require 383 and 484 as well. The minimum for these 30 stars is **six old changes**, also with all bridges required. The extra pair 439 and 484 works for the full bridge ring. For the local 30-star problem 439 and 452 also work.
* Fix this particular placement of the fifth disk and the 28 stars starting from 314 or 305. Exactly **eight more bridge tips outside the patch** must change from their reference positions to obtain the whole bridge ring.

The first two lower bounds are inherited from the [four-star and six-star obstructions](long_straight_four429.md). For the upper bounds the replay checks the local constructions separately, then installs the 28-star construction directly on both dense sheets. Those sheets already retain 383 and 484 with the two additional old changes from the earlier [refit](long_straight_refit314.md). The installed patch still leaves both complete. This construction restores 332 and 341 together with 429 and adds 470. There is a cost elsewhere on the boundary.

## Construction

Use the [old turn at 330](long_straight_dense429.md) at −1670/2048 with both positive sphere roots, and return 558 to the earlier root. Start with the [four-star data](long_straight_attain429.json) and just the first three [331 rows](long_straight_band331.json). Append all 53 rows of the new file in a single pass. In particular 333 and 523 share the same tip 724. Every bridge or first inner turn is a rotation from an explicitly checked triangle. All turn parameters in the rows are in signed hundred-millionths. Every S or D row supplies the final sphere sign. These operations prove the unit equations. Incidence and all face pairs are checked as in the [previous audit](long_straight_audit145.py).

The [necessary interval](long_straight_tip656.md) suggested looking near zero on T− about 408–342 from 179. The chosen value for 656 is **−0.00798087**. The other missing star, 341, required changing the adjacent turns of the 338 and 339 fans. Sampling them jointly favored T+ at 897 from 471 and negative T− parameters near −0.85 at both tips from 409. The new turn at 338 reached back to the old 336 bridge on 428. Refit 335 and 336 as well. No numerical sampling result enters the proof.

| Local placement from 311 / 302 | Vertices | Edges | Faces | Pairs | Overlapping boxes | Fine partitions |
|---|---:|---:|---:|---:|---:|---:|
| 28 stars | 697 | 1,651 | 955 | 455,535 | 13,315 / 13,313 | 20,776 / 20,774 |
| 30 with 439 and 484 | 705 | 1,669 | 965 | 465,130 | 13,398 / 13,396 | 20,930 / 20,928 |
| 30 with 439 and 452 | 705 | 1,669 | 965 | 465,130 | 13,510 / 13,508 | 21,042 / 21,040 |

## Fitting all 385 bridges

The 28 fans specify 38 distinct bridge tips. On the dense reference sheets each of the following **additional** tips has a strict edge through a face if left at its original position, independently of every other outside tip.

| Reference | Eight forced changes |
|---|---|
| 314 | 696, 798, 799, 801, 873, 913, 945, 947 |
| 305 | 696, 799, 801, 873, 913, 919, 920, 947 |

The driver checks each witness separately with temporary label 697. Both endpoints of each base edge are unchanged. The eight rotations per sheet in BRIDGES suffice. Every one of the 46 tips is separated from its former position, and the other 339 are reused. There are 13 or 14 previous fans still absent after refitting. This gives an injective partial sixth disk with both newly required stars, **11 and 12 fewer completions overall** than the respective starting sheets.

| Starting sheet | Completions | Total stars | Vertices | Edges | Faces | All face pairs |
|---|---:|---:|---:|---:|---:|---:|
| 314 | 303 | 535 | 1,472 | 3,476 | 2,005 | 2,009,010 |
| 305 | 293 | 525 | 1,452 | 3,426 | 1,975 | 1,949,325 |

## What remains

Relative to 314 the missing stars are

    308 309 310 311 313 329 343 346 351   426 520 537 572

Relative to 305 they are

    308 310 311 313 316 329 343 346 351   426 520 526 572 573

On each sheet the first nine are singles. With the fifth disk and the new bridge positions fixed, **each of the nine is impossible** even allowing every sixth-ring fan interior to move. The two incident tips and the center determine at most two roots. For 329 and 343 on both sheets and 316 on the second there is no real root. For all others both signs pierce an edge or face using only the old disk, bridge triangles and the proposed fan. See the checked contact lists. The last label in the construction plus one is the proposed vertex in each test.

Allow the tips to change but keep the fifth disk. For each single at least one tip in the union of its two incident tips and the bridge tips in its witnesses must change. The verifier selects disjoint sets proving **at least six and eight bridge changes** respectively to recover all nine. If the 38 patch tips stay fixed this becomes **at least seven and eight**. These costs are measured from the new placements. Do not add them to the earlier cost of eight from the reference sheets.

The next test is forced on both sides. With the patch fixed, 313 must change 696, 329 must change 850 and 343 must change 957. Start with the entire free circle at 696 against fixed 833, then refit 311 with that same 696. A new choice of the 28-star patch remains possible if these tests fail. Neither a full sixth disk nor an induction to arbitrary depth follows.

Run from this directory with assertions enabled.

    python3 -BSu long_straight_tip656.py --fine
    python3 -BSu long_straight_open656.py
