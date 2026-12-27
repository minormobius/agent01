# How much shadow must seven triangles cast?

27 December 2026 · Proof draft for independent review

[Strip notation](obstruction.md) · [The two-triangle gaps](gates.md) · [Integer check](shadow.py)

## Results

Count projected area **with multiplicity**, ignoring orientation unless a
sign is specified. Every complete star of seven unit equilateral triangles
in three-space casts area at least √2/4 on **every** plane. The seven faces
can fold arbitrarily close together. The estimate needs neither simplicity
nor a nondegeneracy hypothesis on limits of stars.

There is a stronger aggregate estimate. Any finite patch containing V
complete stars casts area at least πV/18.2 on every plane. Thus a disk
through graph radius k has, in each prescribed direction, some line meeting
at least V/(18.2 k²) face interiors. Here one may take V to be the number
of vertices through radius k−1. Their incident faces are all in the disk,
whose projection lies in a disk of radius k. Integrate the number of
interior hits over that planar disk. For the {3,7} tiling V grows
exponentially.

For the screw family with the [ordered outer rim](obstruction.md#finite-width-and-the-ordered-rim)
this gives two deadlines for reversals.

* At **every** positive rise in the family, a complete width eight with
  this rim condition requires a negative corner somewhere.
* At twist ω ≤ 1/40, a complete width seven with this rim condition
  requires a face with **negative signed integral**. At both recent rises
  1/500 and 1/520 at least **five distinct face orbits** have negative
  signed integral. A microscopic patch of negative sign at one corner
  of an otherwise positive face cannot count toward those five.

These are constraints on hypothetical fits. No width seven is constructed
here. The estimates do not require that a wider strip have an ordered
rim at every intermediate level.

## A direction map on the sphere

For a unit viewing direction w, map each unit spoke x of a star to
another unit vector

    F_w(x) = (4a²−1)x − 2a w,     a = x·w.

The squared norm is one by expansion. For successive spokes x,y with
x·y = 1/2, put b = y·w and j = |(x × y)·w|. Then

    j² = 3/4 − a² + ab − b²,
    |F_w(x) + F_w(y)|² = 4 j² (1+4ab).

The first equality is the Gram determinant. The second follows by
expanding the left side and substituting the first. Define δ at this
corner to be spherical distance from F_w(x) to −F_w(y). Thus
sin(δ/2) = j√(1+4ab). Around the seven spokes take the images under F
with alternating signs, ending at the negative of the starting image.
The path has length at least π. This is where odd valence enters.

For one star, 1+4ab ≤ 4(1−j²), as the difference is 4(a−b)².
Consequently δ ≤ 4 arcsin j for j ≤ 1/√2. On this interval convexity
bounds 4 arcsin j above by π√2 j. For larger j the same linear bound
holds because δ ≤ π. Therefore Σj ≥ 1/√2 and the sum of the seven
projected areas is Σj/2 ≥ √2/4.

## Charging all three corners together

For one triangle and a common unit w the same j occurs at all corners.
At a corner let c be the cosine of the angle between the inward
bisector and the in-plane component of w. When this component vanishes
take any common in-plane direction. Since x+y has length √3,

    1+4ab = 4 [t + (3−4t)c²] / 3,      t = j² ∈ [0,3/4].

Indeed (x+y)·w = a+b and a²−ab+b² = 3/4−t. The three bisectors
are 120° apart. By symmetry and relabeling we can use an angle φ in
[0,π/6] to the nearest bisector line. Set x = √3 tan φ ∈ [0,1].
The three values of c² are

    3/(3+x²),     3(1+x)²/[4(3+x²)],     3(1−x)²/[4(3+x²)].

We use the elementary numerical inequality

    δ₁ + δ₂ + δ₃ ≤ 9.1 j.                                      (1)

Run `python3 -S shadow.py` to check it. For t = 0 all angles vanish.
Otherwise with B = 4[t+(3−4t)c²]/3, y = √(tB), the ratio δ/j
is 2√B times arcsin(y)/y, continued at zero. The last factor is
increasing by convexity. The code covers x by 128 closed intervals
and t by 384 closed intervals of length 1/512. On each it takes an
upper numerator and a lower denominator for c² and upper bounds on
t and 3−4t separately for B. It rounds √B up on a millionth grid
and y² up on a trillionth grid.

For an upper bound on arcsin(y)/y, take an angle u = m/4096 below π/2
whose sine is at least y. The sine polynomial through degree eleven
is a positive lower bound at these grid points by the alternating
series. Its squared value rounded down locates a sufficient m.
Divide u by the same lower bound and round up. If no entry applies,
use π/2 < 1.570797. The maximum upper sum is 9.018774805358.
Thus (1) holds throughout. Summing π per complete star, counting any
unused corners as extra nonnegative contributions, proves the aggregate
area bound since each face projects with area j/2.

## A consequence without screw symmetry

For a proper embedded plane, choose a consistent orientation. In **any**
ambient ball of radius k centered at a vertex let P and Q be the two
unsigned contributions of opposite signs in a fixed direction, clipping
faces to the ball. Then

    P + Q ≥ πV/18.2,       |P − Q| ≤ πk².

The first follows by inclusion of the graph disk. For the second,
properness makes the intersection with the ball locally finite with
only finitely many incident faces. The plane separates space into two
sides by Jordan–Brouwer applied after one-point compactification.
Almost every parallel line is transverse away from edges and vertices.
Along its segment in the ball the crossings alternate, hence their
signed count has magnitude at most one. Integrate over lines. In
particular both contributions must grow exponentially and their ratio
tends to one uniformly in direction. The first estimate holds for
nonproper placements as well. The second uses separation.

## Application to the screw strip

Take the annulus of one wing modulo S⁶ from the [width argument](obstruction.md).
For width k it has V = 3 Σ bᵢ complete stars at levels 1 through k−1.
Put W(p) = (−ωp_y,ωp_x,1), so |W| ≥ 1. For a face with oriented
edge cross product N the **signed** area integral under unwinding is
N·W(g)/2 where g is its centroid. This follows by affine integration.
By the inner rim sign and ordered outer rim, the total signed integral
is at most π(k+1/√3)².

At width eight V = 2958. Use the single-star estimate with w equal
to normalized W at each star center. If all corners have N·W ≥ 0,
the sum of all corner values N·W is at least V/√2. The signed integral
is one sixth of that sum, hence at least 348, whereas the upper bound
is below 232.

For width seven V = 1128. To use (1) with one direction per face take
w at the centroid, again normalizing W. There is a small error when
changing directions between consecutive faces of a star. For fixed x,
the map w ↦ F_w(x) has spherical Lipschitz constant two. In polar
coordinates around x at colatitude θ and longitude unit vector u it is

    F_w(x) = cos(2θ) x − sin(2θ) u.

Meridional speed is two and the parallel scale is |sin(2θ)|/sin θ ≤ 2.
The bound extends over the poles. Along any straight segment the
normalized W has speed at most ω per unit length by |W| ≥ 1.
Two consecutive face centroids are at most 1/√3 apart, since each
is at distance √3/6 from their common edge midpoint. Insert the seven
direction changes, including the last one, in the alternating path
to the antipode. Thus its seven corner angles sum to at least
π − 14ω/√3. By (1) the sum A of the **absolute values of the signed
face integrals** satisfies

    A ≥ 1128 (π − 14ω/√3) / 18.2.

Here j = |N·W(g)|/|W(g)| ≤ |N·W(g)|. At ω ≤ 1/40 this lower bound
exceeds 182 and the signed sum is below 180.5. At ω ≤ 1/250 the
lower bound exceeds 192.7. The two rises in the statement satisfy
this last condition by the arctangent enclosure in `shadow.py`.
For ω ≤ 1/250 each absolute integral is below 0.434 by the radius
bound. The negative contribution exceeds (192.7−180.5)/2 = 6.1,
more than 14 such faces can supply. Each noncentral orbit occurs
three times on this annulus with the same sign, proving the count.

These tests leave open both a reversal-rich construction and a
construction dispensing with the ordered rim.

## A common disk for many layers, even without properness

Here is a geometric constraint for an embedded graph disk through
radius k. Choose **any** viewing direction w. There is a single planar
disk of radius 1/64 above which at least

    M ≥ √2 V / (336 π k²)

distinct faces contain full affine graphs, all strictly ordered on the
whole disk. For each such face the absolute normal component along w
is at least √(2/3)/7. This holds separately for each w. The center
of the planar disk may depend on w and k.

Indeed each complete star selects a face with j ≥ 1/(7√2) by the
single-star estimate. At least V/3 distinct faces are selected. Shrink
each toward its centroid by a factor of two. The projected smaller
triangle has area j/8 ≥ √2/112. Average their indicator functions over
the radius k disk to find a point covered by at least the claimed
number. In space every point of a smaller triangle has distance at least
√3/12 from the sides of its original triangle. Orthogonal projection
restricted to its plane has least singular value |n·w| = 2j/√3, with
n a unit normal. The projection of the original triangle therefore
contains a disk of radius √2/84 > 1/64 around the common point. The
smaller radius ensures interior lifts for all faces. Distinct face
interiors are disjoint, hence their affine heights over the disk cannot
switch order.

Write the ordered heights in coordinates centered at this point as
hᵢ + gᵢ·x. Strict order at every point of the closed disk gives

    |gᵢ₊₁ − gᵢ| < 64 (hᵢ₊₁ − hᵢ).

The sum of the slope differences in norm is at most 128k. Moreover,
for any 2 ≤ m ≤ M, some m consecutive layers span height at the center
at most 2k(m−1)/(M−m+1). Sum all spans of m layers, observing that
each consecutive gap is used at most m−1 times. Over the whole disk
their height span is at most twice this bound, with their slope
diameter at most 64 times the center bound. Taking m of order √M gives
exponentially many layers uniformly close in both height and slope.

This supplies a local target for a growth procedure. It must preserve
a common order on patches of fixed physical radius even when the
spacing becomes exponentially small. Nothing here says that the faces
in a stack are combinatorial neighbors or that their order extends
past the edges.

## A sharper layer count

Using all faces gives a larger count for the same disk radius, with
a weaker transversality guarantee. Let f be the number of faces in
the graph disk. For any prescribed viewing direction and radius r > 0,
one common disk of that radius has at least

    V/(18.2 k²) · max(0, 1 − 3r/μ)²     layers,    μ = πV/(9.1 f).

Each counted face has |n·w| > 2√3 r. As above the layers are strictly
ordered on the closed disk, with slope differences bounded by the
center height gaps divided by r.

To see this, the projected triangle with parameter j contains a
centered ellipse of least semiaxis j/3, the image of its incircle.
For j > 3r take the **open** homothetic copy of the projected triangle
scaled by 1−3r/j about the projected centroid. Any point inside that
copy is the center of a closed disk of radius r strictly inside the
projected triangle. Indeed add the disk by taking convex combinations
of an interior point of the original triangle and points of its
inscribed ellipse with weights 1−3r/j and 3r/j.

Thus the available area of centers per triangle is at least

    H(j) = max(0,j−3r)²/(2j),     H(0) = 0.

This function is nondecreasing and convex. Its derivative starts at
zero on the positive branch and its second derivative there is
9r²/j³. The aggregate bound gives mean j at least μ. Jensen's
inequality now gives total available area at least f H(μ), counted
with multiplicity. Divide by πk² to obtain the displayed bound.

For r = 1/64, [stack.py](stack.py) computes these necessary counts
using rational arithmetic. They concern hypothetical embeddings.

| Graph radius | Complete vertices V | Faces f | At least this many layers |
| ---: | ---: | ---: | ---: |
| 10 | 29,261 | 105,875 | 5 |
| 12 | 200,593 | 725,760 | 20 |
| 15 | 3,599,597 | 13,023,472 | 228 |
| 20 | 442,721,896 | 1,601,782,875 | 15,740 |
| 25 | 54,451,194,337 | 197,006,271,847 | 1,238,964 |
| 30 | 6,697,054,182,281 | 24,230,169,656,000 | 105,821,154 |

The first sphere has size 7, the second 21. The same apex and private
vertex count as in the strip gives sᵢ₊₁ = 3sᵢ − sᵢ₋₁ for i ≥ 2.
Here V counts the center and spheres before k. Euler's formula and
edge incidence give f = 2V + sₖ − 2. After cancellation of π in
the prefactor use π > 3.14159 in μ, then round up to an integer.
The stack location can change with the direction and radius.
