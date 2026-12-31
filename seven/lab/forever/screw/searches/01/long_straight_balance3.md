# Imbalance is forced within three steps

31 December 2026 · Computer-assisted proof draft for audit · [Exact replay](long_straight_balance3.py) · [Radius-two control](long_straight_balance3.json) · [Angle certificates and definitions](long_straight_balance.md)

**Theorem.** At every vertex of an injective facewise affine unit placement of the simply connected {3,7} tiling in three dimensions, the ball of graph radius **three** contains a star with at least nine long chords or a vertex with strictly more outgoing than incoming selected arrows. The radius drops from five to three. This holds without a symmetry assumption.

A chord joins two nonconsecutive neighbors of a center. Long means strictly longer than one. Select an arrow from a center across an edge whenever any of the [three sector conditions](long_straight_thirteen.md#1-which-triangles-to-compare) holds there, counting each selected end once. The [flow argument](long_straight_balance.md#consequences-for-the-whole-tiling) reduces the theorem to excluding an internally balanced radius-three disk. If every count is at most eight, edge-disjoint directed rays must therefore start from a set meeting every radius-three ball. For a finite-orbit comparison pattern the same weighted count now forces at least **1/680** of the vertex weight on stars with nine or more long chords, using 85 centers per ball.

## Closed turns

Start with the 9,716 states and the 6,443,556 ordered pairs Q₀ of the [radius-five proof](long_straight_balance.md). These include the verified interval exclusions and both cap tests. Write Uᵢ for re-rooting a state at slot i.

For a central state x, keep the pairs with each of its seven neighbors that participate in at least one **closed** choice of all seven neighbors. Require all spokes and all rim edges to pass Qᵣ. In particular the neighbor rooted toward the center has slot −1 toward the next neighbor, whose reciprocal slot is +1. Write Sᵣ₊₁ for these directed supports and Qᵣ₊₁ for their intersection with their reversals.

To check closure, choose a starting slot with fewest possible neighbors. Group its candidates by identical sets of possible successors. For each group propagate forward through the other six positions and back to that same group. Any reached final member could have served as the initial choice, since the possible successors are identical. Sweep backward from the reachable final members through the forward sets to recover the supported choices at every position. The rotation indexing processes every slot of every central word.

| Round | Directed supports S | After requiring both directions Q |
|---:|---:|---:|
| 1 | 1,481,500 | 1,016,028 |
| 2 | 384,208 | 187,032 |
| 3 | 5,432 | 0 |

Sᵣ is necessary when the radius-r neighborhood of the **first** vertex is balanced. Qᵣ requires those neighborhoods at both ends. This follows inductively since both endpoints of each rim edge or spoke lie within one step of the center. Thus the zero in the last column alone gives radius **four**.

## Checking all 85 centers

Index the disk by its concentric rings of sizes 1, 7, 21, 56. Give each center at distance d from the root depth 3−d. A positive-depth vertex must belong to the first projection of S at its depth. Each of the 196 internal edges must pass Q at the lesser endpoint depth. All these neighborhoods lie in the tested disk.

The verifier keeps a set of possible states at each center in the disk's fixed cyclic indexing. When crossing an edge, re-root the source states at the outgoing slot, union their allowed partners and undo the target's re-rooting before intersecting its set. It can skip propagation from sets larger than 50 because this only leaves extra possibilities. Branch on every choice in a smallest unresolved set as necessary. A branch closes only on an empty set. A surviving singleton assignment would fail the replay.

Exactly **560** root states meet the S₃ condition. The replay tests all 560 directly without symmetry reduction. Of these, 448 fail by propagation alone. Each of the other 112 fails after one split into three choices. This proves the theorem.

## Control and scope

The same discrete test admits a radius-two assignment. The 29 entries in the control are indices into the sorted state list. The verifier checks Q₀ on each of its 63 internal edges. Consequently three is the smallest excluding radius for this **particular set of pair and state conditions**. The control gives no simultaneous angle or coordinate solution.

After the input classifications listed in the [previous replay instructions](long_straight_balance.md#replay), run `python3 -BS long_straight_balance3.py` with Python 3.10 or later and assertions enabled. It checks the angle certificates directly. The earlier radius-five recurrence need not be rerun.

To remove the flow alternative, one must also allow stars with excess selected ends and marked edges with no selected end. The balance argument alone does not exclude them.
