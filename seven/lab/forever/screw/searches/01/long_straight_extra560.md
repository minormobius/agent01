# Old contacts at 210 and the missing bridge at 334

1 January 2027 · Necessary conditions for independent audit

[Classification and scope](long_straight_choices429.md) · [Replay](long_straight_extra560.py) · [Bridge test](long_straight_turns429.cpp) · [Single fan test](long_straight_triad334.cpp)

For either of the [314 and 305 sheets](long_straight_refit314.md), suppose exactly three old labels change in order to complete 429 while keeping 333, 334 and 337. The following table tightens two of the candidate triples. The same calculation allows the changes in the disjoint supports L and H described in the earlier classification. Every number in the angle columns has denominator 2048.

| Moved labels | Turn and chart | Sign at the companion | Necessary interval |
|---|---|---|---|
| 558, 560, 561 | 560 about 186–334 from 187 on T− | − at 561 | [−20,358] |
| 522, 523, 558 | 523 about 188–333 from 187 on T− | + at 522 | [38,348] |
| 522, 523, 558 | same | − at 522 | [964,1115] |

## Proof

In each case reflect 558 through 183, 337, 559 as required by the old neighbor constraints. Repeat the old angle screen, first with the original 77 labels, then adding 90, 210, 211, 317, 526 and 527. The six additional coordinates are fixed under the hypotheses. For instance the old face 90–210–211 can obstruct the motion of 561. Together the old contacts cut the T− range of 560 from [−443,358] to [−20,358]. They leave the T+ range [−1466,−1459].

At each unresolved mesh cell with enclosed roots, try each required bridge separately. For 560 these are the tips on 334–560 and 334–429. For 523 use 333–523 and 333–429. Turn the tip from the opposite old vertex and test it against all old faces in the enlarged set. Reject a cell only when an entire tip circle is ruled out, covering both signs on both semicircles. The test has ten subdivision levels. Unresolved roots or tip arcs keep the possibility. This removes the entire T+ branch at 560. For 523 it removes five intervals on the negative side of T−.

To remove the **whole** negative side at 523, enclose the original T− interval [−172,−60] in one calculation. Repeat the two-angle fan test for 334, omitting every contact involving 522, 508, 509, 512 or 513. No coordinate of 522 is needed. Both bridge angles range over all charts, and both signs for the final sphere intersection are tested. The 334 cover closes with 1,117 leaves, including 38 factored tests.

A second restriction comes from 337. On [3,35], [35,36] and [36,38] use the tighter enclosure of the original 558, justified by the [two-root argument](long_straight_refit314.md), and omit the same four labels and 522. With both angles free, the 337 cover closes in 4,383, 4,383 and 4,400 leaves. The endpoint 38 can be discarded as well. The table keeps it for a closed outer bound.

## Replay

    python3 -BSu long_straight_extra560.py
    python3 -BSu long_straight_extra560.py --fine

The verifier checks the previous mesh before adding contacts, including a control using the original turn and sphere sign. An interval in the table need not contain any feasible repair. The remaining ranges still need the coupled tests.
