# CAR⁴ — a vehicle for four dimensions, from the wheel up

DRIVE's cars began as boxes sliding along road lines. This file works out what a car on a 3D ground actually is.
The model is `ed/js/car4.js`, the page that lets you inspect and drive it is DRIVERS ED (`ed/`, ana.mino.mobi/drive/ed/),
and every numbered claim is checked by `test/ed.selftest.mjs`.

**On credit.** Much of this is known mathematics in a new setting, and the text says so where it applies. §10 lists
what is known, what we have not found elsewhere, and the references ([`refs.bib`](refs.bib)). The research that
followed is [`PARKING.md`](PARKING.md).

The setting: the ground is three-dimensional (forward, right, ana) and up is the fourth direction. A car rests on
that ground under gravity, as ours rests on a plane.

## 1. Roads were a layout choice, not a law

A vehicle's path is a curve in any dimension: it is in one place at a time and moves forward. What you build for it
is the set of places its body sweeps, its path thickened in its sideways directions. Here that means right **and**
ana, so a road is a **tube** with a 2D cross-section, not a strip.

CORE⁴ makes each road the place where two street sheets cross: a square tube 10 m across. That was a choice. A car can
cross a whole sheet the way it crosses a car park, and you keep it in tubes for the reason you keep it in lanes here:
traffic in every direction across a plane hits itself everywhere. What is special to 4D is the excess. A city's
sheets (the space between blocks) are far bigger than the tubes traffic needs, and that space is the pedestrians'.

Lanes need not sit side by side either. A square tube has room round its centre line to the right, left, ana and
kata, and overtaking can go ana.

## 2. The wheel

**A rotation turns a plane and holds the orthogonal plane still.** In 3D the still part is a line, the axle. In 4D a
wheel spinning in (forward, up) holds the whole (right, ana) plane still: **its axle is a plate.**

So the natural wheel is a **drum**: a disc in (forward, up) times a square in (right, ana). Its rim touches the 3D
ground in a 2D patch (where a 3D wheel makes a line). A slice holding forward and up cuts the drum in a disc, so on
screen a drum looks like an ordinary wheel (the selftest cuts one: 0.90 m tall, as wide as the drum).

The other wheels a 4D engineer might reach for:

- **A thin disc**: the drum with its square shrunk to a tyre's width. It grips sideways in both directions and touches
  the ground nearly at a point.
- **A ball** (a 4-ball): it rolls any way, like a caster, but nothing holds its heading.
- **A duocylinder** (a disc × a disc): it rotates in two planes, but only (forward, up) rolls on the ground. The other,
  (right, ana), spins it in place.

**Friction doesn't change.** Coulomb friction is μ times the load, whatever the shape of the contact. Grip in a
volume of ground is grip on a surface, and the friction circle becomes a friction **ball** of the same radius in the
three ground directions.

## 3. Standing up

A car stands when its contacts surround the point under its centre of mass. On a 2D ground that takes three contacts
not in a line. On a 3D ground it takes **four not in one plane**: three contacts always lie in a plane and enclose no
volume (checked).

How far a car can lean before it tips is atan(margin / height of the centre of mass). Here margin is the shortest way
from the point under its weight to the edge of its footprint's convex hull. Measured, with the centre of mass 0.85 m
up:

| layout | wheels | on drums | on thin discs |
|---|---|---|---|
| two drums | front and back, each as wide as the car | **43°** | 5° (falls) |
| trike⁴ | one steering in front, a triangle of three behind | 31° | 20° |
| octa (six) | a pair along each ground direction | 50° | 43° |
| box (eight) | the corners of a box | 54° | 50° |

The trike⁴ does worst, and only partly because its weight sits between one front wheel and three rear ones. The
standard fact behind it: the inradius of a regular simplex is 1/n of its circumradius, but 1/√n for a cube or
cross-polytope. That is 1/2 against 0.71 on a 2D ground, and 1/3 against 0.58 on a 3D one. The fewest wheels pay more
for it in every extra dimension.

So **a two-drum "bicycle" does not fall over: in 4D it is a car.** A true 4D bicycle has thin discs and must be
balanced. It leans in two directions at once, which is the habitat's bike (`ana/habitat`, `ride`).

## 4. Steering: the heading is a point on a sphere

A 3D car's heading is a point on a circle, so one steering wheel sets it. A 4D car's heading is any direction in the
3D ground, a point on a **sphere**, with two degrees of freedom. So the car steers with a **stick**: right–left and
ana–kata. The stick's length sets the lock and its direction sets which way the heading turns.

**A turn turns the ground in the plane of the heading and the stick, and holds a line still: the turn's axis.**
(This is Chasles's theorem: a rigid motion of 3D space is a screw about a line. The fixed wheels forbid sliding
along the axis, which would be sideways for them, so a car's motion is a pure rotation about it.)
- In 3D, a turning car pivots about a point (the instant centre).
- In 4D it pivots about a **line**. That line lies in the plate of the fixed wheels, at R = wheelbase / tan(lock) out
  along the stick's direction.
- Holding the stick still drives a closed circle. The car comes back to where it started, whichever way the stick
  points (checked to 0.15 mm).
- Every car has the same tightest turn in every direction: two drums, 4.5 m.

**As a control system, this car is already in the literature.** Position, heading and stick make it the 3D Dubins
car (forward only, curvature bounded [sussmann1995dubins3d]) or the 3D Reeds–Shepp car (with reverse
[duits2018reedsshepp]). The published versions keep position and heading and drop rotation about the heading. Our
car keeps its whole frame, which is the subject of §7 and `PARKING.md`.

**Ackermann, one dimension up.** Every wheel must roll round the axis line, so every wheel's heading must be square to
its offset from that line: **all the axle plates must contain the axis.** A point moved along the axis moves with the
same velocity, so:
- wheels spread along the axis need no correction;
- wheels spread across it do.

Steering a box car right, its front wheels ana and kata of each other need the same angle, and those right and left
of each other need different ones (6.8° and 5.0° off at full lock if all four are turned alike). The fixed wheels must
all lie in one plate, or no axis satisfies them all and some scrub. The octa layout has its fixed wheels round the
middle, so its pivot plate runs through the middle: front and rear steer against each other, and it turns in 2.6 m.

## 5. The steering mechanism

§4 says what the wheels must do. This section says what makes them do it. The model is `ed/js/steer.js`, the page
is STEER (`ed/steer/`, ana.mino.mobi/drive/ed/steer/), and the checks are `test/steer.selftest.mjs`.

**Steering never involves up.** Every steering motion is a rotation of the 3D ground, so the whole mechanism lives
in the ground. Seen from up, a 4D car's steering is a 3D machine, and STEER draws it as one, with ana as the screen's
vertical.

**The kingpin.**
- A 3D wheel steers by turning forward toward right. That rotation holds the vertical line still, so a pin (a
  cylinder bearing) carries it.
- A 4D wheel must also turn forward toward ana, and any direction between.
  - Turning toward right holds the (ana, up) plane still. Seen from up, that is a pin along ana.
  - Turning toward ana holds (right, up) still: a pin along right.
  - Turning between holds a plane between.
- No one fixed pin serves every direction. What does is a ball in the 3D ground, stretched along up: a joint that
  swivels any way within the ground and cannot tip.

**That joint has three ways to turn, and steering wants two.** The third turns the knuckle about its own heading.
There are two ways to deal with it:

| joint | how it is built | twist |
|---|---|---|
| **gimbal** | an outer pin along ana carrying an inner pin along the ring's right, like a camera mount. Two real hinges. | They don't commute, so the knuckle twists about its heading: 2.6° at 17° + 17°. Measured over every direction of the stick at 80% lock on the box car, it is **zero steering straight right, left, ana or kata** and peaks at 5.7° on the diagonals. This is the holonomy of §7, inside the steering. |
| **constant-velocity** | a ball that swings straight toward the stick, as a CV joint does on a drive shaft. One more mechanism. | Zero, every way. |

A thin disc doesn't care about twist: its patch is nearly a point. A drum does, because a twisted patch lies partly
across the turn (§6).

**The linkage.**
- A 3D knuckle has one way to turn, so one tie rod sets it.
- A 4D knuckle has two, so its arm's end must be held in two directions. In STEER it rides in a slot of a **tie
  plate**: free fore and aft, held right–left and ana–kata.
- The plate is moved by **two crossed racks**, one along right and one along ana, each driven by a pinion geared to
  the stick. Neither rack can be bolted to the plate: the plate moves both ways, and a rack carried sideways would
  leave its pinion. So it is a **cross-slide**. Each rack slides only along its own axis, past a pinion that never
  moves, and pushes the plate through a post fixed to the plate's edge, running in a cup on the rack. The right
  rack's cup lets the post ride along ana, and the ana rack's lets it ride along right (STEER's selftest holds every
  pinion's mesh and every post in its cup, over every stick direction).
- The plate moves against the stick, so arms reaching back turn the front wheels with the stick. Arms reaching
  forward, as on the octa's rear wheel, turn theirs against it.
- The linkage is solved exactly: Newton on each knuckle's two angles. It closes to 10⁻¹³ m in all four cars, both
  joints, every stick position (checked).

**The driver's end** needs two axes. The choices are:
- a joystick, as here;
- a yoke: turn it for right–left, push and pull for ana–kata, as a pilot steers two axes;
- a steering ball turned in the hands, the sphere of orientation held.

**Ackermann, measured.** Take the box car's four front wheels on one tie plate, at 80% lock, over every direction of
the stick:

| arms | worst wheel off the turn |
|---|---|
| straight back | 3.6–5.1° |
| aimed at the centre of the fixed wheels' plate (the 3D rule) | **1.6–2.2°** |

The aimed arms do better in every direction. The error is a four-leaf clover, worst on the diagonals. A single steered
wheel is exact, and so is the octa's front and rear, which mirror each other.

## 6. What wheels cost

**A rigid drum scrubs in every turn, not only when steered.**
- In a turn, points further from the turn's axis must travel faster. A drum has one spin rate, so the part of its
  patch spread across the turn drags sideways.
- The part spread along the axis costs nothing. But the stick can point any way, so some turn always runs across a
  drum's width.
- Fully sliding, the drag is about μ·width/4R of the load. At R = 10 m and μ = 0.9 that is 3.6% of the weight for
  the two-drum car's 1.6 m drums, 1.1% for the box car's drums, and 0.4% for thin discs. Rolling resistance is about
  1%.
- STEER also counts the slide of any wheel off its ideal heading. Measured on the two-drum car at 80% lock: drums
  scrub 5.3% of the weight, discs 0.5%.

**Steering effort** is μN times the patch's mean distance from the joint's still plane. Swivelling the two-drum car's
front drum at a standstill takes **2,350 N·m**, against 364 for a thin disc (1,200 kg, weight shared evenly).

**So §3's table needs reading with this in mind.** Standing up never needed wide wheels. It needs contacts spread
around the point under the weight. The efficient 4D car is **thin discs at the corners of a box or an octahedron**: it
stands at 43–50° and scrubs a tenth as much. A wide drum earns its place only where a narrow base must not tip.

If you want a drum's footprint without its loss:
- **A split drum**: a row of thin discs on one plate axle, each free to spin, like dual wheels. Cornering is free;
  swivelling still drags.
- **A crowned tyre**, rounded in both sideways directions, which keeps the patch small.

## 7. The twist

The ground's rotations that keep up still are 3D rotations: three planes, (forward, right), (forward, ana) and
(right, ana). Steering reaches the first two. **Nothing steers the third**: no wheel turns the car about its own
heading.

Yet the car turns about its heading anyway. Turn right a quarter, then ana a quarter, then back to your first
heading. You face the way you began, but your right now points where ana was (checked exactly: 90°). Your heading
drew a triangle on the sphere enclosing an eighth of it (π/2), and the car's frame came back turned by that solid
angle. A small square of turns twists by its area. This is **holonomy**, the same geometry as a falling cat landing on
its feet or a Foucault pendulum's swing.

None of this is new. The car's frame is the **rotation-minimising (Bishop) frame** of its path, with the stick as the
curvature vector [bishop1975frame]. The frame's turn round a closed loop is the area enclosed by the path's tangent
indicatrix, which is the twist–writhe story of DNA and ribbons [fuller1978ribbon]. It is a geometric phase
[montgomery1993cat]. That every pose is reachable is the controllability of a sphere rolling without twisting or
slipping [grong2012rolling].

For a driver it means three things:
- "Right" is not fixed to the world. It depends on the path.
- Undoing a twist takes a loop the other way round. How long a loop: with reverse it is R√(θ(4π−θ)), a heading circle driven forward, reverse, forward, reverse by quarter (the twist-only distance is
  Boscain and Rossi's on SO(3) [boscain2008kp]). Forward only, which we found nowhere, it is more than a full circle, about R(2π + 3.2·θ^(2/3)) (`PARKING.md`, P1 and P2).
- A car can park twisted however you like, though no wheel can turn it in place.

### A mechanism that twists (2026-12-18; measured on DRIVERS ED's kinematic model, `ed.selftest` 7, and drawn in its twist mode)

The twist turns the (right, ana) plane and holds (forward, up) still, so up stays up: it is about the heading, like a
roll, but flat on the ground, like a yaw. Mechanically it is the second kind. The question is what pushes the ground
the right way.

- **Driving and braking wheels can't do it.** A force along the heading, at an offset p, turns the car in the plane of
  p and the heading: a yaw. Twisting needs a sideways force, in (right, ana), at a sideways offset. So a tank's skid
  steer, any mix of wheel speeds, reaches the same two rotations as the stick and never the third. (Measured: every
  wheel's lever about the heading is 0 m on all eight cars.)
- **Wheels on the heading line can be the pivot.** The twist holds still the line along the heading under the centre
  of mass, so a contact centred on that line need not move. The two-drum car has both its drums there. Give each hub a
  **twist bearing**, a turntable in the drum's axle plate (the (right, ana) plane), and the drums stand still on the
  ground while a motor turns the body between them. Nothing rolls and nothing slides; the footprint and the point
  under the weight don't move, so the 43° tip margin holds throughout. This is the duocylinder's second rotation
  (§2), the one that "spins it in place", put to use with the body spinning instead of the wheel. Measured: through a
  quarter turn the drums' patches don't move in the world, and their grip holds 6,469 N·m against the hub motors. On
  any car with wheels off the line, bearings alone leave those wheels dragged sideways: 11.2 kJ of sliding a quarter
  turn on the trike⁴, 11.6 on the octa, 22.4 on the box car (μ 0.9, 1,200 kg, load shared evenly).
- **Wheels off the line must roll round it: carousel steering.** A wheel at offset p from the line must move along Jp,
  p turned a right angle within (right, ana). So it steers a full 90°, to roll square to p, and its axle plate then
  holds the heading line, which is the Ackermann rule of §4 with the twist's line as the axis. On the box car every
  wheel steers to a diagonal between right and ana. Heavy-load transporters (SPMTs) have this mode and call it
  carousel [spmt]; Hyundai Mobis's e-Corner car does it with 90° wheel modules, along with crab driving, all wheels at
  90°, which is the sideways shift without the parking manoeuvre [ecorner]. The 4D knuckle needs 90° of lock toward
  any direction in (right, ana), against the 34° of DRIVERS ED's car (`car4.js` LOCK). Measured: at 90° every wheel's
  centre rolls true; the patch's width still scrubs, as in any turn (§6), 1.4 to 1.9 kJ a quarter turn on drums and
  0.4 to 0.6 on thin discs. At 34° the wheels slide cos 34° = 0.83 as far as unsteered ones: steering short of 90° is
  almost no help.
- **Or the ground does it.** A car turntable one dimension up is a cylinder in the ground (a disc in (right, ana)
  times a length along the bay) turning about the bay's long axis. A lifting foot under the middle with a twist
  bearing, Brooks Walker's 1938 parking fifth wheel one dimension up [walker1938], is the same thing carried aboard.
  Nothing slides; the cylinder must reach 1.1 m from the bay's axis for the two-drum car and 1.7 m for the box car.

Without any of these, the cost is P1's manoeuvre: a quarter twist at the two-drum car's 4.53 m turning radius takes
R·√((π/2)(4π − π/2)) = 18.8 m of forward, reverse, forward, reverse (driven on the same car's arcs, it closes to 10⁻⁶ m).
So the cheap answer is the two-drum car with twist bearings: the one layout whose wheels all sit on the heading line.

## 8. Seeing it

You see the slice through the car that holds forward, up and one lateral direction. That lateral is right turned
toward ana by the **swing**. Wheels off the slice are invisible:
- the box car shows **none** of its eight wheels in the centre slice, and four when swung 45°;
- the octa shows 4 of 6;
- the two-drum car shows both at every swing.

DRIVERS ED's x-ray draws the hidden wheels dashed, teal ana of the slice and rose kata.

**The sphere of orientation** has two faces:
- **The windscreen**: the driver's whole sky, an azimuthal map centred on the heading, with right to the right, ana
  up, and the rim directly behind. Push the stick toward a dot and the heading moves onto it. This is how you steer to
  a gate you cannot see.
- **The globe**: the sphere held still. The heading moves over it carrying its right and ana arrows, and the trail it
  leaves is the loop the twist measures.

## 9. Lanes, parking and crossings

§1 called a road a tube. This section counts what the tube holds. The model is `../dice/js/lanes.js` (no DOM), the
checks are `../dice/test/dice.selftest.mjs`, and the widget is DICE (`../dice/`).

**A lane is a line, so a road is a bundle of lines.**
- A cross-section through a road is a map of its lanes. In our world it is a segment, with lanes side by side. Here
  it is a plane, (right, ana), with lanes laid out across it.
- **Both cross directions are horizontal.** Up is the fourth direction, so every point of the cross-section is ground:
  nothing stacks and nothing needs a bridge. Straws in a 3D pipe would need flyovers; 4D lanes don't.

**Square cars, square lanes.**
- A 4D car can't be thin either way across, or it tips (§3). Its cross-section is about square: the box car is
  2.4 m by 2.4 m.
- Squares tile a square tube exactly. With a lane pitch of about 3 m, a tube of side W is an n × n grid of lane cells,
  n = ⌊W/3 m⌋.
- Round cars in round tubes would be the straws problem proper: unit circles in the smallest circle. Its optimum
  radii are irregular: 1, 2, 2.15, 2.41, 2.70, then 3 for both 6 and 7, then 3.30 and 3.61, in half-pitches. The
  density only nears the hexagonal 0.907 for big tubes (checked: each optimum admits its configuration). Square cars
  make it a non-problem.

**Parking is the sheath.** A 3D street's kerb is two lines; a tube's kerb is the surface round it. So the whole outer
ring of cells parks, and the core drives:

| tube | grid | parked rows | lanes |
|---|---|---|---|
| 9–10 m | 3 × 3 | 8 | 1, one way |
| 12 m | 4 × 4 | 12 | 4, two each way |
| 15 m | 5 × 5 | 16 | 9 |
| side W | n × n | 4(n − 1), ∝ W | (n − 2)², ∝ W² |

- A 12 m street here has 2.2 parking spaces a metre and 4 lanes. A 12 m street of ours has 0.36 and 2. That's **six
  times the parking**.
- Every space is next to a lane, the corners diagonally. A 4D car changes lane any way across, because its stick
  points any way in (right, ana) (checked).
- A residential street is a 3 × 3 tube: one lane through, parked cars all round it. CORE⁴'s 10 m tubes are this size.
- Parking grows with the perimeter and lanes with the area. A narrow tube is mostly parking (8 : 1 at 3 × 3) and a wide
  one mostly lanes, so residential streets want to be narrow tubes and arterials wide ones.
- Opposing traffic splits the core across a plane through the tube's centre: the centre line becomes a centre plane.
  You can overtake four ways.
- A lane change doesn't twist the car. The heading goes out and back along one great circle, enclosing no area
  (§7, `PARKING.md`).

**Crossings need no lights for through traffic.** This is the biggest difference.
- In our world an east–west lane and a north–south lane always meet. Every crossing conflicts, so a junction needs
  signals or a bridge.
- Here an x-lane is a line (y = a, z = b) and a y-lane is (x = c, z = e). They meet **only if b = e**. Lines in 3D
  space generally miss each other.
- So lay the lanes out so that they never share the coordinate that matters. x-lanes take z from one half of the
  core, and y-lanes from the other. x-lanes take y from one half, and z-lanes from the other. y-lanes take x from one
  half, and z-lanes from the other. Through traffic on all three axes then **passes through the same junction at full
  speed, with no lights and no bridge**.
- **How much:** at most ⌊m²/4⌋ lanes per axis on an m × m core, a quarter of it. The three counts multiply to a
  product of three pairs, each of at most ⌊m/2⌋⌈m/2⌉ (AM–GM). The plan above achieves it (checked by brute force to
  m = 5, the plan to m = 8).
- Signals give each axis the whole core but only a third of the time, less the lost time at each change. A quarter
  of the core flowing continuously is about the same capacity with no stopping.
- **Turning still costs.** To turn, a car shifts into the other axis's half of the core, which is a merge, like a
  motorway slip road, not a crossing. Merges need gaps, not phases. DICE measures what that costs against signals.

## 10. Where this sits

From the 2026-12-09 literature pass. Each source is in [`refs.bib`](refs.bib), with how far it was checked.

| claim here | status |
|---|---|
| the axle is a plate; the drum; drums scrub (§2, §6) | not found in the literature; elementary |
| four contacts not in a plane; tip margins (§3) | standard convex geometry (simplex 1/n, cube 1/√n) |
| a turn is a rotation about a line; Ackermann about it (§4) | Chasles's theorem applied; the multi-wheel rule not found stated for 4D |
| heading on a sphere steered by a 2D stick (§4) | the 3D Dubins / Reeds–Shepp car [sussmann1995dubins3d; duits2018reedsshepp; bae2025reach3d] |
| two-way knuckles, cross-slide, Ackermann error by direction (§5) | not found; engineering, measured here |
| the twist as holonomy (§7) | known: Bishop frame, twist–writhe, geometric phase [bishop1975frame; fuller1978ribbon; montgomery1993cat] |
| every pose reachable | known: rolling without twisting [grong2012rolling; zimmerman2005rolling] |
| the shortest twist in place, with reverse | known without position: the k⊕p sub-Riemannian distance on SO(3) [boscain2008kp]; closing the position at no cost is ours (`PARKING.md` P1) |
| the shortest twist in place, forward only | not found: least total curvature for a given total torsion (`PARKING.md` P2, conjecture) |
| lanes as a square grid; parking on the sheath; crossings without lights (§9) | not found; the conflict-free bound is elementary |
| a 3D car that steers only by rolling | steerable needles [webster2006needle], the 4D car's opposite |
| 4D vehicles at all | forum speculation (a two-axis steering control) [higherspace4dcars]; none in games [codeparade2024golf] |

## 11. Next

- Put this car in DRIVE: drums and the stick on CORE⁴'s roads, its own lane in a tube's cross-section.
- Dynamics: load on each contact, the friction ball, a car that slides and rolls over. The kinematic model above is
  the no-slip limit.
- STEER's next parts: the CV joint's own mechanism, the gimbal with twist taken up by a third link, split drums, and
  an arm geometry that beats the 3D rule on the diagonals.
- The balanced bike: thin discs and the lean vector, as in the habitat.
- People on foot on the sheets (`../fly/CORE4.md` §8).
