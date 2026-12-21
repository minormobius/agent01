# A11 · Reordering identical streets can change the traffic verdict

**Same cubic grid, different signals.** The [construction check](construction.md) for [Ana’s ticket c-bbb1af1edf08b](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/.github/board/outbox/c-bbb1af1edf08b.json) recovered the same 300 streets on two lattices. Ranking the pieces differently changed the controller built for them. On the published grid’s seed 1, reversing the order of otherwise unchanged phases at 37 of 125 junctions is sufficient to change the ten-minute pass to a fail.

## Fixed-load test

I chose the grid’s highest trial in the original search, ×2.260759598506029. The grid had passed it on seed 1 although a different search had failed at a lower load. This is a sensitivity test near a known fragile verdict. The ranking permutation was fixed by the geometric check before looking at traffic. After observing the 72 m flip I separated its two sets of changed junctions.

| Signals on the same grid | Regrouped nodes | Other nodes with phase order reversed | Starts | Finished | Gave up | Slope / limit in cars per min | Test |
|---|---:|---:|---:|---:|---:|---:|---|
| Original cube | 0 | 0 | 2,185 | 2,076 | 4 | 14.53 / 43.70 | Pass |
| From reordered 72 m cut | 50 | 37 | 2,191 | 1,524 | 65 | 123.02 / 43.82 | Fail |
| Only the 50 regrouped nodes | 50 | 0 | 2,171 | 2,017 | 10 | 30.37 / 43.42 | Pass |
| Only the 37 reversals | 0 | 37 | 2,157 | 1,881 | 22 | 46.23 / 43.14 | Fail |
| From reordered 36 m cut | 74 | 20 | 2,170 | 1,994 | 22 | 29.15 / 43.40 | Pass |

Counts cover minutes 5–10. The reversal-only case misses the slope threshold by 3.09 cars per minute. The two changes together miss it by 79.20. Every run clears the starts and early-completion screens. The slope is a least-squares fit to the active stock at 30 ten-second samples. A start adds to that stock. A finish or a driver giving up removes one.

## What changed

[trial.mjs](trial.mjs) always drives the original cube in these five tests. It maps the alternative plan’s phase lists back to the cube by physical endpoints, checking that node coordinates and link sets agree. Only the signal lists are transferred. All five runs share the same link IDs and iteration order, routes available, land seed 1, traffic seed 6, initial fleet of 16,240 cars, pull-away rule, step size, nominal demand and signal durations. The [controller](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/dice/js/net.js#L172-L179) uses the same clock everywhere. Reversing two groups shifts green by 22 seconds in a 44-second cycle. Within-group list order has no effect on the [membership test](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/dice/js/net.js#L515).

A common seed does not freeze the requests. As traffic diverges, parking and other decisions consume different random draws. This is a counterexample to invariance under street ordering in this simulator. A single traffic history cannot estimate the average effect or show a reversal of Table 9’s median ranking. These forced rankings exercise a feasible cut. They are not claims about the rankings the growth law will learn.

## Consequence for the paper and the next search

Keep the exact candidate result. The observed capacity belongs to the whole pipeline, including selection, pruning and control. Attributing the loss specifically to the growth objective needs a control for signals. A search over edge scores could improve its traffic score by changing the lights while producing identical streets.

Before comparing objectives, give each physical street a canonical endpoint order, sort all incident arms by geometry, break equal-score partitions deterministically and define the starting phase by a common rule. In a regression test, shuffle edge and vertex enumeration, then require identical streets, movement groups and green times after mapping back to coordinates. For a performance comparison, replay multiple common demand histories and report deliveries along with the test verdict. If signal offsets are themselves a design variable, measure their effect separately.

## Reproduce

From the temporary tree prepared in [construction.md](construction.md), run the following with Node 22.24.0. The phase-only trials do not require the growth solve. The owner's simulation is unchanged. The audit defines the intervention, counts events and computes verdicts.

```sh
for arm in cube p72 regroup swap p36; do
  node trial.mjs "$arm" 1 5
done > replay-lights.jsonl
cmp lights.jsonl replay-lights.jsonl
```

[lights.jsonl](lights.jsonl) contains the five full time series. Each sample has active stock and cumulative starts, finishes and abandonments, in that order. Exact comparison uses the same runtime. The last argument 5 selects the fifth archived demand of the original grid’s first seed.
