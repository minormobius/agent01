# Heat in the living trunk

[Explore B04 on Europa Atlas](https://eu.mino.mobi/vent/sea/neighborhoods/mouth/insulation/). This is a sensitivity study at one invented vent. The organisms and their conversion of heat to chemical work are conjectures. No Europan vent or organism has been measured.

## Reproduction

From the archive root or the eu directory, run these commands with Node.js 24.22.3. They use only the files supplied here.

```sh
node papers/vent/sea/insulation.test.mjs
node --max-old-space-size=3800 papers/vent/sea/insulation.mjs
```

The first command reconstructs each thermal profile in the annual table. It checks the power balance, a bare duct, local break-even and the paired comparisons. The second regrows 180 colonies and checks all 1,080 rows against the supplied CSV. Allow a few minutes. Pass `--write` to the second command to replace the CSV. Exact comparisons can depend on the runtime and platform. In the source checkout, run `python3 papers/vent/sea/package-insulation.py` from eu to refresh the archive.

## Where the power comes from

Every 3 mm section of a duct exchanges heat with a 4 °C ocean. In the vent model the thermal power removed is the mass flow times the specific heat of water (4 J/g/K) times the fluid temperature drop along that section. Most goes to the ocean. The model allows a living film to divert a small fraction into gross chemical work. A bare mineral wall can still conduct heat, but its work is zero. The budget assumes living tissue remains available on surviving walls. It does not predict how the colony might lose or recolonize old tissue.

The converter uses a fraction of the Carnot limit between the collector in the wall and the ocean. A temperature response at the outer skin weights that fraction. For this strain the response goes to zero at 9 °C and 71 °C and reaches full strength from 31 to 52 °C. Available substrate also limits work. The code is in `public/vent/descent/builders/network.mjs` (exchange) and `public/vent/sea/neighborhoods/mouth/engine.mjs` (wallBand). The growth model and browser both call these functions.

The profile reader varies the local fluid inlet at fixed flow, geometry, living coverage and substrate supply. It finds the coldest point where gross fixation covers the skin's local maintenance, first in 5 K steps, then by bisection. The same operating point yields three differences above the ocean, one each for fluid, collector and skin. This diagnostic excludes shared pumping, root maintenance and construction. At the hot end, an overheated skin can fall below upkeep again.

The old trunk excludes the 9 mm starter collar and the last 150 mm along the duct, for every treatment. The calculation sums all simultaneous paths through a band, including both daughters at a fork. At six years in the Atlas water setting, lineage 978 with 150 mm left thin has 122 older bands. Their collector temperatures are 53–113 K above the bath. Their lower break-even levels are about 17–19 K above it. These bands supply 18.81 W of 23.14 W gross chemical work from 2.33 kW of heat transfer. These numbers describe the model and depend on keeping the wall alive.

## Growth and treatments

The snapshot module rebuilds B04 on the 180 m terrace in year 250. The simulation uses the twelve published winner programs in public/vent/sea/neighborhoods/mouth/radial.csv. Each starts with two seed sectors, 30 Pa head, fast current, 18% uptake and full closure target. The original search selected for spare carbon after three years. These tests reuse those winners. Each comparison grows the same program twice and charges the actual resulting geometry.

The supplied cases keep the 2.5 mm parent bore, basal 9 mm seed section, and wall packing density fixed. Bore clearance is never spent on extra thickness. Each new 3 mm extension either has thick or thin walls or accompanies a thickening step on one older band. The update adds mineral volume and skin area on the affected segment exactly once. This treats the sleeve itself as the structure. Mechanical capacity and changes in drag are unmodeled.

## Case names

| Wall rule | Atlas water | Buoyant draft | Draft and renewal |
| --- | --- | --- | --- |
| Reference, 2 mm | standard | draft | freshDraft |
| 2.5 mm above seed | wide | wideDraft | freshWideDraft |
| Leave latest 150 mm at 2 mm | late | lateDraft | lateFresh |
| Leave latest 300 mm at 2 mm | later | laterDraft | laterFresh |
| Same price and shape as 150 mm, original radial resistance | sham | shamDraft | shamFresh |

Lengths are measured along the duct. A Y halves each daughter's cross-sectional area, so the parent radii and thicknesses scale by 1/√2. Resistance to heat flow per unit length is proportional to ln(R/r)/k. For the thermal control, k increases from 0.52 W/(m·K) by a factor ln(5/2.5)/ln(4.5/2.5) in thickened sections only. This preserves the original conductive resistance per metre while allowing the external exchange area to change. It isolates the added insulation at the price of changing the assumed conductivity.

Draft is estimated only after sealing. Integrate ρ g α (T − 4 °C) dz along the hot path with ρ = 1030 kg/m³, g = 1.315 m/s² and α = 0.00015 K⁻¹. Iterate flow and temperature to within 0.0001 Pa. This sensitivity test uses the plume model's constant expansion coefficient. It omits salinity effects and extrapolates the linear supply curve for negative relative chamber pressure. Renewal takes the greater of the original direct-wall allowance and 10% of ambient mass flow through the original central strip of width 2 × (throat radius + 9 mm) and current colony height. The area-based flux limit still holds. The lateral filters never draw carbon from this strip. The 10% value is an assumption used to probe the supply limit. The actual wake could divert much of that flow.

## Reading the table

Each row is an annual sample. mm is vertical height, path is length along a duct in mm, throughput_g_s is total hot flow, and inlet_C, exit_C, baseSkin_C and tipSkin_C are temperatures in °C. heat_W is incoming thermal power above the 4 °C bath. exhaust_W excludes central bypass. work_W is gross chemical output. spare_kg_C is unspent carbon in the hypothetical colony account. rate_g_day is net carbon accrual before the next construction event. stone_g is cumulative deposited construction mass beyond the seed, mineral_g_day is net retained carbonate, bank_g is unspent carbonate and tip is last-band surplus in µmol C per day. draft_Pa and p_Pa are buoyancy head and chamber pressure relative to the bath. The three wait fields measure days from the most recent event to the next purchase. A negative component indicates a resource already in surplus. A blank means there is no next purchase.

Use paired ratios before taking the median when reporting relative gains. Ratios of the separate medians can differ. Seed numbers identify searches at the same imagined vent. The results are conditional on speculative metabolism, wall properties and an imposed external current.

The remaining columns let the browser recover the wall calculation. `strain` indexes the response library. `split` counts the 3 mm sections beyond a fork. `areaBands` is the exposed area per parent in reference band areas. `coldKg` and `each` are external water in kg/s and hot flow in g/s per parent. `imported` is the root supply in µmol C/s and `n` is the number of parent ducts. `wall_heat_W` excludes both bypass and exhaust. `old_heat_W` and `old_work_W` sum the thermal transfer and gross chemical work of the old trunk.
