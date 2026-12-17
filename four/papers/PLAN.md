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

## Status

| deliverable | where | state (2026-12-17) |
|---|---|---|
| 1 paper 4 | `papers/p2/` | rerun leg 4 of the 64 Ledoux tracks running (evolve4-33d, 9 stars); 5 stars held at zero age; regeneration waits on both |
| 2 the map | `papers/p3/` | layers computed in the sandbox (windows, neutrino4 grid, Δm map); outline only, no draft |
| 3 the chosen world | `p3/provenance.json` `chosenworld` | criteria registered; candidate comparison not run |
| 4 the abundance | `abundance/` | the default world's from the earlier network; versioned, tagged files not built |
