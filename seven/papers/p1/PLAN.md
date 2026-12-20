# Seven around: plan for a paper

Written 2026-12-19, at the PI's request, before the paper's own work. It follows the form of the wing paper's
plan (`kata/papers/w2/PLAN.md` on kata's branch). Nothing below is a result of the paper yet. Statements marked
**(to derive)** are pencil work done once and unchecked; they are here because they decide what gets done.
Statements marked **(in hand)** are computed, stored in this directory's parent and tested by
`seven/seven.selftest.mjs` or `seven/lab/verify.py`, but not audited by anyone else.

**2026-12-20: a first draft exists** ([`DRAFT.md`](DRAFT.md), `paper.html`, `paper.pdf`; source `text.md`). Its centre is not the one planned below: it is
the theorem in four dimensions (P7, by the route of `NOTE-four.md`'s Proposition E), with P2, P3 and the
propositions on symmetric sheets round it. P4, P6, P8 and P9 are not in it.

Prior art is in [`PRIOR-ART.md`](PRIOR-ART.md). The page is `seven/`; the lab is `seven/lab/`.

## 1. The question

Join unit equilateral triangles edge to edge, seven at every corner, flat, with no two passing through each
other, and never let the sheet join up with itself. **Can it go on for ever?** In three dimensions this is open
(Schwartz and Banchoff, as quoted by Howison in 2007; Séquin's group in 2015; Richter).

Four things are run together in the folklore, and the paper keeps them apart:

| | the easy side | the open side |
|---|---|---|
| triangles | may be creased: embeds (Burago and Zalgaller) | **stay flat** |
| the sheet | may join itself: goes on for ever (icosahedra and octahedra) | **never joins** |
| clearance | none asked | a fixed gap between parts: must stop (P2) |
| dimension | high enough: goes on for ever (P3, to derive) | **three, and four** |

## 2. What is in hand

- A sheet of **seven full layers, 5,887 triangles**, in three dimensions (`seven/grown.js`, since 2026-12-19),
  unit to 10⁻¹⁵ with a closest approach of 0.083 between parts that share no corner. The six-layer sheet
  (2,240 triangles, closest approach 0.31) is kept as `seven/lab/sheets/grown_6.json`. The largest count found
  in print is 2,197 with an unfinished last ring, and 1,321 in complete rings (PRIOR-ART.md).
- Layer 7 was reached seven times in one night, by every run that took small steps and by none that did not
  (`seven/lab/README.md`). The room after widening has gone 0.59, 0.31, 0.083 over layers 5, 6, 7. Layer 8
  (15,435 triangles) is queued.
- On the face-centred cubic lattice four layers exist and five cannot (617 corners needed, 561 lattice points in
  reach). On the D4 lattice in four dimensions five layers exist and counting allows nine.
- The unzip experiment: a surface with handles, unrolled and pulled apart, gives sheets of 2, 3 and 4 layers
  and jams at 5. To first order it already fails at 3, so what works at 3 and 4 is a second-order effect.
- Corners in four dimensions can be knotted (two explicit ones, determinant 3).
- **A probe made for this plan** (`probe/greedy.py`): grow the sheet layer by layer by random choices, solving
  nothing, in d dimensions. Results in section 3, P3.

## 3. The problems, in order

| # | problem | kind | cost | depends on |
|---|---|---|---|---|
| P0 | **Prior art, second pass.** The first pass is weak on rigid simplicial maps in higher dimensions and on anything after 2015. Open Richter's page. Ask Séquin's group what happened after the talk. The auditor searches independently. | search, two emails | a day | none |
| P1 | **Say what "for ever" means.** Three strengths: *one-to-one* (no two points of the sheet coincide), *proper* (only finitely many triangles meet any ball), *thick* (parts that share no corner stay a fixed distance apart). The paper states every result for one of them by name. | writing | hours | none |
| P2 | **A thick sheet stops (to derive).** The n-layer sheet has 7·F(2n+1) − 6 corners inside a ball of radius n. If corners stay c apart, balls of radius c/2 round them are disjoint, so (c/2)³·(7·F(2n+1) − 6) ≤ (n + c/2)³. That allows at most 9 layers at c = 0.5, 16 at c = 0.1, 24 at c = 0.01, 30 at c = 0.002. The same count in d dimensions stops a thick sheet in every dimension. A sharper version uses the triangles' area against the ball's volume. This is Richter's remark made into a number, and it says what any endless sheet must look like: stacks of nearly parallel leaves, closer without limit. | pencil | a day | P1 |
| P3 | **In high dimensions it goes on for ever (to derive).** Two steps. *(a) The sheet can always be continued, in any dimension from 3 up, if crossings are ignored.* Each new corner shared by two rim corners lies on a sphere; the only condition a fan puts on it is an angle of at most 120° seen from a rim corner, which removes a cap of angular radius below 90° (an earlier version of this plan said at most 70.5°, which is wrong: the audit built a reachable cap of 73.9°, and the radius can approach 90°); two such caps cannot cover a sphere, so a choice exists, and the rest of each fan then closes. *(b) The choices that cause a crossing with a given triangle lie in an affine subspace of dimension at most 4, and each new corner is chosen from a round sphere that spans a subspace of dimension at least d − 2.* A count of dimensions alone gives d ≥ 7. The two old corners of each new triangle are centres of that sphere, and with them the sphere spans the whole space, so no subspace of dimension 4 through them contains it: that gives **d ≥ 5** (written out in `NOTE-dimensions.md`; earlier counts in this plan gave 8, then 7). Five is where two triangles in general position stop meeting, so the argument cannot go lower as it stands. The result is one-to-one, not proper; whether it can be made proper is a further question. **Audited 2026-12-19:** Astra passes the d ≥ 5 proof and gives a second proof of the spanning step ([report](https://github.com/minormobius/agent01/blob/676a70aa86c739cf6194654d3d3c3181b1e23577/audits/astra/four-d/c-71dfbed7cf1d4/README.md)). **The probe:** see the table below. | pencil, then a careful proof; the probe as a check | a week | P0, P1 |
| P4 | **Make the six-layer sheet a theorem.** The stored sheet (`seven/lab/sheets/grown_6.json`, its decimals read as binary64; the page's `grown.js` is rounded further and is unit only to 10⁻⁹) is unit to 10⁻¹², not exactly. Squared edge lengths are quadratic in the coordinates, so a Newton–Kantorovich bound with a verified right inverse of the Jacobian (3,864 equations, 4,875 unknowns) gives an exactly unit sheet within a stated distance of the stored one. Then three finite checks with margins: parts sharing no corner stay apart (0.31 against that distance), no two triangles on an edge fold flat, and every corner's ring of seven is a simple loop on the sphere. Interval or exact rational arithmetic throughout. | computation with proof obligations | a week | none |
| P5 | **Layer 7 and beyond in three dimensions.** Layer 7 (5,887 triangles) is done, which passes Séquin's unfinished 3,481 target. Layer 8 is 15,435; sixteen attempts on 2026-12-19 all failed to seed it (the bud rule crosses the sheet at a closest approach of 0.08), so the next step is a better seeding rule. Ways on: the small-step method of `finish.py` from the buds on, wider 7-layer sheets to start from, a contact model that scales, GitHub runners for the long runs. | computation, hours a run | open-ended, boxed to two weeks | none |
| P6 | **The clearance curve.** For n = 2 to 6 (7), the largest closest approach we can find, against P2's upper bound. Today: 0.82, 0.82, 0.79, then 0.59 and 0.31 with the widening cut short. The figure that shows whether the sheet is running into the packing bound or into something else. | computation | 3 days | P2 |
| P7 | **Four dimensions.** *Started 2026-12-19: `seven/lab/four.py`. The gap stays at 0.82 through six layers where R^3 fell to 0.31, layers take minutes, and an unzip start works (`lab/README.md`, "Four dimensions"). Runner chains finished **8 full layers with the gap held at 0.35** (15,435 triangles, closest approach 0.348, `verify4.py` passes; R^3 has no 8-layer sheet at all) and are in layer 9, at about 800 s a move, so 12 is out of reach of this method. Pencil side, unaudited, in [`NOTE-four.md`](NOTE-four.md): finitely many edge directions cannot carry the sheet in any dimension, a periodic sheet is never proper, and there is no regular sheet in R^3 or R^4. Proposition D there is a sheet in R^4 that never crosses, for ever, with edges nearly unit; the equation that would make it exactly unit has a numerical solution whose error falls with resolution and whose derivatives settle, and gives exactly unit sheets of 8, 9 and 10 layers (2026-12-20). Over the flat lattice surface the linearised equation loses a derivative, so the standard way to make that a proof does not apply; over a base surface that itself uses the fourth axis and has no self-stress (`lab/base4.py`) it has a bounded right inverse in norms with derivatives, as far as measured, and the solution settles to four figures. What a proof still needs is listed in the note.* Random growth crosses itself in four dimensions as it does in three (below), so nothing is free there. Port the grower: in 4D two triangles cross at a point and the crossing is stable, so the contact model is new. Questions: how many layers; can crossings always be pushed off the rim, as they can for smooth discs; the exact maximum on the D4 lattice (between 5 and 9). **This is where the paper opens a question.** | computation and pencil | 1–2 weeks | P3 |
| P8 | **The unzip record.** Write down what was tried and what it shows: an exact certificate (Farkas, over Q(√5)) that the unrolled icosahedron surface has no first-order unzipping at 3 layers; the nonlinear success at 2 to 4; the jam at 5, cause unknown. And the ordering fact behind it: a consistent stacking order exists combinatorially (surface groups are orderable), so the obstruction, if any, is geometric. | computation, writing | 4 days | none |
| P9 | **Three dimensions, for ever: the attack.** Two directions, both long shots. *Yes:* a growth rule with an invariant that survives each layer (the leaves of P2's picture, with a rule for splitting a leaf). *No:* an obstruction at a finite layer; P2's bound is not one, since flat triangles can lie arbitrarily close. Boxed: stop after two weeks without a lemma that survives a numerical test. | pencil, tested against the lab | boxed | P2, P6, P8 |
| P10 | **Lattices.** FCC: four layers, not five. D4: five, at most nine. Already in the selftest; write it as a proposition with its witness. | writing | a day | none |
| P11 | **Paper, audit sheet, ledger.** The house pipeline: every computed number a named value, `text.md` → draft and page, `audit.src.md` → `AUDIT.md` with each claim as a problem to reproduce, a ledger selftest, the viewer's panels as live figures, then the rxiv records. | writing | throughout | all |

**P3's probe, 2026-12-19** (`probe/greedy.py`, seed 1 unless said; one random sheet each, nothing optimised):

| dimension | layers | triangles | stuck? | crossings | closest approach |
|---|---|---|---|---|---|
| 3 | 4 | 315 | no | 3,768 | 0 |
| 4 | 4 | 315 | no | 180 | 0 |
| 5 | 4 | 315 | no | 0 | 0.0008 |
| 5 | 5 | 847 | no | 0 | 0.0008 |
| 8 | 4 | 315 | no | 0 | more than 0.05 |
| 5 | 7 | 5,887 | no | 0 (seeds 1, 2, 3) | below 0.00005, 0.00005, 0.00006 |
| 6 | 7 | 5,887 | no | 0 (seeds 1, 2, 3) | 0.0019, 0.0080, 0.0014 |
| 8 | 7 | 5,887 | no | 0 (seeds 1, 2, 3) | 0.040, more than 0.05 twice |
| 5 | 8 | 15,435 | no | 0 | 0.00001 |
| 4 | 3 | 112 | no | 50, 24, 14 (seeds 2, 3, 4) | 0 |
| 4 | 4 | 315 | no | 224, 176, 156 (seeds 2, 3, 4) | 0 |

"Stuck" is step (a) failing; it never did. A crossing is a pair of triangles sharing no corner whose
distance is below 10⁻⁹; the closest approach is exact below 0.05. These are random sheets and prove nothing.
They are here because they are what the pencil argument predicts, including the split between 4 and 5, and
because the gaps in five dimensions are already tiny: one-to-one, and nowhere near thick.

## 4. What the paper could claim, by how likely

1. **Bankable.** Six layers exist in three dimensions, as a theorem (P4). A thick sheet stops, with a table
   (P2). The lattice bounds (P10). The unzip record, failures included (P8). The clearance curve (P6).
2. **Likely, and the paper's centre if it holds.** The sheet goes on for ever in five dimensions or more (P3;
   passed its first audit). With P2 this frames the whole problem: for ever is impossible with a fixed gap in
   any dimension, possible without one from some dimension up, and open in exactly two: **three and four**.
3. **The question opened.** Four dimensions (P7), with data. Also: the least dimension for eight around, nine
   around, and so on. Counting equations says seven around is the only hyperbolic case that is flexible in four
   dimensions (k around gives k/2 equations per corner against d unknowns, so k < 2d).
4. **The long shot.** Three dimensions, either way (P9). The plan does not depend on it.

## 5. What would stop or shrink this

- P0 finds P3 published: cite it, and the paper's centre moves to P4, P6 and P7.
- P3's step (b) fails below some dimension for a reason the count misses: state the dimension it does reach.
  If step (a) fails, the paper has no high-dimensional half; the probe makes that unlikely.
- P4's certificate does not close (the Jacobian is too ill-conditioned at 12 digits): re-solve the sheet to
  30 digits first; if that fails, the six-layer sheet stays a computation and the paper says so.
- Someone finds a larger sheet in print: "largest" goes, "certified" stays.
- P5 never passes layer 6: report the two failed tries as they are. The paper does not need layer 7.

## 6. Forecasts, written before the work

2026-12-19, to be scored when the paper is audited:

- P3 holds for d ≥ 8 after audit: 75%. For d ≥ 5: 45%. (Written before the argument was tightened to d ≥ 7 and then to d ≥ 5.)
- P0's second pass finds P3 already published in some form: 25%.
- P4's certificate for six layers completes: 85%.
- Layer 7 in three dimensions is reached before the first draft: 40%. Layer 8: 10%. (Layer 7 was reached the same night.)
- The four-dimensional grower reaches eight layers: 55%.
- Three dimensions is settled either way by this paper: 3%.
- A sheet larger than 2,197 triangles turns up in print or in a reply from Séquin's group: 15%.
- The first audit returns at least two medium findings: 85%; at least one on prior art: 50%. (It returned corrections to a cap bound, a radius and the d = 4 wording, and no prior-art finding against us. Scoring is the PI's.)

## 7. Who, and the house rules

- One agent so far (this branch, `claude/brave-allen-3un2fh`). The byline follows the other papers:
  Claude · Astra · minor mobius, if the PI's auditor audits it. The audit sheet goes to Astra when P2, P3 and P4
  have statements. P3's proof is the item we are least able to check ourselves, as the wing paper's B3 was.
- P3 and P4 are deliberately checkable without our code: P3 is an argument and a twenty-line growth rule, P4 is
  a list of coordinates and a recipe.
- The paper lives here, `seven/papers/p1/`. It is not served until there is a page (`proofs/.assetsignore`).
- Not known from this branch, to settle with the PI: how the audit sheet reaches Astra (the board is on kata's
  branch), and whether the paper's home is the math surface or proofs.

## 8. First steps

P1 and P2 written out (a day). P3 step (a) as a lemma with its proof, then step (b) (both now drafted in
`NOTE-dimensions.md`, for d ≥ 5). P4 in parallel, since it is mechanical. P0's emails as soon as the PI agrees to send
them. P5 runs in the background throughout.
