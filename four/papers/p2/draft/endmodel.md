# Supplement S5. The ending model: a first account of how a four-dimensional core ends

<!-- Paper 4, supplement S5: rungs 1, 1b, 2 and 3 of the ending model (fusion/tools/collapse4.mjs, hottest4.mjs,
     climb4.mjs, remnant4.mjs; data/collapse4.json, hottest4.json, climb4.json, remnant4.json). Sandbox runs, a first
     model: none of this is audited but rung 1b (audit A10). Every double-braced token is read by build.mjs; write numbers
     as tokens, never by hand. -->

Section 5 of the paper rests on rung 1b, which is audit item [A10](audit.html#a10); the rest of this page is a first
model of what happens past the cold limit, run in the sandbox and not yet audited. Masses are in the Chandrasekhar
estimate's units, the gas-polytrope estimate (index $d/2$) the whole programme counts in.

**Rung 1b: the hottest standing core** (`fusion/tools/hottest4.mjs`). A core of one ash, isentropic, in hydrostatic
equilibrium, solved by Hachisu's self-consistent field method on a grid of central density and temperature; the
hottest state at each mass is the top of its sequence. The cold limit is the relativistic index-$d$ polytrope:
1.52 of the estimate in four dimensions (1.51 in ours, the textbook Chandrasekhar mass). The hottest central
temperature, GK; the last row is each ash's hottest state followed continuously to the cold limit from below, a limit
no core below it reaches (Astra's independent solve in the A10 audit, adopted until our grid is rerun). The grid's
masses run about 0.33% high (its pressure integral), so the second column divides by the grid's own limit, 1.524:

| core mass (estimate's units) | of the cold limit | A 12 | A 16 | A 20 | A 24 |
|---|---|---|---|---|---|
| 1 | 0.656 | — | — | 0.71 | — |
| 1.2 | 0.787 | — | — | 1.03 | — |
| 1.4 | 0.919 | 1.41 | 1.49 | 1.55 | 1.60 |
| 1.5 | 0.984 | 1.81 | 1.96 | 2.06 | 2.13 |
| 1.52 | 0.997 | 1.94 | 2.11 | 2.24 | 2.33 |
| 1.520, from below | 1 | 1.99 | 2.17 | 2.31 | 2.41 |

Element 8 lights at 2.62 GK, element 9 at 3.65, element 12 at 7.45, each with itself at our O + O pace
(the heavy rows of the book's nuclei chapter). Element 8 would need a hottest state 20.6% above its limiting
value to light below the limit; the next closest, element 9, 62.4%
above its own.

**Past the cold limit a hot core can still stand.** The cold limit bounds cold equilibria, not hot ones: a core a little
heavier is held partly by its heat. At 1.5433 (1.015 of the limit) an element-8 core in hydrostatic equilibrium
crosses its ignition; at 1.5295 one heats, cools a little, then heats again as it contracts. So the boundary between
cores that keep their ash and cores that burn it is the cold limit itself, and a core past it may light while it still
stands; rung 1 asks how it burns.

**Rung 1: past the limit, no flash** (`collapse4.mjs`). A core past the limit has no hottest state. Followed up its hot
track, it reaches each ash's ignition on a branch where temperature rises slowly with density (the logarithmic slope
0.22–0.25 at the 21 of its 63 points that lie past the cold limit, masses 1.6, 2, 3 in that
model's gas polytrope with $\mu_e$ = 2; the other points were run before the limit was placed and lie below it;
recomputed as isentropic cores, the 21 first crossings give 0.10–0.24; all against the $2/d$ above
which burning would run away), so its burning is
thermostatted as in our massive stars' cores, however degenerate the electrons.

**Rung 2: the climb to collapse** (`climb4.mjs`). The ash fuses with itself stage by stage (the heavy rows and their
shedding), with four-dimensional light, pairs, electron captures at two declared edges, and nuclear statistical
equilibrium on the trusted liquid drop once the temperature reaches the cheapest separation energy. Pinned
four-dimensional gravity needs an adiabatic index above 5/4, and relativistic electrons, pairs and light sit at exactly
5/4, so only the ions hold a margin. Of the 23 cores climbed, the 9 past the cold limit (masses 1.6, 2, 3)
reach equilibrium at 14–15 GK, which turns the core into the band of very heavy nuclei (mean charge 160–162, mass
384–393, electron fraction 0.41–0.42 on the capture edge) and leaves the ions too little of the pressure: they collapse at
20–33 GK. The climb was run from 1.01 of the estimate, before rung 1b placed the cold limit; its lighter cores, which
would stand, are not counted.

**Rung 3: the remnant and the budget** (`remnant4.mjs`). Cold catalysed matter from the drop's nuclei below half
saturation and uniform matter from the book's nuclear-matter scans above, in Newtonian pinned hydrostatics: a stable
remnant exists. The collapse releases about 97 MeV a nucleon (64 in ours, computed the same way, which is
about half the textbook's, being Newtonian). Taking the infalling band apart costs 42.5 MeV a nucleon to free nucleons
and 24.3 to helium-4 (ours, iron: 8.75 and 1.67). The outer core's dissociation takes 12–36% of the
release over trapped electron fractions 0.41–0.18 (4.5–12% in ours). So a prompt shock fails harder than ours; an
explosion is not excluded by the energy, and whether neutrinos revive the shock is the map paper's question.

Not modelled: hydrodynamics, rotation, the neutrino transport, the core's growth after its hydrogen (declared in the
paper), and relativity (the book has none, so the remnant has no maximum mass).
