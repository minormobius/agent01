# Supplement S1: how the model was built, and what each stage changed

<!-- Paper 4, supplement S1 (draft). The ledger below is rendered by build.mjs from papers/p2/provenance.json, and every
     entry marked ✓ is recomputed from the committed data at each build, which stops if the two disagree. Add a stage
     to provenance.json, never here. -->

The model in this paper was not written down once and run. It was built in stages, from
2026-11-11 to 2026-12-16. Each stage replaced a guess, a convention or a cruder method with something computed,
then ran the cascade again. The main text gives only the final method. This supplement records the route, for two
reasons.

First, when a result survives each step up in sophistication, that is evidence in its own right: a convergence test
at the level of the whole model rather than one grid. When a result does not survive, the reader should know it was an
artefact of a cruder step. Some did not survive. A cycle on ceryllium-8 was found, withdrawn, reopened and closed for
good within two days, and only the last of those rests on something that cannot move: a variational bound.

Second, a sequence of improvements can look like tuning until the answer looks right. Against that, each stage below
states whether a decision rule was fixed before its results came in. 16 of the 26 stages had
none: their results were read as they came. That is said plainly rather than reconstructed after the fact.

**What enters this record.** A stage enters when it changed a stated result, when it was a check that could have
failed, or when it introduced or replaced a convention. Bugs found and fixed on the way are not stages; they are in the
code's history. Each stage lists what it replaced and by what, the runs behind it, what moved (with the earlier value
and where it was recorded), and what held. The earlier values are historical: by their nature they are no longer in the
data. Of the 79 entries, 31 are marked ✓: the value given is recomputed from the committed data each
time the paper is built, and the build stops if they disagree. 0 marked ⧗ waits on a run in progress.

### S1.1 Proton + proton computed (2026-11-11)

**Replaced:** a nuclear size guessed for p + p (4 fm). **By:** the overlap of the deuteron and the protons' Coulomb scattering state from the same strong force, scaled by our S(0) (nuclear.js ppOverlap; ppfusion.mjs). **Runs:** `strength-scan-1`, `strength-scan-2`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| the 4D effective p + p radius where the deuteron binds as ours | 4 fm (guessed) | 3.68 fm (Malfliet–Tjon), 3.73 fm (Minnesota) |

| what held | |
|---|---|
| the method on ours: Λ² and the Sun's rate | Λ² 7.04 (realistic 7.035); the Sun's rate within 3% of the old 2.4 fm formula |

### S1.2 A nuclide network in place of ratio burning (2026-11-12)

**Replaced:** a zone network of capture ratios to p + p (burning.js burnNetwork). **By:** every light 4D nucleus by protons and neutrons, its binding assembled from helium-4 clusters, rates computed or carried from ours (nuc4.mjs, rates4.mjs, net4.js).

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| a CNO-like cycle on ceryllium-8 | none (the ratio network had no (p,α) branches) | found, closed by 5-11 + p → ⁴He + ⁸Ce |

### S1.3 Neutron-rich clusters computed (2026-11-12)

**Replaced:** the triton-, helion- and deuteron-like clusters' binding to a core, interpolated between the nucleon's and helium-4's. **By:** two and three nucleons on k helium-4s in Brink's grid (brink.js clusterOnCoreGrid; nuclei.mjs plusmore). **Runs:** `plusmore-1`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| the ceryllium cycle | open (the interpolated cluster) | closed: Q(5-11 + p) −24 to −62 MeV over s |
| a Sun-paced core at s = 1.5152 | the cycle's helium | pxygen-20 72%, 9-19 19%, 9-18 8% |

| what held | |
|---|---|
| light 4D nuclei hold N = Z harder than ours; no neutron-rich isotope survives hydrogen or helium burning | two-neutron isotopes β⁻-unstable with 7–34 MeV endpoints |

### S1.4 4D's own weak force in the network (2026-11-13)

**Replaced:** our weak force's rates carried unchanged. **By:** Fermi's contact theory in 4 + 1 dimensions, matched to ours at the electron (weak.js; every β decay and p + p × its own phase-space ratio).

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| the hydrogen-burning core's temperature at the Sun's pace, s = 1.5152 | 16.1 MK | 18.5 MK |
| the neutron's life under 'the weak force as ours' | 879 s | ~15 000 s |

| what held | |
|---|---|
| s = 1.5152 climbs past pxygen-20 | at every weak strength swept (G₄ × 10^±0.8) |

### S1.5 One consistent mass model, checked on ours (2026-11-13)

**Replaced:** a mixed table (the grid's clusters on the ladder's cores). **By:** the ladder's nuclei with every grid separation scaled to the ladder's helium-4 separation from the same core (adopted), and the grid alone as the band's other edge; both checked against AME2020 on ours. **Runs:** `masses-1`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| 12-24 (six helium-4s) | unbound past pxygen-20 | bound in both consistent models |
| the ceryllium cycle | closed | open again in the adopted model at s ≤ 1.6 (Q +10.9, +8.6, +4.6 MeV), closed in the grid |
| hydrogen burning at the network's 56 points | one model | 12 of 56 points split between the two models, all at s ≤ 1.6 |

### S1.6 The free-cluster bound (2026-11-13)

**Replaced:** a choice between the two mass models for the one reaction they disagreed on. **By:** a variational upper bound on Q(5-11 + p → ⁴He + ⁸Ce), every cluster free to move (brink.js freeClusterGCM; nuclei.mjs qbound) — run in the sandbox, kept as fusion/qbound4.json.

**Decision rule, fixed before the results:** a variational bound: the computed Q can only fall as the basis grows, so a negative bound closes the channel whatever the basis; checked first on ours, where it must lie above the measured 8.59 MeV.

| what moved | before | after |
|---|---|---|
| the ceryllium cycle | open at s ≤ 1.6 in the adopted model | closed at every strength ✓ |
| points where the two mass models give different stars | 12 of 56 | 0 of 56 ✓ |

| what held | |
|---|---|
| the bound is honest on ours | ≤ 12.25 MeV against 8.59 measured ✓ |
| hydrogen burning's sorting by the core's temperature | 14 past helium, 15 helium, 27 helium-3 ✓ |

### S1.7 Stars in place of the Sun's pace (2026-11-13)

**Replaced:** a burning core's temperature set by a convention (half its hydrogen in 4.6 Gyr at the network's reference density). **By:** zero-age main sequences on the network as an absolute energy law (eps4.mjs, mainseq.mjs net), and a Sun analogue calibrated on ours. **Runs:** `lifetimes-1`, `gravity-1`, `starcut-1`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| s = 1.65 | helium (the convention) | past helium (elements 6–8): real cores are hotter than the convention |
| s = 1.8–1.85 | stranded as helium-3 | helium-3 gives way to helium as G falls to 10⁻²⁰ |

| what held | |
|---|---|
| long-lived stars at every point computed | every sequence has stars whose core takes Gyr |

**Convention introduced:** the Sun analogue: the 4D star whose zero-age core, at fixed T and ρ, halves its hydrogen in as long as ours: 11.1 Gyr, our zero-age centre burnt by REACLIB; the real centre took 4.6 (a clock factor of 2.41) ✓. Replaced in S1.9.

### S1.8 Gravity's tug from the stars' surfaces (2026-11-14)

**Replaced:** G pinned by an Earth-like planet of 4D rock (~3 × 10⁻¹⁷ × ours). **By:** Carter's coincidence made 4D: does a Sun analogue stir its outer layers? Photoionization, H⁻ and free–free from the book's own atoms (photo.js, hminus.mjs, eh.js, surface.js), checked on ours. **Runs:** `gravity-1`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| what fixes G | the rock (an Earth-like planet isn't the right test: its oceans would be oeon) | Carter's surface test pulls G strong, closing near 10⁻⁷ × ours |
| 4D H⁻ | unbound (paper 1 v1, local exchange) | bound by ≥ 12.3 meV (s-wave CI, variational) |

| what held | |
|---|---|
| the machinery on ours: H⁻ free–free against Bell & Berrington | 1.01–1.36, nothing fitted ✓ |
| no 4D Sun analogue stirs its envelope | under both H⁻ calibrations (×1 and ×0.43) ✓ |

### S1.9 Stars that age (2026-11-15)

**Replaced:** zero-age stars, and the clock factor that stood in for their lives. **By:** each shell burnt on the network at its own conditions, stirred zones mixed, energy-checked steps (evolve.mjs, shell.js, shell4.js); ours checked layer by layer against standard solar models. **Runs:** `evolve4-1`, `evolve4-2`, `evolve4-3`, `evolve4-4`, `evolve4-5`, `evolve4-6`, `evolve4-7`.

**Decision rule, fixed before the results:** a step is accepted only if what the shells burnt matches what the star radiated to 0.3%; ours is calibrated as standard solar models are (X₀ to L☉ at 4.57 Gyr) and judged on everything else.

| what moved | before | after |
|---|---|---|
| the clock factor (fixed zero-age centre over aged centre), on ours | 2.41 (assumed) | 1.99 (computed, from the settled zero-age centre) ✓ |
| the 4D Sun analogue's life | as long as ours, by the convention | 28 of the 29 analogues in gravity.json (G 10⁻¹¹–10⁻²⁰) halve their central hydrogen in the range below; the 29th, G 10⁻¹¹ s 1.5152 (started only by evolve.mjs firstShell, evolve4-6), burns far faster and stops 0.5% short of half at 2.56 Gyr (evolve4-7), where G 10⁻¹⁴ s 1.5152 also stops: the core's helium gone and its oitrogen nearly so, the stirred core collapsing faster than a thermal-balance solver follows, with screening under the pinned 1/r and the lens vacuum's opacity cutoff; s 1.5152 slowest (43, 125, 177 Gyr at G 10⁻¹⁴, 10⁻¹⁷, 10⁻²⁰) (as evolve4-1 to -7 had it; the final run's lives are in stage 'final') |

| what held | |
|---|---|
| ours' centre today | 15.73 MK against BP2000's 15.70 ✓ |
| ours' central hydrogen exhausted | 9.0 Gyr against Pols's 9 ✓ |

### S1.10 What the aged first generation holds (2026-11-18)

**Replaced:** 4D stars taken as primordial throughout: no element past helium in their gas or their opacity. **By:** each aged analogue's last kept profile summed element by element (fusion/tools/ash4.mjs), the first step of the 4D metals route; the book's 4D metal opacity built beside it (ions3.mjs 4, photoshape.mjs, metals.js prep4), not yet in any star. **Runs:** `evolve4-3`, `evolve4-4`, `evolve4-5`, `evolve4-6`, `evolve4-7`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| elements past helium in an aged analogue at s ≤ 1.55, as a share of its mass | none (primordial, by convention) | what the stars hold when their runs end, mostly oitrogen, pxygen, gluorine; 2–20% at s 1.6–1.65, at most 0.14% from s 1.75 up; not yet what they return to the gas |

### S1.11 Opacity, measured and computed (2026-11-16)

**Replaced:** ours' textbook opacity (electron scattering + Kramers) in the interior and a τ = ⅔ surface on the interior's fully ionized gas. **By:** (a) OPAL's tables (Iglesias & Rogers 1996; Ferguson et al. 2005; Asplund 2009 mixture, MIST's own) as measured input inside and in a mixing-length envelope integrated on the surface model's gas, the Sun calibrated on X0 and α; (b) the book's own opacity, a Born–Elwert free–free and the metals' bound–free and free–free from every ion of fifteen elements solved by the book's atom, checked against OPAL (opal.js, envelope.js, metals.js, ions3.mjs, kappacheck.mjs, mistcheck.mjs).

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| our Sun's central density at 4.57 Gyr | 18% under BP2000 (Kramers opacity; evolvecheck.json) | 2% under (OPAL, envelope, X0 0.7068, α 1.61) ✓ |
| radii of our 1–3 M☉ stars at half their central hydrogen, over MIST's | 0.63–0.94 (Kramers) | with OPAL and the envelope ✓ |

| what held | |
|---|---|
| the book's metal-free opacity against OPAL's along Model S | within 2–9% (Gaunt factor 1: 20–49% over) ✓ |
| the book's ions supply at least this share of OPAL's metal opacity along Model S (no lines) | 45–61% ✓ |

### S1.12 What the first generation gives back (2026-11-18)

**Replaced:** returns judged on zero-age stars (nuclei.mjs giveback, starmix, cores: declared lifetimes, stirred cores at zero age). **By:** the aged mass ladders at G 1e-17 (six strengths, 0.25–4 M_Ch): each star's processed core at its run's end and its return under declared endings (core growth g 1/1.25/1.5; dead remnants returning their envelope and w 3%/30% of the core's ash; explosion at the Chandrasekhar mass with nuclei.mjs explode's burn shares, expansion f 30/100), then the net yield p on a mass function (alpha 2.35/1.9, 0.25–2.5 M_Ch at every strength, stars dying within 10/30 Gyr) and one-zone galaxies (fusion/tools/yields4.mjs). A first pass on the s 1.5152 ladder alone (p 0.027–0.14) was superseded before it was committed; two slips found on the way: ladders starting at the analogue mass left out the low-mass stars that lock mass away (p above 1 at s 1.55), and the galaxy gave a star born with metals its full primordial ash on top of them (gas Z above 1). **Runs:** `evolve4-8`, `evolve4-9`, `evolve4-10`, `evolve4-11`, `evolve4-12`, `evolve4-13`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| the net yield p at s ≤ 1.55, over every declared choice | none computed on aged stars (zero-age giveback: declared lifetimes) | mostly the rock row from exploding cores; much smaller from s 1.7 up. evolve4-11 to -13 carried all 12 cut stars to the end (28 of 29 short-lived stars reached Xc 10⁻³; s 1.65 4 M_Ch stops at Xc 0.0033), and the last stretch mattered: ash grew by up to a quarter (s 1.55, 2.5 M_Ch: 33% to 41% of the star) and turned heavier (elements 12–15 leading), which raised p's band at s ≤ 1.55 from 0.042–0.17 (evolve4-10; 0.048–0.23 after evolve4-11) and, at s 1.55, iron's share of p from 1% to 19%. An exploding core's ash is now burnt element by element on explode's rows, weighted by mass (it had taken the leading element's row for all of it, so the split jumped when the lead flipped). The last star in (s 1.5152, 1.25 M_Ch) grew a core just over the Chandrasekhar mass at g 1.25, so it explodes at the middle choice too, and a core only just at the limit burns mostly to iron: at s 1.5152 the middle choice returns iron and the rock row about equally (p 0.095 → 0.15), and over the choices iron is 15–63% of p at s ≤ 1.55. From s 1.6 up the rock row stays most of it |

| what held | |
|---|---|
| from s 1.6 up the rock row is most of what explosions return (86–98% of p at the middle choice); near our strength it shares that with this world's iron | |

### S1.13 Where an exploding core's ash goes (2026-11-24)

**Replaced:** an exploding core's burn shares taken from nuclei.mjs explode's row nearest the core's paper mass (rows up to 1.1 M_Ch: cores that cannot stand above the limit, contracting hot to ignition at lower density), and the share burnt to equilibrium placed on the Minnesota drop's single most bound nucleus (element 137, mass 274); the iron near our strength came out 23% / 47% / 24% of p at g 1 / 1.25 / 1.5, not monotonic, and the rock row most of the rest. **By:** every exploding core burnt as explode's core at the limit (its 0.9999 row): a 4D core reaches its ash's ignition temperature only within 4 × 10⁻⁴ of the Chandrasekhar mass, at ~7 × 10²⁷ kg/m⁴ (electron Fermi momentum ~50 m_e c, ours ~10), so it burns 97–100% to equilibrium at explode's f 30–100 (calibrated on ours); the rock row takes over only at f ~10⁴–10⁵ (scan, 2026-11-24). Equilibrium spread by fusion/tools/nse4.mjs: 4D nuclear statistical equilibrium on the trusted MN s 1.5152 b 1.4 drop (Y_e 0.5, ground states, helium-4 at its computed binding) at that density over f and a declared freeze-out 5–10 GK, then β-decay at fixed mass to the most bound charge (m_n − m_H ours, declared); no alpha decay, fission or proton emission open on the masses that carry it. The same at-the-limit row in nuclei.mjs cores (the book's chapter 15 table). yields4.mjs on the same inputs reproduced the published yields4.json byte for byte before the change.. **Runs:** `sandbox: nse4.mjs (6 conditions); nuclei.mjs explode's f scan at the limit; yields4.mjs on the bake folder's 40 G 1e-17 ladder stars; nuclei.mjs cores on the restored cache, spliced into nucleidata.js`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| what exploding cores return near our strength | the rock row and this world's iron in comparable amounts, the iron at element 137 | almost all equilibrium (the rest light ash from winds), the rock row ~1% ✓ |
| where the equilibrium share ends | one nucleus, element 137 (mass 274) | a band: elements 132–139 at equilibrium, decayed to 116–122 (mass 253–290) ✓ |

### S1.14 What the heavy band does to the next generation (2026-11-25)

**Replaced:** the second generation's opacity computed only for the light ash and the rock row (the book's ions stop at element 23), while the exploding stars return mostly elements around 116–122 (stage equilibrium): what the first stars' metals do to the next generation was open. **By:** every ion of elements 113–125 (99.9% of the band) from the book's atom (fusion/tools/ions3.mjs 4 113-125 → atom/js/iondata4h.js; local exchange, non-relativistic, all converged), the 4D hydrogen-like bound–free shapes extended to n = 8 (photoshape.mjs; the old keys unchanged), metals.js addIons4 so the pages never load them; metals4.mjs's band mix (nse4.json postDecay); evolve.mjs gen2=band (opacity, and with seeds the mass in the network's inert top species 16-32) and a zero-age continuation in the metals' opacity for stars much more opaque than their primordial first star. Relativity estimated by scaling every level by the 4D hydrogen-like Dirac–Coulomb ratio (screened charge, or pessimistically its mean with the bare charge): the band's opacity effect moves ≤2.6%. metals4.json and the held/rock cases reproduced or moved ≤2.3% first; gen2.json rebuilt from one current-code set.. **Runs:** `sandbox: ions3.mjs 4 113-125 (13 elements, every ion); metals4.mjs on the eight G 1e-17 Sun analogues; evolve.mjs four 1e-17 1.5152 sun tmax=3: primordial, held and rock (s, sk, k) at Z 0.02, band (k, sk) at Z 0.02 and 0.1`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| what the first stars' metals do to the next generation's opacity | open past element 23 (the rock row: ×1.5 at the centre, up to ×8.6 outside, at Z 0.01) | the band raises it at every depth |
| the second-generation Sun analogue near our strength | with 2% of the rock row, 31% fainter (the first look) | with the heavy band that actually returns, several to more than ten times fainter and much slower ✓ |

### S1.15 The energy of contraction (2026-11-21)

**Replaced:** stars in complete equilibrium: every shell's light from its burning alone, no energy from contraction, so two runs (s 1.5152, G 1e-14 and 1e-11) stopped in the oitrogen stall. **By:** ε_grav = -du/dt + (P/ρ²)dρ/dt with u = (d/2)P/ρ (ideal ions, non-relativistic Fermi–Dirac electrons), implicit in each trial's ρ and P against a reference model at least 1% away in central density (evolve.mjs grav=1, behind a switch, so no quoted result moved); checked on ours first. Three simpler forms failed and are recorded in the code: a grid reference (its interpolation noise swamped the burning), a one-step baseline (the shooting went stiff) and a lagged source (noise). **Runs:** `sandbox: ours 1 and 2 M☉ on OPAL with and without; the two stalled analogues resumed from their checkpoints`, `evolve4-14 (one star past exhaustion)`, `evolve4-21 (the same star on into a red giant, by relaxation with the envelope's partial-ionization gas in the structure; cut at the runner's deadline with its energy books 0.76–0.97, the burning shell under-resolved: provisional)`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| the oitrogen stall | physical, not numerical: no star in complete equilibrium past it (section 4; ages4.json stall) | it was the missing contraction energy: with it both analogues pass the stall and live 1.5 Gyr and 150 Myr more (the stirred core off, the centre cooling, contracting and reheating), then stop again where a stirred core re-forms, which is open ✓ |

| what held | |
|---|---|
| every quoted age and yield (they were computed without it and end at the stall or at exhaustion) | |
| our Sun and a 2 M☉ star: ε_grav moves them by at most 0.1% and 0.14% (the check's value: the largest change in per cent for each) | |

### S1.16 The liquid drop, checked (2026-11-22)

**Replaced:** the heavy end of 4D's burning (equilibrium's end, the stable line, how heavy a stable nucleus gets) read off the trusted liquid drops untested: 'element 103–137, this world's iron'; the abundance page placed its equilibrium share at element 137. **By:** fusion/tools/dropcheck.mjs: the drop built by nuclei.mjs bake's construction (through its own exports, reproducing the baked drops exactly) for ours and held to AME2020's measured masses; the trusted 4D drop held to the network's light nuclei (the adopted ladder model, mass 8–32) beside ours' drop against our ladder; the heavy end with the carried surface thickness ×0.7–1.3 and the three-nucleon range; and a second route, a drop fitted only to light N = Z nuclei, tested on ours and run on 4D's ladder. A first-generation equilibrium share placed on one nucleus was also wrong in itself: equilibrium makes about ten elements (the book's tools/nse.mjs, and a sandbox repeat). **Runs:** `sandbox: dropcheck.mjs on AME2020 (mass_1.mas20)`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| where 4D's burning ends | element 103–137 on the trusted drops (the nuclei and stars chapters); element 137 on the abundance page | somewhere about element 100–250 (mass ~200–500): ours built the same way finds the iron region but low (N = Z peak mass 46 against 56; light fits 40–44); the trusted 4D drop gives only 49–59% of the binding the book computes for its light nuclei (ours: 100–103%); its peak runs 192–356 with the carried surface thickness and 556 at b = 1; a fit to the book's light 4D nuclei puts it at 324–402, which ours says lands low |

| what held | |
|---|---|
| the drops' stable line in ours: within three charges of the measured one to mass 240 | |
| what holds whatever the drop: equilibrium keeps equal protons and neutrons, so its nuclei sit proton-rich of the stable line and decay toward it; nuclei far heavier than ours stay stable (fission and alpha decay open only far past ours on every drop) | |

### S1.17 The final main sequence: Ledoux's edge, contraction on (2026-11-27)

**Replaced:** lives from runs in complete equilibrium (no energy of contraction), an older quadrature for the pinned gravity, stirred cores burnt shell by shell, and the stirred core's edge by Schwarzschild's criterion alone. **By:** every 4D star and ours' OPAL set rerun from zero age with all of it in (evolve.mjs grav=1, the stirred-core zone model, ledoux=0.02: the core takes a layer only within 0.02 in hydrogen of its mixed mean; ε_grav re-solved off for a step it fails; resumes under KHMIN), and each star rerun again on Schwarzschild beside it (bracket4.mjs): the two are the no-overshoot limits of semiconvective mixing. **Runs:** `evolve4-26 to -26c (Schwarzschild, tag v2)`, `evolve4-27 to -27f (Ledoux, tag v3)`, `evolve4-28 (the 12 analogues the list had left out, both)`.

**Decision rule, fixed before the results:** the PI's (2026-11-25, 2026-11-27): Ledoux the main column, Schwarzschild beside it; a run that stops before central hydrogen 10⁻³ gives a lower bound, marked.

| what moved | before | after |
|---|---|---|
| the 4D Sun analogue's life | 10.6–177 Gyr (complete equilibrium, Schwarzschild, the old gravity quadrature) | the range below; the s 1.5152 analogues stop where their stirred core switches off (lower bounds) |
| how many stars' lives the boundary criterion moves by more than 2% | not asked (Schwarzschild only) | those whose unstable region runs past the mixed core into hydrogen-richer layers; Ledoux always the shorter |
| elements past helium in an aged analogue at s ≤ 1.55, as a share of its mass | 9–30% | from the final run's tracks (the s 1.5152 ladder stars stop at core switch-offs, so their processed cores are lower bounds) |
| the net yield p at s ≤ 1.55, over every declared choice | 0.049–0.25 | from the final run's tracks (the s 1.5152 ladder stars stop at core switch-offs, so their processed cores are lower bounds) ✓ |

| what held | |
|---|---|
| ours' lives where the core doesn't grow | 0.6, 0.8, 1, 2 and 3 M☉ within 1% between the criteria |

### S1.18 The galaxy as its own model: inflow, outflow and the edge of what is computed (2026-11-29)

**Replaced:** yields4.mjs's one-zone galaxies: a closed box (no gas in or out), quoted for what the gas holds after 3 Gyr near our strength. **By:** fusion/tools/galaxy4.mjs: one zone with primordial inflow (none, modest, strong) and outflow (none, 1×, 3× the star formation rate) declared and carried as a band with the star formation time, the mass function, the endings and the core-edge criterion's lives (864 galaxies a strength); and the gas's age at Z 0.01 marked as where its own stars stop being first-generation ones.

**Decision rule, fixed before the results:** the PI's (2026-11-29): the galaxy's own choices are declared and carried as a band; past Z 0.01 the curves are what a galaxy of first stars alone would do, not this world's galaxy.

| what moved | before | after |
|---|---|---|
| what the gas holds near our strength after 3 Gyr (elements past helium, by mass) | 0.14–0.16 (a closed box forming stars from all its gas each Gyr) | at the middle choice (inflow as much again as the start, outflow 1×, stars from a third of the gas a Gyr); a closed box leaves little gas, and its Z mostly measures how little ✓ |

| what held | |
|---|---|
| what the stars return | the galaxy reads yields4.json's returns and lives as they are; p is unchanged |

### S1.19 The second generation's lives, fed back: the gas's own metals slow its stars (2026-11-30)

**Replaced:** a galaxy built from first-generation stars alone, whatever gas they are born from, self-consistent only to 1% metals. **By:** mass ladders of second-generation stars born with the equilibrium band at 2% and 10% (evolve.mjs gen2=band, s 1.5152 and 1.55, aged to the end on the final run's settings); their half-hydrogen time over the first generation's (gen2lives4.mjs) scales each born-metal class's lives in galaxy4.mjs; returns still the first generation's. **Runs:** `evolve4-29 to -29e (26 stars, tag g3)`.

**Decision rule, fixed before the results:** the PI's (2026-11-29, 2026-11-30): both curves kept, the first-generation galaxy beside the slower one; the slower one computed to 10% metals.

| what moved | before | after |
|---|---|---|
| what the gas holds near our strength at 10 Gyr, the middle choice (elements past helium, by mass) | 0.084–0.095 (first-generation stars alone) | with the gas's own metals slowing its stars ✓ |

| what held | |
|---|---|
| the first-generation galaxy | the slower galaxy's one-class case reproduces it in every row |

### S1.20 The audited gas: the electron pressure past p_F ≈ 51 m_ec and the 4D composition counted species by species (2026-12-06)

**Replaced:** an electron pressure that capped silently past p_F ≈ 51 m_ec (F01), and a 4D equation of state that took every Z ≤ 2 non-proton as helium-4, with Y_e = (1+X)/2 and an unbracketed density shortcut (F02). **By:** burning.js's electronPressure bracketed and integrated past the old cap (bit-identical inside it); evolve.mjs's 4D composition carrying Y_e and the ions' count species by species; every 4D star rerun from zero age on it, Ledoux (tag f02) and Schwarzschild beside it (tag f02s). Ours' tracks and every number from runs not rerun stay as computed: the second generation and the explosion chain (blocked on an ending model). **Runs:** `evolve4-30 to -30g (Ledoux, tag f02); the last star carried on in evolve4-31 and -31b`, `evolve4-31 to -31h (Schwarzschild, tag f02s)`.

**Decision rule, fixed before the results:** the audit's (Astra, 2026-12-03, F01 and F02) and the PI's (2026-12-05: "Yes queue the ledoux"; 2026-12-06: the regeneration and the Schwarzschild rerun).

| what moved | before | after |
|---|---|---|
| the 4D Sun analogue's life | 9.1–148 Gyr (helium-3 counted as helium-4 in the gas) | the range below; the helium-3 stars live 10–29% longer to exhaustion, the stars near our strength 1–7% |
| elements past helium in an aged analogue at s ≤ 1.55, as a share of its mass | 7–28% | from the audited tracks; the s 1.5152 and s 1.55 analogues stop where the earlier tracks did (lower bounds) |
| how many stars' lives the boundary criterion moves by more than 2% | 18/45, Schwarzschild's column still on the earlier gas: across the two gases the helium-3 stars would have read as longer under Ledoux | both columns on the audited gas: the same count, two stars in and two out (G 10⁻¹⁷ s 1.65 1.6 and 2.0 in, s 1.65 2.5 and s 1.7 0.82 out); Ledoux always the shorter; v2's runaway at s 1.65 2.0 does not recur |

| what held | |
|---|---|
| where the earlier tracks stopped | all twelve of their stops recur at the same central hydrogen on the audited gas (most to three or four figures; the last, G 10⁻¹⁷ s 1.5152 1.0, at 0.0245 against 0.0241): they are not the gas's error |
| the opacity metals add | metals4.json's factors move in the fourth figure: the zero-age gas is hydrogen and helium-4, which the old gas counted right |

### S1.21 Helium-3 captures an electron (2026-12-13)

**Replaced:** a network in which helium-3 had no way out but ³He + ³He (and ³He + ⁴He), and nothing burnt the triton-like 1-3. **By:** electron capture in the plasma on every nucleus whose capture is open (⁷Be's in-core rate at its Q, ¹³N's |M|²), and 1-3 + p → ⁴He at the network's d + p rate (rates4.mjs extras; amend lays them on the baked network). Found on the Δm map (papers/p3, dmmap4.mjs): the book's own masses put 1-3 below helium-3 by more than m_n − m_H.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| hydrogen burning's sorting at the Sun's pace (past helium / helium / helium-3) | 14/15/27 | 14/42/0 ✓ |

| what held | |
|---|---|
| helium-3's gap to 1-3 in the book's masses (MeV), more than m_n − m_H 0.782 (ours' 0.764 × the 4D nucleus's size; computed in stage he3audit) | 0.912–1.065 |
| the grid mass model's comparison, not rerun (its network can't be rebaked from the kept nuclei runs); on the network before the captures | 0 of 56 points differ ✓ |

### S1.22 Helium-3's gap computed, not scaled (before the rerun of sections 3–5) (2026-12-13)

**Replaced:** nuc4.mjs's helium-3 below 1-3 by ours' 0.764 MeV × the 4D nucleus's size against ours (helium-4's rms radii). **By:** the protons' Coulomb energy in helium-3 from the book's own mass-3 Monte Carlo in each world (fusion/tools/he3gap4.mjs: nuclear.js fixedNode, Minnesota × s, the he4 command's settings), ours as the check and the reference; checked after the runs by a stochastic variational calculation of the same problem (he3gap4.mjs svm).

**Decision rule, fixed before the results:** Fixed 2026-12-13, committed before any run. (1) E_C is the extrapolated estimate 2·mixed − trial, two seeds a world; σ the larger of the combined Monte Carlo error and half the seeds' difference, carried into the gap. (2) The adopted gap is the ratio convention, 0.764 × E_C,4/E_C,3; the additive one, 0.764 − E_C,3 + E_C,4, is the check. (3) At a strength, helium-3 captures if both conventions put the gap above m_n − m_H = 0.782 MeV by more than 2σ, is stable if both put it below by more than 2σ, and is undecided otherwise; an estimate whose mixed and trial values differ by more than the gap's margin to 0.782 is undecided too. (4) Captures at every strength: the network keeps the capture with B(2-3) set from the computed gap, and the rerun of sections 3–5 goes ahead. Stable at every strength: helium-3's capture is taken out (the other captures stay), figure 1 goes back to its helium-3 points, and the rerun covers only the other captures. Undecided anywhere: both networks are carried as a band there and nothing is rerun until the PI decides..

| what moved | before | after |
|---|---|---|
| helium-3's gap to 1-3 in 4D (MeV): ours' 0.764 × E_C,4/E_C,3, the protons' Coulomb energy in each world's helium-3 by the mass-3 Monte Carlo (he3gap4.json) (the rule's estimate; the variational values replaced it in the next stage) | 0.912–1.065 | 0.864–1.030 |
| helium-3's half-life in a core at the electron-matched G₄ (yr) | 86–414 (s 1.85–1.5152; quoted at first as 60–600, mean lives) | 59–1659 |

| what held | |
|---|---|
| the rule's verdict at each of the eight strengths: both conventions above m_n − m_H by more than 2σ (σ 0.005 MeV, the margin 0.08–0.25 MeV), the mixed–trial spread inside the margin | captures at all eight (build.mjs he3Numbers stops otherwise) |
| the Monte Carlo's mass-3 energy against the network's B(1-3), at each strength | equal to the keV (the same code, settings and seeds as the runs behind nuc4.mjs) |
| the check, not in the rule: the same three-body problem by the stochastic variational method (he3gap4.mjs svm, 150 correlated Gaussians, converged to 10⁻⁴ MeV). In 4D it agrees with the Monte Carlo (E within 0.08 MeV, E_C within 0.8%); in ours the Monte Carlo's E sits 0.29 MeV above the variational bound and its E_C 6.6% high, so the adopted (Monte Carlo) gaps run ~6% under the variational ones | variational gap 0.914–1.103 MeV, Q +0.13 to +0.32: captures at all eight, as decided; adopted in the next stage |

### S1.23 Helium-3's gap: the variational values adopted (an amendment after the audit) (2026-12-14)

**Replaced:** the Monte Carlo's helium-3 gap (the he3audit rule's estimate, kept as that stage's decision), carried in data4.js rounded to the keV. **By:** the variational calculation of the same problem (he3gap4.mjs svm; he3gap4.json check, adopted), carried at full precision (nuc4.mjs he3Gap, rates4.mjs finish, amend). Astra's independent audit of A8 reproduced the variational column to 7 × 10⁻⁵ MeV and found the Monte Carlo's extrapolated E_C biased in ours (+6.6%; the pair guide's squared overlap with the ground state 0.828), ours being the ratio's denominator; it recommended keeping the rule's decision and adopting the variational values in a dated amendment.

**Decision rule, fixed before the results:** Astra's recommendation (2026-12-14): preserve the Monte Carlo outcome as the original decision, adopt the variational values for later calculations, and show the fixed-mass sign survives (it does: Q +0.13 to +0.32 MeV at all eight strengths, build.mjs he3Numbers).

| what moved | before | after |
|---|---|---|
| helium-3's gap to 1-3 in 4D (MeV) | 0.864–1.030 (Monte Carlo) | 0.914–1.103 (variational) ✓ |
| helium-3's half-life in a core at the electron-matched G₄ (yr); the rate goes as Q³ | 59–1659 | 27–391 ✓ |
| the neutrino paper's Δm map (papers/p3 dmmap4.json burn rows), rerun on the adopted gap: its rows had not been rerun after the capture was added, and the audit found three of eighteen targeted rows changed outcome | as run before the capture's gap was computed | rerun (16 burn runs, both capture settings; each row records why it stopped): 6 of 864 rows change outcome against the old rows, s 1.85 at Δm 1.6 MeV, helium-3 to helium at every G₄ (capture now open to Δm 1.61); the audit's three (s 1.6–1.65 at Δm 1.45) keep their old outcome on the variational gap |

| what held | |
|---|---|
| hydrogen burning's sorting at the Sun's pace | 14/42/0 ✓ |
| the verdict | captures at all eight strengths under both methods and both conventions; with Minnesota's spin dependence restored (A4's exchange, u 0.938) Q +0.150 MeV at s 1.5152; over the audit's transfer conventions the smallest Q is +12.5 keV (100 keV of non-Coulomb terms in ours, none in 4D) |

### S1.24 Sections 3–5 rerun on the network with helium-3's capture (rules and expectations fixed first) (2026-12-14)

**Replaced:** the energy law (eps4.json), the zero-age sequences (lifetimes-1, gravity-1), the Sun analogues and every aged track, all computed on the network before helium-3's capture, where helium-3 stranded as ash at s ≥ 1.7. **By:** the same tools on data4.js with the capture and the adopted variational gap (he3amend): eps4.mjs, mainseq.mjs net (the 96 sequences of lifetimes-1 and gravity-1), lifetimes4 and gravity4, then the evolve4 ladders (Ledoux ΔX 0.02 the main column, Schwarzschild beside it, tag he3). **Runs:** `eps4 (sandbox, 2026-12-14): fusion/eps4.json on the amended network, ladder model only (the grid model cannot be rebaked); audit points fusion/tools/eps4check.mjs → data/eps4check.json (audit sheet A9)`, `lifetimes-he3-1 (runner, queued 2026-12-14): the 96 zero-age sequences of lifetimes-1 and gravity-1 on the new law; superseded before use by the A9 correction (stage a9integrator)`, `lifetimes-he3-2 (runner, 2026-12-15, at 2ec8484a5): the same 96 sequences on the A9-corrected law and integrator, all 96 exit 0, none cut; two ladders (G 10⁻¹⁴, s 1.6 and 1.65) stalled walking down and were rerun in the sandbox on 2026-12-16 after the solver change disclosed in he3rule1, bit-identical on the stars they share with the runner’s`, `eps4check at the new centres (sandbox, 2026-12-16): the table within 0.89% of the direct burn at every strength’s G 10⁻¹⁷ analogue`, `evolve4-32, -32b, -32c (runner, 2026-12-16, tag he3): the 64 aged Ledoux tracks; superseded after two legs. Helium-3 now lives 27–391 yr in a core (its capture), but the structure’s energy law put only species living under a year in steady state and held helium-3, which each step’s burn brings to equilibrium: the law and the burn disagreed by up to ×1.7, 23 stars never settled (a growing two-step flip-flop of the core’s temperature), 8 stopped on the energy books and 3 found no solution. Fixed in the code, not in any choice: shell4.js fastYr, evolve.mjs fast= (the cut 10⁴ yr; the zero-age star at the 1-yr cut, the settling widening it with its step). In the sandbox the four kinds of failure run on with the books within 0.1%, and a star that had run (G 10⁻¹⁷ s 1.6 2 M_Ch) is unchanged within 0.14% in age at fixed central hydrogen. The 14 tracks that ended on he3 are kept as the comparison`, `evolve4-33 (runner, queued 2026-12-16, tag he3f): the same 64 Ledoux tracks from zero age, fast=1e4; legs a–l to 2026-12-20, all 64 ended (s 1.5152 2.0 stops past its switch-off at Xc 0.0595, 1.391 Gyr; f02 stopped at 0.0677). Five stars would not start at zero age (the energy law's steady-state cut is per shell, so fresh gas's ε jumps where a species crosses it: ×2.8 at 27.2 MK as ceryllium-8 enters, ×2.2 at 32.6 MK with 5-10); a numerical device, worked round in code, not in any choice: s 1.55 1.6/2/2.5 M_Ch walked up in mass from 1.25 (walkfrom=), s 1.55 4.0 solved at a 0.3-yr zero-age cut with the settling widened from there (zfast=), s 1.5152 2.0 walked from 1.6 with that settling at 1 yr; each matches its f02 track at fixed central hydrogen to ≤ 0.05% in L and Tc`, `evolve4-34 (runner, from 2026-12-18, tag he3fs): the Schwarzschild column, the same 64 commands without ledoux=0.02`, `decomposition (runner, 2026-12-19, tag he3fL, burn=legacy): G 10⁻¹⁷ s 1.7 2.0, s 1.6 1.25, s 1.65 1.25 M_Ch on the old shell burn, to split rule (4)'s moves into the capture's part (f02 → he3fL) and the integrator's (he3fL → he3f). Collected 2026-12-20 (legs k–l): whole lives to central hydrogen 10⁻³, he3fL against he3f, s 1.7 2.0 0.668 / 0.666 Gyr (−0.2%), s 1.65 1.25 10.03 / 10.30 (+2.7%, the Ledoux-mixed core's knife-edge: younger by 9–18% at every Xc to 0.01, then a slower last stretch); s 1.6 1.25 −0.1% at fixed Xc to 0.04 (not run further: the integrator's part is settled)`.

**Decision rule, fixed before the results:** Fixed 2026-12-14, before any result. (1) Nothing is re-chosen: the Sun analogue stays the star whose zero-age core halves its hydrogen in our zero-age Sun's 11.1 Gyr, at each G and s; G 10⁻¹⁷ stays the chosen gravity; the G 10⁻¹⁷ ladders keep their masses in M_Ch; Ledoux ΔX 0.02 stays the main column with Schwarzschild beside it; stops and checkpoints that no longer re-solve are lower bounds, as in the F02 rerun. (2) Every moved number replaces its predecessor, which is kept as then; no result is dropped for being unwelcome. (3) Expected, from the sandbox energy law of 2026-12-13 and the physics (helium-3 now ending as helium-4, about four times the energy a proton where it stranded): ε̄ ×3–5 below 10 MK and ×1–2 at 10–30 MK; a star of a given mass needs less hydrogen for its light where helium-3 stranded (s ≥ 1.7, part of 1.65), so there the analogues move to heavier stars and the lives at fixed mass lengthen; at s ≤ 1.6 analogue masses and aged half-lives move by 10% or less. (4) Reported to the PI before the regeneration goes on: any s ≤ 1.6 analogue or aged half-life moving by more than 10%, any centre changing its outcome (past helium or helium), a new kind of stop, or any move against the directions in (3).

| what moved | before | after |
|---|---|---|
| the 4D Sun analogue's life | 9.6–147 Gyr (the f02 tracks, the network before helium-3's capture) | on the corrected network, 32 analogues (three new: G 10⁻¹¹ s 1.7, 1.75, G 10⁻¹⁴ s 1.7) ✓ |
| elements past helium in an aged analogue at s ≤ 1.55, as a share of its mass | 7–27% | the G 10⁻¹⁷ s 1.5152 analogue now runs past its core switch-off to Xc 0.035 (it stopped at 0.371) and holds 39%: a run that went further, not new physics; the rest move by a few points ✓ |
| what the first stars' metals do to the next generation's opacity | 1.8–5.8 (at Z 0.01, on the f02 analogues) | on the corrected analogues ✓ |
| how many stars' lives the boundary criterion moves by more than 2% | 18/45 (f02 / f02s, the network before helium-3's capture) | both columns on the corrected network (he3f / he3fs, evolve4-33 and -34). Of the G 10⁻¹⁷ ladder stars both comparisons hold, five moved in (s 1.55 1.25; s 1.6 1.6, 2.0, 2.5, 4.0) and four out (s 1.55 1.6; s 1.65 1.6, 2.0; s 1.8 2.5); the analogues are new stars at new masses: six of the seven that moved before still do (G 10⁻¹¹ s 1.65; 10⁻¹⁴ s 1.6, 1.65; 10⁻¹⁷ s 1.6, 1.65; 10⁻²⁰ s 1.7), G 10⁻¹⁷ s 1.55 joins them, and G 10⁻¹¹ s 1.6 leaves the comparison (it stops on Schwarzschild at central hydrogen 0.027, already 14% past Ledoux's whole life). Ledoux is still the shorter side wherever the two differ; the largest gap is now the G 10⁻¹⁷ s 1.6 analogue, 52% (was 46%). G 10⁻¹¹ s 1.55 stops on Schwarzschild at central hydrogen 0.0027, 20.79 Gyr (Ledoux finished at 20.32): a lower bound, not compared ✓ |

### S1.25 The network’s time integration given error control (audit A9, Astra) (2026-12-15)

**Replaced:** the network loop of net4.js and net.js (and evolve’s shell burns, shell4.js): backward-Euler steps of up to 25% change with no control of the time error, reporting the first step past the target. Astra’s A9 audit (2026-12-14) found its half-lives 1.4–4% long at s ≤ 1.65 and 11–17% long at s ≥ 1.7, and 634 of eps4.json’s 2316 half-lives off by more than 10%. **By:** fusion/js/stiff.js: integrate (a backward-Euler step and two half steps, combined by Richardson extrapolation, the step controlled at rtol 10⁻⁵, atol 10⁻⁷; the crossing found by secant and bisection to 10⁻⁸; the end time landed exactly) and span (the same for a fixed span, shell4’s burns; BURN4=legacy keeps the old loop). eps4.json rebuilt at 60 temperatures a decade (121 × 11). The same integrator burns ours’ calibration. **Runs:** `eps4 (sandbox, 2026-12-15): fusion/eps4.json rebuilt on the integrator`, `eps4check (sandbox, 2026-12-15): A9’s nine cells and the corner re-run directly → data/eps4check.json`, `lifetimes-he3-2 (runner, 2026-12-15): the 96 zero-age sequences (stage he3rerun)`.

**Decision rule:** none was fixed in advance; the stage's results were read as they came.

| what moved | before | after |
|---|---|---|
| our zero-age Sun’s core hydrogen half-life at fixed T and ρ, the Sun analogue’s target (Gyr) | 11.13 (the old loop, kept as ours.thLegacyGyr) | 10.42 ✓ |
| A9’s cells: the old loop’s half-life over the corrected one | taken as exact | +1.4% to +4.2% at s ≤ 1.65, +12.9% to +20.9% at s ≥ 1.7 |

| what held | |
|---|---|
| A9’s nine cells and the corner against Astra’s independent SciPy BDF | within 0.002% |

### S1.26 The Sun analogue defined on the integrator that defines it (an amendment to the he3rerun rule, after the zero-age results and before any aged run) (2026-12-16)

**Replaced:** the he3rerun rule (1)’s Sun analogue at our zero-age Sun’s 11.1 Gyr: the half-life the old network loop gave (11.13 Gyr), which took backward-Euler steps of up to 25% with no control of the time error and reported the first step past the target (audit sheet A9, Astra, 2026-12-14). **By:** the star whose zero-age core halves its hydrogen in our zero-age Sun’s half-life computed by the same integrator as the 4D stars’ (fusion/js/stiff.js, error-controlled, crossing found to 10⁻⁸): 10.42 Gyr since A9. lifetimes4 keeps the old loop’s value beside it (ours.thLegacyGyr). The rule is otherwise unchanged and the amended rule is kept beside the original, which stands as then.

**Decision rule, fixed before the results:** Fixed 2026-12-16, after the zero-age results of lifetimes-he3-2 and before any aged run; the PI decided it. (1) The analogue’s definition is kept, our zero-age Sun’s core half-life, and its number is taken from the integrator now used for both worlds; the old number was that integrator’s error, not a choice. (2) The rest of he3rerun rule (1) stands: G 10⁻¹⁷ stays the chosen gravity, its ladders keep their masses in M_Ch, Ledoux ΔX 0.02 stays the main column with Schwarzschild beside it, and stops and checkpoints that no longer re-solve are lower bounds. Rules (2)–(4) stand. (3) The amendment was allowed only because it changes no outcome: on lifetimes-he3-2 the 88 Sun analogues at 11.13 and at 10.42 Gyr differ by at most 1.9% in mass and 0.19 MK at the centre, and no analogue changes its outcome. (4) Disclosed with it, also made after the zero-age results: the main-sequence solver (atom/js/mainseq.js, tools/mainseq.mjs) now accepts a stall already under its 10⁻⁵ solve bar, halves a failing ladder step up to five times (was three), and starts a still-stalled star afresh as it does the first; a ladder that never stalled is unchanged (two G 10⁻¹⁴ ladders, s 1.6 and 1.65, rerun locally on these, bit-identical on the rows they share with the runner’s).

