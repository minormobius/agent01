# DRIVE — ana.mino.mobi/drive/

A car in FLY's native 4D city, driven by hand or on autopilot. The ground is 3D, so a street is a sheet and a road
is where two sheets cross: a lattice on three axes, six ways out of a crossing. You see the slice through your car
that holds forward, right and up.

## Files

- `js/scene.js` (no DOM): the slicing. In the city's gnomonic chart (fly.js `buildingAt`'s u, v, w) a hyperplane
  through the planet's centre is exactly a plane, so `boxSection` cuts each building (a box in its district's grid,
  from fly.js `cityBlocks`) in a convex polygon, clipped to its district's Voronoi cell less the border sheet, the
  city's rim (a 64-gon) and the plaza (a tangent line). `world` puts an in-plane point at its place in the 3D slice:
  direction (x/R0, k, y/R0), radius R0 + height, which is cityPoint seen in the slice's basis. `carSections` cuts the
  cars (body, cabin, wheels: boxes in each lane's frame); `terrain` lays the land round you on a polar grid from
  fly.js `ground`; `carView` is the driven car's pose with its turn through a crossing drawn as a curve (centre line a
  circular arc tangent to both roads, beginning 7 m before the crossing for a right angle and further for a sharper
  turn, up to half a road; frame slerped); `frameOf(edge, swing)` is the view's frame on a road.
- `js/gl.js`: WebGL2. One sun with a 2048² shadow map (orthographic, 340 m round the car, normal-offset bias), the
  sky, the ground (the city's paving worked out per pixel from the 15 districts' seeds and grids: asphalt where two
  sheets cross, with the centre line, edges and stop lines; the high streets, read from an R8 texture of grown flux
  (`roadTexture`), darker with a double centre line, a red bus lane and closer lamps; the avenues (`avenueSegments`)
  with setts verges and trees; slabs on a sheet; lawn on a plot; a setts square with a basin at every centre; the land
  from fly.js's materials past the rim), and the meshes: facades by style and age (`packLook`: each style's own
  materials and bays, soot and grime growing with 2026 − built, shopfronts with lit glazing and a fascia on high-street
  plots, civic buildings in pale ashlar with round-headed windows, far facades drawn as their average), roofs by style,
  cars (paint, glass, lamps). `worldOf` in the shaders is
  scene.js's `world`.
- `js/main.js`: the page. The slicing plane goes through your car's centre and holds its road and (unswung) its
  lane diagonal; it changes only when you turn or swing, and the buildings are re-cut then. The ground is re-laid
  when the plane turns (coarse while turning) or you've gone 60 m. Signal gantries over your road show your axis's
  light. The overlay draws the next crossing's ways out (gold: the one you'll take), the destination with its ana
  offset, and the HUD; the turn pad shows the same exits by direction (right and left across, ana up, kata down);
  the map is heading-up, roads coloured by how far ana or kata of your slice they run.

The traffic is FLY's (`../fly/js/traffic.js`): `drive(tr, car, mode)` makes a car the driven one; `route` finds the
way; `rechoose` applies a changed turn if the car hasn't committed to the crossing. By hand the lights are yours to
keep (red lights run are counted), but you still can't drive into the car ahead.

## DRIVERS ED (`ed/`)

What a car is on a 3D ground, worked out in [`VEHICLE.md`](VEHICLE.md) and made into a page at `/drive/ed/`.

- `ed/js/car4.js` (no DOM):
  - `LAYOUTS`: two drums, trike⁴, octa, box; drum or thin-disc wheels.
  - `stability`: the contacts' hull and the tip angle.
  - `geometry`, `turnAxis`, `wheelHeadings`: the turn's axis line and Ackermann.
  - `step`: the kinematic car; `arc` drives an exact arc, the frame turned in the plane (heading, stick).
  - `MECHS`, `twistPlan`, `twistBy`, `twistedCar`: untwisting in place (VEHICLE.md §7). For each mechanism (skid steer,
    twist bearing, carousel, turntable) each wheel's heading, patch, and slide per radian of twist, sampled over the
    patch with the wheel free to roll; what can push (a wheel's lever about the heading, a hub's grip); sliding energy;
    the turntable's size.
  - `twist`: holonomy against the great-circle path.
  - `bearing`, `pilot`: the instructor.
  - `LESSONS`, `gatesOf`.
  - `part`, `carParts`, `cut`: each part is a product of two convex polygons, cut by the slice facet by facet.
- `ed/js/main.js`: a 2D canvas renderer (painter's order, back faces dropped, every part convex).
  - Design mode: orbit the car, x-ray its hidden wheels, show the footprint with hull, axis and wheel headings.
  - Drive mode: a chase camera on an open lot; the grid is the 10 m sheets of all three ground directions where they
    cross your slice; gates are 4D posts cut by the slice.
  - The sphere of orientation: the windscreen (azimuthal, centred on the heading) and the globe (fixed, with the trail
    and the right and ana arrows).
  - The stick, with keyboard and touch.
  - Twist mode: the 3D ground with ana drawn upward (as the windscreen sees it: right to the right), the car as a box
    with its doors cream and ana side teal, a bay with a cream kerb; tyre marks gold where a wheel rolled, red where it
    slid; per wheel, the way it rolls (gold), where the twist needs it to go (teal), what slides (red). The small view
    looks along the heading, where the twist is a plain rotation. "Drive it" plays P1's cap manoeuvre (`park.js`).
- It reuses DRIVE's `css/drive.css`.
- **STEER** (`ed/steer/`, `ed/js/steer.js`, `ed/js/steer-main.js`): the steering mechanism as a linkage, drawn in
  the 3D ground seen from up.
  - `knuckle` builds the gimbal or the CV joint; `twistOf` measures the twist.
  - `rig` lays out the arms, `ack` blending straight back to aimed at the fixed plate's centre.
  - `plateFor` turns the stick into rack travel; `solve` is Newton on each knuckle's two angles.
  - `fit` finds the best common turn axis; `cost` gives scrub drag and swivel torque; `sweep` covers every stick
    direction.
- **PARK** (`ed/js/park.js`, no DOM): untwisting the car (turning it about its own heading, in place), the research in [`PARKING.md`](PARKING.md), with
  sources in [`refs.bib`](refs.bib). No page yet.
  - `drive` is one exact arc; `run` a list of them; `twistAt` reads the twist and how far the drive is from closing.
  - `follow` steers the heading along a curve on the sphere, landing on each sample, in any gears.
  - `capManoeuvre` is P1's shortest twist with reverse; `bound` is its length.
  - `forwardCurve`, `forwardAlong` and `driveCurve` are P2's forward-only shapes.

## Checks

`node ana/drive/test/park.selftest.mjs` (~1 s): `PARKING.md`'s claims on the car model. The cap manoeuvre closes to
10⁻¹³, twists by θ and has the bound's length. On random loops with random reversing, the twist is the enclosed area.
The isoperimetric inequality holds on random spherical polygons, and the bound is Boscain and Rossi's SO(3)
distance. Forward only, twist goes as size³ and the extra
length as size².


`node ana/drive/test/drive.selftest.mjs` (~13 s): in six slices the cut buildings agree with FLY's `buildingAt` at
29,999 of 30,000 random points (the odd one where three districts meet) with every height right; `world` is
cityPoint to 10⁻¹⁵; cut cars agree with `carAt`; 200 s of autopilot keeps the frame square and the car from jumping
through 8 turns; the four turns at a full crossing are each half across and half ana/kata, and swung 45° two lie in
the slice; both lanes lie in the default slice; the ground under the city is level and the land is fly.js's.

`node ana/drive/test/ed.selftest.mjs` (<1 s): standing (four contacts not in a plane; two drums stand, two discs fall);
a turn at constant lock closes its circle every way the stick points; the twist is exactly 90° for right, ana and
back, and a small loop's twist is its area; Ackermann about the axis line; the cut drum, and which wheels each slice
shows; the instructor completes every lesson in every car. Untwisting: skid steering has no lever on any car; the
two-drum car's bearings untwist it with nothing sliding and its patches unmoved; carousel at 90° rolls every centre true
and at 34° slides cos 34° as far as unsteered; a turntable slides nothing; P1's manoeuvre on this car's own arcs closes
in R·√(θ(4π−θ)).

`node ana/drive/test/steer.selftest.mjs` (~1 s): the linkage closes everywhere; which way each wheel turns; the CV
joint never twists, and the gimbal twists only off the axes; aimed arms beat straight ones in every direction, and a
single or mirrored pair is exact; a drum costs more to steer and to corner than a disc.

## Next

How the city looks: street trees and kerbs on the lawns, street lights as objects, varied roofs and set-backs, a
finer facade vocabulary per district, reflections. The cars driven by OpenGigaflow's policy
([`../fly/TRAFFIC.md`](../fly/TRAFFIC.md)).
