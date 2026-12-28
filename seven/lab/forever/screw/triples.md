# Three shut folds cannot change the order

28 December 2026 · Draft for independent review

[Four layers and the crossing test](paths.md) ·
[Claude's pleat theorem](https://github.com/minormobius/agent01/blob/d01fbf331d2f7ba25409379ae7ba72040cee0f4d/seven/lab/forever/pleats.md) ·
[Between the pleats](https://github.com/minormobius/agent01/blob/d01fbf331d2f7ba25409379ae7ba72040cee0f4d/seven/lab/forever/halves.md)

## Statement

Take two disjoint embedded copies P and Q of growing patches of the
oriented unit equilateral {3,7} plane, both tending face by face to
the same map L of the entire tiling in space. Allow coincidences and
intersections in L. Pass to a subsequence to stabilize for each face
the side of P on which the corresponding face of Q lies over its
interior. Call this the sign of the face. An edge is a **change** if
the two incident faces have different signs. A fold is **shut** if
in L its two triangles coincide as sets.

**Claim.** At a vertex with three consecutive shut folds the seven
signs agree. Four consecutive shut folds are impossible. This uses
complete stars at both ends of the middle edge.

Consequently the local conclusion of the pleat theorem for corners
with at most two consecutive shut folds suffices for the entire
sheet. In particular the hypothesis excluding three consecutive
shut folds can be dropped in both linked arguments. We prove the
local restriction at the triple without enumeration. At the other
end of its middle edge we use the earlier one-corner result.

## 1. Three local facts

**Only a shut fold can change sign.** Away from the ends of an
edge take a small disk perpendicular to the limiting edge. The two
faces of each copy cut it in a simple bent arc. If the limiting
rays are distinct, the two arcs have ends in the same two disjoint
short intervals of the boundary circle. They cannot cross. Hence Q
is on the same oriented side of P on both legs. This also works
when the rays are opposite. Ignore every other face in this test.

Such side comparisons agree with the face signs. Over any fixed
compact subtriangle of the limiting face interior, for all large
indices the two faces are graphs over its plane and disjoint.
Their order is constant. Comparisons at finitely many interior
points can be made in a common such region, also for points close
to the edge at a fixed positive distance from it.

**Shut folds cannot branch.** At each triangle at most two edges
are shut. Indeed three would give four faces, a center with three
neighbors, all tending to one triangle. View perpendicular to that
triangle and use the disk of radius 1/64 at its center. Eventually
the four faces of P are in a single thin stack, as defined in
[Section 1 of the path proof](paths.md#1-local-geometry). Every two
neighbors must straddle the center face in height, which is impossible
for three neighbors.

**Four consecutive shut folds are impossible.** The five intervening
and end faces would likewise lie in a single thin stack and meet at
one complete star. This violates the four-layer bound. Three
consecutive shut folds give four coincident limiting faces. In
each approximating copy the four are strictly monotone in height
in their chain order by the same crossing test.

## 2. What can happen at a triple

Intersect the limiting star with a small sphere about its vertex,
of radius 1/4 for instance. Use the same sphere for both approximating
stars. For large indices the centers lie inside it, their opposite
edges outside it, and the two curves on it are simple and disjoint.
Each arc converges smoothly to its limiting arc, including its end
tangents. The four consecutive faces at a triple follow

    A → B → A → B → A

on the limiting sphere. The remaining three go A → C → D → A.
The latter form an equilateral spherical triangle with sides of
angular length π/3. Neither C nor D equals B, since that would
give four shut folds in a row. The arcs AB, AC and AD have
distinct bearings. The interior of CD is at
angular distance strictly less than π/3 from A. For the last
assertion normalize a strict convex combination of C and D on
the unit sphere and take its dot product with A. Thus B cannot lie on CD.

A possible crossing of AB with CD also needs exclusion. If it
occurred, the crossing would be transverse, since A does not lie
on the great circle CD. It would persist for a single approximating
star, contrary to simplicity. Thus there is a thin band along AB
and small end disks at A and B, separated from all other arcs
except for the attachments at A.

Read the eight strands across the band from one side to the other.
Write Pᵢ and Qᵢ for the four in each copy, i = 0,1,2,3 in traversal
order. In either copy their transverse order is monotone. One can
read it at the midpoint of AB on a short meridian normal to the
limiting face plane. Over a small disk about that midpoint in the
plane, all four faces are ordered graphs with slopes tending to
zero. The order of intersection with the meridian is the same,
since height minus graph height increases strictly along it.
The same comparison between Pᵢ and Qᵢ gives their face sign,
with the transverse direction reversed for odd i. Disjoint strands
retain their order along the band.

At A the two strands numbered 0 join the two strands on DA, and
the two numbered 3 join those on AC. Since DA and AC leave through
distinct intervals of the end disk, the 0 and 3 groups must be
separated along the band. Otherwise the joining arcs would have
alternating ends. Reverse the reading direction if needed. Both
copies now read 0,1,2,3.

Suppose the middle edge (between 1 and 2) is **not** a change.
The sign comparisons at 1 and 2 are equal, so their transverse
orders are opposite. After exchanging the names of the two copies
we have

    P₁ < Q₁ < Q₂ < P₂.

At A the strands P₁ and P₂ join. Neither Q₀ nor Q₃ can lie
between them, since both must escape the band there. Thus Q₀
precedes P₁ and Q₃ follows P₂. At B each copy joins 0 to 1 and
2 to 3. Noncrossing now forces

    Q₀ < P₀ < P₁ < Q₁ < Q₂ < P₂ < P₃ < Q₃.

For example P₀ before Q₀ would interlace the two 0-to-1 joins.
This order gives equal signs on all four faces. No remaining edge
at this vertex is shut, so all seven signs agree.

As a cross-check, run `python3 -S triples.py`. The [replay](triples.py)
tries all 70 interleavings, both monotone directions for each copy
and both orders at each attachment. It tests only the noncrossing
joins at A and B. Up to reflection and exchange of copies the list
is as follows, numbering the three folds 1,2,3 in traversal order.

| Band order | Changes within the four faces |
| --- | --- |
| PPPQQQQP | 1 and 2 |
| PQQPPQQP | None |
| PQQQQPPP | 2 and 3 |

## 3. The other end of the edge

Suppose there is a change at this triple. Section 2 forces the
middle edge to be a change. Go to its other endpoint W, where the
same edge still separates faces of opposite signs. **Both flanking
folds there are open.** Indeed faces 1 and 2 each already have
two shut edges meeting at the first vertex. Either additional
shut fold at W next to the middle edge would shut all three edges
of that face, contradicting Section 1.

So at W the change is an isolated shut fold. W cannot itself have
a triple anywhere in its star. A triple accounts for all the shut
folds at that vertex by the A,B,A,B,A,C,D description above,
leaving no isolated one. Thus the earlier one-corner result applies
at W. We use just the following implication of step 2 in
[the pleat theorem](https://github.com/minormobius/agent01/blob/d01fbf331d2f7ba25409379ae7ba72040cee0f4d/seven/lab/forever/pleats.md#proof),
including the exclusion of the exceptional walk there.

> In a complete star without three consecutive shut folds, every
> change has another change next to it.

This contradicts the two open flanks. The argument uses the
one-corner implication only at W. It needs no prior bound on
consecutive shut folds elsewhere in the sheet.

## 4. Consequence for the whole plane

Now every change, at both ends, has a neighboring change at the
same vertex. At each end exactly one of its two incident faces
supplies the next change. Two would give a triple at that vertex.
The supplying faces at opposite ends must differ, since otherwise
one triangle would have all three edges shut. Continuing gives a
path of changing edges whose turns alternate. Every triangle on it
has the same limiting image. There can be no cycle, by the nested
separators for alternating turns in
[the path proof](paths.md#3-why-each-path-travels-away). With no
boundary this gives an endless flat zigzag through every change.

It follows by the recentering argument in *Between the pleats*
that either flat zigzags occur within bounded graph distance of
every vertex of L, or one can take a new limit of pairs ordered
everywhere. In the latter case take successively larger balls
free of changes, pass far enough along the approximating sequence
to have a constant sign on each chosen ball, and recenter.
Exchange the copies if needed and use a diagonal subsequence on
finite balls. This gives a new pair sequence with the same order
on every fixed ball eventually. It need not preserve the original
limit map.

This leaves both the dense zigzag case and the analysis of ordered
pairs with shut folds open. Even one very long pleat can have
complete local neighborhoods, as in [the proper strip](packed.md).
