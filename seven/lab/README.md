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

Queued on the runners as `grow8-1` (15,435 triangles, 11,173 corners): the finisher's method from the buds on,
the slow `grow2.py` schedule, and handovers part way, from both 7-layer sheets. Not reached yet.
