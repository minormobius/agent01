# Dense pleats: let the pleat pay its share

**Update, same day.** [crowded.md](crowded.md) goes on from here. Codex has shown that two pleats never share a corner and that the ring round a pleat repeats, which settles most of points 3 and 5 below. Astra has examined point 1, and says what is still needed there.

28 December 2026. A plan with numerical searches behind it. **Nothing here is proved**, and nobody else has read it.

[halves.md](halves.md) left the case where a flat pleat runs within reach of every corner. The first idea was to rule such sheets out. This note tries something easier: leave the pleats in, and count them in the growth argument.

## The idea

The growth argument is an average over the whole sheet. In the mean, over the corners weighted by gap^s, the seven neighbours satisfy `sum_j min(1, g_j)^s <= 7 - sqrt 5` (about 4.764). A contradiction needs the *average* corner to have more than that. No single corner has to. Terms that change sign from one end of an edge to the other cancel in the mean, as long as they are bounded by the smaller weight.

At a pleat corner v_i, where the pair changes order, the box proof's rule does not apply. Two things help there.

- **The four edges along the pleat are free.** They go to v_(i-2), v_(i-1), v_(i+1), v_(i+2), all on the same pleat and all on one triangle. We may choose their terms as we like. The plain choice is no term at all: each edge then counts min(1, g)^s.
- **The three outer edges** go to corners off the pleat. There we must use the box proof's rule, so that the terms cancel with the other end.

Call the sum minus (7 - sqrt 5) the balance of a corner. It has to be positive on average.

## What the searches give

All at s = 1/4, with the box proof's rule. The balances are weighted means. "Least" is the lowest value a search found, so the true least may be lower.

| Which corners | Least balance found |
|---|---:|
| one pleat corner alone | -4.57 |
| the pleat, flaps repeating every three steps | -1.34 |
| the pleat, flaps free to change all along it | -1.24 (a coarse grid) |
| the pleat and its first ring | +1.56 |
| the pleat and 1/3 of its first ring | +0.49 |
| the pleat and 1/4 of its first ring | +0.40 (one run) |
| the pleat and 1/7 of its first ring | -0.10 |

So a pleat **cannot pay for itself**, but the corners next to it have plenty to spare: about 3 on average in the worst cases found, against 0.8 owed. On the nineteen two- and three-ring pleats in [pay/sheets.txt](pay/sheets.txt), none built for this test, the pleat owes at most 0.31 and the first ring has at least 3.8 on average.

The third row is a cheapest-cycle computation. Two corners v_i and v_(i+2) share one flap, so the worst strip is a cheapest cycle over flap positions. In every run it repeated after three steps. That is why the later searches use pleats that repeat.

## What would follow

Let every corner off the pleats divide its surplus equally among the pleats it borders. If these numbers are the truth, there is a contradiction when

- no two pleats touch (no edge joins corners of two different pleats), and
- no corner borders more than four pleats.

Pleats may then be as dense as they like otherwise. What is left of the dense case is **crowded pleats**: pleats that touch, or five and more round one corner.

Crowding is a real case for the tiling. Zigzag lines on {3,7} can be packed so that 97% of the corners lie on one, and most of those have all three outer neighbours on other lines ([pay/touch.py](pay/touch.py), a ball of six rings). No corner off the lines bordered more than four of them there, so touching is the case that matters. Whether a sheet can fold flat along so many lines at once is not known. A corner on a pleat has only two free angles left, so it should be hard.

## What is missing

1. **The pairs.** The growth argument compares a corner with its next copy. Across a change edge the next copy above becomes the next copy below. One has to follow a fixed pair (A, B), or use the gap to the nearest copy on either side, and check that the average still closes. This is the step I trust least.
2. **The numbers are searches.** They have to become a proof by boxes, like the ordinary corner. The state is larger: a pleat and its ring, not one corner.
3. **Repeating pleats.** The ring was tested only for pleats that repeat every three steps, in shape and in motion. The free-flap row lets the flaps vary but keeps the heights of the motion repeating.
4. **The step from limit to pair.** All this is for the limit sheet with a one-sided motion. Balances depend on folds and motions, and at folds that are exactly shut they may jump.
5. **Two pleats through one corner** (runs of two and two shut folds) are not covered. Three shut folds in a row never lie on a pleat ([Codex](https://github.com/minormobius/agent01/blob/c7811053354f35eb6a655f972240ef480411f989/seven/lab/forever/screw/triples.md)).

## Running it

    cd seven/lab/forever/pay
    python pc.py 1 0            # one pleat corner
    python tri.py 1             # a repeating pleat
    python chain.py 1 60        # flaps free along the line
    python rings.py             # known pleats, ring by ring
    python att.py 1 100 0.3333  # the pleat and a third of its ring: seed, seconds, share
    python touch.py 6 200       # how closely zigzag lines pack
