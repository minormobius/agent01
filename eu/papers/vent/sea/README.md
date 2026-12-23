# The 1,480-tonne sea

This is a speculative extension to [Europa Atlas](https://eu.mino.mobi/vent/sea/). There are no observed Europan vent fields. Draw 976 supplies a thermal history and basin parameters. It does not locate the terrace or constrain these organisms.

* The [feeding range](https://eu.mino.mobi/vent/sea/range/) uses 4,480 histories. See [the sweep](../range/README.md). At 10% of the rock heat and one tenth the usual supply per terrace, the accounting allows 100,000 terraces. Multiplying by the mean simulated annual wet catch of 14.804 kg per terrace gives 1,480 tonnes annually. The 400 terraces in the district viewer sample 64 histories. District geography is illustrative.
* The [branching experiment](https://eu.mino.mobi/vent/sea/tubes/) holds the rich-case lineage fixed at each of 43 shared patches in year 250. It changes inlet temperature, engine coefficient and then per-path flow. The 129 comparisons pair the last two treatments across three growth seeds. Fork counts are cumulative. The same thermal and hydraulic growth solver supplies the atlas specimens.
* The [flow experiment](https://eu.mino.mobi/vent/sea/flow/) freezes one terrace for a day. The simulated patch power, bed and mineral stacks enter the water calculation. Surplus carbon weights a single passive pulse. The tracer has no feedback on the catch calculation.

## Which model is current?

The [living tube](https://eu.mino.mobi/vent/) is the entry point for the biological conjecture. The geophysics paper supplies the warm history of draw 976. The spring geography, fluid chemistry, starter colony, thermal converter and ecology are extra assumptions.

A living 9 mm mineral collar at an outlet surrounds a hot flow. A hypothetical converter exploits the temperature difference between the pickup plane and the cold bath. It pays the energetic cost of organic carbon fixation and oxygen production. Uptake and respiration change the local carbonate budget. The colony can retain some calcite, insulate the wall and fund tip extensions. Flow divides at a fork. Two branches can form a hydraulic connection. The resulting geometry affects heat and continued growth. A dead tip, loss of all living tissue and a predicted load failure are distinct outcomes. Origin of the starter collar and an actual molecular mechanism remain open.

All current specimens come from sea/case.mjs replay, which calls the living lattice solver. The inlet temperature, open flow and resident growth rules come from one field snapshot. The 1,095-day colony replay holds these fixed. Its day is separate from the field year. The growth seed chooses an individual within the resident form. The B04 reference is field 193, terrain 976, year 250 and growth seed 976. It has a single fork, loses both tips and retains living tissue below them. E02 under the same settings shows a fusion. The field calculation uses calibrated mean responses, so the displayed channel is an example under those conditions. The three-dimensional reef shows aggregate deposits with a separate inset of the channel.

The [archive](https://eu.mino.mobi/vent/archive/) preserves the fixed chimney, selection on prepared surfaces, tree-only builders, unrestricted lattice trials and the lower-yield field. Their defaults are historical experiments. An ancestor in the original tree is not the documented ancestor of a current tube. The reference case and all alternatives remain speculative.

Use node papers/vent/sea/living.browser.cjs to test the timeline, the comparison, a seed change and a bare outlet on desktop and mobile. The script takes the same server argument as browser.cjs.

## Flow assumptions

The grid spans 600 by 200 m. A fixed upper surface 30 m above the datum gives spatially variable depth H. Subtract a Gaussian footprint with the modeled stack height and a 4 m standard deviation per patch, then limit depth to at least 3 m. The flat control sets depth and plume rise to 30 m, so its differences include changes in entrainment. The pressure potential uses linear drag with the mobility absorbed into the units. Face-normal velocity is minus the potential gradient. The divergence of depth-integrated flux balances distributed upward withdrawal. The boundary potential imposes a uniform background over an unobstructed flat bed. Only speed comes from the basin calculation. Direction and mixing are scenarios.

The lift case applies the dimensional scaling for an unstratified pure plume, Q = 0.11 B^(1/3) h^(5/3), with h the distance from a mouth to the model top. See [Morton, Taylor and Turner (1956)](https://doi.org/10.1098/rspa.1956.0011). The coefficient and seawater properties are assumptions. Each patch acts as one plume and the full thermal power of the mouth drives buoyancy. The estimate ignores merging, finite source size, heat retained by colonies, bending in crossflow, salinity and stratification. Water discharged by a vent is assumed to rise locally. The lateral boundaries supply the entrained volume. No returned water from above is tracked.

Internal faces share a single signed water flux. Tracer mass uses upwind advection, diffusion of concentration and explicit steps with at most 85% of any cell's mass removed per step. Over the 24-hour window the only losses are advective export through the sides and upward withdrawal. Check the two exports separately. They represent different fates for a passive tracer and neither measures mortality. The chart uses 15-minute samples. Interpolated colors share a logarithmic scale between paired treatments, normalized to the initial peak of the selected release. Streamlines show local directions at a separate display speed.

## Reproduce

Run from the eu directory with Node 22. The atlas self-test includes the fast checks.

    node papers/vent/sea/check.mjs
    node papers/vent/sea/branching.mjs
    node papers/vent/sea/sensitivity.mjs
    python papers/vent/range/build.py --site

The first recomputes both background speeds from thermal.csv, checks consumer budgets and tests a flat uniform current, a stationary pulse and the two full transport runs. The second regrows all 516 specimens and checks the stored references. Pass --write to regenerate stations.mjs. The third writes the downloadable [sensitivity table](../../../public/vent/sea/flow/sensitivity.csv). It includes grid spacings of 5, 2.5 and 1.25 m, flat relief, current and mixing changes, one selected patch and zero imposed current. The last command regenerates the range table from runs.csv. The 10× responses.mjs comes from the 10/public/vent/field directory produced by the range recalibration.

For interaction tests, serve public at port 4321 and run node papers/vent/sea/browser.cjs. The script also accepts an Atlas origin as its first argument. It uses Playwright with Chromium.

## Two neighborhoods

[Two neighborhoods](https://eu.mino.mobi/vent/sea/neighborhoods/?layout=180) is a controlled rearrangement of the 96 outlets in draw 976. The paired runs retain the feed network and initial budget. They enable an exponential dispersal tail for all layouts, including the six-group comparison. The historical field and feeding-range experiments retain their original cutoff. The plume and dye calculations use the selected year's snapshot independently of the settlement rule.

Run `node papers/vent/sea/neighborhoods.test.mjs` from eu. The [reproduction archive](https://eu.mino.mobi/vent/sea/neighborhoods/Europa-neighborhoods.zip) includes the raw results, solver, unit conventions and offline version. The [supporting field notes](https://eu.mino.mobi/vent/sea/neighborhoods/#notes) document earlier tests of canopy height, competition and the timing of crossflow. The live page shares the Atlas field and water modules. Run `node share/build.cjs neighborhoods` to redraw the share image from Sill Ring.

## Swim the vent forest

[Swim the vent forest](https://eu.mino.mobi/vent/sea/neighborhoods/swim/) opens draw 976 at year 250 with a 180 m separation. Entering through the map preserves its experiment and selected spring. Both views use the same simulation, outlet coordinates, relief, stack heights, residents, grazer census and plume solver. In the dive, a fresh three-year replay at each occupied spring supplies the tube geometry. The renderer converts millimetres to metres and repeats this example at illustrative attachment points. The exact mineral shapes, light, particle motion and school choreography are artistic choices.

The Food panel traces one day's mean ungrazed carbon over the next 24 hours. Year 300 uses year 299 for the surplus because the final census has no following grazing interval. Two passive tracers distinguish the two source groups. Each uses the existing 144 × 48 depth-averaged transport grid with diffusivity 0.03 m²/s, plume removal and open boundaries. For each grazer group, the trial clearance is 1 L per adult equivalent per hour with complete retention, apportioned across cells by a normalized Gaussian with a 4 m standard deviation and a 12 m cutoff. Divide total cell clearance by water volume to get the rate k. Each transport step removes the fraction 1 − exp(−k Δt) once and credits each group in proportion to its clearance. Scaling the pulses by the release slider is exact for this linear model. The experiment estimates potential interception without changing the underlying settlement, growth or oxygen budgets.

Run `node papers/vent/sea/swim.test.mjs` from eu to check coordinate agreement, true-scale geometry, carbon conservation, zero filtration, zero surplus, current sensitivity and the last census. Run `node share/build.cjs swim` to redraw the link card.
