# Could an ocean current move sediment on Europa?

Working methods and results for *Inventing Europa* · Supplement 1 · eu-ocean-1

[Experiment](https://eu.mino.mobi/ocean/) · [Source and benchmark data](https://eu.mino.mobi/ocean/experiment.zip) · [Parent study](https://eu.mino.mobi/paper/)

## The result we can defend

The reference basin produces currents that can persist for billions of years without moving a single test grain. With a 50 μm loose grain, the specified drag law gives a threshold of 5.10 cm/s. The fastest present-day steady current reaches 1.58 cm/s. The first cell would need a speed multiplier just above 3.22 today. We open the viewer on a 4× stress test to show both sides of that transition. Europa's peak speeds, marine sediments and erosion history are unknown.

The experiment asks what follows from an assumed basin, heat distribution and entrainment law. Gravity and orbital data cannot determine these fields. In particular, the global tidal power does not specify local currents or the magnitude of brief turbulent events. We prescribe those events independently of tidal power. Draft 0.3 of the working paper incorporates this extension and tests the effect of changing the generator in paired Monte Carlo simulations.

## Numerical experiments

The rows vary one ocean setting, the onset time of tides, the time step or the whole thermal preset. Thermal presets can differ in several parameters. Speeds and area above the motion threshold refer to 4.5 Gyr since assembly. Loss and buildup are the most negative and positive changes to the initial 10 m sediment blanket. We report the end of the first time bin with any export. A dash indicates none.

| Change from the reference experiment | RMS speed (cm/s) | Bed above threshold | First export by (Gyr) | Net bed range (m) |
|---|---:|---:|---:|---:|
| Seed 1610, 100 kyr mixing, 50 μm, 4× events | 0.708 | 1.73% | 0.750 | −9.49 to +30.35 |
| Steady flow | 0.708 | 0 | — | 0 |
| 3× events | 0.708 | 0 | — | 0 |
| 10 kyr mixing | 0.071 | 0 | — | 0 |
| 100 μm grains | 0.708 | 0 | — | 0 |
| Seed 1611 | 0.695 | 1.91% | 0.725 | −9.82 to +37.11 |
| Tidal onset alone at 3.5 Gyr | 0.776 | 2.81% | 3.675 | −6.82 to +8.91 |
| Hot start | 1.262 | 37.03% | 0.325 | −10.00 to +90.00 |
| Late tides | 0.780 | 3.36% | 3.675 | −7.04 to +10.69 |
| Weak tides | no ocean | — | — | 0 |
| 5 Myr transport step | 0.708 | 1.73% | 0.725 | −9.47 to +30.32 |

A more active present need not imply more accumulated transport. To isolate timing, change just the onset of tidal forcing from [0.5 Gyr](https://eu.mino.mobi/ocean/?view=bed) to [3.5 Gyr](https://eu.mino.mobi/ocean/?view=bed&onset=3.5). The area above threshold today rises from 1.73% to 2.81%. Mean cumulative export falls by 45%, from 0.410 to 0.226 m of equivalent thickness. The separate late-tides preset also changes the starting temperature, bound water, radioactive inventory, rock viscosity and permeability. It gives 3.36% and 0.299 m. Export counts every crossing of a cell face. The initial material can move repeatedly.

In the reference experiment, 1.46% of the floor ends more than a meter below its initial sediment surface. At 31° N, 125° E the first export occurs by 0.925 Gyr. By 4.5 Gyr that cell has exported 26.10 m and lost 9.49 m net. Its neighbors supplied the difference. Nothing in this calculation erodes solid rock.

The two final bed maps at 25 and 5 Myr steps differ by 0.43 mm on average, taking the absolute difference in each cell and weighting by area. The corresponding difference in basal ice displacement is 3.0 cm. The end of the first interval with transport shifts from 750 to 725 Myr. These checks concern time discretization. They do not constrain the errors from spatial resolution, the invented geography or the transport law. The hot start reaches an imposed storage cap. Its largest deposits are limited by the algorithm.

## From global power to a local heat gradient

1. The Atlas [evolution calculation](https://eu.mino.mobi/evolution/) supplies a 1 Myr record of ocean depth, shell thickness, rock heat flux, surface losses and tidal power. It uses a prescribed eccentricity history, a fixed tidal response and decaying radiogenic heat sources. We keep the parent allocation of 8% of tidal heat to rock and 92% to the outer layer. The latter may include dissipation in ice. The fraction available to drive the ocean is a major uncertainty.
2. Start from the same four seeded terrain templates as the parent study. Average each 3 × 3 block with exact spherical area weights to give 180 × 90 cells. Both boundary elevations point radially outward. Local water depth H equals the mean liquid depth plus ice-base relief b minus seafloor relief. Reapply the parent's evolving amplitudes each epoch. The solver requires mean liquid depth of at least 1 km. Below that cutoff it holds sediment in place and clears the extra ice displacement.
3. Express powers per unit area at R = 1,560.8 km. Let qR be the rock flux times the squared ratio of rock radius to R, qT = 0.92 times tidal power divided by 4πR², and qI be surface heat loss. A is the time-dependent normalized rock texture. B is the normalized tidal template derived from z² + 0.35(x² − y²) on the unit sphere. I is mean shell thickness. C is the heat contrast slider. Brackets denote a spherical area mean.

    Q = C [0.60 qR A + 0.65 qT B − qI b/(I − b)]

    q′ = Q − ⟨Q⟩

The last term approximates increased conductive loss through thinner ice. Removing the mean leaves the inherited global budget unchanged. The weights and angular patterns are assumptions. The same tidal template also enters the prescribed ice relief, so apparent correlations with heating are partly imposed.

For density ρ = 1,000 kg/m³ and specific heat cp = 4,000 J/(kg K), set temperature anomaly θ = Tlim tanh[tMix q′/(ρ cp H Tlim)] with Tlim = 0.5 K. The default mixing time of 100 kyr deliberately allows sizeable gradients. No observation fixes it. Smooth twice with a zonal box of half-width round(1.65/cos latitude) cells, capped at 89, then a five-row box across latitudes. Continue across a pole at opposite longitude. Average to corners with one common value at each pole.

## A closed flow on a rotating sphere

Use two equal-depth layers moving oppositely. Depth-integrated horizontal transport vanishes by construction. A hydrostatic thermal-wind estimate with layer centers H/2 apart gives a target gradient for the lower transport streamfunction. At a vertex set

    f = 2 Ω sin(latitude)
    K = g α H² f / [8 (f² + r²)]

Here Ω = 2π per 3.551 Earth days, g = 1.3 m/s², α = 10⁻⁴/K, and r = 1.2 × 10⁻⁵/s is a regularization for weak rotation near the equator. We use a fixed 1,500 km radius for all flow lengths and sediment areas. Constant positive thermal expansion, opposite layer velocities and the drag scale are simplifying choices.

Variation in depth and rotation makes the target K∇θ generally incompatible with a single scalar potential. Solve for the corner values ψ minimizing

    Σ over edges ij of wᵢⱼ [(ψᵢ − ψⱼ) − (Kᵢ + Kⱼ)(θᵢ − θⱼ)/2]².

Weights are cosine of midpoint latitude along meridians and its reciprocal along parallels. Periodic Fourier modes in longitude leave one tridiagonal latitude solve per nonzero mode. The mean mode integrates the mean target gradient from a zero north-pole value. This avoids introducing a flow proportional to θ∇K, which would arise from setting ψ = Kθ.

East and north face transports in m³/s are ψNE − ψSE and ψNW − ψNE. Adjacent cells share exactly one value per face. Every cell budget telescopes to zero, including across the map seam. Polar normal flux vanishes. Divide paired transport sums by the half-depth and combined face lengths to recover cell velocities. The upper flow reverses both components. The speed map therefore stays the same when switching layers. These are layer means. We use the lower mean as a proxy for flow near the bed.

## Sediment budget

Take water speed U in m/s, event multiplier P, drag coefficient 0.0025, grain density 3,000 kg/m³, grain diameter d in meters and a nominal critical Shields parameter of 0.05.

    τ = ρ × 0.0025 × (P U)²
    τc = 0.05 × (3,000 − ρ) × g × d

Below or at threshold the sediment stays put. Above it, the upstream mobile thickness for the flux law is local cover times

    P × mobility × 4 × 10⁻¹⁰ × (1 − τc/τ)^(3/2).

This very small coefficient combines unresolved event duration, frequency and entrainment. It is an illustrative free scale. No data calibrate the meters of relief or dates of export. Cohesion could make the finest grains much harder to move. Peaks follow the mean direction in this experiment.

Multiply each signed water transport by the mobile thickness and divide by the mean half-depth on that face. Integrate over the interval. Limit each transfer by both donor supply and receiver room below 100 m of cover. Apply each volume with opposite signs in the two cells, using their respective areas to update thickness. Gross export counts outgoing material. Net change is remaining cover minus the initial 10 m. We omit sediment production, compaction, suspended loads, slope failure and chemical alteration.

## Relative melting and freezing

With w = U/(0.03 m/s + U), define an excess upward melt speed

    M = 0.65 (qR + qT) (w − ⟨w⟩) / (ρ × 334,000 J/kg).

Integrate dL/dt = M − L/(1 Myr) analytically over each constant forcing interval. Positive L raises the ice base relative to the input map. Negative L means extra ice. If needed rescale all values uniformly to keep the largest magnitude within 10% of the smaller of mean ice and ocean thickness. The perturbation preserves the area mean. The relaxation, speed dependence and redistributed fraction are illustrative. This diagnoses the additional effect of exchange on the ice base. Neither sediment nor ice changes feed back into the basin or the parent thermal evolution.

## Reading and reproducing the maps

For each 25 Myr block, group contiguous wet and dry 1 Myr samples. Evaluate flow at the middle wet sample of each wet segment, rounding down, and integrate for its duration. The map shows instantaneous flow at the selected endpoint. Tracer motion represents about one year per wall second at fixed forcing. Geological playback changes the forcing itself. The tracers illustrate water motion only. Sediment colors show signed net change with an asinh stretch of scale 0.1 m. Relief shading and interpolation are for display. Read the cell values from the probe or CSV.

The map has 2° cells, roughly 52 km across at the equator. Incoming geography links snap to the containing cell and nearest output time. Longitudes are positive east, centered on 0°. The grid CSV reports lower-layer vectors regardless of display layer. The probe CSV records the entire 181-frame sediment and ice history. Both include the thermal and ocean inputs.

The archive includes the full model, UI, tests and eleven benchmark rows. Run `node ocean.test.mjs` for a manufactured exact solution, seam and pole checks, water and sediment conservation, the mean ice constraint, and dry and uniform-heating limits. Run `node papers/ocean/bench.mjs` to regenerate the table. See `papers/ocean/results.csv` for values before rounding in this draft.

## Physical context

- [Bire et al. (2022)](https://doi.org/10.1029/2021JE007025) model rotating circulation in oceans heated from below.
- [Lemasquerier et al. (2023)](https://doi.org/10.1029/2023AV000994) investigate how Europa's ocean carries spatially varying heating to the ice boundary.
- [Hay et al. (2023)](https://doi.org/10.1029/2022JE007648) examine turbulent drag at Europa's ice–ocean interface. The seafloor event multiplier here is independent of that study.
- [Gastine et al. (2025)](https://doi.org/10.1016/j.icarus.2024.116441) study rotating convection with a melting boundary.
- [Lamb, Dietrich and Venditti (2008)](https://doi.org/10.1029/2007JF000831) examine how the threshold for grain motion varies on terrestrial beds.

These papers motivate mechanisms and caveats. Our reduced calculation omits resolved convection, salinity, individual tidal cycles, magnetic forcing, vertical currents and mechanical coupling between layers. The next useful tests would compare against resolved ocean simulations, vary grid spacing and treat bed cohesion and spatial heat patterns independently of relief.
