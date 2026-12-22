# The living wall · Europa 976

[Open the lab](https://eu.mino.mobi/vent/descent/builders/) or open **Europa-976-living-wall.html** locally. Play starts at a 9 mm collar and advances 720 simulated days. Rotate the chimney, switch to Channels and tap a branch to inspect it. The browser solves the equations locally, including all selection trials. With WebGL disabled it draws a rotatable projection. Every decorative crystal and tuft is an illustration.

The earlier [vent tree](https://eu.mino.mobi/vent/descent/) still runs its original competition on a prescribed substrate. Select Ancestry there to transfer a colony's thermal shift, breadth, valve strength, threshold and mineral secretion. Blind trials transfer the founder's expressed traits. The transplant gets a fresh collar, no family wealth and a separate construction program. The ordinary Build view uses founder physiology. This is a new experiment on an established colony. It leaves the original genealogy unchanged.

## What changed

A living mantle covers the ocean side of a mineral sleeve. A hypothetical converter reaches a chosen fraction of the way through the wall's **thermal resistance**. A deeper pickup may expose it to a larger temperature difference. The mantle experiences the cooler surface temperature. Every six hours a pressure calculation divides the source flow, ring by ring. Heat withdrawn at the root cannot be used at the tip. Growth moves the skin outward and can line the bore. A surviving tip with enough precursor and organic carbon can extend or pay for two daughters. The network is free to choose its own length, heading and topology within the rules below.

On day 720 of warm spring 976, the default build has 71 rings, seven forks and eight living tips. Its height is 67.4 mm and the sum of tube lengths is 213 mm. At the end the wall draws 76 W from 121 W relative to the surrounding water. Its instantaneous chemical power is only 49 mW. The score of 1,304 mmol is accumulated surplus, separate from living tissue. These values describe the simulation.

## Six springs and two follow-ups

Three independent searches trained on each spring. Each used 12 designs for 12 generations on two new common seeds each generation. All 18 final winners were frozen before 20 fresh seed comparisons per site. Seeds are 976 + 7919i for i from 0 to 19. The settings and fixed plans are in search.mjs. Random decisions depend on lineage keys and growth seed. Siblings share their physical environment up to the fork. Once designs diverge, even matched seeds can encounter different rings.

* 5,184 training histories appear as 2,592 two-replicate scores in pedigree.csv.gz. Each family is identified by spring, search index and within-search ID. Parent −1 marks a founding design. Generation numbers here start at zero.
* 2,400 evaluations in trials.csv.gz cover 20 conditions per seed. They include extensions, their absence, abiotic deposition, collector positions, mineral placement, resource changes and the three searches. The gallery buttons use the frozen designs, evaluated again under your current settings.
* 240 evaluations in forks.csv use the two branching plans with equal nominal opening area. In strong crosscurrent, widening plus ordinary branching beat widening alone in 17 pairs out of 20 and raised the mean from 2,193 to 2,285 mmol. At equal total area there were still 13 wins. Five stalls pulled the mean down to 2,031 mmol.
* 60 evaluations in clearance.csv remove the space check for three crosscurrent plans. With intersections allowed, the equal-area mean recovers to 2,249 mmol. This physically impossible diagnostic identifies sensitivity to branch crowding. It cautions against drawing a strong conclusion about the best opening area.

That is 7,824 primary and area-control histories plus 60 diagnostics, **7,884** total. No archived run reached the numerical size limit. See wall-notes.pdf for the illustrated comparisons. The percentages are ratios of paired sample means. These are explorations of assumed mechanisms. The spread across seeds describes this particular model.

## Calculation

1. The inlet and bath are held at prescribed conditions. The prewarmed local bath is 4 °C at 162 MPa. Three 3 mm bands start with a 2.5 mm inner radius and 2 mm of mineral. Each has 5 µmol organic C per 3.5 mm² of outer skin. The user-specified flow is the open-source rate in g/s. In relative resistance units the source contributes 45/2.5⁴ and each pipe contributes L/r⁴ with lengths in mm. A reverse pass combines daughters in parallel, then a forward pass splits a single hot stream in proportion to downstream conductance. This assumes constant viscosity, a common outlet pressure and laminar scaling.
2. Outer pore-water demand scales with skin area, seeded exposure, the square root of crosscurrent relative to 0.84 and a delayed valve. A 0.42 g/s network cap limits combined deliveries. The water carries 1,000 µmol inorganic carbon per kg, with fixation capped at 300 µmol/kg. The heat capacity rate is 4 W/K per g/s. Area-specific resistance is R ln(R/r)/0.52 in SI units plus a film resistance 1/h. The film coefficient increases with cold water delivery. The collector position is 1/h plus depth times the mineral resistance measured from the ocean. Along each band the exact exponential cooling solution uses the full resistance reduced by the fraction of chemical work times the resistance outside the collector. Four iterations couple heat, temperature and work. The remaining heat warms the bath. All parents pass their actual outlet temperature to their children.
3. A stipulated thermal engine has an upper efficiency of 0.0053 times the Carnot fraction between pickup and bath. Coverage, temperature tolerance and traits reduce that bound. Reaching deeper has no separate price, so this is a favorable test of deep collection. Each µmol of carbon fixed costs 0.48 J and yields one µmol oxygen. Side-stream sulfide and maintenance use oxygen. Respired carbon returns to the dissolved pool. Prolonged maintenance deficit kills tissue and leaves the sleeve. Living stores above 18 µmol per patch enter the colony surplus. Extinct colonies receive zero reproductive score.
4. Carbonate equilibrium tables give saturation and signed calcite capacity as functions of skin temperature, net inorganic carbon uptake and calcium. Bilinear interpolation uses the original lab tables at 1, 2 and 5 mmol/kg and the survey tables at 3 and 4. A living band captures up to 23% of available supersaturated material times secretion and capture multipliers, bounded at 100%. Abiotic deposition uses 3.5% and dissolution uses 16%, stopping at a protected 0.38 mm scaffold. Locally retained mineral increases when hot. Its volume changes the bore and outer radius at 2.71 mg/mm³. The minimum surviving opening is 0.36 mm. Remaining precursor flows toward tips using the same split fractions as hot water. In the fixed-length control, unused precursor leaves the system.
5. Extension consumes the complete mass of a new sleeve, 0.16 µmol of organic matrix per µmol calcite and enough carbon to stock the new skin. The wall gets thicker above a shifted 42 °C target and thinner below it. After four bands with a bore above 1.25 mm a tip can attempt a fork. The choice is fixed for that tip until it can pay. New radii equal the previous radius times one plus the taper, then times 0.81 at a fork or 1/√2 under equal area. Results are constrained to 0.85–5 mm. Extensions perturb their heading in 3D with an upward bias. A branch can test eight rolls. A failed clearance check permanently arrests the tip. Tip growth stops at 384 bands. A warning marks truncated browser runs.
6. Evolve selects for surplus carbon. Offspring packets cost 5 µmol of accumulated C. One champion is retained when possible. Other parents are drawn from finite packet counts and five construction traits can mutate independently. Every candidate is tested on its own collar. The browser runs eight generations of ten candidates on two seeds per generation, then evaluates the winner on the display seed. Selecting a generation and Grow winner replays its leading design on that same display seed. Export the trials before changing designs to retain the ancestry and settings.

The solver treats the network as cylindrical control volumes. Nearby bends and junctions can overlap in the illustration. The clearance heuristic checks new endpoints, permits local junction overlap and ignores later collision due to wall thickening. It models neither mechanical failure nor three-dimensional plume mixing. Coolant, solutes and pressure conditions are renewed at the boundaries. No special energetic price is assigned to junctions or precursor transport. The common carbon reserve assumes rapid transport through the colony. There is no sediment, grazing, genetic competition within the tissue, explicit mineral grain physics or direct eroding of the founding bore.

## Reproduce

Use Node 22, Python 3 and a local server. From eu/papers/vent/builders run the following commands. Run the server in another terminal. The two compressed files and both follow-ups are already included.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory ../../../public
node check.mjs
node browser.cjs
node browser.cjs http://127.0.0.1:3000/vent/descent/builders/ --flat
python3 table.py
node trials.mjs
node forks.mjs
python3 summarize.py .
node film.cjs frames
python3 report.py frames
python3 package.py /tmp/europa-wall
```

For parallel replication, run trials.mjs with each of steady, lean, poor, fast, hot and cool as the sole argument in a clean working directory. Pass that output directory to summarize.py. Browser tests and film.cjs use Playwright and Chromium. Set CHROMIUM to override /usr/bin/chromium. The film also uses ffmpeg. The PDF uses ReportLab and Debian Liberation fonts. package.py uses esbuild on PATH or the ESBUILD variable. To include the film in the zip put Europa-976-living-wall.mp4 in the output folder before packaging. The offline HTML already embeds all computational dependencies. The link back to the tree requires a connection.

The JSON network uses mm in a right-handed frame with Y up and zero-based band indices. All event times are days. Temperatures are °C. Band r and R are inner and outer radii. Power, work, budget, heat and exhaust are W, with work denoting the chemical part of heat. Flow and water are g/s, delta is mg/day, stock, spend, credit and harvest are µmol C, oxygen is mg O₂, bank and stone are mg CaCO₃, skin is mm² and used is the integrated fraction of inlet heat withdrawn. The daily CSV includes end-of-day states and absolute accounting errors. Mass errors are mg, organic and chemical errors are µmol, water errors are g/s and heat and power errors are W.

## Provenance

[Inventing Europa](https://rxiv.mino.mobi/minomobi.com/inventing-europa/v1/) provides scenario context. No Europan vent or metabolic organism has been observed. The thermal metabolism is invented. [Lost City](https://doi.org/10.1126/science.1102556) is an Earth carbonate chimney analogue. [Xie et al.](https://doi.org/10.1016/j.apenergy.2015.12.036) studied engineered vent thermoelectrics. The inherited 162 MPa equilibrium tables use [PyGeochemCalc](https://pygcc.readthedocs.io/) 1.5.4, thermo.com.dat, speq23, JN91 and SUPCRT. They do not validate the growth rates or the conversion from heat to stored carbon. Original contributions follow the project’s [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) terms. Three.js, OrbitControls, Inter and IBM Plex Mono retain their licenses, included here. Third-party data and tools keep their own terms.
