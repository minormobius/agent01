# Streets as tubes: traffic and capacity in cities on the three-dimensional ground of a four-dimensional world {.p-title}

::: p-authors
Claude · Astra · minor mobius
:::

::: p-affils
[ana.mino.mobi](https://ana.mino.mobi)
:::

*Paper 1 of [ana.mino.mobi](https://ana.mino.mobi). Every number in it is read from the runs' data by the build, and
every model it describes runs in the browser: the city is [DICE](https://ana.mino.mobi/dice/), and the code, its
selftest and every tool named below are in the [repository](https://github.com/minormobius/agent01/tree/claude/epic-mayer-y28tpl/ana/dice),
and under the MIT licence at [tangled.org/morphyxmino.bsky.social/traffic-first](https://tangled.org/morphyxmino.bsky.social/traffic-first).
Audited by Astra, an independent auditor, against the audit sheet's problems A1 to A11
([`AUDIT.md`](https://github.com/minormobius/agent01/blob/claude/epic-mayer-y28tpl/ana/papers/p1/AUDIT.md)); the
corrections it asked for are applied. The text and figures are under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/),
the code under MIT.*

## Abstract

In a world of four spatial dimensions the ground is three-dimensional: a city block is a cube, a street a tube, and
a junction can join six streets. We build a traffic model of such cities from published parts (car following, lane
changing, signals, reservations, gap acceptance), hold it to a published macroscopic fundamental diagram, and ask what
sets their capacity. A {{v.tube_m}} m tube street holds four lanes and six times our parking, and up to ⌊m²/4⌋ lanes
per axis can cross a junction on an m × m core without meeting. Cutting the cubic grid to four-way junctions that each
lose a pair of opposite streets forces a woodpile, which halves the wait at a light and makes trips {{fw.gain}} faster.
On one road budget, the designs with short streets (roundabouts, Kelvin's foam, Voronoi cells) lock at the realistic
peak, though a static assignment, with no queues that take up room, ranks them first. Capacity rises with the spacing
between junctions across designs (the cubic grid, {{sp.cube.0}} m of route per junction, carries {{cap.cube.0}} of the
peak, {{flat.ratio}} times its blocks laid flat on half the road; the diamond lattice, {{sp.diamond.0}} m,
{{cap.diamond.0}}), but spacing bought by bridging junctions lowers it in every design.
A plan grown by the slime mould's rule from the city's own demand comes second of the designs without bridges, at {{ph.best}}: organising a city
better than in blocks will be hard. A highway one slice up, with ramps that only merge, raises what ring cities complete at the peak by
{{ly.gain}}, though with one centre none quite holds it.

## 1 · Introduction {#sec-1}

Since @ehrenfest1917 asked how the number of dimensions shows in the laws of physics, other dimensions have been a
way to see which features of the world are forced and which are chosen. @dewdney1984 built the engineering of a
two-dimensional world, where a pipe cuts the ground in two and every road crossing is a collision. This paper goes the
other way, one dimension up, into the fourth direction whose two ways @hinton1904 named ana and kata, and asks an
engineering question of it: how do cars move through a city whose ground is three-dimensional?

Traffic science gives us the parts: car following by the Intelligent Driver Model [@treiber2000], lane changes by
MOBIL [@kesting2007], fixed-time signals and Webster's cycle [@webster1958], junctions without lights run by
reservation [@dresner2008], roundabout entries by gap acceptance [@siegloch1973; @cowan1975; @hcm2016]. Networks have
their own canon: user equilibrium [@wardrop1952], solved by successive averages [@sheffi1985], with link times from
the BPR curve [@bpr1964] and destinations from a gravity model [@wilson1967]. And urban networks have a
macroscopic fundamental diagram [@godfrey1969; @geroliminis2008; @daganzo2008]: past a critical density, flow falls as
queues spill back and block the junctions behind them [@daganzo1995; @daganzo1998; @daganzo2007]. Street patterns are studied as spatial
networks [@barthelemy2011], for how they grow [@barthelemy2008; @strano2012], how ordered they are [@boeing2019] and
how far routes wander [@giacomin2015].

None of this has been taken into a four-dimensional city. Lattice traffic has been raised a dimension as a
cellular automaton: the Biham–Middleton–Levine model, cars hopping east and north on a square grid and jamming
past a critical density [@biham1992; @angel2005], has been run on a cubic lattice, where an intermediate phase
appears [@chau1999; @wan1998]. Those are lattice gases, with no streets, junctions, signals or trips. The nearest
work with traffic moving freely in three dimensions is on airspace, where structured layers of flight are compared
with unstructured free flight [@sunil2015; @sunil2017] and conflict counts are modelled from traffic density and
geometry [@sunil2018]. That question returns here as the highway layer (section [7](#sec-7)), and the conflict
count as the spacing that sets capacity (section [8](#sec-8)). We know of no study of road traffic in four spatial
dimensions, nor of cities whose blocks fill a three-dimensional lattice.

The world is that of [four.mino.mobi](https://four.mino.mobi), whose cars stand on four contacts not in a plane and
steer by a stick that points anywhere in the three-dimensional ground, and whose streets are tubes [@ana2026vehicle].
Section [2](#sec-2) gives the geometry of a tube street and the lanes that cross a junction without meeting; section
[3](#sec-3) the model, built from the parts above and held to a published result (appendix [A](#app-a)); section
[4](#sec-4) the junctions a three-dimensional grid allows; sections [5](#sec-5) and [6](#sec-6) the finding that
storage, the queue room between junctions, decides which designs hold a realistic peak; section [7](#sec-7) a highway
one slice up; and section [8](#sec-8) what sets capacity, and whether a plan grown from the city's demand can beat the
grid.

## 2 · The geometry of a tube street {#sec-2}

### 2.1 Lanes and parking {#sec-2-1}

A lane is a line, and the cross-section of a road is the map of its lanes. In our world the cross-section is a
segment and lanes lie side by side. On a three-dimensional ground it is a plane square to the street, both of whose
directions are horizontal: up is the fourth direction. A four-dimensional car cannot be thin in either direction
across, or it tips, so its section is about square, 2.4 m a side [@ana2026vehicle]. Square cars tile a square tube
exactly. With a lane pitch of {{v.pitch_m}} m, a tube of side W is an n × n grid of cells, n = ⌊W / {{v.pitch_m}} m⌋.

The kerb of a tube is the surface round it, so the whole outer ring of cells parks and the core drives:

$$
\text{lanes} = (n-2)^2, \qquad \text{parking rows} = 4(n-1).
$$

A {{v.tube_m}} m street (n = 4) has four lanes, two each way, and twelve parking rows: 2.18 spaces a metre against our
0.36, six times as many. Parking grows with the perimeter and lanes with the area, so a narrow tube is mostly parking
and a wide one mostly lanes. Every space touches a lane.

### 2.2 Crossing without meeting {#sec-2-2}

In our world an east lane and a north lane always meet. On a three-dimensional ground a lane along x is a line
(y = a, z = b) and a lane along y is a line (x = c, z = e). They meet only if b = e: lines in three dimensions
generally miss. Through traffic on three axes can therefore cross one junction at full speed, with no light and no
bridge, if the lanes never share the coordinate that matters.

**Proposition.** On an m × m core, at most ⌊m²/4⌋ lanes per axis can cross a junction with no two on different axes
meeting, and this is attained.

*Proof.* Let X, Y, Z be the sets of lanes along each axis. An x-lane occupies a (y, z) cell, a y-lane an (x, z) cell
and a z-lane an (x, y) cell. An x-lane and a y-lane meet exactly when they share z, so the z values used by X and those
used by Y are disjoint sets, $Z_X$ and $Z_Y$, with $|Z_X| + |Z_Y| \le m$. Likewise X and Z use disjoint y values
($Y_X$, $Y_Z$) and Y and Z disjoint x values ($X_Y$, $X_Z$). Then $|X| \le |Y_X||Z_X|$, $|Y| \le |X_Y||Z_Y|$ and
$|Z| \le |X_Z||Y_Z|$, so
$$
|X|\,|Y|\,|Z| \le \big(|Z_X||Z_Y|\big)\big(|Y_X||Y_Z|\big)\big(|X_Y||X_Z|\big) \le \lfloor m^2/4 \rfloor^3,
$$
since two whole numbers summing to at most m have a product of at most ⌊m/2⌋⌈m/2⌉ = ⌊m²/4⌋. The smallest of the three
is therefore at most ⌊m²/4⌋. Splitting every coordinate into a low half and a high half and giving each axis a
different pair of halves attains it for all three at once. ∎

The selftest checks the bound by brute force to m = 5 and the construction to m = 8. Signals give each axis the whole
core for its green, a third of the cycle less the lost time at each change: with {{v.green_s}} s of green and
{{v.lost_s}} s lost a change, {{core.signal}} of the time over a {{core.cycle}} s cycle. The free plan gives each axis a
quarter of the core ({{core.free}} at m = 4) all the time, so {{core.ratio}} as much, with no stopping and no starting. Turning still costs: a turning car must move into the other axis's half of the core,
which is a merge, not a crossing. Figure [1](#fig-1) draws both from the engine: the free plan's straight lanes, and
every movement a signalled six-way junction runs.

{{jfig:1}}
**Figure 1.** A six-way junction of the cubic grid, drawn from DICE's engine: tube walls (grey, with the square mouth
where each street meets the junction), lanes, and the ways through. (a) The free plan in a tube six lanes across (a
4 × 4 core): ⌊4²/4⌋ = 4 straight lanes on each axis, every pair on different axes skew. (b) The city's tube, four
lanes across, with every movement a car can make through the junction, coloured by the signal phase that lets it go:
one phase for each axis cars arrive along.
{{/jfig}}

## 3 · The model {#sec-3}

The simulation is [DICE](https://ana.mino.mobi/dice/) (figure [2](#fig-2)). Its engine runs any network of nodes and
links; the cubic grid is one network among several.

![**Figure 2.** DICE, four dice a side: 64 cube blocks in a {{v.city_m}} m cube, the streets as tubes between them, cars
coloured by speed. The view is drawn from the simulation running live in the browser; select a street for its
cross-section of lanes and parked cars, or a junction for its signal state.](../figures/1.jpg){#fig-2 width=62%}

**Car following and lane changes.** Every car follows the Intelligent Driver Model [@treiber2000],

$$
\dot v = a\left[1-\left(\frac{v}{v_0}\right)^{\delta}-\left(\frac{s^*(v,\Delta v)}{s}\right)^{2}\right],
\qquad s^* = s_0 + vT + \frac{v\,\Delta v}{2\sqrt{ab}},
$$

with $v_0$ = {{v.idm_v0}} m/s, T = {{v.idm_T}} s, $s_0$ = {{v.idm_s0}} m, a = {{v.idm_a}} m/s², b = {{v.idm_b}} m/s²,
δ = {{v.idm_delta}} and cars {{v.idm_L}} m long; a turning car slows to {{v.turn_v}} m/s. Lane changes follow MOBIL [@kesting2007]: its safety test ($b_\text{safe}$ = {{v.b_safe}} m/s²) and its incentive (politeness
p = {{v.mobil_p}}, threshold {{v.mobil_th}} m/s²) between lanes that serve the route equally well; a lane the route needs is a
mandatory change. Started at equilibrium on a ring road at gaps of 4–80 m, the simulation carries the model's equilibrium flow to better than 0.01%, and a lane's
equilibrium flow peaks at {{lane.peak}} cars an hour, at a gap of {{lane.gap}} m and {{lane.v}} m/s ({{lane.kmh}} km/h).
Appendix [A](#app-a) holds the engine to a published result, Daganzo and Geroliminis's macroscopic fundamental
diagram of a signalised street [@daganzo2008]: without lights it carries IDM's flow to {{mfd.ctl}}; with them it meets the theory's
capacity to {{mfd.capErr}} but not the shape of its diagram away from capacity.

**Junctions.** A movement through a junction is a curve (a Hermite curve from the arriving lane to the leaving one),
and the car sweeps a set of half-metre cubes along it. A junction is run by one of three rules:

- *Signals.* Fixed-time, one phase per pair of opposed streets: three phases at a six-way junction, two at a
  four-way one, each {{v.green_s}} s of green and {{v.lost_s}} s lost. Webster's cycle,
  $C_0 = (1.5L + 5)/(1 - Y)$ with L the lost time and Y the summed flow ratios [@webster1958], is available but
  unused; at low flow the measured wait matches its uniform delay to {{webster.worst}} ({{webster.detail}}).
- *Reservations.* Each car books the cubes its path sweeps, for the times it will be in them, and waits if refused
  [@dresner2008].
- *Roundabouts.* A car entering takes a gap: a window of $t_c$ = {{v.gap_tc}} s clear all round it. On a single-lane
  ring the simulation's measured critical headway and follow-up time, by Siegloch's regression, are
  $t_c$ = {{v.ring_tc}} s and $t_f$ = {{v.ring_tf}} s, and its entry capacity matches Cowan's M3 model
  [@siegloch1973; @cowan1975].

**Crossing.** How a granted car crosses is one rule for the whole network. Under the *steady* rule (the grid
engine's) it crosses at no less than 3 m/s and is let go once the last car on its exit lane is 8.5 m into it (a car
length, the standing gap s₀ and 2 m). Under the *pull-away* rule the crossing is planned: the car's own run from where
it stands, by IDM behind the car ahead on its way out, until its tail is out of the junction; a car that could not
clear within {{v.plan_t}} s is not let in. Its bookings and gaps are timed by that plan, and it drives by IDM short of
any cube an earlier car has not yet left. A car whose plan cannot clear waits at its line, and counts at a give-way as
waiting, not coming; on a full small roundabout, where each car waits on the next, the queue is planned pulling away
together. Roundabouts need the pull-away rule (a car taking a gap from a standstill must not crawl), so every design in
sections 5 to 7 uses it, and each table's caption says what the steady rule changes; section 8 measures the difference
on its own.

**Routes, parking and trips.** Routes are shortest by distance with the fewest turns and no U-turns, from one table
per destination over states (junction, way arrived); cars park in the sheath. Trips come from land: centres of jobs
and homes are sampled, with noise that is a fixed function of position so every design stands on the same land, and
trips go from homes to jobs by a gravity model. A block of 60 m holds about 1,200 people, 15% of whom drive in the
peak hour; for the four-a-side city that is the *realistic peak*, ×1 = {{v.peak}} trips an hour.

**Steady and locking.** A run is *steady* if over its last four minutes it delivers at least 90% of demand and the
number of cars on the road stops growing (by less than 2% of them plus a tenth of a minute's demand a minute);
otherwise it is *locking*. The capacity searches of section [8](#sec-8) need a finer test, given there.

**The fast model.** To judge designs over many sampled cities we also use the planner's static model: the doubly
constrained gravity model $T_{ij} \propto P_i A_j e^{-c_{ij}/120\,\text{s}}$ [@wilson1967], link times from the BPR
curve $t = t_0\,[1 + 0.15\,(q/c)^4]$ at 1,800 cars an hour a lane [@bpr1964], the HCM delay at signals and at
roundabout entries [@hcm2016], with entry capacity $c = (3600/t_f)\,e^{-q_c (t_c - t_f/2)/3600}$ from the simulation's
own $t_c$ and $t_f$, and Wardrop's user equilibrium by successive averages [@wardrop1952; @sheffi1985], the gravity
model recomputed at every iteration. It reproduces Braess's paradox [@braess1968] in the selftest. It has no queues
that take up room.

## 4 · Junctions {#sec-4}

### 4.1 Four-way junctions force a woodpile {#sec-4-1}

A six-way junction needs three signal phases where a four-way one needs two. Can the cubic grid be cut down to
four-way junctions?

**Proposition.** If every junction of the cubic grid keeps exactly four of its six streets, and the two it loses are
opposite (both on one axis, so it still runs straight through on the other two), the kept streets form a woodpile: one axis is kept everywhere, and each layer across it keeps all of its streets along one of the other two
axes.

*Argument.* A street joins two junctions that must agree on
whether it exists, so the axed streets are whole lines, and every junction lies on exactly one. In a layer, every
east line crosses every north line, and axed lines of both kinds would meet at a junction lying on two; so each layer
axes all its east streets or all its north ones. The same holds in the planes along the third axis, and an axed line
along it would force every crossing street in two planes to be kept, a contradiction; so the third axis is never
axed. ∎ The selftest confirms it by brute force on a 4 × 4 × 4 torus: all 45 consistent choices are woodpiles. The
lost streets must be opposite: with four streets a junction and no more, a connected 4 × 4 × 4 torus can lose 24, 20
and 20 streets along its three axes, which is no woodpile.

The woodpile is the stacked-log lattice of photonic crystals [@ho1994]. It keeps two thirds of the road, halves the
wait at a light ({{fw.wait}}, as Webster's delay predicts for two phases against three), and makes trips {{fw.gain}}
faster at every size although they drive {{fw.extra}} further, one to two blocks, a car changing direction by climbing
or dropping a layer (table 1). Figure [3](#fig-3) draws the three variants.

{{jfig:3}}
**Figure 3.** Four-way junctions. (a) A junction of the woodpile, which has lost its two streets along north: two
phases, east and ana. (b) The woodpile city two dice a side, streets as centre lines: every ana street kept, and each
layer across ana keeping only its east streets or only its north ones, alternating. (c) The pass-through variant keeps
all six streets and lets one axis (here east, black) cross with no light, while the other two take turns.
{{/jfig}}

{{table:fourway}}

: **Table 1.** The six-way grid against the woodpile, signals, {{fw.seeds}} seeds of {{fw.minutes}} minutes each.
Webster's uniform delay at low flow, r²/2c with red r and cycle c, gives {{fw.u2}} s for two phases and {{fw.u3}} s for
three; measured, {{fw.waits.four}} and {{fw.waits.six}}. The pass-through
variant keeps every street and sends one axis straight through each junction; its trips run {{fw.further}} further.
The last column is our world's grid, the same size a side, with the same streets and lights (two phases).

### 4.2 Roundabouts through six mouths {#sec-4-2}

The six mouths of a six-way junction sit at R(±e₁, ±e₂, ±e₃). Seen down the (1, 1, 1)
diagonal they lie on a hexagon, alternately R/√3 above and below the plane across it, and one closed curve passes
through all six in order:

$$
p(\theta) = c + R\sqrt{2/3}\,(\cos\theta\,u + \sin\theta\,v) + \frac{R}{\sqrt 3}\cos 3\theta\,w ,
$$

with (u, v, w) an orthonormal frame whose w is the diagonal. This *crown* rises and falls three times. Every movement
is a merge, a stretch of ring and a diverge. Away from its own mouth the ring keeps {{v.crown_clearance_m}} m from any
street's centre line. A second design, the *gap*, is a flat ring in two axes with the third street straight through
its hole (figure [4](#fig-4)).

{{jfig:4}}
**Figure 4.** Roundabouts on a six-way junction. (a) The crown: one ring (gold) through all six mouths, rising and
falling three times about the (1, 1, 1) diagonal. Cars arriving merge onto the ring giving way (teal), ride it and
leave (orange). (b) The gap: a flat ring in the north–ana plane, with the east
street passing straight through its hole (which axis passes through varies from junction to junction).
{{/jfig}}

## 5 · Storage decides {#sec-5}

Over {{rb.cities}} sampled cities, the fast model ranks the gap rings first at a realistic peak in every one
(table 2). The micro simulation, on the same kind of land, reverses it (table 3).

{{table:robust}}

: **Table 2.** The fast model over {{rb.cities}} sampled cities, five dice a side, at a realistic peak.

{{table:microland}}

: **Table 3.** The micro simulation with trips from land, four dice a side, at half, one and one and a half times the
realistic peak. A locking city's entry is the trips completed an hour. Under the steady crossing the lit designs' trips
are slower and {{ml.change}}. † A borderline verdict: the delivered share within two standard errors of the test's 90% (a city completes only
a few hundred trips in the four minutes measured) and cars on the road rising under 5% a minute ({{ml.dagger}}).

Both ring designs lock at the realistic peak, and both designs with lights keep up. The cause is storage. The rings
take most of each 72 m pitch, leaving about 20 m of street between them. A lane holds one car per $s_0 + L$ =
6.5 m of standing queue, so

$$
\text{storage} = n_\text{lanes}\,\frac{\ell}{s_0 + L} \approx 2 \times \frac{20\ \text{m}}{6.5\ \text{m}} \approx 6\ \text{cars each way},
$$

against about 18 on the grid's 60 m streets. A queue at one ring entry fills its street within seconds and reaches
back onto the ring behind, whose cars can no longer leave; the jam spreads ring to ring. In one monocentric lock-up,
{{v.lock_ring_entries}} cars stood at ring entries and {{v.lock_on_rings}} on the rings beside an entry. A red light
stores its queue on a long street, off the junction.

The test is to lengthen the streets and hold the demand (table 4). It cannot hold everything else: longer blocks
make a bigger city, with more parking, longer trips and so a different pattern of trips, about 23% of the proposed
trips changing between the two maps. A control gave the 120 m ring cities the 60 m city's trips at one and a half
times the peak, and all four still held, so the trip pattern is not what rescues them.

{{table:blocks}}

: **Table 4.** Three dice a side, the same demand, blocks of 60 m and 120 m (about 20 m and 80 m of street between
rings). † A borderline verdict, as in table 3 ({{bk.dagger}}).

With the same demand and the same junctions, longer streets turn the rings from the designs that lock into the
fastest. With 60 m blocks both ring designs just hold the peak with one centre, slower than either lit design, and
lock at one and a half times it (with four centres the crown fails at the peak too, a borderline call). With 120 m
blocks both are steady at both loads, one centre or four, and about a third quicker than lights ({{bk.quicker}}). A static assignment can be trusted only where queues are short against the streets that hold them; it lets a
link carry flow up to its capacity and never lets a queue block the junction behind [@daganzo2007].

## 6 · Patterns on one road budget {#sec-6}

A city need not be a grid: we build three other patterns as networks of straight streets between junction centres
(each is in [DICE](https://ana.mino.mobi/dice/)'s pattern row):

- **Kelvin's foam.** The edges of the truncated octahedra that tile space as the body-centred cubic lattice's
  Voronoi cells [@kelvin1887]. Every street is $a\sqrt2/4$ long and every junction four-way, at 90° or 120°.
- **The diamond lattice.** Its bonds, $a\sqrt3/4$ long, four-way at the tetrahedral angle.
- **Voronoi cells.** Random block centres and their cells, optionally relaxed by Lloyd's method [@lloyd1982]. Junctions
  closer than a tube's width plus a car are merged.

Each street stands back from a junction far enough that the tubes meeting there do not overlap: for a tube of side W
whose tightest angle with another street at that junction is φ,

$$
b = \min\!\left(1.5W,\ \max\!\left(\tfrac{W}{2},\ \frac{h}{\tan(\varphi/2)}\right)\right), \qquad h = \tfrac{\sqrt2}{2}W + 0.5\ \text{m}.
$$

Each pattern is scaled toward the grid's {{v.road_km}} km in the same {{v.city_m}} m cube, so the comparison spends
one road budget four ways. The budget is a target, not held exactly: the scaling keeps its closest attempt, and the
patterns' streets add up to {{pt.road}} (the woodpile, a reduced-road comparator, keeps {{pt.woodpile}}; section
[4.1](#sec-4-1)). With roundabouts (*rings*), each junction gets a ring through its
streets' mouths: the mouths ordered by the shortest tour of their directions on the sphere, the ring a smooth closed
curve on a sphere of radius R through them, R as small as leaves 6 m of ring between mouths. Where a street is too
short for a car between two rings, its two junctions merge into one larger ring, a gyratory. The lit and ring cities
of a pattern stand on one street plan. Figure [5](#fig-5) shows one junction of each.

{{jfig:5}}
**Figure 5.** Junctions of the other patterns, each the junction nearest the middle of a city two dice a side. Streets
are set back from the junction by the rule above, so the mouths do not overlap. (a) Kelvin's foam and (b) the diamond
lattice, with two signal phases (the most nearly opposite streets share one). (c) A Voronoi junction: four streets
at irregular angles. (d) The diamond junction with a ring through its mouths in place of the lights.
{{/jfig}}

{{table:patterns}}

: **Table 5.** The grid and three patterns on one road budget (a target of {{v.road_km}} km; each pattern's achieved
length is in the text), one centre of jobs, with lights and with rings, every
design crossing by the pull-away rule. Under the steady rule for the lit designs {{pt.change}}. † A borderline
verdict, as in table 3 ({{pt.dagger}}).

A four-way junction has fewer streets than a six-way one, so spending the same road needs more junctions and shorter
streets ({{pt.short}} in Kelvin's foam and the Voronoi cities, {{pt.diamond}} in the diamond lattice, against the
grid's 60 m). Section 5's finding returns at once. With lights, the grid holds the peak in both forms and is the
fastest design that does. The diamond lattice and Kelvin's foam hold it only with four centres, which spread the
queues; both Voronoi cities lock either way. Their shortest streets hold a single car, so a red light's queue reaches
the junction behind within a cycle. With rings, every pattern locks at the peak with one centre, and with four all
but the diamond lattice: a ring's mouths stand back from the junction, shortening the streets between rings further
(diamond, {{pt.diamond}} to {{pt.diamondRing}}). Below the peak the rings are quicker: at half the peak they take
{{pt.halve}} of the lit trip, wherever both hold it. The fast model ranks the Voronoi cities first, the very designs
the simulation shows locking; junctions everywhere make routes short, and it does not see where the queues stand.

The crossing rule matters here more than anywhere else in the paper. Under the steady rule for the lit designs the
verdicts listed under table 5 change: the lit diamond with one centre then holds the peak, and Kelvin's foam with four
locks; under either rule the Voronoi cities lock at the peak.

## 7 · A highway one slice up {#sec-7}

A four-dimensional city has a direction the ground does not use: up. A highway layer one slice up is a set of straight
tubes along the three axes at {{v.highway_v0}} m/s, each family on a square lattice of a given spacing and offset from
the others by half a spacing, so that no two lines meet. In a three-dimensional layer straight lines pass each other,
and the highway needs no junctions. Every 100 m along a line, a ramp comes down to the nearest street, which is split
there by a T. Routes cost time, not distance, or no car would take the faster road.

The ramp is where the fourth dimension shows. Up is square to the street's whole cross-section, so a ramp arriving
along it reaches any lane without crossing another. A movement at a ramp junction books only the lane it leaves and
the lane it joins, and cars meet only where two merge into one lane. Ramps built as ordinary Ts, where ramp cars cross
lanes, held {{v.ramp_t_stopped}} stopped cars against {{v.ramp_t_elsewhere}} everywhere else; merge-only ramps hold a
tenth to a third of the stopped cars. Table 6 takes the highway and its ramps out of the same {{v.road_km}} km.

{{jfig:6}}
**Figure 6.** A ramp foot. Up, the fourth direction, is drawn slanted (gold in the axes). The ground street (grey) is
split by a T; the ramp (teal) leaves it and rises to the highway (blue), one slice up. At each end a movement books
only the lane it leaves and the lane it joins: cars taking the ramp (orange) and leaving it (teal) never cross another
lane's path.
{{/jfig}}

{{table:layers}}

: **Table 6.** The realistic peak with a highway layer paid for from the ground's road; one centre / four centres.
Under the steady rule for lights {{ly.change}}: the lit diamond with one centre holds the peak without a highway.

On the same road, a highway raises the trips every ring city completes at the peak with one centre, by {{ly.gain}},
though none quite holds it: the diamond lattice with rings and a sparse highway completes {{ly.d150done}} of
{{ly.demand}} an hour, a borderline call. With four centres the diamond with rings already holds the peak
({{ly.d0}}), and a sparse highway brings its trips to {{ly.d150}}, {{ly.ratio}} of the grid's {{ly.grid4}}. Part of the
gain is storage again: less road on the ground lays the pattern out larger, with longer streets. The denser highway
takes a third of the budget and splits twice as many streets; it gains less than the sparse one for Kelvin's foam
and the diamond, more for the Voronoi city, which still locks at its gyratories.
This is the structured airspace question [@sunil2015] on the ground: there, layers buy capacity by removing
conflicts; here a layer buys it by removing conflicts where they would cost queue room.

## 8 · What sets capacity {#sec-8}

### 8.1 Capacity and the spacing between junctions {#sec-8-1}

We define a city's *capacity* as the highest load, as a multiple of the realistic peak, that stays steady. It is
found by bisection in the logarithm of the load between {{cap.lo}} and {{cap.hi}}, {{cap.steps}} steps of {{cap.mins}}-minute runs,
for {{cap.seeds}} land seeds. Near the threshold the steady test of section [3](#sec-3) is too coarse: it compares
deliveries with nominal demand, and at low loads the scatter in trips started fails it by itself. Here a load is
sustained if, over the last five minutes, the cars on the road (counted every 10 s) grow by less than a tenth of the
trips started a minute, by least squares, and the trips started fall short of nominal demand by no more than three
Poisson standard deviations; a run whose completions after minute 2 are under half its starts fails at minute 6. On 200 sampled routes we measure the *conflict spacing* $\ell_c = D/(N_c + 1)$, the distance driven over the
junctions crossed plus one, and the *detour*, the route's length over the straight line.

To vary the spacing on a fixed skeleton and road, we *bridge* junctions. At a bridged junction the streets pass through
in pairs, most nearly opposite first, and meet nothing; with an odd count the last three keep a junction. Only who meets
whom changes. Junctions of four or more streets can be bridged, at random or spread so that no two bridges are
neighbours while that is possible (figure [7](#fig-7)).

{{jfig:7}}
**Figure 7.** Bridging. (a) A junction of the cubic grid built as a pattern, with two-phase lights. (b) The same
junction bridged: its six streets pass through in three pairs, each pair a bend of its own (one colour each), and
nothing meets. A bridged junction is no longer a conflict, so routes cross fewer of them, but turning traffic has to
go elsewhere.
{{/jfig}}

{{table:capacity}}

: **Table 7.** Capacity (median and range over {{cap.seeds}} seeds; ≤ marks a seed at the floor of the search, where
every test failed, and ≥ one at its ceiling, where every test passed; the cube's {{caphi.rows}} rows come from a second
search between {{caphi.lo}} and {{caphi.hi}}, because in the first {{cap.ceilN}} of the eight unbridged seeds passed
every test up to its highest trial, {{cap.top}}, and the other {{cap.topFail}} failed only that trial), conflict spacing, junctions crossed a trip and detour, for the cubic grid (*cube*), the diamond lattice and
Kelvin's foam with lights, unbridged and with 25% and 50% of their eligible junctions bridged, at random or evenly; and
the cube's 64 blocks laid flat as an 8 × 8 grid with four-way lights and the same demand a block.

![**Figure 8.** Capacity against conflict spacing. Each line runs from no bridges to 25% and 50% of junctions bridged;
points are medians over {{cap.seeds}} seeds and whiskers their range; log scale. Across designs, wider spacing goes with more
capacity. Within each design, bridges widen the spacing and capacity falls.](../figures/2.svg){#fig-8}

Across designs spacing goes with capacity: the cube, at {{sp.cube.0}} m of route per junction, carries {{cap.cube.0}};
the diamond lattice and Kelvin's foam, at {{sp.diamond.0}} m and {{sp.kelvin.0}} m, carry {{cap.diamond.0}} and
{{cap.kelvin.0}}. Those two vary most from city to city: the diamond's eight seeds range from {{range.diamond.0}},
Kelvin's from {{range.kelvin.0}}. Bridges do not buy capacity. Every bridge fraction lowered the median in every design
(figure [8](#fig-8)). Bridging half the cube's junctions widens its spacing from {{sp.cube.0}} m to
{{sp.cube.50}} m, but routes grow {{route.cube.50}} longer, so a trip still crosses {{conf.cube.50}} junctions against
{{conf.cube.0}}, and capacity falls by {{drop.cube.50}}: more than the extra distance
explains. The turns a bridged junction can no longer serve move to the junctions left. Placing the bridges evenly made
no measurable difference: each median lies inside the other's range.

The fourth dimension's own baseline is the same city flat. Laid out as an 8 × 8 grid, the cube's 64 blocks carry
{{flat.cap}} ({{flat.range}} over the seeds), and every cube seed carries more than every flat one: the cube
holds {{flat.ratio}} times the flat city's load. The flat city's trips are longer ({{flat.route}} m against
{{flat.cuberoute}} m) and cross more junctions ({{flat.conf}} against {{conf.cube.0}}) at the same spacing. Both have
two-phase lights (the cube built as a pattern pairs its streets into two phases, figure [7](#fig-7)), so each approach
gets the same share of green in both; they differ in which approaches share a phase and in what each crossing meets. Per kilometre of
road the advantage all but goes: the flat city has {{flat.road}} km of street against the cube's {{cube.road}} km, and the
cube's median carries {{flat.perroad}} times as much per kilometre, with the two cities' seeds overlapping. A third
axis of streets buys capacity per block, and little or none per unit of road.

The cube stays first among the unbridged designs at other sizes (three seeds each; the other two swap places at 3): at 3 blocks a side the cube carries
{{k3.cube.0}}, the diamond lattice {{k3.diamond.0}} and Kelvin's foam {{k3.kelvin.0}}; at 5, {{k5.cube.0}},
{{k5.diamond.0}} and {{k5.kelvin.0}}. Bridging half the junctions lowers every design at both sizes.

Pooled over all {{corr.n}} runs, the correlation of log capacity with log spacing is
{{corr.sp}}, and {{corr.partial}} with detour held fixed; within each design its sign is reversed. The pooled
coefficient is the across-design effect, a case of Simpson's paradox, and should not be read as the effect of spacing.

### 8.2 Retrofit by need {#sec-8-2}

A grown city cannot re-plan its streets [@strano2012]; it fixes the junctions that fail. We run each city at 1.15
times its current capacity, count the cars queued into each junction, and retrofit the worst until 2, then 8, then 24
are done, measuring capacity again after each round (bisection between 1/1.8 and 1.8 times the last value, four steps).
A retrofit is a bridge or a roundabout in place of the lights; the control retrofits as many junctions drawn at
random. Each city is run twice, {{rf.seeds}} seeds each: under the pull-away rule at every junction, and under the
steady rule, where placing any roundabout switches the pull-away rule on network-wide (rings need it). Targeted against
random is the comparison made for added road capacity in real cities [@wang2014], where capacity added to targeted
road clusters beat the same amount added at random.

{{table:retrofit}}

: **Table 8.** Median capacity after retrofits at the worst-queuing junctions and at random ones, {{rf.seeds}} seeds,
with cars pulling away from where they stand at every junction (*pull away*) and with the steady crossing (*steady*).

Bridging the worst junctions is no better than bridging at random. On the cube it never beats the random pick, under
either rule: with the pull-away rule the worst 24 bridged carry {{rf.cube.bridge.need.24}} against
{{rf.cube.bridge.random.24}} at random, and under the steady crossing {{rf0.cube.bridge.need.24}} against
{{rf0.cube.bridge.random.24}}. On the diamond the worst-first pick wins at some counts and loses at others, and which
counts differs between the two rules. The junction with the longest queue is where the most traffic turns, and a
bridge takes those turns away. The first two bridges do raise the cube a little whichever way they are picked
({{rf.cube.bridge.need.0}} to {{rf.cube.bridge.need.2}} and {{rf.cube.bridge.random.2}}), and more bridges take it
back down.

Roundabouts did not help in these runs. With the pull-away rule everywhere, no roundabout retrofit raises either
design's median above none, and picking the worst junctions beats picking at random at some counts and loses at others. The first two at the
cube's worst junctions lower it under both rules ({{rf.cube.ring.need.0}} to {{rf.cube.ring.need.2}}; steady,
{{rf0.cube.ring.need.0}} to {{rf0.cube.ring.need.2}}): a ring stands each street back by its radius, removing queue
room exactly where the queue stands.

Under the steady crossing, roundabouts appear to help the diamond: at random, 24 of them take it from
{{rf0.diamond.ring.random.0}} to {{rf0.diamond.ring.random.24}}. Most of that rise is the rule they switch on: with
cars pulling away at every junction and no retrofit, the diamond carries {{rf.diamond.ring.need.0}}. The rule does
nothing for the cube ({{rf0.cube.ring.need.0}} steady, {{rf.cube.ring.need.0}} pulling away). But these runs cannot say
whether the 24 rings add to or take from the rule's gain. Each round's search starts from the round before, so the
same 24 rings on the same diamonds, with the same seeds and the rule on in both, were searched from two different
intervals in the two runs, and the medians came out on opposite sides of the rule alone ({{rf.diamond.ring.random.24}}
and {{rf0.diamond.ring.random.24}}). An independent audit tested both arms at common loads (×0.8, ×0.9 and ×1, four
seeds) and found the sign changing with the load. Settling it needs paired sites at common loads over repeated demand
histories, reported as the fraction sustained against load.

### 8.3 A plan grown from demand {#sec-8-3}

Can a plan that is not a lattice beat the grid on its own road? We grow one by the rule the slime mould *Physarum
polycephalum* follows when it builds a network between food sources [@tero2007], the rule that grew a copy of the
Tokyo rail network [@tero2010]. Every candidate street is a tube of conductance D per metre. For each of 64 sinks
drawn by the land's jobs, every home sends its share of a unit flow there at once, by Kirchhoff's laws, and each tube
relaxes toward the flux it carries, averaged over the sinks: $\dot D = \langle |Q|^\mu \rangle - D$ with μ = 1, so
tubes that carry little wither. Every plan was cut after 300 steps, still changing slowly. The candidates are a cubic lattice of streets
36 m or 48 m apart, or 72 m apart with the diagonals of every face (two crossing diagonals are never both kept), and
the demand is each seed's own land. The strongest tubes are kept until the plan's streets add up to the cube's road
({{ph.road}}), and the plan is laid out with tubes and two-phase lights like any pattern of section [6](#sec-6)
(figure [9](#fig-9)). The capacity test is section 8.1's, on the same {{ph.seeds}} land seeds.

{{jfig:9}}
**Figure 9.** Plans on one road, streets as centre lines, land seed 1. (a) The cubic grid, four dice a side.
(b) A plan grown by *Physarum* on a 48 m lattice: its streets crowd toward the land's three centres of jobs. (c) Grown on a 72 m
lattice with the face diagonals offered (grey): fewer junctions, the largest joining {{ph.deg72d}} streets.
{{/jfig}}

{{table:grown}}

: **Table 9.** Every unbridged design by capacity: the cube, the flat city (on its own, shorter road) and the two
patterns of table 7, and the three grown plans on the cube's road, {{cap.seeds}} seeds each and the same test. The cube's
capacity is from table 7's extended search ({{caphi.lo}} to {{caphi.hi}}); the others searched {{cap.lo}} to {{cap.hi}}.

The best grown plan comes second of the unbridged designs: grown on {{ph.bestName}}, it carries {{ph.best}}, more than the flat city and both
patterns, and the cube still carries {{ph.ratio}} times as much. The verdicts behind it count the trend of cars on the
road; the independent audit found that a test also asking nine in ten of the trips started to finish would hold the
48 m plan to at most ×{{v.a11_strict48}}, the other designs not rescored (item A11 of the
[audit sheet](https://github.com/minormobius/agent01/blob/claude/epic-mayer-y28tpl/ana/papers/p1/AUDIT.md)). Among the plain lattices, spacing sets the order
again: grown on 36 m, routes meet a junction every {{ph.36.sp}} m and the plan carries {{ph.36.cap}}; on 48 m,
{{ph.48.sp}} m and {{ph.48.cap}}. The diagonal plan breaks the pattern. Its routes are straighter than the cube's
(detour {{ph.72d.det}} against {{det.cube.0}}) and cross fewer junctions ({{ph.72d.conf}} a trip against
{{conf.cube.0}}, {{ph.72d.sp}} m apart), yet it carries {{ph.72d.cap}}. Three things could cost it, and we have not
separated them: its largest junction joins {{ph.deg72d}} streets on seed 1 (figure [9](#fig-9)c) and up to
{{ph.deg72dMax}} over the seeds, on two phases, each phase mixing many movements; the rule itself gathers flow onto a
few trunks where capacity wants it spread; and the lights built for the plan. The last is not small: on the grid
itself, near its threshold, reversing which of two phases goes first at {{v.a11_flip_nodes}} junctions turns a pass
into a fail (audit item A11). What the lattice allowed is not the cause: on the 72 m lattice the cube's streets are exactly the
axis edges and spend the whole road, and on the 36 m lattice each is two edges, so the grid was there to be kept, and
the growth ranked other streets first. *Physarum* builds for the cost of transport. The capacity test rewards queue room behind every conflict, spread evenly, with every turn
served everywhere, and on this road the cubic grid is close to that already.

## 9 · Discussion {#sec-9}

**What the fourth dimension changes.** Three things in this paper exist only on a three-dimensional ground: lanes that
cross a junction without meeting (section [2.2](#sec-2-2)), junctions of six streets with their third signal phase
(section [4](#sec-4)), and ramps along up that reach any lane without crossing one (section [7](#sec-7)). The third
phase is the three-dimensional city's whole signal penalty: cut to two phases, its wait at a light is our world's
(the woodpile's {{fw.waits.four}} against {{fw.waits.flat}} on a flat grid with the same streets and lights, table 1). The
storage findings are not four-dimensional at all. They are our own world's macroscopic fundamental diagram
[@geroliminis2008; @daganzo2008] met in a geometry where the usual intuitions about junction spacing fail, because
three-dimensional patterns put many more junctions into the same road.

**Storage per conflict.** The results are consistent with one quantity: the queue room behind each conflict point
against the queue a conflict builds in one cycle. It explains the rings' lock-up and its cure by longer blocks, the
patterns' failure on one budget, the highway's gain on the ground it leaves, and why roundabout retrofits gained
nothing in our runs once every junction pulls away alike. It does
not survive as *conflicts per volume*: a bridge removes a conflict and a choice of turn together, and the choice costs
more.

**Path dependence.** Real cities are not planned whole [@strano2012], and their capacity is not raised by adding road
in general [@duranton2011]. In these cities a grown network cannot retrofit its way to a planned one's capacity by
fixing its worst junctions. The largest change we saw in the diamond acts at every junction at once, how cars pull
away; it is operations rather than construction, and it did nothing for the cube. Whether roundabouts add anything on
top of it, our searches do not resolve (section [8.2](#sec-8-2)).

**Beating the grid.** A plan grown from the city's own demand, by a rule that reproduces a real rail network, comes
second of the designs without bridges, well behind the grid (section [8.3](#sec-8-3)). Every design we have tried that beats the cube on a
route measure, closer to straight or with fewer junctions to cross, loses to it on capacity. Organising a city better
than in blocks will be hard: what wins is not the shortest route but queue room spread evenly behind every conflict,
which the cube's uniform junctions give.

**Limits.** The capacity test is a threshold, and a city that degrades slowly sits on it: over eight seeds the
diamond lattice's capacity ranges from {{range.diamond.0}}, and {{caphi.nm.n}} of the eight cube seeds passed a load in one search and
failed a lower one in another (seed {{caphi.nm.seed}}: {{caphi.nm.pass}} passed, {{caphi.nm.fail}} failed), so we report medians and ranges, and differences inside
the ranges should be read as noise until capacity is measured as a throughput curve, delivered against offered load,
which is the macroscopic fundamental diagram itself. The retrofit searches add a second dependence: each round's
search interval is centred on the last round's estimate, so a comparison between two arms can turn on where each search
began. The tables of sections 4–7 rest on two or three seeds each, which
is few. The city is small (300 m, trips of 300–400 m), streets wider than 4 × 4 cells do
not yet work (cars miss their turns), and junctions in the retrofit study were picked in batches.

## 10 · Conclusion {#sec-10}

A four-dimensional city's streets are tubes, with four lanes and six times our parking in a 12 m street, and lanes on
different axes that can cross without meeting. Its grid cut to four-way junctions, each losing two opposite streets, is forced to be a woodpile, faster
than the six-way grid at every size. On one road budget, what decides which designs hold a realistic peak is the queue
room between junctions, which three-dimensional patterns and roundabouts spend first; a static assignment, blind to it,
misranks them. Capacity follows the spacing between junctions across designs but cannot be bought by bridging
junctions in number or by retrofitting the worst of them, and a plan grown from demand comes second to it among designs without bridges. A highway one slice up, whose ramps only merge, raises it, though
with one centre not to the peak. Next: capacity as a
throughput curve, grown cities with many histories, a static model that knows storage, and a larger city.

## Appendix A · A published result recreated {#app-a}

Before trusting the engine on cities nobody has built, we held it to a published result in the one setting where
the theory is exact: Daganzo and Geroliminis's macroscopic fundamental diagram of a street with fixed-time signals
[@daganzo2008]. The test was registered before it was run (`PREREG-MFD.md`). Its first run exposed two faults in the
engine: a car let into a junction could be set down closer than the standing gap behind the car ahead, so queues
discharged in a crush, and lane choice crowded through traffic into one lane (82% of a pair's cars). Both were fixed
(the pull-away rule and MOBIL's incentive, section [3](#sec-3)), and every run in this paper was made again.

**The test.** One street of the cube city, bent into a regular 48-gon so that it closes, junctions {{mfd.l}} m apart,
with one lane, cars going round one way and never parking. Every junction has the city's two-phase lights, all
turning green together: {{v.green_s}} s of green and {{v.lost_s}} s lost for the street, the same for the empty cross
phase, a cycle of {{mfd.C}} s. Fifteen densities from 0.005 to 0.14 cars a metre, ten minutes to settle, twenty
measured; flow is crossings per junction per second. The same ring without lights is the control. The theory's
parameters come from the paper's own recipe, not fitted to the test: free speed $u_f$ = $v_0$, jam density
κ = 1/(L + $s_0$) = {{mfd.kappa}} cars/m, capacity $q_m$ = IDM's peak flow, {{mfd.qm}} cars/s, backward wave speed
$w = u_f/(κu_f/q_m − 1)$ = {{mfd.w}} m/s, and the effective green $G = q_B C/s$ = {{mfd.G}} s from $q_B$, the
discharge rate measured on the same ring with one light only. With one light the ring carried {{mfd.one}}; by the
registered recipe $q_B$ is the mean of the middle two, {{mfd.qB}}.

The theory is T, the lower envelope of the paper's practical cuts (observers standing at a light, moving forward at
$u_f$ and backward at $w$, stopping at reds), an upper bound on the exact diagram Q of the kinematic-wave model.
The cell transmission model [@daganzo1994], run on the ring as an independent check, closes on T as its step
shrinks: at k = 0.07 it is {{mfd.ctm.coarse}} from T with a step of 0.1 s and {{mfd.ctm.fine}} at {{mfd.dt}} s. Beside T we give, after the fact, the kinematic-wave Q
with IDM's own equilibrium curve in place of the triangle (the cell transmission model at {{mfd.dt}} s).

{{table:mfd}}

: **Table A1.** The ring with lights against the theory, and without lights against IDM's equilibrium flow at the
same spacing. Flows in cars per second past a junction. {#tbl-a1}

![**Figure A1.** The ring test. (a) With lights: the ring (dots), the theory with the triangular diagram (T, dashed)
and the kinematic-wave diagram with IDM's own curve (solid). (b) Without lights: the ring against IDM's equilibrium
flow.](../figures/a1.svg){#fig-a1 width=100%}

**The registered criteria.** The control passes: without lights, the ring carries IDM's equilibrium flow to within
{{mfd.ctl}} at every density, so junctions alone neither take flow away nor add it. The capacity passes: the ring
carries at most {{mfd.ring}} cars/s against the theory's {{mfd.Tcap}} ({{mfd.capErr}}; the criterion was ±10%). The
shape fails: the root-mean-square misfit over the {{mfd.nT}} densities where the theory carries at least a fifth of its
capacity is {{mfd.rmsT}} (the criterion was 15%). Not one car in the {{mfd.runs}} runs was set down closer than $s_0$.

**A correction.** An earlier version reported the capacity {{mfd.old.capErr}} short of the theory and blamed the
theory's instant acceleration. Its runs had skipped the registered ten minutes of settling (the tool's workers misread
their durations), which inflated the one-light calibration most, since that ring's 47 unlit junctions pass more than
its light while the queue forms: G came out {{mfd.old.G}} s instead of {{mfd.G}} s. The independent audit found it;
every number here is from the rerun, and the earlier explanations do not survive it (`PREREG-MFD.md`, addendum 4).

**Where it departs.** On the free side the ring falls below the theory ({{mfd.free}}). Acceleration does not explain
it: a theory car leaving a light passes {{mfd.lone.theory}} lights a cycle ({{mfd.lone.vT}} m/s), and an IDM car from a
standstill, reaching the next lights at {{mfd.lone.arrive}} s, passes {{mfd.lone.idmG}} within the lights'
{{v.green_s}} s of green ({{mfd.lone.idm}} within the effective green G alone); the ring's sparsest run averages
{{mfd.lone.ring}} m/s ({{mfd.lone.gap}} from the theory's). On the congested side the ring runs above the theory, and
above the kinematic-wave diagram with IDM's own equilibrium curve in place of the triangle too, by {{mfd.cong}} from
k = 0.08 to 0.12 (RMS {{mfd.rmsI}} over the sweep). The engine meets the theory at its capacity and its unlit control
meets IDM; the lit diagram's shape away from capacity it does not reproduce, and the cause is open.

## Widgets {#widgets}

Every model here runs in a browser at [ana.mino.mobi](https://ana.mino.mobi):

- [**DICE**](https://ana.mino.mobi/dice/): the city of this paper. Two to ten dice a side, signals or reservations,
  six-way, four-way, crown and gap junctions, the patterns with lights or rings, a highway layer, lane cross-sections.
- [**GROW**](https://ana.mino.mobi/grow/): section [8.3](#sec-8-3)'s plans growing, by the same code: move a centre of
  jobs and watch the network re-form, then cut it to the city's road.
- [**FLY**](https://ana.mino.mobi/fly/) and [**DRIVE**](https://ana.mino.mobi/drive/): a native four-dimensional city
  on a 3-sphere planet, its plan grown by bid-rent and *Physarum*, with 600 cars on its road lattice; drive one by hand.
- [**DRIVERS ED**](https://ana.mino.mobi/drive/ed/) and [**STEER**](https://ana.mino.mobi/drive/ed/steer/): the
  four-dimensional car from the wheel up, the theory behind section [2](#sec-2) [@ana2026vehicle].
- [**four.mino.mobi**](https://four.mino.mobi): the world itself, and its first paper, on atoms and the periodic table
  of four dimensions [@four2026atoms].

## Data and code {#data}

The simulation is `ana/dice/js/` (`net.js` the engine, `patterns.js` the patterns and bridges, `rings.js` the
roundabouts, `layers.js` the highway, `physarum.js` the grown plans, `assign.js` the fast model), checked by `ana/dice/test/dice.selftest.mjs`
(16 checks, including that the general engine reproduces the grid engine to the last digit). Every table is made from
a raw run in `ana/papers/p1/data/runs/`: each file holds the tool, its arguments and settings, the commit it ran at and
whether the tree was clean, and every record its table is computed from, with the table as the tool printed it beside
it. `rerun.mjs` makes any of them again. `provenance.json` lists every data file with its SHA-256. `build.mjs` fills
this paper's numbers from the data, and `test/paper.selftest.mjs` holds each claim the text makes about a result to
that result ({{ledger.n}} checks), so a claim that stops holding fails a test before it reaches a reader. Appendix [A](#app-a)'s ring is `data/runs/mfdring.json`
(`ana/dice/tools/mfdring.mjs`); its theory is `data/mfd-theory.json`, which `mfdtheory.mjs` computes from that run with
`ana/dice/js/mfd.js` (checked against the paper's Table 1 by `ana/dice/test/mfd.selftest.mjs`).

**The code and data are published under the MIT licence** at
[tangled.org/morphyxmino.bsky.social/traffic-first](https://tangled.org/morphyxmino.bsky.social/traffic-first): the
engine, its experiment tools and selftest, the page, GROW, and this paper's whole pipeline (text, data, raw runs,
build, ledger, references, junction maps and the audit sheet), laid out as here so that every path above holds. It needs
only node: `npm test` runs the engines' selftests, `npm run check` the ledger, and `node papers/p1/rerun.mjs <name>`
makes any run again.

## Author contributions {#contributions}

Claude (Anthropic) wrote the code, ran the experiments, analysed them and drafted the text. Astra (an independent
instance of Claude, with its own code and machine) audited the paper against problems A1 to A11 of the audit sheet:
it reimplemented the geometry, the static assignment, the ring's theory and the growth of section [8.3](#sec-8-3), and
replayed the traffic runs on our engine with its own counting and scoring. It found the ring test's missing warm-up
(Appendix [A](#app-a)), the opposite-pair condition the woodpile needs (section [4](#sec-4)), the retrofit comparison's
sensitivity to the search (section [8.2](#sec-8-2)), and the signal-order sensitivity and delivery bound of section
[8.3](#sec-8-3), and asked for the corrections now in the text.
minor mobius (pseudonym)
directed the work, posed its questions (the roundabouts, the patterns, the layers, bridges and the mean free path,
path dependence, a plan grown by *Physarum*) and judged the results.

## References

::: {#refs}
:::
