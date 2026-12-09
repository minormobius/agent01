# PARK — twisting a 4D car in place

A research log. Claims are numbered, dated when stated, and given a status: **known** (cited), **proved** (argument
here, checked numerically), **conjecture** (numerical evidence only). The model is `ed/js/park.js` (no DOM), the
checks are `test/park.selftest.mjs`, and the references are in [`refs.bib`](refs.bib). Background:
[`VEHICLE.md`](VEHICLE.md) §4 and §7.

## The problem

A 4D car on its 3D ground carries a frame: heading h, right r, ana a. Driving moves it along h at signed speed (reverse
allowed or not) and turns h toward the stick's direction u₁r + u₂a at curvature |u|/R, |u| ≤ 1. Nothing turns r and a
about h: the frame is the path's **rotation-minimising (Bishop) frame**, and the stick is its curvature vector
[bishop1975frame]. Position and frame together are a point of SE(3).

**Twisting in place**: end at the start position, facing the start heading, with right turned toward ana by θ. No
wheel does this (VEHICLE.md §7), so it must be earned from holonomy. What is the shortest drive that does it?

## Where it sits (literature pass, 2026-12-09)

- **The car is the 3D Reeds–Shepp / Dubins car** with its full frame kept. The published 3D problems live on
  R³ × S² (position and heading) and drop the roll: Sussmann's curvature-bounded forward problem
  [sussmann1995dubins3d], its reachable sets [bae2025reach3d], and Duits et al.'s 3D Reeds–Shepp car, whose curvature
  is penalised rather than bounded [duits2018reedsshepp]. Bae et al. name the full-frame SE(n) version as future
  work. One SE(3) sub-Riemannian paper [duits2016se3] is not yet read.
- **Controllability is known**: the frame half is "rolling without twisting or slipping", and S^n on R^n is
  completely controllable [grong2012rolling; zimmerman2005rolling].
- **The twist is a known holonomy**: for a closed path, the Bishop frame's turn is the area enclosed by the tangent
  indicatrix, as in twist–writhe [fuller1978ribbon] and geometric phase [montgomery1993cat].
- **The opposite 3D car exists**: a bevel-tip needle steers only by rolling [webster2006needle; duindam2010needle].

The specific question, the shortest twist in place under a curvature bound, did not turn up. Its ingredients are
classical, so the answer may be folklore. Treat P1 as "not found", not "new", until a deeper search (sub-Riemannian
SE(3); the plate–ball problem's minimal-twist results; needle-steering reorientation) says otherwise.

## Claims

### P0 (known). The twist of a closed drive is the area its heading encloses on the sphere.
Parallel transport on the unit sphere along the heading curve. Reversing doesn't change it: in reverse the heading
still traces the same curve, and the frame follows it the same way. Units: R = 1, so path length L ≥ the heading
curve's length ℓ, with equality at full lock.

*Checked*: 20 random heading loops, driven on the car model with random reversing, twist = enclosed area (mod 2π) to
1e-6 (sampling error).

### P1 (proved, 2026-12-09). With reverse, the shortest twist by θ (|θ| ≤ π) is R·√(|θ|(4π − |θ|)).

**Lower bound.** A drive that returns to its start position and heading has a closed heading curve, of length
ℓ ≤ L/R, whose holonomy is θ (mod 2π) by P0. On the unit sphere a simple closed curve enclosing area A on one side
has ℓ² ≥ A(4π − A) (Bernstein; [osserman1978iso]). Of the areas ≡ θ mod 2π, the one with the smallest bound is |θ|,
for |θ| ≤ π. So L ≥ R·√(|θ|(4π − |θ|)).

*Not yet written properly: self-intersecting heading curves.* Split the curve at a self-intersection into two closed
loops. Lengths add, and holonomies add with signs. g(A) = √(A(4π − A)) is concave with g(0) = 0, so it is
subadditive, and g(|A₁ ± A₂|) ≤ g(A₁) + g(A₂) ≤ ℓ₁ + ℓ₂ on [0, 2π]. Induction should finish it. It needs care with
areas past 2π and with orientation.

**Achieved.** Drive the heading once round the circle bounding a cap of area |θ| that has the start heading on its
rim, at full lock, in gears **forward, reverse, forward, reverse by quarter**. The cap's centre direction contributes
equally to each quarter and the gears cancel it. Its rotating part has equal and opposite integrals in quarters 1 and
3, and in 2 and 4, so the displacement ∫ gear · h ds vanishes exactly. Length 2π sin ρ with 2π(1 − cos ρ) = |θ|,
which is the bound.

*Checked* (`park.selftest.mjs`): the manoeuvre driven on exact arcs for θ from −2.5 to π:
- it closes to 1e-13 in position and heading;
- it twists by θ to 5e-7;
- its length equals the bound.

**Reading it.**
- A small twist costs ≈ R√(4πθ). This is the square-root law of a bracket direction: a twist is the commutator of
  steering right and steering ana.
- A half-turn twist (right ↔ left) costs √3·π·R ≈ 5.44R. That is shorter than one full circle (2πR).
- The cusps are where the work happens. They are this manoeuvre's equivalent of parallel parking.

### P2 (conjecture, 2026-12-09). Forward only, the shortest twist by a small θ is R·(2π + c·|θ|^(2/3) + …), c ≈ 3.2.

Forward only, the drive's displacement is ∫ h ds. So the heading curve must close with its centroid at the origin,
and by Fenchel it is at least 2π long [fenchel1929]. Write it as latitude f(φ) about a great circle:
- Zero centroid cancels the area's first order in f, so the twist arrives at third order, θ ∝ ε³.
- Length grows at second order, ΔL ∝ ε².
- Hence ΔL ∝ θ^(2/3).

*Evidence*: a search over latitude profiles with modes 2, 4, 6 (`FORWARD_DIR`):
- the best shape at each θ fits ΔL = 3.22·θ^0.666, steady over θ = 0.005 to 0.2;
- driven on the car model at θ = 0.1, it twists by 0.100 and closes to 4e-8;
- scaling one shape doubles the twist ×7.8 (cube 8) and the extra length ×3.9 (square 4).

The constant is an **upper bound** from a restricted family. The exponent is the claim.

**Reading it.** Without reverse, any twist at all costs a full loop: more than 2πR, against ≈ R√(4πθ) with reverse.
At θ = 0.1 that is 6.98R against 1.12R. A 4D car needs reverse gear far more than a 3D one does.

## Next

1. The self-intersecting case of P1, written properly. Then a second, deeper literature pass on P1 specifically.
2. P2: a lower bound with the 2/3 exponent; the optimal constant (more modes, curves not graphs over a great circle).
3. The general problem: shortest drive between two frames (the 3D Reeds–Shepp car on SE(3) with a curvature bound).
   Is the twist-in-place answer the hardest case, as parallel parking is in 2D?
4. For DRIVE: a "level me" control that plays the cap manoeuvre, and a twist gauge.
