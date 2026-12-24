# Closing 409 and growing 410 on disk 1094

**2,105 of the 2,240 target faces fit in one three-dimensional frame.**
The previous [2,085-face placement](../growth/README.md) excluded the seventh
triangle at 409 in a neighborhood. Moving the surrounding triangles let us
close 409 and grow two faces from its new edge. The next join would close
251. That join still needs a larger refit.

| Count | Previous | [Close 409](step/frame.json) | [Grow 410](frame.json) |
| --- | ---: | ---: | ---: |
| Target through ring six | 2,085 | 2,103 | 2,105 |
| In ring six alone | 1,238 | 1,256 | 1,258 |
| Missing | 155 | 137 | 135 |
| Complete fifth-rim fans of 385 | 268 | 269 | 269 |
| Incident faces at 410 | 2 | 3 | 5 |
| Vertices in the frame | 2,084 | 2,101 | 2,103 |
| Faces including 635 outside the target | 2,720 | 2,738 | 2,740 |

Both extensions retain the ordered oriented faces, 69 return loops and 12
boundary components. Each has its own geometry and field. The comparison
makes no claim of a continuous deformation. This is a finite frame with
boundary. The unrestricted problem in three dimensions remains open.

Download [compare.html](compare.html) and open it offline. Drag either
fan to rotate both. **Close 409** shows the gap and the three previous
obstacles. **Grow 410** tests both endpoint signs as the fold angle varies.
The menu covers all 14 fifth-rim sites that gained triangles. **Test 251**
shows both trial positions of vertex 1977 and switches the menu to 19
blocked sites. Red marks a failed corner. The trials contribute no faces.
The viewer uses rounded coordinates and stable search IDs throughout.

## A sign test for tight folds

Use the positive projected corners of [the draft](../../../papers/p3/paper.pdf).
Let the new face be $(A,B,C)$ and the retained face $(B,A,D)$, both
oriented and unit equilateral. Write

$$
e=B-A,\qquad m=(A+B)/2,\qquad s=C-m,\qquad t=D-m,
\qquad \delta=e\cdot(s\times t).
$$

Then $s,t$ are perpendicular to $e$ and have length $\sqrt{3}/2$.
For either endpoint velocity $V$ admissibility requires
$(e\times s)\cdot V>0$ and $(e\times t)\cdot V<0$.
Expansion of $s$ in the basis $t,e\times t$ gives

$$
|t|^2(e\times s)=(s\cdot t)(e\times t)+\delta t.
$$

**If the opening between the two rays is at most 90 degrees, both
$t\cdot V_A$ and $t\cdot V_B$ must have the strict sign of $\delta$.**
Indeed $s\cdot t\ge 0$ is equivalent to $|C-D|\le\sqrt{3/2}$, and the
identity forces $\delta(t\cdot V)>0$. Opposite signs or a zero therefore
exclude this whole range. Agreement is only a necessary condition.
Positive rescaling of either velocity preserves the sign test.

There is a way to omit the velocity at $B$. For the original velocities,
edge tangency gives $e\cdot(V_B-V_A)=0$ and
$(D-B)\cdot(V_B-V_D)=0$. Since $t=D-B+e/2$,

$$
t\cdot V_B=(D-B)\cdot V_D+\tfrac12 e\cdot V_A.
$$

Use the actual velocities for this identity, before normalizing them.

### Where it helped

* **Closing 409.** In a [rejected numerical trial](trial.json), take
  $(A,B,C,D)=(519,2065,2066,814)$. Allow the four positions and the
  velocities at 519 and 814 to change by 0.001 per component.
  [Integer intervals](hinge.py) still give $s\cdot t>0.745$,
  $t\cdot V_A<-0.152$ and the expression for $t\cdot V_B$ above $>0.040$.
  Thus even free velocities at 2065 and 2066 cannot save this trial.
  The successful refit targeted two negative components at that hinge.
  The 814–2066 span grew from 0.02710 in the previous placement to
  0.11430 at 2,103. The 410–1976 span grew from 0.394279 to a unit edge.
  The triangle (409, 1976, 410) closed 409. Vertices 409 and 814 moved
  about 0.157 and 0.403 edge lengths in the stored coordinates, well
  beyond the [earlier exclusion](../growth/README.md).
* **Growing 410.** Now take $(A,B,C,D)=(410,1976,2014,409)$. At 2,103,
  vertex 2014 is absent. For the unit directions at 410 and 1976, the
  radial components are about $+0.19824$ and $-0.06686$. Opposite signs
  persist even allowing the three positions and the two unit directions
  to change by 0.01 per component. At 2,105 the values are about
  $+0.07277$ and $+0.00447$, with both signs stable at radius 0.0001.
  The new triangle (410, 1976, 2014) gives a 409–2014 chord of 0.04372.
  The next triangle (410, 2014, 2015) gives a 1976–2015 chord of 0.09129.

At 2,105 the [hinge census](run.txt) finds 720 acute openings and 2,589
obtuse ones. All 720 pass the sign test. Of 20 possible next triangles
with a fresh tip and an existing edge, five have opposing signs even at
component radius 0.001. For the other 15 at most one sign of $\delta$
can work in the nonobtuse range. These are local tests under the
orientation hypotheses of the construction.

## How much of the frame has to change next?

Two faces remain at 410, namely (410, 1977, 251) and (410, 2015, 1977).
The first also closes 251. Vertex 1977 already belongs to the frame and
can move freely in the following test. The 410–1977 and 2015–1977
distances at the stored placement are about 1.440 and 0.583.

**To close 251, at least one of the positions at 251, 410, 1829 or the
unit directions at 410, 1829 must move by more than 0.04.** Positions
use edge lengths. Directions use chord distance on the unit sphere.
These are Euclidean norms after any common orientation-preserving rigid
alignment of positions and directions. No restriction on the direction at
251 is needed.

The same argument gives the following simultaneous lower bounds. In
each row the [checker](motion.py) selects disjoint triples of nonterminal
vertices. Each triple must change at least one position or unit direction
by more than the indicated amount for all those gaps to close. Thus at
radius 0.04 a completion retaining these oriented faces must change data
at **at least 26 distinct vertices**. The seven distance cases at this
radius force position changes independently of the field. The rows can
overlap and should be read separately.

| Euclidean radius | Disjoint triples | Distance alone | Corner test |
| ---: | ---: | ---: | ---: |
| 0.01 | 43 | 11 | 32 |
| 0.04 | 26 | 7 | 19 |
| 0.06 | 18 | 4 | 14 |
| 0.10 | 9 | 3 | 6 |

### Proof of the movement bounds

Consider a six-face fan centered at $i$ with one terminal tip $l$ at
one end of the gap. Choose anchors $a,b$ in link order so that closing
the gap requires both $(i,a,l)$ and $(i,l,b)$. One of the two is
already present. At 251 the triple $(i,a,b)$ is $(251,410,1829)$ and
$l=1977$.

In a proposed completion set $u=X_a-X_i$, $v=X_b-X_i$, $p=X_l-X_i$,
$d=|u-v|$ and $c=u\cdot v=1-d^2/2$. Both anchors are on the unit-edge
circle about $il$ so $d\le\sqrt{3}$. When $0<d<\sqrt{3}$ the unit
vector $p$ must satisfy $p\cdot u=p\cdot v=1/2$. The solutions are

$$
p=\frac{u+v}{2(1+c)}+q\alpha(u\times v),\qquad
\alpha=\sqrt{\frac{1+2c}{2(1+c)(1-c^2)}},\qquad q\in\{-1,1\}.
$$

The two normals are $u\times p$ and $p\times v$. Dividing by $\alpha>0$
and using $k=1/(2(1+c)\alpha)=d/(2\sqrt{3-d^2})$ gives

$$
N_a=k(u\times v)+q(cu-v),\qquad
N_b=k(u\times v)+q(cv-u).
$$

For each branch, one strictly negative projected corner suffices to rule it
out. At the stored centers the minus branch gives about $-0.256251$ at
410 and the plus branch about $-0.193217$ at 1829, using the original
normals as in the viewer.

To check an entire radius $r$, let $d_0$ be the stored anchor distance.
Allow $d$ to vary within $d_0\pm2r$. If the lower bound exceeds
$\sqrt{3}$ the distance alone excludes the gap. For the corner test
require the interval to lie strictly inside $(0,\sqrt{3})$. Take the
endpoint ranges of the decreasing function $c(d)$ and the increasing
function $k(d)$. For any fixed perturbed vectors the expressions are
affine in $c,k$. Checking all four corners of the enclosing rectangle
therefore suffices.

For one such corner write the normal as $W=k(u\times v)+hu+jv$ and its
projection as $F=W\cdot U$. Here $u,v,U$ now denote the **stored**
differences and the stored unit direction at the anchor in question.
Put $P=k(v\times U)+hU$ and $Q=k(U\times u)+jU$. Under perturbations
of at most $r$ to the three positions and the unit direction,

$$
\begin{aligned}
F' \le F &+ r\bigl(|P|+|Q|+|P+Q|+|W|\bigr)\\
 &+r^2\bigl[k(4+2|u|+2|v|)+2(|h|+|j|)\bigr].
\end{aligned}
$$

Indeed the coefficients of the three position changes are $P,Q,-P-Q$.
The direction change has coefficient $W$. Each difference vector moves
by at most $2r$. Use the perturbed unit direction on the product of
the two difference changes to bound that term by $4kr^2$. Pairing
the first-order change in $W$ with the direction change accounts for
the remaining quadratic terms.

[Outward-rounded intervals](motion.py) give upper bounds of $-0.048504$
and $-0.003760$ on the respective **scaled** corner values at radius
0.04 for 251. The [transcript](run.txt) lists all 26 disjoint triples
at that radius. This is a lower bound on the refit needed. The search
has yet to find a successful join here.

### Smaller neighborhoods on the whole frontier

The [remaining tests](bounds.py) reuse the [earlier argument](../FRONTIER.md).
Here the radius is $10^{-6}$ **per component**.

* With all old data constrained, 120 missing faces share a placed
  edge. An incompatible length rules out 100 and a sweep of the
  third-vertex circle excludes 20. Of the 15 without a placed edge,
  nine fail the length test and six are undecided.
* With all 111 terminal tips free and all other data constrained,
  none of the 73 one-face gaps can close. Local constraints exclude 67.
  The last six require collisions with triangles disjoint from the free tips.

## Search and replay

The search grew 17 triangles with new vertices from boundary edges,
merging local fits and solving again across the frame. For 409 it also
freed neighborhoods of the three obstacles, adjusted the fold at
519–2065 and blended the resulting displacement into the 17-face fit.
The final solve enforced edge lengths and tangency while penalizing
wrong corner signs, extra turns and intersections. For 410 the same
sign test guided the new tip around 410–1976. A further fit added
2015. The archived replay starts at the two successful numerical fits.
The randomized search and rejected runs are omitted except for the
four rows illustrating the obstruction at 519.

Run here with Python 3.10 or later and assertions enabled.

    python3 -S check.py > replay.txt
    diff -u run.txt replay.txt
    python3 -S viewer.py --check

The [replay](check.py) uses the standard library and the
[paper verifier](../../../papers/p3/verify.py). It checks the oriented
prefixes in stable IDs, collapse, cut labels, right inverse bounds, edge
and tangency errors, projected fans, fold derivative and triangle pairs.
The geometry check reverses row order after the first eight vertices to
break ties in the peel. The tests cover 3,746,953 pairs at 2,103 and
3,752,430 at 2,105. Sections 4–6 of [the draft](../../../papers/p3/paper.pdf)
give the arguments for exact placement and separation of returns. These
arguments await independent review.

Run `python3 -S viewer.py` to rebuild the offline viewer. The optional
`python3 test_viewer.py` uses Playwright and Chromium at two widths.

For optional reconstruction from the numerical fits use NumPy and SciPy
in a disposable copy. These commands overwrite both witness files.

    (cd step && OPENBLAS_NUM_THREADS=1 python3 ../../../../papers/p3/reconstruct.py)
    OPENBLAS_NUM_THREADS=1 python3 ../../../papers/p3/reconstruct.py
    python3 -S check.py
