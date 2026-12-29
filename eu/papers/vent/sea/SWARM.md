# A living swarm

[Hunt](https://eu.mino.mobi/vent/sea/neighborhoods/mouth/forest/swarm/) · [Disturb the web](https://eu.mino.mobi/vent/sea/neighborhoods/mouth/forest/swarm/?tab=web) · [A marginal hunt](https://eu.mino.mobi/vent/sea/neighborhoods/mouth/forest/swarm/?run=double)

This is speculative ecology. No Europan organism, food supply, vent, dissolved oxygen field or local flow is measured here. Forest budgets and terrain come from the earlier simulation. The hunter and respiration rates draw on Earth analogues described in papers/vent/sea/MIGRATION.md and FOREST.md. Krill behaviour, scavenger kinetics, rarity protection, delays and oxygen access are assumptions. This extension is separate from the published physical model of Europa.

## Reproduce

Run with Node 22 or later from eu/ or the root of the extracted ZIP. No package install is needed.

    node papers/vent/sea/swarm.test.mjs
    node papers/vent/sea/swarm.mjs

The second command recomputes all rows and checks the three CSV files, which takes several minutes. Pass --web, --routes or --cuts to check one table. Add --write to replace the selected files. To check the upstream terrain and annual supply first, follow the forest and migration source steps in MIGRATION.md. The tables are in public/vent/sea/neighborhoods/mouth/forest/swarm/. The browser uses the same web.mjs and swim.mjs solvers. The ZIP contains the calculation, inputs, tests and notes.

## What changed

The earlier circuit supplied swarm thickness. Here a food gradient concentrates the krill near the crowns, while diffusion, crowding and the hunter spread them out. Removing the food cue, halving swimming speed, increasing mixing to 0.01 m²/s or increasing alarm strength to 5 each takes the reference run from twelve successful starts to zero. Removing attraction to other krill still gives twelve. Forest 193 averages 4.84 m effective thickness and 22.27 g wet/m³ at the peak before feeding. Compare a uniform layer only with care. A hunter that samples a peak has access to higher densities.

The [Biome intermingling experiment](https://biome.mino.mobi/cycles/robustness.html) suggested connecting fresh production to a detrital food chain through a shared consumer. See biome/cycles/sim/maximal.mjs, cycles.mjs and stability.mjs in agent01. We borrow the distinction between a disturbance and its recovery, and track matching debits and credits. We test finite shocks against undisturbed twins. This experiment gives no eigenvalue or asymptotic stability result.

| Six-month 50% cut, full harvest ceiling | Median minimum krill relative to twin | Median return in quarters | Returns in window |
|---|---:|---:|---:|
| Chain, food or joint cut | 51% | 37 | 64/64 |
| Scavengers, food | 51% | 37 | 64/64 |
| Linked, food | 60% | 28 | 64/64 |
| Scavengers, food and oxygen | 33% | 51 | 60/64 |
| Linked, food and oxygen | 43% | 44 | 63/64 |
| Linked, food and oxygen, 25% scavenger oxygen cap | 54% | 30 | 64/64 |

The indirect food source cushions a food shock. It costs oxygen to maintain that source. Under joint stress the smaller oxygen allocation can help the krill. The cap applies throughout, so pre-shock stocks also change. The reported medians for return include only runs meeting the criterion. Cutting the harvest ceiling alone from 12.5% to 10% gives a median 16 quarters in the chain after a food cut. No ranking holds for all conditions.

In a separate test with a live hunter, reducing new food by 30% in the first half of year three puts the giant near its energy limit. Across twelve origins, chain and scavengers alone each pass zero. Both linked treatments pass twelve. Reducing oxygen too gives six passes in the linked web and twelve with the oxygen cap. A food-only cut of 25% gives twelve passes in each treatment, 35% gives none. These are points on an exploratory grid selected after preliminary runs. The origins share terrain and assumptions and cannot be read as independent survival probabilities. The model follows one adult and gives no evidence of a breeding population.

## Quarterly ledger

Keep the paired forests and their six node supplies from the migration study. The 64 model terrains supply annual organic C and O₂ after 10,000 years of growth on the simulated year-250 outlets. Divide by four for equal quarters. Treat separate occurrences of a terrain as separate fields with full supply. Each begins with 2,000 adult equivalents spread by feeding capacity. Krill move 35% locally according to the previous grazing law. They account for 0.1 g C per gram wet. They pay twice resting respiration, face 35% annual background loss applied in fourths and can add at most 25% C per quarter. The old migration solver and the simple chain are compared in the tests.

In the chain, 75% of fresh C is directly available. Waste, deaths and uneaten fresh material enter litter L. The scavenger case adds organic stock D seeded at 1% of one quarter's C. At the start of each quarter it consumes up to 4 D L / (L + 0.45 C₀), where C₀ is the usual quarterly input. Limit this by litter and available O₂. Half the ingestion returns to litter, one quarter is respired and one quarter adds scavenger tissue. Upkeep costs 20% of D, turnover returns 18% of D to litter and unpaid upkeep becomes additional turnover. The 25% burial loss applies to remaining litter after all transfers. A local stock under a microgram C becomes litter.

In the linked case only, krill short of their full growth ration can also eat up to 0.45 D² / (D + 0.15 C₀) from the updated scavenger stock. This protects rare prey. The zero-refuge sensitivity removes the denominator's second term and can exhaust the stock before the disturbance. Krill assimilate 80%, pay respiration first and retain 80% of the remaining growth allocation. The rest is returned or oxidized. Mortality increases with unmet maintenance. Each node checks organic carbon closure including burial and respiration, with a tolerance of 0.000001 g C.

Both consumers debit a local quarterly oxygen budget at 1.428/0.48 g O₂ per g oxidized C. Scavengers spend first, subject to their cap. Hunter removal takes at most 12.5% of post-growth krill and charges residual oxygen at 0.238 kg O₂ per kg wet catch. Catch leaves the local organic inventory. This is an open forest with external production, export and burial. The grazer activity budget is fixed across swimming rules. There is no new energy source from recycling.

## Two clocks

**Recovery.** Warm each terrain for 400 quarters unharvested and 400 with the full permitted harvest. Clone the whole state. After eight more quarters reduce new C, or C and O₂ together, in one twin. Keep the same maximum permitted harvest policy in both, which can remove different masses. Compare pre-harvest live krill each quarter against the control. Count the first post-cut quarter as one. Return requires four consecutive quarters within 5% of the control starting at the recorded quarter, all within the following 60 quarters. Report a blank if no return is observed. Exclude baselines under one gram. The integrated deficit sums only positive shortfalls in kg wet times 0.25 years.

**Hunt.** Warm each ground for 400 unharvested quarters. One adult traverses the nearest-neighbour circuit through 96 grounds once a quarter for twelve 365-day years. Grow each ground once before each visit. Persist every stock and debit the actual catch. Travel, drag, half-efficient capture, routine 1 kW demand, 0.155 m² mouth, 1.1 m/s filter speed and the initial 20 days of energy in a 40-day store come from migration/model.mjs. A pass pays all legs and restores at least the opening energy by year twelve. Origins are 1 + (192 + 137 i) mod 400 for i from 0 to 11. Every field experiences the same shock at the same quarter. Trial counts do not estimate how often such synchrony occurs.

## Water column

At each visit redistribute the current stock uniformly over 24 one-metre cells centred from −5 to +18 m relative to crowns. Use 6,100 m² across the pair. Allow six hours to settle. This resets only the vertical profile. The source is a steady one-dimensional plume with upward drift w = 0.001 m/s, diffusivity K = 0.003 m²/s, area A and dilution time τ = 6 m / cross-current speed. With r = sqrt(w² + 4 K / τ), use exp((w z − r |z|)/(2 K)) / (A r) per unit source rate. Multiply by accessible export in mg C/s for the cue F and by total bed heat divided by volumetric heat capacity for the thermal proxy T in kelvin. Cutting export leaves heat unchanged. The signal guides movement without feeding the krill a second time. The mean return flow balances plume lift over the whole footprint in the reference.

For wet density ρ in g/m³ and alarm R, local preference is 3 log(1 + F/0.1) − T/0.05 + 1.2 ρ/(ρ + 6) − 2.5 ρ/32 − 1.5 R. Alarm relaxes on 900 seconds toward exp(−distance/1.5 m) during active passes and toward zero otherwise. Across each face a preference difference Δ gives speed 0.012 Δ/(1 + |Δ|) m/s. Add upwind swimming and symmetric mixing. Advance transport with a tridiagonal backward Euler solve using the previous densities to determine rates. End faces have zero flux. No lateral escape or resolved swimming hydrodynamics are represented.

The filter tracks the densest cell by at most one metre per pass of up to 450 seconds. A pass samples 1 − exp(−effective swept volume / cell volume) from its cell, subject to the remaining stock, oxygen and fuel limits. Compute effective thickness as (sum m)² / sum(m²) times cell height. Pre-attack values refer to the last settling frame. A 90-second integration check at origin 193 retains the same steering interval and gives 4.831 m versus 4.837 m mean thickness, and 22.280 versus 22.274 g/m³ mean peak. This checks time discretization at one origin only. Perspective, animals and crowns are illustrative.

## Tables

- recovery.csv contains 3,840 cases. Each terrain, web and shock uses ten settings, varying one parameter at a time. Stock, film (scavengers), litter and gas flows describe the quarter before the shock. via_gC sums scavenger ingestion during the cut. deficit_kg_year integrates the shortfall over the cut and follow-up.
- routes.csv contains 277 circuit trials including the time-step check. cuts.csv contains 576 trials varying diet and oxygen priority, cut size and supply type. Some controls repeat across tables. Paid records energy balance and survived records reaching the end. Wet kg and burn kg are total catch and equivalent prey cost. Peak and depth are pre-attack means over visits completed, including a failed final feeding stop. Reserve is expressed in days of routine demand. Trajectories stop if fuel cannot pay the approach or a stop leaves a deficit.
