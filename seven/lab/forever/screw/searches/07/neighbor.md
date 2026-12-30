# Seven 07 · Two complete stars and two critical angles

30 December 2026 · Draft for independent review ·
[Checks](neighbor.py) · [Eight-face criterion and motion](dial.md)

The neighboring star can be filled on the entire allowed side of
the exterior hinge, including both endpoints. Its center B is the
vertex moving tangent to the exterior face at the transition. The
sharp bound on the motion of OB is still attained.

There is also a second, smaller critical angle. This one decides
whether **one** embedded copy exists at the specified angle. For
the [fourchain reference](fourchain.md#2-exact-equations-and-the-projection)
the two angles are about **85.810° and 108.585°**. The reference
angle 107.987° is between them.

## 1. The two questions

Use exactly the frame and parameter rectangle of
[dial §1](dial.md#1-what-is-prescribed). With U at zero and lower
case for position vectors, put

    h = √3/2,    k = (0,0,1),    a = (1,0,0),    b = (1/2,h,0),
    o = (1/2,y,z₀),     c = (r,v,f),    z₀,f > 0,
    .83 ≤ w = o·b ≤ .87,       −.4 ≤ r = a·c ≤ −.365,
    e = b+c,      j = c−b,     N = b × c,
    d = (1−cos H)e/2 + sin H N,                  0 ≤ H < 2π.

The unit spokes have y = (w−1/4)/h and v = (1−r)/(2h).
In particular D = U at zero. Use these twelve oriented faces

    UOA, UAB, UBC, BDC, UCS, USZ, UZP, UPO,
    AGB, BGF, BFE, BED.

They are two complete seven-stars sharing UAB and UBC. There
are no identifications beyond common labels. The links at U and B
are respectively O,A,B,C,S,Z,P and A,G,F,E,D,C,U in cyclic order.

* **Single** asks for one embedded patch with U,O,A,B,C,D exactly
  as prescribed. Every triangle must be unit equilateral, placed
  by its affine map.
* **Accumulation** asks for pairs of disjoint embedded unit patches
  tending to a common labelled map with these six positions in
  the limit. The other six vertices are free in both questions.
  In every positive case we give an interval of realizations
  disjoint at all different times.

Set

    t₀ = (2 o·c − w)/(o·N),         H₀ = 2 arctan t₀,
    τ = f/(2 N·k),                  H* = π/2 + arctan τ.

| Exterior angle | Single | Accumulation |
| --- | --- | --- |
| H = 0 | No | Yes, approaching from 2π |
| 0 < H ≤ H₀ | No | No |
| H₀ < H < H* | Yes | No |
| H* ≤ H < 2π | Yes | Yes |

These answers hold also on deleting the four added faces. The two
negative results already occur on subsets. A positive result supplies
a particular completion. Other choices of the free spokes may behave
differently.

The no-accumulation entries follow from [dial §§2–3](dial.md#2-limiting-comparisons-and-the-exterior-face)
on the first eight faces. We retain its conclusion about the
forced change of w near H*. The remaining claims are proved below.

## 2. First contact is with UO

Take 0 < H < π and write t = tan(H/2). In the basis b,c,N put

    o = λ b + μ c + ν N,
    λ = (4w−2 o·c)/3,      μ = (4 o·c−2w)/3,      ν = 4 o·N/3.

We have λ > μ > 0, ν > 0 and .65 < 2μ/ν = t₀ < 1 throughout
the rectangle. The key identity is

    o = (λ−νt/2)b + (μ−νt/2)c + (ν/sin H)d.

For t ≤ t₀ these coefficients are nonnegative with at least two
positive. Their sum λ+μ+ν cot H decreases with H and remains
strictly above one even at H₀. Indeed its endpoint value is
λ+ν²/(4μ). Using |o|² = λ²+λμ+μ²+3ν²/4, the checked inequality is

    3μ(λ+ν²/(4μ)−1) = 2−2w−(1−2w+2 o·c)² > 0.

Dividing by the sum gives a point strictly inside segment UO on
the face BDC. At equality t = t₀ it lies inside BD. The edge and
face have no common vertex. This proves the single obstruction,
which also rules out approaching the shut hinge through small
positive H. At H = 0 itself the two labelled tips coincide.

## 3. Completing the links

For unit vectors i,j use the two common unit tips

    L±(i,j) = m(i+j) ± √((1−m)/(1−(i·j)²)) (i × j),
    m = 1/(2+2 i·j).

For U use [dial §5](dial.md#5-two-choices-of-the-free-spokes),

    s = (b+T²j−2T N)/(1+T²),     p = o/2 − o × a,    z = L₋(s,p).

For B use spokes measured **from B**,

    d' = d−b,     G−B = a,
    F−B = l = (1/2, h(1−q²)/(1+q²), 2hq/(1+q²)),
    E−B = u = L±(l,d').

Here d' always denotes a relative position. Dots over letters
denote time derivatives. These formulas give all unit edges by
rotation or the two tip equations. The checker verifies positive
radicands and nonzero denominators throughout.

| H | T | q | Tip at E |
| --- | ---: | ---: | --- |
| H₀ < H < π | 10 | 17/20 | minus |
| π ≤ H ≤ 3π/2 | −20 | −1/2 | minus |
| 3π/2 ≤ H ≤ 2π | −20 | −1 | plus |

Both choices work at 3π/2. Read 2π as a limit only. The rows
need not fit together continuously as H varies.

### The single construction between the two thresholds

Take H₀ < H ≤ H*. Here t₀ < t = tan(H/2) < 1.5. In the first
row the star at U is embedded by dial §5. Adding AGB extends UAB
to a rhombus inside the same projected sector. Define

    R(X) = (2b−c)·X,         Q(X) = (2c−b−t N)·X.

The following separations are in space, before any motion.

* On BDC and BED, R is positive except at C. Indeed R(B) = 1.5,
  R(D) > 0 and R(E) > 0. On the vertices S,Z,P the functional is
  strictly negative. This separates UCS,USZ,UZP from the two
  added faces except for the prescribed vertex C.
* Q vanishes at B,D,U, is positive at C,E and negative at O,A,P.
  For O this uses exactly t > t₀. For vertex P check at t₀ and use
  N·p > 0. Thus UOA and UPO also miss BDC and BED.
* Above the plane of the rhombus the third coordinates of C,D,E
  are positive. BDC and BED meet it only at B. Their common edge
  BD is the entire mutual intersection since det(d',j,u) < 0.
  In fact the BDC plane separates BED from UBC. Relative to B,
  its normal d' × j is negative on u and positive on −b. Each
  of these triangles meets the plane along its respective edge
  BD or BC, so the two meet just at B.
* BGF and BFE are in y ≥ h. The first star has y < h away
  from B, and so does BDC. For D, the y coordinate increases up
  to H* in this interval since its derivative is
  (sin H)(h+v)/2 − (cos H)f/2 > 0. This follows from t > .65
  and f < .5. At H* we have d' = ρj + Q₁ k with ρ > 0 by
  [dial §6](dial.md#6-at-and-above-the-critical-angle-up-to-π),
  and j_y < 0. The rhombus meets y = h along BG, with BFE
  meeting that plane only at B.
* Relative to B, the functional x−.3z is positive on the G,F
  spokes and negative on E,D, separating BGF from BED except
  at B. The adjacent pairs BGF,BFE and BFE,BED share only
  their intended edges. The first has distinct opposite tips
  since u_z > 0, the second by det(l,d',u) ≠ 0.

These tests cover every pair. They prove existence on the full
gap left by the contact calculation.

## 4. Moving the two stars for H* ≤ H < π

Use row one. We describe the motion of the twelve vertices.
All assertions concern a sufficiently small interval starting
at time zero. Its length may depend on the starting shape.

**Static separation and order at B.** View the link at B along k.
The successive spokes

    a−b,  a,  l,  u,  d',  j,  −b

make one positive turn in projection, with just the step d' to j
zero at H*. Indeed l_y,u_y > 0, d'_x < 0, and the oriented areas
from l to u and u to d' are positive. Both d' and j are in the
left half plane, with (d' × j)·k ≥ 0. The remaining order follows
from a,b and j_x,j_y < 0 with det(j,−b,k) > 0. At equality
the two rays agree with positive ratio ρ.

For the spatial embedding, the U star and rhombus work as in §3.
The y test separates BGF,BFE from the U star except at B.
The e product separates BDC,BED from that star away from their
prescribed contacts. It is 1.5 at B,C, strictly smaller on the
other star vertices and strictly larger at D,E by H > π/2
and e·u > 0. For pairs incident to B the projected order suffices,
including the one collapsed step. In detail, D and C project
on the same ray there, with nonzero lengths. In space the plane
of BDC separates BED and UBC. At H* its oriented normal
M = d' × j has M·u < 0 since det(u,d',k) > 0, d' = ρj+Q₁k
with Q₁ > 0, and M·(−b) > 0. Thus the two faces meet only
at B and each intersects BDC exactly along its own edge.
Every other pair at B has ordinary separated projected sectors
or is an ordinary edge pair.

**Motion.** Start with [dial §6](dial.md#6-at-and-above-the-critical-angle-up-to-π).
Keep U,A,O,S,Z,P fixed before the common translation. Rotate b
about a with speed 1/h, continue c as a common tip of b and s
and choose H linear in time. Thus at zero

    ḃ = k,        ċ = −f (c × s)/(b·(c × s)),
    M·ḋ = σ,      M = d' × j.

Use the rate formula of dial with the following targets and
with x = cot(H/2) at the starting shape.

| Starting angle | σ | Angular speed ω of l about a |
| --- | --- | --- |
| H = H* | ρ M·ċ/2 | 1/4 |
| H > H* | 7/5 | max(0,6x−2.1) |

Here ρ = 1/2 − hf/√(1−f²). The change to 7/5 away from the
threshold works because dial only needs a positive initial product
at D there. Keep G−B = a and rotate l at the indicated constant
rate. Use the same tip branch for u throughout. Finally translate
everything by time squared times W/8 for W = (.3,.88,.37).

For clarity the new speed checks use the relative velocity
v_D = ḋ−k at time zero. The orthogonal basis j−d'/2,M in the
plane perpendicular to d' has both lengths h. Differentiating
j·d' = 1/2 gives

    v_D = ((d'·(k−ċ))(j−d'/2) + (σ−M·k)M)/h²,
    l̇ = ω a × l,      u·u̇ = 0,      l·u̇ = −u·l̇,      d'·u̇ = −u·v_D.

The checker solves the last three equations by cross products.
The new oriented normals a × l, l × u, u × d' have strictly
positive products with the velocities at every incident corner,
using k at B,G and k+l̇, k+u̇, k+v_D at F,E,D respectively.

**Between times.** The height argument along W in dial §6 works
unchanged for the U star including the rhombus. It uses the
extended sectors and G−B = a. The same argument of dial for
BDC against the U star still applies. For the remaining contacts
we spell out the projection test, especially at the zero step.

Suppose intersections occur for times s < t tending to zero.
Fix the two faces on a subsequence. The limiting material points
agree in the initial embedding. At one time project along the
exact forward displacement divided by t−s of the other face's
material point. The projected points now coincide, and the
direction tends to the velocity on their common simplex. This is
the [secant argument](https://github.com/minormobius/agent01/blob/1d4eb6cbfc660b999b98b71739c1b74cb652a9bd/audits/astra/four-d/c-5c06d5eb19c37/README.md).
For an ordinary single face this contradicts projective injectivity.
At an edge the two faces project to opposite sides with injective
common edge by their strict velocity signs there. At B
with strictly separated projected sectors the only common image is
B. In each case agreement would already hold at the comparison
time, contradicting nonzero displacement. The edge BG also has
strict signs at both ends on the rhombus side.

For pairs involving BDC choose its point for the secant. Its
product with the current M is strictly positive by dial §6 even
at the threshold. Along BD the other face has a strict velocity
sign at both ends. For a contact only at B the limiting direction
is k. Even the collapsed sector stays away from the nonadjacent
sectors since its two projected spokes have the same nonzero
direction in the limit.

There remains BED against UBC at H*, sharing just B but aligned
along the projected D,C rays. Use the **UBC point** for the
secant and compare at the time of BED. Its barycentric weight
at B tends to one. For either comparison time i = s,t, the
average B velocity has product with M(i) bounded below by
a positive constant times s+t. Indeed the two first partials
of M(i)·(ḃ(ξ)+ξW/4) at i = ξ = 0 are strictly positive by
dial §6. Integrate in ξ from
s to t and divide by t−s. The C product stays strictly positive.
The U product is O(s+t), multiplied by a weight tending to zero.
Hence the exact secant has strictly positive product with M(i).
This restores the missing positive angular step d' to j. All
other steps stay strictly positive, and the turn count is one
by continuity. Thus the projected sectors BED and UBC meet only
at B after all. This proves joint injectivity.

At H* the initial speeds at U,A,O are zero and B has speed k.
Consequently the sharp lower bound on Δw/D₄ in dial (1) is
attained even with the full second star.

## 5. The other half and the shut limit

**π ≤ H < 2π.** Use the last two rows of §3. Along e the
projection coordinates can be taken as products with j,N/h,
in that order, since j × (N/h) points along e. Seen from B,
the rays to C,U project along the positive horizontal axis.
The ray to D projects to (1/2,h sin H). The rays to A,G are
in quadrant II in positive order, and the F,E rays have strictly
negative second coordinates. The checker verifies the three
positive steps from G through F,E to D. Thus the B link has
one turn, with zero steps C to U and possibly D to C.

Perturb the projection to e+εN with sufficiently small ε > 0.
The zero steps become positive by N·N > 0 and M = N at π.
The U star projects injectively by [dial §5](dial.md#5-two-choices-of-the-free-spokes).
Its projection lies inside the sector at B from BC to BA.
Indeed the oriented products along e from j to the other rays
are 2N·X for vertex X, strictly positive on O,A,S,Z,P and made
positive at U by the perturbation. From a−b to the remaining
rays the products are strictly negative by the checker. Thus
the new sectors outside BC to BA are disjoint from the old
star except for the prescribed contacts. The entire patch
projects injectively, so translations give the required family.

**H = 0.** Use small times t > 0, angle 2π−t and translation
t e + t² N/2 as in [dial §7](dial.md#7-the-other-side-and-the-fully-shut-endpoint).
Keep G−B and l fixed and continue the plus tip u of the last
row. Each copy is embedded by the preceding paragraph. The U
star and BDC are already separated between times by dial.
At time zero the B-relative D velocity is −N. Solve the same
tip equations as in §4 with l̇ = 0. The checker verifies that
the normals of BFE and BED are strictly positive on all their
corner velocities, now adding e for translation.

At zero D = U. Besides the old double face the new contact
requiring attention is the edge BD of BED lying on BU. In
coordinates

    X₁ = e·X/3,         Z = N·X/|N|²,

at time t the U star has X₁ ≤ 1/2+t and Z ≥ t²/2. The BDC plane is

    Z = t²/2 − 2 tan(t)(1/2+t−X₁).

BED lies on or **below** this plane, since E is strictly below
at zero and BD is common. It also has Z ≤ t²/2 by its three
corners. Thus BED at the earlier time s misses the later U star.
For X₁ ≤ 1/2+s the later plane lies strictly below the earlier
plane and below s²/2 as in dial. This separates later BED from
both earlier BDC and the earlier U star. In the reverse comparison
later BDC lies on the strictly positive side of the earlier BED
plane. For B,D this follows from the strict velocity products,
and for C from det(u,−b,j) = −N·u > 0 at time zero.

For completeness, the U star together with AGB and BGF moves
by common translation and projects injectively along e+(s+t)N/2.
The ordinary pairs within the four new triangles use the secant
test of §4 with strict velocity signs. For the other cross pairs,
BFE meets the limiting U star only at B, and BDC meets AGB,BGF,BFE
only at B. In projection along e the corresponding sectors have
strict angular gaps even with UBC and BDC each reduced to the
positive horizontal ray. No nonzero point of either reduced
sector projects back to B. The secant direction tends to e,
so these gaps persist. This exhausts the possible intersections.
It proves joint injectivity up to, but excluding, the shut time.

## 6. Replay and limits

From this directory run Python 3.10 or later with assertions on.

    python3 -BS dial.py
    python3 -BS neighbor.py

For the numerical reference also use `python3 -BS fourchain.py`.
The new checker rounds interval endpoints outward on a grid of
10⁻¹² by integer arithmetic. A failed enclosure bisects a closed
cell and verifies both children, with a hard depth limit. The
static tests use w,r. The other tests need only r and one angle
parameter, or just r at the endpoints.

* In §3 the single-copy test covers .65 ≤ tan(H/2) ≤ 1.5.
* In §4 use 0 ≤ x = cot(H/2) ≤ √(1+τ²)−τ, with the upper endpoint
  in (2/3,.8). The checker intersects each x cell with the
  enclosure from its r interval and checks the critical case
  separately. Here d' = (c−x²b+2xN)/(1+x²).
* In §5 the two ranges use tan((H−π)/2) and tan((2π−H)/2)
  respectively, each in [0,1]. The contact angle at the reference
  is in (85.80979°,85.80984°) by the arctangent bounds in dial.

The claim concerns these two adjacent stars with four prescribed
faces. The constructed interval lengths are qualitative. It remains
open here whether the extra star at A can also be completed while
preserving the critical motion, or forces the threshold to move.
