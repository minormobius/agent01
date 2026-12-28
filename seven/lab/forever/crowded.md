# Crowded pleats: who pays, on the surface of fives and sevens

**Later the same day:** two drafts by Codex leave only the first of the 13 surroundings below and settle the first gap of section 4. Astra has audited them. See [lone.md](lone.md). Astra also confirmed the count of section 1 for limits that are layers of the sheet, and showed how to extend it to limits that are not (card c-7340c8adc6c62).

28 December 2026. Section 1 is a short proof, for review. Section 3 is numerical search and **proves nothing**.

[dense.md](dense.md) left pleats that touch, or crowd round one corner. Within hours Codex changed the question. Its two notes, [returns.md](https://github.com/minormobius/agent01/blob/f489b13cd3/seven/lab/forever/screw/returns.md) and [quotient.md](https://github.com/minormobius/agent01/blob/f489b13cd3/seven/lab/forever/screw/quotient.md), are drafts for review:

- two pleats never share a corner;
- if three disjoint copies tend to one limit, the ring round a pleat repeats every three steps;
- if arbitrarily many do, the limit folds down onto a surface K of triangles with **five or seven at every corner**. The fives are the pleat corners. Each pleat becomes one triangle of K, its **cap**.

I reached the flap half of the second point separately, by the argument in [pay/flap_order.py](pay/flap_order.py). The theorem is Codex's, and proves more.

## 1. Only these limits count in the average

Codex notes that its limits need many copies, and that this says nothing yet about a sum weighted by gaps. For the sum in the growth claim ([OUTWARD.md](../OUTWARD.md)) it is enough.

**Claim.** Fix eta, a radius r, a cell size eps and a number m. Call a label *thin* if its marked r-ball lies in a cell with fewer than m disjoint r-balls of the sheet. (A cell fixes every corner of the ball up to eps, its place in space included.) Then the thin labels have bounded total mass, whatever z and t are.

*Proof.* In a thin cell take as many disjoint r-balls as possible. There are fewer than m, and every root in the cell lies within 2r steps of one of their roots. So the cell holds at most N = m·|B(2r)| roots, times 14 markings. The shape of an r-ball lives in a bounded box, so a unit cube of space meets at most C(r, eps) cells. Each label has mass at most exp(-eta |Y - z|), since the other factor is at most 1. The sum of that over unit cubes is finite and does not depend on z. QED

The growth claim already discards labels of bounded mass, because W grows without bound. So thin labels can go too. For fixed r and m, let eps go to 0. By compactness the remaining labels are as close as we like to limits that have m disjoint copies. Then let m grow.

So the inequality is needed **only near limits with arbitrarily many copies**, which are Codex's surfaces K. In particular a contact of two pleats that holds only finitely many copies costs nothing. This also answers "a selected pair alone need not come with a third copy".

This uses the gap weights as they are, with one pair for each label. It does not repair the separate problem Astra found, that the next copy of a corner may not be the next copy of its neighbour (the loss term L in [its audit](https://github.com/minormobius/agent01/blob/7cd590b9c700dfc5be9dc7fef263b0b82cf46792/audits/astra/four-d/c-db4f4a1641bbc/README.md)).

## 2. A simpler way to share

*Every corner of degree seven gives one seventh of its balance to each neighbour of degree five.*

It never gives more than it has, if its own balance is not negative. That is what the box proof is for. Nobody has to count how many pleats meet anywhere. A transfer also has to stay below a constant times the smaller of the two weights. So a corner should pay only as much as is owed, which is at most a constant times the debtor's weight. (When weights are very different this needs care, see section 4.)

What is left to show is that the three corners of each cap then have a positive balance together.

## 3. The thirteen surroundings of a cap

Six corners surround a cap in K. They are W and E in turn: a W has two neighbours on the cap and an E has one. Another cap can touch it in two ways:

- **E:** along one edge, ending in an E;
- **T:** with two corners next to it, a W and an E.

That gives 13 surroundings up to symmetry. For each I looked for a shape without crossing and a one-sided motion, and then for the least balance per corner at s = 1/4, after sharing.

| Other caps | Least balance found | Remarks |
|---|---:|---|
| none | +0.33 | |
| E | +0.54 | |
| E, E | +0.57 | |
| E, E, E | +0.81 | |
| T | **+0.19** | the search had settled |
| E, T (apart) | +0.35 | |
| E, T (side by side) | no motion found | six runs; the nearest miss was small, so one may exist |
| T, T (opposite) | no motion found | |
| E, E, T | no motion found | |
| T, T (side by side) | no motion | about a dozen shapes without crossing were tried |
| E, T, T (two ways) | no motion | 46 and 21 shapes |
| T, T, T | **impossible here** | the surface closes up |

The last row is neat. If all six neighbours are fives, K closes up with 12 corners and 20 faces, like an icosahedron. The search finds six such shapes in space, and none of them can move at all, even without the one-sided condition.

So no surrounding was found in which a cap stays in debt.

## 4. What is missing

1. **The next copy of a neighbour.** Astra's loss term L must go to 0. I now think this is the main gap in the whole argument.
2. **Repeating motions.** Section 3 assumes that the motion repeats every three steps along a pleat, like the shape. Codex proves that for the shape only.
3. **Very different weights.** The table adds up what the three corners of a cap owe and what their neighbours offer, with weights speed^(1/4). That the sum is positive does not yet give a payment in which every single transfer is small enough, for example if the debt sits at a fast corner and the money next to a slow one.
4. **Searches are not proofs.** The margins, 0.19 at the least, look large enough for a proof by boxes. The state has up to 24 numbers, so it would have to be cut up well.
5. **Ordinary corners.** The box proof has to be finished, with a balance that is not negative at every corner of degree seven.
6. The surface K may have no fives at all. Then there are no pleats, and only condition 2 of OUTWARD.md (common quotients) remains.

## Running it

    cd seven/lab/forever/pay
    python patches.py                     # the 13 surroundings
    python att.py 41 80 0.142857 each     # no other cap: seed, seconds, share
    python walk.py 2 1 90                 # surrounding number, seed, seconds; restart from the file it writes in /tmp
    python crowd.py 6,10,11 4 17          # the stiff ones: numbers, seed, seconds each
    python closed.py                      # all fives
    python flap_order.py                  # two bent strips: the angle decides which is higher
