# Can the broken ice at Conamara distinguish ocean histories?

*Inventing Europa* · Research supplement 2 · Exploratory model eu-ice-1

[Interactive experiment](https://eu.mino.mobi/ice/) · [Reproduction archive](https://eu.mino.mobi/ice/study.zip) · [Parent draft 0.3](https://eu.mino.mobi/paper/) · [Ocean methods](https://eu.mino.mobi/ocean/methods.md)

## Finding

Of 158,760 scenarios, 71 reproduce three regional summaries of past ice motion within a deliberately broad screen. They represent 42 endpoints of 34 of the 540 paired parent draws. The same pressure and viscosity never pass for both heating histories of one parent. Allow those two unmeasured properties to differ and eight parents can pass under either history. In this model an apparent timing constraint depends on assumptions about ice mechanics.

The fit is poor in other respects. Sixty-two of the 71 matches include at least one displacement over 10 km or rotation over 90°. Two of the remaining nine give the reported signs of motion in the center and at the margins. A small change in the definition of the center leaves one, at the softest edge of the expanded grid. Even these cases allow large strains. We cannot identify a unique interior, infer the real stress field or date disruption at Conamara.

This supplement is separate from the earlier source release and audit. It has not received external review. The original protocol, the unsuccessful model, the follow-up hypotheses and the full scenario table are in the archive.

## What Galileo constrains

[Spaun et al. (1998)](https://doi.org/10.1029/1998GL900176) reconstructed disrupted lineaments on 139 ice polygons at Conamara Chaos. Their published abstract reports 78% translated, most by 1–5 km, and 81% rotated, with a mean turn of about 11°. They describe roughly even clockwise and counterclockwise rotations, inward travel at the margins and clockwise travel around the center. They also estimate that fine matrix occupies 59% of the region. We use the abstract's summaries. We have neither their full set of polygon correspondences nor individual error estimates. No velocities or present-day stresses were measured in this comparison.

We take a reference square 100 km on a side centered at 9° N, 87° E, with east and north positive. The choice of center, footprint and mapping of past motion to the present-day thermal state are assumptions. We jitter a 12 by 12 array, omit five sites, then draw contact azimuths uniformly over a half-turn, effective radii uniformly from 2 to 3.8 km, two pressure multipliers uniformly from 0.4 to 1.6 and a log-uniform softness factor over ±0.5 decades. Seed 1610 supplies a common realization across all comparisons. This population samples possible motion. It does not reproduce observed polygons, their exact area fraction, or the geometry of actual faults. The diagram's shapes, surface domains and replay are illustrations.

A second catalogue, [Hoppa et al. (2000)](https://doi.org/10.1029/1999JE001156), describes 117 strike-slip faults in four regions. Its fault senses have a different sampling unit from the rotation of an ice raft. We keep that catalogue separate.

## Paired inputs

1. Select all 540 of 4,096 parent draws whose two histories pass the draft 0.3 endpoint screen. In the parent run the inertia filter alone selects this set. For each draw, reproduce the early (0.5 Gyr) and late (3.5 Gyr) onset models at 4.5 Gyr since assembly. Verify the mean ice and liquid thicknesses against the archived table to 0.000001 km. Both arms use eccentricity 0.0094 at this endpoint. Onset measures time since assembly, independent of the assumed duration of local mobility.
2. Rebuild the paired synthetic beds, ice undersides and two-layer ocean using that draw's transport controls. Save a 5 by 5 stencil of 2° cells around Conamara to nine significant digits. The roughly 54 km spacing at the surface gives only a broad regional gradient. Upper velocity **v** is the return flow opposite the lower layer. The model supplies a local net heating anomaly q and an additional redistribution m proportional to the anomaly of |**v**|/(0.03 m/s + |**v**|). The latter is scaled by 0.65 times the sum of global rock and ice tidal heat inputs per unit area. Both anomalies have zero global area mean before clipping. They arise from related model assumptions.
3. Precondition the ice for one assumed Myr at fixed forcing. For thickness H₀ use H = H₀ − clip[(q + m) Δt / (ρw L), ±0.1 H₀], with ρw = 1,000 kg/m³ and L = 334 kJ/kg. This water-equivalent perturbation borrows the ocean model's relaxation scale. Clipping can change the mean. We do not feed the altered lid back into circulation.
4. At the inner nine cells estimate horizontal traction as **f** = −ρi g H (1 − ρi/ρw) ∇H + ρw Cd |**v**| **v**. The first term approximates gravitational spreading from a floating freeboard slope. It assumes local flotation and neglects flexure, buttressing and lateral stress balance. We use ρi = 917 kg/m³, g = 1.315 m/s² and Cd = 0.0025. Centered differences include the cosine of latitude in the east spacing. Bilinearly interpolate traction and temperature to each model block.
5. Estimate temperature at 0.83 times the global mean thickness H̄ below the surface with T = 100 K × 2.68^min(1, 0.83 H̄/H). This conductive profile assumes conductivity inversely proportional to temperature and endpoints of 100 and 268 K. This is an effective temperature proxy. The actual depth, rheology and heat history of a mobile layer are unknown.

## From periodic stress to displacement

The forcing approximates the leading degree-two eccentricity tide of a synchronously rotating sphere. With the x axis toward mean Jupiter, y east and z north, let φ be mean anomaly. The symmetric matrix B has diagonal (3, −1.5, −1.5) cos φ and Bxy = Byx = 3 sin φ. Other off-diagonal entries vanish. The time-varying potential divided by n²R²e is **r**ᵀ B **r** for unit radial vector **r**, R = 1,560.8 km and n = 2π/(3.551181 days). For unit east and north directions **t**ᵢ, use

    εij = (n² R e / g) [(h₂ − 2l₂) (rᵀ B r) δij + 2l₂ (tᵢᵀ B tⱼ)].

Use isotropic plane stress with E = 9 GPa and ν = 0.33. The adopted elastic responses h₂ = 1.2 and l₂ = 0.30 are fixed scenario values. We omit obliquity, physical libration, phase lags and the feedback of shell structure on these responses. The probe reports peak resolved cyclic shear before friction.

Each tracer has opposing contacts normal to ±**a** and tangent **t** = (−aᵧ, aₓ). Resolve normal tension σ and tangential traction τ. Compression at each face is N = P − σ, with reference P equal to the weight of 300 m of ice times a trial pressure fraction and that face's multiplier. For N ≤ 0, transfer zero shear. Otherwise use signed excess S = sign(τ) max(0, |τ| − 5 kPa − 0.45 N). The average over an orbit splits the phase circle at all opening and yield crossings and integrates each active sinusoid analytically. Average excesses on the opposing contacts give translation forcing b = (S₁ − S₂)/2 and couple proxy c = (S₁ + S₂)/2.

[Sládková et al. (2020)](https://doi.org/10.1029/2019JE006327) examine the difficulty of achieving kilometer-scale tidal walking under present forcing, including the roles of pressure and fault activation. Our idealized contact model concerns a disrupted region. It omits their coupled viscoelastic and thermal calculation. The low contact loads that yield matches require a physical explanation. The exercise cannot demonstrate that flooding occurred or establish that tides created chaos.

Let η₂₃₀ be the trial viscosity at 230 K, s the softness factor, D = 1 km a mobile layer thickness, and Δt = 100 kyr a fixed exposure. In SI units

    K = D Δt s exp[−(60,000 / 8.314)(1/T − 1/230 K)] / η₂₃₀
    displacement u = K (f + b t)
    contact rotation in radians = K c / effective radius.

The activation energy, layer thickness, temperature scale, friction, cohesion, duration and geometric factors are modeling choices. Increasing exposure or mobile thickness has the same effect as reducing viscosity. These viscosities describe a hypothetical weak layer, distinct from the interior viscosity control in the parent study.

The initial contact rotation law failed the regional screen. As a follow-up we fitted the displacement gradient G to four nearest neighbors by least squares on relative displacements. The surrounding material contributes a small-angle rotation (Gᵧₓ − Gₓᵧ)/2. The combined model adds it to contact rotation. Either term alone fails. Torque and local rotation could partly represent the same physical process. This construction uses independent blocks and fixed geometry, with no collision solution, feedback, area conservation or evolving force balance. Displayed paths interpolate endpoints. Large displacements and angles violate the linearization, even in some cases below our warning thresholds.

## Screen and follow-up checks

Count a mover at ≥0.5 km and a rotator at ≥3°. Require the moving fraction within ten percentage points of 78%, a strict majority of movers in the inclusive range 1–5 km, then the rotating fraction within ten points of 81%. Floors and tolerances are ours. The thresholds are neither measurement uncertainties nor a statistical confidence interval. The two arms are paired, the 139 tracers share fields and neighboring displacements, and the grid revisits each interior. Counts have no posterior probability interpretation.

We crossed each endpoint with pressure fractions 3, 6, 12, 20, 32, 50 and 100 percent. The first viscosity grid ran from log₁₀(η₂₃₀ / Pa s) = 15.5 to 19 in 0.25 steps. Both matches lay at 15.5 and 12% pressure, with delayed onset in draws 523 and 2910. They predicted 21.3° and 26.8° mean absolute rotation among detected rotators, respectively. We therefore added 14.0 through 15.25 at the same spacing. This extension was chosen after inspecting the data.

| Combined law | Tested | Moving fraction | Also 1–5 km majority | Also rotating fraction | Early | Late | No extreme flag |
|---|---:|---:|---:|---:|---:|---:|---:|
| Original | 113,400 | 3,742 | 3,602 | 2 | 0 | 2 | 0 |
| Softer extension | 45,360 | 4,045 | 3,981 | 69 | 34 | 35 | 9 |
| Both | 158,760 | 7,787 | 7,583 | 71 | 34 | 37 | 9 |

Among matches, pressure fractions of 3, 6, 12 and 20 percent contributed 12, 17, 37 and 5 cases respectively. Higher loads yielded none. The contact-only and surrounding-motion-only laws reached at most 96 and 85 rotators, respectively, among cases passing the travel checks. At least 99 are required. The 71 combined matches span 99–116 rotators with median 101. The reconstruction implies about 113.

The 64-phase pilot gave 3,606 travel matches on the original grid. With analytic averaging, 11 left and 7 entered. The same two passed all three conditions. A 512-phase midpoint check reproduced the analytic travel classifications and joint matches. The code also tests individual contacts against high-resolution quadrature, rigid translation, pure rotation, symmetric strain, a flat unforced lid and zero eccentricity.

## Quantities excluded from selection

The abstract leaves the denominator of the reported mean ambiguous. Across the 71 matches the median of per-run mean absolute turns is 19.64° among detected rotators and 14.98° across all tracers. For the nine without an extreme flag these medians are 15.03° and 11.37°. Counterclockwise turns account for a median 56% of detected rotators in the nine. A comparison with another summary from the same reconstruction cannot independently validate the model.

As a further descriptive comparison, use detected movers and compute the mean cosine of their travel relative to the inward radial direction at radii ≥40 km and the clockwise tangent at radii ≤25 km. One is perfect alignment, zero is no mean projection, and −1 is perfect opposition. The sign of orbital travel differs conceptually from the spin of each piece. Fourteen matches have both positive means. Two of these have no displacement above 10 km and no rotation above 90°. These flags are post hoc diagnostics.

| Draw and onset | Pressure | log viscosity | Movers | Of these, 1–5 km | Rotators | Mean of rotators | Mean of all | Inward | Clockwise |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| [3928 early](https://eu.mino.mobi/ice/?draw=3928&onset=0.5&pressure=0.06&eta=14&layer=region) | 6% | 14 | 121 | 88 | 107 | 14.86° | 11.77° | +0.200 | +0.100 |
| [1513 late](https://eu.mino.mobi/ice/?draw=1513&onset=3.5&pressure=0.06&eta=15&layer=region) | 6% | 15 | 117 | 74 | 99 | 12.80° | 9.52° | +0.646 | +0.024 |

Widening the central radius to 30 km changes the clockwise scores to +0.134 and −0.054. Draw 3928 touches the expanded viscosity boundary and allows an individual turn of 76°. The center, radii and synthetic locations are uncertain. Neither case represents a reconstruction of individual floes.

## Sensitivity to the ocean and mechanics

Use identical draw, onset, pressure and viscosity to count overlap with the combined calculation. Vary one part of the mapping at a time or cumulatively as indicated. Source ocean fields stay fixed except for the last row.

| Calculation | Joint passes | Identical passes retained | No extreme flag |
|---|---:|---:|---:|
| Full | 71 | 71 | 9 |
| Remove direct drag | 71 | 71 | 9 |
| Also remove m | 91 | 37 | 9 |
| Also remove q | 113 | 1 | 10 |
| Remove only cyclic contact stress | 0 | 0 | 0 |
| Recompute with integrated tidal dose set to zero in the roof generator | 128 | 12 | 13 |

The current-dependent heat redistribution changes 34 of the 71 original decisions, while direct drag changes none of the joint matches. The q and m terms both depend on assumptions in the source model. Removing both preserves the initial ice relief. The last row removes a built-in history dependence of that relief and recomputes currents, retaining the parent thermal endpoint and instantaneous heating. Only 12 passes survive that change. This is a strong warning against reading the screen as evidence of actual early or late heating.

Across both grids, changing the detection floors together to 0.25 km and 1.5° gives 21 matches. At 1 km and 6° it gives 50. Tightening the two tolerances to five percentage points leaves three, all with extreme flags. Widening to 15 points gives 639. Ten alternative block realizations (seeds 1611–1620, changing positions, orientations, radii, pressure multipliers and softness together) give 3–17 joint passes on the first grid and 58–176 across both grids. The latter retain 16–41 of the original matches by parameter identity. All ten give more late than early matches. The choice of grid and layout can dominate the conclusion.

## From motion to terrain

The walkthrough uses the same scenario and block centers as the plot. It divides the surface by nearest center, restores earlier material coordinates by inverse translation and rotation, and draws inherited ridges in those coordinates. Differential shifts enhance broken margins. The symmetric part of G gives principal extension and maximum engineering shear, the difference of the principal strains. An illustrative younger set of fissures opens across positive maximum stretch. The maximum estimated shear strain among blocks in each of the nine cases ranges from 0.62 to 0.95. Such large values challenge a small-strain approximation. The height, spacing, color, roughness and density of fragments are artistic choices. The surface domains and symbolic polygons in the plot share centers and motions but have different outlines.

Displacements are limited to 10 km and turns to ±90° for display only. Summary statistics use raw motions. The detail tapers toward the edge of the 100 km patch. The viewer defaults to the first case in draw order without an extreme flag, draw 110 early. It misses the inward direction. Users can change the source model and share the resulting view. For every valid grid center, the survey residual equals published relative elevation minus the deformed height function. Adding its interpolation back to that function preserves the sample. This is a numerical interpolation identity. It supplies no independent evidence for a proposed motion or for meter-scale relief. See the [Atlas data credits](https://eu.mino.mobi/#data) for the regional Galileo stereo products and uncertainties.

A stronger test requires georeferenced polygon outlines, matched lineaments, displacement vectors, rotations and uncertainty estimates from imagery. Fit shared contacts and finite rotations to part of the field, then predict the withheld region, its sign pattern and spatial correlations. Until then these examples illustrate what is possible under stated assumptions.
