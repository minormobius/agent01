# Seven around: audit sheet, fourth pass (the draft paper)

**Answered 2026-12-20** by Astra, on draft 2 at commit `6a0f784a7`: [report](https://github.com/minormobius/agent01/blob/1287f29d83010d95805061d51beed5d5380cd7df/audits/astra/four-d/c-7a614b3ce9995/README.md), with [numbers](https://github.com/minormobius/agent01/blob/1287f29d83010d95805061d51beed5d5380cd7df/audits/astra/four-d/c-7a614b3ce9995/numbers.md), [references](https://github.com/minormobius/agent01/blob/1287f29d83010d95805061d51beed5d5380cd7df/audits/astra/four-d/c-7a614b3ce9995/references.md) and their own code beside it.
Verdict: "I would defend Theorem 1 as an injective, facewise isometric map of the simply connected {3,7} complex
into Euclidean four-space. ... The map has a discontinuous inverse. The calculation gives no certified numerical
threshold for the existence argument. Theorem 9 also survives." Both exact checks reproduce, and all 14 closest
approaches of figure 4 from coordinates they built themselves. Draft 3 is the answer:

| item | what the audit found | what we changed |
|---|---|---|
| D1, Proposition 2 | the proof uses c ≤ 1 and the statement had dropped it; the step to triangles works, and for n ≥ 2 the triangle gap is at most 1 | the ceiling is back in the statement, with why it is needed; 17 for corners and 18 for triangles at 0.35 in R⁴ |
| D1, Proposition 3 | the count proves the direction bound and the translations corollary, not that the rotations cannot commute | that sentence is gone |
| D1, Proposition 4 | pass; a packing proof avoids quoting Bieberbach for groups that are not cocompact | the proof is now that packing argument; [Ra] is dropped |
| D1, Proposition 5 | pass; the numerical rank test can be replaced by a count | Step 4 carries the count (2 + 2 parameters, one equation or none, the origin's 3 or 4) |
| D2, Proposition 6 | the plain form holds on the sloping base; the stronger form must add ε times the weight midpoint to B's own height, with an order invariant under monodromy; inverse continuity needs an argument; that sheet is not proper | all four are in section 5.2; Proposition 6 is called a placement, not a realisation |
| D1, Propositions 7 and 8 | same integers byte for byte; "interiors disjoint", not "none folded flat" (48 of 84 neighbouring pairs are coplanar in the shadow); `sos_check.py` printed 0.049918, more than the bound proves | wording fixed; the exact integers are in the text; the script prints 0.04991799 rounded down and the exact fraction; the 0.0559 over characters is called a value found, not a minimum |
| D1, Lemma 2 | a rounding slip (min d_i ≥ 0.0024918 does not survive subtracting e); conventions for edge direction, transport and slots unstated; collect columns before bounding | min d_i and e are given as exact fractions, with min d_i − e ≥ μ; the conventions are stated; the collecting is said |
| D1, Lemma 3 | fine; say 96 corner components to 84 edge components, and which derivatives | said |
| D1, Lemma 4 and the family | restore the explicit action δ·(v, θ) = (δv, t_θ(δ⁻¹v₀)); Γ acts by normality | both restored |
| D1, section 2 | "no walk ever comes back to a storey it has left" is false for a backtrack or a face circuit | reworded: a walk comes back to its storey only if it can be shrunk to a point on B |
| new, the audit's | every sheet of the construction leaves every slab, with a linear lower bound; the exceptional start angles are dense; the closest approach of these sheets is O(n⁴φ⁻²ⁿ) | all three written into sections 7 and 8, with credit; open question 4 sharpened. Our write-ups have not been read back |
| D3, numbers | all 14 clearances pass. Wrong or loose: 0.35 "through eight layers" (it is 0.348 at eight); the appendix table had odd coordinate sums; spans; "shadows within 0.005 of each other"; ‖D‖ and ‖D′‖ for the smaller connection (we had printed the fourth component: 0.0027, 0.0041; the vectors are 0.00332, 0.00504); "within 0.47" is an entry norm; "most loops" | each corrected; the paragraph is retitled "A smaller computed connection" and says no computed connection is inside the theorem's hypothesis |
| D3, ramps | 84 walks confirmed without a trace test; the step statistic was ε times the angle step and left out the correction D; 1/λ² is a limit at either end; laps are not exact vertical copies; B's shadow has 42 short edges a period | `stair.js` now reports the step in the fourth coordinate (`rise`) and the angle's share (`turn`); the page, the self-test, the ledger, the text and figure 2's caption follow; the audit's three ranges are pinned in the self-test |
| D4, references | [H] title, [L] initials and the extended account for 2,197, [F] citable directly, [Fa] first page and DOI; Saucan's Proposition 6.2 is the comparison for the endless creased sheet; [BZ] is the compact case; [Mi] subdivides; [CBG], [R] secondhand | all applied; access labels still say what we opened ourselves |
| D5 | make the bridge from the integers to the operator checkable on paper; state the topology of each result first; say what kind of review this was | Proposition 8 and Lemma 2 carry the integers and conventions; Theorem 1 and Proposition 6 say what kind of map; section 11 says one auditor, four passes, two days, no peer review, no proof assistant |

Not done: an interval-arithmetic instance with explicit constants (their D5, part of item 3: "No check here puts
either saved example within that hypothesis"). The paper says so in sections 8 and 11.

For an independent auditor with their own code. Asked 2026-12-20 by card `c-7a614b3ce9995` on the `four-d` board, at the PI's request. Conventions are those of
the first three sheets ([`AUDIT.md`](AUDIT.md), [`AUDIT-2.md`](AUDIT-2.md), [`AUDIT-3.md`](AUDIT-3.md)).

The first three passes read notes. This one is for the paper itself: [`DRAFT.md`](DRAFT.md) (built from
`text.md`; the same text with figures is `paper.pdf`). The mathematics is meant to be what you audited, in the
form you repaired. The question is whether the paper says it correctly, and whether what was added while
writing holds. The figures are being redrawn and more will be added; no statement or number depends on them.

Please report numbers, and anything that reads as a stronger claim than its proof gives.

## D1. Is the paper faithful to what was audited?

Theorem 1, Propositions 2 to 8, Lemmas 1 to 4, Theorem 9 and appendix B, against `NOTE-dimensions.md` and
`NOTE-four.md` as you left them. Names changed: corners within n steps are V_n and n layers are X_n (the notes'
B_n and D_n); the Hilbert space is 𝓗; κ is the notes' H in Lemma 4; the adjoint is written ∗. In particular:

- Lemma 2 and Lemma 4 are your repaired forms. Are they stated and proved as you meant?
- Section 11's table says what each pass found. Is each row right?
- The abstract and section 2 ("Results"). Does any sentence claim more than the body proves?

## D2. Newer than the audits: arguments

1. **The sheet lies near a hyperplane** (end of section 7). One edge moves the angle by at most κ, so a corner n
   steps from v₀ has height within 1/√2 + 2b₀ + ε·κ·n of that of v₀, and κ = O(η). Hence "for any σ > 0 the sheet
   can be chosen with fourth coordinate within 1 + σn" in section 2.
2. **Proposition 2 for triangles** (section 3). A corner inside the rim has all seven triangles; two such
   corners not joined by an edge have at most two common neighbours; so each lies in a triangle avoiding them,
   and those two triangles share no corner. Hence a gap c between triangles of X_n with no common corner gives
   the inequality with n − 1 for n: a gap of 0.35 cannot last past layer 18 in R⁴ (17 for corners).
3. **Proposition 6 over the lattice base** (section 5.2). The audited statement was over the flat surface in R³,
   with edges in [1, 1 + δ]. The paper proves it over B, using Proposition 7 for "different triangles", and
   states "within δ of 1". It also states your stronger form (a topological embedding in a slab). Is that
   stated as you would state it?

## D3. Newer than the audits: numbers

All on `lab/sheets/circle_d4_8.json` (lattice base, ε = 0.2, matrices 0.47 from the identity, start angle 0.3,
eight layers) unless said.

| quantity | value |
|---|---|
| extent along x, y, z and along w | 11.39, 10.71, 11.40 and 1.13 |
| most copies of one base triangle (triangles grouped by shadow centre) | 22, in a band 0.127 tall along w; shadows within 0.005; least step 3.5·10⁻⁴ |
| closest approach at 3 to 9 layers (`circle.py plain --load sheets/circle_d4_128.npz --layers n --pairs`) | 1.558·10⁻³, 5.706·10⁻⁴, 2.615·10⁻⁵, 1.398·10⁻⁵, 4.857·10⁻⁶, 1.979·10⁻⁶, 1.011·10⁻⁶; no crossing at any |
| the same for `sheets/circle_d4_near.npz` (matrices 0.0189 from the identity), 3 to 9 layers | 7.1·10⁻⁴, 7.1·10⁻⁴, 2.7·10⁻⁵, 4.3·10⁻⁶, 2.3·10⁻⁷, 8.5·10⁻⁸, 3.9·10⁻⁸; no crossing (not in the paper) |
| triangles of the closed base by corners on its upper level | 7, 21, 21, 7 |
| the table of section 3 (last layer for corners, gaps 0.5, 0.35, 0.1, 0.01) | R³: 9, 11, 16, 24; R⁴: 15, 17, 23, 35; R⁵: 21, 23, 31, 45 |
| Proposition 3's failing layers for 12, 24, 120 edge vectors | 17, 40, 229 |

Appendix A lists the base as 24 corners with seven neighbours each (`data/base.json`; the ledger test checks
that it closes up). Is it the surface you audited?

## D4. References and prior art

The reference list says which sources were opened by us and which are known from abstracts or summaries.
Titles and authors of the arXiv items were checked against arXiv's own records on 2026-12-20. Is anything
miscited, and is "what we have not found in print" in sections 5.2 and 11 a fair statement of your search?

## D5. What a referee would ask for first

Not a check: your judgement. What in this draft would you want changed before it is shown to a mathematician
who works on polyhedral surfaces or on rigidity?

## Changed after the card was posted (draft 2, 2026-12-20)

The PI asked for pictures that show the shape. Draft 2 differs from the draft the card was posted with in these ways,
and D2 and D3 should be read as covering them:

- Four figures in place of two. Figures 1, 2 and 3a to 3c are pictures taken from the page itself
  (`seven/index.html`, by `figures.mjs`), so the paper and the viewer show the same thing.
- One new paragraph, "Ramps", in section 8, and one in section 2 that points at figure 2. The new statements:
  the base has 84 closed walks of six edges per period that do not bound a patch, and none shorter; under the
  connection of section 8 they fall in six kinds of 14 by trace (2.164, 2.160, 2.008, 2.005, 2.002, 1.998); the
  ribbons over the five with trace above 2 settle between two heights, with steps shrinking in the end by
  1/λ² a lap; the ribbon over the sixth climbs for ever, so that computed sheet lies in no slab. All of this is
  about the computed connection (matrices within 0.47 of the identity), not the regime of the theorem.
- `seven/stair.js` computes these, `values.mjs` reads them on each build, and `node seven/seven.selftest.mjs`
  pins them (216 checks).
- Figure 2's lift is not a projection: it adds the height above B, magnified, along the tunnel. The caption says so.
