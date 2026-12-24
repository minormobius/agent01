# Source and assumption guide

The keys match citations in paper.md and the 36 records in references.json. The bundle stores bibliographic metadata and links. It includes no third-party full texts. Where sources disagree or emphasize different mechanisms, the experiment retains the uncertainty.

## Measured quantities and conditional comparisons

| Key and location | How the draft uses it |
|---|---|
| [jpl · JPL planetary satellite physical parameters](https://ssd.jpl.nasa.gov/sats/phys_par/), Jupiter, Europa, JUP365 | Uses mean radius 1560.8 km and gravitational parameter 3202.7121 km³/s². The spherical mass uses the adopted gravitational constant. |
| [orbit · Williams](https://nssdc.gsfc.nasa.gov/planetary/factsheet/joviansatfact.html), orbital parameters, Galilean satellites | Rounds 3.551181 days to 3.551 days. The tabulated eccentricity is rounded to 0.009. The simulation imposes a terminal eccentricity near this scale and uses 0.0094 as its reference setting. |
| [ocean · Roberts et al.](https://doi.org/10.1007/s11214-023-00990-y), induction discussion | Supports the presence of a conducting subsurface layer interpreted as salty liquid water. The simulation tests only whether liquid exists. It does not fit the induction signal. |
| [gravity · Gomez Casajus et al.](https://doi.org/10.1016/j.icarus.2020.114187) and [dynamics §2.4](https://doi.org/10.1007/s11214-026-01293-8) | Galileo tracking gives normalized inertia 0.3547 ± 0.0024 if the shape is hydrostatic. It is a model-dependent comparison, with no compulsory core radius. |
| [juno · Levin et al.](https://doi.org/10.1038/s41550-025-02718-0), abstract and pure-ice interpretation | Juno microwave radiometry favors a 29 ± 10 km conducting layer for idealized pure ice. A salt correction alone may change this estimate by several km. Direct comparison with water-equivalent thickness is approximate. Online publication was in December 2025, with the volume dated 2026. |

## Mechanisms, equations and alternatives

| Key and location | What it supports and what remains open |
|---|---|
| [origin · Nimmo, Canup et al.](https://doi.org/10.1007/s11214-026-01295-6) | Accretion in Jupiter's disk and thermal histories. The numerical initial condition is a fully assembled body. |
| [metamorphic · Melwani Daswani et al.](https://doi.org/10.1029/2021GL094143) | Interior release of volatiles can supply ocean water. The present exercise does not track dissolved species. |
| [trinh · Trinh et al.](https://doi.org/10.1126/sciadv.adf3955) | Slow cold evolution can produce water release and late or incomplete core formation. We simplify to bulk temperatures and irreversible ramps. |
| [petricca · Petricca et al.](https://doi.org/10.1038/s41550-024-02469-4) | A partially differentiated body deserves consideration. Densities here follow mass closure with selected uniform endmembers. |
| [rad · McDonough et al.](https://doi.org/10.1029/2019GC008865), [preprint](https://arxiv.org/abs/1912.04655), table 2, NNDC column | Supplies the four decay half-lives only. The authors compare two sets of half-lives. This code consistently uses the first column. Present abundances are uncertain. |
| [dynamics · Nimmo, Ermakov et al.](https://doi.org/10.1007/s11214-026-01293-8), equations 1–2 and §§2.2–2.4 | Small-eccentricity tidal power at zero obliquity, Rayleigh number, order-of-magnitude rock threshold and possibility of greater polar ice heating. The fixed tidal response, partition, effective viscosity and relief functions remain assumptions. |
| [ice · Tobie et al.](https://doi.org/10.1029/2003JE002099) | Convective ice with distributed tidal heating can change the lid thickness. That alternative is omitted from the principal model. |
| [tidal · Běhounková et al.](https://doi.org/10.1029/2020GL090077) and [mag · Green et al.](https://doi.org/10.1038/s41550-025-02508-8) | Read together when discussing the generation of partial melt and the separate challenge of magma reaching the seafloor. The model ends at the thermal proxy. |
| [byrne · Byrne et al.](https://doi.org/10.1038/s41467-025-67151-3) | Low expected driving stresses relative to rock strength argue against widespread active seafloor faulting today. We do not resolve a lithospheric stress field. |
| [darcy · Lapwood](https://doi.org/10.1017/S030500410002452X) | Classical thermal convection threshold for an ideal saturated porous layer. Its boundary conditions need not hold at an ocean interface. |
| [hydro · Fisher et al.](https://doi.org/10.1029/2023JE008202) | Gravity, permeability and connectivity matter for hydrothermal flow. A positive screen cannot demonstrate an active vent. |

## Closely related work

| Key | Relationship to this draft |
|---|---|
| [orbitheat · Hussmann and Spohn (2004)](https://doi.org/10.1016/j.icarus.2004.05.020) | Examined thermal and orbital evolution of Io and Europa. Our simple eccentricity history is prescribed and has no dynamical feedback. |
| [seafloor · Koh et al. (2022)](https://doi.org/10.3847/PSJ/ac82aa) | Generated hypothetical seafloor topography, including planetary analogs, and calculated its observable gravity signal. Our fields preserve layer means but lack such an observation model. |
| [mantleice · Lemasquerier et al. (2023)](https://doi.org/10.1029/2023AV000994) | Simulated heat transfer through the rotating ocean and its effects on ice thickness. Our local correlation and large-scale angular pattern are imposed by the generator. |

## Assumptions to revisit before publication

- **Forcing.** We chose 4.5 Gyr duration, four present-day heat shares, 3.5 pW/kg dry normalization, fixed 0.00135 tidal factor, 200 Myr eccentricity ramp, 8% rock partition and the input ranges. Their purpose is to generate a variety of trajectories. The reference is an example.
- **Materials.** The effective heat capacities, enthalpy costs, uniform densities, thresholds for water release and metal separation, reversible melt window, reference temperatures, conductivities and viscosity law are prescribed. Transport uses representative constants. Treat these as sensitivity parameters. In particular, the nominal 268 K melt temperature stands in for unresolved chemistry and pressure.
- **Motion.** The conductive reference length, Nusselt closure, properties of water in pores and idealized 500 m porous bed require sensitivity analysis. Fluid circulation cannot transport energy back into this calculation. The current seafloor could be impermeable.
- **Maps.** The amplitudes, correlation, spherical noise, ridges, angular tide weighting, memory integrals, clipping and seeds are invented. The cell coordinates are reproducible but cannot be used as measured geology. The companion cutaway alone uses [PIA00502](https://images.nasa.gov/details/PIA00502) from NASA/JPL/DLR as an exterior texture.
- **Selection.** The two histories in the controlled comparison (8.1 wt% water, 20% initially bound) were chosen after exploratory runs. The CSV files retain all 72 sweep members, including failures. There is no posterior or confidence level on the 1.307 Gyr difference.

## Ocean circulation and sediment in draft 0.3

| Mechanism and citation | Use in the experiment |
|---|---|
| [rotating · Bire et al. (2022)](https://doi.org/10.1029/2021JE007025) | Rotating convection on icy moons heated from below motivates studying ocean circulation. Our projected two-layer thermal wind estimate does not resolve their convective dynamics. |
| [drag · Hay et al. (2023)](https://doi.org/10.1029/2022JE007648) | Ice–ocean drag can result from rotating convection. The event multiplier and bed drag in our sediment model are independent assumptions. |
| [melting · Gastine and Favier (2025)](https://doi.org/10.1016/j.icarus.2024.116441) | Convection with a melting boundary informs the question of ice exchange. Our zero-mean melt perturbation has no feedback on the parent boundaries. |
| [shields · Lamb, Dietrich and Venditti (2008)](https://doi.org/10.1029/2007JF000831) | The terrestrial incipient-motion threshold depends on bed conditions. We choose 0.05 for a test with loose grains. No Europan measurement constrains that choice. |

## Additional exploratory decisions

The 4 Gyr interruption, factor of two change in surface heat loss and
100 K shift of the silicate melting window test sensitivity. These values
have no inferred likelihood. The rock power criterion follows algebraically
from the spherical heat loss law. Its comparison against the full model is
an internal check. The first 128 qualifying pairs were selected in draw
order to bound the computation. The test matching the ice generator and
the full-history control were prompted by the reference speed reversal.
The no-memory run, stronger cooling and shifted melt onset are exploratory
follow-ups. None of these tests uses a held-out measurement of Europa.

## Ice motion and the surface in draft 0.4

| Key and location | Use and limits |
|---|---|
| [floes · Spaun et al.](https://doi.org/10.1029/1998GL900176), abstract | 139 polygons, travel fractions, turns and qualitative directions. The three tests use regional summaries. The detection limits, the block positions and the post hoc direction windows are ours. |
| [inset · Steinbrügge](https://doi.org/10.17632/fdzhc3wywr.1), Mendeley Data v1 | Nearest-neighbor reprojection of the Conamara detail, distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See eu/etl/build.py and eu/public/data/sites.json for the survey URLs, grid bounds, other extracts and missing values. |
| [stereo · Bland et al.](https://doi.org/10.3390/rs13245097) | Inter-model variability and limits of Galileo stereo elevations. The inset's sample spacing gives no accuracy estimate. |
| [ppr · Lange et al.](https://doi.org/10.1051/0004-6361/202660450), [preprint v2](https://arxiv.org/abs/2604.14374v2), figures 2a and 3 | The four comparison temperatures and maps are read from figures. The [replication archive](https://doi.org/10.7910/DVN/QE5QXM) was unavailable to us. The hash, sampling and color thresholds are in eu/papers/frost/digitize.py. These pixels are secondary estimates. |
| [iapws · R14-08(2011)](https://iapws.org/public/documents/MdUFK/MeltSub2011.pdf), equations 1 and 6 | Pure ice Ih melting and sublimation curves. The salt offset and free sublimation assumptions are separate. |
| [oxygen · Szalay et al.](https://doi.org/10.1038/s41550-024-02206-x) | Oxygen production estimate from Juno. Our chemical equivalent, assumed damage pattern, return fractions and intact yield have distinct roles. |
| [vapor · Roth](https://doi.org/10.1029/2021GL094289) and [escape · Paganini et al.](https://doi.org/10.1038/s41550-019-0933-6) | Context for a tenuous and variable water component. No plume source or pressure field is fitted here. |
| [webb · Cartwright et al.](https://doi.org/10.3847/PSJ/adcab9) | Shallow 3.1 µm signal, deeper 1.65 µm signal and radiation timescale. The comparison windows were selected after reading the paper. |
| [sinter · Mergny and Schmidt](https://doi.org/10.3847/PSJ/ad6d6d) and [lattice · Mergny et al.](https://doi.org/10.1016/j.icarus.2025.116700) | Motivate tracking warm intervals, grain bonding and crystal order separately. The illustrative annealing law follows the form associated with Schmitt et al. (1989), ESA SP-302, p. 65. See eu/public/frost/methods.md for its coefficients and assumptions. |
| [eclipse · Hayne and Sorli](https://doi.org/10.5194/egusphere-egu26-14922) | Related conference abstract. The equinox geometry and ratios are our own calculation. |

The block study uses a separate selection protocol in eu/papers/ice/protocol.md. The full contact law, original failures, extensions and sensitivity settings are in eu/public/ice/methods.md. The 32 terrain trials are indexed in eu/public/paper/layers/trace.json. Figures 7 and 8 use eu/papers/layers/samples.bin. No irradiance or topography measurement selects a ridge seed or infrared multiplier.
