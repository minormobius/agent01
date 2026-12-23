# Moving the anchors on disk 1094

**2,085 of the 2,240 target triangles now fit together.** The new placement retains
all 2,700 oriented triangles of the [previous frame](../README.md), changes the
positions and transverse field, and adds 20 triangles. Of the 17 fans that
became complete, two required moving anchors separated by more than √3.
One closure opened a path for three more triangles at 409.

This is a finite frame with boundary. Its 69 return loops and 12 boundary
components survive the refit. Extending the construction indefinitely in
three dimensions remains open.

| Quantity | Previous | New |
| --- | ---: | ---: |
| Target faces through ring six | 2,065 | 2,085 |
| In ring six alone, out of 1,393 | 1,218 | 1,238 |
| Missing target faces | 175 | 155 |
| Other faces in the frame | 635 | 635 |
| Fifth-rim sites with seven faces, out of 385 | 251 | 268 |
| Fifth-rim sites with six faces | 82 | 67 |
| Complete stars anywhere in the frame | 483 | 500 |

Download [compare.html](compare.html) and open it offline. Both views rotate
together. The viewer starts at 346. Select **Gap** to see the new unit edge,
or **Neighbors** to include the surrounding triangles. Select **Growth at 409**
and then **Test last face** to try the seventh triangle. The trial has its own
color key and never contributes to the count.

## Which obstructions moved?

The newly complete sites are 249, 250, 269, 283, 291, 292, 298, 313, 322,
323, 346, 368, 386, 417, 430, 525 and 608. Sites 283, 298 and 346 bring the
number of closed sites from the original list of 21 geometric exclusions to ten.
The old exclusions applied with the specified older geometry held fixed.

At a one-tip gap, both anchors must lie on the circle of radius √3/2 about
the midpoint of the edge from the site to its tip. The [distance test](../FRONTIER.md)
therefore forces at least one anchor to move by at least half the excess
of the original distance over √3, even after a common rigid alignment.

| Site | Anchor IDs | Earlier span | New span | Lower bound on larger move | Two moves in stored coordinates |
| --- | --- | ---: | ---: | ---: | --- |
| 323 | 823, 824 | 1.80166205 | 1.68450799 | 0.03480562 | 0.23519930, 0.19124556 |
| 346 | 879, 878 | 1.89905057 | 1.73179401 | 0.08349988 | 0.43108220, 0.11294523 |

All entries are in unit edge lengths, rounded down to eight decimal places.
The [verifier](check.py) uses integer arithmetic and stable search IDs. The new
vertices 1976, 2012 and 2013 change row indices in the compact arrays.
The remaining 11 excessive pairs are disjoint. The largest lower bound is
0.12769019 at 447. These bounds apply to completing those specific gaps.

## A local obstruction at 409

The oriented link of 409 grew from (410, 152, 250) to
(410, 152, 250, 1947, 2012, 2013, 1976). The first new face closed 250.
The next three extended the link at 409. The final missing face must be
oriented (410, 409, 1976).

**Claim.** Even moving all three new vertices arbitrarily cannot provide this
face if the following data stay within 0.001 per Cartesian component of the
stored positions and unit directions.

* Positions of 410 and 409, still one unit apart.
* The unit transverse direction at 410.
* Positions of the vertices of (193, 517, 317), (318, 1162, 814) and
  (317, 811, 1918), retaining these three faces.

The claim requires positive projected corners and separation as in the
[construction](../../../papers/p3/paper.pdf). It uses no bound on the
direction at 409 or the rest of the fan.

**Check.** Write $e=P_{409}-P_{410}$ and let $m$ be the edge midpoint.
Choose $v$ perpendicular to $e$ with length $\sqrt{3}/2$ and put $w=e\times v$.
Every possible third point is covered by the two closed semicircles

$$
m\ \pm\ \frac{(1-t^2)v+2tw}{1+t^2},\qquad -1\leq t\leq1.
$$

[The sweep](sweep.py) uses outward-rounded intervals on the paper's
$10^{-24}$ grid. For each interval it proves either a strictly negative
corner determinant at 410 or a strict edge crossing through the interior
of a disjoint face, in one direction or the other. When neither test
succeeds it bisects the closed interval. The cover has 54 leaves, seven
rejected by the corner sign and 19, 18 and 10 by the three obstacles in
the order listed. The partition includes both endpoints of every interval.
The slider draws rounded positions and reports the reason certified for
the selected interval. A successful refit must change some of these data
by more than the indicated tolerance, or change the retained faces.

## The rest of the frontier

The following two checks reuse the [previous interval tests](../frontier.py).
A radius bounds each component of a position in edge lengths and each
component of a unit direction in a common coordinate frame.

* With **all old data** within $10^{-6}$ of this witness, 127 missing
  triangles share a placed edge. An incompatible length rules out 88
  and the circle test excludes 39. Of the other 28, an incompatible
  length excludes a further 15. The 13 left over have no placed edge.
* With **all 103 terminal tips free** and the remaining data within
  $10^{-6}$, none of the 67 one-face gaps can close. At 59 sites the
  site and two anchors suffice. Seven more use collisions with faces
  disjoint from all free tips. The last site, 523, requires a turn test.

For 523 the missing face puts 1974 before 523 in the link at 320.
The two possible points for 1974 come from the unit spheres centered at
523, 1946 and 320. The minus branch in [check.py](check.py) gives a
negative corner at 320. On the plus branch, using the new ray toward 1974
as reference, the ray to 118 is on the negative side and the later ray
to 522 is on the positive side. Positive successive turns would have to
pass a full revolution. Both tests are independent of the other free tips.

## Search and replay

[seed.py](seed.py) generates starting fans. Start the seven rays with a
terminal tip. Rotate the two adjoining rays around their next neighbors,
then intersect three unit spheres to replace the tip. Keep both branches.
Use the face normals to find candidate projection directions, discard
extra windings and rank diverse starts by motion and corner signs.
For a gap with two terminal tips one of the adjoining rays is itself a tip.

The numerical search fitted neighborhoods of increasing graph radius, with
radii up to nine for difficult cases. It penalized edge and tangency errors,
wrong signs, excess turns and intersections. Merging some local fits required
adding their displacements to the updated frame and refitting all vertices.
After closing 250, sampling the new edge 409–1947 gave the first extension
at 409. The next two used further local fits. The sampler reproduces the
local initialization strategy. The archived replay starts at the successful
[numerical candidate](candidate.npz) and omits the randomized optimizer runs.

Run these commands in this directory with Python 3.10 or later and assertions enabled.

    python3 -S check.py > replay.txt
    diff -u run.txt replay.txt
    python3 -S viewer.py --check

The [integer witness](frame.json) and [transcript](run.txt) reuse the
[paper verifier](../../../papers/p3/verify.py). The check includes collapse,
cut labels, the inverse bound, edge and tangent errors, fan order, fold derivative
and all 3,697,840 triangle pairs. As in the preceding refit, the geometry check
reverses row order after the first eight vertices to break ties in the peel.
The arguments converting the bounds to an exact placement and separated
returns are in Sections 4–6 of the draft and await independent review.

For the optional numerical reconstruction, use a disposable copy. The first
command overwrites frame.json and needs NumPy and SciPy. Results of the sparse
solve can depend on the numerical libraries.

    OPENBLAS_NUM_THREADS=1 python3 ../../../papers/p3/reconstruct.py
    python3 -S check.py
    python3 seed.py 323 346 447
    python3 seed.py --latest 409 447 --save starts.npz

Run `python3 -S viewer.py` to rebuild the offline comparison. The optional
`python3 test_viewer.py` checks all 83 comparisons and all 54 intervals at
desktop and phone widths with Playwright and Chromium.
