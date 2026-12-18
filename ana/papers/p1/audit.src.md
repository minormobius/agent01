# Paper 1 — audit sheet: what to reproduce, and what would count as agreement

For an independent auditor with their own code and their own machine. Each item is a problem stated so it can be
solved without our code, the numbers we got, and the tolerance within which we would call it reproduced. Items are
ordered from exact to model-dependent. **A1 and A2 are exact** (combinatorics, minutes). **A5 to A7 carry the
paper's argument** about storage and crossing kinematics; A8, A9 and A11 are expensive (an hour or more) and
statistical.

This file is generated (`node ana/papers/p1/build.mjs` from `audit.src.md`): its numbers are read from the same data
as the paper's. Please report the numbers you get, not only pass or fail, and anything in a problem statement that was
ambiguous. A finding that one of our claims does not survive a different implementation is the most useful result.

**The model** (section 3 of the paper, in brief). A city of K × K × K cubic blocks of {{v.block_m}} m on a
three-dimensional ground; streets are square tubes of {{v.tube_m}} m (4 × 4 cells of {{v.pitch_m}} m: the 4 inner
cells are lanes, two each way; the 12 outer cells park). Cars follow IDM with v₀ = {{v.idm_v0}} m/s, T = {{v.idm_T}} s,
s₀ = {{v.idm_s0}} m, a = {{v.idm_a}} m/s², b = {{v.idm_b}} m/s², δ = {{v.idm_delta}}, length {{v.idm_L}} m; turning cars
slow to {{v.turn_v}} m/s. Fixed-time signals give each phase {{v.green_s}} s of green and lose {{v.lost_s}} s at each
change. Trips come from sampled land: a 60 m block of 1,200 people, 15% driving in the peak hour, gives the *realistic
peak* (×1) of 180 trips an hour a block. A run is *steady* if over its last four minutes it delivers at least 90% of
demand and the cars on the road grow by less than 2% of them plus a tenth of a minute's demand a minute.

**How cars cross a junction** matters (A7). In the paper's setting, the crossing is planned: the car's run from where
it stands by IDM behind the car ahead on its way out (held at its present speed), until its tail is out; it is let in
only if that run clears within {{v.plan_t}} s, its cubes are booked by the plan, and it then drives by IDM and short of
any cube a car booked earlier has not yet left. The older rule, reported beside it: cross at a steady speed of at
least 3 m/s, let go once the last car on the exit lane is 8.5 m in.

---

## A1. Crossing without meeting (exact)

**Problem.** A junction's core is an m × m × m box of cells. A lane along x occupies a line of cells {(t, y, z)}, fixed
(y, z); likewise lanes along y fix (x, z) and along z fix (x, y). Two lanes on different axes *meet* if their lines share
a cell. Choose sets of x-, y- and z-lanes, no two on different axes meeting, maximising the smallest of the three.

**Ours.** ⌊m²/4⌋ for every m; brute force to m = 5, a construction to m = 8. With m = 4, {{core.free}} of the core per
axis all the time, against {{core.signal}} of the time for each axis under signals ({{v.green_s}} s green, {{v.lost_s}} s
lost, three phases: a {{core.cycle}} s cycle), so {{core.ratio}} as much without stopping.

**Agreement:** exact.

## A2. Four-way junctions force a woodpile (exact)

**Problem.** On a 4 × 4 × 4 cubic grid with periodic boundaries, every junction has six streets (two per axis). Remove
streets so that every junction keeps exactly four, the two it loses being on one axis, and every street is kept or
removed as a whole (at both its ends). Count the ways, and say what they look like.

**Ours.** 45 ways (3 × 2⁴ − 3), every one a woodpile: one axis kept everywhere, and each layer across it keeping its
streets along one of the other two axes. None uses all three axes.

**Agreement:** exact.

## A3. The wait at a light (Webster's uniform delay)

**Problem.** In the model's city, at low flow, the mean wait at the line against Webster's uniform delay r²/2c (red r,
cycle c): {{fw.u2}} s for two phases and {{fw.u3}} s for three, with the green and lost time above.

**Ours.** {{webster.detail}} (low-flow cities, four seeds of 20 minutes), a misfit of at most {{webster.worst}}. In the
cities of A4: the woodpile (two phases) {{fw.waits.four}}, six-way (three phases) {{fw.waits.six}}, and a flat
two-dimensional grid with the same streets and lights {{fw.waits.flat}}.

**Agreement:** within 15% of r²/2c; the two-phase waits of the woodpile and the flat grid within 20% of each other.

## A4. Six-way against the woodpile (table 1)

**Problem.** The cubic grid with six-way junctions against the woodpile of A2 and the pass-through variant (every
street kept, one axis per junction passing straight through, (i + j + k) mod 3), K = 3, 6, 9, signals, demand 0.3 trips
a parked car an hour, {{fw.seeds}} seeds of {{fw.minutes}} minutes.

{{table:fourway}}

**Agreement:** the woodpile faster than six-way at every size ({{fw.gain}} here), its wait 40–60% of six-way's, its
trips one to two blocks longer; pass-through trips 35–50% longer than six-way.

## A5. Storage: rings lock where streets are short (tables 3 and 4)

**Problem.** Two roundabout designs for the six-way junction (the paper's section 4.2: the *crown*, one ring through all
six mouths; *gap rings*, a flat ring on two axes with the third street through its hole) against signals, on trips
from land. First 4 a side at ×0.5, ×1, ×1.5 of the realistic peak, one centre of jobs and four; then 3 a side with the
same demand on blocks of 60 m and 120 m (about 20 m and 80 m of street between rings).

**Ours.** At the realistic peak both lit designs (six-way and woodpile) keep up and both ring designs lock, with
one centre or four (table 3);

{{table:microland}}

With 60 m blocks
the crown locks at ×1 and both at ×1.5, with 120 m blocks both rings hold both loads and run about a third quicker
than lights ({{bk.quicker}}).

{{table:blocks}}

**Agreement:** the same verdict at the realistic peak (×1) in every cell of table 3, and the same direction in table 4
(rings lock on 60 m blocks at ×1.5, hold on 120 m blocks). Cells marked † were borderline for us; disagreement there is
not a failure.

## A6. The fast model ranks rings first (table 2)

**Problem.** A static assignment of the same designs, 5 a side, over {{rb.cities}} sampled cities: links with BPR times
(capacity 1,800 cars an hour a lane), HCM delay at signals by phase share and at roundabout entries by gap acceptance,
doubly constrained gravity demand, method of successive averages to a relative gap of 0.1%, {{rb.trips}} trips an hour.

{{table:robust}}

**Agreement:** gap rings first in at least 90% of cities; the six-way grid last in at least 90%. The point (section 5):
a model without queue storage ranks first the designs that lock in A5.

## A7. Short streets under lights and rings (table 5)

**Problem.** The grid and three patterns on one road budget (a target of {{v.road_km}} km in a {{v.city_m}} m cube; achieved: {{pt.road}}, the woodpile {{pt.woodpile}}): Kelvin's foam,
the diamond lattice and Voronoi cells (random and relaxed), with lights and with rings, at ×0.5 and ×1, one centre and
four. Run with each of the two crossing rules above.

**Ours.** With lights (pulling away), the grid holds the peak in both forms and is the fastest lit design that does;
the diamond lattice and Kelvin's foam hold it only with four centres; both Voronoi cities, with {{pt.short}} streets,
lock either way. With rings every pattern locks at the peak with one centre, and with four all but the diamond. At half
the peak the rings take {{pt.halve}} of the lit trip where both hold. With the steady crossing {{pt.nflips}} lit verdicts
change ({{pt.flips}}). The fast model ranks a Voronoi city first.

{{table:patterns}}

**Agreement:** the Voronoi cities lock at the peak under lights and under rings, under either crossing rule, while
the fast model ranks them first; the grid holds the peak. The diamond with one centre under lights is borderline, and
which side it falls on depends on how cars leave a junction: report it with your crossing model.

## A8. Capacity against conflict spacing (table 7; hours)

**Problem.** Capacity, the highest multiple of the realistic peak that stays steady, by bisection in log load between
{{cap.lo}} and {{cap.hi}} ({{cap.steps}} steps of {{cap.mins}}-minute runs, {{cap.seeds}} land seeds), for the cubic grid
built as a pattern, the diamond lattice and Kelvin's foam with two-phase lights, unbridged and with 25% and 50% of
junctions of four or more bridged (streets pass through in most-opposite pairs), and the cube's 64 blocks laid flat as an
8 × 8 grid with four-way lights and the same demand a block. A load is *sustained* if over the last five minutes the cars
on the road (counted every 10 s) grow, by least squares, by less than a tenth of the trips started a minute, and the
trips started fall short of nominal demand by no more than three Poisson standard deviations (one-sided); a run whose
completions after minute 2 are under half its starts fails at minute 6 (the steady test above is too coarse here). Report the median and range over seeds.

{{table:capacity}}

**Agreement:** the cube first among the unbridged designs, the cube above its blocks laid flat per block and level with them
per kilometre of road (the seeds overlapping); bridges lowering the median
capacity in every design while widening the spacing between conflicts.

## A9. Retrofit by need (table 8; hours)

**Problem.** Run each city at 1.15 times its capacity, count the cars queued into each junction, retrofit the worst 2,
then 8, then 24 (a bridge, or a roundabout in place of the lights) and measure capacity again after each round; the
control retrofits the same number at random. Run every city twice: with the pull-away rule at every junction, and with
the steady crossing (where any roundabout switches that rule on for the whole network). Report medians over seeds.

{{table:retrofit}}

**Agreement:** on the cube, bridging the worst never beating random under either rule; on the diamond, no consistent
sign between the worst and random; with the rule everywhere, no roundabout retrofit above none; the first two
roundabouts at the cube's worst junctions lowering it; the rule alone raising the diamond and not the cube. (The sign of 24 random roundabouts against the rule alone on the
diamond turns on the search interval each round inherits; compare the arms at common loads instead.)

## A10. A published result: the signalised ring (Appendix A; minutes)

**Problem.** Daganzo and Geroliminis (2008): one street of identical blocks with fixed-time lights, closed on itself,
against the macroscopic fundamental diagram of the kinematic-wave model. Our ring: 48 junctions {{mfd.l}} m apart, one
lane, lights {{v.green_s}} s green and {{v.lost_s}} s lost per phase, two phases, all in step; 15 densities, 10 minutes
warm and 20 measured; the same ring unlit as the control; one light only to measure the discharge rate q_B
({{mfd.qB}} cars/s, so G = {{mfd.G}} s). Theory by the paper's recipe (PREREG-MFD.md): T, the envelope of its practical
cuts. Run: `ACCEL=1 node ana/dice/tools/mfdring.mjs 4 600 1200`; theory: `node ana/papers/p1/mfdtheory.mjs`.

{{table:mfd}}

**Ours.** Control within {{mfd.ctl}} (registered: ±10%, passes). Capacity {{mfd.ring}} against {{mfd.Tcap}}
({{mfd.capErr}}; registered ±10%, passes). RMS misfit {{mfd.rmsT}} (registered 15%, fails). The free side short by
{{mfd.free}} (lone cars {{mfd.lone.ring}} m/s; an IDM car through lights in step {{mfd.lone.vI}} m/s, the theory's
instant car {{mfd.lone.vT}}); the congested side {{mfd.cong}} above the kinematic-wave diagram with IDM's own curve.
Every run warms 600 s (3,001 steps of 0.2 s) and measures 1,200 s (6,000), recorded per run in `data/runs/mfdring.json`
(`warmTicks`, `runTicks`). The first published sheet had no warm-up (the workers read warm as NaN) and reported the
capacity failing at −18%; corrected 2026-12-15 after the audit (PREREG-MFD.md, addendum 4).

**Agreement:** a reproduction should pass the control and the capacity and fail the shape, as now registered; the
numbers to a few per cent.

---

## A11. A plan grown from demand (section 8.3, table 9; an hour)

**Problem.** Grow a street plan by Tero, Kobayashi and Nakagaki's rule (2007) in the cube the four-dice city fills
(side {{v.block_m}} × 4 + 12 × 5 = 300 m), then test its capacity as in A8. *Candidates*: the cubic lattice of spacing a
with nodes at 6 + i·a m on each axis (6 m is half a street), every axis edge a candidate, for a = 48 and a = 36; and
a = 72 with both diagonals of every lattice square also candidates. *Demand*: each node is a source in proportion to the
land's homes at it (the land of A5–A8, seed by seed); 64 sink nodes are drawn once, with probability proportional to the
land's jobs. *Flow*: each candidate is a tube of conductance D/length; for each sink t, nodes inject their share of a
unit current and t drains it (Kirchhoff, one node grounded), and F = the mean over the 64 sinks of |Q|^μ with μ = 1.
*Update*: D ← max(10⁻⁹, D + 0.3 (F − D)), starting from D = 1 ± 2.5% uniform noise, for 300 steps (or until no tube
changes by more than 10⁻⁵ of itself, after step 21). *Cut*: rank candidates by final D (a diagonal whose crossing
partner ranks higher is dropped); keep the longest prefix whose plan, after dropping dead ends repeatedly and keeping
only the largest connected piece, has at most 21,600 m of street centre line (the cube's road, 3K(K+1)²P), then add the
next strongest one by one while they still fit. Collinear runs through two-street nodes become one street. Lay the plan
as any pattern of A8 (tubes, two-phase lights by most-opposite pairs) and search its capacity as in A8. Run:
`ACCEL=1 FRACTIONS=0 LO=0.1 DESIGNS='physarum@1@48|physarum@1|physarum@1@72d' node ana/dice/tools/capacity.mjs 4 10 4 8`;
structure: `node ana/dice/tools/physarum.mjs 4 2`.

{{table:grown}}

**Ours.** Every plan's road {{ph.road}}. The 48 m plan comes second at {{ph.48.cap}} (range {{ph.48.range}}); the 36 m
plan {{ph.36.cap}}; the diagonal plan {{ph.72d.cap}} although its routes cross fewer junctions ({{ph.72d.conf}} a trip
against the cube's {{conf.cube.0}}) and detour less ({{ph.72d.det}} against {{det.cube.0}}). On seed 1 the diagonal
plan's largest junction joins {{ph.deg72d}} streets.

**Exact, and worth checking first:** the cube's 300 streets are exactly the axis edges of the a = 72 candidates (their
total is 21,600 m, the whole road), and each is two axis edges of the a = 36 candidates. So keeping the grid was within
reach of the cut on both lattices.

**Agreement:** an implementation that differs in its random draws (sinks, noise) will grow different plans seed by seed;
we would call it reproduced if the medians keep the order: the cube first, the best grown plan above the flat city,
the diamond lattice and Kelvin's foam, and the diagonal plan below the 48 m plan despite its fewer junctions a trip.
The capacities themselves to within the seeds' range.

**Audited** (astra, 2026-12-18; cards c-astra-a11-growth, -signals and -delivery on the four-d board; report in
`audits/astra/four-d/c-bbb1af1edf08b/`). Reproduced: an independent solver and cut (Python, SciPy) matched all 24
plans street for street (final D within 8 × 10⁻¹⁶), the grid among the candidates exactly, every median, range and
route column of table 9, and all 28 replayed verdicts. Dropping any two seeds keeps the cube first and the 48 m plan
second in all 28 cases. Found, and changed:

- *Second among unbridged designs*: the cube with 25% of junctions bridged reaches ×2.25 (table 7). Said throughout.
- *The search*: the cube's capacity is from the extended search ×1–×8, the others ×0.1–×2.5; table 9's caption said
  "the same search". On the truncated search the cube/48 m ratio would be 1.35, not 1.51.
- *The lights are part of the design*: on the grid, seed 1 at ×2.261, reversing which of two phases goes first at
  {{v.a11_flip_nodes}} junctions turns a pass into a fail (2,076 trips finished against 1,881). One counterexample near
  the threshold; no median reverses. The loss of the grown plans belongs to the whole procedure (growth, cut, lights),
  and §8.3 now says so.
- *The growth as run*: for one sink, homes send at once, so a tube's flux is |E Q| over homes, not the E |Q| of pairs
  drawn one at a time that the code's comment claimed (corrected). Switching the two changes 73–108 of 450 pieces of
  the 48 m plans; doubling the step cap, 0–11. Every plan stopped at the 300-step cap, still changing (last change
  0.003–0.016); §8.3 and GROW now say so. The diagonal plan's largest junction is {{ph.deg72d}} streets on seed 1 and up
  to {{ph.deg72dMax}} over the seeds (above 12 arms the lights are assigned greedily).
- *Deliveries*: the slope test can pass a city that finishes fewer than 90% of the trips it starts (48 m, seed 2 at
  ×1.672: 1,603 started, 1,390 finished). Asking for 90% as well would hold the 48 m median to at most
  ×{{v.a11_strict48}}; the other designs were not rescored. The gloss in `steady.mjs` that read the slope as 90% is
  corrected; §8.1's statement of the rule was right.

---

## Not independent: values recorded by hand

These appear in the text but come from one instrumented run or a selftest's printed output, not from a recorded run:
the ring entry's measured t_c and t_f ({{v.ring_tc}} s and {{v.ring_tf}} s, the dice selftest, *roundabouts*), the
crown's clearance from other streets ({{v.crown_clearance_m}} m, same), the counts in one monocentric lock-up
({{v.lock_ring_entries}} cars at ring entries, {{v.lock_on_rings}} on the rings beside them), and the ramp foot's stopped
times ({{v.ramp_t_stopped}} s against {{v.ramp_t_elsewhere}} s). Two come from astra's audit of A11: the junctions
whose phase order flips a pass ({{v.a11_flip_nodes}}) and the 48 m plan's median under a 90% delivery screen
(×{{v.a11_strict48}}). Every model constant quoted above is checked against the
engine by the ledger (`test/paper.selftest.mjs`).

## Choices made after seeing results

- The **†** rule for borderline verdicts (within two standard errors of the 90% line, cars rising under 5% a minute)
  was written after the first re-run of table 4 showed the six-way grid failing at ×1 and passing at ×1.5. The tool's
  verdict is never changed by it; it only marks cells.
- **Table 7's steady test was changed after its first full run.** That run used the steady test above and gave its flat
  city (4 × 4, 16 blocks) and one Kelvin seed capacities at the floor of the search; the flat city at ×0.15 had six to
  nine cars on the road and failed only because it started 54 trips where 72 were expected. The test was replaced by
  the one in A8 before the run was repeated, and the first run was withdrawn (it is not in `data/runs/`). The 16-block
  flat city still locks at ×0.5 on the new test; it was replaced by the 64-block one, the cube's own blocks laid flat,
  which is the like-for-like baseline. A reader may well prefer to see the 16-block result too: it is a flat city with
  a quarter of the cube's blocks and so not comparable per block, which is why it is not in the table.
- **The cube's capacity was searched a second time.** In the main run {{cap.ceilN}} of the eight unbridged cube seeds passed
  every test up to the highest trial, {{cap.top}}, and the other {{cap.topFail}} failed only that trial (the ceiling,
  {{cap.ceil}}, was never itself tested), so its unbridged and 25% rows were searched again between {{caphi.lo}} and {{caphi.hi}} (`capacity-hi`), the
  same test and seeds, and the table takes those rows from it. Near the threshold a verdict is not monotone in the load:
  seed {{caphi.nm.seed}} passed {{caphi.nm.pass}} in the {{caphi.nm.passIn}} run and failed {{caphi.nm.fail}} in the {{caphi.nm.failIn}} (its capacity there, {{caphi.nm.cap}}, is what the
  table uses); {{caphi.nm.n}} of the eight seeds disagree between the runs one way or the other.
- **Table 7 reports medians**, chosen after the first run showed one seed of a design able to fall far below the rest;
  means and standard deviations are in the raw run.
- **The engine was changed after the first full set of runs, because of a test.** The ring test of A10, registered
  in advance, failed on its first run for two reasons found in the engine: a car let through a junction could be set
  down closer than s₀ behind the car ahead (queues discharged in a crush), and lane choice had no incentive, so through
  traffic crowded one lane. Both were fixed (the planned crossing and MOBIL's incentive, section 3), the fix checked by
  the dice selftest and by counting every car the engine would have set down too close (none in the ring runs), and
  every table was run again on the fixed engine; the earlier runs are withdrawn. The registered test was then run again
  unchanged; its result, failures included, is A10.
- **The engine was changed again during those re-runs, because of what they showed.** On the first fixed engine, ring
  cities on the patterns gridlocked within minutes (Kelvin's foam with rings at the peak finished 930 trips an hour,
  against 6,000 before). Traced to two artefacts of the crossing rule: at a give-way, a ring car standing because its
  exit was full counted as about to arrive, forever, so the entries behind it stayed shut; and on small rings a cycle
  of cars each waiting on the next could never start. Fixed (a held car's lane is waiting, not coming; a cycle of
  waits plans the queue ahead pulling away), and every run with roundabouts or the pull-away rule on the general
  engine was made again. The ring test and Table 1 cannot be affected (no give-ways; no car ever held; Table 1 runs
  on the grid engine) and were not rerun.
- **Section 8.3's run was designed after a probe.** Two seeds, six bisection steps from ×0.25 to ×8, μ = 0.8, 1 and
  1.5 on the 36 m lattice, 1 on 48 m, 0.8 and 1 on 72 m with diagonals. It had the 48 m plan at ×1.62 on both seeds.
  μ = 1 (Tero's) was kept because μ hardly mattered on 36 m and μ = 1.5 grows a tree. The three lattices of the
  registered run were the probe's. The probe is not in `data/runs/`; the registered eight-seed run moved neither of
  its verdicts. The sentence on why the diagonal plan loses (junction size or the rule's aim, not separated) and the
  remark that the grid was among the candidates were written after the run.
- **The ring test's theory side was corrected after its results.** The registration named the exact diagram Q, computed
  by the cell transmission model. At the step first used (0.1 s), with the startup calibration, that model's congested
  branch sat above the cuts' envelope T, which bounds Q from above (up to 8% at k = 0.1; `PREREG-MFD.md`, Addendum 3).
  With the warmed calibration it closes on T as the step shrinks ({{mfd.ctm.coarse}} at k = 0.07 with 0.1 s,
  {{mfd.ctm.fine}} at {{mfd.dt}} s). Appendix A therefore reports against T, and gives the model at {{mfd.dt}} s beside it. Every verdict is the
  same either way.
- Making the pull-away rule the setting for every design was decided before the re-runs, as the fix for comparing
  lights and rings under different kinematics; its effect on each table is reported either way.
