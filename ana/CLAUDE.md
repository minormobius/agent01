# ana — ana.mino.mobi

Four-dimensional widgets: small instruments for looking ana and kata (Hinton's words for the two ways along the
fourth direction of space). Each widget is one object or idea in 4D that you turn, slice and read numbers off, with
its 2D and 3D versions beside it. A landing page and its widgets. The first is **HILBERT⁴**, the Hilbert curve on the
unit tesseract.

## Facts

| | |
|---|---|
| Surface | `ana` |
| Dir | `ana/` |
| Endpoint | `ana.mino.mobi` |
| Type | frontend |
| Owning branch | `claude/epic-mayer-y28tpl` |
| Deploy | `.github/workflows/deploy-ana.yml` |
| Uses | — |
| Provides | — |

Machine-readable entry: [`deploy-registry.json`](../deploy-registry.json) → `surfaces[]` where `surface == "ana"`.

## How it works

One static site: no build, no worker script, no bindings (worker `ana`, assets only, on the plain route
`ana.mino.mobi/*`). `.assetsignore` keeps this file, the tests and `wrangler.jsonc` out of the upload.

- **the landing at `/`**: `index.html`, self-contained (inline CSS), one card per widget. When a widget ships, it gets
  a card here, an entry in `../catalogue.json` (`p: "ana"`, `surface: "ana"`), and a bullet below.
- **HILBERT⁴ at `/hilbert/`**: the Hilbert curve in 2, 3 or 4 dimensions, order 1 up to 2²⁰ cells, drawn as
  **hypertubes** (every point within a radius of the path, in 4D; the radius is the panel's first slider, in cells).
  `js/hilbert.js` (no DOM) is Skilling's construction (*Programming the Hilbert curve*, 2004): index ↔ cell by a Gray
  decode and one sweep of reflections and exchanges, any n, plain bit ops (n·b ≤ 30, enforced). Also the 4D view
  maths (six-plane rotations, `turn4` re-orthonormalised each call, the n-cube's frame), and the slice's walk:
  `cellLinks` (one word a cell: `h << 8 | prev << 4 | next`, direction codes 2·axis + sign, 15 none), `hitHalf` (ray
  against the capsule body from a cell's centre to a face and the ball at the centre) and `traceTubes` (4D
  Amanatides–Woo through the grid). Padded axes (n < 4) are one cell spanning [0, 1], the curve sitting at 0.5.
  `js/main.js` draws two views of one frame (the rotation `S.R`, unit tesseract → your axes, and `S.w0`):
  - **shadow**: instanced quads as wide as the tube is at its depth (radius × perspective), round-capped and shaded in
    the fragment shader, which also pushes `gl_FragDepth` toward you by the bulge so crossing tubes cut into each
    other. Under ~1.8 px it draws a `LINE_STRIP` from the same buffer (the quads choked software GL at order 5).
    4D→3D perspective with the eye at w = 4. An optional band lights |w − w₀| < thickness (two passes).
  - **slice**: a full-screen fragment shader, the twin of `traceTubes` line for line (keep them in step: the selftest
    checks the JS against brute force, not the GLSL). Links in an R32UI texture 1024 wide. Rendered at dpr ≤ 1.5.
  - **the pad and lever** are kata's (WAVELAB's markup and spring-back rate control): pad x/y turn `S.R` in the xw/yw
    planes at up to 35°/s, the lever moves w₀ at up to 0.6/s (the tesseract is 2 across on your axes). Keys J L I K,
    R F, Z squares up (rotation with no w-plane angles, w₀ = 0), V swaps the view.
  See [`hilbert/README.md`](hilbert/README.md).
- **MANDELBRACT at `/mandelbract/`**: the Mandelbrot set in 4D, four ways (`js/fractal.js`, no DOM, explains why
  there are four): `cz` (z → z² + c with c and z₀ both free; z₀ = 0 is M, c = const its Julia set; unbounded, as
  thinning dust past c = −2), `bicomplex` (M × M through the idempotent basis), `quaternion` (M spun round its real
  axis) and `bulb` (hyperspherical power-n). Each has an escape test and a distance estimate; `march` sphere-traces
  by them (step 0.6 × estimate). `js/main.js` is one full-screen fragment shader, the twin of fractal.js formula for
  formula: **solid** (your 3D slice, sphere-traced inside a ball of radius 2.6 view units; the gradient's fourth
  component, out of the slice, colours "by w") and **plane** (the 2D slice through the middle of your view; squared up
  on cz it's the Mandelbrot set). **Cut open** drops the half toward you, the cut face being that plane. Frame:
  `S.R` (rows = your x, y, z, w in the set's axes), `S.ctr`, `S.size` (set units per view unit), `S.w0`, `S.zoom`.
  Draws only when something changed, at half resolution while moving, then once sharp (dpr ≤ 1.5). Double-tap runs
  fractal.js's `march` on the CPU to find the point and flies there. Single precision: it breaks up past ~10⁴×.
  **Zoom**: iterations rise 30 per factor of ten unless "more as you zoom in" is off (`itersNow`, cap 512, the
  shader's loop bound); zoom stops at 2·10⁴; the lever's rate is divided by the zoom; every zoom goes through
  `setZoom`. **The link**: the view lives in the address hash (`toHash`/`fromHash`, saved on each sharp frame).
  **Tan Lei's twist** (cz only): `tangent` gives A = ∂zₙ/∂c, B = ∂zₙ/∂z₀ at the centre (stopped once |B| > 10¹²:
  rescaling A mid-run without rescaling its +1 gave a wrong ratio at c = i, so don't), `twistFrame(θ, φ)` the plane
  δc = cos θ·t, δz₀ = sin θ·t turned by φ, `hold` the φ and zoom that undo K(θ) = A cos θ + B sin θ. `S.tl` anchors
  a twist (A, B, φ₀, zoomRef); anything that moves the centre or turns the frame another way clears it. Four
  Misiurewicz points (`MISIUREWICZ`) are buttons; the selftest holds each to Tan Lei (IoU ≥ 0.95 held, < 0.6 not).
  **It imports `rotation4` and `turn4` from `../../hilbert/js/hilbert.js`** (same site, not a copy), so a change there
  runs both selftests. See [`mandelbract/README.md`](mandelbract/README.md).
- **HOPF HABITAT at `/habitat/`**: the first megastructure. A hollow 3-sphere spun at equal rates in two planes
  (J(a, b, c, d) = (−b, a, −d, c)): spin gravity ω²R straight down on every point of the floor. `js/habitat.js` (no
  DOM): `flight` (exact: the inertial straight line turned back by e^{−ωtJ}), `integrate` (RK4, its check),
  `floorFrame` (down, spinward Jx̂, across e and Je), `weight`, `hoopStress`/`maxRadius` (gR/3 against a cylinder's
  gR), `walk` (parallel transport). `js/main.js`: a full-screen shader ray-tracing your slice of the inside (floor,
  24 towers as 4D capsules, Hopf roads with yours gold, sun at the centre, haze) and a 2D overlay for the balls (from
  `flight`; solid where the slice cuts them, an ana/kata ring where not). Walk pad, kata's twist pad and lever (the
  lever *steps you* ana/kata: the eye stays on the floor). Balls keep their own clock (a slow frame advances them up
  to 0.25 s). **The bike**: `makeTrack`/`trackAt`/`ride` (F/m = v²x'' − ω²x + 2ωJv: weight, lean vector, grip);
  `tracksAt` lays the five tracks through where you stand; the shader paints the track (`trackNear`: base angle, then
  three refining sweeps). Riding, the walk pad is the throttle, the camera's up tilts by the lean (`rideCamera`), and
  *put the lean in w* turns right↔w so the lean is wholly hidden. **The land and the map**: `isWater` is the shader's
  terrain twinned in JS (`Math.fround` each step; keep it in step with the GLSL `terrain`), `layTrack` picks each
  track's driest line (bridges where it can't), `mapOf`/`fromMap` the 3-sphere's log/exp at you (the minimap, a
  spinnable ball on your right/forward/w), `LANDMARKS` (towers A–X, a hue each) and `HOME`. Kerbs: teal ana, pink
  kata of your slice (the shader's `Wv`). Physics is four's pinned world; materials' strengths
  are ours, assumed. See [`habitat/README.md`](habitat/README.md).
- **MOONLET at `/moonlet/`**: the habitat's shape from outside, unspun: a 4-ball of rock (R 100 m, with hills) held by
  its own gravity (four's pinned law, g 0.5 m/s²). `js/moonlet.js` (no DOM; imports habitat.js from `../../habitat/js/`,
  same site) is a force simulation: every step sums gravity, the rocket (mass flow, Tsiolkovsky), the ground's normal
  force **solved** from the contact and the surface's curvature (lift-off is that going negative, not a rule), and the
  tyres inside the friction circle μN; in the air only the reaction wheels turn you (SAS and the grip limiter are
  labelled assists). Terrain `height`/`gradH`/`normalAt`/`curvature` (the shader's `heightAt` is the twin). `elements`
  (Kepler), `predict` (RK4 to touchdown, hills included), `GATES`/`gateCross` (the slalom: rings of posts across the
  course, offset right/ana/left/kata), `ROADS` (Hopf link + trefoil as 5 m tubes), `roadDist`/`roadPt` (twins), `side`
  (kerb and post colours: teal ana, pink kata), `linking`, `BEACONS`, `pebbles`. `js/main.js`: the shader of your slice
  (terrain, gates, bike, beacons, moons, 4D sun and shadows), the overlay (force arrows, forecast, ✕, next gate with its
  ana/kata offset, occlusion by the rock), the minimap, slalom and beacon hunt with best times. The camera frame must
  stay orthonormal: shader and overlay both assume it. See [`moonlet/README.md`](moonlet/README.md).
- **JOHNSON at `/johnson/`**: the 92 Johnson solids (spin, zoom, faces by polygon, family, volume, circumsphere);
  **the seat** (all 92 seated in miniature on the 92 faces of the snub dodecahedron: J72–J83 on its pentagons, each
  other family a connected patch of triangles, `js/seat.js`; tap a seat to fly its solid out); and their 4D story: prisms over any of them, pyramids and bipyramids where they exist (J1 J2 J11 J62 J63; not a bipyramid
  over J2), the Blind polytopes, and the **atlas** of the 314,248,344 diminished 600-cells: walk it by genuinely different next
  cuts (`js/atlas.js`: the 14,400 symmetries from quaternions, canonical forms, stabilizers), with the census by number
  of cuts (`tools/census.mjs`, Burnside over 34 conjugacy classes, ~5 min, 12 GB; matches the published total). `js/johnson-data.js` is GENERATED (`tools/build-johnson.mjs`, from dmccooey.com's coordinates) and checked
  from scratch by the selftest. `js/poly.js` (no DOM): hull, volume, the 600-cell and its diminishings, prisms,
  pyramids, `check4`, `slice` (one half-space per cell, a cube clipped), `shadow`. Controls are CAD⁴'s (kata/cad4:
  drag, pinch, the pad turning the slice about what you see as across and up, the lever, ⊞, the axes gizmo). See
  [`johnson/README.md`](johnson/README.md).
- **FOLD at `/fold/`**: origami one dimension up. **nets**: the tesseract's 261 nets (Turney), from its 82,944 hinge
  trees (spanning trees of K₂,₂,₂,₂; `tools/build-nets.mjs` → `js/nets-data.js`, GENERATED), folding up through w
  cube by cube about their hinge squares (`js/fold.js` `motions`: exact quarter turns composed down the tree), Dalí's
  among them; shadow or slice. **24-cell**: its unfoldings folding (`js/unfold4.js` `motionsAt`), the overlapping one
  found by search (red pair, witness cross), a net, and random draws with a tally (it is not all-net). Nets fold *all at once* or *ring by ring* (`hingeAngles`); `js/clash.js` (an LP per pair of cubes, every frame) reddens cells passing through each other: 33 tesseract nets do all at once, none ring by ring; the 24-cell likewise (`motionsAt(…, ring)`, `movedCells`; 148 of 200 random nets all at once, none ring by ring). **duoprism**: the p,q-duoprism (`duoprism`, p, q 3–12, `#duo5,6`), two linked rings of prisms, through the same generic code as the 24-cell (`solid`/`setPoly`/`buildPoly`); small ones all-net (3,3 to 3,6 exhaustively), 6,6 and 4,12 not. **grand**: the grand antiprism (`grandAntiprism`, from the 600-cell minus two orthogonal decagons; `#grand`): winding unfoldings overlap, bushy ones are nets. `motionsAt` composes affine matrices (deep trees cost no more). `depthCells` takes a quick separating test first when cells carry `pts`. **mirror**: half a turn in the xw plane lands a chiral solid (the snub dodecahedron,
  J44–J48) on its mirror image; `congruence` shows no 3D rotation does. Imports JOHNSON's data (same site). See
  [`fold/README.md`](fold/README.md).
- **PRISM at `/prism/`**: light puzzles in 4D. `js/optics.js` (no DOM): ray optics that hold in any dimension (Snell in
  vector form `refract`, `reflect`, total internal reflection), convex bodies as faces + vertices (`box`, `prism` = a
  triangle × a square, `place`), `trace` (glass refracts with Cauchy dispersion `indexAt`, mirrors reflect, walls absorb,
  targets detect), white light as three bands (`BANDS`). `LEVELS`: each built from knob angles (one piece, one plane per
  knob); designed backwards (solved pieces, solved beam traced, targets put where it goes), so solvable by construction;
  the levels' prism sits at least deviation for green (`MIN_DEV_TILT`). `js/main.js`: FOLD's polytope drawing (imports
  `polytope`/`cellFaces` from `../../fold/js/unfold4.js`, same site), beams on the 2D overlay (glowing lines in the
  shadow; sparks where they pierce the slice, ringed teal/rose by heading, beams within `BEAM` of the slice drawn fading, the whole path faint and dashed); the shadow's home frame is turned 35° between
  z and w (`homeE`), since straight out along w a beam bent into w looks unbent. See [`prism/README.md`](prism/README.md).
- **COIN at `/coin/`**: the one-sided coin, after Alpha's gist (linked on the page). `js/coin.js` (no DOM): the
  embedding f = (x² − y², 2xy, 2xz, 2yz) of RP² in 4D (`unglue` inverts it up to sign, dividing by the largest
  coordinate), `glued(p, t)` the slider from the flat coin to RP², `hemispheres` (heads and tails as separate meshes),
  `faceAt` (tails shows u(−x, −y)), `walk` (pole to pole, frame carried by `df`: back mirrored). `js/main.js`: PRISM's
  camera and controls, the face texture-mapped (each vertex carries its picture coordinates; the picture's rim is plain
  so heads and tails agree there), shadow or slice curves, the walker on the overlay. See [`coin/README.md`](coin/README.md).
- **PARTICLE-CHORA at `/chora/`**: Ventrella's particle-hedra (Bridges 2024, linked) in 3D and 4D. `js/particles.js` (no
  DOM): `create`/`step`/`settle`/`shake` (pull −0.2·p, push (1 − d/m)·r within m, drag 0.97; R/M per type pair, not
  mutual: tiers), `edges` (closest pair + 3%), `identify`/`fingerprint` (exact shape), `structure`/`shapeOf` (same edge
  graph, out of shape), `energy`, `SHAPES` (references), `PRESETS`. In 4D one kind past 40 particles uses m = 6 (at the
  paper's 3 the swarm outgrows its cut-off). `js/main.js`: one 2D canvas, depth-sorted discs and tier edges; settle stop
  as strict as the selftest's (10⁻⁹; looser left shapes unrecognised). Thickness: edges as 4D tubes, particles as 4D balls,
  sliced exactly (radius √(ρ² − s²)). Kicks (fling, ana/kata), force sliders (`a`, `f`, `rk`, `mk` on the sim). Vibration:
  `stiffness` (per tier; block-triangular overall), `eigSym` (tred2/tql2), `modes` (ω from the step rule), `notes`,
  `kickModes`; `js/sound.js` rings them (WebAudio, panned by share along your w). Voices bell/wood/glass/pluck (strike,
  damping, listening) and live (`record`: the simulation itself, one step a sample); `tune` snaps to a scale. The hiss
  only follows a fresh settle (it was the kick's swoosh). A tap on a particle kicks it; hits only within its disc. Results table in [`chora/README.md`](chora/README.md).
- **FLY at `/fly/`**: flight over a 4D planet, after the studio's colour cycle: the ground is a 3-sphere 8,192 m round
  (R0 ≈ 1304 m), up is X. `js/fly.js` (no DOM): 4D value noise on the sphere (`rawHeight`, lattice `table`s resolved
  once per seed) on eight 56³ grids, one per tesseract cell (`locate`/`nodeDir`), gradients as tangent 4-vectors;
  `surface` (height only, for the march) and `ground` (everything, for drawn pixels); two cities, dispatched by `kind` in
  `buildingAt`: the **native** one first (`buildCity4`/`plotAt`/`lotOf`, `CITY4`: streets are sheets, blocks cubes of
  eight octant plots, a ball of town, BRUT⁴'s 3.6 m storey and 26-storey cap; `cityStats` against the same plots laid
  flat). Its plan is **CORE⁴** (`js/core4.js`, theory in [`fly/CORE4.md`](fly/CORE4.md)): districts are the core and
  its 14 BCC neighbours (`centres`), land value is bid-rent from every centre (`prior`) plus the high streets grown by
  Physarum on the road lattice (`grow`), diagonal avenues the planner lays (`planned`: Physarum never picks them),
  a square with civic buildings at every centre (`squareAt`), and `lot` builds each plot by value and history
  (burgage-cycle waves, listed old town, fringe belt), remembered per plot in `t.lots`. Cars route by the grown
  conductance (`weigh`: `e.w`), and avenue crossings run four-phase lights. `lattice` grows the same model on a 2D
  and a 3D grid to compare them. Second, a **layered** one from
  `packages/morph` (vendored byte-identical in `vendor/morph/`, kept by `scripts/sync-dataviz.mjs`), its plan in 7
  layers 64 m apart across the third direction, for contrast; `render` (Voxel Space along great circles, camera `tilt` = 0.8 × the horizon's
  dip, facades with windows, day and night), `skyline(d)` (ghosts, same steps as the view), `fly` (X and F turn
  together), `predict` (the flight itself, controls held, 10 s; ground under each point; impact) and `closest` (miss in
  your frame at the closest point), beacons, `local` (log map). `js/main.js`: view, overlay (the path in the view, its
  shadow and posts, the flight-path marker, call-outs), the path scope (`scope`: right, ana, height against time), the
  heading-up map. `js/traffic.js` (no DOM): the native city's road lattice (where two street sheets cross; three axes,
  six ways out), links across the border sheets joining the districts, and 600 deterministic cars on it (IDM,
  three-phase lights, lanes offset along the diagonal of the road's cross axes), seen by `buildingAt` through a
  spatial hash; `drive`, `route` and `rechoose` give DRIVE its car. `cityBlocks` lists the buildings as boxes. See [`fly/README.md`](fly/README.md). Planned: those cars driven by
  OpenGigaflow's driving policy ([`fly/TRAFFIC.md`](fly/TRAFFIC.md)), and flight on kata's wing law ([`fly/FLIGHT-MODEL.md`](fly/FLIGHT-MODEL.md)): that law is vendored
  byte for byte in `vendor/kata/law.js` (from `kata/wing4/js/law.js` on `claude/kata-lean-track`, provenance and sha256 in
  `vendor/kata/SOURCE.json`; refresh or compare with `node ana/fly/tools/vendor-law.mjs [--check]`; never edit the copy).
- **DRIVE at `/drive/`**: a car in FLY's native city, by hand or on autopilot, in the slice through it that holds
  forward, right and up. **It imports `../../fly/js/fly.js` and `traffic.js`** (same site), so a change there runs both
  selftests. `js/scene.js` (no DOM): in the city's gnomonic chart the slice is exactly a plane, so buildings
  (fly.js `cityBlocks`, boxes in district grids) and cars cut in convex polygons (`boxSection`, `sections`,
  `carSections`), raised straight up; `world` (twinned in gl.js's `worldOf`) bends an in-plane point onto the
  planet; `terrain` (polar grid from fly.js `ground`); `carView`/`frameOf`/`slerpFrame` (the driven car's pose, its
  turn a curve over 7 m each side, the frame slerped). `js/gl.js`: WebGL2, shadow map, sky, the ground's paving per
  pixel from the districts' grids (asphalt, markings, slabs, lawn, plaza), facades by style. `js/main.js`: the plane
  through your car holds the road and the lane diagonal, turned by the swing; buildings re-cut only when it changes.
  The traffic is FLY's: lanes on the diagonal between a road's two cross axes (so both lanes lie in the default
  slice), links along the border sheets joining the six districts (unlit crossings, `free`), `drive`/`route`/
  `rechoose` for the driven car. **DRIVERS ED at `/drive/ed/`**: the 4D car from the wheel up (theory in
  [`drive/VEHICLE.md`](drive/VEHICLE.md)). Drums (a disc × a square: the axle is a plate), standing on four contacts
  not in a plane, a heading on a sphere steered by a stick, the turn's axis line and Ackermann about it, the twist
  (holonomy). `ed/js/car4.js` (no DOM) and `ed/js/main.js` (2D canvas: design and drive modes, the sphere of
  orientation; **twist mode**: untwisting in place by skid steer, twist bearing, carousel, turntable or P1's manoeuvre,
  on `twistPlan`'s per-wheel slide; the 3D ground drawn as the windscreen sees it, mirrored from right-handed). **STEER at `/drive/ed/steer/`**: the steering mechanism as a solved linkage seen from up (stick,
  crossed racks, tie plate, arms in slots, gimbal or CV knuckles), with Ackermann, twist, scrub and effort over every
  stick direction (`ed/js/steer.js`, no DOM). **PARK** (`ed/js/park.js`, no DOM; log in
  [`drive/PARKING.md`](drive/PARKING.md), references in `drive/refs.bib`): the shortest drive that untwists the car (turns
  it about its heading) in place, a research result kept as dated claims (known / proved / conjecture: with reverse,
  known without position as Boscain–Rossi's SO(3) distance; forward only, open), each checked on exact arcs. See [`drive/README.md`](drive/README.md).
- **DICE at `/dice/`**: city blocks as cubes (2 to 10 a side; eight to start) and traffic, against the same city in 2D. A lane is a
  cell of the street tube's cross-section (`js/lanes.js`, no DOM: n × n cells, ring parks, core drives; round tubes
  from the circles-in-a-circle optima; `freePlan`, ⌊m²/4⌋ lanes per axis that cross without meeting). `js/dice.js`
  (no DOM): `makeCity`, `step` (IDM, MOBIL safety and incentive, fixed-time signals with Webster's cycle, or junction voxels booked
  by reservation), fewest-turn routes, `oneWayDir` for n = 3, parking slots and trips. `js/main.js`: the
  page on the map tools (WebGL; selection card, pivot, sections, measure, 2–10 dice a side, simulation time-budgeted
  at 12 ms a frame), the two-fronts battle. Routes come from one distance table per destination (`distTo`, N² × 16 B:
  the reason the slider stops at 10; states are (junction, arrival code 2·axis + sign), no U-turns, and
  `exactPath` plans the last three blocks so a car arrives able to turn into its street). **Four-way junctions**
  (`junction: 'four'`, 3D, two-way streets only) axe roads (`keepsLink`): the forced result is a woodpile, ana
  everywhere and layers alternating north (even ana index) and east; `missingAxis` is a junction's axed axis,
  `phaseAxes` its two phases. `junction: 'through'` is the earlier variant kept for comparison (every road kept;
  `throughAxis` = (i + j + k) mod 3 passes straight through, `canMove` the rule, no light). `tools/fourway.mjs` is the
  size sweep of all three. **General networks**: `js/net.js` (no DOM) is the same
  engine over any network (nodes; links with `len`, `span`, frame `o`/`u`/`e`, cell `roles`; junctions as movements
  that book zones, `zones` as typed arrays from `packZones`; routes by (node, arriving code 2·link + dir); lines,
  `free` through line and `phases` per node; Webster per node). `js/grid.js` builds the grid for it: `zones: 'voxels'`
  must reproduce dice.js **to the last digit** (selftest 9: keep the two engines in step, or that check fails);
  `'curves'` uses `curveMovement` (Hermite curve, swept car rasterised into 0.5 m cubes) and `planCurves`.
  **Roundabouts** (`js/rings.js`, on net.js): `ringShape` ('crown': one ring through the six mouths, rising and falling
  three times about the (1,1,1) diagonal; 'flat': two axes, the third street through the hole), `ringNetwork`
  (`kind` 'crown' or 'gap'; gap through axes only inside the city), `singleRoundabout` (the bench). Mouth nodes carry
  `yields` and entries take gaps (`GAP`: a window of tc in all round the car, `after` of it behind); ring networks
  set `accelerate` (the crossing planned by IDM behind the car ahead, `crossPlan`; booked by that plan; then driven by
  IDM, short of any zone a car booked earlier has not left, `orderAhead`; a car whose plan cannot clear is `held`, a held
  front car's lane counts as waiting, not coming, at a give-way, and a cycle of cars each waiting on the next (`waitCycle`)
  plans the queue ahead pulling away, as on a full roundabout; checked against IDM's equilibrium on a
  48-junction ring, `js/ring.js`). **The ring test** (`js/ring.js`, `js/mfd.js`, `tools/mfdring.mjs`; registered in
  `papers/p1/PREREG-MFD.md`): a one-lane ring of 48 junctions against Daganzo & Geroliminis's MFD (variational cuts,
  and the exact Q by the cell transmission model on a ring whose offsets close, `ringBlocks`). The selftest measures
  t_c and t_f by Siegloch's regression and holds capacity to Cowan's M3; feed it random ring traffic, since a
  queue's regular discharge is not what the formula describes. The page runs six-way and four-way on dice.js and
  crown and gap on net.js (`E` in main.js is the engine; ring lanes drawn as beads). **Judging roads over many cities**: `js/assign.js`
  (no DOM) is the fast planner's model: `fromNet` (directed arcs with BPR times, HCM signal delay by phase share, HCM
  roundabout entry delay with gap-acceptance capacity from `RING_GAP`; zones are streets, joined to both ends, and
  no route passes through a zone), `gravity` (doubly constrained), `equilibrium` (MSA with the gravity model
  recomputed each iteration; stops at a relative gap of 0.1%), `sampleLand` (centres of jobs, homes, noise fixed by
  position so every design stands on the same land), `accessTime` (logsum). `tools/robust.mjs` runs designs ×
  sampled cities × two loads in forked workers. `js/landtrips.js` (`useLand`, via the `C.trips` hook in net.js's
  `startTrip`/`replan`/`planNext`) gives the micro simulation trips from sampled land; `tools/microland.mjs` runs it.
  The micro simulation locks ring cities at the realistic peak where the fast model ranked them first: the fast model
  has no queue storage (README, *Trips from land*). Parking never picks a space under 4 m from the entry end (both
  engines: keep them equal). **Other patterns**: `js/patterns.js` (no DOM): skeletons (Kelvin's foam: BCC Voronoi
  edges, exact integers in units a/4, junctions at 90°/120°; diamond: tetrahedral; Voronoi by bisector-plane cells,
  `lloyd` by sampling) and `patternNetwork` (tubes set back per street end by angle, capped at 1.5 W; junctions closer
  than W + a car merged; `clamped` counts streets that graze; two-phase lights by most-opposite pairs).
  `patternCity` scales one to the grid's road (3K(K + 1)² streets of P, in the cube the grid fills); the page's
  **pattern** row runs it on net.js (up to 5 a side; streets as beaded tube edges, lights as bars at street ends).
  `tools/patterns.mjs` compares them with the grid on one road budget (README, *Other patterns*). **Roundabouts on
  any pattern** (`junction: 'rings'`, the page's lights | roundabouts row): `ringPlan` (mouths toured on the sphere,
  the ring a smooth curve on radius R through them), short streets between rings swallowed into gyratories (up to
  `maxRing` streets), lights where no ring fits; the road budget counts the street plan before merging, so lit and
  ring twins share one skeleton. assign.js `fromNet` reads yields and lights per node. **Layers** ([`dice/LAYERS.md`](dice/LAYERS.md)): `js/layers.js`
  `addHighways` puts a highway one slice up (up: off the 4D world's 3D ground; never "ana", which is a ground axis
  here): lines along the axes offset so none meet, ramps to the nearest street split by a T, and at ramp junctions a
  move books only the lanes it leaves and joins (a ramp along up crosses no lane); `layer` on nodes and links,
  routes by time (`net.timeCost`, off by default). The page's highway and show rows; `tools/layers.mjs` (`BUDGET=1`:
  the highway out of the ground's road). Subways not built. **Bridges** (`patternNetwork` `bridges: {fraction, seed, mode}`: streets pass
  through a junction in most-opposite pairs; `cubeSkeleton`, `patternCity({kind: 'cube'})`) and `tools/capacity.mjs`
  (capacity by bisection over seeds, against conflict spacing and detour): bridges cost capacity in every design
  (README, *What sets capacity*). Theory in `drive/VEHICLE.md` §9; sizes and the plan for four-way, Kelvin and
  Voronoi cities in [`dice/SCALE.md`](dice/SCALE.md). **Grown plans**: `js/physarum.js` grows a street plan by Tero's
  rule on a candidate lattice from the land's demand, cut to the cube's road (`physarum@<mu>[@<spacing>[d]]` in
  `tools/capacity.mjs`; `tools/physarum.mjs` its structure table); over eight seeds the 48 m plan is second only to the cube
  (×1.76 against ×2.65; paper 1 §8.3, README *Grown, not drawn*). See [`dice/README.md`](dice/README.md).
- **GROW at `/grow/`**: a city's streets grown by slime mould, live: paper 1 §8.3's plans stepped one iteration at a
  time. **It imports `../../dice/js/physarum.js`** (same site): `grower` (Tero's rule one step at a time, `setLand` to
  change the demand mid-growth; `grow`, what the paper ran, is a loop over it) and `selectRoad`/`mergeStraight`.
  `js/grow.js` (no DOM): the city's constants, the three lattices and the paper's medians (`PAPER`, held to the paper's
  runs by the selftest), the land from draggable centres (`landParts`/`makeLand`, sampleLand's draws and formulas),
  `start`, `axisOf`, `plan`. `js/main.js`: tubes as thick as grown (against the 97th percentile), depth-sorted on a 2D
  canvas; drag a pink glow to move a centre of jobs (the tubes carry on); settles at 300 steps or change < 10⁻⁵ and
  cuts to 21.6 km; speed buttons; `#seed=&k=`; `window.__grow` for the browser check. See [`grow/README.md`](grow/README.md).
- **PAPERS at `/papers/p1/draft/paper`**: paper 1, *Streets as tubes*, DICE's results as an article (linked from the
  landing's Papers card). `text/paper.md` holds `{{tokens}}`; `build.mjs` fills them from `data/` (each table's raw
  run in `data/runs/`, the model constants in `recorded.json`) into `draft/paper.md` and draws `figures/2.svg`
  and `figures/a1.svg` (`--check` to verify); Appendix A's theory is `data/mfd-theory.json`, made by `mfdtheory.mjs`
  (minutes; rerun it after `mfdring` changes, or build.mjs refuses the stale file); `page.mjs` renders `draft/paper.html` (pandoc + citeproc on `references.json`; entries whose
  status is not read/index are flagged); `pdf.cjs` prints `draft/paper.pdf` and `og.png`. How each reference was
  checked: `REFERENCES.md`. Figure 2 is a DICE capture. Change a number in the data, never in the draft.
  **Runs and the ledger**: every table is made from a raw run in `data/runs/<name>.json` (`rerun.mjs [name…|--list]`
  runs DICE's tools with `OUT` set; `dice/tools/record.mjs` stamps tool, argv, env, commit and clean-tree flag at load;
  a run from a dirty `dice/js` or `dice/tools` fails the ledger, so never edit those while runs are going). `runs.mjs`
  formats each table and states the claims the text makes of it; `build.mjs` also writes `provenance.json` (every data
  file's sha256) and computes the derived numbers (lane capacity, Webster's low-flow match, the core shares).
  `test/paper.selftest.mjs` is the ledger: draft current, runs clean, constants equal the engine's, every claim holding.
  When a claim fails, fix the sentence to what the run shows, not the threshold. ACCEL=1 (every design crossing by the
  pull-away rule) is the paper's setting; the a0 twins are the original kinematics, reported in the captions.
  **Mirror**: `dice/mirror/build.mjs [out] [--check]` stages DICE, GROW and the paper as a standalone MIT repo and checks
  it alone; `.github/workflows/mirror-dice-tangled.yml` force-pushes it to `tangled.org/morphyxmino.bsky.social/traffic-first`
  on any push here touching what it ships (first pushed 2026-12-18; a fresh clone passes `npm run check` and GROW's
  selftest). The paper's status line and *Data and code* cite it. **Byline: Claude · Astra · minor mobius** (the PI,
  2026-12-18: Astra, the auditor, is an author, as on four's and kata's papers); *Author contributions* says what the
  audit did and did not do (it replayed traffic on our engine). **rxiv**: rxiv.mino.mobi is another branch's surface
  (`claude/hopeful-carson-z6wo62`) and publishing writes public records that cannot be withdrawn. **Published 2026-12-18**
  as `rxiv.mino.mobi/minomobi.com/streets-as-tubes` v1 (version CID `bafyreifce74…dkgaou`, from a0aaf39b), by this
  branch at the PI's request ("have the first author hit publish"): the patch applied on rxiv's branch with only the
  files the adapter reads, a dry run (50224172432), then apply (50224304794), the request reset. A later change to the
  paper reaches rxiv only as a version 2 (v1 marked `frozen`), the PI's call. `papers/p1/rxiv.patch` adds an `ana-p1` adapter (the build's raw-HTML
  figure grids → Pandoc figure divs with live views; `../figures/` → `figures/`; the References heading dropped; the
  audit sheet and the ring test's registration as supplements, `provenance.json`, the authors' PDF) and a
  `streets-as-tubes` entry pinned to `2f456d98`. Applied to that branch at `4879ccd8` with `ana/papers/p1` copied in:
  pack (26 files, 10 figures, 43 cites), prerender and rxiv's selftest (691/691) pass, and the page renders every panel
  with its live link. Licence (the PI, 2026-12-18): the text and figures CC BY 4.0, the code MIT; the paper's status line and the mirror's README say so, and the rxiv entry carries `license: CC-BY-4.0`. After
  any change to the paper's source, the pin and the patch are stale: a published version never changes, so a change
  after publication is a new version.
  **Junction maps** (figures 1, 3–7): `live/scenes.js` builds each panel from DICE's engine (tube walls from street
  frames, lanes from `linkPoint`, movements from `conflictTable`; FIGURES lists panels); `live/bake.mjs [--check]` writes
  `live/data/<id>.json`; `live/index.html` + `view.js` draw one (`?s=<id>`, `&embed`, `&still`), depth-sorted lines on a
  2D canvas, up drawn slanted; `figures/shoot.cjs` captures the stills as `figures/j-<id>.webp`; build.mjs's
  `{{jfig:N}} … {{/jfig}}` makes the panel grid, and page.mjs's script swaps a tapped picture for the live view (one at
  a time, the rope paper's way). After an engine change: bake, shoot, build, page, pdf.
- **MAP TOOLS at `/maptools/`** (a library, no page): `js/maptools.js` (no DOM: orbit camera about a pivot with
  glides, rays and picking, section planes and slabs, the cut polygon, path stats) and `js/boxes.js` (WebGL2
  instanced boxes, cut by the section in the shader and capped by painting the inside of the back faces). Shared by
  ana's map widgets; DICE first. See [`maptools/README.md`](maptools/README.md).
- **WING⁴ at `/wing4/`** (no page yet): ana's part of kata's paper W2 (`kata/papers/w2/PLAN.md` on
  `claude/kata-lean-track`: P2, P6–P9). `js/planform.js` (no DOM) is P2: the broadside added mass M′ of a flat
  planform in 3D, by the hypersingular screen equation in weak form (linear elements on a graded ring mesh, inner
  integral exact, Dunavant-7 outer, Cholesky; a lower bound, Richardson N → 2N). `tools/p2.mjs` (~4 min) writes
  `data/p2.json`, which kata's `values.mjs` reads a copy of. Independent of kata's code by design. P7's pencil fin
  count, ahead of P6's linearisation: [`wing4/P7-FINS.md`](wing4/P7-FINS.md) (two fins stabilise, three rudders command swing). See
  [`wing4/README.md`](wing4/README.md).

## Checks

```bash
node ana/hilbert/test/hilbert.selftest.mjs           # ~5 s: every cell once, face-neighbour steps, corners, inverse, nesting, the slice's walk vs brute force
node ana/mandelbract/test/mandelbract.selftest.mjs   # <1 s: each set against its claim, the estimates safe to march by, the march stops on the edge, Tan Lei
node ana/habitat/test/habitat.selftest.mjs           # ~1 s: even gravity, exact flights vs RK4, drops, throws, weights, hull stress, Hopf circles, riding, the map
node ana/johnson/test/johnson.selftest.mjs           # ~30 s: the 92 from scratch (hull, regular faces, volumes), the 600-cell and snub 24-cell, prisms and pyramids, slices
node ana/fold/test/fold.selftest.mjs                 # ~2 min: 82,944 hinge trees, 261 nets (455 with mirrors apart), Dalí's, folding rigid and hinged and closing exactly (all at once and ring by ring), the clash LP, 33 nets collide all at once and none ring by ring, the mirror fold, J44–J48 chiral
node ana/prism/test/optics.selftest.mjs             # <1 s: Snell on 2,000 random 4D rays, the critical angle, least deviation, dispersion, rotation invariance, retracing, every level solvable
node ana/coin/test/coin.selftest.mjs               # <1 s: glued (f(p) = f(−p)), one-to-one via the inverse, smooth, the walk comes back mirrored, the half-turned picture, 0 bits
node ana/chora/test/particles.selftest.mjs          # ~3 s: the identifier, the paper's 3D results and Figure 8, 5/8/16/24/120 in 4D, shaking to the 24-cell, the tiers; the eigen-solver, stiffness vs finite differences, silent modes, a mode swung in the sim, the 600-cell's 23 notes
node ana/fly/test/fly.selftest.mjs                  # ~5 s: vendored morph identical, the tesseract map, grids = noise, the native city thick every way (sheets, bid-rent, ball vs disc), the layers, curved Voxel skyline vs a fine ray, ghosts, home after a great circle, orthonormal frame, never under ground, beacons, the predicted path (exact, closed turns, impact, closest approach)
node ana/fly/test/core4.selftest.mjs                # ~14 s: Kelvin's cell and Christaller's K = 7, 8, 15; a grid's detour 3/2 vs 4/π; one model on 2D and 3D grids; the 15 districts' value peaks; grown arterials; avenues planned, not grown; the burgage cycle; a square at every centre; the fringe belt; determinism
node ana/fly/test/traffic.selftest.mjs              # ~22 s: roads in the open on 3 axes, one connected city, 5 min of 600 cars (no overlap, on road, lights hold, no gridlock), light cycle, determinism, FLY sees the cars, a route driven on autopilot, full throttle by hand, drivers following the high streets
node ana/fly/test/law.selftest.mjs                  # <1 s: the vendored W2 law is the recorded copy (and kata's file, where present), its closed forms, glide under 2:1, level-flight speed
node ana/drive/test/ed.selftest.mjs                 # <1 s: standing, closed turns, the twist (90° exactly), Ackermann on the axis line, the cut, every lesson driven, untwisting (skid has no lever, bearings slide nothing on two drums, carousel at 90°, turntable, P1 driven)
node ana/drive/test/steer.selftest.mjs              # ~1 s: the linkage closes, which way wheels turn, CV vs gimbal twist, Ackermann arms by direction, drum vs disc cost
node ana/drive/test/park.selftest.mjs               # ~1 s: PARKING.md's claims: the cap manoeuvre closes, twists by θ, meets √(θ(4π−θ)); twist = enclosed area; the isoperimetric inequality; forward-only θ^(2/3)
node ana/drive/test/drive.selftest.mjs              # ~13 s: cut buildings vs buildingAt (30,000 points), world = cityPoint, cut cars vs carAt, 200 s of autopilot square and smooth (each turn a circular arc), the turns, both lanes in view, level ground
node ana/maptools/test/maptools.selftest.mjs        # <1 s: projection = matrix = rays, picking vs marching (with sections), box and cut classification, glides, looking along
node ana/dice/test/dice.selftest.mjs                # ~2 min: cross-sections, round tubes, the free plan, IDM vs its equilibrium, Webster, no clashes, connected plans, the two fronts, four-way junctions (the woodpile forced, by brute force on a torus; half the wait; pass-through), net.js = dice.js exactly on the grid, curve junctions within noise, phases by colouring, roundabouts (the crown's geometry, connected, gap acceptance vs Cowan M3, safe), the fast model (Braess, gravity margins, equilibrium, signal delay vs the micro simulation, same land under every design), patterns (Kelvin, diamond and Voronoi exact; networks connected and safe), roundabouts in any pattern (on the sphere, closed, no kink; ring cities connected, giving way, safe), a highway layer (adding none changes nothing, no lines meet, merge-only ramps, routes go up), bridges (none changes nothing, pairs of two, same road, connected)
node ana/dice/test/mfd.selftest.mjs                 # ~2 s: Daganzo & Geroliminis 2008's Table 1 (w, the observers, γ), the cuts bound the exact MFD (CTM) from above, the open ring carries the triangle
node ana/wing4/test/planform.selftest.mjs           # ~5 s: the edge formula, Lamb's disc from below, the √ jump, ellipses vs E(k), the tabulated square, the data file
node ana/moonlet/test/moonlet.selftest.mjs           # ~10 s: normal force vs Newton, energy over a hill, crest launches, the friction circle, pedalling vs the force balance, Tsiolkovsky, orbits vs Kepler, the forecast, landings, SAS, the slalom ridden, linking numbers
node ana/papers/p1/test/paper.selftest.mjs           # ~5 s: paper 1's ledger: draft and junction maps current, runs clean and hashed, constants the engine's, every claim the text makes of a result holding
node ana/grow/test/grow.selftest.mjs                 # ~18 s: the land is sampleLand's, 300 steps equal the paper's grow bit for bit on three lattices, the plan is physarumCity's on the city's road, the quoted capacities are the paper's medians, moving a centre keeps the tubes
```

Preflight finds every `*.selftest.mjs` and runs the ones under changed directories.

## Conventions (shared with four and kata, not code)

- Dark page, the site's ice → violet → rose → gold gradient; **teal is ana (+w), rose is kata (−w)**.
- Layout: **on a phone the view is the top two thirds and the controls scroll in the bottom third** (the page itself
  never scrolls); side by side from 980 px.
- 4D navigation is kata's: a spring-back **twist pad** bottom left (turns your slice into w) and an **ana/kata lever**
  bottom right (moves it along w), on the view, with the same keys.
- Each widget: `index.html`, `css/`, `js/<name>.js` (no DOM, the maths), `js/main.js` (the page), `test/` (node
  selftest of every claim the page makes), `README.md`.
- No imports across surfaces: a site can't import from another host's directory. If a widget needs four's or kata's
  code, copy it byte-identically and make the selftest check the copy, as kata does with `foam.js`.
