# Reading the Europa Atlas layers

[Open the map](https://eu.mino.mobi/map/) · [Read the paper](https://eu.mino.mobi/paper/) · [Ice methods](https://eu.mino.mobi/ice/methods.md) · [Reproduce the new flotation test](https://eu.mino.mobi/map/flotation.zip)

## What floats?

A thick piece of ice can have a high surface and a deep underside at the same time. For local flotation, a column of thickness H displaces water to a depth of H times the density ratio. We use 917 kg/m³ for ice and 1,000 kg/m³ for liquid, the same values as the regional ice study. Every kilometer of thickness difference therefore gives 917 m of extra submerged draft and 83 m of extra freeboard in the freely floating limit. Only the differences matter on a closed shell with no exposed sea level.

[Freeboard anomaly](https://eu.mino.mobi/map/?layer=freeboard&draw=110&pin=9,87) is 0.083 times the thickness difference from the scenario mean. Draw 110 at 9° N, 87° E has about 26.3 km of ice on the ⅔° grid, roughly 2 km more than the mean. Its inferred freeboard anomaly is about +166 m. This diagnostic does not move the synthetic ocean boundaries or change measured elevations. The load estimate assumes constant gravity of 1.315 m/s². The independent radial model has its own density assumptions and integrates gravity with depth.

[Spreading stress](https://eu.mino.mobi/map/?layer=spread&pin=9,87) applies the regional floating-shell approximation on a 2° grid. It uses the ocean's area-averaged geometry and the regional experiment's one Myr thermal adjustment, capped at 10% of local thickness. The driving vector is −ρᵢ g H (1 − ρᵢ/ρw) ∇H. We use centered differences with east spacing proportional to the cosine of latitude. The polar rows have no north–south stencil. Arrows show downslope driving, not observed motion. The spreading and direct drag layers use different pressure units.

[Peak tidal shear](https://eu.mino.mobi/map/?layer=tide) is the maximum in-plane shear amplitude over an orbit and over possible fault orientations. The two components are half the east–north normal stress difference and the east–north shear stress. The largest singular value of their cosine and sine coefficients gives the peak. It assumes eccentricity 0.0094 and a fixed elastic response. This scalar cannot be added directly to spreading. Actual slip in the model depends on the sign and phase of the resolved stress, whether each contact opens and whether it exceeds friction.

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
- **Currents and sediment.** The [two-layer calculation](https://eu.mino.mobi/ocean/methods.md) uses 180 × 90 cells. Arrows show direction. Upper and lower velocities are equal and opposite by construction. Current speed is in mm/s here, cm/s in the ocean viewer. Net bed change and gross export integrate the history. The extra ice-base shift is separate from the one Myr regional adjustment.
- **Conamara.** Only the 100 km patch has synthetic block travel, rotation and shear strain. Dots are model centers. Each colored area shows its nearest tracer, with no individual match to Galileo polygons. Values are raw diagnostic outputs even where motion is too large for linear theory.
- **Surface.** The [frost experiment](https://eu.mino.mobi/frost/methods.md) uses a separate fixed equinox run at 2° resolution with a central eclipse and 50 mW/m² internal heat. Changing the interior draw does not change it. Galileo coverage marks where both material properties were digitized from published figures. Gaps use assumed regional trends. A local frost calculation can differ from the level global cell.
- **Sky.** In the mean synchronous frame, Jupiter is overhead at 0° N, 0° E. The altitude of its center is arcsin(cos latitude × cos east longitude). Bearings increase clockwise from north. The map ignores libration, parallax, the finite planetary disk and topographic screening. Local hills can hide Jupiter in the walkthrough. The live viewer corrects the sign of the south component of the sight line in the earlier display.

Select Layer details to change the interior draw, onset or opacity. The default is early draw 110. Model scales adjust to the selected field. Frost balance and bed change use signed logarithmic color scales, while gross sublimation and water return use logarithmic scales. Read the numbers for comparisons. Color smoothing at overview zoom adds no data. Pins read the underlying cells. Measuring a route samples the displayed quantity along a spherical path. Model profiles remain subject to the original grid spacing.
