# Reading the Europa Atlas layers

[Open the map](https://eu.mino.mobi/map/) · [Read the paper](https://eu.mino.mobi/paper/) · [Ice methods](https://eu.mino.mobi/ice/methods.md) · [Reproduce the new flotation test](https://eu.mino.mobi/map/flotation.zip)

## Turning the globe

[Rotate Europa](https://eu.mino.mobi/map/?globe=1) with a drag or the arrow keys. Pinch, scroll or use the zoom buttons to move closer. Tap a point to read a value. The globe and flat map use the same imagery and grids, including the [moving current field](https://eu.mino.mobi/map/?globe=1&layer=current&motion=1). Share saves the projection, viewing direction and zoom along with the experiment.

The globe uses an orthographic projection of a sphere with a radius of 1,560.8 km. North is up. The horizontal scale applies at the center. Distances look shorter toward the limb, where features turn out of view. The measuring tool follows great circles on the sphere. Heights change the overlay color only. The shading toward the edge of the imagery is a display effect, independent of modeled sunlight and temperature.

## Changing Europa’s history

[Open History](https://eu.mino.mobi/map/?edit=1) from the layer strip or the legend of a simulated layer. The graph shows mean ice and liquid thickness from formation to today, sampled every 25 million years. Depth increases downward. The vertical mark shows when tidal heating starts. Each graph scales to that run’s thickest combined water and ice column.

- **Reroll** picks uniformly from the other 539 paired histories in the paper. It keeps early (0.5 Gyr) or late (3.5 Gyr) tidal onset and clears individual edits.
- **Reseed** changes the spatial pattern of the ice base and seafloor, keeping the thermal history. This seed is separate from the local texture seed in the walk.
- Change starting rock temperature, total water, the fraction initially bound in rock or the radioactive inventory to rerun the evolution model. **Revert edits** restores the selected parent. **Reset** returns to early draw 110.
- **Undo** and **Redo** keep up to 50 states while this map is open. Copy a map link to reproduce the selected state, including the view and pin.

Edited maps are exploratory simulations. For the selected onset only, we flag a present-day ice shell outside 19–39 km or a normalized moment of inertia outside 0.3547 ± 0.0024. The original study screened both onsets. If the mean ocean today is shallower than 1 km, the atlas restores the previous valid map because the circulation model switches off below that depth.

The map recomputes the modeled boundaries, flotation and ocean fields. The Conamara ice model and walk use 25 ocean cells from the new endpoint. Spacecraft imagery, stereo elevations, the global frost calculation and Jupiter’s position stay fixed. A reroll says nothing about how likely the resulting history is.

## What floats?

A thick piece of ice can have a high surface and a deep underside at the same time. For local flotation, a column of thickness H displaces water to a depth of H times the density ratio. We use 917 kg/m³ for ice and 1,000 kg/m³ for liquid, the same values as the regional ice study. Every kilometer of thickness difference therefore gives 917 m of extra submerged draft and 83 m of extra freeboard in the freely floating limit. Only the differences matter on a closed shell with no exposed sea level.

[Freeboard anomaly](https://eu.mino.mobi/map/?layer=freeboard&draw=110&pin=9,87) is 0.083 times the thickness difference from the scenario mean. Draw 110 at 9° N, 87° E has about 26.3 km of ice on the ⅔° grid, roughly 2 km more than the mean. Its inferred freeboard anomaly is about +166 m. This diagnostic does not move the synthetic ocean boundaries or change measured elevations. The load estimate assumes constant gravity of 1.315 m/s². The independent radial model has its own density assumptions and integrates gravity with depth.

[Spreading stress](https://eu.mino.mobi/map/?layer=spread&pin=9,87) applies the regional floating-shell approximation on a 2° grid. It uses the ocean's area-averaged geometry and the regional experiment's one Myr thermal adjustment, capped at 10% of local thickness. The driving vector is −ρᵢ g H (1 − ρᵢ/ρw) ∇H. We use centered differences with east spacing proportional to the cosine of latitude. The polar rows have no north–south stencil. Pinned bearings show downslope driving. Moving traces show the modeled water velocity underneath. The spreading and direct drag layers use different pressure units.

[Peak tidal shear](https://eu.mino.mobi/map/?layer=tide) is the maximum in-plane shear amplitude over an orbit and over possible fault orientations. The two components are half the east–north normal stress difference and the east–north shear stress. The largest singular value of their cosine and sine coefficients gives the peak. It uses the selected epoch’s eccentricity (0.0094 today) and a fixed elastic response. This scalar cannot be added directly to spreading. Actual slip in the model depends on the sign and phase of the resolved stress, whether each contact opens and whether it exceeds friction.

## Flexural isostasy

[Explore the cross-section](https://eu.mino.mobi/map/?layer=flex&te=2&guide=1) · [Read the two-page note](https://eu.mino.mobi/map/isostasy.pdf) · [Download solver, tests and results](https://eu.mino.mobi/map/isostasy.zip)

**What is held fixed?** Assume a thickness difference ΔH created beneath an elastic surface plate, positive for thicker ice. Write z for its upward surface anomaly. The base anomaly relative to the mean is z − ΔH. The upward pressure difference is ρw g (ΔH − z) − ρi g ΔH. With a uniform plate, the equation in SI units is

    D ∇⁴z + ρw g z = (ρw − ρi) g ΔH
    D = E Te³ / [12 (1 − ν²)]

The elastic thickness Te parametrizes strength and can be much less than total ice thickness. We assume E = 9 GPa, ν = 0.33, g = 1.315 m/s², R = 1,560.8 km, ρi = 917 and ρw = 1,000 kg/m³. Explore Te = 0, 1, 2, 5 or 10 km. The 2 km default is illustrative. At zero rigidity the response is exactly 83 m per additional kilometer of ice. These constants are scenario inputs. A surface load, a density change and an imposed basal displacement would require different forcing.

**Reading the layers.** [Surface](https://eu.mino.mobi/map/?layer=flex&te=2) shows z. [Change](https://eu.mino.mobi/map/?layer=change&te=2) shows z minus free flotation. Both signs occur because neighboring columns exert forces. [Base](https://eu.mino.mobi/map/?layer=flexBase&te=2) shows z − ΔH. [Ocean](https://eu.mino.mobi/map/?layer=flexOcean&te=2) adds z to the original liquid column, holding rock fixed. The new layers preserve local ice thickness. They do not feed back into the archived water-equivalent thermal history, circulation, spreading stress, block motion, frost or terrain fits. The original structure layers remain the fixed-surface reference.

**Scale.** An ideal flat sinusoid of wavelength λ retains 1/[1 + (λ₅₀/λ)⁴] of its floating rise with λ₅₀ = 2π[D/(ρw g)]^(1/4). The interactive diagram uses this continuous expression. Its wave slider only changes that example. The map uses the spherical Laplacian twice, with an area-weighted flux stencil on the 540 × 270 angular grid. Longitude is periodic. Flux across the poles is zero. The solver transforms longitude and factors the fourth-order operator into two complex tridiagonal solves per mode. An independent spatial stencil checks load balance. A degree-60 spherical harmonic test gives maximum errors of 0.0802, 0.0195 and 0.00485 per unit input on grids 270, 540 and 1,080 cells wide. The finest structure in each realization is sensitive to sampling. The 1 km lid's 31.6 km half-response wavelength is below two equatorial grid cells.

**Limits.** This static bending approximation omits membrane stresses in a curved shell, yielding or fault cuts, variations in modulus and density, self-gravity, time-dependent relaxation and vertical tidal displacement. It treats the lid as continuous. The observed surface includes additional geological relief. See [Hurford et al. (2005)](https://doi.org/10.1016/j.icarus.2005.06.019) for a different application involving ridge loads and [Nimmo et al. (2007)](https://doi.org/10.1016/j.icarus.2007.04.021) for global shape constraints.

### Stereo test across 540 pairs

We compared within-survey differences using the gridded stereo data before procedural terrain fitting. The surface generator honors measured centers by construction. A comparison at those fitted points cannot test flotation. The high-resolution Conamara inset occupies one model cell. The −83 m pixel recorded at the walkthrough pin has its own survey reference, unrelated to the 83 m/km coefficient.

After weighting by observed area and allowing a constant per survey, 92 qualifying cells in five surveys give 99.69 m RMSE for a constant alone. Early draw 110 gives 86.93 m freely floating and 86.62 m with a 2 km elastic lid. Excluding Agenor, that figure becomes 61.61 m versus a constant baseline of 58.93 m. Of 1,080 paired endpoints, 769 improve relative to free flotation at 2 km. The median paired improvement is 0.104 m. Only 497 improve over the same floating patterns rescaled to the flexed RMS amplitude on identical support. These are descriptive comparisons of synthetic thickness maps and a response law. They cannot identify the actual strength of Europa's ice. Direct thickness contrasts and gravity-referenced heights at matched wavelengths would help separate the two.

### Why paired ridges?

Opening a fracture creates a weak zone. Later compression can buckle its edges or squeeze up material trapped inside. Repeated sideways slip can also generate heat, producing uplift with possible melt-related collapse in the middle ([Nimmo & Gaidos 2002](https://doi.org/10.1029/2000JE001476)). A double ridge in northwest Greenland supplied radar evidence for a third route. A shallow sheet of trapped water partially freezes, the central fracture fills and seals, and further freezing drives water up the flanks of the plug ([Culberg et al. 2022](https://doi.org/10.1038/s41467-022-29458-3), especially Fig. 4). This is a terrestrial analog. A paired ridge on Europa alone cannot establish a liquid pocket or a conduit to the ocean. Individual double ridges are below this model's grid scale.

## A separate check after draft 0.4

We repeated the [Conamara](https://eu.mino.mobi/ice/?draw=110&onset=0.5&pressure=0.06&eta=14.5) screen for 540 parent draws, two histories, seven load settings and 21 viscosities. We switched off one mechanical term at a time. Thermal history, current-related heating, tracer layout, compliance, friction parameters and the combined rotation law stay fixed. The no-spreading calculation subtracts the drag-free traction vector from the full vector at each block, leaving direct drag. All four calculations use the same motion thresholds.

| Mechanical term removed | Pass both travel tests | Also pass rotation | Draw 110 movers | Draw 110 rotators |
|---|---:|---:|---:|---:|
| None | 7,583 | 71 | 114 | 99 |
| Slope-driven spreading | 0 | 0 | 22 | 86 |
| Cyclic tidal contact | 7,623 | 0 | 113 | 52 |
| Direct ocean drag | 7,583 | 71 | 114 | 99 |

The example uses early onset, 6% contact pressure and log viscosity 14.5. A mover travels at least 0.5 km. A rotator turns at least 3°. The full screen compares mover and rotator fractions with regional summaries and requires a majority of movers to travel 1–5 km. Of the 71 full matches, 62 have an extreme motion flag. Removing direct drag preserves all 71 identities. Removing tidal contact leaves tidal heating and its imprint on the ice intact.

In this particular construction, spreading supplies much of the translation and contact tides help reach the rotation threshold. A change to the assumed friction, episode duration or geometry could change that conclusion. The system does not solve for vertical bobbing, rocking, flooding, elastic support, grounding, collisions, a moving waterline or the pressure of water inside a fracture. Contact loads are assigned independently using fractions of the weight of 300 m of ice. The global thickness map cannot be used as the thickness of a detached raft.

This new comparison is exploratory and outside the frozen 0.4 release. In the separate ZIP run “node papers/flotation/study.mjs --check” with Node 24.22.3 to reproduce the table and match identities. See the [original ice protocol and trial table](https://eu.mino.mobi/ice/study.zip).

## Which data are behind the maps?

- **Imagery and stereo.** See the [Atlas data credits](https://eu.mino.mobi/#data) for NASA and USGS imagery and the ten local elevation grids. Each survey has its own datum. The basemap remains visible through model overlays for geographic context.
- **Structure.** The 540 × 270 synthetic maps use [thermal histories and generated relief](https://eu.mino.mobi/evolution/#geography) at 4.5 Gyr. Depth to rock equals ice thickness plus liquid depth. Positive relief points outward at both interfaces. The reference surface is spherical.
- **Currents and sediment.** The [two-layer calculation](https://eu.mino.mobi/ocean/methods.md) uses 180 × 90 cells. The time slider selects a snapshot every 25 Myr from formation to the present. Traces follow the instantaneous velocity with the ocean viewer’s midpoint integrator, bilinear interpolation and a longitude correction for latitude. The animation runs at up to one model year per second and slows at close zoom. It pauses below 1 km mean ocean depth. On heat and tide layers the color gives the selected scalar while the moving traces still show water. [Tidal heating](https://eu.mino.mobi/map/?layer=tidalHeat) includes the prescribed mean tidal input into the water reservoir. [Heat anomaly](https://eu.mino.mobi/map/?layer=heat) combines rock, tides and loss through the ice after subtracting the area-weighted mean. Upper and lower velocities are equal and opposite by construction. Current speed is in mm/s here, cm/s in the ocean viewer. Net bed change and gross export integrate the history. The extra ice-base shift is separate from the one Myr regional adjustment.
- **Conamara.** Only the 100 km patch has synthetic block travel, rotation and shear strain. Dots are model centers. Each colored area shows its nearest tracer, with no individual match to Galileo polygons. Values are raw diagnostic outputs even where motion is too large for linear theory.
- **Surface.** The [frost experiment](https://eu.mino.mobi/frost/methods.md) uses a separate fixed equinox run at 2° resolution with a central eclipse and 50 mW/m² internal heat. Changing the interior draw does not change it. Galileo coverage marks where both material properties were digitized from published figures. Gaps use assumed regional trends. A local frost calculation can differ from the level global cell.
- **Sky.** In the mean synchronous frame, Jupiter is overhead at 0° N, 0° E. The altitude of its center is arcsin(cos latitude × cos east longitude). Bearings increase clockwise from north. The map ignores libration, parallax, the finite planetary disk and topographic screening. Local hills can hide Jupiter in the walkthrough. The walkthrough gives the Sun a disk of angular diameter 2 asin(695,700 km / (5.2 × 149,597,870.7 km)) ≈ 0.102°. This uses the IAU nominal solar radius and the frost model’s representative distance. Glare is a separate visual effect.

Select Layer details to change the interior draw, onset or opacity. The default is early draw 110. Model scales adjust to the selected field. Frost balance and bed change use signed logarithmic color scales, while gross sublimation and water return use logarithmic scales. Read the numbers for comparisons. Color smoothing at overview zoom adds no data. Pins read the underlying cells. Measuring a route samples the displayed quantity along a spherical path. Model profiles remain subject to the original grid spacing.
