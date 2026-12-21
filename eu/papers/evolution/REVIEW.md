# Inventing Europa · Review guide for draft 0.4

**Independent audit pending.** Please record the commit, operating system, Node version, commands, observed discrepancies and their effect on the conclusions. The earlier [computational review](eu/papers/evolution/archive/0.3-AUDIT.md) applies only to the [0.3 package](https://eu.mino.mobi/paper/0.3/europa.zip). The current study combines that thermal and circulation work with the reference interior, ice, frost and terrain studies. The most useful scientific review would test the assumptions at the connections between models.

## Start here

From the extracted archive or repository root, run the short checks in [README.md](README.md). Inspect [the manuscript](eu/papers/evolution/paper.md), [sources](eu/papers/evolution/SOURCES.md) and [PDF](Inventing-Europa.pdf). The bundle is self-contained for numerical reproduction. The [interactive reader](https://eu.mino.mobi/paper/) is a convenience. Use the archived tables and code as the versioned record.

| Question | Evidence to inspect | A useful challenge |
|---|---|---|
| Which quantities does gravity determine? | eu/public/interior/model.mjs and eu/public/paper/layers/trace.json | Recover the pressure at 29 km. Vary core size at fixed mass and distinguish this steady reference from draw 110. |
| What selects 540 pairs? | eu/papers/evolution/thermal.csv, stress.csv and verify.mjs | Test inertia alone, reconstruct the 4,082 initially wet denominator and inspect the 18 misclassifications. Check the doubled loss and lowered solidus branches. |
| Which result depends on generating the roof? | eu/papers/evolution/circulation.csv and neutral.csv | Separate instantaneous speed from accumulated transport. Check the first 128 passing pairs, the matched endpoint control and the zero-dose histories. Examine draw 567 under varied settings. |
| Is the block comparison informative? | eu/papers/ice/protocol.md, eu/public/ice/methods.md, scenarios.csv and neutral-forcing.json | Group by draw, onset, pressure and viscosity. Recompute the original two matches and 69 follow-ups separately. Check the 62 flags, the eight ambiguous parents and the change from 25 to 30 km. Test the small-strain approximation. |
| How well is the thermal surface observed? | eu/papers/frost/digitize.py, eu/public/frost/galileo.json, budget.json and sensitivity.json | Recover area rather than cell count. Investigate color extraction and the dark tail. Check the four temperatures, signs and units, transport normalization and eclipse denominator. |
| What makes the ridge effect change sign? | eu/papers/layers/run.mjs, samples.bin, eu/public/paper/layers/trace.json and loss.bin | Compare each seed to smooth terrain at identical heat and infrared inputs. Repeat with slope area weights. Test the weak −0.7% case against discretization. The intermediate settings followed the extreme runs. |
| Does any map imply knowledge beyond its inputs? | eu/etl/build.py, eu/public/surface/world.mjs, eu/public/ice/scene.mjs, eu/papers/layers/profile.jsonl | Check center interpolation versus point sampling, coordinate signs, missing data and synthetic detail. Rattle performs a few numerical map operations. The physics runs in JavaScript. |

## Recompute the extended experiments

Use a clean copy and run from its root on Linux x86-64 with Node 24.22.3. The ice study writes scenarios.csv when given --csv. Compare it with the original after regeneration. The first two commands are the longer ensemble replays.

~~~sh
node eu/papers/evolution/ensemble.mjs --check
node eu/papers/evolution/stress.mjs --check
node eu/papers/ice/forcing.mjs --check
node eu/papers/ice/forcing.mjs --neutral --check
node eu/papers/ice/study.mjs --check --csv
node eu/papers/frost/build.mjs --check
node eu/papers/frost/sensitivity.mjs --check
node eu/papers/frost/conamara.mjs --check
node eu/papers/layers/run.mjs --check
sha256sum --quiet -c SHA256SUMS
~~~

For Figures 7 and 8 run python eu/papers/layers/figures.py with the pinned Python packages. For an optional check of figure digitization, supply the [v2 source PDF](https://arxiv.org/pdf/2604.14374v2) to python eu/papers/frost/digitize.py FILE --check. The source hash is checked before reading. Several supplemental README files describe earlier standalone ZIP layouts. In this combined package, the root README and this guide take precedence.

## Evidence boundaries

The paper reports model outcomes. There is no measured global seafloor, block-by-block inversion, measured ice velocity field, meter-scale survey or coupled solution for mutual infrared exchange. The time assigned to mobility is a scenario choice. The order and bonding proxies have no spectral calibration. Please distinguish reproducibility failures from unsupported inferences and from proposals for new modeling.
