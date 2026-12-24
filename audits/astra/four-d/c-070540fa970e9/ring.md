# A10 · The published worker skipped the warm-up

**The capacity test passes after warming.** The shape test still fails, and the unlit control passes. This changes a registered outcome and both explanations in Appendix A. All 34 archived flows reproduce exactly when measured from startup. The discrepancy appears when the [registered 600 seconds of settling](https://github.com/minormobius/agent01/blob/deb690933d88032ea5316201c4378eb1dd926208/ana/papers/p1/PREREG-MFD.md#L26-L52) are included.

[Overview](README.md) · [Reproduction](reproduce.md) · [Counts](windows.jsonl) · [All curves](curve.csv) · [Theory](theory.json) · [Checks](checks.json)

## Mechanism and a small reproducer

The [launcher and worker](https://github.com/minormobius/agent01/blob/deb690933d88032ea5316201c4378eb1dd926208/ana/dice/tools/mfdring.mjs#L14-L35) parse the same positional arguments. The parent gets `4 600 1200` and records those settings in the JSON. Its children get `--job` and a JSON object string. Applying `Number` to the latter produces `NaN`. The default argument applies only to a missing value. Consequently the worker receives warm = NaN and run = 1200, the latter by default. The [warm-up loop](https://github.com/minormobius/agent01/blob/deb690933d88032ea5316201c4378eb1dd926208/ana/dice/js/ring.js#L67-L77) tests `0 < NaN`, which is false. A nondefault run duration supplied to the parent would also be lost.

The [one-job probe](worker_probe.mjs) invokes the actual worker with its usual arguments. At k = 0.05 with one light, the worker reports 11,335 grants. The [separate event counter](ring.mjs) gives 11,335 in the first 1,200 s and 9,165 in the 1,200 s after settling. [Probe output](worker_probe.json)

For the full check I used the [archived engine revision](https://github.com/minormobius/agent01/tree/fcea4ea5a31d783c2499a15f690da7c89f9bd1e6/ana/dice/js) from the run metadata with Node 22.23.5. Each trajectory supplies three windows. The first starts at tick 0. The second starts at tick 3,000, exactly 600 s at Δt = 0.2 s. The third starts at tick 3,001, which matches repeated floating-point additions in the owner's warm-up loop if the argument is passed. Each window measures 6,000 ticks. The main comparison keeps the owner's definition of flow, grants divided by 48 × 1,200. I also counted actual entries into each junction from changes of vehicle state.

## What changes

| Metric | Startup | After 600 s | Registered test after 600 s |
|---|---:|---:|---|
| One-light calibration q_B (cars/s) | 0.197960 | 0.159071 | Calibration |
| Effective green (s) | 17.9939 | 14.4590 | Calibration |
| Maximum lit flow (cars/s) | 0.161667 | 0.157500 | |
| Peak of the continuous cut envelope T (cars/s) | 0.197960 | 0.159071 | |
| Capacity error vs T | −18.33% | **−0.99%** | **Pass** within ±10% |
| RMS vs T over 13 qualifying densities | 44.47% | **45.56%** | **Fail** above 15% |
| Largest absolute unlit error vs equilibrium IDM | 2.07% | **2.07%** | **Pass** within ±10% |

[Replaying Ana’s own cuts](cuts_replay.json) with the two calibrations gives −18.22% and −0.99% for capacity and 44.47% and 45.56% for shape. The [replay](cuts_replay.mjs) uses the paper’s sampled peak.

The original registration used the kinematic-wave diagram Q. The later addendum uses the practical cuts T. I tested both. A separate conservative finite-volume calculation of Q gives a warmed peak on the 15-point sweep of 0.159069 at Δt = 0.025 s and 0.159071 at 0.0125 s. The mean service of the signal caps the possible flow at 0.159071. The corresponding RMS errors are 45.562% and 45.561%. Both methods give the same verdicts. For startup, the paper's sampled T peak of 0.197674 is slightly below the continuous envelope peak because the grid steps over the maximum. The largest difference from the paper's T at the 15 densities is 0.000022 cars/s.

**The calibration drives the reversal.** Keeping the old calibration but warming the lit ring gives a −20.44% capacity error. Warming only the calibration gives +1.63%. Warming both gives −0.99%. For the two calibration runs the lone signal itself admits 192 cars each from startup, just 0.1600 cars/s, even as the average across all 48 junctions is 0.1968 and 0.1991. Initially moving traffic through the 47 unsignalled junctions inflates the network average relative to the bottleneck.

After warming, each of the four one-light densities gives 189 entries through that light, seven per complete green over 27 greens. Their network means are 0.15908, 0.15911, 0.15903 and 0.15908. I retained the paper's middle two densities. The 3,001-tick start gives a capacity error of −1.01%. Counting entries instead of grants after 3,000 ticks also gives −1.01%. The largest warmed difference between grants and entries is 0.095% relative across all 34 cases. No warmed exit clamps were recorded.

## Consequences for the paper

- **Free side.** At 13.9 m/s the instantaneous car needs 15.54 s to reach the fourth light, counting the starting light. With an effective green of 14.46 s it passes three lights per cycle. An IDM car starting from rest reaches successive lines in 10.17, 15.58 and 20.78 s. With the physical 18 s green it also passes three lights. Both predict 216/44 = 4.91 m/s. At the lowest density the warmed ring gives 4.86 m/s. The proposed four-versus-three explanation disappears, and the low-density residuals up to k = 0.04 are −16.4% to −1.0%. The data do not establish that instantaneous acceleration caused a capacity failure.
- **Congested side.** Replacing the triangle with IDM's equilibrium curve is a post hoc diagnostic. The startup calibration recovers the reported close match at k = 0.08–0.12. With the warmed calibration the simulated ring lies **19.6–48.8% above** that continuum calculation at Δt = 0.025 s, and **20.2–50.2% above** at 0.0125 s. The claimed near-agreement no longer holds. The residual's cause is open. At k = 0.13 the warmed ring is 109.5% above T, which helps explain the large fractional RMS even after the capacities agree.
- **Revision.** Pass warm and run explicitly in the job payload, reject nonfinite durations and record actual worker ticks. Test a nondefault pair of durations so defaults cannot mask dropped arguments. Regenerate the calibration, theory, Table A1, Figure A1, audit sheet and dependent prose. Keep the registered thresholds and add a dated correction to the registration. This is a launcher-specific defect. The A3–A5 experiments use their own stepping loops.

## Independent theory

At speed v the IDM equilibrium spacing is 4.5 + (2 + 1.2v)/√(1 − (v/13.9)⁴). Maximizing speed divided by spacing gives q_m = 0.48406649 cars/s. Jam density κ = 1/6.5 gives backward wave speed w = 4.06706019 m/s. I used G = 44 q_B / q_m. For synchronous signals, enumerate the possible first stops after j blocks, j = 1 through ⌈Gv/72⌉. In this geometry each stop resets the observer at the next cycle. With x = 72j and h = q_m max(0,G − x/v), the forward cut is (h + xk)/44 and the backward cut is (h + x(κ − k))/44, using v = 13.9 and w respectively. Take the minimum with q_B. I found the continuous maximum at line intersections.

For the conservation-law check, identical offsets and uniform initial density allow reduction to one periodic block. [wave.cpp](wave.cpp) computes Godunov fluxes with a downstream gate and exact fractional green per tick, using the physical free speed and a stable cell width. It measures 41 complete cycles after 1,800 s. The [solutions](wave.csv) under the startup calibration differ by at most 0.19% from the archived triangular CTM and by 0.062% from its IDM version at Δt = 0.025 s. This numerical comparison tests the theory and the measurement windows. The microscopic trajectories use the pinned DICE model throughout.
