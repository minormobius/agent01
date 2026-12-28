# How many layers can stay joined?

28 December 2026 · Proof draft for independent review

[Interactive stars and bounds](https://proofs.mino.mobi/seven/explore/layers.html) ·
[Lower bound](shadow.md#a-sharper-layer-count) · [Arithmetic](paths.py) ·
[A strip that packs arbitrarily many layers](packed.md)

## Results

Fix a direction in space and a closed disk D of radius r in the plane
perpendicular to it. A **layer** is a face whose orthogonal projection
contains D in its interior. Use the height of its affine graph at the
center of D. For an embedded sheet the layers are strictly ordered
over all of D. A **thin stack** takes layers whose center heights
lie in one interval of length at most r/4. For r = 1/64 that length is
1/256. All lengths are in units of the triangle edge.

* A complete seven-star contributes at most **six** layers, at most
  **four** to a thin stack. Both constants are attained at r = 1/64.
* Within a thin stack, join faces that share an edge. Each connected
  component is a path, possibly a single face. Heights along the path
  are strictly monotone.
* In an embedded graph disk of radius k in the regular {3,7} plane,
  each such path has at most **P(k) = 3 floor(111k/25) + 4** faces.
  The same holds for any collection of layers from this graph disk
  when it is part of a larger embedding.

The [lower bound](shadow.md) grows exponentially. A path cannot carry
all that growth. For example, in **every** direction a hypothetical
radius-30 graph disk needs some D of radius 1/64 with at least
105,821,154 layers. At least 6,890 of those layers fit in one thin
stack, with at least 18 separate paths. In the full list by height
at least 247,224 consecutive pairs cannot share an edge.

There is a difference between the total and one connected path. In
fact a [proper strip](packed.md) with four full rings around a spine can
have arbitrarily many layers in an arbitrarily thin stack. The grand
total for complete graph disks remains the key issue. The upper
bounds here do not rule out an infinite plane.

## 1. Local geometry

At a complete vertex O put the seven unit spokes xᵢ on the unit sphere.
The short arcs between consecutive spokes have length π/3 and form a
simple polygon. This follows by intersecting the embedded star with
a sufficiently small sphere and rescaling. We use the same argument
with a simple chain at a boundary vertex.

Pick a point inside D off all projected edges and distinct from the
projection of O. A projected triangle covering that point has its two
outer vertices on opposite sides of the line through the point and
the projected O. We can choose the point generically. A spoke parallel
to the viewing direction has no incident covering face at O and already
gives the desired omission. Otherwise the side signs cannot alternate
all the way around an odd cycle. This proves six.

### Three consecutive faces

Write a layer as a height function h + g·p in coordinates centered
on D. For layers i and j,

    r |gᵢ−gⱼ| ≤ |hᵢ−hⱼ|,      |nᵢ−nⱼ| ≤ |gᵢ−gⱼ|,

where n = (−g,1)/√(1+|g|²) is the upward unit normal. The first
inequality uses order on D. The second follows by differentiating
normalization along the segment between (−gᵢ,1) and (−gⱼ,1), which
stays at norm at least one.

At two consecutive faces in a star that are layers, the two opposite
vertices project to the same side of the shared projected edge.
Consequently the oriented normals in link order alternate between
upward and downward. Let αᵢ be the smaller angle in [0,π] between
the tangent rays from xᵢ toward xᵢ₋₁ and xᵢ₊₁. It equals the angle
between the two upward normals of these faces. Write

    dᵢ = 2 sin(αᵢ/2) = |nᵢ₋₁−nᵢ|,
    |xᵢ₋₁−xᵢ₊₁| = (√3/2) dᵢ.

Here face i uses xᵢ,xᵢ₊₁. For a thin stack dᵢ ≤ 1/4. The angle
is positive by disjoint face interiors.

**Crossing test.** Consider four successive spokes A,B,C,D′ with
tangent angles α at B, β at C, both strictly between zero and π.
If A,D′ are on the same side of the great circle BC, simplicity forbids

    α < f(β)   and   β < f(α),        f(t) = arctan(2 cot(t/2)).

Indeed the angle CBD′ equals f(β). At B the components of D′
along the tangent toward C and the chosen normal to BC are
sin(π/3) cos(π/3)(1−cos β) and sin(π/3) sin β. Likewise BCA
equals f(α). The strict inequalities place C,D′ on opposite sides
of the great circle BA and B,A on opposite sides of CD′.
The short arcs BA and CD′ then cross in their interiors. For clarity,
the crossing points on the two arcs could otherwise be antipodal.
They cannot be here because their distances to B and C sum to less
than 2π/3, while BC has length π/3.

For three consecutive faces in a thin stack, α and β are each below
π/3, and f(π/3) > π/3. Hence the two successive determinants

    τᵢ = det(xᵢ₋₁,xᵢ,xᵢ₊₁)

have opposite signs. The sign of hᵢ−hᵢ₋₁ is that of τᵢ times the
orientation sign of face i−1. To see this, compare the two affine
heights at the projected third vertex xᵢ₊₁. The sign persists to
the disk center on the same side of the projected edge. Because
both the determinants and orientation signs alternate, the three
heights are strictly monotone.

In particular no face in the thin stack can have three neighbors in
it across its edges. Each pair of them would have to straddle the
face in height by the three-face result at their common corner. Also
every internal face of a path has one higher and one lower neighbor.
This rules out cycles and proves the path assertion for finite sets.

### Five successive faces are impossible at a complete star

Suppose faces 0 through 4 belong to the thin stack. They use spokes
x₀ through x₅. By monotonicity, d₁+...+d₄ ≤ 1/4. Let Z be the
remaining spoke. It has dot product 1/2 with both x₀ and x₅.
At x₀, using |x₁−x₅| ≤ (√3/2)(d₂+d₄), the tangent angle from Z
toward x₁ satisfies

    cos α₀ = (Z·x₁−1/4)/(3/4)
           ≥ 1/3 − (2/√3)(1/4−d₁) > d₁/2.

Thus α₀ is acute, and positive by simplicity. Also

    cos f(α₁) = (d₁/2)/√(4−3(d₁/2)²) ≤ d₁/2.

It follows that α₀ < f(α₁), while α₁ < π/3 < f(α₀).
The crossing test on Z,x₀,x₁,x₂ forces τ₀,τ₁ to have opposite
signs. The same argument read backwards at x₅ forces τ₄,τ₅ to
have opposite signs. So τ₀ and τ₅ have opposite signs.

But the oriented unit normals of faces 0 and 4 have the same
orientation sign and differ in norm by at most 1/4. The absolute
dot product of the first one with Z is (√3/2) sin α₀. To bound this
away from zero also use

    cos α₀ ≤ 1/3 + (2/√3)(1/4) < 2/3.

The absolute dot product exceeds 1/4. Thus the two normals have
the same sign against Z. This is exactly equality of the signs
of det(Z,x₀,x₁) and det(x₄,x₅,Z), a contradiction.

### Five in any arrangement

If five chosen faces do not form one run, every spoke belongs to
at least one of them. Choose a unit direction w at the midpoint
of the height range as follows. Use the gradient of a face on either
side of the midpoint of the extreme heights and interpolate those
two gradients linearly to that midpoint. The ordered gradient
inequality makes this entire piecewise linear interpolation
1/r-Lipschitz. Normalize (−g,1) there to obtain w. Consequently
|w·xᵢ| ≤ 1/8 for every spoke.

Project the unit spokes to the plane normal to w and normalize
their projections. The cosine of any consecutive angle then lies in

    [1/2−1/64, (1/2+1/64)/(1−1/64)].

Each angle differs from π/3 by less than 1/20 radians, by the
derivative of arccos on that interval. The sum of seven signed
angles must be a multiple of 2π. Yet any signed sum of seven copies
of π/3 has distance at least π/3 from such a multiple and 7/20 < π/3.
This proves the thin bound.

## 2. Both local bounds are sharp

Take the vertical direction, projected disk center (1/2,0), and
O at the origin. For t > 0 small set

    a = √(3/(2(1+cos t))),     b = √(1−a²),
    xᵢ = (a cos uᵢ, (−1)ⁱ⁺¹ b, a sin uᵢ).

Consecutive uᵢ differ by t, giving xᵢ·xᵢ₊₁ = 1/2. All these
triangles project over the disk of radius 1/64 for t ≤ 0.22 and
|uᵢ| ≤ 0.66. Indeed their outer vertices have first coordinate
above 0.67, with opposite second coordinates of magnitude above
0.48. The distance of the disk center to either spoke line is
at least 0.24. The xz longitude increases strictly on every short
arc, so this chain is simple.

**Six.** Use i = 0,...,6 and uᵢ = (i−3)t. Choose t between 0.19
and 0.22 with a sin(3t) = 1/2. The endpoint values straddle 1/2
(less than 0.48 and greater than 0.53 by the alternating sine and
cosine series). Now x₀ and x₆ also have distance one. Their closing
arc has second coordinate strictly below −b in its interior, by
normalizing convex combinations. On the chain the second coordinate
stays at least −b, since its endpoint values on each arc are opposite
and the short arc has length π/3. This gives an embedded star.

**Four.** Use i = 0,...,4 with uᵢ = (i−2)t, and let t decrease to
zero. The following explicit closure also gives the viewer samples.
Write z = a sin(2t), let A be the normalized horizontal projection
of x₄, and E its counterclockwise quarter-turn. Put

    h = (1−z)/(2√(1−z²)),    p = h A − √(3/4−h²) E,
    C = (p,1/2),             D′ = (p,−1/2).

The three required dot products x₄·C, C·D′ and D′·x₀ are 1/2.
At the limit x₀,x₂,x₄ coincide and x₁,x₃ coincide. The first
coordinate of p tends to √3/4−1/√8 > 0.
The arc from x₄ to C continues to larger
xz longitudes, and the arc into x₀ comes from smaller longitudes.
Indeed C and D′ have positive first coordinate and respectively
positive and negative longitude bounded away from zero. Those two
arcs miss the chain except at their attachments. The middle closing
arc stays away from the chain by compactness, since at the limit
its E component is strictly negative and the limiting chain has
nonnegative E component.
The three closing arcs retain simplicity by the nondegenerate limiting
triangle. Each face plane on the chain is spanned by two adjacent spokes with
opposite second coordinates. Its slope in the first coordinate equals
the tangent of the mean of their longitudes, by adding the two spokes.
The four heights at the disk center therefore span tan(3t/2), which
tends to zero.

## 3. Why each path travels away

Here we use the abstract tiling. Equip its triangles with the
hyperbolic metric of angle 2π/7, curvature −1. This auxiliary metric
measures progress along the path. The embedding in space still uses
ordinary unit triangles. Write

    c = cos(2π/7),    s = c/(1−c),    ℓ = arcosh s.

The side length ℓ follows from the hyperbolic cosine rule. At each
intermediate triangle of a path the path crosses one edge into that
triangle and another edge going out. Record L or R according to which
endpoint of the entering edge the exit retains, oriented consistently
along the traversal. Three identical turns would traverse five faces
in succession at one vertex. This is impossible by Section 1. An
outer vertex of the graph disk has only two or three incident faces,
so it cannot supply this pattern either.

**Every third edge separates.** Extend the crossed edges to complete
geodesics. Each pair three transitions apart bounds a strip of
hyperbolic width at least

    d = arcosh(c+1/2).

The forward half-planes for these two lines are nested, the later one
inside the earlier. Here is the computation. In the hyperboloid
model with signature (−,+,+), write the triangle just left as a column
of points (X,Y,Z), with YZ the edge being crossed and the order
consistent around the triangle. Its points have squared norm −1
and pairwise inner product −s. The opposite vertex of the next
triangle is U = −X + 2c(Y+Z), by reflection across YZ. The new
ordered triple with the next crossed edge last is

    L : (Z,Y,U)       R : (Y,U,Z).

A forward normal is N = −X+c(Y+Z), since it vanishes on Y,Z and
has negative product with X. Its squared norm is 2cs−1.
After three transitions let (x,y,z) be the coefficients of the
original X in the new triple. The product of the two **unit** normals
is x−c(y+z). The following table uses 8c³+4c²−4c−1 = 0, which
follows by summing seventh roots of unity.

| Turns up to interchange of L and R | (x,y,z) for the displayed turns | Unit normal product |
| --- | --- | --- |
| LLR | (0, 1−4c², −2c) | c+1/2 |
| LRL | (−1, −2c, −4c²−2c) | 2c²+2c−1/2 |
| LRR | (−2c, −4c²−2c, −1) | c+1/2 |

In each case the product is ≥ c+1/2 > 1. Thus the lines are
ultraparallel with distance the inverse hyperbolic cosine of this
product. This standard formula also follows by putting the common
perpendicular on a coordinate axis, where the two unit normals have
coordinates (sinh u, cosh u, 0) for parameters differing by the
distance. The new edge endpoints have negative coefficients y,z,
so are strictly forward of the original line. Reading the path in
reverse puts the original edge strictly behind the new line. Together
these prove nesting.

For a path crossing m ≥ 1 edges, use edges numbered 1,4,7,... .
Distance between a point on the first and a point on the last
selected edge is at least floor((m−1)/3) d, by the nested
separators. Choose endpoints. Both lie within kℓ of the center of
the graph disk by the unit-edge graph definition. Hence the number
of faces m+1 is at most 3 floor(2kℓ/d)+4. Finally ℓ < 1.091 and
d > 0.4919 give the stated P(k). The [rational replay](paths.py)
isolates c between 0.62348 and 0.62350 by its cubic, increasing on
[1/2,1]. It brackets cosh by its positive series with the tail
bounded by a geometric series.

## 4. Counting the breaks

For a graph disk of radius k ≥ 1 take M layers over D. Split their
center heights, within an interval of length 2k, into at most 512k
intervals of length 1/256, assigning ties at cuts consistently.
Each part gives at least its cardinality divided by P(k) paths.
Even just in the most populated interval there are at least
ceil(M/(512k P(k))) paths.

In the list by height, break at interval changes and between successive
layers that do not share an edge. Every resulting run is within a path.
There are at least ceil(M/P(k)) runs. At most 512k−1 breaks came from
interval changes. This proves the lower bound on consecutive non-edge
pairs. They could still meet at a vertex. The count concerns the
chosen layers in the graph disk. It places no restriction on paths
through other faces connecting them elsewhere.

| Graph radius | Required layers somewhere | One path at most | At least this many in one interval | Paths there at least | Non-edge pairs at least |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 20 | 15,740 | 268 | 2 | 1 | 0 |
| 25 | 1,238,964 | 337 | 97 | 1 | 0 |
| 27 | 7,280,508 | 361 | 527 | 2 | 6,344 |
| 28 | 17,723,455 | 376 | 1,237 | 4 | 32,801 |
| 29 | 43,255,738 | 388 | 2,914 | 8 | 96,636 |
| 30 | 105,821,154 | 403 | 6,890 | 18 | 247,224 |

**Upper bounds on the whole count.** Let f be the face count and A
the number of vertices on spheres k−1,k−3,... down to 0 or 1.
Every triangle has one or two of these vertices by the band construction.
At each selected vertex at least one of its seven faces is missing
from a stack, at least three for a thin stack. Counting omissions gives

    M ≤ f − ceil(A/2),     M_thin ≤ f − ceil(3A/2).

These upper bounds are exponential. At radius 30 the first is
21,807,152,690,400, still far above the required 105,821,154.
The open difficulty is bounding the number of separate paths that
can return over the same disk. The lower and upper counts leave
room for an exponential number of such returns.

Run `python3 -S paths.py` with [stack.py](stack.py) in the same
directory to reproduce the arithmetic. The geometric proof above
is independent of the display samples.
