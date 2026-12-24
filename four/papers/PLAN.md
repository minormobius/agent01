# The plan of record (2026-12-17)

PI, 2026-12-17: "we have somewhat competing interests at play. First, there's logging the methodology, and the
discovery. Second there's a resulting abundance we can bring into molecular work … I have an interest in bringing
forward a stew that yields distributed higher mass material. The range of worlds imaginable is itself an interesting
result." Agreed the same day ("I'm on board … neutrinos in scope for [the map paper] … then we finish up paper 4").

The human-readable page is [`plan.html`](plan.html) (four.mino.mobi/papers/plan). This file is the record; change both
together.

## The principle

Choosing a world because it makes heavier elements is a choice like any other the programme states, with its cost
(our own universe is selected the same way). What is not allowed is tuning until a result looks good and reporting it
as what the physics gave. So the four deliverables keep apart **what the default world makes** (deliverable 1),
**how the outcomes vary over the parameters** (2) and **the world we choose to build on** (3), and the choice is made
against criteria written down before the runs that test it (the he3rerun pattern).

## The four deliverables

1. **Paper 4, the stars paper (`papers/p2/`): the method and the default world.** Scope: the default world only
   (G 10⁻¹⁷, G4X 5.20, our Δm, s 1.5152–1.9): stars, lives, ladders, the past-helium window and the ash they make. It
   ends at "the ash is made; whether it is returned turns on the collapse", and hands the explosion question to the
   map paper. Needs: the he3f rerun finished (evolve4-33 legs), the five stars that fail at zero age started, the
   regeneration (ages4, ash4, metals4, yields4, abund4, galaxy4, aged.js, the paper, the book, the pages), then
   frozen and sent to Astra. **This is the current effort.**
2. **The map paper (`papers/p3/`, neutrinos in scope; journal number at publication): the range of worlds.** Four
   axes (strong s, weak G4X, gravity G, Δm) and their layers: the deuteron, the first minutes, burning past helium,
   CNO, and the collapse's neutrino heating (the explosion layer). Most is computed: windows.json, neutrino4.json's
   grid, the Δm map (dmmap), the far corner where hydrogen decays. The headline is how narrow the region is where
   stars burn past helium and their cores also explode: s ≈ 1.50–1.53 at G 10⁻¹⁷, wider at weaker gravity. The
   neutrino outline (`p3/OUTLINE.md`) becomes this paper's outline; neutrinos are the layer that makes the map
   matter, and the chosen world (3) is its worked example.
   *Corrected 2026-12-24:* that headline came from a gravity unit error. Heating as ours is a window (s 1.5152: G4X
   4.0–4.2 at G 10⁻¹⁷, or the default 5.2 at G ≈ 10⁻¹¹), and *stronger* gravity helps (`p3/provenance.json` `c3units`).
3. **The chosen world: a short spec and its full run.** One file fixes s, G4X, G, Δm and the clock, picked from the
   map against the criteria registered in `p3/provenance.json` (stage `chosenworld`, 2026-12-17). Then its ladders on
   the runner, the collapse model at its settings, and **explosion yields**, the one new build: rung 2 says the
   shocked ash layers burn partway to elements ~16–30 and the inner ejecta recombine to the band at Y_e ~0.4; that
   is a description, not yet a yield table. It is the weakest link and goes to Astra early.
4. **The abundance handoff to the molecular work.** One abundance file per world (default, chosen), each element
   tagged *computed*, *carried* (from rung 2's stages) or *assumed*, so the chemistry knows what it stands on. The
   light end (hydrogen, the past-helium light ash, elements ~6–11) is robust in every world and the chemistry can use
   it now; the heavier middle arrives with (3). Meanwhile the chemistry can bracket a lean and a rich abundance.

## Order of work

1. Now, needed by every path: finish the he3f rerun; start the five zero-age stars (G 10⁻¹⁷ s 1.5152 2.0, s 1.55
   1.6 / 2.0 / 2.5 / 4.0; the idea is to walk the zero-age star up in mass from a lighter neighbour that starts).
2. Freeze paper 4: regeneration, then Astra.
3. In parallel, sandbox and cheap: compare the candidate worlds on the map's layers; the PI picks; the chosen
   world's expected results are registered before its ladders run.
4. The chosen world's ladders on the runner, then explosion yields, then its abundance.
5. The map paper written around the map, with the chosen world as its worked example.

## Future work, not scheduled

**Gravity's exponent η (PI, 2026-12-21: "very interesting but … future work").** Every result so far pins gravity at
1/r, like the charge law. Under a pinned 1/r^η a self-gravitating ball balances as K·M^(Γ−2) ~ G·R^(d(Γ−1)−η) and is
stable only for Γ₁ > 1 + η/d. Fully relativistic electrons have Γ = 1 + 1/d, so **a cold limit (Chandrasekhar's mass)
exists only at η = 1, in any dimension**, and paper 4's ending (no ignition below the limit, collapse past it) rests on
that. Expected, not computed:

- η < 1 (e.g. ½; stability needs Γ₁ > 1.125 in 4D): relativistic electrons and radiation are stable, so there is no
  cold limit. A heavier core is smaller and denser and its hottest state keeps rising, so a heavy enough core should
  light element-8 ash while degenerate. That is a thermonuclear flash, the explosion route F01 closed, reopened by the law.
- η = 1.5 (Γ₁ > 1.375): electrons fail before they are fully relativistic, so the turnover comes at lower density and
  cores stay cooler. Radiation-dominated stars go unstable at lower mass. Gas keeps half today's margin (0.125, was 0.25).
- η = 2, 4D's Gauss law (Γ₁ > 1.5): ordinary gas is marginal and no star is stable; the reason gravity was pinned.
- Also: orbits stay stable for η < 2 but close only at η = 1, so other values give precessing rosettes (the orrery). The
  limit's clean scaling with gravity's strength, N_Ch ∝ α_G^(−d/(d−1)), is itself an η = 1 result.

Whether η is a choice: if gravity and charge share the vacuum, gravity's η is the charges', which paper 1 fixed at 1
(bracketing atoms at 0.5 and 1.5). Moving gravity's alone would be a new **chosen** axis, a fifth beside s, G4X, G and
Δm. Tools that exist: the shell kernel for any η (`atom/js/kernel.js` `k4eta`, `kEtaTab`, from paper 1) and the star
code's law table (`atom/js/stars.js` `LAWS`). **First step when picked up** (sandbox, about an hour, nothing frozen
touched): the cold sequence and hottest states at η = 0.75, 1, 1.25 and 1.5. Does a cold limit exist, and does
element-8 ash light below it? Only if that moves the ending does it earn the full pipeline: zero-age tables, analogues,
lives, ladders, all rebuilt at each η.

## Status

| deliverable | where | state (2026-12-17, paper 4's row 2026-12-21) |
|---|---|---|
| 1 paper 4 | `papers/p2/` | (2026-12-21) **released**: version 1 frozen at `papers/p2/v1/`, audited (A10, a whole-paper review and a release review, all acted on), published as rxiv records on minomobi.com; code and data at tangled `first-stars` (MIT) |
| 2 the map | `papers/p3/` | layers computed in the sandbox (windows, neutrino4 grid and windows, corrected 2026-12-24, Δm map); outline only, no draft |
| 3 the chosen world | `p3/provenance.json` `chosenworld` | (2026-12-24) comparison run (`p3/data/candidates4.json`): the two expected candidates fail on corrected gravity units; two new ones stand, C (weak force down) and D (gravity stronger). Waiting on the PI's pick |
| 4 the abundance | `abundance/` | the default world's from the earlier network; versioned, tagged files not built |
