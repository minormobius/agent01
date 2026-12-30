# Seven 07 · Two adjacent stars suffice, and all three added faces matter

30 December 2026 · Draft for independent review ·
[Exact checks](twostars.py) · [One star](shut.md) · [Earlier exclusion](nextstar.md)

On the four-edge band, complete the inner corner O. **Completing
just one of its two rim neighbors now blocks accumulation.** Either
neighbor works. This cuts the four extra stars of [nextstar](nextstar.md)
to one. We allow shut hinges and changes of order, and do not need
the general one-corner theorem about changes.

The chosen neighbor U needs three more triangles. Delete **any one**
of those three and there are infinitely many pairwise disjoint
embedded unit patches tending to the same marked limit. Thus the
threshold is sharp within this three-face extension. The result
is local to the specified box of old shapes. It gives no minimality
claim among arbitrary patches or other four-edge bands.

## 1. Exact scope and the two cases

Use the eleven old occurrences Xᵢ, −5 ≤ i ≤ 5, and the nine old
triangles of [inner §2](inner.md#2-what-a-second-layer-would-require).
The old limit positions, relative to O = X₀ in the frame there,
must be in the same closed 10⁻⁷ coordinate box. Positions of
repeated labels need not agree. Write

    H = X₋₁,   A = X₁,   U = X₂,   V = X₋₂,   B = X₃,   C = X₄.

Use four new faces to complete O, then three to complete U.
The links read in positive order are

    at O     H → A → U → P → W → Q → V → H,
    at U     O → A → B → C → S → Z → P → O.

The last three faces are UCS, USZ and UZP. This makes 16 faces
on 16 vertices. No other star has to be completed. All faces
are unit equilateral and mapped affinely. Reflection of y with
reversal of the old indices gives the other choice V.

Suppose two disjoint embedded copies approach a common limit on
this patch. Fix their comparison signs on a subsequence, positive
on old faces. Use the classification in [shut §§1–5](shut.md),
including the reflected cases. We only need the following information
at this **fixed** U, regardless of which side carries the reversal.

* Either P = A and the sign changes across OU,
* or P = T and OUP has positive sign, where T is the southern
  common unit neighbor of O,U,V from [shut §2](shut.md#2-the-direction-forced-by-the-old-faces).

We use the normalized displacement field v on J = {−3,…,3} from
[inner §§2–3](inner.md#3-confining-the-velocity-at-0). Its maximum
absolute coordinate is one. The 21 old normal comparisons are
nonnegative and some comparison is at least 1/6. All eleven old
bar equations hold. For every positive face tested at U, the
oriented cross product there has nonnegative product with v₂ by
the [corner estimate](../../hinges.md#1-moving-in-from-a-corner).

## 2. The return to A

Suppose P = A. We first show Z = O. Otherwise the link at U
contains the limiting backtrack

    Z → A → O → A → B.

If Z ≠ B, the exits at A toward Z and B have distinct bearings.
Both differ from the bearing toward O, since Z ≠ O and B ≠ O.
The two copies cannot change sign across UO by the same end-disk
argument as in [shut §5](shut.md#5-classifying-changes-of-sign).
On a common small sphere the two first strands must be grouped
at the A end and the two returning strands grouped there as well.
Their joins at the O end force nesting. Opposite transverse orders
on outgoing and returning strands give equal oriented signs.

If Z = B, there is no other shut hinge at U. Indeed in the link

    O → A → B → C → S → B → A → O

the neighbors on either side of any spoke except O are distinct.
Here B ≠ O, A ≠ C, and S differs from B and C by unit edges.
Also S ≠ A since |A−C| ≠ 1. A single change cannot occur on
a cycle. This proves Z = O in either event.

Now [nextstar §2](nextstar.md#2-two-choices-for-s-each-with-a-forbidden-comparison)
applies directly. Since S is a common unit neighbor of U,C,O,
both UCS and USZ are positive, and one of their normals violates
the old comparisons and bar equations for each choice of S.
Only that calculation from nextstar is needed.

## 3. A three-face fan with nearby end spokes

Here is a general geometric test, independent of the old band.

**Lemma.** Let c,s,z,t be successive unit spokes of three equilateral
faces. Suppose |c−t| ≤ .15. A unit vector d cannot satisfy all of

    (c × s)·d ≥ 0,      (s × z)·d ≥ 0,      (z × t)·d ≥ 0,
    −.38 < c·d < 0,                         t·d > −.5.            (1)

No simplicity of the spherical fan is required.

**Proof.** Put m = c × s, n = s × z, l = z × t and

    D = c·n,    E = t·n,    F = c·l.

Both c·z and s·t belong to [.35,.65] by proximity of c and t.
Resolving c,z perpendicular to s gives

    D² = (3/4)² − (c·z−1/4)² ≥ .75²−.40² > .63².

The same holds for E by resolving s,t perpendicular to z. Since
|D−E| ≤ .15 they have the same sign. Also |F| ≤ .15 by subtracting
t from c. Thus

    m × n = D s,     n × l = E z,     l × m = E w,
    w = c − (F/E) s,                   m·(n × l) = D E > 0.

In particular |w| ≤ 1.24, c·w ≥ .88 and t·w > .83, since
|F/E| < .24 and c·t ≥ 1−.15²/2.

Expand d in the three cross products above. The coefficients are
the respective products with l,m,n divided by D E, hence all
nonnegative. If D,E are positive, this forces c·d > 0.
Otherwise −d has the direction of

    R = αs + βz + γw,      α,β,γ ≥ 0,    R ≠ 0.

By c·R < .38 |R|,

    .5α + .35β + .88γ < .38 (α + β + 1.24γ).

This implies α < β/4. As s·z = 1/2, we obtain

    (.7α+β)² − |αs+βz|² = α(.40β−.51α) ≥ 0,
    t·R ≥ .35α + .5β + .83γ ≥ |R|/2.

This contradicts t·d > −.5 and proves the lemma.

## 4. The return to T

Take P = T. At U use lower-case letters o,a,b,c,s,z,t for the
spokes to O,A,B,C,S,Z,T, respectively. We have |c−t| < .15.
Neither of the hinges on US and UZ can shut. Either c = z or
s = t would give |c−t| = 1. The two hinges at UC and UP cannot
both shut, since then S = B and Z = O, but |B−O| < 1.
Order is positive on both UBC and UPO. With at most one possible
change between them, all three intervening faces are positive.

We verify the other conditions of (1) at d = v₂/|v₂|. First,
the OU equation gives

    o·v₂ = o·v₀ > 0.

Indeed by [shut §2](shut.md#2-the-direction-forced-by-the-old-faces)
the latter velocity v₀ is a positive multiple of (x,y,1) with
−.045 < x < .04 and |y| < .04. The product of o with every such
direction is greater than .49. Thus v₂ is nonzero.

Both c + .38a and t + .5a are positive combinations of

    o × a,     a × b,     o.

The first two are old normal rows at U. The checker uses Cramer's
rule over the full old box and all six coefficients are greater
than .0004. Hence c·d > −.38 and t·d > −.5 by |a| = 1.

For c·d < 0 the checker uses one additional linear combination
of the old rows, found by linear programming. With the row order
and bar signs of [nextstar.py](nextstar.py), the integer weights
in [twostars.py](twostars.py) divided by 10⁹ give

    c·v₂ + Σ λᵢ (old comparisons) + Σ μⱼ (bar rows) = e·v,
    min λᵢ ≥ .002,                 ‖e‖₁ < .0001.

The error bound uses interval evaluation of the entire row, including c.
Since .002/6 > .0001 the required strict sign follows. We now
have (1), a contradiction. This finishes the exclusion.

As in [nextstar §3](nextstar.md#3-finite-consequence), compactness
gives positive separation in maximum corresponding vertex distance
for disjoint copies in the box, and a uniform finite packing bound
with O in any unit ball. We do not obtain a numerical separation
distance.

## 5. Deleting one face

For sharpness take the exact old band from [fourchain §2](fourchain.md#2-exact-equations-and-the-projection).
We first work on its closed eight-face version, passing to the
nine-face lifted strip below. In each construction retain the
**P,W** opening of [shut §6](shut.md#6-opening-both-double-folds-exactly).
At parameter ε = 0 we have P = Q = T and W = U. For small ε > 0,
P is the rotation of T about OU through ε, W the rotation of U
about OP through ε and Q the southern common tip of O,W,V.
The velocities at zero are

    P′ = U × T,    W′ = −P′,    Q′ = 0,

where O is the origin. The last equality follows since T·W′ = 0.
In the limit the reduced graph consists of the old band with OUT
and OTV. We give exact unit constructions of S and Z extending
these same moving faces in three different ways.

### Removing UCS or USZ

Use a unit spoke function L(x,r,σ) giving a unit neighbor of a
unit spoke x at U. Let h be (−1,−r,0) normalized to unit length,
let k be the upward unit vertical and put

    a = x·h,     b = x·k,     D = a²+b²,     q = σ√(D−1/4),
    L(x,r,σ) = ((a/2+bq) h + (b/2−aq) k) / D.

Directly |L| = 1 and L·x = 1/2. Set Z = U + z with

    z = L(P−U, .623, −1).

For the two deletions use the following choices.

| Omitted | S | Retained |
| --- | --- | --- |
| UCS | U + L(z, .603, +1) | USZ, UZP |
| USZ | U + L(C−U, .603, −1) | UCS, UZP |

All square roots have positive radicands at zero, so these are
smooth paths for small ε. In each case the two extra faces in the
limit extend the projected graph, taking T for the reduced label
of P. This uses the narrow interval in azimuth between c and t.

### Removing UZP

Here we use a second backtrack. Rotate B about the oriented axis
from U to C through ε to obtain S. Rotate C about the oriented
axis from U to this moving S through −ε to obtain Z. Thus both
retained faces UCS, USZ are exact and tend to the old face UBC.
At zero,

    S = B,    Z = C,     S′ = Z′ = (C−U) × (B−U).

The motion of the second axis has no first-order contribution
at zero rotation. The reduced graph is unchanged.

## 6. Verifying injectivity and disjoint layers

Run from this directory with Python 3.10 or later.

    python3 -BS fourchain.py
    python3 -BS inner.py
    python3 -BS shut.py
    python3 -BS nextstar.py
    python3 -BS twostars.py

All numerical inequalities are checked with outward rational
intervals using [shut.py](shut.py). The last replay tests both
choices of rim neighbor. For the three reduced graphs the vertical
projections have oriented double areas above .005 and a supporting
edge for every pair with strict margin above .005, as in fourchain §2.
Thus actual face pairs whose reduced common vertices are already
shared in the domain remain properly separated under small perturbations.

For the other pairs use the [moving midpoint argument of shut §6](shut.md#6-opening-both-double-folds-exactly).
For each pair f,g with split labels, the checker finds a vector
normal to the common reduced feature. Its products with all vertex
differences f minus g involving a label outside the common feature
are strictly positive at zero. For each split pair of vertices
with the same reduced label its product with the **velocity**
difference is strictly positive. Project the vector off the
differences of the moving midpoints of the common labels, so all
those midpoints stay at the same height. This keeps both strict
tests for small ε > 0, with the split vertices on opposite sides.
Only the actual shared simplex can remain in the intersection.
The derivatives of the new unsplit S and Z in the first two
constructions are unnecessary.

Pairs entirely on the previous patch are covered by shut §6.
Here are the additional checks for pairs involving a retained face.

| Omitted | Faces in reduced graph | Additional pairs with split labels |
| --- | ---: | ---: |
| UCS | 12 | 5 |
| USZ | 12 | 5 |
| UZP | 10 | 12 |

Finally take the mutually disjoint small neighborhoods of vertical
translates of the reduced graph as in [shut §7](shut.md#7-infinitely-many-disjoint-copies-including-on-the-lifted-path),
with heights and neighborhood radii tending to zero. Inside each
use a sufficiently small opening. This gives infinitely many
pairwise disjoint embedded patches with a common limit.

For the lifted strip, **first** choose an embedded old lift
sufficiently close to the old projection within each neighborhood,
as supplied by [fourchain §§3–5](fourchain.md#3-independent-shifts-on-countably-many-cuts).
Use actual lifted coordinates in the formulas, with B and C the
positive-index occurrences next to U. Then choose ε separately
for that fixed lift. For the first two deletions no split label
is an old label repeated in the lift, and the support tests apply
to each occurrence separately. In the last deletion the two added
faces converge to the actual positive-index UBC. The repeated
negative-index occurrences of 3 and 4 belong to old faces disjoint
from this UBC in the fixed lift. They already have positive
distance from it, which persists by taking ε sufficiently small.
Faces meeting this actual UBC use the checked separations above.
This order of choices needs no uniform gap between lifts.
