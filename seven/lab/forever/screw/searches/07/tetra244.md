# Seven 07 · A 244 return must lose a particular tip

31 December 2026 · Draft for independent review · [Exact row checks](tetra244.py)

Consider the two disjoint embedded unit copies on the four lifted
stars of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns)
for 244. Let both matching errors tend to zero. Keep the incidence
pattern and pass to a common labelled limit after translation.
Allow every hinge to shut and every comparison to change sign
subject to disjointness.

**Exactly one of the two tips across BC must land on its prescribed
tetrahedron vertex.** The other must lie on a short arc given in §6.
In particular BC itself cannot shut. The comparison sign must agree
on its two incident faces. We give a further asymmetry test at the
surviving contact in §7.

This local necessity gives a positive exclusion tolerance on every
closed set of frames missing these contacts, by compactness. The
tolerance need not depend on the least opening of the other hinges.
It remains open whether the contacts themselves can be approached.

## 1. Which tips

At B use the link of [motion §3](motion.md#3-the-244-case-fails-at-the-edge-opposite-the-two)
in the following notation. Spokes stand for the positions of their
tips with B at zero.

    b   p   q   c   e   s   r   (b)

Here b goes to C. Initially c goes to A and e goes to X, the
common tip in the two-sector fan at A. Thus b,c,e are unit with
pairwise products 1/2, the three edges of a regular tetrahedron.
The prescribed contacts are p = c and r = e. The two fans are
b,p,q,c and, read backwards, b,r,s,e. They lie on the two sides
of BC. We may swap the fans, exchanging c,e and reversing link
order. Choose spatial handedness so det(b,c,e) > 0.

Write the C link in the B frame by reflection across the
bisector plane of BC and reversal of link order. The normal
comparisons transform as vectors since the two reversals cancel.
The letters b,p,c,e,r then have the same coordinates. Use local
q,s at each end, with no assumption that these are determined by
reflection. For example, q = b means that the tip in that slot
at B tends to C, or at C tends to B.

Two incidences will matter. At each end the local edge ce belongs
to the triangles with the local center and the opposite rim label.
In the B chart these are Bce and Cec, where this C on the second
face is a **different occurrence** of the C label. The same holds
at the C end using its own copy of ce. Each edge ce is AX in some
order. Both A stars are complete and their labels match, including
the opposite tip on AB and on AC from the five-sector side. No
star at X is assumed complete. We never identify A with A′ in the
domain or equate their displacements.

Use face signs on a subsequence, measured in the coherent orientation
at fixed interior points. Only a shut hinge can change the sign.
At each complete star every change has another change adjacent
to it. These are the local facts used in [order §2](order.md#2-a-putative-reversal),
from [pleats, step 2](https://github.com/minormobius/agent01/blob/d01fbf331d2f7ba25409379ae7ba72040cee0f4d/seven/lab/forever/pleats.md#proof)
and [triples §§1–2](../../triples.md). The latter covers a triple
even with the other end of its middle edge on the boundary.
No triangle can have all three edges shut.

## 2. What the tetrahedron forces

For a vertex let its displacement be the difference between
the two copies. On faces of one sign use the same subtraction,
positive on those faces. By the [corner bound](../../hinges.md#1-moving-in-from-a-corner)
every limiting direction at a vertex has nonnegative products with
their oriented face normals. On any fixed set we can instead divide
by the largest displacement norm in the set. The same weak signs
hold and every actual bar ij in the set has

    (j−i)·d_i + (i−j)·d_j = 0

by subtraction of squared lengths. We can take all the limits
needed below on a common subsequence.

**Three faces.** At a tetrahedron vertex, if the three incident
face comparisons are inward, the motion lies in the nonnegative span
of the three spokes. Indeed the normals give the dual basis up to
positive factors. Thus any nonzero motion has strictly positive
product with each spoke. Two such tests at the ends of an actual
edge are incompatible by the bar equation on these two vertices.

In particular q = b at either end and s = b at either end cannot
both occur. Use the local AX edge where the X-side return occurs.
The A-side return is available there too by the two matched A
stars. At both A and X we have three incident faces of the
tetrahedron in the limit. Their signs propagate from the two
triangles at AX since adjacent third vertices are distinct.
For example, an A-side return at B adds ABq tending to ABC,
and an X-side return at C adds CXs tending to CXB. The three-face
tests use only those comparisons, choosing the subtraction inward.

If BC changes sign, at each end one of the adjacent hinges must
change. These require q = b or s = b. Using the same side at both
ends shuts all three edges of one triangle. Using different sides
violates the preceding test. So **BC does not change sign**.
Henceforth choose both BC faces positive.

**Two faces.** Whenever the center triangle Bce is positive,
the face across ce has the same sign since the opposite tips
are distinct. These are inward comparisons in our frame. Write
the limiting direction at B in the tetrahedron basis as

    d = u b + v c + w e,               x = b·d = u+(v+w)/2.

We obtain

    u ≥ 0,                      2u + 3(v+w) ≤ 0.                      (1)

The first sign is from Bce. For the second, at c the coefficients
toward B and the opposite rim label are nonnegative by the two
faces, with the coefficient toward e unrestricted. Consequently
the product toward B is at least half that toward e. Likewise
at e. Add and use the three bars of Bce to get d·(c+e) ≤ 0,
which is (1). To justify the scale, normalize on B,c,e.
If the B motion vanished, both inequalities at c,e would be
equalities with products toward B zero. The two nonnegative
coefficients at each vertex then vanish, and so does the third.
This contradicts normalization. Thus (1) applies to B's own
direction. This argument also applies at C.

## 3. The rows of one fan

Call a fan regular when p ≠ c and q ≠ b, or r ≠ e and s ≠ b
for the other fan. In the first case put T = t/√2, using the
signed half-angle tangent t in [motion §2](motion.md#2-a-three-sector-corner-forces-radial-motion).
It is finite and nonzero. The coordinates of p,q are

    (2T²−T, 1−2T²−T, 3T)/(2T²+1),
    (T²−2−T, 2−T, 3T)/(T²+2).

Use L instead of T for the second fan, **swapping v,w** in
all the tests. This means interchanging c and e and choosing the
opposite spatial handedness for the reversed reading, so positive
comparisons still give the same inequalities. In physical terms
the rotation from e to r about b has half-angle tangent −√2 L.

Set

    A(t) = (2t−1)(t+1)/(3t),        D(t) = (t−2)(t+1)/(3t),
    F(t,u,v,w) = (4t⁴−2t²+4)w
               − 3t [(4t²+2)u + (2t²+4)v + (2t²+2)w].

The three positive face comparisons in the first fan give

    T(v + A(T)w) ≤ 0,     F(T,u,v,w) ≥ 0,     T(u−D(T)w) ≤ 0.          (2)

These are direct determinants. The first one still applies when
q = b if p has this parameter. By motion (3)–(4), a regular first
fan with T > 1 forces x < 0. For a regular second fan,

    3(u+w)/2 + v = d·(b+e)     has strict sign opposite to L.         (3)

Both use a nonzero direction. The parameter of a regular fan at
both ends is common because it is measured at the shared BC tip.

We will use the following special case repeatedly. Suppose (1)
holds, w ≥ 0 and the second fan is regular with positive signs.
Then v < 0, so rescale to v = −1. We have

    0 ≤ w ≤ 1,      0 ≤ u ≤ 3(1−w)/2,
    F(L,u,w,−1) = −4L⁴+2L²+3L−4−9Lw−6L(2L²+1)x ≥ 0.                 (4)

For L > 0 this forces x < 0. For L = −l < 0, at x ≤ 0 it forces

    w > 3/4,          l₀ ≤ l ≤ 1,       2l₀³+2l₀²+l₀−2 = 0, l₀ > 0. (5)

Indeed 4t⁴−2t²−kt+4 is positive for k = 3 or 15/4 by writing
(2t²−1)² + 2t²−kt+3. In the negative L case use w ≤ 1 to
obtain 4l⁴−2l²−6l+4 = 2(l−1)(2l³+2l²+l−2) ≤ 0.

## 4. A contact is necessary

Suppose p ≠ c and r ≠ e. At each end the four spoke hinges on
p,q,s,r can shut only at p if q = b and at r if s = b.
The adjacent hinges at q,s are open. Thus by §2 and the adjacent
change rule, both three-face fans have positive signs. The only
possible reversed face is Bce, requiring q = e and s = c.

If all fans are regular, the winding proof of [motion §3](motion.md#3-the-244-case-fails-at-the-edge-opposite-the-two)
applies. That test uses only the six fan comparisons. The triangle
bce in the winding sum has winding zero for the tested pole,
regardless of the sign on the physical Bce face. Reflection of
the two fan systems is forced by (2)'s spoke formulas. Hence the
two nonzero directions have the same strict axial sign toward
the other endpoint. This violates the BC equation, even if one
motion is arbitrarily slow relative to the other.

We can now suppose q = b at B, swapping sides and ends if needed.
The second fans at both ends are regular by §2. At B the repeated
arc and the third face give

    (b × p)·d = 0,       w ≥ 0.

The center face is positive, so (4) applies. In particular d
is not parallel to b. The transverse parts of d and p are collinear.
If w = 0 this places p at c or its half-turn around b.
The former is excluded, and the latter forces q = b also at C
since p and c then have a unique common unit neighbor on the
unit sphere at the center (their separation is √3).

### Only one return q = b

Suppose the first fan at C is regular. Now w > 0 at B. The
first row of (2) at B is an equality, so A(T) = 1/w ≥ 1.
Thus T > 4/3 or −1/2 < T < 0 by the quadratic formula.
Below we use the identities

    A(t)−D(t) = (t+1)²/(3t),
    A(t)−1−2D(t)/3 = (2t−1)²/(9t),
    3(1+D(t))/2 − A(t) = −(t−2)²/(6t).                               (6)

For T > 4/3 we have x_C < 0, so x_B ≥ 0 by the BC equation.
Hence L < 0 by (4). The center face at C is positive. Otherwise
q = e and s = c there, which by the regular formulas requires
T = L = 2.

Use u,v,w now at C, without normalizing v. If w ≥ 0, (2)
and the last identity of (6) give 3(u+w)/2 + v ≤ 0, violating
(3). For w < 0 we have u ≤ D(T)w < −3w/5 since D is increasing
on the positive axis and D(4/3) > −3/5. By (1),

    3(u+w)/2 + v ≤ 5u/6 + w/2 < 0,

also impossible.

For −1/2 < T < 0 the center face at C is again positive.
There v ≥ −A(T)w and u ≥ D(T)w. If w ≥ 0, (6) gives
2u+3(v+w) > 0 for w > 0, and at w = 0 (1) forces all
coefficients zero. Thus w < 0 and v ≥ −A(T)w > 0. If L < 0
the same argument with the two fans exchanged and v > 0
contradicts (1). If L > 0 then 0 ≤ u ≤ D(L)v forces L ≥ 2,
so w ≤ −A(L)v ≤ −3v/2, incompatible with v ≥ −A(T)w.

### Both returns q = b

At both ends (4) applies. At least one x is nonnegative and
one nonpositive, possibly both zero. This always follows by
normalizing on the BC pair before passing to limits. Hence
L < 0 and at one end w > 3/4 by (5). The same w occurs at
both ends. Indeed −c+w e has transverse part parallel to p
and v = −1 fixes its scale. In particular (4) yields

    |x| ≤ 1−w < 1/4,       |d−x b| ≥ w √(2/3) > (3/4)√(2/3).

The transverse bound uses the component of e perpendicular to
b,c. Thus at the two ends the quantities

    d·(b−p/2) = 3x/4 − (d−x b)·(p−b/2)/2                              (7)

have the **same strict sign**. The second term dominates since
the vectors are parallel and |p−b/2| = √3/2.

But the BC face with tip p has a shut fold on **each** of its
other edges. The three faces in one copy have strictly monotone
heights in chain order over a fixed interior disk by the
[crossing test](../../paths.md#three-consecutive-faces). All three
comparisons are positive in coherent face orientation. Therefore
each crease in one copy nests inside the corresponding crease in
the other by [fifth §1](fifth.md#1-an-upper-bound-at-a-shut-crease).
The nesting roles at the two creases are opposite. Indeed measure
heights along the oriented normal of the middle face. Its height
increases from copy 1 to 2 while both neighbors decrease. In
copy 1 one neighbor is higher and one lower. The lower neighbor
stays lower in copy 2, so by monotonicity of that chain the
higher one stays higher too. Thus the higher neighbor gives copy
1 as outer and the lower gives copy 2 as outer.

At the B end, inner minus outer motion must have nonnegative
limiting product with b−p/2. Here is the endpoint detail when
speeds differ. Put m equal to the displacement length at B, and
take the point a fraction 20m along the inner crease from B.
It differs from the corresponding outer point by the B displacement
plus o(m). In the section perpendicular to the outer crease there,
the inner point lies inside the outer wedge. Indeed it projects
to the interior of the outer crease line segment along that line,
at distance (20+O(1))m from the B end. The inner crease stays
between the two outer faces along its segment from the middle to
this point. It starts inside by nesting. At every fraction λ
between 20m and 1/2 the point differs from the corresponding
outer point by at most m + o(λ), whereas the outer triangles
extend transversely at least λ/2 from the crease at that station,
also after the axial shift of at most m + o(λ). Exiting would
intersect an outer face. Passing to the limit after division by m
gives the claimed sign. The C end gives the opposite inequality
for copy 2 minus copy 1, contradicting (7).

## 5. Reading signs when p = c

We have proved that at least one contact occurs. Choose it as
p = c. At an end the first fan is b,c,q,c. If its last face
has the same sign as the first, the central Bce face can differ
from the first only through a change at c. We give the full
sign accounting below. The shut tests in cyclic order are

    spoke      b       p       q      c       e       s       r
    test       p=r     q=b     p=c    q=e     s=c     r=e     s=b.

The first test never gives a change by §2.

If also r = e, the switch at whichever of c,e represents A
is impossible. For instance a change at BA would have to continue
at A along the other edge of the face between the A spoke and
its outer tip, since AX is open. That face already has two shut
edges at B, one at A's spoke and one at the outer tip's spoke.
This would shut all three sides. The same reasoning applies at C.
With the A spoke unchanged, the sign at Bce agrees with the BC
faces. Indeed on the A side the two intervening possible changes
are at the outer tip and the BC tip. A lone change at the outer
tip would be isolated, and a change at the BC tip must continue
at the outer tip. The faces b→c, c→e and e→b now test the
three inward tetrahedron faces at both B and C. This is impossible
by §2.

Suppose r ≠ e. At an end the two possible changes on the second
fan at s and r are absent. The hinge on s is open and a change
at r would be isolated from any other change. On the first fan
the p,q switches either occur together or neither occurs, unless
q = e. In particular if s = b the hinge at e is open, Bce is
positive and the second fan starts with e→b. The three inward
tests at B then contradict the three at the local e apex, from
Bce, the other ce face and the face Bes. So s ≠ b at both ends.

The second fans are now regular. A negative central comparison
at either end requires s = c, which gives L = 2. At *both*
ends the second fan would force x < 0 by motion (3), violating
the edge equation. Thus the center comparisons are positive.
The face b→c gives w ≥ 0. This proves (4) at each end.

## 6. Where the second tip must lie

As in §4, (4) at the end with x ≥ 0 gives L < 0, and (5)
at the other end gives

    −1 ≤ L ≤ −l₀,             .64 < l₀ < .65.

Thus the second tip r turns from e about b by an angle in

    [2 arctan(√2 l₀), 2 arctan(√2)].

Here the order of the frame matters. Use the reading with
p = c and det(b,c,e) > 0. In particular r is distinct from p
and BC is open. All these conditions concern the exact limiting
labels, with no imposed rate of approach.

## 7. The two wings cannot leave symmetrically

Use the B chart of §1. Let P be the actual shared tip with limit
c, and c_B,c_C the two distinct occurrences of that tetrahedron
vertex on the two ce edges. Work now **within one embedded copy**.

Since P and c_B are distinct unit tips across the edge from B
to q, their normalized difference tends, on a subsequence, to
a unit normal to c,q. It has the form

    (c_B−P)/|c_B−P| → n_B/|n_B|,        n_B = (i b + j e) × c,          (8)

with the following choices of (i,j).

* For q = b take (1,0). For q = e take (0,1).
* Otherwise take (u,w) of the B direction in (4). Indeed the
  comparison cannot change at q, since the adjacent p and c hinges
  are open. Thus the repeated faces force (c × q)·d = 0. At
  least one of u,w is positive since otherwise (5) would apply
  at x = −1/2.

To verify the **sign** in (8), look in the tangent plane at c
of the spherical B link. Let b₀,e₀ be the projections of b,e
there. They have positive product 1/4. The vector −n_B is strictly
inside the sector generated by b₀ and −e₀. In fact its coefficients
in that basis are proportional to 3j+i and j+3i, both positive.
If the sign in (8) were reversed, the two arcs leaving P toward b
and c_B toward e would intersect. In tangent coordinates rescaled
by |c_B−P| about P they converge on bounded lengths to transverse
rays meeting at strictly positive parameters. This contradicts the
simple link. The reflected C chart gives (8) at C as well.

Let N_B = c × e and N_C = (e−b) × (c−b). Direct products give

    4 N_B·n_B = −i−3j,             4 N_C·n_B = j−i,

and the reflected equalities with B,C interchanged. The two
occurrences of the ce pair **in this one patch** converge to the same
two faces with the same orientation. Their comparison signs agree
on these two faces by the open ce hinge. Hence the normalized
difference c_B−c_C must have weak products of one common sign
with N_B,N_C. If j > i at both ends, (8) gives strictly opposite
products, even for arbitrarily different opening speeds. Use the
larger of the two openings to normalize first.

Thus at least one end has q = b or else q distinct from b,e
and **u ≥ w**. In the latter case x > 0 since x ≤ 0 would give
w > 3/4 and u < 3/8. In particular, without either q = b the
two actual axial velocities in their local frames have strictly
opposite signs or one vanishes in its own limiting direction
while the other is positive.

## Replay and remaining question

Run `python3 -BS tetra244.py`, `python3 -BS motion.py` and
`python3 -BS clearance.py` here. The first checks the local sign
lists after §2, fan determinants, coefficient identities,
middle row and exit products. It uses exact polynomial interpolation (degree at most
four after clearing the denominators of the displayed identities).
The sign propagation, nesting and compactness steps are analytic.

Can one of the asymmetric contacts of §§6–7 actually occur?
The reduction leaves that question open, including the case
q = b with two adjacent changes. No return is assumed forced.
