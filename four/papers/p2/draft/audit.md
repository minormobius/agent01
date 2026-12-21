# Audit sheet: what to reproduce, and what would count as agreement

<!-- Paper 4's audit sheet. Every double-braced token is read by build.mjs (auditNumbers() for the inputs the problems
     state, the paper's own tokens for what we found); write numbers as tokens, never by hand. Built to draft/audit.md
     and draft/audit.html with the sections. -->

For an independent auditor with their own code and their own machine. Each item is a self-contained problem, the
numbers we got, and the tolerance within which we would call it reproduced. Items are ordered by how much the paper
leans on them. **A1 is what every later number sits on**: each star in the paper is computed at the strength it finds. **A10 is what the paper's ending rests on** (added
2026-12-20; an hour or two): the pure ashes tested from element 8 through 14 stay below ignition on the calculated subcritical sequences. A3, where
four-dimensional explosions would put the heavy elements, was the headline until the ignition behind it was withdrawn;
it now serves the frozen supplement S6. A1, A2, A3, A7, A8 and A9 are cheap (seconds to minutes). A8, added 2026-12-13, decides one nucleus: whether four-dimensional helium-3
lives, which sorts a third of section 2's map. A4 and A5 take a few hours of a model you may already have. A6 cannot be redone
without rebuilding the four-dimensional star; it says what to run of ours and what would overturn the paper.

This page is generated (`node four/papers/p2/build.mjs` from `text/audit.md`): its numbers are read from the same data
files and code as the paper's, and the inputs each problem states are read from the code that ran. Please report the
numbers you get, not only pass or fail, and anything in a problem statement that was ambiguous. Our code and data, to compare against
once you have your own numbers, are at [tangled.org/morphyxmino.bsky.social/first-stars](https://tangled.org/morphyxmino.bsky.social/first-stars) (MIT).

Conventions throughout: $\hbar = c = 1$ where a formula says so; energies in MeV, lengths in fm, $\hbar^2/m_N$ =
41.47106 MeV fm$^2$ for every nucleon (proton and neutron alike); "four dimensions" is four dimensions of space. The
strength $s$ multiplies the attractive terms of a nucleon force borrowed from our world (A1); $G_4$ is the weak coupling
(A2); $G$ is gravity's strength in multiples of ours. The book's names for four-dimensional elements (ceryllium,
oitrogen, gluorine) are paper 1's; where a problem needs one it gives the nucleus by charge and mass, Z-A.

## The audit of 2026-12-03 {#audit-2026-12-03}

Astra's first independent audit reproduced A1, A2, A3's calculation, A7 and A4's single helium-4, and found six
problems. Its verdict: do not freeze the explosion and abundance conclusions. What each finding is, and where it stands:

**F01 (blocking): the electron pressure capped silently near the limit. Fixed in code; its consequences are open.**
The pressure solver bracketed the electrons' chemical potential only up to 50 $m_ec^2$. A core at the density we quoted
for ignition (~7 × 10^27^ kg/m⁴, Fermi momentum ~52 $m_ec$) lies past that, so the pressure was capped, and the core's
temperature, solved from $P_c = n_ikT + P_e$, read the missing pressure as heat. The solver now widens its bracket,
refines its quadrature and throws if it cannot match the density (ATOM⁴ selftest 54b holds cold degeneracy to 0.2% at
Fermi momenta 40–200 $m_ec$ and continuity across the old edge); every ordinary star's pressure is unchanged bit for bit.
The original correction used a preliminary temperature estimate, superseded by [A10](#a10).
The calculated sequences for pure elements 8–14 stay below their assumed ignition thresholds below the cold
limit. Lighter ash can ignite there. Hot equilibria can persist above the limit. The old explosion shares, yields
and second-generation mixture depend on the withdrawn ignition and remain conditional in [S6](abundances.html).

**F02 (high): the gas's composition in the four-dimensional equation of state. Fixed in code (2026-12-04); the Ledoux column rerun (2026-12-06), Schwarzschild's (2026-12-08).** Every non-proton charge up to 2
is counted as helium-4, the electron fraction is always $(1+X)/2$, and the heavy charge is passed where a mass fraction
is expected; the density solve can return without a bracket. The four-dimensional stars now carry $Y_e$ and $Y_\mathrm{ion}$ counted species by
species (the opacity's electron count too), and the density solve widens its bracket instead of returning an unsolved
guess. Measured on the final tracks' profiles, the old counting was at most about 2% off in density in the heavy-ash
cores near our strength, and 6–20% off in the helium-3 layers of stars at $s$ ≥ 1.65. Every four-dimensional star has
been rerun on Ledoux's edge with the corrected code (runs evolve4-30 to -30g, the last star carried on in evolve4-31b): the helium-3 stars live 10–29% longer to
exhaustion, the stars near our strength 1–7%, the rest within about 1%, and all twelve of the earlier tracks' stops
recur at the same central hydrogen. Section 4's ages and held ash are from these tracks (the ledger's stage
"audit"). Schwarzschild's column is rerun the same way (evolve4-31 to -31h, tag f02s), and the edge comparison is redone on it: Ledoux is still the shorter side wherever the two differ, and the stars it moves by more than 2% were 18 of 45, as before; four of the earlier Schwarzschild stops recur at the same central hydrogen (G 10^−17^, s 1.5152, 1.0 M~Ch~ at 0.0551 against 0.0550), and its one runaway (G 10^−17^, s 1.65, 2.0 M~Ch~) does not. Four stars whose Ledoux runs stop were still burning on Schwarzschild when the rerun ended (G 10^−17^, s 1.5152, 0.78 M~Ch~ at central hydrogen 0.176, just short of the earlier stop at 0.175, and 1.25 M~Ch~ at 0.027; s 1.55 at G 10^−11^ and 10^−14^ at 0.038 and 0.008): their Schwarzschild lives are lower bounds, and none enters the comparison. The second generation and the explosion chain are not rerun (the latter is blocked by
F01).

**F03 (high): "Ledoux" is a stand-in. Text corrected; the criterion itself is not implemented.** The rule that runs
holds a layer out of the stirred core when its hydrogen differs from the core's by more than 0.02. Section 4 now says
so, and no longer claims the two criteria bracket semiconvective mixing; the gap between them is read as a sensitivity.

**F04 (medium): the burning is first order. Text corrected.** Each burn is backward Euler inside a predictor–corrector,
so the scheme is first order in the step; supplement S4.3.3 and the methods page said second order.

**F05 (medium): the energy books' tolerance is a target, not a bound. Text corrected; per-run accounts to publish.** A
step is held to 0.3% unless the mismatch is structural, and a run stops only after 10 models in a row
past 8%; both pages now say so. Publishing each run's books is to do.

**F06 (medium): the collectors rejected the final runs' file names. Fixed.** `ages4.mjs` and `yields4.mjs` now read a
run by the metadata in its file (`fusion/tools/runset.mjs`), take `criterion=`, and stop on an empty set, mixed criteria
or the same star twice. The committed tables were collected from renamed copies and are unaffected.

**Referee questions.** The abstract's "no cycle … at any strength" is narrowed to the route computed, in the adopted
model. "None of these moves the main finding" is withdrawn from section 6. Still open: a timescale check for $Y_e$ = 0.5
and no electron captures in the core; carrying OPAL's band (a calculation, not a measurement) through to the lives; and
the fixed $\nabla_\mathrm{ad}$ = 1/3.

---

## A1. The strong window: two nucleons in four dimensions

**Problem.** Two nucleons in four dimensions of space, in an s-wave, interacting through the Minnesota force
[@thompson1977] with its attraction multiplied by $s$ ($r$ in fm, $V$ in MeV):

- triplet (the deuteron's channel): $V_t(r) = 200\,e^{-1.487 r^2} - s \cdot 178\,e^{-0.639 r^2}$
- singlet (the dineutron's): $V_s(r) = 200\,e^{-1.487 r^2} - s \cdot 91.85\,e^{-0.465 r^2}$

In $d$ dimensions, with $u = r^{(d-1)/2} R$, the radial equation is

$$-\frac{\hbar^2}{m_N}\,u'' + \left[\frac{\hbar^2}{m_N}\,\frac{(d-1)(d-3)}{4r^2} + V(r)\right] u = E\,u ,$$

so in four dimensions the s-wave carries a barrier $\tfrac34\,\hbar^2/(m_N r^2)$ that ours does not. No Coulomb force. Find

(a) $s_d$, the smallest $s$ at which the triplet has a bound state;
(b) $s_\oplus$, the $s$ at which the triplet binds by our deuteron's 2.2246 MeV;
(c) $s_{nn}$, the smallest $s$ at which the singlet has a bound state;
(d) the $s$ at which the triplet binds by $(m_n - m_p) + m_e$ = 1.804 MeV (proton + proton's positron route opens) and
by $(m_n - m_p) - m_e$ = 0.782 MeV (the electron-capture route);
(e) the triplet's binding just below $s_{nn}$.

**Check on ours first.** The same problem with $d = 3$ gives 0.8205, 1.0010 and 1.0888 for (a)–(c): the force
binds our deuteron as measured at $s$ = 1.0010 and leaves our dineutron unbound at $s$ = 1, as it was fitted to.

**What we found** (`atom/js/nuclear.js`, `window` and `deuteron`; finite differences at $h$ = 0.01 fm to 80 fm, every
eigenvalue by Sturm bisection, each edge by bisection in $s$):

| | (a) $s_d$ | (b) $s_\oplus$ | (c) $s_{nn}$ | (d) positron route | (d) electron capture | (e) binding at $s_{nn}$ |
|---|---|---|---|---|---|---|
| four dimensions | 1.4002 | 1.5152 | 1.8909 | 1.4984 | 1.4516 | 16.5 MeV |

**Agreement:** each $s$ within 0.002; (e) within 0.3 MeV.

**It would overturn the paper** if $s_{nn} \le s_d$ (no strength binds the deuteron without also binding two like
nucleons, so no slow weak step paces hydrogen burning), or if $s_\oplus$ fell outside $(s_d, s_{nn})$: every star,
explosion and galaxy past section 2 is computed at $s$ = 1.5152.

**The shape is a borrowing, and the numbers belong to it.** Malfliet and Tjon's force [@malfliet1969] (MT-III and MT-I),
fitted to the same scattering, gives 1.2292, 1.2986 and 1.4993 for (a)–(c). The window exists on both,
and on both the strength that binds the deuteron as ours sits inside it, but it is narrower on Malfliet–Tjon's
($s_{nn}/s_d$ = 1.22 against Minnesota's 1.35). The paper quotes every strength on Minnesota's shape. A
third shape fitted to our scattering would test how much "narrow" depends on the borrowing.

**Audit status:** reproduced (Astra, 2026-12-03). The edges move with the box: at $R$ = 160 fm they come out 1.39988 and 1.89029, so quote them to the box used.

## A2. The first minutes: where half the hydrogen survives

**Problem.** Fermi's contact theory in $d$ = 4 with coupling $G_4$ (MeV$^{-3}$). With $\hbar = c = 1$ and $\Omega_4 = 2\pi^2$
the area of the unit sphere, the rate per neutron of $n + \nu \to p + e^-$ and $n + e^+ \to p + \bar\nu$ in a thermal
bath at temperature $T$ is

$$\Gamma_{np}(T) = \frac{G_4^2\,|M|^2\,\Omega_4^2}{(2\pi)^7} \int_0^\infty \big[\,I_\nu(E) + \theta(E - m_e)\, I_{e}(E)\,\big]\, dE ,$$

$$I_\nu(E) = E^3 f(E)\; p(E{+}Q)^2\, (E{+}Q)\, \big[1 - f(E{+}Q)\big],$$

$$I_{e}(E) = p(E)^2\, E\, f(E)\; (E{+}Q)^3\, \big[1 - f(E{+}Q)\big],$$

with $f(E) = 1/(e^{E/T} + 1)$ (no chemical potentials), $p(E) = \sqrt{E^2 - m_e^2}$, $Q = m_n - m_p$ = 1.29333236 MeV,
$m_e$ = 0.51099895 MeV, and the free neutron's $|M|^2 = |V_{ud}|^2 (1 + 3 g_A^2)$ with $|V_{ud}|^2$ = 0.94741 and $g_A$ =
1.2754. $I_\nu$ is the neutrino's capture ($E$ its energy), $I_e$ the positron's ($E$ its total energy).
The reverse rate is $\Gamma_{pn} = \Gamma_{np}\, e^{-Q/T}$. The clock is $t = t_1\,(1\ \mathrm{MeV}/T)^{5/2}$, the
radiation-dominated law in four dimensions, with $t_1$ free. Integrate the neutron fraction,
$dX/dt = -\Gamma_{np} X + \Gamma_{pn}(1 - X)$, from equilibrium at high temperature until it stops changing.

(a) For each clock $t_1$ = 0.01, 0.1, 1, 10, 100 s, find the $G_4$ at which the frozen $X$ is 1/4. If no neutron decayed before
deuterium forms, every neutron would end in helium-4 and that is where half the hydrogen survives. Quote
$\log_{10}(G_4/G_\mathrm{ref})$ with $G_\mathrm{ref} = G_F/M_W$ = 1.45 × 10^−16^ MeV$^{-3}$ ($G_F$ = 1.1664 × 10^−11^ MeV$^{-2}$,
$M_W$ = 80377 MeV).

(b) The free neutron's lifetime in four dimensions, from
$\Gamma = G_4^2\, m_e^7\, |M|^2\, \Omega_4^2\, f_4(W_0)/(2\pi)^7$ with $f_4(W_0) = \int_1^{W_0} p^2\, W\,(W_0 - W)^3\, dW$
($W$ and $p$ the electron's energy and momentum in units of $m_e$, $W_0 = Q/m_e$, no Fermi function), at
$G_4 = G_F/m_e$; and the same formula in three dimensions ($f_3 = \int p\, W (W_0 - W)^2 dW$, $\Omega_3 = 4\pi$,
$(2\pi)^5$, $m_e^5$) at $G_F$.

**What we found** (`atom/js/weak.js`, `neutronFraction` and `neutronLife`; `atom/js/bbn.js`):

| clock $t_1$ (s) | 0.01, 0.1, 1, 10, 100 |
|---|---|
| edge, $\log_{10} G_4/G_\mathrm{ref}$ | 5.43, 4.93, 4.43, 3.93, 3.43 |

A slope of 0.500 decades of $G_4$ per decade of clock; the freeze-out temperature at the edge is 1.18 MeV
($Q/\ln 3$ = 1.18). Our edge is where helium $Y = 1/2$ with the neutron's decay up to the deuterium bottleneck
included, on the plane's grid and interpolated linearly in $\log G_4$. At the edge the neutron lives 6
days, far longer than that wait, so (a)'s $X = 1/4$ should land on it within the tolerance. (b): 4.2 hours at
$G_4 = G_F/m_e$ (5.20 on the scale above); ours 945 s, against the measured 878.4 s [@pdg2024], the 7% the
missing Fermi function costs.

**Agreement:** each edge within 0.03 decades; the slope within 0.01; lifetimes within 1%.

**It would overturn the paper** if the edges moved by more than about a decade. The paper's statement that hydrogen
outlasts the first minutes only if the weak force is about as strong as ours at the electron's energies rests on where
these edges sit against $G_F/m_e$.

**Audit status:** reproduced (Astra, 2026-12-03).

## A3. The equilibrium band: where four-dimensional explosions put the heavy elements

**Problem.** Nuclear statistical equilibrium in four dimensions, ground states only.

- **Species:** free neutrons and protons; helium-4 with binding 73.06 MeV; and every $(Z, A)$ with
  $5 \le A \le 900$ and $|Z - A/2| \le A/6$ whose binding from the liquid drop
  $$B(A, Z) = a_v A - a_s A^{3/4} - a_c\,\frac{Z(Z-1)}{A^{1/4}} - a_a\,\frac{(A - 2Z)^2}{A}$$
  is positive, with $a_v$ = 90.424, $a_s$ = 151.066, $a_c$ = 0.7343 and $a_a$ = 84.453 MeV. (In four dimensions
  a nucleus's volume grows as $R^4$, so its surface goes as $A^{3/4}$ and its radius as $A^{1/4}$.)
- **Abundances:** $n_i = A^{2}\, 2^{-A}\, n_Q^{\,1-A}\, n_p^{Z} n_n^{N}\, e^{B_i/kT}$, with
  $n_Q = (m_u kT/2\pi\hbar^2)^{2}$, a number per m$^4$ (Saha's equation in four dimensions; $2^{-A}$ is the free
  nucleons' spin weight, each nucleus in its ground state with weight 1).
- **Constraints:** mass density $\rho = m_u \sum A\,n_i$ and $Y_e$ = 0.5 ($\sum Z n_i = \sum N n_i$; no electron captures).
- **Conditions:** $\rho = \rho_\mathrm{ign}/f$ with $\rho_\mathrm{ign}$ = 6.93 × 10^27^ kg m$^{-4}$ and $f$ = 30 and 100;
  $T$ = 5, 7, 10 GK. Six conditions.

For each, report the share of the mass in nuclei with $A \ge 5$ and the band of charge holding the middle 80% of that
mass (10th to 90th percentile of $Z$, by mass). Then take each mass number to the charge that minimizes
$M(A, Z) = -B(A, Z) - Z \times 0.782$ MeV (β-decay at fixed $A$; 0.782 MeV is our $m_n - m_H$) and report the band again.

**Check on ours first.** The same construction with a textbook three-dimensional drop puts mass 56's stable end at
$Z$ = 25 (iron is 26; the drop has no pairing term).

**What we found** (`fusion/tools/nse4.mjs` → `data/nse4.json`): in all six conditions essentially all the mass is in
nuclei past helium. The middle 80% lies at $Z$ = 132–139 and $A$ = 253–290, and after β-decay at $Z$ =
116–122. The decay releases about 1.5 MeV per nucleon.

**Agreement:** each band's edges within 2 in $Z$; the mass range within 10 in $A$.

**It would overturn the paper** if equilibrium at these conditions left most of the mass as nucleons and helium-4, or
landed below about $Z$ = 100: the abstract's band of very heavy elements, the galaxy's metals (A7) and the second
generation's opacity all rest on it.

**Not tested here:** the drop's coefficients (from four-dimensional nuclear matter with a three-nucleon force of range
1.4 fm; other ranges move the band from about element 100 to 250, which the paper declares) and $\rho_\mathrm{ign}$ (the
density at which a core at the four-dimensional Chandrasekhar mass reaches its ash's ignition temperature, which needs
A6's star).

**Audit status:** the calculation reproduces (Astra, 2026-12-03), but its physical input is withdrawn: the ignition density came from the capped electron pressure (F01, below). `nse4.mjs` now stops with that reason rather than run on it. Blocked until the stars' ending is modelled.

## A4. No cycle like our CNO cycle: the free-cluster bound

**Problem.** Brink's model of helium-4 clusters [@brink1966] in $d$ dimensions. Each cluster's nucleons share one
Gaussian orbital $\phi_R(r) = (2\nu/\pi)^{d/4} e^{-\nu (r - R)^2}$ about its centre $R$. A nucleus is the Slater
determinant of all its nucleons, so the Pauli principle is exact. The force is Minnesota's with an exchange mixture,
$[V_R + \tfrac12(1 + P^\sigma) V_t + \tfrac12(1 - P^\sigma) V_s] \cdot \tfrac12[u + (2 - u) P^r]$, the three Gaussians
of A1 with $V_t$ and $V_s$ multiplied by $s$, plus $e^2/r$ between protons (the charge law is $1/r$ in both worlds). The
centre of mass's $d\,\hbar^2\nu/2m_N$ is subtracted. Take $d = 4$, $s$ = 1.5152, $u$ = 0.938 (set on our beryllium-8)
and $\nu$ = 0.6678 fm$^{-2}$ (the width that minimizes a lone helium-4's energy). Compute

- $E(\alpha)$, one helium-4;
- $E(2\alpha)$, two helium-4s (ceryllium-8), angular-momentum-projected to $J = 0$ and converged in Hill–Wheeler over
  their separation;
- $E(2\alpha + t)$, two helium-4s and a triton (one proton and two neutrons on a third centre): nucleus 5-11, by
  Hill–Wheeler over as many placements of the three centres as you can afford.

Then $Q = E(2\alpha + t) - E(2\alpha) - E(\alpha)$ is the energy released by 5-11 + p → ⁴He + ceryllium-8, the step that
would close a cycle. Any finite basis gives an upper bound on $E(2\alpha + t)$, so it gives an upper bound on $Q$.

**What we found** (`atom/js/brink.js` `freeClusterGCM`; `node four/atom/tools/nuclei.mjs qbound 4 1.5152 960`; $K$
placements, every centre free, drawn at random and screened by each one's own energy): $E(\alpha)$ = −73.93,
$E(2\alpha)$ = −173.31, $E(2\alpha + t) \le$ −262.98 at $K$ = 480 and $\le$ −265.95 at $K$ = 960, so
$Q \le$ −15.7 and $\le$ −18.7 MeV. At $K$ = 480 and $s$ = 1.5152 … 1.85: $Q \le$ −15.7, −20.6, −27.9, −35.5, −43.5, −51.8, −60.5, −69.5 MeV. Ours ($d = 3$,
$s$ = 1, $\nu$ = 0.3030): $E(\alpha)$ = −24.69, $E(^8\mathrm{Be})$ = −49.29, $E(^{11}\mathrm{B}) \le$ −61.73,
so $Q(^{11}\mathrm{B} + p \to 3\alpha) \le$ 12.25 MeV, against the measured 8.59: a bound above the truth, as it
must be.

**Agreement:** $E(\alpha)$ and $E(2\alpha)$ within 0.05 MeV; a better-converged $E(2\alpha + t)$ below ours, so $Q$ at
or below −18.7.

**It would overturn the paper** if a converged $Q$ came out positive anywhere in $s$ = 1.5152–1.85. Primordial helium
would then make its own catalyst (two helium-4s bind as ceryllium-8, and protons climb from there to 5-11) and get it
back, a cycle needing no earlier stars. The paper's statements that no such cycle exists, and that the hottest cores
climb past helium instead, would fall. A calculation beyond Brink's model with the same force would be the stronger
test: on ours the bound sits 3.7 MeV above the measured $Q$, so this model's own error is several MeV.

**Audit status:** the single helium-4's energy reproduced (Astra, 2026-12-03); the bound itself not yet redone.

## A5. Our Sun on the machinery that ages every star

**Problem.** In your own stellar evolution code, evolve 1 M☉ from the zero-age main sequence with:

- $Z$ = 0.02, the initial hydrogen $X_0$ chosen so the luminosity is L☉ at 4.57 Gyr (as standard solar models set their
  helium);
- opacity in cm$^2$ g$^{-1}$ ($\rho$ in g cm$^{-3}$, $T$ in K), electron scattering and Kramers' free–free and
  bound–free laws (guillotine factor 10), no tables:
  $$\kappa = 0.2(1 + X) + \left[3.68 \times 10^{22}(1 - Z) + 4.34 \times 10^{24} Z\right](1 + X)\,\rho\,T^{-7/2};$$
- ideal ions, Fermi–Dirac electrons and radiation, no Coulomb correction to the pressure;
- the pp chains and the CNO cycle at REACLIB's rates [@cyburt2010], with weak screening;
- where radiation cannot carry the flux, the adiabatic gradient (no mixing-length theory); the photosphere at optical
  depth 2/3;
- no diffusion, no overshoot, no rotation, no mass loss.

Report $X_0$; the centre's temperature, density and hydrogen at 4.57 Gyr; $L(8\ \mathrm{Gyr})/L(4.57\ \mathrm{Gyr})$; and
the age at which the centre's hydrogen falls to $10^{-3}$.

**What we found** (`node four/atom/tools/evolve.mjs ours 1 0.01 X0=0.687`; `fusion/tools/suncheck.mjs`):
$X_0$ = 0.687; at 4.57 Gyr $T_c$ = 15.73 MK, $\rho_c$ = 126 g cm$^{-3}$ and $X_c$ = 0.365;
$L(8)/L(4.57)$ = 1.53; $X_c = 10^{-3}$ at 9.0 Gyr. For context, the standard models with OPAL and diffusion:
$X_0$ = 0.708, $T_c$ = 15.70 MK, $\rho_c$ = 153, $X_c$ = 0.340, $L(8)/L(4.57)$ = 1.36 [@bahcall2001].

**Agreement:** $X_0$ within 0.01; $T_c$ within 2%; $\rho_c$ within 5%; $X_c$ within 0.02; $L(8)/L(4.57)$ within 0.05;
the exhaustion age within 0.5 Gyr.

**It would overturn the paper** only through A6: every four-dimensional life is aged on this machinery, and our own
world is where it can be checked. A disagreement here at the same inputs would say the machinery is wrong. Our Sun
brightening faster than the standard models after 5 Gyr (12.0% apart at 8 Gyr) is the place we would look first.

**Audit status:** not yet audited.

## A6. The four-dimensional Sun analogues' lives (our code; expensive)

**Problem.** Not self-contained: a four-dimensional star needs the four-dimensional gas, the opacity computed from paper
1's lens vacuum, gravity pinned at $1/r$ with no shell theorem, the network of section 2 and the charge law's plasma.
The methods page states each, and an independent four-dimensional structure code is the test we would most like and
least expect. Short of it, re-run ours: each star is deterministic, and a run on another machine should reproduce its
age to within its step control.

**What we found:** of the 32 Sun analogues, 31 burn half their central hydrogen, in 9.7–153 Gyr.
At $s$ = 1.5152 and $G$ = 10^−14^, 10^−17^ and 10^−20^ of ours: 37, 108, 153 Gyr. On Ledoux's and Schwarzschild's criteria for the
stirred core's edge, 30 of 49 stars agree to 2% and the rest part by up to 52%.

**Agreement:** a re-run's half-hydrogen age within 1%.

**It would overturn the paper** if Sun analogues near our strength burned half their central hydrogen in a few Gyr or
less ("time is not what limits this universe" falls), or if their cores did not climb past helium while burning hydrogen.

**Run:** `node four/atom/tools/evolve.mjs four 1e-17 1.5152 sun grav=1 ledoux=0.02` (hours; it checkpoints and resumes
itself; drop `ledoux` for Schwarzschild's edge). `node four/fusion/tools/ages4.mjs <its directory> criterion=ledoux` collects it.

**Audit status:** not yet audited. (Collecting it once failed on our side: `ages4.mjs` rejected the `-lp-eg-ld0.02` file names the run writes, F06, now fixed; pass `criterion=ledoux`.)

## A7. A galaxy from the star table

**Problem.** One zone of gas, mass 1 at $t$ = 0, hydrogen 0.75 and helium-4 0.25 by mass. Stars form at gas$/\tau$
with $\tau$ = 3 Gyr, on a mass function $dN/dm \propto m^{-2.35}$ over 0.25–2.5 M~Ch~. Primordial gas
flows in at $(A/\tau_\mathrm{in})\,e^{-t/\tau_\mathrm{in}}$ with $A$ = 1 and $\tau_\mathrm{in}$ = 5 Gyr, and gas
flows out, as it is, at 1 times the star formation rate. Each star lives and returns as the table says
(interpolate $\ln$ life and each return linearly in $\ln m$ between its masses). A star born with metals $Z$ returns the
table's products times $(1 - Z)$ plus its born metals unchanged; the gas's metals do not change the stars' lives. The
table is the aged first generation at $s$ = 1.5152 and $G$ = 10^−17^ of ours, under the middle post-main-sequence choice, $g$ = 1.25, $w$ = 3% and $f$ = 30
(each a fraction of the star's mass: what stays in the remnant, then what is returned, by kind; "the band" is the part of what is past helium that is the equilibrium band, A3):

| mass (M~Ch~) | life (Gyr) | end | remnant | hydrogen | helium | past helium | the band |
|---|---|---|---|---|---|---|---|
| 0.25 | 521000 | dies | 0.0395 | 0.7203 | 0.2401 | 0.0000 | 0.0000 |
| 0.5 | 4040 | dies | 0.1332 | 0.6499 | 0.2166 | 0.0002 | 0.0000 |
| 0.7812 | 356 | dies | 0.3740 | 0.4670 | 0.1556 | 0.0034 | 0.0000 |
| 1 | 43.3 | dies | 0.7601 | 0.1713 | 0.0571 | 0.0115 | 0.0000 |
| 1.25 | 16.6 | dies | 0.5390 | 0.3412 | 0.1137 | 0.0060 | 0.0000 |
| 1.6 | 4.15 | explodes | 0.0000 | 0.5197 | 0.1209 | 0.3590 | 0.3580 |
| 2 | 1.49 | explodes | 0.0000 | 0.5260 | 0.1246 | 0.3491 | 0.3482 |
| 2.5 | 0.547 | explodes | 0.0000 | 0.5323 | 0.1281 | 0.3392 | 0.3383 |

Report the gas's mass, $X$, $Y$ and $Z$ at 10 Gyr.

**What we found** (`fusion/tools/galaxy4.mjs` → `data/galaxy4.json`; steps of 0.02 Gyr, 120 bins in $\ln m$, each bin's
stars dying evenly over the lives across its width): gas 0.077, $X$ = 0.695, $Y$ = 0.221, $Z$ = 0.0839.
Helium falls as the metals rise: $\Delta Y/\Delta Z$ = −0.35.

**Agreement:** $Z$ within 10%; $Y$ within 0.005.

**It would overturn the paper** only through the table: this item checks the galaxy's bookkeeping, and the galaxy's
metals follow what the stars return (A3, A6). At this middle choice near our strength the paper has $Z$ = 0.084–0.095 at 10 Gyr; over every declared
galaxy choice (inflow, outflow, mass function, pace, the stars' endings) it spans 0.014–0.51, carried as a band.

**Audit status:** reproduced from the star table (Astra, 2026-12-03), and conditional: every metal it counts comes from explosions that rest on the withdrawn ignition (F01).

## A8. Helium-3 against the triton-like nucleus: does four-dimensional helium-3 capture an electron? {#a8}

*Added 2026-12-13, before section 2's network change is carried through sections 3–5. The decision rule was fixed and
committed before any run (the ledger, S1, "Helium-3's gap computed, not scaled").*

**Problem.** Three particles of equal mass $m_N$ ($\hbar^2/m_N$ = 41.47106 MeV fm$^2$), all distinguishable, in $d$
dimensions of space, every pair interacting through the same central potential ($r$ in fm, $V$ in MeV):

$$V(r) = 200\,e^{-1.487 r^2} - s\left(89\,e^{-0.639 r^2} + 45.925\,e^{-0.465 r^2}\right),$$

the average of A1's triplet and singlet. This is the book's mass-3 force: helium-3 (two protons and a neutron) and the
triton-like 1-3 (one proton, two neutrons) with the Coulomb force left out, the same problem since the force is
charge-symmetric. Its ground state has no nodes, so it is a bosonic three-body problem. Find, for the internal motion,

(a) the ground state's energy $E$, at $d$ = 3, $s$ = 1 (ours), and at $d$ = 4 and the network's eight strengths
$s$ = 1.5152, 1.55, 1.6, 1.65, 1.7, 1.75, 1.8, 1.85;

(b) $E_C = \langle e^2/r_{12}\rangle$ in that ground state, with $e^2$ = 1.43996 MeV fm (ours' $\alpha$ in both
worlds; under the pinned law the four-dimensional Coulomb energy is also $e^2/r$). That is the protons' Coulomb energy
in helium-3, to first order, for point protons;

(c) the gap $g_4 = 0.764\ \mathrm{MeV} \times E_{C,4}/E_{C,3}$, carrying ours' measured $B(^3\mathrm{H}) - B(^3\mathrm{He})$
(AME2020: 8.4818 − 7.7180) as the Coulomb energy's ratio, and $Q = g_4 - (m_n - m_H)$ with $m_n - m_H$ = 0.782 MeV.
Where $Q > 0$, a four-dimensional helium-3 atom (or a helium-3 nucleus in a plasma) captures an electron,
$^3\mathrm{He} + e^- \to$ 1-3 $+ \nu$.

**Check on ours first.** At $d$ = 3, $s$ = 1, (b) is our helium-3's point Coulomb energy. The averaged force is the book's
approximation and underbinds our triton: (a) comes out near −6.9 MeV, against 8.48 measured (Minnesota's force with its
spin dependence kept binds about 8.4). The same approximation holds in both worlds, and the gap is taken as a ratio.

**What we found.** Two methods. The Monte Carlo the network's mass-3 bindings come from (`atom/js/nuclear.js` `fixedNode`,
diffusion Monte Carlo, two seeds, $E_C$ as the extrapolated estimate 2·mixed − trial), and a stochastic variational
calculation (`fusion/tools/he3gap4.mjs svm`, 150 correlated Gaussians, every matrix element analytic in $d$; its $E$ is an
upper bound, its $E_C$ an expectation value in its eigenvector). Energies in MeV:

| $s$ | $E$, Monte Carlo | $E$, variational | $E_C$, Monte Carlo | $E_C$, variational | gap, Monte Carlo (the rule's decision) | gap, variational (adopted) | $Q$, Monte Carlo | $Q$, variational (adopted) |
|---|---|---|---|---|---|---|---|---|
| ours ($d$ = 3, $s$ = 1) | −6.605 ± 0.101 | −6.895 | 0.7868 ± 0.0035 | 0.7380 | (0.764) | (0.764) | | |
| 1.5152 | −16.351 ± 0.033 | −16.428 | 0.8900 ± 0.0026 | 0.8834 | 0.864 ± 0.005 | 0.914 | +0.082 | +0.132 |
| 1.55 | −19.545 ± 0.044 | −19.520 | 0.9045 ± 0.0031 | 0.9062 | 0.878 ± 0.005 | 0.938 | +0.096 | +0.156 |
| 1.6 | −24.242 ± 0.053 | −24.224 | 0.9372 ± 0.0024 | 0.9369 | 0.910 ± 0.005 | 0.970 | +0.128 | +0.188 |
| 1.65 | −29.272 ± 0.023 | −29.220 | 0.9669 ± 0.0024 | 0.9655 | 0.939 ± 0.005 | 1.000 | +0.157 | +0.217 |
| 1.7 | −34.487 ± 0.022 | −34.493 | 0.9940 ± 0.0022 | 0.9925 | 0.965 ± 0.005 | 1.027 | +0.183 | +0.245 |
| 1.75 | −40.029 ± 0.027 | −40.028 | 1.0196 ± 0.0021 | 1.0180 | 0.990 ± 0.005 | 1.054 | +0.208 | +0.272 |
| 1.8 | −45.852 ± 0.038 | −45.813 | 1.0399 ± 0.0026 | 1.0424 | 1.010 ± 0.005 | 1.079 | +0.227 | +0.297 |
| 1.85 | −51.879 ± 0.036 | −51.836 | 1.0603 ± 0.0023 | 1.0657 | 1.030 ± 0.005 | 1.103 | +0.247 | +0.321 |

In four dimensions the two agree: $E$ within 0.08 MeV, $E_C$ within 0.8%. The Monte Carlo's mass-3 energies are
the network's $B$(1-3) to the keV, because the code, settings and seeds are the same. **In ours they do not agree:**
the Monte Carlo's $E$ is 0.29 MeV above the variational upper bound, and its $E_C$ is 6.6% high (mixed and trial
estimates far apart; the extrapolation doesn't close the gap). Ours is the ratio's denominator, so the Monte Carlo's
gaps run about 6% under the variational ones. **The rule fixed before the runs took the Monte Carlo's gap, and on it
decided "captures" at every strength** (both conventions; the additive one, 0.764 − $E_{C,3}$ + $E_{C,4}$, agrees with the
ratio to about 0.01 MeV). That decision stands as made. **Since 2026-12-14 the network carries the variational gap**, at
full precision, by a dated amendment after the audit below (the ledger, S1, "Helium-3's gap: the variational values
adopted"). It decides the same way, by more.

**Agreement:** $E$ within 0.05 MeV of the variational column (a lower energy than it beats it); $E_C$ within 1%; $g_4$ within
0.01 MeV.

**It would overturn section 2's helium-3 finding** if $Q \le 0$ at any strength, which needs $E_{C,4}/E_{C,3}$ below
1.024 (we find 1.20–1.44). Under the rule, helium-3 would then be stable there, and figure 1 would go back to its
helium-3 points at those strengths. The capture's rate does not matter: we carry our ⁷Be's capture rate in the Sun's
core, scaled to the capture's own $Q$, as
$\lambda = (140\,\mathrm{d})^{-1}(Q/0.862\ \mathrm{MeV})^2 \times (G_4 m_e/G_F)^2\,\frac{\Omega_4/(2\pi)^4}{\Omega_3/(2\pi)^3}\,(Q/m_e) \times 10^{3.32-3.67}$
(a half-life of 27–391 years at the electron-matched $G_4$, A2). Every outcome in figure 1 is unchanged with this
rate ×10⁻⁶, with 1-3 + p ×10⁻⁴, or at either method's gap.

**Not tested here:** the 0.764 MeV carried from ours (it holds charge-symmetry breaking and magnetic terms, ~0.1 MeV in
ours, scaled with the Coulomb energy); finite-size protons; the neutron–proton mass difference, held at ours (with the
four-dimensional geometry's estimate, 1.33–1.51 MeV, helium-3 is stable at the low strengths: section 2's "stable only
if").

**Audit status: reproduced, with corrections (Astra, 2026-12-14).** Astra solved the problem twice, by a symmetrized
Gaussian expansion (to 1520 functions, converged below 10⁻⁷ MeV) and by a real-space mesh on the triangle's sides, the
two within 5 × 10⁻⁸ MeV. The 4D values match our variational column to 7 × 10⁻⁵ MeV in $E$, 4 × 10⁻⁶ in $E_C$ and 5 × 10⁻⁵
in the gap (ours, a little higher in $E$ as a smaller basis should be: −6.8954 against −6.895478). Its smallest $Q$ is
+132.17 keV at $s$ = 1.5152, with the code's $m_n - m_H$ = 0.78233341 MeV. What it found besides:

- **Why the Monte Carlo misses ours.** Integrating the code's own pair guide against the exact ground state gives the
  mixed and trial expectations without sampling: in ours the guide's squared overlap with the ground state is 0.828, and
  2·mixed − trial is 39.65 keV high even in the ideal limit (4D: 5.72 keV at $s$ = 1.5152, 0.78 at 1.85), 81% of the
  observed bias; the other 9.19 keV is open (sampling, population or time step). The quoted significance counted
  sampling error alone, which this bias far exceeds. A pure estimator would test the observable directly.
- **The averaged force is adequate for the sign.** Restoring Minnesota's spin dependence (the exchange operator of A4,
  $u$ = 0.938, triplet and singlet as given, $s$ not refitted) binds our triton by 8.374 MeV (8.385 at $u$ = 1; 8.482
  measured) and lowers $E_C$ to 0.6803 (3D) and 0.8303 (4D at $s$ = 1.5152): $Q$ +0.150 MeV against the average's +0.132.
- **How the 0.764 MeV is carried matters for the size, not the sign.** Writing $g_4 = (0.764 - \delta_3)R + \delta_4$
  for a non-Coulomb part $\delta$, the smallest $Q$ over the strengths is +132 keV (ratio, $\delta_4 = R\delta_3$), +127
  (additive), +112.5 (100 keV held fixed) and +12.5 keV (100 keV in ours, none in 4D). Protons as Gaussian charge clouds of
  rms 0.84 fm (the 4D radius illustrative) give +75 to +95 keV. For scale, a realistic force decomposes ours' 764 keV
  as point Coulomb 677 (or 648 with finite size), nuclear charge-symmetry breaking 65, magnetic 17 and the n–p mass
  difference 14 [@nogga2003].
- **The network change is only helium-3's**: of 21 274 numbers in data4.js, 40 changed, five a strength (2-3's binding,
  half-life and source, its capture's rate and source), each half-life ln 2 over the rate. The rate goes as $Q^3$, so the
  variational gap makes it 2.2–4.3 times the Monte Carlo's: 27–391 years. Thresholds need the gap at full
  precision (keV-rounded masses put $s$ = 1.65's capture at $Q \approx -1$ eV at $\Delta m$ = 1.45 MeV).
- **The neutrino paper's Δm map was stale**: its burn rows had not been rerun after the capture was added, and three of
  eighteen targeted rows changed outcome on rerun (rerun since on the adopted gap, against the rows as they were: Astra's three keep their old outcome, since the variational gap reopens capture at $\Delta m$ = 1.45 MeV for $s$ = 1.6–1.65; six others change, $s$ = 1.85 at $\Delta m$ = 1.6 MeV, helium-3 to helium at every $G_4$, where capture now opens up to 1.61 MeV). All 57 of this paper's
  points reproduced. Two runs at $s$ = 1.5152 ($G_4$ 10⁴, 10^4.5^) had stopped at the time limit with 6.6% and 0.3% of their
  hydrogen left (target 0.1%), in the same category either way; each burn row now records why it stopped (in the $\Delta m$ map too: 34 of its 860 burns stop at the time limit, none of them near enough its category's edge for the rest of its hydrogen to change the outcome).
- **Suggested claim** (taken into section 2): with the prescribed force, the 1/r charge law, the 3D calibration and fixed
  particle masses, the capture is energetically open at all eight sampled strengths; its rate and the neutron–proton mass
  difference at which it closes depend on the gap model.

---

## A9. The energy law on the corrected network: how fast a fresh four-dimensional core burns {#a9}

*Added 2026-12-14, after the network gained helium-3's capture (A8) and before sections 3–5 are rerun on the new law.
The rerun's rule and expectations were fixed first (the ledger, S1, "Sections 3–5 rerun"). Audited the same day; the
audit found the integrator wrong, and this item now states the corrected law.*

**Problem.** This one cannot be posed without our network, so it checks the burning and the bookkeeping, not the rates.
Take `four/fusion/data4.js` at a strength $s$ as given: its species (charge $Z$, neutrons $N$, binding $B$ in MeV) and
reactions, each either a decay with rate $\lambda$ (s⁻¹) or a two-body reaction with $k(T)$ (s⁻¹) tabulated on `TGRID`
(interpolate $\ln k$ linearly in $\ln T$). With $Y_i$ the number of nucleus $i$ per nucleon, a reaction's flux is
$k\,\rho_X/\sigma \prod Y$ over its reactants ($\sigma$ = 2 for identical reactants; $\lambda Y$ for a decay), where
$\rho_X = \rho/\rho_\mathrm{ref}(T)$ and $\rho_\mathrm{ref}$ is `fusion/eps4.json`'s (the density at which the
network's own p + p rate equals the absolute 4D p + p rate; the table gives it per $T$). Start at hydrogen 0.75, helium-4
0.25 by mass; hold $T$ and $\rho$ fixed; stop when half the hydrogen is gone. Report $t_{1/2}$ and
$\bar\varepsilon = -\Delta M/(m_u\,t_{1/2})$ in W/kg, with $\Delta M = \sum_i \Delta Y_i\,(Z_i m_H + N_i m_n - B_i)$,
$m_H$ = 938.783 and $m_n$ = 939.565 MeV (the atomic rest mass lost; no neutrino share taken off). The points are the
table's cells nearest each strength's $G$ = 10⁻¹⁷ Sun analogue's centre as supplement S3 had it when the item was posed (a
fixed reference, not re-chosen):

| $s$ | $T$ (MK) | $\rho$ (kg/m⁴) | $\rho_\mathrm{ref}$ (kg/m⁴) | $t_{1/2}$ (Gyr) | $\bar\varepsilon$ (W/kg) | ash at $t_{1/2}$ (by mass, ≥ 1%) | ours over Astra's: $t_{1/2}$, $\bar\varepsilon$ | the old loop over ours: $t_{1/2}$, $\bar\varepsilon$ | without the added: $t_{1/2}$, $\bar\varepsilon$ |
|---|---|---|---|---|---|---|---|---|---|
| 1.5152 | 21.54 | 3.162 × 10^16^ | 1.297 × 10^18^ | 7.591 | 5.943 × 10^-3^ | 10‑20 0.58, 10‑21 0.03, 9‑19 0.01 | +0.002%, −0.002% | +2.86%, −2.77% | 7.779, 5.802 × 10^-3^ |
| 1.55 | 18.48 | 1.000 × 10^16^ | 9.541 × 10^17^ | 10.19 | 4.309 × 10^-3^ | 9‑18 0.56, 9‑19 0.02, 8‑17 0.02, 8‑16 0.02, 2‑4 0.01 | +0.000%, −0.000% | +1.42%, −1.28% | 19.14, 2.308 × 10^-3^ |
| 1.6 | 13.59 | 3.162 × 10^15^ | 5.150 × 10^17^ | 6.181 | 5.750 × 10^-3^ | 2‑4 0.30, 7‑14 0.29, 7‑15 0.02 | +0.000%, −0.000% | +4.21%, −1.67% | 10.7, 3.507 × 10^-3^ |
| 1.65 | 10.00 | 1.000 × 10^15^ | 2.779 × 10^17^ | 4.934 | 7.925 × 10^-3^ | 2‑4 0.36, 6‑12 0.24, 5‑11 0.01 | +0.000%, −0.000% | +2.21%, −1.21% | 9.014, 4.454 × 10^-3^ |
| 1.7 | 7.36 | 3.162 × 10^14^ | 1.518 × 10^17^ | 8.948 | 3.890 × 10^-3^ | 2‑4 0.63 | +0.001%, −0.001% | +20.9%, −12.0% | 12.61, 1.127 × 10^-3^ |
| 1.75 | 5.41 | 3.162 × 10^14^ | 8.116 × 10^16^ | 5.896 | 6.576 × 10^-3^ | 2‑4 0.63 | +0.001%, −0.001% | +14.7%, −9.40% | 7.861, 1.857 × 10^-3^ |
| 1.8 | 4.64 | 1.000 × 10^14^ | 6.019 × 10^16^ | 6.865 | 6.240 × 10^-3^ | 2‑4 0.63 | +0.001%, −0.001% | +18.7%, −11.1% | 9.153, 1.837 × 10^-3^ |
| 1.85 | 3.98 | 3.162 × 10^13^ | 4.403 × 10^16^ | 7.942 | 5.922 × 10^-3^ | 2‑4 0.63 | +0.001%, −0.001% | +12.9%, −8.67% | 10.59, 1.804 × 10^-3^ |

"Without the added" drops the reactions `rates4.mjs` `extras()` added on 2026-12-13 (an electron capture on every nucleus
whose capture is open, ⁷Be's in-core rate carried at its own $Q$ as A8 gives it, and 1-3 + p → ⁴He at the strength's
d + p rate), so the law with and without them separates what the capture changed.

**What the audit found (Astra, 2026-12-14).** Our burns had used backward Euler with steps of up to 25% change in any
abundance, no control on the time error, and the time of the first step past half the hydrogen. Astra's SciPy BDF and
Radau, at tight tolerances, gave half-lives 1.4–4% shorter at $s$ ≤ 1.65 and 11–17% shorter from 1.7, about 6% of the
error the clock and the rest the overshoot past the target; across the whole table 634 of 2316 half-lives were off by
more than 10%. The fix (`fusion/js/stiff.js`, now the default in `net4.js` and `net.js`): each step is one
backward-Euler step and two half steps, their difference the local error (kept only within $10^{-5}|Y| + 10^{-10}$
for every species), the state taken their Richardson combination (second order); the step that crosses the target is
redone at a shorter step until the hydrogen lands on it to $10^{-8}$. The table was rebuilt on it, with the temperature
grid refined to 60 points a decade (Astra found the table's bilinear interpolation off by up to 4% between the old
cells at $s$ ≤ 1.65). The old loop is kept (`legacy: true`) only for the widgets. **Our world's calibration moves with
it:** the book's zero-age Sun, burnt at fixed $T$, $\rho$ by the same integrator on REACLIB, halves its hydrogen in 10.4
Gyr, not 11.1; the Sun analogue is still the star whose zero-age core matches ours, at the corrected number.

**Agreement now.** At every point above and at the corner, ours against Astra's BDF agree within 0.002% in both
$t_{1/2}$ and $\bar\varepsilon$; the old loop's half-lives were 1.4–4.2% long at $s$ ≤ 1.65 and
13–21% from 1.7 (its $\bar\varepsilon$ 1.2–12.0% off). Between cells, at each
strength's Sun analogue centre after the rerun, the table's bilinear value (in $\ln T$, $\ln\rho$; `mainseq.mjs`'s
lookup) against a direct burn at that exact $T$, $\rho$:

| $s$ | analogue ($M_\mathrm{Ch}$) | $T_c$ (MK) | $\rho_c$ (kg/m⁴) | $t_{1/2}$, direct (Gyr) | table over direct: $t_{1/2}$, $\bar\varepsilon$ |
|---|---|---|---|---|---|
| 1.5152 | 0.7768 | 20.84 | 4.301 × 10^16^ | 10.63 | −0.14%, +0.13% |
| 1.55 | 0.9533 | 17.99 | 1.198 × 10^16^ | 9.802 | +0.89%, −0.89% |
| 1.6 | 0.9188 | 12.44 | 3.178 × 10^15^ | 10.9 | −0.13%, +0.17% |
| 1.65 | 0.929 | 9.05 | 8.403 × 10^14^ | 10.9 | −0.17%, +0.30% |
| 1.7 | 0.95 | 7.18 | 3.076 × 10^14^ | 10.34 | +0.032%, −0.032% |
| 1.75 | 0.9521 | 5.79 | 1.266 × 10^14^ | 10.34 | +0.027%, −0.027% |
| 1.8 | 0.9545 | 4.77 | 5.694 × 10^13^ | 10.34 | +0.033%, −0.033% |
| 1.85 | 0.9559 | 3.94 | 2.596 × 10^13^ | 10.35 | +0.035%, −0.036% |

within 0.89% everywhere (the gate is 1%).

**What the capture moved.** At the cells $t_{1/2}$ with the added reactions over without is ×0.53–0.58 at
$s$ = 1.55–1.65 (×0.98 at 1.5152) and ×0.71–0.75 from 1.7, where helium-3 had stranded and now ends as
helium-4. At 1.55–1.65 helium-3 never stranded; there the capture and 1-3 + p make a shortcut past ³He + ³He. One corner
moved far more: at $s$ = 1.5152 above ~46 MK and high density. At 73.6 MK and 3.162 × 10^16^ kg/m⁴, $\bar\varepsilon$ is
8.891 × 10^5^ W/kg against 1.521 × 10^5^ without the added (×5.8), and 1.521 × 10^5^ with 5-9's capture alone removed: where
a core burns in years, 5-9's β⁺ decay was the climb's waiting point, and its capture, 160× faster, opens it (Astra:
$Q_\mathrm{EC}$ = +1.119 MeV, open). That capture carries ⁷Be's rate with no density scaling. Astra tested scaling it
with the electron density: the reference cells moved by under 0.002%, the corner by −28% to ×1.6. No Sun analogue
(12–23 MK) and no aged star reaches the corner; the zero-age 2–5 $M_\mathrm{Ch}$ stars at $G$ = 10⁻¹¹ do.

**It would overturn the rerun** if any point's $t_{1/2}$ or $\bar\varepsilon$ is off by more than 10%: every Sun analogue
is chosen on $t_{1/2}$, so the stars of sections 3–5 would be chosen on a wrong law.

**Audit status: audited 2026-12-14 (Astra, A9); the integrator found wrong and fixed, the table rebuilt, and the
corrected law agreeing with Astra's BDF at every point.** The capture's density scaling is carried as stated.

## A10. The hottest a standing four-dimensional core gets {#a10}

*Added 2026-12-20. The restructured paper's ending rests on it: the ash the aged stars hold lights only if the core
holding it gets hot enough before it can no longer hold itself up. It replaces A3's premise (ignition at the limit),
which the 2026-12-03 audit withdrew (F01).*

**Problem.** A core of one ash nucleus (charge $Z$, mass number $A$, so $Y_e = Z/A$), isentropic, in hydrostatic
equilibrium under four-dimensional gravity pinned at $1/r$: a thin shell's potential is $k_4(\min/\max)/\max$, paper 1's
shell kernel (`four/atom/js/kernel.js`), so there is no shell theorem. The gas: ideal non-degenerate ions; electrons and
positrons in Fermi–Dirac equilibrium with pair creation, relativistic, with four-dimensional phase space (states
$\propto p^3\,dp$, two spins); radiation with $u = 0.94557\,(kT)^5/(\hbar c)^4$ and $P = u/4$. A core of fixed mass
contracting heats, and once its electrons go degenerate it cools: along $M$ = const its central temperature has a
maximum, the hottest state. Find (i) the cold limit, the most massive $T \to 0$ structure, and (ii) the hottest central
temperature for cores of a given fraction of it, for $A$ = 12, 16, 20 and 24 ($Z = A/2$). Express masses as fractions of
your cold limit: then $G$ drops out. Ours uses burning.js's estimate as its unit (the index-$d/2$ gas polytrope's
Chandrasekhar mass, `chandraMass`), in which the cold limit is 1.52 (ours, $d$ = 3, $A$ = 14: 1.51); the second
column converts, against the grid's own limit (1.524), since the grid's masses run about 0.33% high.

**Our numbers** (hottest central temperature, GK; Hachisu's self-consistent field on 160 shells, the adiabat followed
down nine decades in density; a dash where the grid holds no turnover):

| core mass (estimate's units) | of the cold limit | A 12 | A 16 | A 20 | A 24 |
|---|---|---|---|---|---|
| 1 | 0.656 | — | — | 0.71 | — |
| 1.2 | 0.787 | — | — | 1.03 | — |
| 1.4 | 0.919 | 1.41 | 1.49 | 1.55 | 1.60 |
| 1.5 | 0.984 | 1.81 | 1.96 | 2.06 | 2.13 |
| 1.52 | 0.997 | 1.94 | 2.11 | 2.24 | 2.33 |
| 1.520, from below | 1 | 1.99 | 2.17 | 2.31 | 2.41 |

The last row is each ash's hottest state followed to the cold limit from below, a limit no core below it reaches:
2.41 GK for $A$ = 24 (the grid's largest entry, 2.33, is a sample, not a ceiling). Against each ash's own ignition (the book's rule: the ash fusing with itself, barrier-only, at
our oxygen + oxygen pace, carried; `NUCLEI.heavy`): element 8 lights at 2.62 GK, 9 at 3.65, 12 at 7.45,
so from element 8 up nothing lights in a core below the cold limit. The closest call is element 8 at the limit,
2.17 against 2.62 GK: it requires a 20.6% increase to light (17.1% short of its ignition); element 9
is next, requiring a 62.4% increase (38.4% short). Element 6, whose ignition is lower, does light, by 1.4 in our unit. (A hot core can stand past the cold limit, held partly by its heat, and an element-8 core at 1.015 of the limit crosses its ignition while standing: the cold limit is the boundary the ending uses, not a temperature ceiling for hot cores.) **Our own world as the check**
($d$ = 3, Newton, $A$ = 14): a core of 1.0 and 1.1 in the same unit peaks at 0.85 and 1.02 GK, which puts carbon
ignition near 1.05, where stellar models put the lightest core that lights carbon.

**Agreement:** the cold limit within 1% of ours in our unit, and the hottest temperatures within 5% at the same
fraction of it.

**It would overturn the paper's ending** if a standing core of element 8 or heavier passed its ignition below the cold
limit. The ash of every star near our strength (elements 8–14) could then light in a core that still stands, and the
ending would not be the open collapse question the paper says it is. A hottest state 20.6% higher for $A$ = 16 would be
enough.

**Declared, not tested:** the core is isentropic (a real one has a temperature profile shaped by its own cooling, and
neutrino cooling, absent here, would lower the peak); one ash nucleus at a time; the ignition rule, which carries our
oxygen's pace and so our neutrino balance.

**Run:** `node four/fusion/tools/hottest4.mjs 4 Z=10 A=20 out=g20.json` (about 4 s a grid point; `lr=` and `lt=` set the
grid in $\log_{10}\rho_c$, kg/m⁴, and $\log_{10}T_c$), `node four/fusion/tools/hottest4.mjs tracks g20.json` for the hottest
states, and `merge` writes `four/papers/p2/data/hottest4.json`.

**Audit status: audited 2026-12-20 (Astra, [card c-0529ffcffbde3](https://github.com/minormobius/agent01/blob/869b92cd2c39ba858393b311b56f3363e4228bb3/audits/astra/four-d/c-0529ffcffbde3/README.md)).** The cold
limit, 1.520080 independently, passes 1%; all 14 quoted temperatures pass 5% (largest gap 1.64%). The paper's 2.33 GK
ceiling failed: it was the largest sampled peak, and the peaks keep rising to the limit. The limit is now the
relativistic polytrope, not the grid's finite-density point (1.52405); the last table row and the margins are Astra's
endpoint solve (`data/hottest4-limit.json`). Found, not yet fixed in our tool: `hottest4.mjs`'s 0.05 dex trapezoid in
pressure inflates masses by about 0.33% (use the enthalpy directly), and its `Mcold` metadata used the proton mass
for the atomic mass unit. The overturning test did not fire, and the census of stars reaching the limit is unchanged.

**Review of the whole paper, 2026-12-21 (Astra).** The corrected ignition calculation holds: every limiting value, the
cold limit (1.520080) and the margins were recomputed independently and agree. Acted on: (1) the share of a star past
helium is read at each analogue's last kept profile, which is not always the end of its hydrogen; the abstract, section
4, section 6 and S4 now say so and give the 3 of 8 analogues at $s$ ≤ 1.55 that reach central hydrogen
10^−3^ (10.6–27.5%). (2) Figure 4b's census depended on where the processed core's edge fell between the 41 shells of a
kept profile: `cores4.mjs` now reads the last saved composition checkpoint on all 401 shells, and the count at a quarter's
growth is 10 (it was 7); at no growth and at half again it is unchanged. The census holds $Y_e$ = 1/2,
said where it is quoted, and the runs that end short and below the line are named as unresolved. (3) "No core that can
stand" became "on the calculated sequences below the cold limit"; element 8's limiting value is given as 2.1744 GK in the
abstract; the margins say "increase" against the peak and "short" against ignition. (4) The edge comparison is labelled
as the time to central hydrogen 10^−3^. (5) The live page had not been redeployed after the A10 changes (a board agent's
push starts no deploy); it is now.

**Release review, 2026-12-21 (Astra).** "Ship after the Figure 1 correction and a short consistency pass." Figure 1's
dashed line, at the strength where the spin-singlet pair binds on A1's grid, was labelled "diproton binds"; that
calculation carries no charge, so it is the dineutron's edge. With the protons' $+e^2/r$ the singlet binds only from
$s$ ≈ 1.955 (Astra by exterior matching; ours, `nuclear.js` `levels` with $E_2/r$ added, 1.955060 at $R$ = 80 fm, the
dineutron at 1.890930), and at $s$ = 1.90 the dineutron is bound by 0.048 MeV and the diproton is not. The edge is kept
as a conservative cutoff and named for what it is, in the paper, S2, the strong-force page, the book's nuclei chapter and
the comparison table; every strength the stars use lies inside it. Astra's patch (applied as proposed) also dates the
zero-age past-helium statement in section 4, carries the census into section 6, separates the current ending test from
the frozen return model in Methods 8, the status notice, F01's entry and S6, and places figure 4a's grid samples by the
fraction of the grid's own limit, as S5's table does; figure 4b now draws the star whose processed core is zero and the
full longest bar. The census, its 4 / 10 / 12 and the A10 endpoints were reproduced byte for byte.

## What this sheet does not test

Each is declared in the paper and carried as a band or a stated choice, not computed: how far a star's core grows after
its hydrogen, and the share its winds return (the post-main-sequence choices $g$ and $w$); how far an exploding core
expands before burning reaches it ($f$, calibrated on our exploding white dwarfs); the freeze-out band 5–10 GK; the
baryons per photon and the first minutes' clock (A2's $t_1$ is an axis); and what a star born with the band gives back.

## Running our codes instead

Everything is node 22 with no dependencies, run from the repository root:

```
# A1 (seconds)
node -e 'import("./four/atom/js/nuclear.js").then(m => console.log(m.window(4, m.MN), m.window(3, m.MN)))'
# A2 (about 10 minutes; writes four/papers/p2/data/windows.json)
node four/fusion/tools/windows4.mjs
# A3 (minutes; since the 2026-12-03 audit it stops: the assumed ignition was withdrawn, F01)
node four/fusion/tools/nse4.mjs
# A4 (hours each; the second is ours)
node four/atom/tools/nuclei.mjs qbound 4 1.5152 960
node four/atom/tools/nuclei.mjs qbound 3 1 960
# A5 (hours)
node four/atom/tools/evolve.mjs ours 1 0.01 X0=0.687
node four/fusion/tools/suncheck.mjs
# A6 (hours; drop ledoux= for Schwarzschild's edge)
node four/atom/tools/evolve.mjs four 1e-17 1.5152 sun grav=1 ledoux=0.02
node four/fusion/tools/ages4.mjs <its directory> criterion=ledoux
# A7 (minutes)
node four/fusion/tools/galaxy4.mjs
# A8: the variational check (seconds each), the Monte Carlo (about 5 minutes each), then the gaps; merge rewrites the
# paper's data file unless given out=, and carries the size estimate's column from it unless given net=<earlier data4.js>
node four/fusion/tools/he3gap4.mjs svm 3 1 n=150 out=v-3-1.json
node four/fusion/tools/he3gap4.mjs svm 4 1.5152 n=150 out=v-4-1.5152.json    # and each strength to 1.85
node four/fusion/tools/he3gap4.mjs run 4 1.5152 1 out=r-4-1.5152-1.json      # seeds 1 and 2; d 3 s 1 for ours
node four/fusion/tools/he3gap4.mjs merge r-*.json v-*.json out=he3gap4.json
# A9 (a few minutes)
node four/fusion/tools/eps4check.mjs
# A10 (an hour or two for a full grid; the default grid is lr=21,27,0.1 lt=8,10.5,0.05)
node four/fusion/tools/hottest4.mjs 4 Z=10 A=20 out=g20.json
node four/fusion/tools/hottest4.mjs tracks g20.json
# then every number on this page and in the paper, re-read from what those wrote
node four/papers/p2/build.mjs
```

A check that no longer holds stops the last step.
