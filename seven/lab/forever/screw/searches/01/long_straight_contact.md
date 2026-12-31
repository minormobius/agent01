# Both fold patterns in one neighborhood

31 December 2026 · Computer-assisted proof draft for audit · [Replay](long_straight_contact.py) · [Same side](long_straight_spread.md) · [Opposite sides](long_straight_sides.md)

**Theorem.** Take any ball of graph radius 13 in an injective facewise affine unit placement of the simply connected {3,7} tiling in three dimensions. Either some center has at least nine long chords, or there is a center within radius 12 whose closed one-step neighborhood contains **both** of the following patterns.

At a vertex O with consecutive neighbors A,B,C,D use face OBC, with |A−C| > √2 and |B−D| ≤ 1/√3. Reversal of the link order is allowed. A and D are the outside tips of the two other triangles on OB and OC.

* In the first pattern |A−D| ≤ 1. The two tips are strictly on the same side of OBC.
* In the second pattern A and D are on strictly opposite sides of OBC. In particular |A−D| > 1.

Thus the two witnessing vertices have graph distance at most **two**, allowing the same vertex. The two faces need not be the same. All references to neighborhoods count the centers of full stars. The two separate radius-ten results alone would give distance at most 20.

## Proof

Assume every center has at most eight long chords. Suppose no closed one-step neighborhood centered within radius 12 contains both patterns. Then **each** such neighborhood lacks the first or lacks the second. We allow a different choice at each center, including a center whose own state forces neither pattern.

Use one common generic perturbation to assign signs. Apply the [first-pattern filter](long_straight_spread.md#exact-reduction) and the [second-pattern filter with flat transfer](long_straight_sides.md#passing-a-flat-fold-across-an-edge) separately. Of the 35,602 oriented states, 8,806 are retained for absence of the first, 19,950 for absence of the second, and 22,778 for their union. Every center of the radius-13 ball belongs to at least one such neighborhood. Its actual state is in the union.

Work on this common index set. Let L₀ and R₀ be the two initial edge relations under the respective absence assumptions, zero outside their own states. They have 4,831,560 and 21,135,636 ordered pairs. In particular a flat requirement in R₀ is applied only while testing absence of the second pattern.

At depth d ≥ 1 compute the [closed turns](long_straight_balance3.md#closed-turns) twice, using L and R from depth d−1. Each turn must take **all seven spokes and all seven rim edges from one relation**. Union the directed supports to get S, then intersect S with its transpose to get Q. Intersect each of L and R with Q to form the next two relations. Keeping the union before imposing reciprocity allows adjacent centers to use different alternatives.

The directed support at depth d is necessary from a center at distance at most 13−d from the root. At depth one the real turn obeys one alternative on the whole neighborhood. For the inductive step, every spoke and rim edge has both ends at distance at most 13−(d−1) from the root. Thus it passes all previous reciprocal tests. It also belongs to the initial relation for the absence holding throughout this particular neighborhood. The real turn therefore supplies a directed support, completing the induction.

| Depth | First absent | Second absent | Union S | Reciprocal Q |
|---:|---:|---:|---:|---:|
| 1 | 1,808,348 | 6,482,340 | 7,567,436 | 5,987,648 |
| 2 | 1,078,144 | 3,488,012 | 4,122,604 | 3,499,996 |
| 3 | 852,080 | 1,994,900 | 2,499,496 | 2,102,564 |
| 4 | 591,828 | 1,194,100 | 1,531,144 | 1,238,728 |
| 5 | 420,140 | 667,456 | 891,692 | 761,364 |
| 6 | 243,616 | 341,020 | 460,532 | 350,032 |
| 7 | 124,704 | 165,236 | 216,716 | 165,044 |
| 8 | 59,360 | 73,616 | 101,936 | 79,784 |
| 9 | 32,944 | 34,204 | 50,084 | 39,200 |
| 10 | 18,860 | 12,792 | 22,812 | 16,744 |
| 11 | 3,928 | 1,596 | 4,240 | 1,796 |
| 12 | 204 | 0 | 204 | 72 |
| 13 | 0 | 0 | 0 | 0 |

The final directed support is empty, contradicting a turn at the root. Run `python3 -BS long_straight_contact.py` here after the [input checks](long_straight_balance.md#replay). The first two columns at depth one reproduce the separate verifiers. The replay uses Python integers throughout.

## Next obstruction

It remains possible that the two types always have a common or adjacent center. Exploratory pair and triangle tests still have survivors under the hypothesis of separation by at least two edges. These give no geometric realization. One way forward is to use the [matching property and two-star sign lemma](long_straight_flat_count.md#consequences-for-the-sheet) to carry a required flat across all spokes, and to compare the actual angles at the intervening star. Neither the existence of a ninth long chord without symmetry nor the original placement question is settled.
