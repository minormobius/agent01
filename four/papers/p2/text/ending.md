# How the stars end: open

<!-- Paper 4, section 5 (panel 11 of the storyboard): the hottest standing core against its ash's ignition, which stars'
     cores reach the cold limit, and one sentence on the first model past it. Every double-braced token is read by
     build.mjs; write numbers as tokens, never by hand. The ending model in full is supplement S5 (endmodel.md); the
     hottest state is audit item A10. -->

What a star returns to the gas depends on how it ends, and nothing in section 4 follows a star past its central
hydrogen. One question decides a great deal: does the ash a four-dimensional core holds ever light? In our world a carbon
core that grows to about a solar mass gets hot enough to burn its carbon, and heavier cores burn on to iron and
collapse. A four-dimensional core's ash is heavier, and nuclei of higher charge need hotter cores.

**Below the cold limit the calculated sequences have a hottest state.** A core of one ash in hydrostatic equilibrium, heated as it contracts,
heats only until its electrons turn degenerate, then cools: its centre has a hottest temperature, which rises with its
mass up to the cold limit, the most massive core electron degeneracy can hold. Computed as isentropic cores in
four-dimensional hydrostatic equilibrium, the cold limit is {{hCold}} of the Chandrasekhar estimate the programme
counts masses in. As a core's mass approaches it from below, its hottest central temperature approaches {{hTop}} GK for
ash of mass 24 and {{hLim16}} GK for element 8 at mass 16 (figure 4a); these limiting values are not themselves reached
by any core below the limit. Element 8, the lightest ash the stars at $s$ ≤ 1.55 make in quantity, lights only at
{{hIgn8}} GK, {{h16Margin}} above its limiting value, and each heavier ash tested (elements 9–14) falls further short of
its own ignition. So **none of the pure ashes tested from element 8 through 14 reaches its assumed ignition below the cold limit.** The same calculation on our world
puts a core's hottest state at {{h3m1}} GK at the estimate and {{h3m11}} GK at 1.1 of it, where stellar models light
carbon; the cold limit it finds there, {{hCold3}} of the estimate, is the textbook Chandrasekhar mass. The method is audit
item [A10](audit.html#a10). The lighter ash of the stars from $s$ ≈ 1.7 up does light below the limit; what follows that
(a flash, then a heavier dwarf, as in our oxygen–neon cores?) is open.

**Which stars' cores reach the limit.** After its hydrogen a star's core grows by shell burning, a factor $g$ the model
does not compute; it is declared at 1–1.5 and carried as a band. We use the last saved composition checkpoint on all shells,
retaining the stirred edge of the last saved profile. We compare the resulting processed core to a cold core with as
many neutrons as protons ($Y_e$ = 1/2, {{cLimit}}; a neutron-richer core's limit is lower, as $(2Y_e)^{5/3}$). Of the
{{cN}} aged stars of the mass ladders at $G$ = 10^−17^, {{cReach}} have processed cores that reach the cold limit
somewhere in that band (figure 4b). Already past it at the checkpoint: {{cNow}}. Past it once the core grows by a
quarter: {{cG125}}. Past it only at half again: {{cG15}}. Of the {{cReach}} crossings, {{cStopped}} come from runs that stopped early. Their cores are lower bounds.
No recorded crossing involves a star lighter than {{cLightest}} M~Ch~ or a star at $s$ = {{cNever}}. The count at a
quarter's growth turns on the core's edge: on the 41 shells kept in the saved profiles it is {{cG125p41}}, not
{{cG125n}}, because the line falls inside one saved interval for {{cMoved}}. Unresolved are the {{cUnresN}} runs that ended
short of their hydrogen's end with cores below the line at every $g$, all at $s$ = 1.5152 (two still burning at the 200
Gyr limit, the rest stopped). The other completed runs stay below the reference limit throughout the assumed growth band.
We treat cold remnants as a possible outcome for these stars.

**Past the limit.** Past the cold limit no cold core stands, but a hot one still can, held partly by its heat, and
as it contracts it can cool for a while and then heat again; at {{hSupF}} of the limit an element-8 core standing in
hydrostatic equilibrium already passes its ignition. Such a core has no hottest state: it goes on contracting and heating. In a first model ([supplement S5](endmodel.html))
it burns its ash stage by stage, thermostatted rather than in a flash, reaches nuclear equilibrium in the band of very heavy
nuclei at {{clNse}} GK, and collapses at {{clT}} GK. Whether that collapse throws anything off is a neutrino question:
the infall releases about {{rmRel4}} MeV a nucleon, against {{rmRel3}} in ours, but taking the infalling band apart costs
{{rmN4}} MeV a nucleon, against ours' {{rmN3}} for iron, so the shock loses a larger share to dissociation
({{rmD4}} of the release, ours {{rmD3}}). Whether neutrinos revive it depends on the weak force, which the map paper
takes up. Until then the ending is open, and so are the abundances a galaxy of these stars would build. The chain
computed earlier, under the assumption that every core reaching the limit ignites its ash and explodes, is kept as it
was computed and labelled, in [supplement S6](abundances.html).

![**Figure 4. How the stars end.** (a) The hottest central temperature a standing core of one ash reaches, against its
mass in units of the Chandrasekhar estimate. As in S5, grid masses are matched by their fraction of the grid limit, here rescaled to the cold limit. One line per ash (mass 12–24), computed as isentropic cores in
four-dimensional hydrostatic equilibrium; past the dashed line (the cold limit, {{hCold}}) there is no cold
equilibrium, though a hot core can still stand there, held by its heat. Open dots: each ash's limiting value at the cold limit. Red: the
temperature at which element 8 lights, {{hIgn8}} GK; heavier ash lights hotter still. (b) Each aged star of the mass
ladders at $G$ = 10^−17^: its processed core at the last saved composition checkpoint (dot; open where its run stopped
early, a lower bound) and grown by half again (bar top), against the cold limit. Red: past the limit already; orange: past it only if
its core grows by the declared factor.](../figures/ending.svg)
