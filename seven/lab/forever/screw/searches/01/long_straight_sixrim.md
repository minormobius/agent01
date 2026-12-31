# All 385 bridges survive a joint repair of the three pairs

31 December 2026 · Computer-assisted proof draft for independent audit

[Refit](long_straight_sixrim.py) · [Bridge angles](long_straight_sixrim.json) · [Transfer](long_straight_sixtransfer.py) · [Transfer angles](long_straight_sixtransfer.json)

For each member of the [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶, moving twelve labeled old positions suffices for **all 385 bridges and 136 simultaneous single fans**, including **235, 236, 291, 311, 344 and 345**. All of the first 232 complete stars remain complete. The minimum cost for the six named centers together with all bridges lies in **[6,12]** by the [six-site lower bound](long_straight_pairsix.md). The 136-fan count is an existence result.

## Recovering the four lost bridges

The [first joint repair](long_straight_sixjoint.md#which-bridges-survive) loses the two bridges at 387 and two more at 567. The former depend on the 552/553 turn. The latter can both be recovered by removing the fan at 345. This suggests a coupled change of the two old positions and three fans.

Replace the signed tangent half-angle at 110 about the edge to 232 by −0.2114756, starting from the original 552. Use the negative root at 110 with the new 552 followed by 233 to reconstruct 553. Refit the fans at 235, 236 and 345, keeping the other three. In that order their last roots are negative, negative, positive. The four lost bridge triangles fit simultaneously. The script gives all angles in ten-millionths in the [circle convention](long_straight_pair6.md#the-forced-bridges).

At this stage there are 639 vertices, 1,513 edges and 875 faces. Checks cover 16,435 affected pairs, 524 with overlapping boxes. One way to fill the remaining 369 bridges is given by the bridge angles file. Each row gives the two ends, old opposite, chart and signed parameter. The checker verifies 390,771 additional pairs, 6,645 with overlapping boxes. It also verifies every fifth boundary edge occurs exactly once among the new bridge triangles. Totals are 1,008 vertices, 2,251 edges, 1,244 faces and 238 complete stars.

## Bringing back the other fans

For the stronger result start again at the 639-vertex stage. Keep the bridge on 566–567 and release the other three added bridges for the next assignment. Copy 334 bridge tips and 124 whole fans from the [137-fan solution](long_straight_137joint.md) on the original disk, checking agreement at their anchors. Supply 38 boundary triangles and six more complete fans from the transfer file. Each entry has a sign and a list of bridge rows. Zero means to place only the bridges. Otherwise the sign gives the root at the common center with the two new tips in row order.

The new six fans here are 232, 310, 313, 343, 346 and 347. Together with the six problem centers they bring the count to 136. The transfer checker verifies **788,705** pairs involving any new face or any changed old position. Of these, 12,041 require more than coordinate-box separation. It identifies the result in the abstract sixth disk and checks all unit incidences.

| Vertices | Unit edges | Faces | Complete stars | Faces short of ring six |
|---:|---:|---:|---:|---:|
| 1,138 | 2,641 | 1,504 | 368 | 736 |

The open singles are **233, 234, 241, 247, 292, 334, 338, 354, 366, 375 and 378**. Relative to the former 137 the gains are 235, 311 and 345. The losses are 233, 241, 292 and 378. This exchange shows the three pair obstructions can be moved while retaining a full set of bridge triangles. It leaves the multi-vertex gaps open.

After the [disk prerequisites](long_straight_disk5.md), run `python3 -BS long_straight_sixrim.py` for the bridge-only filling after the six stars and `python3 -BS long_straight_sixtransfer.py` for the 136-fan result. They are two separate continuations of the same repair.

**Limit.** The [twenty-position obstruction at 292](long_straight_mirror292.md) rules out completing ring six from this repaired fifth disk, even if the whole added layer is discarded. The repair gives a simultaneous finite construction and identifies a change of old positions that a growing construction must avoid or compensate for.
