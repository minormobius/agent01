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
- **Lane changes:** MOBIL (Kesting, Treiber & Helbing 2007): the safety test (b_safe = 4), and the incentive
  ã_c − a_c + p(ã_n − a_n + ã_o − a_o) > Δa_th with p = 0.25, Δa_th = 0.1 m/s², symmetric, between lanes that serve
  the route equally well (within `OK_SLACK` of the best lane's score). A lane the route needs is still a mandatory
  change. (Until 2026-12 only the safety test was modelled, and through traffic piled into one lane: on the cube at
  the peak and twice it, the busier lane of a two-lane street-direction held 81–85% of its cars, where splitting them
  at random would give 69–73%. With the incentive: 63–65% with the free plan off, 76–77% with it on, where it keeps
  through traffic to its lanes by design.)
- **Signals:** fixed time, one phase per axis (two in 2D, three in 3D); **Webster timing** sets the cycle to
  C0 = (1.5L + 5)/(1 − Y) and splits the green by flow ratio. Cars enter on amber if they reach the line on green.
- **No lights:** each car books the junction voxels its path crosses, for the times it will be in them
  (Dresner & Stone's reservation intersection). A refused booking waits and asks again.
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
- `js/landtrips.js` (no DOM): `useLand`, trips for the micro simulation drawn from a sampled city (see *Trips from land*).
- `tools/microland.mjs`: the micro simulation on land-use trips, designs × one or four centres × three loads.
- `js/patterns.js` (no DOM): cities that are not cubes. Skeletons (`kelvinSkeleton`, `diamondSkeleton`,
  `voronoiSkeleton`/`voronoiCity` with `lloyd`, `cubeSkeleton`) and `patternNetwork` (with `bridges`), which lays a street tube on each edge for net.js.
- `tools/patterns.mjs`: the patterns against the grid on the same road budget and land, micro and fast model.
- `LAYERS.md`: the plan for layers along up (highways built, subways planned).
- `js/layers.js`: `addHighways` (lines that never meet, merge-only ramps along up, routes by time) and `curveFrames`.
- `tools/capacity.mjs`: capacity by bisection over seeds, against conflict spacing and detour, with bridges (see *What sets capacity*).
- `tools/layers.mjs`: the grounds with and without highways in the micro simulation (`BUDGET=1`: the highway out of the ground's road).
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

## Patterns on the page

In the 3D city, **pattern** switches the cubes for Kelvin's foam, the diamond lattice or a Voronoi city (with a
**Lloyd** slider: 0 is random, more steps even the cells). Each is built by `patternCity`, scaled to the road of the
cube grid of the chosen size, and run on net.js: signals or no lights, the same trips, cars and cards. The streets
are drawn as the four edges of each tube in beads (the renderer draws only boxes square to the axes), and each
street's end shows a short bar, green while its phase runs. Patterns stop at 5 a side, since they have two to three
times the grid's junctions. The blocks themselves are not drawn yet.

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

- An IDM ring road carries its equilibrium flow to 0.00%. A lane's equilibrium flow peaks at 1,743 cars an hour, at a gap of 14.4 m and 33 km/h.
- At low flow the wait at a signal is Webster's uniform delay to 3% (four seeds pooled). A third phase costs ×2.18
  against his ×2.27.
  The 3D city's lights wait longer simply because they have three phases.
- With no lights, cars stand **0.9%** of the time in the 2D city and **0.7%** in the 3D one (three seeds pooled),
  since lanes on different axes can miss each other. On 8-lane tubes, keeping through traffic to the free plan cuts
  it from 12.6% to 5.2%. Earlier versions quoted 2.5% against 1.0%, with single seeds swinging between 1% and 28%.
  Most of that was a parking bug, fixed 2026-12-10: a car sent to the first space on a street could never pull in,
  and drove round forever (see *Trips from land*).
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
  needs them (Dresner & Stone's reservations, with zones of any shape). Two movements conflict where they share a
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
already booked onto that arc. Crossings on a roundabout city accelerate (`net.accelerate`): the crossing is
*planned* (`crossPlan`): the car's own run from where it stands, by IDM behind the car ahead of it on the way out
(held at its present speed), until its tail is out; a car that could not clear in `PLAN_T` s is not let in (don't block
the box). Its zones are booked by that plan, and it then drives by IDM, behind the car ahead on its lane, the car ahead
bound for its lane out and the car ahead from its lane in, and short of any zone that a car booked there earlier has
not yet left (`orderAhead`: every wait runs back in booked time, so none goes round in a circle; a late car keeps its
zones, an early one waits its turn). A car whose plan cannot clear is *held*. At a give-way, a lane whose front car
stands held at its line counts as waiting, not coming (it was counted as about to arrive, so every entry behind it
stayed shut and ring cities locked from their exits back); the space is still kept by the zones. And when the cars on
the lane out are waiting, link by link, on the car itself (`waitCycle`: a small roundabout with a car standing at every
line), the queue ahead is planned pulling away, as drivers on a full ring move together. Checked on a ring of 48 junctions with no lights against IDM's equilibrium flow
(within 2% from k = 0.04 to 0.12 veh/m) and in a busy cube city (no two cars in a junction within 2.4 m).
History: first a free pull-away was booked and the room to leave projected separately; in a queue the car was set
down 0.5 m from the one ahead (`PREREG-MFD.md` in the paper); once the exit was clamped at s0, ring cities on the
patterns locked within minutes in the two ways above, fixed by the held rule and `waitCycle`. Roundabouts also fix the one-way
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
Part of that was a parking bug, since fixed (see *Trips from land*).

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

## Trips from land: the micro simulation disagrees

The fast model has no queues that take up room. A static assignment lets a link carry flow up to its capacity and
charges a delay for it; it never lets a queue fill a road and block the junction behind. So its roundabout
results needed checking in the micro simulation, on the same kind of city.

`js/landtrips.js` (`useLand(C, land)`) gives the micro simulation trips from land. Cars are parked on streets in
proportion to homes. Each trip starts from a street drawn by homes and goes to a space on a street drawn by the
same gravity model (jobs × e^(−t/120 s), free-flow times), so the micro simulation and the fast model see the same
demand. The page and the selftest still use random trips.

**A parking bug, fixed 2026-12-10.** A parking space within 4 m of the end of its street that cars enter from
could never be pulled into: the car was past it before it could slow down. The car then drove round the block to
try again, forever. Both engines now skip such spaces when choosing one, and a car that finds its space already
behind it picks another space rather than circling. With random trips this had been inflating trip lengths, the
rings' most. It also changed the two-fronts result to the 0.9% against 0.7% above.

`node tools/microland.mjs 4 12 4` (4 dice a side, 12 simulated minutes, 24 runs in forked workers). The realistic peak is 11,520 trips
an hour. *Steady* means completed trips are within 10% of demand and the number of cars on the road holds over the
last four minutes (to within 2% of them plus a tenth of a minute's demand); *locking* means it keeps climbing.

| design | centres | ×0.5 | ×1 | ×1.5 |
|---|---|---|---|---|
| six-way, lights | 1 | steady (191 s) | steady (220 s) | locking: 14,085 of 17,280 done |
| six-way, lights | 4 | steady (183 s) | steady (205 s) | steady (236 s) |
| woodpile, lights | 1 | steady (176 s) | steady (207 s) | locking: 12,375 of 17,280 |
| woodpile, lights | 4 | steady (164 s) | steady (201 s) | locking: 13,800 |
| crown | 1 | locking: 5,055 of 5,760 | locking: 5,970 | locking: 3,825 |
| crown | 4 | locking: 5,190 | locking: 7,395 | locking: 5,370 |
| gap rings | 1 | locking: 5,325 | locking: 6,600 | locking: 5,895 |
| gap rings | 4 | steady (136 s) | locking: 9,420 | locking: 8,160 |

(Trip times are means over the last four minutes; a locking city's completed trips are per hour.)

This reverses the fast model. At the realistic peak, where the fast model ranked the gap rings first in all 120
cities, **both roundabout designs lock up in the micro simulation, and both designs with lights keep up.** The
crown locks even at half the peak. The gap rings hold only at half the peak in a polycentric city, and there they
are the fastest of all (136 s), as the fast model said. The six-way with lights is the most robust: it keeps up to
1.5× the peak in a polycentric city, the only design that does.

The cause is **storage**. Roads between rings are about 20 m long (the rings take the rest of a 72 m pitch), which
is room for three cars a lane, against 60 m blocks on the grid. A queue at one ring entry fills its road within
seconds and reaches back onto the ring behind it, whose cars then can't leave, and the jam spreads ring to ring.
In the lock-up of a monocentric gap city, 222 cars were stopped at ring entries and 186 on the rings themselves,
next to an entry. Lights have the same blocks but long roads to queue on, and a red light stores its queue
off the junction.

So the fast model's verdict on roundabouts is wrong, for this geometry, in the direction that matters. The
lesson is general: a static assignment is only to be trusted where queues are short against the roads that hold
them. Next: a fast model that knows storage (a queue limit per link, spillback blocking the upstream junction),
and ring cities with smaller rings or longer blocks, to find the geometry at which roundabouts recover.

### Longer blocks: the roundabouts recover

`tools/microland.mjs` takes the block size and the tube size. 3 dice a side, the same demand in both (4,860 trips an
hour at ×1, `PER_BLOCK=1`: the same trips a block), so only the length of road between junctions changes, from
about 20 m between rings to about 80 m. One centre unless marked:

| design | 60 m blocks, ×1 | 60 m, ×1.5 | 120 m blocks, ×1 | 120 m, ×1.5 |
|---|---|---|---|---|
| six-way, lights | steady, 172 s | steady, 189 s | steady, 202 s | steady, 216 s |
| woodpile, lights | steady, 166 s | steady, 187 s | steady, 193 s | steady, 221 s |
| crown | locking: 3,570 of 4,860 | locking: 1,890 of 7,290 | steady, 127 s | steady, 162 s |
| gap rings | locking: 4,215 | locking: 3,900 | steady, 133 s | steady, 137 s |
| gap rings, 4 centres | steady, 159 s | locking: 3,780 | steady, 123 s | steady, 138 s |

Same demand, same junctions, longer roads: the gap rings go from locking to the fastest design, a third quicker
than lights, which only pay the longer drive. That settles the cause as storage, and says where the fast model can
be trusted: on these rings, at 120 m blocks and not at 60 m.

At the same density of people instead (8× the trips a block, 38,880 an hour), every design locks, lights too, even
at half the peak: a bigger block on the same streets is too many people for the road.

**Bigger roads (n = 6, 16 lanes a street against 4) are not yet a result.** Every design was slower at low load
and locked from ×1 or ×2. That is the simulation, not the roads: at a light load the six-way's cars drive 360 m and
pass 12.6 junctions a trip on n = 6, against 263 m and 5.4 on n = 4, on almost the same grid. They miss their turns
and go round. Lane changing across a wide tube before a turn needs work first.

## Other patterns: foam, diamond, Voronoi

`js/patterns.js` builds cities that are not cubes. Each is a skeleton of junction centres and straight streets, and
`patternNetwork` lays a street tube on every edge, set back from each junction so the tubes meeting there do not
overlap. Junctions are crossed on net.js's curve movements. Junctions of three or more streets get two-phase lights,
the most nearly opposite streets sharing a phase.

- **Kelvin's foam.** The blocks are the truncated octahedra of the body-centred cubic lattice, and the streets are
  their edges, where three blocks meet. Every junction is four-way. The flat-faced foam meets at 90° and 120°; only
  a curved, relaxed foam reaches Plateau's 109.47°.
- **Diamond.** The diamond lattice's bonds. Four-way and exactly tetrahedral, but the space between the streets is
  one connected sponge rather than separate blocks.
- **Voronoi.** Random block centres and their cells, optionally relaxed by Lloyd's method toward even cells.
  Random Voronoi has many very short edges. Junctions closer than a tube's width plus a car are merged, so some
  junctions have many streets (the random city's busiest has 17, the relaxed one's 10). Where a street meets
  another at so sharp an angle that it cannot stand back far enough, it grazes its neighbour inside the junction
  (115 of 532 streets in the relaxed city).

Checked (selftest 13): Kelvin's junctions are four-way, every street a√2/4, every angle 90° or 120°; diamond's
four-way at the tetrahedral angle; every Voronoi junction equidistant from its four cells and nearer them than any
fifth; Lloyd's method evens the cells (volume spread 50% → 17%); every network connected, with room for a car on
every street, and running without overlaps.

### The same road, spent four ways (`node tools/patterns.mjs 4 12 4`)

A 300 m cube of city (the grid of 4 a side), the same land, the same demand. Each pattern is scaled until its
streets add up to the grid's 21.6 km, so this compares ways of spending one road budget. The woodpile is the grid
with a third of its roads axed (14.4 km).

| pattern | junctions (lit) | street between junctions, median | streets a junction |
|---|---|---|---|
| grid, six-way | 125 (125) | 60 m | 4.8 |
| grid, woodpile | 125 (125) | 60 m | 3.2 |
| Kelvin foam | 324 (270) | 20 m | 3.4 |
| diamond | 384 (276) | 23 m | 3.4 |
| Voronoi, random | 207 (188) | 16 m | 4.4 |
| Voronoi, relaxed | 230 (215) | 14 m | 4.6 |

Micro simulation, trips from land (the realistic peak is ×1, 11,520 trips an hour), with the fast model's mean
commute in brackets. The two models' absolute times differ (the micro simulation includes leaving, parking and the
detours to arrive facing a space), so read the fast model's column for its ranking.

| pattern | centres | ×0.5 | ×1 | ×1.5 |
|---|---|---|---|---|
| grid, six-way | 1 | steady, 191 s (81 s) | steady, 220 s (82 s) | locking (83 s) |
| grid, six-way | 4 | steady, 183 s (78 s) | steady, 205 s (78 s) | steady, 236 s (79 s) |
| grid, woodpile | 1 | steady, 176 s (56 s) | steady, 207 s (57 s) | locking (59 s) |
| grid, woodpile | 4 | steady, 164 s (54 s) | steady, 201 s (55 s) | locking (56 s) |
| Kelvin foam | 1 | steady, 225 s (68 s) | locking: 7,080 of 11,520 (69 s) | locking (70 s) |
| Kelvin foam | 4 | locking: 5,085 of 5,760 (66 s) | locking: 9,660 (67 s) | locking (67 s) |
| diamond | 1 | steady, 195 s (63 s) | steady, 231 s (64 s) | locking (65 s) |
| diamond | 4 | steady, 208 s (61 s) | steady, 230 s (62 s) | locking (63 s) |
| Voronoi, random | 1 | steady, 177 s (43 s) | locking: 6,465 (43 s) | locking (44 s) |
| Voronoi, random | 4 | steady, 173 s (42 s) | locking: 6,015 (43 s) | locking (44 s) |
| Voronoi, relaxed | 1 | steady, 178 s (43 s) | locking: 5,550 (44 s) | locking (44 s) |
| Voronoi, relaxed | 4 | steady, 166 s (42 s) | locking: 7,920 (43 s) | locking (43 s) |

- **The fast model ranks the Voronoi cities first by a wide margin**, then the woodpile, diamond, Kelvin and the
  six-way. Junctions everywhere means short routes.
- **The micro simulation reverses that again.** Both Voronoi cities and Kelvin's foam lock at the realistic peak;
  the grids and diamond keep up. The same cause as the rings: streets of 14–20 m store two or three cars a lane, and
  queues spill back into the junction behind. Diamond's 23 m streets are just enough at this load.
- **So for a fixed road budget, the four-way 3D patterns pay in storage.** A four-way junction has fewer streets
  than a six-way one, so spending the same road means more junctions and shorter streets between them. At the
  grid's spacing instead (72 m between junction centres, `MATCH=street`), Kelvin and diamond put only 3–5 km of road
  into the same cube, a seventh to a quarter of the grid's, and lock at half the peak.
- **Within this city, the grid wins: six-way for robustness, woodpile for speed.** Diamond is the best of the
  others and close to the grid at the peak.

This leaves the obvious next steps: a fast model that knows storage (the third time it has misranked a design for
want of it), these patterns in a larger city where streets can be long and the road budget still met, and
roundabouts or unlit junctions on the four-way patterns (a light at every 20 m is the worst of both).

### Roundabouts in every pattern

`patternNetwork(sk, { junction: 'rings' })` puts a roundabout at every junction of three or more streets.

- **The ring.** `ringPlan` orders the streets' mouths by the shortest tour round the junction on the sphere of
  directions. The ring is a smooth closed curve on a sphere of radius R about the junction, through every mouth. On
  each arc it follows the great circle, bent so that its tangent at each mouth is the mean of the two arcs meeting
  there. R is as small as leaves 6 m of ring between neighbouring mouths, at least 8 m and at most 40 m.
- **Fitting them in.** Where a street is too short for a car between the rings at its two ends, its two junctions
  merge into one bigger ring, a gyratory, up to 16 streets. Rings are then dropped, largest first, wherever a street
  still has no room.
  - Kelvin and diamond get a ring at every junction.
  - Voronoi needs the merges. Without them, 24 of about 140 junctions got a ring. With them, 58 of 73 in the random
    city and 71 of 77 in the relaxed one; the rest keep lights.
- **Fair comparison.** Each ring city stands on the same street plan as its lit twin, so the road budget is identical
  and only the junctions differ.
- **The fast model** reads each node for itself: yields at mouths, lights where no ring fit.

Checked (selftest 14):
- each mouth is R out along its street;
- the whole ring lies on the sphere and closes, with no kink at a mouth;
- every ring city reaches everywhere, gives way at every mouth, and runs busy without overlaps.

Same city, land and demand as above (`node tools/patterns.mjs 4 12 4`):

| pattern | junctions (lit, rings) | street, median | ×0.5 | ×1 | ×1.5 |
|---|---|---|---|---|---|
| Kelvin, rings, 1 centre | 324 (0, 270) | 16 m | steady, 110 s | locking: 6,000 | locking |
| Kelvin, rings, 4 centres | | | steady, 108 s | locking: 7,380 | locking |
| diamond, rings, 1 centre | 384 (0, 276) | 13 m | steady, 104 s | locking: 5,955 | locking |
| diamond, rings, 4 centres | | | locking: 5,175 of 5,760 | locking: 9,345 | locking |
| Voronoi random, rings, 1 centre | 90 (15, 58) | 32 m | steady, 121 s | locking: 7,305 | locking |
| Voronoi random, rings, 4 centres | | | steady, 116 s | locking: 7,500 | locking |
| Voronoi relaxed, rings, 1 centre | 89 (6, 71) | 26 m | steady, 110 s | locking: 7,185 | locking |
| Voronoi relaxed, rings, 4 centres | | | steady, 107 s | locking: 9,345 | locking |

- **Light traffic: rings roughly halve the trip.** At half the peak, every ring city does it in 104–121 s, where the
  same streets with lights take 166–225 s and the grid 164–191 s.
- **At the realistic peak, every ring city locks, including diamond, which held it with lights.** The cause is
  storage again. A ring's mouths stand R out from the junction, so the streets between them get shorter: Kelvin's
  median 20 → 16 m, diamond's 23 → 13 m.
- **Voronoi's gyratories lengthen the streets** (14–16 → 26–32 m) by swallowing the short ones, and get the most
  trips done of the ring cities at the peak. That is still not enough to hold it.
- **A retraction.** A first run had the random Voronoi city with rings holding the peak at 134 s, the best of all.
  That run re-matched the road after the merges, which built a finer city, and did not count the gyratories' ring
  arcs as road. The city had more road than its budget, so the result is withdrawn.
- **Noise.** One lit row moved between runs of the same code: relaxed Voronoi, one centre, ×0.5 went from steady,
  178 s to locking, 5,010 done. Rows near the steady test's edge can flip.

So for a fixed road budget, roundabouts make the 3D patterns quick when quiet and fragile when busy. The two fixes
are the ones already named: a city large enough for long streets, and the fast model with storage. The third is a
layer that takes the long trips off these streets ([`LAYERS.md`](LAYERS.md)).

## A highway layer one slice up

`js/layers.js` adds a highway to any net.js city, one slice up from the ground (up is the direction off the 4D
world's 3D ground; the plan is [`LAYERS.md`](LAYERS.md)).

- **Lines that never meet.** Straight tubes along the three axes at 25 m/s, each family on a square lattice of a
  given spacing. Families are offset by half a spacing in the coordinate they share, so no two lines meet: in a 3D
  layer, straight lines pass each other. The highway has no junctions.
- **Ramps.** Along each line, every 100 m, a ramp goes down to the nearest street, which is split there by a T.
- **The ramp is where 4D shows.** Up is square to the street's whole cross-section, so a ramp coming in along it reaches
  any lane without crossing another. A move at a ramp junction books only the lane it leaves and the lane it joins,
  so cars meet only where two merge into one lane. Built first as an ordinary T, where ramp cars crossed lanes and
  waited for gaps both ways, the ramps were where the queues stood: 194 cars stopped at them against 108 everywhere
  else.
- **Routes by time.** With a highway, routes cost time at the limit (`timeCost`), or no one would take the faster
  road.

Checked (selftest 15):
- adding no line changes nothing, to the digit;
- no two lines meet;
- at a ramp's foot, moves conflict exactly where they join one lane;
- the city reaches everywhere and runs busy without overlaps;
- a trip from one end of a line to the other goes up it.

### Does it free the streets? (`LOADS=1,1.5 node tools/layers.mjs 4 12 4`)

The same 300 m city, land and demand as above. The highway comes on top of the ground's 21.6 km:
- every 150 m, 2.4 km with about 35 ramps (0.8–1.4 km of ramp);
- every 100 m, 5.4 km with about 80 ramps (1.6–2.5 km).

At the realistic peak (×1):

| ground | no highway | every 150 m | every 100 m |
|---|---|---|---|
| grid, six-way, 1 centre | steady, 220 s | locking: 8,775 | steady, 205 s |
| grid, six-way, 4 centres | steady, 205 s | steady, 220 s | steady, 203 s |
| diamond, lights, 1 centre | steady, 231 s | steady, 222 s | steady, 212 s |
| diamond, lights, 4 centres | steady, 230 s | steady, 216 s | steady, 215 s |
| Kelvin, rings, 1 centre | locking: 6,000 | locking: 6,945 | locking: 10,035 |
| Kelvin, rings, 4 centres | locking: 7,380 | **steady, 129 s** | locking: 10,245 |
| diamond, rings, 1 centre | locking: 5,955 | locking: 9,420 | locking: 9,945 |
| diamond, rings, 4 centres | locking: 9,345 | **steady, 121 s** | **steady, 114 s** |
| Voronoi random, rings, 1 centre | locking: 7,305 | locking: 8,130 | locking: 8,310 |
| Voronoi random, rings, 4 centres | locking: 7,500 | locking: 7,485 | locking: 7,170 |

At ×1.5 everything locks but diamond with lights, four centres and the 100 m highway (steady, 232 s). Even
locking, the ring lattices with a highway get two to two and a half times as many trips done (Kelvin four centres:
4,425 → 11,655 an hour; diamond: 6,015 → 14,925), Voronoi a fifth to two fifths more, and the lit cities about the
same.

- **The highway lifts the locked lattices most.** Diamond with rings goes from about 6,000–9,000 trips an hour done
  to 9,400–10,000, and with four centres holds the peak at 114–121 s: the fastest steady trips in any table here,
  against the grid's 205–220 s. Kelvin with rings holds it once (150 m, four centres, 129 s) and nears it at 100 m.
- **Voronoi gains almost nothing.** Its gyratories are where it locks, and the highway does not take traffic out of
  them.
- **The ramps are not the bottleneck.** Built to merge only, they hold a tenth to a third of the stopped cars; the
  rest wait at the ground's junctions.
- **The grid with lights barely moves,** and one run got worse: splitting its 60 m streets at ramp feet cost it what
  the highway gave. Rows near the steady test's edge also flip between runs, so read single cells with care.
- **Not fair by itself.** These cities have 15–37% more road than the ones without a highway. The fair test is below.

### On one road budget (`BUDGET=1 SPACINGS=150,100 LOADS=1 node tools/layers.mjs 4 12 4`)

The highway and its ramps come out of the ground's road, so each city has the grid's 21.6 km in all. With the 150 m
highway (3.2–3.4 km of it), the ground gets 17–19 km; with the 100 m one (6.9–7.3 km), 13–15 km. At the realistic
peak:

| ground | no highway, 1 / 4 centres | every 150 m, 1 / 4 | every 100 m, 1 / 4 |
|---|---|---|---|
| diamond, lights | steady 231 s / steady 230 s | locking: 8,925 / steady 199 s | locking: 9,615 / steady 198 s |
| Kelvin, rings | locking: 6,000 / 7,380 | locking: 9,810 / **steady 119 s** | locking: 8,940 / 10,200 |
| diamond, rings | locking: 5,955 / 9,345 | **steady 125 s / steady 114 s** | locking: 9,555 / **steady 121 s** |
| Voronoi random, rings | locking: 7,305 / 7,500 | locking: 7,605 / 9,255 | locking: 8,535 / 6,930 |

- **On the same road, a sparse highway lets diamond with rings hold the realistic peak** with one centre or four, at
  114–125 s: just over half the grid's 205–220 s. Kelvin with rings holds it with four centres (119 s).
- **Part of the gain is storage again.** Less ground road means the pattern is laid out larger: fewer junctions, and
  longer streets between them. So the highway works twice: it takes the long trips up, and the ground it leaves
  stores more per street.
- **The denser highway is not better.** At 100 m it takes a third of the budget, and the ground's streets are split by
  twice as many ramp feet.
- **Voronoi still locks**, at its gyratories.
- **Lights: a trade.** Diamond with lights gets faster with four centres (230 → 199 s) but loses the peak with one.

So the plan's question has its first answer: in this city, a highway layer with ramps that only merge is worth its road
for the ring lattices. Untested here: a larger city, where trips are longer and the highway should matter more, and
the fast model, which does not yet know ramps or storage.

## What sets capacity: bridges (`EVEN=1 node tools/capacity.mjs 4 10 4 3`, ~2 h on 4 cores)

The question: does a city lock because it has too many conflicts per length of street? The storage behind each
conflict point would be the unit. The cheap test is to keep the skeleton and the road and **bridge** some junctions.
At a bridged junction the streets pass through in pairs, most nearly opposite first, and meet nothing. With an odd
count, the last three keep a junction. Geometry is unchanged; only who meets whom changes
(`patternNetwork(…, { bridges: { fraction, seed, mode } })`). Only junctions of four or more streets can be bridged.
Bridging all of them disconnects every lattice.

**Capacity** is the highest demand a city sustains (trips from land, one centre, lights), found by bisecting the load
between ×0.25 and ×2.5 of the realistic peak (11,520 trips an hour), in 10-minute tests, for three land seeds and
bridge draws. ×0.26 is the floor: it means *at or below* ×0.25. *m per conflict* is a driven route's length over the
junctions it crosses, plus one, from 200 sampled routes.

| design | bridges | capacity (seeds) | m per conflict | conflicts a trip | detour |
|---|---|---|---|---|---|
| cube | none | **×2.09** ± 0.15 | 72 m | 4.1 | 1.51 |
| cube | 25% random | ×1.72 ± 0.07 | 79 m | 3.5 | 1.60 |
| cube | 50% random | ×1.18 ± 0.14 | 90 m | 3.5 | 1.80 |
| cube | 50% even | ×1.26 ± 0.00 | 93 m | 3.5 | 1.79 |
| diamond | none | **×0.86** ± 0.09 | 37 m | 6.8 | 1.47 |
| diamond | 25% random | ×0.46 ± 0.11 | 43 m | 6.4 | 1.65 |
| diamond | 50% random / even | ≤ ×0.26 / ≤ ×0.27 | 54 / 57 m | 6.1 / 5.9 | 2.09 / 2.07 |
| Kelvin | none | **×0.60** ± 0.13 | 38 m | 7.3 | 1.48 |
| Kelvin | 25% random | ×0.35 ± 0.10 | 43 m | 6.6 | 1.59 |
| Kelvin | 50% random / even | ≤ ×0.26 / ≤ ×0.26 | 52 / 53 m | 6.5 / 6.2 | 1.93 / 1.87 |

- **Across designs, spacing goes with capacity.** The cube (a junction every 72 m of route) carries ×2.1. Diamond
  and Kelvin (every 37–38 m) carry ×0.6–0.9. That fits the storage idea.
- **Bridges do not buy it. Every bridge cost capacity**, in all three designs, at both fractions and in both
  arrangements, by more than the spread over seeds. The spacing rose as meant (72 → 90 m on the cube), but:
  - **Routes got longer.** The detour rose from 1.5 to 1.8–2.1.
  - **Conflicts a trip hardly fell** (4.1 → 3.5, 7.3 → 6.5). A longer route crosses more junctions, which eats most of
    the bridge's saving.
  - **The turning concentrated.** A bridged junction can't turn, so every turn moves to the junctions left, and those
    load up faster than the extra distance alone explains. At 50% on the cube, the mean route is 12% longer (the detour over the straight line rises from 1.51 to 1.80), but capacity is 44% lower.
- **Arrangement did not matter** where it could be seen. On the cube, 50% even is ×1.26 and 50% random ×1.18 ± 0.14.
  Diamond and Kelvin are at the floor either way.
- **The pooled statistics mislead.** Over all 36 runs, corr(log capacity, log m per conflict) = 0.55, and 0.92 with
  detour held fixed. That is the across-design effect. Within each design the sign is reversed (more spacing, less
  capacity), because spacing bought by bridges comes with detour. Read the table, not the coefficient.

So the unit is not *conflicts per volume*. A junction is also where routes turn. Removing one removes a conflict
and a choice at once, and the choices cost more. What the cube has over the lattices is spacing **with** a full set of
turns at every junction. The lever left to test is the other way to add spacing on one budget: fewer, longer streets
(a coarser lattice of the same road), where no junction gives up its turns.

## Retrofit by need (`node tools/retrofit.mjs 4 10 4 4`, ~4 h on 4 cores)

A grown city can't re-plan its streets; it fixes the junctions that fail. Each round runs the city at 1.15 × its
current capacity and counts the cars standing queued into each junction. It retrofits the worst ones, as many as
bring the total to 2, then 8, then 24, skipping any that would cut the city apart. The retrofit is a **bridge**, or
a **ring** in place of the lights. Then capacity is measured again, by bisection in a ±80% window around the last
value. The control does the same counts at junctions drawn at random. Four seeds each, run twice: `ACCEL=1` (every
junction crosses by the pull-away rule, `accelerate`) and `ACCEL=0` (the steady crossing, where any ring switches
`accelerate` on for the whole network). Medians, worst / random (paper 1, table 8; runs in
`papers/p1/data/runs/retrofit-a1.json` and `retrofit-a0.json`):

| design | retrofit | crossing | none | 2 | 8 | 24 |
|---|---|---|---|---|---|---|
| cube | bridge | pull away | ×2.33 | ×2.60 / ×2.60 | ×2.51 / ×2.60 | ×2.16 / ×2.33 |
| cube | ring | pull away | ×2.33 | ×2.09 / ×2.01 | ×2.24 / ×2.33 | ×2.16 / ×1.94 |
| diamond | bridge | pull away | ×0.91 | ×0.85 / ×0.91 | ×0.79 / ×0.68 | ×0.76 / ×0.57 |
| diamond | ring | pull away | ×0.91 | ×0.66 / ×0.63 | ×0.71 / ×0.76 | ×0.83 / ×0.82 |
| cube | bridge | steady | ×2.41 | ×2.50 / ×2.50 | ×2.25 / ×2.33 | ×1.87 / ×2.08 |
| cube | ring | steady | ×2.41 | ×1.73 / ×2.09 | ×2.01 / ×2.33 | ×2.25 / ×1.94 |
| diamond | bridge | steady | ×0.71 | ×0.83 / ×0.76 | ×0.86 / ×0.80 | ×0.55 / ×0.85 |
| diamond | ring | steady | ×0.71 | ×0.66 / ×0.57 | ×0.64 / ×0.77 | ×0.79 / ×0.95 |

- **Bridging the worst junctions is no better than bridging at random.** On the cube it never wins, under either
  rule. On the diamond it wins at some counts and loses at others, at different counts under the two rules. The
  junction with the longest queue is where the most traffic turns, and a bridge takes those turns away. The first
  two bridges raise the cube a little whichever way they're picked; more take it back down.
- **Rings don't help.** With the pull-away rule everywhere, no ring retrofit lifts either design's median above none,
  and worst against random has no consistent sign. The first two rings at the cube's worst junctions lower it under
  both rules: a ring stands each street back by its radius, eating queue room right where the queue is.
- **Under the steady crossing the rings' gain on the diamond is not theirs.** It is the rule they switch on: with
  `accelerate` alone and no ring the diamond goes from ×0.71 to ×0.91. The rule does nothing for the cube.

**A limit of the measurement.** The capacity test is a threshold, and a city that degrades slowly rather than locking
sits on it: a load changed in the fourth figure can flip the verdict (`RF_DEBUG=1` prints each test), so bisection
on a pass/fail test is noisy and the seeds spread widely (the diamond's unretrofitted seeds run ×0.57–×0.95). The
cure is to measure the throughput curve: delivered against offered load, over a sweep, its peak and where it bends.
That is the macroscopic fundamental diagram itself, not a single threshold.

So, on path dependence: in these cities a grown city can't retrofit its way to the planned one's capacity by fixing
its worst junctions. Bridges and rings both work against the turning and storage that a failing junction needs most.
The one change that raised the diamond touches *every* junction at once, how cars pull away from the line, which is
operations, not construction, and it did nothing for the cube.

## Grown, not drawn: Physarum against the cube (`tools/physarum.mjs`, `DESIGNS='cube|physarum@…' tools/capacity.mjs`)

Can a street plan grown by Tero's slime-mould rule (`js/physarum.js`) beat the cube grid on the same road? Candidates
are a cubic lattice (spacing 36, 48 or 72 m; `d` adds face diagonals, two crossing ones never both kept) in the cube a
K = 4 grid fills. Every node is a source weighted by its land's homes, 64 sinks are drawn by jobs (each seed's own
land, `sampleLand`), and each tube's conductance relaxes toward the mean of |Q|^μ. The strongest tubes are kept until
the plan's road, counted exactly as `patternNetwork`'s `skRoad`, reaches the cube's 21.6 km. `patternNetwork` lays it
as any pattern; Physarum plans are never bridged.

**The registered run** is paper 1's §8.3 and table 9 (`node ana/papers/p1/rerun.mjs physarum`: the capacity table's
search, ×0.1 to ×2.5 in 5 steps, 10-minute tests, ACCEL=1, 8 land seeds, μ = 1; 58 min on 4 cores):

| design | capacity, median (range over 8 seeds) | m per conflict | conflicts a trip | detour |
|---|---|---|---|---|
| cube (paper's `capacity-hi`) | ×2.65 (2.11–3.33) | 72 | 3.9 | 1.49 |
| **grown, 48 m lattice** | **×1.76 (1.18–1.94)** | 51 | 5.1 | 1.52 |
| flat 8 × 8 (its own, shorter road) | ×1.18 (0.96–1.18) | 72 | 5.0 | 1.28 |
| grown, 72 m lattice + diagonals | ×1.12 (0.71–1.76) | 84 | 2.8 | 1.33 |
| grown, 36 m lattice | ×1.06 (0.71–1.44) | 41 | 6.2 | 1.52 |
| diamond | ×0.83 | 37 | 6.7 | 1.48 |
| Kelvin | ×0.61 | 38 | 7.1 | 1.48 |

The 48 m plan is the second-best design we have: below the cube, above everything else. Among the plain lattices
spacing orders them (36 m < 48 m < the cube's 72 m), as storage per conflict says. The diagonal plan breaks that story:
more metres per conflict, fewer conflicts a trip and shorter routes than the cube, and well under half its capacity.
Untested suspects: junctions of up to 12–15 streets on two-phase lights (each phase mixing many movements, every 45°
street end set back the full 18 m), and Physarum's own aim, which piles flow onto a few trunks where capacity wants it
spread. Physarum minimises transport cost; capacity rewards even storage with every turn available everywhere. So:
organising a city better than blocks will be hard.

**The process.** A two-seed probe first (6 bisection steps from ×0.25 to ×8, also μ = 0.8 and 1.5 on the 36 m lattice
and μ = 0.8 on the diagonals: μ hardly mattered on 36 m, and μ = 1.5 grows a tree whose surviving loops come from weak
edges deep in the ranking), then the registered eight-seed run above. The probe had the 48 m plan at ×1.62 on both
seeds and the diagonals at ×1.27; the eight seeds moved neither verdict. Structure, seeds 1 and 2
(`node tools/physarum.mjs 4 2`): the cube 125 junctions, 4.8 streets each; 48 m, 182–190 junctions; 36 m, about 240;
72 m with diagonals, 75–95, of 3 to 15 streets.

**The grid was a candidate.** On the 72 m lattice the cube's 300 streets are exactly the axis edges, 21,600 m, the whole
road; on the 36 m lattice each is two edges (paper 1's ledger checks both, `ph.gridin`). So the grown plans did not lose
because subtracting from a lattice can only do worse: keeping every axis edge and no diagonal was on the table at the
budget, and the rule chose otherwise. The loss is the objective's, not the candidate set's. The live version of the
growth is GROW (`../grow/`).

### Next: every network at once (paper 2)

The question moves from "does a grown plan beat the grid" to "does any plan, and how would we search for one". The plan,
in order:

0. **Make the lights a fixed function of the streets** (astra's A11 audit). Today the two-phase partition breaks ties
   by enumeration order and every light starts its first group together, so the same streets ranked differently get
   different lights; on the grid, reversing phase order at 37 junctions flipped a pass. Before comparing objectives:
   order each junction's arms by geometry, break equal partitions by a fixed rule, define the starting phase by a
   common rule, and test that shuffling edge and vertex order leaves streets, groups and green times unchanged. Report
   deliveries beside each verdict (the slope test can pass a city finishing under 90% of its starts), and replay
   several common demand histories per comparison.
1. **The control.** On the 72 m + diagonals lattice, which holds the grid exactly, run objectives that spread load
   instead of gathering it, and ask whether any finds its way back to the grid (or past it). Candidates: a cap on
   streets a junction (≤ 6, ≤ 4); a congestion cost in the update, D ← D + dt(g(|Q|) − D) with g saturating,
   |Q|^μ/(1 + |Q|/Q₀); μ well below 1 (the probe's μ = 0.8 hardly mattered on 36 m, so expect to need more than μ).
   Also the flux as Tero wrote it, E |Q| over home–sink pairs, against ours, |E Q| per sink (it moves 73–108 of 450
   pieces; at ×1.672 the 48 m plan grown with uniform weights passed 2/8 and with per-pair magnitudes 1/8, against
   5/8 for ours: one load, exploratory, from the audit).
   If one recovers the grid, the objective story is measured, not argued.
2. **The overlay (a ground structure).** Lay several networks over each other as one candidate set, after Dorn,
   Gomory & Greenberg's ground structure for trusses: the cube grid, 48 m, the diamond lattice, Kelvin's foam, face
   diagonals, a few Voronoi cities. Candidates are tubes, not streets; nothing is built until the cut. The 3D catch:
   lines laid in 3D almost never meet, so overlaid networks pass each other. Rule: nodes within W merge into one
   junction; two candidates whose tubes would pass within W without a shared node are partners, and at most one
   survives (the diagonals' rule, generalised). Bandwidth grows, so the banded Cholesky may need a sparse one.
3. **Each objective of step 1 on the overlay**, eight seeds, the capacity search, as a registered run. Either outcome
   is a result: a plan above ×2.65 is the headline of paper 2; none, from every network laid over every other, is a
   much stronger "the grid is hard to beat" than paper 1 can make.
4. **Selection by the right measure.** If no growth rule spreads load enough, prune the overlay by the fast model
   (`assign.js`) as a stand-in for capacity: drop the street whose loss costs least, recheck by the micro simulation.
   Slower, but it optimises what is scored.
5. Later: K = 5–6, where long streets fit the budget; rings at the big junctions; T-junctions only at 72 m; the
   continuum version (Tero's rule on a density, as Facca, Cardin and Putti relate it to optimal transport), which
   still has to be cut into streets at the end.
