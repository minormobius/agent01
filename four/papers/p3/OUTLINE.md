# Neutrinos in a four-dimensional universe (working title; draft outline)

**Scope widened 2026-12-17 (the plan of record, `papers/PLAN.md`): this is now the map paper, with neutrinos in
scope.** The range of worlds over strong s, weak G4X, gravity G and Δm, with its layers (the deuteron, the first
minutes, burning past helium, CNO, the collapse's neutrino heating); neutrinos are the layer that makes the map
matter, and the chosen world (ledger `provenance.json` stage `chosenworld`) is its worked example. The sections
below are the neutrino outline as it stood; they get regrouped around the map when drafting starts.

PI, 2026-12-11: "we have been ignoring neutrinos, but the universe doesn't, so while we sit here tuning these
fundamental forces, it's a bit silly isn't it to ignore this fundamental phenomenon." A paper of its own: where
neutrinos enter the 4D programme, what each does, and the layer they add to the strong–weak map (paper 4's figure 1).
Ours is the check at every step, as in papers 1 and 4. Numbers below are from the sandbox tools named; nothing here is
built into a draft yet.

## 1. The particle we left out
The forces have been tuned (s, G₄, G); the neutrino rode along only as phase space in β-decay. Inventory of where it
enters and where it was left out (the table in section 9).

## 2. Neutrinos in d dimensions
Cross sections from weak.js's G₄ and |M|² (absorption G²|M|²Ω_d p^(d−2)E/(2π)^(d−1), ours' textbook G²|M|²pE/π;
free-nucleon and coherent scattering with a form factor), a thermal neutrino gas's energy and flux in d dimensions,
diffusion in a d-ball (first zero j_d: π, 3.8317). Tool: `fusion/tools/neutrino4.mjs`.

## 3. The first minutes
Have: n ↔ p with thermal, Pauli-blocked leptons (weak.js). Missing: neutrinos' share of the radiation that sets the
expansion clock (t₁ is a free axis in paper 4), the e± annihilation step (ours uses two clocks, 0.74 / 1.32 s).
To compute: the clock from 4D's relativistic degrees of freedom, once gravity's law fixes the expansion.

## 4. Stars: the energy neutrinos carry off
Have: ours takes off each weak reaction's neutrino (shell.js QNU). Missing in 4D: shell4/eps4 count the whole atomic
mass loss. First estimate: the pp chain loses ~0.7% (ours 2%); the climb past helium has β⁺ endpoints 2–4.6 MeV and one
of 30 MeV (6-11 → 5-11), share not yet weighted by the flow. To compute: ε's neutrino share along the network's flows,
and what it does to lives and central temperatures.

### 4b. The CNO loop that almost closes (cno4.mjs → data/cno4.json)
PI: "neutrinos take energy from reactions? Could this open a window to CNO". Neutrinos can't (the closing step's Q is a
binding difference), but the network holds the whole loop shape, 6-12 → 7-13 → 6-13 → 7-14 → 8-15 → 7-15, closed at
7-15 + p → 6-12 + ⁴He: −7.7 MeV at s 1.5152, opening below s ≈ 1.47 (≈ 1.43–1.44 less ours' measured offset). The
deuteron's edge for burning is pep's, not p + p's: s ≥ 1.452 at our m_n − m_p. A smaller m_n − m_p (1.1–0.9 MeV; 4D's is
carried, not computed) puts both windows together. To compute: pep in 4D near threshold, the network below s 1.5152, the
costs of a smaller Δm, and a decider for the closing step better than the ladder (the free-cluster bound fails ours'
check here).

**4D's own Δm (nmass4.mjs → data/nmass4.json; PI: "who knew god put all these little cheats in here").** Δm is a quark-mass
part (the neutron heavier) less an electric part (the proton heavier; ours 0.76–1.00 MeV in the literature, BMW 2015 and
Gasser–Leutwyler). 4D keeps our α, so the electric part moves only by geometry: ⟨1/r⟩·√⟨r²⟩ for a Gaussian distance is
√(d/2)Γ((d−1)/2)/Γ(d/2), 1.382 ours and 1.253 4D. The 4D electric part is ×0.91 of ours at the same charge radius, ×0.79
at the same confinement (a harmonic well's width per axis), ×0.92 / ×0.80 for a uniform ball; our two estimates (quark
Coulomb 0.46, charge cloud 0.84 MeV) bracket the literature. So 4D's Δm comes out **1.33–1.51 MeV, a little larger than
ours: the wrong way.** On the raw ladder that doesn't matter (pep reaches the loop for any Δm ≤ ~1.6), but less ours'
offset pep needs Δm ≤ 1.09 / 0.92: the quark-mass part (m_d − m_u, carried from ours) **12–26% smaller** than ours. So
CNO is a choice, not a prediction, and a small one: ours' own electric part is uncertain by ~0.3 MeV, a quarter of the
gap. Costs at the default G4X: the neutron lives 20 h at Δm 1.1, 2.3 days at 1.0, 7.9 at 0.9 (4.2 h at ours'), and the
frozen neutron fraction rises 6.5% → 9–13% (freeze-out temperature held), so more helium from the first minutes;
hydrogen itself needs Δm > m_e. Not modelled: the magnetic part (4D's spin feels the field's left half only), the
inelastic structure, and what in 4D sets the quark masses.

### 4c. Δm as a fourth axis (dmmap4.mjs → data/dmmap4.json, figures/dmmap.svg)
PI: "Strong, weak, grav, and dm … Does anything weird happen in a far corner of that map? And what is the full tail of
implications from the delta mass, nothing comes for free." Δm enters through the weak force only, so gravity stays out of
it (except via the explosion crossing, carried). The tail, in order of how far it reaches:
- **Particles.** Protons decay below −m_e. Below m_e − 6 eV a hydrogen atom captures its own electron (p e⁻ → n ν):
  2.6 × 10¹⁰ yr at Δm 0.5, 2.6 × 10⁵ at 0 (G4X 5.197; ∝ G₄⁻²(m_e − Δm)⁻³), and neutrons are stable.
- **The far corner.** Below m_e a star's free protons capture plasma electrons with no Coulomb barrier (n_e S ≈ 8 × 10⁴ ×
  the atom's |ψ(0)|²): hydrogen burns at any temperature, within 4.6 Gyr for Δm ~1 keV under m_e, in 3 × 10⁵ yr at 0.5.
  The first minutes' hydrogen ends as free neutrons. Δm → 0: the first minutes make only helium. Δm < 0: free neutrons left.
- **The deuteron's edges** (figure panel a): pep needs Δm < B_d + m_e, p + p < B_d − m_e, the deuteron decays below
  −B_d − m_e. Above pep's edge hydrogen is inert. pep is 5–27% of p + p at s 1.5152 and is missing from the network.
- **The first minutes.** Hydrogen left at s 1.5152, clock 1 s, our G₄: 0.50 / 0.69 / 0.86 / 0.95 at Δm 0.6 / 0.9 / 1.29 / 1.6.
- **Helium-3.** In the network's masses the triton-like nucleus is bound more than helium-3 by 0.91–1.10 MeV (computed:
  ours' 0.764 × the protons' Coulomb energy in 4D helium-3 against ours, by a stochastic variational calculation,
  he3gap4.mjs svm, adopted 2026-12-14 after Astra's audit; the pre-registered Monte Carlo gave 0.86–1.03 and decided the
  same way, running 6% high on ours; the first size estimate gave 0.91–1.07), more than m_n − m_H, so 4D helium-3
  electron-captures to it (half-life in a core 27–391 yr; the rate goes as Q³, so it depends on the gap model) for
  Δm < 1.42–1.61 MeV, ours' included. With the capture and the triton's burning added, no core strands as helium-3 below
  that line; above it the stranding returns. The network now carries both (rates4.mjs extras, 2026-12-13; the gap at
  full precision), and paper 4's figure 1 is redrawn on it (its 27 helium-3 points end as helium). Robust to the
  triton's rate ×10⁻⁴ and the capture's ×10⁻⁶. Open in the gap: the spin-dependent force (Q +0.15 at s 1.5152), the
  4D transfer of ours' non-point Coulomb (+12.5 keV at worst) and finite-size protons (+75 to +95 keV) all keep it open.
- **The stars.** A larger Δm slows p + p, so Sun-paced cores run hotter and climb further: at our G₄, s 1.55 climbs past helium
  only from Δm 1.0 (the CNO choice of ~0.9 ends it as helium), s 1.6 from 2.0. At s 1.5152 the helium climb sets the pace
  (18.7 MK) until nucleus 5-9 can no longer capture an electron (Δm 2.41), when the climb stalls (44–310 MK at Δm 2.5).
- **Carried, small:** β endpoints shift ∓Δm, the drop's valley (~0.1 charge at A 274), collapse capture thresholds,
  the neutrino absorption Q (a few %).
To compute: the stars re-solved at a chosen Δm (evolve.mjs on a network rebaked with pep and the captures), the network
below s 1.5152 where the CNO loop lives.

## 5. Late burning: neutrino cooling
Missing everywhere (4D and ours): pair, plasma and photo-neutrino losses. In ours they run massive stars' cores from
carbon burning on; 4D's ignition rule ("our O + O pace at 2 GK") carries ours' neutrino balance over unexamined, and 4D's
pair emission grows with G₄². To compute: thermal neutrino emissivity in d dimensions, the ignition balance it sets, and
whether rung 1b's hottest states and rung 2's climb move. This is the gap most likely to move an upstream result, and
the cost side of turning the weak force up.

## 6. Collapse: trapping
Done (rung 4; numbers corrected 2026-12-24): trapped where diffusion outlasts the fall, along the catalysed infall; Y_L
0.40 at the default G₄ (ours 0.33); the prompt shock's dissociation share 13% (ours 8%).
Missing: the energy and entropy capture neutrinos carry off before trapping.

## 7. After the bounce: heating, and the free nucleons
Done (rung 4): accretion luminosity calibrated on ours (Ṁ 0.3 M☉/s, τ_gain 0.1), only free nucleons absorb (post-shock
equilibrium: ours all, 4D at s 1.5152 a third, at 1.40 0.7, at 1.89 none), the heating figure against ours.
**Corrected 2026-12-24 (ledger stage `c3units`):** neutrino4.mjs had read G as SI, so its "G 10⁻¹⁷" was 1.5 × 10¹⁰ too
strong and its crossings (5.46 / 5.67 / 7.46) sat 1.70 too high; they are 3.76 / 3.97 / 5.76. And above the crossing the
gain layer turns opaque (depth 64 at the default world), where the thin-layer figure means nothing: with the
neutrinosphere moved out to a layer depth of 0.25 / 0.5 / 1, the matter there falls too gently to free nucleons from the
band and the heating dies. So heating as ours is a **window**, not a half-plane: at s 1.5152, G 10⁻¹⁷, none / G4X 3.97–4.21 /
3.97–4.53 (peak ×0.80 / 1.5 / 2.8); at s 1.40 3.77–4.23 / –4.63 / –4.95; at s 1.89 none. The default world (5.20) is a
decade above it: the core is too opaque, not too transparent.
Gravity: +1/6 decade of G₄ per decade stronger G (energies per nucleon at the cold limit are G-free, the column of matter
∝ G^(−1/3)). Missing: the core's diffusion luminosity, ν̄_e and heavy flavours, absorption on nuclei, hydrodynamics.

## 8. The map, with the neutrino layer
`figures/nulayer.svg` (`node four/papers/p2/figures/windows.mjs nu=<out>`): paper 4's figure 1 with the
heating windows as bars at the three strengths computed, at G 10⁻¹⁷ and 10⁻¹¹. Where a Sun-paced core burns past helium
**and** a collapse heats as ours, at s 1.5152: G4X ≈ 4.0–4.2 (to 4.5 with a deeper layer) at G 10⁻¹⁷, or our carried
forces (5.20) at G ≈ 10⁻¹¹. The strong edge lies between s 1.5152 (peak ×1.5) and 1.89 (none); s 1.55 needs its own matter
scan and is not computed. Stronger binds the band harder (no free nucleons to heat), weaker closes p + p.

A possible fifth axis, not in this paper's scope: gravity's exponent η (pinned 1/r^η). The cold limit exists only at
η = 1, so η < 1 could reopen thermonuclear explosions. Future work, see `../PLAN.md` § Future work.

## 9. Inventory (from a read of the code, 2026-12-11)
| stage | treatment | missing |
|---|---|---|
| first minutes | thermal n ↔ p (weak.js 45–73) | neutrinos in the clock; e± step |
| 4D stellar ε | full atomic mass loss (shell4.js 5–6, eps4.mjs 12–13) | neutrino share |
| late burning | none (climb4 23–24: "left out") | pair / plasma / photo cooling, ours too |
| captures | edge B plateau (climb4 13–16) | energy and entropy lost; Y_e in nse4 / explode fixed 0.5 |
| collapse, bounce | neutrino4.mjs | core luminosity, flavours, hydrodynamics |
