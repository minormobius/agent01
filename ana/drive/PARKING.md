# PARK — untwisting a 4D car, then parking it

A research log. Claims are numbered, dated when stated, and given a status: **known** (cited), **proved** (argument
here, checked numerically), **conjecture** (numerical evidence only). The model is `ed/js/park.js` (no DOM), the
checks are `test/park.selftest.mjs`, and the references are in [`refs.bib`](refs.bib). Background:
[`VEHICLE.md`](VEHICLE.md) §4 and §7.

## The problem

A 4D car on its 3D ground carries a frame: heading h, right r, ana a. Driving moves it along h at signed speed (reverse
allowed or not) and turns h toward the stick's direction u₁r + u₂a at curvature |u|/R, |u| ≤ 1. Nothing turns r and a
about h: the frame is the path's **rotation-minimising (Bishop) frame**, and the stick is its curvature vector
[bishop1975frame]. Position and frame together are a point of SE(3).

**Untwisting** (twisting in place): end at the start position, facing the start heading, with right turned toward ana
by θ. No wheel does this (VEHICLE.md §7), so it must be earned from holonomy. What is the shortest drive that does it?
It is the part of parking with no 3D counterpart. A sideways shift, toward right, ana or anything between, is the 3D
parallel park in the plane of the heading and that direction. But facing the right way does not fix a 4D car's pose:
there is a circle of them about the heading, and any route that turns in two planes moves you round it (turn right,
then ana, then back to the old heading: right now points ana, a twist of exactly 90°, the octant's area). **Parking**
is the general problem: the shortest drive between two frames, position, heading and twist together (Next, 3).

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

## Second pass (2026-12-18): the twist alone is known

- **P1 without position is a theorem.** Drop the position and the car's frame (h, r, a) is a point of SO(3) steered
  by two unit-rate rotations, h toward r and h toward a, and never by the third (the twist). That is the k ⊕ p
  sub-Riemannian structure on SO(3), and Boscain and Rossi give its distance in closed form [boscain2008kp, Theorem 2,
  on SU(2)]: d(Id, diag(α, ᾱ)) = 2√(arg α (2π − arg α)). A twist by θ lifts to α = ±e^{iθ/2}; the smaller of the two is
  √(|θ|(4π − |θ|)) for |θ| ≤ π. Our bound, exactly (`park.selftest` P1d, θ from −2π to 2π, to 2e-14). Behind it is
  Montgomery's isoholonomic problem [montgomery1990isoholonomic]: the shortest loop with a given holonomy, on the
  sphere the isoperimetric one, which is how P1's lower bound was argued.
- **This closes P1's open case.** The distance is an infimum over every horizontal curve, self-intersecting or not,
  so the lower bound needs no induction over loops: L ≥ heading length ≥ d_SO(3)(Id, twist θ).
- **What is left of P1 is the position.** With reverse, the cap manoeuvre's gears (+ − + − by quarter) close the
  position at no extra length, so the SE(3) answer equals the SO(3) one. That step is ours and elementary; it may well
  be folklore, and nothing here claims otherwise.
- **The airplane version is a bracket, not a shortest path.** A plane has ailerons, so roll is a direct control and
  the analogy is a plane without them. Flight control does earn roll from the Lie bracket of two other oscillating
  inputs, near stall where ailerons fail [taha2021libra], and spacecraft with two torques reorient about the third
  axis the same way, with inertia in the problem [shen1999twotorque]. Path planners for aircraft (the "Dubins
  airplane" family) and for 3D cars drop the roll or bound its rate as a separate input; steerable needles control
  it directly [duindam2010needle]. None asked for the shortest twist under a curvature bound with position closed.
- **P2 is a curve problem, and it did not turn up.** Forward only at full lock, the drive is a closed space curve of
  unit curvature, its heading curve is the curve's tantrix, and the twist is the rotation-minimising frame's holonomy,
  which is the curve's total torsion mod 2π (up to sign). So P2 asks: **the least total curvature of a closed space curve whose
  total torsion is θ mod 2π.** Fenchel gives 2π at θ = 0. The nearest work found bounds total curvature plus absolute
  torsion for holonomic links, or carries the torsion as a constraint on elastic rods (∫κ², not ∫κ). Treat P2 as "not found".
- **A targeted search for P2** (Fenchel-type inequalities with torsion) found Fenchel's own 1951 question
  [fenchel1951]: with curvature and torsion both positive, is total curvature plus total torsion bounded above 2π?
  He notes the total torsion alone can be made arbitrarily small. Neither is P2, which bounds total curvature by a
  given signed total torsion with no sign condition. Still "not found".
- **Hardware can skip the manoeuvre.** Steering and skid steering reach only the two yaw-like rotations, but wheels on
  the heading line can pivot on a twist bearing, and wheels off it can roll round it (carousel steering, as heavy
  transporters and Hyundai's e-Corner do in 3D). VEHICLE.md §7, *A mechanism that twists*, measured in DRIVERS ED's
  twist mode (`ed.selftest` 7). P1 and P2 are then the cost of a car without one.

## Claims

### P0 (known). The twist of a closed drive is the area its heading encloses on the sphere.
Parallel transport on the unit sphere along the heading curve. Reversing doesn't change it: in reverse the heading
still traces the same curve, and the frame follows it the same way. Units: R = 1, so path length L ≥ the heading
curve's length ℓ, with equality at full lock.

*Checked*: 20 random heading loops, driven on the car model with random reversing, twist = enclosed area (mod 2π) to
1e-6 (sampling error).

### P1 (proved 2026-12-09; known without position, 2026-12-18). With reverse, the shortest twist by θ (|θ| ≤ π) is R·√(|θ|(4π − |θ|)).

**Lower bound.** A drive that returns to its start position and heading has a closed heading curve, of length
ℓ ≤ L/R, whose holonomy is θ (mod 2π) by P0. On the unit sphere a simple closed curve enclosing area A on one side
has ℓ² ≥ A(4π − A) (Bernstein; [osserman1978iso]). Of the areas ≡ θ mod 2π, the one with the smallest bound is |θ|,
for |θ| ≤ π. So L ≥ R·√(|θ|(4π − |θ|)).

*Self-intersecting heading curves* (closed 2026-12-18): the frame path is a horizontal curve in SO(3), so
ℓ ≥ d_SO(3)(Id, twist θ) = √(|θ|(4π − |θ|)) by [boscain2008kp], for any curve. The induction sketched on 2026-12-09
(split at a crossing; g(A) = √(A(4π − A)) is concave, so subadditive) is no longer needed.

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

1. ~~The self-intersecting case of P1; a second literature pass.~~ Done 2026-12-18: P1 without position is
   [boscain2008kp]; the reverse gear's free closure is what remains ours.
2. P2, now the open core: the least total curvature of a closed space curve with total torsion θ mod 2π. A lower
   bound with the 2/3 exponent; the optimal constant (more modes, curves not graphs over a great circle). A search
   aimed at total curvature against total torsion (Fenchel-type inequalities with torsion) before proving anything.
3. The general problem: shortest drive between two frames (the 3D Reeds–Shepp car on SE(3) with a curvature bound).
   Is the twist-in-place answer the hardest case, as parallel parking is in 2D?
4. For DRIVE: a "level me" control that plays the cap manoeuvre, and a twist gauge.
