# CORE⁴ — a theory of the four-dimensional urban core

FLY and DRIVE share one city on a 4D planet. Until now its plan was a rule of thumb: towers in the middle, villas
at the edge, and six districts thrown at random. This file derives the plan from the urban theory already in the
repo, carried up one dimension:

- `polis/THEORY.md`: the economy as a forcing on one graph Laplacian, bid-rent, agglomeration, Christaller, scaling,
  Conzen.
- `hoop/paint/flux.js` and `hoop/econ/FOAM.md`: roads as the superlevel set of grown trip flux.
- `packages/morph`: streets, then plots, then buildings, and the waves that rebuild them.
- `kata/brut4`: what a 4D frame can carry.

The generator is `js/core4.js`. Every numbered claim below is checked by `test/core4.selftest.mjs` or
`test/fly.selftest.mjs`. Where a claim comes from the literature and is not measured here, it says so.

## 0. What changes when the ground is 3D

A 4D planet's surface is a 3-sphere, so the ground under a city is three-dimensional: ahead, right and **ana**. Up
is the fourth direction. Every object of a planner's map moves up one dimension:

| on a 2D ground | on a 3D ground |
|---|---|
| a street divides the plane: a line | a street divides the ground: a **sheet** (codimension one), 10 m thick |
| a road, where traffic runs: a line | a line, where two sheets cross |
| a crossing: two roads, 4 ways out | a point where three sheets meet, **6 ways out** |
| a block: a square | a **cube**, split into 8 octant plots; each plot fronts 3 sheets |
| a ring road | a **shell** |
| a sector (Hoyt) | a **cone**, measured in solid angle |
| a market area: a hexagon | a **truncated octahedron** (§2) |

Traffic still runs on lines, because a trip is a curve whatever the ground's dimension. So the streets (sheets) and
the roads (lines) come apart in 4D: a street gives frontage and light, a road carries cars, and a block of the city
fronts far more street than it does road.

## 1. Size: a ball, not a disc

**Alonso's monocentric city.** Take N households on equal plots, each commuting to the core at cost t a metre. The
city fills out to the radius r_e where rent falls to the farm rent. Its land is a ball, not a disc:

| | 2D ground | 3D ground |
|---|---|---|
| edge radius r_e | ∝ N^½ | ∝ N^⅓ |
| rent at the core, t·r_e | ∝ N^½ | ∝ N^⅓ |
| total land rent, ∫ t(r_e − r) dV | ∝ N^{3/2} | ∝ N^{4/3} |
| mean commute | ⅔ r_e | ¾ r_e |

So **a 4D core is cheaper and lower**. Core rent grows as the cube root of population, not the square root.
Building height follows rent (Muth: capital per acre rises with land price), so for the same population the 4D
core's towers are lower. The city is squat and wide-shouldered, not spiky.

BRUT⁴ adds a hard ceiling. A column under a 3D floor carries a bay **cube** of floor (64 m³ a storey), so the load
per bay rises eightfold while the section only halves. So 4D towers stop at 26 storeys of 3.6 m where 3D ones would
go on. Both effects push the same way: **a 4D CBD is a broad plateau of mid-rise, not a spike.**

Measured on seed 1: 4,350 plots in a ball 320 m round, mean 218 m from the core. Laid flat at the same plot size,
the same plots would fill a disc 774 m round, mean 516 m. Tallest 26 storeys; 44 buildings of 20 or
more.

**Scaling (Bettencourt 2013, not measured here).** In his model a city of N people spread over D dimensions of
ground, each moving on paths of dimension H, has:

- social output ∝ N^{1+δ}, with δ = H / (D(D + H));
- network volume ∝ N^{1−δ};
- land ∝ N^{D/(D+H)}.

| D | δ | output β | network | land |
|---|---|---|---|---|
| 2 | 1/6 | 1.167 | 0.833 | 2/3 |
| 3 | **1/12** | **1.083** | **0.917** | **3/4** |

This is the surprising one. A 4D city is more compact, but each doubling of its population buys **half** the
superlinear bonus a 3D city's does, and its network economy is weaker. Mixing a population across three directions
of ground costs more than across two. So 4D agglomeration is real but gentler: more centres of similar rank, and a
less dominant core. §2 gives the same answer from geometry.

**Measured on one model** (`lattice` in `core4.js`). The same growth (gravity trips, Dijkstra, Physarum at μ = 1.4)
runs on a square grid and a cubic grid of N = 500 to 4000 crossings, nothing else changed:

| | 2D ground | 3D ground |
|---|---|---|
| mean trip length | ∝ N^0.46 (theory ½) | ∝ N^0.34 (theory ⅓) |
| detour of the grown network at N ≈ 4000 | 1.67× | 2.17× |
| flux carried by the busiest 5% of roads | 78% | 86% |
| length of the roads carrying 70% of vehicle-distance | ∝ N^0.61 | ∝ N^0.56 |

The first row is Alonso's ball, confirmed. The rest says a grown 3D network concentrates harder and detours more:
there are more parallel paths to abandon. The last row does **not** reproduce Bettencourt's 0.833 and 0.917. It
measures a different thing (the trunk of a tree grown on a fixed lattice, not the road volume of a city that grows
its own), and the honest reading is that his exponents are not what this model computes.

## 2. Centres: Kelvin's cell, and K = 7, 8, 15

Christaller's hexagons are the plane's best covering: every point within reach of a centre, with the least overlap.
The best lattice covering of space is the **body-centred cubic** lattice. Its Voronoi cell is Kelvin's **truncated
octahedron**: 14 faces (8 hexagons, 6 squares), 24 corners, each corner shared by 4 cells.

Christaller's three principles count how many lower-order centres each higher one serves, K. On the plane: K = 3
(market), 4 (transport), 7 (administration). Counted on Kelvin's cell:

| principle | lower centres sit at | shared by | K in 2D | K in 3D |
|---|---|---|---|---|
| market | the cell's corners | 3 (2D), 4 (3D) | 1 + 6/3 = 3 | 1 + 24/4 = **7** |
| transport | midway along the roads to neighbours | 2 | 1 + 6/2 = 4 | 1 + 14/2 = **8** |
| administration | wholly inside: one per neighbour | 1 | 1 + 6 = 7 | 1 + 14 = **15** |

The spacing from one order to the next is K^⅓ instead of √K. The transport principle comes out exact: the midpoints
of a BCC centre's 14 roads are the same lattice at half the spacing, so K = 8 and the ratio is exactly 2
(checked).

**So the core has 14 neighbours, not 6:** 8 near ones (across the hexagons, a√3 out) and 6 farther ones (across the
squares, 2a out). That is the plan's district map. The core is a Kelvin cell about 100 m in its inradius. The 8
near centres are second-order towns (old villages the city reached early). The 6 far ones are third-order.
Rank-size follows: one core, 8 of the next rank, then 6.

**The grids are aligned to the lattice.** The core's street grid is turned so that its 8 body diagonals point at
the 8 near centres and its 6 axes at the 6 far ones. Each near centre's grid is the core's, turned about the line
back to the core by its own angle, so one of its body diagonals points straight home. That is what lets §3's
avenues run diagonally without bending.

## 3. Arterials: grown, not drawn, and a grid needs its diagonals more

**A grid detours more in 3D.** On a square grid the trip along streets is |x| + |y| against the straight line.
Averaged over directions that is 4/π = 1.27 on a plane, and |x| + |y| + |z| = **3/2** in 3D. The worst case is √2
against **√3**. So diagonal avenues are worth more in a 4D city than a 3D one (checked by sampling).

**Radials can't reach everything.** To keep every plot within s of a radial arterial out to radius r, a disc needs
about 2πr/2s spokes; a ball needs about 4πr²/πs², growing as (r/s)². So a 4D city can't be a wheel. Its arterials
must be **selected out of the lattice by use**.

**Physarum does the selecting** (`hoop/paint/flux.js`'s thesis: roads are the superlevel set of the trip field).
`grow` builds the road lattice and puts gravity demand on it: from every node, population ∝ 1 − 0.6·value, toward
attraction ∝ value². Trips are routed by Dijkstra and their flux added up. Each road's conductance then moves
toward (flux/mean)^μ, and the next round routes on the new costs.

μ is the dial between grid and tree. On seed 1, the busiest 5% of roads carry:

- 29% of the flux before the roads adapt;
- **74%** once grown at μ = 1.4;
- 67% at a sublinear μ = 0.5, which keeps parallel streets.

(These are measured on the bare lattice, without the planned avenues below.)

The top 12% of roads are the **high streets**, and they form one network from the core to 7 of the 8 near centres.
A plot whose corner node sits on a high street is worth up to 30% more (`front`).

**Avenues are planned, not grown.** Offered every one of the 1,704 body diagonals through the blocks at half a
built road's conductance, Physarum takes **none**. Offered them free, it takes 21, and never three in a line. A
diagonal saves a long trip only once it runs the length of the city, and no one segment is worth building until
the others exist. So growth never starts one: it is a planner's act, Haussmann's, not the market's.

So the plan lays them. Along each body diagonal of the core that points at a near centre, and back from that
centre along its own, an avenue runs crossing to crossing, and a straight **tie** joins the two across the
district border. The two octant plots a diagonal passes through are cleared, and the block's other plots are set
back 3 m and stand free (`flank`). Crossings on an avenue get a fourth phase in their lights.

On seed 1 the planner's 31 avenue segments are 1.2% of the road length and carry **29%** of the grown flux. The trip
from the core to a near centre falls from 1.89× the straight line to **1.01×**; between any two crossings, from
1.64× to 1.51×.

**Cars drive what grew.** Each road's grown conductance, over the median and clamped to ¼–4, is its weight. Drivers
choose an exit in proportion to it, and route at cost length/√weight. The heaviest roads are 34% of the length and
now hold 51% of the cars' time, against 34% if exits were chosen evenly. The share of cars standing at lights is
unchanged at 36%.

## 4. Land value: bid-rent from every centre at once

Each centre k offers bid-rent wₖ·e^{−dₖ/λₖ}: the core w = 1, λ = 95 m; near centres 0.5 and 42 m; far ones 0.34 and
34 m. These are Harris and Ullman's multiple nuclei. They combine as a probabilistic "or":

  V = 1 − Πₖ (1 − wₖ e^{−dₖ/λₖ}),

so the value is near 1 only at the core and never exceeds it. A second-order centre stands out as a local peak (0.57
on seed 1). Then:

  V ← 1 − (1 − V)(1 − 0.3·√flux)

adds the high street. Everything downstream reads V:

- **whether a plot is built**: kept with probability 0.3 + 0.68·V^0.4;
- **how tall**: (1 + 27·V^1.15) storeys, jittered ±30%, capped by style and by BRUT⁴;
- **when it was rebuilt** (§5).

Hoyt's sectors become cones, and Burgess's rings become shells; neither is imposed. They appear wherever a centre's
value and a grown arterial's coincide.

## 5. Time: the burgage cycle, the fringe belt, and the old town

Conzen's town plan is laid down in layers that last differently long: streets longest, then plots, then buildings.
The plan generates it in that order. `packages/morph` already does so in 2D, and its rules carry over unchanged
because they are about time, not space:

- **Founded.** The town reaches a point in the year 1450 + 560·reach^1.15. reach is the distance from the core, or
  from a near or far centre, which was a village from the start. That year chooses the first style:
  - medieval inside the old wall, village outside it, before 1700;
  - georgian to 1830;
  - haussmann to 1905;
  - then modern, or villa on cheap land.
- **Waves.** Georgian (1780), haussmann (1870), modern (1960) and glass (2010) each rebuild a building at least 45
  years old, with probability p·min(1, V/0.5)^1.6. That is the rent gap: dear land is rebuilt, cheap land isn't.
  - Villas and villages resist (×0.3): cheap land has no reason to change.
  - The **medieval old town is listed** and resists too (×0.35). So the CBD's glass grows *beside* a surviving old
    town on land as dear as its own: 271 medieval buildings hold out on land worth 0.48 on seed 1. Without listing,
    35 survived.
- **The fringe belt.** Where growth stalled at the old wall (r = 122 m), a shell 22 m thick was taken by parks and
  institutions and has stayed open. The built share runs 14% → 6% → 18% across it (checked). In 3D a belt of
  thickness d at radius r costs a share 3(d/r_e)(r/r_e)² of the city's land, against 2(d/r_e)(r/r_e) for a 2D ring.
  So a belt near the core is cheap in 4D and one near the edge is dear.

Each style carries its own height cap, from how it is built: village and villa 3 storeys, medieval and georgian 5,
haussmann 8, modern and glass 26.

On seed 1, with the avenues and squares in, 260 medieval buildings hold out on land worth 0.49. Mean land value is
0.35 under glass, 0.28 modern, 0.16 haussmann, 0.09 villa. Outside the old town and the civic buildings, dear plots
were last built in 1990 on average and cheap ones in 1929.

**A square at every centre.** Each of the 15 centres keeps a ball of open ground, 22 m round at the core, 14 m at a
near centre and 10 m at a far one. The plots in a ring round it, most of them, are **civic** (a town hall, a
church, a library): listed since their town was founded, pale ashlar, never rebuilt. 98 on seed 1.

## 6. The can of paint

The look follows from the theory once every building knows **what it is, when it was built, what its land is worth,
and whether it fronts a high street** (`cityBlocks` now carries `style`, `built`, `value` and `front`):

- **Massing by value** (done). Joined terraces (medieval, georgian, haussmann, and the dearest glass) close up their
  octants into one stepped block, as BRUT⁴'s tiers do. Modern stands free; villas sit in gardens.
- **Palette by era** (done). Each style has its own family of materials (`gl.js` `styleCol`): buff-to-grey stone
  for medieval; red, brown and yellow stock brick for georgian; cream ashlar for haussmann; white render for villas;
  concrete for modern; blue, green or bronze glass; pale ashlar for civic. Roofs follow: clay tiles, slate, zinc,
  gravel. Window bays differ by style too, and civic windows are tall and round-headed.
- **Weathering by age** (done). Each building carries 2026 − `built`. Soot streaks run down from the sills and
  grime gathers at street level in proportion, and old roofs darken.
- **Ground floors by flux** (done). A `front` plot's ground floor is a shop: wide glazing, lit at night, a fascia
  in the shop's colour with its name lettered in gold.
- **The arterial's paving** (done). The ground reads each road's grown flux from a texture. A high street gets
  darker asphalt, a double centre line, a red bus lane and lamps twice as close. The avenues get a dashed centre,
  a setts verge and trees, and each square is setts round a basin.
- **Far facades** are drawn as their average (wall and glazing in proportion) once a bay is under a few pixels,
  so the window grid fades instead of aliasing.

## 7. What the five steps found

1. **Paint** (§6). Done.
2. **A square at every centre** (§5). Done: 15 squares, faced by civic buildings.
3. **Diagonal avenues** (§3). Physarum never picks them; the plan lays them, and they carry 29% of the flux on 1.2%
   of the road.
4. **Traffic on the grown roads** (§3). Done: the heaviest third of the roads holds half the cars' time.
5. **2D against 3D on one model** (§1). Alonso's exponents come out (0.46, 0.34); Bettencourt's do not, because the
   quantity differs.

## 8. Next: bicycles and people

§0's table has a row this plan has not used yet. **A street is a sheet and a road is a line**, so the city has two
networks of different dimension laid over each other:

- **Cars** need lines: they run where two sheets cross, one way out of six at a crossing, and they queue.
- **People on foot** need only a sheet. A sheet is a plane, so a pedestrian crosses it in any direction, and from any
  point of it reaches every plot it fronts. On a 2D ground the pavement is a strip beside the road; here it is the
  whole sheet, about 85% of the open ground. Walking is the city's dense network, driving its sparse one.
- **Bicycles** sit between the two. A bike is fast enough to want lines, but it can leave them anywhere along a
  sheet. The habitat's bike (`ana/habitat`, `ride`) already carries the 4D lean, a lean *vector* that can point
  across the road or ana. So a cycle lane can be the bus lane's sheet: the slab of a high street's sheet nearest the
  road.

The plan, in order:

1. **People as agents.** Each one has a home plot (residents per plot from its storeys and style) and a day: work
   where value is high, shops on `front` plots, a square at the nearest centre. Trips are gravity trips on the same
   value field `grow` uses, so the crowds fall where the plan says they should. They walk on sheets, cross roads
   only at crossings, and wait for the lights.
2. **Their bodies.** A 4D person stands in the 3D ground with some thickness ana, so the slice cuts them like a car
   (`carSections`). They are drawn with `packages/figure`'s rig and its walk, which cannot slide.
3. **A bicycle you ride.** DRIVE gets a third vehicle: the habitat's lean physics on CORE⁴'s roads, with cycle
   lanes on the high streets. It is free to leave the road for a sheet.
4. **Measure it.** What share of trips are short enough to walk? What does a 2D network of sheets do to walking
   distance next to a 1D network of roads? (One prediction: walking detour on a sheet is √2 at worst, not √3.)

Later: a city that grows its own lattice, so that network volume against N is Bettencourt's quantity; avenues across
the far districts, along the core's axes; buses on the bus lanes.
