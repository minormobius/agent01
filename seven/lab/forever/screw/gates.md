# Sixteen two-triangle gaps on an infinite strip

27 December 2026 · Computer-assisted proof draft for independent review

[Inspect the collisions](https://proofs.mino.mobi/seven/explore/gaps.html) ·
[Construction and exact coordinates](README.md) · [A lower bound on shadows](shadow.md)

## Result

There is a proper embedded strip in three-space of unit equilateral
triangles with four complete rings around a doubly infinite spine.
Of 34 fourth-ring vertices per screw step, 18 have seven incident
triangles and **every other one has five**. There are 167 face orbits
through the partial fifth band. The complete width would have 199.
Exactly 16 vertex orbits are missing, each incident to two missing faces
of this band.

No one of these gaps can be filled in place, even at just one index.
Both roots for each missing vertex cause strict intersections. This
persists under small changes of the old positions. More quantitatively,
finishing all 16 stars at each of L consecutive indices requires at
least the following numbers of distinct old vertices to move.

| Displacement strictly greater than | Minimum count | Independent tests |
| ---: | ---: | --- |
| 0.0005 | 10L | 22, 29, 33, 34, 35, 37, 38, 49, 51, 54 |
| 0.002 | 9L | 22, 29, 33, 34, 35, 37, 38, 49, 51 |
| 0.005 | 6L | 33, 34, 35, 36, 37, 49 |

These bounds hold simultaneously. Their counts can overlap. The
comparison is with the labeled fit in a common coordinate frame.
The moved vertices counted here lie within the run extended by 600
steps on either side. The refit need not have any symmetry. This
argument assumes the old incidences are retained. It permits arbitrary
changes outside the tested sets and does not exclude a larger refit.

## Replay

Run `python3 -S gates.py` with assertions enabled. The standard library
suffices. The [record](gates.json) contains exact guide choices and
indices of puncturing edges and triangles. The [checker](gates.py)
builds the abstract template, replays the interval tests below and
runs the full pair check.

| Rise | Vertices by level | Last offset | Pair representatives | Overlapping boxes by shared vertices 0 / 1 / 2 |
| ---: | --- | ---: | ---: | --- |
| 1/520 | 1, 2, 5, 13, 34, 73 | 1,889 | 52,696,182 | 382,742 / 659 / 206 |

## How it was found

Start with the [18-star strip](pulse.md) at the zero setting. Change
the common fit, keeping the same complete stars. First attach all 11
remaining edge apices, one triangle apiece. Then add one more triangle
at each of the ten unfinished sites whose original fourth-ring degree
was two. At these sites try both choices of which end of the private
chain to retain. Use the temporary [outer collar](collar.py) to help
the numerical search keep the projected boundary ordered. Reducing the
rise helped with the last site, 53. The final record uses rise 1/520.
The old 146-face traveling motion is a different fit. No flex of this
new strip is claimed.

For the exact construction take the full width-five strip and delete
one private vertex at every unfilled site. In the record, `left` and
`right` specify the retained end when there are two private vertices.
At a site with just one private vertex delete that one. The retained
private vertex on the right now has the center and right apex as its
two parents. The topology check verifies every earlier-neighbor list
and every link. Each removal replaces a two-triangle fan at the
boundary by its two exposed spokes. The strip still contains both
entire fourth bands. Use the [integer interval construction](README.md)
and its translated pair separation proof unchanged. The nonzero rise
and finite block height give properness.

## Exhausting the missing positions

At an unfinished center C let P and Q be the ends of its existing
link. The only missing neighbor W must be a unit distance from each
of C,P,Q. The same three-sphere formula used by `choose` in
[check.py](check.py) produces both candidates. Its denominators and
radicands have strictly positive lower bounds even on the enlarged
boxes used below. In particular the three sphere centers are
noncollinear. Subtracting the sphere equations gives two independent
planes and their intersection is a line, so the two roots are exhaustive.

For each root a record [side, u, j, i] selects one proposed face
(C, P or Q, W), using P for side zero. The old face is block face i
translated by j screw steps. For u below three take the directed edge
from corner u to the next corner of the old face and test it against
the proposed face. Otherwise take the edge from proposed corner u−3 to
W against the old face. The [five oriented volumes](locks.py) certify
strict piercing. The two segment endpoints are strictly on opposite
sides of the plane. The other three volumes have the same strict sign,
putting the intersection in the relative interior of the triangle.

The support contains the three sphere centers and just the old edge
or face used for each of the two roots. A piercing segment stays part
of the surface even if the third vertex of its incident old face
moves. Enlarge every coordinate of these support vertices by the tested
radius in both directions before evaluation. This includes all changes
of at most that Euclidean norm. All tests use outward integer intervals.
The record at radius 0.0005 checks all 16 sites, including the six
outside the independent subcollection.

At each radius the checker verifies that **no vertex type occurs twice**
in the union of the independent supports, counting identical labeled
vertices within one support only once. Thus all shifts of these
supports are pairwise disjoint, including shifts of a support against
itself. Apply the inverse reference screw to compare near any index.
This preserves the displacement norm even if the proposed positions
have lost all symmetry. Each support requires at least one displacement
larger than its radius. Counting these distinct vertices proves the
three bounds.

## What to change next

The [shadow bound](shadow.md) places a separate restriction on
one-direction growth. An ordered width seven at this rise needs at
least five face orbits with negative signed area after unwinding.
For the next construction try changes to several old stars together,
allow negative whole faces and check collisions in space. The open
problem concerns the entire {3,7} plane.
