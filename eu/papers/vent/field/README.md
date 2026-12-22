# The vent field · Europa 976

Open **Europa-976-vent-field.html** in a current browser. All simulations run locally. The file includes fonts, 3D graphics, the worker, colony response tables and both study notes. External reading links need internet access. The 45.5 second film follows a succession event at D02 without grazers. The vent field PDF contains the full 96-patch chart, paired comparisons and limitations. The moon, field and thermal builders here are a speculative branch of [Inventing Europa](https://rxiv.mino.mobi/minomobi.com/inventing-europa/v1/). No observation has located a vent on Europa.

## Explore

- **Reef** lets you rotate and approach a cluster. Select a mineral tower or use the patch menu. The rock is an aggregate edifice. The colored tips are enlarged symbols for living builders and the plumes illustrate heat flow. The illumination, indicated morphology, plume behavior and relief are procedural. The lab switches to Map on devices without WebGL.
- **Map** shows recent settlement lines for four years, with a line to a selected patch's immediate parent if known. A parent may later be lost. **Flow** tracks an equivalent hydraulic circuit. The vertical lines below the map indicate recharge, heating and discharge. In separate mode a diagram node groups independent pipes for display. **History** gives each patch a row. Select a location in that chart to inspect an event in space and time.
- Use the Field panel to visit D02 at year 52. Step to the next two events. The first Spire dies in a spalling event in year 53. Crown arrives from C01 in year 57. Click From C01 to inspect the source location. The story shortcut restores the original parameters. Inspect any patch by scrubbing or replaying its event log.
- **Seal outlet** imposes an irreversible obstruction in a branch of the calculation. Undo recomputes the baseline. The diagnostic compares flow immediately after intervention with a second full run using the same seed and no seal. Later differences include changed recruitment and survival. At year 35 on B01, 40.430 g/s is blocked, 20.495 g/s is redirected, and the total rate falls 19.936 g/s. The separate-feeder control has no instantaneous diversion.
- **Compare** always runs the three named scenarios with organisms, using the current seed, heat, deposition, drift, dispersal, spalling and manual intervention. Export gives the current scenario's entire JSON record or its yearly CSV. The web build can copy an experiment URL. Reroll changes the terrain and demographic random seed together. Neither organism has continued immigration.
- **Krill** starts with an ungrazed field. Select **Release krill** to introduce 2,000 adult equivalents in year 50. Use **Find swarm** to visit the most heavily grazed patch. Coral rings on the map and the enlarged swimmers show relative abundance. Adjust the release, food access, oxygen retention, metabolic cost and movement, then select **Run again**. **No krill** restores the ungrazed comparison. [Start with a live swarm](https://eu.mino.mobi/vent/field/?krill=2000&year=90) or open Europa-976-krill.pdf for the grazing study.

## How it works

### Terrain and plumbing

The six-cluster footprint is inspired by [Mothra on Earth](https://doi.org/10.5670/oceanog.2012.03). No Earth bathymetry or catalogue points are embedded. Each cluster places six focused outlets and ten broader seeps near a sinuous synthetic fault. Elevation is in local metres and supplies the visual terrain. The fault affects site locations and connectivity. The local topographic slope does not determine currents. Source and fracture locations are imposed. Two sites per cluster inherit extra old mineral and heat loss. These relict structures can host new growth.

There are six hydraulic nodes with unit upstream pressure and zero outlet pressure in relative units. The pressure solver balances a source conductance per cluster, five conductances along the fault and the parallel outlets. At node j, recharge equals the discharge from its mouths plus the signed flow to its neighbors. For an outlet with clean conductance g, conductance while occupied is g times exp(−silt/choke) times (1 − cover + cover × relative flow). Relative flow is the previous year's microchannel result. The lag keeps the solver explicit. The series resistance of an independent outlet is (1/Pclean − 1)/g. It therefore matches each shared opening's initial flow. Preexisting towers are external deposits. Every accessible throat starts clean. The sealed control has zero flow throughout.

The thought experiment allocates 1% of 419.203436 GW of rock heat equally across 1,000 fields. One clean field transports 4.19203436 MW at a 195 K rise, a mass rate of 5.374 kg/s at 4 kJ/kg/K. Water at 4 °C gains up to 195 K at the heater. Source heat scales that temperature rise. At outlet i, the excess temperature is the heater rise times exp(−loss coefficient × clean flow / current flow), with zero rise at zero flow. The difference between source and outlet enthalpy is lost to surrounding rock and water. There is no recharge delay, heat store, feedback to the heater, near-field ocean simulation, local magmatism or explicit geochemical transport in this circuit. The previous garden used a rounded 200 K rise. Here 195 K keeps the 199 °C maximum within the response grid.

### From the living lattice to a patch

The vertex-level code from the [previous lab](https://eu.mino.mobi/vent/descent/builders/crowns/) is included. Rebuild responses with calibrate.mjs. The 630 individual simulations test 10 inlet temperatures from 40 to 199 °C, 7 open flows from 0.01 to 1.2 g/s, three geometries with distinct thermal traits and three seeds. Each life uses six-hour steps for up to 1,095 days. All use the 5 mmol/kg calcium table, steady 1.32 cm/s crosscurrent, no additional surge and a 50 kPa mechanical limit. Each three-year run starts with a 9 mm collar.

Crown uses the previous nursery formulation. Veil has a −12 K shift, more forks, limited inward deposition and strong cooler steering. Spire has a +13 K shift, few forks and no steering or fusion. These are prescribed inherited designs. We allow demographic selection among them with no mutation. Raw files raw0.json through raw2.json are indexed by temperature, feed, growth seed and year. Each row records survival at census, annual surplus in µmol C, retained mineral change in mg, flow divided by open flow, living bands, joins, stress in kPa, net oxygen in µmol, gross fixation in µmol C and extracted heat in J. The grid in responses.mjs averages over growth seeds. Clamped bilinear interpolation supplies the field and grazing models. A patch below either lower bound has zero survival and productivity. Every year after the third reuses the third-year response. Fractional survival after interpolation is treated as an annual probability. This is a coarse approximation to aging and changing conditions. Individual lattices are not independently integrated for centuries.

Occupied patches contain parallel channels allocated to a single design. Channel count is set from clean flow, with an upper bound on open flow per channel even at the maximum pressure. Open flow is total g/s divided by channel count and the previous cover-weighted conductance factor. Surplus drives a saturating increase of cover and a finite yield of dispersing offspring. We use one introduction per patch on the two highest-flow non-relict chimneys of clusters B, C and D. New settlements start at 6.5% cover, introductions at 28%.

### Settlements, mortality and mineral

Offspring spread with a kernel proportional to exp(−distance / reach + 1.15 × bias × eastward offset / distance) / (distance + 12 m), truncated beyond five reach lengths. A sink allows loss to the ocean. The default reach is 42 m. Drift bias is an imposed direction. No claim is made that the Atlas resolves flow in this valley. A Poisson arrival probability and weighted parent lottery at each vacant patch precede the temperature and flow filter. Habitat and resident state are sampled synchronously, so a new arrival cannot reproduce in the same update. Death opens the patch for the next year's lottery. All comparisons use random numbers keyed by seed, site, year and event. A 0.25% residual annual loss hazard applies to established colonies. Cold and stress labels below or above 94 °C are descriptive codes for failure of the survival draw. They do not identify a diagnosed mechanical failure.

Passive deposition assumes retention of 0.08–0.48 mg/kg of circulating water, scaled by the deposition control. The active contribution scales measured net mineral change from the lattice trials by cover and number of channels. Throat mineral is a subset of total retained mass. The fraction retained there is an assumption, as are the choke mass, the conversion between mass and height and the degree of protection of a relict skeleton. Random spalling removes 91% of the throat mineral and some exposed mineral, with a 38% chance of losing the occupant. A height threshold can also remove the top and kill the colony. Removed mass enters debris. Turning off random spalling retains the height test. The experiment omits feedback from debris to other patches. The labels and hazard rules describe the fictional communities only.

### Grazing and the cost of replacement

Each year the interpolated lattice responses are multiplied by occupied channels. Available thermal power caps extraction and scales carbon and oxygen accordingly. The grazers can eat a fraction of surplus carbon after builder costs. A second fraction determines how much oxygen they can use after the builders and chemical sinks take their share. Each cluster pools its own food and oxygen. Each quarter 35% of the stock can redistribute among its own and adjacent clusters in proportion to the smaller of the two resource limits per cluster. No external oxygen or stored reserves are supplied.

For one gram wet mass we use [Clarke (1983)](https://doi.org/10.1007/BF00303172) for basal respiration (0.0813 ml oxygen per hour at 1 g) and [Jager & Ravagnan (2015)](https://doi.org/10.3354/meps11098) for 0.48 mg C respired per ml oxygen and 80% assimilation. The 2× activity multiplier, 10% body carbon, 80% growth yield and loss of 0.35/4 of stock each quarter are assumptions. At 1.428 mg oxygen/ml the annual maintenance and replacement bill is 0.909 g food C and 2.060 g oxygen per adult equivalent. Food intake is capped at 5% of body carbon per day and synthesis at one body mass per year. Unmet maintenance increases mortality. Below one adult equivalent the swarm goes extinct. Waste and lost tissue leave the model.

Consumption is allocated to patches in proportion to their contribution. Grazers leave living tissue intact. Only the remaining fraction of surplus drives expansion and dispersal. These demographic rules are phenomenological. The model does not resolve oxygen concentrations, survival at depth, local mixing, or predator yield. The graph compares census stock with that year's instantaneous resource ceiling. A cluster can temporarily exceed that ceiling.

## Evidence and reproduction

The independent grazing sweep in shoals.csv has 21 scenarios on the same 64 seeds, with no filtering for survival. The table reports means over years 100–299. Columns krill and meanKrill use start-of-year and quarterly counts respectively, in adult equivalents. The release column is the number introduced once in year 50. Mass flows are g C or g oxygen per year. Divide newC by 100 to get kg of newly formed wet tissue per year. Power is in W. The PDF summarizes medians across runs, pairing cover with the same seed's ungrazed control before taking ratios.

The standard run exposes 25% each of surplus carbon and net oxygen. thin and limited change food access to 5% and 100%. oxygenLow retains 2% oxygen. fast and slow use 4× and 1× basal demand. local disables movement. tiny and swarm introduce 10 and 100,000 animals. cool changes source warming to 42%. free25 through free100 vary food access with all oxygen available. cut50, cut90 and cut100 remove prescribed fractions of surplus from year 50 onward without grazers. The control has neither grazing nor removal.


The original 12 field CSVs contain 64 matched seeds each, starting at 976 with stride 7,919. Each row covers years 0–300 inclusive. The interval totals occupiedYears, coverYears, viableYears, added and mean heat rates use censuses 0–299. Mean cover is coverYears divided by (300 × 96). A return means any subsequent settlement at a previously occupied patch. A switch changes the resident lineage on a return. ever includes introductions, settlements excludes introductions. The endpoint last is the last census with any living patch. Blank arrivals indicate no recorded arrival. The simple habitat screen for viableYears is at least 55 °C and 0.01 g/s per open path. added counts crossings of that screen compared to instantly removing the living resistance at the same mineral state. This diagnostic is distinct from the full passive control. Heat rates are W, distances m, material masses kg, water residuals g/s. maxErr and stoneError test field inventories.

The named controls are shared, independent, passive, passiveIsolated, bare, sealed, cool (42% of warming), short (12 m reach), still (unbiased), slowSeal and fastSeal (half and twice passive precipitation), and noSpall. The sample quantiles in the PDF describe variation over the prescribed simulations. An increase in returns can reflect more frequent local loss. Lower cover means less of the modeled patch area occupied. None of these statistics estimates a carrying capacity for animals.

Use Node 22 or newer. From eu/papers/vent/field in a copy of the archive or checkout, run the following commands. The raw response table and the sweep are already included.

    for i in 0 1 2; do node calibrate.mjs "$i"; done
    node calibrate.mjs merge
    bash sweep.sh
    bash shoals.sh
    node check.mjs
    python report.py
    python graze_report.py
    python -m http.server 4321 --bind 127.0.0.1 --directory ../../../public

The last command serves /vent/field/ locally. In another terminal in the same directory, optionally run

    node browser.cjs
    node browser.cjs http://127.0.0.1:4321/vent/field/ --phone
    mkdir -p build
    node film.cjs build/frames build/Europa-976-vent-field.mp4
    python package.py build
    node browser.cjs build/Europa-976-vent-field.html --phone

PDF generation needs Python 3.12, NumPy, Pillow, ReportLab and Debian Liberation fonts. Browser tests and film use Playwright for Node and /usr/bin/chromium or CHROMIUM. The silent film uses ffmpeg. Packaging uses esbuild on PATH or ESBUILD. The HTML has no runtime network dependency. Original additions follow the project's [CC0 terms](https://creativecommons.org/publicdomain/zero/1.0/). Three.js and OrbitControls retain their MIT notice. Inter and IBM Plex Mono licenses are included. The original chemistry tables are derived from PyGeochemCalc and the SUPCRT family of thermodynamic data. Existing terms remain in force.

## Geological limits

[Tidal heating](https://doi.org/10.1029/2020GL090077) may generate melt. [Delivery through the lithosphere](https://doi.org/10.1038/s41550-025-02508-8) and [present-day fault activity](https://doi.org/10.1038/s41467-025-67151-3) are both uncertain and may be strongly inhibited. [Circulation under low gravity](https://doi.org/10.1029/2023JE008202) is physically possible in some models. Earth examples of [diffuse flow](https://doi.org/10.5670/oceanog.2012.16) and [distant recharge](https://doi.org/10.1038/nature01352) motivate the architecture. The relief and plumbing here are deliberately invented conditions for a falsifiable simulation comparison.
