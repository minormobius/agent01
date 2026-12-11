# A city of layers: highways and subways in other slices

*Plan, 2026-12-11. Steps 1 and 2 are built (`js/layers.js`, `tools/layers.mjs`); results under step 2.*

DICE's city is one slice: 3D blocks and their street tubes on the 4D world's 3D ground. A real city has more than
one. Highways ride above the streets, subways run below them, and in our world each is a separate 2D layer of the
city joined to the streets by ramps and stations. A 4D city's layers are 3D, and they are stacked along the fourth
direction: the up of a world whose ground is 3D. This note is the plan for adding them, highways and subways first,
buses and trolleys after.

## What changes in 4D

Three facts decide the design, and the first two pull in opposite directions.

1. **Lines cover a 3D city badly.** A station serves everyone within a walk r of it, and a line serves a tube of
   radius r along it. In a 2D city of side L, about L/2r parallel lines cover the whole of it. In a 3D city each
   line's tube covers a disc πr² across, so it takes about L²/πr² lines: the square of the 2D count. For a 2 km
   city and a 400 m walk, that is 3 lines in 2D and 8 in 3D. At 4 km it is 5 against 32. Transit and highways are
   both lines, so both reach fewer people per kilometre built than they do in our world.
2. **Lines in a 3D layer cross for free.** Two lines in a plane meet. Two lines in 3D space generically pass by
   each other (they are skew). In our world a highway layer needs an interchange or a bridge at every crossing. In
   a 4D city's highway layer, straight express tubes in general directions never meet unless we make them. Junctions
   become a choice: a transfer or an interchange goes only where one is wanted, on the common perpendicular of two
   lines. DICE's ground already does a version of this inside each tube: the free plan's lanes cross without
   meeting.
3. **Storage is the recurring limit.** Every design that ranked well on the fast model and locked in the micro
   simulation failed for the same reason: short streets hold too few cars, and queues spill back into the junction
   behind. The rings, Kelvin and Voronoi cities all did this (README, *Trips from land* and *Other patterns*). A layer
   that takes the long trips off the ground streets attacks that limit directly. The new ramps and stations are
   junctions too, so they must not become the next place where queues spill back.

## The model

A **layer** is a net.js network with an index `w` along the fourth direction: ground 0, highways +1, subways −1.
A **connector** is a link between two layers:

- **ramp**: a car link from a ground junction up to a highway node. It is a curved movement like any other, with
  storage of its own length.
- **station**: a transfer for people, not cars. It has a walk time, the wait for the next train, and a capacity.

What net.js needed turned out to be little:

- `layer` on every node and link. Every node and link keeps 3D coordinates as well, the ones the simulation crosses
  junctions in.
- Nothing for zones. net.js books a junction's zones per node, never by position, so a highway passing over a ground
  junction in 3D shares nothing with it.
- Routes by time (`net.timeCost`), or no one takes the faster road. Off by default, so every earlier network routes
  exactly as before.
- A crossing keeps a faster road's speed: the cap at a junction is the faster of IDM's v0 and the roads' limits. That
  is the same number as before on every earlier network.
- Later, for transit: a per-link `mode` (`car`, `rail`). Rail links will carry scheduled trains, not IDM cars.

**The ramp is where 4D shows.** Up is square to the street's whole cross-section, so a ramp that comes in along up
reaches any lane of the tube without crossing another. Built first as an ordinary T, where the ramp's cars crossed
lanes and waited for gaps both ways, the ramps were where the queues stood: 194 cars stopped at them against 108
everywhere else, in Kelvin's foam with rings at the peak. Built as 4D allows, so that a move at a ramp junction
books only the lane it leaves and the lane it joins, they held 2 against 24.

On the page, up is not drawable: DICE's three screen axes are the ground's east, north and ana. The highway is drawn
in gold on top of the ground, ramps paler, and a **show** switch picks the ground, the highway or both.

## Order of work

1. ~~**Layers in net.js**~~ Done, as above. Checked (selftest 15): adding no highway line changes nothing, to the
   digit, and the city with its highway reaches everywhere.
2. **The highway layer** (cars only): a generator for express lines.
   - The lines run on a lattice of directions: the four body diagonals or the three axes, at a spacing S_h, at
     about 25 m/s.
   - A line gets a ramp to the ground wherever it passes within a set distance of a ground junction. Ramps are
     spaced at least 300 m apart.
   - Lines that pass close to each other get an interchange, and only where we ask for one.

   The experiment is the storage-locked designs at the realistic peak with and without a highway layer: the ring
   grid at 60 m blocks, Kelvin with rings, and Voronoi. The question is whether the ramps become the new bottleneck.
   For a fair comparison, charge the highway's length against the road budget and report both ways.

   **Built and run** (README, *A highway layer one slice up*). As built: lines along the three axes, never meeting, no
   interchanges yet, a ramp every 100 m to the nearest street, merge-only. The ramps did not become the bottleneck
   (10–33% of the stopped cars). On one road budget, a highway every 150 m lets diamond with rings hold the realistic
   peak (114–125 s, against the grid's 205–220 s) and Kelvin with rings with four centres; Voronoi still locks at its
   gyratories. Still to do here: a larger city, interchanges, diagonal lines.
3. **Transit in the fast model**:
   - lines with a speed, a headway and a train capacity;
   - stations;
   - a logit split between car and transit. The car side is the assignment time plus parking. The transit side is
     the walk, half the headway, the ride, any transfers and the walk at the far end.

   The split is recomputed inside the gravity–equilibrium loop, as the gravity model already is. The experiment
   sweeps line spacing × station spacing and reports the mode share, the relief to the car traffic and the cost in
   line-km. The test of fact 1 is whether a 3D city needs about the square of the line count.
4. **Transit in the micro simulation**: trains on their own links to a fixed timetable, and people as counts
   waiting at stations, boarding up to capacity. This is enough to see crowding, and it checks step 3's split.
   Trains are drawn on the subway layer.
5. **Buses and trolleys**: these share the ground layer.
   - A trolley gets a cell of the street tube's cross-section. A 3D tube has an n × n grid of cells and a core it
     drives in, so one core cell can carry the rails. This becomes a new lane role in lanes.js.
   - A bus is a long car with stops.

   They come after the subway because they compete for the scarce street storage that the layers are meant to
   relieve.

Alongside all of this, the fast model needs queue storage. Without it, it will misrank the ramps exactly as it
misranked the rings. It belongs before step 2's sweep.

## What would stop it

- **The ramps lock.** If the highway layer only moves the spillback from the streets to the ramps at every size we
  try, we write that down as the result and stop at step 2.
- **The mode split cannot be checked.** If the micro simulation's transit (step 4) disagrees with the fast model's
  split by more than the noise between seeds, the fast model's transit numbers are not used for ranking.
