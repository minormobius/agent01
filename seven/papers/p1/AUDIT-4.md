# Seven around: audit sheet, fourth pass (the draft paper)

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
