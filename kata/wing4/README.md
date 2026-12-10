# wing4 — a wing in four dimensions (paper W2, kata's part)

Study scripts and data for W2. The plan, who owns what, and the forecasts are in
[`../papers/w2/PLAN.md`](../papers/w2/PLAN.md); ana's part (the planform study, the aeroplane, FLY) is `ana/wing4/` on
`claude/epic-mayer-y28tpl`. **Status 2026-12-04: P1, P3 and P5 done; the span is inviscid, linear theory, the section computed at Re 50 to 200. Nothing here has been
checked against a flow computation (P4) or audited.**

## The setting

Lift is a force across the stream, so a wing must part "above" from "below": it is a hypersurface, chord (x) by a
**two-dimensional span** (z, w), thin along its normal y. Each section, in the plane of stream and normal, is our
plane aerofoil (W1's rule). The span is a region of a plane, a planform with a shape. Lift per span area is ρUΓ.

## P1. The least induced drag is an added mass (`trefftz4.py`)

Lightly loaded, the wing leaves a wake sheet that does not change along the stream. Across the stream the wake's
potential φ(y, z, w) is harmonic in **three** dimensions and jumps by the circulation Γ(z, w) across the planform.

- Lift: L = ρU ∫Γ dA.
- Induced drag: the kinetic energy left per length of wake, D_i = (ρ/2) ∫|∇φ|² dV = (ρ/2) ∫ Γ W dA, with W = −∂φ/∂y
  the wake's normal velocity on the sheet.
- Least drag at given lift (Munk's theorem, NACA Reports 121 and 191, 1921–24, which has this form with the
  apparent mass of the wing's projection in a *two*-dimensional transverse flow; here the flow is three-dimensional): W the same everywhere on the planform. The wake is then the
  potential flow of a rigid plate, the planform, moving broadside at W, and ρ∫Γ dA = M′W with M′ its added mass. So

  **D_i = L² / (2 U² M′)**

In our world the "plate" is a line of length b in a plane, M′ = ρπb²/4, and this is the textbook C_L²/(πAR). For a
round span of radius a, M′ = (8/3)ρa³ (Lamb, *Hydrodynamics*, art. 108), the loading is Γ ∝ √(a² − s²), and on the
planform 3-volume S = πa²c̄:

  **D_i = (3/16) L² / (ρU²a³),  C_Di = (3π/32)(c̄/a) C_L²**

**Check.** Finite elements for φ(s, y) on the half-plane, weight 2πs, 20 563 nodes, outer boundary 40 radii, for the
loadings Γ = (1 − s²)^p. D_i U²ρa³/L²: 0.2133, 0.1945, 0.1882, **0.18755**, 0.1880, 0.1913, 0.1968, 0.2162, 0.2679,
0.3294 at p = 0.25, 0.35, 0.45, **0.5**, 0.55, 0.65, 0.75, 1, 1.5, 2. The least is at p = 1/2 and is 3/16 = 0.1875 to
0.03%; M′ comes out 2.6659 ρa³ against 8/3. ana's separate screen solver (their P2) gets Lamb's value too, and finds
the disc the best of ten planforms at equal span area (square +5% drag, 2:1 ellipse +9%, a ring far worse).

## P3. The lifting line on a two-dimensional span (`line4.py`)

Each section answers to the stream it sees: Γ = ½cU·2π(α − w_i/U), with the downwash at the wing half the far
wake's, w_i = W/2. Since Γ = 2φ and W = −∂φ/∂y on the planform, the lifting-line equation is a Robin condition on
the far-wake problem, ∂φ/∂y = (4/πc)φ − 2Uα on the planform. (As an integral equation its kernel is 1/|x − x′|³ over
the planform: the penny-shaped crack's.)

- **Elliptic chord** c₀√(1 − s²/a²): uniform downwash, so the least drag, and in closed form
  **C_L = 2πα / (1 + π²c₀/8a)**, C_Di = (πc₀/16a) C_L². Computed: lift slopes 3.8857, 4.8018, 5.4435 for c₀/a = 0.5,
  0.25, 0.125 against 3.8861, 4.8021, 5.4437.
- **Constant chord**, the wing one would build:

| a/c | 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 |
|---|---|---|---|---|---|---|---|---|
| lift slope, per radian | 2.12 | 3.11 | 3.68 | 4.07 | 4.56 | 4.85 | 5.21 | 5.41 |
| C_Di / C_L² | 0.297 | 0.150 | 0.102 | 0.078 | 0.053 | 0.041 | 0.029 | 0.022 |
| share of the least drag (efficiency) | 0.992 | 0.979 | 0.963 | 0.948 | 0.921 | 0.898 | 0.860 | 0.831 |

A round wing of constant chord gets less efficient as it gets wider: the chord near the rim carries more than the
semi-ellipse wants.

## P5. The section (`section4.py`)

Steady plane Navier–Stokes flow past an elliptic section of chord 1 at incidence, the full plane (incidence breaks
the symmetry `cyl4.py` assumes): Taylor–Hood on a gmsh mesh (~28 000 velocity nodes), outer circle 80 chords, the
stream imposed where x ≤ 0 and traction-free beyond, Newton continued in Reynolds number, forces from the residual
on the body's nodes. `python section4.py check`: a circle gives C_D 2.013 and 1.506 at Re 20 and 40 (`cyl4.py`, with
its boundary 200 D away: 2.005, 1.500).

| | Re 50 | Re 100 | Re 200 |
|---|---|---|---|
| lift slope per radian, 5% thick (from 4°) | 3.46 | 3.68 | 3.90 |
| lift slope, 10% thick | 3.10 | 3.24 | 3.38 |
| C_D at zero incidence, 5% / 10% | 0.574 / 0.610 | 0.384 / 0.412 | 0.259 / 0.281 |
| best C_L/C_D of the section, 5% thick | 1.21 | 1.60 | 2.08 |

So at the Reynolds numbers P4 can reach, the section lifts about half as well as thin-aerofoil theory says and
nothing glides better than 2:1. Put under the lifting line's mean downwash, a round wing of a/c = 8 and our own wing
of aspect ratio 8 reach best L/D of 1.96 and 1.97 at Re 200: the planform, and the dimension, hardly matter while
the section's drag dominates. The doubled induced drag of P1 is a high-Reynolds-number statement. Not checked
against published low-Re aerofoil data yet; steady branch only; lift still rising at 18° at Re 50 and 100.

The lifting line depends on the section only through a₀c, so `line4.py`'s one table serves every section
(`span(shape, a0)` in law.js: half the lift slope is twice the a/c).

## P4. The round wing's flow (`disc4.py`), on the runners

The wing at incidence is unchanged by rotation in its span plane, so its viscous flow is a three-dimensional problem
in (x, s, y) with weight s: `wire4/tube4.py`'s solver with another body, an elliptic section extruded along s to
s = a (`geom=disc`) or to a mirror (`geom=sheet`, the endless sheet wing, which must return `section4.py`'s numbers:
the check on the solver and on its force measurement). Forces from the momentum residual on the body's nodes;
C = 4F′/a² on the planform 3-volume. It also writes the load per span area in 16 rings, for the lifting line's
loading. Too long for the sandbox (hours, 5 GB a run), so it runs on GitHub's runners from a queue:
`.github/compute/kata.json` → `kata-compute.yml` → the `kata-data` branch (`.github/compute/README.md`).
**Run `disc-1` (2026-12-04, Re 100, 10% section, h0 0.05; 30 to 45 min a solve on a runner):**

| | C_L | C_D | against |
|---|---|---|---|
| sheet, 6° (the check) | 0.3372 | 0.4332 | `section4.py`: 0.334, 0.425 (+1%, +2%) |
| sheet, 0° | 0.0006 | 0.4182 | 0, 0.412 (+1.5%) |
| disc a = 2, 6° | 0.1858 | 0.4434 | law.js: 0.226, 0.425 (lift ratio 0.82) |
| disc a = 4, 6° | 0.2377 | 0.4342 | 0.267, 0.426 (0.89) |
| disc a = 4, 10° | 0.3817 | 0.4570 | 0.431, 0.451 (0.88) |
| disc a = 4, 0° | 0.0003 | 0.4208 | the rim adds 0.6% to the sheet's drag |

All steady (unchanged to four figures from t = 20 to 40), no CG failures. **Lift**: 0.89 of the lifting line's at
a/c = 4 and 0.82 at 2. **Loading**: fuller than the semi-ellipse (0.92, 0.68, 0.52 of the centre's at 0.72, 0.91, 0.97
of the radius). **Drag is no test of P1**: induced drag is 1 to 3% of the total here, the size of the check's error.
**Run `disc-2` (2026-12-05: a finer mesh on the section, a wider wing, a second Reynolds number; all at 6° unless said):**

| | C_L | C_D | against |
|---|---|---|---|
| sheet, h0 0.03 | 0.3393 | 0.4319 | `section4.py`: 0.334, 0.425 (+1.5%, +1.6%); 0°: 0.4177 against 0.412 |
| disc a = 4, h0 0.03 | 0.2399 | 0.4333 | h0 0.05: +0.9% lift, −0.2% drag; lift ratio 0.90 |
| disc a = 8 | 0.2773 | 0.4321 | law.js: 0.294, 0.426 (lift ratio 0.94) |
| sheet, Re 200 | 0.3479 | 0.3009 | `section4.py`: 0.346, 0.293 (+0.4%, +2.6%) |
| disc a = 4, Re 200 | 0.2460 | 0.3004 | law.js: 0.275, 0.295 (lift ratio 0.89) |

The lift ratio goes 0.82, 0.89, 0.94 at a/c = 2, 4, 8, and does not move with the mesh or the Reynolds number. The
sheet check does **not** improve with the finer section mesh, so its 1.5% is something else; both forces sit high,
the sign of a tight box (walls at 8 chords here, 80 in `section4.py`).

**Run `disc-3` (2026-12-05, walls twice as far: Hy 16, Lu 16, Ld 24, pad 16; tags end `-box2`)** confirms it. Sheet at 6°:
0.3316, 0.4296 (−0.8%, +1.0% against `section4.py`); at 0°: 0.4138 (+0.5%). Disc a = 4: 0.2362, 0.4332 (−0.6%, −0.2%
against the small box; lift ratio still 0.89). About half the check's difference was the box. The disc took 2.8 h.

**The wake's energy (`trail4.py`, 2026-12-05).** P1 says induced drag is the kinetic energy left per length of wake
in the cross-flow. `trail4.py` reads a saved state (`kata-data`'s `.npz`), samples the cross-flow in planes behind
the wing, removes its potential part (a viscous wake's inflow is not induced drag) and reports the rest's energy as a
drag coefficient (`data/trail-*.json`):

| | x = 0.75 | 2 | 8 | P1's least induced drag at this lift | ratio at 0.75 |
|---|---|---|---|---|---|
| a/c = 4, 6° | 0.00375 | 0.00335 | 0.00253 | 0.00416 | 0.90 |
| a/c = 4, 10° | 0.00919 | 0.00831 | 0.00640 | 0.01073 | 0.86 |
| a/c = 2, 6° | 0.00410 | 0.00348 | 0.00223 | 0.00508 | 0.81 |
| a/c = 4, 0° (control) | 0.00034 | 0.00024 | 0.00007 | 0 | |

Per C_L² it is the same at 6° and 10° to 5%, and 1.79 times as large at half the radius (P1: 2). So the size and
both scalings are P1's, measured in the near wake of a viscous flow, where it decays as it goes. A ratio under one
proves little either way (the theorem's plane is far downstream in an inviscid flow, and a constant chord should cost
a little more than the least, not less). ~2 min a state; needs the `.npz` from `kata-data`.

On run `disc-2`'s states (6°, planes to x = 4): the finer mesh gives 0.00382 at x = 0.75 (+1.7%); a/c = 8 gives
0.00265, 0.95 of the least and 1/1.89 of a/c = 4's per C_L² (P1: 1/2); Re 200 gives 0.00405, 0.91 of the least, and
keeps 0.85 of it to x = 4 where Re 100 keeps 0.79. So the ratio climbs with width (0.81, 0.90, 0.95) and does not
move with the Reynolds number: the shortfall is not mostly viscous loss ahead of the first plane, which is what we
had guessed. What it is has no derivation yet. The a/c = 8 state takes ~15 min.

**The lifting surface (`surface4.py`, 2026-12-10, seconds; → `data/surface.json`).** The inviscid, linearised round
wing with its chord kept: a vortex lattice one dimension up (rings × chordwise panels; each horseshoe a doublet sheet
from the panel's quarter chord to infinity; the r⁻⁴ kernel turned into a boundary integral: a flat ring in closed form
and two cylinders by Gauss's rule after t = |m| sinh v). `python surface4.py check` runs the same code in 3D
(rectangular wings: 1.460, 2.475 against the classical 1.460, 2.474) and three 4D kernel checks. Lift ÷ lifting line
at a0 = 2π: 0.74, 0.83, 0.91, 0.95, 0.98 at a/c 1, 2, 4, 8, 16 (the viscous wing: 0.82, 0.89 to 0.91, 0.94). Induced
drag over the least: +0.3%, +1.9%, +6.2%, +13.9% at a/c 2 to 16 (the lifting line overstates it about threefold at
a/c 4). `reduced` rows are one chordwise panel with the control point at a0 c/4π behind the bound vortex, a model of
a section with slope a0: 0.90, 0.95, 0.97 of the lifting line at the Re 100 slope. In this model the rotational
cross-flow energy in any plane behind the trailing edge equals the induced drag, so `trail4.py`'s ratio below one is
viscous. The PI took this from Ana's ticket list on 2026-12-10 (the collaboration was premature): kata owns it.

**Run `disc-5` (2026-12-09: the round wing, a/c 4, 6°, at chord Re 400, 800, 1600).** `disc-4` was the same with
dt 0.01 and 0.005 and blew up before t = 1 in seven of eight runs: the convection is explicit, so the step must shrink
as the viscosity does (0.005 at Re 400 with h0 0.03; 0.0025 at 800 and 1600 with h0 0.02; `disc4.py` now stops at the
step it blows up). Sheet check against `section4.py`, lift and drag at 6°, drag at 0°: +0.4%, +2.2%, +1.8% (400);
+0.8%, +2.6%, +1.3% (800); −0.6%, +4.8%, +3.8% (1600): the drag check is loosening, refine before trusting more.
Round wing C_L 0.255, 0.257, 0.254 (lifting line 0.282, 0.284, 0.280: ratio 0.91 each), C_D 0.209, 0.148, 0.108 (law
0.207, 0.147, 0.106). Wake energy at x = 0.75 over the least: 0.92, 0.94, 0.97; share left at 8 chords 0.80, 0.83,
0.84 (0.66 at Re 100). All settled to steady flow from an impulsive start; the Re 1600 wing was cut at t = 32 of 40
(the runner's 330 minutes), its forces steady in the fourth figure over the last ten units.

**The mesh at Re 1600 (2026-12-10; `data/mesh-study.json`, the paper's section 7).** Two studies at 6°, 10% section.
*The plane solver on four meshes* (`Section(0.1, alpha, h0=, wake=)`, h0 0.02 / 0.014 / 0.01 / 0.007, wake cap in
proportion): C_L 0.3427, 0.3473, 0.3489, 0.3475; C_D 0.1044, 0.1034, 0.1030, 0.1023; C_D at 0° 0.0951, 0.0936, 0.0937,
0.0937. So the published section data (h0 0.02) is 1.4% low in lift and 2.0% high in drag at 1600, under 1% at 800
and about half a percent at 400 and below. *The sheet check in a thin slab* (`geom=sheet Hs=0.4 T=30`, one to two
hours each here; the slab gives the full-width forces to 1%): as disc-5 ran it C_L 0.3438, C_D 0.1095; `dt=0.00125`
0.3487, 0.1082; `hw=0.08` 0.3407, 0.1069; `gr=0.15 dt=0.00125` 0.3440, 0.1084; `gr=0.11 dt=0.00125` 0.3426, 0.1052
(`gr=0.11` at dt 0.0025 blows up at t = 1.66); `h0=0.014 dt=0.00125` 0.3464, 0.1051. The drag error is the 3D mesh
near the section: `gr=0.11` or `h0=0.014` brings it within 1 to 2% of the plane solver on the same section spacing.
Mesh-to-mesh scatter is about 1% (the `gr=0.15` row did nothing). For the a/c 4 wing `gr=0.11` is 556k tetrahedra
(about 15 GB: too much for a runner), `h0=0.014` is 328k (fits). **At Re 1600 use `h0=0.014 dt=0.00125`**; runs
`disc-6`/`disc-6b` are the wing and its sheet check on that mesh (two queue pushes; it resumes).
Runs `disc-6` and `disc-6b` (the second resumed the first) did it: sheet C_L 0.347, C_D 0.106, C_D at 0° 0.096 (against the plane solver on the same spacing: 0.0%, +2.4%, +2.2%; disc-5's mesh gave −0.6%, +4.8%, +3.8%); round wing C_L 0.2557, C_D 0.1058 (lift +0.8%, drag −1.7% from disc-5's), lift ÷ lifting line still 0.91, wake energy ÷ least 0.97, 0.83 of it left at 8 chords. The check's drag error is halved, not gone.

**Sections at Re 400, 800, 1600 (2026-12-09, the steady branch, to 10°; same mesh as at 200, not refined).** Lift
slope 4.11, 4.30, 4.45 (5%) and 3.50, 3.56, 3.54 (10%); C_D at zero incidence 0.176, 0.121, 0.083 (5%), falling as
Re^(−1/2); best L/D of the section 2.71, 3.48, 4.46 (5%) and 2.26, 2.80, 3.33 (10%). Lift peaks: at 1600 the 5%
section lifts 0.48 at 8° and 0.41 at 10°. Past the peak these are steady solutions of a flow that in fact sheds.
`law.js` now carries twelve sections. A round wing of a/c 8 and a 3D wing of aspect ratio 8 still glide within 1% of
each other at Re 1600 (4.09 and 4.13): the fourth dimension's induced-drag cost is not yet visible.

## Any number of dimensions: `ndim4.py`

P1, P2 and P3 are not special to four dimensions. With a span of m = n − 2 dimensions, the least induced drag is still
L²/(2U²M′), and for a round span everything follows from one constant, the half-Laplacian of √(a² − r²) on an m-ball
(Getoor 1961): **K = √π Γ((m+1)/2)/Γ(m/2)** (1, π/2, 2, 3π/4 for n = 3, 4, 5, 6).

- M′ = ρ a^(m+1) π^(m/2) Γ(m/2) / (Γ((m+1)/2) Γ((m+3)/2)): π, 8/3, π²/4, 32π/45. k = D U²ρa^(m+1)/L² = 1/(2π), 3/16,
  2/π², 45/(64π). `python ndim4.py` checks these by finite elements (trefftz4's problem with an m-ball's weight):
  0.05% or better for n = 3 to 6, the half-ellipsoid loading the least in each (`data/ndim.json`).
- The lifting line is Γ = (U c a0/2)(α − (−Δ)^(1/2)Γ/4U) in every dimension (Prandtl's equation at m = 1, `line4.py`'s
  Robin condition at m = 2), and the elliptic chord gives C_L = a0 α/(1 + a0 c₀K/8a).
- **The round planform is best, by theorem.** M′ = 2ρ × the fractional torsional rigidity (order ½) of the planform,
  and the fractional Saint-Venant inequality says the ball maximises that at given measure (Goldman, Novaga and
  Ruffini, arXiv:2610.40240; Brasco, Cinti and Vita). The identification is ours, unaudited; the proofs are unread.

## The flow, drawn: `field4.py`, `js/flow.js`, `/wing4/flow/`

`python field4.py <state.npz>` samples a `disc4.py` state for the browser: ux, us, uy and p on a stretched grid in
(x, s, y) (127 × 91 × 53, fine at the section and the rim), and p on the skin (64 round the section × 49 radii), as
Int16 in `data/field-<tag>.bin` with the axes in `.json`. It interpolates linearly in the mesh's own tetrahedra from
the vertex values (its own point location: 6 s, where skfem's `probes` would take hours here).

The page handles the slice with **CAD⁴'s tools**: a frame of four orthonormal directions (three seen, one not) and an
offset along the unseen one; the pad twists the frame, the lever moves the offset, two buttons square it up along
the stream (x, y, z; the round wing is a strip, and on w = 0 the lines are true streamlines) or across it (y, z, w;
the cross-flow is a ring round the rim). Drag orbits, two fingers pan and pinch, the wheel zooms. In `js/flow.js`:

- `sliceLine` follows the **in-slice part** of the velocity (the page says when that is not a path fluid takes);
- `wingInSlice` finds the wing in any slice by marching tetrahedra over the skin's own parameters (theta round the
  section × the span disc), on which the slice is one linear equation;
- `resolution(extent)` ties the seed lattice (a power of two, about a quarter of the window's half-height) and the
  step to the window, so zooming in redraws the lines closer and finer, down to a step of 0.012.

`test/flow.selftest.mjs` (15 checks, node only) covers the field (the skin's pressure alone integrates to a lift
coefficient of 0.402 against the run's 0.382), the strip's width at w = 0 and w = 3, the plate, a twisted slice, and
the refit.

## `js/law.js`: the law, for a flight model

No DOM, no imports, **generated** by `node kata/wing4/mklaw.mjs` from `data/line.json` and `data/section-tau*.json`
(never edit it). `span(shape, a0)` is the lifting line; `coefficients(shape, alpha, opts)` adds a section: thin
aerofoil by default, or `opts.section = { tau, Re }` for a computed one under the mean downwash (an approximation,
exact only for the least-drag loading). No moment, nothing above Re 200: `STATUS.provisional` says so.
`test/law.selftest.mjs` (14 checks) holds it to the data, the closed forms and the generator. ana copies it byte
for byte.

## Limits

Linear, inviscid, small incidence, a flat wake that does not roll up, a lifting *line* (the chord enters only
through the section's lift slope), so a/c of 1 or 2 is outside what it can be trusted for. Whether a real disc wing
at any Reynolds number we can compute agrees is P4. Prior art: [`../papers/w2/PRIOR-ART.md`](../papers/w2/PRIOR-ART.md)
(a web search, 2026-12-04): the form of P1 is Munk's; no wing theory above three dimensions was found.

## Running it

```bash
pip install numpy scipy scikit-fem gmsh     # and apt-get install libglu1-mesa for gmsh
cd kata/wing4 && python trefftz4.py && python line4.py     # ~1 min -> data/trefftz.json, data/line.json
python section4.py check && python section4.py 0.05 && python section4.py 0.1   # ~10 min each -> data/section-tau*.json
node mklaw.mjs                                             # -> js/law.js
node test/law.selftest.mjs
```
