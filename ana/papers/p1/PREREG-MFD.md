# Pre-registration: the ring street against Daganzo & Geroliminis (2008)

Written before the test runs below were made, and committed so that its date is on record. Nothing here is to be
changed after the results are in; anything decided later goes in a dated addendum at the end.

## What is reproduced

C. F. Daganzo and N. Geroliminis, *An analytical approximation for the macroscopic fundamental diagram of urban
traffic*, Transp. Res. B 42(9) 771–781 (2008); working paper UCB-ITS-VWP-2008-3, the version followed (its section and
equation numbers). For a street of identical blocks with fixed-time signals and no turns, closed on itself, the
kinematic-wave model with a triangular fundamental diagram has an exact macroscopic fundamental diagram Q(k) (their
eq. 2), and their practical cuts (eqs. 3, 4a, 5a) give an upper bound T(k) ≥ Q(k).

## The theory side, already checked (not the test)

`ana/dice/js/mfd.js` traces the paper's observers (section 2.3) and computes Q independently by the cell transmission
model. Checks made before this file was written:

- with the paper's Table 1 parameters for San Francisco it gives w = 5.39 m/s (table: 5.4), γmax = 4 (table: 4), the
  forward observer's speed 6.98 m/s (table: 7.0) and capacity s·G/C = 0.175 veh/s (table: 0.175); for Yokohama
  γmax = 5 (table: 5);
- T ≥ Q at every density tried for both cities, T within 3.4% of Q, as the paper says of its approximation.
- (Differences: the paper's Fig. 6a shows tight cuts {2F, 4F, S, 1B} for San Francisco; ours are {3F, 4F, S, 1B}. Its
  Yokohama w is printed as 5.0 where its own recipe gives 4.81; its Yokohama γmax curve uses a speed from GPS data.)

## The test

**Street.** One street of the cube city (12 m tube) bent into a regular 48-gon so it closes, 72 m centre to centre
(the grid's block), each bend 7.5° (under the engine's 10° for a turn). **One lane each way** (the paper's single-lane
street; the second lane is left out, see *Why one lane*). Cars all go round one way and never park. Every junction
has the city's two-phase lights (the street's phase of 18 s green, 4 s lost, then 18 s and 4 s of the empty phase:
C = 44 s), all starting together (offset δ = 0). The paper's setting: pull-away crossing (ACCEL=1). 600 s to settle,
then 1,200 s measured. Flow q: crossings of junctions per junction per second. Density k: cars over 48 × 72 m.

**Parameters for the theory, by the paper's own recipe (section 4.2), not fitted to the test:**

- uf = IDM's v0 = 13.9 m/s; κ = 1/(L + s0) = 1/6.5 m; qm = IDM's equilibrium peak flow (1,742.6 veh/h);
  w = uf/(κ uf/qm − 1); s = qm.
- qB, "the simulated average queue discharge rate per lane from all the signals", measured on the same ring with a
  light at one junction only (a single bottleneck, Appendix A's long block: the flow at a density where its queue never
  clears is qB); G = qB·C/s (their §4.2, effective green); l = 72 m; C = 44 s; δ = 0.

**Densities.** k = 0.005, 0.01, 0.02, …, 0.14 veh/m (15 values), one run each.

**Agreement, decided now:**

1. The test ring's capacity, the largest q over the sweep, is within ±10% of Q's capacity.
2. Over the densities where Q(k) ≥ 0.2·max Q, the root-mean-square of (q − Q)/Q is at most 15%.
3. Control (no lights, same ring): at every density, q is within ±10% of IDM's equilibrium flow at that spacing
   (junctions alone do not take flow away).

Each is reported with its number whether it passes or fails, in the paper and in AUDIT.md, and a failure is
described rather than tuned away.

## Why one lane

While building the ring we found that the engine's lane choice sends through traffic to one lane: each car chooses the
lane whose path through the next junction is shortest and changes lanes only toward it (MOBIL's safety test is
modelled; its incentive to change for a faster lane is not). On the cube city at the realistic peak the busier lane of
a street-direction holds 82% of its cars (81% at twice the peak; 50% would be balanced). That is reported separately; a
two-lane ring would test it rather than the street and its signals.

## Exploratory runs made before this file (disclosed)

A two-lane ring, lit and unlit, at seven densities, while finding the lane problem above: lit capacity about
0.079 veh/s a lane over both lanes, unlit about 0.16–0.19. Those runs are not the test.

## Addendum, 2026-12-14: the results (after the test ran)

**Calibration.** One light on the ring: q = 0.1594 veh/s at every density from 0.02 to 0.10 (0.1591–0.1599), the long
block's single bottleneck as the paper's Appendix A has it. So qB = 0.1594 and G = qB·C/s = 14.49 s (nominal 18 s).
Theory parameters: uf 13.9, κ 0.1538, qm 0.4841, w 4.07 m/s, l 72, C 44, δ 0.

| k (veh/m) | ring | Q (CTM, triangle) | ring/Q − 1 |
|---|---|---|---|
| 0.005 | 0.0239 | 0.0241 | −1% |
| 0.010 | 0.0492 | 0.0496 | −1% |
| 0.020 | 0.0872 | 0.0982 | −11% |
| 0.030 | 0.1200 | 0.1425 | −16% |
| 0.040 | 0.1519 | 0.1581 | −4% |
| 0.050 | 0.1575 | 0.1558 | +1% |
| 0.060 | 0.1575 | 0.1489 | +6% |
| 0.070 | 0.1575 | 0.1365 | +15% |
| 0.080 | 0.1575 | 0.1212 | +30% |
| 0.090 | 0.1467 | 0.1048 | +40% |
| 0.100 | 0.1303 | 0.0883 | +48% |
| 0.110 | 0.1144 | 0.0721 | +59% |
| 0.120 | 0.0980 | 0.0556 | +76% |
| 0.130 | 0.0820 | 0.0395 | +107% |
| 0.140 | 0.0638 | 0.0230 | +178% |

1. **Capacity: passes.** Ring 0.1575 against Q's 0.1581 (−0.4%; tolerance ±10%).
2. **Shape: fails.** RMS of (q − Q)/Q over the 14 densities with Q ≥ 0.2 max Q is 43% (tolerance 15%). The free side
   holds; above k ≈ 0.07 the ring carries far more than the theory.
3. **Control: fails.** Unlit, against IDM's equilibrium flow: −9%, −7%, +11%, +15%, −35%, −23%, −1%, +22% at
   k = 0.01, 0.02, 0.03, 0.04, 0.06, 0.08, 0.10, 0.12. At 0.04 the ring carries 0.515 veh/s, above IDM's own peak
   (0.484).

**Diagnosis (after the results; explanatory, not a re-test).**

- *Not the triangle alone.* Solving the same ring with IDM's own equilibrium curve in the cell transmission model in
  place of the triangle brings the free side and capacity within ±5% up to k = 0.07 (−1, −1, −4, −3, +3, −1, −1, +5%),
  but the congested side stays above it: +18, +25, +29, +35, +44, +58, +86% at k = 0.08 … 0.14.
- *The pull-away crossing rule squeezes cars.* Under ACCEL=1 (the paper's setting) a car is let into a junction if the
  cars ahead on its exit lane, *each pulling away at IDM's acceleration*, will have left room. In a queue they do not
  pull away, and on leaving the junction the engine places the car 0.5 m behind the last one (IDM's s0 is 2 m). At
  k = 0.12, 99.9% of cars leaving an unlit junction and 69% leaving a lit one land less than 1.5 m behind the car
  ahead; flow unlit is 0.225 against IDM's equilibrium 0.183. Under the older rule (ACCEL=0) no car is squeezed (the
  closest is 1.8 m), but the junctions throttle flow: 0.090 unlit (IDM 0.183) and 0.041 lit (Q with IDM's curve
  0.068).
- *So:* the engine's free-flow and signal behaviour reproduce the paper to a few per cent, and its congested
  behaviour does not, in either crossing rule, for a reason found in the code. Every result of the paper that depends
  on queues (storage, locking, capacity near the threshold) is affected to an extent not yet measured.

## Addendum 2, 2026-12-14: the test on the fixed engine

The two faults above were fixed (commit fcea4ea5; `ana/dice/README.md`, *Roundabouts*, and the commit message say
how): MOBIL's incentive; a car is never set down closer than s0 (and each time it would be is counted); and the
crossing is planned by IDM behind the car ahead, booked by that plan and then driven by IDM, a car waiting short of
any zone a car booked earlier has not left. The registered test was then run again unchanged, as a recorded run
(`data/runs/mfdring.json`, `ana/dice/tools/mfdring.mjs`, clean tree at fcea4ea5; 10 min warm, 20 min measured).
Not one car was squeezed in any of the 34 runs.

**Calibration.** One light: 0.1687, 0.1968, 0.1991, 0.1770 veh/s at k = 0.02, 0.05, 0.08, 0.11. The queue never
clears at 0.05 and 0.08 (at 0.02 it does; at 0.11 it reaches back round the ring), so qB = 0.1980 (their mean) and
G = qB·C/s = 18.0 s, the nominal green (the old engine's 14.5 s was its throttled discharge). Other parameters as
before: uf 13.9, κ 0.1538, qm = s = 0.4841, w 4.07 m/s, l 72, C 44, δ 0.

| k (veh/m) | ring, lit | Q (CTM, triangle) | ring/Q − 1 | Q with IDM's curve (post hoc) | ring/Q − 1 | ring, unlit / IDM eq − 1 |
|---|---|---|---|---|---|---|
| 0.005 | 0.0247 | 0.0322 | −23% | 0.0322 | −23% | −0.2% |
| 0.010 | 0.0507 | 0.0663 | −23% | 0.0604 | −16% | +0.6% |
| 0.020 | 0.0897 | 0.1233 | −27% | 0.1087 | −18% | −0.1% |
| 0.030 | 0.1231 | 0.1730 | −29% | 0.1545 | −20% | +1.2% |
| 0.040 | 0.1553 | 0.1926 | −19% | 0.1844 | −16% | −0.3% |
| 0.050 | 0.1615 | 0.1792 | −10% | 0.1969 | −18% | +0.8% |
| 0.060 | 0.1617 | 0.1638 | −1% | 0.1969 | −18% | +1.0% |
| 0.070 | 0.1616 | 0.1474 | +10% | 0.1816 | −11% | +1.7% |
| 0.080 | 0.1610 | 0.1313 | +23% | 0.1655 | −3% | +2.1% |
| 0.090 | 0.1504 | 0.1147 | +31% | 0.1489 | +1% | +2.0% |
| 0.100 | 0.1338 | 0.0981 | +36% | 0.1323 | +1% | +1.8% |
| 0.110 | 0.1172 | 0.0820 | +43% | 0.1162 | +1% | +1.6% |
| 0.120 | 0.1007 | 0.0654 | +54% | 0.0989 | +2% | +1.2% |
| 0.130 | 0.0844 | 0.0489 | +73% | 0.0754 | +12% | +0.8% |
| 0.140 | 0.0489 | 0.0305 | +60% | 0.0448 | +9% | +0.3% |

1. **Capacity: fails.** Ring 0.1617 against Q's 0.1926 (−16.1%; tolerance ±10%).
2. **Shape: fails.** RMS of (q − Q)/Q over the 13 densities with Q ≥ 0.2 max Q is 34.6% (tolerance 15%).
3. **Control: passes.** Unlit, within 2.1% of IDM's equilibrium flow at every density (worst +2.1% at 0.08). Junctions
   alone no longer take flow away or add it.

**Diagnosis (after the results; explanatory, not a re-test).**

- *The congested side is now the theory's, given IDM's curve.* With IDM's equilibrium curve in the CTM in place of
  the triangle (as in the first addendum), the ring is within 3% of Q from k = 0.08 to 0.12, and +12% and +9% at
  0.13 and 0.14 (RMS 12.9% over the 13 densities). In the old engine that side ran +18% to +86% over the same curve.
  What remains of criterion 2's failure is the triangle's congested branch, which IDM's curve does not follow.
- *The free side and the capacity fall short because the theory's cars accelerate instantly.* With every light
  turning green together (δ = 0), the theory's lone car passes four lights a cycle (at 0, 5.2, 10.4 and 15.5 s, the
  fifth at 20.7 s after the 18 s green), 288 m in 44 s, 6.55 m/s. An IDM car from a standstill (a = 1.5 m/s², tapering as
  it nears v0) reaches the next lights at 10.2 and 15.6 s and the fourth at 20.8 s, after the green: three lights a
  cycle, 216 m in 44 s, 4.91 m/s. The ring's lone cars average
  5.04 m/s (q/k at k = 0.005). The old engine's lone cars were as slow (4.9 m/s); its free side matched only because
  its throttled discharge made G 14.5 s, which also leaves the theory's car three lights a cycle. Blocks of 72 m are
  short against the distance a car needs to reach full speed (64 m even at a constant 1.5 m/s²; IDM takes 148 m to
  reach 99% of v0); Daganzo and Geroliminis's streets had blocks of 123
  and 154 m. A run with a = 6 m/s² (IDM's equilibrium curve does not depend on a) is not a clean test of this,
  because the recipe's G then comes out above the green (qB 0.259 against s = qm gives 23.6 s); it is not used.
- *So:* the engine now reproduces the kinematic-wave theory where the theory and the car model agree (the unlit
  control; the congested branch given IDM's curve), and departs from it where the theory idealises the car (instant
  acceleration on short blocks). Criteria 1 and 2 are reported as failed, with this reason.

## Addendum 3, 2026-12-14: the theory side corrected (after the results)

Addendum 2 took Q from the cell transmission model at a step of 0.1 s as the exact diagram. It is not: the CTM is first
order, and its queues' back edges diffuse, which lifts its congested branch above the variational cuts and brings it
down only slowly as the step shrinks (`data/mfd-theory.json`, `conv`):

| k | T (cuts) | CTM, dt 0.1 | 0.05 | 0.025 |
|---|---|---|---|---|
| 0.05 | 0.1731 | 0.1793 (+3.6%) | 0.1779 (+2.7%) | 0.1763 (+1.8%) |
| 0.07 | 0.1404 | 0.1474 (+5.0%) | 0.1453 (+3.5%) | 0.1436 (+2.3%) |
| 0.10 | 0.0913 | 0.0983 (+7.7%) | 0.0962 (+5.4%) | 0.0945 (+3.5%) |

Since the cuts are an upper bound on the exact Q, the CTM above them is the CTM's error. The theory side is therefore
now T, the lower envelope of the practical cuts, which is how Daganzo and Geroliminis state the result; the CTM at
0.025 s is kept beside it as the independent check, and IDM's-curve Q (post hoc, as before) is the CTM at 0.025 s with
IDM's equilibrium curve. `ana/papers/p1/mfdtheory.mjs` computes all of it from `data/runs/mfdring.json` (unchanged:
the same run as Addendum 2) and refuses to be used against a different run. The paper's Appendix A and Table A1 report
it.

**The criteria against T.** Capacity: the ring's 0.1617 against T's 0.1977 (its peak, at k = 0.035): −18.2%, fails (it
was −16.1% against the CTM at 0.1 s). Shape: RMS of (q − T)/T over the 13 densities where T ≥ 0.2 of its peak is 44.5%,
fails (34.6% before). Control: unchanged, passes (within 2.1% of IDM's equilibrium everywhere). Every verdict is the
same as in Addendum 2. Against IDM's-curve Q at 0.025 s the ring is within −2.5% to +1.3% from k = 0.08 to 0.12, +8.4%
and +8.3% at 0.13 and 0.14 (RMS 12.8% over the sweep); the diagnosis of Addendum 2 stands.

**A later engine change.** Commit 4d0850b3 changed two things in the crossing rule after this run: a held car's lane
counts as waiting, not coming, at a give-way, and a cycle of cars each waiting on the next plans the queue ahead pulling
away (`ana/dice/README.md`, *Roundabouts*). Neither can act on this ring: it has no give-ways, and with one lane every
movement shares no zone with another lane's, so no car's plan is ever refused and no car is ever held. The run stands.

## Addendum 4, 2026-12-15: the warm-up was never applied (a correction, after the audit)

The auditor (astra, card c-759bf305f6f7a; [ring.md](https://github.com/minormobius/agent01/blob/672cacf10ccc7b971e153486d041ac9f79131116/audits/astra/four-d/c-070540fa970e9/ring.md))
found that every run reported in addenda 1–3 skipped the registered 600 s of settling. `mfdring.mjs` forked its
workers with `--job <json>` but parsed argv the same way in parent and child, so a worker read the JSON string as
`warm` (NaN; `0 < NaN` is false, so the warm-up loop never ran) and fell back to the default `run`. The parent recorded
`4 600 1200` in the run file, so nothing in the output showed it. Startup counts reproduce all 34 archived flows
exactly; the defect is in the launcher only (the A3–A5 tools step their own loops).

Fixed in commit ab35e4ac: the durations travel in the job payload, non-finite durations are refused, and each record
carries `warm`, `run`, `warmTicks` and `runTicks` (checked first with a non-default pair, 30/60 s: 151/300 steps).
Rerun on the current engine with the registered settings; every record shows 3001/6000 steps (the extra warm step is
floating-point accumulation of 0.2 s). Nothing in the test, its thresholds or the theory's recipe changed.

The outcome changes. With the warm-up, the one-light calibration is qB ≈ 0.1591 cars/s (G ≈ 14.5 s, against 0.1980
and 18.0 s from startup), the lit ring's peak 0.1575 cars/s, and so:

- **criterion 1 (capacity within ±10%) passes**, about −1% (it failed at −18%);
- **criterion 2 (RMS ≤ 15%) still fails**, about 46%;
- **criterion 3 (the unlit control within ±10%) still passes**, worst about +2%.

Both explanations given in addenda 1–3 are withdrawn. With G ≈ 14.5 s the theory's instant car passes three lights a
cycle, as an IDM car does, so the free side's shortfall is not acceleration; and with the warmed calibration the ring
lies some 20–49% above the kinematic-wave diagram with IDM's curve from k = 0.08 to 0.12, so the near-agreement that
diagnosed the congested side was an artefact of the startup calibration. The residuals' cause is open. The exact
numbers are in `data/mfd-theory.json` and Appendix A, which the build checks against this run.

Two readings of that file, added when it was regenerated from this run. The three lights an IDM car passes are counted
in the lights' full 18 s of green; inside G ≈ 14.5 s alone it would pass two (it reaches the second at 10.2 s, the
third at 15.6 s). And Addendum 3's table no longer describes the CTM: with the warmed G it closes on T as the step
shrinks, from below at k = 0.05 and 0.07 and from above at 0.10, within 0.3% at 0.025 s. T stays the theory side.
