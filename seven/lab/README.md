# seven/lab — unzipping and growing the sheet that never rejoins

The open question behind `/seven/`: can unit equilateral triangles, seven at every
corner, go on forever in ordinary space as one sheet that never joins up with itself?
This lab tests one idea for attacking it and one fallback. It is numerical work. It
proves nothing about forever.

Needs `python3` with `numpy` and `scipy` (the linear programmes use SciPy's HiGHS),
and `node` for the independent check. Not part of the page; `proofs/.assetsignore`
keeps it off the site.

## The idea: unzip a surface that does go on forever

The surface of icosahedra and tunnels (`fold.js` `icosaOcta`) has seven triangles at
every corner and goes on forever, because it joins up with itself. Lay the
never-rejoining sheet onto it and the sheet lies on top of itself: wherever the surface
has a handle, the sheet comes round and covers the same triangles again. Layers 2 to 6
put 2, 4, 6, 10 and 22 copies on the busiest corner.

If those copies could be pulled apart a little, in a consistent order, with every edge
kept at length 1 and nothing crossing, the result would be a never-rejoining sheet as
deep as you like.

1. `surf.py` builds the surface as a mesh and lays the abstract sheet onto it (`develop`).
2. `unzip.py` gives the copies a stacking order that is consistent everywhere: heights
   carried along the sheet by maps `x → a·x + b` that agree round every corner.
3. `solve.py` fans the copies apart by a small step in that order. That is a real,
   uncrossed surface, but its edges are off unit length by about the size of the step.
   Then it repairs the lengths, never letting two triangles cross.

## The fallback: grow

`grow.py` takes an opened sheet of n layers, starts layer n+1 as small triangles
budding from the boundary, and enlarges them to unit size. Every corner, old and new,
is free to move. `chain.py` alternates growing a layer with widening the gaps.

## The solver

One move is a linear programme (`solve.py` `lp_step`). Unknowns: a small displacement of
every corner. Edge lengths are linearised. Every corner-against-triangle and
edge-against-edge pair that is close and shares no corner gives one inequality: their
distance, linearised, may not fall below a floor. A move is accepted only if a direct
test (`geom.py` `crossings`) finds no edge passing through a triangle afterwards.
`repair` shrinks the edge error with the gaps held; `open` holds the lengths and widens
the smallest gap; `inflate` widens the gap while edges may stretch by a set fraction.

## What happened

| layers | triangles | route | closest approach after widening | fits in a ball of radius |
|---|---|---|---|---|
| 2 | 35 | unzip | 0.823 | 2.02 |
| 3 | 112 | unzip | 0.820 | 2.90 |
| 4 | 315 | unzip | 0.788 | 3.99 |
| 5 | 847 | grow (unzip jams) | 0.589 | 4.92 |
| 6 | 2,240 | grow | 0.312 | 5.82 (5.83) |
| 7 | 5,887 | grow2 on a slow schedule (runner), then widened | 0.083 | 6.70 (6.68) |

The radius is about the centroid of the corners, which is what `verify.py` prints; in brackets, about the
central corner. An independent audit (Astra, 2026-12-19) reproduced both sheets' gaps and found no improper
meeting in any of 17,325,441 pairs of triangles at seven layers.

"Closest approach" is the smallest distance between two parts of the sheet that share no
corner. Widening was cut off after 120 moves for layers 5 and 6 and was still creeping
up, so those two numbers are floors on what the solver could reach, not limits.

- **Unzipping works for 2, 3 and 4 layers.** The sheet ends with exact unit edges and no
  crossing, then opens right up.
- **Unzipping jams at 5 layers** in this solver. Edge error and smallest gap shrink
  together (about 3e-3 and 2e-4 after 550 moves, on two schedules) and never part. The
  stack there is ten deep. Nothing here says whether that is geometry or the solver.
- **Growing reaches 5 and 6 layers**, about one minute and eight minutes of one core.
- **Layer 7 was reached on 2026-12-19**, seven times: once here and six times on the runners. See the note at the foot of this file.
- **It is not a first-order effect.** `first_order.py` asks, with the copies fanned
  apart and the contacts linearised where they stand, how much of the gap survives once
  every edge error is removed. Two layers: all of it and more. Three layers: none, for
  every stacking order tried. The solver gets through three and four layers anyway, by
  moves that are not small compared with the gap. An earlier, stricter test (each lifted
  corner above all seven face planes of the corner below; `unzip.py` `first_order`) fails
  even at two layers, because at a saddle corner that condition pushes neighbouring
  corners apart along the edge between them.

## What it does and does not show

It shows that sheets of 5, 6 and 7 full layers exist off the lattice (the lattice stops at
4). Through 6 layers there is no crowding to speak of: the 6-layer sheet keeps its parts
0.31 apart. At 7 the room is going: the widest of six sheets keeps its parts 0.083 apart
after widening, and the six ended between 0.069 and 0.083.

It does not show the sheet can go on forever. Counting says trouble must come: the
sheet multiplies by 2.618 a layer and its radius grows by at most 1. Nor does the
stacking order used here extend forever as it stands: maps `x → a·x + b` form a
solvable group, so far enough out two different copies must get the same height. A
forever version needs an ordering of the surface's whole loop group.

Earlier counts in print, for comparison: Howison (2007) 810 triangles; Liu, Kim, Shiau
and Séquin (Bridges 2015) 1,321 in the paper and 2,197 in the talk, with a symmetric
sheet centred on a triangle. Six full layers round a corner is 2,240 and seven is 5,887.
A search on 2026-12-19 found nothing later in print (`../papers/p1/PRIOR-ART.md`).

## Run it

```bash
cd seven/lab
python3 solve.py icosa 4            # unzip 4 layers  → x_icosa_4.json  (about a minute)
python3 widen.py x_icosa_4.json wide_4.json
python3 chain.py wide_4.json 4 6    # grow layers 5 and 6 → grown_wide_5.json, grown_wide_6.json
python3 verify.py sheets/*.json     # from scratch, every pair against every pair
node check.mjs sheets/grown_6.json  # the page's own collision test
python3 first_order.py 2,3          # the first-order test
python3 export_page.py sheets/grown_6.json > ../grown.js
```

`sheets/` holds the results: `unzipped_2..4.json`, `grown_5.json`, `grown_6.json`, each
`{P: corners, T: triangles}` with corners numbered as `lattice.js` `disk(n)` numbers them.

## Files

| file | holds |
|---|---|
| `disk.py` | the abstract sheet of n layers (same numbering as `lattice.js` `disk`) |
| `surf.py` | the forever surfaces as meshes; `develop` lays the sheet onto one |
| `unzip.py` | the stacking order (`connection`, `stack`) and the strict first-order test |
| `geom.py` | distances between parts of a mesh, and the crossing test |
| `solve.py` | the fanned start, the linear-programme move, and the unzip run |
| `grow.py`, `chain.py`, `widen.py` | budding a layer, alternating grow and widen, widening alone |
| `first_order.py` | the first-order test with contacts linearised in place |
| `verify.py`, `check.mjs` | the two independent checks |
| `export_page.py` | writes a sheet as `../grown.js` |
| `four.py`, `unzip4.py`, `verify4.py` | four dimensions: the grower (`lift`, `grow`), unzip by the hyperbolic disc, and the independent check |

## Growing with a way back, and on runners

`grow2.py` is `grow.py` with three changes: it keeps the last state whose lengths were right and returns to it
when a repair starts trading gap for length (then widens the gap there and comes on with half the step), it
checkpoints every five minutes and resumes, and it takes its schedule from the command line.

```bash
python3 grow2.py sheets/grown_6.json 6 --out run7 --minutes 110     # resume by running it again
python3 verify.py run7/grown_7.json                                 # the from-scratch check
```

Long runs go to GitHub's runners: edit `.github/compute/seven.json` (a run name, why, groups of up to four
commands), push it, and read the results on the `seven-data` branch (`.github/compute/README.md`).

## Layer 7

Reached on the third attempt; the first two are kept here because they say what was wrong.

On the first attempt the run stopped before growing anything: buds of the
usual size crossed each other on the 6-layer boundary, and my rule for accepting a
smaller start was too strict. That is a limit of this procedure, not a finding about
the sheet.

The second attempt (2026-12-19, with the acceptance rule relaxed to buds of size 0.07) grew
30% of the way and jammed: at 24% the smallest gap was 0.011, at 30% the edge error stuck
at 0.019 while the gap fell to 10⁻¹² over 150 moves (3,100 s on one core, then stopped by
hand). By then the solver listed one or two contacts. It resembles the jam of the unzip at
five layers, where gap and edge error also fell together; the cause is not known in either
case. Seven layers is 4,264 corners and
5,887 triangles.

**The third attempt (2026-12-19) got there.** What had gone wrong in the second was the repair rule: each
repair move was allowed to give up 20% of the gap, so 150 of them took it to nothing. `grow2.py` keeps the last
state whose lengths were right and returns to it. Twenty schedules ran on GitHub's runners (run `grow7-1`) and
four here.

| schedule | attempts | reached layer 7 |
|---|---|---|
| step at most 0.005 or 0.002 of the way (`--dmax`) | 6 on the runners | 6 |
| the default step, 0.02, with seeds, more widening, other floors, other buds | 14 on the runners | 0: eleven were cut at 5.5 hours between 93% and 99.7% grown with gaps of 0.001 to 0.02, two gave up above 99.9% with gaps near 0.0001, one found no bud size that fits |

So the step size decided it. The slow runs took three to five hours on a runner core, needed no return at all,
and ended with gaps of 0.036 to 0.063 before widening and 0.069 to 0.083 after. `sheets/grown_7.json` is the
widest (`e-floor15-slow`: `--floor 0.15 --dmax 0.005`), `sheets/grown_7b.json` the next (`d-bud04-slow`).

Here, the first sheet came a different way. A run at step 0.005 was 98.6% grown with a gap of 0.012 and losing
it. `finish.py` took its checkpoint on with a different move: a step small against the gap, then one linear move
that restores the lengths to first order and spends the remaining freedom on opening the smallest gap, then
Newton on the lengths. It closed the layer in 11 minutes and the gap rose to 0.047 on the way. On a small test
(layer 5 from the buds) the same method ends with a gap of 0.58 where `grow2.py` ends with 0.08.
`grow2.py --handover T` switches to it at the fraction T grown.

Checked three ways, none sharing code with the solver's contact search: `verify.py` (every pair), `check.mjs`
(the page's audit) and the selftest's pair-against-pair pass. 4,264 corners, 1,625 finished, 10,150 edges of
length 1 to 9e-16, Euler number 1, no edge through a triangle, closest approach 0.083, corners not joined by an
edge at least 0.085 apart.

## Layer 8

Not reached, and the sixteen attempts of `grow8-1` never started growing: all stopped at the first step with "no bud
size fits". The new layer is seeded as slivers on the rim, and on both 7-layer sheets the slivers cross the sheet at
every size tried (9,752 crossings at size 0.3, 113 at 0.07, 67 at 0.01). So this is the seeding rule of
`grow.py: bud` failing at a closest approach of 0.08, not a measured jam of the growth itself. A rule that aims each
sliver by its own surroundings is the next thing to try. The same run regrew layer 7 four times by the finisher's
method from the buds on (`grow7f/*`): closest approach 0.064 to 0.085 before widening, 0.073 to 0.090 after, in
two to three and a half hours. The widest 7-layer sheet is now `grow7f/fin-slow` at 0.0903 (on `seven-data`); the
page and the audit still use the 0.0832 one.

## Four dimensions

`four.py` is `finish.py` for R^4, with what the extra dimension changes:

- **Contacts.** Two triangles that share no corner can come closest with the inside of an edge against the inside of
  a triangle (a line and a plane in R^4 are skew), so there are three kinds of contact, not two.
- **Crossings.** A crossing is one point where the insides of two triangles meet, and it is stable. It starts when
  an edge reaches a triangle, so keeping all contact distances positive along a path keeps the sheet one-to-one;
  `crossings()` tests for the point after every move all the same.
- **A flat start gains nothing.** A sheet lying in R^3 sees no first-order gain from the fourth direction, so
  `lift` pushes every corner off it by a random amount first.
- **`--cap G`.** At a gap of 0.8 every corner's own fan is a contact and the linear programme is huge. With a cap the
  grower holds gaps at G and leaves out contacts that cannot come down to it. This is what makes 7 layers and more
  affordable; without it a 7-layer move takes tens of minutes.
- **A resumed run must go on at the step it stopped at.** Until round `four-8` every resume started again from a step
  of 0.002 and climbed by half a move at a time, eight moves to get back to 0.05. At layer 9 a move is one or two
  linear programmes of 10 to 30 minutes each (29,261 corners, 95,000 to 360,000 contacts), so a 5.5-hour round spent
  most of its time climbing, and what looked like chains stalling and breaking free from round to round was partly
  this. `four.py` now keeps the step and the room in the checkpoint (`--dt0`, `--rho0` supply them for a checkpoint
  from before), prints why a move failed (no programme, lengths, gap, a crossing), and with `--slack S` skips the
  widening programme between steps while the gap is within S of its cap: on a chain sitting at 0.24 under a cap of 0.25
  that programme ran before every step for a gain of about 1%. Checked on a 5-layer run stopped and resumed: the
  resumed run makes the same moves as the uninterrupted one. In `four-9`, the first round with it, the chain held at
  0.25 made its first move at the carried step in 17 minutes and finished growing the layer.
- **At layer 9 a move that fails is the solver running out of time, not the sheet.** `four-9` logged every failed
  move: 14, and each one was the linear programme reaching its 30-minute limit (HiGHS status 1). None was a gap lost,
  a crossing or lengths that would not settle. The grower had been treating a timeout as a failed move: half an hour
  gone, the step halved and the room halved, and on the chain held at 0.6 the same widening programme was run out
  three times in a row. Which steps finish differs from chain to chain and there is no warning: on seed 2 of the chains
  held at 0.35 every programme that finished took 17 to 28 minutes, steps up to 0.026 finished and 0.029, 0.034 and
  0.038 did not; on the fast chain a step of 0.011 ran out after one of 0.015 had finished. `four.py` now retries a
  timed-out step at half the size without touching the room, keeps later steps under three quarters of the one that was
  too slow (easing by a tenth a move), does not repeat a widening programme that ran out until three steps have been
  made, and takes the limit from `--lp-minutes`. So the stalls of rounds `four-5` to `four-8` say little about how hard
  the sheet is to grow: where the cause was logged, it was the clock. In `four-10`, with the limit at 45 minutes and this
  handling, 6 programmes ran out (14 the round before), and the two chains held at 0.35 gained 17% of the layer each,
  the best round either has had. One step failed for another reason, the first on record: a step of 0.072 on the fast
  chain (`--dmax 0.1`) had no programme at all (HiGHS status 2, infeasible), which the solver said in 24 seconds.
  The chains held at 0.5 and 0.6 are slow for a plain reason: 440,000 to 470,000 contacts in each programme.
- **The programme was being solved far more exactly than a move needs, and that was most of the cost.**
  Round `four-11` (one chain to a runner, limit 45 minutes) was the slowest yet: 12 programmes ran out and the ones
  that finished took 41 to 43 minutes. Replaying one step of the chain at 86% here with the solver's log on
  (246,936 rows, 117,045 columns): the interior-point method is within 1e-5 of the optimum after 3 minutes, takes 18
  to reach HiGHS's default 1e-7, and then goes into crossover (moving the answer to a vertex), which had 33,000 of
  its 41,000 pushes left when it was stopped 25 minutes in. None of that precision is used: a programme only proposes a move, and `step()`
  then settles the lengths exactly and tests the gap and for crossings. `--lp-tol 1e-4` stops the method at that
  optimality gap and skips crossover. The same step: 207 s against 1,075 s without crossover at the default tolerance,
  and both moves were accepted (lengths to 9e-16, no crossing, gap 0.3519 and 0.3509). Checked on a 5-layer run
  (`verify4.py`: 0 of 34,208 pairs meeting). The earlier bullets on timeouts stand as a record of what the log showed;
  this is their cause.
  On the runners (`four-12`): the chain at 86% finished the layer in 16 minutes, nine moves of about 100 s each,
  where the round before had made three moves in 5.5 hours; the fast chain went from 61% to done in 2.6 hours. Most
  moves take 80 to 500 s. Some still take 25 to 50 minutes, in runs of several moves at one stretch of a layer (held at
  0.5 between 50% and 55%), and five ran out of the 45 minutes; why those programmes are slow is not known. Two
  failed with HiGHS status 4 (stopped without meeting the tolerance), which costs what a failed step costs.
- **A new layer starts slowly, and the grower was making it slower.** The tenth layer budded at a gap of 0.007. Its
  first steps (0.002, 0.001, ...) had no programme, and between tries the grower ran a widening programme of 25 minutes
  that gained nothing, six times. The first step to work was 3e-5, three hours in. From there the step grows by half a
  move. A widening programme that gains nothing is now skipped for three steps (`noopen`), as one that runs out was.
- **A timeout marks a step slightly too large, and probing for it is expensive.** In `four-13` nine programmes ran
  out of 45 minutes. On each chain the pattern was the same: a step works in 18 to 27 minutes, the next one, half as
  large again, runs out, half of that works, and so on (held at 0.5: 0.037 out, 0.019, 0.028 out, 0.014, 0.021, 0.025
  out). So after a timeout the ceiling on later steps is now 0.6 of the step that ran out and eases by 5% a move (it
  was 0.75 and 10%), and the nine-layer chains get 30 minutes, not 45: no programme of theirs that finished needed more
  than 27.
- **The cap sets the cost.** A programme keeps the contacts that could come down to the cap in one move. On the tenth
  layer held at 0.25 that was 840,000 contacts at a gap of 0.19; on the one budded from the sheet held at 0.35 it was
  909,000 at a gap of 0.21, with the cap still far off. From `four-14` that chain runs with `--cap 0.25`: its inner nine
  layers are 0.356 apart and drop out of the programme.
  It did what was hoped: in `four-14` it went from 20% to 52% of the layer on 440,000 to 570,000 contacts, one
  timeout, while the chain over the 0.249 sheet, with the same cap, went from 21% to 25% on 820,000 to 850,000. Lowering
  the other cap worked too: the chain held at 0.6, moved to 0.55, fell from 481,000 contacts to 293,000 and went from
  59% to a finished ninth layer in two hours, with no timeout. (Neither is a clean trial: the chains differ in more than the cap.)

`verify4.py` checks a sheet pair against pair with its own distance routine (all 49 pairs of faces of two
triangles), dealt out to one process a core. It reproduces 0.58928 for the 3D five-layer sheet and agrees with `four.py` on every sheet below.

What it found on 2026-12-19, first day:

| layers | closest approach in R^3 | in R^4, opened as far as it goes | in R^4, held at 0.35 |
|---|---|---|---|
| 3 | 0.820 | 0.823 | |
| 4 | 0.788 | 0.820 | 0.409 |
| 5 | 0.589 | 0.821 | 0.367 |
| 6 | 0.312 | 0.817 (0.809 from the unzip start) | 0.350 |
| 7 | 0.083 (0.090) | 0.722 (the R^3 sheet lifted and opened on a runner until it stopped gaining; 0.707 from another start). Grown from 3 layers with the gap free: stuck at 70 to 75% grown, gap 0.62 to 0.64, in two runner rounds | 0.350; held at 0.5: 0.4995 |
| 8 | none | | **0.348, 0.350, 0.349** on three runner chains (seeds 0, 1, 2), 69 moves for the layer; 0.2496 held at 0.25. **Held at 0.5: 0.498** (finished in `four-4`, 0 of 1,703,957 pairs meeting, 8.7 edge lengths thick along w). **Held at 0.6: 0.597** (finished in `four-6`, 0 of 1,291,413 pairs meeting, 9.1 edge lengths thick along w; its steps fell to 0.014 in `four-4` and came back) |
| 9 | none | | **Held at 0.25: 0.249** (grown in round `four-9`, about 37 hours of runner time on the layer, and widened in `four-10` in six moves; 40,432 triangles on 29,261 corners, **0 of 10,819,296 pairs meeting**, edges unit to 2.9e-15, 9.08 edge lengths thick along w). As first grown, before widening, it stood at 0.242 (0 of 10,921,976). **Held at 0.35: 0.356** (seed 2, finished in `four-12`; **0 of 8,248,806 pairs meeting**, edges unit to 8.9e-16, 9.41 edge lengths thick along w), and 0.351 on the fast chain (0 of 8,669,247; not kept). **Held at 0.5: 0.503** (0 of 5,398,124 pairs meeting, 10.7 edge lengths thick along w) and **held at 0.55: 0.552** (0 of 4,644,584, 11.2 thick; the chain that was held at 0.6), both finished in `four-14`. Seeds 0 and 1 of held-at-0.35 were dropped at 34% and 32% after `four-8` |
| 10 | none | | **Held at 0.35: 0.354** (grown over the sheet held at 0.55 and capped at 0.35, finished and widened once in round `out-7`, 2026-12-24; 105,875 triangles on 76,616 corners, **0 of 8,477,424 pairs meeting** among those with boxes within 0.6, edges unit to 1.1e-15, 12.7 edge lengths thick along w). Over seed 2's sheet, held at 0.25: 95% grown (gap 0.255), going on in `out-8`. 25% over the sheet held at 0.25, set aside |

Kept in `sheets/`, each passing `verify4.py`: `four_unzipped_6.json` (0.80898, 0 of 81,973 pairs meeting),
`four_lifted_7.json` (0.70686, 0 of 333,083; runner round `four-1`), `four_lifted_7b.json` (0.72226, 0 of 323,481;
`four-2`), `four_held35_7.json` (0.35005, 0 of 641,427) and `four_held35_8.json` (**8 layers, 15,435 triangles,
0.34837, 0 of 2,457,650**; `four-2`) and `four_held50_8.json` (**8 layers, 15,435 triangles, 0.49839, 0 of 1,703,957**; `four-4`) and `four_held60_8.json` (**8 layers, 15,435 triangles, 0.59737, 0 of 1,291,413**; `four-6`) and `four_held25_9.json` (**9 layers, 40,432 triangles, 0.24897, 0 of 10,819,296**; `four-10`, checked in 17 minutes) and `four_held35_9.json` (**9 layers, 40,432 triangles, 0.35641, 0 of 8,248,806**; `four-12`), `four_held50_9.json` (**the same, 0.50282, 0 of 5,398,124**) and `four_held55_9.json` (**the same, 0.55155, 0 of 4,644,584**; both `four-14`). `four_held35_10.json` (**10 layers, 105,875 triangles, 0.35404, 0 of 8,477,424 with cut 0.6**; `out-7`). The 8-layer chain held at 0.25 passes too (0.24962, 0 of 3,142,703; not kept).

Every sheet is unit to 10^-15 with no crossing. In R^4 the gap does not come down with the layers through six: it
sits at about 0.82, which looks like a limit set by one corner's own seven triangles (not derived). Growing a layer
takes minutes where R^3 took hours, and the gap rises while a layer grows in. Held at 0.35, layers 4 to 8 each grew
in without the gap being forced down; R^3 has no 8-layer sheet at any gap. The packing bound still holds in R^4:
a gap of 0.8 cannot last past layer 12, 0.5 past 15, 0.35 past 17. **These are finite sheets and settle nothing
about for ever in R^4.**

Cost: the linear programme at 8 layers (44,692 unknowns) takes 100 to 270 s a move and about 800 s at 9 layers, so
layers 8 and up are runner work (`four-1` to `four-15` done; two chains on layer 10 go on in `side-2`). "Held at 0.35" names the target: the eight-layer sheets reach 0.348 to 0.350. Unzip in R^4 at 7 layers and more did
not get going on the runners in 5.5 hours (the fanned copies are all within reach of each other) and is dropped. A least-squares move without the programme exists (`--push`);
it is quicker a move and holds the gap worse, and is off by default.

### Unzip, again, in four dimensions

`unzip4.py`. In R^3 the copies of the sheet over one place of the forever surface can only be stacked in a line, and
unzip jammed at five layers on the stacking order. In R^4 there are two directions across the surface, and the
sheet has a coordinate that tells all its copies apart at once: each corner's point in the hyperbolic disc, when the
sheet is laid out as the {3,7} tiling. Corner v goes to its place on the surface plus eps times its disc point, one
coordinate along a direction that all seven faces there see from the same side, the other along the fourth axis.

| what | result |
|---|---|
| the fanned sheet (eps 0.3), 3 to 9 layers, on the icosahedron surface and both lattice surfaces | no crossing in any; up to 82 copies at one point of the surface at 8 layers. Edge lengths are off, 0.49 to 1.51 |
| then edges to unit length by `four.py`'s steps, 5 layers, plain lattice surface | a unit sheet, gap 0.79, 0.82 after widening, in two minutes |
| the same with the gap held at 0.04 | a unit sheet in 41 s |
| 6 layers, plain lattice surface, gap free | a unit sheet in 17 minutes, gap 0.78, 0.81 after widening |
| 7 layers, gap held at 0.35 | four moves in an hour on a shared core: the fanned copies are all within reach of each other, so the programme is very large. Left to the runners |

So in R^4 unzip works as a start at five layers, where it jammed in R^3, and the fanning itself has no crossing as
deep as it was tried. What this does **not** show: that the sheet can stay near the surface. The steps to unit
length are free to move corners anywhere and do (up to 2.5 from their place at 5 layers, 2.9 at 6, 1.3 with the
gap held). A proof along these lines would need the corrections to be small against the gaps at every depth. They
are not: the fanned sheet's gaps fall by about 0.3 a layer (0.037, 0.0031, 0.00034 at 5, 7, 9) and its length
errors do not fall at all. [`../papers/p1/NOTE-four.md`](../papers/p1/NOTE-four.md) says what rate is forced and
what a proof would need instead.

### A formula, no solver: `leaf4.py`

Offsetting along the fourth axis alone, by a height carried round the surface by matrices of SL(2,R), gives a
sheet in R^4 that provably never crosses, with edges between 1 and 1.0014 (as near 1 as wanted). Checked to 12
layers, 725,760 triangles, in 40 seconds. Forcing its edges to exactly 1 with plain Newton steps makes crossings
from 6 layers on. Statement, proof and table: [`../papers/p1/NOTE-four.md`](../papers/p1/NOTE-four.md),
Proposition D.

```bash
python3 leaf4.py plain 9 --eps 0.1 --pairs     # 9 layers, with the pair-against-pair test
python3 leaf4.py plain 12 --eps 0.1 --periods 4 --eta 0.05
```

### The equation on 24 circles: `circle.py`

Looks for the correction to `leaf4.py`'s sheet as 24 functions on a circle, one for each corner of the closed
surface, so that every copy of a corner is corrected by the same function. Solved in Fourier series, the error
falls as modes are added (by a factor of 16 to 18 for each doubling; 10⁻⁷ at 128 modes), and the solution's
derivatives settle through the fourth. The corrected sheet, finished with plain Newton steps (`--polish`), is unit
to 10⁻¹⁵ with no crossing at 6 to 11 layers (11 layers: 277,207 triangles, from the frequency-256 solution). The 8-layer one is `sheets/four_exact_8.json`; it and the 9-layer one
(40,432 triangles, 0 of 29,060,513 pairs meeting) pass `verify4.py`. At 10 layers (105,875 triangles) four of five
start angles come out clean and one has a single crossing, because two copies there lie 1.4·10⁻⁹ apart and the
finishing steps move corners by 5·10⁻⁷: a computed solution is good to a certain depth and no further. The
solutions are `sheets/circle_plain_64.npz`, `circle_plain_128.npz` and `circle_plain_even_256.npz` (coefficients and
matrices; the last keeps even modes only, to frequency 256, error 8·10⁻⁹).

It is evidence, not a proof, and the proof is further off than it first looked: the linearised equation has a
bounded right inverse in mean square but loses that bound once a derivative is measured (the smallest singular
value halves each time the modes double). Tables and caveats: `NOTE-four.md`.

**`base4.py`: a base that is not over-braced.** The flat lattice surface has fifteen self-stresses in R^3 and the
fourth axis does not relieve them to first order; that is where the loss of a derivative comes from. `base4.py`
moves the surface into R^4 with its periods free (a corner at P goes to L P + u_c) and finds, from every random
start tried, a unit-edge periodic surface that rises and falls along w, has **no self-stress** (rigidity rank 84
of 84, smallest singular value 0.05 to 0.11) and is embedded both in R^4 and with w dropped. `circle.py --base`
solves the equation over it: the error falls to 4·10⁻⁹ at frequency 128, the solution settles to four figures,
and the linearised equation's smallest singular value is 0.09 at D = 0 and 0.07 at the solution, steady as modes
are added, **with one and two derivatives measured as well**. Kept: `sheets/base4_plain.npz` (L and u) and
`sheets/circle_base4_128.npz` (the solution over it; `--load` restores the base too).

```bash
python3 base4.py plain --amp 0.3 --seeds 6 --out base.npz                                 # find base surfaces, keep the best braced
python3 circle.py plain --base sheets/base4_plain.npz --even --K 64 --K0 4 --galerkin --s 3 --layers 9 --polish   # 5 minutes
python3 export_circle.py sheets/circle_base4_128.npz --layers 8    # writes ../circle/data.js for the page at /seven/circle/
```

**`d4base.py`: the base on the D4 lattice.** The same pattern, searched for with every corner a point of D4 and
every edge a root (exhaustive inside a box round the flat surface). Box 1: 41 surfaces, six of them with no
self-stress (rank 84 of 84 in exact arithmetic), embedded, and embedded after the normal to their periods is
dropped. The one kept (`sheets/base_d4.npz`) has periods (−2,−2,−2,0), (−2,2,−2,0), (2,−2,−2,0) and its corners on
the levels w = 0 and 1. `circle.py --base sheets/base_d4.npz` solves over it to an error of 1.4·10⁻⁹ at
frequency 128 (`sheets/circle_d4_128.npz`; the 8-layer sheet is `sheets/circle_d4_8.json`), and the linearised
equation's smallest singular value there is 0.11 in mean square, 0.10 with one derivative, 0.09 with two.

```bash
python3 d4base.py plain --box 1 --out base.npz          # 25 s: every lattice surface in the box, ranks, embedding; keeps the best
python3 d4base.py plain --box 2 --list                  # 12 minutes: 173 surfaces
python3 circle.py plain --base sheets/base_d4.npz --even --K 64 --K0 4 --galerkin --s 3 --layers 8 --polish   # 4 minutes
python3 export_circle.py sheets/circle_d4_128.npz --lattice sheets/base_d4.npz --out ../circle/data-d4.js
```

`verify4.py sheets/circle_d4_8.json` passes: 15,435 triangles, edges unit to 8.9·10⁻¹⁶, 7,995,790 pairs of
triangles with no common corner and none meeting, closest approach 1.979·10⁻⁶.

**`sos.py`, `sos_check.py`: no self-stress in any unitary representation.** R is the rigidity operator of the
sheet over the lattice base (stress on the edges to force at the corners). `sos.py` looks for 24 positive
semidefinite matrices of size 63, one for each corner of the closed surface, such that R R* − λ is the sum over
all corners of the sheet of the matrix of that corner's class placed on the 63 edges within two steps of it. That
is a sum of squares in the matrix ring over the group ring of the surface group, so R R* ≥ λ in every unitary
representation. Found for λ up to 0.002493 (windows of one step give 0). The certificate is stored in integers
(`sheets/sos_d4_2.npz`), and `sos_check.py` checks it with integers only: in every unitary representation
|R* s| ≥ 0.04991 |s|. `sos.py` needs `pip install cvxpy clarabel`; `sos_check.py` needs nothing beyond numpy.

**`shadow_exact.py`: the lattice base's shadow is embedded.** Integers and fractions only: every pair of
triangles of the periodic shadow, 435,008 with a separating axis; least distance exactly √(1/6) of an edge. It
also runs Astra's stronger test (third audit): with the corners two triangles share given to one side or the
other, the residues are √(1/6) apart, 437,360 pairs. That gives |p − q| ≥ √(1/6)·m for any two points of the shadow,
m half the sum of the differences of their barycentric weights: the estimate Lemma 4 of Proposition E uses.

**`sheetgap.py`: two measurements the certificate must sit under.** The least singular value on the n-layer sheet
(0.186 at 4 layers, 0.0958 at 13, falling to a limit between 0.07 and 0.09) and the least over characters of the
surface group (0.0559). The certificate's 0.0499 is below both, as it must be.

```bash
python3 sos.py --d 2 --out sheets/sos_d4_2.npz    # 15 minutes, 10 GB: the search, then the integer certificate
python3 sos_check.py                              # 2 s: the exact check, and the bound it proves
python3 shadow_exact.py                           # 30 s: the shadow is embedded, exactly, with the star estimate
python3 sheetgap.py sheet 4 13                    # 13 layers is 3.3 million edges, 3 minutes
python3 sheetgap.py characters 40                 # a few minutes
python3 circle.py plain --load sheets/circle_d4_near.npz --layers 8 --pairs   # the archived solution with matrices 0.0189 from the identity: the regime of Proposition E
python3 circle.py plain --eta 0.005 --even --base sheets/base_d4.npz --K 16 --layers 8 --pairs   # a fresh solve; the matrices it lands on vary with the scipy version (0.019 here, 0.025 for Astra)
```

`MeshD.crossings` in `four.py` now works a block of triangles at a time; in a thin stack every triangle has
hundreds of candidates and the one-shot version ran out of memory at 10 layers.

```bash
python3 circle.py plain --K 128 --K0 8 --eps 0.2 --galerkin --s 3 --layers 9 --pairs     # solve, build, test
python3 circle.py plain --even --K 64 --K0 8 --eps 0.2 --galerkin --s 3 --out E.npz      # even modes only: the same resolution, 9 minutes
python3 circle.py plain --start E.npz --K 128 --galerkin --s 3 --out E2.npz              # go on from a stored solution
python3 circle.py plain --load sheets/circle_plain_128.npz --layers 10 --angle 1.1 --polish --sheet out.json   # an exactly unit sheet
```

## Three dimensions again: sheets that can be pushed to one side

An endless sheet in ordinary space runs out of room, so large pieces of it lie almost flat against other pieces. Scale up the
difference of two such pieces and what is left is a velocity at every corner that stretches no edge, to first order, and points to one
side of every triangle. A patch with no such velocity is *locked*: two copies of it cannot lie close together without
meeting (the argument is Codex's, `THREE.md` section 3 on `claude/seven-three-codex`, audited by Astra). So the size of a disk is
the wrong score. What counts is how many full layers a disk can have and not be locked.

| Sheet | Full layers at which its centre can still move to one side |
| --- | --- |
| `grown_5`, `grown_6`, `grown_7`, `grown_7b`, `unzipped_3`, `unzipped_4`, and Codex's 13,266 triangles | 2. **Locked at 3** |
| Codex's repeating frame (`claude/seven-frame-refit`) | 5, and 91% of the sixth ring at 2,112 faces |
| **Codex's repeating frames C and D** (`claude/seven-frame-refit`, `refit/bridges/complete`), built on our two six-ring disks with 73 and 72 bridges, in exact arithmetic | **6, complete** |
| `side.py`, no crossings: `sheets/side_5.json`, `side_5b.json` | 5, in about a minute and a half each |
| `side.py`, no crossings: **`sheets/side_6.json`** | **6, complete: 2,240 triangles**, in about half an hour on one core |

The first row is `locked.py`: weights on edges and faces that prove no one-sided velocity moves the centre. They are at most 7 in size and
balance to 3e-14, and speeds too small to see cannot hide from them. The other rows carry the velocity itself. (The size of a velocity can span
ten powers of ten, too much for a solver that looks for one, so "none found" is not evidence. The certificate is.)

`side_6.json`: edges to 6.7e-16, the velocity's equations to 1.1e-15, margin 0.055, no crossing, closest approach of parts that share no corner 0.0089.
Three checks that share little code agree: `side.py check`, `check.mjs`, and a separate test of every pair of triangles, shared corners included.
Floating point: not yet an exact certificate like those in Codex's frames.
`side_6b.json` is the same six rings stopped sooner: margin 0.019, closest approach 0.022. Widening `side_6.json` to one side had cost it that clearance
(`side.py` now refuses the trade), so 6b is the better start for bridges or a seventh ring.

- **Locks near one corner do not settle it.** If every disk of some size were locked for local reasons, there would be no endless sheet.
  With crossings allowed the grower shows no sign of jamming, so an obstruction has to come from distant parts of the sheet getting in each other's way.
- **A jam in the tool, not in the sheet.** The first sixth ring stopped at 94%. Four in five of its tightest contacts were between
  parts one step apart along the sheet, held 0.05 apart like distant ones, so no fold could be sharper than that. Such parts now need only a tenth of `--gap`
  (the margin already keeps every star embedded). From the same point it went on to 99.8% and jammed with a margin of 0.0003; started again from
  five rings with the new rule, it finished.
- **Two more jams in the tool.** From `side_6b.json` a seventh ring could not even be started. Along that rim neighbouring corners differ in speed by up to 7,500 times
  and in direction by up to 176 degrees, and the narrowest opening is 4 degrees wide. New corners now take the direction that suits all their
  triangles, start smaller in a narrow opening, and heights and angles are what grow, with lengths following.
  Growing lengths alone led some corners through flat: seven angles making exactly 360 degrees, whose sum no small move can change. The solver named the one link it could not meet.
  With the angle at every corner made to rise steadily, four starts of four finished five rings, in 65 to 82 seconds each. The seventh ring over `side_6b.json` has begun to grow, very slowly.
- **What was stalling deep rings: the clean-up, not the step.** After each planned step the edges are brought back to exact length by the smallest correction. On the seventh ring 86 of 97 failed steps came from there: the step itself
  kept every margin above 0.04, and the correction took one to -0.21. A new rim triangle is only 0.03 tall, so repairing one short edge can turn it right over. `settle_kept` now holds any margin about to fall as one more equation;
  on the same step it ends at +0.030, in 1.7 seconds. The gain is at the start of a ring, where new triangles are thinnest.
  From one fresh start (seed 33) the new tool had grown 34% of a sixth ring after three minutes and the old one 0.25%, but the old one then caught up: after about 17 minutes they stood at 97% and 89%. What still fails now is mostly clearance.
- **Where the sixth ring squeezes.** From 65% to 85% grown the margin falls from near 0.1 to under 0.001. Two disks were stuck there at 4 and 12 corners of 1,600: a local snag, and contacts
  play no part in it. Relaxing at a fixed size, before room runs out, took one from 0.0008 back to 0.030 and it grew on; the other (seed 9, 83.6%) stays stuck. A third disk at 98.7% was tight at
  634 corners in every ring. So both kinds of squeeze occur, and which one wins at depth is open.
- **Codex's frames C and D, checked here on 2026-12-24.** With our own code: every edge exact to 190 digits, no crossing, the whole six-ring disk inside unmoved (to 7e-11), one piece, 73 and 72 independent loops,
  margins 0.0550 and 0.0189, gaps 0.0089 and 0.0218, all as Codex states. Not re-derived here: its growth bound for returns. They are finite frames with rims, not an endless sheet.
- **Six rings is repeatable.** Seeds 5 and 9 finished it too, before that last repair, but barely: margins 0.0008 and 0.0003, closest approach 0.0014 in both.
  Seed 12, the one relaxing freed, finished with margin 0.0068 and closest approach 0.0056. Seed 4, started again, jammed at 99.9%. None of these is kept: `side_6b.json` has more room.
- **What holds the stuck ones.** In both, small moves still raise the margin, but very slowly, so neither is a proven dead end. In seed 9 one rim corner carries 99.6% of the pressure. It has plenty of
  room to face another way (a margin of 0.56) but its velocity is 79 degrees off that direction. In seed 4 the pressure is at a few folds within 3 degrees of shut.
- **The centre slows down fast.** With each layer the centre's speed falls by about 10 to 80 times against the fastest corner, and
  in the finished sixth by about 65,000 in `side_6.json` and 10,000 in `side_6b.json`. The rings grow only 2.6 times. For these shapes it is forced: see `flux.py` below.
- **What a one-sided velocity costs (`flux.py`).** At a full corner let C be half the sum, over its seven edges, of signed fold angle times unit edge direction: its curvature as a vector.
  Along one edge the two ends add up to angle/2 times e . (Ui - Uj), which is 0 because no edge stretches. So over any patch **the sum of U . C is a term on the rim alone**.
  In all four kept disks U . C is negative at every full corner, about -0.7 |U| on average (a peak or a pit would count positive). With one sign nothing inside can cancel, so the total speed has to
  grow outward. That is a fact about these disks, not yet about every star: one corner in seed 9's finished disk has the other sign, +0.35.
  With the sheet held still and nothing within three rings of a corner allowed to go faster than 1, the fastest that corner can go is 0.035 in `side_5.json` and 0.0004 in `side_6b.json` (medians of 20). So the slowdown
  is forced by the shape, and it is worse in the deeper disk. It is not forced for every shape: when shape and velocity are searched together, a three-ring disk can have a centre as fast as
  anything in it. At four rings the best found is 0.38, at five 0.07.
- **More room: `side_6c.json`** (runner round `side-5`, seed 22004, 2026-12-24). Six full rings, no crossing, closest approach **0.038**, margin 0.033: about 1.7 times the clearance of `side_6b.json`.
  It passes `side.py check`, `check.mjs` and a checker sharing no code. The same round finished three more six-ring sheets with less room (gaps 0.009, 0.010, 0.017) and three eight-ring sheets with crossings allowed (margin 0.10 each). No clean seventh ring yet.
- **New rings now start without crossings.** The grower used to mend starts whose tips already crossed other parts, many minutes at a time; it now lowers the tips until nothing crosses.
- **Eight rings if parts may cross.** On runners `side.py --gap 0` finished eight full rings, 15,435 triangles, margin 0.108, with a steady speed-up of about 8 times a ring. So nothing local jams the grower;
  without crossings it is distant parts that squeeze.
- **`combine.py`** attacks the stronger condition in `OUTWARD.md`, which adds the edge flow of Codex's Paper 2: `python3 combine.py 0.5 9 1` (power, minutes, seed).
- **`corner.py`** (one corner, 13 numbers) and **`triangle.py`** (one triangle, 5 numbers) look for the smallest true rule of that kind. `sheets/hard_patches.npz` holds 900 patches that broke earlier rules, to start from.
- **`still.py`** attacks a saved whole-corner rule with neighbours that stand still or move very fast, which `corner.py` misses. **`still_fit.py`** fits rules against them from the start, and with `grow` also uses the growth of the {3,7} graph: `python3 still_fit.py 0 9 1 4 grow cap` (power, minutes, seed, processes; `cap` for Paper 12's capped weights). **`still_test.py`** tries the saved rules on a real disk with a real motion, such as Paper 14's `disk5.json`.
- **`still_fit.py ... grow all`** looks for one rule for every power at once. **`short_loop.py`** looks for a short one and attacks it in two ways; **`still_short.py`** is its solver, `sheets/hard_corners.npz` the corners that broke earlier rules. **`edge_rule.py`** holds a four-term rule in code of its own, with a separate attack (which breaks it).
- **`corner_tune.py`**, **`corner_fresh.py`**, **`corner_attack.py`** and **`corner_true.cpp`** (finding a rule and trying to break it; the last gives true values at given corners, written apart from the prover): `python3 corner_tune.py 1 900 3 a .10` in a scratch directory, then `corner_fresh.py` with new seeds.
- **`corner_geom.cpp`** (stress test of the prover's angle bounds against 113-bit arithmetic; `corner_prove.py` runs it first on every machine).
- **`corner_cost.cpp`** (stress test of the prover's cost bounds, table and direct, against the rule in long double; also run first on every machine).
- **`corner_pool.py`** (runs the corner proof as one shared list of boxes, dealt out anew each round; takes over from `corner_prove.py`).
- **`fold_box.cpp`**, **`fold_cost.cpp`** and **`fold_prove.py`** (the same for a payment rule at every power from 0.15 to 0.25, forever/slow/README.md, section 6; the rule is `sheets/fold15.rule`): `python3 fold_prove.py .15 .25 .01 0 48 318 fold15 fold15` works on one part in 48. Stopped: the whole is far too expensive, and nothing is proved.
- **`corner_box.cpp`** and **`corner_prove.py`** (the box prover for the corner inequality, OUTWARD.md, "A box proof for the corner"; the rule is `sheets/corner_box.rule`): `python3 corner_prove.py 0.25 0.005 0 4000 1 sheets/corner_box.rule corner` proves one part in 4000.
- **`face_grow.py`** (one triangle with the growth term: not enough), **`walk.py`** (a corner as a walk of seven steps, `python3 walk.py sheets/corner_rules.npz check`) and **`toll.py`** (no toll closes the walk).
- **`box_size.py`** estimates how many boxes a proof of the `line` rule would take (`python3 box_size.py sheets/corner_rules.npz 1 60`).
- **`face.py`** (one triangle, all three corners together, after Codex's Paper 7) replaces them: rules survive down to about s = 1/4. `face_check.py` tests a rule separately.
- **`rule.py`** tests the short rules, one formula for all s from 0.4 to 1, from raw vectors. **`FACE-CERT.md`** and `face_cert.rs`: the interval certificate for one of them.
- **Where this might lead: `OUTWARD.md`.** Layers of an endless sheet share a limited space, so around its typical corners the gap to the next layer cannot grow outward on average. How strict that is depends on a power s that
  belongs to the sheet. Four rings out the best patches meet it for every s; five out, only for small s so far (met at 1/4, not at 1), crossings allowed. A sketch with named gaps, not a proof.
- **Room.** The two finished disks are kept as `sheets/side_5.json` and `side_5b.json`. On the same 847 triangles Codex's frame has a margin of 0.0000097 and a gap of
  0.00019, though it also carries most of a sixth ring and 69 loops. `HANDOFF-3D.md` offers them ours as a place to start.
- **What the sixth layer means.** It is a full disk with no holes, a layer deeper than any other that can still move at its centre. It is not
  an endless sheet: that also needs the disks to join up, and a finite frame without holes is impossible
  (`audit3d/README.md`, E3; Astra's audit passed it on 2026-12-24).

    python3 side.py grow --upto 6 --seed 4 --gap 0.05 --out side/s4
    python3 side.py check ../../tmp/side/s4-0/side_5.json
    python3 flux.py sheets/side_6b.json 1,2,3 20
    python3 outward.py chain --seed 1 --s 0.25 --upto 4 --minutes 20 --out outward/a
