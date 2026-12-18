# kata — kata.mino.mobi

Four dimensions, ridden: vehicles you pilot through a four-dimensional world, starting with the bicycle, whose lean has
a direction as well as a size. A landing page and its demos. The first demo is **Lean**, the track.

## Facts

| | |
|---|---|
| Surface | `kata` |
| Dir | `kata/` |
| Endpoint | `kata.mino.mobi` |
| Type | frontend |
| Owning branch | `claude/kata-lean-track` |
| Deploy | `.github/workflows/deploy-kata.yml` |
| Uses | — |
| Provides | — |

Machine-readable entry: [`deploy-registry.json`](../deploy-registry.json) → `surfaces[]` where `surface == "kata"`.

## How it works

One static site: no build, no worker script, no bindings (worker `kata`, assets only, on the plain route
`kata.mino.mobi/*`). `.assetsignore` keeps this file, the tests and `wrangler.jsonc` out of the upload.

- **the landing at `/`**: `index.html`, self-contained (inline CSS). The premise, a card per demo (live, next, then),
  and what we think we know about a 4D bicycle. When a demo ships, its card goes live; when a claim is settled by a
  simulation, its bullet changes.
- **TAILSPIN at `/tailspin/`**: the level series. The Cheshire cat, its one-axis bike, easy mode, no autopilot.
  Courses are segment lists integrated in the rider's non-twisting frame (`js/course.js`, a segment's `dir` is where
  the stick goes); an oracle rides each with a reaction delay (`js/oracle.js`), and the difficulty /10 is its timing
  plus the out-of-plane, twist and lean demands; ten hand-made levels (`js/levels.js`, scores stored, held to the
  oracle and to rising by the selftest); a seeded generator (`js/gen.js`). It imports Lean's engine from `../lean/js/`
  (same site: not a copy), so **a change to Lean's world, shader, dynamics or cat runs TAILSPIN's selftest too**. See
  [`tailspin/README.md`](tailspin/README.md).
- **FALL LINE at `/fallline/`**: downhill. A height map over the 3D ground (x, z, w), a tree of benched trails down
  it (more than one way to the bottom), speed from the slope (`js/trails.js`), an oracle that rides every way down
  (`js/descent.js`, par = the fastest), eight levels and a seeded generator. Drawn by Lean's shader in **hill mode**
  (`Renderer.hill(H, F, …)`: a smooth heightfield in an R16F 3D texture and the trails' field in RG16F, one sample a
  metre, ray-marched with a global slope bound `L`, then bisection). Its Kelvin grain uses `js/foam.js`, a
  **byte-identical copy** of `games/foam4/js/foam.js` (edit the lab's, copy it over; the selftest fails on drift). The
  hill mode lives in `lean/js/render.js` beside the voxel march; keep Lean's path untouched by it (`uHillMode` 0).
  See [`fallline/README.md`](fallline/README.md).
- **WAKE at `/wake/`**: the boat. A lake (Fall Line's heightfield, analytic in `js/lake.js`, flooded to y = 0), a
  boat whose hulls are 4D capsules (`js/boat.js`: hydrostatics with a 2×2 metacentric matrix, so a boat heels two ways;
  the triad, the tender catamaran, the skiff that can't float upright), a Bishop-frame rudder on the stick, Kelvin's
  wake as a cone (`js/wake.js`), an oracle that helms each course (`js/oracle.js`), eight courses and a generator.
  Drawn by Lean's shader in hill mode **with water on** (`Renderer.water(y)`, `.wake(shells)`, `.buoys(list)`; off
  unless a page turns it on, so Lean, TAILSPIN and Fall Line draw as before). The boat is drawn through the bike's
  capsule array (`Renderer.bike`, two dummy tyres far away). See [`wake/README.md`](wake/README.md).
- **WAVELAB at `/wavelab/`**: water waves in 4D, solved exactly (linear theory: every plane wave turned at
  ω² = g k tanh(k h); `js/waves.js`, a 64³ periodic surface, inverse 3D FFT in `js/fft.js`, run in a Web Worker,
  `js/worker.js`). Its own small shader, not Lean's: your slice as a height field, the whole 3D surface as a volume.
  Your slice is a free frame (twist pad, ana/kata lever, keys). Corks are pushed by the slope, a = −g∇η, in all three
  directions, so they bob out of your slice. Tanks: periodic, walls (Neumann) or open (Dirichlet) by the method of
  images (`waves.js` `setSym`/`images`: the half-box [24, 48] m, the other half its mirror), and a seiche. The selftest holds the page's claims (Huygens on a 3D surface, 1/r against
  1/√r, swell's apparent speed, standing orbitals, Airy's velocity and cork orbits, the walls' and edges' conditions, the seiche). See [`wavelab/README.md`](wavelab/README.md).
- **ORBITAL at `/orbital/`**: hydrogen's electron cloud in 4D, exactly, on ATOM⁴'s terms (the force pinned at 1/r;
  `js/hydrogen.js`, no DOM: R = r^l e^{−κr} L(2κr), κ = Z/(n + ½), harmonics as c0 + b·x + xᵀQx plus a cubic, for s, p, d, f; 1, 4, 9, 16
  of them; the sp⁴ hybrids, five lobes at the 5-cell's corners, as mixtures with an exact rejection sampler; **time**: complex
  superpositions turning at e^{−i(E−E₀)t}, phase as colour, the probability current as arrows, presets for the beat
  ana–kata and the double rotation in two planes). The shader's time path loops over up to six parts: keep shader
  comments off the ends of statement lines (a `//` there once swallowed an `else`). A slice of it volume-rendered (teal ψ > 0, rose ψ < 0) with WAVELAB's twist pad and ana/kata lever, our
  3D atom beside it, and a dartboard of sampled electrons against P(r). See [`orbital/README.md`](orbital/README.md).
- **SQUID at `/squid/`**: jet through an open 4D sea with no down (`js/squid.js`, no DOM: a game model, each force
  the right shape: pulsed thrust along the heading, anisotropic drag, the funnel's 3-vector aim turning the heading,
  the Munk moment against the arms' weathercocking; the frame turned in the single plane of F and ω, so no roll). Its
  own shader: your slice from the heading, 200 jellies and 8 axis giants as 4D balls read from a float texture (too
  many for uniforms on a phone), halos for those within 30 m of the slice. See [`squid/README.md`](squid/README.md).
- **TENTACLE at `/tentacle/`**: a muscular hydrostat in 3D (calibration) and 4D (`js/rod.js`, no DOM: a discrete
  Cosserat rod, 64 segments, strains bend/twist/stretch, 4 per segment in 3D and 7 in 4D, the frame carried by exact
  matrix exponentials; longitudinal fibres as a pattern over the skin (a ring; Lebedev's 26 on the 2-sphere), dipole →
  bend, mean → shorten; transverse at constant volume; helical twist, whose 4D fields have the hairy ball's bald
  poles). Its own shader sphere-traces the hypertube and its suckers (2D cup profiles turned round their axes) from a
  float texture of nodes (`js/render.js`, shared with OCTOPUS). **Physics** (`js/dyn.js`, `js/arm.js`): position-based dynamics in d dimensions,
  shape matching to the muscles' shape with a tone-set stiffness, implicit anisotropic drag, segment–segment contact;
  the knot (jams in 3D, slips out through w in 4D, jams in 4D held in w = 0). Keep shader comments off the ends of
  code lines, and never `mix()` a 1e9 "no hit" distance (single precision makes it 0: black blobs). See
  [`tentacle/README.md`](tentacle/README.md).
- **OCTOPUS at `/octopus/`**: eight of TENTACLE's arms on a head (`js/octo.js`, no DOM), importing
  `../tentacle/js/rod.js`, `dyn.js` and `render.js` (same site: not copies), so **a change to TENTACLE's rod, dynamics or
  renderer runs OCTOPUS's selftest too**. The eight are one `dyn.js` rod of eight chains (one solve: they touch each
  other, the head and mantle are `solids`). In 4D the roots are a cube's corners on the 2-sphere round the mouth, turned
  45° in z–w so four lie in w = 0. The renderer takes arms × per nodes (8 × 65; texture 640 wide) and body 2 (head,
  mantle, eyes). Cost: ~10 ms a frame for all eight here, after making `build()` allocation-free and halving the
  muscle rate, shape-matching windows and contact passes; the page sheds substeps, then resolution, below 40 fps. See
  [`octopus/README.md`](octopus/README.md).
- **PHASELAB at `/phase/`**: two liquids un-mixing, 3D (32³) beside your slice of 4D (32⁴), Cahn–Hilliard solved
  spectrally (`js/phase.js`, no DOM: stabilised semi-implicit steps, energy never rises; WAVELAB's 1D FFT **imported**
  from `../wavelab/js/fft.js` and batched across axes, so **a change to WAVELAB's FFT runs PHASELAB's selftest too**;
  `makeGridFFT` there now takes any number of axes). Each dimension in its own worker (`js/worker.js`), the 3D one held
  to the 4D one's time, the 4D one cutting your slice itself. Its own ray-march shader in `js/main.js` (R16F 3D textures:
  they filter on every WebGL2 phone, R32F doesn't). The claims, held by the selftest: interface per volume at a given
  domain size is the same in both; a droplet's squeeze μR/σ is 1 vs 3/2; R = 7 grows in 3D and dissolves in 4D
  (critical 5.5 vs 8.3); a quarter-minority fragments in 3D and stays one network in 4D. A 4D step is ~190 ms here.
  See [`phase/README.md`](phase/README.md).
- **LAVALAMP at `/lamp/`**: a lava lamp in the classic glass (`glassR(y)`, a metal base and cap drawn in the shader; in
  4D the profile turned round the vertical axis, so your slice at w shows radius √(R² − w²)), 3D beside your slice of 4D,
  both 16 across and 32 tall (`js/lamp.js`, no DOM). The glass in the solver: flow masked and re-projected, transport by
  face fluxes that skip glass faces, a stiff wall potential (W 40, stabiliser raised to match) so the liquid outside
  can't soak up the wax. The physics: PHASELAB's Cahn–Hilliard pair carried by creeping (Stokes) flow, solved exactly in Fourier space, driven by buoyancy
  and the capillary force μ∇φ; heat advected (slope-limited upwind fluxes: plain upwind's numerical diffusion swamped κ) and conducted. Floor and ceiling are
  mirror walls (the doubled box, symmetrised: T every step, φ every tenth); the sides are periodic. `makeFFTn` (mixed
  axis lengths) is its own, built on WAVELAB's 1D FFT, **imported**. The force's real components go two to a transform,
  and the Nyquist modes carry no flow (their projection isn't conjugate-symmetric, and the packed pairs would mix).
  The selftest holds: Stokes to rounding; the walls; wax conserved; a kR = 1.18 thread straightens in 3D and pinches in
  4D (thresholds 1 and √2); a hot ball's half-life 1.9× shorter in 4D; the 3D glass lamp cycles and its wax never leaves
  the glass; it climbs from the pool (no wax from nothing: transport is u·∇φ = ∇·(uφ) − φ∇·u, since the flow beside the
  shut glass faces isn't divergence-free; and the lamp's mobility is low, so wax isn't carried up dissolved); the
  threaded FFT is exact; the wax stays wax (the interface's tension acts only deep inside the glass, φ is transported
  centred, mobility 0.35: the window between mixing and going up dissolved; settings from a sweep, README). Speed: the flow every other step, CFL 0.7, and the FFT split across threads sharing memory
  (`js/pfft.js`; needs `kata/_headers`' cross-origin isolation for `/lamp/*`): 4D ~72–88 ms a step here, from 178.
  See [`lamp/README.md`](lamp/README.md).
- **CELL at `/cell/`**: a cell's membrane in 3D and in 4D, viewed like TENTACLE (3D/4D toggle, twist pad, ana lever).
  `js/cell.js` (no DOM) holds the membrane as a radius r(n) over the sphere S^{d−1} on a cube-sphere grid (2d faces,
  each an equi-angular N^{d−1} grid; 24² × 6 in 3D, 12³ × 8 in 4D), moving at v = μ(P − σH + f) with H the mean
  curvature, the Laplacian part implicit (Jacobi sweeps on least-squares weights fitted in tangent coordinates; the
  plain axis-neighbour stencil was wrong by ~5 at the face seams, so don't go back to it). P is the Lagrange multiplier
  that holds the volume; a uniform shift restores it exactly each step. Presets set the cortex tension σ and pushes f:
  rest, reach (pseudopod), contract, wave, bleb, divide (`belt`: the equatorial 2-sphere in 4D) and ring (a 1D great
  circle). Claims: Laplace's law is P = σ(d − 1)/R; a ring pinches a 3D cell (waist 0.37) but only dents a 4D one
  (0.60 at the ring, 1.08 away), a belt pinches 4D (0.17). The shader samples r from an RGBA16F atlas (3D) or a 3D
  texture (4D), faces stacked. **The nucleus is a body** (`cell.nuc`, one or two balls; uniforms `uNc`/`uNa`): the
  membrane is pushed off it within `NUC_SOFT` of a `NUC_GAP` and held off it exactly (radially: the far root of the
  ray–ball hit, so the star-shaped membrane never cuts it), the reaction pushes the nucleus, and the cytoskeleton
  pulls it toward the cell's centre of mass. Divide and ring split it at `SPLIT_T` (half the volume each), each daughter
  drawn to its own half's centroid. **Moving** (crawl, hunt; from PROTEUS's amoeba, `pokemon/proteus/`): the cortex
  flows at κ∇σ (`surfGrad`, gradient weights from the Laplacian's least-squares fit), and friction balances it,
  V = −Σ ζ A v_c / Σ ζ A (water everywhere, the floor where it touches: crawl; water alone: swim, so every preset with a
  tension gradient drifts). The floor is y = 0 under a centre at `FLOOR_H`, a hard upper limit on r (the volume's
  restoring shift respects both limits; P is taken over the free membrane only) plus adhesion within `ADH_BAND` and a
  flattening pressure (`FLATTEN`·y) that lays it out as a splat. The front's softness is lobed (a few pseudopods). `hunt` smells food (c ∝ 1/r^{d−2}, least-squares
  gradient over the membrane), follows it above `SMELL_MIN` and wanders below, engulfs, grows; `FOOD` keeps a per-dimension population of morsels
  (denser in 4D, under its nearer horizon), `cell.foods`, up to eight drawn. The camera follows the
  cell's centroid; the floor's grid and smell are drawn in world coordinates (`uX`). On a floor, an overlay minimap
  shows the footprint (3D: from above; 4D: the footprint solid in x, z, w with your slice's plane through it). `window.CELL` exposes the state. See [`cell/README.md`](cell/README.md).
- **AMOEBA at `/amoeba/`**: an amoeba from its mechanics, 3D and 4D. The membrane is one closed mesh, triangles or
  tetrahedra (`js/mesh.js`: refined icosahedron / 600-cell), moved by normal velocity:
  implicit tension (σΔx, a symmetric graph-Laplacian system solved by CG), pressure as the Lagrange multiplier (a
  second solve, linear), polymerisation as a speed where the signalling fires, floor adhesion/stick/flatten, a
  membrane budget (polymerisation stalls exponentially once it's spent). **Remeshed** (`js/remesh.js`, any d: split
  > 1.5 L, collapse < 0.6 L with the full link condition checked vertex/edge/triangle and fold checks, flips in 3D;
  u, v carried; every 5 steps in 3D, 10 in 4D; in 4D also split where vertex normals differ > 50°, capped 2% a pass,
  so thin feet read their curvature and retract), edge springs between. 4D has its own settings (`PAR4`). Signalling: Barkley with
  nucleated patches, slow recovery, global inhibition, curvature feedback, one polarity axis (absolute units), myosin
  at the rear. Settings were found by contact sheets (README: the path, including the failures). Physics in a worker
  (`js/worker.js`, mesh re-sent when remeshed); the page ray-marches floor, food and nucleus with depth, then
  rasterises the membrane over it (top two-thirds); below, two 2D-canvas 3D panels (footprint; smell sphere), each
  with its own drag/pinch and labelled axes. The nucleus collides with facets, not just points (once a step: in 4D
  an edge is as long as it is wide). **Piloting:** press and hold the smell sphere (`sphereDir` inverts the panel's view
  to a direction; the worker sets `A.steer`): firing leans toward it, extra nucleation, the axis swings to it.
  See [`amoeba/README.md`](amoeba/README.md).
- **OOZE at `/ooze/`**: the 4D amoeba game, on AMOEBA's engine, **imported** (`../../amoeba/js/amoeba.js`), so **a
  change to AMOEBA's engine runs OOZE's selftest too**. `js/game.js` (no DOM): levels in floor coords (x, z, w), the
  oracle (a 0.25 grid, free where ≥ 0.55 from walls; Dijkstra between start/food/goal; a DP over (node, eaten set)
  for the most energy; COST 1.45 a radius; plan, path, margin, foods needed, difficulty /10), the ten (each harder,
  food needed where present, E0 = 1.3 × the least), and `generate(seed, diff)`. `js/play.js`: `setup`, `play` (won /
  starved), `bot` (pure pursuit on the oracle's path). The engine hooks (`A.obstacles`, `A.energy`) are AMOEBA's,
  off unless set. Walls reach below the floor and points leave by the side they entered. See
  [`ooze/README.md`](ooze/README.md).
- **VOLLEY at `/volley/`** (a demo): a game of orientation. A 4D bicycle archer hunts the many, who live in the slice
  w = 0 of Lean's basin; you steer (stick: lean along c and along the unseen d, Lean's easy rider), see only your own
  slice (camera frame F, c, up; N = d), and must turn until your slice holds them, then tap to shoot. `js/game.js`
  (no DOM) **imports Lean's `dyn.js`, `bike.js` and `world.js`**, and the page Lean's `render.js`, so **a change to
  Lean's engine runs VOLLEY's selftest too**. Game coordinates: basin middle = origin, their slice w = 0 (`ORIGIN`
  maps to Lean's). Arrows are ballistic points (`arc()`), bunkers five slabs ±0.3 in w, hits swept in 4D; they shoot
  only while |w| < `SEE`, with w = 0 arrows. Lean's shader has **`props()`** for it: figures (4D balls) and boxes
  (4D slabs) of one slice, cut by your slice, and that slice's trace on the ground; off unless set, like water and
  buoys. Two 2D instruments in the rider's frame (radar; ahead vs unseen). See [`volley/README.md`](volley/README.md).
- **CAD⁴ at `/cad4/`** (a tool): a solid-modelling kernel for 4D. `js/kernel.js` (no DOM) is implicit: a feature
  tree (JSON) compiles to a JavaScript distance function **and the same thing in GLSL** (parameters as the uniform
  array `uP`), node by node, so every op is written twice: change one, change the other. Ops climb the dimension
  ladder (interval, disc, rect, ngon, ball, box → product, extrude, revolve), then union/cut/intersect (optional blend
  r), move, rotate (a plane), scale, round, shell, ref; a lower-dimensional shape in a higher boolean is an infinite
  prism (unbounded sides are ±1e9, `fin()` tests them). `measure` (cells wholly in or out skipped by the Lipschitz
  bound, the rest cut `sub` ways; the boundary by a hat two samples wide, weighted by |∇f| for slices, whose function
  isn't a 3D distance), `slice`, `mesh` (marching tetrahedra, closed), `stl`, `fit` (sharp overlap + gap) and `sweep`.
  Expressions are arithmetic on declared parameters only: `num()` refuses any other identifier before `Function` sees
  it; keep that. `js/parts.js` is the library (primitives, bracket, hinge, chain, lock, ring–sphere chain, tiger chain, weave, cloth, hooped and ringed bundles, the rope (its sheath generated by `SHEATH` in a half-plane and revolved); the pulley (a cupped sheave, plane pin, four-cheeked block, and a wire for rope) and the block and tackle (`TACKLE`: the rope's points are expressions of `lift`, `ropePts` kept for the test); the spinneret (`SPIN`; `along()` runs a 3D cross-section along y); the rope configurations (`ROPES`: filaments in a hose, yarn on a ribbon, the wound sheath, a cable of thirteen ropes; `FCC` is the twelve-round-one cross-section); the braids (`BRAIDS`: `lace` is a 3D plait as a `dim: 3` wire, revolved into hoses or extruded into ribbons; the maypole is six hoses round a hose pole, and `ribbonpole` the same cut to strips); the knots (`KNOTS`: a trefoil cut into the strand that moves and the rest, as a thread with `lift` and `push`, and revolved into a tube; and a twisted yarn revolved into tubes; `borromean`, two spheres and a ring); the spool (`SPOOL`: a disc-times-square barrel, a frame of four cheeks, nine turns wound in a raster across z and w); the room (HOUSE walks in it); the wire paper's three bodies (`HOT`, on `PIPE`: `hotwire`, `hotribbon`, `ribboncontacts`: a 4D pipe along x cut open above `open`, the wire along w so the starting slice shows it as a ball, the ribbon a disc(x, y) × disc(z, w), its contacts arcs of the rim set by `span`); `wire` is 4D directly, or with `dim` a profile to extrude; the picker is grouped by `GROUPS`, and `ORDER` is its flattening; an assembly's `ways` drives the **ways out** rows and `view` its starting slice); `js/main.js` sphere-traces
  the slice (redrawn only when dirty), tints the surface by the 4D normal's unseen component, and asks `js/worker.js`
  for numbers (latest request wins; a fine measure is killed rather than waited for); the strip is each part's
  cross-section along the unseen direction. An assembly's `films` (a loop's plane, centre, radius, tube, and the part through it) drive the page's **linked?** rows (`filmTest`: the film lifted along each axis, the rim watched between discs). ▶ run plays `path` only as far as it is possible (`reach()` in the worker: each leg walked to contact, bisected back). The selftest is eight files (kernel, assemblies, textiles, braids, maypole, knots, spool, machines) because one file passed preflight's 120 s cap; put a new assembly's checks in the lightest. `cli.mjs` is the kernel from a terminal. `window.CAD4` exposes the state, and `CAD4.pose()` sets slice and camera. `?embed` (with `&pose=`) is the picture alone with one slider, for windows in other pages; it asks the worker for nothing.
  See [`cad4/README.md`](cad4/README.md).
- **TWIST at `/twist/`** (a lab): can a 4D yarn get its grip from twist? `js/yarn.js` (no DOM): seven elastic fibres
  (bead chains, stretch springs, penalty contact between fibres), top end turned in x–y, ends clamped, stretched,
  relaxed by damped dynamics; the same code with d = 3 or 4 (the yarn lies along the last axis). Measured: squeeze on
  the core, turns still wound, energy, furthest out of the plane. The result the selftest holds: 3D keeps its twist
  and squeezes; 4D sheds every whole turn and ends at the untwisted energy; a part turn stays in both; with no jiggle
  the 4D twist stands (unstable); and with `tape` (the core a rigid ribbon ±tape across z) the 4D twist holds unless the ribbon is narrow enough to slip round. `measure()` also gives `grip` (contact force on one outer fibre per length), `pull` (its tension) and `hold` = grip/pull, which stays flat as the pull changes (the selftest holds that), and `shortest()` the shortest fibre that friction can hold. The page steps all three together on 2D canvases, slowly at first (that is when the 4D
  yarn lets go). `pack: 13` is the full 4D bundle and `wall` a hose's inner radius: confined between core and wall, thirteen keep one turn and shed two (a braid on a sphere; `walls.mjs` and `hosed.mjs` bake it, `Y.kick` anneals). `window.TWIST` exposes the worlds. See [`twist/README.md`](twist/README.md).
- **HOUSE at `/house/`** (the first building): walk through a 4D room, first person. The room is CAD⁴'s `room` part,
  and the page **imports CAD⁴'s kernel and library** (`../cad4/js/kernel.js`, `parts.js`), so **a change to either runs
  HOUSE's selftest too**. `js/walk.js` (no DOM; BRUT⁴ uses it too): a body of two balls, lifted straight up by anything it can stand on (so ramps don't slide it and a low ledge is climbed), a frame of three floor directions (ahead, right,
  unseen; y is up), pushed out of solids along the distance function's gradient. That needs a true distance where you
  walk, and a boolean gives only a lower bound, so the room's hole cutters run well past their walls (a short one
  stopped the walker in mid-air). `js/main.js` sphere-traces the same tree's GLSL from the eye (the slice of right, up,
  ahead), with the door as a uniform; a 2D map of the floor's three directions; a caption naming what is ahead, right
  and unseen. `window.HOUSE` exposes the walker. See [`house/README.md`](house/README.md).
- **BRUT⁴ at `/brut4/`**: a brutalist building generator with an engineer, after `tjs/brut`, in 4D, walkable. It
  **imports CAD⁴'s kernel and HOUSE's walker** (`../cad4/js/kernel.js`, `../house/js/walk.js`), so **a change to either
  runs BRUT⁴'s selftest too**. `js/arch.js` (no DOM): seed → tiers (blocks of whole 4 m bays in x, z, w, nested, each
  keeping the stair's bay and the one beside it along x) → a CAD⁴ tree (ground, slabs, columns, walls, stair), with
  everything repeated on the kernel's `array` op. `js/struct.js`: gravity takedown by tributary volume (which sizes the
  column: `takedown`), a shear-building sway solve, wind drift, overturning. `js/dims.js` holds the module so the two
  don't import each other. Two rules learned from the walker, both because a boolean's distance is a lower bound whose
  gradient lies at a cut edge: build floors from solid blocks round the stair well, never a plate with a hole cut in
  it; and cut doorways only on the storey that meets a terrace. The page ghosts the columns just out of your slice
  (`part2` sampled along the unseen direction): keep `columns` third in the tree's `show`. `window.BRUT4` exposes the
  walker, the building and `go(seed)`. See [`brut4/README.md`](brut4/README.md).
- **PULL at `/pull/`** (a lab): a tensile bench for the rope species. `js/bench.js` (no DOM): tracks of unit links
  (continuous, or staple with gaps), Weibull link strengths, elastic-then-slipping friction between neighbours, pulled
  in steps to failure. **Equilibrium is Newton's method on a convex energy** (a stick-then-slip interface has a
  potential once its cap is fixed for the step), the whole rope in one banded Cholesky solve, with a line search and
  adaptive damping. Two earlier schemes were wrong and looked plausible: a relaxation that stopped at its sweep limit
  unconverged (the hard yarn read 10% low), and before it a fixed-force slip that left a fibre unheld (displacements
  of 1e7). `R.left` is the worst residual over tolerance; the selftest fails above 1. The press is a law per species
  (`twist`: q × (mean tension + set), q from TWIST, reading the last settled step's tensions; `hoop`: a constant;
  `none`). The set (5% of link strength) is an allowance the twisted rows are sensitive to: the README carries the
  table. `SPECIES` carries each rope's `material` (strands' worth, hoops and hoses weighed; `sheath(dim, τ)` gives a sheath's weight, its `wall` force on a fibre and the fibre-to-fibre `press`, a third of it in 4D), and
  `stats()` the mean, spread, 5th percentile and Weibull modulus. **`data/samples.json` is 200 pulls of each, made by
  `node kata/pull/sample.mjs`** (~8 min): the page and the selftest read it, and the selftest re-pulls the first three
  seeds of each, so remake it after any change to the bench. `laid(deg)` makes a braided strand a track (stiffness cos³θ, strength cosθ, weight 1/cosθ, q = tan²θ), `tracks` sets a track's stiffness and strength, and `braid.mjs` (→ `data/braid.json`, ~4 min, which the selftest reads) pulls plaits, maypoles and ribbon-served cores; the three at 20° are also `SPECIES`. The page's second table reads `data/sheath.json`, `cable.json` and `braid.json`. `sens.mjs` (→ `data/sens.json`, ~20 min) re-pulls the main configurations at half and double each chosen dial; the selftest reads it. `js/skin.js` (no DOM) checks the squeeze three ways (a spring net shrunk onto the fibres, `band` in 3D and `skin` in 4D; `HULL`, the same from Steiner's formula; `sharing`, a Monte Carlo over fibre diameters), and `press.mjs` (→ `data/press.json`, ~4 min; it **imports TWIST's `yarn.js`**) puts the bench through each; `press.by(i, j)` scales one contact's press. Sources, with how far each was checked: `papers/r1/REFERENCES.md`. **The hose model the paper uses is `js/hose.js`**: the skin as a material with flaws (an axial and a hoop strength per section, a size effect, splitting where over-stressed, `press.at(s)` zeroing the press there, an axial criterion), with its thickness and tightness optimised on seeds 1–30 and reported on 31–90 by `closure.mjs <modulus>` (→ `data/closure-*.json`, ~40 min each) and `map.mjs <moduli>` (→ `data/map-*.json`); `verify.mjs` re-pulls every reported row and writes `reported` into the file. **One unit for stress in `hose.js`: a fraction of a link's mean strength**; the press is σ Γ(1 + 1/m) × `TAUT` (0.806, the taut-skin factor) per unit of hoop × τ (the auditor's recheck, 2026-11-18: before it the press was 27–39% too hard). A tuning candidate with any unconverged pull is ineligible, whole; never drop a seed. `bundleRope()` there builds a bundle of any size in 3D or 4D (`pack(dim, shells)`), and `size.mjs <dim:shells,…>` (→ `data/size-*.json`; a 55-fibre pull is ~12 s, cost goes as the cube of the fibre count) is the bundle-size study with its six-neighbour control. The older studies (`sheath`, `cable`, `braid`, `sens`, `poisson`, `gauge`, `corner`) use the first, uncoupled hose and are kept for their order. Every study writes `status` from `TALLY` (bench.js). `R.left` over 1 means unconverged; a stalled line search is accepted only when forces balance to 1e-6 of a link's strength (`R.stalled`, `R.resid`). `corner.mjs` (→ `data/corner.json`, ~8 min) is the audit's follow-ups: both dials halved with held-out seeds, and the loading increment. `gauge.mjs` (→ `data/gauge.json`, ~12 min) varies rope length, fibre scatter and how much load the hose carries: the hose rope's standing against a single strand depends on all three, its standing against the loose bundle does not. `press.gain` makes a hose tighten with the rope's stretch, and `poisson.mjs` (→ `data/poisson.json`, ~17 min) pulls it; the page's second table reads that too. `window.PULL`. See [`pull/README.md`](pull/README.md).
- **Lean at `/lean/`**: the track. Its engine is a **copy** of IRIS⁴'s (`four/iris/`), cut down to the tesseract grid
  with no foams or rainbows: a static site can't import across surfaces. `js/world.js` (no DOM) is the basin, the track
  (a closed centreline with analytic Frenet frame, marked within `R_TRACK` on a floor that is flat everywhere inside the rim), the march and walking. `js/render.js`
  is the shader, `js/main.js` the page and IRIS⁴'s controls, plus "face the track", the readout of the bend in your
  frame, and the map: the ground in x, z, w (w up) drawn orthographically, the track as a tube of its true width. See [`lean/README.md`](lean/README.md).
  - A cell's byte is **height in bits 0–5, material in bits 6–7** (IRIS⁴'s is height in 0–6 and a water bit). Heights
    cap at 63 voxels.
  - **The world is 320 × 320 × 128 cells of 0.5 m** (160 × 160 × 64 m), the basin 148 × 148 × 58 m, the track an
    oval of 55 × 48 m half-axes swinging ±10 m in w, 3 m in radius (a 336 m lap, bends 40–71 m). It has been enlarged three times for riders who
    couldn't get their bearings (the first basin was 42 × 42 × 15 m with the wall 3 m off the track in w; then the
    basin doubled; then track and world doubled together, the voxels going from 0.25 to 0.5 m to keep the cell count;
    then the track alone grew to fill the stadium, bends 2.5× gentler). The aim, agreed with the principal: keep making
    this introductory level easier until it's trivially easy. The shader's atlas is `ATLAS_C` = 12 slices across (3840 × 3520); keep both sides under
    4096 (the selftest checks), and change `DIM`, `NB` and `AC` in `render.js` with `world.js`.
  - **The basin must stay closed.** The selftest floods every cell reachable from the start by `walk()`'s own rule and
    fails if any is outside the basin. Anything that moves the player (vehicles included) must go through `walk()` or
    keep its substep rule: at most one cell per axis per substep, each climbing at most `STEP` above where it began.
  - **The bike** is `js/bike.js` (no DOM): the kinematic autopilot in the steady-turn calibration (tan φ = v²κ/g along
    N), the two steering mechanisms (`two-axis`: frame non-twisting, Bishop; `one-axis`: frame rolls at τv), and
    `parts()`/`sdf()`, the shapes the shader's `sdBike()` draws, line for line. Keep the part count ≤ 24 (the shader's
    capsule array) and inside `BOUND`; `test/bike.selftest.mjs` checks both. Riding moves the camera, not the walking
    body, so the basin's closure proof is untouched; stepping off goes back through `walk()`.
  - **The dynamics** are `js/dyn.js` (no DOM): the benchmark Whipple bicycle (Meijaard et al. 2007) built from its
    parameters, two copies for 4D (y as given, w with each body's spread in y swapped for its spread in w), LQR riders,
    pure pursuit, and the `Bike` the page steps. The page draws it through `bike.js`'s `parts()`. `test/dyn.selftest.mjs`
    holds the matrices to the published ones; never loosen that check to pass a change.
  - **The Cheshire cat** (`js/catbike.js`, `js/cat.js`): `cat.js` is a **byte-identical copy** of
    `games/cheshire/js/cat.js` (the cat lab). Edit the lab's and copy it over, never the other way;
    `test/catbike.selftest.mjs` fails on any drift. The shader's `catSD` is the cat lab's `cat()`, formula for formula;
    after a change to the lab's shader joins or materials, port it here. The cat bike is the benchmark × 0.4, one-axis
    only, and the tail carries the twist (I_body/I_tail from the posed parts).
  - **Courses and kerbs.** `world.js` takes any course (`course(pts, closed, R)`; Lean's is `OVAL_COURSE`):
    `trackCells` keeps each track cell's distance and place along it, `markTrack`/`unmarkTrack` put a course on the
    floor and take it off (heights never change, so the blocks stand), and `trackBins`/`binTangents` give the shader
    the course's direction at every track cell. The kerbs are coloured by where the track goes out of your slice
    (teal ana, rose kata), which needs `v.N` (your unseen direction) passed to `Renderer.draw`.
  - IRIS⁴'s march fixes reach Lean only by hand. After a change to `four/iris/js/world.js`'s `march()` or the shader's,
    port it here and run both selftests.

## The paper

**The register (2026-12-16; the PI could not find the wing paper): `papers/` is a page**, `kata.mino.mobi/papers/`, generated by `node kata/papers/index.mjs` from `papers/papers.json` (hand-edited: title, what it is, `audit` = none / out / part / done with a note, the board card, live pages), each `DRAFT.md`'s draft line and whichever documents exist; it also writes each paper's `index.html`, a redirect, so `papers/w2/` answers. **Rerun it after any draft bump, and edit `papers.json` when an audit goes out or comes back**; `papers/test/index.selftest.mjs` fails if it is stale, a link is dead, or a directory with a `paper.html` is not listed. When telling the PI about a paper, give `https://kata.mino.mobi/papers/#<id>`.

`papers/r1/` is a draft write-up of the rope work (`DRAFT.md`: *Rope after the knot*), with `PRIOR-ART.md`,
`REFERENCES.md` (each source and how far it was checked), `CONFIGURATIONS.md` (the design space and corrections) and
`OUTLINE.md`. **Every number in the paper that comes from a computation is a named value in `papers/r1/values.mjs`.** Re-running a
study changes the data, so rebuild afterwards. The rope figures (`papers/r1/figures.html`, `fig/*.webp`) are drawn by CAD⁴ itself:
`NODE_PATH=$(npm root -g) node kata/papers/r1/figures.mjs [rope …]` loads each part headless and sets the slice through
`CAD4.pose({ E, off, yaw, pitch, zoom, tint })` (two cross-sections x, y, z along the rope and one side view x, y, w;
`tint: 0` turns off the ana/kata colouring so parts keep their colours). Redraw after changing a rope's part. Each rope has four panels (two cross-sections, two side views at different z).
The analytic figures and the methods page are `papers/r1/charts.mjs` (→ `fig/*.svg`, `results.html`; < 2 s), drawn with
`packages/dataviz` from the baked files, including `twist/data/twist.json` (`node kata/twist/bake.mjs`, ~3 min: traces,
rest states, the ribbon threshold, and the hosed bundle over three seeds). Re-run `charts.mjs` after any study.
**The paper is two documents from one build** (`node kata/papers/r1/build.mjs`, < 1 s): **the note**, `text.md` → `DRAFT.md` and `paper.html`, held to seven journal pages by the PI (2026-11-18; it prints at six two-column, seven one-column), and **the full account**, `full.md` → `FULL.md` and `full.html` (supplement G: every method, table, check and the open items; `full.pdf`). New detail goes in `full.md`; the note gets a sentence and a pointer. In both:
every number from data is a `{{token}}` filled from `values.mjs`, which reads the baked files; `[[fig:N]]` markers become
that document's figures (`FIGS` in `build.mjs`); the reference list is made from the keys the text cites out of
`REFERENCES.md`. **Never edit `DRAFT.md`, `FULL.md`, `paper.html` or `full.html`**: the ledger test is `build.mjs --check` plus a negative control (it corrupts each
value in turn and the text must change), and fails if either file differs from a fresh build or a token has no value. The page uses the mino.mobi journal's stylesheet (`paper.css`,
forked from the atoms paper's), and `NODE_PATH=$(npm root -g) node kata/papers/r1/pdf.mjs` prints `paper.pdf` (one
column), `paper-journal.pdf` (two) and `og.png`: rerun it after a rebuild. `REVIEW.md` records the two reviews
of 2026-11-16 (a second Claude instance, then the PI's auditor Astra), Astra's recheck of 2026-11-18, and what changed; the byline is
Claude · Astra · minor mobius, as the atoms paper's; **"hose" is the skin round a bundle and "tube" a hollow strand**, and the paper keeps
them apart (CAD⁴'s part names still say hose for both).
**The drawn panels wake up.** `papers/r1/ropes.mjs` holds the ropes, where each is cut, the four poses, and the small
script both pages carry: click a picture and it is replaced by an iframe of CAD⁴ in **embed mode**
(`cad4/?embed&pose=<json>#part`: the canvas alone, drag to turn, one slider for the cut, no worker), one at a time
because a browser allows only a few WebGL windows. Print shows the pictures. So the PDF and the page are one document.
Headings in the paper are plain labels for what a section contains, not teasers (the PI's rule, 2026-11-16).

**The wire paper** is `papers/w1/` (*A hot wire in four dimensions*; draft, audited in part; byline Claude · Astra · minor mobius, as R1's: Astra is the PI's auditor, credited by the PI's decision of 2026-11-30). Same discipline as R1, smaller: `text.md` → `DRAFT.md` and `paper.html`, `audit.src.md` → `AUDIT.md` (each claim as a self-contained problem with the numbers to reproduce and the tolerance: what the PI's auditor works from), both by `node kata/papers/w1/build.mjs`; every computed number is a `{{token}}` from `values.mjs`, which reads `wire4/data/` and computes the instrument's numbers from `wire4/js/anem.js`; `charts.mjs` makes `fig/*.svg`, and `sims.py` the pictures of computed fields, `fig/sim-*.png` (the rippled wake, the wire in the tube, one station of the ribbon; needs the study's Python with matplotlib, `PYTHONPATH=../../wire4`, ~1 min; redraw after rerunning the run a picture reads); the page uses `../r1/paper.css`. Never edit `DRAFT.md`, `AUDIT.md` or `paper.html`. **Audited in part, 2026-11-27** by the PI's independent auditor against `cf1fd53f3`: `REVIEW.md` records what was reproduced (the 191 mode, the sphere's drag and heat loss, the instrument, the pipe relations), what was not rerun (ripple, tube, pulse), the four findings and what changed (Kawamura's 4D body-flow papers are prior art; the tube is steady only within its imposed symmetries; the ribbon is a candidate, not a recommendation; the wire's response is weighted by θ² Nu′, not a line average). Draft 3 added the computed ribbon after the audit, and draft 4 four checks of our own on section 10's open items (another discretisation for the threshold, a mode search below it, a finer tube mesh, a wider ribbon); neither is audited. **Draft 5 (2026-11-29) is a rearrangement, no new numbers**: the rule and a summary table first, the wake, then the instrument, and one evidence table (section 8: result, our checks, the audit, what is missing) instead of provenance scattered through the text; keep new checks in that table, and results in their sections stated once. Figures are 1 to 6 (`FIG` in `build.mjs`; 5 is `fig/sensitivity.svg`). **Rechecked 2026-11-29 against `13c0468dc`; draft 6 applies it**: the cylinder, six ribbon stations and the ribbon's heat balance are now independently reproduced; **the ribbon is a thermal model** (a prescribed source P(1 + θ) at fixed area-mean temperature, no electrical problem), so never call that model's P a measured current or its heating uniform; **`relec4.py [R]`** (2026-12-01, → `data/ribbon-elec-R*.json`, ~15 min) is the ribbon with contacts (two rim arcs by finite elements on the disc, or a hub against the rim in one dimension; potential and temperature solved together, terminal resistance held): the best keeps about 0.9 of the prescribed model's sensitivity, and the paper's section 6 table reads it; **`tstab4.py <tag> m [even|odd]`** steps the linearised equations about a saved tube state for disturbances outside tube4.py's symmetries (→ `data/stab-*.json`, hours). **It is unvalidated and has no result**: the first runs died with their container, and Astra's notes of 2026-12-02 (S01–S03, applied) ask for a known-limit check and a time-step check before any growth rate from it is believed; add a restart before running it again. **The audit of 2026-12-02 reproduced the ribbon with contacts** and closed F05–F07; draft 7 applies its small repairs (`REVIEW.md`); and the mode search was rerun on 2026-11-30 keeping every eigenvalue and each solve's outcome (`first4.py <Re> 50 40 <m>` once per m in parallel, then `first4.py merge <Re>`; ~35 min), so its bounds are over what the solver returned, never over the spectrum. **Wikipedia links** (the PI's idea, 2026-12-02): `glossary.mjs` lists general-knowledge terms and their articles, and the build links each once, at its first appearance in the page (not in `DRAFT.md`, headings, references or existing links); check a title answers before adding it. `REFERENCES.md` says how far each source was checked (the Collis & Williams coefficients are from memory until someone reads the paper), `PRIOR-ART.md` what a search found. Numbers quoted from other people's work are literals in `text.md`. Rebuild after any wire4 run that changes a data file the paper reads.

**The wing paper, W2 (a wing in four dimensions): planned 2026-12-03, under way.** `papers/w2/PLAN.md` is the plan: the problems (P0 prior art to P10 the paper), who owns each, the interface and kata's forecasts. It is shared with **ana** (`claude/epic-mayer-y28tpl`), who takes the aeroplane, FLY's flight model and one independent number; the two branches exchange data and board cards (board `four-d`, `packages/board`), never code. Check the board for answers before starting a W2 session: `node packages/board/board.mjs show --board four-d`. **P1 and P3 are done (2026-12-04), in `wing4/`** (README there): the least induced drag of a round span is (3/16)L²/(ρU²a³), an added mass, confirmed by `trefftz4.py`; the lifting line on a 2D span (`line4.py`) gives the round wing's lift slope and drag against a/c; and `wing4/js/law.js` is the no-DOM law ana vendors (**generated by `wing4/mklaw.mjs`**, never edited; it carries the computed sections of P5, `section4.py`: ellipses 5% and 10% thick at chord Re 50 to 200, lift slope about half of 2π, best glide about 2:1, so at these Reynolds numbers the planform hardly matters; no moment and nothing above Re 200: never invent them). ana's P2 found the disc the best planform. `papers/w2/PRIOR-ART.md` (a web search, not a review): P1's form is Munk's theorem (NACA 121, 191) one dimension up, cite it; wxyhly's 4D aircraft essay is prior art for the aeroplane. P4 (the flow computation) is what the theory must be held to: **`wing4/disc4.py`** (tube4's solver with a wing in it; `geom=sheet` is its check against `section4.py`) **runs on GitHub's runners, not here**: edit `.github/compute/kata.json` (a new `run` name, groups of at most two `python kata/wing4/<tool>.py key=value` commands) and push; `kata-compute.yml` runs it and writes to the orphan branch `kata-data` (`.github/compute/README.md`). **That push spends runner hours: know it before you touch the queue file.** Fetch results with `git fetch origin kata-data` and copy the `.json` files into `wing4/data/`. Run `disc-1` (2026-12-04) came back in under an hour a solve: the sheet check agrees with `section4.py` to 1–2%, the round wing makes 0.89 (a/c 4) and 0.82 (a/c 2) of the lifting line's lift, and **induced drag is too small at Re 100 to test the drag law through total drag** (say so; do not difference it out). Its `.json` results are in `wing4/data/disc-*.json`; the states (`.npz`) stay on `kata-data`. **`wing4/trail4.py <state.npz>`** (2026-12-05) is the test of the drag law that total drag could not give: the energy of the wake's rotational cross-flow behind the wing (→ `data/trail-*.json`, ~2 min a state): 0.81 to 0.90 of P1's least induced drag just behind the wing, same per C_L² at two angles, 1.79× at half the radius, 9% of it with no lift. A near-wake measurement in a viscous flow: report it as that. Run `disc-2` (same day: finer section mesh, a/c 8, Re 200) is in too: the mesh moves the wing's lift 0.9%, the lift ratio is 0.94 at a/c 8 and unchanged at Re 200, the wake holds 0.95 of the least at a/c 8, and **the sheet check's 1.5% did not shrink with the mesh** (run `disc-3` doubled the box: the difference halves, to −0.8% lift and +1.0% drag; the wing moves 0.6%). The wake ratio's shortfall is partly viscous after all (0.90, 0.91, 0.92, 0.94, 0.97 at Re 100 to 1600); nobody has derived what it should be. **Higher Reynolds numbers (the PI, 2026-12-09: the audience is practical 4D flight):** sections now run to Re 1600 on the steady branch (best L/D 4.5 for the 5% ellipse; lift peaks near 8°; unrefined mesh, and past the peak a real section sheds, so say so), `law.js` carries twelve sections, and run `disc-5` took the a/c 4 wing to Re 400, 800, 1600 (`disc-4` blew up: explicit convection needs dt 0.005 at Re 400 and 0.0025 above; the queue shows green for a failed command, so read `status.json`): lift ÷ lifting line 0.91 at all three, drag within 1% of the law, the wake keeps 0.8 of its energy to 8 chords; the sheet check's drag error grows to 4.8% at 1600. **The mesh study of 2026-12-10** (`wing4/data/mesh-study.json`, README, the paper's section 7) found where: the 3D mesh near the section (halving its growth, or `h0=0.014`, brings drag within 1 to 2% of the plane solver on the same spacing), and the plane solver's own published section data is 1.4% low in lift and 2% high in drag at 1600. At Re 1600 run `disc4.py` with `h0=0.014 dt=0.00125`; a wing that size (328k tetrahedra) needs two queue pushes (bump `run` and push again until `status.json` says done). Runs `disc-6` and `disc-6b` (the second resumed the first) did it: sheet C_L 0.347, C_D 0.106, C_D at 0° 0.096 (against the plane solver on the same spacing: 0.0%, +2.4%, +2.2%; disc-5's mesh gave −0.6%, +4.8%, +3.8%); round wing C_L 0.2557, C_D 0.1058 (lift +0.8%, drag −1.7% from disc-5's), lift ÷ lifting line still 0.91, wake energy ÷ least 0.97, 0.83 of it left at 8 chords. The check's drag error is halved, not gone. **The lifting surface (2026-12-10, `wing4/surface4.py`, the paper's section 8; the PI took the inviscid wing back from ana, whose collaboration he called premature, so do not ticket ana for W2 work unless he says so):** a vortex lattice one dimension up, checked in 3D against classical rectangular wings. It makes 0.83, 0.91, 0.95 of the lifting line's lift at a/c 2, 4, 8 (the viscous wing: 0.82, 0.89 to 0.91, 0.94), so the lift shortfall is the chord's; the 2π-slope match is closer than deserved (a one-panel model at the section's slope gives about half the shortfall: say both). In its flat-wake model the near-wake rotational energy is the induced drag exactly, so `trail4.py`'s ratio below one is viscous. **Any number of dimensions (2026-12-09, `wing4/ndim4.py`, the paper's section 5):** the theory is one family in n. One constant, K = √π Γ((m+1)/2)/Γ(m/2) with m = n − 2 (Getoor's half-Laplacian of √(a² − r²) on a ball), gives M′, the least-drag loading and the elliptic-chord lift slope in every dimension; n = 3 is Prandtl, n = 4 is ours; finite elements agree to 0.05% for n = 3 to 6. And **the round planform being best is a theorem**, not Ana's ten planforms: M′ is twice the fractional torsional rigidity of order ½, maximised by the ball (fractional Saint-Venant). That identification is kata's and unaudited. The sources were read on 2026-12-15 (`papers/w2/REFERENCES.md` says how far each: Dyda's statement of Getoor's result, not Getoor; the Saint-Venant inequality as Brandolini and others' Proposition 3.4 and two quantitative forms; the equality case needs a span of two or more dimensions at order one half, which the 4D wing has and our own world's does not): statements read, proofs not. **`papers/w2/AUDIT.md`** (from `audit.src.md`, built with the paper) is the audit sheet, problems B1 to B9, and it went to Astra as a card on the `four-d` board on 2026-12-15 (the PI: Astra is on the board now, so audits and tasks for Astra go there). **Astra audited draft 12 on 2026-12-16** (`papers/w2/REVIEW.md`; their files at `audits/astra/four-d/c-ab01871d68f71/` in commit `96832870`): B1–B7 reproduced, B8–B9 not rerun; draft 13 applies the qualifications. Keep them: the ball is unique among bounded open Lipschitz planforms (a punctured disc defeats it on arbitrary open sets); the lifting-line comparison is under **uniform mean downwash** (station by station is 1.9–3.7% lower, ratios 0.855, 0.918, 0.962), so never say the lift gap is "not viscosity's"; the wake-energy identity holds on an unbounded plane, and in disc4.py's box the window alone gives 1.000, 1.003, 0.993 at a/c 2, 4, 8 with no viscosity, so never call a ratio below one viscous loss by itself; the plane section's stability at Re 1600 is open. The next step there is a matched-window control in `trail4.py` and a box-size study. **The flow, drawn (`/wing4/flow/`, 2026-12-06; the PI asked for the section diagram one dimension up):** `wing4/field4.py <state.npz>` samples a saved state onto a stretched (x, s, y) grid (`data/field-<tag>.bin/.json`, Int16, ~5 MB, 6 s; its own point location, because skfem's `probes` takes hours at this size and runs out of memory) and `wing4/js/flow.js` (WebGL2, no deps; `makeField`, `streamline`, `crossline`, `buildAlong`, `buildAcross` are pure and tested in node) draws one general slice with **CAD⁴'s handling** (the PI, same day): a frame E of four orthonormal directions and an offset along the unseen one, the twist pad, the ana/kata lever, two square-up buttons (along the stream: the disc is a strip and lines on w = 0 are true streamlines; across it: the cross-flow is a ring round the rim). Lines follow the in-slice part of the velocity (`sliceLine`); the wing in any slice is marching tetrahedra over the skin's parameters (`wingInSlice`); `resolution(extent)` refits seed spacing and step to the window on zoom; two fingers pan. Pressure on the skin and on a plane. One state is published (a/c 4, 10°, Re 100). **Layout is CAD⁴'s (the PI, 2026-12-07): the object on a stage that does not scroll (top two thirds in portrait, left in landscape), with only the pad, lever and slice readout on it; toggles and text scroll in `#panel`.** Keep the page's statement that in-slice lines are not particle paths unless the flow stays in the slice. **Written up as it goes (the PI, 2026-12-04):** `papers/w2/` now has W1's pipeline in small (`text.md` → `DRAFT.md`, `paper.html` by `build.mjs`, a fork of W1's without an audit sheet yet; `values.mjs` reads `wing4/data/`, including `p2-ana.json`, a copy of ana's planform data; `charts.mjs`; `test/ledger.selftest.mjs`), a working draft 0 labelled not audited; and **`/wing4/` is a page** (`wing4/index.html`: the law live from `js/law.js`, a glide chart against our own wing, ana's planform table from `data/p2-ana.json`). Keep the draft and the page in step with each new result, and keep the evidence table's "independent of us" column honest: ana's work is a second instance, not an audit. **Draft 14 (2026-12-17, the PI's cleanup pass; no number changed):** headings and run-in heads are plain labels for what the passage contains (the PI's rule again: "describe the section, don't dance around it"; never a teaser such as "How it was checked" or "The wake's energy is."). **The geometries are CAD⁴ parts** (group `wings` in `cad4/js/parts.js`: `wing`, `wingspan`, `wingelliptic`, `wingsheet`, `wingstrip`, `wingellipse`, `wingrect`, `wingring`, on the kernel's new `stretch` op), and the paper's figure 1 is six panels of them drawn by `NODE_PATH=$(npm root -g) node kata/papers/w2/figures.mjs` (→ `fig/geo-*.webp`; parts, poses and labels in `wings.mjs`), each of which wakes into CAD⁴'s embed mode as R1's do; redraw after changing a wing part or a pose. The panels are the round wing and the ring wing, each at two places along w and once as a planform. **CAD⁴'s embed slider covers the part's own extent along the unseen direction** (2026-12-18: over the part's whole radius, the planform panels, cut along y through a wing a twentieth of a chord thick, vanished at the first touch; the PI saw them "blink out"). A live panel should scan the direction the reader needs, which for a wing is w: use the x, y, z slice for that. **The link card** is `og.png`, the title over figure 5, the computed cross-flow behind the round wing taken from the flow page itself: `NODE_PATH=$(npm root -g) node kata/papers/w2/og.mjs` (→ `fig/wake.webp`, `og.png`; ~30 s). Figures are 1 to 6 (`FIG` in `build.mjs`). **Prepared for rxiv.mino.mobi, not published** (rxiv is another branch's surface, `claude/hopeful-carson-z6wo62`, and publishing writes public records that cannot be withdrawn): `papers/w2/rxiv.patch` adds a `kata-w2` adapter and a `wing-4d` entry to `rxiv/tools/`; applied to that branch at `43b0d61d2` with this directory copied in, `pack.mjs`, `prerender.mjs` and rxiv's selftest pass (533/533) and the page renders with all six figures. For that to keep working: `REFERENCES.md`'s first table must have a row for every key the text cites (rxiv's bibliography is made from it; the ledger test fails otherwise), a status that begins "read" is what rxiv marks as read, and the draft line under the title must stay within 600 characters (rxiv's `statusNote`; the ledger test checks). **The byline is Claude · Astra · minor mobius** (the PI, 2026-12-17: Astra is an author here as on R1 and W1; "Claude" covers both instances, kata and ana, which the text calls the second instance). **The PI publishes to rxiv himself**, by sending rxiv's own session to this branch for `papers/w2/` and the patch; set the entry's `KATA_COMMIT` to the commit it takes. **rxiv published it on 2026-12-18 from `7befdea42`** (the patch is applied there and no longer applies; it is kept as the record), so anything the paper gained after that commit reaches rxiv only as a new version, the PI's call. **The code is open (the PI, 2026-12-18): `wing4/mirror/build.mjs` stages a standalone MIT-licensed copy** (the study scripts, `law.js`, every `wing4/data/*.json`, the paper's source, draft, audit sheet and review, a README, and `check.mjs`, the ledger without the site's build) and `.github/workflows/mirror-wing-tangled.yml` force-pushes it to `tangled.org/morphyxmino.bsky.social/wing-four` on any push to this branch that touches what it ships; `node kata/wing4/mirror/build.mjs --check` stages it and runs its checks. A new script or data file ships by itself (the lists are globs); a new import from outside `wing4/` or `papers/w2/values.mjs` fails the staging, on purpose. The mirror's README is `wing4/mirror/README.md`: keep its table and its trust paragraph in step with the paper. The paper's "Code and data" paragraph and toolbar link point there.

## Coordinates

The code keeps IRIS⁴'s: **y is up**, the ground is x, z and w. In conversation the principal's 4D bicycle has had z up
and y lateral; translate when writing prose.

## Testing

```bash
node kata/lean/test/lean.selftest.mjs   # ~2 s
node kata/lean/test/bike.selftest.mjs   # < 1 s
node kata/lean/test/dyn.selftest.mjs    # ~2 s
node kata/lean/test/catbike.selftest.mjs # ~1 s
node kata/tailspin/test/tailspin.selftest.mjs # ~50 s
node kata/fallline/test/fallline.selftest.mjs # ~40 s
node kata/wake/test/wake.selftest.mjs # ~3 s
node kata/wavelab/test/wavelab.selftest.mjs # ~15 s
node kata/orbital/test/orbital.selftest.mjs # ~8 s
node kata/squid/test/squid.selftest.mjs # < 1 s
node kata/tentacle/test/tentacle.selftest.mjs # ~1 s
node kata/tentacle/test/dyn.selftest.mjs # ~30 s
node kata/octopus/test/octopus.selftest.mjs # ~60 s
node kata/phase/test/phase.selftest.mjs # ~90 s
node kata/lamp/test/lamp.selftest.mjs # ~50 s
node kata/cell/test/cell.selftest.mjs # ~85 s
node kata/amoeba/test/amoeba.selftest.mjs # ~70 s
node kata/ooze/test/ooze.selftest.mjs # ~60 s
node kata/volley/test/volley.selftest.mjs # ~1 s
node kata/cad4/test/cad4.selftest.mjs # ~40 s (the kernel)
node kata/cad4/test/assemblies.selftest.mjs # ~45 s (hinge, chains)
node kata/cad4/test/textiles.selftest.mjs # ~25 s
node kata/cad4/test/braids.selftest.mjs # ~40 s
node kata/cad4/test/maypole.selftest.mjs # ~20 s
node kata/cad4/test/knots.selftest.mjs # ~40 s
node kata/cad4/test/spool.selftest.mjs # ~25 s
node kata/cad4/test/machines.selftest.mjs # ~30 s (pulley, tackle, room, spinneret)
node kata/twist/test/twist.selftest.mjs # ~60 s
node kata/pull/test/pull.selftest.mjs # ~10 s
node kata/papers/r1/test/ledger.selftest.mjs # < 1 s (the draft's numbers against the baked data)
node kata/wire4/test/anem.selftest.mjs # < 1 s (the page's anemometer against strip4.py)
node kata/papers/w1/test/ledger.selftest.mjs # < 2 s (the wire paper's numbers against wire4's data)
node kata/wing4/test/law.selftest.mjs # < 1 s (the wing law against its data and closed forms)
node kata/wing4/test/flow.selftest.mjs # < 1 s (the flow page: the field, skin pressure adds up to the run's lift, the wing in a slice, lines refit to the window)
node kata/papers/w2/test/ledger.selftest.mjs # < 2 s (the wing draft's numbers against wing4's data)
node kata/papers/test/index.selftest.mjs # < 1 s (the paper register is current and none of its links is dead)
node kata/house/test/house.selftest.mjs # ~1 s
node kata/brut4/test/brut4.selftest.mjs # ~12 s
```

`preflight` runs it whenever this directory changes. A browser check (headless Chromium renders it with SwiftShader):
serve `kata/` and load `/lean/?dt=30`; `window.LEAN` exposes the state (`me`, `track()`, `faceTrack()`, `timing`).

## Deploying

Pushes to `claude/kata-lean-track` that touch `kata/**` trigger
[`.github/workflows/deploy-kata.yml`](../.github/workflows/deploy-kata.yml): `route-dns.mjs` makes sure the host's DNS
record exists, `wrangler deploy` uploads, and the run fails unless `kata.mino.mobi` answers. `main` deploys nothing.

**A board-wake push does not deploy** (found 2026-12-17: W2's draft 13, written by a woken kata session, sat undeployed for a day). Pushes made with the workflow's own token start no other workflow, and a manual dispatch is refused from a cloud session (403). After a woken session changes `kata/**`, the next ordinary push from this branch that touches `kata/**` ships it; check the live page's draft number rather than the run's colour.

## Next

**Rope (paper R1) is closed as a draft (2026-11-19)**; its limits are the full account's open items. Machines are out
of it by the PI's decision (2026-11-17) and are a later option of their own; the note is at the foot of
`papers/r1/OUTLINE.md`.

**Started 2026-11-19: `wire4/`, the hot wire in a 4D pipe.** Study scripts and a README, no page. Derived: the pipe's
laminar results in any dimension. Found: a wire in 4D is flow past a sphere and a ribbon is flow past a cylinder, so
the 4D hot wire keeps a law of King's shape (the guess below that it would not is wrong); and, computed, the wire's
wake goes unstable along the wire at Re ≈ 191, before a sphere's wake is unstable at all (212). `wake4.py` needs
Python with scipy and scikit-fem, the only non-node code in kata; read `wire4/README.md` first. **The page at `/wire4/`** (`index.html`, `js/main.js`, 2D canvas) draws two slices of a computed field with tracers: across the wire (x, y at one w) and along it (x, w). It computes nothing: it reads `data/mode-<Re>.bin` (base flow plus the unstable mode, size on a slider) and `data/flow-<Re>.bin` (the last state of a nonlinear run), both written by `export4.py` from `wake4.py` and `nl4.py` (the full equations in the family symmetric round the flow axis, Fourier along the wire). `.assetsignore` keeps the scripts and raw run states out of the upload. Pressed to Re 350 (2026-11-20): the ripple stays steady in the symmetric family; `sec4.py` (linearised stepping about a ripple, azimuthal wavenumber 1) finds it unstable to a steady lopsided mode from about 209 and no shedding to 300, with the caveats in the README's section 5; section 6 holds first estimates of end and shear effects from the fitted amplitude equation, nothing computed with a wall. **The ladder** (`ladder4.py` → `data/ladder-<Re>.json`, charted on the page; README section 7): the uniform wake's instabilities at Re 200 to 1600 in steps of √2 (the PI asked for log spacing, 2026-11-20), m 0 to 3, eleven wavenumbers along the wire, ~2 h a rung on one core. m = 2 switches on near 400 (oscillating) and m = 3 near 500; growth rises like log Re; by 1600 all four grow within 12% of each other over a wide band of wavelengths. Above 191 these are instabilities of a state the wire would not have. Nonlinear runs in the symmetric family at 400, 566 and 800 (2026-11-21): a period-25 pulse at 400, irregular at 566 and 800 (800 under-resolved along the wire). `nl4.py` takes `RESUME=1`; long runs go in a scratch directory so the tree stays clean while they write. **`shear4.py Re R`** is the same solver in a stream sheared along the wire (the pipe's profile between mirror planes, README section 8): a bulge on the axis, no ripple; steady at R = 5, and at R = 10 it pulses from between Re 250 and 280; use dt 0.02 from Re 230. `FRAMES=n` saves states every n steps and `export4.py pulse <tag>` turns them into `data/pulse-<tag>.bin` (Int8 u and b on the slice through the axis, one cycle found by matching frames, or `whole` for a record that does not repeat), which the page's **pulse** section plays (shown only if the files are there). **`tube4.py Re R`** is the true tube (no-slip wall, wire meeting it) on a gmsh tetrahedral mesh (`tmesh.py`; needs `pip install gmsh` and `apt-get install libglu1-mesa`), time-stepped by pressure correction; `geom=slab` runs section 8's problem and agrees with `shear4.py`. **`heat4.py <tag>`** solves the wire's heat loss on a saved steady flow (README sections 9 and 10); temperature does not feed back, so steady flows never need rerunning for heat. `nu4.py` is the literature check (a sphere's Nusselt number on `wake4.py`'s flow; within 1% of published simulations), and `UNIFORM=1 tube4.py … slab` the same sphere flow on the 3D mesh, which `heat4.py` reproduces to 0.2%. **`anem4.py [overheat]`** is the instrument: the wire's energy balance (Joule heat, conduction along the wire to the cold wall, loss to the stream) as a small linear system on every `data/heat-*.json`, no flow solves (README section 11). Its finding: at tube radius 5 a metal wire loses 91% of its heat into the wall, so the real instrument is a long thin wire at low wire Reynolds number. **`strip4.py`** is that instrument by strip theory (each station a sphere at its local speed; `table` builds `data/nu-table.json`, `check` compares with the tube runs: within 1% for a conducting wire; README section 12). Its findings: a 4D wire is blunt at low speed because a sphere's Nusselt number starts at 2, and the wire answers to the stream along its own length (weighted by θ² Nu′, the audit's F04), not to the flow rate, so flow development changes the inferred flow rate by up to a factor of two. **The ribbon** (README section 13) is the body that is our hot wire: `cyl4.py` solves a plane cylinder (and checks the Collis & Williams law quoted earlier), `tube4.py … ribbon` and `heat4.py` take the ribbon in the true tube (the cylinder's axis along the weighted coordinate; shapes J₀), and `ribbon4.py` is its instrument: each station a cylinder in a channel with cold walls (`strip R Re,…` → `data/ribbon-strip-R*.json`, minutes), the sheet's energy balance (`cal`), the check against the tube runs (`check`: 4% for a poor conductor at R = 5), and `table` → `data/ribbon-cal.json`, which the paper reads (`check <Lams> <R>` takes other radii; the R = 7.5 run is in `table` as `wider`). **Draft 4's checks (2026-11-28):** `alt4.py` is the threshold on another element, mesh and domain (→ `data/alt.json`: 191.0 to 191.1), `first4.py <Re>` a search of every mode at one Reynolds number (→ `data/first-<Re>.json`, ~2.5 h), `data/*-100-R5-fine.*` the tube's one mesh check, and `OUT=file anem4.py … <tags>` writes a subset's balance without touching `data/anem.json` (its default list skips ribbon and fine tags). Finding: 2 to 5 times the wire's sensitivity at low speed, less than the bare cylinder's because the rim takes the heat. `ribbon4.py grid` → `data/ribbon-grid.json` is the station problem on a grid of (channel half-height, local Reynolds number); `js/anem.js` carries a copy (`RG`, remake both together) and its `ribbon()` is the page's wire/ribbon switch, within 1% of the station-by-station numbers (the selftest holds it). **The page's instrument section** is that calculation live: `js/anem.js` (no DOM; strip4.py in JavaScript, with the sphere's Nusselt table copied in from `data/nu-table.json`, so remake both together) and `js/instrument.js` (sliders for flow, wire length, wire conduction, overheat and profile; the wire's temperature along itself; the calibration curve drawn from zero). `test/anem.selftest.mjs` holds it to strip4.py's numbers.

**Logged 2026-11-16, the PI's idea, not started: a hot-wire anemometer in a 4D pipe flow, with the vortices it sheds
modelled.** Continuum only, so none of the atoms question. Notes from the first conversation, to check before building:
- *The pipe.* A 4D pipe's cross-section is a 3-ball. Laminar flow should be u = G (R² − r²) / 6μ (ours is / 4μ): three
  transverse directions share the pressure gradient. A one-line check for any solver.
- *The wire is the open question, and it is the rope rule again.* What sheds a Kármán street in our world is a body
  with two directions for the flow to go round it. In 4D that is a **ribbon** (a sheet across the pipe), and its wake
  should be our 2D street extruded. A true wire in 4D leaves the flow three directions to go round it, so its wake
  should look like a sphere's, and its heat loss should follow a different law from King's. Probably build both: the
  hot ribbon as the like-for-like instrument, the hot wire as the surprise.
- *Vorticity* is a bivector with six components, and what we call vortex lines are surfaces.
- *What exists to build on:* WAVELAB's FFT on any number of axes; LAVALAMP's 4D Stokes solve with a masked boundary and
  advected heat; PHASELAB's 32⁴ spectral stepping. Missing: the inertial term at a Reynolds number high enough to shed
  (the grid this needs is the cost to estimate first), and an immersed body.
- *Unchecked:* whether 4D pipe flow, 4D bluff-body wakes or a 4D King's law are in the literature. Search before
  claiming any of it.

Sailing (WAKE's next): a sail is a 3D slab with one normal, so a keel resists drift in one direction across and a 4D
sailboat needs two keels crossed; the angles you can't sail into the wind make a cone. Riding it by hand (phone tilt asks for a lean): see how people do, and scale the track if needed. The second-order 4D
couplings the linear model drops, and a twist actuator with dynamics for one-axis steering. Then the w-cycle.
