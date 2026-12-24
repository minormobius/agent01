# Site 262 and the last 128 triangles of ring six

**2,112 of the 2,240 target triangles fit together in three dimensions.**
All the oriented faces of the [2,105-face witness](../passage/README.md)
remain in their original order using stable IDs. Six additions gave the [2,111-face fit](prior/frame.json).
The seventh adds a new vertex at site 262. The geometry and field have changed. We make no
claim of continuous motion between fits.

| Site | New tip | Incident triangles before | After |
| ---: | ---: | ---: | ---: |
| 254 | 2016 | 5 | 6 |
| 438 | 2027 | 4 | 5 |
| 464 | 1986 | 5 | 6 |
| 301 | 2053 | 4 | 5 |
| 526 | 2069 | 5 | 6 |
| 350 | 2091 | 4 | 5 |
| 262 | 1981 | 5 | 6 |

Ring six now has 1,265 faces out of 1,393. The full frame includes
635 faces outside the target and has 2,110 vertices, 4,925 edges,
2,747 faces, 501 complete fans, 69 return loops and 12 boundary
components. The unrestricted three-dimensional problem remains open.

See also the [draft on thin covers](THIN.md) for the separate question of
closing a repeating frame without a first-order separation. Its local
input is the star inequality in the periodic-fold draft.

## Interactive comparison

Open the [live viewer](https://proofs.mino.mobi/seven/frame/#gain-262)
or [the generated page](../../../frame/index.html) locally. The file works offline.
The two canvases share viewing direction and zoom and fit independently.
The numbers on the triangles are stable vertex IDs. Coordinates and
intersection segments are rounded for display.

* **Latest gains** opens the latest comparison. First
  comes 262, then the six additions between 2,105 and 2,111. The other entries revisit earlier
  gains. **Close 409** and **Grow 410** show the intermediate checkpoints.
* **Test 251** shows the two collisions below. Choose a Corners entry to
  explore the field-dependent tests on the earlier 2,105-face fit.
* The 385 squares follow the fifth rim in cyclic order. Select one to
  see its fan in the 2,085 and 2,112 fits. Twenty-one sites grew between
  them. At 269 sites the latest fan has all seven faces.

Use the fragments #gain-262, #travel, #crossing-251, #test-251 and #rim-410 to
open those views directly. The URL changes when the selected site changes.

## How far must the sheet move?

Every realization of the canonical six-ring disk must move **at least 52
existing vertices by more than a quarter of an edge** relative to this fit.
We compare corresponding stable IDs after any rigid alignment, using Euclidean
distance from the rational positions in [frame.json](frame.json). This bound
requires only unit lengths. It allows self-intersections and imposes no
conditions on the direction field or any intermediate motion.

At [site 262](https://proofs.mino.mobi/seven/frame/#gain-262) the new triangle
is $(262,2023,1981)$. Closing the fan calls for $(262,1981,429)$. Thus 2023
and 429 must lie on the circle of radius $\sqrt{3}/2$ about the midpoint of
the common edge, in its perpendicular bisector plane. Their stored distance
is about 1.856079. **One of 429 and 2023 must move more than 0.062013**,
even if 262 and 1981 move freely.

[Explore the bounds](https://proofs.mino.mobi/seven/frame/#travel). Each row
is a separate lower bound. The last column ignores every pair incident to
a vertex used in only one current triangle.

| Movement greater than | Vertices required to move | Excluding single-triangle tips |
| ---: | ---: | ---: |
| 0.01 | 87 | 14 |
| 0.04 | 83 | 10 |
| 0.06 | 80 | 7 |
| 0.10 | 73 | 3 |
| 0.25 | 52 | 0 |
| 0.50 | 10 | 0 |

**Proof.** Scan all target edges, including missing ones, and all pairs
of triangles sharing a target edge. Retain endpoint pairs or opposite
corner pairs with both IDs already present. For a stored distance $d$,
the sum of the two movements is at least $|d-1|$ on a target edge and
at least $d-\sqrt3$ for opposite corners. This is the triangle inequality
and the circle argument above. The [checker](travel.py) rounds these lower
bounds down to integer millionths using integer square roots. For a positive
integer gap $g$, record $w=\lfloor(g-1)/2\rfloor$. At least one endpoint
must move strictly more than $w$ millionths.

This gives 147 pairs. In each connected component and for every $k$,
try all choices of $k$ vertices to remove. Minimize the largest weight
among the remaining pairs, taking zero for an empty set. Removing the
$k$ vertices with largest actual movements leaves a pair of at least that
weight whenever the minimum is positive. This proves the lower bound on
the $(k+1)$-st movement. Combine the counts across disjoint components.
The viewer plots those sorted lower bounds.

Separately, choosing disjoint pairs of maximum total weight shows that
the **sum of the movements exceeds 53.585338 edge lengths**. The recursion
either leaves the least ID unused or pairs it with one remaining neighbor.
Since the pairs are disjoint, their doubled weights can be added.

## A position-only obstruction to closing 251

The missing triangle (410, 1977, 251) would close site 251 and add a sixth
face at 410. On the [previous fit](../passage/README.md) we excluded
nearby closures using projected corner signs. The following argument
on the new fit uses only positions, unit lengths and separation.

**Claim.** Keep each coordinate of the eight vertices 251, 410, 1829,
1976, 2014, 189, 507 and 311 within 0.016 of the corresponding stored
coordinate in the [new frame](frame.json). Retain the triangles in the
table below and the unit edges from 251 to 410 and 1829. No choice of
position for 1977 closes 251 while preserving separation. The claim allows
arbitrary velocity directions and arbitrary changes to the other positions.

**Proof.** Let $O=X_{251}$, $u=X_{410}-O$, $v=X_{1829}-O$ and
$p=X_{1977}-O$. The existing face (251, 1977, 1829) and the proposed face
force $|p|=1$ and $p\cdot u=p\cdot v=1/2$. The two unit vectors $u,v$
have inner product $c=1-|X_{410}-X_{1829}|^2/2$. In the nondegenerate
case these equations give the two possibilities

$$
p=\frac{u+v}{2(1+c)}
\ \pm\ (u\times v)\sqrt{\frac{1+2c}{2(1+c)(1-c^2)}}.
$$

Indeed the first term is the unique solution of the dot product equations
in the plane spanned by $u,v$. The unit norm fixes the absolute height
above this plane. The interval check requires a strictly positive denominator
throughout the position boxes. If the numerator becomes negative there is
no solution there. The square root covers the remaining nonnegative range.

| Branch | Triangle forced by the tip | Disjoint face it crosses |
| --- | --- | --- |
| Minus | (251, 1977, 1829) | (410, 1976, 2014) |
| Plus | (251, 1977, 1829) | (189, 507, 311) |

[The checker](obstacle.py) encloses both solutions with the paper's
outward-rounded integer intervals on a $10^{-24}$ grid. In each row
the [strict piercing test](../../../papers/p3/seal.py) finds a segment
of one triangle whose endpoints lie on strictly opposite sides of the
other plane. The three oriented volumes using that segment and the
three successive edges of the other triangle have the same strict sign.
Thus the intersection lies inside the other triangle. Each row uses
disjoint vertex sets, so either choice violates separation.

The same procedure examines other six-face fans with one terminal
tip. Remove every triangle incident to a terminal tip from the pool of
obstacles. The tip of the tested fan may move freely. If the two anchors
are more than $\sqrt{3}$ apart they cannot lie on the same radius
$\sqrt{3}/2$ circle around the site–tip edge. Otherwise try both
branches, accepting an exclusion only when both are blocked. A proximity
filter can discard witnesses and leave a case undecided.

| Maximum change per position component | Distance exclusions | Collision exclusions | Total |
| ---: | ---: | ---: | ---: |
| 0.01 | 11 | 4 | 15 |
| 0.001 | 13 | 20 | 33 |

These counts are lower bounds on the number of blocked sites at the given
radius. The rows overlap. The [transcript](run.txt) gives the two triangles
for each branch. At 0.01 the collision cases are 251, 256, 404 and 579.

## The remaining frontier

With the hypotheses on projection directions from the [draft](../../../papers/p3/paper.pdf),
the [earlier tests](../FRONTIER.md) give two further checks on this fit.
The radius here is $10^{-6}$ per component for each constrained position
and unit direction.

* With all old data constrained, 116 of the 128 missing faces share
  a placed edge. An incompatible length excludes 106 and the circle
  test excludes the other 10. Nine further length exclusions leave
  three unexposed faces undecided.
* With all 114 terminal tips free and other data constrained, all 77
  one-face gaps are excluded. Seventy-one use local tests and six also
  use obstacles disjoint from the free tips.

These are neighborhood results. A larger refit can escape them.

## Search and checks

The search sampled third points around each eligible edge, ranked them
by corner orientation, remaining turn and intersections, and freed
neighborhoods of the trial edge and its obstacles. It widened promising
fits and combined compatible ones before a global sparse least-squares
solve. After adding 301, a pair of rays at 300 projected almost parallel.
Additional signed determinant constraints moved the fit safely past
the verifier's threshold. The same approach combined the triangles at 464 and 350. A further search around
the exposed edge 262–2023 supplied tip 1981. A proposal at 351 failed the global checks and
contributes no face. The replay starts at the successful [numerical fit](candidate.npz)
and omits the randomized trials.

Run in this directory using Python 3.10 or later with assertions enabled.

    python3 -S check.py > replay.txt
    diff -u run.txt replay.txt
    python3 -S build_site.py --check
    node test.mjs

The [integer replay](check.py) uses only the standard library. It checks
the oriented prefix, collapse, cut labels, right inverse bound, unit
lengths, tangency, projected fans, fold derivative and all 3,771,631
triangle pairs. As before the geometry check reverses row order after
the first eight vertices to break ties in the peel. Sections 4–6 of
the draft give the arguments from these estimates to exact placements
and separated returns. They await independent review.

To rebuild the viewer run the build command without --check. The Node
unit test exercises the generated script against small in-memory controls
and pixel buffers. For optional reconstruction with NumPy and SciPy,
use a disposable copy. The first command overwrites frame.json.

    OPENBLAS_NUM_THREADS=1 python3 ../../../papers/p3/reconstruct.py
    python3 -S check.py
