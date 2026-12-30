# Five complete rings along a doubly infinite screw strip

30 December 2026 · Computer-assisted construction for independent review · [Guide record](long_five.json) · [Exact replay](long_five.py) · [Earlier strip](../../README.md) · [The short chord obstruction](antiprism_chords.md)

**Construction.** The five-ring neighborhood of a doubly infinite alternating zigzag of the simply connected {3,7} tiling admits a proper injective placement in three-space, affine on all faces, with every edge exactly one. The shift by one index acts by a screw motion of rise approximately 0.4599015207513081. Every spine vertex has its full five-ring disk. The two outer boundary lines remain unfinished.

The strip attains the three-step squared chord 1+√2 of the square antiprism exactly. It takes the *long* fourth-step choice every time. Thus in the [local obstruction](antiprism_chords.md) the fourth-step condition is essential, even with five complete rings available. That obstruction and this example say nothing decisive yet about growth to arbitrary width.

## 1. Spine and width

Put s=1/√2. Use the [screw construction](../../README.md#2-exact-realization-from-the-records) with

    h² = (1+√2)/(10+√2),    h>0,
    cos θ = −(2+s)/3,       sin θ>0.

Indeed this cosine equals −(1+2h²)/(2(1−h²)). The screw S rotates by θ about the vertical and translates by h along it. Put p₀=(1−h²)(−1/2,−√3/6,0). The squared chord after j steps is

    2(1−h²)²(1−cos(jθ))/3 + j²h².

For j=1,2,3,4 substitution gives 1, 1, 1+√2, 2+4√2/3. Alternatively use cos(2θ)=2c²−1, cos(3θ)=4c³−3c and cos(4θ)=8c⁴−8c²+1 for c=cos θ. The last value exceeds 3.

Use [strip.py](../../strip.py) with build(5), no selected subsets. Start with triangles on consecutive triples of spine indices. Each step adds one triangle at every boundary edge and fills the gap at every old boundary vertex to seven incident faces. There are 1, 2, 5, 13, 34 and 89 vertex types at successive distances from the spine. Thus all **34** fourth-ring types are complete at every integer index. There are 55 full-star types, 89 boundary types, 343 edge orbits and 199 face orbits.

The combinatorial proof in [§1 of the earlier construction](../../README.md#1-abstract-strip) works at this width. In particular the two lines have distinct vertices before quotienting by the shift. The strip is simply connected. With the regular hyperbolic metric the boundary angles are at most 6π/7 and all interior angles total 2π. The interpolated index is Lipschitz and finite index intervals meet only finitely many triangles. Shortest paths develop to hyperbolic geodesics, so development into the tiling is injective. The additional breadth-first check at index zero finds 1, 7, 21, 56, 147 and 385 vertices by ring, 1,463 edges and 847 triangles. Shift symmetry gives the same disk everywhere on the spine.

## 2. Exact positions and separation

Run from this directory with unoptimized Python 3.10 or later.

    python3 -BS long_five.py

There are 143 choices following the spine type. For two earlier neighbors use the guide, divided by 10⁹, to select a direction on the unit-distance circle. For three earlier neighbors use the recorded sign at the intersection of three unit spheres. The guides are not coordinates. The [shared checker](../../check.py) constructs points by the exact circle and circumcenter formulas. Integer intervals with scale 10¹²⁰ enclose every operation, check the denominators and radicands strictly positive and recheck every edge. The only modification to the input convention is the exact radical rise, which is constructed directly in long_five.py.

Every face pair can be moved by one isometry and exchanged to have block indices 0,d with d≥0. Offset 8 is the last one whose vertical intervals can overlap. There are

    199·198/2 + 8·199² = 336,509

pair representatives. The standard check with 10¹⁵ grid units per edge finds 1,755 overlapping boxes with zero common vertices, 804 with one and 254 with two. For every assignment of common vertices to just one side it strictly separates the resulting two hulls. This suffices by cancelling common barycentric weights of any proposed extra intersection. The remaining hulls would have disjoint labels and meet, which is impossible. The positive rise and finite block height give properness.

**Stability.** Independently move every vertex by at most 1/50,000 in Euclidean norm, keeping the abstract faces affine. The resulting map stays injective. Such perturbations need not preserve unit lengths. For this second check the local rounding function chooses the nearest midpoint grid integer at 20,000 units per edge, verifying the whole coordinate interval lies strictly within 0.6 grid units of it. The motion adds at most 0.4 after any common rigid normalization. Thus the checker's one-unit box padding and strict separating margins still suffice. The coarser replay has 1,760, 804 and 254 overlapping boxes by common-vertex count. Beyond offset eight the vertical gap exceeds one coarse grid unit, more than the combined perturbations. The triangles themselves stay nondegenerate by their original altitude.

## 3. Discovery and remaining work

A floating-point search tried angles on the two-parent circles, both signs at three-parent joins, and rejected intersecting translated triangles as each type entered. Traversing the boundary cyclically and restarting from a randomly shortened successful prefix gave four complete rings plus 28 of the 34 fifth-ring extensions. The following changes use type numbers from build(5).

* Added the fans at 39 and 40, reaching 30.
* Refit fourth-ring types 21 and 26 and their descendants. Completed 21, 34 and 26 while restoring all 30 previous fans.
* Refit fourth-ring type 23 and its descendants. Closed 23 and restored the five affected fans at 26, 29, 36, 39 and 40.

Only the final record is used in the proof. The search history, floating-point collision tests and any failed coarser rounding attempts are unnecessary for verification.

The next test is to fill the 89 boundary types of this witness, allowing earlier refits. A method for a whole plane would need a rule that survives indefinitely and controls intersections with all earlier generations. No such rule follows from this finite width.
