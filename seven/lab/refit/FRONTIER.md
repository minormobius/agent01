# How far must the 2,065-face fit move?

Computational note for independent review · Disk 1094 in three dimensions

The 2,065 target faces and 635 other faces form a finite reference surface with
boundary. A completion in this note retains the indicated vertices and oriented
triangles of the canonical disk. A refit can change their positions. The general
existence question in three dimensions stays open.

**The simplest obstruction is metric.** At 13 sites, closing a fan forces a change
in the distance between two existing vertices, even if we release every terminal
tip. These pairs are disjoint. At site 447 alone, one of the endpoints must move
more than 0.12778 edge lengths. The other tests below also use the projection
directions from the construction.

## 1. A distance test independent of the field

A terminal tip belongs to one triangle of the reference surface. Of the 385
fifth-rim sites, 82 have six incident triangles. At 74 of these, exactly one of
the two gap endpoints is a terminal tip. Write the site as $i$, the tip as $l$,
its other neighbor as $s$, and the other gap endpoint as $t$. In any completion
the triangles with vertex sets $\{i,l,s\}$ and $\{i,l,t\}$ are unit equilateral.
The two opposite vertices $s,t$ lie on a circle of radius $\sqrt{3}/2$ in the
perpendicular bisector plane of the edge $il$. Hence $|s-t|\leq\sqrt{3}$.

Measure displacements from the stored rational positions $p=X/Q$. If
$d=|p_s-p_t|>\sqrt{3}$, the triangle inequality gives

$$
\max\bigl(|p'_s-p_s|,|p'_t-p_t|\bigr)\ \geq\ (d-\sqrt{3})/2.
$$

The bound holds after any common rigid alignment. At 447 the two anchors have
stable IDs 1584 and 274. Their distance is at least 1.98763047. Using
$\sqrt{3}<1.73205081$ gives the strict lower bound 0.12778983.
[The anchor ledger](anchors.csv) uses the floor of $10^8d$ and an upper bound
on $10^8\sqrt{3}$. Divide the two integer distance columns by $10^8$.
The 13 positive rows use 26 different anchors. Thus at least 13 nonterminal
vertices must change position. This conclusion requires neither orientation
constraints nor a collision test.

## 2. What counts as an admissible projection

The remaining claims use the hypotheses of the [frame construction](../../papers/p3/paper.pdf).
At vertex $i$, let $u_i$ be the unit direction of the transverse field.
For every oriented incident face $(i,j,k)$ require

$$
((p_j-p_i)\times(p_k-p_i))\cdot u_i>0.
$$

The projected rays must follow their prescribed cyclic order in a single turn,
with room left at an open fan. Distinct triangles may meet only in their common
subfaces. The tests can discard a placement as soon as one necessary condition
fails. They do not need to impose the velocity equations on candidate new tips.

A radius $r$ means that **each Cartesian component** of each constrained position
and unit direction differs by at most $r$ from $X/Q$ and $V/|V|$, respectively.
Positions are measured in edge lengths. Direction components are dimensionless.
All comparisons use one common coordinate frame. An admissible placement must
also have exact unit edges. Section 4 of the draft explains the correction from
rational centers. The checks here work directly with neighborhoods, so their
conclusions apply to any exact placement in those neighborhoods.

## 3. Every exposed first move is excluded at radius one millionth

The verifier rebuilds the disk and subtracts the oriented faces already present.
Join two missing faces when they share an edge. The 175 remaining faces form
92 paths, including isolated vertices of this adjacency graph.

| Faces per path | 1 | 2 | 3 | 4 | 5 | 7 | 9 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Number of paths | 45 | 29 | 9 | 6 | 1 | 1 | 1 |

Of these faces, 144 share at least one edge with the current frame. Constrain
all old positions and unit directions at radius $10^{-6}$. For 104 exposed
faces, all three vertices exist and some required squared distance excludes 1
throughout the boxes. For the other 40, the proposed tip can move freely.

Let the shared unit edge have midpoint $m$ and direction $e$. Choose $v$
perpendicular to $e$ of length $\sqrt{3}/2$. Both signs together in

$$
y=m\pm\frac{(1-t^2)v+2t(e\times v)}{1+t^2},
\qquad -1\le t\le1
$$

cover the entire tip circle. The checker bisects closed parameter intervals.
A subinterval is excluded if a corner sign is strictly wrong, the projected rays
cannot fit within a single turn, or a strict intersection with an existing
triangle is certified. The turn check starts at each old ray in turn. The signs
of determinants against successive rays can change from positive to negative
only once. A strictly negative sign followed by a strictly positive one rules
out the order. The candidate ray must lie in the gap between the last and first
old rays. These tests still apply to the subsequence of rays if more faces are
inserted simultaneously.

The [face ledger](frontier.csv) records stable IDs, zero-based canonical face
indices, one-based path and position numbers, old edge counts and numbers of
certified parameter subintervals. Thirty-one faces have no old edge. No test
of their individual feasibility is claimed. Every edge-connected extension
from the frame into this disk must include an exposed face.

## 4. Releasing every terminal tip

Now allow **all 122 terminal tips** arbitrary positions and directions. Keep
the other vertices within radius $10^{-6}$. Each of the 82 one-face gaps
remains impossible under these conditions.

For a gap with one free tip, use the anchors in Section 1. For a gap with
two free tips, let $s,t$ be their respective other neighbors. The two-tip
case occurs at eight sites. Sweep the second tip $g$ on the circle over
edge $it$ as in Section 3. In the one-tip case set $g=t$.

Translate $i$ to zero and write $a=s-i$, $b=g-i$, $c=a\cdot b$. Both rays
are unit vectors. The first tip must have unit norm and dot product $1/2$
with both rays. For $c<-1/2$ this is impossible. For a positive denominator,
the two possible vectors are

$$
\frac{a+b}{2(1+c)}
\ \pm\ (a\times b)\sqrt{\frac{1+2c}{2(1+c)(1-c^2)}}.
$$

This follows by resolving the vector along the bisector and the normal to the
two rays. Both branches are checked. Intervals containing a possible singularity
must be subdivided or left unresolved.

At radius $10^{-6}$, 74 gaps fail using only the positions and unit directions
at the three nonterminal vertices $i,s,t$. For the other eight, the checker also
uses intersections with faces **containing no terminal tip**. Every other
terminal face is omitted from the obstacles. The resulting exclusions therefore
hold even if all terminal tips move at once. The conclusion in this section
concerns the 82 one-face gaps. It does not separately exclude all partial moves
when tips are free.

## 5. Disjoint triples give a lower bound on a refit

Repeat the three-vertex test with no obstacles, allowing every vertex outside
the triple to move freely. The larger boxes leave 53 certified triples at
radius 0.01. Their 159 vertices are distinct. Completing the disk under the
projection conditions therefore requires **at least 53 distinct nonterminal
vertices** to change a position component or a unit-direction component by
more than 0.01. The change can be in either quantity. At radius $10^{-6}$,
72 of the 74 certified triples can be selected disjointly. The two counts
and the metric bound in Section 1 may overlap and must not be added.

The anchor ledger marks each certified triple and the disjoint selections.
A zero in a triple column carries no claim of feasibility. All 82 final-column
entries include the stronger permission to move all terminal tips, with the
other vertices constrained at radius $10^{-6}$.

## Verification

Run from this directory with Python 3.10 or newer and assertions enabled.

    python3 -S check.py
    python3 -S frontier.py

[The checker](frontier.py) imports the interval operations and strict
segment–triangle intersection test from [seal.py](../../papers/p3/seal.py).
All interval endpoints are integers in units of $10^{-24}$ with outward
rounding. The intersection test requires opposite strict plane signs and three
strict side tests of the same sign. A proximity filter can only remove potential
witnesses. Reaching the subdivision depth limit without a certificate is a
failure to exclude. The second command recomputes and compares both CSV files.
Use its `--write` flag only when intentionally rebuilding the tables.

These are computer-assisted arguments for review. The results concern this
placement and the specified local constraints. They leave room for a substantially
different refit or a different frame.
