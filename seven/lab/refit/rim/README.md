# Six new tips on disk 1094

**2,111 of the 2,240 target triangles fit together in three dimensions.**
All the oriented faces of the [2,105-face witness](../passage/README.md)
remain in their original order using stable IDs. The six additions each
introduce a new vertex. The geometry and field have changed. We make no
claim of continuous motion between fits.

| Site | New tip | Incident triangles before | After |
| ---: | ---: | ---: | ---: |
| 254 | 2016 | 5 | 6 |
| 438 | 2027 | 4 | 5 |
| 464 | 1986 | 5 | 6 |
| 301 | 2053 | 4 | 5 |
| 526 | 2069 | 5 | 6 |
| 350 | 2091 | 4 | 5 |

Ring six now has 1,264 faces out of 1,393. The full frame includes
635 faces outside the target and has 2,109 vertices, 4,923 edges,
2,746 faces, 501 complete fans, 69 return loops and 12 boundary
components. The unrestricted three-dimensional problem remains open.

## Interactive comparison

Open [the generated page](../../../frame/index.html) locally or use
the 3D frame link at the top of Seven Around. The file works offline.
The two canvases share viewing direction and zoom and fit independently.
The numbers on the triangles are stable vertex IDs. Coordinates and
intersection segments are rounded for display.

* **Latest gains** starts the comparison of 2,105 and 2,111. The first
  six entries cover the table above. The other entries revisit earlier
  gains. **Close 409** and **Grow 410** show the intermediate checkpoints.
* **Test 251** shows the two collisions below. Choose a Corners entry to
  explore the field-dependent tests on the earlier 2,105-face fit.
* The 385 squares follow the fifth rim in cyclic order. Select one to
  see its fan in the 2,085 and 2,111 fits. Twenty sites grew between
  them. At 269 sites the latest fan has all seven faces.

Use the fragments #gain-254, #crossing-251, #test-251 and #rim-410 to
open those views directly. The URL changes when the selected site changes.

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
| 0.01 | 10 | 4 | 14 |
| 0.001 | 12 | 20 | 32 |

These counts are lower bounds on the number of blocked sites at the given
radius. The rows overlap. The [transcript](run.txt) gives the two triangles
for each branch. At 0.01 the collision cases are 251, 256, 404 and 579.

## The remaining frontier

With the hypotheses on projection directions from the [draft](../../../papers/p3/paper.pdf),
the [earlier tests](../FRONTIER.md) give two further checks on this fit.
The radius here is $10^{-6}$ per component for each constrained position
and unit direction.

* With all old data constrained, 117 of the 129 missing faces share
  a placed edge. An incompatible length excludes 105 and the circle
  test excludes the other 12. Eight further length exclusions leave
  four unexposed faces undecided.
* With all 114 terminal tips free and other data constrained, all 76
  one-face gaps are excluded. Seventy use local tests and six also
  use obstacles disjoint from the free tips.

These are neighborhood results. A larger refit can escape them.

## Search and checks

The search sampled third points around each eligible edge, ranked them
by corner orientation, remaining turn and intersections, and freed
neighborhoods of the trial edge and its obstacles. It widened promising
fits and combined compatible ones before a global sparse least-squares
solve. After adding 301, a pair of rays at 300 projected almost parallel.
Additional signed determinant constraints moved the fit safely past
the verifier's threshold. The same approach combined the final two
triangles at 464 and 350. A proposal at 351 failed the global checks and
contributes no face. The replay starts at the successful [numerical fit](candidate.npz)
and omits the randomized trials.

Run in this directory using Python 3.10 or later with assertions enabled.

    python3 -S check.py > replay.txt
    diff -u run.txt replay.txt
    python3 -S build_site.py --check
    node test.mjs

The [integer replay](check.py) uses only the standard library. It checks
the oriented prefix, collapse, cut labels, right inverse bound, unit
lengths, tangency, projected fans, fold derivative and all 3,768,885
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
