# Paper 4: the main article's storyboard

Planning pass for the restructure (PI, 2026-12-20: "full restructure … a planning pass with a storyboarding exercise for
the article. I want economy, and to keep the important things … infinity supplemental, but main article should be
coherent"). The visual version is `storyboard.html` (four.mino.mobi/papers/p2/storyboard). This file is the agents' copy.
Nothing in `text/` moves until the PI signs off on the panels and the four decisions at the foot.

## The spine

In four dimensions the strong force, the weak force and gravity have to be chosen again. A narrow window of nuclear
laws lets hydrogen burn. Inside it stars are generic and long-lived, and near our strength they burn past helium while
still on the main sequence. Whether they ever give that ash back is open: no core that can stand lights it.

Title: *Choosing the nuclear and gravitational laws for four dimensions: how its stars burn, and what they hold.*

## Rules the restructure keeps

1. **One panel, one claim, one piece of evidence.** Everything else is supplement.
2. **One clock.** Figure 1's points are a burning map at a fixed pace, said once. From panel 7 on, stars have aged
   lives only; the zero-age 10.4 Gyr appears only as the rule that picks the analogue.
3. **The main text is on the present network or it is not in the main text.** No "before the capture", no
   "on the audited gas", no dated notices. The history lives in S1 and on the audit sheet.
4. **Status words stay:** computed, carried, chosen, open.

## The panels (≈ 5,700 words; 4 figures and 1 table, down from 15,100 words and 6 figures)

| # | Beat | The claim | Evidence | Words | From (current) |
|---|---|---|---|---|---|
| 0 | Abstract | the spine, in five sentences | — | 220 | rewrite |
| 1 | Why the laws must be chosen | ours don't carry over; paper 1 pinned the charge law; three more to choose; our world is the check | — | 350 | §1, trimmed |
| 2 | The strong window | the deuteron binds and the diproton doesn't for s 1.4002–1.8909; 1.5152 binds it as ours | Fig 1, axis | 300 | §2.1 ¶1 |
| 3 | The weak window | G₄ has units of mass⁻³; half the hydrogen survives only if G₄ is about ours at the electron's energies; the lines step half a decade per decade of the clock because freeze-out depends on G₄²t₁ alone | Fig 1, lines | 450 | §2.1 ¶3–4 |
| 4 | Where the plane can burn | p + p opens at s 1.4984 (pep at 1.4516); the forces trade through p + p; a core at the Sun's pace climbs past helium only below s ≈ 1.6 at G₄ = G_F/m_e; our own forces sit inside every window | Fig 1, points | 450 | §2.1 ¶2, 6, 9–10 |
| 5 | The burning path | two helium-4s bind, so helium burns with no Hoyle state and protons climb from ceryllium-8; no cycle like CNO (the closing step costs ≥ 19 MeV); helium-3 captures an electron, so the chain always finishes at helium-4 | **new Fig 2**, a reaction-path schematic | 550 | §2.1 ¶7–8; §2.2.5 |
| 6 | The machinery, on our Sun | burning law within 4% of Model S; L(t) within 3.6% of BP2001 to 4.6 Gyr; on OPAL, 1–3 M☉ within 10% of MIST; the book's own opacity, which 4D stars carry, within 2–9% of OPAL for metal-free gas; what doesn't match is diffusion and overshoot | Table 1 | 500 | §4.1 + 4.2's opacity paragraphs |
| 7 | Gravity, and the Sun analogue | gravity pinned at 1/r, its strength an axis; long-lived stars at every G; G 10⁻¹⁷ chosen in effect; the analogue (zero-age core as slow as our zero-age Sun's, 10.4 Gyr) is a declared stand-in | Fig 3a (today's 2a) | 450 | §3.1 ¶1–2 |
| 8 | The aged lives | aged, the 32 analogues halve their central hydrogen in 9.7–153 Gyr, 2–32× our Sun on the same code; slowest nearest our strength | Fig 3b (today's 3) | 450 | §4.2 ¶1 |
| 9 | Burning past helium on the main sequence | near our strength the core climbs while burning hydrogen; its steep captures give convective cores with no CNO; the stars hold 7–39% past helium at s ≤ 1.55, far less above | Fig 3b's shading | 450 | §3.1 "what the analogue burns to", "convective cores"; §4.2 "what the aged stars hold" |
| 10 | Where the lives are bounded | the core's edge matters more than in ours (Ledoux stand-in against Schwarzschild); the s 1.5152 stars stop where the stirred core switches off: lower bounds; no overshoot, no diffusion | text (numbers wait on he3fs) | 400 | §4.2 "edge", "switch-off" |
| 11 | How they end: open | a core that can stand has a hottest state, ≤ 2.33 GK below the cold limit (1.52 of the estimate); element 8 needs 2.62, so the s ≤ 1.55 ash never lights in a standing core; which stars' cores reach the limit; past it the core collapses (a first model), and whether it explodes is a neutrino question for the map paper | **new Fig 4**: (a) hottest states against ignition, (b) which stars reach the limit | 700 | F01; rung 1b (`hottest4.json`, audit A10); census |
| 12 | What this universe is like | a narrow nuclear window, generous stars, ash made on the main sequence and held; what follows: the map paper, the chosen world | — | 400 | §6, rewrite |

## The supplement (as built, 2026-12-20)

The old section pages became the supplements whole, so links and cross-references hold (a small change from the plan,
which split our Sun from the aged stars):

| | Holds | Page |
|---|---|---|
| Methods | how each link is modelled | methods.md |
| S1 | every stage that moved a number, with what it moved | stages.md |
| S2 | the windows in full: methods, inputs, checks (figure 1) | windows.md (old §2) |
| S3 | zero-age stars in full: the analogue table by G, core densities, the mass models, the whole old figure 2 | lifetimes.md (old §3) |
| S4 | our Sun and the aged stars in full: the four layers, OPAL, the book's opacity, metal-free MIST; the stops, the energy of contraction, the edge table, the look past hydrogen | ageing.md (old §4) |
| S5 | the ending model: hottest states, no flash past the limit, the climb to collapse, the remnant and the budget | endmodel.md (new) |
| S6 | the abundance chain as computed under the withdrawn ignition, frozen: give back (moved from §4.2), the galaxy, the second generation | abundances.md (old §5) |
| Audit sheet, status | as before; A10 added 2026-12-20 | audit.md, status.md |

The main article: abstract.md, intro.md (§1), nuclei.md (§2, panels 2–5), sun.md (§3, panel 6), stars.md (§4, panels
7–10), ending.md (§5, panel 11), discussion.md (§6). Figures: 1 windows.svg, 2 path.svg (new, `figures/path.mjs`), 3a
lifetimes-a.svg (`figures/lifetimes.mjs a`), 3b ages.svg, 4 ending.svg (new, `figures/ending.mjs`, from hottest4.json and
cores4.json, `fusion/tools/cores4.mjs`). Table 1 in sun.md.

## Defects to fix on the way

- §3: an empty-token paragraph ("Where none is found at stronger gravity (), …").
- §4.2: "One more analogues … 0.07–0.07 … one where …, the other …" (the count went from two to one).
- §4.1: "Section 3 took 2.41" (now 10.4 / 4.6; `suncheck.mjs` hard-codes 11.1).
- §6: "lights its ash only at the Chandrasekhar mass" (F01) and "the two no-overshoot limits" (F03).
- The abstract's yields and galaxy numbers (the pre-capture chain).

## Decisions for the PI

1. **Title.** As above, or *…: stars that burn past helium*. Recommend the first.
2. **New figure 2**, the burning path. The paper's distinctive physics has no picture today. Recommend yes.
3. **Panel 11's collapse sentence.** The collapse model is unaudited: one sentence marked "a first model, S5", or stop
   at "past the limit, open". Recommend the one sentence.
4. **The abundance chain.** Frozen as S6 now, or moved wholesale to the map paper. Recommend S6 now; the map paper
   takes it up.

## After sign-off

1. A text file per panel; the build assembles the main article from them and the supplement pages from the rest.
2. Figures 2 and 4 (new); figure 3 merged from today's 2a and 3.
3. Cut material into S2–S6; the defects fixed as it moves.
4. Abstract, introduction and discussion written last, from the panels.
5. Panel 10's numbers when the Schwarzschild column (he3fs) lands; then freeze, then Astra on A10. **Done: frozen 2026-12-20.**
