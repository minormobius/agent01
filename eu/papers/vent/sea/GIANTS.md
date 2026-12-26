# Growing giants

[Explore the 60 metre test](https://eu.mino.mobi/vent/sea/neighborhoods/mouth/giants/). A simulated colony moves upward on its own mineral deposits. We stipulate a viable starter crown and two possible plumbing arrangements. We ask whether the crown could stay alive as the foundation grows. The experiment does not establish which arrangement would evolve, whether one individual would persist, or whether such a spring or organism exists on Europa.

## Earth analogues

At Lost City the 60 m Poseidon edifice is a composite of towers, spires and flanges. [The 2024 fluid mixing study](https://doi.org/10.1029/2023GC011011) describes the field. [Ludwig et al. 2006](https://doi.org/10.1016/j.gca.2006.04.016) document young porous aragonite and brucite, loss of brucite and progressive calcite infilling. [Ludwig et al. 2011](https://doi.org/10.1016/j.gca.2011.01.008) date carbonate deposits. Field activity can span many generations of vents. The 30,000-year benchmark here is a chosen comparison window. None of the work at Lost City establishes the lifetime of a single modeled source or the composition of Europa's ocean.

## Reproduce

From the archive root or eu, use Node.js 24.22.3 and Python 3 with NumPy and SciPy. Node requires no extra packages. The supplied mixing table is sufficient for all Node checks.

```sh
node papers/vent/sea/giants-sources.mjs
python3 papers/vent/sea/giants-mixing.py
node papers/vent/sea/giants.mjs
node papers/vent/sea/giants.test.mjs
```

The first three commands check the sources, mixing table and trial CSV respectively. Pass `--write` to any of those to regenerate its result. Exact checks may be sensitive to runtime or platform. In the source checkout use `python3 papers/vent/sea/package-insulation.py --giants` after regenerating. The interactive runs call the same model in public/vent/sea/neighborhoods/mouth/giants/model.mjs. The illustrated section has an enlarged horizontal scale, crown, cutaway and decorative ledges. Only vertical position is to scale.

## What is held fixed

* Start with [the 180 m arrangement](https://eu.mino.mobi/vent/sea/neighborhoods/?layout=180), original founders, seed 976 and field year 250. Copy the realized mass flow q and sensible power W for B04, B03–05, B01–06 or B01–16. Sum q and W to get one inlet at 4 + W/(4q) °C with q in g/s. The number of fine ducts is the sum of starter capacities from the mouth geometry. A case consumes the selected sources once. Pooling assumes lossless rerouting to one new foundation below the bed. The separate cases cannot run simultaneously on the same water. No feedback into the original map is implied.
* The starting 15 cm crown is supplied once. Trunk height starts at zero, excluding the crown. The load model considers a vertical cylinder with a 25 mm central bore radius, solid fraction 0.40, grain density 2,710 kg/m³ and water in the pores. It adds a separate mass allowance for a full set of 2.5 mm bore, 4.5 mm outer radius ducts per metre advanced, even when older ducts are abandoned. In the exposed control these ducts carry the water. In the shared case the centre carries the water up to the crown. We assume the mineral apron stabilizes the ducts. Deposition and ageing are represented by their net compact volume. Pore closure and mineral phase changes are unresolved.
* The previous terrace simulation prescribed breakage above a random height (14.03 m at B04). We replace this artificial ceiling for the tower test only. The new screen uses gravity 1.315 m/s² and submerged weight from the solid mass times 1 − 1030/2710. For a fixed base and free end of length L including the crown, use the Euler load π²EI/(4L²), with second moment I of the annulus and an effective wet modulus E. Treat the entire weight as a tip load. Add the bending stress from drag at the fast current, coefficient 1.2, to axial stress for a separate 1 MPa compression check. Require a factor of two in both tests. These are assumed strengths, with no explicit joints, fatigue, impact, seismic or foundation failure.

## Heat and life

In the shared geometry, water rises through a 50 mm diameter inner channel. In the exposed control the same requested supply splits into separate 5 mm bores with 2 mm walls and conductivity 0.52 W/(m·K). Both have the same crown. External water is at 4 °C with a film coefficient of 115 W/(m²·K) along the trunk. For n channels, inner and outer radii r and R, the conductance per vertical metre is

```
G = 2π n / (ln(R/r)/k + 1/(115 R))
λ = −ln(1 − fractional loss per metre)
q(z) = q(0) exp(−λz)
T(z) − 4 = (T(0) − 4) exp(−G expm1(λz) / (4 q(0) λ))
```

Use z in place of expm1(λz)/λ when there is no leak. Escaping fluid leaves with its local enthalpy. Neither its heat nor its minerals return to the crown. Flow cannot exceed the snapshot. Available head is 30 Pa plus a conservative buoyancy allowance using the coolest temperature in the riser, constant expansion coefficient 0.00015/K and density 1,030 kg/m³. Use inlet mass flow throughout the friction estimate for the trunk, and delivered flow for the crown. Viscosity is 0.35 mPa s. Blend laminar resistance into the smooth-pipe Blasius law over Reynolds numbers 2,000–4,000. Minor loss coefficients are 1 and 2 for trunk and crown respectively. Bisect to throttle the supply if needed. The unused fraction bypasses the tower at the bed.

The terminal equipment consists of fifty 3 mm bands per duct. Each band calls the same wallBand used in the earlier growth model with the B04 strain, fast external current, finite external water and no imports from lateral roots. Direct uptake is capped at 300 µmol C/kg. The terminal band must cover local upkeep. Total crown fixation after maintenance must cover replacing the fine tubes as the crown advances, using the previous 0.16 mole organic C per mole of calcite plus 6 µmol C per 3.5 mm² of new skin. The surrounding scaffold precipitates passively. At the first failed test the fine tubes become bare heat exchangers and remain bare. This is a conservative rule for continuous tip survival. Remaining patches of living wall, recovery, multiple crowns, recolonization and a food web are outside this model.

## New mineral

Each kg discharged at the crown mixes with a kg of unspent ambient water at the mean temperature. Both have 5 mmol/kg Ca and 60 mmol/kg Cl. The ocean parcel has 1 mmol/kg DIC and pH 8.5 at 4 °C. The vent parcel has no DIC, with 0–3 mEq/kg of alkalinity represented by excess sodium. At 162 MPa we interpolate log K from the existing chemistry data, use the Atlas speciation solver, conserve sodium and chloride, and solve for calcite saturation. Each mole deposited consumes a mole each of DIC and calcium and two equivalents of alkalinity. The browser interpolates equilibrium yields in 2 K increments. One kg of vent flow can produce at most 100.0869 mg of calcite in this scenario. We take a prescribed share of the equilibrium potential and send the rest away. We never add the old field deposition or living-wall precipitation to this supply. This is a conditional calcite calculation. Neither the mixing rate nor the retention is measured. The calculation omits magnesium, brucite, sulfide and detailed kinetics.

Each year repair an assumed loss equal to circumference × height × radial wear × solid fraction × grain density. This is a sensitivity parameter for surface loss including dissolution. It is independent of pipe leakage. Divide the spare mass by the solid mass per metre for the advance rate. The default integration uses 0.25 m steps with the midpoint rate. Stop before loss of net deposition or load margin, or at 80 m. Height estimates near a stall are sensitive to discretization. For the six-outlet reference, reducing the increment to 0.0625 m shifts the living ceiling by 0.0625 m and the 60 m time by less than 0.01 year. Parameter uncertainty dominates numerical resolution.

## Read trials.csv

Each of four feeds and two routes has 180 rows. Radius is in metres, k in W/(m·K), leak in percent per metre, alk in mEq/kg and wear in µm/year. The fine tube control repeats for the three values of k, because that setting belongs to the central channel. The sweep uses 23% retention and 1 GPa effective modulus. live_m and stone_m give the highest continuously productive and physically supported heights reached, with stop indicating the limit on stone. Blank target values indicate the column did not reach 60 m. alive_60 checks the continuous tip condition there. reaches_30k additionally requires arrival within 30,000 years. temp_60 is crown inlet °C. The last two fields give the safety factor and retained kg/year after repair. Scenario counts are sensitive to the chosen grid and have no probability interpretation.
