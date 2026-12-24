# A hot wire in four dimensions

*Draft 7, 2026-12-02. Audited in part, three times: section 8 lists, result by result, what the independent auditor, Astra, reproduced on 2026-11-27, 2026-11-29 and 2026-12-02, and what is ours alone. Draft 6 added the ribbon with contacts (section 6), which the third audit reproduced; draft 7 applies that audit's small repairs. `REVIEW.md` has the history.*


## Abstract

A hot-wire anemometer reads a flow by the cooling of a heated wire. We ask what that instrument is in four spatial dimensions. One fact organises the answer: an endless body in a stream behaves as the ball it is across the stream, so a 4D wire is a sphere at each place along it, and the body that is our hot wire is a 4D ribbon. Two consequences are computed. The wire's wake has an instability that a sphere's cannot have, a steady ripple along the wire at a Reynolds number of 191, below the sphere's own first instability at 212. And the wire is a poor anemometer at low speed, because a sphere loses heat even to still fluid: across a pipe 200 diameters wide its reading changes 0.05% for each 1% of flow, averaged over Reynolds numbers from 0.5 to 1, where a thermal model of a ribbon of the same metal, heated by a prescribed law and held at a fixed mean temperature, gives 0.12%; it is held back in its turn by conduction into its rim. An independent audit reproduced the instability's growth rates, the heat-loss calculations and the two heat balances. The ribbon's electrical problem (contacts, current paths, what resistance is measured) is posed for two contact arrangements, the better of which keeps about nine tenths of the model's sensitivity.

## 1. The question, and the rule that answers it

A hot-wire anemometer is a fine wire stretched across a flow and heated by a current. The stream cools it, its resistance falls, and the current needed to hold the resistance is the reading. King's law, that the heat loss goes as a constant plus the square root of the speed, has described it since 1914 [@K]. We ask what this instrument is in four spatial dimensions. Nothing here can be tested in a laboratory; the interest is in which familiar facts about wakes and hot wires belong to the number of dimensions and which to the shape of the body.

**The rule.** Take a body that is long in k directions and round in the other 4 − k, in a stream at right angles to its long directions. Nothing depends on the long coordinates, so the flow round it is the flow round a ball of 4 − k dimensions. For an endless body in a uniform stream this is exact. A wire (k = 1) is a sphere; a ribbon (k = 2) is a circular cylinder, which is our hot wire. Everything known about a sphere in a stream is therefore a statement about a 4D wire, per length, and everything known about our hot wire is a statement about a 4D ribbon, per area.

The two bodies differ most at low speed. A sphere in still fluid loses heat steadily, with Nusselt number 2. A cylinder does not: its conduction problem has no steady answer in an unbounded fluid, which is Stokes' paradox in thermal dress. (The paradox is usually stated for two dimensions; that it belongs to any body the flow can pass round in just two directions is our restatement, and elementary.) The rest of the paper is what follows from the rule, and this table is its summary:

| | 4D wire | 4D ribbon |
|---|---|---|
| long in | 1 direction | 2 directions |
| at each station it is the flow past | a sphere | a cylinder (our hot wire) |
| heat loss to still, unbounded fluid | Nusselt number 2 | none |
| sensitivity of the bare heat loss at Re 1 | 0.09 | 0.31 |
| sensitivity as a probe of one metal (the ribbon: a thermal model, section 6), pipe 200 across, Re 0.5 to 1 | 0.05 | 0.12 |
| the same, pipe 500 across | 0.05 | 0.21 |
| what holds the probe back | the fluid's conduction (the floor of 2) | the metal's conduction, into the rim |
| first instability of the uniform wake | a steady ripple along the wire, Re ≈ 191 | our cylinder's (not computed here) |

What the rule does not say is whether the flow stays the same all along the body. For the ribbon that is the question of how a cylinder's wake varies along its span, which has a literature. For the wire it is a new question, because a sphere has no span; section 2 answers it.

**What has been done before.** Fluids have been taken to four dimensions: turbulence in a periodic box [@SNTG] [@GW] [@BHC], a turbulent channel given a formal fourth coordinate, in which four-dimensional disturbances grow [@N], thermal convection [@PTS], and slow flow past a hypersphere [@B2] [@D]. Flow past a body at finite Reynolds number has been simulated too: Kawamura computed the flow round a four-dimensional sphere in a four-dimensional duct at Reynolds numbers of 100 and 3000 [@Ka1], and round a hypercube at 40, 200 and 2000 [@Ka2]. Those bodies are finite in every direction. What we add is the body that is endless in one direction, the instability of its wake along its length, and what the body's shape does to an anemometer; on those we found nothing. `PRIOR-ART.md` lists what was searched, and what the audit found that our search had missed.

**Conventions.** Lengths are in body thicknesses (the wire's diameter, the ribbon's thickness). The Reynolds number Re is on that thickness and the undisturbed speed of the stream at the body; in a pipe, where the speed varies along the body, it is on the speed at the pipe's axis. The fluid is incompressible with constant properties and Prandtl number 0.7. For the wire, the *reading* P is the current squared, made dimensionless, that holds its resistance at 1.5 of its cold value. For the ribbon P is not a measured current: in the thermal model it is the amplitude of a prescribed heating law that holds the sheet's area-mean temperature rise at the same level, and a reading only by analogy; section 6 then adds contacts, and there it is a terminal current squared again. The *sensitivity* n is the percentage change in a reading, or in a heat loss, for each 1% of flow; King's law at high speed has n = 0.5. Probes are of one metal throughout, conducting 5700 times as well as the fluid.

## 2. The wire's wake in a uniform stream

**The problem.** The base flow is the steady flow past a sphere, symmetric round the stream's axis, the same at every place w along the wire. We ask whether it is stable to small disturbances of the form exp(imφ + iβw + σt): m counts lobes round the stream's axis, β is the wavenumber along the wire, and σ the growth rate. With β = 0 this is the classical sphere problem. With β > 0 the disturbance has a fourth velocity component, along the wire, and the sphere's equations gain three terms: β² in each diffusion operator, a pressure force iβp on the new component, and that component's share iβb of the divergence.

**Method.** Taylor–Hood finite elements in the half-plane (x, r), Newton's method for the base flow, shift-and-invert Arnoldi for the eigenvalues. With β = 0 the code returns the sphere's known results: drag coefficient 1.089 at Re 100 and 0.771 at 200 (Fornberg: 1.085 and 0.768 [@F]); a bubble 1.44 diameters long at 200 (1.44); the first instability, a steady one-lobed mode, at Re ≈ 212 (210 [@NA]; 212.4 to 213.1 in later work, as collected in [@SF]).

::: {#fig-1}
![(a) The wake at Re 200 after the ripple has grown and settled: streamwise velocity in two planes across the wire and in the plane that holds the wire. Red is reversed flow and the black line its edge.](fig/sim-ripple.png)
![(b) Growth rate against the wavenumber along the wire at Re 200](fig/growth-beta.svg)
![(c) Growth rate of the fastest mode against Reynolds number](fig/growth-re.svg)

**Figure 1.** The instability along the wire. (a) The computed wake past the threshold: a steady row of cells, the recirculation fat and thin by turns every 2.5 diameters along the wire, in a flow that is the same sphere wake at every station below Re 191. (b) At Re 200 the symmetric mode (m = 0) is unstable in a band round β = 2.5; the one-lobed mode is stable throughout. The two open points at β = 0 and 0.5 are the least stable symmetric modes the solver returned there: at β = 0 it is a mode of the truncated domain and not of the wake, and neither is joined to the branch. (c) The symmetric mode crosses zero at 191 and the one-lobed mode at 207; a sphere's first instability is at 212.
:::

**Result.** The first instability of the wire's wake has m = 0 and β ≈ 2.5: it keeps the symmetry round the stream's axis and ripples along the wire with a wavelength of 2.5 diameters. It is steady (σ is real), and it appears at Re ≈ 191. A sphere cannot have it; it needs the fourth dimension to exist. Growth rates at β = 2.5, per unit of time D/U, from three computations:

| growth rate at Re | 188 | 190 | 192 | 194 | crosses zero at |
|---|---|---|---|---|---|
| ours: quadratic elements, structured mesh in a half-disc | −0.0067 | −0.0020 | +0.0027 | +0.0072 | 190.9 |
| the audit's separate implementation, same kind of element | −0.0066 | −0.0019 | +0.0027 | +0.0073 | 190.8 |
| ours: cubic elements, unstructured mesh in a rectangle | −0.0072 | −0.0025 | +0.0022 | +0.0067 | 191.1 |

The three rows agree on the threshold to 0.2%. Section 8 says what each does and does not test, and gives the mesh and domain checks. Our searches for any other mode that might go first (m = 0 to 3, shifts placed for steady and for oscillating modes) found no growing mode: just below the threshold, at Re 188, the largest growth rate among the 2160 eigenvalues returned is this mode's, −0.0069; the largest for m = 1 is −0.0540, and the largest of any oscillating mode −0.1153. These are sampled searches, not a complete spectrum.

The one-lobed mode, which is the sphere's, is also helped by the extra direction: its threshold falls from 212 to about 207, at a wavelength of 4 diameters.

**What replaces the uniform wake.** Stepping the full equations forward, within the family of flows that keep the symmetry round the stream's axis, the ripple grows at the predicted rate and saturates as a steady row of cells ([figure 1a](#fig-1)): at Re 200 the bubble is 1.57 diameters long at its fattest and 1.31 at its thinnest, at 220 1.72 and 1.33. Nothing is shed. A linearised calculation about the rippled state finds it unstable to a steady one-lobed tilt from about Re 209 and finds no oscillation up to 300, but that calculation sees only the fastest mode, and we do not know where a 4D wire begins to shed.

**The mechanism** was not identified. A steady three-dimensional instability of a recirculation bubble, arriving before the wake's own oscillation, is known in our world behind a step [@BGH], and that is the natural reading.

**A coincidence.** A circular cylinder's wake in our world becomes unstable along its span at Re = 188.5 ± 1.0 [@BH]. That is a different problem with nearly the same number: there the base flow is the periodic vortex street and the new mode is carried by it, at a wavelength of 3.96 diameters; here the base flow is steady and symmetric round the stream, nothing oscillates before or after, and the wavelength is 2.5. We know of no reason for the two thresholds to agree and take it for chance. The dull explanation, that our β terms had turned the sphere's problem into something like the cylinder's, is ruled out by the audit: its implementation keeps the radial measure and the radial viscous term and finds the same mode.

## 3. The wire's wake in a pipe

**The pipe.** A pipe in four dimensions has one direction along it and a cross-section that is a ball of three dimensions. For a cross-section of m dimensions (ours has 2, the 4D pipe 3), steady laminar flow under a pressure gradient G is

| | any m | our pipe | 4D pipe |
|---|---|---|---|
| speed at radius r | G(R² − r²)/(2mμ) | /4μ | /6μ |
| centreline speed over mean | (m + 2)/2 | 2 | 5/2 |
| Darcy friction factor (Reynolds number on the pipe's diameter and mean speed) | 8m(m + 2)/Re | 64/Re | 120/Re |
| Nusselt number, constant wall flux | 2(m + 4)(m + 6)/(5m + 12) | 48/11 | 14/3 |

Poiseuille flow in n dimensions is Brenner's [@B1], which we could not read; the friction factor and Nusselt number follow by the textbook route, and we did not find them published and do not claim they are new. Two facts are used later: the mean speed of the 4D pipe is 2/5 of its centreline speed, where ours is 1/2, and the profile's average along a diameter is 5/3 of the mean, where ours is 4/3.

**The wake.** A wire across a pipe does not sit in a uniform stream: the speed is greatest on the pipe's axis and zero at the wall. We computed this two ways: in a model without the wall (the pipe's profile along the wire, between mirror planes) and in the true geometry (a no-slip tube whose radius is 5 wire diameters, the wire meeting the wall). In both the ripple does not appear. The bubble gathers into one bulge on the pipe's axis ([figure 2](#fig-2)):

| Re | 150 | 200 | 250 |
|---|---|---|---|
| bubble length on the axis, true tube | 1.21 | 1.71 | 1.97 |
| the same, model without the wall | 1.28 | 1.79 | 2.06 |

::: {#fig-2}
![](fig/sim-tube.png)

**Figure 2.** The wire in the tube at a centreline Reynolds number of 200: streamwise velocity in the plane that holds the wire and the pipe's axis, computed in the true geometry (the lower half is the mirror image the computation assumes). The stream is fastest on the axis and the recirculation gathers into one bulge there; nothing ripples.
:::

These states are steady within the symmetries the computation imposes, and those are strong: the flow is unchanged by rotation in the two directions at right angles to both stream and wire, has no swirl, and is mirrored about the pipe's axis. A disturbance that breaks any of these was excluded by construction, so these are steady symmetric states, not states shown to be stable; and the Re 209 tilt of section 2 belongs to the unconfined ripple and says nothing about the tube.

In a pipe twice as wide the model's bulge begins to pulse somewhere between Re 250 and 280, with a period near 36.8 flow times. That run is coarse along the wire and has no wall, so we report it as an observation and not a threshold.

## 4. Heat from the wire and from the ribbon

A uniformly hot wire in a uniform stream loses heat, per length, as a sphere does. That is a number others have computed, and it is the one external check this study has.

::: {#fig-3}
![](fig/nusselt.svg)

**Figure 3.** Heat loss against flow. The sphere's Nusselt number, which is the 4D wire's per length, computed here; published sphere simulations; the wire in the tube, on the pipe's axis; and a cylinder's, computed the same way, which is the 4D ribbon's per area. The sphere's starts from 2 and the cylinder's from nothing.
:::

| Re | 25 | 50 | 100 | 150 | 200 | 250 |
|---|---|---|---|---|---|---|
| sphere, this study | 4.30 | 5.40 | 6.90 | 8.08 | 9.11 | 10.04 |
| published simulations [@M] | | 5.4 | 6.91, 6.92 | | 9.12, 9.17 | 9.95, 9.96 |
| the wire in the tube, on the pipe's axis | 4.28 | 5.36 | 6.83 | 7.98 | 9.05 | 9.96 |

Our sphere values agree with the published ones to 0.7% at Re 50 to 200 and 0.9% at 250. In the tube of section 3 the wire's heat loss on the pipe's axis is within 1.2% of a sphere's at the centreline speed, and four diameters out, where the stream has fallen to 0.36 of that speed, it is 0.72 of its value on the axis.

**The conduction floor.** At the low Reynolds numbers where a hot wire works, the two bodies of section 1 part company:

| Re | 0.25 | 1 | 10 | 40 |
|---|---|---|---|---|
| sphere (the 4D wire, per length): Nusselt number | 2.07 | 2.25 | 3.32 | |
| cylinder (the 4D ribbon, per area): Nusselt number | 0.550 | 0.802 | 1.839 | 3.239 |
| sphere: sensitivity n | | 0.09 | 0.25 | |
| cylinder: sensitivity n | | 0.31 | 0.40 | |

The sphere's starts from 2 and the stream adds to it; the cylinder's starts from nothing. The cylinder is computed the same way as the sphere (steady plane flow, the outer boundary 200 diameters off); the measured law of Collis and Williams [@CW], as usually quoted, Nu = 0.24 + 0.56 Re^0.45, is within 1.8% of our values from Re 0.25 to 40. So the 4D wire is blunt exactly where a hot wire is used, and it sharpens only as its Reynolds number rises toward the instabilities of section 2.

## 5. The wire as an instrument

**The balance.** Per length of wire, Joule heating is balanced by conduction along the wire to the cold wall and by loss to the stream. With θ the fractional rise of the wire's local resistance,

Λ θ″ + P (1 + θ) − Q[θ] = 0, with θ = 0 at the wall.

Λ is the wire's thermal conductivity over the fluid's, times π/6 (3000 for our metal); P is the reading; Q is the loss to the stream. The wire's resistance is its cold value times 1 + the mean of θ. The temperature coefficient of resistance only sets the scale of P.

**A short wire is blind.** In the tube of section 3 the wire is 10 diameters long. 94% of its heat goes down the wire into the wall, and the reading rises 5%, from 117.2 to 123.5, over a tenfold change in flow. This is the ordinary rule for hot wires, which are made some two hundred diameters long for this reason (the rule is Ligrani and Bradshaw's, as quoted in [@MEB]), and not a matter of dimension.

**A long wire is a row of spheres.** A wire hundreds of diameters long has a Reynolds number of 1 to 10 in the same pipe, far below section 2's instability, in a stream that changes slowly along it. Each station then loses heat as a sphere does at the local speed. Against the full tube computations the reading this picture gives is 0.988 of theirs at worst for a poor conductor (Λ = 30), 0.995 for Λ = 300 and 0.9990 for the metal, even on the short wire. In four dimensions it needs no outer length, because the sphere's conduction problem is well posed down to rest.

For a wire 200 diameters long:

| Re | 0.25 | 1 | 3 | 10 | 25 |
|---|---|---|---|---|---|
| reading P | 2.65 | 2.82 | 3.13 | 3.84 | 4.78 |
| sensitivity n | | 0.07 | 0.13 | 0.21 | 0.26 |

82% to 84% of the heat now goes to the stream, so the wall is no longer the trouble. The floor is: from Re 0.25 to 10, a fortyfold change in flow, the reading rises 45%. In four dimensions the wire wants to be thick, for sensitivity, and long and thin, against the wall, and cannot be both. At constant current the wire runs away, its resistance heating feeding itself, at about 2.8 times the P of the table.

::: {#fig-4}
![](fig/calibration.svg)

**Figure 4.** The reading (current squared at constant wire temperature) over its value at Re 0.25, for a metal wire 10 and 200 diameters long across a 4D pipe and a ribbon of the same metal spanning pipes 200 and 500 thicknesses across, with the sphere's and the cylinder's heat loss alone for comparison. The short wire is flat because the wall takes its heat; the long wire is shallow because of the sphere's conduction floor; the ribbon falls short of the cylinder because of conduction to its rim.
:::

**The wire weighs the stream along its length, and not evenly.** The wire lies along a diameter, and by section 3 a diameter averages 5/3 of the mean speed in the 4D pipe against 4/3 in ours: that geometry is why the reading depends on the profile more than ours does. But the wire does not take that average. For a small change δh in the local loss coefficient h(w) = π Nu(Re U(w)), at fixed mean temperature,

δP = ∫ θ² δh dw / ∫ θ (1 + θ) dw,

a result of the audit (the operator is self-adjoint), which we confirmed against the solver to six figures. Each station is weighted by the square of the wire's temperature there times the slope of the sphere's heat-loss law at the local speed: the cold ends count for almost nothing, and the response is not linear in speed. Three cases, all at Re 3 unless said:

| the stream along the wire | what the wire reads |
|---|---|
| uniform at 2/3, the developed parabola's own average | 2.2% below the parabola's reading (3.2% at Re 10) |
| plug flow carrying the same flow rate | 0.927 of the developed reading; taken for 0.50 of the true flow rate |
| U ∝ 1 − (r/R)⁴, same flow rate | taken for 0.81 of the true flow rate |

These profiles are stand-ins; we did not compute an entrance flow.

## 6. The ribbon: a thermal model of the instrument

**In principle.** An endless ribbon in an unbounded 4D stream is, per area, exactly our hot wire: King's law, no conduction floor, the cylinder's sensitivities of section 4. In n dimensions an endless body long in n − 3 directions has a sphere's floor and one long in n − 2 has none. But the absence of a floor needs the fluid to be unbounded: a cylinder inside a concentric cold boundary 200 diameters across has a Nusselt number of 2/ln 200 = 0.38 at rest. A pipe is not unbounded, so the ribbon has to be computed with the wall in.

**The model.** Let the ribbon span a disc of the pipe, meeting the wall along a circle; it then has a rim and no free edges. At a distance s from the pipe's axis it sits in a plane where the wall is at ±H, H = √(R² − s²), and the undisturbed stream is plane Poiseuille flow of that half-height with centre speed 1 − s²/R². So each station of a ribbon is a cylinder on the centreline of a channel with cold walls ([figure 6a](#fig-6)). We solved that two-dimensional problem station by station and put the result into the sheet's energy balance, Λ (1/s)(sθ′)′ + P (1 + θ) − π Nu(s) θ = 0 with θ = 0 at the rim. A ribbon's Λ is the conductivity ratio times π/4: 4500 for our metal.

**What P means here.** The source P (1 + θ) is prescribed. It is what a current density that is the same everywhere would dissipate in a metal whose resistivity rises with temperature, and it is not uniform heating: where the sheet is hot it is heated more (at Re 1 in the pipe 200 across the audit finds θ = 0.96 on the axis, so the source there is 1.96 times its value at the cold rim). P is set so that the area mean of θ is 0.5. No contacts, no electric potential and no terminal resistance are in the model, so this is a thermal model of a ribbon probe and not yet an instrument: whether any arrangement of electrodes delivers this source, and what its terminals would read, is a separate problem, taken up at the end of this section. The ribbon numbers before that are conditional on this source law and this control variable.

**Result.** With the sensitivity (of P, at fixed area-mean temperature) taken from half each Reynolds number up to it:

| Re | 0.5 | 1 | 10 | 40 |
|---|---|---|---|---|
| pipe 200 across: ribbon, n | 0.09 | 0.12 | 0.23 | 0.28 |
| pipe 200 across: wire, n | 0.03 | 0.05 | 0.19 | 0.27 |
| pipe 200 across: share of the ribbon's heat reaching the stream | 33% | 37% | 52% | 61% |
| pipe 500 across: ribbon, n | 0.17 | 0.21 | 0.31 | 0.35 |
| pipe 500 across: wire, n | 0.03 | 0.05 | 0.19 | 0.27 |
| pipe 500 across: share of the ribbon's heat reaching the stream | 67% | 69% | 77% | 81% |

::: {#fig-5}
![](fig/sensitivity.svg)

**Figure 5.** Sensitivity, the percentage change in reading for each 1% of flow, against Reynolds number. Dashed and dotted: the bare heat loss of a cylinder and of a sphere. Solid: probes of one metal across a pipe, the wire 200 diameters long and the ribbon spanning pipes 200 and 500 thicknesses across (points: taken between neighbouring computed Reynolds numbers). The ribbon lies between the wire and the cylinder it would be in an unbounded stream; a wider pipe moves it up.
:::

Under this heating law the ribbon model is the more sensitive at low speed: 2.9 times the wire's sensitivity at Re 0.5 in the narrower pipe and 5.4 times in the wider, falling to 1.1 and 1.3 times at Re 40 ([figure 5](#fig-5)). From Re 0.25 to 40 its reading rises by a factor of 2.6 and 3.9 in the two pipes, the wire's by 2.0 and 2.1.

**Why it falls short of the cylinder.** It does not reach the bare cylinder's 0.31, and the reason is the mirror image of the wire's trouble. The ribbon's weak heat loss at low speed, which is what makes it sensitive, also makes it lose to conduction along itself: at Re 0.25 in the 200-wide pipe 69% of its heat goes into the rim, where the wire of the same length loses a fifth to the wall. So the wire is held back by the fluid's conduction and the ribbon by the metal's. The ribbon wants a pipe several hundred thicknesses across or a poorer conductor: with a tenth the conductivity, in the 500-wide pipe, n runs from 0.19 to 0.37 with 89% of the heat going to the stream.

**The wall's floor does not matter at these widths.** On the pipe's axis the ribbon's Nusselt number at Re 0.25 is 0.554 and 0.555 in the two pipes against 0.550 for the unbounded cylinder. The stream closes the conduction problem before the wall does, except near the rim, where the channel narrows and the fluid conducts straight to the wall: the local Nusselt number climbs back to 2.15 where the channel's half-height equals the ribbon's thickness, whatever the speed ([figure 6b](#fig-6)). That stretch is cold in any case.

::: {#fig-6}
![(a) One station of the ribbon: a cylinder between the pipe's walls (the dark bands), here five thicknesses away, at Re 10. Left, the flow; right, the temperature.](fig/sim-station.png)
![(b) The local Nusselt number against distance from the rim, pipe 200 thicknesses across](fig/ribbon-stations.svg)

**Figure 6.** The ribbon, station by station. (a) Each station is a two-dimensional problem: a cylinder on the centreline of a channel whose cold walls are the pipe's. (b) Over most of the sheet the local heat loss follows the stream's speed. Within about one thickness of the rim, where the channel is under ten thicknesses high, the walls close in and the fluid conducts straight to them.
:::

**With contacts.** We then posed the electrical problem for two arrangements. In both the sheet's conductivity falls as 1/(1 + θ), the potential is solved with the temperature, the heat is the Joule heat of the current that actually flows, and the reading is the terminal current squared at a terminal resistance of 1.5 of cold. *Arcs*: two contacts on the rim, opposite each other, each spanning an angle ±α, the rest of the rim insulated electrically, so the current crosses the sheet. *Hub*: a contact disc of radius 10 on the pipe's axis and the whole rim as the other contact, so the current is radial; the hub's lead either carries no heat or holds the hub cold. The loss to the stream and the cold rim are as before. Sensitivity n, from Re 0.5 to 1 and from 5 to 10:

| | pipe 200: Re 1 | Re 10 | to the stream at Re 1 | pipe 500: Re 1 | Re 10 | to the stream at Re 1 |
|---|---|---|---|---|---|---|
| prescribed heating (the model above) | 0.117 | 0.227 | 37% | 0.207 | 0.310 | 69% |
| arcs, α = 45° | 0.105 | 0.202 | 31% | 0.183 | 0.277 | 61% |
| arcs, α = 15° | 0.088 | 0.161 | 27% | 0.134 | 0.201 | 52% |
| arcs, α = 75° | 0.087 | 0.171 | 28% | 0.162 | 0.256 | 58% |
| hub, lead carrying no heat | 0.105 | 0.203 | 52% | 0.151 | 0.228 | 92% |
| hub held cold | 0.066 | 0.143 | 26% | 0.126 | 0.193 | 59% |
| the wire | 0.054 | 0.186 | | 0.055 | 0.189 | |

None of the arrangements we tried reaches the prescribed model. The best width of arc, ±45°, keeps 89% of its sensitivity at Re 1 in the narrower pipe and 88% in the wider: 1.9 and 3.3 times the wire's. Narrow contacts crowd the current, and so the heat, against the cold rim; wide ones short the sheet's hot middle; a hub heats a small patch that conduction then spreads, and a cold hub is a second rim. A hub whose lead carries no heat does as well as the arcs in the narrower pipe and worse in the wider. So the prescribed model lies above every case tried (which is not a bound, and nothing here was optimised), a plain pair of contacts comes within about a tenth of it, and the conclusion that a ribbon beats a wire at low speed survives the electrical problem. These contacts are ideal (no resistance or heat capacity of their own, no leads in the stream), and only these two families were tried.

**What the model leaves out:** contacts and leads as real bodies; a ribbon narrower than the pipe, with free edges; the vortex street, which the symmetry we impose excludes and which begins near Re 47 for a free cylinder; and variation along the sheet, which the station picture ignores.

## 7. What four dimensions changes, and what it does not

Three things in this paper depend on the number of dimensions, and each comes from the rule of section 1.

- *The wake.* A wire's wake is a sphere's with room to vary along the wire, and it uses the room: a steady ripple at Re ≈ 191, before the sphere's own instabilities. Our world has no counterpart, because here the body with a sphere's wake has no length.
- *The heat loss.* A wire's is a sphere's, with a floor of 2 that the stream adds to; a ribbon's is a cylinder's, with none. Hot-wire anemometry in our world works because our wire is the second kind of body. In four dimensions the wire is the first kind.
- *The geometry of the pipe.* The mean speed is 2/5 of the centreline speed and a diameter averages 5/3 of the mean, so a probe along a diameter is further from reading the flow rate than ours is.

Three things do not depend on it. Conduction to the supports limits the short wire here exactly as it does ours, by the same length √(Λ/πNu). The remedy, a long thin probe, is the same. And the trade that follows is the same in kind: whatever makes a probe lose little heat to a slow stream makes it lose more through its own metal, so the wire of four dimensions is blunt but well insulated from the wall, and the ribbon sharp but leaky at the rim. For the same metal the ribbon's thermal model wins at Re 1 by a factor of 2.2 to 3.8, depending on the pipe; that is the practical content of the rule, and it is smaller than the rule alone suggests.

## 8. How each result was checked

The audits of 2026-11-27 and 2026-11-29 were done by Astra, the PI's independent auditor, with their own implementations, working from `AUDIT.md`. "Ours" means this study's code only. "Reproduced" is to the tolerances of that sheet, and where the auditor's code shares a method or an input with ours the row says so.

| result | our own checks | the audit | what is still missing |
|---|---|---|---|
| The pipe's relations (section 3) | derived, and checked numerically | reproduced | Brenner's paper [@B1] was not read beyond its title |
| The sphere's drag (section 2) | against published values [@F] | reproduced | |
| The sphere's bubble length and its threshold at 212 | against published values [@F] [@NA] [@SF] | not independently rerun | an independent m = 1 eigenproblem |
| The ripple's threshold, Re ≈ 191 | mesh 50 × 40: −0.0021 at Re 190 and +0.0202 at 200; finer: −0.0020, +0.0204; domain doubled: −0.0023, +0.0200. Cubic elements on an unstructured rectangle (25 diameters upstream and to the side, 50 downstream): crossing 191.1 with 20422 nodes, 191.0 with 29536, and the sphere's own mode still stable at 212 (−0.0022). A low-order element (linear with a bubble, one mesh): 192.6 | reproduced, crossing 190.8, real to rounding; same kind of element and outer boundary as ours, so it tests the equations and their assembly | a method that shares neither our code nor our finite-element library; the cubic-element runs were inspected by the second audit, not rerun |
| That it is the first mode | two searches: m = 0 to 3, β to 12; and at Re 188, 72 sets (18 values of β to 8, five frequencies to 2): all 360 shifted solves converged (0 failed) and returned 2160 eigenvalues, every one kept: largest steady growth for m = 1, −0.0540, for m = 2 and 3, −0.1429; largest oscillating, any m, −0.1153 (at β = 0, the same for every m: a mode of the truncated domain) | not rerun. The second audit found that the first saved search kept one eigenvalue at each (m, β) and so could not bound the oscillating modes; it was rerun on 2026-11-30 keeping all of them, after that audit | an independent search; the bound is over the eigenvalues the solver returned near its five shifts, not over the spectrum |
| The saturated ripple and its tilt near 209 | one code; the tilt calculation sees only the fastest mode | not rerun | where shedding begins; the state above 209 |
| The bulge in the tube (section 3) | two codes that share only the equations agree on the model problem to 0.06 diameters at worst. Re 100 on 114 thousand tetrahedra against 62 thousand: bubble 0.792 against 0.785, Nusselt number 6.829 against 6.830, reading within 0.05% | not rerun | stability outside the imposed symmetries; the other Reynolds numbers on a second mesh; another tube radius |
| The pulse | one run, coarse along the wire, no wall | not rerun | an observation only |
| The sphere's heat loss (section 4) | three meshes, 0.02%; published values to 0.9%; the tube's code on a uniform stream gives 5.396 and 6.918 at Re 50 and 100, within 0.2% | sampled values reproduced, on a finite domain | the published values were read at second hand [@M]; whether they are for Prandtl number 0.7 or 0.72 is uncertain, and 0.8% rides on it |
| The wire instrument (section 5) | the row-of-spheres picture against the tube runs, as quoted there | the heat balance reproduced, with our table of the sphere's Nusselt number as its input; the weighting formula is the audit's own | an entrance flow |
| The cylinder's heat loss | against the measured law [@CW], within 1.8% | reproduced within 0.005% at Re 0.25, 1, 10 and 40 by a separate implementation (the same element family and library, the same outer boundary) | a different method or a domain study; [@CW] read at first hand: its coefficients are quoted as usually given |
| The ribbon instrument (section 6) | the station picture against the ribbon in the true tube, ten thicknesses across (where it blocks 15% of the pipe), Re 10, 20, 40: axis Nusselt numbers 1.97, 2.51, 3.27 against 1.89, 2.47, 3.27; reading 0.96 of the tube's at worst for Λ = 30, 0.994 for 300, 0.9992 for 3000. Fifteen across, Re 10: 1.90 against 1.86; 0.966, 0.993, 0.9990 | six station problems reproduced within 0.2%; the sheet's heat balance reproduced by a different method (collocation) in all 32 cases to 0.0002%, given our station tables. The tube runs and the full station tables were not rerun | the electrical problem with contacts was added on 2026-12-01 (`relec4.py`, two families of ideal contacts) and reproduced on 2026-12-02: the audit's own solvers (collocation for the hub; Newton's iteration on its own meshes for the arcs, with our elements and library) agree with every sensitivity to 0.0005, given our station tables. Still missing: contacts and leads as bodies in the flow; any tube run near the calibration's widths of 200 and 500; the gap for a poor conductor closes slowly with width (0.962 to 0.966), because the error sits in the outer stations |
| Novelty | a search of the open web, arXiv and three indexes | found Kawamura's two papers, which our search had missed | the paywalled literature, anything before 1980, textbooks' exercises |

Two questions nobody has asked, and we did not answer. Where a 4D wire's wake begins to oscillate. And whether laminar 4D pipe flow survives to the pipe Reynolds numbers at which a wire of useful sensitivity would work (some thousands): our own pipe's laminar flow is linearly stable and gives way near 2000 only because it is disturbed [@ABH].

## Reproducing this

The codes are in `kata/wire4/` of the repository behind kata.mino.mobi, with a README that records each computation and its limits. `AUDIT.md` beside this paper states each numbered claim as a self-contained problem with the values to reproduce and the tolerance we would call agreement. The instrument model, wire and ribbon, runs live at kata.mino.mobi/wire4/. The three bodies (the wire in the pipe, the ribbon in the pipe, the ribbon with its contacts) are solid models in kata.mino.mobi/cad4/, under instruments, where the slice can be turned to see why a wire is a ball to the stream and a ribbon a rod.

## References

- [@ABH] M. Avila, D. Barkley & B. Hof, Transition to turbulence in pipe flow, *Annu. Rev. Fluid Mech.* 55 (2023).
- [@B1] H. Brenner, Poiseuille flow through n-dimensional hypercircular and hyperelliptic cylinders, *Z. angew. Math. Phys.* 32 (1981).
- [@B2] H. Brenner, The translational and rotational motions of an n-dimensional hypersphere through a viscous fluid at small Reynolds numbers, *J. Fluid Mech.* 111 (1981).
- [@BH] D. Barkley & R. D. Henderson, Three-dimensional Floquet stability analysis of the wake of a circular cylinder, *J. Fluid Mech.* 322 (1996).
- [@BGH] D. Barkley, M. G. M. Gomes & R. D. Henderson, Three-dimensional instability in flow over a backward-facing step, *J. Fluid Mech.* 473 (2002).
- [@BHC] A. Berera, R. D. J. G. Ho & D. Clark, Homogeneous isotropic turbulence in four spatial dimensions, *Phys. Fluids* 32 (2020).
- [@CW] D. C. Collis & M. J. Williams, Two-dimensional convection from heated wires at low Reynolds numbers, *J. Fluid Mech.* 6 (1959).
- [@D] A. M. J. Davis, The small Reynolds number expansion of the n-dimensional drag coefficient, *Z. angew. Math. Phys.* 34 (1983).
- [@F] B. Fornberg, Steady viscous flow past a sphere at high Reynolds numbers, *J. Fluid Mech.* 190 (1988).
- [@GW] T. Gotoh, Y. Watanabe, Y. Shiga, T. Nakano & E. Suzuki, Statistical properties of four-dimensional turbulence, *Phys. Rev. E* 75 (2007).
- [@K] L. V. King, On the convection of heat from small cylinders in a stream of fluid, *Phil. Trans. R. Soc. A* 214 (1914).
- [@Ka1] T. Kawamura, Numerical simulation of the flow around a four-dimensional sphere in a four-dimensional duct, *Natural Science Report, Ochanomizu University* 72 (2022).
- [@Ka2] T. Kawamura, Numerical simulation of the flow around 4-dimensional hypercube, *Bulletin of Shiga Bunkyo Junior College* 26 (2024).
- [@M] A. Mhaisekar, MS thesis, University of Cincinnati (2004), Table 2, quoting S. Balachandar & M. Y. Ha, *Phys. Fluids* 13 (2001).
- [@MEB] M. A. Miller, B. Estejab & S. C. C. Bailey, Evaluation of hot-wire spatial filtering corrections for wall turbulence and correction for end-conduction effects, *Exp. Fluids* 55 (2014).
- [@N] N. Nikitin, Four-dimensional turbulence in a plane channel, *J. Fluid Mech.* 680 (2011).
- [@NA] R. Natarajan & A. Acrivos, The instability of the steady flow past spheres and disks, *J. Fluid Mech.* 254 (1993).
- [@PTS] A. Pandey, Tiwari & K. R. Sreenivasan, Thermal convection in one, two, three and four dimensions, *J. Fluid Mech.* 1042 (2026).
- [@SF] R. A. Schuh Frantz et al., *J. Fluid Mech.* 1018, A30 (2025).
- [@SNTG] E. Suzuki, T. Nakano, N. Takahashi & T. Gotoh, Energy transfer and intermittency in four-dimensional turbulence, *Phys. Fluids* 17 (2005).

How far each source was checked is in `REFERENCES.md`.
