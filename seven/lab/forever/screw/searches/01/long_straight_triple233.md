# Three changes force the shared vertex 386

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_triple233.py) · [Cases](long_straight_triple233.json) · [Interval checker](long_straight_threechanges.cpp) · [Three-change minimum](long_straight_threechanges.md) · [47-site obstruction](long_straight_crossing.md)

**Theorem.** Fix a member of the 144-single family with 0 < k ≤ 10⁻⁶. Compare the 617 labeled old positions after any rigid alignment. If an injective facewise affine unit placement completes **233, 235, 236 and 378** and has a bridge across **232–387**, then either at least four old positions differ or the set of differences is one of

* **233, 386, 553**
* **234, 386, 590**

All new positions are free. Both triples contain 386, the old boundary vertex between 233 and 234. Each moves one of those centers and its other boundary neighbor. Neither triple is known to work. The theorem applies in particular to a full sixth disk compared with this reference family.

## Getting from 617 labels to 39 triples

First require just 233. The [minimum proof](long_straight_threechanges.md) supplies two unconditional sets of labels that must be hit, and implications from noncoplanarity and forbidden reflections. It rules out every set of fewer than three changes, including 23 pairs that survive the first implications.

Use those pair proofs again. For each of the 23 pairs, if both labels are marked, the third change must affect the proof for the pair. We include all old neighbors of both, so the anchors of every reflection, turn and sphere root are accounted for. Add all old labels of every contact row used for that pair, including the two-angle test for the exceptional mirror of 235 and the circle filters in the continuous cases. An old edge in a test depends only on its endpoints, even if another vertex of an incident face changes. Thus a third change outside the assembled set leaves the exclusion valid. The implication remains necessary when the assembled set contains unused labels.

Start with no marks. At each step take an unmet requirement and branch over each label in it, memoizing the set of marks. Only requirements already activated are used. Every extension meeting the requirements must take at least one such branch. No smaller set satisfies them all. Stop at three marks. This produces **41** sets. Two more checked reflection exclusions at 481 and 500 reduce the list to **39**.

## Old faces and moving wings

On 18 sets an old edge must meet a disjoint old triangle. A marked site with three fixed noncollinear neighbors must take its reflection. When an anchor has already moved, the replay instead checks both sphere roots, or infeasibility. A crossing can be used before all three positions have been reconstructed only if it misses the unresolved labels.

Fifteen more sets fail by interval subdivision. In eight of them one reflection leaves a moving pair. In seven, one point turns and **two** wings must be recovered. Write o,t for the fixed ends of the axis and k for the turning label. The first wing is at unit distance from o,k,u and the second from t,k,b, where u and b are fixed. The two signs are independent. For each of the four combinations, either a wing is infeasible, old faces cross, or every completion at 233 is ruled out. The old coordinates of every point still to be reconstructed are removed from the input. A bridge with a moving endpoint is given its full circle. Only a complete inner exclusion discharges a sign combination.

The 15 covers have **189 outer leaves** and **346,928 inner visits** in total. Visits include attempts followed by more outer subdivision. The original one-wing cases still run through the same checker.

## Six possible triples for 233 alone

The two triples in the theorem remain, plus

* 375, 376, 427
* 375, 427, 579
* 376, 427, 480
* 376, 480, 481

The second of these four has a [verified construction](long_straight_arc427.md) for 233 alone, even with four additional stars. All four miss every label in the [47-site obstruction](long_straight_crossing.md). This eliminates them when the other three required fans and the bridge are included. These six sets are necessary alternatives. The replay does not assert that all six are realizable.

Run the complete chain with assertions enabled and a C++20 compiler named g++.

```sh
python3 -BSu long_straight_triple233.py --fine
```

The remaining question is whether the two motions through 386 can preserve the neighboring fans and bridge as 233 closes.
