---
title: "Inventing Europa"
subtitle: "Heat, water and the two faces of a hidden ocean"
bibliography: references.json
status: Unreviewed working draft
date: "Working draft 0.2 · 20 December 2026"
---

## Abstract

How old is an ocean beneath 25 km of ice? We couple a bulk rock reservoir to a freezing and melting outer layer over 4.5 Gyr. Heating comes from four long-lived radionuclides and a prescribed orbit. In two illustrative runs, delaying the start of tides by 3 Gyr changes final ice thickness by only 0.70 km but delays the first kilometer of ocean by 1.307 Gyr. Both endpoints satisfy coarse ice and inertia checks. Across 11 pairs meeting these checks with liquid present, the first kilometer arrives 1.10 to 1.75 Gyr later under delayed forcing. In the delayed case, liquid accumulates before tidal heating starts. This example shows why the ice thickness alone cannot date the ocean in this model. A separate, seeded generator illustrates the range of relief compatible with the same global thicknesses. All maps of buried boundaries are synthetic.

## Scope and evidence

Can gradual heating separate a cold moon into rock, ocean and ice, and what could we infer about the motion of the rock from those layers alone? We explore this question with a deliberately small forward model. The associated terrain generator illustrates consequences of assumptions. It cannot retrieve topography from spacecraft data.

The experiment starts **after assembly**, at the present mass and radius. Slow growth in a replenished circumjovian disk motivates cold starts [@origin]. Thermal release of water from hydrated rock and late segregation of metal are plausible outcomes [@metamorphic; @trinh]. Partial differentiation is also consistent with geophysical and chemical modeling [@petricca]. We allow these possibilities without specifying a particular accretion chronology.

Galileo induction supports a salty ocean [@ocean]. Doppler tracking constrains the mass distribution, subject to assumptions about equilibrium [@gravity]. Juno microwave sounding favors a $29\pm10$ km conductive layer in the ideal pure-ice case [@juno]. A warmer convecting layer and dissolved impurities complicate comparisons. These observations provide context and consistency checks. We do not invert them for a thermal history.

### What does this model add?

Coupled thermal and orbital evolution has been studied for decades [@orbitheat]. The cold-start calculations of @trinh already track ocean and core formation. Other studies generate plausible seafloors to predict gravity signals [@seafloor] and simulate transport of heat through the ocean to the ice [@mantleice]. This experiment asks a narrower question. With identical ingredients, how large a difference in ocean chronology can survive simple checks on the final state?

We provide paired runs that can be inspected in a browser, followed by a separate demonstration of how many geographic fields can share the same layer means. The map generator assigns local features from a seed and a few global scalars. No observation selects one seed. The visual realism of a feature provides no evidence for its existence.

Table 1 separates measured inputs from quantities we prescribe or generate.

| Evidence | Role in the calculation |
|:---|:---|
| Mass, radius and approximate orbital period | Fixed inputs that set scale and tidal power |
| Magnetic induction, gravity and microwave sounding | Independent comparisons with the endpoint |
| Composition, heat sources and viscosity | Inputs varied across hypothetical histories |
| Liquid depth, segregated metal and heat flux | Quantities calculated for each time step |
| Seafloor and underside relief | Synthetic counterparts of two unobserved boundaries |

: Table 1. Evidence and assumptions used by the simulator.

## Methods

We separate the long-term heat balance, the tests for motion and the generation of relief. The first advances reservoirs of energy and material. The second estimates which instabilities are possible under stated material assumptions. Only the third uses a geographic seed. This separation lets us change a speculative landscape without changing a heat budget.

### Reservoirs and initial state

Time $t$ is elapsed Myr, with 365.25 days per year. We use SI units for rates and the fixed values $R=1\,560\,800$ m, $GM=3.2027121\times10^{12}$ m$^3$ s$^{-2}$ [@jpl], and $G=6.6743\times10^{-11}$ in SI. Write $M=GM/G$, $V(r)=4\pi r^3/3$, $W$ for all water, $B$ for initially bound water, $D=M-W$ for dry mass and $Z$ for potentially segregating metal within $D$. All unbound water starts as exterior ice. There is no initial core. One temperature $T$ represents the deep solid reservoir, including any metal. It is a bulk thermal variable and cannot give a radial temperature profile.

Write $[x]$ for clipping to $[0,1]$. At each step $u$ and $v$ are the running maxima of $[(T-620)/280]$ and $[(T-1400)/300]$. These track irreversible dehydration and segregation. A reversible silicate melt proxy is $f=[(T-1650)/500]$. We assign the effective enthalpy in joules

$$
H_r = 1000DT + 2.5\times10^6 Bu + 2.5\times10^5 Zv
      +4\times10^5 (D-Z) f .
$$

All three ramps and energy costs are scenario choices. They compress chemistry and phase changes into adjustable starting inventories and fixed effective scales. Released water enters at the cold reference enthalpy. The release term is an effective cost including transfer. We omit chemical speciation, pressure dependence, metal sinking time, gravitational heating and rehydration. The temperature windows explore alternatives discussed by @trinh and @petricca. They are not experimental phase boundaries for a known Europan composition.

At any time $W_s=W-B(1-u)$ is exterior water mass. Ice and liquid both use $1000$ kg m$^{-3}$ so that changes in water content translate to water-equivalent thickness, with no expansion on freezing. For outer enthalpy $H_w$ let $h=H_w/W_s$, $h_* = 1400(268-100)$ J kg$^{-1}$. Then

$$
T_b=100+\min(h,h_*)/1400,\qquad
L=W_s\max(0,h-h_*)/334000 .
$$

Here $T_b$ is basal temperature and $L$ is liquid mass. Initially $T_b=\min(T_0,268)$ K. The 1400 J kg$^{-1}$ K$^{-1}$ capacity approximates bulk warming relative to basal temperature. We keep the surface at 100 K and cap the base at 268 K, with no resolved ocean temperature, salinity, superheating or pressure correction. We choose this simplification to keep latent heat explicit. The separate static Atlas profile has different density and melting assumptions.

Define radii $a$ at the ice base, $b$ at the rock surface and $c$ at the core boundary by

$$
V(a)=V(R)-(W_s-L)/1000,\quad V(b)=V(R)-W_s/1000,\quad V(c)=Zv/7000.
$$

The residual rock density $(M-W_s-Zv)/(V(b)-V(c))$ ensures mass closure. Treating each shell as uniform, we sum $8\pi\rho_i(r_{o,i}^5-r_{i,i}^5)/15$ for the axial moment $C$ and report $C/(MR^2)$. The density adjustment absorbs neglected changes in volume and porosity. Density is a diagnostic, with no equation of state.

### Heating and transport

For an inventory multiplier $s$ we prescribe

$$
P_r=3.5\times10^{-12} Ds\sum_i w_i\,2^{(4500-t)/\tau_i}.
$$

For uranium-238, uranium-235, thorium-232 and potassium-40, respectively, the half-lives in Myr are 4468.3, 703.8, 14000 and 1248 [@rad, table 2, NNDC column]. The present-day power fractions $(0.400,0.017,0.383,0.200)$ and normalization are assumed. Short-lived nuclides and accretion heating are subsumed into $T_0$.

We use the small-eccentricity synchronous limit with zero obliquity [@dynamics, eq. 1]. Rounding the orbital period from 3.551181 days [@orbit], we take $n=2\pi/(3.551\ {\rm days})$. With $x=[(t-t_{\rm on})/200]$ and final eccentricity $e_*$,

$$
e=e_*x^2(3-2x),\qquad P_t=\frac{21}{2G}(nR)^5(0.00135)e^2.
$$

The constant dissipation factor, 200 Myr rise and fixed rock share of 8% are hypotheses. The reference forcing gives about 626 GW at $e_*=0.0094$. The remaining 92% enters the outer reservoir at its base. The orbit is imposed even when frozen. A dynamical calculation should let the evolving shell and resonance feed back on dissipation and orbital energy.

We use a clipped Arrhenius viscosity $\eta=\eta_{1600}\exp[(300000/8.314)(1/T-1/1600)]$ between $10^{15}$ and $10^{40}$ Pa s. With $\Delta T=T-T_b$,

$$
Ra=\frac{3400(1.2)(3\times10^{-5})\max(\Delta T,0)(b-c)^3}{10^{-6}\eta},
\qquad Nu=\max(1,(Ra/10^8)^{1/3}).
$$

The form of $Ra$ and order of the critical value follow @dynamics (eq. 2 and discussion). We choose the viscosity law, constant transport properties and Nusselt scaling. The heat currents out of the two reservoirs are

$$
Q_b=4\pi b^2\frac{3.5\Delta T}{b/5}Nu,\qquad
Q_s=\frac{4\pi aR}{R-a}\,651\log(T_b/100).
$$

The first uses the mean-to-boundary temperature contrast of a uniformly heated conductive sphere as a reference length scale, retained even when a core forms. The second integrates a spherical conductive shell with $k=651/T$ W m$^{-1}$ K$^{-1}$. The code floors the denominator at 1 cm. The outer flux approximation neglects heating distributed within the shell and convective ice transport [@ice]. Both can change the inferred thickness substantially.

A simple limit helps interpret the controls. For a thin conductive lid at the melting point, $a\approx R$ gives surface heat flux $Q_s/(4\pi R^2)\approx651\log(268/100)/(R-a)$. At 25 km this is about 26 mW m$^{-2}$. In the reference run the assumed basal tidal supply alone corresponds to about 19 mW m$^{-2}$ over the surface. Heat crossing the rock boundary helps account for the remainder. Doubling eccentricity would quadruple the prescribed tidal power at fixed dissipation. The ice thickness would respond through warming and phase change over time.

### Numerics and tests for motion

The equations advanced are

$$
\dot H_r=P_r+0.08 P_t-Q_b,\qquad \dot H_w=Q_b+0.92 P_t-Q_s .
$$

For a 1 Myr step, we sample heating at the midpoint and use the old $Q_b$. We invert the updated $H_r$ with 42 bisections between zero and $H_r/(1000D)$, then update the water inventory. The new $H_w$ solves the implicit loss equation by 42 bisections between zero and the smaller of available energy and energy at complete melt. The stored fractional residual is the change in total enthalpy less integrated heating plus integrated loss, divided by initial enthalpy plus integrated heating.

Mantle convection, partial melting, dike ascent and seafloor fracture are distinct. A run with $Nu>1$ diagnoses enhanced solid transport under our assumed law. Melting below a lid does not establish eruption [@tidal; @mag]. Recent strength calculations argue against widespread active faulting at the seafloor today [@byrne]. We compute neither lithospheric stress nor fault motion.

For a separate test, assume a connected, water-saturated 500 m porous bed. We estimate $\Delta T_p=\max(0,Q_b/(4\pi b^2))\,500/3.5$ and calculate

$$
Ra_p=\frac{1000(1.3)(2\times10^{-4})\Delta T_p K_p(500)}
{10^{-3}\,10^{-6}} .
$$

Here $K_p$ is permeability in m$^2$, the denominator is dynamic viscosity times thermal diffusivity, and the other constants represent water density, gravity, thermal expansion and layer depth in SI units. We require liquid water and $Ra_p>4\pi^2$ for the ideal isothermal impermeable-boundary instability test [@darcy]. This is a screening calculation. Connected aquifers, seafloor exchange and chemical flux require additional physics [@hydro]. Permeability has no effect on the energy balance.

### Inventing two ocean boundaries

We ask what a coherent cross-section could look like if we had only global layer thicknesses. Each map is a 540 by 270 equirectangular grid of cell centers, positive east from $-180^\circ$ to $180^\circ$, with north at the top. The grid step is $2/3$ degree, about 18 km at the equator. This is simulation sampling. No spacecraft measured these depths.

Seed 1610 fixes two three-dimensional value-noise fields sampled on the unit sphere. We warp the coordinates with two low-frequency fields, sum six octaves starting at frequency 3, multiply frequency by 2.03 and weight by 0.57 at each octave, and accumulate narrow ridges using $(1-|h|)^6$ for individual rock noise samples $h$. We form four templates. They represent rough rock $F$, ridges $J$, ice correlated with rock $I$, and a broad heating pattern $P=z^2+0.35(x^2-y^2)$ for unit coordinates with polar axis $z$. Each template has its cosine-latitude-weighted mean removed and is divided by its maximum absolute value. The angular pattern loosely reflects the possibility of enhanced polar ice heating [@dynamics]. Its shape and coefficients are illustrative.

Let $U=\int (Nu-1+f)\,dt$ and $V_t=\int (P_t/1\,{\rm TW})\,dt$ using time in Gyr. Set $s_r=1-\exp(-U)$ and $s_i=1-\exp(-V_t/2)$. With mean ocean thickness $O$, mean ice thickness $H$ in km and current rock flux $q$ in mW m$^{-2}$, we choose the following amplitudes in km.

$$
A_r=\min(0.35 O,1.6+1.9s_r),
$$

$$
A_i=\min(0.35 O,0.4 H,1.5+4s_i+1.5[q/25]).
$$

The rock and ice anomalies are $r=A_r((1-0.55s_r)F+0.55s_r J)$ and $i=A_i((1-0.55s_i)I+0.55s_i P)$. Positive anomalies point outward on both interfaces. Local ice, ocean and rock depth are therefore $H-i$, $O+i-r$ and $H+O-r$. The convex mixtures guarantee at least $0.30 O$ of local liquid and $0.60 H$ of ice. The fields preserve mean thickness, with no exact correction for the volume of curved relief. They disappear when liquid vanishes. This construction rules out local grounding and isolated lakes by design. It is a one-way visualization, with no feedback on heat transport.

## Numerical experiments

The first four runs deliberately span contrasting behaviors. They share 6.5 wt% total water and 6% available metal by dry mass. In the table, $B/W$ is the initial bound share in percent, $s$ the inventory multiplier, and the final two columns are base-ten logarithms of viscosity in Pa s at 1600 K and permeability in m$^2$.

| Run | $T_0$ (K) | $B/W$ | $s$ | $e_*$ | Onset (Gyr) | $\log\eta$ | $\log K_p$ |
|:---|---:|---:|---:|---:|---:|---:|---:|
| Reference | 250 | 55 | 1.00 | 0.0094 | 0.5 | 19 | −10 |
| Weak tides | 200 | 55 | 0.40 | 0.0015 | 2.0 | 21 | −14 |
| Hot start | 560 | 25 | 2.00 | 0.0140 | 0.2 | 18.5 | −8.75 |
| Late tides | 210 | 85 | 1.15 | 0.0094 | 3.5 | 20 | −12 |

: Table 2. Illustrative inputs to the four presets. Several quantities vary at once.

![Figure 1. Four simulated histories. The blue band in C spans the pure-ice Juno range for comparison with the final states only. Overlapping curves at zero in B mean no metal has segregated.](histories.png){#fig-1 live="https://eu.mino.mobi/evolution/"}

The reference ocean reaches 1 km at 663 Myr by melting primordial ice. Dehydration follows at 940 Myr. The late-tide preset reverses this order, releasing water at 946 Myr and reaching 1 km at 3615 Myr. Weak tides leave a frozen moon in the cold, depleted example.

| Run | Rock (K) | Ice (km) | Ocean (km) | Core radius (km) | $C/(MR^2)$ |
|:---|---:|---:|---:|---:|---:|
| Reference | 893 | 24.9 | 82.8 | 0 | 0.3644 |
| Weak tides | 390 | 47.3 | 0.0 | 0 | 0.3841 |
| Hot start | 1664 | 11.0 | 98.3 | 446 | 0.3551 |
| Late tides | 846 | 25.4 | 65.0 | 0 | 0.3699 |

: Table 3. Endpoints at 4.5 Gyr, rounded for comparison.

Only the hot run crosses the threshold for deep convection. It starts segregating metal at 1225 Myr, crosses $Ra=10^8$ at 2019 Myr and enters the silicate melt window at 2077 Myr. The present enhancement $Nu=1.094$ is small. In contrast, the porous criterion first holds at 298 Myr, when even the ocean is less than 1 km deep. Its early onset follows directly from the large assumed permeability. Raising permeability from $10^{-10}$ to $10^{-8}$ m$^2$ in the reference case also flips the present porous criterion while leaving the entire thermal trajectory unchanged. These choices illustrate the independence of the three tests.

None of the four presets satisfies all three present-day checks. Reference and late-tide runs have ice within the Juno interval but too large an inertia factor under the equilibrium assumption. The hot case meets the inertia check but has thinner ice and a deliberately high eccentricity. A frozen result is useful for testing the model even though it is a poor present-day Europa.

### A controlled comparison

Can two endpoints that appear plausible tell us when liquid first became abundant? We ran a descriptive sweep with total water at 7.0, 7.5, 8.0, 8.1, 8.3 or 8.5 wt%, bound fraction at 15 to 40% by steps of 5 percentage points and tidal onset at either 0.5 or 3.5 Gyr. All other parameters equal the reference. We screened for positive liquid depth, ice from 19 to 39 km and inertia from 0.3523 to 0.3571 [@ocean; @juno; @gravity]. These intervals compare unlike idealizations of density and ice structure. Passing is only a coarse check.

Of 36 pairs, 11 pass for **both** onsets. We selected the 8.1 wt% and 20% bound example after exploring the model, to illustrate the ambiguity. The grid is deliberately denser at high water content. It has no prior distribution or statistical interpretation.

![Figure 2. Two runs with the same ingredients. Dots in A mark the first 1 km of ocean. Green squares in B mark pairs that pass both numerical intervals and contain liquid in both runs. The outline marks the selected example.](pairs.png){#fig-2 live="https://eu.mino.mobi/evolution/?water=8.1&bound=20&onset=3.5"}

The [earlier forcing](https://eu.mino.mobi/evolution/?water=8.1&bound=20&onset=0.5) gives 24.69 km ice, 114.28 km liquid and inertia 0.35453. The [later forcing](https://eu.mino.mobi/evolution/?water=8.1&bound=20&onset=3.5) gives 25.39 km ice, 109.26 km liquid and inertia 0.35588. Neither forms a core. Yet the 1 km crossings occur at 648 and 1955 Myr, separated by **1.307 Gyr**. In the second run the ocean crosses the threshold well before the imposed tides start. Heat from rock alone can sustain the first kilometer under these assumptions. A three-billion-year shift in forcing therefore does not simply shift the melt history by three billion years.

### How much does the definition of an ocean matter?

For each of the 11 surviving pairs we subtracted the first crossing time in the early run from that in the delayed run. We repeated this comparison at four liquid depths using every 1 Myr sample. The same pairs contribute at every threshold. The limits below are extrema of this selected grid.

| First depth | Smallest delay (Gyr) | Largest delay (Gyr) |
|:---|---:|---:|
| 0.1 km | 1.082 | 1.714 |
| 1 km | 1.104 | 1.750 |
| 10 km | 1.326 | 2.132 |
| 50 km | 2.922 | 2.934 |

: Table 4. Sensitivity to liquid depth among the 11 pairs with both endpoints in range.

Every delayed run in Table 4 reaches 1 km before tides start at 3.5 Gyr. Reaching 50 km takes nearly the full imposed 3 Gyr delay relative to its paired run. This pattern may reflect our common heating ramp, fixed partition and conductive lid. A first crossing cannot tell us how long liquid persists.

### A landscape consistent with the layer means

![Figure 3. Synthetic heights above each mean boundary at 4.5 Gyr. Coordinates are degrees east and north. Each panel has its own scale.](interfaces.png){#fig-3 live="https://eu.mino.mobi/evolution/?case=reference&seed=1610#geography"}

Here the reference rock stays conductive, so only the seed shapes the seafloor. Accumulated tidal heating also shapes the ice. Changing the seed alters both landscapes but preserves the thermal solution.

## Verification and limits

Halving the step to 0.5 Myr in the six examples changes final rock temperature by less than 0.018 K, ice by less than 0.0002 km, ocean by less than 0.006 km and core radius by less than 0.008 km. First crossings shift by at most 1 Myr. Maximum absolute fractional energy residual stays below $3\times10^{-10}$. Tests cover mass balance, irreversible transitions, tidal scaling, repeatability, the geographic seam, mean relief and layer ordering.

These checks address numerical consistency. The age of the real ocean remains unknown. Vary dissipation, its partition and reaction costs independently before attempting inference. Compare against radial models with pressure, mineral equilibria and ice convection. Testing a synthetic landscape would also require linking relief to an observable such as gravity [@seafloor].

## Reproducibility and authorship

The [simulator](https://eu.mino.mobi/evolution/) uses [eu-evolution-1](https://github.com/minormobius/agent01/tree/34ffa2234dc4740719077d07ff281df43e2a5c88/eu). The [source bundle](https://eu.mino.mobi/paper/europa.zip) includes the solver, tests, sweep, threshold analysis and plots.

The project originator proposed the experiment. OpenAI Codex implemented it and prepared the analysis, figures and prose under that direction. Scientific review and authorship remain open.

## References

::: {#refs}
:::
