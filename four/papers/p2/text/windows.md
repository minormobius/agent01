# Supplement S2. The windows in full: which strong and weak forces let a four-dimensional universe burn hydrogen

<!-- Paper 4, S2 (draft): the technical content and methods for figure 1. Every double-braced token is read by build.mjs
     from data/windows.json, data/masscheck.json or the solvers; write numbers as tokens, never by hand. -->

A universe with four dimensions of space has to choose its nuclear forces; nothing carries ours over. The book fixes the
charge law (paper 1) and keeps two numbers open for the nucleus: the strength $s$ of the attraction between nucleons, a
factor on a borrowed force of fixed shape, and the weak coupling $G_4$, Fermi's constant's four-dimensional counterpart,
which has units of mass$^{-3}$ and so no value inherited from ours. Figure 1 lays out the plane of those two choices and
draws on it every constraint the book has computed, each from its own calculation. Each one rules out a part of the
plane, and what is left is narrower than any one constraint suggests.

## S2.1 Results

**The strong force's window.** The deuteron binds once $s > {{sDeut}}$, and the dineutron binds
once $s > {{sDip}}$. We stop at this neutral singlet threshold. Two protons need a stronger attraction to
overcome their electrical repulsion. Between them the deuteron's binding rises from zero to
{{BdTop}} MeV. At $s = {{sOurs}}$ it binds by {{BdOurs}} MeV, as ours does. These two edges bound the plane's horizontal
axis.

**Proton + proton.** In our Sun, hydrogen burning starts with $p + p \to d + e^+ + \nu$, which needs the deuteron to bind
by more than the neutron–proton mass difference plus an electron mass, {{ppMin}} MeV. That happens only above
$s = {{sOpen}}$, so the lowest {{closedShare}} of the strong window (shaded) has no positron-emitting route to deuterium.
The electron-capturing route $p + e^- + p \to d + \nu$ needs only {{pepMin}} MeV and opens at $s = {{sPep}}$; in our Sun
it runs at a few parts in a thousand of $p + p$ [@vinyoles2017], so across the {{pepShare}} of the window between the two thresholds
deuterium is made, but slowly. The figure shades the whole strip, where $p + p$ itself is closed. Of the grid points,
{{ppPlane}} have $p + p$ open and lie below our conservative dineutron cutoff.

**The first minutes.** The universe's first minutes turn every neutron that survives them into helium-4. A weak force
too feeble freezes the neutrons out of balance with the protons while there are still many of them, and the universe
starts as mostly helium. For each clock of the first minutes (the universe's age when it is 1 MeV hot, which gravity sets,
and which this section leaves open) the coloured line marks where exactly half the hydrogen survives; above it more does.
The lines are flat in $s$, and they step down by exactly half a decade in $G_4$ for every decade of the clock:
$\log_{10} G_4 / (G_F/M_W) = {{edge_0p01}}, {{edge_0p1}}, {{edge_1}}, {{edge_10}}, {{edge_100}}$ at clocks of
{{clocks}} s (a slope of {{edgeSlope}} per decade; each line flat in $s$ to {{edgeSpread}} wherever $p + p$ is open). Both
facts are the physics of freeze-out (S2.2.4). The rate that converts neutrons and protons grows as
$G_4^2 T^{2d-1}$ and the expansion rate as $T^{(d+1)/2}/t_1$, so the freeze-out temperature depends only on $G_4^2 t_1$.
At the edge the frozen neutron fraction is a quarter, $T_f = Q/\ln 3 = {{TfHalf}}$ MeV (computed: {{TfEdge}} MeV). The
free neutron then lives {{tauEdgeDays}} days, far longer than the wait for deuterium, so the deuteron's binding hardly
enters. The lines bend down only near the deuteron's threshold, where the wait for deuterium becomes long enough for
neutrons to decay. Depending on the clock, {{halfPlane}} of the full grid passes both this strong-force cut and the half-hydrogen test.

The weak window's lower edge says something about $G_4$ in units of the electron: half the hydrogen survives only if
$G_4 m_e^3$ is within a few orders of ours' $G_F m_e^2$. The figure's reference $G_F/M_W$, the weak force "as strong as
ours at its own scale", lies 3.4–5.4 decades below the edge and leaves a universe of helium. Matching ours at the
electron's energies, $G_4 = G_F/m_e$ ({{gx0}} on the figure's scale), gives a neutron that lives {{tau0h}} hours and a
freeze-out at {{Tf0}} MeV. It keeps more than half the hydrogen for any clock longer than {{clockMin}} s.

**What hydrogen burning makes.** At {{nPoints}} points, the {{nStrengths}} strengths where the book's reaction network
has been built ($s$ = {{sNet}}) across $\log_{10} G_4/(G_F/M_W)$ = {{gxNet}}, the network burns a core of hydrogen and
primordial helium at the temperature where half its hydrogen goes in 4.6 billion years. That is the pace of our Sun's
centre, the book's convention until stellar lifetimes are computed. Each point is coloured by what that core ends as;
the number above it is the core's temperature in millions of kelvin. The points are the adopted mass model's; the book's
other mass model agreed with it at every point on the network before helium-3's capture was added ({{nDisagree}}
differed; S2.2.5):

- {{nHeL}} points end as **helium-4** ({{THeL}} MK).
- {{nPastL}} points climb **past helium**, to elements 6–13, at {{TPastL}} MK: the hottest cores, at the low-$s$ end
  and at $s = 1.65$ with a weak force 6–16× weaker than the electron-matched one.

**No helium-3 is left.** In the book's own masses the triton-like nucleus 1-3 is bound more strongly than helium-3 by
{{gapLo}}–{{gapHi}} MeV over the network's strengths: ours' measured difference, 0.764 MeV, times the protons'
Coulomb energy in four-dimensional helium-3 against ours ({{he3CoLo}}–{{he3CoHi}}), both computed in the book's
mass-3 model by a variational calculation. The rule fixed before the calculation took the Monte Carlo that gives the
mass-3 bindings, which put the gap at {{gapMcLo}}–{{gapMcHi}} MeV and decided the same way; an independent audit found that
Monte Carlo's estimate of our own helium-3's Coulomb energy 6% high, and the variational values have been used since
2026-12-14 (a first estimate, ours' difference scaled by the nucleus's size, gave {{gapOldLo}}–{{gapOldHi}}; the
[audit sheet](audit.html#a8) has all three). That is more than the neutron outweighs a hydrogen atom, {{mnH}} MeV, so helium-3 swallows an
electron of the plasma, $^3$He + e⁻ → 1-3 + ν, with a half-life of {{he3CoreLife}} years in a core at the
electron-matched $G_4$, and 1-3 burns with a proton to helium-4. Before that capture was in the network (to 2026-12-12),
{{nHe3Before}} of the points ended as helium-3, at {{THe3Before}} MK: the coolest cores, where a fast $p + p$ leaves
$^3$He + $^3$He, with its high barrier, too slow to finish the chain. With it every one of them ends as helium-4, its
core a few per cent cooler. Helium-3 is stable only if the neutron–proton mass difference is above {{dmHe3Lo}}–{{dmHe3Hi}} MeV
(ours is {{dmOurs}}), an axis this paper holds at ours. So the claim is this: with the book's force, the pinned charge law,
our world's calibration and our particle masses, the capture is open at all eight strengths. How fast it goes, and the
mass difference at which it closes, depend on how the gap is modelled.

$p + p$'s weak factor against ours runs from {{ppRlo}} at $s = 1.5152$ to {{ppRhi}} at 1.85 at the electron-matched
$G_4$: four-dimensional phase space grows faster with the positron's energy, which grows with the deuteron's binding.
So the strong and weak forces trade through $p + p$. A weaker $G_4$ or a weaker $s$ means a slower $p + p$, a hotter core
at the same pace, and a climb past helium in place of helium.

**No CNO-like cycle.** The network's one decisive uncertain mass was 5-11, a triton-like cluster on ceryllium-8. If
5-11 plus a proton could throw out a helium-4 and give ceryllium-8 back, the primordial helium would make its own catalyst
(two helium-4s are bound as ceryllium-8, and protons climb from there to 5-11) and get it back: a cycle like our CNO
cycle, needing no earlier stars' carbon. Treated with every cluster free, in one calculation for all three nuclei, that
step costs at least {{qbNegL}} MeV at $s = 1.5152$, rising to {{qbNegH}} at 1.85 (S2.2.5). There is no cycle, and
the low-$s$ cores climb past helium.

**Our world's point.** The star marks both forces as ours, carried over: the deuteron bound by {{BdOurs}} MeV, as
ours is ($s$ = {{sOurs}}), and the weak force matched to ours at the electron's energies, $G_4 = G_F/m_e$ ({{oursGx}} on
the figure's scale). Its first minutes leave helium $Y$ = {{oursY}} at clocks of {{clocks}} s (ours: 0.245). A core burning at the Sun's pace there ends {{oursKindL}} at {{oursTL}} MK. So our own forces, carried into four dimensions, sit inside every window drawn for any clock longer than
{{clockMin}} s, and their stars climb past helium.

**What is left.** A strong force between the $p + p$ positron threshold and the dineutron cutoff; a weak force above the first
minutes' line for the universe's clock; and within that, hydrogen burning that ends as helium everywhere and climbs
past it, toward the heavier elements a later star starts from, only for $s$ below about 1.6 at the electron-matched
$G_4$, and lower for a stronger weak force. The window is real and not small, but each force is held to within about an order of magnitude of a value set by
another: the strong force by the deuteron, the weak force by the electron, and both together by $p + p$.

![**Figure 1. The strong–weak plane.** Horizontal: the strength $s$ of the nucleon force (Minnesota's attraction scaled
by $s$; the deuteron binds as ours at 1.5152), from the deuteron threshold to just beyond the dashed line at the
dineutron threshold. The charged diproton requires stronger attraction. Vertical: $\log_{10}$ of the weak coupling $G_4$ over $G_F/M_W$. Grey: $p + p \to d\,e^+\nu$ closed
(the deuteron binds by less than {{ppMin}} MeV; above $s$ = {{sPep}} deuterons still come slowly through $p + e^- + p$). Lines: where the first minutes leave exactly half the hydrogen, one per
clock (the universe's age at 1 MeV); above a line, more survives. Points: what a core of hydrogen and primordial helium
burns to at the temperature where half its hydrogen goes in 4.6 billion years (number: that temperature in MK), at the
{{nStrengths}} strengths where the reaction network has been built (the adopted mass model; the other agreed at every
point on the network before helium-3's capture). Star: our world's forces carried over (the deuteron binds as ours;
$G_4 = G_F/m_e$). $G_F/M_W$ itself is 0 on this axis, below the plane.](../figures/windows.svg)

## S2.2 Methods

### S2.2.1 The plane

$s$ multiplies the attractive terms of the Minnesota nucleon force [@thompson1977], whose two Gaussians and
repulsive core are kept as functions of distance in both worlds. The force's shape is a borrowing, and its strength is
the choice. The plane is drawn on {{nS}} strengths from {{sLo}} to {{sHi}} and {{nGX}} couplings from $10^{ {{gxLo}} }$ to
$10^{ {{gxHi}} }$ times $G_F/M_W$ in steps of {{gxStep}} decades, at clocks of {{clocks}} s. $G_F/M_W$
({{G4ref}} MeV$^{-3}$) is a reference, not a claim. It is what a 4 + 1 gauge theory gives if its coupling is ours at its
own scale ($g_5^2 M_W = g^2$), and quoting every $G_4$ against it keeps the axis dimensionless. Produced by
`fusion/tools/windows4.mjs`, drawn by `papers/p2/figures/windows.mjs`.

### S2.2.2 The strong window's edges

Two nucleons in an s-wave with the triplet (deuteron) or singlet (dineutron) Minnesota force, solved as a radial problem
in four dimensions. The s-wave carries the centrifugal-like term $\hbar^2 (d-1)(d-3)/8\mu r^2$, a barrier in 4D that our
deuteron does not have. Bound states are found by Sturm bisection on a finite-difference grid (`atom/js/nuclear.js`,
`levels`; the deuteron with its wavefunction by `deuteron`), and each edge by bisection in $s$ (`window`). The singlet
edge is computed without the Coulomb force, so it is strictly the dineutron's. The diproton binds a little above it, and
the dashed line is the conservative edge.

### S2.2.3 Proton + proton

The positron route needs $B_d > (m_n - m_p) + m_e$ and the electron-capture (pep) route $B_d > (m_n - m_p) - m_e$, each
with the deuteron's binding from 2.2.2. Where it is open, the $p + p$ rate is computed, not assumed. The nuclear part is
$|\int u_d\, u_E\, dr|^2$, the overlap of the deuteron with the two protons' Coulomb scattering state, both from the same
force. The lepton part is the positron's phase space at that world's endpoint, and the constant is set on our
$S(0) = 4.01 \times 10^{-22}$ keV b [@adelberger2011] (`nuclear.js` `ppOverlap`; on ours it gives $\Lambda^2 = 7.04$
against the evaluated 7.035 of the same review).

### S2.2.4 The first minutes

Weak rates are Fermi's contact theory [@fermi1934] in $d$ dimensions (`atom/js/weak.js`). The coupling $G_d$ has units of
mass$^{-(d-1)}$, and a decay's rate is

$$\Gamma = \frac{G_d^2\, m_e^{2d-1}\, |M|^2\, \Omega_d^2\, f_d(W_0)}{(2\pi)^{2d-1}},$$

$$f_d(W_0) = \int_1^{W_0} p^{\,d-2}\, W\, (W_0 - W)^{d-1}\, dW,$$

with $W$ the electron's energy and $p$ its momentum in units of $m_e$, $\Omega_d$ the unit sphere's area, and no Fermi
function (it costs 7% on our neutron). The free neutron's $|M|^2 = |V_{ud}|^2(1 + 3g_A^2)$ is kept as ours: in 4D the
nucleon is still the smallest spinor, and $g_A$ belongs to the strong force. The hot universe converts neutrons to
protons through $n + \nu \to p + e^-$ and $n + e^+ \to p + \bar\nu$, with thermal, Pauli-blocked leptons and the electron's
mass kept. The reverse rate follows by detailed balance. The neutron fraction $X$ is integrated as the universe cools from
equilibrium to a thousandth of the expansion rate (`neutronFraction`), and it fixes an equivalent freeze-out
temperature $T_f = Q/\ln(1/X - 1)$.

The clock is $t = t_1 (1\,\mathrm{MeV}/T)^{(d+1)/2}$, the radiation-dominated law in $d$ dimensions with $t_1$ the free
parameter that gravity will set, and one clock serves freeze-out and the bottleneck alike (declared; ours' two clocks,
before and after electron–positron annihilation, differ by 1.8×). The deuterium bottleneck breaks where Saha's
equilibrium puts as many deuterons as neutrons, with baryons per photon η = {{eta}} (ours, declared), and the
helium made is $Y = 2X_f\, e^{-t_D/\tau_n}$ (`atom/js/bbn.js` `firstMinutes`). The edge drawn is $Y = 1/2$, found on the
grid and interpolated linearly in $\log G_4$.

The scaling of S2.1 follows from the rate's dimensions. With massless leptons the conversion rate is
$\propto G_d^2 T^{2d-1}$ and the expansion rate $H = T^{(d+1)/2}/(q\, t_1)$, so $\Gamma = H$ at
$T_f \propto (G_d^2 t_1)^{-2/(3d-3)}$, a function of $G_d^2 t_1$ alone. Contours of constant helium are lines of slope
$-1/2$ in $\log G$ against $\log t_1$. The computed slope, with the electron's mass and the integration kept, is
{{edgeSlope}}.

### S2.2.5 Hydrogen burning at the network's points

**Nuclei.** The light 4D nuclei, by protons and neutrons, are $k$ helium-4s plus at most one small cluster (a nucleon,
two nucleons, a triton-like or helium-3-like cluster). Their bindings come from three calculations:

- helium-4 and mass 3 by diffusion Monte Carlo, exact for $A \le 4$;
- the helium-4 "ladder" ($k$ helium-4s by Monte Carlo on their pair potential);
- the clusters on fixed draws of a core of $k$ helium-4s in Brink's antisymmetrized-Gaussian model [@brink1966; @freer2018] (Hill–Wheeler [@hill1953] over
  the cluster's placements).

The ladder and Brink's grid are two methods, and on our own nuclei they err in opposite directions. Against AME2020 [@wang2021],
for $k + 1$ helium-4s relative to free ones:

| | ¹²C | ¹⁶O | ²⁰Ne | ²⁴Mg |
|---|---|---|---|---|
| measured | {{cl3real}} | {{cl4real}} | {{cl5real}} | {{cl6real}} |
| ladder | {{cl3lad}} | {{cl4lad}} | {{cl5lad}} | {{cl6lad}} |
| Brink grid | {{cl3grid}} | {{cl4grid}} | {{cl5grid}} | {{cl6grid}} |

(MeV.) The ladder underbinds, and the grid overbinds more as the core grows. Mixing grid clusters onto ladder cores,
which the network first did, puts nuclei from the two methods side by side and decides reactions by their difference.

The adopted model keeps the ladder's nuclei and scales every grid separation on core $k$ by
$r_k = S_4^{\mathrm{ladder}}(k)/S_4^{\mathrm{grid}}(k)$. That is the ratio of the two methods' energies to remove one more helium-4
from the same core, so each cluster's binding is measured against the grid's own helium-4 binding and carried to the
ladder. On ours it gives the {{nSep}} measured separations of a nucleon, two nucleons, a triton or a helium-3 from cores
of ⁸Be to ²⁰Ne to a median {{medL}}, against {{medG}} for the grid alone. The grid alone is kept as the other mass model
(`fusion/tools/nuc4.mjs`, `MASS=ladder|grid`; `fusion/tools/masscheck.mjs`). The grid's network was last baked before
the plasma captures were added, and it cannot be rebaked from the nuclei calculations that were kept (the scans'
capture tables and the 4D helium-3 Monte Carlo runs were not archived), so the comparison stands on that network: there
{{nDisagree}} of {{nPoints}} points differed. The additions concern mass 3, which both models share, and decays of the
heavier nuclei.

The one nucleus where they differed in kind was 5-11 on its ceryllium-8 core: the adopted model's scaling opened its
(p,α) step at $s \le 1.6$, Brink's grid closed it, and ours (¹¹B + p → 3α, $Q = {{q11real}}$ MeV measured; {{q11grid}} in
the grid, {{q11lad}} in the adopted model) could not say which to trust. It is decided by a third calculation that treats
all three nuclei alike (`brink.js` `freeClusterGCM`, `nuclei.mjs qbound`): helium-4 as one determinant, exact in the model;
the two-helium-4 core by angle-projected Hill–Wheeler, converged (two grids agree to 0.03 MeV; ours' ⁸Be comes out 0.085
MeV unbound, measured 0.092, which is how the force's exchange mixture was set); and 5-11 by Hill–Wheeler over $K$
placements of all three clusters, every centre free, screened by each placement's own energy. 5-11's energy is
variational in $K$, so $Q(K) = E(2\alpha + t) - E(2\alpha) - E(\alpha)$ is an upper bound on the model's own $Q$, falling as
$K$ grows. The bound is negative at every strength already at $K = 120$; at $K = {{qbK}}$ it is {{qbList}} MeV at
$s$ = 1.5152 … 1.85, and doubling to $K = 960$ moves $s = 1.5152$ from {{qb480}} to {{qb960}}. Ours' bound, {{qb3}} MeV at
$K = 960$, sits above the measured 8.59 as a bound must. The adopted model takes 5-11 from the bound (`fusion/qbound4.json`),
the least-closed value it allows.

**Rates.** Two-body rate constants at the density of our Sun's centre, on a temperature grid
(`fusion/tools/rates4.mjs` → `fusion/data4.js`):

- **computed** where the book has computed the reaction: $p + p$ (2.2.3, with 4D's weak factor), helium-4 + helium-4 by
  E2 capture, and protons and helium-4s onto two to four helium-4s by E1 and E2 capture on folded potentials;
- **carried** otherwise: our analogue's nuclear factor (its REACLIB [@cyburt2010] rate, from pynucastro's snapshot [@smith2023], against our $p + p$'s, through our Coulomb
  barrier) put through 4D's barrier;
- **β decays** from their own endpoints with ¹³N's matrix element and 4D's phase space;
- **electron captures** in the plasma on every nucleus whose capture is open: ⁷Be's rate in our Sun's core at the
  capture's own energy, scaled to ¹³N's matrix element (helium-3's, at {{he3QLo}}–{{he3QHi}} MeV, is the one that changes
  an outcome; its gap to 1-3 from `fusion/tools/he3gap4.mjs`, the protons' Coulomb energy in each world's helium-3 in
  the mass-3 model, by a variational calculation since 2026-12-14, `papers/p3/data/he3gap4.json`; the rate goes as $Q^3$), and 1-3 + p → helium-4 at the network's d + p rate (ours' ³H(p,γ) is not in the REACLIB snapshot; a
  rate 10⁴ times slower changes no point);
- **(p,α) branches** wherever the compound nucleus sits above its helium-4 threshold, with our ¹⁵N(p,α)'s factor.

Every weak reaction is baked at the electron-matched $G_4$. A point at another $G_4$ multiplies all of them by
$(G_4/G_{4,\mathrm{baked}})^2$, exactly how the weak factor scales.

**The core.** Hydrogen 0.75 and helium-4 0.25 by mass, burned at constant temperature and density by backward Euler
with Newton's method on the analytic Jacobian (`fusion/js/net4.js`). The temperature is the one at which half the
hydrogen goes in 4.6 billion years, found by bisection. It ends as helium-3 if that holds more than half the mass, as
helium if helium-4 does, and past helium if nuclei of mass 8 and above do (no point fell short of all three).
Each burn records why it stopped. All but {{nStopT}} reach the hydrogen target (a thousandth of it left); those
{{nStopT}} stop at the time limit of 10²² s with hydrogen left: {{stopWho}}. They are {{stopKind}} either way.

**Not in it.** Electron screening; neutron captures; reverse rates' partition functions; the star around the core (no
structure, no mixing, no lifetime: the pace is the convention). Pinned gravity's clock is a parameter, not a result.

### S2.2.6 What is computed, carried and chosen

| | status | from |
|---|---|---|
| the strong window's edges, $p + p$'s threshold | computed | Minnesota at strength $s$ (shape borrowed) |
| freeze-out, neutron lifetime, first-minutes helium | computed | Fermi theory in 4D; $\eta$ and the clock declared |
| light nuclei | computed, two methods | Monte Carlo ladder and Brink's grid; adopted model and band; 5-11 from the free-cluster bound |
| $p + p$, ⁴He + ⁴He, captures onto 2–4 ⁴He | computed | the same force |
| other rates | carried | REACLIB analogues through 4D's barrier |
| the core's temperature | convention | our Sun's pace, until lifetimes |
| $s$, $G_4$, the clock | chosen | the axes; gravity will fix the clock |

### S2.2.7 Checks on our own world

| | computed | measured |
|---|---|---|
| neutron lifetime (no Fermi function) | {{tau3}} s | 878.4 ± 0.5 s [@pdg2024] |
| freeze-out (clock 0.74 s) | {{Tf3}} MeV | about 0.8 MeV (the standard estimate, not a measurement) |
| primordial helium $Y$ | {{Y3}} | 0.2449 ± 0.0040 [@aver2015] |
| ¹¹B + p → 3α, $Q$ (grid / adopted / free-cluster bound) | {{q11grid}} / {{q11lad}} / ≤ {{qb3}} MeV | {{q11real}} MeV |
| α-cluster binding, ¹²C–²⁴Mg | ladder under, grid over | (table above) |

### S2.2.8 Reproducing it

`node four/fusion/tools/rates4.mjs <s,…>` bakes the network (about 2.5 minutes a strength; `MASS=grid` for the other
model, into a copy of `four/`; `rates4.mjs amend` lays the plasma captures and 1-3 + p on a network baked before them, by
the same code a full bake runs), `node four/fusion/tools/windows4.mjs` (with `ALT=<that copy>`) computes the plane, and
`node four/papers/p2/figures/windows.mjs` draws it. `node four/fusion/tools/masscheck.mjs` writes ours' check, and
`node four/papers/p2/build.mjs` fills this text from all of them. The light nuclei come from the runner's `masses-1` and
`plusmore-1` runs.
