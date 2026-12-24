# Krill couriers

[Run the mineral exchange on Europa Atlas](https://eu.mino.mobi/vent/sea/neighborhoods/mouth/couriers/). This is an experiment about the next 3 mm of growth on a fictional vent. The animals, the colony and the exchange are invented. There are no observed Europan organisms or vent-water samples here.

## Reproduction

From the extracted archive root or eu, run the following with Node.js 24.22.3. No packages or network connection are needed for these steps.

```sh
node papers/vent/sea/couriers.test.mjs
node papers/vent/sea/couriers.mjs
```

The first command checks the 24 wall replays, water mass, carbon fixation, calcite, meal, freight and volume budgets. The second regrows all 24 colonies and compares the resulting CSV exactly. Floating point strings may vary by runtime. Pass `--write` to replace budget.csv. To check or regenerate the additional chemical table, use Python 3 with NumPy and SciPy.

```sh
python3 papers/vent/sea/courier-chemistry.py --verify
```

This checks the table against the supplied log K data and re-solves the comparison at 0% and 5% carbon return separately for each band. Use `--write` to replace the table. In the source checkout, run `python3 papers/vent/sea/package-insulation.py --couriers` to package the files.

## Where the carbon goes

B04 is spring 19 in the 180 m neighborhood pair at field year 250. The annual terrace census and the whole-mouth growth model are separate experiments. We borrow only a service scale from the older ecological model. Its share of the pooled grazers assigned to this site is 1,828.69 adult equivalents eating 1,664.20 g C/year or 4.559 g C/day. Abundance and feeding are annual averages. We impose that ration on a colony with the same spring and assume sufficient oxygen. No population, movement or behavioral response is solved.

Each of 12 previously selected root programs in radial.csv grows for 2,190 days at 30 Pa, fast current, 18% uptake and a full seal target, both with the original wall and with the 150 mm delayed jacket from [the insulation experiment](https://eu.mino.mobi/vent/sea/neighborhoods/mouth/insulation/). There is no new selection. At this age all 24 colonies have paid for the carbon required for their next purchase in the sense that they already hold enough. None has the required mineral yet. Spare C is cumulative unspent carbon in the simulation, with no realistic storage capacity or export rule. The ration is charged against ongoing daily production after maintenance and pumping. No credit for the grazer's exhaled C is added to the organic account.

For seed 978 with the jacket, gross fixation is 48.35 g C/day from lateral collectors and 1.67 g C/day from local uptake. Net organic surplus is 43.24 g C/day. This makes the host a potential food source even when deposition is slow. The carbon in calcite comes from dissolved inorganic carbon in the parcel. One mole of CaCO₃ deposition consumes one mole of calcium, one mole of dissolved C and two equivalents of alkalinity. The calcite and organic accounts have different physical meanings.

## The exchange

The browser restores the steady flows at each 3 mm band with the same wall solver the growth model uses. It applies the same cap of 300 µmol usable C per kg of water and the same maintenance rule. Only local net drawdown enters the calcite calculation. Root uptake removes carbon from a separate parcel. We leave flow, metabolic uptake, skin temperatures, costs and growth geometry fixed until the next construction event.

The gas treatment asks what happens when a fraction of the total ingested carbon enters the wall water as CO₂. It can represent the location of respiration or the amount intercepted. These fractions are prescribed. For each band, subtract the returned C per kg of water from net local drawdown. Input water has 1 mmol/kg DIC, 5 mmol/kg Ca, 50 mmol/kg background NaCl, pH 8.5 at 4 °C and 162 MPa. We keep initial total sodium fixed, so adding neutral CO₂ keeps alkalinity fixed before mineral reaction. Use the existing positive drawdown table or its extension for additions up to 100 µmol/kg. Linear interpolation uses temperature and 10 µmol/kg drawdown intervals. Of positive equilibrium extent, 23% is assumed captured and 12% of that reserved for repairs. Negative extent incurs 16% dissolution. A sensitivity case raises capture to 46% at no new cost. The original growth chemistry omits many ions, and the rates are assumed fractions of equilibrium extent.

The cross-check interpolates equilibrium constants in log space at each skin temperature and solves mass balance and saturation again. At 0 and 5% return the largest absolute difference in wall rate was 0.00424 g/day across the 24 snapshots and all signs agreed. This checks interpolation choices under the same chemical assumptions. Different salts or kinetics could reverse a marginal result.

Grain cargo means external calcite recovered after transport, dissolution and bonding losses, in µg/adult/day. Multiply by adult equivalents and divide by one million to get g/day. A gain at the receiver would require the same mass to leave a donor or sediment reservoir. No closed regional budget, external inventory or extra transport cost is modeled. The animal cannot create cargo by grazing the same wall. At positive total mineral rate, divide the mineral shortfall by that rate for days to the next lift. At zero or negative rate the current geometry cannot fund a lift. A lift measures path length, which may differ from vertical height.

## Reading budget.csv

Each row records the selected seed and wall rule, the thermal replay inputs, work, cumulative unspent organic C, daily production, the price and inventory for the next purchase, and daily calcite gain. Fields ending in g_C measure carbon. Mineral masses are grams of calcite. local_g_C and roots_g_C are daily gross fixation by source. water_kg is the entire daily wall stream. days is the remaining baseline wait. match_ug is the payload per adult per day that equals the original daily production of calcite, before any CO₂ effects. The final columns give rates for 5% return, a 200 µg payload, both together and the 46% local capture comparison. The browser computes other choices directly.

## Other minerals and Earth analogues

Divide the baseline net calcite mass by its nominal density to obtain daily compact volume. Multiply that volume by the candidate's assumed density, then convert mass to µmol of formula units per kg of wall water. Divide by overall recovery to get required feed equivalents. Nominal reference densities in g/cm³ are 2.71 for calcite, 2.20 for dry amorphous silica and 2.36 for brucite. Formula masses in g/mol are 100.0869, 60.08 and 58.32. This screen does not solve speciation for Mg or Si, identify source concentrations, or test replacement materials for strength, seals, porosity or thermal conductivity.

* [Schmidt et al. on krill and lithogenic particles](https://pubmed.ncbi.nlm.nih.gov/27641768/) and [Lavaut et al. on isopods and algal fertilization](https://doi.org/10.1126/science.abo6661) motivate the two transport hypotheses. Reproduction is outside this calculation.
* [NOAA on carbonate chemistry](https://oceanacidification.noaa.gov/what-is-ocean-acidification/) describes how adding CO₂ can deplete available carbonate.
* [Ludwig et al. on Lost City chimneys](https://doi.org/10.1016/j.gca.2006.04.016) describe carbonate and brucite precipitation. [Fernandes et al. on glass sponges](https://www.nature.com/articles/s41563-020-0798-1) describe a structural use of hydrated silica.
