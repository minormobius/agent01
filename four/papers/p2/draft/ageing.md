# Stars that age: our Sun first, then four dimensions

<!-- Paper 4, section 4 (draft): ageing a star, checked on our own Sun before four-dimensional stars are aged the same
     way. Every double-braced token is read by build.mjs from data/evolvecheck.json (fusion/tools/suncheck.mjs); write
     numbers as tokens, never by hand. -->

Section 3 built stars at zero age only. It stood in for their lives with the time a zero-age centre, held at its
temperature and density, takes to burn half its hydrogen, and calibrated that clock on our Sun by a declared factor.
This section ages stars instead: hydrogen burnt shell by shell, the stirred regions mixed, the star re-solved at every
step. Before four-dimensional stars are aged that way, the machinery is run on our own Sun and checked against the
standard solar models, in four layers so that a mismatch can be placed: the burning law alone, the structure alone,
the calibration, and the history.

## 4.1 Results on our Sun

**The burning law is right.** At Model S's own temperatures, densities and abundances
[@jcd1996], shell by shell out to half the Sun's mass, our energy generation is 0.96–1.04 times Model S's.
Without screening it would be 0.83–0.92.

**The structure carries the opacity's error.** Solved on Model S's composition profile, with our opacity, gas and
burning, the star has $L$ = 0.91 L☉ and a centre at 15.36 MK and 134 g/cm³. Model S has 15.67 MK and
154 g/cm³. Half its light comes from inside $q$ = 0.106 of the mass, against Model S's 0.089. So with
the composition given, our Sun is 13% less dense at the centre and its burning is spread a little wider. That
is our opacity, a textbook Kramers law with electron scattering, 1.3–1.5 times Model S's (OPAL) through the core. Four-dimensional
stars do not use it: they have their own opacity, computed from the lens vacuum.

**Calibrated as standard models are, the Sun ages correctly.** A standard solar model sets its initial helium so the
luminosity is L☉ at 4.57 Gyr. Done the same way here, the initial hydrogen is $X_0$ = 0.687; Bahcall,
Pinsonneault & Basu's model has 0.708 [@bahcall2001]. At 4.57 Gyr the centre is at 15.73 MK (theirs
15.70, Model S 15.67). The luminosity history $L(t)/L(4.57\,\mathrm{Gyr})$ follows theirs to within
3.6% from 0.2 to 4.6 Gyr. After that ours brightens faster, to 1.53 at 8 Gyr against 1.36, 12.0%
apart. The centre's hydrogen runs out ($X_c$ = 10⁻³) at 9.0 Gyr. Pols's 1 M☉ model of near-solar composition
does it after 9 [@pols2026, §10.2.2].

**What does not match, and why.** The present centre is 18% less dense than the standard models' (126
against 153 and 154 g/cm³). That is the structure's own shortfall above, carried along. Its hydrogen is
$X_c$ = 0.365 against 0.340 (BP2000), 0.337 (Model S) and 0.347 (B16 [@vinyoles2017]). It stays higher
later too: 0.206 at 6.5 Gyr against 0.145, and $X_c$ = 0.008 at 8.6 Gyr against their 8. All three
reference models let helium settle into the core, which lowers its hydrogen; ours have no diffusion. How much of the
difference that accounts for would need a reference model without it, which these papers do not tabulate.

**Section 3's clock, tested.** Aged, our Sun's centre halves its hydrogen in 4.84 Gyr. Held at the
temperature and density of the settled zero-age star (0.1 Gyr, 13.7 MK), fresh gas would take 9.6 Gyr,
a factor of 1.99. Section 3 took 2.41, from a zero-age Sun built under a simpler burning law. The
factor depends on what counts as zero age. The run's very first star, before its helium-3 and carbon-12 have come
into balance, sits at 14.7 MK and would take 5.8 Gyr, a factor of only 1.20.

## 4.2 Results in four dimensions

**The aged lives.** Ageing the four-dimensional analogues themselves removes the convention. They are aged on this machinery with the
charge law's plasma (screening under the pinned $1/r$ and the lens vacuum's cutoff on light), the energy of contraction
in the structure (4.3.5) and the edge of each stirred core set by Ledoux's criterion (4.3.6). Of the 32 Sun
analogues section 3 found, 31 burn half their central hydrogen, in 9.7–153 Gyr: 2.1–33
times the 4.6 Gyr section 3 gave them. The last, at G = 10^−11^, s = 1.5152, burns far faster than the rest and stops 0.6% short of half, at 2.7 Gyr, where its stirred core switches off (below). These runs are on the network with helium-3's capture and the
corrected burn (section 2; audit A9). Against the same stars on the network before it, the analogues at $s$ ≤ 1.55 move
little, and those at $s$ = 1.6–1.7 shorten: completing helium-3 to helium-4 lets the centre run cooler on the plain
chain, which shrinks or removes the stirred core, so the centre empties sooner. The burn's own correction is a few
tenths of a per cent. Each moved number is recorded against its predecessor in the paper's ledger (stage `he3rerun`). From G = 10⁻¹⁴ to 10⁻²⁰ the slowest sit at the strength nearest ours,
s = 1.5152: 37, 108, 153 Gyr.

![**Figure 3. The four-dimensional Sun analogues, aged.** For each strength of the nucleon force (horizontal) and each
gravity (a line per $G$, in multiples of ours), the time the centre takes to burn half its hydrogen, on Ledoux's edge
for the stirred core. Each point is shaded by how much of the star is past helium when its run ends. A dashed ring marks
a run that stops where its stirred core switches off, a lower bound; the lowest stops just short of half its hydrogen.
Where the same star on Schwarzschild's edge is on the same network and differs by more than 2%, a small diamond on a
stem gives it: the gap is where a core that shrank grows back into the hydrogen-richer layers it left (the edge of a
stirred core, below). Until the Schwarzschild column on the present network is in, only stars whose track the network did not move can carry one. The
dashed line is the 4.6 Gyr section 3's convention gave every analogue.](../figures/ages.svg)

**Where the stirred core switches off.** At that strength three analogues stop at the same point in the core's
chemistry, at G = 10^−11^, 10^−14^ and 10^−17^. The centre has burnt all its helium and holds, by mass, hydrogen 0.04–0.38, pxygen
0.00–0.59 and oitrogen 0.00–0.05: the proton captures that turn oitrogen into pxygen-20, the burning that stirred the
core, are running out of oitrogen, and the stirred core switches off. At G = 10^−11^, over its last 0.51 Gyr, it
shrank from 0.14 to 0.002 of the mass, while the centre grew 72% denser and 16% cooler and the
light rose 30%, and the run stops at 2.7 Gyr. No star past that point re-solves: a looser tolerance gains
one model, and relaxation, which follows the star further, does so with the shells burning half the power the structure
assumes. The mass ladder at G = 10^−17^ meets the same frontier: five of its s = 1.5152 stars stop where a stirred
core switches off, the heavier ones a second time late in life (with 0.02–0.07 of their central hydrogen left). One more analogues, at s = 1.55 and G = 10^−14^, stop near the end, with 0.07–0.07 of their
central hydrogen left and long after halving: one where the centre's density jumps and the shells' burning
parts from the power the structure assumes, by more than the bar the energy books are held to, the other on the
solver. Every age for those stars is a lower bound, and is marked so. An earlier test, adding the energy of contraction at the stall to
runs aged without it, carried the analogues at G = 10^−14^ and 10^−11^ 1.5 Gyr and 150 Myr past the switch-off
before they stopped again; aged with it from the start, they stop at the switch-off itself. Whether the centre then
flares or the method has met its edge is open.

**The energy of contraction**, checked on our own stars first, barely moves them: our Sun to 4.57 Gyr by at most
0.099% in light, radius, central temperature or central density, a 2 M☉ star to the end of its central hydrogen by
at most 0.14% (its life by 0.05%). Contraction supplies a few parts in 10⁴ of the Sun's light (0.03%)
and rises to 1.3% of the 2 M☉ star's as its core runs dry. Against the earlier runs, which had no such term, an
older quadrature for the pinned gravity and stirred cores burnt shell by shell, the four-dimensional lives come out
1%–11% shorter wherever the edge of the core does not matter; most of that is the gravity. The stars at
$s$ ≥ 1.8 are the exception, 2%–9% longer: their gas is now counted with its helium-3 (audit F02), which
lengthens them by more than the gravity shortens them.

**The edge of a stirred core.** A stirred core that shrinks leaves behind it a gradient of composition, hydrogen
rising outward through the layers it once mixed. If later the core wants to grow again, Schwarzschild's criterion mixes
those layers in as soon as they turn unstable, fresh hydrogen with them. Ledoux's criterion would hold them while their
gradient of mean particle mass outweighs the excess of the radiative over the adiabatic gradient; we do not implement
it. What runs instead is a stand-in: the stirred core takes a layer only while that layer's hydrogen is within 0.02 of
the core's mixed mean, and leaves the rest of the unstable run unmixed. Below, "Ledoux" names that rule. Every star here
is aged both ways, and the gap between the two is a measure of how much the edge's treatment matters, not a bracket on
semiconvective mixing: the stand-in is not shown to be a limit of it, and overshoot is in neither. Of the 45 four-dimensional stars aged to their end both ways, 27 agree to
within 2%. Every other one is shorter under Ledoux: 6 by 2%–9%, and 12 by
11%–46% (the table below). In each, at some point in its life the unstable region runs past the mixed core
into hydrogen-richer layers that Ledoux holds back. What that costs a star is not simply how far it runs: up to
0.082 of the mass, in stars that agree as well as in those that do not. Our own stars move the same way and less: 5% shorter at 1.25 M☉ and 6% shorter at 1.6 M☉, 1, 2 and 3 M☉ within 1%, and 0.6 and 0.8 M☉ outliving the 20 Gyr limit either way. On the earlier gas one star under Schwarzschild, at G = 10^−17^, s = 1.65 and 2.0 M~Ch~, mixed its regrowing core into
fresh hydrogen in a single step and its run stopped; on the audited gas it finishes, and Ledoux's life is 9% shorter. The ages quoted are Ledoux's, the
side that carries every star cleanly, with Schwarzschild's beside them in `data/bracket4.json`. Neither side has
overshoot, which in our own stars above about 1.2 M☉ mixes past the convective edge and lengthens their lives; it would
lengthen the regrowing stars' further still. **This comparison, and the table, are from the network before helium-3's
capture** (both columns on the audited gas: Ledoux tag f02, Schwarzschild f02s). The ages above are on the present
network (tag he3f); its Schwarzschild column (he3fs) is still running, and the comparison will be redrawn from it.

| $G$ (× ours) | $s$ | mass (M~Ch~) | Ledoux shorter by | Ledoux (Gyr) | Schwarzschild (Gyr) |
|---|---|---|---|---|---|
| 10^−14^ | 1.65 | 0.4078 | 46% | 32 | 60 |
| 10^−14^ | 1.6 | 0.4623 | 42% | 17 | 30 |
| 10^−17^ | 1.7 | 1.6 | 35% | 1.9 | 2.9 |
| 10^−17^ | 1.6 | 0.9245 | 35% | 31 | 48 |
| 10^−17^ | 1.7 | 2 | 33% | 0.78 | 1.2 |
| 10^−17^ | 1.8 | 4 | 31% | 0.047 | 0.067 |
| 10^−17^ | 1.7 | 1.25 | 27% | 6.4 | 8.7 |
| 10^−17^ | 1.65 | 0.9024 | 26% | 40 | 54 |
| 10^−20^ | 1.7 | 2.41 | 24% | 31 | 41 |
| 10^−11^ | 1.6 | 0.2827 | 22% | 18 | 23 |
| 10^−17^ | 1.65 | 1.25 | 17% | 11 | 13 |
| 10^−17^ | 1.7 | 2.5 | 11% | 0.42 | 0.48 |
| 10^−11^ | 1.65 | 0.2316 | 9% | 43 | 48 |
| 10^−17^ | 1.65 | 2 | 9% | 1.5 | 1.7 |
| 10^−17^ | 1.65 | 1.6 | 7% | 4.1 | 4.4 |
| 10^−17^ | 1.8 | 2.5 | 7% | 0.38 | 0.41 |
| 10^−17^ | 1.6 | 1.25 | 5% | 11 | 12 |
| 10^−17^ | 1.55 | 1.6 | 2% | 4.4 | 4.5 |

Table: **The stars whose lives the edge of a stirred core moves by more than 2%**, largest first: each star's life to central hydrogen 10⁻³ on Ledoux's edge and on Schwarzschild's (`data/bracket4.json`).

**Past the end of the hydrogen (a first look, one star).** On the earlier runs' track, with the energy of contraction added, the ladder
star that sits on the explosion line (s = 1.5152, 1.25 M~Ch~) has been carried 220 Myr past the end of its central hydrogen (in the final run it stops earlier, at its second
core switch-off, above). Its
hydrogen-free core grows from 0.026 to 0.29 M~Ch~, faster as it goes. The star swells ×410 in radius and
×26 in light, and its surface cools from 46,100 to 2,400 K, while its centre heats from 71 to 210
MK and grows ×130 denser: a red giant. Shooting cannot follow an envelope swelling that far, so past the subgiant
the structure is solved by relaxation, all at once on a mesh, with the envelope's partial-ionization gas inside it. The
giant's deep convective envelope reaches down into matter the old convective core processed and stirs it outward, so
the processed region (now out to 0.89 M~Ch~) no longer marks a core. The last stretch is not yet trustworthy: the
hydrogen-burning shell has narrowed to a few cells of the composition grid, and over the last hundred models the shells
burn between 0.76 and 0.97 of the nuclear power the structure assumes. Whether the core reaches the
Chandrasekhar mass, which decides whether the star explodes and so tests the declared core growth above, is
open: the run was stopped there, and carrying it on needs a composition grid that resolves the shell, which has not
been built.

**What the aged stars hold.** Summed over each analogue's last kept profile, the elements past helium are 7–39% of
its mass at s ≤ 1.55, mostly element 8, oitrogen, pxygen, gluorine and oeon; 0.2–14% at s = 1.6–1.65, element 6, darbon, element 8 and oitrogen; 0.06–0.3% at s = 1.7, none above 1%;
and at most 0.2% from s = 1.75 up, where the stars burn hydrogen to helium and no further. Where the climb runs,
the stars of weaker gravity (heavier, with hotter cores) mostly make more. This is what the stars hold when their runs
end, not what they return to the gas.

**What they give back.** What a star returns depends on how it ends, and nothing here follows a star past its central
hydrogen, so the ending is declared and carried as a band. Burning in a shell round the core grows it by a factor $g$
= 1, 1.25 and 1.5. A core that stays under the Chandrasekhar mass leaves a dead star, which returns its envelope and a share
$w$ = 3% and 30% of the core's ash by winds. One that reaches it explodes, returns everything and burns the core's ash to
this world's iron or the rock row (elements 13–23), by how far the core expands before the burning reaches it. The
mass ladders at G = 10^−17^ hold 38 stars at six strengths. Of the 29 that die within 30 Gyr,
24 reached central hydrogen 10⁻³; the other 5 stopped or were cut with at most 0.24 of it left,
and their lives are carried on at their last rate (most of them at s = 1.5152, where a stirred core switched off, so
their processed cores are lower bounds too). At $g$ = 1.25 the lightest star that explodes (figure 4a) is 1.6 M~Ch~ at
s ≤ 1.55, 2 at 1.6–1.65 and 2.5 at 1.7. The net yield $p$ (figure 4b), the elements past helium returned per unit of
mass locked away in remnants and in stars still burning, taken over a mass function $m^{-\alpha}$ (α = 2.35 and 1.9)
from 0.25 to 2.5 M~Ch~ for the stars that die within 10 and 30 Gyr, is 0.041–0.17 at s ≤ 1.55, 0.011–0.093 at 1.6–1.65,
0.00022–0.013 at 1.7 and 0.00011–0.0008 at 1.8. Most of that band comes from $g$, which sets which masses explode. What comes
back is heavy: the exploding cores' burnt ash, with little of the light ash the stars held. A 4D core gets hot enough
to light its ash only at the Chandrasekhar mass itself, within a few parts in ten thousand of it, where it is far
denser than our exploding white dwarfs (its electrons' Fermi momentum about fifty times their mass, ours about ten),
so every core that reaches the limit burns almost wholly to equilibrium. **That ignition is withdrawn (audit F01,
2026-12-03):** the electron pressure there was computed outside its solver's range and capped silently, and the core's
temperature took up the missing pressure as heat; corrected, no hydrostatic core below the limit gets hotter than about
1.3 GK, short of the 2.6–7.4 GK its ash needs. The yields below assume that such a core explodes and burns to
equilibrium all the same; they are conditional on how it ends, which is open. That is 68–100% of $p$ at s ≤ 1.55 over
the choices (the rest is light ash from dead stars' winds, most where winds take 30% of a core) and 95% from
s = 1.6 up at the middle choice (α = 2.35, $g$ = 1.25, $w$ = 3%, stars dying within 30 Gyr).
The rock row (elements 13–23) is 1% of it there; it would take over only if a core expanded a hundred to a
thousand times more before the burning reached it than ours do (the expansion is calibrated on ours and carried). The
light ash, which dead stars' envelopes and winds return, is only 1–4% of $p$ at the middle choice, or
9–30% with winds of 30%. This world's equilibrium does not end at one nucleus, as ours ends at nickel-56.
Computed on the liquid drop at the exploding core's density as it cools (Y~e~ = 0.5, ground states), it makes
nuclei of mass 253–290, most of them elements 132–139 with about as many protons as neutrons. Each decays along
its mass to the stable line, as our nickel-56 does to iron, releasing 1.5 MeV a nucleon and ending mostly as
elements 116–122; no alpha decay, fission or proton emission is open there. Where that band sits is the drop's
least certain reach: held to our own masses and to the book's light 4D nuclei, it could be anywhere from about element
100 to 250 (supplement S1, "The liquid drop, checked"). A one-zone galaxy on the
same stars is in the data. Its gas's own share of metals mostly measures how little gas is left, so $p$ is the
number to carry. The second generation built from that gas comes next.

![**Figure 4. What the first stars give back, at G = 10^−17^ × ours.** (a) Each aged star of the mass ladders
(vertical: its mass in Chandrasekhar masses) at each strength $s$ of the nucleon force, filled by its share past helium
when its run ends; a dashed outline marks a star whose run was cut short of exhaustion and whose life is carried on at
its last rate. Below the solid line a star outlives 30 Gyr and its mass stays locked away (the dashed grey line: 10
Gyr). Above it a star dies, as a dead remnant returning its envelope, or, once its core grown by $g$ reaches the
Chandrasekhar mass, by exploding and returning everything. The hatched band is where that depends on $g$, from 1 at
its top to 1.5 at its bottom; the dashed orange line is $g$ = 1.25, by which each star's outline is coloured. From
$s$ = 1.75 up the stars burn hydrogen to helium and little further. (b) The net yield $p$, the elements past helium
returned per unit of mass locked away, over every declared choice (shaded) and at the middle choice (α = 2.35, $g$ =
1.25, winds 3%, stars dying within 30 Gyr; the line), with the middle choice's make-up beneath: the exploding cores'
equilibrium (decayed to elements 116–122), the rock row (elements 13–23), and the light ash the stars held.](../figures/fates.svg)

**The opacity, measured and then computed.** Everything above carries the textbook opacity: electron scattering plus
Kramers's law. Along Model S's interior that law is 0.16–1.35 times OPAL's tables [@iglesias1996], and it is
why the centre above is too thin. With OPAL's tables in the interior (Asplund et al.'s mixture [@asplund2009], with
Ferguson et al.'s below 5600 K [@ferguson2005], as MESA distributes them [@paxton2011]), the star's outer layers
integrated as an envelope on the surface model's gas with mixing length α, and the Sun calibrated on two numbers at
MIST's $Z$ = 0.0143 ($X_0$ to L☉ and α to R☉ at 4.57 Gyr), $X_0$ = 0.7068 and α = 1.61. At 4.57 Gyr the
centre is then 15.39 MK and 149 g/cm³, against BP2000's 15.70 and 153, and $X_c$ = 0.360.
Against MIST's published tracks [@choi2016; @dotter2016], at 1–3 M☉ and half the centre's hydrogen, $L$ is
0.90–0.94 of MIST's, $R$ 0.90–0.99 and $T_\mathrm{eff}$ 0.99–1.03. On the textbook opacity
$R$ was 0.63–0.94 and $T_\mathrm{eff}$ up to 1.34. Lives to $X_c$ = 10⁻³ come to 0.83–0.88 of
MIST's at 1.6–3 M☉, where MIST's cores overshoot into fresh fuel, and 1.14 at 1 M☉, where its helium settles
inward. Neither is in our stars.

OPAL is measured input, not the book's own physics. The book's own opacity is the surface model's, carried inward.
Free–free takes a Born–Elwert Gaunt factor. The metals' bound–free and free–free come from every ion of fifteen
elements, each solved by the book's atom and ionized by Saha with Debye lowering. Along Model S's interior, metal-free
gas comes to 1.02–1.09 of OPAL's metal-free tables, against 1.20–1.49 with the Gaunt factor set to
1. The ions supply 45%–61% of what OPAL's metals add, and the whole comes to 0.55–0.87 of OPAL's.
What is left is the lines, the bound–bound transitions, which the book does not have yet.

**Without metals.** The metals and their lines drop out of a metal-free star. Only hydrogen's and helium's lines
remain missing from the book, and they matter only in the outer envelope. So there the book's own opacity can be tried
nearly whole, against MIST's metal-poor tracks ([Fe/H] = −4) at the same hydrogen. At half its central hydrogen, a 1 M☉ star
on OPAL's metal-free tables has 0.83 of MIST's $L$ and 0.97 of its $T_\mathrm{eff}$, and lives 1.15 as
long. On the book's own opacity it has 0.78, 0.96 and 1.24. At 0.8 M☉ the two give $L$ 0.83 and
0.79; at 1.6 M☉ 0.87 and 0.80, with lives 1.11 and 1.23. So the book's own opacity costs
a few per cent of the light against OPAL's. Both fall short of MIST's luminosity by more than at the Sun's metals, on
the same tables, so that shortfall is not the opacity. Where it comes from is open. MIST's helium settling matters more
in a metal-poor star, whose stirred envelope is thin. Its equation of state is another difference.

## 4.3 Methods

### 4.3.1 The star

The star is section 3's solver: hydrostatic and thermal equilibrium, Fermi–Dirac electrons, convection at the
adiabatic gradient, our opacity. Its composition may now vary with mass. The energy comes from burning. The slow
contraction's share, $\varepsilon_\mathrm{grav}$, is left out of the runs whose results are above, where it is small;
it is added where a core changes fast (4.3.5). The composition
lives on a fixed grid in $q = m/M$, 401 points spaced as $q = (j/400)^{1.5}$, finer at the centre.

With OPAL's opacity, the tables are read in $\log T$ and $\log R$ ($R = \rho/T_6^3$) by cubic interpolation, linearly in
$X$ and $Z$, the low- and high-temperature tables blended over $\log T$ = 3.80–3.88 as MESA does. The envelope is the
surface model's gas from the photosphere inward. It starts with a grey atmosphere from τ = 10⁻⁴ to ⅔, then integrates
inward in $\ln P$ at fixed $L$ to 3 × 10⁵ K, where the interior takes over. Its convection is mixing length
(Böhm-Vitense's cubic, in Kippenhahn & Weigert's form), with $\ell = \alpha H_P$. Its last step is cut to end exactly
at 3 × 10⁵ K, so the fit point moves smoothly with $R$ and $L$. Every star is settled for 10⁶ yr before its clock
starts, so that its carbon-12 and helium-3 come into balance, as MIST's zero age is taken after them.

### 4.3.2 The burning

Each shell carries its own protons, helium-3, helium-4 and carbon, nitrogen and oxygen isotopes. It burns on every
REACLIB reaction of the pp chains and the CN and NO cycles [@cyburt2010], with weak screening by Debye–Hückel
[@pols2026, eq. 6.31] and each weak reaction's neutrino share taken off (pp 0.265, ⁷Be 0.814, ⁸B 6.71 MeV [@pols2026, §6.4.1]).
Short-lived species (deuterium, beryllium-7, the CNO cycle's β-unstable nuclei) sit at their steady state in the
structure. Helium-3 is evolved, because outside the Sun's centre it never reaches its steady state. Each shell burns
implicitly (backward Euler with Newton) at its own temperature and density. In the structure each shell's energy is a
local power law in $\rho$ and $T$, refitted at each solution until the luminosity settles to 10⁻⁴.

### 4.3.3 Stirring and stepping

A region the solver stirs burns as one zone, on the mass-weighted mean of its shells' rate constants. Each flux is
linear in its rate constant, so that is exact while the zone stays mixed. Burning each shell on its own over a step
starves a convective core's centre of the fuel the stirring brings in: in its first few tens of millions of years, our Sun's carbon-12 burning
stirs up to a tenth of its mass. Each step is a predictor–corrector: burn half a step at the present star's conditions,
re-solve, then burn the whole step at that half-way star's conditions. Each burn is backward Euler, so the scheme is
first order in the step, and its accuracy is set by the check that follows and by halving the step, not by its order.
A step is accepted only if what the shells burnt over it matches what the half-way star radiated to 0.3%; otherwise
it is halved, unless halving leaves the mismatch where it was, which marks it as structural, and later steps are judged
against that level. A run stops if the mismatch stays above 8% for 10 models in a row. So 0.3% is the
target, not a bound every model meets: section 4's books report the worst models. Over the Sun's life the ratio
stayed within 0.997–1.003. To 4.57 Gyr that took 203 models. Tightening the check to 0.1% (662
models) moves $L$ by 0.1% and $X_c$ by 0.0010.

### 4.3.4 The references

Bahcall, Pinsonneault & Basu's standard model (BP2000) gives $L$, $R$ and $T_\mathrm{eff}$ against age in its tables
1–3, the centre's hydrogen in its §III.4 and the present centre in its table 5 [@bahcall2001]. Model S is the present
Sun, read from its authors' model file [@jcd1996]. Its abundances, ε and κ serve the first two checks. B16-GS98 gives
the present centre's helium and metals [@vinyoles2017, table 4]. Every number used is kept in `data/ssm-ref.json` and
`data/modelS.json` with its locator.

### 4.3.5 The energy of contraction

A layer that contracts releases heat; one that expands takes it in. Per unit mass that is
$\varepsilon_\mathrm{grav} = -\mathrm{d}u/\mathrm{d}t + (P/\rho^2)\,\mathrm{d}\rho/\mathrm{d}t$ at fixed mass coordinate. The
gas here is ideal ions and Fermi–Dirac electrons, both non-relativistic, for which the internal energy per unit mass is
exactly $u = (d/2)P/\rho$. So
$\varepsilon_\mathrm{grav} = (P/\rho)\,[\tfrac{d+2}{2}\,\mathrm{d}\ln\rho - \tfrac{d}{2}\,\mathrm{d}\ln P]/\mathrm{d}t$; radiation's share is left
out. It enters the structure beside the burning, implicit in each trial star's own $\rho$ and $P$, measured against a
reference model at the same mass coordinate, with the reference's density taken at today's composition so that burning's
change of the mean particle mass is not counted as contraction. The care is in the reference. On the main sequence
$\varepsilon_\mathrm{grav}$ is a small difference of two large terms, and the shooting meets its two halves only to about
10⁻⁵, so against the last step alone the term is mostly noise and the solve goes stiff. The reference is therefore the
latest earlier model whose central density differs from now by at least 1%, taken from its own integration path (the
composition grid's interpolation error would swamp the term), and the term is switched on only once that reference lies
a set fraction of the thermal time $GM^2/RL$ back. Steps are halved if the centre's density moves more than 5%. A run's
checkpoint keeps its reference, and a resumed star is re-solved against it.


### 4.3.6 The edge of a stirred core

The structure marks a layer stirred where its temperature gradient reaches the adiabatic one (Schwarzschild's
criterion), and each stirred run of the composition grid is mixed to one composition. Ledoux's criterion is applied at
the mixing: walking out from the centre, the stirred core takes a layer only while its hydrogen is within ΔX of the
core's mixed mean, and the first layer past that, with the rest of the unstable run beyond it, stays unmixed. The
structure keeps those layers at the adiabatic gradient, so they carry heat as convection would but hold their
composition: the efficient-transport limit of a semiconvective layer. Ledoux's criterion in the structure itself, the
temperature gradient left radiative up to the adiabatic gradient plus the gradient of mean particle mass, was tried first
and fails at this grid's resolution. A layer that drops out of the core for one step burns on its own, the step's tiny
gradient then holds it out for good, and the core ratchets away: our 1.6 M☉ star's went from 0.09 of its mass to 0.002
in 0.4 Gyr. ΔX is that flicker's allowance. On our 1.6 M☉ star, whose core grows, the central hydrogen at 0.86 Gyr is
0.422, 0.425 and 0.434 at ΔX = 0.01, 0.02 and 0.05, against 0.452 under Schwarzschild; the runs
use 0.02.