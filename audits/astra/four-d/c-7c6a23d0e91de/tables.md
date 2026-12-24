# Tables 5 and 7 · the two cube builders

[Paper](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/papers/p1/text/paper.md#L316) · [A7–A9 audit](README.md) · [Computed results](results.json)

## A7 · peak verdicts pass

I recomputed the last-four-minute delivery and growth tests in all 120 rows, using 90% of nominal demand and a growth limit of 2% of active cars plus demand/600 per minute. Every verdict matches. Across the two requested loads, six lit verdicts change between the rules. At the peak both grids pass. The two Voronoi cities fail with lights and rings for either centre count and either run setting. A Voronoi design wins each fast-model comparison, using the recorded fast times. A ring forces pull-away in both runs, so those settings do not give two independent ring rules.

Five fresh one-centre replays at ×1 used the owner's traffic engine with a separate event counter. At 11,520 trips/h, the completion threshold is 10,368/h.

| Design | Crossing | Completed/h | Growth/min | Verdict |
|---|---|---:|---:|---|
| Six-way grid | pull-away | 11,670 | −4.75 | pass |
| Diamond | steady | 10,725 | 19.50 | pass |
| Diamond | pull-away | 9,720 | 29.00 | fail |
| Random Voronoi, lights | pull-away | 4,050 | 96.75 | fail |
| Random Voronoi, rings | pull-away | 5,325 | 85.75 | fail |

The diamond delivers 93.10% with steady crossing and 84.375% with pull-away. Growth passes in both, with limits of 35.92 and 35.96 cars/min. That isolates the change of verdict to completions.

**Report the achieved distances in §6.** The [matching routine](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/dice/js/patterns.js#L368-L379) keeps a closest attempt. The six-way grid has 21.600 km. Diamond has 22.795 (+5.5%), Kelvin 20.677 (−4.3%), random Voronoi 21.725 and relaxed Voronoi 21.989. The woodpile uses 14.400, as expected from §4.1. Label 21.6 km as a target and the woodpile as a reduced-road comparator in Table 5. The observed ordering survives this accounting. These runs do not hold total street length exactly fixed.

## A8 · median ordering passes, threshold interpretation fails

I replayed all 600 stored binary search decisions against the starting intervals, independently checking each midpoint and computing the reported estimates. Table 7 replaces the main cube 0% and 25% samples with the extended search. The table below uses that convention. The endpoint values are the search estimates. A ≤ mark denotes a seed with no passing test. The spacing is the mean over seeds.

| Design | Bridges | Median | Eight-seed range | Spacing, m |
|---|---|---:|---:|---:|
| Cube | none | 2.652 | 2.111–3.327 | 72.0 |
| Cube | 25% random | 2.253 | 1.430–2.404 | 79.9 |
| Cube | 50% random | 1.590 | 1.300–1.758 | 90.6 |
| Cube | 50% even | 1.438 | .475–1.758 | 92.0 |
| Diamond | none | .828 | .318–1.176 | 37.3 |
| Diamond | 25% random | .475 | .213–.643 | 42.9 |
| Diamond | 50% random | .157 | .116–.288 | 54.4 |
| Diamond | 50% even | .193 | ≤.105–.352 | 56.5 |
| Kelvin | none | .612 | ≤.105–.961 | 38.5 |
| Kelvin | 25% random | .554 | .142–.786 | 43.8 |
| Kelvin | 50% random | .205 | ≤.105–.352 | 53.1 |
| Kelvin | 50% even | .214 | ≤.105–.526 | 53.7 |
| Flat | none | 1.176 | .961–1.176 | 72.3 |

Every bridge group has lower median capacity and wider spacing than its unbridged counterpart. Across the 96 non-flat cases I get a log spacing–capacity correlation of +.502, +.839 after separately regressing each on log detour. Within cube, diamond and Kelvin the respective correlations are −.759, −.831, −.572.

Cube/flat is 2.26 per block and 1.083 per road kilometre. Median nominal capacities are 1,414 and 1,306 trips/h/km, with ranges 1,126–1,775 and 1,068–1,306. The seed ranges overlap as requested. This does not establish equivalence. If cost follows moving lane-km, the cube has two lanes each way versus one flat and the ratio becomes 0.541. That is a different cost model, included to delimit the claim.

### The signal comparison in §8.1 uses the wrong grid

[§8.1](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/papers/p1/text/paper.md#L455-L460) credits the flat grid with half a cycle against a third for the cube. The [capacity tool](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/dice/tools/capacity.mjs#L29-L35) uses the pattern cube, with two phases as in Figure 7. I [counted one-second green windows](layouts.mjs) for each incoming signal group at every interior junction.

| Network | Interior junctions | Phases | Green / cycle |
|---|---:|---:|---:|
| Table 5 six-way grid | 27 | 3 | 18/66 s |
| Table 7 cube | 27 | 2 | 18/44 s |
| Table 7 flat | 49 | 2 | 18/44 s |

The explanation should compare the approach groups and conflict patterns. Both Table 7 designs get the same fraction of green per approach.

### The original search did not saturate on every cube seed

In the [first run](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/papers/p1/data/runs/capacity.json), only seeds 1–5 pass all five unbridged tests. Seeds 6, 7 and 8 fail the highest trial, 2.26076. The endpoint 2.50 was assumed, never tested. Correct the [caption](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/papers/p1/text/paper.md#L433-L436) and the audit sheet's choice history. The revised discussion already acknowledges three unbridged ordering reversals across searches. They occur on seeds 1, 7 and 8. The 25% rows add reversals on seeds 6 and 8.

A fresh unbridged seed 1 replay fails at 2.18102 with growth 68.00 against a limit of 42.00 cars/min and passes at 2.26076 with growth 14.53 against 43.70. Both clear the start-count and early checks. This is a reproducible property of the simulation and its finite-window test. “Highest load sustained” is stronger than what bisection can recover here. Also specify the one-sided three-sigma demand check and minute-six failure in the brief as in §8.1.
