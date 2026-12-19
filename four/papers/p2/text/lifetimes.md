# Stars that live: how long a four-dimensional star burns, and what a star like our Sun makes

<!-- Paper 4, section 3 (draft): the technical content and methods for figure 2. Every double-braced token is read by build.mjs
     from data/lifetimes.json, fusion/eps4.json or the solvers; write numbers as tokens, never by hand. -->

Section 2 asked which forces let hydrogen burn and set the burning core's temperature by a convention: our Sun's pace,
half the hydrogen in 4.6 billion years, at the network's own reference density. This section replaces that convention
with stars. For each strength $s$ of the nuclear force and each strength $G$ of gravity, it builds the main sequence of
four-dimensional stars, burning by the reaction network of section 2. It asks two questions: does any star burn as
slowly as ours, and what does the centre of the one that matches our Sun turn its hydrogen into? Gravity's strength is
an axis here, {{GList}} times ours; the element results from section 4 on are computed at {{gxG}} of ours, which
chooses it in effect.

## 3.1 Results

**Long-lived stars are generic.** {{nSeq}} main sequences were run, in the adopted mass model. {{nOK}} of them gave {{nStars}} stars from
{{mLo}} to {{mHi}} Chandrasekhar masses, each with the time its core, held at its central temperature and density, takes to burn half
its hydrogen (figure 2a). Lighter stars burn slower, as ours do, by {{decLo}}–{{decHi}} decades across the range at each gravity. The slowest
take up to {{longHi}} Gyr. At $G$ = {{GHi}} × ours the heaviest burn half their core in {{shortYr11}} years. At $G$
= {{GLo}} every star computed takes at least {{minTh23}} Gyr.

**A Sun analogue at almost every point.** Our Sun's own centre, built by the same solver at zero age ({{oTc}} MK,
{{oRho}} g/cm³) and burnt by our measured rates at fixed temperature and density, takes {{oTh}} Gyr to burn half its
hydrogen. The real centre took about 4.6, because a core heats and compresses as it burns (section 3.2.3). So a
four-dimensional star whose zero-age core takes {{oTh}} Gyr is our Sun's analogue, if four-dimensional cores evolve as
ours do. {{nSunAll}} sequences have one inside the masses computed. Its mass, in Chandrasekhar masses at that gravity,
grows as gravity weakens:

| $G$ (× ours) | the analogue's mass ($M_\mathrm{Ch}$) | its centre (MK) |
|---|---|---|
| 10^−11^ | {{sunM11}} | {{sunT11}} |
| 10^−14^ | {{sunM14}} | {{sunT14}} |
| 10^−17^ | {{sunM17}} | {{sunT17}} |
| 10^−20^ | {{sunM20}} | {{sunT20}} |
| 10^−23^ | above {{mHi}} | — |

Where none is found at stronger gravity ({{noSunAt}}), the solver's sequence starts at {{noSunMin}} $M_\mathrm{Ch}$ or more
and every star in it burns its core within {{noSunMax}} Gyr: the analogue lies below the masses computed, not outside
the window. At $G$ = {{GLo}} it lies above them. The solver found no first star for {{failAt}}.

**What the analogue burns to** (figure 2b; each centre run through the network to the end of its hydrogen at its own
temperature and density):

- {{nBPast}} climb **past helium**, to elements {{ZPastLo}}–{{ZPastHi}}, at {{TBPast}} MK: every analogue at
  $s \le$ {{sPastAll}}, and at $s$ up to {{sPastMax}} from $G$ = {{pastFromG}} down, where gravity is weaker. At our world's
  strength, $s$ = {{ourS}}, the centre runs at {{s15T}} MK at $G$ = {{s15G}}; at 10^−17^ it ends as {{s15top17}}.
- {{nBHe}} make **helium**, at {{TBHe}} MK: every analogue from $s$ = {{sHeAll}} up, and $s$ {{sPastAllNext}}–{{sPastMax}}
  where gravity is strong.

None strands as helium-3. On the present network helium-3 swallows an electron and ends as helium-4 (section 2), so the
centres that stopped at helium-3 before the capture was added now make helium, and centres just past the helium line
keep less of their core past helium: at $G$ = 10^−17^ the analogues at $s$ = 1.6 and 1.65 end {{past16pc}}% and
{{past165pc}}% past helium.

On the network before helium-3's capture, the book's two mass models (the adopted one and Brink's grid, run where they
once differed, $s \le 1.6$) gave the same outcome at all {{nPairs}} points where both found an analogue, its mass
differing by at most {{dmMax}}, as section 2's bound on the ceryllium cycle predicts. The grid model cannot be rebuilt
(section 2), so the sequences on the present network are the adopted model's alone.

**Real cores are less dense than the convention's.** The network's reference density is {{rhoRefLo}}–{{rhoRefHi}}
kg/m⁴ over 10–50 MK. The analogues' centres lie at {{rhocLo}}–{{rhocHi}}, near it at the strongest gravity and
thinning as gravity weakens. A thinner core must be hotter to burn at the same pace, so weak gravity pushes figure 1's
pattern towards burning further: the climb past helium reaches higher strengths.

**Burning steep enough for convective cores, without a CNO cycle.** In our Sun, the pp chains' rate rises with
temperature about as $T^{ {{nuPP3}} }$ and the CNO cycle's as $T^{ {{nuCNO3}} }$ (computed from our measured rates the same way as
below; the textbook values are $T^4$ and $T^{18}$ [@pols2026]). The steep CNO cycle is what gives our stars above about {{oqOn}} solar masses a convective core:
{{oq25}} of the mass at 2.5 solar masses, {{oq5}} at 5. Four dimensions has no cycle, but where the network climbs
past helium its captures are as steep. A fresh core's rate rises as $T^{ {{nuPP4}} }$ where the pp chains carry it,
and as $T^{ {{nuHot4}} }$ above 18 MK at $s$ = {{ourS}}, where the climb does; at $s = 1.85$, which never climbs, it
stays at $T^{ {{nuHot85}} }$. At $G$ = 10^−17^ the heaviest star computed ({{mTop}} $M_\mathrm{Ch}$) has a convective
core of {{qcc15}} of its mass at $s$ = {{ourS}}, {{qcc155}} at 1.55 and {{qcc185}} at 1.85. Four dimensions' adiabatic
gradient is 1/3 against our 2/5, so convection starts more easily. Light stars show small, noisy convective centres
({{lowQ}} of the mass from 0.5 $M_\mathrm{Ch}$ up at 10^−17^), where ours have none. These are zero-age cores, and
$\bar\varepsilon$ is a mean over the first half of the hydrogen, so a core's sensitivity before its catalysts build up
is not resolved.

![**Figure 2. Four-dimensional stars that live.** (a) The time a star's core, held at its zero-age central temperature
and density, takes to burn half its hydrogen, against the star's mass in Chandrasekhar masses, at $G$ = 10^−17^ × ours,
one line per strength $s$. Dashed grey: {{oTh}} Gyr,
our zero-age Sun's core computed the same way; dotted: 4.6 Gyr. (b) For each $G$ and $s$, the star whose core takes
{{oTh}} Gyr, coloured by what its centre burns its hydrogen to (number: its central temperature, MK); open circles:
the analogue lies outside the masses computed.](../figures/lifetimes.svg)

## 3.2 Methods

### 3.2.1 The network as an energy law

The network of section 2 knows each rate relative to proton + proton's at a reference density; a star needs energy per
kilogram per second at its own density. The two meet through proton + proton itself. Its absolute four-dimensional
rate is $\langle\sigma v\rangle = \tilde S\, c\, (\hbar c)^3 I(T) / (2\mu^2 (kT)^2)$: $\tilde S$ our $p + p$'s nuclear
factor (carried), $I(T)$ the barrier integral through the same 4 fm barrier the network uses, times the computed nuclear
overlap and four dimensions' weak factor as the network carries them. The network's own $p + p$ rate is
$k_{pp}(T) = n\langle\sigma v\rangle$ at its reference density, so
$\rho_\mathrm{ref}(T) = m_u k_{pp,\mathrm{net}}(T)/\langle\sigma v\rangle(T)$, and running the network at
$\rho/\rho_\mathrm{ref}(T)$ is burning at density $\rho$. Every four-dimensional two-body rate shares the
$1/(\mu^2 (kT)^2)$ form, so one $\rho_\mathrm{ref}(T)$ serves them all. On a grid of {{epsNT}} temperatures ({{epsTLo}}–{{epsTHi}} MK, {{epsPerDec}} a decade) by {{epsNR}}
densities ({{epsRLo}}–{{epsRHi}} kg/m⁴), a fresh primordial core (hydrogen 0.75, helium-4 0.25 by mass) burns at fixed
$T$ and $\rho$ until half its hydrogen is gone. That gives the half-life $t_{1/2}$ and the mean energy rate over it,
$\bar\varepsilon$: the loss of atomic rest mass over $t_{1/2}$, with the catalysts built up as they are in a real
core. The neutrinos' share is not taken off; in our pp chains it is about 2%. The weak coupling is the electron-matched
$G_4 = G_F/m_e$ throughout.

### 3.2.2 The star

Each star is a zero-age main-sequence model in four dimensions, solved by shooting from the centre and the surface to
meet at a fitting mass, with Newton's method on the central pressure and temperature, the radius and the luminosity.
Its parts:

- **the gas:** ideal ions; Fermi–Dirac, relativistic electrons; light pressing $u/4$ with $u = aT^5$;
- **transport:** radiation, or convection at the adiabatic gradient $2/(d+2)$ wherever radiation cannot carry the flux;
- **opacity:** scattering by free electrons through the lens vacuum ($\kappa \propto 1/T$), plus classical free–free
  absorption from the pinned charge law, at its central value (factor 1 of a 0.5–2 band);
- **gravity:** pinned $1/r$, which has no shell theorem, so the pull at each radius is summed over the whole profile
  and iterated until it settles;
- **the photosphere:** at optical depth 2/3.

The burning is $\bar\varepsilon(T,\rho)$ from 3.2.1, interpolated in the logarithms. The convective core is the mass
inside the innermost point where the temperature gradient falls below the adiabatic one. Each sequence starts from one
Chandrasekhar mass at that $G$ (the four-dimensional limit for a white dwarf of two nucleons per electron) and walks
in mass from there. Where the walk cannot start from the diffusion estimate it falls back to a grid of central
temperatures.

### 3.2.3 The Sun analogue

A star's core half-life at fixed central conditions is not its lifetime. The core heats and compresses as hydrogen
turns to heavier nuclei, and burns faster. The solver builds zero-age stars only, so the comparison is made at zero age
on both sides. Our own zero-age Sun from the same solver ({{oTc}} MK, {{oRho}} g/cm³), burnt by REACLIB [@cyburt2010]
at fixed $T$ and $\rho$, halves its hydrogen in {{oTh}} Gyr. The real centre has done it in about 4.6. The analogue is
the four-dimensional star whose zero-age core takes the same {{oTh}} Gyr, found by interpolating $\ln t_{1/2}$ in
$\ln M$ between the two stars around it. This assumes that four-dimensional cores evolve by the same factor as ours;
it is declared, not computed. The 4.6-Gyr star is kept beside it in the data.

The analogue is a chosen stand-in, not our Sun's counterpart. Our Sun is not a first-generation star: it formed from
gas earlier stars had enriched, and its metals help set its light and its life. These analogues are primordial. The
four-dimensional star that answers to our Sun would be one born later, from enriched gas, round which a planetary
system like ours forms; which star that is sits downstream of the planetary systems and of the molecules that would
make a world like ours, and is left open. Here "Sun analogue" means only the declared first-generation star above, a
fixed point to compare strengths and gravities by.

### 3.2.4 What a centre burns to

The analogue's centre, at its own $T$ and $\rho$, is run through the network until its hydrogen is gone. It is classed
by its main product: helium-3 or helium-4 if either is more than half the mass, past helium if nuclei of mass 8 and
up are. This is section 2's run, with the star's own conditions in place of the convention's.

### 3.2.5 Temperature sensitivity

The exponent $\nu = -d\ln t_{1/2}/d\ln T$ of a fresh core's half-life at fixed density. For four dimensions it comes
from the 3.2.1 table at $10^{16}$ kg/m⁴, differenced across two grid steps. For ours it comes from REACLIB at our
zero-age centre's density, over a 10% step: hydrogen and helium alone for the pp chains at 15 MK, and our Sun's
carbon, nitrogen and oxygen at 20–30 MK for the CNO cycle. Where the energy per reaction stays fixed, $\nu$ is the
exponent of $\varepsilon \propto T^\nu$.

### 3.2.6 What is computed, carried and chosen

| | status | from |
|---|---|---|
| the burning, its energy and its temperature sensitivity | computed | section 2's network; $p + p$'s absolute rate |
| $p + p$'s nuclear factor $\tilde S$ | carried | ours, through 4D's barrier |
| the star's structure, gas, transport | computed | the solver, pinned gravity |
| opacity | computed, one value of a band | lens-vacuum scattering, classical free–free |
| composition | chosen | hydrogen 0.75, helium-4 0.25; no metals |
| the Sun analogue | calibrated on ours | zero-age $t_{1/2}$ = ours'; cores evolving as ours assumed |
| $G$, $s$ | chosen | the axes; $G_4$ electron-matched |
| what happens after zero age | not computed | — |

### 3.2.7 Checks on our own world

| | computed | textbook value |
|---|---|---|
| pp chains' $\nu$ near our Sun's centre | {{nuPP3}} | 4 [@pols2026, eq. 6.51] |
| CNO cycle's $\nu$ at 20–30 MK | {{nuCNO3}} | 18 for simple estimates; from 23 at 10 MK to 13 at 50 MK [@pols2026, §6.4.1] |
| the lightest star with a convective core | {{oqOn}} $M_\odot$ | 1.2 $M_\odot$ on the zero-age main sequence [@pols2026, §9.2.2] |

### 3.2.8 Reproducing it

`node four/fusion/tools/eps4.mjs` writes the energy law `fusion/eps4.json`, about 90 minutes a strength (run strengths in
parallel with `ONLY=<s,…> PART=<file>` and join with `MERGE=<files>`). `node four/atom/tools/mainseq.mjs net <G> <s> ladder 1`
builds one sequence, 5–25 minutes each; the {{nSeq}} ran as the runner's `lifetimes-he3-2`.
`node four/fusion/tools/lifetimes4.mjs <their directory>` (with `OURS=<mainseq.mjs ours's output>`) writes
`data/lifetimes.json`, `node four/papers/p2/figures/lifetimes.mjs` draws figure 2, and `node four/papers/p2/build.mjs`
fills this text. The two mass models' last comparison is kept in `data/massmodels.json`.
