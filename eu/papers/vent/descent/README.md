# The vent tree · Europa 976 · Field note 03

**[Open the vent tree](https://eu.mino.mobi/vent/descent/)** or open Europa-976-vent-tree.html in a recent browser. Every visit, preset change and reroll calculates the population locally. The numerical examples in Experiments summarize the published trials. They remain fixed when you change a setting.

**Life cycle** starts one step before settlement. The upper slider moves in six-hour steps. The lower slider selects the generation. Rotate the 3D chimney, view a section or unroll the surface. Pick a patch for its owner, temperature, mineral thickness and carbon. Colony colors are local to a season. Press Loop to watch a single season repeatedly, or let the clock follow the same site across generations. Generation zero uses the nursery. The initial vent shape is prescribed. The model computes deposits on top of it and the visual exaggerates their thickness.

**Tree** opens the whole genealogy. Pick a branch for its parents and daughters, then use Watch colony to start at its landing or Play ancestry to follow its ancestors from the nursery across vents. The selected line stays bright while other colonies are dimmed. The tree’s generation clock reports conditions at turnover. Exports from Life cycle also use turnover for the selected generation. The shared link restores the season step. Try Experiments for two particular families. You can change mutation, migration and season length, then grow a fresh genealogy on your machine. The dice change the seed. A hosted copy can also share replay links.

The PDF explains the main results. The SVG is a large vector print. The movie shows the default history. The archive contains code and all 120 histories, including extinct branches. This is a speculative digital evolution experiment on invented vents. There is no observational evidence of these organisms on Europa.

## What the tree records

One nursery settler starts with 5 µmol C on patch 254 and grows for 32 model days. In the standard experiment it seeds six 48 mm walls. Each generation gets new walls with the same nominal site settings and fresh roughness and material draws. This renewal assumption allows another round of competition. It discards accumulated mineral at turnover and makes no prediction of actual vent longevity. Generations are synchronous.

A node is one settled clonal colony. Its modules bud into neighboring patches without mutation and compete for the same space and local flow. An edge identifies the actual parent colony that paid for a settlement. One link spans one generation. Separate individuals within a colony do not get separate nodes. There is no species threshold, mating, recombination, molecular sequence, imposed species tree, extinction schedule or vent preference score. The thermal engine, traits and tradeoffs are fictional choices. The design takes inspiration from the recorded branching in phylofiction and local competition in the Bismuth masons.

The drawing looks outward in time. Radius is a nonlinear function of generation with reference circles every 14 generations. Layout uses the full recorded history to keep branches still during replay. Angle and separation provide space for labels and siblings. Emphasis, survivor counts, branch widths and pruned exports are recomputed at the clock. A surviving family has at least one living descendant of a G1 settler at the selected generation. A living colony has at least one living module at turnover. When there are enough generations to display the fringe, frond length scales with the square root of the module count. Beads show current vents. Portraits illustrate traits.

## Browser execution

The worker runs the same compiled WebAssembly module as the wall viewer. It advances the complete population one generation at a time. The nursery appears while later generations are being calculated. The viewer uses its own instance and rebuilds the local wall from its seed, habitat, landing patches and heritable traits. When the clock moves backwards the viewer starts the wall again. Each inspection calls the same thermal and chemical balance calculation without advancing the model or changing reproductive carbon. Timestep −1 is an unoccupied wall. Step zero places each successful settler. The last step is 128 for the nursery and 64 for a standard season. The landed records, terminal budgets and ancestry exist in memory. The native histories under fixtures are used for regression tests only.

## The model

The vent engine combines the previous study's fluted 42 × 24 contact grid, finite hot stream, 4 °C inflow, water routing, salt and carbonate tables, oxygen sinks, stress, mineral growth and space competition. See `../survey/README.md` and `../survey/engine.cpp` in the source tree. The VENT_DESCENT build tracks owners and per-colony accounting. The original flow experiments retain their original compile path.

| Site | Inlet °C | Current cm/s | Calcium mmol/kg | Feed g/s | Sulfide proxy µmol/kg | Bud anchor µm |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Nursery | 197.24 | 0.84 | 5 | 0.65 | 0 | 0 |
| A | 123 | 1.60 | 3 | 0.50 | 1 | 0 |
| B | 152 | 1.32 | 5 | 0.67 | 4 | 0 |
| C | 181 | 0.82 | 5 | 0.72 | 2 | 4 |
| D | 192 | 0.60 | 5 | 0.85 | 3 | 0 |
| E | 202 | 0.38 | 5 | 0.92 | 2 | 4 |
| F | 209 | 0.21 | 4 | 1.10 | 2 | 0 |

The hot inlet supplies heat through the wall. Tissue is cooler. Each six-hour step debits finite heat and carbon, distributes redirected water to immediate neighbors and resolves competing buds. Occupied sites have six times the routing weight of an empty site. Up to 75% of blocked flow is redirected. Rejected flow bypasses the wall. The bore is 6.2 mm, pore scale 0.25 mm and material and mineral multipliers are one.

| Trait | Founder | Allowed | Mutation scale |
| --- | ---: | ---: | ---: |
| Thermal shift s, °C | 0 | −16 to +16 | 2.8 |
| Thermal breadth b | .35 | 0 to 1 | .135 |
| Valve strength v | .55 | 0 to 1 | .16 |
| Valve threshold t, °C | 30 | 16 to 46 | 3.3 |
| Calcite secretion m | 1 | .15 to 1.85 | .24 |

Each trait independently changes on settlement with probability .24. The increment is the scale times √2 times the sum of six independent uniform draws minus their expected sum of 3. Reflect at the bounds. The generator indexes draws by seed, slot, generation and channel. A seed fixes environmental randomness, slot order, mutation draws, destinations and competition. Outcomes can alter who encounters those draws.

Let L clamp to [0,1], U = tissue temperature − s and h = 11(b − .35). The maximum assumed conversion of 0.53% of the local Carnot bound is multiplied by tissue coverage and

    L((U−9+h)/22) L((71−U+h)/19) [1 − .23b² − .05(s/16)²].

Adhesion uses L((U−10+h)/24) L((70−U+h)/20) at the target patch, with the parent's traits. Heat damage above 52 °C uses shifted temperature. The maintenance multiplier is 1 + .10v² + .08m² + .04(s/16)² + .03((t−30)/18)². Occupied sites reject a fraction v[1 − L((previous temperature − t)/13)] of diverted water. The occupied precipitation multiplier is .23m. These response curves and costs were specified ahead of the simulation. They strongly shape which changes can help.

At season end each colony makes floor((living carbon + reserve)/5) packets. Reserve is 25% of carbon shed above the 18 µmol per-module cap. This is a share of the wall ledger's loss term. A colony can fund offspring even if its last module subsequently dies. Death losses are unavailable. Parents and unused packets are discarded. Each of 96 slots in randomized order samples a packet without replacement. G1 samples the founder. Later a slot draws locally with probability .975 or from all vents with probability .025. A global draw can be local. An empty pool leaves the slot vacant. Landing positions are unique within a wall. Shortfalls and local extinctions remain in the record.

## Experiments and interpretation

There are 20 paired seeds per treatment, 976 + 7919j for j from 0 to 19. The six conditions are standard, global draws at .50, all habitats like D, neutral mutations with physiology frozen, mutation disabled, and all habitat profiles reversed starting at G43. We compare population means per living colony, with equal weight per history. Reversal seed 32652 lacks a living F population in G45–50. The plotted contrast omits that pair at these times. Every final population has both endpoints.

The reciprocal transplant draws eight G84 colonies per endpoint with replacement, expresses their inherited traits and competes them on a fresh original A or F wall for 16 days. Exchange the two sets of positions and repeat. Eight blocks per history × two walls × two placements yield 3,840 contests. The statistic is the mean of within-contest A packet shares, first by seed and destination, then across seeds. It measures packet production before the settlement lottery. The 20 histories are the replicates. Position swaps and repeated draws are paired subsamples.

The standard A descendants averaged 83.4% of the packets at A and 20.1% at F. In the reversed treatment they averaged 20.9% and 76.4%. In both cases the locally adapted group won on each corresponding wall in all 20 histories after averaging placements. Stronger dispersal weakened differentiation. No-mutation controls averaged exactly 50% at both sites. Sites vary simultaneously in current, chemistry, temperature, anchoring and feed. These tests support conditional adaptation to the whole habitat. They cannot identify a sole causal variable, establish reproductive isolation or show that a biological heat engine exists.

Two examples were selected after inspection. In seed 976, daughters of C2169 have descendants at B and D. The supplementary 256 B/D contests resample that single split 64 times with both placements and destinations. In reversal 32652, C4801 refounded F and left 26 living descendants across three vents. See the PDF for the two stories.

## Files and checks

The source directory is `eu/papers/vent/descent`. CSV tables include trial summaries, individual paired contests, per-seed means and the separate cousins study. The cache files are little-endian doubles. The first four values are node count and maxima of chemical, relative energy and water residuals. Then come 19 fields per settlement and 9 per site per generation in the order in `experiment.py`. The nursery uses the first row of the first six-site block. The remaining five are padding. Sites A–F are 0–5. The founder has parent −1 and vent −1. Indexing starts at zero except for patch numbers.

The browser exports full and living-only Newick trees, a colony CSV, a vent CSV and a full JSON history with controls. The clock limits all except JSON. A frontier node has zero sampled children in that slice. Carbon and reserves are µmol C. Oxygen is mg exported over the season. Colony calcite is gross positive deposition at occupied patches, while the wall total is final net mineral stock including abiotic patches. Temperature is the mean over occupied patch-steps. Exposures count those patch-steps. Vent live counts modules. Heat is final W and outlet is °C.

Use Python with numpy, pandas and reportlab, Node.js, g++ with OpenMP and optionally Zig 0.13.0. From the source directory the following checks read existing archives. If starting with just the repository, run the regeneration block first to create the cache.

```sh
sh build.sh
python3 check.py
node check.mjs
node wall.test.mjs --full
```

To regenerate, run the following in order. The normal assembly uses the included carbonate tables. The optional WebAssembly build uses zig or the ZIG environment variable.

```sh
sh build.sh --wasm
python3 experiment.py
python3 assay.py
python3 cousins.py
python3 publish.py
python3 check.py
node check.mjs
node wall.test.mjs --full
```

The print, movie and packaging tools use esbuild on PATH or ESBUILD, Playwright for Node, Chromium at /usr/bin/chromium or CHROMIUM, DejaVu fonts and FFmpeg. Serve `eu/public` as a static directory and open `/vent/descent/` for the linked web version. The browser check accepts that URL as its first argument.

```sh
node print.cjs ./dist --movie
python3 report.py
python3 package.py ./dist
node browser.cjs --bundle ./dist/Europa-976-vent-tree.html
```

The tree archive includes the shared model and renderer, native regression fixtures and the model inputs for this study. Earlier papers have separate replication packages. Original additions follow the project's CC0 1.0 terms. Third-party assets and tools retain their own licenses, including the bundled Inter and IBM Plex Mono fonts and the earlier viewer's Three.js library.
