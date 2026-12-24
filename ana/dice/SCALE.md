# How big can DICE go in a browser, and what to build next

*2026-12-09. Measured in node 22 on the cloud sandbox (one core, no GPU); a laptop runs the simulation at about the
same speed. The rendering figures are estimates, not measurements: the sandbox has only a software renderer.*

## The simulation

Two fixes made it about 70 times faster at 8 dice a side:

- **Routing** re-sorted its search queue at every step, which was O(N² log N) per route, and it ran at every
  junction for every car. Now each destination gets one distance table, computed once by Dijkstra on the reversed
  graph. A car's choice at a junction is a few lookups. The results are the same: fewest blocks, then fewest turns,
  random among ties.
- **Every step looped over every car**, the parked ones too, which is 99% of them. Now it loops over the cars that
  are moving.

Fixing those also exposed a safety bug: a car holding a junction booking could still change lanes, into the queue
behind a stopped car. A booked car now keeps its lane, and nothing may cut in ahead of it.

Milliseconds of computing per simulated second (3D city with 4 lanes across, unless noted; cars park on half the
spaces):

| city | junctions | cars | moving | ms per sim-second | fastest real-time speed* | memory |
|---|---|---|---|---|---|---|
| 3D, 2 a side (the default) | 27 | 3,227 | ~50 | 0.5 | ×1,000+ | 9 MB |
| 3D, 4 a side | 125 | 18,040 | ~300 | 2 | ×350 | 23 MB |
| 3D, 6 a side | 343 | 53,038 | ~1,000 | 7 | ×100 | 53 MB |
| 3D, 8 a side | 729 | 116,620 | ~2,600 | 20 | ×35 | 143 MB |
| 3D, 10 a side | 1,331 | 217,804 | ~4,700 | 50 | ×14 | 200 MB |
| 3D, 12 a side | 2,197 | 365,091 | ~7,300 | 90–145 | ×5–8 | 350 MB |
| 3D, 6 a side, 8 lanes | 343 | 123,441 | ~3,100 | 50 | ×14 | 118 MB |
| 2D, 32 a side | 1,089 | 21,075 | ~575 | 7 | ×100 | 32 MB |

\*At 60 frames a second with 12 ms of each frame given to the simulation.

The cost is about **2 µs per moving car per step** (0.2 s), plus the distance tables, which are built as
destinations are first used. They take N² × 16 bytes: 28 MB at 10 a side, 77 MB at 12, and 390 MB at 16, which
is where a browser tab runs out of room. **The page's slider stops at 10 a side** (1,000 dice, 220,000 cars), which
still runs at ×14 real time.

## Drawing

The page now draws with WebGL2 instancing (`ana/maptools/js/boxes.js`): one draw call per kind of thing, however
many there are. At 8 a side that is about 120,000 boxes, which is 1.4 M triangles a frame, comfortable for a laptop
GPU and probably 30 fps on a phone. The one CPU cost that grows with the city is rebuilding the parked cars'
instances, which happens 2.5 times a second: 16 ms at 8 a side, 39 ms at 12, where it shows as a hitch. The fix is
to update only the space that changed when a car parks or leaves, which is O(1).

**In short, about 1,000 junctions and a quarter of a million cars run comfortably, faster than real time, and about
2,000 is the ceiling with the present routing.** Past that the next step is routing that doesn't keep a table per
destination: A* with landmarks (ALT; Goldberg & Harrelson 2005) or contraction hierarchies (Geisberger et al.
2008). Both are standard and fit in a few hundred lines. After that the limit is moving cars, at about 2 µs each per
step: some 20,000 moving at real time. Past that, the simulation moves to a worker or to WebGPU, and the page only
draws.

## Other designs: what the code assumes today

DICE is written for the cubic grid. A node is named by its grid index, a road by its axis, a junction is an
n × n × n cube of voxels, signals give one phase per axis, and the free plan and the one-way rules are written per
axis. That suits the grid. Each of the designs below needs some of it generalised.

### 1. Four-way junctions in the cubic grid (small: inside today's model)

**Done (December 2026), by axing roads.** Every junction keeps four of its six roads. That one rule decides the city:

- A junction that keeps four loses both roads on one axis. A road joins two junctions, and both ends must agree on
  whether it exists, so the axed roads are whole lines, and every junction lies on exactly one.
- In a layer across ana, every east line crosses every north line. Axed lines of both kinds would cross at a junction
  lying on two, so each layer axes all its east streets or all its north ones.
- The same holds in the planes along ana: in each, every ana line crosses every line across it. So an axed ana line
  makes its whole east–ana plane axe ana lines only, and those lines cross every north street, so no north street can
  be axed anywhere. Its north–ana plane rules out axed east streets the same way. Then every junction axes ana: flat
  layers with no way between them.

So the only four-way city cut from the cube grid is a **woodpile**: ana runs everywhere and the layers alternate
between north streets and east streets. (Which axis runs everywhere is a choice of name; the layers can follow any
sequence that uses both kinds, and alternating is the even one.) The selftest checks the claim by brute force on a
4 × 4 × 4 torus: all 45 consistent choices are woodpiles (3 × 2⁴, less the 3 counted twice). The woodpile keeps two
thirds of the road, and every junction has two light phases, as in the 2D city. Streets must be two-way: one-way
streets (n = 3) strand some trips in an even-sized city, so four-way falls back to six there.

The sweep (`node tools/fourway.mjs K`, signals, 3 seeds of 20 minutes, 0.3 trips a car an hour). Parking scales with
road, so the woodpile has two thirds of the cars and the traffic per km of road is the same:

| dice a side | six-way: wait at a light, trip | four-way (woodpile): wait, trip | four-way trip against six | pass-through: wait, trip |
|---|---|---|---|---|
| 3 | 16.3 s, 166 s (321 m) | 7.5 s, 141 s (407 m) | −15% (road 6.9 km against 10.4) | 10.2 s, 185 s (447 m) |
| 6 | 16.5 s, 266 s (493 m) | 8.2 s, 204 s (575 m) | −23% (road 42.3 km against 63.5) | 8.3 s, 262 s (710 m) |
| 9 | 16.4 s, 362 s (646 m) | 8.6 s, 273 s (742 m) | −25% (road 129.6 km against 194.4) | 7.6 s, 331 s (916 m) |

- **The woodpile wins at every size**, by 15% at 3 a side and a quarter from 6 up. The wait at a light halves, from
  about 16 s to about 8 s: the 3D city's signal penalty is the six-way junction's third phase, not 3D itself.
- **The price is small:** about one and a half blocks a trip (80–100 m), roughly constant, so it matters less as
  the city grows (27% further at 3 a side, 15% at 9). To change direction a car climbs or drops one layer.
- **Axing beats passing through.** The first version (`junction: 'through'`, still in the code for comparison) kept
  every road and made one axis at each junction go straight through, by (i + j + k) mod 3. Its lights were as quick,
  but trips drove 40% further, because a car could turn only where the rules allowed, and it lost at 3 a side.

### 2. Kelvin foam and Voronoi cities (a general network)

The clean fact: **in a generic 3D partition, junctions are four-way**. In Kelvin's foam (truncated octahedra),
three blocks meet along each street and four streets meet at each junction, at the tetrahedral angle of 109.5°
(Plateau's laws). A 3D Voronoi diagram is the same almost surely: its vertices have four edges. The cubic grid's
six-way junction is the special, degenerate case, just as the 2D grid's four-way is special next to the generic
three-way Y of a 2D Voronoi map. So "pin it to four-way" is what a city grown any other way does by itself.

They differ from the grid in the numbers that matter. Per block:

| | junctions | streets | street length (block volume V) | blocks along a street |
|---|---|---|---|---|
| cubic grid | 1 (six-way) | 3 | 3 V^⅓ | 4 |
| Kelvin foam | 6 (four-way) | 12 | 5.3 V^⅓ (edge 0.445 V^⅓) | 3 |
| 3D Voronoi, random seeds | ~6.8 (four-way) | ~13.5 | varies; many short edges | 3 |

A Kelvin city has six times the junctions and 1.8 times the road length of a grid of the same blocks, and its
streets are short (27 m on 60 m blocks). It costs six times as many junctions to simulate, so about 330 Kelvin
blocks fit where 2,000 grid junctions do. The Voronoi figures are the Poisson–Voronoi means (Okabe et al., *Spatial
Tessellations*, 2000). The useful variant is **centroidal Voronoi** (Lloyd's relaxation), which evens out the cells
and removes most of the short edges. In 3D the best lattice for that is body-centred cubic, whose cell is Kelvin's
truncated octahedron (Barnes & Sloane 1983), so Lloyd's method tends toward Kelvin-like cells. It never quite gets
there: relaxed 3D Voronoi keeps some disorder. A continuous slider from random through relaxed to Kelvin is a design
axis in its own right, and FLY's CORE⁴ (`fly/js/core4.js`) already uses Kelvin's cell and the BCC centres for its
districts.

**The general network is done (December 2026)**: `js/net.js`, with `js/grid.js` rebuilding the grid through it to
the last digit (README, *General networks*). It differs from the sketch below in one place. Junction zones are a
raster of each movement's swept car, not a table of curve pairs. A table of pairs could not reproduce the grid's
voxels exactly, and the raster can. The conflict table is derived from the zones. Still to do from the list: the
drawing (convex blocks, oriented cars) and a free plan searched per junction.

What needs generalising:

- **Network:** nodes with positions, links with a direction and length, and each tube with its own cross-section
  frame (two unit vectors across it). Lane cells stay a grid across the tube.
- **Junctions:** replace the voxel cube with a conflict table. For every movement (in-lane to out-lane), a curve
  through the junction. For every pair of movements, whether and where they come within a car's width, computed
  once by sampling. Reservations book those conflict zones by time, which is Dresser & Stone's method with zones in
  place of tiles. Signal phases become groups of movements that never conflict (a colouring of the conflict graph).
  The free plan becomes "which lanes, through which cells, give movements that never conflict", which can be
  searched per junction.
- **Routes:** cost is length plus a penalty by turn angle, and the state is (node, arriving link) instead of
  (node, axis).
- **Drawing:** blocks become convex polyhedra, and cars point along their street. `boxes.js` needs a mesh layer
  (the same shader; the capping works for any closed convex solid) and oriented instances.
- **The 2D front comes free:** the same code on 2D Voronoi and hexagonal maps gives three-way cities to set
  against the 2D grid, so the battle becomes generic against grid in each world.

### Order of work

1. ~~Four-way junctions on the grid.~~ Done: axing roads forces a woodpile, which wins at every size; the penalty belongs
   to the six-way junction.
2. ~~The general network and the conflict-table junction.~~ Done: the cubic grid rebuilt through it gives the same
   numbers as now, exactly; general curved junctions on the grid agree within noise.
3. ~~Roundabouts.~~ Done: the crown on the six-way and flat rings with the third street through the gap (README,
   *Roundabouts*). The page now runs on net.js for them.
4. ~~Kelvin foam, diamond, Voronoi with Lloyd (3D).~~ Done as networks and measured (README, *Other patterns*): on the
   grid's road budget their streets are short and they lock in the micro simulation. Still to do: 2D, drawing them on
   the page, and a larger city.
5. ~~Roundabouts on every pattern.~~ Done (README, *Roundabouts in every pattern*): quick when quiet, locking at the
   peak; Voronoi's tangled junctions become gyratories.
6. Layers: highways and subways in other slices along the fourth direction. Plan in [`LAYERS.md`](LAYERS.md).
7. ALT routing, once a design wants more than about 2,000 junctions.
