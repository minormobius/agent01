# Unfolding: real sheets built from the folded surface

30 December 2026 · card `c-ca0930d217f7f` · continues [../accordion/README.md](../accordion/README.md)

**Short answer.** The {3,7} disks of 4 and 5 layers can be folded flat onto the FCC surface and then pried apart into real sheets: exactly unit edges, nothing touching. Five layers take ten seconds, checks included.

**First order stops there, second order does not.** On all four repeating surfaces we have, a patch of 30 or 34 triangles cannot be pried apart to first order, whatever the order of the layers and however the folds nest. But all four patches **do open to second order**: real sheets
exist as close to the fold as we looked, with gaps that shrink like the square of the distance. So nothing found so far closes this route. A 6-layer disk has not been built this way yet.

These are not record disks. Seven layers are known by growing ([seven/lab/README.md](../../../../../../README.md)). What is new is the route: it starts from a surface that carries the whole infinite tiling.

## The sheets

| File | Layers | Triangles | Closest parts that share no corner | Exact sheet within | Ball |
| --- | ---: | ---: | ---: | ---: | ---: |
| `sheets/four_a.json` | 4 | 315 | 3.7e-5 | 4.9e-14 | 3.62 |
| `sheets/four_b.json` | 4 | 315 | 2.2e-4 | 7.5e-14 | 3.18 |
| `sheets/five.json` | 5 | 847 | 1.9e-4 | 2.2e-13 | 4.13 |

Checked three ways: [relabel.py](relabel.py) shows it is the same abstract disk as `disk.py`; the lab's `verify.py` finds no edge through a triangle among all pairs; [certify.py](certify.py) gives an exact unit-edge sheet next to the
stored one (Newton-Kantorovich), far closer than the smallest gap. The residual is exact, the singular value and the gaps are in double precision with factors of 1e8 to spare.

`bash run.sh 1 5` rebuilds the five-layer sheet from nothing.

## How

1. Fold the disk onto the surface. Up to 24 layers lie on each other.
2. Pick an order of the layers ([nest.py](nest.py), a logic solver with Astra's rules).
3. Look for a small motion that keeps every edge to first order and separates every two layers that meet, **over a triangle, an edge or a corner**. The earlier `pry.py` compared only layers over a common triangle. That
   was not enough: at 4 layers its motions always left 22 to 36 edges passing through faces.
4. Two layers that meet at an edge or corner can pass each other on several sides. [flip.py](flip.py) picks one side each and changes only choices named in the linear programme's own certificate of failure.
5. Step along the motion (largest move 0.3) and bring the edges back to 1 with Newton.

## Why first order stops

With strict orders (no fold inside a fold) 6 layers is contradictory on all four surfaces. [mincore.py](mincore.py) finds a small set of triangles that already forces a nested fold. [whole.py](whole.py) then takes that patch and
lets one solver choose everything: the order of the layers, which folds nest, which side each mouth opens, and which plane separates layers that meet at an edge or corner.

| Surface | Patch | Answer | Clashes |
| --- | ---: | --- | ---: |
| FCC, 6 corners a cell | 34 triangles | impossible | 70 |
| `base_12_1` | 30 | impossible | 85 |
| `base_12_2` | 30 | impossible | 74 |
| `base_12_11` (new) | 30 | impossible | 83 |

`bash blocked.sh` repeats this and the controls below.

**The patch** is two special triangles (the ones covered by folds) joined by a chain of plain ones. The fold fixes it completely, and every centre of a surface lies in the same infinite fold, so no first-order motion opens the whole tiling there. Taking other centres of
these surfaces gave another 16 impossible patches and one that can be built (below).

**Checks.**
- Each clash is a non-negative mix of "gap at least 1" conditions that the exact edges cancel; the error is at most 5e-12. A second logic solver agrees that the clashes and the order rules together have no solution, and the order rules alone do have one.
- The nesting conditions are not too strict. Two bare nested folds come out possible and were built. So was a joined patch of 37 triangles with two nested corner pairs (`sheets/nested_37.json`, certified, closest parts 7.1e-4).
- Put the rest of their stars back on those two bare folds and nesting becomes impossible: 20 of the 21 kinds of 5-corner on the four surfaces, with the last one unsettled (the solver stopped without an answer).

**What this does not prove.**
- "Impossible" is strict and first order only. The next section shows that these same patches open to second order.
- Four surfaces are not all surfaces. That every such surface has a blocked patch is a guess.
- A finite disk has freedom at its rim, so 6 layers from these surfaces with some other choice of rim folds is open. One choice was tried here (57 triangles) and is impossible too.
- Sheets not close to a folded surface are untouched. The known 7-layer disks are of that kind, as far as we know.

## Second order: the patches open

[near.py](near.py) pins the opening to a small size, lets every pair of touching triangles have its own tilting plane, and raises the gaps with the edges held at exactly 1. Then it pulls the open sheet back towards the fold while keeping a given gap.

| Surface | Gap kept / farthest corner from the fold | ... | ... | Closest pull | Gap goes like distance to the power |
| --- | --- | --- | --- | --- | ---: |
| FCC | 1.5e-2 / .176 | 1.7e-3 / .052 | 1.7e-4 / .015 | 1.7e-5 / .0048 | 1.7 to 2.0 |
| `base_12_1` | 1.0e-3 / .082 | 1.1e-4 / .031 | 1.1e-5 / .010 | 1.1e-6 / .0033 | about 2.2 |
| `base_12_2` | 2.2e-2 / .170 | 2.5e-3 / .061 | 2.5e-4 / .021 | 2.5e-5 / .0072 | 2.1 to 2.2 |
| `base_12_11` | 2.6e-2 / .199 | 2.8e-3 / .069 | 2.8e-4 / .025 | 2.8e-5 / .0087 | 2.0 to 2.3 |

The layer order never changes on the way in, two corner pairs stay nested, and no edge passes through a triangle. A gap that shrinks like the square is invisible to first order, so this agrees with the table of NOs. `bash opens.sh` repeats all of it in about a minute.
Both ends of each pull are in `sheets/patch_open_*` and `sheets/patch_near_*`, certified (closest parts at least 2.2e-6, exact sheet within 2e-14).

**How it was found.** Of the 15,200 mouth patterns, the ones with only two nested places were tried first. Between 2 and 10 of the first 26 to 210 orders opened, depending on the surface.
**Controls.** The 37-triangle patch opens with its known order. Two whole stars with nested folds also open to second order, though not to first. The method can miss: from its own known order it failed to open the plain 3-layer disk, which does open. So a NO from `near.py` means nothing; only its sheets count.

**What this does not show.** That whole disks of 6 or more layers open: many patches would have to open at once. "As close as we looked" is 0.003 to 0.009, not a proof of the limit.

## Growing the open patch

Does a patch still open with its surroundings attached? [ring.py](ring.py) adds a round of neighbours to the FCC patch: 34, 69, 124, 193, 302 triangles.

The order of the layers decides it. [fewest.py](fewest.py) asks for the order that leaves the fewest gaps shut to first order. Nested corners must be level, may have no slide, and every other shut gap costs one.

| FCC patch | Nested corner pairs allowed | Corner pairs shut to first order | Opens to second order? |
| --- | ---: | ---: | --- |
| 34 triangles | 2 | 1 (fewest) | yes, 47 of 47 tries (about 1 in 3 with other orders) |
| 69 triangles | 4 (uses 3) | 3 (fewest) | yes: `sheets/patch_69.json`, certified, closest parts 1.9e-4 |
| 124 triangles | up to 6 | at least 9; 16 in the best motion so far | not on the three orders tried |

At 69 triangles the second-order trouble sits at one small spot and the rest opens the ordinary way. A small count is no guarantee: a second order for 69 triangles, also with 3 shut pairs, did not open in one 30-second try. The order that did is in `patches/ring_69_order.json`.

### What stops 124 triangles

A corner pair is **locked** if no first-order motion moves its two corners apart, not even sideways. [lockset.py](lockset.py) finds the locked pairs for a given order: a quick part strikes the pairs that some motion moves, then an integer programme over all separating directions checks the rest.

| Order | Locked corner pairs |
| --- | ---: |
| 69 triangles, the order that opens | 1 of 128 |
| 124, orders a and b | 16 of 249 |
| 124, order c | 21 of 249 |
| 124, order v: all large pieces above or below | 62 of 249 |
| 124, order w: the same | 74 of 249 |

`bash ring124.sh` repeats this in about a minute and a half. Each count is certain up to chance: a movable pair would escape one check about half the time, and there are 6 checks.

- [level.py](level.py): second order frees at most one of the 16 or 21 pairs, over hundreds of sampled motions. Evidence, not a proof.
- Direct builds from orders a, b and c (near.py, sizes .01 to .1) all stalled just below zero, the best at -2e-7.

### The first lock

`bash lock.sh` (half a minute) cuts it down to 34 triangles: the two copies of the 16-triangle piece and 2 more.

| Order of the 34 triangles | Largest gap between the copies, first order ([exact.py](exact.py), all directions) | Builds that opened |
| --- | --- | --- |
| locked, as in orders a and b | 0, proved; the pairs cannot even slide | 0 of 19 (0 of 128 in a longer run) |
| free | 191 in total, proved | 31 of 36 |

In the locked order the two copies alone are already nearly stuck: 2 of 15 corner pairs can part.

What tells the orders apart: the piece folds over, so "above" and "on the same side of the surface" differ. In the locked order one copy keeps to the same side **of the surface** on all 16 triangles. In the free order it is **vertically above** on all 16, so it can be lifted off. Orders that avoid this lock (order c, and three later searches) all got stuck on a second piece, 18 triangles, where again one copy keeps to the same surface side on all 18.

So over a piece that folds over, keeping to one side of the surface locks, in the two pieces seen.

### Above or below everywhere is not enough

The obvious cure is to have every large piece above or below its copy. [pieces.py](pieces.py) lists all places where two copies lie on each other: 5 large pieces (65, 33, 28, 28, 28 triangles), all others 3 or fewer. All five can be above or below at once. That takes at least 4 nested pairs, and up to turning everything over there are exactly 16 orders with 4, and 756 with at most 12.

It makes things worse. All 16 orders with 4 nested pairs, each checked with lockset.py (`patches/ring_124_vertical_orders.json`):

| Locked corner pairs, of 249 | 62 | 74 | 75 |
| --- | ---: | ---: | ---: |
| Orders | 8 | 7 | 1 |

This is a second kind of lock. In orders a and b, corners stick in twos. Here three or more corners at one place move as one, over the same region: stacks of three to seven copies. The 53 triangles inside those stacks (order v) lock on their own, 35 pairs. [cut.py](cut.py) strips it down with exact counts to 9 triangles, next section. The 740 orders with 5 to 12 nested pairs are not checked.

### The locks are small

| Lock | Triangles | Locked pairs, proved ([locked.py](locked.py)) | Builds that opened |
| --- | ---: | ---: | --- |
| second kind (above or below) | 9 | 7 | 0 of 292; 199 of 199 in another order of the same 9 |
| first kind (one side of the surface) | 16 | 6 | a few: 1 of 31 and 2 of 31 at two of the places tried, 0 at the others |

`bash lock9.sh` repeats it in half a minute (fewer builds). These are the smallest found, not proved smallest.

The 9-triangle lock, in words: one sheet is folded shut, two neighbouring triangles lying one on the other. Two more layers lie between those two. A neighbour of the top triangle lies above a neighbour of one of the inner layers, and one more pair of triangles hangs on the next corner. It depends on 8 above/below choices only.

So "do not contain this pattern" can be written as one short rule per place, and given to the order search.

### No order is free of first-order locks, but some locks open

Search loop: pick an order with none of the known locks, count its locked pairs, cut its lock down, forbid it everywhere it fits, repeat. It stopped with 13 patterns at 153 places (`patches/locks_124.json`) and **no order left**. `bash orders.sh` repeats that last step with three solvers, using only the plain stacking rules ([orders.py](orders.py)).

So every order of the 124-triangle patch has at least 6 corner pairs that no first-order motion moves apart. The lock is proved with floating-point programmes for a smallest set of 22 places; the other places are the same patterns moved, turned or mirrored.

**That does not close the patch.** Five of the 13 patterns opened in builds, by a small bend that first order cannot see. One opening of each kind was certified (`sheets/open_*.json`). These are parts of the patch, some of them in several loose pieces.

| Pattern (triangles) | Builds that opened |
| --- | --- |
| 9 | 0 of 292 |
| 10 | 0 of 372 |
| 11 | 0 of 418 |
| 17 | 0 of 164 |
| 13, 14, 15 d, 26 | hardly tried |
| 11 b | about 3 in 4 |
| 15 a | 2 of 219 |
| 15 b | 3 of 356 |
| 15 c | 10 of 472 |
| 16 | 3 in all, at two places |

Builds that never opened are evidence, not a proof. If only the first eight are forbidden, exactly **252 orders** are left (126 up to turning everything over). With only the first four, 504. These are the orders to build from.

### Pattern 11 opens after all, and that frees thousands of orders

All builds above start with an opening of about 0.1. At 0.3 the picture changes:

| Pattern | opening 0.1 | 0.3 | 0.6 |
| --- | --- | --- | --- |
| 9 | 0 of 292 | 0 of 208 | 90 of 200, but the best sheet had one layer pair swapped |
| 10 | 0 of 372 | 0 of 204 | 0 of 175 |
| 11 | 0 of 418 | **52 of 234**, no layers swapped | 14 of 174 |
| 17 | 0 of 164 | 0 of 76 | 0 of 75 |

The opening of pattern 11 is certified (`sheets/open_11.json`). Pulled back with its layers in order, it came within 0.077 of the fold with a gap of 0.00008; whether it reaches the fold is open.

With 11 allowed, **2,592 orders** of the 124-triangle patch contain no other known lock.

### Growing in those orders: all 124 triangles

Start from a connected piece of 14 triangles that is open, add up to 6 triangles at a time, keep any order that still fits from the 4,416 whose only known locks are 11 and 16 (both open), take a clump off when stuck ([start.py](start.py), [grow.py](grow.py), `bash grow.sh`).

| Version | Best of the runs |
| --- | --- |
| Separating planes guessed again from the fold at every step | 85 twice in about 30 runs, median near 46 |
| Planes carried over from the sheet, near triangles watched too | **124**, the whole patch (`sheets/patch_124.json`, order in `patches/grown_124_order.json`), in 19 minutes; two other long runs reached 123 and 121 |

The old version called an open 85-triangle sheet shut; the new one opened its gaps to 0.29. Jams found with the old version say nothing about geometry. The same guess is in near.py, so its "0 of N" counts at wide openings (0.3 and 0.6) are weaker than they look.

Each sheet is one edge-connected disk and certified. **Growing alone proves little:** corners end up 2 to 3 edge lengths from their folded place, and 124 triangles is only about three rings, which ordinary growing already passes.

### Pulling a grown sheet back to the fold

What counts for the folded tiling is how near to the fold such a sheet can live. [pull.py](pull.py) brings the farthest corner in while keeping every gap above a set size. For an opening that reaches the fold the distance must go to zero with the gap.

| Sheet | Gap | Farthest corner from the fold |
| --- | ---: | ---: |
| 69 triangles, opens at the fold (control), spread out first | 0.00088 | 0.107 |
| | 0.00027 | 0.069 |
| | 0.00020 | 0.059, still falling |
| 85 triangles (grown, all 131 layer pairs in the asked order) | 0.00048 | 0.344 |
| | 0.00005 | 0.344 |

The puller works on the control. The 85 stopped at about a third of an edge length, but that may only be a dead end of the search (see below).

### Growing next to the fold: 92 triangles that come down to it

Same grower, but no corner may go further than 0.4 from the fold and every layer pair must be in the asked order at every step (`bash fold.sh`). In 10 minutes: 92, 90 (room 0.6), 85 and 69 triangles (room 0.3), each one certified disk. Then pulled in:

| Sheet | Gap | Farthest corner from the fold | Layers out of order |
| --- | ---: | ---: | ---: |
| 69 triangles, new order | 0.0002 | 0.003 | 0 of 87 |
| 92 triangles | 0.0027 | 0.115 | 0 of 186 |
| | 0.0010 | 0.064 | 0 of 186 |
| | 0.0003 | 0.035 | 0 of 186 |
| | 0.0001 | 0.020, still falling | 0 of 186 |

`sheets/fold_69b.json` and `sheets/fold_92.json` are certified. The 69 is as good as at the fold. The 92 behaves like the control: distance falls with the gap. A limit of zero is what the numbers suggest, not something proved. Neither sheet contains any of the 13 known lock patterns; the whole patch must contain at least one, so the hard part still lies in the last 32 triangles.

### Lock 11 opens, but not at the fold

The same growing run reached 96 triangles within 0.4 of the fold. In all 81 orders that still fit it the next obstacle is a lock 11, completed by triangle 101 or 107. So: how near to the fold can lock 11 live?

| Gap | Lock 11 alone, 5 of 6 random starts | the sixth start | joined into one piece of 21 triangles |
| ---: | ---: | ---: | ---: |
| 0.003 | 0.113 | 0.150 | 0.120 |
| 0.0003 | 0.084 | 0.130 | 0.082 |
| 0.00003 | 0.074 | 0.127 | 0.072 |
| 0.00001 | 0.072 (one start) | | |

Each time the gap shrinks threefold the distance falls by about 0.6 of the step before, which points to a limit near **0.07, not 0**. Numbers, not a proof. All 4,416 orders contain lock 11, so the 124-triangle patch in these orders should not come to the fold either: at best it stays a small, fixed distance away.

That is not the end of the route. An endless sheet does not have to lie on the fold; it has to stay in order and free of crossings, and a bounded distance would do. But "open the fold a little, everywhere" is then the wrong picture at this size: near each lock the sheet has to lean out by a definite amount.

### The joined piece opens, right down to the fold

The other way is the 504 orders without lock 11. They all contain 15 a, b and c at one place. Joined into 31 triangles that place opened in 0 of about 770 builds with the old tool. Started from its loose opening with the repaired grower it **opens**, all 25 layer pairs in order (`sheets/open_joined_31.json`, certified). `bash limits.sh` pulls it in, next to lock 11:

| Gap | joined 31 | lock 11 |
| ---: | ---: | ---: |
| 0.0003 | 0.058 | 0.084 |
| 0.0001 | 0.041 | 0.078 |
| 0.000025 | 0.034 | 0.074 |
| 0.000006 | 0.026 | 0.072 |
| 0.0000015 | 0.020 | 0.071 |
| 0.0000007 | **0.016**, still falling | **0.071**, flat |

The other patterns that open also come down when loose: 15 a to 0.011 (later 0.005), 15 b 0.011, 15 c 0.012, 16 to 0.027, 11 b to 0.019, all still falling. Only lock 11 levels off. The distances follow roughly the cube or fourth root of the gap, so these places open at third or fourth order: first and second order could not have settled them.

The gap must be shrunk slowly. In one run it was cut too fast and the same piece stuck at 0.25.

So the 504 orders are the candidates for a 124-triangle sheet that comes down to the fold.

### Growing on from the joined piece: 115 triangles, no known lock left ahead

Growing from the joined 31 in the 504 orders without lock 11 (all distances are the largest single coordinate, layers strictly in order, each sheet one certified disk):

| Sheet | Room allowed | Gap |
| --- | ---: | ---: |
| `sheets/near_115.json` | 1.0 | 0.015 |
| 113 triangles | 0.8 | 0.020 |
| `sheets/near_87.json`, grown outwards from a 60-triangle piece already pulled to 0.10 | 0.15 | 0.00015 |

At 113 and 115 triangles 14 orders still fit. From the 92-triangle stage on, the only known locks in the orders that fit are the 15 a, b and c the sheet has already passed.

**A stall of pull.py is weak evidence.** The wide 92-triangle sheet from this family was pulled in to 0.18 (gap 0.0001). Its own 72-triangle part, pulled alone from the same start, stuck at 0.44, though it can plainly do at least as well as the 92 that contains it. Its 40, 50 and 60-triangle parts came to 0.056, 0.063 and 0.103, still falling. So a stall can be a dead end of the search, and that goes for the 85-triangle sheet above (0.344) too. The levelling of lock 11 at 0.07 rests on more: five of six random starts gave the same numbers. Growing outwards from a piece already near the fold avoids much of this.

**Then all 124.** The next run finished the patch in these orders: `sheets/near_124.json`, one certified disk, every coordinate within 1.0 of the fold, gap 0.028, all 385 layer pairs in order. The only known locks in its order are the opened 15 a, b and c, once each. `sheets/near_90.json` (room 0.15, gap 0.00011) agrees with that order on every pair they share.

Pulled in (`sheets/fold_124.json`), 0 of 385 layer pairs out of order at every step:

| Gap | 0.0097 | 0.0047 | 0.0029 | 0.0015 | 0.00093 | 0.00059 | 0.00029 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Farthest corner | 0.527 | 0.378 | 0.311 | 0.265 | 0.247 | 0.231 | 0.217 |

It is still falling, but slowly, and these numbers do not say whether it ends at zero. At a gap of about 0.0003 the distance grows with the size of the piece within this family: 31 triangles 0.058, 40 0.082, 50 0.086, 60 0.150, 92 0.193, 124 0.217. That growth is what to watch: a sheet that goes on for ever needs it to stay bounded, or a repeating step that does not care.

### Orders that repeat exist, and lock 11 cannot be avoided

How the tiling folds is decided locally: a triangle's place in the folded surface and the way round it lies fix the fold of everything else (28 such states here). So the tiling has symmetries that keep the folded picture, up to a shift along the surface. An order **repeats** if every such symmetry (turning sense kept) leaves it alone. [repeat.py](repeat.py) gives all equivalent pairs one variable and asks a SAT solver. `bash repeat.sh` repeats the first three rows in a minute, `bash repeat.sh all` the last too.

| Patch | Most layers | Any order without lock 11 | A repeating order whose only known lock is 11 | The 4,416 orders with lock 11 that extend: any / repeating | The 504 without lock 11 that extend |
| ---: | ---: | --- | --- | ---: | ---: |
| 124 | 18 | yes (504 and others) | yes | 4,416 / 148 | 504 |
| 396 | 30 | **no** (four solvers) | **yes** | 161 / 70 | **0** |
| 964 | 42 | no | yes | 161 / 58 | 0 |
| 1,969 | more | no | yes | 161 / 48 | 0 |

"Extend" means: to an order of the bigger patch with none of the locks 9, 10, 13, 14, 15 d, 17, 26, the ones never opened. Every lock was looked for at every place the symmetries carry it to.

What follows:

- **The 504 orders are a dead end.** `near_124` above is a sheet in one of them, and cannot go on to 396 triangles near the fold without a lock that has never opened. Every order of 396 triangles contains lock 11; one place is enough.
- So a large sheet near the fold must live with lock 11, which seems to need about 0.07 of room. It cannot come down to the fold, if that number is right; the question is whether it can stay at a bounded distance.
- **161 orders of the 124 are left** (`patches/orders_161.json`), 48 of them repeating at 1,969 triangles (`patches/orders_repeating_48.json`). An earlier sheet of 100 triangles within 0.4 of the fold already follows 4 of the 48.

Limits. These are orders, not sheets. The list of 13 locks was made complete on the 124 only; a bigger patch can have locks of its own. Existence was checked up to 1,969 triangles, not proved for all sizes. (2 January: the patches of 964 and 1,969 are cut off by the edge of the disk. On the whole rings of 1,066 and 2,816 triangles 29 and 8 of the 161 repeat; see "Going on and repeating are two things".) And what repeats is the order, not the shape: symmetries that send every folded point to itself would put layers on top of each other if the shape had them, so the shape must change from copy to copy.

### Sheets in a repeating order: 164 triangles, but not yet past lock 11

The runs started from lock 11 already opened, joined into one piece of 21 triangles (`sheets/lock_11_joined.json`); it fits 16 of the 48 repeating orders.

- `sheets/repeating_114.json` and `sheets/repeating_164.json`: certified disks, every coordinate within 0.8 and 1.0 of the fold, all layers in order. They fit one of the 48 orders, whose only known lock is 11, and all 141 repeating ways it goes on to the 396-triangle patch (`patches/orders_396_repeating_141.json`; they agree on 1,612 of 1,695 layer pairs). They were grown with `orders_396_repeating_141.json`.
- **They do not contain lock 11.** The run jammed at about 60 triangles, backed off by taking triangles away, took the lock apart, and grew again round the gap. In every one of the 141 orders lock 11 sits at one place of the 124, and there the sheet lacks triangle 243. So these sheets show that the rest of the order builds, not that the hard place does.
- `sheets/with_lock_11_98.json` and `sheets/with_lock_11_94.json`: certified disks, every coordinate within 0.6 of the fold, that do hold complete locks: 98 triangles with lock 11 at two places and lock 16 at one, 94 with 11 and 16 at one place each. They fit 5 and 4 of the 48 repeating orders.

How near can they sit? Farthest corner after pulling in, no layer pair out of order. Neither piece holds a complete lock, so this says nothing yet about the distance lock 11 costs in a big sheet:

| Gap | 0.0095 | 0.005 | 0.0015 | 0.0006 | 0.0003 | 0.0001 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 114 triangles | 0.456 | 0.396 | 0.350 | 0.336 | 0.327 | 0.278 |
| 143 triangles | 0.526 | 0.436 | 0.427 | 0.350 | 0.334 | 0.299 |

### With the locks inside: 142 triangles

In the family of the 164 the only lock 11 sits at place 19 of the list. Loose, it is the same shape as every other lock 11 (all 24 places match up to a symmetry of the folded surface), and it opens: 21 of 200 builds at size 0.6. Joined into one piece of 27 triangles ([join.py](join.py)) it has not: 11 starts, at most 25 of 27, always stopped by the same triangles. Sampling, not a proof; other strips could join it.

So another repeating family was chosen. `with_lock_11_98` already holds lock 11 at places 13 and 20 and lock 16 at place 19 of its list, in one certified piece. **382 repeating orders of the 396-triangle patch fit it and contain no other known lock** (`patches/orders_396_repeating_382.json`; they also go on to 964 triangles with opened locks only). Every hard place known up to 396 is then already in the sheet. Growing on with those locks never taken off (`bash onward.sh`):

- **`sheets/with_locks_142.json`: 142 triangles**, one certified disk, every coordinate within 1.0 of the fold, all three locks checked to be complete in it, all 382 orders still fit, no jam in 23 minutes. 23 triangles of the 124 are still open.
- With less room: 113 triangles within 0.8, 107 within 0.6.

The 98 pulled in stops dead: 0.511, 0.486, 0.475, 0.467, 0.465, 0.463, 0.461 at gaps from 0.01 to 0.0003, and still 0.461 at 0.00008. With the locks inside this sheet stays about 0.46 from the fold, at least on this path. Whether that number grows with the sheet decides if the route can go on for ever.

### Finishing corners: 186 triangles, 39 finished corners

Triangles hung on the rim are cheap. What counts is a **finished corner**, one with all seven triangles round it. The whole 124 patch has 20 of them.

The old grower was stuck for 40 minutes on one closing triangle. The reason was the solver, not the sheet: its steps were so long that layers jumped through each other. [corners.py](corners.py) takes small steps, moves only the corners near the new triangle, looks at every angle at which a new triangle can hang, and works on the corner nearest to finished. That triangle then went on in 2 seconds. `bash onward.sh` adds ten triangles and four finished corners to the 142 in 80 seconds.

| Sheet | Triangles | Finished corners | Most layers | Room | Repeating orders that still fit |
| --- | ---: | ---: | ---: | ---: | ---: |
| `with_lock_11_98` | 98 | 16 | 12 | 0.6 | 382 |
| `with_locks_142` | 142 | 27 | 13 | 1.0 | 382 |
| **`with_locks_186`** | 186 | **39** | 13 | 1.2 | 48 |
| `with_locks_200` | 200 | 39 | 16 | 1.8 | 96 |

All are certified as one disk and hold lock 11 at places 13 and 20 and lock 16. [about.py](about.py) prints this for any saved sheet. About 20 triangles of the 124 are still open in each.

**Distance from the fold.** Farthest corner after pulling in, every layer in order:

| Gap | locks only, 42 | 94 | 98 | 110 | 142 | 186 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.01 | 0.238 | 0.562 | 0.511 | 0.516 | 0.537 | 0.616 |
| 0.0015 | 0.185 | 0.491 | 0.467 | 0.469 | 0.473 | 0.573 |
| 0.0006 | 0.173 | 0.481 | 0.463 | 0.464 | 0.467 | 0.570 |
| 0.0001 | 0.164 | 0.475 | 0.461 | 0.462 | 0.462 | |

**These numbers are upper limits only: see the next section, where 79 triangles with nearly as many finished corners as the 98 sit within 0.30.** From 94 to 142 it hardly moves, then the 186 sits a tenth further out. The 98, 110 and 142 share a start, and a sheet can be held by its own path, so neither the plateau nor the step up is settled. The locks alone need only 0.16. **Whether the distance stays bounded is open.**

### One triangle made the sheets swing out

The distance 0.46 above was not a small sheet near the fold: the usual triangle had turned by about 20 degrees, some by 55. Cutting the 98 down and pulling each piece in found a jump, and one triangle behind it. Numbers are places in the list `ring_396`.

| Piece | Farthest corner at gap 0.002 |
| --- | ---: |
| 66 triangles | 0.21 |
| 66 and triangle 19 | **0.39** |
| 66 and any one of the seven others added in that step | 0.21 to 0.22 |
| 30 triangles, cut down from the 67 (`patches/swing_30.json`) | 0.32 |
| the same without triangle 19 | 0.17 |

`bash swing.sh` repeats the last two rows; at gap 0.0003 they are 0.31 and 0.16. The other side agrees. Grown outward near the fold, within 0.30, the sheet reached 79 triangles and holds 29 of these 30. The one missing is 19, tried four times.

- **Exact:** every repeating order with only opened locks that contains the 42-triangle piece joining the three locks also contains this 30-triangle pattern. So the family grown today always has it.
- **Exact:** repeating orders without the pattern exist. Of the 48 orders of the 124 that repeat as far as 1,969 triangles, 43 do not have it.
- **But leaving out just that pattern is not a cure.** The nine orders with lock 11 at place 20 and lock 16 at place 19 lack it, yet triangle 19 still lies under 289, 290 and 291 there, and it would not go on near the fold either (58 triangles, room up to 0.6).
- In 19 of the 48 orders triangle 19 lies above 289, 290 and 291. Seven of those have lock 11 at place 8 and no other known lock. Its joined piece opened in 24 seconds, triangle 19 included, and it grows near the fold with 19 in place, against eight other triangles so far. 289, 290 and 291 are not on yet. (22:40: this family has a trouble of its own, triangle 112. See the next section.)

| Sheet | Triangles | Finished corners | Within | Locks inside |
| --- | ---: | ---: | ---: | --- |
| `within_030_79` | 79 | 15 | 0.30 | 11 twice, 16; triangle 19 will not go on |
| `within_025_72` | 72 | 12 | 0.25 | 11 at place 20, 16; triangle 19 not on |
| `within_030_place_8` | 50 | 7 | 0.30 | 11 at place 8; **triangle 19 is on** |

All certified, each one disk. `bash place8.sh` grows the last family from its 22-triangle start.

**Pulling in gets trapped.** The 74-triangle piece without triangle 19 stopped at 0.25 on one way in and at 0.41 on another. Growing outward near the fold gives numbers that can be trusted as upper limits and is now the way to test distance. The grower gets trapped too: it called an 11-triangle piece shut that opens in 230 of 240 tries from scratch. That triangle 19 needs the swing rests on two trims, one pull with and without it, and two near-fold runs. It is not proved.

### An order with both trouble spots in the middle of their piles: 83 to 92 triangles with everything on

The place 8 family got triangle 19 on and then failed at triangle 112, 14 times in each of two runs. The two places look alike. In each, a triangle lies on two groups of others, and trouble comes when it lies under both.

| Family (of the 48 orders) | Triangle 19 against 2, 3, 4, 27 / 289, 290, 291 | Triangle 112 against 40 to 43 / 243, 244 |
| --- | --- | --- |
| lock 11 at place 20, lock 16 (16 orders) | under / **under** | under / over (4 of the 16: over one only) |
| lock 11 at 8, 19 and so on (19 orders) | under / over | under / **under** |
| **lock 11 at place 14, lock 16 at place 1 (13 orders)** | under / over 290 and 291 | under / over (5 of the 13: over one only) |

- **Exact:** repeating orders with only opened locks exist that avoid both. In the 48, only the 13 of the last row do.
- **Built:** the sheet `within_025_82` differs from that family only in triangles 2 and 3. Taking those two off leaves 80. In the good order 2, 3 and 19 then went on in all three runs that had room 0.40 or 0.45 (from three different sheets), in 1 to 3 minutes. At room 0.30, triangle 19 did not go on in 6 minutes.
- **Control:** the same tool, the same sheet, the old order: triangle 19 did not go on in 9 minutes in two runs. In one of them it went on only after triangle 291 came off, and 291 did not go back.
- `bash good.sh` shows both sides in about four minutes.

[swap.py](swap.py) is the new tool. When a triangle will not go on, it lifts some neighbours off, lays the triangle first and puts them back.

| Sheet | Triangles | Finished corners | Within | |
| --- | ---: | ---: | ---: | --- |
| `within_025_82` | 82 | 14 | 0.25 | old order, triangle 19 missing |
| `good_order_83` | 83 | 14 | 0.45 | good order; 19, 112, 289, 290, 291 all on |
| `good_order_92` | 92 | 17 | 0.41 | the same, grown on |
| `within_045_place_8_93` | 93 | 17 | 0.45 | place 8, triangle 112 missing |
| `lock_11_place_14_27` | 27 | 0 | 0.45, comes in to 0.09 | the family's lock 11, joined, by itself |

All certified, each one disk.

**Correction, 01:00 on 31 December.** Triangle 112 is meant to lie above 243 and 244, but none of these sheets, nor any other near the fold, held 112 together with 243. So "everything on" was too much to say. The pair was tested an hour later and passed: see "The whole hard core".

**What this does not show.** The good sheets do not hold a complete lock yet. The triangles round lock 11 at place 14 (68 to 70, 155 to 157, 240) are still missing. That lock opens by itself as a joined piece, but the two have not been put together. (23:30: they have now, on a small piece. See the next section.) Two trouble spots are known; there may be more further out. "Lies under both groups" is a pattern seen at two places, not a proved rule.

### Lock 11 and both trouble spots in one piece

The large sheet in the good order went on to 108 triangles (`good_order_108`, within 0.45, 19 finished corners) and stalled four triangles short of lock 11: 155, 156, 157 and 240. So the piece round the lock was cut out of it, 23 triangles, and the lock was finished there.

| Piece | Triangles | Within | Holds |
| --- | ---: | ---: | --- |
| `lock_and_trouble_30` | 30 | 0.43 | lock 11 at place 14 complete, triangles 19, 112, 40, 289, 290, 291 |
| `lock_and_trouble_36` | 36 | 0.45 | the same, and 89 |

- **Pulled in, two different openings of the 30 end at the same distance:** 0.253, 0.236, 0.219 and 0.213 at gaps 0.002, 0.001, 0.0003 and 0.0001. The falls get smaller, so it may level off near 0.2.
- `bash lock14.sh` lays the last triangle, 240, in a few seconds at room 0.6. At 0.45 it took three minutes. At 0.35 it did not go on.
- **The large sheet's stall is its position, not the order.** Lock 11 would not go into pieces of 45, 60 or 75 triangles cut from the 108 (eight minutes each), though it goes into the 23. A third trouble spot was suspected, 156 under 89. That was wrong: 89 goes on next to 156 in 43 seconds.
- So the lock has to come first. Growing outward from it reached 53 triangles with 3 or 4 finished corners in about 25 minutes, still going, and slower than without the lock.

Lock 16 at place 1, which every order of this family also contains, is not complete in any of these pieces. (00:00 on 31 December: it is now. See the next section.)

### Both locks inside: 99 triangles near the fold

Growing from the lock outward left lock 16 at place 1 one triangle short, 158. On two of the grown sheets, 65 and 68 triangles, 158 then went on in 4 seconds and 1 second at room 0.5. (On the 30-triangle piece it had failed in three runs of eight minutes. Once more a stall that meant nothing.)

| Sheet | Triangles | Finished corners | Pulled in: farthest corner | at gap |
| --- | ---: | ---: | ---: | ---: |
| `lock_and_trouble_30` (lock 11 only) | 30 | 0 | 0.219 | 0.0003 |
| `both_locks_69` | 69 | 8 | 0.279 | 0.0003 |
| `both_locks_91` | 91 | 12 | 0.354 | 0.0005 |
| **`both_locks_99`** | **99** | 12 | **0.353** | 0.0001 |

All hold lock 11 at place 14 and lock 16 at place 1 complete, and triangles 19, 40, 89, 112, 289, 290, 291. All are certified, each one disk, and all fit repeating orders of the 396. The older 98 in the family with the trouble spot sat at 0.46 with as many triangles; it had 16 finished corners.

**The distance does rise with size here, 0.22 to 0.28 to 0.35, and then not from 91 to 99.** The gaps differ, and four sheets, three of them grown from one another, cannot say whether it stays bounded. This is now the question to measure.

Two changes to the grower made the difference. [swap.py](swap.py) first looks at every open edge quickly and only then works on a stubborn one: 22 triangles in five and a half minutes instead of about one a minute. And growing with room 0.65, then pulling in, then growing again, keeps slack in the sheet. `bash both.sh` shows triangle 158 going on and six more triangles after it, in about four minutes.

### The whole hard core in one piece, and a distance that seemed to stay level

**Correction, 03:20 on 31 December: it does not stay level.** The gaps in the table below shrank as the sheets grew, and that hid a rise. At one gap the distance climbs: see "At one gap the distance climbs".

At 105 triangles every run was missing the same cluster: 173, 174, 242 to 246, 325, 328, 343, and mostly 263 to 265. Triangles 40 to 44 lie in the middle of a pile there, with 242 to 246 at the bottom and 263 to 265 at the top. So this cluster was built first, on a small piece.

- 243 and 244 went on under 112 in 11 seconds, and 263 to 265 in 17 seconds on another piece.
- Together they stalled at 50 of 52 triangles for six minutes. **After pulling the 50 in, the last two, 245 and 246, went on in 7 seconds**, in both runs. Pulling in is now the first thing to try when a triangle fails.
- `hard_core_52`: 52 triangles, both locks, triangles 19, 40 to 42, 89, 112, 158, 242 to 246, 263 to 265, 289 to 291.

Growing from it, with a pull after every 12 triangles or so ([breathe.sh](breathe.sh)), four runs. Farthest corner after the pull at gap 0.001 or a little less:

| Triangles | Run 1 | Run 2 | Run 3 | Run 4 |
| ---: | --- | --- | --- | --- |
| 52 | 0.270 | | | |
| 63 to 64 | 0.292 | 0.290 | 0.299 | 0.289 |
| 70 to 76 | 0.283 | 0.303 | 0.292 | 0.304 |
| 79 to 84 | 0.304 | 0.298 | 0.329, 0.373 | |
| 85 to 87 | 0.307 | 0.291 | 0.333 | 0.309 |
| 90 to 97 | 0.308 | 0.307 | 0.322 | 0.299 at 92, **0.292 at 97** |

**From 64 to 97 triangles the distance hardly moves: runs 1 and 2 end less than 0.02 higher than they were at 64, run 4 ends level, and run 3 rose to 0.37 and came back to 0.32.** The route before this one, without the core, climbed from 0.31 at 77 triangles to 0.43 at 103. `hard_core_97` is certified, one disk, 16 layers at its highest.

**Two warnings.** The gap shrank as the runs went on (about 0.001 at 64, 0.0003 to 0.0006 at 90 to 97), and a smaller gap lets a sheet come closer, so some of the levelness is that. And these sheets have only 7 to 10 finished corners, fewer than the 12 to 16 of the older ones at the same size: they are longer and thinner. Level at a fixed gap, with more finished corners, is still to be shown.

### At one gap the distance climbs

**Superseded in part, 05:00 on 31 December.** Sheets with 13 finished corners have since been found at 0.29 to 0.30, well under the 0.365 at 12 in this table. So most of the climb from 9 to 13 finished corners came from the routes taken. See "116 triangles, and a lower route".

[samegap.sh](samegap.sh) opens a sheet up to a gap of 0.004 or so and then pulls it in to 0.003, 0.002 and 0.001, so that every sheet is measured the same way.

| Sheet | Triangles | Finished corners | Farthest corner at gap 0.003 | 0.002 | 0.001 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `hard_core_52` | 52 | 1 | 0.307 | 0.291 | 0.270 |
| `core_joined_58` | 58 | 3 | 0.317 | 0.298 | 0.277 |
| run 1 | 64 | 4 | 0.332 | 0.315 | 0.292 |
| run 4 | 87 | 7 | 0.344 | 0.329 | 0.313 |
| `hard_core_97` | 97 | 7 | 0.349 | 0.327 | 0.305 |
| run 2 | 83 | 8 | 0.353 | 0.334 | 0.317 |
| run 4 | 100 | 8 | 0.353 | 0.332 | 0.309 |
| `hard_core_90` | 90 | 9 | 0.370 | 0.351 | 0.329 |
| `both_locks_99` | 99 | 12 | 0.390 | 0.378 | 0.365 |
| `both_locks_103` | 103 | 16 | 0.480 | 0.447 | 0.447 |

**The distance follows the number of finished corners, not the number of triangles**: 87 to 100 triangles with 7 or 8 finished corners lie lower than 90 with 9. The last two rows come from an older route, so they are not a clean comparison. (`core_joined_58` was not opened first; the rest were.)

**How much of the climb is real?** All these numbers are upper limits, and the pull gets stuck.

- `both_locks_103` and the 100 share an 83-triangle piece with 7 finished corners, in the same order. Cut down to it and pulled in again, the first stops at 0.323 (gap 0.0007) and the second at 0.284 (gap 0.0008). So the older route is partly stuck.
- Cutting the 103 down also took it from 0.447 to 0.323, so its other 20 triangles and 9 finished corners do cost something, at least from there.
- On the 46 corners that all ten sheets share, the average distance stays between 0.22 and 0.24 for every sheet grown from the hard core, 52 to 100 triangles. It is 0.28 and 0.35 for the two older ones. The rise in the hard-core sheets is therefore mostly in the newer triangles.

**So whether the distance stays bounded is open, and the present numbers lean towards a climb.** The whole 124 has 20 finished corners.

### The last hard spot: 28, 67 and 149

These three were off in every run. They lie with 19, at the two ends of its pile: 28 at the top, 67 and 149 at the bottom.

- 28 goes on by a swap, lifting 26, 89, 90 and 289 for a moment.
- 67 did not go on by growing, even onto 30 triangles. The smallest piece found that 67 could not join had 20 triangles besides it. **The same 21 triangles built from scratch opened at once**, 3 times out of 94. Another case of the grower being stuck, not the sheet being shut.
- From scratch with 40, 112 and 289 as well, 23 triangles opened (8 of 662), and that piece grew to 32 in 21 seconds: `pile_19_32`, the lock with 19, 40, 67, 112, 149 and 289. ([pile19.sh](pile19.sh))
- Grown on, it joined the rest of the hard core: `core_joined_58`, then `core_joined_64`, which holds both locks with 19, 28, 40, 67, 89, 112, 149, 158, 197, 241 to 246, 263 to 265 and 289 to 291. One of its 65 planned triangles, 93, is off, and it has 3 finished corners. Still to be tried on it: 20, 21, 49, 66 and 288, which were also missing from every long run.

When a triangle fails on a small piece, the next things to try are therefore: pull in, swap, then build the clash from scratch.

### 116 triangles, and a lower route

**116 of the 124 are on in one certified piece** (`core_joined_116`, 13 finished corners, both locks, 0.368 at gap 0.001). It was grown from `core_joined_64`. The eight that are off form one cluster: 6, 7, 20, 21, 93, 199, 200 and 288.

None of the eight went onto the 64 in a five-minute run. So the cluster was built first again:

- Onto the 32 triangles of `pile_19_32`, 6, 7, 20, 21, 66, 199, 200 and 288 all went on, but then 4, 27, 28 and 93 did not.
- From scratch, a 29-triangle piece with all of those except 199 opened (1 of 38): `cluster_20_29`. Pulled in, it lies only 0.023 from the fold at gap 0.002.
- From there: 42, 44, 60, 78, 96 triangles (`cluster_20_42` and so on), each pulled in before growing further. From 60 up the sheets hold both locks as well.

| Sheet | Triangles | Finished corners | Gap 0.003 | 0.002 | 0.001 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `cluster_20_78` | 78 | 8 | 0.321 | 0.289 | **0.265** |
| another run | 89 | 13 | 0.338 | 0.311 | 0.291 |
| `cluster_20_96` | 96 | 13 | 0.347 | 0.315 | **0.296** |
| `cluster_20_106` | 106 | 14 | 0.391 | 0.367 | 0.347 |
| `cluster_20_111` | 111 | 15 | 0.426 | 0.427 | 0.422 |
| `core_joined_116` | 116 | 13 | 0.409 | 0.391 | 0.368 |

**What this changes.** The 78 with 8 finished corners lies as close as `hard_core_52` did with one. At 13 finished corners the distance is under 0.30, where the older route had 0.365 at 12. So finished corners alone do not explain the distance.

**What is not settled.** The low sheets leave off part of the first hard cluster: `cluster_20_96` lacks 242, 243, 245, 246 and 263 to 265, and triangles 1, 159 and 174. The 106 has some of those and lies at 0.347; the 116 has all of them and lacks the second cluster. **No sheet yet holds both clusters complete, and every sheet that comes near to it lies farther out.** That may be a real cost of having both, or the route again. It is the next thing to test. Triangle 1 is a third small knot: it came off when 290 went on, and went back on in one run only.

### Both clusters in one piece, and a trapped ring

**Both hard clusters are complete in one certified piece**: `both_clusters_74`, every planned triangle on, both locks. It grew to `both_clusters_115`. The sheets `both_clusters_89` and `both_clusters_116` hold both clusters but not triangle 1.

| Sheet | Triangles | Finished corners | Triangle 1 | Gap 0.003 | 0.002 | 0.001 |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| a run without 1 | 73 | 9 | off | 0.347 | 0.322 | 0.292 |
| `both_clusters_74` | 74 | 10 | on | 0.409 | 0.402 | 0.396 |
| `both_clusters_116` | 116 | 16 | off | 0.432 | 0.403 | 0.371 |
| `both_clusters_115` | 115 | 16 | on | 0.426 | 0.418 | 0.411 |

With triangle 1 the distance jumps to 0.4 and then hardly moves from 74 to 115 triangles. All 210 good orders agree on every pair in the 74, so another order from the list would not help. So the 0.4 was traced.

**A ring of 41 triangles holds it there.** Taking triangles away while the distance stayed above 0.38 left `ring_41_trapped`: 41 triangles, 7 layers, no complete lock, 0.379. Without triangle 159 the same sheet falls to 0.03. Without 20 and 21 it falls to 0.03 too. So the last triangle that closes the ring costs 0.35.

**That is a trap and not an obstruction.** With 159 put back near the fold, or 20 and 21 put back near the fold, the same 41 triangles in the same order lie at **0.086** at gap 0.001, from both starts. From scratch within 0.25 of the fold one order in 155 opened as well. The two positions seem not to be joined by a path the pull can find. [ring.sh](ring.sh) shows all of this in about five minutes.

So **a sheet can hold the right order and still be wound the wrong way**, and pulling in cannot mend that. The test that finds it is: take triangles away until one more makes the sheet fall in, then put that one back near the fold. Every distance in the tables above may contain such a trap, the 0.4 of `both_clusters_115` almost certainly does.

**Grown again from the good ring**, the first round reached 64 triangles with 9 finished corners at **0.108** (gap 0.001). It is without 290 and 291, so neither lock is complete, and it is not yet comparable with the tables.

### Both clusters at 0.11, and the knot that costs 0.26

Grown from the good ring, the same 74 triangles as before came on like this, all measured at gap 0.001:

| Sheet | Triangles | Finished corners | Complete locks | Off, of the 74 | Farthest corner |
| --- | ---: | ---: | --- | --- | ---: |
| `clusters_near_72` | 72 | 9 | none | 290, 291 | **0.108** |
| `locks_near_62` | 62 | 8 | 11 and 16 | 289, 295 and the first cluster | 0.209 in the run, 0.229 measured again |
| `lock_11_near_51` | 51 | 6 | 11 | 1 (its plan has 52) | 0.226 |
| all 74, from the good ring | 74 | 10 | 11 and 16 | none | 0.397 |

**So the two hard clusters cost only about 0.11. The rest comes with the locks.** The first two rows share most of their triangles, but 290 and 291 did not go onto the 72 in two runs of about 50 minutes, and 289 did not go onto the 62 within 0.35 of the fold.

The last run jumped from 0.21 to 0.38 when 289, 244 and 295 went on. Without 289 it falls back to 0.24; without 244 or 295 it does not. So 289 closes a knot this time.

**The knot has 21 triangles** (`knot_21`): 0, 1, 2, 9, 10, 11, 18, 19, 41, 42, 68, 114, 115, 116, 203, 204, 288 to 292.

- It lies at 0.261 at gap 0.001 and 0.256 at 0.0005.
- Without 288 it lies at 0.22, without 68 at 0.08, without 288 and 289 at 0.03.
- **From scratch, 5,433 orders of growing with room 0.1, 0.2 and 0.3 opened nothing.** With room 0.5, 1 of 1,620 opened, and that one lies farther out, at 0.451 (`knot_21_far`).
- [knot.sh](knot.sh) repeats the measurements and a short search.

The 41-triangle ring gave way to the same kind of test at once. This one did not. So **about 0.26 looks like the real price of the knot**. That is evidence from searching, not a proof. Every sheet that holds all 21 in this order would then lie at least that far out, the whole 124 included. The low sheets above all lack one of the 21: `hard_core_97` has no 288, `cluster_20_96` and `both_clusters_116` have no 1. `both_clusters_74`, `both_clusters_115` and `both_locks_103` have all of them.

A fixed price for one local knot is not a climb. What still needs explaining is the step from 0.26 to 0.40 when the rest of the 74 goes on.

### A second knot, and why another order may be cheaper

**The good order pays twice.** Growing outward from `knot_21` with room 0.35 to 0.39, the distance stayed level: 0.286 at 49 triangles, 0.289 at 61 (`knot_grown_61`), then 155, 157, 158 and 159 would not go on. When 157 and the ring around it go on first, the sheets come out at 0.35 to 0.36. The smallest piece found that holds them there has **28 triangles** (`knot_28`), at 0.346.

Is that a trap? What was tried:

- Three routes end at the same height: 0.346, 0.355 and (with 159 as well) 0.362.
- Start 1 has 26 of the 28, at 0.27. The last two did not go on in 400 seconds with room 0.33 and did in 67 seconds with room 0.45. That is a fair test.
- Starts 2 and 3 have 27 and 26 of the 28, at 0.06 and 0.01, and 290 never went on. But it did not go on with room 0.45 or 0.6 either, so they say nothing.
- From scratch, nothing opened with room 0.15 to 0.33 in 1,787 orders, but nothing opened with 0.5 either, where a sheet is known. That says nothing either.

So 0.35 for the 28 is likely but less well supported than 0.26 for the 21.

**Both knots belong to this order and not to the fold.** In the family with lock 11 at place 8 the same triangles lie almost flat:

| Piece | Good order (lock 11 at 14) | From scratch, room 0.15 | Place 8 | From scratch, room 0.15 |
| --- | ---: | --- | ---: | --- |
| 21 triangles | 0.261 | 0 of 198 | **0.005** | 799 of 1,443 |
| 28 triangles | 0.346 | 0 of 639 | **0.007** | 24 of 487 |

(Distances at gap 0.001; 0.346 at 0.0007.) The place 8 column is also the control: this search does find what is there.

**Grown on in the place 8 order**, with no lock complete yet:

| Triangles | Finished corners | Farthest corner, gap 0.001 |
| ---: | ---: | ---: |
| 40 | 5 or 6 | 0.010 |
| 52 (`place_8_near_52`) | 9 | 0.011 |
| 64 (`place_8_near_64`) | 12 | **0.014** |

Nothing before came near this: 0.108 at 72 triangles with 9 finished corners was the best.

**Place 8 has its own bad spot, though:** triangle 112 lies at the bottom of its pile. A 21-triangle piece around it opened 0 times in 1,095 with room 0.15, against 339 of 1,470 in the good order. The next section measures it.

**Exact (three solvers, 396 triangles, only locks of the kinds that have been opened):** repeating orders exist that avoid any one of these spots, and any two except as follows. **None avoids all three of: triangle 19 at the bottom of its pile, triangle 112 at the bottom of its pile, and `knot_21`.** The same with `knot_28`. If a lock of a kind not yet opened is allowed, such orders exist. [spots.sh](spots.sh) shows this and the table's contrast.

So every repeating order of this kind pays somewhere, and the choice is where to pay least. A fixed price at a repeating spot would not stop a construction. It does mean that a repeating sheet cannot be made by staying as close to the fold as one likes, if the prices are real.

### 107 triangles in an order that repeats, 0.023 from the fold

All distances at gap 0.001. Every sheet here is certified, in one piece, with Euler number 1.

**The place 8 runs went on** to 99 triangles with 18 finished corners at 0.019 (`place_8_near_99`), then 110 with 19 at 0.023 (`place_8_near_110`). There they stopped. No lock was complete.

**What stopped them is a pile of two fans**, 40 to 44 with 112, and 242 to 246, lying in one another. In the place 8 order:

| Piece | Farthest corner |
| --- | ---: |
| 16 triangles, without 40, 43, 44, 112, 242 (`strip_16`) | ~~0.004~~ *withdrawn 1 January: 3 of its 8 layer pairs lie the other way round* |
| 28 triangles with lock 11 complete, without 40, 41, 112 (`lock_11_place_8_28`) | 0.100 |
| 20 triangles with 40 to 44, 112, 243, 244 (`pile_place_8_20`) | 0.281 |

The 0.281 is only what was reached, by one route. From scratch the same kind of piece did not open even with room 0.5, where a sheet is known, so that search cannot tell a price from a trap.

**Another repeating order shuffles the fans differently** (lock 11 at place 19; 141 orders, `orders_396_repeating_141.json`, alike on all 124 triangles). Both knots lie in it exactly as in place 8. The pile goes on in half a minute:

| Piece in the place 19 order | Finished corners | Farthest corner |
| --- | ---: | ---: |
| 22 triangles: both fans except 242 (`pile_22`) | 0 | **0.035** |
| 107 triangles, without the pile's second fan (`repeating_107`) | 19 | **0.023** |

**Both fit all 141 of the orders that repeat out to 1,969 triangles.** `repeating_107` is `place_8_near_110` without 66, 67 and 149. Three layer pairs at 67 and its neighbours are the only difference between the two orders on those 110 triangles.

[pile.sh](pile.sh) builds the pile again, measures it and checks the orders.

**What is still open on the 124:**

- **242** (settled in the next section)**.** It never went on the pile: 0 of 5 runs, with room 0.3 to 0.8. It has to pass between 41 and 42. It does fit there when the rest of the pile is absent: 172 of 2,703 scratch orders opened with 41, 42 and 243.
- **67**, with 66 and 149, did not go on `repeating_107` in 450 seconds with room 0.3. Starting without 288 and 289 as well, 289 did not go on either.
- **The two pieces do not join yet.** The second fan did not go on the finished 107 with room 0.3 or 0.5. New runs start from the pile and grow outwards.

None of these is shown to be impossible. No sheet of all 124 triangles exists in this order, and none of 396 in any order. A piece that fits a repeating order is not a repeating sheet.

### The whole pile opens, 242 included

This settles the first open point above. All in the place 19 order; every sheet is certified, in one piece, with Euler number 1, and fits all 141 orders that repeat to 1,969.

| Sheet | Triangles | Finished corners | Farthest corner, gap 0.001 |
| --- | ---: | ---: | ---: |
| Both fans complete, 40 to 44 with 112 and 242 to 246 (`pile_28_near`) | 28 | 2 | ~~0.165~~ *withdrawn 1 January: 242 lies on the wrong side of 40 and 41. In the right order the same 28 have only been brought to 0.47, with 242 beside its pile* |
| Both hard clusters: the pile without 242, and both knots (`both_clusters_47`) | 47 | 7 | 0.308 |
| Most of both, with 242 but without 41 to 44 (`both_clusters_44_with_242`) | 44 | 5 | 0.431 |
| Grown out from part of the pile (`repeating_94`) | 94 | 15 | 0.109 |

**What kept 242 off was a crossing.** Two pairs of triangles, each joined along an edge, lie interleaved: 112 under 243 under 40 under 242, where 112 joins 40 and 243 joins 242. With all four present the first attempts failed; without 112, 242 or 243 it was easy. It looked like a new lock that sits in every place 19 order.

**It is not a lock. The laying order decides.** With 112, 40 and 243 laid first and 242 last, it goes on in 2 to 7 seconds, on 18, 20 and 43 triangles. Laying 112, or 40 and 112, last had failed. The next crossing (242 between 41 and 42) opens the same way: 42 from its far side, 41 last, 43 and 44 after that, with room 0.8 to 1.0. ([crossed.sh](crossed.sh) lays the first crossing again and certifies the sheets.)

**A correction to how evidence is weighed here.** The mirror case, 245 under 112 under 244 under 40 (`crossing_other_19`), has a known sheet at 0.117. On those same 19 triangles, growing from scratch opened 0 of 3,249 orders with room 0.3 to 0.8, and adding 112 last failed in 3 of 3 runs. So a zero from scratch can be wrong even when the room is large enough, and even when the same triangles open easily in another order.

That weakens two earlier statements. The price 0.26 of `knot_21` in the place 14 order rests partly on such zeros, so it is a best value found and **not** well tested. The same holds for the price of triangle 112 in place 8. The exact statements about orders are not affected.

**Exact, for the record** (three solvers, 396 triangles, opened lock kinds only): repeating orders that avoid the crossing exist. If they also avoid 19 low and both knots, only one shuffle of the two fans is left, the place 8 one, and that has the same kind of crossing one hinge further on (112 under 246 under 40 under 245).

**Still open on the 124:** all of it on one sheet. The parts now exist separately in one order: the pile, the knots with most of the pile, and 107 triangles around them. 66, 67 and 149 are not on any of these.

### All the hard triangles but one on one sheet

19 triangles have held things up so far: 40 to 44, 66 to 68, 112, 149, 242 to 246 and 288 to 291. Each of these sheets is in the place 19 order, certified, in one piece, with Euler number 1, and fits all 141 orders that repeat to 1,969. Distances at gap 0.001.

| Sheet | Triangles | Finished corners | Hard triangles missing | Farthest corner |
| --- | ---: | ---: | --- | ---: |
| `with_67_22` | 22 | 0 | 11 of them | 0.040 |
| `middle_47` | 47 | 6 | 242, 245, 246 | 0.353 |
| `middle_47_with_242` | 47 | 5 | 41, 42, 43, 44 | 0.431 |
| `middle_76` | 76 | 12 | 242, 288 | 0.843, not pulled in |
| **`middle_83`** | **83** | 12 | **242** | 0.349 |
| `repeating_108` | 108 | 18 | 66, 242 to 246, 289 | 0.023 |

**66, 67 and 149 go on in 5 seconds** on a small piece with room 0.8, at a cost of only 0.040. They complete another crossing (290 under 67 under 289 under 68), so 67 goes last of those four. On 74 and 107 triangles the same step failed in 500 seconds: a swap takes minutes there, and only a few are tried. ([middle.sh](middle.sh))

So the working method is: **do each crossing on a small piece, join the crossings, then grow outward.** `middle_83` was made that way: first the 67 group, then the knots, then the pile, then the surroundings.

**What is still missing is one sheet with 242 and 41 to 44 and the rest of the middle.** Each part of that exists: 242 with 41 to 44 (`pile_28`), 242 with the 67 group and most of the knots (`middle_47_with_242`), and everything but 242 (`middle_83`). What failed so far:

- From `pile_28`: the way to the 67 group is shut at 68, 113 and 200. 3 runs.
- From a 25-triangle part of the pile with 242 and 42: shut at 18 and 113. 1 run.
- 242 onto a 44-triangle sheet with the 67 group, knots and pile, with 41 to 44 off. 1 run.

Runs that fail are not evidence that it cannot be done; see the correction above.

### 116 of the 124 in a repeating order

**`repeating_116` has 116 triangles and 18 finished corners, 0.364 from the fold at gap 0.001.** It is certified, in one piece, with Euler number 1, and fits all 141 orders in the place 19 list that repeat to 1,969. It was grown from `middle_47` by widening, growing and pulling in, 13 rounds. Of the hard triangles only 242 is missing. The other seven missing ones hang on the same tail: 157, 173, 237, 239, 240, 241, 328. The lock at place 19 lacks only 157.

116 triangles were reached before in the place 14 order (0.371, without triangle 1).

**What stands between this and the whole 124 is a middle piece of 51 triangles** (`plan_middle_51`): both fans, both knots and the 67 group, all at once. Four sheets come close, and each misses something different:

| Sheet | Triangles of the 51 | Missing |
| --- | ---: | --- |
| `middle_50` | 50 | 242 |
| `middle_49_with_242` | 49 | 41, 116 |
| `middle_48_with_41` | 48 | 42, 43, 44 |
| `middle_43_fan`, from `middle_37_fan`: 40 to 43, 112 and 242 together | 43 | 44, 202, 203, 288 to 292 |

**How the last ones were found.** When a triangle would not go on, groups of other triangles were taken off until it did:

- 42 would not go onto 47 triangles in 1,200 seconds. With 115 and 116 off it went on in 5 seconds; without 69, 70, 156 and 157 it still did not. Then 115, 43 and 44 went back on in 6 more.
- 41 then had no place. The edge it has to close was 0.50 long, and 242 passes through the gap. Pulling the sheet in made it 0.10, so that sheet is wound wrong there. With 200 to 204 and 288 to 292 off, 41 goes on.

So in these sheets the two clusters get in each other's way: with the ring 200 to 204, 288 to 292 closed, the fans do not close, and with the fans closed the ring has not closed yet.

**A pool search now does this by itself** ([climb.sh](climb.sh)): it takes a few triangles off a good sheet, lays them again in another order, and keeps what improves. It found `middle_50`. It has not found all 51 in 1 hour 40 minutes on 3 to 4 cores. That is not evidence against it.

### The middle closes, 242 included

**The two clusters do fit together.** In the last section the fans and the ring 200 to 204, 288 to 292 kept each other open. They are now both closed on one sheet. Place 19 order, certified, in one piece, Euler number 1, all fitting the 141 orders that repeat to 1,969:

| Sheet | Triangles | Finished corners | Missing of the 51 in the middle | Farthest corner |
| --- | ---: | ---: | --- | ---: |
| `middle_46_corners` | 46 | 7 | 66, 67, 149, 245, 246 | not pulled in |
| `middle_48_closed` | 48 | 7 | 149, 245, 246 | not pulled in |
| `middle_49_fans` | 49 | 5 | 112, 289 | not pulled in |
| `middle_49_closed` | 49 | 7 | 245, 246 | 0.463 at gap 0.0007 |
| **`middle_81_with_242`** | **81** | **13** | **245, 246** | 0.523 |

(At gap 0.001 unless stated.) `middle_81_with_242` was grown outward from `middle_48_closed` in five rounds and picked up 149 on the way. Its lock at place 19 lacks only 155.

**245 and 246 are a flap on the rim of this piece:** 245 hangs on 244 and 246 on 245. They clash with 112. With 245 and 246 off, 112 goes on in 5 seconds; with 112 off, 245 goes on in 4. All of them together lie on one sheet of 28 (`pile_28`) but not yet with the knots.

**Steps that worked, in order:**

1. From a 46-triangle sheet with 242 and 42, take 245, 246 and 288 to 292 off. 41 goes on, and the corner 113, 114, 200 to 204 stays closed.
1. Close the second corner (202, 203, 288 to 292) with 66, 67 and 149 off: 291, 290, then 289.
1. Lay 67 after lifting 289 and 290, then 66. Growing outward adds 149.

**What to lift.** The triangles to take off are the ones in the same *pile* as the stuck one, not its neighbours in the tiling. 112 went on in 3 seconds after 242 to 246 were all lifted; with 41 to 44 and 242 lifted it did not. The pool search now works this way ([climb.py](climb.py), [climb.sh](climb.sh)).

**Not done:** 245 and 246 with the rest, and the whole 124. The best sheet by count is still `repeating_116`, without 242.

### 123 of the 124, with every corner finished

**The best sheet in a repeating order is now `good_order_123`:** 123 of the 124 triangles, **all 20 corners finished**, both locks (11 and 16) complete, one certified piece with Euler number 1, 0.549 from the fold at gap 0.0003. Its layer order is one of the 48 on the 124 that repeat to 1,969 triangles. Only 197 is missing, a triangle on the rim that closes no corner.

**What changed is the order.** The work above moved to the place 19 order because the knots are cheap there. It turns out that this choice brings a crossing with it, and no choice avoids everything.

**Exact** (396 triangles, two solvers, each list complete; [core.py](core.py), [core.sh](core.sh)). Take the 32 triangles where the two fans meet, `core_32`. A repeating order with only opened locks can lay them in exactly **four** ways. Low to high, with the second fan in italics:

| | Pile | Found in | Costly places it can avoid |
| --- | --- | --- | --- |
| A | 112 *246* 40 41 *245 244* 42 43 *243 242* 44 | place 8 | 19 low and both knots together; never 112 low |
| B | *246 245 244* 112 40 *243 242* 41 42 43 44 | none of our lists | both knots, or 19 low; never both of these |
| C | *246 245* 112 *244 243* 40 41 *242* 42 43 44 | place 19 | as A |
| **D** | *246 245 244 243 242* 112 40 41 42 43 44 | **place 14**, and two other lists | as B |

If locks that never opened are allowed, there are eight: these and the same four turned over.

- In D the fans do not interleave at all. In C they do, and there the whole core never closed: 32 triangles, with 112, 115, 116 or 242 left over each time, at any room up to 4. That is a failed search, not a proof.
- Also exact: once the 48 triangles of `middle_48_closed` are laid, 245 and 246 have only one place in a repeating order, whatever locks are allowed. So the place 19 sheets cannot be rescued by moving the flap.
- The best place 19 middle is now `middle_50_flap`: all of the 51 but 112.

**How the place 14 order went from 115 to 123.** The old `both_clusters_115` lacked 14, 15, 24, 46, 47, 197, 208, 270 and 343.

| Sheet | Triangles | Finished corners | Missing | Farthest corner, gap 0.001 |
| --- | ---: | ---: | --- | ---: |
| `good_order_121` | 121 | 17 | 1, 14, 15 | 0.445 |
| `good_order_51` | 51 | 7 | everything round the hole is closed | **0.350** |
| `good_order_111` | 111 | 18 | 197, the second fan and 158 to 160, 199, 241, 325, 328 | 0.52, not pulled in by itself |
| **`good_order_123`** | **123** | **20** | **197** | 0.549 at gap 0.0003 |

1. A piece of 51 triangles round the hole (`plan_good_51`) was cut out of the 115 and given to the pool search. It closed in 87 seconds: take 16 off, lay 24, then 14, 15, 25, 26 and 16.
1. The same move on the 115 (16 off, 24 on), then three rounds of growing and pulling in, closed 14, 15 and the rest.

**197.** On a piece of 49 triangles (`plan_good_49`) it goes on once 242, 243, 264 and 265 are lifted, and they go back on after it. On the 123 the same lift did not work. `good_order_121` has 197 but not 1, 14 and 15. The 123 fits two of the 48 orders, which differ only in whether 197 lies under or over 242 and 243.

**What this does not show.** 124 triangles are about three rings. A sheet of all 124 near the fold was known before in an order that cannot go on (`near_124`), and seven layers are known by growing. New is that the order here does repeat. Whether the 396 opens in it, and whether the distance stays bounded, is open. 0.55 is far from the fold.

### The whole 124 in an order that repeats, and what opens the way outward

**`whole_124`: all 124 triangles, all 20 corners finished, both locks complete, in one of the 48 orders that repeat to 1,969 triangles.** **Corrected:** of its 385 layer pairs 291 lie as in that order and none lies against it, but **94 have slid apart**: the two triangles no longer lie over each other. A first version said all 385. Certified: one piece, Euler number 1, an exact sheet within 1.5e-14. A second check that shares nothing with the builder ([check_plain.py](check_plain.py)) finds edges exact to 3e-16, no crossing among all pairs, and 0.077 between the closest parts that share no corner.

**Nothing would go on the 123.** About 30 rim triangles were tried with room 0.8, 1.1, 1.3 and 1.8, by both growers, and every one failed. The sheets had been pulled in to a gap of 0.001 first, and there was no slot left to lay into.

**The cure is to open the sheet wide before laying** ([wide.sh](wide.sh)). A sheet of this size opens from a gap of 0.001 to 0.02 or 0.04 in seconds, with every layer pair kept, if the steps are small. Then:

| Step | Before | On the opened sheet |
| --- | --- | --- |
| 1 onto the 121 | failed in 4 runs of 8 minutes | 8 minutes, six triangles lifted |
| 15 | failed with 1 already on | **20 seconds, nothing lifted** |
| 16, then 24 | | 30 seconds, then 5 minutes |
| eight more, 125 to 132 | none of about 30 went on | **75 seconds** |

**It costs distance.** Triangle 1 swung part of the sheet outward.

| Sheet | Triangles | Gap | Middle corner | Farthest corner |
| --- | ---: | ---: | ---: | ---: |
| `good_order_121` | 121 | 0.001 | 0.42 | 0.445 after pulling in |
| `good_order_123` | 123 | 0.0005 | 0.44 | 0.55 |
| `whole_124` | 124 | 0.077 | 0.71 | 1.30 |
| the same, pulled in | 124 | 0.001 | 0.76 | 1.12 |

"Middle corner" is the median over all corners. So `whole_124` is not a sheet near the fold: it follows the repeating order, but most of it has swung away from the folded picture. Whether all 124 also fit within about 0.5 is open. With room 0.7 and 0.9 triangle 1 has gone on only in sheets that lack others.

**What this does not show.** It is not a repeating sheet. An order that repeats tells how the layers lie, and the shape must still be found for every new copy. Distances of 1 or more mean the copies may look less and less alike. What would count is a distance that stops growing, or a shape that returns.

**Outward from the whole 124** (`wide.sh` over and over, room 2, 15 triangles a round, about five minutes a round). Each is certified, passes the second check, and its order goes on to all 396 triangles:

| Sheet | Triangles | Finished corners | Farthest corner as grown | Middle corner, gap 0.001 | **Farthest corner, gap 0.001** |
| --- | ---: | ---: | ---: | ---: | ---: |
| `whole_124` | 124 | 20 | 1.30 | 0.76 | **1.12** |
| `good_order_154` | 154 | 29 | 1.57 | 0.78 | **1.25** |
| `good_order_169` | 169 | 33 | 1.76 | 0.78 | **1.47** |
| `good_order_180` | 180 | 33 | 1.96 | not pulled in | not pulled in |

**The farthest corner grows with the sheet; the middle one does not.** So this run gives no sign of a bounded distance. All three start from the same swung-out 124, so it may be this sheet's own path. The older `with_locks_200` has more triangles but leaves 20 of the inner 124 open, and had stopped.

### A whole 124 near the fold, and growing from it

**A check that was missing.** [true_order.py](true_order.py) takes a saved sheet and looks, along the normal of each folded face, at which of two triangles is on top wherever their shadows overlap. It shares nothing with the builder. Of the 116 sheets it can read, 114 have no pair against the order on file. Two did: `pile_28_near` and `strip_16`, both made by the pull-in step, which did not look. Their distances are withdrawn above. The exact statements about orders use no sheet and stand.

**The same flaw had blocked us.** The builder compared heights even for triangles that had slid apart, and so called good moves wrong. That is why no sheet with triangle 1 would open wide near the fold. [gstep.py](gstep.py) and [pull.py](pull.py) now use the true test, and the pull-in refuses a sheet that breaks the order.

**With that fixed, the 123 opened to a gap of 0.01 in 8 seconds and 197 went on in another 8**, over 242 and 243, the second of its two legal places.

| Sheet | Triangles | Finished corners | Pairs slid apart | Middle corner | Farthest corner |
| --- | ---: | ---: | ---: | ---: | ---: |
| `whole_124`, pulled in | 124 | 20 | 94 before pulling in | 0.76 | 1.12 |
| **`near_fold_124`** | **124** | **20** | 23 of 385 | 0.48 | **0.542** |
| **`near_fold_139`** | **139** | **27** | 42 of 417 | | **0.75** as grown |
| `near_fold_140` | 140 | 29 | 68 of 408 | 0.52 | 0.885 |
| `near_fold_151` | 151 | 33 | 84 of 414 | 0.56 | 1.050 |

(Gap 0.001 except where it says "as grown", 0.016. No pair lies against the order in any of them. The order of the 124 is one of the 48 that repeat to 1,969, and it goes on to all 396.)

**Is the distance bounded? Not known, and not yet a good sign.** Runs with room 0.75, 0.9 and 1.1 each used nearly all the room they had, and pulling in afterwards gave little back. So these numbers mostly show the room, and the run with the least room is the one to trust: 139 triangles need at most 0.75. From 124 to 139 the best known distance went up, and the middle corner hardly moved.

**Pairs that slide apart are the thing to watch.** A pair with no overlap has no order any more, so a sheet with many of them only loosely follows the repeating order. They grow in number with the room.

### 162 triangles at 0.80, and the shape does not repeat

Grown from `near_fold_124` with the same order on the 396. All certified, in one piece, Euler number 1, both locks complete, checked again with [check_plain.py](check_plain.py), and no pair against the order.

| Sheet | Triangles | Finished corners | Pairs slid apart | Farthest corner |
| --- | ---: | ---: | ---: | ---: |
| `near_fold_124` | 124 | 20 | 23 | 0.542 |
| a run with room 0.64 | 126 | 22 | 31 | 0.613 |
| `near_fold_139`, pulled in | 139 | 27 | 50 | 0.717 |
| **`near_fold_162`** | **162** | **35** | 61 | **0.796** |
| `near_fold_168`, gap 0.005 | 168 | 40 | 55 | 0.930 |
| `near_fold_174`, as grown, gap 0.011 | 174 | 40 | 68 | 0.999 |

The first four are at gap 0.001. The last two were not pulled in all the way, so they are not comparable. The 162 lies closer than the 140 and the 151 above, so those were only bad sheets, not a law of growth.

**The typical corner does not move out as the sheet grows:** the middle corner is at 0.47, 0.46, 0.50, 0.51 for the first four. **The farthest one does**, from 0.54 to 0.80. It is mostly a corner of the old 124, not a new one, and the same few corners lead in several sheets (52, 69, 148, 189, 416). These sheets come from one another, so that is weak evidence. The runs with room 0.64 and 0.75 stopped at 126 and 139. Runs from the 162 with room 0.84 and 0.9, the second in another order of the 396, added nothing in 15 minutes. None of that shows a limit.

**Do places that the symmetry carries into each other look alike? Hardly.** The symmetries of a repeating order only shift the folded picture, so the turn of each triangle away from its folded position can be compared directly ([alike.py](alike.py), states in `patches/states_396.json`). Two triangles in the same state differ by 26.9 degrees in the 124 and 28.7 in the 162. Triangles that merely face the same way in the fold differ by 26.8 and 31.2. Shuffling the states among those gives a median as low in 41% of trials for the 124 and in 1% for the 162 and the 174. So there is at most a faint likeness in the larger sheets, and no shape to copy from one place to the next.

**Nor can there be an exact one.** Were the real sheet carried into itself by the same shifts, all those symmetries would be translations. Translations commute, so some symmetry other than the identity would fix every corner, which an embedded sheet cannot have. (Proposition 4 of [paper 1](../../../../../../../papers/p1/text.md) is the general form.) **So a sheet that keeps to this fold for ever must keep the order and change its shape without end.** If its distance stays bounded it must also have gaps that shrink to nothing, because exponentially many triangles then lie in a space that grows like a cube. Repeating one good piece is therefore not a route. What could work is a rule that lays the next ring into ever thinner gaps, or a proof that sheets of every size stay within one fixed distance.

### Growing with the inside frozen

A construction ring by ring needs this: what is finished stays as it is, and the next ring still fits. So every corner with all 7 triangles on is now held, to the last digit, while new triangles go on ([frozen.sh](frozen.sh), `HOLD` in [gstep.py](gstep.py), [frozen_check.py](frozen_check.py) compares the coordinates).

**It works, and it is the fastest way to grow so far.**

| Start | Result | Triangles | Finished corners | Most any corner finished at the start moved | Farthest corner |
| --- | --- | ---: | ---: | ---: | ---: |
| `near_fold_124_open` | `frozen_203` | 124 to **203** | 20 to 33 | 0 | 0.758 |
| `near_fold_124_open` | `frozen_232` | 124 to **232** | 20 to 38 | 0 | 0.910 |
| `near_fold_162_open` | `frozen_245` | 162 to **245** | 35 to 48 | 0 (2e-16) | 0.906 |
| `near_fold_203` | `frozen_270` | 203 to **270** | 44 to 53 | 0 | 1.101 |

About 40 minutes each. Gaps 0.0006 to 0.0018. All certified, one piece, Euler number 1, checked again with the plain check; no pair against the order where [true_order.py](true_order.py) can judge. It has no reference yet for 55 to 121 pairs in the outer part. There only the builder's own order test was used.

**What this shows.** The swing does not have to run back to the middle: 79 triangles went on around a 124 whose 20 finished corners never moved, with room 0.75 instead of 1.1. Each of these sheets is much nearer the fold than earlier sheets of its size.

**What it does not show.** Triangles are the easy measure. Corners are the hard one: the 396 has 106 corners to finish, and 33 to 53 are done. 11 to 19 more in each sheet have 6 of their 7 triangles and will not take the last one. In the last 15 minutes almost nothing closed. So the runs stand at **closing corners**, not at room or at the locks, and no full new ring has been laid. A corner finished during a run may also have been opened again by a lift. Only the starting corners are shown to have stayed put.

(First tries seemed to stall at once. That was a fault of mine: a sheet lying at 0.90000 counted as outside a room of 0.9, so nothing was tried.)

### How to shut a corner, and when not to freeze

**Why the last triangle would not go on.** The fan of six at a stuck corner had been laid wherever there was room and stood almost flat open: its two ends were 1.5 to 2.0 apart, and the last triangle needs them 1 apart. The builder forced the triangle on in one jump, through other layers.

**The cure** ([close_corners.py](close_corners.py), [near_ease.py](near_ease.py)): take the open slot nearest the fold; after each triangle open the sheet up and ease that fan towards its folded shape; before the last one draw the two ends together in small steps with every gap kept open.

**It closes what nothing else closed.** In the 124, twelve corners lack only their last triangle (6, 11, 16, 32, 34, 53, 68, 95, 97, 153, 155, 191). Corner 34 had failed in every one of some 30 tries on sheets grown from it. Now **all twelve shut one after the other in under 6 minutes, without one failure**, in two runs (room 0.75 and 1.0). `bash close_corners.sh` does it again.

| Sheet | Triangles | Finished corners | Pairs slid apart | Farthest corner |
| --- | ---: | ---: | ---: | ---: |
| `closed_136` | 136 | 32 | 40 | **0.750** |
| `closed_155` | 155 | 39 | 81 | 1.057 |
| `frozen_165`, the 20 corners of the 124 never moved | 165 | 41 | 65 | 1.160 |
| `frozen_256`, grown from `frozen_245` | 256 | 56 | 105 | 0.958 |

(Gaps as grown. All certified, one piece, Euler number 1, checked with the plain check, no pair against the order; 7 to 91 outer pairs have no reference yet.)

**Freezing too early was the obstacle, not the order.** With the 20 corners of the 124 frozen, corner 34 failed every time; with only the centre held it shut in 40 seconds. Its ring was frozen while fans beside it stood open. Freezing after the twelve are shut is better but still worse than not freezing: in the same 18 minutes the three free runs shut 6, 6 and 7 corners with 1 or 2 failures each, the frozen one 5 with 7 failures. So "growing with the inside frozen" above is true for laying triangles and not yet for closing rings. **How much the inside must give when a ring closes is now the question:** in `closed_136` the old corners moved by up to 0.20, in `closed_155` by up to 0.43. For a sheet that goes on for ever these moves must die away with depth.

### Shutting a corner moves only its neighbourhood, and what that would give

(Read with the two limits in the next section.)

**Measured.** In ten closings on sheets of 155 to 203 triangles, no corner more than 5 steps along edges from the shut one moved at all: 35 to 81 corners moved, the rest by exactly 0. The sheets reach up to 11 steps from the shut corner. The reach is set by the program, which lets only a neighbourhood move; the finding is that this is enough.

**Why it matters: a fixed reach would give a sheet for ever.** Suppose there is a number R and a family of sheets, holding at least one with an unfinished corner, such that in every sheet of the family the next corner can be shut by moving only corners within R steps of it, and the result is again in the family. Number the corners outwards from a centre and shut them in turn. A corner moves only while one of the finitely many corners within R steps is being shut. After that it never moves again. So every corner has a final place. Any finite piece of the tiling has reached its final shape after finitely many closings, and that shape is part of an embedded sheet with unit edges. Two triangles that met in the limit would already meet in such a piece. **So the whole tiling would be embedded with unit edges.** The moves need not become small, the shape need not repeat, and the distance from the fold need not be bounded.

**What is missing is the supposition itself:** that the next corner can *always* be shut with one fixed reach. Ten closings, or a thousand, do not prove that. Gaps must shrink as the sheet grows, because there are exponentially many triangles, so nothing measured at gap 0.001 settles it. It is now one local statement, and that is the thing to prove or break.

**Three more faults of mine, each of which had looked like a wall:** only the two nearest slots were tried; a new corner just outside the room was thrown away untried; and when another layer lay across the last gap, the whole corner was undone. Now every slot is tried, a new corner may start outside and is eased in, and a different triangle of the fan may go last. Eight of eight triangles that had "failed" went on.

**Four workers on one sheet** ([ring_pool.py](ring_pool.py), `bash ring_pool.sh`): distant closings are merged, and every new sheet must pass the plain check and the true order check.

| Sheet | Triangles | Finished corners, of 106 | Pairs slid apart | Farthest corner |
| --- | ---: | ---: | ---: | ---: |
| `closed_136` | 136 | 32 | 40 | 0.750 |
| **`ring_206`** | **206** | **53** | 57 | **0.901** |

(Room 0.9. Certified, one piece, Euler number 1, no pair against the order, 44 outer pairs without a reference.) The ring is not shut: 53 corners are left. The last three tries on this sheet, at corners 14, 94 and 192, failed.

### 243 triangles, and two limits on the reach argument

| Sheet | Triangles | Finished corners, of 106 | Pairs slid apart | Farthest corner | Smallest gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| `ring_232_open` | 232 | 60 | 79 | 0.905 | 0.01 |
| **`ring_243`** | **243** | **63** | 86 | 0.950 | 0.0011 |

(Certified, one piece, Euler number 1, plain check passed, no pair against the order; 86 and 91 outer pairs without a reference.)

**The sheet was never tight for good.** After twenty-odd local closings the smallest gap had sunk to 0.0007 and corners stopped shutting. Opening the whole sheet at once brought it back to 0.01 with no more room (0.905 before and after, `ring_232_open`). [ring_pool.py](ring_pool.py) now does this every few corners. Jammed slots are also given up early.

**This weakens what the section above suggests, in two ways.**

1. **Opening the whole sheet moves every corner.** The argument for a sheet that goes on for ever needs moves with one fixed reach, and local moves alone slowed down and nearly stopped. If a wide opening is needed again and again, corners do not come to rest and the argument does not apply as it stands. It would still do if the openings needed only reach a fixed depth from the rim, or if their sizes added up to something finite. Neither is shown.
2. **These sheets have no depth to test it on.** Of the 174 corners of the 232, 114 lie on the rim, 48 one step in, 12 two steps in, and none deeper. A reach of 5 therefore covers the inside from everywhere. That the far side of the sheet did not move is true, but it says nothing yet about the deep inside of a large one. (Corrected: this said that opening the 232 with those 12 corners held stuck at a gap of 0.0004. That was a fault in the opening step, see the next section; repeated, it reaches 0.005.)

So "one fixed reach is enough" is a clean thing to aim at and, so far, no more than that. The test needs a sheet with corners at least 6 steps from the rim, or a start whose inside is already wide open.

### The sheet grows and re-opens with its inside frozen

The question left open above: if the deepest corners never move again, can the rest still shut corners **and** be opened wide again?

| Sheet | Triangles | Finished corners, of 106 | Corners frozen | Smallest gap between parts | Farthest corner |
| --- | ---: | ---: | ---: | ---: | ---: |
| `ring_232_open` (start) | 232 | 60 | | 0.021 | 0.905 |
| `held_245` | 245 | 64 | 12 | 0.0020 | 0.955 |
| **`held_261`** | **261** | **68** | **15** | **0.021** | **1.211** |
| `ring_247` (nothing frozen, for comparison) | 247 | 64 | | 0.026 | 0.955 |

(Later: freezing does cost room, see "A fault in every climbing step".)

**So far, yes.** From the 232 to the 261 the 12 corners two steps in moved by exactly 0, and 3 more have moved by exactly 0 since the 245. Meanwhile 8 corners were shut and the sheet was opened wide three times. The last opening ends as wide as the start. In the same 46 minutes, with two workers each, the frozen run shut 4 corners and the free run 1. That is one run each from different sheets, so it only says that freezing did not visibly slow it down.

(All certified, one piece, Euler number 1, plain check passed, no pair against the order. In `held_261` 535 pairs are as filed, 118 are slid apart and 131 outer pairs have no reference.)

**What it does not show.**

- The frozen part is small: 15 of 195 corners, the deepest only two steps from the rim. Shutting the ring has not made any new corner that deep, so the frozen set has not grown since the 245.
- Frozen corners stayed put for 16 to 29 triangles of growth. The argument needs for ever.
- The farthest corner went from 0.955 to 1.211, in one closing (corner 417). It is a single corner; the next is at 0.96. Whether distances stay bounded is open, though the argument does not need it.
- 38 corners are left. Some fail again and again (94, 156, 507, 39).

**A fault, found by chasing a false alarm.** One re-opening stuck at a gap of 0.0006, and it looked as if the 3 newly frozen corners were to blame. They were not. In one run of the opening step the step size can collapse (to 0.000007) and never recover; started again from its own result it begins with a normal step and goes to 0.01 with the same 15 corners frozen. [openall.sh](openall.sh) now repeats itself. (Corrected: this first said that old separating planes were to blame. Tested one at a time on the stuck sheet: new planes for 266 tight pairs left the gap at 0.0006, so did recentring them, and resetting the step size alone gave 0.01.) The same fault explains why corner 50 seemed not to open again after it was shut (0.001, on repeating 0.008). It does not explain corner 156, which stays at 0.0007.

### Why some corners keep failing

Four corners (94, 156, 507, 39) had failed again and again. They were run one by one from the 265-triangle sheet, with every triangle logged and, at some of them, every slot.

| | Room 1.0 | Room 1.6 |
| --- | --- | --- |
| 156 | 2 of its triangles missing | **shut** |
| 507 | 3 missing | 1 missing |
| 39 | 2 missing | no better (stopped before its end) |
| 94 | 2 missing | 3 missing |

One run each, so small differences mean nothing. But at 507 every slot for one triangle lay outside the room we allow, and 156 shut for the first time.

**The room was a limit of ours, not of the problem.** Nothing in the argument for a sheet that goes on for ever needs the corners to stay near the fold; it needs them to come to rest. The price is that the shape says less about the fold.

| Sheet | Triangles | Finished corners, of 106 | Corners frozen | Smallest gap | Farthest corner |
| --- | ---: | ---: | ---: | ---: | ---: |
| **`held_268`** | **268** | **70** | 15 (moved exactly 0) | 0.0135 | **1.553** (9 corners beyond 1) |

(Certified, one piece, Euler number 1, plain check passed, no pair against the order: 511 as filed, 155 slid apart, 138 outer pairs without a reference. More pairs have slid apart than in the 261, so the order is tested in fewer places.)

Shutting 156 also put one more corner two steps from the rim, so the frozen set can grow again: the next run starts with 16.

**Negative: the program was not the obstacle this time.** Two faults turned up in the step that lays a triangle: it did not watch pairs that come close only in some slots, and rounding in frozen pairs kept its stop test from firing. With both mended the blocked triangles (137, 195, 249, 250) were still blocked and laying was no faster, so the mended version is not in use. Starting from these sheets, with moves of 4 steps and room 1.0, no slot we tried went on. That does not show that they are stuck from every shape of the sheet: 156 shut from the same start.

### A fault in every climbing step, and what freezing really costs

At 280 triangles and 73 finished corners the sheet, with 16 corners frozen, opened only to 0.0005 and then crept to 0.003. The run with almost nothing frozen did no better, which makes no sense: it may do everything the others may. That led to the fault.

**The fault.** Two triangles that share an edge get a plane between them that must contain the whole edge. After each move the program put planes of pairs it was not watching back through **one** end only. The plane then missed the other end a little, and this error was charged against the move. Good moves were refused (in the first step the true gap rose from 0.00247 to 0.00272 and the move was thrown away), until the step size had shrunk to nothing. This is also what lay behind the collapsing step size in the section above. Now every plane is put back exactly, turned to contain a shared edge and shifted to a shared corner ([near_ease.py](near_ease.py), `tidy`). Results already published stand, since every sheet is checked without these planes.

**Freezing does cost room.** The same tight sheet, the same settings, the repaired program, about 8 minutes each (gap here is the margin in the programme, a little under half of the distance between parts):

| Corners frozen | Smallest gap reached | |
| ---: | ---: | --- |
| 1 | **0.013** | goal reached, in about 10 steps |
| 12 | 0.0045 | still rising slowly |
| 16 | 0.0035 | still rising slowly |

This corrects the section "The sheet grows and re-opens with its inside frozen", where freezing seemed to cost nothing. It does not stop the sheet from growing so far (12 corners have moved by exactly 0 from the 232 to the 280), but what is left gets smaller: 0.01 at 261 triangles, 0.0035 at 280. For a sheet that goes on for ever the gaps may shrink, as long as the rest can always go on; whether it can is open, and this is a point against freezing corners only two steps from the rim. The next test needs a deeper sheet, and freezing later.

**What the repair does not do.** The four triangles of the section above (137, 195, 249, 250) are still blocked. Triangles that do go on leave about twice the gap at three of four places (0.010 against 0.005), in about the same time.

| Sheet | Triangles | Finished corners, of 106 | Smallest gap | Farthest corner | Pairs slid apart |
| --- | ---: | ---: | ---: | ---: | ---: |
| **`wide_280`** | **280** | **73** | 0.028 | 1.605 | 202 |
| `held_280` (16 frozen) | 280 | 73 | 0.0072 | 1.605 | 180 |

(Certified, one piece, Euler number 1, plain check passed, no pair against the order; in `wide_280` 534 pairs are as filed and 128 outer pairs have no reference.) In `wide_280` 31 of 209 corners are more than 1 from the fold, the median corner 0.61. Pairs slid apart have gone from 118 (261 triangles) to 155 (268) to 202. So the order is tested in fewer and fewer places, and with this much room the sheet follows the repeating order only loosely.

### The stuck corners are a matter of the order of laying

With the repaired step the sheet reached 292 triangles and 76 finished corners (`ring_292`), corner 507 among them. Then a handful of triangles failed again and again: 353, 50, 195, 196, 299.

**Every one of them lies in some other sheet of ours**, grown from the same plan (353 and 50 in `frozen_270`, 196 in `frozen_256`, 195 in `frozen_203`, 299 in `frozen_232`). So these places are not impossible; this sheet has taken a shape in which they do not fit.

**Steering towards the other sheet did not help.** Easing the surroundings of a corner towards the shape they have where the triangle did fit (`TARGET`) brought them up to half of the way, and the triangle stayed stuck (three corners, one run each).

**Taking off what is in the way did.** At the best slots we listed the triangles in the jam. Many were not there in the sheet where the triangle had fitted.

| Stuck | Taken off | Then |
| --- | --- | --- |
| 196 (corner 94) | 319, 320, 321 | on in 22 s; the corner still misses 195 |
| 50 (corner 39) | 252, 253, 349, 350 | on in 10 s, and the whole corner shut; 349 and 252 do not go back |
| 353 (corner 511) | 254, 255, 349, 350 | still stuck |

So far that trades one place for another. [eject.py](eject.py) makes a search of it (`bash eject.sh`): lay a triangle; if it is stuck, take off up to four that are in its way and were not just laid, lay it, and lay the rest again in another order; the best sheet is kept. Four searches ran for 25 minutes from `ring_292`. In 6 swaps a stuck triangle went on, in about 20 it did not. The best has 304 triangles (`swap_304`), **but still 76 finished corners**: what it gained were mostly easy triangles at open corners.

**299 fits if the order may differ in one pair.** Two of its slots have no crossing, a gap of 0.007 to 0.009 and one pair against the order. We refuse those, because the repeating order is what we want to follow. For the bare question whether the tiling embeds, that pair would not matter.

| Sheet | Triangles | Finished corners, of 106 | Smallest gap | Farthest corner | As filed / slid apart / no reference |
| --- | ---: | ---: | ---: | ---: | --- |
| `ring_292` | 292 | 76 | 0.021 | 1.605 | 558 / 261 / 131 |
| `swap_304` | 304 | 76 | 0.027 | 1.605 | 567 / 308 / 138 |

(Certified, one piece, Euler number 1, plain check passed, no pair against the order.) **The slid apart pairs keep rising** (118 at 261 triangles, 202 at 280, 308 at 304), so the order is tested in an ever smaller part of the sheet. Pulling the 280 back towards the fold was tried once and was refused; that decides nothing. (Corrected: this said it ended in a crossing. Until 1 January our program printed "crossing" for every refusal, also when only the order was wrong. Two pairs were against the order in that run; whether anything crossed as well, the log does not say.) See "Pulled back, the order returns".

### Let the order slip on the way

Until now a triangle was only accepted if no layer pair was against the order at that moment. With `NOORDER=1` [eject.py](eject.py) accepts any sheet without crossings; the order still decides on which side the planes start. All five searches start from `ring_292`.

| Search | After 10 min | After 30 min | After 60 min |
| --- | --- | --- | --- |
| order kept, E1 | 292 / 76 | 297 / 76 | 308 / 78 |
| order kept, E2 | 295 / 76 | 301 / 76 | 302 / 76 |
| order kept, E3 | 293 / 76 | 304 / 76 | 311 / 76 |
| order kept, E4 | 297 / 76 | 301 / 76 | stopped at 39 min |
| **order may slip, N4** | 300 / 76 | 306 / 78 | 310 / 78 |

**A quicker start, and not much more.** After 30 minutes N4 was ahead of all four; after 60 it is level with the best of the others. In the hour it laid 27 triangles and was stuck 9 times, E1 laid 23 and was stuck 11 times.

(Triangles / finished corners of 106, best sheet so far.) N4 laid 10 triangles before one got stuck; the others were stuck 2 or 3 times by then. Among them were 50 and 299, which had failed every time before.

**The first sheet it made has no pair against the order all the same; the second has six** (corrected from two, see the next section). We did not ask for either. So the sheets made this way are valid, but each has to be checked for the order. This is one run. Two more, started from the sheets below, had 317 triangles and 79 corners and 312 and 78 after about 25 minutes ; the 317 (`loose_317`) is a valid sheet with six pairs against the order (96 against 15 and 25; 50 against 252 and 298; 252 against 298 and 299).

| Sheet | Triangles | Finished corners, of 106 | Smallest gap | Farthest corner | As filed / against / slid apart / no reference |
| --- | ---: | ---: | ---: | ---: | --- |
| `loose_306` | 306 | 78 | 0.0017 | 1.894 (45 of 230 beyond 1) | 715 / 0 / 319 / 0 |
| `swap_309` (order kept, E1) | 309 | 78 | 0.0061 | 1.872 (55 of 233 beyond 1) | 716 / 0 / 323 / 0 |
| `loose_317` | 317 | 79 | 0.0018 | 1.873 | 725 / **6** / 348 / 0 |

(All certified, one piece, Euler number 1, plain check passed.) Note that "0 against" says less than it did: 319 pairs have slid apart and have no order at all.

### 333 triangles and 83 corners, and pulling back restores much of the order

**Corrected (1 January, 23:00).** This section and the board first said that the 333 and `pulled_309b` have no pair against the order, and the section above that `loose_317` has two. Wrong: they have **3, 2 and 6**. Our check cannot judge pairs on faces it has no reference for (167 pairs in the 333), and we read "0 against" past that column. [full_order.py](full_order.py) judges every pair. Run on the 152 sheets that had an order on file, it finds pairs against the order in these three and in `pile_28_near` and `strip_16`, both withdrawn before; in the other 147 there are none. With more reference sheets [true_order.py](true_order.py) finds the same pairs on its own, except three it still cannot judge.

**Letting the order slip pays over a longer time.** After an hour N4 was level with the best search that kept the order. After two hours:

| Search from `ring_292` | After 2 hours |
| --- | --- |
| order kept, E1 (`swap_314`) | 314 triangles, 78 corners, 0 against, 352 slid apart |
| order kept, E2, E3 | stopped at 69 minutes, 76 corners each |
| **order may slip, N4** (`loose_333`) | **333 triangles, 83 corners**, 3 against, 418 slid apart |

**So the best sheet that follows the order here is the 314 with 78 corners** (since then the 320 with 79, see the next section). The 333 counts for the bare question whether the tiling embeds, not for the repeating pattern.

Most of it came in the last half hour (320 to 333, 78 to 83). One run; two others that started from the 306 and the 309 had 322 / 79 and 328 / 80 after an hour and a half.

**Pulled back, much of the order returns.** The worry was that these sheets drift from the fold and the layers slide apart until the repeating order means nothing. [pullback.sh](pullback.sh) eases every corner towards its folded place in short pieces, keeps the gaps open and makes the list of watched pairs anew each time:

| Sheet | Mean distance | Beyond 1 | As filed / against / slid apart (all pairs) | Smallest gap |
| --- | ---: | ---: | --- | ---: |
| `swap_309` before | 0.72 | 55 of 233 | 716 / 0 / 323 | 0.0061 |
| `pulled_309`, one piece | 0.60 | 35 | 770 / 0 / 269 | 0.0037 |
| **`pulled_309b`, several** | **0.47** | **20** | **831 / 2 / 206** | 0.0008 |
| `loose_333`, not pulled back | 0.79 | 73 of 252 | 742 / 3 / 418 | 0.024 |

(All certified, one piece, Euler number 1, plain check passed.) The first piece kept the order exactly. Going further was refused each time the order had to be kept, and went on once it could slip: two pairs (53 and 296, 61 and 81) are against it at the end. In the 333 the three are 252 and 299, 76 and 104, 77 and 103. So much of the drift is slack and can be taken back, at the price of smaller gaps and, here, two pairs. What is left: 206 pairs still apart, the farthest corner still at 1.71, and the steps get smaller, so it will not reach the distance of the small sheets this way.

**What is not shown.** The 333 has not been pulled back yet. One of the 20 corners of the 124 is open in it, where triangle 289 was taken off by a swap; the one attempt to lay it again failed. And this is all about a finite patch of three to four rings: that much of the order can be restored in it says nothing about going on for ever.

### The order we were laying stops at the next ring; a new one goes on

**Corrected (2 January, 00:05).** Below, and on the board, the new plan is said to repeat to 1,969 triangles. That patch is cut off by the edge of its disk. On complete rings the plan goes on but does **not** repeat: see the next section. The old plan is a dead end all the same.

Since the 124 was whole, every sheet has been laid towards one order of the 396 triangles, `plan_396_near`. Its part on the 124 is one of the 48 that repeat to 1,969 triangles, and we took that to cover the whole plan. It does not: nobody had asked about the plan itself. [goes_on.sh](goes_on.sh) asks (exact, SAT):

| Order | On to 964 triangles | On to 1,969, repeating, never-opened locks left out |
| --- | --- | --- |
| `plan_396_near`, the old target | **no**, in any order, with every lock allowed | no |
| `loose_333` | **no** | no |
| `swap_314` and `kept_320` | yes | **yes** |
| **`plan_396_far`, the new target** | yes | **yes** |

**Three layer pairs are to blame:** 234 with 50, 137 with 234, and 136 with 235. Any two of them can go on, the three together cannot (three solvers). They lie at the rim of the 396, so nothing inside the 396 shows it: there the old plan even repeats.

**Nothing has to be undone.** The ordered sheets had not yet laid all three. `plan_396_far` contains every pair of `kept_320`, repeats to 1,969 triangles, and differs from the old plan in 14 of 1,695 pairs, all at triangles 169, 170, 234 and 235. The scripts now use it. Had the ring been shut in the old order, the sheet could not have been grown by one more ring without changing its order.

**What this teaches.** That an order repeats inside a patch says nothing about the next ring; each plan has to be asked further out than it is laid. The same limit holds for the new plan: 1,969 triangles were checked, not all sizes.

**The best sheet that keeps the order is now `kept_320`:** 320 triangles, 79 of 106 corners finished, 730 pairs as filed, 0 against, 364 slid apart (every pair judged), farthest corner 1.90, gap 0.0008. Certified, one piece, Euler number 1, plain check passed.

### Going on and repeating are two things

The patches of 964 and 1,969 triangles used so far are not whole rings: the disk they were cut from was too small. Whole rings have 396, 1,066 and 2,816 triangles. Asked again there (exact, SAT, [goes_on.sh](goes_on.sh)):

| | 1,066 triangles | 2,816 triangles |
| --- | ---: | ---: |
| Of the 161 orders of the 124: go on in some order | 161 | **161** |
| ... go on in a repeating order | 29 | **8** |
| Of the 48 we called repeating: still repeat | 27 | **8** |
| `plan_396_far` and `kept_320` go on in some order | yes | **yes** |
| ... in a repeating order | no | **no** |

(Never-opened locks left out throughout.) Repeating orders exist at 2,816, but they get rarer: 70, 29, 8 of the 161 at 396, 1,066 and 2,816. Whether any is left in the end we do not know.

**So "the repeating order" in the sections above is too much said.** The order of `whole_124`, under every sheet since, repeats on the cut patches only. Up to 1,066 one cluster stands in the way: 289, 290 and 291 against 2, 3, 18 and 19, eight pairs. At 2,816 a repeating plan near ours (`plan_396_repeat`) needs 14 of the 1,094 pairs of `kept_320` turned over.

**What we do with it.** A sheet that goes on for ever needs an order that goes on, not one that repeats; repeating was the hope for a finite description. Going on holds as far as we can ask, so the searches stay with `plan_396_far`. What is lost is the easy ending, "close one piece and copy it". If that is wanted, the eight orders are where to start.

**`kept_321`**, found towards the new plan: 321 triangles, **80 of 106 corners finished**, 757 pairs as filed, 0 against, 341 slid apart (every pair judged), farthest corner 1.66, gap 0.0013. Certified, one piece, Euler number 1, plain check passed. It is nearer the fold than the 320, with fewer pairs slid apart.

### 335 triangles in the order that goes on; and two ways to an order that repeats

**What is said here about `repeat_141`, `repeat_100` and 289 is withdrawn, see the next section.** The counts of orders stand.

**`kept_335`**, towards `plan_396_far`, found from `kept_320` by the swap search in 102 minutes: 335 triangles, **82 of 106 corners finished**, 775 pairs as filed, 0 against, 395 slid apart (every pair judged), farthest corner 1.81, gap 0.0016. Certified, one piece, Euler number 1, plain check passed; its order goes on to the whole ring of 2,816, not repeating. A second search that goes first for triangles which finish a corner had 328 triangles and also 82 corners; no difference to speak of. The comparison run in which the order may slip got no further than 321 and 80 in 80 minutes and was stopped.

**All 99 sheets of 60 triangles or more, asked again on whole rings:** 93 go on to 2,816 triangles in some order, 18 in a repeating one. The six that cannot go on are `loose_317`, `loose_333`, `near_87`, `near_90`, `near_115` and `near_124`. The largest that still fits a repeating order was `good_order_111`.

**Two of the eight repeating orders are near our sheets:**

| Order (place in `orders_repeating_48.json`) | To turn over in `kept_335`, inside the 124 | What it means |
| --- | ---: | --- |
| 41 | 8 pairs | 289, 290, 291 on the other side of 2, 3, 18, 19 |
| 19 | 15 pairs | 112 and the fan 242 to 245 interleaved, which never closed before |
| the other six | 17 to 92 | |

**`repeat_141`** takes the first way: from `closed_136`, with 289, 290 and 291 taken off. 290 and 291 went on on the other side within four minutes, and six more triangles with them. 141 triangles, 32 corners finished, 0 against, 99 slid apart, gap 0.0020, farthest corner 1.20; certified, plain check passed, and **its order repeats on the whole ring of 2,816 triangles**. All of the 124 is there **except 289**, which is stuck so far. That is the trouble spot of old ("triangle 19 under 289, 290 and 291", not opened then with room up to 0.6).

**289 goes on when it is laid early.** On the 141 it was stuck in every try, also with up to seven neighbours off. Cut down to the 25 triangles round it, it went on in 15 seconds; on 35, 45, 60 and 80 it was stuck twice each. So the place is not impossible, the order of laying decides. Grown outward again from those 26 with 289 in place:

| Sheet | Triangles | Finished corners | As filed / against / slid apart | Gap | Farthest corner | Order on to 2,816 |
| --- | ---: | ---: | --- | ---: | ---: | --- |
| `repeat_141` | 141 | 32 | 345 / 0 / 99 | 0.0020 | 1.20 | yes, repeating |
| `repeat_100` (289 on, still growing) | 100 | 19 | **49 / 0 / 161** | 0.029 | 1.34 | yes, repeating |
| `kept_340` | 340 | **86 of 106** of the ring | 812 / 0 / 392 | 0.0011 | 2.10 | yes, not repeating |

(All certified, one piece, Euler number 1, plain check passed, every pair judged.) **`repeat_100` is a weak witness:** three quarters of its pairs have slid apart, so it does not contradict the repeating order but hardly follows it either. It has to be finished (37 triangles of the 124 are missing) and then pulled back to the fold.

### Withdrawn: the start on a repeating order. Triangles that hang beside the stack

**Withdrawn (2 January, 03:45).** The section above says that 290 and 291 went on on the other side (`repeat_141`), and that 289 does when it is laid early (`repeat_100`). Both are wrong, and so is the board. Pulled back towards the fold:

- The 26 triangles with 289 come in with **13 of 30 pairs against** the repeating order, all ten of 289, 290, 291 with 2, 3, 18, 19 among them: the piece lies in the old order.
- `repeat_100`, grown on to 109, is refused in every strict pull-back, with 7 to 12 pairs wrong.
- `repeat_141` comes in to 0.25 from the fold on average with 386 of 441 pairs as filed and none against once 366 is off (`beside_140`). But **290 and 291 overlap none of the eleven layers they should lie between**, before or after, and six more strict pull-backs did not bring them in. They stick out beside the stack. They were never turned over.

The sheets are valid, without crossings. What they do not show is a repeating order. Nothing here says it is impossible either.

**Why "0 against" did not catch it.** A pair counts only where the two triangles overlap. A triangle that overlaps nothing is never against anything. [full_order.py](full_order.py) now lists those. The same in the main line:

| Sheet | Triangles | Finished corners of the ring | As filed / against / slid apart | **Beside the stack, no overlap at all** |
| --- | ---: | ---: | --- | ---: |
| `closed_136` | 136 | | 375 / 0 / 40 | **0** |
| `ring_292` | 292 | 76 | 689 / 0 / 261 | **42** |
| `kept_340` | 340 | 86 | 812 / 0 / 392 | **55** |
| `pulled_340`, the same pulled back | 340 | 86 | 894 / **3** / 307 | **33** |
| `kept_353` (new, gap 0.023) | 353 | 86 | 832 / 0 / 435 | **60** |

(`pulled_340`: farthest corner 1.99, gap 0.0032. Against: 234 with 252 and 253, 135 with 254. `kept_353`: farthest corner 2.11. Both certified, one piece, Euler number 1, plain check passed.)

(The count is a lower bound: 290 and 291 in `beside_140` escape it, because they overlap 369 and 370, which stick out with them.)

So the ring is being shut partly by letting pieces hang out beside the stack. That is fair for the bare question whether the patch embeds. It is weak evidence that the layer order can be followed for ever, since further out there is less and less free room beside the stack. Pulling back helps: 85 more pairs fall into place and 3 come in wrong. **From here a sheet is judged by what is left after pulling it back.**

**Corners that do not lean on a hanging triangle.** Of the 106 corners 20 lie inside the 124. Counted again, leaving out every corner with a triangle beside the stack:

| Sheet | Triangles | Finished corners | **With nothing hanging** | Beside the stack |
| --- | ---: | ---: | ---: | ---: |
| `closed_136` | 136 | 32 | 32 | 0 |
| `ring_292` | 292 | 76 | 50 | 42 |
| `kept_340` | 340 | 86 | 55 | 55 |
| `kept_353` | 353 | 86 | 53 | 60 |
| **`pulled_338`** | 338 | 86 | **68** | 31 |

From the 292 to the 353 the wide search finished ten corners, and three of them without a hanging triangle. Pulling the 340 back for 35 minutes gained thirteen. `pulled_338` is the 340 pulled back in eight pieces, without 135 and 234, which had come in on the wrong side: 915 pairs as filed, 0 against, 279 slid apart, gap 0.0015, farthest corner 1.99; certified, one piece, Euler number 1, plain check passed. **This column is the one to raise from here.**

### 363 triangles and 89 corners laid wide; laying wide and then pulling back does not beat 68

Two more hours of wide search (room 1.6), one sheet pulled back afterwards in nine steps, and a search with little room (0.9) from `pulled_338`:

| Sheet | Triangles | Finished corners | With nothing hanging | Beside the stack | As filed / against / slid apart |
| --- | ---: | ---: | ---: | ---: | --- |
| `pulled_338` (the best before) | 338 | 86 | **68** | 31 | 915 / 0 / 279 |
| `kept_363`, wide (gap 0.018) | 363 | **89** | 51 | 67 | 836 / 0 / 478 |
| a wide 360 (not kept here) | 360 | 88 | 58 | 61 | 858 / 0 / 444 |
| `pulled_360`, the same pulled back (gap 0.00013) | 360 | 88 | 67 | 28 | 1,000 / **10** / 292 |

- **The wide search still finishes corners, but by hanging triangles out.** 363 triangles and 89 corners is the most so far; only 51 of them lean on no hanging triangle, fewer than in the 353.
- **Pulling back no longer pays.** The 340 came in with 3 pairs wrong, the 360 with 10, and by the last three steps it had stopped moving. Six triangles have to come off to be rid of the ten; the sheet is then in two pieces, with 83 corners, 64 of them with nothing hanging.
- **With little room nothing gets on.** In an hour and a half from `pulled_338`: 8 laid, 30 stuck, and never a better sheet than the start.

All three tries used one seed or two, so this says how this method fares, not what is possible. `kept_363` and `pulled_360` are certified, one piece, Euler number 1, plain check passed.

**The next rule, tried next** ([eject_settle.py](eject_settle.py) is its later form, which needs the scratch tools to run): a triangle counts as laid only if its surroundings can be drawn in towards the fold straight away in the right order and it then overlaps something. So nothing is left hanging to be found out later. It starts once from `closed_136`, where nothing hangs, and twice from `pulled_338`.

### Laying and drawing in by turns: 174 triangles, 43 corners, nothing hanging

The rule announced above was not enough. From `closed_136` it laid 37 triangles with nothing hanging, then the count of good corners fell from 37 to 28 when one triangle (80) went on: room for it was made by a long push that spread the whole sheet, and the rule only drew in the surroundings. **Drawing in the whole sheet, order kept, for about a minute brought it from 27 back to 38 of 38.**

So [eject_settle.py](eject_settle.py) now draws the whole sheet in after every eight triangles and whenever the count falls, and takes a triangle back if the corners it cost do not return. Three runs, started 06:03; the best after nine minutes, started from the old `near_fold_168`:

| Sheet | Triangles | Finished corners | With nothing hanging | Beside the stack | Pairs as filed | Farthest corner |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| `closed_136` | 136 | 32 | 32 | 0 | 375 of 415 (90%) | |
| `near_fold_168` | 168 | 40 | 39 | | 405 of 460 (88%) | 1.04 |
| **`drawn_174`** | 174 | **43** | **43** | **0** | **447 of 467 (96%)** | **0.86** |
| `pulled_338` | 338 | 86 | 68 | 31 | 915 of 1,194 (77%) | 1.99 |

(Gap 0.0035, one piece, Euler number 1, certified, plain check passed, 0 pairs against. Its order goes on to 2,816 but does not repeat.) It is the first sheet past the 124 in which nearly every pair of layers really lies on top of each other in the filed order. It is also small: 43 corners against 68 in `pulled_338`. Whether it keeps this up past 200 triangles is what the runs are to show; `near_fold_168` was already most of the way at its size, so the gain so far is three corners and a tighter stack.

**Past 200 triangles it still holds (07:00).** All three runs kept growing for an hour with every finished corner free of hanging triangles:

| Run, after about an hour | Triangles | Finished corners | With nothing hanging | Beside the stack | Pairs as filed / against / slid apart |
| --- | ---: | ---: | ---: | ---: | --- |
| **`drawn_200`**, from `near_fold_168` | **200** | **47** | **47** | 1 (376, on the rim) | 521 / 0 / 26 (95%) |
| from the tight 177, corners preferred | 195 | 46 | 46 | 1 | 517 / 0 / 24 |
| from the tight 177, no preference | 194 | 40 | 40 | 0 | 545 / 0 / 34 |

(`drawn_200`: the whole 124 is in it, gap 0.0016, farthest corner 1.12, certified, one piece, Euler number 1, plain check passed.) Most of what has gone on is rim: 32 triangles more than `near_fold_168`, seven corners more. The hard part, shutting corner after corner with all neighbours in place, is still ahead: 59 of 106 are open. The same method is now also being tried on the repeating order, from the 140 above without the triangles that stuck out, with 289 to 291 laid first.

**After the full two hours (08:01): 226 triangles, 52 corners, none beside the stack.** `drawn_226`: 647 of 686 pairs as filed (94%), 0 against, 39 slid apart, gap 0.0012, farthest corner 1.26, the whole 124 in it; certified, one piece, Euler number 1, plain check passed. The other two runs ended at 209 triangles with 49 corners and 207 with 43, likewise none of their finished corners leaning on a hanging triangle. Over the run, 58 triangles more than `near_fold_168` gave 12 corners more; between them the three runs had 57 tries that got stuck or were refused, on many different triangles (123 three times in one run, no other more than twice). No triangle stands out as the obstacle so far. All three are being continued, one with more room.

**The repeating order, first hour: no evidence yet.** From a tight 134 the same method reached 163 triangles and 39 corners (`drawn_163_repeat`, 402 of 406 pairs as filed, 0 against, nothing beside the stack). But the repeating order differs from the one that goes on in 51 pairs of the ring, and **not one of them has both triangles in this sheet**: it is a good sheet of either order. Triangles 289 and 291, where the two part, were tried four times each and did not go on. Until they lie on the new side, this says nothing for or against repeating.

### The spot where the repeating order parts from the other one opens

The repeating order needs 289, 290 and 291 on the other side of 2, 3, 18 and 19. Two starts on that were withdrawn above. Another two hours of laying and drawing in reached 193 triangles and 45 corners (`drawn_193_repeat`) without any of the three: eight tries failed. So the spot was cut out: 18 triangles join 288 to 2, 3, 18 and 19, and with the three that makes **21**.

1. **Laid one after another, they turn over but stand up.** All 12 pairs come on the new side, yet 289 and 290 stay tilted by 73 to 75 degrees, in 18 of 18 runs, and overlap the others by a few hundredths of a triangle. That would have passed the count of pairs used so far. Drawing in only some corners lays these two flat and stands 291 up instead.
2. **First order sees no obstacle.** [lockset.py](lockset.py) finds no locked corner pair among the 21 in the new order, and none in the old.
3. **Opened straight from the fold, they lie flat.** [near.py](near.py) starts with all layers together and lets them part. All 21, and then 27 with more layers, open in the repeating order:

| Sheet | Triangles | Pairs as filed | Tilt of 289, 290, 291 | Farthest corner moved | Gap |
| --- | ---: | ---: | --- | ---: | ---: |
| `turned_21` | 21 | 25 of 25 | 7, 8, 11 degrees | 0.27 | 0.058 |
| `turned_27_wide` | 27 | 82 of 82 | 4, 10, 9 | 0.20 | 0.027 |
| **`turned_27`** | 27 | **82 of 82** | **0, 2, 2** | **0.03** | 0.0005 |

All are certified and pass the plain check. [side.py](side.py), which shares nothing with the other scripts but the numbering, finds 289 and 290 below all of 2, 3, 18, 19, and 291 above 2 and 3 and below 18 and 19, each overlapping by 88% of a triangle in `turned_27`. In the other order (`drawn_226`) 290 and 291 lie above all four. `bash turned.sh` opens the 27 again in about a minute at three sizes (0.20, 0.09 and 0.03 from the fold).

**What it means.** The repeating order is not blocked at the one place where it seemed to be. **What it does not mean:** 27 triangles are not a surface. The 51 pairs in which the two orders differ also include pairs on the rim of the ring, only 8 of the 51 are in this piece, and every piece has to open together with all the others. An earlier attempt to open all 124 this way, in other orders, stalled.

**Growing outward from it is not solved.** Laying on from `turned_21` reached 48 triangles and 8 corners with all 12 pairs kept, but 289 and 290 crept up again to 48 degrees. So the next try is to open larger pieces (63, 137 and 196 triangles) from the fold.

**The order that goes on, meanwhile:** 232 triangles, 53 corners, nothing beside the stack (`drawn_232`: 669 of 708 pairs as filed, 0 against, gap 0.0020, certified, plain check passed). Slower now: six triangles and one corner in an hour and a quarter.

**Step by step at the fold it goes on: 42 triangles (10:10).** Asked to open 63, 137 or 196 triangles of the repeating order in one go, near.py opened none (19 and 3 starts for the first two, best gap about -2e-5; the 196 was stopped). One triangle at a time works: [step_at_fold.py](step_at_fold.py) (needs the scratch tools) adds a triangle, opens the whole larger piece afresh from the fold, and keeps it only if it opens. In seven minutes two runs went from 27 to 40 and 42 triangles.

`turned_42`: 42 triangles of the inner 124, **all 88 pairs as filed**, 289 to 291 tilted by 3, 10 and 9 degrees, farthest corner 0.21 from the fold, gap 0.020, certified, plain check passed, `side.py` agrees on all 12 pairs. `bash turned.sh turned_42` opens it again. About half of the tries with a further triangle failed in 15 seconds; some of those triangles went on later or in the other run, so a failed try says little. Both runs go on. As the piece grows fewer starts open (9 of 23 at 30 triangles, 1 of 11 at 42), so this will need more time per step or a start from the last opening.

**The order that goes on, after two more hours:** 237 triangles and 55 corners (`drawn_237`, the whole 124 in it, 54 corners with nothing hanging), and in another run 243 triangles and 57 corners (`drawn_243`, 56 with nothing hanging, 685 of 701 pairs as filed). The second one **lacks 290 and 291**, which it took off and did not lay again: its count is higher because it avoids the very spot discussed here. Both certified, 0 pairs against.

**Both methods together: 57 triangles in the repeating order, still flat (10:30).** Starting each opening from the last one did not help (of 7 further triangles 1 went on, against 2 from a fresh start, 20 seconds each). What helps is to take the flat piece from the fold and lay on with the quick method, with little room (0.5), drawing in, and **refusing any step that tilts 289, 290 or 291 by more than 30 degrees** ([lay_flat.py](lay_flat.py), needs the scratch tools). In six minutes the run laid ten triangles on a 47.

`turned_57`: **all 109 pairs as filed**, 289 to 291 tilted by 14, 22 and 8 degrees and overlapping 2, 3, 18 and 19 by 49 to 69% of a triangle (`side.py`), 2, 3, 18, 19 and 288 by at most 23, farthest corner 0.51, 8 corners finished with nothing hanging, gap 0.0020, certified, plain check passed. All 57 lie in the inner 124. The next marks are the 124 and the other 43 pairs in which the two orders differ: still only 8 of 51 are in the piece.

### 262 triangles in an order that repeats (11:20)

The run on the order that goes on, continued from the 243, reached **262 triangles and 63 corners, none of them leaning on a hanging triangle** (`drawn_262`: 752 of 764 pairs as filed, 0 against, 12 slid apart, gap 0.0004, farthest corner 1.20, one piece, Euler number 1, certified, plain check passed). It had taken off 289 and no longer has any of 289, 290, 291.

**Without those three it does not disagree with the repeating order in a single one of its 764 pairs.** The exact test agrees: [goes_on.sh](goes_on.sh) finds an order of the whole 2,816 that contains it and repeats. So this is a sheet of the repeating order too, the largest so far, and the two lines of work are one:

| Sheet | Triangles | Pairs against the repeating order | All of those are at |
| --- | ---: | ---: | --- |
| `drawn_262` | 262 | **0** | |
| `drawn_237` | 237 | 8 | 289, 290, 291 |
| `pulled_338` | 338 | 17 | nine triangles; without them 329 remain |

**What is missing.** The 262 contains none of the 51 pairs in which the two orders differ, so it says nothing about the spot at 289 to 291. That spot is opened by itself, flat, in `turned_57`. **Nobody has yet put the two together**, and that is the next step: 289 to 291 on the new side in a sheet of this size.

**A stronger pull, and how flat the small pieces are.** [flat.sh](flat.sh) (needs the scratch tools) brings any sheet towards the fold with exact small linear programmes: farthest corner first, every gap and the order kept. With gaps allowed to shrink to 0.00001:

| Piece in the repeating order, with 289 to 291 | Farthest corner from the fold after the pull |
| --- | --- |
| 47 triangles | 0.007 |
| 57 (`turned_57`) | 0.066, still falling when time ran out |
| 58 to 66, later in the same run | 0.24 to 0.26 |
| 69 | 0.30, no longer falling |

From 60 triangles on, that run holds a complete first-order lock (pattern 16), which may be what keeps it up; one of the kinds that has opened before. With the strong pull inside the laying ([lay_flat.py](lay_flat.py) is now that form) another run has 60 triangles (`turned_60`) with all 114 pairs in order, 289 to 291 tilted by 5 to 9 degrees.

### 93 triangles with the spot in them, 273 without (11:55)

Both halves have grown. Neither has a pair against the repeating order, and for both [goes_on.sh](goes_on.sh) finds a repeating order of the whole 2,816 that contains it.

| Sheet | Triangles | Finished corners, of 106 | Pairs in order, of all | Of the 51 deciding pairs | 289 to 291 in it |
| --- | ---: | ---: | --- | ---: | --- |
| `turned_93` | 93 | 17, all clean | 180 of 180 | 8 | yes, tilted 5, 16, 14 degrees |
| `repeat_273` | 273 | 67, 65 clean | 838 of 847, 9 apart | **4** | no |

"Clean" means that none of the corner's seven triangles hangs beside the stack. Both are one piece with Euler number 1, certified, and pass the plain check (gaps 0.0012 and 0.0001). `turned_93` has no first-order lock. 44 triangles of the ring of 124 are still missing from it; 3 are missing from the other (289, 290, 291).

**The 273 no longer fits both orders.** It holds four deciding pairs on the rim, on the repeating side: 122 with 349, 123 with 350, 321 with 196, 322 with 195. [side_pairs.py](side_pairs.py), which does not use the order files, finds each pair really overlapping (0.56 to 0.92 of a triangle) with the right one on top, and all eight triangles lying (tilts 3 to 26 degrees). In `turned_93` the eight pairs at 289 to 291 overlap by 0.78 to 0.87. So 12 of the 51 have now been seen on the repeating side, **in two different sheets, not together**. The other 39 have not been seen.

**The strong pull fails on a large loose sheet.** On the 329 triangles that remain of `pulled_338`, [flat.sh](flat.sh) ran for 900 seconds and pushed triangles through each other in 4 places, with 28 changes of order. It saw this itself and threw the result away. It only watches pairs that lie on each other in the fold, and in a loose sheet others meet. It is of use for small pieces, and every sheet made with it is checked for crossings separately.

### 150 triangles with the spot in them, lying flat (13:05)

The mark set at 11:20 is reached: **triangles 289, 290 and 291 lie on the repeating side in a sheet of 150 triangles** (`turned_150`). All its 314 pairs are in the order filed, nothing hangs, and no triangle is tilted by more than 14 degrees. The eight deciding pairs at the spot overlap by 0.83 to 0.86 of a triangle, checked without the order files ([side_pairs.py](side_pairs.py)).

| Sheet | Triangles | Finished corners, of 106 | Pairs in order, of all | Of the 51 deciding pairs | 289 to 291 in it |
| --- | ---: | ---: | --- | ---: | --- |
| `turned_150` | 150 | 29, all clean | 314 of 314 | 8 | yes, tilted 6, 13, 10 degrees |
| `repeat_286` | 286 | 70, all clean | 880 of 893, 13 apart | 4 | no |

Both are one piece with Euler number 1, certified, and pass the plain check (gaps 0.0006 and 0.0015); neither has a first-order lock; neither has a pair against the repeating order, and [goes_on.sh](goes_on.sh) finds a repeating order of the whole 2,816 containing each.

So the spot that stopped the repeating order on 2 January in the morning (18 of 18 runs ended with 289 or 290 standing upright) is no obstacle at this size. What made the difference was to open it first, flat, at the fold, and to keep every later step flat.

**What is still missing.**

- The two sheets are still two. 146 of the 150 triangles are also in the 286; the 150 adds 233 and 289 to 291. It lacks 26 triangles of the ring of 124. In the laying, 5, 6, 20 and 38 have failed most often.
- 12 of the 51 deciding pairs have been seen. **Each of the other 39 needs a triangle that is in neither sheet**, most of them in the run 360 to 370 on the rim. Nothing is known about those yet.

### The rim strip 360 to 370 opens too (14:20)

39 of the 51 deciding pairs had not been seen. 26 of those involve the strip 360 to 370, and that strip turns out to hang directly on the spot itself: 361 on 289, 365 on 290, 369 on 291. So it can be tried in a small piece.

**Added last, it did not go in.** At the fold, 361, 365 and 369 were added one at a time to the flat 47: no opening in 11 attempts. In `turned_150` as it stands, 365 has no free angle about its edge, 361 less than one degree, 369 about 17 ([hinge.py](hinge.py), steps of a quarter degree).

**Laid first, it does.** The strip with 289 to 291 opens by itself (14 triangles, wide gaps). Other triangles were added round it at the fold ([rim_first.py](rim_first.py)) up to 34, then with the flat laying ([lay_flat.py](lay_flat.py)):

| Sheet | Triangles | Finished corners, of 106 | Pairs in order, of all | Of the 51 deciding pairs | Of those, never seen before |
| --- | ---: | ---: | --- | ---: | ---: |
| `strip_51` | 51 | 5 | 68 of 68 | **15** | **11** |
| `turned_166` | 166 | 35, all clean | 365 of 365 | 8 | 0 |
| `repeat_290` | 290 | 71, all clean | 912 of 928, 16 apart | 4 | 0 |

In `strip_51` each of the 15 pairs overlaps by 0.94 to 0.98 of a triangle with the right one on top ([side_pairs.py](side_pairs.py)), and none of the triangles in them is tilted by more than 2 degrees. The 11 new ones are 15 with 363, 16 with 364, 17 with 365, 18, 19, 67 and 68 with 369, 20 with 368, 64 with 366, 65 with 367, 66 with 368. All three sheets are one piece with Euler number 1, certified, pass the plain check, and go on to 2,816 in a repeating order ([goes_on.sh](goes_on.sh)). `turned_166` holds one complete first-order lock (pattern 11), the others none.

**Count so far: 23 of the 51 deciding pairs seen on the repeating side**, spread over three sheets. Not seen: 28, of which 15 are at this strip (1 to 4 and 21 to 27 against 360 to 367, 67 and 68 against 370) and 13 elsewhere on the rim.

**What to watch.** `strip_51` does not contain 1, 2, 3 or 4, and `turned_166` has 2 and 3 but not the strip. The first run to put 2 in next to the strip took 291 and 369 off to do it. Whether 1 to 4, the strip and 289 to 291 all fit at once is open. **The lesson again: what fails when laid last may go in when laid first.**

### Triangle 2 goes through the closed strip: 26 deciding pairs in one sheet (14:45)

The question left open at 14:20 is answered for 1, 2 and 3. In the repeating order, 2 and 3 lie **between** 290 and 291: above 289, 290 and 361, below 291 and 369. The strip 360 to 369 joins those two sides and finishes two corners there (696: 289, 361 to 365, 290; 697: 290, 365 to 369, 291). So 2 has to sit inside something that is closed on that side.

**How tight this is.** Triangle 2 was taken loose, without any neighbour, and put at the fold with parts of the strip ([wedge.py](wedge.py)). Without the strip, or with half of it, it opens easily (254 of 254 orders, 69 of 77). With both corners finished (13 triangles, 361 to 369) one order in about 1,700 opened (`wedge_13`, a test piece, not a sheet: it is in two parts). With 360 and 370 as well (15 triangles) none of about 1,350 did (runs may have tried the same order twice). That last is a failed search, not a proof, and 370 next to 2 is still open.

**In a whole sheet** the flat laying found it by itself, by putting 2 in while 291 and 369 were off and bringing them back afterwards:

| Sheet | Triangles | Finished corners, of 106 | Pairs in order, of all | Of the 51 deciding pairs | 289 to 291 | 1 to 4 | Strip |
| --- | ---: | ---: | --- | ---: | --- | --- | --- |
| `wedge_57` | 57 | 7, all clean | 97 of 97 | **26** | all | 1, 2, 3 | 360 to 369 |
| `strip_58` | 58 | 4, all clean | 83 of 83 | 21 | 289, 290 | 2, 3 | 360 to 368 |

`wedge_57` is one piece with Euler number 1, certified, passes the plain check (gap 0.0004), has no first-order lock, and goes on to 2,816 in a repeating order. 289 to 291 are tilted by 8, 7 and 11 degrees. Checked without the order files ([side_pairs.py](side_pairs.py)), all 26 pairs overlap with the right one on top: those of 2 and 3 by 0.73 to 0.74 of a triangle, the others by 0.42 (15 with 363) to 0.87. No triangle in them is tilted by more than 25 degrees.

**Count: 32 of the 51 deciding pairs seen on the repeating side.** The 19 not seen: 4 with 360 and 361, 27 with 360 and 361, 67 and 68 with 370, and 13 elsewhere on the rim (136 with 235, 234 with 137 and 252, 253 with 235, 268 with 124, 269 with 125, 320 with 196 and 274, 321 with 274, 351 with 44, 352 with 45, 353 with 127, 354 with 126).

**A second-order proof was tried and does not work (yet).** Forces on edges and pressures between layers that balance at the fold give a quadratic inequality that every sheet near the fold must satisfy. Using only layers over the same base face, no combination of them rules out 10, 11 or the joined 28; for 9 and 17 the solver was not accurate enough to say. For the 10-triangle pattern second order even allows clean directions with large slides, and 128 builds from them still did not open. So it is not settled.

### If 9, 10, 11 and 17 all had to stay shut, one small place would decide

Superseded in part: pattern 11 opens, see above. The counts below are still right.

All 504 orders (so also the 252) contain 15 a, 15 b **and** 15 c, and always at the same place, up to turning everything over. The three overlap in 18 triangles. `orders.sh` prints which patterns the orders contain.

Those 18 triangles are not one sheet: they are ten parts, joined only through the rest of the patch. Loose, they open now and then. Joined by the fewest triangles my search found, they have not:

| Piece | Triangles | Builds that opened |
| --- | ---: | --- |
| 15 a, loose | 15 | 2 of 219 |
| 15 a, joined | 28 | 0 of 373 |
| 15 c, loose | 15 | 10 of 472 |
| 15 c, joined | 29 | 0 of 297 |
| all three, joined | 31 | 0 of 100 |

At the loose rate, 15 c joined should have opened about 6 times, so joining seems to matter. For 15 a (about 3 expected) the count says little. This is sampling, not a proof. `bash joined.sh` repeats it with fewer builds.

Growing from the loose opening gave open collections of 45 to 49 triangles, but each is two or three separate parts, so it is **not** a sheet of that size and is not filed under `sheets/`. The growth stopped mostly at triangles that would join the parts (28, 92 and 93 among them).

A second-order YES is weak too: the same kind of test, run on the second 69-triangle order, said it opens, but 3 short builds did not get there.

`bash ring69.sh` repeats the first two rows and the sheet in about a minute.

**Not working yet.** The whole 6-layer disk. The best motions found for it still break about 70 to 120 conditions, and a sheet built from one has 1,650 crossing pairs of triangles. The order there was picked for few nested places, not for few shut gaps.

## Corrections

**17:55 on 30 December.** The sheets of 114 and 164 triangles in a repeating order were described as having lock 11 inside. They do not: the grower took it apart while backing off. The distances measured on them were read as the cost of lock 11, which was wrong too.

**16:00 on 30 December.** The 504 orders without lock 11 were called the candidates for a sheet that comes down to the fold. They are not: none of them goes on to 396 triangles without a lock that never opened.

**14:00 on 30 December.** The joined piece (28, 29 or 31 triangles) was reported as never opening, 0 of about 770 builds. It opens; the old builder could not find the way.

**12:05 on 30 December.** Up to 11:43 this note listed pattern 11 among those that never open, and the 252 and 504 orders rested on that. It opens at a wider start. The conclusion "one small place decides the patch" is withdrawn.

**11:20 on 30 December.** Up to 10:42 this note treated a first-order lock as if it kept a patch shut, and planned to call the 124-triangle patch out once every order had one. Every order has one, but five of the lock patterns open anyway. "Locked" here only ever means to first order.

**10:31 on 30 December.** That version said 11 of the 16 orders had only a best motion and 3 were not settled. The right numbers then were 9 and 4. All 16 are now checked.

**10:05 on 30 December.** That version offered "above or below, never on one side of the surface" as a working rule that would avoid the locks. For the 34-triangle lock it does. For the whole 124-triangle patch it fails, see above.

**09:42 on 30 December.** That version said the two copies "alone separate freely", so that only what is attached holds them. That test ran on the wrong triangles (positions mixed up with triangle numbers). The copies are nearly stuck by themselves, see the lock section.

**08:16 on 30 December.** The table said "gaps" but counted rules, and one shut corner pair can make several rules. So "more than 14" at 124 triangles and "more than 12" on `base_12_1` limit rules, not corner pairs, and say little about how far an order is from opening. The two small counts, 1 and 3, are right either way. `fewest.py` now counts corner pairs.

**06:05 on 30 December.** That version concluded that the whole folded tiling "cannot be pried off" these surfaces and proposed loose sheets instead. The first-order statement stands. The conclusion was too strong.

**05:49 on 30 December.** The first version of this note said that 31 of 32 "minimal ways to nest" were impossible and listed one as undecided. That list was incomplete: the program fixed one mouth per nested corner and left out larger nestings. One patch alone has 15,200 mouth
patterns. The table above replaces it and covers all of them.

[corner_rule.py](corner_rule.py) adds to Astra's rules that every pair of corners needs one displacement that suits all triangles around it. In its weak form (valid in the limit) it still allows 6 layers on three surfaces.

## Next

1. Grow past lock 11 while staying within 0.4 of the fold, then pull in: does the whole 124 stay at about 0.07, or do the locks add up? If they add up with size, the route dies; if not, it is a candidate for going on for ever.
1. Shut the whole ring round the 124 (20 corners left in `pulled_338`, and 18 more that lean on a hanging triangle); then the sheet is the 396.
1. The local statement: list the different neighbourhoods of a corner about to be shut (the order repeats, so there are finitely many up to symmetry) and ask of each whether it can always be shut within R steps. Start with the corners that fail.
1. The same with a deeper inside: a sheet with corners at least 4, better 6, steps from the rim, freezing more as it grows (`RATCHET`).
1. Does a smaller reach do (4, 3)? Does the reach needed grow with the sheet?
1. Farthest corner against size from several starts that do not come from one another.
1. Pull `good_order_123` in by other routes: is 0.55 a price or a trap? The 51 round the hole needs only 0.35.
1. Try arrangement B of `core_32`: no list of ours uses it, and it can avoid both knots.
1. List the costly spots of each of the 48 orders and pick the cheapest. Do orders with an unopened lock kind come out cheaper?
1. Can the price of a knot be proved? 21 triangles may be few enough for an exact argument.
1. From that, the whole 124.
1. Then 396.
1. Is there a simple rule for which triangles must swing, so that orders can be chosen without them before growing?
1. Close the 23 triangles of the 124 it leaves open.
1. Look for new locks in the repeating orders of 396 triangles.
2. Patterns 9, 10 and 17: open them or prove they cannot open.
3. Find the second-order rule at the corners 5, 696, 698 by hand. If it can be repeated wherever two special triangles meet, that is a candidate for the infinite construction.
