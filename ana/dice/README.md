# DICE — eight city blocks, and traffic, in four dimensions

`ana.mino.mobi/dice/`

A city of **eight dice**: cube blocks on a 4D world's 3D ground, 2 × 2 × 2 of them, with the streets between
them as **tubes**. The same city in our world is four squares with strips between them. Cars live in the
streets, park on them, drive trips, and meet at junctions run either by **signals** or by **reservation**
(no lights). The theory is in [`../drive/VEHICLE.md`](../drive/VEHICLE.md) §9, *Lanes, parking and crossings*.

## What a lane is

A lane is a cell of the road's cross-section, about 3 m across (`PITCH`). In 2D the cross-section is a
strip, n cells wide. In 3D it is a square, n × n cells. The **ring parks** and the **core drives**:

| street 12 m across | lanes | parking rows | spaces a metre |
|---|---|---|---|
| 2D (ours) | 2 | 2 | 0.36 |
| 3D (theirs) | (n−2)² = 4 | 4(n−1) = 12 | 2.18 |

The whole sheath of a 4D street is kerb, so it parks six times as much. Round tubes are the circles-in-a-circle
packing problem (`CIRCLES_IN_CIRCLE`, the published optima for k ≤ 10).

**Crossings.** In 2D every pair of crossing lanes meets. In 3D a lane along x at (y, z) and one along y at
(x, z′) meet only if z = z′. Split each coordinate into low and high halves and give each axis a different
pair (`freePlan`). Then ⌊m²/4⌋ lanes per axis cross without ever meeting, which is the best possible
(AM–GM; brute force for m ≤ 5). The page's **free plan** button keeps through traffic to those lanes.

## The model (all published)

- **Car following:** IDM (Treiber, Hennecke & Helbing 2000), v0 = 13.9 m/s, T = 1.2 s, s0 = 2 m, a = 1.5, b = 2.
- **Lane changes:** MOBIL's safety test (b_safe = 4).
- **Signals:** fixed time, one phase per axis (two in 2D, three in 3D); **Webster timing** sets the cycle to
  C0 = (1.5L + 5)/(1 − Y) and splits the green by flow ratio. Cars enter on amber if they reach the line on green.
- **No lights:** each car books the junction voxels its path crosses, for the times it will be in them
  (Dresser & Stone's reservation intersection). A refused booking waits and asks again.
- **Routing:** shortest route with the fewest turns, never a U-turn, from one distance table per destination
  (built once, over states (junction, way arrived)); the last three blocks are searched exactly, so a car reaches
  its parking street by a way that can turn into it. (Before 2026-12-10 routes allowed U-turns at junctions and the
  cars avoided them only by a fallback, picked at random; trips in the 3D city are now about 10% shorter.)
- **Junctions:** six-way (every road meets every other) or **four-way** (see below). One-lane-each-way streets (n = 3) run one-way, Manhattan style
  (`oneWayDir`): the boundary circulates and inner streets alternate.
- **Parking and trips:** cars sit in slots on the sheath. At a rate per parked car they leave, drive to a random
  free slot elsewhere and park. Demand scales with the city's parking, so each city drives in proportion to its size.

## Files

- `js/lanes.js` (no DOM): cross-sections, round tubes, crossings, the free plan.
- `js/dice.js` (no DOM): the city (`makeCity`), `step`, `carPos`, `summary`, Webster's formulas.
- `js/net.js` (no DOM): the same traffic on any street network (`makeSim`, `step`, routes over (node, arriving
  link), junctions as movements booking zones, `conflictTable`, `phasesByColouring`, `curveMovement` for any
  geometry). `js/grid.js` lays the grid out as such a network. See *General networks* below.
- `js/rings.js` (no DOM): roundabouts (`ringShape`, `ringNetwork`, the bench `singleRoundabout`). See *Roundabouts*.
- `js/assign.js` (no DOM): the fast model for judging roads over many cities (`fromNet`, `equilibrium`, `gravity`,
  `sampleLand`, `accessTime`). See *Judging roads over many cities*.
- `tools/robust.mjs`: the study itself (designs × sampled cities × two loads, in parallel workers).
- `js/main.js`: the page, drawn by the shared map tools (`../maptools/`): the city in WebGL (east, north, and
  ana up the screen), cars coloured by speed, parked cars grey, signals green/red on each junction or its
  reserved voxels in ice; the selection's card (a road's cross-section, a junction's state, a car's trip); the
  NOW panel; **two fronts** (the same settings in both cities, signals and no lights, 15 simulated minutes each).
- `test/dice.selftest.mjs` (~30 s): every claim above.
- [`SCALE.md`](SCALE.md): how big it can go in a browser, and the plan for other designs (four-way junctions,
  Kelvin foam, Voronoi).

## Looking

Tap selects a road, a junction, a car or a block. Double-tap makes the point tapped the **pivot**: the camera
glides there and turns about it (double-tap a car to follow it). **LOOK** has the tools, all shared with the other
widgets through `ana/maptools/`:

- **section**: a *plane* through the pivot across east, north or ana, cutting away the side toward you and
  filling the cut, or a *slab*, a layer of given thickness. *On a street* puts the cut in the middle of a street
  sheet; a slab one street thick across ana is one layer of the city as a flat map. *‹ a block ›* steps a block at
  a time, *face it* looks straight at the cut, and shift-drag or two fingers slide it.
- **measure**: tap two junctions for the distance as the crow flies, by road, the detour and the turns. On the
  grid the detour depends only on direction: up to √3 in 3D, √2 in 2D.
- **dice a side**: 2 to 10 (1,000 dice, 220,000 cars). If the machine can't keep up with the chosen speed, the
  NOW panel says how fast it is really running.

## Results (the selftest)

- An IDM ring road carries its equilibrium flow to 0.00%. A lane peaks near 1,635 cars an hour at 50 km/h.
- At low flow the wait at a signal is Webster's uniform delay to 3% (four seeds pooled). A third phase costs ×2.18
  against his ×2.27.
  The 3D city's lights wait longer simply because they have three phases.
- With no lights, cars stand **2.5%** of the time in the 2D city and **1.0%** in the 3D one (three seeds pooled; one
  seed alone swings between 1% and 28% in 2D, which is why earlier versions of this file quoted 9%): lanes on
  different axes can miss each other. On 8-lane tubes, keeping through traffic to the free plan cuts it from 19.8%
  to 12.9%.
- Safe: no two cars closer than a car length in a lane and none sharing a junction voxel over 8 minutes of a busy
  city. (A car holding a junction booking keeps its lane, and nothing cuts in ahead of it.)

## Four-way junctions

Set **junctions: four** (3D, two-way streets). Roads are axed until every junction keeps four of its six, and that
forces a woodpile: ana runs everywhere and the layers alternate between north and east streets (the argument and a
brute-force check are in [SCALE.md](SCALE.md)). Two light phases instead of three; two thirds of the road. From
`tools/fourway.mjs` (signals, 3 seeds of 20 minutes):

| dice a side | six-way: wait at a light, trip | four-way (woodpile): wait, trip | four-way trip against six | pass-through: wait, trip |
|---|---|---|---|---|
| 3 | 16.3 s, 166 s (321 m) | 7.5 s, 141 s (407 m) | −15% (road 6.9 km against 10.4) | 10.2 s, 185 s (447 m) |
| 6 | 16.5 s, 266 s (493 m) | 8.2 s, 204 s (575 m) | −23% (road 42.3 km against 63.5) | 8.3 s, 262 s (710 m) |
| 9 | 16.4 s, 362 s (646 m) | 8.6 s, 273 s (742 m) | −25% (road 129.6 km against 194.4) | 7.6 s, 331 s (916 m) |

The wait at a light halves, and trips drive about a block and a half further, so the woodpile is faster at every
size: 15% at 3 a side, a quarter from 6 up. The pass-through variant (`junction: 'through'`: every road kept, one axis
straight through each junction) is in the code for comparison; its trips run 40% further.

## General networks

`js/net.js` runs the same models on any street network, so that Kelvin-foam and Voronoi cities can be built next. A
network is nodes with positions, and links with a length, a direction and a frame across them (one unit vector per
cross-section coordinate), so lane cells stay a grid across each tube. What changed from the grid's engine:

- **Junctions are movements booking zones.** A movement is the way from one lane to another through a junction. It
  lists the zones it passes and the stretch of the way spent in each, and a car books those zones for the time it
  needs them (Dresser & Stone's reservations, with zones of any shape). Two movements conflict where they share a
  zone. On the grid the zones are the lane voxels. On any other geometry, `curveMovement` lays a smooth curve from
  lane to lane and rasterises the car's swept body (half-width 1.2 m) into half-metre cubes. Lanes 3 m apart
  leave 0.6 m between bodies, more than a cube, so neighbouring lanes never share a zone.
- **Phases come from the conflict table.** `phasesByColouring` groups a junction's street lines so that no two in
  one phase have conflicting movements. Lines are the pairs of streets that continue straight through a junction.
- **Routes are by (junction, arriving link).** A link costs its length (1000 for an average link), a turn of more than
  10° costs 1, and there are still no U-turns. A junction can name a line that runs straight through, as at a
  four-way junction.
- **Webster times each junction by its own flows.** The grid's engine times all junctions together, by axis.

The check (selftest 9): the grid laid out this way (`js/grid.js`) is dice.js's city to the last digit, seed for seed.
That holds over eight cities: 2D and 3D, lights and reservation, one-way streets, four-way junctions, and the free
plan on and off. With the general curved junctions instead of voxels, the same grid gives the same traffic within
noise:

| 3D grid, 2 a side, 3 seeds of 10 minutes | voxel junctions | curve junctions |
|---|---|---|
| lights: wait at the line | 15.7 s | 16.4 s |
| lights: mean trip | 126 s | 127 s |
| no lights: time standing | 0.9% | 1.2% |
| 8-lane tubes, no lights: time standing | 11.0% | 15.6% |

Curves are a little more cautious: they book the car's whole width, while a voxel books one lane cell. No two cars
in a curved junction come closer than 3 m. The page runs the grid on dice.js and the roundabout cities on net.js.

## Roundabouts

Two ways to put a roundabout on a junction where six streets meet (`js/rings.js`, run by net.js):

- **The crown** answers *is a roundabout tractable on a six-way?* Yes. The six mouths sit at R·(±e₁, ±e₂, ±e₃) round the
  junction. Seen down the (1,1,1) diagonal they lie on a hexagon, alternately R/√3 above and below the plane across
  it. One closed curve passes through all six in that order: p(θ) = c + R√(2/3)(cos θ·u + sin θ·v) + (R/√3)·cos 3θ·w,
  a ring that rises and falls three times like a crown. Every street enters and leaves at its own mouth, and every
  movement is a merge, a stretch of ring, and a diverge. Away from its own mouth, the ring keeps 14.1 m from any
  street's centre line, more than a 12 m tube needs if the tube is round. A square tube could graze at its corners,
  8.5 m out.
- **The gap** is a flat ring in two of the axes, with the third street straight through the hole. It is R from the ring
  and crosses nothing, so through traffic on that axis never waits. The through axis is (i + j + k) mod 3, as in the
  pass-through grid. It is used only inside the city. On the city's surface a through street would run along an
  edge from corner to corner, and the corners would reach only each other, so surface junctions are crowns.

Rings carry no parking (their sheath is left empty), and cars on a ring keep the right of way. A car entering
**takes gaps**: it goes only if no ring car will reach the mouth from 1 s before it to `GAP.tc` − 1 s after it
(`GAP.tc` = 5.2 s, the HCM single-lane critical headway). It counts ring cars at the mouth, on the arc before it, and
already booked onto that arc. Crossings on a roundabout city accelerate: a granted car pulls away from where it
stands (`net.accelerate`), and room to leave is projected, not asked of now. Roundabouts also fix the one-way
problem: every roundabout city is connected, one-way streets included, because a ring is a way round.

**Checked as in the field** (selftest 10). On a single-lane ring, with a random circulating stream fed in (shifted
exponential headways), the critical gap and follow-up time come from the entries per gap. This is Siegloch's
regression, g = t₀ + n·t_f, and it gives t_c ≈ 4.4 s and t_f ≈ 2.7 s. The capacity must then follow gap-acceptance
theory for bunched traffic, Cowan's M3 (Troutbeck's formula with the stream's measured minimum headway and free
share). It does, within 16% from 200 to 1,000 ring cars an hour.

Two findings came out of the check:
- **Two kinds of error, one to two seconds each.** A window of t_c after the car plus 1 s before it made the
  critical gap t_c + 1. On top of that, the car still has to reach the line. The window now spans t_c in all.
- **Plain Siegloch only holds for random ring traffic.** A queue discharging onto the ring makes even 4 s headways,
  all just under the critical gap. There, entry capacity falls to a third of the formula's, which is correct
  behaviour for regular traffic.

The page offers **crown** and **gap** beside six-way and four-way (3D). Ring lanes are drawn as beads, since the
renderer draws boxes square to the axes. Junction zones booked now show in ice. The rings cut the blocks' corners;
a real city would chamfer them.

| 3D, 3 seeds of 20 min, 0.3 trips a car an hour | wait at a junction | trip | distance | road |
|---|---|---|---|---|
| 3 a side: six-way, lights | 16.3 s | 166 s | 321 m | 8.6 km |
| 3 a side: six-way, no lights (reservation) | 0.3 s | 69 s | 349 m | 8.6 km |
| 3 a side: four-way woodpile, lights | 7.5 s | 141 s | 407 m | 5.8 km |
| 3 a side: crown roundabouts | 0.3 s | 134 s | 711 m | 12.4 km |
| 3 a side: flat rings, third street through the gap | 0.3 s | 119 s | 674 m | 12.4 km |
| 6 a side: six-way, lights | 16.5 s | 266 s | 493 m | 52.9 km |
| 6 a side: six-way, no lights (reservation) | 0.5 s | 101 s | 553 m | 52.9 km |
| 6 a side: four-way woodpile, lights | 8.2 s | 204 s | 575 m | 35.3 km |
| 6 a side: crown roundabouts | 0.4 s | 204 s | 1,047 m | 68.6 km |
| 6 a side: flat rings, third street through the gap | 0.5 s | 168 s | 983 m | 68.8 km |

(`node tools/junctions.mjs 3 6`, about 15 minutes; road counts ring arcs.) Roundabouts take away the stopping:
at 0.3 s a junction they wait as little as reservation does, and nobody needs to coordinate. They beat lights at
both sizes, and the gap beats the woodpile too (119 s against 141, 168 s against 204). The price is distance.
Every turn goes part of the way round a ring, so trips run about twice as far. Speed carries it (20 km/h against
7 under lights). The gap beats the crown because its through street skips the ring altogether. Reservation stays
fastest of all. It is what coordinated autonomous cars could do; roundabouts are what people can drive today.


## Judging roads over many cities

Random trips to random parking spaces test junctions, but they say nothing about a city, because people go to
particular places. Optimising roads for one arrangement of homes and jobs is no better. Land use turns over in
decades and roads stay for centuries. So the question becomes: **which roads serve best across the cities that
might grow on them?** Judging that needs hundreds of cities per design, and the micro simulation takes seconds a
city. So there is a second, fast model (`js/assign.js`), the planner's standard one:

- **Land.** `sampleLand` draws a city: 1 to 4 centres of jobs (Gaussian, random strength and spread), homes thinning
  where jobs crowd, and noise street by street. The noise is a fixed function of position, so every design stands on
  the same land. Zones are the streets: each street's homes and jobs reach the network at both of its ends.
- **Trips.** A 60 m cube block of 3.6 m storeys at 50 m² a person holds about 1,200 people; 15% drive in the peak
  hour. A doubly-constrained gravity model, T_ij ∝ P_i A_j e^(−c_ij/120 s), decides who goes where. It is recomputed
  from the current times at every iteration, so destinations respond to congestion just as routes do.
- **Routes.** User equilibrium (Wardrop) by successive averages:
  - links: BPR times, 1,800 cars an hour a lane;
  - lights: the HCM signal delay, each approach by its phase's share of the cycle;
  - roundabout entries: the HCM roundabout delay, with capacity from gap acceptance against the flow circulating
    past the entry, using the t_c and t_f that selftest 10 measures on the micro simulation.
- **Scores.** The mean commute; the worst 10% of cities; **access time** (the gravity model's logsum, an effective
  time to jobs that falls as more jobs come near); how often each design is best; and **regret**, its commute minus
  the best design's in the same city. Regret is the robustness measure: a design can be good on average and bad in
  the cities that matter.

Checked (selftest 12):
- Braess's network takes 65 min at equilibrium, and 80 once the free road is added.
- The gravity model meets its margins.
- A crown city at five times the peak reaches equilibrium.
- A light's low-flow delay (17.5 s six-way, 7.7 s woodpile) is near what the micro simulation measures (16.3 s, 7.5 s).

Against the micro simulation on its own random trips (3 a side), both models rank the gap first and the six-way
last. The woodpile and the crown come within 5% of each other in both, in opposite order. The micro simulation
drives 1.3× (grid) to 1.7× (rings) the shortest-path distance: arriving facing the right way for a parking space.
Why rings cost more there is not pinned down yet.

The reservation junction (no lights) is left out: it has no published capacity model to put in the fast one.

### What 120 cities say (5 dice a side, `node tools/robust.mjs 5 120 4`, ~25 min on 4 cores)

At a realistic peak (22,500 trips an hour) the answer is the same in every city:

| design | commute, mean | worst 10% of cities | access time | best in | regret, mean | regret, worst |
|---|---|---|---|---|---|---|
| six-way, lights | 98 s | 104 s | 105 s | 0 of 120 | 36.8 s | 43 s |
| four-way woodpile, lights | 67 s | 72 s | 70 s | 0 of 120 | 6.1 s | 10 s |
| crown roundabouts | 71 s | 75 s | 74 s | 0 of 120 | 9.7 s | 12 s |
| flat rings, third street through | 61 s | 64 s | 63 s | 120 of 120 | 0 s | 0 s |

The cube city has so much street per person (each block shares three tubes, two lanes each way) that a realistic
peak barely loads it: the busiest links run at a fifth of capacity. Junction delay and distance decide, the same
everywhere, so the land use hardly matters.

At five times the peak (112,500 trips an hour) it matters a great deal:

| design | commute, mean | worst 10% of cities | access time | best in | regret, mean | regret, worst |
|---|---|---|---|---|---|---|
| six-way, lights | 143 s | 295 s | 141 s | 12 of 120 | 26.3 s | 73 s |
| four-way woodpile, lights | 160 s | 396 s | 139 s | 6 of 120 | 43.4 s | 235 s |
| crown roundabouts | 191 s | 835 s | 127 s | 0 of 120 | 74.2 s | 1,246 s |
| flat rings, third street through | 137 s | 489 s | 109 s | 102 of 120 | 20.5 s | 460 s |

The gap rings are still best in most cities, but the six-way with lights has by far the safest tail. The tail is
one kind of city, the **monocentric** one, where every commute heads for the same place. Mean commute by number
of job centres:

| centres | six-way, lights | woodpile | crown | gap |
|---|---|---|---|---|
| 1 (33 cities) | 193 s | 235 s | 389 s | 245 s |
| 2 (27) | 134 s | 144 s | 132 s | 106 s |
| 3 (35) | 123 s | 134 s | 114 s | 95 s |
| 4 (25) | 115 s | 114 s | 99 s | 87 s |

Lights degrade gradually: a light's capacity is fixed by its green share. A roundabout entry's capacity falls
exponentially with the flow circulating past it, so when everyone converges on one centre the rings near it
shut their entries and the city locks up round them. The crown, which puts all six streets on one ring, locks up
worst. Spread the jobs over two or more centres and roundabouts win at every load. **The junction design and the
land-use plan are one decision**: roundabouts suit a polycentric city, and lights are the safer bet if one centre
may dominate.

Caveat: past capacity, MSA converges slowly. In 80 iterations most stressed runs end within 1–5% of equilibrium,
but 10 crown runs and 6 gap runs end above 5%, all in the concentrated cities. So the size of the roundabouts'
worst tail is uncertain. That it happens is not: on the 21 cities where every design converged below 1%, the
ranking is gap 81 s, woodpile 89, crown 90, six-way 108.
