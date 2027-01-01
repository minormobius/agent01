# A sixth disk costs at least five old moves from the second 144

1 January 2027 · Computer-assisted proof draft for independent audit

[Verifier](long_straight_refitfive.py) · [Second 144](long_straight_return239.md) · [Two-pair exclusion](long_straight_pair600.md) · [Three remaining pairs](long_straight_last334.md)

Take any member of the second 144-single family with 0 < k ≤ 10⁻⁶. Require the fifth disk, the bridge at 232–387 and full stars at 233, 235, 236, 378 and 240. At least **three** old labels must move inside a set of 105. Adding 326, 333, 334 and 337 costs two more on a disjoint set. Thus every complete sixth disk requires at least **five** old changes after any rigid alignment. All new positions are free.

## The third move at 240

Two different sets must each contain a changed site.

* The [72-label exclusion](long_straight_pair600.md) applies because all its positions are unchanged in the second 144. It frees both pairs 592–593 and 600–601.
* For 240 alone, take the old sites in the 240 [contact rows](long_straight_trade240.json) together with 125, 126, 240, 593 and 600. Holding these **28** fixed at the second placement rules out every 240 fan. Sweep both tip circles with both final signs using the [integer verifier](long_straight_triad334.cpp). This takes 197 terminal boxes on each grid. This test uses the new position of 593.

Take the previous [97-label set near 240](long_straight_joint240.md), the 28 and labels 3, 7, 32, 55, 79, 177, 592. Within these 105 labels enumerate the possible supports of size at most two. Require both hits above, all available four-neighbor pins and the earlier pin witnesses. If 479 moves there must be another change in the 74-label set by the earlier reflection exclusion at 233. The enumeration visits 185 states and leaves just two local pairs.

| Pair | Site forced to reflect | Unchanged anchors | Edge piercing an old triangle |
|---|---|---|---|
| 240, 600 | 240 | 125, 126, 593 | 348–467 through (125,240,593) |
| 241, 601 | 241 | 126, 127, 392 | 127–241 through (125,239,592) |

Neither contact depends on where the other member of the pair goes. This proves the third change.

## Consequences at the two budgets

The 105 are disjoint from the [91 labels near 334](long_straight_last334.md). Hence at five total changes from the second placement, three must be in the 105 and the other two must be 520–521, 522–523 or 560–561, subject to the four angle ranges in that note.

For the original 144 the bound remains seven. At equality the 91 are also disjoint from the union of 144 old labels used to restrict the first five changes to [66 possibilities](long_straight_joint240.md). Consequently there are at most **198 supports** for a complete sixth disk at that budget. This is a necessary list. No seven-change completion is claimed.

Run `python3 -BSu long_straight_refitfive.py --fine` here with assertions and a C++20 compiler. Add `--chain` to replay the earlier dependencies. The next target is the three-change enumeration inside the 105, in parallel with the four remaining angle ranges near 334. These results concern specific starting disks and leave the infinite tiling open.
