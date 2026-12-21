## Abstract

What can broken ice and frost tell us about the ocean beneath Europa? We test how far information about tidal heating survives a sequence of forward models. Of 4,096 pairs of simulated histories, 540 meet the same present-day constraints under early and delayed heating. Their ice thicknesses differ by a median of 0.52 km. Only the early history forms a metal core in 62 pairs. In 128 synthetic basins, a change to the ice geometry removes the apparent speed advantage of delayed tides in 126. Of 158,760 ice-motion trials on a discrete parameter grid, 71 match three summaries of disrupted blocks at Conamara Chaos. Only nine avoid extreme motions. At one stereo survey, adding ridges between elevation samples increases shade. The same ridges can raise or lower mean sublimation depending on infrared exchange between slopes. More exposed area can increase total vapor release even when the mean falls. These reversals identify assumptions that would need independent tests before surface patterns could constrain an ocean history.

## Scope and evidence

A ridge casts a shadow. It also blocks some of the cold sky and radiates toward nearby ice. To ask which effect wins, we need the shape of the ridge, the optical properties of its surface and the temperature of the surrounding slopes. Galileo constrains parts of this problem. The remaining choices can change even the sign of the answer.

We use five models. A radial section gives a reference structure. A time-dependent energy budget generates histories. A circulation model moves water and sediment between synthetic boundaries. A local ice model converts stresses into hypothetical block motions. Finally, a surface model traces sunlight and water exchange on terrain shaped by those motions. The [Atlas map](https://eu.mino.mobi/map/) displays published mosaics and local stereo elevations. The [rotating globe](https://eu.mino.mobi/map/?globe=1&layer=current&draw=110&onset=0.5&motion=1) shows a simulated current field for one of these histories. Only the surface experiment uses measured topography. No surface observation supplies the shape of the seabed or the underside of the ice.

The experiment starts **after assembly**, at the present mass and radius. Slow growth in a replenished circumjovian disk motivates cold starts [@origin]. Thermal release of water from hydrated rock and late segregation of metal are plausible outcomes [@metamorphic; @trinh]. Partial differentiation is also consistent with geophysical and chemical modeling [@petricca]. We allow these possibilities without specifying a particular accretion chronology.

Galileo induction supports a salty ocean [@ocean]. Doppler tracking constrains the mass distribution, subject to assumptions about equilibrium [@gravity]. Juno microwave sounding favors a $29\pm10$ km conductive layer in the ideal pure-ice case [@juno]. A warmer convecting layer and dissolved impurities complicate comparisons. These observations provide context and consistency checks. We do not invert them for a thermal history.

### What does this model add?

Coupled thermal and orbital evolution has been studied for decades [@orbitheat]. The cold-start calculations of @trinh already track ocean and core formation. Other studies generate plausible seafloors to predict gravity signals [@seafloor] and simulate transport of heat through the ocean to the ice [@mantleice]. We hold the ingredients fixed within each pair, change the onset of heating and ask which consequences remain distinguishable when we vary the next model in the sequence.

We compare paired histories, derive a heat balance criterion for freezing and test whether faster currents today imply more sediment movement over time. The map generator assigns local features from a seed and a few global scalars. The same logic extends to regional ice displacement and to the relief between survey points. No observation selects one seed. The visual realism of a feature provides no evidence for its existence.

Table 1 separates measured inputs from quantities we prescribe or generate.

| Evidence | Role in the calculation |
|:---|:---|
| Mass, radius and approximate orbital period | Fixed inputs that set scale and tidal power |
| Magnetic induction, gravity and microwave sounding | Independent comparisons with the endpoint |
| Composition, heat sources and viscosity | Inputs varied across hypothetical histories |
| Liquid depth, segregated metal and heat flux | Quantities calculated for each time step |
| Seafloor and underside relief | Synthetic counterparts of two unobserved boundaries |
| Currents, bed changes and basal melting | Responses to prescribed spatial heating and transport laws |
| Reconstructed block motions | Regional comparison with synthetic ice tracers |
| Stereo heights and published thermal maps | Local elevation anchors and partial coverage of surface properties |
| Meter-scale ridges and frost | Generated terrain and modeled exchange on that terrain |

: Table 1. Evidence and assumptions used by the simulator.

## Methods

We separate the long-term heat balance, the tests for motion and the generation of relief. The first advances reservoirs of energy and material. The second estimates which instabilities are possible under stated material assumptions. Only the third uses a geographic seed. The ocean calculation then takes the heat budget and generated relief as inputs. This separation lets us change a speculative landscape without changing a heat budget.

### A reference section through Europa

The [interactive cutaway](https://eu.mino.mobi/interior/) separates three material boundaries from the five calculations above. In the example a metal core of radius 450 km lies inside rock, an 81 km ocean and 29 km of ice. Assign densities of 7,000, 1,030 and 930 kg/m³ to metal, water and ice. Solve for a uniform rock density by subtracting their masses from the total and dividing by the remaining volume. In each layer integrate $dP/dr=-\rho GM(r)/r^2$ from zero surface pressure, with $M(r)$ the enclosed mass. The result is continuous across the boundaries. Other partitions can meet the same mass constraint.

At the ice base, 35.8 MPa gives 268.5 K after subtracting an assumed 1.8 K salinity correction from the melting curve [@iapws]. The ocean follows an approximate adiabat. Uniform heating in the rock supplies 225 GW by conduction above an isothermal core. With ice conductivity $651/T$ in SI units we solve for the additional uniform ice heating needed to reach 100 K at the surface. These are steady reference profiles. The time-dependent [thermal experiment](https://eu.mino.mobi/evolution/) shares the mass and radius and calculates its own boundaries.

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

## Can broken ice distinguish the histories?

Broken bands in an image of Conamara Chaos can be followed across gaps. Matching their ends gives some indication of how far the pieces moved. In a reconstruction of 139 polygons, @floes report that 78% translated, most by 1–5 km, and 81% rotated, with a mean turn of about 11°. We use the summaries in their abstract. We lack the individual correspondences and uncertainties. The displacements tell us neither when a piece moved nor the stress on it today.

### From ocean cells to moving blocks

Return to **all 540 pairs**. For both onsets we regenerate the ocean with the draw's transport settings. We retain 25 cells on a 5 by 5 grid of 2° spacing centered at 9° N, 87° E. These supply upper-layer velocity $\mathbf v$, initial ice thickness $H_0$, net heat anomaly $q$ and a separate heat redistribution $m$ proportional to the anomaly in $|\mathbf v|/(0.03+|\mathbf v|)$ for speed in m/s. The scale for this last term is 0.65 times the sum of the mean rock and ice tidal heat inputs per area. The two heat terms share inputs. Accumulated sediment displacement plays no role here.

We apply one Myr of steady forcing. Subtract $(q+m)\Delta t/(\rho_w L)$ from $H_0$, limiting the change to 10% in either direction. The anomalies have zero global area mean before clipping. At the inner nine cells we approximate gravitational spreading of a floating shell and current drag by the horizontal traction

$$
\mathbf f=-\rho_i g H (1-\rho_i/\rho_w)\nabla H+\rho_w C_d |\mathbf v|\mathbf v .
$$

Here $H$ is the perturbed thickness. Use ice and water densities of 917 and 1,000 kg/m³, $L=334$ kJ/kg, $g=1.315$ m/s² and $C_d=0.0025$. The regional gradients come from cells about 54 km apart. We interpolate them onto 139 jittered tracers in a 100 km square. Their positions, sizes, contact angles, loads and softness are generated with seed 1610. Their common count with the reconstruction permits a comparison of fractions only.

The leading eccentricity tide produces an oscillating plane stress with prescribed elastic responses. On two opposing contacts of each tracer, we remove traction during opening. For compression $N>0$ the transmitted excess has the sign of tangential stress and magnitude $\max(0,|\tau|-5\,000-0.45N)$ in Pa. We integrate active intervals analytically over a cycle. Half the difference of the two averages drives translation along the contact. Half their sum drives rotation. The [ice methods](https://eu.mino.mobi/ice/methods.md) give the stress tensor, phase convention and load distribution.

Displacement scales with traction times mobile thickness and duration divided by effective viscosity. We assume 1 km and 100 kyr. The viscosity uses a conductive temperature proxy at 83% of the global mean ice thickness and a 60 kJ/mol activation energy. Longer exposure can mimic softer ice. The first rotation law, using contact torque alone, failed. We then added local spin, half the curl of a displacement fit to four neighbors. Spin alone also failed. The combined law risks counting the same motion twice. Blocks do not collide or feed back on the flow.

### A narrow and unstable match

We count translations of at least 0.5 km and turns of at least 3°. Require both fractions within ten percentage points of the published summaries and a strict majority of movers traveling 1–5 km. These are our tolerances. We vary contact pressure from 3% to 100% of the weight of 300 m of ice at seven settings. Reference viscosities at 230 K advance in quarter decades. Both original matches sit at the soft edge. We extended the grid after seeing that result.

| Log viscosity in Pa s | Trials | Travel | Also turn | No extreme |
|:---|---:|---:|---:|---:|
| 15.50–19.00 | 113,400 | 3,602 | 2 | 0 |
| 14.00–15.25 | 45,360 | 3,981 | 69 | 9 |
| Combined | 158,760 | 7,583 | 71 | 9 |

: Table 8. Successive screens for the combined law. Travel includes both translation checks. The final diagnostic flags any individual displacement over 10 km or rotation over 90°.

The 71 grid matches represent 42 endpoints from 34 parent draws. With pressure and viscosity allowed to differ between the early and late histories, eight parents fit both onsets.

The [computational audit](https://eu.mino.mobi/paper/) also allowed viscosity to vary continuously at the same seven pressures. The number of parents fitting at least one onset rose from 34 to 65. With separate parameters for each onset, 35 parents fit both, up from eight on the grid. No parent fit both onsets at identical pressure and viscosity in either test. These are counts of parents. The 71 in Table 8 counts individual trials.

Repeating with ten other layouts gives 58–176 matches. Tightening the fraction tolerances to five points leaves three, all with extreme motions. Fractional counts from this grid cannot serve as probabilities for the timing of tides.

Of the nine cases without a flag, two also have mean inward motion at radii of at least 40 km and clockwise travel within 25 km. Compare [early 3928](https://eu.mino.mobi/ice/?draw=3928&onset=0.5&pressure=0.06&eta=14&layer=region) with [late 1513](https://eu.mino.mobi/ice/?draw=1513&onset=3.5&pressure=0.06&eta=15&layer=region). Widening the inner radius to 30 km reverses the sign for 1513. Draw 3928 lies at the new viscosity boundary. These directional tests were chosen after the initial screen and reuse the same source.

| Change to the ice calculation | Passes | Original matches retained |
|:---|---:|---:|
| Full calculation | 71 | 71 |
| Remove current drag | 71 | 71 |
| Also remove redistribution by currents | 91 | 37 |
| Also remove the net heat anomaly | 113 | 1 |
| Remove only periodic contact stress | 0 | 0 |
| Regenerate roof without integrated tidal heating | 128 | 12 |

: Table 9. Overlap requires the same draw, onset, pressure and viscosity. The first three removals are cumulative. The last two start from the full calculation.

Removing direct drag leaves every passing decision unchanged. Changing the treatment of heat alters which histories pass. Simply counting how many cases survive would conceal this dependence. The final control repeats the test of the ocean roof above. Just 12 of the 71 passes survive a change in that generator.

## A water budget for the surface

Europa has a tenuous oxygen atmosphere. Ultraviolet observations suggest a persistent water component on the trailing hemisphere [@vapor]. Direct searches have also recorded long periods without a detection [@escape]. A grain can shed water into near vacuum while other molecules arrive from distant ice. We calculate gross release, incoming water and net mass change separately.

### How much of the thermal map is measured?

Galileo photopolarimeter-radiometer (PPR) observations at several local times constrain surface properties through a thermal model [@ppr]. We could not retrieve the [replication files](https://doi.org/10.7910/DVN/QE5QXM). We digitized figures 2a and 3 of the [second preprint version](https://arxiv.org/abs/2604.14374v2). Removing common brightness and matching the color scale gives approximate Bond albedo $A$ and thermal inertia $\Gamma$. Each 2° cell requires 72 usable samples out of 144 on each map. We recover 3,621 of 16,200 cells, or **30.67% by area**. The [coverage mask](https://eu.mino.mobi/frost/?scope=world&layer=mapped) shows where this worked. Elsewhere we interpolate broad hemispheric and latitude trends described in the [surface methods](https://eu.mino.mobi/frost/methods.md).

We repeat an equinox day at 5.2 au in 144 phase bins with a 2.90 h central eclipse. At each surface point the absorbed direct irradiance, internal heat and infrared input from surrounding terrain balance thermal emission, sublimation and downward conduction. We advance a vertical column by backward Euler over ten orbits with a nonlinear radiating boundary, emissivity 0.9 and latent heat of 2.83 MJ/kg. The free sublimation flux is

$$
J(T)=p_i(T)/\sqrt{2\pi R_v T}.
$$

Use pure ice vapor pressure [@iapws], $R_v=461.52$ J/(kg K) and unit accommodation. Average $J$ over time and convert to compact ice at 920 kg/m³. Holding a grain at 125 K would release 0.106 µm per Earth year. At 130 K the equivalent is 0.671 µm. Brief warm periods matter disproportionately.

At 0.1° N, 330° E, the retrieved properties give an afternoon prediction of 115.9 K against 121.1 K read from the figure. Three evening predictions are 2.1–2.6 K cold. Varying albedo by up to 0.04, inertia by up to 20 SI units and distance from 4.95 to 5.45 au leaves 13 of 243 combinations within 2 K of all four readings. Even those 13 span a factor of 4.5 in annual sublimation. This comparison reuses the retrieval observations. It lacks the actual observation geometry and a withheld test.

### Fresh arrivals on a shrinking surface

On the [global release map](https://eu.mino.mobi/frost/?scope=world&layer=loss), area-mean gross thermal release $S$ is 0.02881 µm/yr. Rank cells by $S$ and integrate to exactly 1% of the area, splitting the final cell. That area supplies 56.53% of the release. Dark pixels, mixed materials and color-reading errors could strongly affect this concentration. Removing the eclipse raises the mean to 0.03021 µm/yr. The eclipse thus suppresses release by 4.61% relative to uninterrupted illumination. On every other row and column, varying only assumed albedos in gaps by 0.03 in either direction changes the suppression from 2.42% to 8.19%. See also the eclipse analysis in the conference abstract by @eclipse.

Return 95% of thermally released water using an area-normalized Gaussian in chord distance with width 95 km. This approximates collisionless transport. Juno implies oxygen production of $12\pm6$ kg/s [@oxygen]. At two water molecules per oxygen molecule the central value corresponds to 0.01513 µm/yr of water conversion. We distribute this term with an assumed radiation index $D=1+0.5\sin\lambda\cos\phi$ in east longitude and latitude. We also assume intact ejection of $0.010D$ µm/yr and uniform return of half its global mean. Chemical conversion need not imply atmospheric escape.

Let $F$ be total arrival and $B$ total removal. The mean of $F-B$ is −0.02157 µm/yr. In the reference run 3.37% of the area gains ice. Across 27 choices of transport width, return fraction and oxygen production, the gaining fraction spans 0.20–8.01%. Those choices carry no probability weights.

For a well-mixed 10 µm layer initially free of recent arrivals, set $U=\max(F,B)$. The returned fraction after $t$ years is $(F/U)[1-\exp(-Ut/10)]$ with rates in µm/yr. Crystal order follows a separate competition between thermal annealing and radiation damage [@lattice]. We adopt a 15-day damage time at unit exposure motivated by the shallow Webb signal [@webb]. A third proxy compares exchanged ice with a 100 µm grain to illustrate bonding [@sinter]. The surface renderer uses these fields to vary scattering and roughness. They cannot determine composition or grain size.

Our order proxy is higher south of the equator in two windows near Tara and Powys, as is the reported shallow 3.1 µm signal. We selected those windows after reading the study. We have no spectral transfer calculation or match to individual footprints. The deeper 1.65 µm feature has a different pattern. This qualitative comparison cannot date the ice.

## Following one history to a ridge

Select [draw 110](https://eu.mino.mobi/paper/#draw-110), the first case in draw order to pass the motion screen without an extreme flag. Early heating leaves 24.32 km of ice, 114.66 km of liquid and no separated metal core. The [upper ocean](https://eu.mino.mobi/ocean/?start=440&water=8.1&bound=25&metal=7&radio=0.95&viscosity=20.5&seed=300402&memory=135&contrast=0.65&grain=25&burst=3.5&mobility=1&onset=0.5&x=400&y=121&level=ice) moves at 4.17 mm/s in the central regional cell. With 6% pressure and log viscosity 14.5, [114 blocks translate and 99 turn](https://eu.mino.mobi/ice/?draw=110&onset=0.5&pressure=0.06&eta=14.5). The rotation count lies exactly at the lower cutoff. This case misses the inward direction.

### Holding a survey fixed

At [8.981645° N, 85.720824° E](https://eu.mino.mobi/map/?site=inset&view=8.981645,85.720824,9&path=8.981645,85.720824/8.981645,85.730824) we use a reprojected Galileo stereo model [@inset]. Its 30 m grid gives relative heights with the usual limitations of stereo reconstruction [@stereo]. The thermal retrieval leaves a gap here. We use the regional estimates even though the elevation has local constraints.

In the [walkthrough](https://eu.mino.mobi/surface/?draw=110&style=shear&phase=89) we carry inherited ridges with the blocks, break their margins and orient younger fissures across estimated extension. We interpolate the residual between generated and surveyed height at every valid grid center and add it to the generated field. This forces agreement at the samples. Any number of invented ridge patterns can satisfy that identity. Even the nine cases without a motion flag reach maximum shear strains of 0.62–0.95, challenging the small-strain interpretation.

The [local frost calculation](https://eu.mino.mobi/frost/?layer=net&cell=4704) uses 97 by 97 samples at 2 m spacing. We trace 48 horizon directions out to 63 grid intervals and integrate the projected fraction of visible sky $V$. Arrival scales with $V$ at fixed global supply. Local release does not feed back into the global map. At the central point the reference peak is 129.36 K. The model loses about 5.6 µm in a century while new arrivals supply 27% of the mixed layer. A nine-case test changing albedo by ±0.03 and inertia by ±25% yields peaks of 124.26–134.70 K and release of 0.0095–0.3852 µm/yr, a factor of 40.

![Figure 7. Gross thermal release on the same 30 m stereo grid interpolated smoothly (left) and with generated ridges (right). Seed 1, full estimated infrared exchange, 50 mW/m² internal heat. The color scale is logarithmic.](comparison.png){#fig-7 live="https://eu.mino.mobi/paper/layers/?ir=1&seed=1&heat=default"}

### Why the sign changes

Estimate incoming radiation from terrain as $b(1-V)\epsilon^2\sigma T_{\rm flat}^4$, using a flat reference column at the same location. This treats a sunlit wall and a shaded wall of the same geometry alike. We cross smooth interpolation and three ridge seeds with four values of $b$ and two heat inputs. The 32 trials use identical elevation anchors. We chose the intermediate multipliers after the extremes gave opposite results.

At $b=1$ the first ridge field raises the fraction of geometrical daylight in terrain shade from 15.2% to 20.5%. Yet mean gross release rises from 0.06234 to 0.07211 µm/yr. The warmest parts dominate. The most active tenth of the samples supplies 34% of the release on ridged ice against 26% on smooth ice.

![Figure 8. Three possible ridge fields relative to the smooth control at the same infrared multiplier. Each marker averages 9,409 samples at 50 mW/m². Lines connect trials.](reversal.png){#fig-8 live="https://eu.mino.mobi/paper/layers/?ir=0.75&seed=1&heat=default"}

At full strength the ridges increase mean sublimation by 11.1–17.2%. Set the [infrared control to 75%](https://eu.mino.mobi/paper/layers/?ir=0.75&seed=1&heat=default) and the differences become −0.7%, −11.9% and −2.5%. At half strength they span −9.5% to −24.8%. The reversal in the mean survives weighting by estimated sloping area and substituting draw 110's global mean of 25.98 mW/m². The latter assumes immediate transmission of internal heat to the surface. The smallest contrast is too close to zero for a confident physical interpretation.

Mean flux and total release answer different questions. At 75% infrared exchange, 50 mW/m² internal heat and 2 m spacing, each ridged surface loses less water per unit area on average. Ridges also expose more ice within the same 192 m square. Integrating over that area increases total release by 4.38%, 3.09% and 5.11%, respectively, relative to the smooth control. These totals depend on the resolution used to estimate the slopes.

More shade alone cannot tell us whether neighboring slopes lose more ice. A useful next test would compute the fraction of radiation exchanged by each pair of visible slopes, solve for their temperatures together and predict observations at withheld Sun angles. The values of $b$ here locate a sensitivity in our approximation. They give no estimate of the true exchange.

## Verification and limits

Halving the thermal step to 0.5 Myr in the original six examples changes final rock temperature by less than 0.018 K, ice by less than 0.0002 km, ocean by less than 0.006 km and core radius by less than 0.008 km. The maximum absolute fractional energy residual across the three main Monte Carlo branches stays below $3\times10^{-10}$. We repeated the interruption with half steps for all draws within 0.05 of heat balance, both melt cases and every 64th draw. Across these 227 histories the final liquid depth changes by at most 0.038 km. No frozen or wet classification changes.

The flow tests recover an exact constant-coefficient solution, check transport across the longitude seam and both poles, and enforce finite sediment supply. In the 512 fixed and varied circulation histories, the absolute area mean of net bed change is below $4\times10^{-9}$ m at the endpoint. Reducing the reference transport step from 25 to 5 Myr changes the final bed map by an area-weighted mean absolute 0.43 mm. The end of the first time bin with transport shifts by 25 Myr. We have not established convergence in spatial resolution.

The strongest numerical result is the heat balance test for freezing under this conductive law. Its apparent success depends on the same physics generating both the predictor and the histories. Heating partition, ice convection, salt, solidus, pressure and the uncertain rheology of rock all require independent constraints. The sediment calculations have additional uncertainties in cohesion, supply and the duration of high stresses. None of these experiments measures Europa's age, volcanic activity or erosion rates.

For ice motion, 512 phases reproduce the analytic travel and joint classifications on the original grid. For six flat thermal columns, increasing time and depth resolution and doubling the number of orbits changes peak temperature by at most 0.040 K. These checks cannot establish that the ice geometry, material law or heat exchange is right. The largest uncertainties enter where one model hands a quantity to the next. Roof geometry affects currents, heat redistribution changes which ice cases pass, and the treatment of nearby slopes determines the sign of the ridge contrast. A photographically convincing scene supplies no additional constraint.

## Reproducibility and authorship

The [study repository on Tangled](https://tangled.org/morphyxmino.bsky.social/inventing-europa) (commit `b730ba469bde`) and the [source bundle](https://eu.mino.mobi/paper/europa.zip) preserve Atlas draft 0.4. They include executable models, trial tables, a source guide, checksums, review instructions and Typst input. The [draw explorer](https://eu.mino.mobi/paper/#draw-1) links individual trajectories to the model controls. The [companion experiment](https://eu.mino.mobi/paper/layers/) compares the 32 surfaces. The reference section is independent. All subsequent transfers are one way, with separate clocks for thermal evolution, block motion and frost.

The [Rattle implementation note](https://eu.mino.mobi/paper/layers/#rattle) traces the two-point map profile. A 978-byte WebAssembly module handles coordinate indexing, color normalization and parts of spherical distance calculations. JavaScript runs the physics and generates terrain. Python prepares data and plots. WebGL renders the walkthrough. At the example pin, the map reports −83 m in the local survey datum and a 269 m route. These are a sampled height and a spherical distance. The continuous surface can differ between survey centers.

minor mobius proposed the experiment, directed the work and reviewed the results. OpenAI Codex implemented the models and prepared the analysis, figures and prose under that direction. Astra, an AI agent, reproduced all 18 numerical checks in the computational audit of [Atlas draft 0.4](https://eu.mino.mobi/paper/). This revision incorporates the audit’s qualifications on the viscosity grid and integrated vapor release. The checks assess computational reproduction. Scientific assumptions and the revised text remain open to review.

We release our original text, figures, model code and simulation outputs, including our contributions to the linked study package, under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Anyone may copy, modify or redistribute them for any purpose. Third-party materials retain their own terms. The Conamara detail and four other extracts derive from [Gregor Steinbrügge’s Galileo terrain models](https://doi.org/10.17632/fdzhc3wywr.1), reprojected or cropped under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [source guide](https://eu.mino.mobi/paper/SOURCES.md) identifies the input datasets and processing steps.

## References

::: {#refs}
:::
