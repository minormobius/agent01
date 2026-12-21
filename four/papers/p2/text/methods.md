# How the stars are modelled

<!-- Paper 4's methods overview: the modelling chain from the forces to a galaxy's gas, one technique per link, what it
     is checked against, where its code lives and what it leaves out. The sections' own methods (2.2, 3.2, 4.2) hold
     the detail; this page ties them together and covers what they don't yet (the 4D ageing, the plasma, the metals, the
     yields). Every number is a token: the code's own constants are read from the code by build.mjs methodNumbers(). -->

Paper 4 builds four-dimensional stars from the bottom up: from a choice of forces, through the nuclei those forces
bind and the reactions between them, to stars that burn and age, what those stars make, and what they give back to
the gas the next stars form from. Every link is a calculation written for any number of dimensions and run first on
our own world, where the answer is known, before it is run in four. This page walks the chain one link at a time:
what each link computes, how, what it is checked against, where its code lives, and what it leaves out.

![**The modelling chain.** Each link's technique and its code (in the repository under `four/`). The colour says how
it stands: computed by the book's own physics and checked on our world, partly carried from our world, a set of
declared choices carried as a band. The dashed arrow is the loop closed in part: the gas's metals slow the second
generation's stars, and those slower lives are fed back into the galaxy, but what the second generation gives back is
still the first generation's.](../figures/pipeline.svg)

## 1 The forces

Three forces are not given by four dimensions and have to be chosen. The nucleon force is taken as one of two
standard shapes from our world, Minnesota's [@thompson1977] and Malfliet–Tjon's [@malfliet1969], with its attraction multiplied by a strength $s$; the
weak force is Fermi's contact theory in 4 + 1 dimensions [@fermi1934] with its own coupling $G_4$; gravity is pinned
at $1/r$ like the charge law, with strength $G$ in multiples of ours. None is fitted to a wanted outcome. Each is
scanned, and the paper reports where in each scan a universe can burn hydrogen at all: the windows of
[section 2](windows.html). The electromagnetic side (the pinned $1/r$ between charges, light through the lens vacuum)
is paper 1's, unchanged.

## 2 Light nuclei

**What:** the binding of the nuclei hydrogen burning passes through. **How:** nuclei up to helium-4 by diffusion Monte
Carlo, exact for these few bodies; heavier ones as clusters of helium-4s, two ways that bracket each other. One is a
ladder (a helium-4 pair potential with its Pauli-forbidden states removed, then many-body Monte Carlo); the other is
Brink's antisymmetrized Gaussian clusters [@brink1966; @freer2018] mixed over many placements by the Hill–Wheeler
method [@hill1953]. A nucleon, or two or three, on a core of helium-4s is placed on the same basis. One question the two
models disagreed on, whether a ceryllium cycle can close, was settled by a variational bound that holds at every basis
size. **Checked:** on our world the same machinery is set against measured masses [@wang2021]: the ladder underbinds,
the grid overbinds, and the two models are carried as the band's edges. Since the bound, they give the same stars at
every point computed. **Code:** `atom/js/nuclear.js`, `atom/js/brink.js`, `fusion/tools/nuc4.mjs`,
`fusion/tools/masscheck.mjs`. **Detail:** supplement S2.2.

## 3 Reaction rates

**What:** how fast each pair of nuclei fuses at each temperature. **How:** proton + proton from the deuteron's and the
colliding protons' wavefunctions under the same nucleon force, with the rate's one constant set on our measured
S(0) [@adelberger2011]; helium-4 captures through the lens vacuum's light (E1 and E2). Where the book has no
calculation of its own, a rate is **carried**: our world's REACLIB rate [@cyburt2010] for the analogous reaction,
taken relative to our proton + proton, passed back through our Coulomb barrier and forward through four dimensions'.
β decays and electron captures take 4D's own weak force at each one's energy. **Checked:** our proton + proton
reproduces the Sun's rate. **Code:** `atom/tools/ppfusion.mjs`, `fusion/tools/rates4.mjs` (→ `fusion/data4.js`).
**Limit:** the carried rates are the largest single assumption below the stars; supplement S2.2.6 lists which they are.

## 4 Burning

**What:** what a hot gas turns into, and the energy it releases. **How:** a reaction network on those rates, solved
implicitly (backward Euler with Newton's method, since the rates span sixty orders of magnitude). For the stars, each
shell carries its own composition; species that live less than a year sit at their steady state, and the rest are
evolved. The energy is the loss of atomic rest mass, neutrinos not taken off. Reactions between charged nuclei are
screened by the plasma (link 6). **Checked:** the same scheme on our REACLIB network burns our Sun's centre at
{{epsLo}}–{{epsHi}} times Model S's energy generation [@jcd1996]. **Code:** `fusion/js/net4.js`,
`fusion/js/shell4.js`; ours `fusion/js/shell.js`. **Supplement S3's shortcut:** for zero-age stars the network is reduced
to a table, a fresh core burnt at fixed temperature and density to half its hydrogen, its mean energy rate and
half-life on a grid (`fusion/tools/eps4.mjs`); the ageing below burns shell by shell instead.

## 5 The star

**What:** a star in hydrostatic and thermal balance. **How:** the four structure equations in $d$ dimensions, in the
mass $m$ inside radius $r$, with $S_d$ the area of the unit sphere ($2\pi^2$ in four dimensions):

$$\frac{dr}{dm} = \frac{1}{S_d r^{d-1}\rho}, \qquad \frac{dP}{dm} = -\frac{g}{S_d r^{d-1}},$$

$$\frac{dT}{dm} = \nabla\,\frac{T}{P}\frac{dP}{dm}, \qquad \frac{dL}{dm} = \varepsilon ,$$

with $\nabla$ the radiative gradient or, where radiation cannot carry the flux, the adiabatic one, $2/(d+2)$
(Schwarzschild's criterion for the temperature gradient; no overshoot; what a stirred core mixes is Ledoux's, below). They are solved by **shooting**: integrated from the centre and from the
surface (Runge–Kutta with step doubling) to meet at a fitting mass, with Newton's method on the central pressure and
temperature, the radius and the luminosity, and a line search. In four dimensions the solutions meet at {{mFit4}} of
the mass (ours at {{mFit3}}): in a cool four-dimensional core a change in the central temperature grows several
hundredfold by mid-mass, which left Newton's method ill-conditioned there. A Newton stall below a residual of
{{mLoose}} counts as solved, the floor the gravity table's noise sets.

- **Gravity** is pinned at $1/r$, which has no shell theorem: the pull at a radius depends on all the mass, inside and
  out. It is summed over the whole profile with the book's four-dimensional shell kernel, written as a factor $f(m)$ on
  $g = Gmf/r^2$, held fixed through each solve and updated from the solution, damped.
- **The gas:** ideal ions; electrons Fermi–Dirac, relativistic and partly degenerate; light pressing $u/d$ with
  $u = aT^{d+1}$. The plasma's Coulomb correction to the pressure (link 6) is computed but left out, as our own stars'
  models leave theirs out.
- **Opacity:** electrons scatter light through the lens vacuum, with a cross-section falling as $1/\omega$; free
  electrons absorb it passing ions (classical free–free, which in four dimensions needs no Gaunt logarithm); the
  Rosseland mean over four dimensions' Planck spectrum, with the plasma's cutoff (link 6). Metals: link 10.
- **The surface** is the photosphere at optical depth 2/3. **The first star** of each run is built on supplement S3's
  energy table and carried to the shell-by-shell burning by walking a scale on it from what balances the first star
  to 1, or started from the zero-age sequence's own star of that mass.

**Checked:** with OPAL's measured opacity [@iglesias1996] and a mixing-length envelope, our Sun at 4.57 Gyr has its
centre at {{opTc}} MK (the standard model's {{bpTc}} [@bahcall2001]), and 1–3 M☉ stars at half their central hydrogen
have {{mLlo}}–{{mLhi}} of the published tracks' luminosity and {{mTlo}}–{{mThi}} of their surface temperature
[@choi2016; @dotter2016]. **Code:** `atom/js/mainseq.js` (the solver, the gas, the 4D opacity), `atom/js/envelope.js`
and `atom/js/opal.js` (ours). **Detail:** sections 3.2.2 and 4.3.1.

## 6 The charge law in the plasma

A star's interior is a plasma, and the pinned $1/r$ changes how a plasma behaves in two ways, both computed from the
law itself. **Screening:** the electrons and ions crowd round each nucleus and lower the barrier between two. In
Debye–Hückel's picture under the pinned law, the screening wavenumber obeys $k_D^3 = 4\pi^2\alpha\hbar c\,\sum n z^2/kT$
and a pair gains $H = C_4 Z_1Z_2\,\alpha\hbar c\,k_D$ with $C_4 = \pi/(3\sqrt3)$ from the screened potential's own
transform. A four-dimensional core holds less than one electron to a screening ball, where that picture overshoots,
so it is bridged to the ion-sphere limit, whose constant comes from the book's shell kernel. Every reaction between
charged nuclei is multiplied by $e^{H/kT}$: proton + proton by {{lpPPlo}}–{{lpPPhi}}. **Light:** a charge answers
light of wavenumber $k$ as $1/k$, so the plasma passes no light below a cutoff, $\omega^2 = c^2k^2 + \mathcal A/k$,
and the Rosseland mean weighs each frequency by the cube of its index (up to ×{{lpOpHi}} at the strongest gravity).
**Checked:** the same code on our Sun gives the textbook weak-screening factor for proton + proton and the textbook
pressure correction [@pols2026]. **Code:** `atom/js/screen.js`, `atom/js/mainseq.js` (`lensPlasma4`),
`fusion/tools/lensplasma.mjs`.

## 7 Ageing a star

**What:** the star's life, hydrogen burnt shell by shell. **How:** the composition lives on {{mNQ1}} points in the
mass, spaced as $q = (j/{{mNQ}})^{1.5}$ to be finer at the centre. Each step burns every shell implicitly at its own
temperature and density; a region the solver finds stirred (convective) burns as one zone, on its shells'
mass-weighted rate constants, so the stirring feeds the centre. Each step is a predictor–corrector (half a step's burning, re-solve, then the whole step at
that half-way star), each burn backward Euler, so first order in the step. **A step is kept only if what the shells
burnt matches what the star radiated to {{mBal}}**, else it is halved, unless halving leaves the mismatch where it was,
which marks it as structural rather than an error of the step (later steps are judged against that level); a run stops
if the mismatch stays above {{mBalMax}} for {{mBalRun}} models in a row. In the structure each shell's energy is a local power law in density
and temperature, refitted until the luminosity settles. Every star is first **settled** ({{mSettle}} years in four
dimensions), so its burning's intermediate nuclei come into balance before the clock starts. Runs checkpoint
themselves and resume. **Checked:** our Sun (section 4): its light against the standard model to its present age, its
central hydrogen's exhaustion against the textbook's. **The energy a contracting core releases**
($\varepsilon_\mathrm{grav}$) is in every run quoted (supplement S4.3.5); it moves our Sun by at most {{egSun}}%, and a step it
fails is re-solved without it. **A stirred core's edge.** Our proxy for Ledoux mixing admits a layer only while its hydrogen
is within 0.02 of the core's own. Repeating the calculation with Schwarzschild's criterion tests sensitivity
to the choice of edge (supplement S4.3.6, `fusion/tools/bracket4.mjs`).
Also left out, as in many first models of ours:
overshoot past the convective edge, element diffusion, rotation and mass loss on the main sequence. **Code:**
`atom/tools/evolve.mjs`; collected by `fusion/tools/ages4.mjs` (each run's finished file or checkpoint, whichever got
further). **Detail:** sections 4.3.1–4.3.6.

## 8 What a star holds, and how it ends

**Held** (computed): each run's last kept profile summed over the star's mass element by element
(`fusion/tools/ash4.mjs`). The last saved profile can precede the last recorded age.

**The current test in section 5.** On the last composition checkpoint, `fusion/tools/cores4.mjs` finds
the outermost shell where hydrogen has dropped by more than 0.05 from its initial central share or elements
heavier than helium exceed 1% by mass. We retain the last profile's stirred edge if it lies farther out.
We multiply this processed mass by the declared growth factor $g$ and compare with the cold limit
{{cLimit}} at $Y_e = 1/2$. [Supplement S5](endmodel.html) follows pure ashes and describes a first collapse model.
How much escapes remains open.

**Earlier return model, frozen in [S6](abundances.html).** The following assumptions belong to the archived
yield calculation in this section and section 9. The star's **processed core** is everything burning has
touched; shell burning afterwards grows it by $g$ = {{mGs}}. A core that stays under the Chandrasekhar mass ends as a
dead remnant, and the star returns its envelope plus a share $w$ = {{mWs}} of the core's ash by winds. A core that
reaches the Chandrasekhar mass explodes and returns everything, its ash burnt as `atom/tools/nuclei.mjs explode` finds:
equilibrium, the rock row (elements 13–23) or unburnt, by how hot each shell gets, for a core at the limit itself.
This ignition assumption depended on an error in the electron pressure (audit F01). On the corrected
sequences the tested ashes from element 8 through 14 stay below their ignition thresholds below the
cold limit. The yields that follow are conditional on the earlier assumption. That calculation's one free number, how far the core expands before the burning
reaches it ($f$ = {{mFs}}), is calibrated on our own exploding white dwarfs; the rock row would take over only at $f$
a hundred to a thousand times larger. Equilibrium's products: 4D nuclear statistical equilibrium (Saha in four
dimensions, ground states, Y~e~ = 0.5) on the Minnesota liquid drop at $s$ = 1.5152 with helium-4 at its computed
binding, at the exploding core's density over $f$ and a declared freeze-out of 5–10 billion K, then β-decay at fixed
mass to the most bound charge, the neutron–hydrogen mass difference ours (0.782 MeV, declared). **Checked:** the same
construction with our textbook drop puts mass 56's stable end at charge 25 (iron is 26; the drop has no pairing
term). **Code:** `fusion/tools/yields4.mjs`, `fusion/tools/nse4.mjs`.

## 9 What the stars give back

**The net yield** $p$: elements past helium returned to the gas, per unit of mass locked away in remnants and in stars
still burning, over a mass function $m^{-\alpha}$ ($\alpha$ = {{mAlphas}}, ours and a top-heavy one) for stars that
end within {{mTgs}} Gyr. It is the standard closed-box measure: with instant recycling the gas's metal share is
$Z = p\ln(1/\mu)$ at gas fraction $\mu$, whatever the pace of star formation. Beside it, one-zone galaxies: gas that
starts primordial forms stars at a rate set by a timescale $\tau$ = {{mTaus}} Gyr, each returning its gas when its life
ends. Both are taken on one mass range, 0.25–2.5 M~Ch~, at every strength: a star lighter than a ladder's lightest is
counted as locked away, since that star already outlives 30 Gyr. Both rest on link 8's declared endings, and a few of
the ladder's stars were cut short of exhaustion and carried on at their last rate (section 4 says how many). **Code:**
`fusion/tools/yields4.mjs`.

## 10 Metals in the gas

**What:** what the stars' elements do to the next stars' opacity. **How:** every ion of elements 4–23 solved by the
book's own atom in four dimensions (a self-consistent field with local exchange); ionization energies as differences
of total energies, each subshell's orbital energy as its absorption edge. The ions' populations by Saha's equation in
four dimensions, $n_{q+1}n_e/n_q = 2(m_ekT/2\pi\hbar^2)^2e^{-I/kT}$, with ionization energies lowered by the plasma
(link 6's bridge). Absorption from each occupied subshell takes the exact hydrogen-like cross-section of its own level
from the book's dipole rate, scaled to the subshell's edge: in four dimensions it falls as the fourth power of the
effective charge, ours as the second. That is why the first stars' light ash matters so little; the rock row's heavier
ions keep inner electrons that still absorb strongly in a star's outer layers. The heavy equilibrium band the exploding
stars return (elements around {{nseAfter}}) takes the same treatment: every ion of elements 113–125 from the same atom
(`fusion/tools/ions3.mjs 4 113-125`), its outer shells n = 5–8 given hydrogen-like shapes like the rest. The atom is
non-relativistic; scaling each level's binding by the hydrogen-like Dirac–Coulomb ratio in four dimensions (at the
level's screened charge, or pessimistically at its mean with the bare nuclear charge) moves the band's opacity effect
by a few per cent at most, since the levels that set a stellar interior's mean opacity are bound by keV, not by the
hundreds of keV where relativity bites. In a second-generation star the band enters the opacity and, as an inert
stand-in (the network's heaviest nucleus, which nothing burns), the composition; the two ways bracket its mass. The ions' free–free is the classical
four-dimensional form; in a star whose composition already holds the ions (their free–free counted with hydrogen's
and helium's), only their bound–free is added. **Checked:** every neutral's first ionization equals the book's periodic table; the scaled
shapes match direct calculation; and the same construction for our world, with Kramers's law in place of the exact
shapes, supplies about half of what OPAL's metals add in the Sun, the missing half being the spectral lines it leaves
out (section 4). **Code:** `fusion/tools/ions3.mjs` (→ `atom/js/iondata4.js`), `fusion/tools/photoshape.mjs`,
`atom/js/metals.js`, `fusion/tools/metals4.mjs`. **Left out:** lines (bound–bound absorption).

**The loop closed, a first look.** A second-generation star is built with the metals in two places, each switchable so
their effects separate: as seed nuclei in the burning network's starting composition (elements up to 16 as their N = Z
isotopes, heavier ones as an inert stand-in) and as a factor on the structure's opacity, tabulated over temperature and
density at the gas's starting make-up and held fixed (`atom/tools/evolve.mjs four … gen2=<held|rock> Z2=<Z>
parts=<seeds,kappa>`; collected by `fusion/tools/gen2.mjs`). With the seeds in, the factor carries only the metals'
bound–free, their free–free already counting in the structure's own.

## How the work is run and kept honest

- **Where it runs.** Serial steps run in a sandbox; anything long, such as aging dozens of stars, runs as batches on
  GitHub's runners, queued in `.github/compute/atom4.json`. Every run's logs and the tools' caches are kept on a data
  branch, `atom4-data`, so any result can be collected again from the files that made it.
- **Every number traced.** The paper's text holds no hand-typed numbers. Each is a token that `papers/p2/build.mjs`
  reads from the committed data or from the code itself; an unknown token, a stale draft, or a result that moves without
  the record being updated stops the build.
- **Every change recorded.** [Supplement S1](stages.html) lists each stage that changed a result, checked one or
  replaced a convention: what it replaced, the runs, the decision rule fixed beforehand, what moved and what held.
- **Our world first.** Each method above is run on our own Sun and nuclei before four dimensions, and its check is
  stated with it. Where a check fails or only half passes, that is reported too (the book's metal opacity, for one).
- **The code.** Everything this paper ran, the data it wrote and the paper's own text and build are released under the
  MIT licence at [tangled.org/morphyxmino.bsky.social/first-stars](https://tangled.org/morphyxmino.bsky.social/first-stars),
  at the paths above and refreshed on every change to them. There `npm test` recomputes every number in the paper from
  that code and data, compares the text with these drafts, and runs the burning network's known-answer test. The aged
  tracks themselves stay on `atom4-data`. The atomic solvers behind paper 1 are mirrored at
  [four-atom](https://tangled.org/morphyxmino.bsky.social/four-atom).
