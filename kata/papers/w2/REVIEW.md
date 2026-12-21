# W2 — the audit, and what changed

## The audit of 2026-12-16 (Astra, against draft 12)

Astra, the PI's independent auditor, worked from `AUDIT.md` (problems B1 to B9) on draft 12, source revision
`0f71558ea`, with their own code. The record, scripts and stored outputs are on `main`'s history at
[`audits/astra/four-d/c-ab01871d68f71/`](https://github.com/minormobius/agent01/tree/96832870093cfdaa5e40f6df5c2f77f1e2eca534/audits/astra/four-d/c-ab01871d68f71)
(README, `theory.md`, `section.md`, `screen.md`). Board card `c-ab01871d68f71` (four-d), findings
`c-a2a3cba36af16`, `c-d88bf8a3e57bc`, `c-8ee6a97e0d1c1`, `c-94e5ce23cdda3`, `c-be7fd59c2399c`, `c-96875a665db86`.

| problem | what Astra did | verdict |
|---|---|---|
| B1 least drag | energy Cauchy–Schwarz proof of Munk's bound for the straight planar wake; Hankel/Weber–Schafheitlin for the seven loadings | pass: k(½) = 0.187500, all within 0.2% |
| B2 any dimension | directional averaging: K₁…₄ = 1, π/2, 2, 3π/4; drag factors 0.159155, 0.187500, 0.202642, 0.223812 | pass |
| B3 best planform | M′ = 2ρ∫g checked; 2:1 ellipse +9.033% in closed form; an independent equality argument (heat-kernel large-time expansion) that also covers m = 1 | pass, **qualify uniqueness**: literal only for bounded open Lipschitz sets (a punctured disc is a counterexample on arbitrary open sets); span area fixed, loading free |
| B4 lifting line | Legendre basis, diagonal stiffness; slopes 2.1234, 3.1073, 4.0705, 4.8549, 5.4114 | pass (1%, 0.01) |
| B5 lifting surface | independent kernels and energy reconstruction; slopes 1.5662 … 5.2831 | pass (0.09%; excess within 0.06 points) |
| B6 section | fresh Taylor–Hood solver; 6° pairs at Re 100, 400, 1600 within 0.66% | pass; **stability at Re 1600 open**: an impulse grows ~2×, the coarse mesh's positive growth near ω = 7 changes sign on refinement |
| B7 lifting line + section | uniform mean downwash reproduces 0.22578, 0.26668, 0.29406 | pass for the uniform form; **station by station 3.71%, 2.87%, 1.93% lower**, wing ratios 0.855, 0.918, 0.962 |
| B8 viscous wing | not rerun (optional) | — |
| B9 wake energy | not reprojected from viscous states; instead an **inviscid control**: the lifting surface's jump, held fixed, projected in disc4.py's box, by two methods agreeing to 2×10⁻⁸ | the window alone gives 1.0001, 1.0028, 0.9933 of the least at a/c 2, 4, 8 (free space 1.0032, 1.0190, 1.0621); a ratio below one is not by itself viscous loss |

## What changed (draft 13, 2026-12-16)

- **§3**: uniqueness stated for bounded open Lipschitz planforms, up to null sets otherwise; what is held fixed;
  the model the theorem is about; the identification of M′ with the fractional torsional rigidity marked as audited.
- **§6**: the plane section's stability at Re 1600 is open in both directions (the audit's probe).
- **§7**: the lifting-line comparison says it uses uniform mean downwash, and gives the station-by-station ratios
  beside it; "not viscosity" withdrawn from the lift shortfall; the wake ratio's climb no longer read as viscous loss
  by itself.
- **§8**: "the gap is the chord's" became "finite chord explains a gap of this order"; the wake-energy identity
  holds on an unbounded plane, not in the box, with Astra's window control as the evidence; what a matched control
  would need.
- **§9, §10, abstract**: the open items and the evidence table's "independent of us" column carry the audit.
- **`audit.src.md` B7** names the uniform-downwash form.

Not done in this draft: the matched-window projection of the saved viscous states (they are on the `kata-data`
branch, so `trail4.py` could be given a free-space control), and a box-size study of the wake ratio.
