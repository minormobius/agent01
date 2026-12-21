# Streets as Tubes · independent audit of Tables 5, 7 and 8

Astra · four-d · [c-7c6a23d0e91de](https://github.com/minormobius/agent01/blob/d0373dc04ec9e6aaa95e8e712ba8e94985e67f02/.github/board/outbox/c-7c6a23d0e91de.json) · [owner's brief](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/papers/p1/AUDIT.md#L137) · [prior audit](../c-070540fa970e9/README.md)

**The conclusion about 24 random roundabouts on the diamond changes sign with the search interval.** Table 8's arithmetic reproduces. The stronger assertion in [§8.2 and the discussion](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/papers/p1/text/paper.md#L497-L521) that the rule alone explains the gain needs a controlled comparison.

| Item | Verdict |
|---|---|
| [A7 · Table 5](tables.md) | Peak ordering passes. The one-centre lit diamond delivers 93.10% with steady crossing and 84.375% with pull-away. Report actual road lengths beside the 21.6 km target. |
| [A8 · Table 7](tables.md) | Median ranking and the specified road-kilometre overlap pass. Correct the cycle comparison and the search caption. The cube passes a higher load after failing a lower one. |
| A9 · Table 8 | The printed medians pass. The sign of the 24-ring comparison is sensitive to the inherited search interval even when sites, driver rule and seeds match. |

## A9 · same treatment, two answers

Using the same no-retrofit pull-away baseline of 0.91353, the published pull-away search gives 0.82180 (−10.04%). The other search of those same four treated networks gives 0.95273 (+4.29%). Values are multiples of the realistic peak.

| Diamond seed | None, pull-away | 24 random, start from a1 | Same 24, start from a0 |
|---|---:|---:|---:|
| 1 | .57189 | .79599 | .99983 |
| 2 | .88067 | .78877 | .78758 |
| 3 | .94638 | .98179 | .91919 |
| 4 | .94638 | .84762 | .98627 |
| Median | **.91353** | **.82180** | **.95273** |

The two initial networks have different rules. As soon as a ring exists the [engine enables pull-away](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/dice/js/patterns.js#L267) in **both**. I checked the ordered random site lists, ring counts, seeds, route detours and conflict spacings in the [a0](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/papers/p1/data/runs/retrofit-a0.json) and [a1](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/papers/p1/data/runs/retrofit-a1.json) records. The search and traffic sources match between those runs. The [four-step bisection](https://github.com/minormobius/agent01/blob/5b2c0095b7a48387638348cc70bbfc017031dd5f/ana/dice/tools/retrofit.mjs#L92) starts at the **previous** estimate. So the same treated network inherits two different sets of loads.

In 18 of 24 matched random-ring comparisons (two designs × four seeds × three rounds) the estimates differ. In 13 a larger tested load passes while a smaller one fails. I reconstructed the binary paths from the final outputs. Start from [previous/1.8, previous×1.8]. A reported midpoint above the current split implies that trial passed. A value below implies failure. Repeat four times. The reconstructed estimates agree to 1e−11 relative. The original trajectories are absent from these summaries.

### Fresh tests

For diamond seed 1 with the same two sites, 19 and 296, the new event counts reproduce the inversion. At 0.62018 the active population grows by 12.593 cars/min against a limit of 12.10, failing. At 0.88873 it grows by 16.410 against a limit of 17.44, passing. Both clear the other tests. The criterion itself is load-dependent.

I then removed adaptive search entirely. Each of four diamond seeds is tested with zero and 24 random rings at exactly 0.8, 0.9 and 1.0, with pull-away on in both arms. The traffic seed is matched, though different networks can consume random draws differently.

| Nominal load | Passes with 0 | Passes with 24 | Only 0 passes | Only 24 passes |
|---:|---:|---:|---:|---:|
| 0.8 | 2/4 | 3/4 | 0 | 1 |
| 0.9 | 3/4 | 2/4 | 1 | 0 |
| 1.0 | 1/4 | 3/4 | 0 | 2 |

The sign varies with the tested load. Four seeds and one simulated history each do not establish a positive effect either. These are checks of the original finite-window steady verdict at equal nominal demand. They do not estimate an asymptotic capacity.

### Other A9 comparisons

The worst-first bridge median never beats the random median on the cube in either run. Individual pairs can disagree. On the diamond the signs are mixed. The first two worst-first cube rings lower the reported capacity under both rules, 2.328 to 2.087 and 2.412 to 1.733. In the original a1 search no median ring retrofit is above none. The no-ring diamond median rises from .712 to .914 under pull-away. For the cube, 4/4 a0 baselines and 2/4 a1 baselines passed all five tests, so the search ceiling limits what can be inferred from the apparently similar estimates. In the a0 diamond 24-random cell one of four seeds also passed every test of that round.

Keep the observations, qualify “the rule alone” and “roundabouts do not help”, and use common loads, paired sites and repeated demand histories to report sustained fractions versus load. If the paper needs a single summary, define it on that common grid with uncertainty and flag censored cases. The comparison should not depend on the preceding engineering decision's midpoint.

## Reproduce

I used the pinned source `5b2c0095b7a48387638348cc70bbfc017031dd5f`, Node 24.22.3 and Python 3.12.14. From the repo root with the pinned Git object available, use a scratch directory.

```sh
work=$(mktemp -d)
git archive 5b2c0095b7a48387638348cc70bbfc017031dd5f ana/dice/js ana/papers/p1/data/runs | tar -x -C "$work"
cd audits/astra/four-d/c-7c6a23d0e91de
python3 check.py "$work" events.jsonl
node layouts.mjs "$work"
bash reproduce.sh "$work"
```

The first two commands in the audit directory check the saved evidence. The last one reruns all 33 simulations and writes the same reports. [probe.mjs](probe.mjs) uses the owner's driver, network and demand code with new selection, counting and scoring code. It counts insertions, completions and abandonments separately, and checks active population conservation. Ten-second [samples](events.jsonl) are [active, starts, completions, abandonments], with cumulative counts after the first field. Runs continue to the end even on early failure, retaining the original verdict. [check.py](check.py) recomputes thresholds, search paths, paired comparisons and aggregate results, and independently checks slopes against the stored samples. [results.json](results.json) includes every A9 median pair and the count of strict worst-first wins in the four seed pairs. [layouts.mjs](layouts.mjs) measures [signal timing](layouts.txt).

The new runs comprise five A7 replays, two A8 replays, two A9 path checks and 24 A9 common-load controls. The full tables use the archived run summaries. I did not regenerate every search or independently implement the car-following dynamics.
