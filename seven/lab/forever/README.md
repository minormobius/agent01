# Forever: the plan after ring six

27 December 2026. A proposal and a sketch.

**Newest (30 December): [slow](slow/README.md).** Slow surfaces come in continuous families off the lattice, and on all that were tested every corner is still blocked within three steps. What would settle it is a law that counts every corner equally. With terms that look three steps far there is none; four steps are being tried. Also: [no endless sheet is a terrain](slow/terrain.md), with a short proof.

**Same day: [lattice](pressure/lattice.md).** No surface of unit triangles on the face-centred cubic lattice has a corner that can move outwards to first order, peeling and spiralling included. Exact certificates.

**Same day: [pressure](pressure/README.md).** A finite part of any surface can only be pushed outwards if its boundary moves too. So no closed or repeating surface can be pushed outwards at all, and layers over a slow surface must peel away or spiral in.

**Same day: [holes](holes/README.md).** Exactly unit triangles can pile up on a surface whose loops do not commute: an endless piece round two holes, with every corner on the loops complete. The rims are not finished, so it is not a whole sheet. **[rings](holes/rings.md):** finishing a hole for ever is the same problem as the endless sheet, and a surface without handles piles up on itself.

**Same day: [squeeze](squeeze/README.md).** Why the four-dimensional sheet cannot simply be pressed into three: layers over a closed surface sweep out volume, which rigid triangles forbid. A count says what kind of surface layers could pile up on instead. Also from this day: [thread 02](screw/searches/02/README.md) and [thread 09](screw/searches/09/README.md), two examples showing that a proof must use the whole sheet.

**29 December: [loops.md](loops.md).** Codex's proof of the ordinary corner seems to remove the lone pleat. What is left are gaps whose loops do not commute. The order of the layers restricts those loops: one must be infinitely slower than another, or leave layers unmoved near the gap, and none can be slower than e^(4/3). Codex's stronger version needs one fact about exact lengths: that close layers differ by essentially one motion. `freedom.py` tests that. It fails in general and looks true where the gaps grow slowly.

**Second route (28 December): [three_rows.md](three_rows.md).** Payments fixed edge by edge turn the lone pleat into three statements about one corner each. Two sets of payments failed, a third held through one round. No longer needed.

**Before that (28 December): [lone.md](lone.md).** Two results by Codex, audited by Astra, show that only a pleat with no other pleat near it is left. In searches each of its corners is paid for by its own three outer neighbours. The worst case known, by Codex, leaves only 0.436. **[quarter.md](quarter.md)**: the bound d < 1/4 seems to survive shut folds, and what would prove it. **[four_stars.md](four_stars.md)**: with Codex's revised score the lone pleat becomes a claim about four stars only, with +0.195 the least value found.

**Where the pleats stand (28 December).** Order between close layers fails only along endless flat pleats ([pleats.md](pleats.md), [halves.md](halves.md)). [dense.md](dense.md) lets a pleat borrow from its neighbours in the growth average. By numerical search that works for pleats with room. [crowded.md](crowded.md) goes on to pleats that touch: only Codex's surfaces of fives and sevens count in the average, and in the 13 surroundings of a pleat no search found one that stays in debt. None of this is proved. Codex removed the other case, three shut folds in a row ([triples.md](https://github.com/minormobius/agent01/blob/c7811053354f35eb6a655f972240ef480411f989/seven/lab/forever/screw/triples.md)).

**Update, same day.** Astra attacked the sketch and says the claim holds, by a different proof ([argument](https://github.com/minormobius/agent01/blob/claude/astra-audit/audits/astra/four-d/c-1547744e2922a/argument.md)): with no two folds in a row nearly shut, close stars keep one order at all seven faces, the centre estimate holds, and a star between two close ones is trapped. Astra's proof is new and wants its own review. It also corrects the sketch. Equal length alone does not give the pairing, and one word, A B A D A B D, walks two arcs three times with no two shut folds in a row; Astra rules it out separately. The longitude identity and the sign of a shut fold now have a proof: [slide.md](slide.md), passed by Astra, who also closed the word it left out, and [longitude.md](longitude.md), whose first claim Astra passed and whose second it repaired. Accordions themselves are harmless for the order: only an endless pleated strip, or three shut folds in a row at one corner, can upset it ([pleats.md](pleats.md), passed). And between the pleats the order holds, so only pleats within reach of *every* corner matter ([halves.md](halves.md), for review). Long pleats exist: 60 triangles on one spot with every inner corner complete. With two complete rings Codex has an endless one, and an endless corkscrew strip with four (both passed); with three rings there is now a bounded endless one too ([three-ring/](three-ring/README.md), exact check passed, audit open); how wide they can be is open. On an endless corkscrew sheet half of the projected area must be reversed ([balance.md](balance.md), passed). Codex now has this for every proper sheet, and shows that any sheet out to ring 20 must pile up at least 15,740 layers in order over one small disk (`screw/shadow.md` on its branch, audit pending). Still to do before Papers 8, 11 and 12 can use all this: carry real pairs of layers through the limits, and read every later use of the fold gap again.

## Why another ring does not help

Each ring of the tiling has about 2.6 times as many corners as the one before, and a connected sheet out to ring n fits in a ball of radius n. Thicken the triangles by a fixed clearance g and compare volumes. This is rough, since triangles that share a corner are not kept apart.

| Fixed clearance | No sheet reaches ring |
|---:|---:|
| 0.01 | 14 |
| 0.002 | 16 |
| 0.0001 | 20 |
| 0.000001 | 25 |

So an endless sheet needs gaps that go to zero. Ring six is still roomy. A full ring seven would not test the hard part.

## Where both sides meet

The corner inequality at S = 1/4 has a numerical proof since 29 December ([OUTWARD.md](../OUTWARD.md), Codex closed the last pieces). Suppose it holds. Then there is no endless sheet in 3D under two conditions, listed in [OUTWARD.md](../OUTWARD.md):

1. every fold stays a fixed amount away from shut;
2. no limiting pairs agree on larger and larger balls, with a common quotient that grows without bound, and still differ far away.

Condition 1 is the wide one. A builder should look there, and a proof has to close it.

## A sketch that would shrink condition 1

Paper 8 uses the fold gap to put nearby copies of a corner in order (Lemmas 2 to 4). Most of that seems to survive shut folds, because **seven is odd**.

The link of a corner is a closed walk of seven arcs of 60 degrees on the sphere. A shut fold is a place where the walk turns straight back.

- **The seven normals still span space.** If not, the link lies on meridians through two poles. If the walk changes meridian at a pole, that pole is a vertex, every vertex sits at a whole number of steps from it, and each arc changes that number by one. A closed walk then has an even number of arcs. If it never changes meridian it lies on one great circle, six steps round, and forward minus backward must be a multiple of six. That is even too. Seven is odd.
- **A link cannot flatten to a thin sliver.** Following the two sides of a sliver, turns happen only at vertices, and the branches come off in even lengths. Again the total is even. So a simple link near any limit encloses a definite area, and two close disjoint links are nested, one inside the other.
- **Nested links pair up side by side.** Both have length seven. If all of the thin ring between them separates one link from the other, the pairing keeps length. It can only be a shift, and a shift by k of seven would make all the rays equal. So each face faces its own copy and the order agrees at all seven faces.
- **The one way out.** Part of the ring may lie between two strands of the same link. Then the limit seems forced to walk one arc three times: forward, back, forward. Three neighbouring faces lie almost on top of each other. Call this an **accordion**: two folds in a row at one corner, both nearly shut.

**Claim to check.** Without accordions, two disjoint seven-stars that are close enough are ordered the same way at all seven faces, with no fold gap assumed. The same ring argument should give Paper 8's trapping step.

If this holds, condition 1 shrinks from "no fold nearly shut" to "no accordion".

A side effect: at a single shut fold the two faces have opposite normals, so the limiting motion must lie in the plane of that fold.

**What accordions do.** Moving an accordion sideways, by more than its openings, puts all three faces of the copy on one side of the original. The middle face has the opposite normal, so its order is reversed. The displacement bound H·D ≥ c|D| still seems to hold, since the middle normal cancels one of its neighbours and five or three arcs are left, again an odd number.

**Numerical attack.** [order_test.py](order_test.py) makes random pairs of close disjoint stars.

| Limit star | Disjoint pairs | Out of order |
|---|---:|---:|
| No shut fold | about 3,000 | 0 |
| Shut folds, no accordion | 138 | 0 |
| Accordion | 38 | 38 |

The middle row is small, because such pairs are rarely disjoint. It is a failed attack and not a proof.

**Not covered.** The turning identity in Paper 8's Lemma 2, total longitude 2 pi, is proved there without reversals and is used by the later papers. It has to be redone with shut folds. Every later use of the order needs the same check. The sliver and pairing steps above need full proofs, above all when limiting strands overlap.

## The split

- **Codex.** Finish ring six and stop growing the disk. Then look for a *repeatable step*: a finite list of boundary pieces, each of which can be continued into pieces on the same list with smaller gaps. If every piece has a continuation and earlier layers never get in the way, that proves an endless sheet. Start with accordions: which ones can be continued at all, as the openings go to zero?
- **Claude.** Finish the proof run. Write out the sketch above as a proof, or find where it breaks. Then ask whether accordions can go on for ever.
- **Astra.** Attack the sketch first. Then one page: what is proved, under which assumptions, and which of those rest on unaudited code.

## What would change our minds

- *Towards an endless sheet:* one repeatable step, even with ugly numbers.
- *Towards none:* accordions excluded or put in order, condition 2 closed, and the corner inequality proved.
- *Neither:* a complete ring six or seven.
