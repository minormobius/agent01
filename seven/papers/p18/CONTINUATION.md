# What happens past the fourth level?

Supplement to [Paper 18](paper.tex), 25 December 2026. This continues the nine complete fourth-level pairs for which Section 7 has no fourth-level exclusion. The results below concern the reached sites of **later** levels. They do not settle the eight undecided fourth-level tests.

Run `python3 -S continuation.py` in this directory after the frame checks in the [review notes](README.md). These follow-up files are in the research checkout, separate from the original paper archive.

## A failure of the specific C87 motion

The anchored motion at C87, slot 390, has zero cost through the first five visible levels, in either orientation. The fifth counts are 75 and 76 of 89. The sixth counts are both 109 of 233. Seven sixth-level sites move faster than the root in both orientations.

    250   252   408   409   411   412   413

The script subtracts the squared-speed allowance of Section 6 at each of those sites and adds it at the root before comparison. All other reached sites on level six are stationary. Therefore the sixth-level cost is exactly 7 at every positive exponent. A strict speed advantage persists for a sufficiently small positive mix with the original field, then for sufficiently close copies along that tangent. Filling in the remaining 124 sites cannot lower the sum. This excludes the particular continuation with the given speeds. A different motion at this root remains possible.

## Two exclusions independent of the motion

| Frame and root | Slot zero | Level | Reached in positive order | Reached in reverse order | Lower bound |
|---|---:|---:|---:|---:|---:|
| C55 | 156 | 6 | 144 | 143 | 1.02770706 |
| D126 | 557 | 5 | 76 | 75 | 1.02770706 |

Use the same position tolerance and weak normal signs as Theorem 5 of Paper 18. We intersect the two reached levels, choose disjoint groups from this intersection and check the dual edge inequalities of Section 7. Each file gives [root, slot, depth, groups] with groups in the original certificate format. At the retained rays we test positivity and square the dot-product inequality to compare with the squared length exactly. We require the same extra margin as in the paper.

The tested groups remain subsets of a single antichain when any missing sites are restored. This rules out both orientations of each listed pair for the full antichain test through six. Together with Section 7, 777 of 784 frame, root and slot combinations complete through four are now excluded through six, even counting only reached sites. Seven combinations remain unexcluded for general motions. The count concerns the B trials of Section 4 in the two marked disks. It is not a count of distinct infinite placements.

The seven remaining pairs, written as (root, slot), are

* C — (49, 140), (87, 390), (94, 421)
* D — (49, 140), (59, 166), (94, 421), (130, 573)

Roots 49 and 94 recur on both frames. A search for a different tangent should allow the reached children at every visible level to compete in the same objective. Passing a sum on a single level leaves mixed antichains unchecked.
