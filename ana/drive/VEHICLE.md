# CAR⁴ — a vehicle for four dimensions, from the wheel up

DRIVE's cars began as boxes sliding along road lines. This file works out what a car on a 3D ground actually is.
The model is `ed/js/car4.js`, the page that lets you inspect and drive it is DRIVERS ED (`ed/`, ana.mino.mobi/drive/ed/),
and every numbered claim is checked by `test/ed.selftest.mjs`.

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

So **a two-drum "bicycle" does not fall over: in 4D it is a car.** A true 4D bicycle has thin discs and must be
balanced. It leans in two directions at once, which is the habitat's bike (`ana/habitat`, `ride`).

## 4. Steering: the heading is a point on a sphere

A 3D car's heading is a point on a circle, so one steering wheel sets it. A 4D car's heading is any direction in the
3D ground, a point on a **sphere**, with two degrees of freedom. So the car steers with a **stick**: right–left and
ana–kata. The stick's length sets the lock and its direction sets which way the heading turns.

**A turn turns the ground in the plane of the heading and the stick, and holds a line still: the turn's axis.**
- In 3D, a turning car pivots about a point (the instant centre).
- In 4D it pivots about a **line**. That line lies in the plate of the fixed wheels, at R = wheelbase / tan(lock) out
  along the stick's direction.
- Holding the stick still drives a closed circle. The car comes back to where it started, whichever way the stick
  points (checked to 0.15 mm).
- Every car has the same tightest turn in every direction: two drums, 4.5 m.

**Ackermann, one dimension up.** Every wheel must roll round the axis line, so every wheel's heading must be square to
its offset from that line: **all the axle plates must contain the axis.** A point moved along the axis moves with the
same velocity, so:
- wheels spread along the axis need no correction;
- wheels spread across it do.

Steering a box car right, its front wheels ana and kata of each other need the same angle, and those right and left
of each other need different ones (6.8° and 5.0° off at full lock if all four are turned alike). The fixed wheels must
all lie in one plate, or no axis satisfies them all and some scrub. The octa layout has its fixed wheels round the
middle, so its pivot plate runs through the middle: front and rear steer against each other, and it turns in 2.6 m.

## 5. The twist

The ground's rotations that keep up still are 3D rotations: three planes, (forward, right), (forward, ana) and
(right, ana). Steering reaches the first two. **Nothing steers the third**: no wheel turns the car about its own
heading.

Yet the car turns about its heading anyway. Turn right a quarter, then ana a quarter, then back to your first
heading. You face the way you began, but your right now points where ana was (checked exactly: 90°). Your heading
drew a triangle on the sphere enclosing an eighth of it (π/2), and the car's frame came back turned by that solid
angle. A small square of turns twists by its area. This is **holonomy**, the same geometry as a falling cat landing on
its feet or a Foucault pendulum's swing.

For a driver it means three things:
- "Right" is not fixed to the world. It depends on the path.
- Undoing a twist takes a loop the other way round.
- A car can park twisted however you like, though no wheel can turn it in place.

## 6. Seeing it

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

## 7. Next

- Put this car in DRIVE: drums and the stick on CORE⁴'s roads, its own lane in a tube's cross-section.
- Dynamics: load on each contact, the friction ball, a car that slides and rolls over. The kinematic model above is
  the no-slip limit.
- The balanced bike: thin discs and the lean vector, as in the habitat.
- People on foot on the sheets (`../fly/CORE4.md` §8).
