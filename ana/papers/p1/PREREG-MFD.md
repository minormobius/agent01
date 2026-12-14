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
