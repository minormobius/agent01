# Seven 07 · The exact transition at the exterior hinge

30 December 2026 · Draft for independent review ·
[Interval checks](dial.py) · [Eight-face test](eight.md)

Fix the shapes of the first three faces of the seven-star in the
range below. Turn the eighth triangle around its rim edge BC. **One
open interval of angles forbids accumulation. Every other angle
admits a continuous family of pairwise disjoint copies** with the
prescribed limit on those four faces. This includes both endpoints,
one a shut hinge. At the other endpoint there is a sharp lower
bound on the change of a different hinge.

At the [fourchain reference](fourchain.md#2-exact-equations-and-the-projection)
the exterior angle is between 107.9873° and 107.9874°. Increasing
it by between .59769° and .59772° reaches the transition near
108.58505°. There and up through 111.1188° the motion has to
shorten OB in the direction of positive face order. In particular
even allowing all the other angles to vary, locking the fold on UA
would give a different answer.

## 1. What is prescribed

Use the eight oriented unit equilateral faces

    UOA, UAB, UBC, BDC, UCS, USZ, UZP, UPO.

We ask for pairs of disjoint embedded copies converging vertex by
vertex to a common map. Only the **limit** on the first four faces
is prescribed. The limit may have coincidences, and S,Z,P are free
subject to the unit edges. We also give positive examples with
every two different times disjoint. These are local results about
the eight faces. Extending the motions to surrounding stars remains
a separate problem.

Write lower case for vectors from U. In an orthonormal frame, allowing
a reflection of the entire question, set

    h = √3/2,     k = (0,0,1),    a = (1,0,0),    b = (1/2,h,0),
    o = (1/2,y,z₀),       c = (r,v,f),          z₀,f > 0,
    .83 ≤ w = o·b ≤ .87,         −.4 ≤ r = a·c ≤ −.365.

Thus O and C are on the same side of UAB. We have y = (w−1/4)/h,
v = (1−r)/(2h) and the third coordinates follow from unit length.
The two parameters can also be read from the squared lengths
OB² = 2−2w and AC² = 2−2r. Put

    e = b+c,      N = b × c,      N_z = N·k > 0,
    d = (1−cos H)e/2 + sin H N,                     0 ≤ H < 2π,
    M = (d−b) × (c−b) = −cos H N − sin H e/2.

This is the whole circle of possible tips D. Angle zero means D = U,
and π gives a flat extension across BC. Define

    τ = f/(2 N_z),             H* = π/2 + arctan τ.

**Criterion.** Accumulation is impossible exactly for 0 < H < H*.
Equivalently the obstruction is the pair of strict inequalities

    d·N > 0,        M·k < 0.

The entire old [coordinate box](eight.md#1-patch-and-coordinates)
passes these two tests and the frame hypotheses. Throughout
π/2 ≤ H < H* we also give single embedded examples, so exclusion
there genuinely needs a second copy. We make no claim of single
embeddability for every smaller positive H.

**Forced hinge motion.** In a converging pair name the copies I,II
so II is above I on UAB in the direction of k. Put

    D₄ = max |II(X)−I(X)| over X = U,A,B,O,
    Δw = w(II)−w(I),      measuring each w relative to its own U.

At H = H* every sequence of such pairs satisfies

    lim inf Δw / D₄ ≥ z₀ > .48.                              (1)

Our family attains z₀. More generally the lower limit stays
strictly positive for

    H* ≤ H ≤ π/2 + arctan(τ+δ),
    δ = .01 throughout the rectangle, increased to .05 for w ≥ .85.

Thus OB strictly decreases in this order for sufficiently close
pairs. The bound z₀ is asserted only at the threshold.

## 2. Limiting comparisons and the exterior face

We first work with 0 < H < π. As in [eight §2](eight.md#2-force-the-motion-at-u-from-three-centers),
pass to a subsequence fixing the signs on all faces. The four
prescribed faces have the same sign since their shared hinges
are open. Take that sign positive. Divide displacements II minus I
at U,A,B,O by D₄, then take limits V,V_A,V_B,V_O. The largest
of the four lengths is one. Each incident positive face gives
a nonnegative normal product at that corner, by the
[corner estimate](../../hinges.md#1-moving-in-from-a-corner).
This applies even for BDC at B. The other two corners can move
much faster. Unit bars between the four selected vertices give
their linearized length equations by subtraction of squares.

Write N₀ = o × a = (0,z₀,−y), N₁ = a × b = h k. The key fact
proved in §3 is that if V ≠ 0, its direction u cannot satisfy

    u_x > 0,      0 ≤ u_y ≤ L u_x,     0 ≤ u_z ≤ (z₀/y)u_y.   (2)

Here we first use L = (1/2+r)/(−2rh). Section 4 will use a
slightly larger L verified by the same test.

For 0 < H ≤ H* use the exact transfer

    g = a/2 + 2r b,     F_A = b−a/2,     F_B = a+(2r−1)b,
    g·V = F_A·V_A + F_B·V_B.

Indeed the difference reduces to the three bar equations on UAB.
F_A is a strictly positive combination of N₀,N₁. The choice of
2r gives F_B·(c−b) = 0. Both N and M are perpendicular
to c−b and independent. In F_B = α N + β M, product with b gives
β > 0 since F_B·b = 2r−1/2 and M·b = −3 sin H/4. Product with k
gives α = −β M·k / N_z. This is precisely where the threshold
enters. Thus α ≥ 0, with strict inequality for H < H*.

Consequently g·V ≥ 0. Together with N₀·V,N₁·V ≥ 0 this gives
(2) whenever V ≠ 0, impossible by §3. Thus V = 0. Both products
at A vanish and the AU bar gives V_A = 0. The AB and UB bars
now give V_B = β₀ k with β₀ ≥ 0. The UO and AO bars give
V_O = γ N₀ with γ ≥ 0. **Below** H* we also have β₀ = 0 since
M·k < 0. To exclude that case completely, repeat the argument
with normalization on U,A,B alone. It uses no O velocity and
then all three velocities vanish, contradicting normalization.

**At** H* we have max(β₀,hγ) = 1 in the four-vertex normalization.
Expanding w gives Δw/D₄ → z₀(β₀+hγ) ≥ z₀ along this subsequence.
Taking a subsequence realizing the lower limit proves (1).

## 3. The forbidden directions at U

Here are details extending the [eight-face argument](eight.md#3-the-hinge-on-uo)
to the whole rectangle. The rational tests for this section are
in `negative` in [dial.py](dial.py). For any L used in (2) we may
enlarge it to the checked upper endpoint on its parameter cell.
Write m = a−o/2, n = −N₀. From (2) and the checked bounds,

    −.4 ≤ c·u < 0,       o·u > 0,      m·u > 0,
    0 ≤ N₀·u/(2m·u) ≤ R = z₀ L/(1.5−yL) < .15.

Indeed the upper bound for c·u uses r+L(v+fz₀/y) < 0, and the
ratio is largest at u_y/u_x = L, u_z = 0. For the latter, increasing
u_z/u_x decreases the ratio since y(1.5−yL) > z₀² L, using
y²+z₀² = .75 and L < 2y.

**Shadow at O.** Parametrize the actual spoke p around o by

    p = o/2 + m cos θ + n sin θ,     0 < θ < 2π,
    t = −cot(θ/2),      (1+t²)p = o−a − 2tn + t²a.

As in [eight §3](eight.md#3-the-hinge-on-uo), the old path a,b,c
stays inside the cap o·x > 1/2 after a, since w,o·c > 1/2.
Its bearing in the (m,n) axes goes clockwise through quadrant IV
to quadrant III. We check

    m·b > 0,    n·b < 0,    m·c < −.6,    −.17 < n·c < 0.

Let θ_c in (π,3π/2) be the final bearing. Thus θ_c−π < .29
and tan((θ_c−π)/2) < .15, also directly from the half-angle
formula and .17/.6. Larger bearings up to 2π are blocked by
the path crossing the radial arc op. This applies in the actual
links too, so a limit p = a can only come from θ tending to zero.

**Shut UO.** For p = a the sign-preserving case is impossible
by the [nesting test](shut.md#3-a-directional-test-at-a-shut-hinge).
The first strand p → o is higher along −N₀ since the actual
N₀·p = −(3/4) sin θ is negative. This requires m·u ≤ 0.

If the sign changes, then z = o, where z denotes the spoke to Z.
Indeed for z distinct from o,b the exits at a toward z and b are
distinct from each other and from the folded strand. The end-disk
argument of [eight §3](eight.md#3-the-hinge-on-uo) forces equal
signs. For z = b the cycle o,a,b,c,s,b,a has no second shut hinge
since a·c < 0 and o ≠ b. A single change is impossible.

For z = o take the two common tips s of o,c from the formula
L± in eight §3. Both have s ≠ b, thus UC and US stay open.
For L₋ the product of c × s with u is strictly negative and for
L₊ so is that of s × o. These are checked on the three rays
(1,0,0), (1,L,0), (1,L,Lz₀/y) spanning (2). Both violate a
positive face comparison.

**Open UO.** For p ≠ a the open hinge forces

    0 ≤ (1−t²) N₀·u + 2t m·u.

Hence t ≥ −R, and θ ≤ θ_c by the shadow. The distance |p−c|
is largest at t = −R since θ increases toward θ_c with difference
less than π, and c·p increases. The checker bounds the distance
at that one endpoint, using an upper bound on R. Also p_y,p_z
are positive since |t| ≤ .15. As p_x ≥ −1/2 we obtain

    |p−c| < .32,       p·u ≥ −.5,

with equality in the second only for u = a and p = o−a.
All three fan signs through c,s,z,p must be positive. A shut US
or UZ would give |p−c| = 1. Shut UC and UP together would force
s = b and z = o, contradicting w > .5. Between two positive
signs there cannot be just one change.

**Wider fan estimate.** We include the changes to the
[fan lemma](eight.md#4-the-narrow-interval-and-the-exact-endpoint).
Write

    l = c × s,     j = s × z,     q = z × p,
    I = c·j,       J = p·j,       K = c·q.

Since c·z and p·s are in (.18,.82), the identity
I² = .75²−(c·z−.25)² gives |I| > .48, likewise |J| > .48.
They agree in sign since |I−J| < .32. Put W₀ = c−(K/J)s.
Then |W₀−c| < .32h/.48 < .578. Its unit direction Q has
c·Q > .81 by the acute angle and sine bound. Thus |c−Q| < .62
and |p−Q| < .94, giving p·Q > .5.

The dual rays l × j, j × q, q × l are I s, J z, J W₀,
with determinant of l,j,q equal to IJ > 0. Nonnegative normal
products express u as a nonnegative combination of these rays.
The positive sign for I,J contradicts c·u < 0. Otherwise −u has
the direction of

    F = αs + βz + γQ,      α,β,γ ≥ 0.

Put x = .4−c·z. From c·F ≤ .4|F| we obtain
.1α + .4γ ≤ xβ. Thus β > 0, 0 ≤ x < .22, α ≤ 10xβ.
And c·z+p·s = 1+(p−c)·(s−z) > .68 gives p·s > .28+x.
With t₀ = .28+x we have

    (t₀α+.5β)² − |αs+βz|²/4
      = α[(t₀−.25)β + (t₀²−.25)α]
      ≥ αβ(.03−.716x+5.6x²+10x³) ≥ 0.

The quadratic part including the constant has negative discriminant.
Therefore p·F ≥ |F|/2, strictly if α or γ is positive. We must
have u = a, p = o−a and z = −a. As in eight §4, for s = L₋(c,z)
the checker finds (c × s)·a < 0. For L₊ it expresses c as a
strictly positive combination of the independent vectors p,o,−s.
The short arcs cs and po then cross transversely in their interiors,
impossible in the approaching embedded stars. This finishes (2).

## 4. How far the forced motion persists

Take H in the stated interval at or above H*. Suppose along a
subsequence Δw/D₄ has a nonpositive limit. With the normalization
of §2, the bar equations on UAB give a common infinitesimal rotation
ω about U after removing V. This follows also by dimension, since
the three independent bar equations leave three relative degrees
of freedom. The two bars to O then give

    V_A = V + ω × a,     V_B = V + ω × b,
    V_O = V + ω × o + λ(a × o).

In Δw/D₄ the rigid part cancels. The limit is −λ h z₀, so λ ≥ 0.
Define P₀ = N₀·V, T₀ = yω_y + z₀ω_z. Normal products at A on
UOA and UAB, then at O on UOA, give

    T₀ ≥ −P₀,      ω_y ≤ V_z,
    ω_x ≤ (4/3)P₀ + (2/3)T₀ − λ.

For the exterior product at B write

    M/sin H = (X,Y,Z₁) = (τ+η)N − e/2,     0 ≤ η ≤ δ,
    Z₁ = η N_z,       E = hX−Y/2.

The rotational contribution to this product is

    h Z₁ ω_x − Z₁ ω_y/2 − E ω_z.

Substitute the upper bound for ω_x, dropping −λ, and
ω_z = (T₀−yω_y)/z₀. The coefficients of T₀ and ω_y are

    2h Z₁/3 − E/z₀ < 0,        E y/z₀ − Z₁/2 > 0.

The checker uses E at zero as a lower bound and Z₁ at δ as an
upper bound. Substituting −P₀ and V_z respectively yields

    0 ≤ X V_x + (Y+E+2h z₀ Z₁/3)V_y + (1/2−2h y/3)Z₁ V_z
      ≤ X V_x − G V_y,
    G = −Y/2 − hX − Z₁ z₀/(2y).

The last step uses y < h and 0 ≤ V_z ≤ z₀ V_y/y from the first
two normals. We have X > 0 increasing and G > 0 decreasing in η,
since X' = hf and G' = −(f+N_z z₀/y)/2. Therefore V ≠ 0 gives
(2) with L = X(δ)/G(δ), excluded by the same §3 checks.

If V = 0, equality forces T₀ = ω_y = 0 by the two strict coefficient
signs. Hence ω_z = 0, and ω_x ≤ −λ. The UAB product at B gives
ω_x ≥ 0, so λ and ω vanish too, contradicting normalization. This
proves strict positivity of the lower limit. The argument constrains
the motion of O even though the comparison on BDC uses just B.

## 5. Two choices of the free spokes

For t = 10 and t = −20 put

    s = [b + t²(c−b) + 2t(c × b)]/(1+t²),
    p = o/2 − N₀,          z = L₋(s,p).

The first is a rotation about c and the second has unit length
and product 1/2 with o. Here and in §3, for i·j = q₀ and
a₀ = 1/(2+2q₀) the two common unit tips are

    L±(i,j) = a₀(i+j) ± √((1−a₀)/(1−q₀²)) (i × j).

The intervals certify all square roots strictly positive.
This supplies exact unit lengths throughout the rectangle.

**Choice +10.** The star projects injectively along W = (.3,.88,.37).
All successive determinants against W are positive. In projection
from ray a, b is in the first open half turn and c,s,z,p,o are in
the second. Thus the angular steps add to one turn. Extending each
triangle to the whole sector of nonnegative combinations of its
spokes gives a graph over the whole projection plane. Also

    e·b = e·c = 3/2,       e·x < 3/2 for x = o,a,s,z,p,0.

For π/2 ≤ H ≤ π we have e·d ≥ 3/2. The star meets BDC exactly
along BC. This proves the promised single examples.

**Choice −20.** All spokes except b,c have strictly positive product
with N. Along e the rays b,c project oppositely and the remaining
rays lie in a single open half plane. The determinants for the
chain c,s,z,p,o,a,b against e are positive. Thus it runs through
one half turn. For any sufficiently small ε > 0 the projection
along e+εN is injective on the star, since BC now makes a positive
step strictly below π and the total turn stays near 2π.

## 6. At and above the critical angle, up to π

Take H* ≤ H < π and choice +10. We construct an analytic motion
for sufficiently small t ≥ 0. The interval length is unspecified.
First keep U,A,O,S,Z,P fixed. Rotate b
about a with angular speed 1/h, so

    b'(0) = k,      b''(0) = (0,−1/h,0).

Take c(t) as the continuing common tip of b(t),s. Write l = c × s.
Since b·l < 0 the intersection is regular. Differentiation gives

    c'(0) = C₁ = −f l/(b·l).

In particular N·C₁ > 0 since N·l > 0. Also M·C₁ > 0 since
e·l = b·l < 0 and π/2 < H < π. Take d(t) by the formula of
§1 with moving b,c and an angle H(t) starting at H. Its initial
rate can set M·d'(0) to any chosen positive number since the
partial derivative in H is −M.

**The delicate product at B.** For H > H* we already have M·k > 0.
At H = H*, M·k = 0 and

    d−b = ρ(c−b) + q k,       q > 0,       ρ > 0.

Indeed both vectors on the right are perpendicular to M. Taking
products with k and c−b gives
q = (d·k−f/2)/(1−f²) and ρ = 1/2−q f.
The numerator for q is −cos H f/2 + sin H N_z > 0.
To see ρ > 0, the identity
1 = |d−b|² = ρ²+2ρqf+q² with ρ = 1/2−qf gives
q² = (3/4)/(1−f²) < 1 since f < 1/2.

Choose M·d'(0) = ρ M·C₁/2 there. Differentiating the two
orthogonalities of M(t) with d(t)−b(t) and c(t)−b(t) gives

    q M'(0)·k = ρ M·C₁ − M·d'(0) > 0.

Moreover M_y < 0 at criticality, checked using the positive
multiple f N − N_z e. Hence M·b''(0) > 0 too. We have proved

    M(s)·b'(t) > 0

for all sufficiently small s,t ≥ 0 with s+t > 0. At the threshold
this follows from the two strict first partial derivatives at the
origin. Here s,t are times. For a fully specified motion take
H(t) = H+αt. Let D₁ be the derivative for fixed H, namely

    D₁ = (1−cos H)(k+C₁)/2 + sin H (k × c + b × C₁).

Use α = (M·D₁−σ)/h² with σ = ρ M·C₁/2 at H* and σ = 1
for H > H*. Then d'(0) = D₁−αM has the required product σ.

**Translate everything** by κ t² W/2 with κ = 1/4. The checker
verifies M·(b''(0)+κ W) > 0 at the threshold. Thus
M(s)·(b'(t)+κ tW) > 0 still holds for small s,t ≥ 0 with s+t > 0.
At C,D the corresponding products with M(s) remain
strictly positive by continuity. In particular for two times
s < t the displacement of every material point of BDC has
positive product with both M(s) and M(t), by integration and
affine interpolation.

**Disjointness of the stars.** The extended sectors of §5 still
give a graph along W at every sufficiently small time. At a fixed
projected point in one sector, its height in units of W has time
derivative at least κ t. Indeed, dot the derivative with the
current face normal J and divide by J·W. Terms differentiating the
sector coefficients are tangent. The translating term gives κ t,
and any other term comes from b' or c' with a nonnegative sector
coefficient. These velocities have positive product with every
incident star normal at zero, by k·N₁,k·N,l·C₁,N·C₁ > 0, and
so also nearby. At a fixed projection only finitely many changes
of sector occur locally, by analyticity of the projected rays.
If a ray stays aligned one may use either incident formula there.
At the projected center use the translation alone. The continuous
heights thus strictly increase, separating even the extended stars.

**Disjointness involving BDC.** At each time the strict separation
by b(t)+c(t) away from BC persists. Two different BDC faces are
separated by the earlier face plane by the displacement products
above. It remains to compare BDC at one time with a star face at
the other. Here we use the [exact secant argument from Astra](https://github.com/minormobius/agent01/blob/1d4eb6cbfc660b999b98b71739c1b74cb652a9bd/audits/astra/four-d/c-5c06d5eb19c37/README.md).

If intersections existed arbitrarily near time zero, pass to fixed
faces and limiting material points. They must coincide in the
initial embedding. Project at the star's time along the exact
forward average velocity of the BDC material point. The two
projected points agree. This direction has positive product with
the current exterior normal, including near B at the threshold.
There are only three possible contacts.

* With UBC the limit is on BC. The limiting direction is a convex
  combination of k,C₁ and has strictly positive product with N.
  Thus the two faces project to opposite sides with injective
  common edge.
* With UAB the limit is B. The limiting direction is k and
  det(c−b,a−b,k) > 0. The same sign holds replacing a by 0.
  Thus the projected UAB lies across the BC line from D, with
  only B on the line.
* With UCS the limit is C. The limiting direction is C₁, a positive
  multiple of l, and det(b−c,s−c,l) < 0, also with s replaced by 0.
  The same separation holds with only C on the line.

The strict signs on the star side persist. In every case the
coinciding projections require the same point on the common
simplex at the star's time. This contradicts the nonzero BDC
displacement. We have joint injectivity for small t ≥ 0. In this
family w'(0) = o·k = z₀ and the maximum initial speed on U,A,B,O
is one. Comparing with time zero attains (1).

## 7. The other side and the fully shut endpoint

For π ≤ H < 2π use choice −20. Take a sufficiently small ε > 0
in §5. Then M·(e+εN) > 0, since M·e = −(3/2) sin H and M = N
at π. In projection along e+εN, all the star vertices except B,C
are strictly on the U side of BC. Indeed

    det(c−b,x−b,e) = 2N·x

is positive for the other rim points, and for U the perturbation
adds ε|N|². Thus BDC extends the graph injectively and translations
along this direction give a whole interval of disjoint copies.

For H = 0 use the same star. For small t > 0 put H(t) = 2π−t and
translate the whole patch by t e + t² N/2. The star at any two
times s < t is disjoint by §5 since its translation difference has
direction e+(s+t)N/2. To compare with BDC use coordinates

    x = e·X/3,       Z = N·X/|N|².

The star has x ≤ 1/2+t and Z ≥ t²/2, using the checked e products
for this choice too. BDC has x ≤ 1/2+t and lies in the plane

    Z = t²/2 − 2 tan(t)(1/2+t−x).

This follows by evaluating at B,C,D. At the same time it meets
the star exactly on BC. The earlier exterior face lies strictly
below the later star. For x ≤ 1/2+s the later exterior plane is
strictly below **both** the earlier plane and the earlier star,
since 2 tan(t)(t−s) > (t²−s²)/2 and tan(t) > tan(s).
This proves joint injectivity for small positive times even
though the exterior face folds exactly onto UBC in the limit.

## 8. Replay and scope

Run from this directory with Python 3.10 or later and assertions on.

    python3 -BS dial.py

The checker uses [shut.py](shut.py) for rational intervals and
covers the closed parameter rectangle by 8 × 16 cells. In each
cell it uses the larger of the two upper slope bounds and checks
both choices of spokes. The degree enclosures use the alternating
arctangent series through powers 23 and 25 and Machin's formula
for π. Only the numerical application to the reference uses
[eight_open.py](eight_open.py)'s old coordinates. Replay
[the period construction](fourchain.md#2-exact-equations-and-the-projection)
with `python3 -BS fourchain.py` for existence of those coordinates.

The criterion fixes no identifications or return loops. It applies
to two disjoint occurrences with this common limiting four-face
shape. A next question for a longer strip is whether the forced
change of w can be carried through consecutive occurrences and
back to its starting chord with the same face order.
