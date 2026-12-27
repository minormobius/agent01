# A traveling reversal on a four-ring infinite strip

27 December 2026 · Computer-assisted proof draft for independent review

[Interactive viewer](https://proofs.mino.mobi/seven/explore/pulse.html) ·
[Screw strip construction](README.md) · [Why reversals matter](obstruction.md)

## Statement

There is a proper embedded strip of unit equilateral triangles in ordinary
space with four complete rings around every vertex of a doubly infinite
spine. In addition, 18 of the 34 fourth-ring types have seven incident
triangles at every index. Its fixed part repeats by a screw motion S of
rise 1/500. Its movable part admits a real parameter tᵢ at **each** index
i in the integers. Every assignment satisfying

    0 ≤ tᵢ ≤ 1,                 tᵢ − tᵢ₊₃ ≤ 242/1000                         (1)

is a proper embedding with all the same edges and faces. The assignments
need no periodicity. Every continuous variation of the parameters respecting
(1) gives a continuous flex.

This bound is close to the limit of this particular rule. Replacing 242 by
243 in (1) admits a specific self-intersection. The result concerns a
particular family of guides on a strip with boundary. Sixteen fourth-ring
types still have incomplete stars. The whole-plane question is open.

## What the rule permits

Write i = 3k + r with r in {0,1,2}. The three residue classes can be
controlled independently. Put

    φ(x) = max(0, min(x, (6 − x)/5)),         t₃ₖ₊ᵣ(s) = φ(k − s − aᵣ).

Each offset aᵣ is arbitrary. The slope of φ is at least −1/5 on each
linear piece, giving (1). As time s runs through the reals, each block
moves from 0 to 1 and back to 0. Only finitely many blocks move at any
one time. Advancing s by one transports the pattern three steps, so
the pulse travels indefinitely. The pulse is a prescribed kinematic
motion. No equation of force or propagation speed is asserted.

There is a second consequence. Choose tᵢ independently in [0.5,0.7].
The largest possible drop is 0.2. These choices can encode **any**
binary pattern of projected reversals, including aperiodic ones.
Interpolating between any two allowed sequences stays in (1) by convexity.

## The fixed structure and the four moving vertices

Use the strip, index convention and exact unit sphere intersections
from [the construction](README.md). In [pulse.json](pulse.json) the
complete fourth-ring types are

    23 24 26 27 28 30 32 39 40 41 42 43 44 45 46 47 48 52.

Compared with the previous 15-type record, this adds 24, 39 and 44 in
a refit of the strip. There are 107 vertex types in layers of sizes
1, 2, 5, 13, 34 and 52. There are 146 faces and 39 complete stars per
step. The checker verifies the links and the inclusion in the abstract
five-ring strip by the same construction as before.

At block i replace the three-integer guide for type 74 by the linear
interpolation from its recorded value to the vector named `target`,
with parameter tᵢ, before dividing by the grid scale. Reconstruct the
points from the sphere equations, then apply Sⁱ. This changes only
types 74, 102, 103 and 104. The only changing faces, numbered from
zero, are 95, 138, 139, 140, 141 and 142. All appearances of changing
types in the face list have relative index zero. Thus no vertex is
assigned two different positions and no edge equation depends on the
parameters of two different blocks. All unchanged triangles and stars
retain their incidence. This is interpolation of a construction input.
The vertex positions themselves follow the exact nonlinear equations.

Use the planar unwinding map U and angular speed ω from the
[area bound](obstruction.md). The signed area Jacobian has the same
sign as

    ( (q−p) × (r−p) ) · (−ωy, ωx, 1)

at a corner (x,y,z) of an oriented noncentral face (p,q,r).
For face 141, with types (48,103,104), the value at 48 is positive at
0.667, negative at 0.668 and strictly decreasing on the full interval.
The other corner values stay positive. A small part of this triangle
therefore reverses in the projection and turns back during the pulse.
The triangle itself stays unit equilateral. The proof applies on the
two sides of the zero and at the zero itself.

## Verifying every parameter sequence

In this directory run `python3 -S pulse.py` with assertions enabled.
The [checker](pulse.py) uses the Python standard library and local
proof modules. It first replays the all-zero embedding, covering
30,769,573 pair representatives. This handles all pairs of fixed
faces. It then rechecks **every** pair with at least one moving face
over its allowed parameters, as follows.

1. On a closed parameter interval normalize the variable to [−1,1].
   A quantity carries an interval for its midpoint value and an interval
   for its derivative with respect to this normalized variable. Add the
   latter multiplied by [−1,1] to the former to enclose the range, by
   the mean value theorem. The product, reciprocal and square root rules
   propagate derivative bounds using the input ranges. All denominators
   inverted and all radicands have positive lower bounds. The base
   arithmetic is the outward integer arithmetic of [check.py](check.py).
   This proves that the construction continues through the interval.
   The same computation certifies the determinant signs and derivative.
2. Enclose each coordinate by an integer center and a rounded-up error
   on the 10¹⁵ grid. Taking the vertical extent over the entire motion
   excludes every offset greater than 1,443. For a moving face against
   a fixed one, test both signs of the offset. For two moving faces,
   test positive offsets and unordered pairs in a single block. This
   covers 2,477,043 pair representatives including box rejections.
   The reduction translates the two blocks simultaneously by a rigid
   motion. It does not assume the parameter sequence is invariant.
3. A single block uses the same parameter for both faces. For different
   blocks compare a rectangle of possible parameter pairs. If the
   positive offset is 3m, the earlier parameter minus the later one
   is at most 242m/1000 by telescoping (1). Discard a rectangle only
   if its minimum drop is strictly larger. All pairs at other positive
   offsets are tested without that restriction.
4. Use disjoint boxes or a strict separating projection on the disjoint
   hulls after all assignments of common labels, as in the [static
   proof](README.md). For an integer direction n the projection error
   is bounded by the dot product of |n| with the coordinate errors.
   If the test is inconclusive, bisect a parameter interval, retaining
   both closed halves. The same-block case bisects the common parameter
   once. The successful replay uses 10,832 subdivisions. No sampling
   or numerical tolerance determines acceptance.

Only finitely many blocks intersect any bounded region, uniformly in
all the parameters, by the same vertical bound. Together with the
face tests this gives proper embeddings. The position of each vertex
is a continuous function of one parameter or is constant. Local
finiteness and affine extension over each triangle give continuity
of the flex.

## How the bound fails

Set t₀ = 0.243 and every other tᵢ = 0. In block 0 take face 142 with
vertices A,B,C of types 48,104,75. Take the edge P,Q of types 104,48
in block 3, belonging to face 141. They have no common labels.
The signs of the oriented volumes ABCP and ABCQ are − and +.
The signs of PQAB, PQBC and PQCA are all +. The segment therefore
pierces the interior of the face, as verified by the interval checker.
This is a counterexample to a larger universal allowance. Individual
larger drops may still work.

## Finding the fit

The search placed temporary points on a circle of radius 5.3 in the
unwound plane, one per boundary edge. Their angles were variables
constrained to advance in order. Auxiliary triangles joined these
points to the actual rim. This moved the order requirement off the
unit faces themselves. The auxiliary points disappear before verification.

With NumPy and CasADi/IPOPT installed, run
`OPENBLAS_NUM_THREADS=1 python3 collar.py` to replay the successful
insertions. [collar.py](collar.py) reproduces the base record on the
search machine. Different solver versions may return different guides.
A change to the type 74 guide was then chosen by searching for a sign
change on face 141. [pulse_view.py](pulse_view.py) exports rounded
positions for display only.

## Three stars that require a different fit

The following additional obstruction applies to **all** the pulse
sequences. Fix the labeled strip in any one of them. The stars at 22,
25 and 29 cannot be completed even individually with the rest of that
strip fixed. This persists under small changes of specified existing
vertices. All candidate faces must still be unit equilateral, and all
given incidences must be retained.

| Star at index 0 | Two exposed edges in order | Existing vertices used | Allowed displacement | Pairs of remaining arcs |
| ---: | --- | ---: | ---: | ---: |
| 22 | 35–22, 22–55 | 21 | 0.000040 | 25,311 |
| 25 | 38–25, 25–58 | 41 | 0.000040 | 6,120 |
| 29 | 73–29, 29–36 | 34 | 0.000015 | 3,358 |

Displacement is Euclidean in units of one edge. The obstruction at
a given star holds if every vertex in its listed support stays within
the given distance of its reference position. No restriction on the
motion of vertices outside that support is used. Run
`python3 -S locks.py` for the vertex types and replay. Each support is
the set of endpoints of the two exposed edges together with the vertices
of the faces specified for those edges in [obstacles.json](obstacles.json).
Each triple gives a block shift, a zero-based face number and a piercing
test. Tests 0–2 take the indicated old edge against the new face.
Tests 3 and 4 take a new edge from the first or second endpoint to
the free apex against the old face.

**Proof.** The link is a path with four edges. Completing it requires a
path of three further edges between its ends. Let A and B be the apices
of the triangles placed on the two exposed edges. The middle triangle
requires |A−B| = 1.

For an exposed edge pq let m be its midpoint. Let u be a perpendicular
of length √3/2 and v = (q−p) × u. The edge is unit, so v is orthogonal
to u with the same length. Every possible new apex has the form

    m + s ((1−t²)u + 2tv)/(1+t²),     −1 ≤ t ≤ 1,     s = ±1.

Enlarge each existing coordinate by the allowed displacement in both
directions, independently. All operations use outward integer intervals.
The denominator of the normalization used to construct u has strictly
positive lower bound. On each arc test for the same strict segment
piercing as in the pulse check. Each of the five oriented volumes is
affine in the free apex. After multiplication by 1+t² its numerator is

    C(1+t²) + s (A′(1−t²) + 2B′t).

Here C is the value of the volume at m, and A′ and B′ are the changes
when adding u and v, respectively. On [l,r] the three quadratic
Bernstein coefficients are obtained by replacing t² by xy and 2t by
x+y at (x,y) = (l,l), (l,r), (r,r). Their interval hull bounds the
polynomial by the convex hull property. Drop an arc only when the
strict piercing signs hold throughout. Otherwise bisect through depth
nine and retain any unresolved arc in full. This procedure never needs
to prove that a retained arc is feasible.

The [checker](locks.py) encloses |A−B|²−1 for the Cartesian product of
the retained arcs. Every enclosure excludes zero. None of the support
vertices is one of the four movable types, so the result holds during
the entire pulse. Applying the inverse screw to a neighborhood at index
i preserves Euclidean distances and gives the identical test there.

**A lower bound on refitting.** The three supports use disjoint sets
of types. In the support of 22 each type occurs at most three times,
and in each of the other two at most four times. A vertex can therefore
serve at most three or four translated copies of its own test. To finish
all three stars across L consecutive indices, at least

    ⌈L/3⌉ + 2⌈L/4⌉

distinct old vertices must exceed their respective displacement bounds.
All lie between six indices before the run and six after it. The
comparison is to the fixed labeled reference in a common coordinate
frame. In particular, a refit cannot finish the fifth band everywhere
by moving only a finite set of old vertices. This gives no obstruction
to more extensive refits or other templates.
