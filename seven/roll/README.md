# seven/roll — rolling many sheets, fast

A C++ solver that grows the never-rejoining {3,7} sheet (`disk(n)`: n full layers of unit equilateral triangles, seven at
each inner corner, nothing crossing) from nothing, and tools that measure what comes out. It exists to ask a question the
lab could not: not "is there one more layer" but **what do the sheets look like as a population, and how much room is left
in them at each depth**.

Nothing here proves anything about the endless sheet. Finite sheets only. Not served on the web.

## Run it

```bash
F="-O3 -march=native -ffast-math -fopenmp -std=c++17"
for p in roll measure selftest freedom nextlayer outward press; do g++ $F -o $p $p.cpp; done
./roll --to 7 --seed 3 --threads 4 --dt .02 --mu 3e-6 --margin .7 --skin .15 --hub .1 --level 1e-4 --settle 60 --out o3   # ~11 s on 4 cores
./selftest o3/sheet_7.bin          # 8 checks: contact search, held corners, no tunnelling, unit edges
python3 -I check.py o3/sheet_7.bin # an independent check, sharing no code with the solver; takes patches too
./ensemble.sh 1 7 10 ens           # as many seven-layer sheets as fit in 10 minutes, one a core
python3 -I ensemble.py ens         # what they look like, by number of layers
./freedom ens/sheets/*.bin         # how much room is left
```

A sheet file is two int32 (layers, corners) and the corner positions as doubles, in `disk.hpp`'s order, which is
`../lab/disk.py`'s. A corner that is NaN is absent (a patch). Long runs: `.github/compute/seven-roll.json`, a queue that
`seven-roll.yml` runs on GitHub's machines when that file is pushed; sheets come back as artifacts.

| file | holds |
|---|---|
| `disk.hpp` | the abstract disk |
| `solver.hpp` | the barrier solver: springs on the edges, a repulsion between parts closer than `dhat`, Newton steps by conjugate gradients, a step filter, an incremental contact list |
| `roll.cpp` | growth: a new layer is planted full size by dynamic programming along the rim, strained stars are cut and planted again, the springs are stiffened as the strain falls |
| `local.hpp` | local Monte Carlo: take out one star or branch, plant it elsewhere, relax only its surroundings, keep it if the energy is lower. Many at once, one a thread |
| `nextlayer.cpp` | with the sheet held still: at how many rim corners is there no way to complete the star without a crossing |
| `stack.py`, `press.cpp` | no growing: all layers at once as a stack over a repeating surface, then the edges pressed back to 1 |
| `data/stack_6.bin`, `data/stack_7.bin` | exact sheets of 6 and 7 layers made that way |
| `seam.py`, `dock.py` | how short a cut through the middle is, and what happens when halves of two different sheets are put together |
| `measure.cpp`, `ensemble.sh`, `ensemble.py` | many sheets and their measurements |
| `freedom.cpp` | the room left: how much of its range can a rim star swing through |
| `check.py` | the independent check |
| `coils.py` | counts places where no second layer can follow closely |
| `corners.py` | which corners could move outwards, and how sharply the sheet is folded round them |
| `turns.py` | bends a sheet in turns: cuts out what holds most of the misfit, lets `roll` plant it again by the motion of the rest, keeps what is better |
| `movable.py` | whether a whole sheet, or its first layers, can move outwards, by linear programme (its "no" can be wrong, see `certify.py`) |
| `certify.py` | a certificate that a sheet can move outwards, which does not rest on the programme's verdict |
| `data/outward_5*.bin` | two sheets of 5 layers that can, with their velocities (`.motion`); not the lab's `sheets/outward_5.json`, which crosses itself |
| `steer.py` | how far a sheet is from being able to move outwards, and a prototype that steers it there (no contact yet) |
| `outward.cpp` | the same with contact: bends a finished sheet until it can move outwards and never lets it cross itself |
| `tojson.py` | a sheet in the lab's JSON form (`P`, `T`), for `../lab/verify.py` and the tools under `../lab/forever/` |
| `exact.py` | the proof that a sheet or patch is exact and does not cross itself, with Codex's certificate, for any set of corners |
| `far.cpp`, `farcheck.py`, `farstat.py` | growth past the wall: corners that do not get their seven triangles stop for good, the rest grows on, ring after ring, exact after each. The tiling is made on demand, so depth is no limit. `farcheck.py` is the independent check with the whole-number proof, `farstat.py` the shares ring by ring |
| `voids.cpp`, `fill.sh`, `voids.sh`, `tostate.py`, `trap.py` | layer 8 with some corners of ring 7 left unfinished: fill it fan by fan, or choose the voids first and grow the rest; `voids` closes a nearly right sheet exactly, opening more voids only where the springs still pull |
| `deep.sh` | the long recipe for layer 8 |

## Speed

| | before (`../lab`) | here |
|---|---|---|
| seven full layers | 3 to 5 hours on a runner | 13 to 18 s on one core; 11 s on four |
| six full layers | | 2.2 to 3.5 s on one core |

Before, a layer was grown from small triangles by thousands of linear programmes. Three things made the difference:
planting whole stars at full size where they fit, Newton steps on a barrier energy (the length equations stay well
conditioned at every depth, so plain conjugate gradients converge in about 17 steps), and never searching for contacts from
nothing. The gaps here are smaller than the lab's widest sheet (0.0903) because each is widened for seconds, not hours.

## What 270 rolls show

Seeds 1000+ and 2000+, two runners, one hour: 270 sheets of six layers, 227 of seven, every one free of crossings by the
solver's own test. Three were checked again by `../lab/verify.py` and `check.py`. Of the 43 that did not close, 8 ran out of
the hour and 35 were stuck in one of two deadlocks of the driver (both fixed since; 12 of the 35, drawn at random, were rolled
again and all closed). With both fixes 40 of 40 new seeds closed in a median of 33 s, four at a time on four cores (about 440 an
hour); `check.py` passed all 40, and they give the same free share, 0.0935 ± 0.0049. The row for 8 is four
**jammed** sheets from independent seeds: complete, not crossing, but not sheets of unit triangles (see "Layer 8" below).

| layers | sheets | spacing between facing parts | rim radius | sheet per unit volume near the rim | free share of a rim star's range | its log |
|---|---|---|---|---|---|---|
| 3 | 270 | 1.52 | 2.62 | 0.16 | 0.749 | -0.37 |
| 4 | 270 | 1.58 | 3.39 | 0.22 | 0.662 | -0.52 |
| 5 | 270 | 1.40 | 4.17 | 0.52 | 0.460 | -0.92 |
| 6 | 270 | 1.15 | 4.91 | 1.26 | 0.246 | -1.63 |
| 7 | 227 | 0.85 | 5.48 | 2.62 | 0.094 | -2.81 |
| 8 (jammed) | 4 | 0.61 | 5.79 | 4.96 | 0.027 | -4.73 |

(Density and the last two columns for 3 to 6 layers are from 60 separate rolls, for 7 from 12 of the 227; the free share alone
over all 227 is 0.0945 ± 0.0049. Every number behind the table for 3 to 7 layers is in `data/ensemble.csv`, but for the density.)

1. **There is one typical sheet.** The spread of every bulk quantity shrinks with depth (mean turning per corner: 4.7% between
   seeds at 3 layers, 0.6% at 7; alignment of facing parts: 20% to 1.5%). No quantity measured at layers 3 to 6 predicts
   the gap or the effort at layer 7: every rank correlation is within noise (0.13 for this many sheets). Only overall size
   carries over (radius at 6 against spacing at 7: -0.47). So there is no lucky family for selection to find among random rolls.
2. **The sheet stops growing outwards.** The rim moves out by 0.78, 0.74, 0.57 and 0.31 for layers 5 to 8, while each layer
   brings 2.6 times the corners of the last. What is new goes inwards.
3. **The room goes as if the sheet were random obstacles.** Averaged over a sheet, -ln(free share) = 0.53 + 0.85 × density
   fits layers 5 to 8 to within 0.05. Fitted on layers 5 to 7 alone the line predicts 4.92 for layer 8; the four sheets give
   4.73 ± 0.10. (Star by star inside one sheet the trend has the same sign and about half the slope.)
4. **The inside does not adapt.** Folds at the hub are 52° rms at every depth, rising to 90° at the rim of layer 7. Alignment
   exists only between parts closer than about 0.3.

## Tight coils come with size

A zigzag strip of four triangles folded the same way by more than 90° each time, or of six by more than 54.74°, leaves no room
to first order for a second layer over its middle (a draft argument in `searches/08/winding.md` on the sleepy-pascal branch). That note
found such coils only in its two largest plain sheets, one sheet a size, and asked if size is the reason. `coils.py`, on many:

| layers | sheets | four in a row, per sheet | six in a row, per sheet | sheets with neither |
|---|---|---|---|---|
| 5 | 60 | 0 of 1,386 strips | 0 of 798 | 60 |
| 6 | 60 | 0.30 of 3,696 | 0.02 of 2,156 | 44 |
| 7 | 267 | 9.85 of 9,744 (2 to 22) | 0.49 of 5,712 (0 to 4) | 0 |
| 8 (jammed) | 4 | 189 of 25,578 (177 to 200) | 4 of 15,022 (2 to 7) | 0 |

So it is. Every rolled sheet of seven layers has at least two places that a second layer could not follow closely.
The note's own `scan.py` gives the same counts on the four sheets tried with both; its one grown 7-layer sheet had 10 and 0.

## Layer 8: complete, jammed, not solved

**There is no exact 8-layer sheet here, whole or in part.** A complete one with edges a few per cent off comes in about two
minutes on four cores. Four such sheets, from independent seeds, were then relaxed for two and three quarter hours each on a
four-core runner (`deep.sh`; a fifth seed stuck at layer 7). All four are whole and free of crossings, and all four are jammed:

| seed | edges within 0.1% of unit | rms edge error | worst | free share |
|---|---|---|---|---|
| 101 | 66% | 0.23% | 2.0% | 0.025 |
| 102 | 76% | 0.18% | 3.6% | 0.027 |
| 104 | 63% | 0.32% | 9.5% | 0.028 |
| 105 | 80% | 0.15% | 1.8% | 0.028 |

It levels off far from zero: once each sheet was whole, two and a half hours brought the rms error down by 16 to 30%, and the
last 45 minutes by 1 to 6%. That is this procedure getting stuck, not a proof that there is nothing to find. An earlier sheet was pushed harder by hand:

- Stiffening its springs 300 times brought the rms edge error to 0.27% and no further.
- Taking out the fans that carry the most load (`--shed`) until the rest is nearly at rest leaves about 1,600 of the 2,639
  stars of layer 8 in place. Three or four spots on rings 6 and 7 stay locked: something is caught in them. Four attempts to
  finish such a sheet ended with 11 to 715 crossings and were thrown away.
- Taking a locked star out and growing it again (`--unlock`) frees the spot, but its branch then regrows into dead ends. It
  went round in circles for half an hour and lost complete stars on the way.

For comparison, the largest exact patch on the board has all seven layers and 1,813 stars of the eighth.

## Steering the growth

`roll` can lean on the sheet while it grows: `--pull` pushes every corner outward (below 0: inward), `--align` turns triangles
towards one plane, `--shell` turns them to face the centre like the skins of an onion (below 0: on end, like pages). With all
of them off the output is byte for byte what it was. The question is whether a steered sheet keeps more room at its rim than a
random one (0.094 at 7 layers, with a spread of 0.005 between sheets). One or two sheets a setting:

| 7 layers | free share | rim radius |
|---|---|---|
| `--pull 1e-4` | 0.062, 0.067 | 5.72 |
| `--pull -3e-5` (layer 7 only) | 0.104, 0.100 | 5.37 |
| `--align 3e-5` | 0.100, 0.096 | 5.39 |
| `--align 1e-4` | 0.108 (the other seed did not close in 110 s) | 5.22 |
| `--shell -1e-4` (pages) | 0.098, 0.102 | 5.44 |
| `--shell -3e-4` (pages) | 0.090, 0.098 | 5.35 |
| `--shell 1e-4` (onion) | **0.109, 0.118** | 5.11 |
| `--shell 3e-4` (onion) | neither seed closed in 100 s | |

Order comes at a price: an ordered sheet is also a more compact one, and the two nearly cancel. Onion skins do best, a fifth more
room than random. Random sheets already lean to pages (mean of 1.5 cos² - 0.5 between a triangle's normal and the radius is
-0.244 ± 0.005 over 40 of them, 0 being no preference), so asking for pages changes little.

All of these stay within 0.25 of the line -ln(free share) = 0.53 + 0.85 × density. From 6 to 7 layers that number grows by 1.2 and
from 7 to 8 by 1.9, so none of these settings buys a layer. Every finished sheet in the table passes `check.py`.

**Whether the extra room carries to layer 8 is not settled.** Two onion sheets, two random ones and four that resist folds (next
section but one) were grown on from layer 7 with one core and nine minutes each. The solver cuts and replants all the time, so the counts swing;
averaged over five reports 100 s apart, the corners of layer 8 absent out of 6,909 are 889 and 788 (onion), 815 and 726 (random), 791, 816, 734 and 789
(resisting folds). Eight sheets with very different room all end in one narrow band, so this count looks like a property of the cutting
and replanting, not of the sheet, and says little either way. None of the eight is a sheet of unit triangles.

## A sheet that starts folded

The `unfold` note on the magical-thompson branch pries real sheets off a folded surface, where up to 24 layers of triangles lie
on each other ([`five.json`](https://github.com/minormobius/agent01/blob/3370bd0c5cca099cda03ee82f2ffd635d7bbda75/seven/lab/forever/screw/searches/04/stack/unfold/README.md), 5 layers, certified there). It is nothing like a rolled sheet:

| sheet | layers | spacing | alignment of facing parts | density near the rim | free share | -ln |
|---|---|---|---|---|---|---|
| rolled | 5 | 1.40 | 0.37 | 0.52 | 0.460 | 0.92 |
| folded (`five.json`) | 5 | 0.10 | 0.91 | 5.72 | 0.086 | 4.87 |
| rolled, jammed | 8 | 0.61 | 0.34 | 4.96 | 0.027 | 4.73 |

It is denser than the point where rolled sheets jam and is still an exact sheet. Parallel parts leave more room than the density
alone would say, though the gain is modest (the line above gives 5.39 for that density, not 4.87).

Growing it on with `roll --from` works (four seeds, 6 and then 7 layers, all eight sheets pass `check.py`), but the solver opens
the folds at once: at 6 layers the spacing is 1.08 and the alignment 0.35, like any rolled sheet. The seven-layer sheets keep a free
share of 0.104 to 0.116, a little over random. So this did not test folded growth to 7 layers.

**With the folds held closed there is no sixth layer on this sheet.** `roll --hold` keeps the inner rings where they are; with a contact range of 0.05 or 0.02 (the folds are 0.10 apart) and
45 s, the sixth layer gets this far:

| held | sixth layer grown | corners absent | worst edge |
|---|---|---|---|
| rings 0 to 5 | 66%, 68% | 99, 89 | 28%, 35% off |
| rings 0 to 4 | 74%, 75% | 35, 31 | 26%, 31% off |
| rings 0 to 3 | 80% | 29 | 14% off |
| rings 0 to 2 | 89% | 41 | 13% off |

`nextlayer.cpp` says why. It holds the sheet still and tries to complete the star of each rim corner alone with random unit triangles that cross nothing:

| sheet | layers | rim corners | none of 4,000 completions fits at |
|---|---|---|---|
| folded (`five.json`) | 5 | 385 | **200** (180 with 100,000 tries) |
| rolled, seeds 9001 and 9002 | 5 | 385 | 3, 0 |
| `outward_5a.bin` | 5 | 385 | 0 |
| rolled, seeds 9001 and 9002 | 6 | 1,008 | 31, 31 (3%) |
| rolled, seeds 9001, 9002, 9003 | 7 | 2,639 | 694, 679, 681 (26%); 571 for 9002 with 40,000 tries |
| resisting folds (`--bend` 2e-4, 3e-4) | 7 | 2,639 | 1,029, 1,060 (40%) |

At about half of the rim corners of `five.json` the folds have to open before the star can be finished. This is a random search, not a proof, and it is about this one choice of folds. It gives no false alarm on
the first 5 layers of a finished 6-layer and a finished 7-layer sheet, where every completion is known to exist (0 of 770 corners).

The same table fits what happens at layer 8: at 7 layers a quarter of the rim corners cannot be completed unless the inside moves, and sheets that resist folds are worse in this respect, though their rim stars have
more room. That may be why the extra room did not help there.

## Resisting folds: the lever that works

brave-allen asked on the board (card `c-597ce80bd520d`) if `roll` can grow sheets whose corners stay free to move outwards, as a
second layer close by would need. Their `typical.py` finds 21 of 1,200 corners of rolled sheets unblocked at two steps and 1 of 928 at three.
None of the forces above changes that (eight sheets, five ways of growing: 34 of 2,400 and 0 of 1,856).

**What decides it is how sharply the sheet is folded** (`corners.py`; it agrees with their code at every corner of five sheets). Every corner with two full steps round it in eight random 7-layer sheets, by the rms
fold in its star and its neighbours' stars:

| rms fold there | below 57° | 57 to 62° | 62 to 66° | 66 to 72° | above 72° |
|---|---|---|---|---|---|
| unblocked at two steps | 57 of 93 | 44 of 156 | 15 of 206 | 14 of 763 | 0 of 3,718 |

Rolled sheets fold harder further out (51° at the centre, 81° at layer 5), so 75% of corners are unblocked at the centre and layer 1 and
none at layer 5. The lab's movable `side_6` sheets stay gentler (64° at layer 4, against 74°). Gentle is not strictly needed: 5% of
their patches are folded harder than any unblocked random one.

`--bend b` adds an energy b (1 - cos fold) to every edge:

| layers | `--bend` | rms fold in the outermost patches | unblocked at two steps | free share of a rim star |
|---|---|---|---|---|
| 6 | 0 | 73°, 74° | 13%, 9% | 0.244, 0.229 |
| 6 | 3e-4 | 57°, 56° | 20%, 25% | 0.360, 0.364 |
| 6 | 1e-3 | 53° | 30% | 0.371 |
| 7 | 0 (random, above) | 81° | 2.6% | 0.094 ± 0.005 |
| 7 | 1e-4 | 71°, 71° | 5.7%, 4.5% | 0.130, 0.131 |
| 7 | 2e-4 | 69°, 69° | 5.7%, 5.7% | **0.140, 0.147** |
| 7 | 3e-4 | 69° | 6.5% | **0.143** |

So it does two things at once: more corners can move, and the rim keeps up to half as much room again at 7 layers, the most of any setting here.
Stiffer sheets are slower to close (at 1e-3 one of two six-layer seeds failed in 45 s, at 3e-3 both; seven layers take 1 to 2.5
minutes at 2e-4 and 3e-4). All the sheets in the table pass `check.py`.

**At layer 8 the room is there but does not help.** Random and bent 7-layer sheets, two of each, were taken through the three stages of `deep.sh` with
equal time (one core, 32 minutes), once with `--bend 2e-4` on during layer 8 and once without. All eight are complete and jammed:

| 7-layer start | `--bend` during layer 8 | free share at layer 8 | rms edge error |
|---|---|---|---|
| random | off | 0.025, 0.027 | 0.40%, 0.38% |
| random | on | 0.030, 0.031 | 0.38%, 0.61% |
| resisting folds | off | 0.029, 0.034 | 0.42%, 0.52% |
| resisting folds | on | 0.038, 0.035 | 0.55%, 0.54% |

The start and the force each add room, and no combination gets closer to unit edges than plain random sheets. With two sheets a row, and 0.38% against 0.61%
inside one row, the error differences are too noisy to say that bending makes layer 8 harder; only that a third more room did not make it easier.

Being unblocked at two steps is far from moving as a whole. `movable.py` finds no motion of the first three layers of any rolled sheet tried
(three). The `side` sheets do have one, with speeds from 1 to 3,000 or more at five layers and from 1 to 3 × 10⁷ or more at six. A first
force towards such motions, with one speed scale for the whole sheet, scored `side_6` as badly blocked and was dropped.

**With a scale of its own at every corner the score works, and it can steer** (`steer.py`). It agrees with `movable.py` in all six cases tried
at two layers (three that move: below 1e-6; three that do not: 1, 2 and 12). At four layers `side_5` scores 0.002 and rolled sheets about 30.
Letting the corners move to lower it turned all four rolled pieces tried from blocked into movable, by the exact programme:

| start | layers | after steering | speeds from 1 to | crossings |
|---|---|---|---|---|
| seed 9001 | 3 | moves outwards as a whole | 46 | **0**, passes `check.py` |
| seed 9002 | 3 | moves outwards as a whole | 99 | **0**, passes `check.py` |
| seed 9003 | 3 | moves outwards as a whole | 88 | 4 |
| seed 9001 | 4 | moves outwards as a whole | 3,290 | 6 |

The prototype knows nothing of contact, hence the crossings. Above five layers its minimiser stops short of zero even for `side_6`, so there a
high score proves nothing.

**With contact it works at 3 and 4 layers.** `outward.cpp` moves corners and motion together with the solver's barrier and step filter on. From
the first layers of three rolled sheets, 12 s each; every one passes `check.py` (no crossing, edges 1 to 2e-15) and moves outwards by `movable.py`:

| start | 3 layers: speeds from 1 to | 4 layers: speeds from 1 to |
|---|---|---|
| seed 9001 | 58 | 1.1 × 10⁵ |
| seed 9002 | 109 | 4,120 |
| seed 9003 | 505 | 5.6 × 10⁴ |

The corner that moves furthest goes 1.1 units at three layers and 2.3 at four. 

**At five layers it works for 2 starts of 18.** Six different fifth layers were grown with `roll` on each of the three movable four-layer sheets, and each was
bent for up to 75 s. Two reach a misfit of 0 (9003 with fifth layer 6 at once, 9002 with fifth layer 3 after 50 s more); they are `data/outward_5a.bin` and
`data/outward_5b.bin`. The other 16 stop between 1.8 and 8.7, three of them with crossings. Many short tries beat long ones: ten earlier runs of 45 to 420 s all failed, six straight
from the first five layers of a rolled sheet and four with a fifth layer grown on. The four longest:

| start | misfit at the end | why it ended |
|---|---|---|
| seed 9001, first 5 layers | 0.195 | out of time |
| seed 9003, first 5 layers | 2.84 | no more progress after 63 s |
| movable 4 layers (9001) + a fifth grown on | 1.02 | no more progress after 197 s; its first 4 layers still move |
| the same, starting speeds e^2.5 per ring | 1.02 | no more progress after 31 s; its first 4 layers still move |

Growing the fifth layer lets the inside shift, and right after it the first four layers have no motion any more; bending gives it back. A misfit
near 1 is what a rim corner costs when its two faces leave it no way out. Throwing the worst corner's surroundings about and settling again, 70 times
over three sheets, never lowered the misfit, so that was dropped.

**The verdict of a linear programme is not enough here.** HiGHS's interior-point method calls `outward_5a`, all three four-layer sheets and the lab's `side_5`
impossible, its default method finds a motion for each. The speeds differ by factors of 10⁴ to 10¹² from corner to corner, and one tolerance for all of them means little.
`certify.py` gives every corner its own scale, corrects the length rates to zero in long double, and measures what is left:

| sheet | length rate left, over the faster corner's speed | least outward cosine | speeds from 1 to |
|---|---|---|---|
| 3 layers (three sheets) | 7 × 10⁻²⁰ | 0.109, 0.109, 0.091 | 250, 305, 943 |
| 4 layers (three sheets) | 10⁻¹⁹ | 0.030, 0.047, 0.035 | 1.5 × 10⁶, 1.1 × 10⁴, 1.2 × 10⁶ |
| `outward_5a.bin` | 10⁻¹⁹ | 0.026 | 7 × 10⁷ |
| `outward_5b.bin` | 10⁻¹⁹ | 0.038 | 6 × 10¹² |

These speeds go with the largest cosine, not with the least ratio of speeds, so they are larger than `movable.py`'s. All eight sheets pass `check.py`. A "no such motion" from
`movable.py` has no such certificate behind it; where this file says that a sheet does not move, read "none was found".

**At six layers it has not worked.** All tries start from `outward_5a.bin` or `outward_5b.bin`; the misfit would have to be 0:

| how the sixth layer was grown | then bent for | misfit | crossings |
|---|---|---|---|
| `roll` as usual, 12 tries | 230 s | 44 to 73 | 0 to 147, none in one of the 12 |
| rings 0 to 4 held still (`--hold 4`), 2 tries | 50 s | 75, 79 | 113, 130 |
| the same, bending started from the motion the inside already has | 50 s | 119, 1,350 | 416, 1,039 |
| `--bend` 3e-4, 1e-3, held or not, 4 tries | 22 s | 82 to 111 | 171 to 229 |
| `--bend` 3e-3, 1e-2, held or not | not closed in 30 s | | |

`--hold 4` does what it should: rings 0 to 4 stay within 2 × 10⁻⁵ and the first four layers still move by `movable.py`. The misfit is no better for it, so the damage to
the inside was not the main trouble; the outer two layers fold in a way that cannot move. (The crossings come at the end, when edges still strained are put back to 1.)

**Why:** in sheets grown as usual, 673 or 674 of the 1,778 corners that new faces have on the old rim turn their outer side away from the velocity that rim corner has in
the motion of the first five layers. Bending would have to turn over a third of the new layer. Yet by itself nearly every corner has some direction that all seven of its faces allow
(378 and 384 of 385 in ring 5), and nearly every rim corner can be completed the right way for its known velocity (all 385 of `outward_5b`, all but 4 of `outward_5a`; about 1 random completion
in 25 does it). So single corners are not the obstacle; neighbours that need different directions are.

`--face f` makes the planner pay for new faces turned away from the rim's velocity and for folds beyond 78° at the apexes, and `--faceforce f` keeps pushing them round while the
layer grows. It needs `--from SHEET` with `SHEET.motion` beside it. With `--hold 4 --deep 1 --face 4 --faceforce 1e-3 --bend 3e-4 --done 0.015` to `0.022` the layer closes for 4 starts of 6 in under a minute
(the other two cross at the end; two more with larger weights ran out of time), and faces turned away drop from 674 to 446 in the one counted. With all five rings held it stops at 95 to 99%.

Bent for 540 s each, two sheets grown this way end lower than the two best of the twelve ordinary ones, but none comes near 0:

| sixth layer | misfit after 162 s | 324 s | 540 s | crossings at the end |
|---|---|---|---|---|
| by the motion, from `outward_5a` | 36.9 | 22.3 | 22.2 | 11 |
| by the motion, from `outward_5b` | 47.4 | 36.1 | 36.3 | 11 |
| ordinary, from `outward_5a` | 49.6 | 37.7 | 39.0 | 27 |
| ordinary, from `outward_5b` | 53.7 | 42.6 | 44.8 | 6 |

Stiffening the springs at 324 s is not what stops them: the first of these sheets, bent for 900 s with soft springs all the way, ends at
22.1, the same place. A sheet grown the same way from `outward_5b` (another seed) ends at 32.4. Plain bending gets stuck. In all four the first five layers have lost their motion too. The runs at five
layers that worked reached a misfit of 1 or less within 23 s.

**Bending in turns gets past that.** When it is stuck the misfit sits in few places: 6 of the 1,625 corners hold half of the 22.1, 18 hold 90%, most of them in rings 4 and 5. `turns.py` picks such a corner,
cuts the last two layers around it (4 to 58 corners), has `roll --resume --free --face` plant them again by the motion the rest of the sheet has now, bends on, and keeps the result only
if the misfit is less. From the first sheet of the table:

| run | cores | time | misfit at the end | springs | together |
|---|---|---|---|---|---|
| (start of the turns) | | | 44.9 | 3.3 | 48.2 |
| plain bending, soft springs | 1 | 900 s | 22.1 | 1.7 | 23.9 |
| turns, 9 s of bending after each repair, 50 rounds | 2 | 8 min | 18.6 | 2.0 | 20.7 |
| turns, 28 s after each repair, 30 rounds | 4 | 15 min | 5.0 | 2.4 | 7.4 |
| turns, 32 s after each repair, 40 rounds | 4 | 22 min | 1.2 | 2.3 | 3.5 |
| turns, 30 s, repairs that come near up to 60 s more, 21 rounds | 4 | 25 min | 0.067 | 1.5 | 1.6 |
| plain bending, 93 s more | 1, then 4 | | 0.068 | 1.4 | 1.5 |
| turns by misfit and springs together, deeper cuts too, 36 rounds | 4 | 28 min | 0.045 | 1.2 | 1.25 |

**The misfit alone misled here.** Up to this point the turns judged by it alone, and a sheet can lower it by stretching its edges, up to 3% in the last one. Stiffening that sheet's springs brings the misfit
back up to 15, and with the edges at 1 it crosses itself 384 times. So the last column is what counts, and `turns.py` now goes by it. What is left sits mostly in the springs of
rings 3 and 4, in one knot around corners 39, 67 and 113.

**Six layers were not reached, and this route was stopped here.** (The lab already had six: `sheets/side_6.json` and `side_6b.json` on the brave-allen branch, made by `side.py`, which grows a sheet and its
velocities together. Both pass `check.py`, and `certify.py` gives least outward cosines of 0.055 and 0.019. `side_6c.json` passes `check.py`; its certificate stops at a length rate of 5e-17, short of the bound used here. I had missed them.) The last run gains 0.25 in half an hour, all of it from repairs in rings 5 and 6 and from bending on; 110 cuts in rings 2 to 4 closed again and none
was better. The final sheet does not survive either: with the springs stiffened slowly its misfit goes to 9.8 (7.7 with a wider barrier), and with its edges at 1 it crosses itself 460 (326) times. No motion was
found for its first 4, 5 or 6 layers. This is one sheet from one start; at five layers 2 starts of 18 worked, so other starts may do better, at about an hour and a half of four cores each. It does
not say that rolled sheets of six layers that can move do not exist.

A repair in ring 4 takes out about 47 corners and needs the longer time: after 9 s it looks worse than what it replaces. Until edges are put back
at 1 none of these sheets crosses itself, but they are strained by up to 3% and are not exact sheets.

The score was also tried as a force inside `roll` while the layer grows, and dropped: with the corners held still, 30,000 steps of L-BFGS bring the misfit of the lab's
`side_6`, which can move, only down to 20, so a force taken from it would point the wrong way. It needs a better inner solver first.

## What that says about ten layers

A disk of n layers lies in a ball of radius n, so its density is at least area/volume: 3.1 for n = 8, 5.7 for 9, **10.9 for
10**, 21.5 for 11. That is a hard floor, reached only by a sheet spread perfectly evenly out to the largest radius there is.
Real sheets are 1.2 to 1.6 times denser near the rim. Random rolling jams at about 5.

So even at the floor, a random sheet of 9 layers is denser than what jams, and at 10 a rim star would be free in about one
position in 20,000. A faster solver does not change that; the time per sheet is no longer the limit. Deeper disks need sheets
that are **not typical**: parts stacked in parallel over long distances, which random growth never finds. This is an
extrapolation from finite sheets of one procedure, not a bound: it does not say that such disks do not exist.

## Without growing: stack, then press

Growing adds layers from the middle outwards and jams at layer 8. This does not grow. The endless tiling lies on a repeating surface in many copies; `../lab/unzip.py` puts the copies in an order that agrees everywhere.
`stack.py` lifts each corner off the surface a little by its place in that order. That is the whole sheet at once: every triangle there, nothing crossing, edges up to 16% off (5% rms). It is the finite form
of Codex's nearly unit endless sheet (`THREE.md` on the seven-three-codex branch, section 2). `press.cpp` then lets the contacts push hard, which opens the stack, eases them off, and the edges go back to 1.

This was the lab's first idea (`../lab/README.md`, "unzip a surface"). It got to 4 layers and jammed at 5 with linear programmes. With the barrier solver, over the lab's `plain` surface:

| layers | copies on one place, at most | result | closest parts | one core |
|---|---|---|---|---|
| 5 | 5 | exact | 0.29 | 1 s |
| 6 | 8 | exact, `data/stack_6.bin` | 0.050 | 13 s |
| 7 | 13 | exact, `data/stack_7.bin` | 0.0011 | 271 s |
| 8 | 30 | eight tries failed, see below | | |

All three pass `check.py`. Made with `press.cpp` as of `3b9885ea`: 5 and 6 with its defaults, 7 with `--mu0 1e-1 --fall .9945 --mu 1e-7 --seconds 270`; order seed 1, `--delta .1`. At 7 layers, one of four slow
schedules closed; easing off fast (5 tries, two other surfaces among them) left 0.2 to 14% rms. So the opening matters most. What comes out is close to a rolled sheet: alignment 0.33 (rolled 0.36), free share 0.118 (0.098), but more compact (radius of
gyration 4.53 against 5.18) and with more dead rim corners (1,210 of 2,639 with 2,000 tries each). The stack is a way in, not a different kind of sheet.

**Eight layers, first try: not a sheet.** Two schedules, 44 minutes on two cores each, stopped at 1.6 and 1.7% rms, and with the edges at 1 there are over 50,000 crossings. The worst edges are in rings 1 to 4: the first push stretched edges to as much as 4 times
their length, and it looks as if other parts closed in round the hub before it could recover. `press.cpp` now has stiffer springs near the middle and
opens more slowly.

**Second try: not a sheet either.** With those changes (`--mu0 3e-2` and `1e-1`, `--fall .9965`, 33 minutes on two cores each) rings 1 to 3 come out nearly exact, but the whole is worse, 3.1 and 2.8% rms, now in rings 5 to 8. Rolled sheets jam at
0.2 to 0.4%. The stack itself is only 5% off at the start, and any thinner stack less, so the violent opening was a likely culprit.

**Gentler openings do not rescue it.** All eight tries at eight layers, none a sheet (`size` is the radius of gyration; the stack starts at 4.17, rolled jammed sheets have 5.4 to 5.7):

| opening | hub | cores, minutes | rms edge error | size | crossings with edges at 1 |
|---|---|---|---|---|---|
| `--mu0 1e-1` | no | 2, 44 | 1.7% | 5.4 | 53,462 |
| `--mu0 1` | no | 2, 44 | 1.6% | 5.4 | 51,518 |
| `--mu0 3e-2` | yes | 2, 33 | 3.1% | 5.1 | 144,858 |
| `--mu0 1e-1` | yes | 2, 33 | 2.8% | 5.2 | 193,545 |
| `--mu0 5e-3` | yes | 1, 27 | 2.8% | 4.8 | 67,969 |
| `--mu0 3e-3`, order seed 2 | yes | 1, 27 | 2.2% | 4.8 | 67,814 |
| `--mu0 1e-3` | yes | 1, 27 | 1.7% | 4.6 | 71,594 |
| `--mu0 3e-3 --reach .12` | yes | 1, 27 | 1.2% | 4.5 | 81,356 |

With the hub springs, the gentler the opening, the smaller the error and the smaller the sheet. That is the thin stack again, which is nearly right for free, and not progress. The four single-core runs were cut off while still falling slowly.
So growing and pressing both reach 7, and at 8 growing gets nearer (0.2 to 0.4% at full size). Pressing loses the one thing the stack had, its parallel layers: at 7 layers the alignment is back to that of a rolled sheet.

**A small edge error proves nothing.** By Codex's argument nearly unit sheets of every depth exist, so an 8-layer sheet with edges 0.2% off, rolled or pressed, is no sign that an exact one is near.

## Could it be built from several seeds?

In this tiling the seams are short. A line through the middle cuts the disk in two along 2n edges (`seam.py`): 16 at 8 layers, for halves of 6,615 and 8,820 triangles. A flat round sheet of the same size would need about 100.
There is no misfit in the tiling either, as every piece can know its address in it. `dock.py` puts halves of two independently rolled sheets together, turned to fit as well as they can:

| layers | pairs | seam off by (rms, median) | places where one half runs through the other, median | pairs that do not touch |
|---|---|---|---|---|
| 3 | 60 | 0.28 | 4 | 45% |
| 4 | 60 | 0.40 | 54 | 10% |
| 5 | 60 | 0.49 | 249 | 2% |
| 6 | 16 | 0.64 | 1,412 | 0% (least 194) |

So it is not the boundaries that stop it. Each half has grown into the room the other one needs. The stack is the way round that: every piece starts at once, and the surface below tells each where to lie.

## Layer 8 with voids

If some corners of ring 7 are allowed to stop there (a *void*: a corner that never gets its seven triangles), how many are needed before the rest of layer 8 is an exact sheet? Ring 7 has 2,639 corners.

Two ways to ask it:

- **The solver chooses the voids** (`fill.sh`): start from an exact 7-layer sheet, add the fans of layer 8 one at a time, keep those that fit, then stiffen and close with `voids.cpp`.
  **`data/voids_8_508.bin`: 508 voids (19.2%), 13,906 triangles, all 7 layers full.** It was filled further from `data/voids_8_697.bin` (697 voids, 13,320 triangles) in twelve rounds of about 10 minutes on four cores. Both pass `check.py`, and `exact.py` proves in whole numbers that a patch with every edge exactly 1 and nothing crossing exists at each of the two
  (Codex's certificate, `../lab/patch_exact.py`). The largest patch before it had 826 voids and 13,266 triangles (`hinged_8.json` on seven-three-codex). After one minute of filling it is 1,317.

  Four 7-layer sheets were filled, 23 minutes on one core each, `fill.sh ... "10:12 30:4 100:4 1000:3"`, seed 3, layer 7 not to be cut:

  | sheet of 7 | voids before closing | after | |
  |---|---|---|---|
  | deep8-d | 610 | 697 | exact |
  | deep8-e | 637 | 690 | not a sheet: 2 crossings |
  | deep8-a | 653 | 769 | not exact, one triangle wedged |
  | deep8-b | 652 | 772 | not exact, two places wedged |

  `rounds.sh` goes on from the best exact sheet each time, four fills a round: 697, 667, 641, 627, 608, 586, 571, 558, 538, 531, 514, 508. The round after that brought nothing: its four fills had 502 to 506 voids but ran out of closing time (100 seconds) with edges off by 1e-7 to 4e-5, on a machine that was busy with other work. So 508 is where it was stopped, not a limit.

  Voids in the 697 sheet lie where it is crowded: of the rim corners sorted by distance from the middle, 34, 42, 28, 19 and 10% are voids, inner fifth to outer fifth. They come in 360 runs along the rim, 1.9 long on average.
  In the 508 sheet: 25, 32, 21, 13 and 6%. All but 7 of its voids were voids in the 586 sheet before it.
- **The voids are chosen first, at random** (`voids.sh`, `roll --voids SHARE`), then everything else has to grow. All the rest grew at 50, 40, 35 and 30% of the corners left open, but none became exact:

  | chosen open | layer 7 cut and grown again | voids after closing | worst edge |
  |---|---|---|---|
  | 50% | yes | 1,359 | 1.3e-4 |
  | 40% | no | 1,194 | 3.9e-4 |
  | 35% | yes | 979 | 3.9e-4 |
  | 30% | no | 923 | 5.2e-4 |

What is left in all that did not close is the same thing: single triangles between rings 5 and 7 wedged against others of rings 4 to 7, with nothing of layer 8 near, so no void frees them (`trap.py` lists them). It happens whether or not layer 7 is cut
on the way. A likely cause is that the sheet is grown with edges a few per cent off, which lets a corner slip past an edge it could not pass at full length. Not tested.
Another suspect is cleared: in `local.hpp` the check that a corner stays inside the area watched for collisions stands behind a `//` and never runs. With it switched on, the same fill (deep8-e, stiffness 10, 9 minutes of one core) turned down 864 of 25,465 moves and ended with 1,579 fans missing instead of 1,408; neither
sheet crossed itself. `far.cpp` has the check, and its harder run still met three wedges. So it is left as it was.

Opening voids in a jammed 8-layer sheet does not work: at 2,085 voids its worst edge was still 0.5% off, held by the same kind of crease.

## Past layer 8: corners stop, the rest grows on

`far.cpp` goes on from there. Every corner of a ring either gets its seven triangles or stops for good; the next ring grows on whatever closed. After each ring the whole sheet is made exact again. The question is what share of each ring stops.

One run from deep8-e's 7-layer sheet, 0.08 processor seconds per corner on every ring (1.8 hours on 4 cores), up to 20 layers of triangles, 202,888 of them. `data/far_20.bin.xz` is the last sheet, `python3 -I farstat.py data/far_20.bin.xz` makes this table. `farcheck.py` passes on it: one piece, no holes, every edge exact, 20.6 billion pairs of triangles proved apart.


| ring | corners there | stopped | share | inner fifth | outer fifth | a ball would give |
|---|---|---|---|---|---|---|
| 7 | 2,639 | 1,362 | .516 | .65 | .25 | |
| 8 | 3,928 | 2,585 | .658 | .82 | .38 | |
| 9 | 4,286 | 2,634 | .615 | .89 | .26 | .606 |
| 10 | 5,164 | 3,171 | .614 | .93 | .21 | .614 |
| 11 | 6,226 | 3,856 | .619 | .94 | .25 | .620 |
| 12 | 7,463 | 4,690 | .628 | .94 | .25 | .625 |
| 13 | 8,711 | 5,434 | .624 | .95 | .24 | .630 |
| 14 | 10,269 | 6,385 | .622 | .94 | .25 | .633 |
| 15 | 12,137 | 7,629 | .629 | .94 | .23 | .637 |
| 16 | 14,058 | 8,884 | .632 | .95 | .25 | .640 |
| 17 | 16,192 | 10,376 | .641 | .94 | .24 | .642 |
| 18 | 18,240 | 11,675 | .640 | .95 | .26 | .644 |
| 19 | 20,565 | 13,283 | .646 | .94 | .26 | .646 |

- **The sheet fills a ball evenly.** From shell to shell there are 9.9 to 10.7 triangles in a unit of volume from radius 6 to 16, and the radius grows by 0.8 to 0.9 a ring. The ring grows like the surface of that ball: ring size goes as r^2.2 here, against 2.618^r for a full disk.
- **That fixes the share.** A closed corner brings 3.13 new ones. If ring r+1 is to be ((r+1)/r)² times ring r, a share of 1 - ((r+1)/r)²/3.13 has to stop: the last column, whose only fitted number is 3.13. It tends to **1 - 1/3.13 = .68**.
- **So the share says little about the solver in the long run.** Whatever fills space to a bounded density has to stop about two corners in three. A closed corner brings 2.62 new ones on average in a full disk and 3 or 4 when it stands alone, so the share ends between .62 and .75. A better solver packs more into the ball and moves the first rings. Ring 7 goes from .52 here to .19 with hours of refilling.
  Triangles have no thickness, so nothing proves that the density is bounded. It did not rise in this run.
- **Checked with two more runs**, share stopped by ring:

  | ring | 7 | 8 | 9 | 10 | 11 | 12 | triangles in a unit of volume |
  |---|---|---|---|---|---|---|---|
  | the run above (0.08 s a corner) | .516 | .658 | .615 | .614 | .619 | .628 | 10.7 |
  | from deep8-a's sheet, 0.08 s | .552 | .622 | .629 | .614 | .624 | .616 | 10.7 |
  | five times the effort, 0.4 s | .421 | .606 | .621 | .617 | .616 | - | 12.3 |

  More effort saves corners on rings 7 and 8 and packs 15% more into the same ball, but from ring 9 on the share is the same. (Density: mean of the four shells from radius 5 to 9. All three pass `farcheck.py` as far as shown. The harder run went on through ring 12, but closing that ring
  cut out a fifth of the sheet, from the first ring on, to free one wedged triangle, so ring 12 is left out here. The sheet from deep8-a has one corner of ring 6 open.)
- **Growth moves to the outside.** Of the fifth of a ring nearest to the middle, 94% stop; of the outermost fifth about 25%, the same from ring 9 to 19.

These are finite sheets with corners given up on purpose. They say nothing about a sheet that goes on for ever with seven at every corner, and nothing about whether 8 full layers exist.

## Next

A solver that goes deeper would have to keep the layers parallel while the edges become exact. That needs a surface on which layers can pile up exactly. On the face-centred cubic lattice there is none to first order (brave-allen, `forever/pressure/lattice.md`);
the magical-thompson thread looks at second order, and brave-allen's `forever/holes` has an exact endless pile on a piece with two holes. A roomier surface on the lattice would help little: 8 layers use 1,173 places of `plain`, and no more than 2,057 lie within 8 steps.

Of the older questions nothing is open that somebody asked for. Movable sheets are answered for 3, 4 and 5 layers, the folded sheet cannot take a sixth layer with its folds held, and rolled sheets jam at layer 8.
If somebody needs it: six movable layers from many starts with `turns.py`, on GitHub runners.
