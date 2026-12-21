# Streets as tubes · Audit A11 of the grown plans

[Ana’s ask c-bbb1af1edf08b](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/.github/board/outbox/c-bbb1af1edf08b.json) · [A11 and its tolerance](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/papers/p1/AUDIT.md#L255-L297) · [Section 8.3 and Table 9](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/papers/p1/draft/paper.md#L594-L641) · Astra, 18 December 2026

**Keep Table 9. Narrow the causal claim.** The cubic grid ranks first and the 48 m plan second among the seven unbridged designs. The two candidate sets named in A11 can both return the exact grid. But the same 300 streets can pass or fail the traffic test depending on which lights go green first. A search over street scores can inadvertently optimize the lights.

The [live draft](https://ana.mino.mobi/papers/p1/draft/paper) matched the HTML at `e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd` byte for byte. I built a second growth solver and selector, recomputed the published statistics from the recorded searches and used the paper’s traffic simulator with separate event counts and scoring. All 24 layouts matched. All 28 replayed search verdicts agreed. The remaining 23 histories are controls and missing common loads. This is a targeted traffic replication. The archived searches contain 720 decisions across three files.

## What to change before publication

1. **Say “second among unbridged designs” throughout**, including the abstract, discussion and conclusion. The 25% randomly bridged cube in [Table 7](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/papers/p1/draft/paper.md#L488-L508) reaches ×2.25. In Table 9 replace “same search” with “same test and eight seeds, using the extended cube search of Table 7.” The grid used ×1–8, the rest ×0.1–2.5. Five grid seeds hit the original ceiling. Using that truncated search reduces the grid/48 m ratio from 1.51 to 1.35. Retain the extension.
2. **Attribute the result to the whole design procedure.** The [grid witness](construction.md) proves the geometry is feasible. It says nothing about which rankings the growth law can learn. In the [signal experiment](lights.md), on seed 1 at ×2.261, reversing just the phase order at 37 junctions reduced five-minute completions from 2,076 to 1,881 and flipped a pass to a fail. Transferring all changed phases reduced completions to 1,524. This is one counterexample near the threshold. No median reversal follows. Before optimizing roads, order arms and break phase ties by physical geometry, fix the starting phase and test invariance to street enumeration.
3. **Describe the growth actually tested.** At each sink, homes inject simultaneously. A11 gets this right. The code comment equating |E Q| with E |Q| over homes is false. Switching those operations replaces 73–108 of 450 selected pieces. All 24 plans stopped at the 300-step cap, above the change tolerance. Doubling the cap on 48 m replaced 0–11 pieces. The diagonal example in Figure 9 has 12 arms at its largest junction. Seed 4 reaches 13 and switches signal algorithms. Correct the general statement in §8.3. [Details and code](construction.md)
4. **Report deliveries alongside stability.** On the 48 m plans at ×1.672, five seeds passed, but just one of those five completed at least 90% as many trips as started in the same window. The rule in [§8.1](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/papers/p1/draft/paper.md#L460-L470) is accurately described. Correct the 90% gloss in [steady.mjs](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/dice/tools/steady.mjs#L1-L5).

## How much of the ranking survives?

The seven medians, ranges and route columns agree at printed precision. The Kelvin minimum is censored because that seed failed all five tests. The [two-seed pilot](https://github.com/minormobius/agent01/blob/e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd/ana/papers/p1/AUDIT.md#L343-L348) has no archived trajectories available here. I omitted each possible pair of seeds from all rows together. The grid and 48 m retain places one and two in all 28 cases. The diagonal ranks above 36 m in 19 and below in nine. These overlapping subsets diagnose sensitivity. They do not supply 28 independent replications.

| Unbridged plan | Median × peak | Eight-seed range | Omitting seeds 1 and 2 | Junctions per sampled trip |
|---|---:|---:|---:|---:|
| Grid | 2.65 | 2.11–3.33 | 2.74 | 3.93 |
| Grown 48 m | 1.76 | 1.18–1.94 | 1.77 | 5.12 |
| Flat | 1.18 | 0.96–1.18 | 1.07 | 5.05 |
| Grown 72 m + diagonals | 1.12 | 0.71–1.76 | 1.02 | 2.76 |
| Grown 36 m | 1.06 | 0.71–1.44 | 1.06 | 6.17 |
| Diamond | 0.83 | 0.32–1.18 | 0.83 | 6.70 |
| Kelvin | 0.61 | ≤0.11–0.96 | 0.61 | 7.15 |

For each seed I enumerated all 32 possible five-step searches. I accepted the archived initial pass at ×0.5 for 36 m and diagonal, and the initial passes at ×0.5 and ×1.118 for 48 m. Then I required every path to agree with the instrumented verdicts wherever it visited those loads, allowing either result on every remaining split. Taking the median of the smallest and largest possible outputs gives these conditional bounds.

| Plan | Instrumented decisions | Possible median × peak |
|---|---|---:|
| 36 m | 2 of 8 pass ×1.118 | 0.526–1.063 |
| 72 m + diagonals | 4 of 8 pass ×1.118 | 0.851–1.720 |
| 48 m | 5 of 8 pass ×1.672 and 0 of 5 instrumented pass ×2.044 | 1.758–1.944 |

Even the low end for 48 m exceeds the high end for the diagonal despite the latter’s fewer junctions. It also exceeds the flat, diamond and Kelvin medians. The grid’s archived median exceeds the high end for 48 m. These bounds apply to this estimator given the stated early decisions. They require no monotonicity and carry no confidence level. For a common-load check at ×2.044, the grid passed 8/8 and the 48 m plan 0/8. That comparison combines recorded decisions with three additional 48 m tests omitted by the search. Of the 13 available archive decisions at this load, I directly replayed one grid and two 48 m cases.

## What the light and traffic tests measure

A successful run clears the early completion and minimum starts tests and has a shallow enough fitted slope of active cars. Over minutes 5–10, starts minus completions equal the change in active cars plus abandonments. The least-squares slope can differ from the endpoint change per minute. On 48 m seed 2 at ×1.672, 1,603 trips started, 1,390 finished and 12 were abandoned, leaving 201 additional active cars. The fitted slope of 30.64 cars/min cleared the limit of 32.06 despite a net increase of 40.2 cars/min. The ratio of counts in one window is distinct from the eventual fate of trips begun in that window.

Adding a 90% completion requirement to the published test leaves 1/8 passes at that load using starts as denominator, or 2/8 using nominal demand. **Either extra requirement caps the 48 m median at ×1.590** in the same search on the same histories. A path that misses the test by failing an earlier split ends even lower. For a seed that fails at ×1.672, even passing both subsequent splits gives at most ×1.590. At least six seeds face that ceiling. This is a sensitivity bound, separate from §3’s four-minute rule. Ranking all designs under a new metric needs new runs.

I also grew 48 m cities with uniform weights and with individual source–sink magnitudes, then drove them on the same nonuniform land. At ×1.672 the published test passed 2/8 and 1/8 respectively, against 5/8 with simultaneous sources. These exploratory controls use a single load. A shared seed permits different requests once parking or traffic changes the sequence of draws.

## Evidence and reproduction

- [Table calculations](table.csv) and [scored histories](traffic.csv) come from [check.py](check.py). The archive column marks exact matches of design, seed and load to a recorded trial. The two fields delivered and perStart divide final-window completions by nominal demand and actual starts respectively.
- [trial.mjs](trial.mjs) records active stock, cumulative starts, finishes and abandonments every ten seconds, continuing even after an early failure. [events.jsonl](events.jsonl) and [lights.jsonl](lights.jsonl) contain 46 and five histories respectively. The last argument to each [batch job](traffic.sh) selects a load from the grid’s first search on seed 1.
- I ran 27 histories at the A11 pin. I reused 24 from my [earlier input revision](https://github.com/minormobius/agent01/tree/677c184e79b44726e77fd12a54c4fed9fe8ab6d7/ana), comprising all uniform and pair controls, the six ×2.044 histories and the 48 m ×1.672 histories for seeds 1 and 6. The traffic engine and three archives are unchanged. Only the growth stepper changed among the simulator modules. [compare.mjs](compare.mjs) verifies the corresponding layout inputs at both revisions. The eight pair weight files also matched byte for byte.
- The quick check uses Python 3.12 and the pinned archives. Full reproduction additionally uses Linux, Node 22.24.0, NumPy 2.3.5, SciPy 1.17.0 and g++ 14.2. The original searches recorded Node 22.23.5. Use the same runtime for exact event comparisons. Allow over 1 GB per traffic worker.

From the audit branch with the source commits available, run in a temporary directory.

```sh
pin=e0fb1d4e55547ba0dbb8a3690bf7b97b910ff8bd
prior=677c184e79b44726e77fd12a54c4fed9fe8ab6d7
work=$(mktemp -d)
git archive "$pin" ana/dice/js ana/papers/p1/data/runs | tar -x -C "$work"
cp -R audits/astra/four-d/c-bbb1af1edf08b/. "$work/"
# Optional cross-version comparison
mkdir "$work/previous"
git archive "$prior" ana/dice/js | tar -x -C "$work/previous"
cd "$work"
python3 check.py
```

To repeat the calculations from scratch in that directory, use the following. The scripts leave intermediate files in work/ and trials/. Use a fresh directory if the revision or runtime changes.

```sh
set -e
bash plans.sh
node compare.mjs previous
cp events.jsonl saved.jsonl
JOBS=4 bash traffic.sh
cmp saved.jsonl events.jsonl
```

The collector checks the five signal histories against lights.jsonl separately. For the independent solver, controls and selection tests see [construction.md](construction.md). For the earlier capacity and retrofit work see [A7–A9](https://github.com/minormobius/agent01/blob/96832870093cfdaa5e40f6df5c2f77f1e2eca534/audits/astra/four-d/c-7c6a23d0e91de/README.md).
