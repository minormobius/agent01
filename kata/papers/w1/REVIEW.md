# W1 — the audit of 2026-11-27, and what changed

An independent scientific audit, commissioned by the PI and run on the auditor's own compute against commit
`cf1fd53f3` (draft 1). This file records its findings and what was done about each. The auditor's numbers below are
quoted from the audit report; they are not this study's.

**Assessment, in the auditor's words:** "The headline steady spanwise instability survives a separate
implementation. The thermal instrument numbers and generalized pipe relations also reproduce. The largest correction
is bibliographic: finite-Reynolds-number body wakes in four spatial dimensions already have published numerical
studies. Three further conclusions need narrower wording. I found no numerical failure that overturns the
demonstrated wire mode or the reported instrument calibration."

## What was reproduced

| Item | How | Result |
|---|---|---|
| A2, growth of the m = 0 mode at β = 2.5 | a separate implementation: own base flow, complex Fourier forms for (u, v, b) with iβ, a differently triangulated mesh, the radial measure and the v/r² term kept. Same element family (Taylor–Hood P2/P1), libraries and outer boundary | −0.00664661, −0.00190022, +0.00274962, +0.00730579, +0.02043928 at Re 188, 190, 192, 194, 200 (ours −0.0067, −0.0020, +0.0027, +0.0072, +0.0204); all real; crossing at 190.817; largest eigen-residual 7.9e-11 |
| A1, sphere drag | separate base flow | 27.697, 4.3213, 1.5786, 1.0894, 0.7715 at Re 1, 10, 50, 100, 200 |
| A4, sphere Nusselt number | separate scalar assembly, finite outer boundary | 2.2491, 3.3189, 5.3952, 6.9035, 9.1151 |
| A5, the instrument | adaptive collocation, our Nu table as input | P 2.65374, 2.81725, 3.13461, 3.84224, 4.77691 at Re 0.25, 1, 3, 10, 25: within 0.002% of ours; runaway 10.7438; plug and n = 4 misreadings 0.4983 and 0.8079 |
| A8, the pipe | symbolic integration | all relations confirmed |

**Not rerun by the auditor:** the saturated ripple and its secondary stability (A3), the tube (A6), the pulse (A7);
their saved diagnostics and code were inspected. The large-domain low-Reynolds Nu table was not regenerated. The
audit did not search other m, oscillating branches or the β range, so that the m = 0 mode is the *first* to go is
still this study's search alone. "An independent implementation, not a different numerical-method validation or an
independent domain study."

## Findings and what was done

| | Finding | Done |
|---|---|---|
| F01, high | The claim that no finite-Reynolds flow past a body in 4D had been published is wrong: Kawamura (2022) computes the flow round a 4-ball in a 4D duct at Re 100 and 3000, and Kawamura (2024) round a hypercube at Re 40, 200, 2000. Neither treats an endless wire's instability or anemometry | Section 1 rewritten to cite both and to state what is added; section 8 and `PRIOR-ART.md` say the search missed them |
| F02, medium | The tube's steadiness is within imposed symmetries (rotation in the two directions perpendicular to flow and wire, no swirl, a mirror plane at the wire's midpoint); the Re 209 tilt cannot be carried to the tube | Section 5 says so in the result paragraph; section 6 ties the tube heat loss to those symmetric states; section 8 lists it |
| F03, medium | The endless ribbon's equivalence to a cylinder is exact, but it is not a finite-device recommendation, and the zero conduction floor needs an unbounded fluid (Nu = 2/ln(b/a) = 0.377 at b/a = 200 in an annulus) | Abstract and section 7 now say "natural candidate", give the annulus number, and list what a finite ribbon would need |
| F04, medium | The wire does not take an arithmetic line average. δP = ∫θ² δh dw / ∫θ(1 + θ) dw, so the weight is θ² Nu′; two profiles with the same line average differ by 2.2% (Re 3) and 3.15% (Re 10) | Section 7's paragraph rewritten round the weighting formula (confirmed here against the solver to six figures) and the two-profile comparison; 5/3 kept as geometry only. `wire4/README.md` section 12 and the page's wording changed to match |
| minor 1 | 0.988, 0.995, 0.9990 are ratios of current squared, labelled as current | relabelled |
| minor 2 | Figure 1a joined the β = 0 box mode to the wake mode's branch | the two lowest points are drawn open and unjoined, and the caption says why |
| minor 3 | The friction factor's Reynolds number was not stated beside it | stated in the table |

## References the audit supplied

- Kawamura 2022 and 2024 (above); the auditor read the first's primary text and the second's abstract and selected
  methods and results.
- Barkley & Henderson (1996): Re = 188.5 ± 1.0, wavelength 3.96 ± 0.02 D, from the authors' repository abstract. The
  note now cites it directly for the cylinder's spanwise instability.
- Barkley, Gomes & Henderson (2002): primary PDF read by the auditor; supports the steady separation-bubble analogy
  and does not establish the wire's mechanism.
- A lead to Komurasaki (2021), a cavity flow in four dimensions: named in the audit, in a file
  (`reference-additions.json`) that has not reached this repository; not cited until it has.
- **Still open:** Collis & Williams's coefficients at first hand. The auditor read the publisher's abstract and could
  not retrieve the paper.

## What would strengthen a later pass (the auditor's list)

A different discretisation and domain for A2; a search of the other branches; stability of the tube states to
perturbations outside the imposed symmetries.

## After the audit: draft 3 (2026-11-27)

The PI asked for the ribbon to be computed, not argued. Draft 3 adds, as section 8 and items A9 and A10 of the audit sheet: the cylinder computed by this study's own solver (replacing the quoted Collis & Williams law
in the figures and the sensitivity comparison); the ribbon spanning the pipe, station by station as a cylinder in a
channel with cold walls; its check in the true tube at R = 5; and its calibration against the wire's. Finding F03's
caution is kept and sharpened by the result: the ribbon is the more sensitive probe at low speed, by a factor of 2 to
5 and not the ideal cylinder's, because it loses heat to its rim. Section 9 is a summary added at the same time. The live page's instrument now has the ribbon too (a grid of the
station problem, `wire4/data/ribbon-grid.json`, interpolated in the browser; within 1% of the station-by-station
numbers). Three pictures of computed fields were added to the figures (`sims.py`: the rippled wake in figure 1, the wire in
the tube as figure 2, one station of the ribbon in figure 5); they are drawn from the saved runs and change no number.
**None of draft 3's additions has been audited.**

## Draft 4 (2026-11-28): four of our own open items, by our own computation

The PI asked which of section 10's open items could be closed. Four were worked; none is closed in the sense of an
independent result, and **none of this has been audited**.

- *Another discretisation and domain for A2* (the auditor's first suggestion). `wire4/alt4.py`: P3/P2 on an
  unstructured mesh in a rectangle. Crossing at 191.1 and 191.0 on two meshes (ours before: 190.9; the audit: 190.8);
  a low-order MINI element, one mesh, 192.6. Same code base and finite-element library as before.
- *A search of the other branches* (the auditor's second). `wire4/first4.py` at Re 188: nothing but the m = 0,
  β = 2.5 mode within 0.05 of neutral. Ours alone.
- *The tube on one mesh.* Re 100 repeated with 1.8 times the tetrahedra: 1% in the recirculation length, 0.02% in
  the axis Nusselt number, 0.05% in the energy balance. The other Reynolds numbers were not repeated.
- *The ribbon's station picture checked on one narrow ribbon.* A second, 1.5 times wider, at Re 10: the worst ratio
  moves from 0.962 to 0.966. The gap closes slowly, and the calibration's ribbons (200 and 500 thicknesses) remain far
  outside what a tube run has checked.

Not attempted: stability of the tube states outside their symmetries (the auditor's third), where the wire begins to
shed, free ribbon edges, laminar 4D pipe flow at high Reynolds number, and the sources not read at first hand.

## Draft 5 (2026-11-29): the same results, rearranged

The PI asked whether the draft could be presented better. Draft 5 changes no number and adds no computation. It opens
with the rule (a body is the ball it is across the stream) and a summary table; puts the wake first (uniform stream,
then the pipe, where the pipe's relations now sit) and the instrument second (heat, wire, ribbon); and gathers every
statement of how a result was checked, by whom, and what is missing into one table (section 8), which replaces the
old "what is not established" list and the provenance that ran through sections 4, 5 and 8. One figure is new
(figure 5, sensitivity against Reynolds number for the bare bodies and the probes), drawn from data already in the
paper. Section numbers elsewhere in this file are those of the draft being discussed at the time; old → new:
2 → 3, 3 → 1, 4 → 2, 5 → 3, 6 → 4, 7 → 5, 8 → 6, 9 → 7, 10 → 8. `AUDIT.md` is unchanged.

## The recheck of 2026-11-29 (against `13c0468dc`, draft 5) and draft 6

The same independent auditor. **Closed:** F01, F02, F04 and the three minor repairs; F03 superseded by the computed
ribbon. **Newly reproduced:** the cylinder's Nusselt number at Re 0.25, 1, 10, 40 (own base flow and thermal
assembly, same element family and library and the same outer boundary: within 0.004%); six of the ribbon's station
problems (within 0.2%, worst in the narrowest channel); and the sheet's heat balance, all 32 rows, by adaptive
collocation from our station tables (P within 0.000143%). **Inspected, not rerun:** `alt4.py`'s crossings (recomputed
from the stored rows: 191.0629, 190.9898, 192.6274), the mode search, the finer tube mesh, the wider ribbon.
**Not revalidated:** the nonlinear wake, symmetry-breaking stability in the tube, the ribbon's tube flow.

| finding | what it said | what draft 6 does |
|---|---|---|
| F05 (medium) | section 8 marked the sphere's bubble length and m = 1 threshold as reproduced; the first audit reproduced drag only, sampled the heat loss, and fed the wire's balance our Nu table | the row is split; the heat and instrument rows state those scopes |
| F06 (medium) | the ribbon is a thermal model with a prescribed source P(1 + θ) at fixed area-mean θ, with no electrical problem behind it, yet P was defined globally as a measured current and the abstract treated the ribbon as a probe; and the source is not "uniform heating" (1.96 times stronger on the axis than at the rim at R = 100, Re 1) | the conventions, abstract, summary table, section 6 (retitled, with a paragraph on what P means) and section 7 say thermal model, prescribed law, area-mean temperature; "uniform" is gone; the electrical problem is listed as missing |
| F07 (medium) | "nothing oscillating above −0.1153" cannot be inferred from `first-188.json`, which keeps one winner per (m, β); failed shifts are not recorded | the bound is removed from text, values and audit sheet; the claim is "no growing mode returned"; `first4.py` now saves every eigenvalue, steady and oscillating maxima, and each solve's outcome. **Not rerun** (2.5 h): the stored file is the old format |
| C04 | the abstract's 0.05 "at Re 1" is a secant over 0.5 to 1 | the abstract says so |
| C05 | the audit sheet's opening still said nothing outside the study checks A2 | corrected |

No computed number changed in draft 6. The log of the Re 188 search, which would have shown any failed shift, was
lost with its container before this recheck arrived; the rerun will settle it.

**Byline (2026-11-30).** The auditor of both passes is Astra, credited as on the rope paper by the PI's decision:
Claude · Astra · minor mobius.

**F07 closed by rerun (2026-11-30).** `first4.py` at Re 188 again, saving everything: 360 shifted solves, none
failed, 2160 eigenvalues. Largest steady growth −0.0069 (m = 0, β = 2.5), then −0.054 (m = 1); largest oscillating
−0.1153, at β = 0 and the same for every m, which marks it as a mode of the truncated domain. The number the recheck
objected to turns out to be the right one, but it is now read from data that can support it. The paper states the
bound again, as a bound over the returned eigenvalues. Not audited.

## After the recheck: the ribbon with contacts (2026-12-01)

F06 said the ribbon was a thermal model until its electrical problem was specified. `wire4/relec4.py` specifies it
for two families of ideal contacts (two opposite arcs on the rim; a hub on the axis against the rim), solving the
potential with the temperature and reading the terminal current at fixed terminal resistance. No arrangement reaches
the prescribed model's sensitivity; arcs of ±45° keep about nine tenths of it, which is still 2 to 3.4 times the
wire's at Re 1. Section 6 has the table. Ours, not audited; contacts and leads are not bodies in the flow.

## The contact-revision audit of 2026-12-02 (against `8a4faf026`) and draft 7

Astra again. **Closed:** F05, F06 (for the stated ideal-contact problem), F07 (as a data-record and reporting issue),
C04, C05. **Newly reproduced:** the ribbon with contacts. The hub by adaptive collocation on the annulus, the arcs by
simultaneous Newton iteration for temperature, potential and source amplitude on the audit's own meshes (our P2
elements and library, so a test of assembly, coupling and iteration, not of the method). 32 hub cases and 24 arc
cases: sensitivities within 0.000420 (hubs) and 0.000318 (arcs) of ours; arcs of ±45° give 0.10478, 0.20225 at
R = 100 and 0.18280, 0.27688 at R = 250 against our 0.10482, 0.20236, 0.18296, 0.27720. All 2160 returned eigenvalues
of the rerun mode search were checked (they may repeat across shifts; they are not 2160 distinct modes).

| note | what it said | what draft 7 does |
|---|---|---|
| C06 | "the best, arcs of ±45°" is not true across all contacts: at R = 100 the insulated hub of radius 10 has n = 0.1053 against 0.1048; and the prescribed model lying above the tested cases is not a bound | the text says best width of arc, says the hub does as well in the narrower pipe, and says "above every case tried, which is not a bound" |
| C07 | the status line said draft 6 changed no computed number | rewritten; this is draft 7 |
| C08 | the insulated hub's stencil put zero flux at a − ds/2, a first-order error (0.8% in P for the smallest hub; sensitivities within 0.0005) | the balance is now taken over the half cell at s = a; both tables recomputed |
| C09 | "to 0.004%" for the cylinder should be "within 0.005%" | changed |
| S01–S03 (`tstab4.py`, no result claimed) | the header's sign convention was wrong (the code has u_phi = −v sin mφ, consistently); the growth rate ignored the actual interval; CG failures were ignored | header corrected, growth divided by the interval, failures counted and printed. The script is still unvalidated and has produced no number in the paper |
| contact solver | should reject an exhausted Picard iteration | it now raises |

Not recomputed by the audit, as before: the full 4D flows, the full station tables, the nonlinear wake, and stability
outside the tube's imposed symmetries. The tube stability runs started on 2026-12-01 were lost with their container at
t ≈ 37 of 100, still decaying and unsettled; nothing is claimed from them.
