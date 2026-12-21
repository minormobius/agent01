# FLY — flying over a four-dimensional planet

`ana.mino.mobi/fly/`. In the vein of the studio's colour cycle (Voxel Space, a palette, haze), one dimension up.

## The planet

In 4D the ground is **three-dimensional**. Here it is the surface of a 4-ball, the 3-sphere S³, 8,192 m round (radius
R0 ≈ 1304 m): a point of the ground is a unit 4-vector X (times R0 + its height), and up is X. Fly straight and you are
home after one great circle, whichever way you set off.

You turn three ways on the ground: left/right (forward toward right), **ana/kata** (forward toward the ground's third
direction) and **swing** (right toward ana). Your eyes see the 3D slice through you that holds forward F, right R and up
X. That slice passes through the planet's centre, so in it the ground is an ordinary planet with hills, and Voxel Space
draws it exactly: each column follows the great circle its ray runs along.

On a planet this small the horizon at a few hundred metres is 30–40° below level; looking straight out you'd see only
sky. The camera looks down by 0.8 of the dip (`tilt`). The sun is a fixed 4D direction: one side of the planet is day,
the other night.

## How it works (`js/fly.js`, no DOM)

- **The land**: 4D value noise sampled on the sphere (no seams anywhere): rolling ground, ridged mountains under a slow
  mask. Each (frequency, seed) lattice is hashed once into a table (`table`, resolved once per seed: looking it up by
  string key per call cost more than the noise). Kept on **eight 56³ grids, one per cell of a tesseract** (the 4D cube
  map): a point belongs to the cell of its largest coordinate, and its other three divided by that one place it in the
  grid (`locate`, `nodeDir`). Sea level at the 14th percentile. Each node keeps its material and the height's gradient, a
  tangent 4-vector solved from the grid neighbours (3 × 3, Cramer, no allocations). Built in ~2.3 s.
- **`surface`**: just the height (land, sea, roofs): what the march needs at every step. **`ground`**: height,
  gradient, material (jittered), building: only for pixels that get drawn.
- **The native city** (`buildCity4`, `plotAt`, `lotOf`, `CITY4`): what a four-dimensional planner would build. The
  ground is 3D, so a **street is a sheet** (it must divide the ground, as a line divides a plane; a 1D road in 3D
  ground would divide nothing). A block is a cube fronting on six sheets, split into eight octant plots, each fronting
  on three. The planner minimises distance to the core, so the city is a **ball**: N plots fill radius ∝ N^⅓, where a
  flat city's disc grows as N^½ (`cityStats`: here 4,350 plots, mean 218 m to the core; the same plots laid flat
  would fill a disc 774 m round, mean 516 m). **The plan is CORE⁴'s** ([`CORE4.md`](CORE4.md), `js/core4.js`): the
  districts are the core and its 14 neighbours on the body-centred cubic lattice (Kelvin's cell: 8 near centres, 6
  far), each its own turned grid and block size (40 m in the core, 48–72 m outside); the bisector between two is a
  sheet, so a street. Land value is bid-rent from every centre at once plus a premium on the high streets, which are
  grown: Physarum on the road lattice under gravity demand (`grow`). The diagonal avenues are not grown (offered
  them, Physarum takes none): the planner lays one from the core toward each near centre and back (`planned`), and they
  carry 29% of the flux on 1.2% of the road. Each centre keeps a square faced by civic buildings, and cars choose roads
  by grown conductance. Value decides whether a plot is built, how tall,
  and when it was rebuilt (the burgage cycle: medieval, georgian, haussmann, modern, glass, with the old town listed
  and a fringe belt of parks where the wall stood). Storeys are 3.6 m and height is capped at 26 storeys,
  both from BRUT⁴ (`kata/brut4`, `kata.mino.mobi/brut4/`): under a 3D floor a column carries eight times the load per
  bay that it does under a 2D one, so 4D towers stop short of ours. Ribbon windows on modern and glass, bays on the rest.
- **The layered city** (`buildCity`), for contrast: `packages/morph` (the studio's city series: streets, plots, seven
  centuries of buildings), vendored byte for byte in `vendor/morph/` (geom, morph, rand; `scripts/sync-dataviz.mjs`
  keeps them so). A plan is flat and the ground is 3D, so the plan is laid in **7 layers across the third direction
  e3, 64 m apart**: in layer k, building b stands with depth ±(√area/2, 5–22 m) if a hash keeps it, its height scaled
  0.6–1.4. Look along its plan and it is a city; turn 90° into w and it is a row of slabs. `buildingAt` takes gnomonic
  coordinates at each city's centre and asks the city's own rule. The land within 390 m of each city is levelled.
- **`render`**: per column, ray angle φ along the great circle of X and u = (F + sR)/|F + sR|: the ground point X cos φ +
  u sin φ at radius r = R0 + h is forward r sin φ / |F + sR|, up r cos φ − (R0 + alt). Palette 16 materials × 16 shades
  (8 natural, 7 building styles, window glass); lit by the 4D normal against the sun; **facades** per row: the row's
  height on the building gives the storey, windows in bays.
- **`skyline(d)`**: the same from X turned toward A by d / R0 (the ghosts at ±150 m), with the view's own step sizes
  (coarser ones jumped over towers and missed by 25 px).
- **`fly`**: moving is a turn of X toward F by distance / radius; X and F turn together, R and A stay put, which carries
  your heading over the curve without twisting it. Turns in the tangent space; Gram–Schmidt each step.
- **The predicted path** (`predict`, `closest`): the aircraft flown on with the controls held as they are, 10 s at
  0.1 s, by the same `fly`, so the prediction is exact while you hold still; each point keeps its whole frame and the
  ground under it, and the path stops where it would touch ground or roof (`impact`). `closest` finds where it passes
  nearest a beacon and how the beacon then lies in the aircraft's own frame (right, up, ana): what's left to correct.
- **Beacons** (`course`, `relative`, `inside`): balls of 40 m, 40–120 m up; `relative` is the straight 4D line in your
  ahead, right, ana, up. **`local`**: the log map at you, for the map.

## The page (`js/main.js`)

**Reading the path.** In 4D the path leaves your slice the moment you touch the lever, and on a planet this small the
camera looks well below your own height, so the path is shown four ways at once: in the view (gold while it stays in your
slice, turning teal ana or rose kata and fading as it leaves; a dot each second, labelled with how far out of the slice
it is), its **shadow** on the ground with a post up to the path each second, the **path scope** (three strips against
time: left/right, ana/kata, height with the ground under the path; the next beacon in each at the moment of closest
approach, drawn its own size: you go through only if the path meets it in all three), and a dashed line on the map.
The flight-path marker shows where you are heading this instant (pinned to the top when it is above the view). Call-outs:
*terrain in N s* and *through beacon k in N s*, or how it passes (so many m left, up, ana). The path button hides it all.

The view (pixelated), the overlay (ghosts, beacon slices, the ana gauge, HUD), and the map: the ground round you laid
flat from where you are (forward up the map, right and ana across), 3 km across, with peaks, cities, your track,
beacons and the square of your view plane. ~2.3 s to build, ~28 fps in a headless browser.

## Traffic (`js/traffic.js`, no DOM)

In the native city the roads are the lines where two street sheets cross: a cubic lattice in the 3D ground, three
axes, six ways out of a crossing (961 crossings in city 0). Every turn lies in one sheet, so every turn is a 2D
turn. The districts' grids are turned against each other, so 83 links join them: a road run on to the border
sheet's middle plane, along it, and into the next district's road (unlit crossings on the border). 600 cars drive it
deterministically: IDM car-following on each lane, three-phase lights (one axis green 9 s, the last 2.5 amber, then
2 s all-red, so a cycle of 33 s), a seeded choice of exit at each crossing, and a car past the stop line (8 m out)
commits and clears. "Drive on the right" means nothing on a line in 3D ground (the plane across a road has no right),
so a lane sits off the centre line along the diagonal between the road's two cross axes, plus one way and minus the
other: then one plane holds the road and both its lanes, the plane [DRIVE](../drive/) shows. One car can be driven
(`drive`: by hand, or on autopilot along a `route`). `buildingAt` sees each car as a 4.5 × 2 × 2 m box (1.5 m tall,
turned to its lane) through a spatial hash, so the view draws cars like
any building, and the slice cuts them like everything else. Sheets are paved, the road lines asphalt. The traffic
button stops and starts it; the map shows the cars as yellow dots. ~1 ms a step. The plan for OpenGigaflow's driving
policy on these roads is in [`TRAFFIC.md`](TRAFFIC.md).

## Checks

`node ana/fly/test/traffic.selftest.mjs` (~22 s): every road in the open along its whole length, three axes, six ways
out; the links make one city (every crossing reaches every other); five simulated minutes with no car inside the one ahead, every car on a road, no two cars from different axes in a
crossing at once, no gridlock; the light cycle; determinism; `buildingAt` sees each car and not the lane beside it;
a route to the farthest crossing driven on autopilot; two minutes at full throttle by hand, never into the car ahead;
drivers spending half their time on the heaviest third of the roads.

`node ana/fly/test/core4.selftest.mjs` (~14 s): Kelvin's cell and Christaller's K = 7, 8, 15 in 3D; the transport
principle's lattice at half spacing; a grid's detour 3/2 against 4/π; one growth model on a 2D and a 3D grid (trip
length as N^0.46 and N^0.34); the 15 districts and their value peaks; the grown arterials (flux concentrating as roads
adapt; the high streets reaching the near centres); avenues planned, not grown; the burgage cycle; a square and civic
buildings at every centre; the fringe belt; determinism.

`node ana/fly/test/fly.selftest.mjs` (~6 s): the vendored morph is byte-identical; the tesseract map round-trips and
the ground is continuous across its faces; the grids hold the noise; 14% sea; two cities, far apart, on level ground; the native
city ~23–31% built on any plane through its core (the layered one 26% in its plan, 8% across it); streets are sheets;
bid-rent heights and the BRUT⁴ cap; the ball against the flat disc; the layers; the curved renderer within 1 px of a ray marched every metre along its great
circle; the ghost at 0 m is the view's skyline exactly; the tilt; flying straight comes home after one great circle;
20,000 random steps keep X, F, R, A orthonormal and never under ground or roof; beacons where the HUD says; the
predicted path is the flight to 0 m, a held turn closes in 2π/0.9 s and 133 m across, a held lever leaves the slice
with nothing right or left, a dive's impact time matches flying it, closest approach on and 30 m ana off the path.

`node ana/fly/test/law.selftest.mjs` (<1 s): `vendor/kata/law.js` is the copy recorded in `vendor/kata/SOURCE.json`
(sha256, kata's branch and commit) and, where this tree has `kata/wing4/js/law.js`, that file byte for byte
(`node ana/fly/tools/vendor-law.mjs --check` compares against kata's branch; without `--check` it re-vendors); the
elliptic-chord disc's lift slope and least induced drag (3/16)L²/(ρU²a³) on S = πa² × (2/3)c₀; the strip's 1/(πAR);
the round wing's table monotone; best glide under 2:1 at Re 200; C_L odd, C_D even; no Cm yet; the level-flight speed.

## Next

Traffic driven by OpenGigaflow's policy ([`TRAFFIC.md`](TRAFFIC.md) steps 2–4); flight on kata's wing law
([`FLIGHT-MODEL.md`](FLIGHT-MODEL.md)); land and buildings hiding beacons; other aircraft as 4D objects you see only as slices, a lead indicator, dogfighting.
