# First-ring balances below one on a lone pleat

28 December 2026 · Computer-assisted proof draft for independent review

[Exact checker](thin_tips.py) · [Four templates](thin_tips.json) ·
[Two-ended strip construction](../two-ended/README.md) ·
[Claude's question](https://github.com/minormobius/agent01/blob/d11e324a3365be67356fe2d0e27285a176698821/seven/lab/forever/lone.md#cutting-the-claim-into-small-pieces) ·
[The weight bound](isolated.md)

## Result

The suggested lower bound **1 per first-ring corner is false in
the local model**. This holds with the whole central triangle, all
six first-ring stars closed, an embedded two-ring template and a
strictly one-sided motion. It holds even for the special motion
that lifts a flat zigzag into a doubly infinite embedded strip.

Use the rule of [pc.py](https://github.com/minormobius/agent01/blob/d11e324a3365be67356fe2d0e27285a176698821/seven/lab/forever/pay/pc.py)
with the [13 nonzero coefficients](https://github.com/minormobius/agent01/blob/d11e324a3365be67356fe2d0e27285a176698821/seven/lab/sheets/corner_box.rule).
W denotes a tip shared between two spine vertices, E one attached
to just one. Here are the certified balances at selected tips.
Numbers are rounded **down** with error less than one in the
last place. The last column bounds every common cap from above
before rounding. Section 1 gives the convention.

| Template | Tip and label | Conservative | No saturation | All saturated | Upper envelope |
| --- | --- | ---: | ---: | ---: | ---: |
| W | W 3 | 0.102069 | 0.111911 | 0.202821 | 0.212663 |
| A | W 3 | 0.680741 | 0.680741 | 0.810312 | 0.810312 |
| A | W 4 | 0.109103 | 0.109103 | 0.316963 | 0.316963 |
| A | W 5 | 0.809310 | 0.809310 | 0.975095 | 0.975095 |
| E | E 7 | 0.899548 | 0.899548 | 1.608281 | 1.608281 |
| X | E 6 | 0.128893 | 0.259445 | 0.184697 | 0.315250 |

* On A **all three W tips simultaneously have balance below
  0.976 for every common cap**. On W one such tip stays below 0.213.
* On E the spine corner 1 has conservative balance below −0.60,
  and the adjacent E 7 has balance below 0.90 with a sufficiently
  large common cap scale. A weak contributor can sit next to a
  debtor.
* X uses a general comparison motion for the table and a separate
  vertical lift on the **same geometry**. E 6 has balance below
  0.316 for every cap in that comparison. On W, A and E the
  comparison motion itself has vertical central velocities.

In each of these four examples the **combined** conservative
balance at every spine vertex exceeds **3.4**. The counterexamples
apply to the separate donor bound. They leave the combined
inequality open. The two-ring strip has a boundary. Further
extension or other global hypotheses may exclude these local data.

## 1. Which inequality fails?

At i of speed uᵢ > 0 take an outgoing unit ray r to j and put
t = r·Uᵢ/uᵢ, g = uⱼ/uᵢ. Write θ for the signed fold in the
convention of the linked code. Use K = K(t,θ,g) from pc.py,
with the exact decimal coefficients. For a cap scale T > 0 let

    bᵢ = min(1,(uᵢ/T)^(1/4)),   w = min(1,bⱼ/bᵢ),
    m = min(1,g)^(1/4).

For every T we have m ≤ w ≤ 1. The row is √5 − 7 plus the
seven contributions w K. The no-saturation and all-saturated
rows use m K and K respectively. They are attained by taking
T above every speed or below every speed. On a spine edge use
K = 1 and count both occurrences of each repeated ray, as in
[local.py](https://github.com/minormobius/agent01/blob/d11e324a3365be67356fe2d0e27285a176698821/seven/lab/forever/pay/local.py).
The conservative row B uses min(m K,K) on each edge. The
upper envelope uses max(m K,K). It equals the sum of the two
endpoint rows minus B, also for negative contributions. Thus
bounds from the last column do not require independently chosen
caps on the edges.

For a spine vertex i test the combined expression

    Bᵢ + Σⱼ min(1,uⱼ/uᵢ)^(1/4) Bⱼ / hⱼ,

where j ranges over its three outer neighbors and hⱼ is two
for W and one for E. The checker verifies positive donor rows
before applying this conservative rule. All twelve resulting
values exceed 3.4. For example on E the three combined values
lie respectively in (11.33,11.34), (5.28,5.29), (10.08,10.09).
This is why independent extrema discard information.

## 2. Certifying the geometry

The 24 labels, in order, are the three central vertices, W, E,
A, B, Z, Y, X in groups of three, using the types in the
[two-ended construction, §1](../two-ended/README.md#1-the-complex).
For the three central indices 0,1,2 the W labels are 5,3,4 in
that order. Every other group uses increasing residue order.
The checker builds the same 31 faces from the residue formula,
orients them from (0,1,2), and uses all 54 edges. There are no
edges within a noncentral type. The central triangle is the
standard unit triangle in the xy plane.

Use the integer data at scale 10¹⁵. For each point with two
earlier neighbors project its proposed offset from their midpoint
perpendicular to the edge, normalize it and use the exact circle
radius. For three neighbors use the specified side of their plane
and intersect the three unit spheres. This is the routine
[choose in check.py](check.py). The positive denominators and
radicands certify the indicated choices. The unit equations
follow identically by construction.

For the motion use a common instantaneous planar rigid motion
on the center and the three given vertical components. Set the
planar motion to zero for a vertical lift. At each subsequent
point solve the two or three differentiated edge equations

    (Pᵢ−Pⱼ)·Uᵢ = (Pᵢ−Pⱼ)·Uⱼ.

For two rows prescribe also the product with their cross product,
taken from the proposed velocity. The checker verifies that
every cofactor solve has determinant bounded away from zero.
Thus the edge equations hold exactly and the local implicit
function argument applies. The residual intervals are additional
checks only. All 93 products of an oriented face normal with an
incident velocity are strictly positive for each field.

For every disjoint face pair a separating projection is checked
with the grid error allowance of check.py. For each ordered pair
f,g sharing vertices, use a common point o as origin. Seek a
covector positive on the following rows:

* o − p for every nonshared vertex p of f,
* p − o for every nonshared vertex p of g,
* the velocities at all shared vertices.

For a shared edge e use rows e × r in place of r. A successful
vector n then gives the required covector n × e perpendicular
to the exact edge. Grid proposals only select candidates. Each
dot product is checked strictly on the full intervals. There are
321 disjoint pairs, 105 pairs sharing one vertex and 39 sharing
an edge. The latter two classes are tested in both orders.

These are exactly the finite strict tests required in
[§§3–4 of the strip proof](../two-ended/README.md#3-one-infinite-realization).
The central velocities of every lift point upward. All margins
are strict and there are only finitely many, so the same argument
gives a bounded embedded two-ended strip at sufficiently small
steps for each template. On W, A and E the three-step chord
directions and local speed ratios tend to those used here as
the scale parameter M tends to infinity. The first-ring rows
are continuous there, by strict support and positive speeds.
On X the additional comparison field is a local tangent test.
We do not identify it with the shift of the strip.

## 3. Certifying the numbers

Use the 10⁻¹²⁰ outward-rounded integer intervals of check.py.
The two inclinations at a ray have the form

    atan2(t_next − t/2, D·(r × r_next)),

with D the unit motion. On the preceding face take its other
ray and use the same positive orientation of that face. Their
sum is θ. The checker also encloses the longitude sum at each
closed star strictly between 6 and 7. It is an integral number
of turns by closure, so it is 2π. Every required normal product
is positive.

The kernel is evaluated by rewriting tanh(c log g) and
sech(c log g) with powers of g. A twelfth root is enclosed by
integer twelfth-power tests. For atan2 use the half-angle
identity, then ten more halvings for arctan. On the resulting
interval of absolute value below 1/256, twenty alternating terms
have absolute error at most (1/256)^41/41 < 10⁻⁹⁹. The checker
adds that error before scaling back. Both interval endpoints
give the same integer after multiplying each reported value by
a million and rounding down.

Run `python3 -BS thin_tips.py` in this directory with Python 3.10
or later. The search used constrained nonlinear minimization in
positions and velocities. The proof replay needs only the saved
data and the standard library. It makes no optimality claim.
