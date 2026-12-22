# The flow trials · Europa 976

A single invented organism grows on a 48 mm hydrothermal chimney. We varied the geometry, feed and starting conditions, compared ways of redistributing finite water, and replayed promising and failing cases. The study archive contains **111,564 model runs**, many paired on the same wall. It follows the earlier living chimney lab. It makes no claim about observed life on Europa.

## Start here

Open **Europa-976-flow-trials.html** in a browser. It contains the engine, charts, 3D viewer, source data for the grid, fonts and PDF. The PDF also stands alone. To use the original lab and the new survey together, serve the extracted `eu/public` directory and navigate to `/vent/survey/` or `/vent/`. All simulations are local. No accounts or external API keys are needed.

* The top section runs **seven** strategies at the selected clock time. Click a strategy to rotate its chimney, switch map layers, reveal the bore or probe an individual patch. Use **Edit vent** for the substrate, chemistry and metabolism. Reroll draws one of the 2,048 original walls. Numbering starts at zero. The CSV button exports all seven six-hour histories. The 10 µm anchor changes eligibility to bud.
* The forcing grid below it is a separate experiment. Select a square and one of eight sites to run the corresponding one-founder simulation. The displayed mean covers eight sites. Each replay shows one site.
* The comparison at the bottom always uses the 1,024 validation walls with zero surcharge. It stays fixed when you edit the selected vent.
* For a useful sequence, compare world 174 under bypass and tissue-first routing. Try 1166 under tissue-first and remove sulfide. For the cost of construction, switch to 221, compare even splitting with the valve and toggle the anchor. World 1779 with anchoring is a counterexample to any universal advantage for the valve.

## Design

The full matrix is stored as compressed CSV files under `eu/papers/vent/survey/results/`. Read them directly with a gzip-aware program or decompress first. The column names are in the first row. A world number is local to its design block. The empirical averages give equal weight to each input row, with failed founders included. The design has no posterior weights or spatial frequencies for Europa.

| File stem | Rows | Construction |
|---|---:|---|
| broad | 24,576 | 2,048 scrambled Sobol points × two attachment rules × six initial strategies |
| broad-valve | 4,096 | Seventh strategy on the same worlds after inspecting the six |
| grid, grid-valve | 28,560 | 15 inlet temperatures × 17 currents × eight site and seed pairs × two attachment rules × seven strategies |
| contrasts | 10,240 | 256 additional worlds, ten input axes at both endpoints, both attachment rules, equal redistribution |
| validation | 20,480 | 1,024 new worlds, seven zero-surcharge strategies plus three surcharge cases, both attachment rules |
| extended | 2,560 | First 256 validation worlds through day 120, five strategies, both attachment rules |
| reroll | 1,568 | Seven deliberately selected cases × 32 different decision and material seeds × seven strategies |
| ablate | 11,264 | 512 additional worlds × both attachment rules × nine strategies and two reduced-recovery controls |
| no-sink, examples | 8,220 | 1,024 paired validation worlds × four strategies × both attachment rules, plus four illustrative direct-adhesion walls × seven strategies, with the oxygen demand from sulfide removed |

The 11-dimensional scrambled Sobol vectors are mapped by `sweep.py`. The first uniform coordinate selects one of 1,008 wall patches. The others vary inlet temperature (110–210 °C), current (0.1–2 cm/s), total calcium (1–5 mmol/kg at integer levels), bore radius (4.5–7.6 mm), wall conductivity multiplier (0.65–1.55), hot mass flow (0.12–3 g/s), mineral exchange multiplier (0.25–3), pore scale (0.06–0.8 mm), sulfide demand proxy (40 times a squared uniform coordinate, µmol/kg) and conversion efficiency (0.25–0.9 percent of local Carnot). Current, conductivity, feed, exchange, pore scale and efficiency use log spacing. An independent seeded PRNG assigns a roughness and decision seed to each row before pairing. The expanded grid reaches 105 °C. All other settings for the grid appear in `sweep.py` and `grid.py`.

Broad, contrasts, validation and ablation scrambles are 20261221, 48001, 126709 and 713599. Selected examples were chosen for striking differences and do not represent average performance. The valve rule followed inspection of the first six treatments. Its thresholds were fixed before evaluating the new validation block. The subsequent no-sink and routing ablations are diagnostic. The median, means and paired comparisons are properties of these specific designs. Validation here means replay on different synthetic inputs only.

## Model changes

The common reference equations, biological assumptions, links, carbon and mineral units and chemical provenance are in `eu/papers/vent/README.md`. The geometry is imported from the original site grid. The outer profile stays fixed, so a larger bore reduces conductive thickness. The chemistry table is the same 162 MPa calculation with two extra calcium levels solved from the same constants. The separate cold inlet stays at 4 °C. The model presupposes the ability to store chemical energy using a temperature difference. There is no known organism with this oxygenic thermal engine. Synthesis, maintenance, crystallization and controller costs are stipulated.

1. Each ring has a finite hot heat capacity rate C = 4 × feed in W/K with feed in g/s. Sum patch area times the series combination of hot and cold conductances to obtain UA. The effective hot boundary is 4 + (inlet − 4)/(1 + UA/(2C)), a midpoint approximation before the small work correction. Compute each patch's actual heat and chemical work, debit the total heat from the bore, and pass the remaining enthalpy to the next ring. Setting feed to zero selects the original infinite-reservoir check, outside the sampled domain.
2. Canopy coverage is the sum of eight neighboring carbon fractions capped at one, divided by eight. Missing neighbors contribute zero. Define d as local compact calcite thickness in mm. The open fraction is (1 − 0.32 canopy) × (1 − 0.82 d/(pore + d)). Disabling mineral obstruction with pore = 0 is reserved for parity. The rate multiplier scales precipitation and dissolution together. Mineral exchange cannot remove more than the inventory. No spent water is reused.
3. Each receiving patch has an initial fresh water mass proportional to area, local exposure and square root of current. A donor can recover a fraction of obstructed water, normally 0.75. All mass allocations precede heat exchange. A rejected or unrecovered parcel bypasses the modeled patch network. A conditional valve accepts the fraction clip((T_previous − 30)/13, 0, 1), starting closed. No estimator has access to a future state. The surcharge multiplies the maintenance bill by 1 + cost regardless of valve opening. It represents a sensitivity test, with no measured operating cost.
4. The sulfide term is an independent side-stream demand proportional to actual delivered water. It scavenges up to two O₂ per sulfide before respiration. Acid from that side stream stays out of the carbonate feed. Removing sulfide leaves the other inputs fixed. The initial temperature used for grouping in the note is always the bypass value. Routing can already change local temperature at the first step because the founder shades neighbors.
5. The reference carbon transfer, budding, spatial contact choices, tissue stress and death rules remain in effect. At most one local bud can win a site each step, competing via keyed random priorities. A mineral threshold applies to the parent. Unoccupied patches can still precipitate or dissolve calcite. The simulation omits evolution, predators, lateral thermal conduction, finite ocean nutrients, effluent recirculation, transport pressure losses and mechanical failure. The routing rules are ideal transport allocations. No solution of turbulent flow or proof of physiological feasibility is implied.

| Route | Decision |
|---:|---|
| 0 | Bypass all obstructed feed |
| 1 | Recover locally |
| 2 | Split equally over existing contacts |
| 3 | Favor living recipients 6 to 1 |
| 4 | Favor bare recipients 6 to 1 |
| 5 | Weight each recipient from 1 to 6 as its previous wall temperature rises from 34 to 54 °C |
| 6 | Tissue-first delivery followed by a temperature valve at each recipient |
| 7 | Control with local recovery and a temperature valve, no neighbor transfer |
| 8 | Control with equal splitting followed by a temperature valve |

## Files, units and checks

The native sweep and browser compile the same `engine.cpp`. The independent original test is `eu/vent.test.mjs`. Input columns are defined by `default` in `sweep.py` and match `runner.mjs`. Patch is one-based. Anchor is µm. Feed is g/s. Route is the integer above. Recovery and cost are fractions. The world and treatment identifiers never enter a rate law. `high` distinguishes paired endpoints of the named `axis`.

Counts are live modules. Births include the founder. First bud day zero means no bud. Late mean averages the last 40 six-hour counts in a completed run. In the browser time series it accumulates during days 30–40 only. Mean T, hot fraction above 52 °C and mean stone thickness in mm refer to currently occupied patches, with zero when empty. Founder net is initial net fixation in µmol/day. OxygenMg is cumulative net oxygen export in mg, oxygenMgDay its instantaneous daily equivalent. CarbonMg is mg of living carbon, calciteMg the current total mineral inventory in mg. WaterGps is delivered pore water in g/s. Bypass and diverted are fractions of incoming pore flow. Outlet is in °C and heatW is instantaneous power. Errors are absolute cumulative balances in µmol or µequivalents except the last two, which report maximum normalized energy and water discrepancies. The first 40 days of extended rows must agree with their matching validation counts.

## Reproduction

Run these commands from the extracted archive. The viewer works without rebuilding. The archived calculation used Python 3.12, NumPy 2.3.5, pandas 2.2.3, SciPy 1.17.0, Node 24, GCC 14 with OpenMP and Zig 0.13.0 for WebAssembly. A native build is sufficient to rerun the datasets. For the optional WebAssembly rebuild set ZIG to the Zig executable or place it on PATH. The default is four native threads. Override with OMP_NUM_THREADS. The PDF builder uses ReportLab 4.4.9 and DejaVu fonts under /usr/share/fonts/truetype/dejavu.

```sh
cd eu/papers/vent/survey
sh build.sh
python3 check.py
python3 sweep.py broad
python3 grid.py
python3 contrasts.py
python3 validate.py
python3 extensions.py
python3 ablate.py
python3 sulfide.py
python3 check.py
python3 webdata.py
python3 report.py
```

The first check validates the archived rows before regeneration. Recompute the two added calcium levels with `python3 tables.py --solve` before building if desired. Rebuild both native and browser binaries with `sh build.sh --wasm`. With esbuild 0.28.2 on PATH or ESBUILD set, run `python3 package.py ./dist`. Browser checks use Playwright and Chromium at /usr/bin/chromium or CHROMIUM. From this directory run `python3 -m http.server 8137 --directory ../../../public --bind 127.0.0.1` and, in a second shell, `node browser.cjs http://127.0.0.1:8137/vent/survey/`. The other entry point is `node browser.cjs --bundle ./dist/Europa-976-flow-trials.html`.

The study uses the same reuse terms as the original lab. Original additions are available under CC0 1.0. The bundled viewer retains the Three.js MIT license and the Inter and IBM Plex Mono font licenses. Third-party data and tools retain their own terms.
