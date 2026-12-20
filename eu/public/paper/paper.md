---
title: "Inventing Europa"
subtitle: "How tides shape a hidden ocean and its seafloor"
bibliography: references.json
status: Unreviewed working draft
date: "Working draft 0.3 · 20 December 2026"
---

## Abstract

How much can two ocean histories differ if they leave Europa with nearly identical ice thicknesses? We couple a bulk thermal model to synthetic ocean boundaries and a two-layer circulation calculation. Of 4,096 paired draws, 540 pass liquid, ice and inertia checks under both early and delayed tidal heating. Inertia alone selects the same pairs. Their final ice thicknesses differ by a median of 0.52 km, yet in 62 pairs only early heating produces a metal core. In a separate experiment, rock power compared with conductive loss through a fully frozen shell correctly classifies 4,064 of 4,082 initially wet outcomes after 500 Myr without tides. Doubling the prescribed heat loss changes the survival result substantially. In 128 paired basins, later heating gives faster currents today but less cumulative sediment export under fixed transport assumptions. Matching the heating history used to generate ice relief removes the speed advantage in 126 pairs. The maps expose a dependence on our synthetic geography. All results describe model behavior with uncalibrated material and transport laws.

## Scope and evidence

Can gradual heating separate a cold moon into rock, ocean and ice, and what could we infer about the motion of the rock from those layers alone? We explore this question with a deliberately small forward model. Our seafloor and ice underside are synthetic. The [Atlas surface map](https://eu.mino.mobi/#data) displays published mosaics and stereo elevations separately. Neither enters these simulations.

The experiment starts **after assembly**, at the present mass and radius. Slow growth in a replenished circumjovian disk motivates cold starts [@origin]. Thermal release of water from hydrated rock and late segregation of metal are plausible outcomes [@metamorphic; @trinh]. Partial differentiation is also consistent with geophysical and chemical modeling [@petricca]. We allow these possibilities without specifying a particular accretion chronology.

Galileo induction supports a salty ocean [@ocean]. Doppler tracking constrains the mass distribution, subject to assumptions about equilibrium [@gravity]. Juno microwave sounding favors a $29\pm10$ km conductive layer in the ideal pure-ice case [@juno]. A warmer convecting layer and dissolved impurities complicate comparisons. These observations provide context and consistency checks. We do not invert them for a thermal history.

### What does this model add?

Coupled thermal and orbital evolution has been studied for decades [@orbitheat]. The cold-start calculations of @trinh already track ocean and core formation. Other studies generate plausible seafloors to predict gravity signals [@seafloor] and simulate transport of heat through the ocean to the ice [@mantleice]. This experiment asks a narrower question. With identical ingredients, how large a difference in ocean chronology can survive simple checks on the final state?

We compare paired histories, derive a heat balance criterion for freezing and test whether faster currents today imply more sediment movement over time. The map generator assigns local features from a seed and a few global scalars. No observation selects one seed. The visual realism of a feature provides no evidence for its existence.

Table 1 separates measured inputs from quantities we prescribe or generate.

| Evidence | Role in the calculation |
|:---|:---|
| Mass, radius and approximate orbital period | Fixed inputs that set scale and tidal power |
| Magnetic induction, gravity and microwave sounding | Independent comparisons with the endpoint |
| Composition, heat sources and viscosity | Inputs varied across hypothetical histories |
| Liquid depth, segregated metal and heat flux | Quantities calculated for each time step |
| Seafloor and underside relief | Synthetic counterparts of two unobserved boundaries |
| Currents, bed changes and basal melting | Responses to prescribed spatial heating and transport laws |

: Table 1. Evidence and assumptions used by the simulator.

## Methods

We separate the long-term heat balance, the tests for motion and the generation of relief. The first advances reservoirs of energy and material. The second estimates which instabilities are possible under stated material assumptions. Only the third uses a geographic seed. The ocean calculation then takes the heat budget and generated relief as inputs. This separation lets us change a speculative landscape without changing a heat budget.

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

The rock and ice anomalies are $r=A_r((1-0.55s_r)F+0.55s_r J)$ and $i=A_i((1-0.55s_i)I+0.55s_i P)$. Positive anomalies point outward on both interfaces. Local ice, ocean and rock depth are therefore $H-i$, $O+i-r$ and $H+O-r$. The convex mixtures guarantee at least $0.30 O$ of local liquid and $0.60 H$ of ice. The fields preserve mean thickness, with no exact correction for the volume of curved relief. They disappear when liquid vanishes. This construction rules out local grounding and isolated lakes by design. It supplies the basin for the flow calculation without feedback on the thermal reservoirs.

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

## How much history can a thin lid conceal?

The small grid holds much of the interior fixed. We expanded the experiment to ask whether the timing result survives a wider range of starting conditions. We used 4,096 Monte Carlo draws. Each combines six independent discrete uniform choices from Table 5. For every draw we ran both tidal onsets, with the same final eccentricity of 0.0094 and the same material properties within a pair. A third run tests loss of tidal power. This gives 12,288 thermal histories before sensitivity tests.

| Property | Range including endpoints | Step |
|:---|:---|---:|
| Starting rock temperature | 180 to 500 K | 10 K |
| Water by total mass | 5 to 8.5% | 0.1% |
| Initially bound share | 10 to 80% | 5% |
| Metal by dry mass | 2 to 10% | 0.5% |
| Radioactive inventory | 0.5 to 2 times reference | 0.05 |
| Log viscosity at 1600 K | 17 to 22 | 0.25 |

: Table 5. Sampling grid. Percent steps are percentage points. Viscosity uses a base-ten logarithm in Pa s.

Each point has equal weight in its own coordinate. The chosen ranges are exploratory. They do not describe a population of moons or a probability distribution for Europa. We use xorshift32 with seed 0x4555524f, drawing the six thermal inputs in table order, then a geographic seed and five ocean settings per draw. The two onsets differ within every pair by exactly 3 Gyr.

The inertia interval alone selects the same 675 early and 601 delayed runs as all three checks together. Every inertia pass has liquid, and every wet endpoint (4,083 early and 4,026 delayed) meets the ice criterion. The same redundancy holds in the smaller sweep (35 of 72). This depends on our parameter ranges.

We retain the **540 pairs** that pass in both arms. Their final lids differ by a median of 0.52 km. Yet 130 early runs and only 68 delayed runs separate any metal. In 62 pairs, the choice of tidal onset determines whether a core exists at all under the prescribed segregation rule.

The liquid history also depends on the range of interiors sampled. All 540 delayed runs reach 1 km before their tides begin. In 440 they already reach **50 km** before then. Across the pairs, the median delay is 441 Myr at 1 km and 881 Myr at 50 km. The 50 km delay ranges from 245 to 2,975 Myr. The narrow span near 3 Gyr in Table 4 therefore depends on holding most interior properties fixed. The earliest water in some delayed histories receives no tidal heat at all.

## When would the ocean freeze?

At 4 Gyr we switch off both shares of tidal dissipation in a copy of every early run. We leave the orbit prescribed and allow the rock to cool, radiogenic heat to decay and bound water to escape as before. This abrupt change measures thermal sensitivity. It makes no claim about whether Europa left a resonance. At the interruption, 4,082 histories have positive liquid volume. We keep all of them for this test, including shallow oceans below the 1 km flow cutoff.

### A heat balance at the last drop

At the instant of the cut, imagine freezing all exterior water while keeping the base just at 268 K. In the spherical loss law this places the ice base at the rock radius $b$. Compare the actual rock power to the power lost through that hypothetical shell.

$$
S=\frac{Q_b(R-b)}{4\pi\,651\,bR\log(268/100)}.
$$

If $S>1$, rock alone supplies more heat than the thickest possible shell can lose at the melting point. Holding $b$ and $Q_b$ fixed, equating the two powers gives a candidate equilibrium ice-base radius

$$
a_* = \max\left(b,\frac{R S b}{R-b+S b}\right).
$$

This estimate uses only the state at interruption and no fitted coefficient. The time-dependent integration can depart from it as heat supply or inventory changes, or if 500 Myr is too short to attain equilibrium.

| Heat ratio at interruption | Frozen after 500 Myr | Liquid after 500 Myr |
|:---|---:|---:|
| Below one | 927 | 4 |
| At least one | 14 | 3137 |

: Table 6. An equilibrium criterion applied to a finite cooling interval. Any remaining liquid counts.

The rule agrees with 4,064 of 4,082 outcomes. All 18 exceptions have $S$ between 0.988 and 1.022. For initial ice-base radius $a_0$, compare $(a_*^3-b^3)/(a_0^3-b^3)$ with the ratio of final to initial liquid volume from the full integration. The median absolute error is 1.03 percentage points. This agreement tests a reduction of the same equations. It provides no independent observational validation.

![Figure 4. Response to the loss of tidal dissipation. A shows all initially wet draws and highlights the 540 paired survivors of the original endpoint checks. The dashed line marks heat balance. B compares liquid retention after 500 Myr under two shell loss laws for the same 540 interiors.](freeze.png){#fig-4 live="https://eu.mino.mobi/paper/#draw-1"}

### What changes the answer?

In the full wet set 941 oceans freeze completely, with a median time of 105 Myr among those that freeze. Among the 540 paired cases none freezes. Their exterior water layers are 117 to 146 km thick at the early endpoint and their heat ratios at interruption all exceed 1.24. The median interrupted run retains 64.0% of the liquid it had at the cut. Its final ice thickness exceeds that of the corresponding uninterrupted run by a median of 40.2 km.

This survival result is conditional on shell transport. We repeated the 540 interruptions, doubling the conductive loss term immediately after the cut as a stress test. The median fraction remaining falls to **16.1%**, and 145 oceans freeze completely. This factor is an imposed change in efficiency. It does not simulate ice convection. In this test the heat balance boundary moves to $S=2$ in the original units. It separates the final states with one exception.

### Rock melting and the limits of a volcanic interpretation

Of the 4,096 uninterrupted early runs, 105 exceed the deep convection threshold at some point. Just two reach the bulk silicate melting window. Both start at 490 K with twice the reference radioactive inventory. Both have oceans during melting, for 1,056 and 740 Myr respectively. Neither retains melt at 4.5 Gyr. No delayed run crosses 1650 K.

We reran all 4,096 early histories with the lower end of the assumed melt interval shifted down 100 K, holding its 500 K width and energy cost fixed. The enthalpy calculation now gives melt in 131 runs, with 91 still partially molten at the endpoint. Only 12 of the original 540 screened early histories reach this lower threshold on rerun. This sensitivity limits any inference about volcanism. Even when rock melts beneath a wet seafloor, melt extraction, buoyancy and fracture through the lid are independent requirements [@tidal; @mag; @byrne].


## From a heat budget to a moving ocean

A heat source gives a power, but the current depends on **where heat enters and leaves**. We now use the invented basin to make that dependence explicit. Simulations of rotating oceans show how interior heating can reach an ice boundary [@rotating; @mantleice]. Our much smaller calculation estimates the shear between two layers. It omits mean transport through the full depth, salinity, magnetic forcing, explicit tides and vertical convection.

### Driving the flow

Average each 3 by 3 block of the synthetic fields by spherical area. This gives a 180 by 90 grid at 2 degrees, about 52 km at the equator on a representative ocean radius of 1500 km. Write $h$ for local liquid thickness in meters. Let $q_r$, $q_t$ and $q_s$ be $Q_b$, $0.92P_t$ and $Q_s$, each divided by $4\pi R^2$. For normalized rock texture $A$, tidal template $P$, shell relief $i$ and mean ice thickness $H$, define

$$
q=C_h\left(0.60q_r A+0.65q_t P-q_s\frac{i}{H-i}\right).
$$

The last term increases cooling where ice is thinner. Subtract the spherical mean to obtain $q'$. Set the temperature perturbation to $0.5\tanh(2t_m q'/(\rho c_p h))$ K, with $\rho=1000$ kg per cubic meter and $c_p=4000$ J per kg per kelvin. We cap the magnitude at 0.5 K and smooth twice over several cells to suppress short wavelengths. The heat contrast $C_h$, mixing time $t_m$ and weights prescribe the unresolved physics. The ocean may receive only part of the outer tidal power.

For equal, opposing layers, a thermal-wind estimate across half the depth gives the target gradient $K\nabla\theta$ of the lower transport streamfunction. Here $\theta$ is the smoothed perturbation and, at latitude $\phi$,

$$
f_c=2n\sin\phi,\qquad
K=\frac{g\alpha h^2 f_c}{8(f_c^2+\lambda^2)}.
$$

We choose $g=1.3$ m per second squared, expansion coefficient $\alpha=10^{-4}$ per kelvin and regularization $\lambda=1.2\times10^{-5}$ per second to limit the response near the equator.

Because $K$ varies, a single potential generally cannot match every target edge difference. We solve for corner values $\psi$ minimizing

$$
\sum_{jk} w_{jk}\left[(\psi_j-\psi_k)
-\frac{K_j+K_k}{2}(\theta_j-\theta_k)\right]^2 .
$$

Weights are the cosine of midpoint latitude on meridians and its reciprocal on parallels. A periodic Fourier expansion leaves tridiagonal latitude systems, with each pole collapsed to one node. Differences of the two corner values along each face give signed water transports. Summing around a cell gives zero exactly in real arithmetic. Dividing paired transports by their combined face area gives velocity. The upper layer reverses direction. The two layers have equal speed by construction.

### What can move?

Use the lower-layer speed $u$ as a bed proxy. For grain diameter $d$ in meters, event multiplier $p$ and grain density 3000 kg per cubic meter, set

$$
\tau=0.0025\rho(pu)^2,\qquad
\tau_c=0.05(3000-\rho)g d .
$$

The assumed critical Shields parameter neglects bed slope and grain cohesion [@shields]. A 50 micrometer grain needs 5.10 cm/s. The reference steady maximum today is 1.58 cm/s. Even a threefold speed peak produces no transport over that run. We chose **fourfold peaks** to explore a regime with motion. Tidal power does not determine these peaks.

Each cell starts with 10 m of loose sediment over fixed rock. Above threshold we multiply upstream cover by $4\times10^{-10}p m(1-\tau_c/\tau)^{3/2}$, where $m$ is a mobility multiplier. The small coefficient absorbs unknown durations and entrainment. Multiply this thickness by face transport divided by the local mean half-depth. Transfer equal volumes between neighbors, limited by donor availability and room below a 100 m storage cap. A grain crossing five faces counts five times toward cumulative export. Net bed change counts only the material gained or lost locally. No part of this law cuts bedrock.

We also diagnose the response of the ice base to faster exchange [@drag; @melting]. For $w=u/(0.03+u)$ in SI, redistribute $0.65(q_r+q_t)$ in proportion to $w$ minus its area mean. Divide by density and latent heat to give an excess melt speed. Integrate this rate with a 1 Myr relaxation. Limit the displacement to 10% of the smaller mean ice or ocean thickness by uniform rescaling. The mean shift is zero. Sediment and ice perturbations leave the input basin unchanged.

We integrate in 25 Myr blocks using the middle sample of each contiguous interval with at least 1 km of mean liquid, rounding down. A shallower interval stops bed transport and clears the extra ice displacement. Displayed velocities are instantaneous endpoint estimates. The [full specification](https://eu.mino.mobi/ocean/methods.md) gives stencils, constants and benchmark cases.

### A reversal in the reference basin

![Figure 5. Seed 1610 with tidal onset at 0.5 Gyr (left) or 3.5 Gyr (right). Upper panels show current speed at 4.5 Gyr. Lower panels enlarge the boxed regions. Orange cells lost sediment and teal cells gained it. Each row shares one scale.](flow.png){#fig-5 live="https://eu.mino.mobi/ocean/?view=bed"}

In the [reference basin](https://eu.mino.mobi/ocean/?view=bed), delaying onset alone raises the present root mean square (RMS) speed from 0.708 to 0.776 cm/s. The fraction of bed over threshold grows from 1.73% to 2.81%, yet mean cumulative export falls **45%**, from 0.410 to 0.226 m. First export is recorded by 0.750 and 3.675 Gyr respectively. At 31 degrees north and 125 degrees east the early run exports 26.10 m of equivalent thickness but loses 9.49 m net. The rest came from neighboring cells. At the same settings, increasing grain diameter to 100 micrometers or reducing mixing time from 100 to 10 kyr eliminates transport. The reference endpoints fail the inertia screen, so we tested this reversal in other interiors.


### Does the reversal generalize?

We took the first 128 qualifying pairs in draw order, without inspecting their flows. Each pair shares one seed from 0 to 999999. We ran two sets of ocean experiments on each. The first holds heat contrast at one, mixing time at 100 kyr, grain size at 50 micrometers, peak factor at four and mobility at one. The second samples independent discrete uniform settings shared between onsets. The ranges and steps are 0.5 to 1 by 0.05 for contrast, 10 to 150 kyr by 5 for mixing, 20 to 100 micrometers by 5 for grains, 1 to 6 by 0.5 for peak factor and 0.5 to 1.5 by 0.1 for mobility.

| Outcome under later onset | Fixed settings | Varied settings |
|:---|---:|---:|
| Higher RMS speed today | 128 | 128 |
| More bed above threshold today | 128 | 32 |
| Less cumulative export | 128 | 36 |
| Greater cumulative export | 0 | 1 |
| No export in either run | 0 | 91 |

: Table 7. Counts out of 128 pairs per column. Speed, area and export measure different outcomes.

With fixed ocean parameters, the median within-pair decline in export is **35.8%**. The direction holds in all 83 pairs where neither run fills a cell to the storage cap. As a separate check on repeat transport, we summed final bed deficits over area and divided by total area. This gives the equivalent thickness still displaced from its starting distribution. It too decreases in all 128 pairs.

With varied parameters, only 35 pairs move sediment under both onsets. Of those, 34 export less under delayed tides. In the exception, [draw 567](https://eu.mino.mobi/paper/#draw-567-varied), mean export rises from 2.48 to 3.80 mm as the area above threshold today increases more than fourfold. Two pairs export only under early forcing. The large fraction of immobile beds is a consequence of the sampled ranges and the sharp threshold.

![Figure 6. Fixed ocean settings. A compares cumulative export in the same basin under the two onsets. The dashed line denotes equal export. B shows paired differences in RMS speed before and after matching the heat integral used by the ice generator. Horizontal bars are medians.](exchange.png){#fig-6 live="https://eu.mino.mobi/paper/#draw-1"}

### An effect introduced by the ice map

Why would delayed tides accelerate the present flow? The generator uses accumulated tidal heating twice. It changes the amplitude of ice relief and the weight of the tidal pattern in that relief. Thinning the roof where tidal power is large increases local conductive loss. This can cancel part of the imposed lateral heating contrast.

To isolate this dependence, we replaced only the delayed run's final $V_t$ in the map generator with the early value. We kept its own instantaneous heating, mean depth, shell thickness and rock history. Under fixed ocean settings the median late-minus-early speed difference changes from **+0.080 to −0.011 cm/s**. Only two pairs still have higher late speeds. This endpoint test leaves the history of sediment transport untouched.

We then set $V_t$ to zero in both map generators at every epoch and reran all 128 fixed-setting pairs. Instantaneous heating and the effect of rock heat flux on the roof remain. Only two delayed runs have higher present speeds. Yet **all 128 still export less sediment**, with a median decline of 60.3%. This direction holds in the 66 pairs that never reach the storage cap. The shorter interval of strong forcing can reduce export even when the present speed difference changes sign.

The speed reversal is thus evidence about a choice in the generator. An observed map of ice thickness or a coupled ice and ocean calculation would provide a much stronger test of the imposed correlation.

## Verification and limits

Halving the thermal step to 0.5 Myr in the original six examples changes final rock temperature by less than 0.018 K, ice by less than 0.0002 km, ocean by less than 0.006 km and core radius by less than 0.008 km. The maximum absolute fractional energy residual across the three main Monte Carlo branches stays below $3\times10^{-10}$. We repeated the interruption with half steps for all draws within 0.05 of heat balance, both melt cases and every 64th draw. Across these 227 histories the final liquid depth changes by at most 0.038 km. No frozen or wet classification changes.

The flow tests recover an exact constant-coefficient solution, check transport across the longitude seam and both poles, and enforce finite sediment supply. In the 512 fixed and varied circulation histories, the absolute area mean of net bed change is below $4\times10^{-9}$ m at the endpoint. Reducing the reference transport step from 25 to 5 Myr changes the final bed map by an area-weighted mean absolute 0.43 mm. The end of the first time bin with transport shifts by 25 Myr. We have not established convergence in spatial resolution.

The strongest numerical result is the heat balance test for freezing under this conductive law. Its apparent success depends on the same physics generating both the predictor and the histories. Heating partition, ice convection, salt, solidus, pressure and the uncertain rheology of rock all require independent constraints. The sediment calculations have additional uncertainties in cohesion, supply and the duration of high stresses. None of these experiments measures Europa's age, volcanic activity or erosion rates.

## Reproducibility and authorship

Use the [draw explorer](https://eu.mino.mobi/paper/#draw-1) to compare individual trajectories, the [thermal simulator](https://eu.mino.mobi/evolution/) to vary the interior, and the [ocean viewer](https://eu.mino.mobi/ocean/) to inspect maps. The [source bundle](https://eu.mino.mobi/paper/europa.zip) contains the equations as executable code, tests, complete draw tables, plots, manuscript and Typst input. The underlying models are eu-evolution-1 and eu-ocean-1. The interruption and material tests are optional extensions used for this draft.

The project originator proposed the experiment. OpenAI Codex implemented it and prepared the analysis, figures and prose under that direction. Scientific review and authorship remain open.

## References

::: {#refs}
:::
