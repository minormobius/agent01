# How far to feed? · Europa 976

Open **Europa-976-feeding-range.html** in a browser. The map and calculator work offline. The underlying 4,480 field histories are precomputed. The calculator sums mean yields, places districts and recomputes reach in the browser. The [Atlas field lab](https://eu.mino.mobi/vent/field/?krill=2000&year=90) runs the earlier two-level simulation. This separate experiment tests imposed hunting pressure.

## Scope

There are no measured vent fields, ecosystems, or seafloor heat partitions for Europa. We stipulate the warm interior history for draw 976 of [Inventing Europa](https://rxiv.mino.mobi/minomobi.com/inventing-europa/v1/). Rock radius 1,444.140094 km, rock heat 419.203436 GW, global mean about 16 mW/m². Vents, the thermal metabolism, its efficiency and an oxygenated food web are speculative. The starting 1% allocates rock power to clean field capacity. It has no connection to an earlier sensitivity test about transporting radiolytic oxygen from the surface. No such delivery contributes here.

A terrace is the earlier 600 × 200 m site, with six clusters of 16 outlet patches each. A district groups terraces in the spatial calculation. The model allows one 4.19203436 MW terrace per 0.001% of global rock heat. Multiplying the number of terraces while lowering flow per terrace preserves the total. Heat delivered to the mouths is lower due to obstruction and loss to surrounding water and rock. We do not reuse that lost energy.

## What was tested

Each of 70 cases uses the same 64 seeds, 976 + 7,919 × i for i from 0 through 63. Each field has one 2,000-adult-equivalent krill release at year 50. The predator starts in year 100 and imposes a fractional removal every quarter. We average over years 200–299 to allow adjustment. All zeros and collapsed swarms are included. These are conditional simulations. Extinctions, carbon fixation and catches depend on the growth law, finite temperature and flow grid, and initial conditions. Assembly of the next trophic level is outside this test.

The model in eu/public/vent/field, the paired outputs and the builder calibration in eu/papers/vent/field are included. The original field and krill study notes are in eu/public/vent/field. The parameter changes live in prepare.py and run.mjs. The generator makes separate solver copies.

- **standard** uses the earlier full-flow field. The parameter rate divided by four is the requested fraction of post-growth, post-mortality stock removed per quarter. The calculator uses rate 0.25, or 6.25% per quarter. This is a sensitivity point. No optimization or safety margin was inferred. The full pressure sweep is in summary.csv.
- **fixed** shares a fixed source budget among more identical terraces. Clean flow per terrace is multiplied by q, while the thermal conductance to the surroundings and the number of channels stay fixed. A lower flow means a cooler mouth. **resized** multiplies conductance by q so the clean pipe loses the same fraction of its heat. The latter is an optimistic design assumption. Both cases keep original channel counts, the lower cutoff of 0.01 g/s per open channel and cutoff at 40 °C. Lower channel flow can make the response grid assign zero production.
- **retention** quarters the thermal loss coefficient in the outlet temperature equation. **pipes** adds the same reduction to resized flows. This modifies the exponential temperature law, so the fraction of heat lost need not fall by exactly four. These cases keep 25% carbon and oxygen access.
- **access** changes edible surplus from 25% to 75% and accessible net oxygen from 25% to 100%. **terrace** combines access and retention. **network** combines both with resized flow at q = 0.1. **foodOnly** uses that network with 25% oxygen. Full oxygen access is a deliberately generous upper case.
- **engine** changes the nominal builder conversion from 0.53% of local Carnot efficiency to 5.3% or 53%. **combined** adds these changes to terrace. **network** is also tested with each new engine. We regenerate the 630 three-year lattice trials per changed engine, keeping the tissue factor, thermal window and 300 µmol C/kg uptake limit. The extreme engine uses a bracketed thermal fixed point because the original four iterations can violate the work bound there. The same heat, carbon, oxygen, mineral and pressure checks apply. An efficient biological converter of this kind is unproven.

## Predator budget

The predator gets the smaller of requested prey and prey it can oxidize with remaining accessible oxygen in the same cluster that quarter. The model assigns 0.10 kg C per wet kg, 80% assimilation, 0.48 J per µmol C and 1.428 mg O₂ per 0.48 mg respired carbon. Thus 1 kg of wet catch supplies about 3.20 MJ and consumes 0.238 kg O₂. A 1 kW consumer requires about 9.86 tonnes a year. Catch is separate from natural mortality. The predator fully oxidizes its assimilated ration. No secondary recycling, growth reserve, other food, stored oxygen or oxygen transport among clusters is supplied. Numerical assertions check stock and oxygen at each step. Harvest can stimulate production when a smaller swarm spends less on maintenance. Treating ungrazed production as a fixed harvestable amount would miss that feedback.

In the original growth rule, the most a swarm can add before hunting in a quarter is (1 − 0.35/4 + 1/4) = 1.1625 times its starting stock. If hunting takes the requested fraction, the break-even ceiling is 1 − 1/1.1625 ≈ 13.98% quarterly. Higher pressure is unsustainable in the absence of oxygen limits on hunters. At 15% requested, all 64 reference swarms were extinct by the last census. This threshold is built into the growth rule.

The baseline comparison uses means over the final century across terrains. The earlier 5.15 kg result was a median of means over years 100–299 without hunting. The no-hunt standard reproduces those data by seed. The two summaries differ slightly even before adding a predator.

## From a terrace to a hunting range

The starting world has 1,000 fields and 96,000 modeled outlets. At 10% allocation and a tenth of the original flow per field, there are 100,000 fields and 9.6 million outlet patches. These counts express capacity, not detections. The mean density in the latter case is one terrace per 262 km². The geometry of each terrace is unchanged, so the experiment also increases total heat-exchange area. We have not modeled the cost of building all those pipes.

The map treats groups of terraces as points on a sphere. The home field is drawn uniformly among all fields. Other districts are independently and uniformly placed by area. Squared distance on the normalized equal-area disk is uniform on [0,1], with surface distance d = 2 R asin(sqrt(u)). The distance to the nearest other district has survival probability (1 − u) raised to D − 1 for D districts. The calculator counts every terrace in every district whose center lies in range. The map shows up to 5,400 outlying centers. It also uses the exact capacity of the final partial district. The catchment radius reports how much of the uniformly heated seafloor would have to feed a district at perfect capture. Deep focusing, local heat storage or lateral heat transport would be necessary where the catchment exceeds the nearby heat supply. There is no geological placement, heat routing, or current-driven aggregation model at this scale.

At 10% source allocation the insulated, scaled network with original biological parameters yields a mean of 3.017 kg per terrace per year. A 1 kW hunter needs 3,270 terraces. A district delivering about 450 MW at its mouths comprises 1,757 such terraces and offers about 537 W in food. Those terraces need 737 MW at clean capacity, equivalent to collecting all of the mean heat from a 121 km radius. There are 57 districts, with a median nearest neighbor 321 km away. This is food accounting. No such heat collection, migration route, biological pressure tolerance, concentrated swarm or seasonally synchronized hunt is established.

| Scenario | Rock share | Fields | Mean total wet catch per year |
|---|---:|---:|---:|
| Earlier structure and food access | 1% | 1,000 | 3.35 t |
| Split flow ten ways with fixed pipes | 1% | 10,000 | 0.016 t |
| Scale pipe conductance with flow | 1% | 10,000 | 10.76 t |
| Also quarter the loss coefficient | 1% | 10,000 | 30.17 t |
| Same improved pipes, more rock power | 10% | 100,000 | 301.67 t |
| Also expose 75% of food, keep 25% of oxygen | 10% | 100,000 | 134.35 t |
| Expose 75% of food and all oxygen | 10% | 100,000 | 731.72 t |
| Also raise engine coefficient tenfold | 10% | 100,000 | 1,480.45 t |
| Instead raise engine coefficient a hundredfold | 10% | 100,000 | 1,940.96 t |

The annual ration comparison uses the estimated mass consumed on a feeding day, not a year-round whale diet. We specify 100 feeding days as a round stress test. The California blue whale benchmark is 15,904 kg/day and the Antarctic minke benchmark is 685 kg/day. Annual catch pooled across the whole moon is a generous upper comparison for one hunter. The model cannot say if those meals can be caught fast enough, whether oxygen is concentrated enough to breathe, or whether a viable breeding population could persist.

### Evidence

- [Savoca et al. 2021, Extended Data Table 1](https://www.nature.com/articles/s41586-021-03991-5/tables/1) supplies modeled Earth whale daily rations and their interquartile ranges.
- [Bemis, Lowell and Farough 2012, Table 2](https://doi.org/10.5670/oceanog.2012.16) give 225 MW diffuse plus 225 MW high-temperature outlet power for Main Endeavour. Our comparison matches combined discharge only. It does not assume Earth temperature, area or ecology.
- [Elderfield and Schultz 1996](https://doi.org/10.1146/annurev.earth.24.1.191) summarize 2–4 TW axial and 9 ± 2 TW total hydrothermal heat on Earth. [Davies and Davies 2010](https://doi.org/10.5194/se-1-5-2010) estimate 47 ± 2 TW total surface heat. The ratio for axial power is a loose analogy, not a constraint on Europa. Much of the broader circulation is cool.
- [Green et al. 2025](https://doi.org/10.1038/s41550-025-02508-8) and [Byrne et al. 2026](https://doi.org/10.1038/s41467-025-67151-3) describe geological difficulties. Zero working vents remains possible.

## Files and reproduction

In eu/papers/vent/range, runs.csv contains the histories summarized by year window. The key is case, gain, rate, flow, seed. Power is W, element flows g C or g O₂ per year, stocks adult equivalents, cover the sum of fractions across 96 patches. Divide catchC or newC by 100 to get wet kg per year. earlyCatch and lateCatch are means over years 100–149 and 250–299. originalGrowth refers to years 100–299 in the same run. final is the year 300 stock.

summary.csv has one row per configuration. q is flow relative to the original. supply, input and output are MW, heat is intercepted kW, wet and stock0 are kg with and without hunting. food, carbon and spare are kg C/year. growth, catch, p10, p90, annual0, early and late are wet kg/year. o2 is oxygen used by predators in kg/year. dead counts empty swarms at year 300. The two catch percentiles describe terrain and demographic variation only.

Use Python 3.11+ and Node 22+ with Bash. From eu/papers/vent/range, in a fresh copy, the complete rebuild is

    bash recalibrate.sh /tmp/europa-range-work
    bash sweep.sh /tmp/europa-range-work
    python build.py /tmp/Europa-976-feeding-range.html
    node test.cjs /tmp/Europa-976-feeding-range.html
    python package.py /tmp

Only the last browser test needs the Playwright Node package and Chromium, either /usr/bin/chromium or CHROMIUM. The first two steps take several minutes. They can be skipped to regenerate the calculator directly from runs.csv. The original contributions follow the [project's CC0 terms](https://creativecommons.org/publicdomain/zero/1.0/). Existing terms on underlying geochemical data remain in force.
