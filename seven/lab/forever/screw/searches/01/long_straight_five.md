# Four changes are necessary and sufficient for the full fifth ring

31 December 2026 · Discrete result for audit · [Exact verifier](long_straight_five.py) · [Assignment](long_straight_five.json) · [Earlier partial ring](long_straight_surplus.md)

**Geometric follow-up.** The [two-star obstruction at 3–4](long_straight_opposite.md) excludes this large control in space even if all signs and fold intervals are released. The discrete results below use the earlier pair tests. See the [stronger sector test](long_straight_sector.md) for updated controls and bounds.

**Result.** In the [35,602-state test](long_straight_surplus.md#allowing-all-stars-with-at-most-eight-long-chords), starting from the [radius-four control](long_straight_four_control.json), at least four ring-three states must change to admit a radius-five disk, even if all of ring four is free. Four suffice, keeping everything through ring two fixed. The new assignment has **617 centers and 1,463 internal edges**, all checked. It has 42 stars with six long chords, 115 with seven and 460 with eight.

The constraints concern local comparisons, sign choices, intervals and collision tests. We have no simultaneous angles or injective placement for these labels.

## Why the shared tips did not settle the question

The [three-change solution](long_straight_refit.json) covered all 147 ring-five sites with two parents. Between them are 56 gaps of length one and 91 of length two. Holding the old 379 states fixed, only **11** short gaps and **28** long gaps fill. Each test propagates all possible outgoing labels from the preceding tip, using the allowed states at each intervening site and requiring compatibility with the next tip. With the tips fixed the gaps are independent.

## Propagating two rings at once

Use the [disk indexing](long_straight_control.py). Write P for the prescribed inner ring, M for the next ring and N for the ring after that. A slot of a state is labeled by the set of allowed partners after re-rooting at that slot. There are 54 distinct sets. The verifier checks that compatibility depends only on the two labels by rebuilding each row as a union of whole classes. It also checks the resulting symmetric table.

At a site of M with k−1 parents, slots 1 through k−1 point inward, slot k to the previous site and slot 0 to the next. The outward neighbors in order are the shared tip at slot k+1, one or two private sites at slots k+2 through 5 and the next shared tip at slot 6. Process the first shared tip and private sites here. Leave the final tip to the next step.

After each step retain triples of labels

1. the M site's slot 0 toward the next M site,
2. its slot 6 toward the pending N tip,
3. slot 0 of the last processed N site toward that same tip.

Given an incoming triple, try every M state matching its parents and the preceding M site. The new tip has inward slots 1 and 2 toward the new and preceding M sites, respectively. Its slot 3 must meet the previous N site. Propagate its possible slot 0 labels through the private sites, using their single parent in slot 1 and their previous neighbor in slot 2. Output all resulting triples. For efficiency, store the third label as a set for each pair of first labels. Union is exact since every individual transition needs only one incoming triple.

For a run with free ends, relax the first shared tip entirely and give the first private site every possible incoming label. No outgoing condition is imposed at the end. By induction every realization restricts to a surviving path. Empty output disproves the proposed parent data. This remains valid for the original geometric problem under the hypothesis that all these stars have at most eight long chords and the indicated input states hold.

## Lower and upper bounds

| Ring-three inputs | Ring-four run | Numbers of live triples |
|---|---|---|
| 39–41 | 112–117 | 5061, 268, 462, 228, 151, 0 |
| 44–46 | 126–129 | 5584, 180, 447, 0 |
| 70–73 | 194–202 | 5228, 70, 707, 136, 1056, 1189, 13, 150, 0 |
| 76–78 | 211–213 | 723, 2622, 0 |

The last three runs were already obstructed by the shared tips alone. The first is new. The input sets are disjoint, and the runs use only the indicated parents. This proves the lower bound.

The assignment changes **39, 44, 70 and 78** in ring three. Relative to the partial assignment it changes just 39 there, along with 126 of the 147 ring-four states and all 147 tip states. For discovery, test compatible single replacements against the failing run. For a surviving choice propagate around the complete circle, choose a seam where few triples remain, fix one triple and require a return to that very triple. Trace a successful path back. The verifier checks the assignment directly against the original state relation before compressing any rows.

Run `python3 -BS long_straight_five.py` after the [input checks](long_straight_balance.md#replay), with Python 3.10 or later and assertions enabled. The assignment lists indices in the existing sorted state order, one per center in disk order.
