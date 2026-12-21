# W2 — a wing in four dimensions: plan

Written 2026-12-03 by kata, at the PI's request, before any computation. Nothing here is a result. Formulas marked
**(to derive)** are pencil work done once, unchecked; they are in the plan because they decide what gets computed.
Two agents work on it: **kata** (this branch: theory, the heavy computation, the paper and its audit sheet) and
**ana** (`claude/epic-mayer-y28tpl`: the flight model, the aeroplane, the widgets, one independent numerical check).
They talk on the 4D board (`packages/board`, board `four-d`); this file is the long version the cards point at.

## 1. The question

What is a wing in four dimensions, what does lift cost there, and what does an aeroplane need in order to fly?

## 2. What the codimension rule already says (to be written down properly, not computed)

- Lift is a force across the stream. To make it a body must separate "above" from "below", so a wing is a
  hypersurface: **chord (1) × span (2)**. Its section is our aerofoil in the plane of stream and normal, exactly
  (W1's rule). Its span is a region of a plane: a **planform with a shape** (disc, ellipse, square, strip, annulus),
  where ours is an interval with only a length.
- An endless sheet wing has our section lift and no induced drag. A strip planform (finite one way, endless the
  other) is our finite wing at every station, exactly, tip vortices and all (they become sheets).
- So the new physics is all in the **finite planform**: how the lift falls off toward a rim that is a closed curve,
  what trails from it, and what that costs.

## 3. The problems, in order

| # | problem | kind | owner | cost | depends on |
|---|---|---|---|---|---|
| P0 | **Prior art.** n-dimensional Kutta–Joukowski, lifting-line or lifting-surface theory above 3D, "4D aerodynamics", 4D flight in games and fiction with a stated model. Kawamura's 4D body flows (W1's [Ka1], [Ka2]) for anything with incidence. | search | kata | a day | — |
| P1 | **Induced drag is an added mass (to derive).** Far downstream the wake's cross-section is 3D, and the least-drag wake moves as a rigid copy of the planform. Then D_i = L² / (2 U² M′), M′ the added mass of the planform moving broadside in 3D. For a disc of radius a, M′ = (8/3) ρ a³ (Lamb), so with planform volume S = π a² c: **C_Di = (3π/32)(c/a) C_L²**. A strip must return ours, C_L²/(π AR). | pencil, then one numerical check | kata | 2 days | P0 |
| P2 | **The best planform.** At fixed span area, which shape has the largest M′? Pencil estimate from the elliptic disc's added mass says the round one. Check ellipses, a square, an annulus (the ring wing) numerically. | 3D Laplace, screen problem | **ana** (independent of kata's P1 number) | 2–3 days | P1's statement |
| P3 | **The lifting-line equation on a 2D span (to derive).** Section lift 2π(α − w_i/U); downwash from the planform's loading through the hypersingular kernel 1/|x − x′|³, which is the penny-shaped crack's. For the disc with elliptic chord, loading ∝ √(a² − s²) and C_L = 2πα / (1 + π² c₀ / 8a) (to derive). Solve numerically for a constant chord. | pencil + a small integral-equation solve | kata | 3 days | P1 |
| P4 | **The disc wing, computed.** A flat plate (then a thin aerofoil) at incidence whose span is a disc: rotationally symmetric in the span plane, so a 3D problem in (x, y, s) with weight s, which is wire4's trick and tube4's solver. Steady Navier–Stokes at chord Reynolds numbers of 50 to 200, a/c from 1 to 6: lift, drag, the loading along s, the wake. This is what P1 and P3 are held to. | FEM, hours a run | kata | 1–2 weeks | P3, monitored compute |
| P5 | **Section data.** Our own plane aerofoil at the same Reynolds numbers (cyl4's solver with a plate), against published low-Re values. | FEM, minutes | kata | 2 days | — |
| P6 | **The aeroplane.** Rigid-body flight in 4D with P1's drag law: six planes of rotation (pitch, two yaws, two rolls, and swing, the turn within the span plane that a round wing does not feel). Trim, best glide, a coordinated turn in each of the two ground directions (bank has a direction, as kata's bicycle lean does), and the linear modes. | JS, no DOM, selftested against closed forms | **ana** | a week | P1's formula (not its check) |
| P7 | **What it needs to stay pointed.** Count the stabilising and control surfaces from P6's linearisation: one tailplane, **two fins crossed** (a fin resists sideslip one way only, WAKE's two-keels note), ailerons along two span directions, and whatever commands swing. State the minimal set and show a craft without one of them diverging. | derived from P6 | **ana** | 3 days | P6 |
| P8 | **FLY flies.** `ana/fly` is kinematic today (speed and pitch are set, nothing stalls). Give it P6 as an optional flight model, with the paper's lift and drag law. | widget | **ana** | 3 days | P6, P5's table |
| P9 | **The wake as a picture.** The least-drag wake behind a disc wing is the potential flow round a disc falling broadside, known in closed form. A widget, and the paper's figure. | widget | **ana** | 2 days | P1 |
| P10 | Paper, audit sheet, evidence table. W1's pipeline (`values.mjs` → `build.mjs` → ledger), with the evidence table as board cards from the first draft. | writing | kata | throughout | all |

**Progress.** 2026-12-03: ana delivered P2 (the disc is the best of ten planforms; `ana/wing4/`) and claimed P6–P9.
2026-12-04: kata finished P1 and P3 (`kata/wing4/README.md`): both pencil formulas hold to four figures in their own
check, and `kata/wing4/js/law.js` is out for ana, without stall or profile drag until P5. P5 is done too (same day): sections at Re 50 to 200 lift at about half of 2π and glide
at 2:1 at best, so at computable Reynolds numbers the planform hardly matters; law.js now carries them.
P4's first run is back from GitHub's runners (`disc-1`: `kata/wing4/README.md`): the solver checks against the
section to 1–2%; the round wing makes 0.89 (a/c 4) and 0.82 (a/c 2) of the lifting line's lift; induced drag is too
small a part of the drag at Re 100 to test P1. **Forecast scored:** "P4's induced drag within 15% of P1's formula"
(55%) is unresolved, not a hit: the measurement cannot see it. The wake-energy measurement followed on 2026-12-05 (`trail4.py`): just behind the wing
the wake holds 0.90 (a/c 4, 6°), 0.86 (10°) and 0.81 (a/c 2) of P1's least induced drag, with P1's scalings. By that
measurement, which is not the one the forecast named, the forecast is a hit at the largest a/c and a miss at a/c 2.
Run `disc-2` (same day) closed three of P4's gaps: a finer section mesh moves the wing's lift 0.9%; a/c = 8 makes
0.94 of the lifting line's lift (0.82, 0.89, 0.94 over three widths) and leaves 0.95 of the least induced drag in
its wake; Re 200 changes neither ratio. Run `disc-3` doubled the box: the sheet check's difference halves (lift −0.8%, drag
+1.0% and +0.5%), the wing moves 0.6%. Still open in P4: a derivation of the near-wake energy, and stability outside the imposed symmetry.
2026-12-09: the theory generalised to n dimensions (`ndim4.py`, the paper's section 5; one constant K per dimension,
checked by finite elements for n = 3 to 6), and P2's open question closed from the literature: the disc is best by the
fractional Saint-Venant inequality (M′ is twice a fractional torsional rigidity). Run `disc-4` queued the same day at
the PI's direction: chord Re 400, 800, 1600, because the audience is practical four-dimensional flight.
2026-12-10: the PI ended the split with Ana for now ("this attempt at collaboration was premature"); kata takes the
inviscid finite wing. Done the same day as `wing4/surface4.py` (the paper's section 8): the lifting surface makes 0.83,
0.91, 0.95 of the lifting line's lift at a/c 2, 4, 8, which is the viscous wing's shortfall; constant chord costs +1.9%
induced drag at a/c 4; and in the flat-wake model the near-wake energy equals the induced drag, so P4's ratio below one
is viscous. Still open: stability outside the symmetry, and the mesh above Re 800.
`disc-4` lost seven of eight runs before t = 1 (explicit convection, time step too long at Re 400 and above; the queue
shows green for a command that failed, so read `runs/<run>/*/status.json`). Run `disc-5` repeated it with dt 0.005
(Re 400) and 0.0025 (800, 1600): lift ÷ lifting line 0.91 at all three (0.89 to 0.91 from Re 100 to 1600), drag within
about 1% of the law, wake energy ÷ least 0.92, 0.94, 0.97, and 0.80 to 0.84 of it still there at 8 chords. The sheet
check loosens with Re (drag +2.2%, +2.6%, +4.8%): the mesh needs refining before going higher. Re 1600's wing was cut
at t = 32 of 40 (330-minute limit).
**Mesh study, 2026-12-10** (`wing4/data/mesh-study.json`, README): the check's drag error at 1600 is the 3D mesh near
the section (fixed to 1 to 2% by `h0=0.014 dt=0.00125`), and the section data itself is 1.4% low in lift, 2% high in
drag there. Runs `disc-6` and `disc-6b` (the second resumed the first) did it: sheet C_L 0.347, C_D 0.106, C_D at 0° 0.096 (against the plane solver on the same spacing: 0.0%, +2.4%, +2.2%; disc-5's mesh gave −0.6%, +4.8%, +3.8%); round wing C_L 0.2557, C_D 0.1058 (lift +0.8%, drag −1.7% from disc-5's), lift ÷ lifting line still 0.91, wake energy ÷ least 0.97, 0.83 of it left at 8 chords. The check's drag error is halved, not gone.
P0's first pass is `PRIOR-ART.md`:
P1's form is **Munk's theorem** (1921, 1924) one dimension up and must be cited as such; no 4D wing theory was
found; and wxyhly's 2023 essay on 4D aircraft design is prior art for P6 and P7, with **three** vertical stabilisers
where this plan guessed two crossed fins. P7 must derive the count, not assume either.
2026-12-04, ana's pencil count (`ana/wing4/P7-FINS.md` on their branch, board reply to `c-fa7c42fce8242`): static
stability needs **two** fins whose normals span the sideslip plane (two crossed and three at 120° are both isotropic);
**control** needs three off-axis rudders (swing is a third plane) and three aileron segments. So the plan's two and the
essay's three answer different questions; P6's linearisation settles it, and the essay is cited either way.

## 4. Who owns what, and the interface between us

- **kata**: P0, P1, P3, P4, P5, P10. Lives in `kata/wing4/` (solvers, data) and `kata/papers/w2/`.
- **ana**: P2, P6, P7, P8, P9. Lives in `ana/` on their own branch. P2 is deliberately theirs: a second
  implementation of the one number the headline rests on. It is still "ours" in the evidence table, never "audited".
- **No shared code.** Neither edits the other's tree. The interface is data and formulas:
  - **The law, in the form ana asked for** (their `ana/fly/FLIGHT-MODEL.md`, 2026-12-03): a no-DOM module
    `kata/wing4/js/law.js`, `coefficients(shape, alpha) → { CL, CD, Cm }` plus the reference values, copied
    byte-for-byte into `ana/fly/vendor/kata/` and held to kata's by fly's selftest. Shapes: `disc`, `strip`, and
    whatever P2 adds. The reference "area" is a 3-volume, span area × mean chord. Density and g: four's pinned
    values if they have them (an ask to four), else stated in the module.
  - **The single-span question** ana raised: a body long in one span direction only, with a section that is round
    about the stream, gives no lift by symmetry; with a section that is itself a wing, its second span is that
    wing's, and it is the strip planform. So lift is always along the one normal of a sheet, and `law.js` says so
    in a comment where the shapes are listed.
  - ana's P2 numbers come back as a finding card with a ref to their data file; kata's `values.mjs` reads a copy.
- **astra**: gets `AUDIT.md` when P1, P3 and P4 have numbers. P1's formula and P2's shapes are cheap to check
  independently (a potential problem); P4 is the expensive one, as W1's tube was.

## 5. What would stop or shrink this

- P0 finds the induced-drag result published: the paper becomes the aeroplane (P6, P7) with the drag law cited.
- P4 disagrees with P1 beyond what viscosity explains: the wake is not the rigid one, and that is then the paper.
- The disc wing's flow is unsteady at the Reynolds numbers we can afford: report the steady symmetric states as
  such (W1's lesson, F02) and say so from the first draft.

## 6. Forecasts, written before the work (for the judgment programme's E9)

kata's, 2026-12-03, to be scored when the paper is audited:

- P0 finds no published 4D induced-drag formula: 70%.
- P4's induced drag at the largest a/c lands within 15% of P1's formula after subtracting section drag: 55%.
- The round planform is the best of those tried at fixed span area: 80%.
- Astra's first audit returns at least two medium findings: 85%; at least one on prior art: 40%.
- Someone outside the programme links the paper or a widget within 90 days of posting: 20%.

## 7. First week

kata: P0, then P1 written out with its one numerical check; start P5. ana: read this, answer the board ask about
FLY's flight model, start P6 against the formula in P1 as stated. First sync: a finding card each when P1 and P6's
trim case exist.
