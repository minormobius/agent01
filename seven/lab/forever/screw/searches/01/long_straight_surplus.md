# Forced excess and three disjoint obstructions to a fifth ring

31 December 2026 · Computer-assisted proof draft for audit · [Verifier](long_straight_surplus.py) · [Additional certificates](long_straight_surplus.json) · [Radius-three control](long_straight_surplus_control.json) · [Radius-four control](long_straight_four_control.json)

**Geometric follow-up.** The [two-star obstruction at 3–4](long_straight_opposite.md) excludes this large control in space even if all signs and fold intervals are released. The discrete results below use the earlier pair tests. See the [stronger sector test](long_straight_sector.md) for updated controls and bounds.

**Theorem.** In any injective facewise affine unit placement of the simply connected {3,7} tiling in three dimensions, every ball of graph radius **six** contains a vertex with at least nine long chords or a vertex with **more selected than unselected marked ends**.

Use the [previous definitions](long_straight_balance.md). Long chords join nonconsecutive neighbors farther apart than one. Mark an edge when its opposite chord is long. Label a marked end c if selected by the [sector test](long_straight_thirteen.md#1-which-triangles-to-compare), b otherwise. Label an unmarked end a. The positive divergence in the [radius-three theorem](long_straight_balance3.md) could be due solely to bb edges. Here we allow bb throughout and force the strict inequality #c > #b locally if all chord counts are low. No symmetry assumption is needed.

## Proof

Suppose the conclusion fails on a ball of radius six. Every center in it has at most eight long chords, so the signed catalogue gives #c ≥ #b. Thus #c = #b throughout the ball. Use all 9,716 states for the twelve equality classes as in the [angle proof](long_straight_balance.md#local-boxes). Use the same pair tests, including both collision tests, allowing aa, bc, cb **and bb**. The initial relation has 7,560,916 ordered pairs.

Apply the [closed turn recurrence](long_straight_balance3.md#closed-turns). Each directed support S requires seven neighbors closing around the first center, with all spokes and rim edges passing the preceding reciprocal relation Q. Intersect S with its transpose to obtain the next Q.

| Round | Directed supports S | Reciprocal supports Q |
|---:|---:|---:|
| 1 | 3,364,192 | 3,168,988 |
| 2 | 2,414,396 | 2,104,392 |
| 3 | 1,586,260 | 1,455,028 |
| 4 | 1,149,508 | 1,038,568 |
| 5 | 10,228 | 1,800 |
| 6 | 0 | 0 |

The actual neighbors at the center of the ball would witness S₆ on each spoke. Indeed, both endpoints of each edge used in its turn have their radius-five neighborhoods inside the ball, and the same argument applies recursively down to the initial pair relation. This contradicts the last row.

## Allowing all stars with at most eight long chords

For the other 15 signed classes start each a slot in (0,1] and each b or c slot in (1,∞]. Here t = √2 tan(α/2) and the opposite distance squared is 3t²/(2+t²), with limiting value 3 at infinity. Use the same bisections at grid values 0, 1/2, 1, 2, 4, 5, ∞. Check 1,224 additional exclusions for both real signs of quaternion closure. The remaining 1,006 representative boxes produce 28,168 entries after symmetries, of which **25,886** are distinct. The verifier checks coverage against the signed catalogue and removes duplicates before indexing. With the equality classes there are **35,602 distinct states** and **105,345,550 ordered pairs**.

All three controls keep the same center and first ring. Each larger one chooses the remaining rings afresh. Entries in the two new files index the sorted triples of long-chord list, sign word and interval-index pairs. The radius-two entries use the [earlier ordering](long_straight_balance3.json) and are converted by the verifier.

| Radius | Centers | Internal edges checked | bb edges | Stars with 6 / 7 / 8 long chords | Empty sites in next ring |
|---:|---:|---:|---:|:---:|---:|
| 2 | 29 | 63 | 0 | 0 / 0 / 29 | 6 |
| 3 | 85 | 196 | 7 | 8 / 22 / 55 | 22 |
| 4 | 232 | 546 | 10 | 24 / 76 / 132 | 67 |

An empty site has no state compatible even with just its fixed inner neighbors. The controls pass every internal pair test. These are discrete assignments. Simultaneous fold angles, coordinates and global injectivity remain unverified.

## A forbidden pattern on four stars

Use cyclic slot numbers starting at zero as in [disk](long_straight_control.py). Write A, B, C for three consecutive centers 211, 212, 213 in ring four, and D for the ring-five tip 567 across BC. The four edges used are A₀–B₂, B₀–C₃, B₆–D₂ and C₄–D₁. Only this local incidence is needed.

**Lemma.** If each of these four stars has at most eight long chords, the following five conditions are incompatible. The simultaneous sign reversal is also excluded by reflection. Signs are the [successive triple signs](long_straight_signed.md), with the common perturbation convention at zero.

| Slot | Letter | Sign | Fold range | Forced by slot in the radius-four control |
|---|---|---|---|---|
| A₁ | b | either | t > 1 | 77 slot 4 |
| A₂ | a | − | t ≤ 1 | 76 slot 6 |
| B₁ | a | + | t ≤ 1/2 | 77 slot 5 |
| C₁ | b | − | 1 < t ≤ 5 | 78 slot 3 |
| C₂ | a | − | t ≤ 1 | 77 slot 6 |

At the two b inputs the old ends are c, so the sector test forces b. At the other inputs the old ends are a. Signs agree along an edge, as does t. The extra bounds at B₁ and C₁ amount to opposite distances at most 1/√3 and 5/3 respectively.

**Proof.** Project each state onto the letter, sign and interval at each relevant slot. Match two slots if their letters give aa, bc, cb or bb, their signs agree and their intervals overlap. This drops both cap tests. Retain every state meeting the input conditions by interval overlap. Every actual realization survives these relaxations.

There are 13 possible A₀ signatures. Matching B₂ to one of them leaves 97 pairs (B₀,B₆). Matching B₀ to C₃ leaves just two quadruples (C₁,C₂,C₃,C₄). Requiring the same D state to match B₆ and C₄ leaves **zero**. Dropping each input in table order leaves 2, 2, 4, 574 and 242 quadruples respectively after the bridge test. This proves irredundancy within this projection only.

## Three independent places where the inner data must change

**For this control**, even replacing every ring-four state cannot reach ring five with at most eight long chords everywhere. At least three ring-three states must change, one in each of the three disjoint input sets below. The statement applies to a search keeping the indicated incoming data, irrespective of the choice of center and first two rings.

| Ring-three inputs | Ring-four run | Ring-five tips required across successive edges |
|---|---|---|
| 44–46 | 126–129 | 342, 344, 347 |
| 70–73 | 194–202 | 520, 522, 525, 527, 530, 533, 535, 538 |
| 76–78 | 211–213 | 564, 567 |

For each run, use the same projected matching rule. At a ring-four site with k parents in ring three, slots 1 through k meet those parents. Slots k+1 and k+2 point to the previous site and their common outer tip. Slots 0 and 6 point to the next site and their common outer tip. The verifier checks the incidences on the run. At each site form every possible pair of left and right signatures consistent with the parents. Each signature records both slots on its side.

Start with all right signatures at the first site. At the next site retain a left signature if some live right signature matches it along the shared edge and a single tip state can meet both tip slots. Pass on every right signature paired with such a left signature. Inductively every realization survives. No condition is imposed on either end outside the run. The test even ignores the other ring-five sites and all edges between tips and those sites.

The numbers of distinct live right signatures along the three runs in order are

    118, 8, 33, 0
    116, 4, 20, 8, 39, 43, 2, 6, 0
    21, 88, 0

All three runs end with zero choices. Removing either endpoint from each run leaves choices in this test. The verifier checks disjointness including the parents and tips, so changing one parent cannot repair two of these runs. The four-star lemma above uses fewer inputs than the final run.

## Three changes suffice for all the shared tips

**The lower bound is sharp for a partial fifth ring.** Keep rings zero through two and change exactly three of the 56 ring-three states, at **44, 70 and 78**. Refit 124 of the 147 ring-four states. All 147 ring-five sites with two parents can now be added simultaneously under the full pair relation, including the cap tests. This gives **379 centers and 840 internal edges**. The remaining 238 ring-five sites each have one parent and are omitted.

For discovery, group slots by identical sets of compatible partners. Try changes to each parent that retain compatibility with its old inner and lateral neighbors. Filter these choices by propagation across its run and six extra sites at either end. With one change per run, start at a site having the fewest left-right signature pairs, fix one such pair and propagate around the ring. Require the final right signature to meet the original left signature, including their common tip. Trace back a successful turn, then recover individual states. The direct edge check is independent of this search procedure.

The [witness](long_straight_refit.json) lists states at centers 0–231 followed by all two-parent sites in increasing order. The [verifier](long_straight_refit.py) checks exactly which inner states changed and every internal edge of this explicit partial disk. This proves sharpness only for these discrete tests.

## Replay and next question

After the four input checks in the [replay instructions](long_straight_balance.md#replay), run `python3 -BS long_straight_surplus.py` from this directory with Python 3.10 or later. This checks the earlier angle bounds, both sets of joint exclusions, the six rounds, the controls and all three runs. Use assertions throughout.

Run `python3 -BS long_straight_refit.py` for the partial fifth ring. The next search must fit the intervening sites between successive tips, potentially refitting the tips along with their parents. A general obstruction would have to cover other incoming data as well. The full placement problem remains open.
