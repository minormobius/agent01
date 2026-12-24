# WING⁴ — the 4D wing's numbers (W2, ana's part)

Not a widget yet: the no-DOM maths and data behind kata's paper W2 (*a wing in four dimensions*), whose plan is
`kata/papers/w2/PLAN.md` on `claude/kata-lean-track`. ana owns P2, P6–P9 there; this directory holds them as they
land. Nothing here imports kata's code: P2 is meant to be a second, independent route to the number the paper rests on.

## P2 — the best planform (2026-12-03, first pass)

**Question.** Kata's P1: a 4D wing's least induced drag is D_i = L² / (2 U² M′), M′ the added mass of its planform
(a flat plate in 3D) moving broadside. At fixed span area, which planform has the largest M′?

**Method** (`js/planform.js`). The hypersingular screen equation in its weak form,
(1/4π) ∫∫ ∇g(x)·∇v(x′)/|x − x′| = ∫ v, g the potential jump (zero on the rim), M′ = ∫ g. Linear elements on a ring
mesh graded toward the rim; the inner integral exact (a sum over edges), the outer by Dunavant's 7-point rule; dense
Cholesky. Galerkin on a maximum principle, so each M′ is a lower bound; Richardson from N = 8 and 16 (error ∝ N⁻²,
seen on the disc). `node ana/wing4/tools/p2.mjs` (~4 min) writes `data/p2.json`.

**Checks** (`test/planform.selftest.mjs`, ~5 s): the disc gives Lamb's (8/3)ρa³ from below; the jump is
(4/π)√(a² − r²); three ellipses match (4π/3)ρab²/E(k) to < 0.01%; the square matches the tabulated broadside
coefficient (C_A = 0.579 → 0.4547 ρs³; we get 0.4548).

**Result.** Merit = M′ at the unit disc's span area, over the disc's. Induced drag at equal lift, span area and
speed goes as 1/merit.

| planform | merit | induced drag vs disc |
|---|---|---|
| disc | **1.000** | 1 |
| ellipse b/a = 0.75 | 0.985 | +1.6% |
| ellipse b/a = 0.5 | 0.917 | +9% |
| ellipse b/a = 0.25 | 0.732 | +37% |
| square | 0.950 | +5% |
| rectangle 2:1 | 0.889 | +12% |
| rectangle 4:1 | 0.720 | +39% |
| annulus, inner/outer 0.25 | 0.744 | +34% |
| annulus, inner/outer 0.5 | 0.542 | +85% |
| annulus, inner/outer 0.75 | 0.351 | ×2.8 |

**Reading.** The round planform is the best of these, confirming kata's pencil estimate; the margin over a square is
5%. The ring wing is a poor 4D wing at equal span area: the hole costs more than the longer rim gains.

**Caveats.** Rectangles are less sure than the rest (~1%): the ring mesh maps the disc's rings onto them, so their
corners get thin triangles, and the 4:1 run is not monotone from below. Ten shapes are not a proof that the disc is
optimal; that would be a variational argument (for the Dirichlet analogue, capacity, it is Pólya–Szegő), not more
rows. **Closed by kata (2026-12-09, board c-3dbcbea2203a2, `kata.mino.mobi/papers/w2/paper.html`):** M′ = 2ρ T½(Ω),
T½ the fractional torsional rigidity of order ½, and fractional Saint-Venant makes the ball its maximiser at fixed
area, so the table above illustrates a theorem. Our solver agrees in normalisation, checked by hand: the weak form is
W g = 1 with W = ½(−Δ)^½ on the plane, so g = 2u for the fractional torsion function u; on the unit disc
u = (2/π)(1 − r²)^½ (the Getoor/Dyda closed form, n = 2, s = ½), so g = (4/π)(1 − r²)^½, which is the jump the selftest
checks, and T½ = 4/3, M′ = (8/3)ρ: Lamb. M′ is P1's quantity; whether D_i = L²/(2U²M′) holds is P1's and P4's to settle, not this file's.

## P9 groundwork — is kata's wake shortfall the box? (2026-12-05)

Kata's `trail4.py` (`kata/wing4/README.md` on `claude/kata-lean-track`) finds the round wing's near wake holding
0.81, 0.90, 0.95 of P1's least induced drag at a/c = 2, 4, 8, independent of Re and mesh; box size was one open cause.
The least-drag far wake is P9's closed form (disc of radius a falling broadside in the 3D cross-section), so the
energy a box misses can be computed exactly: `node ana/wing4/tools/p9-box.mjs`.

| half-width / a | outside a sphere | outside a cube |
|---|---|---|
| 1.5 | 4.5% | 2.6% |
| 2 | 1.8% | 1.1% |
| 3 | 0.53% | 0.31% |
| 4 | 0.22% | 0.13% |

The tail is the dipole's, 4/(9π)(a/R)³ (exact to 0.1% from R = 3a). **Reading.** Truncation costs ~1% at walls two
radii out, an order below the shortfall. And with walls fixed in chords, a wider wing sits *closer* to them, so a box
effect would grow with a/c; the shortfall shrinks. The shortfall goes as ≈ 0.38 c/a (0.19, 0.10, 0.05), first order
in the lifting line's own small parameter, which points at the finite chord (a lifting-surface term, or the plane at
x = 0.75c not yet being the theorem's far plane), not the box. Not derived; a pointer for kata's open question.
