# Which individual fans already need two old moves?

1 January 2027 · Computer-assisted proof draft for audit

[One-move replay](long_straight_single311.py) · [Additional witnesses](long_straight_single311.json) · [Free tips and the combined lower bound](long_straight_free311.md) · [311 and 302 constructions](long_straight_relay311.md)

Allow the entire sixth ring to be rebuilt. Starting from either of the two fifth disks with 0 < k ≤ 10⁻⁶, even **one** of the following full stars requires changes at **at least two** of the first 617 labels.

    387 413 445 504 524 525 532 533 568 569 571 596

On the first add 593. Among the centers excluded with the old labels fixed, the only remaining one-change possibilities on either family are listed below. Each reflection by itself gives a valid new fifth disk. The checker confirms nonzero displacement and separation of all 1691 affected face pairs for each flip on each disk. Attaching the desired fan is still open.

| Desired star | Only possible old label to change | Fixed anchors of that label |
|---|---:|---|
| 383 | 439 | 99, 282, 438 |
| 429 | 558 | 183, 337, 559 |
| 484 | 452 | 229, 266, 453 |
| 484 | 484 | 144, 258, 485 |

## Proof

For each center the [free-tip cover](long_straight_free311.md) gives a set of old labels that cannot all remain fixed. Suppose just one old position changes after alignment. Its label must occur in this set. The union over the centers contains 249 labels on the first disk and 222 on the second.

With every other label fixed, four affinely independent neighbors determine the site uniquely. For a site with three noncollinear neighbors the only alternative is its reflection in their plane, by the three sphere equations. The checker first eliminates positions with four independent anchors or a strict edge through triangle witness after reflection. This leaves eight possible labels across the union on each disk.

At the following five center and label pairs, try the required reflection and rerun the free-tip cover on the resulting coordinates. This is sound even if the reflected old faces would already conflict. Any valid completion must pass all the same unit and nonintersection tests.

| Center | Reflected label | Product nodes |
|---|---:|---:|
| 387 | 479 | 14276 |
| 504 | 490 | 25244 |
| 525 | 558 | 16944 |
| 568 | 535 | 1192 |
| 571 | 492 | 7496 |

At 387 use a new witness list because reflecting 479 changes the available bridge angles. The other four use the original lists. All five covers close on both disks. The remaining candidates give exactly the first table. The per-center costs may overlap and should not be summed. For the combined requirements the weighted proof gives 13 and 11 old changes.

Run `python3 -BSu long_straight_single311.py --fine` with assertions enabled and a C++20 compiler. Omit `--fine` for the 40-bit turn grid. The next constructive test is to search for a full fan at 429 with both tips free after the certified flip at 558. A flip at 558 alone is already excluded for 525. For a joint repair, test 429 and 525 together before restoring other sixth-ring fans.
