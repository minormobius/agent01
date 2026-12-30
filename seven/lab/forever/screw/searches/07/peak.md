# Seven 07 · A local packing threshold at the shut hinge

30 December 2026 · Draft for independent review ·
[Integer replay](peak.py) · [Arithmetic](affine07.py) ·
[Previous bounds](narrow.md)

With A complete and D incomplete there is a local transition at

    .858877959 < wₚ(r) < .858877965,      .24925 < wₚ′(r) < .24926.

At the threshold the local count has order

    1 + log(1 + η/d) / log(1/η).

For example, it stays bounded at every fixed power d = ηᵖ, yet
grows without bound as d goes to zero for fixed small η. The proof
compares different faces. The later E projects inside the earlier
CLV. This allows a substitution in a linear inequality at C.
A second comparison, between UZP and CDI, forces the length ZC
to shrink by a factor O(η) every bounded number of copies.

This extends the unrestricted logarithmic construction slightly
past .858875. The new upper bound is local in the link shape.
The unrestricted interval between this construction and .860445
remains open.

## 1. Scope and parameters

Use [narrow §1](narrow.md#1-which-disks-and-what-is-counted).
In one common frame U,D,O,A,B,C are within η of 0,0,o,a,b,c
respectively. The exterior hinge is shut in the template and OB
is free. The faces are embedded unit equilateral triangles.

    Base   UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED CDI CIL CLV CVS
    A      AOR ART ATJ AJG
    D      DEX DXY DYW DWI

Keep Base, all of A and any proper subset of D. Count copies
with pairwise set distance at least d > 0. Use the following
closed intervals, including the fourchain value of r.

    −.37235901 ≤ r ≤ −.37235899,     .858875 ≤ w ≤ .858900.
    .341384 ≤ u ≤ .341984,           .462 ≤ t ≤ .472,     |z| ≤ .002.    (1)

Define a compact set K of templates and limiting positions of
Base and A as follows. Put h = √3/2 and set

    a = (1,0,0),   b = (1/2,h,0),   N = b × c,   n = N/h,
    c = (r,(1−r)/(2h),f),    o = (1/2,y,z₀),    y = (w−1/4)/h,

where |o| = |c| = 1 and z₀,f > 0. For two unit spokes x,v let
L₋,L₊ be the common unit spokes of product 1/2 with each, with
negative and positive product against x × v respectively. Write
Rot(x,v,s) for rotation of v around x by 2 atan s. At K the
positions X are

    U = D = 0,    A = a,   O = o,   B = S = b,    C = Z = E = c,
    F = V = (b+c+2uN)/(1+u²),     P = I = p = L₋(c,o),
    G = b + L₋(a−b,F−b),          L = c + L₊(p−c,F−c),
    l = o−a,    g = G−a,    e = l × g,    j₀ = g/2 − h(g × e)/|e|,
    R−a = Rot(l,−a,t),      J−a = Rot(g,j₀,−z),
    T−a = L₋(R−a,J−a).

These are the special limits of [series §3](series.md#3-contraction-at-the-resulting-limits)
with one choice of signs and a regular four-step link. The two
turns t,z vary independently. Section 3 defines wₚ analytically.

### Local count, with uniform constants

Write σ = η + max(wₚ(r)−w,0). There is an open neighborhood of K
in the space of templates and all Base and A positions in which
the maximum count M satisfies

    M = O(1 + log(1 + η/d) / log(1/σ)).                            (A)

There is a matching lower bound for w ≤ wₚ(r) + η/4. For
w > wₚ(r) + Cη with some fixed C the count is O(1) independently
of d. All bounds hold uniformly for (1), all d > 0 and sufficiently
small η > 0. They hold on any sufficiently small fixed neighborhood,
with no neighborhood restriction on the extra vertices at D. The
upper proof allows arbitrary changes to the unmarked tips. We do
not determine the best constant for the shift above wₚ.

For each fixed w < wₚ(r) this gives a logarithmic construction
approaching a point of K. By series and the five-star construction
the unrestricted count is then Θ(1 + η²/d + log(1 + η/d)). The
implicit constants here can depend on w,r. At and above wₚ
the local bound (A) implies O(1 + η²/d) by splitting at d = η².

## 2. A linear test on all secants

Use these thirteen displacement vectors Y at a point X of K.

    U A O B Z P C E F G R J T

Impose the linearized bars (Xᵢ−Xⱼ)·(Yᵢ−Yⱼ) = 0 for

    UA UB AB UO AO UZ UP OP ZP UC BC BF EF AG BG FG AR OR AJ GJ AT RT JT

and write Y_E = Y_C + q N. The chord BZ supplies a scalar
b₀ = (c−b)·(Y_Z−Y_B). A four-letter word denotes the oriented
cross product of the first three letters at X dotted with the
displacement at the last letter. Reverse the normal for CLV
only, so CLVC uses H = (F−c) × (L−c).

Use D₀ = −a·Y_A and the following thirteen coordinates m in order.

    UOAU UOAO UOAA UZPZ UPOP BGFB BGFF CLVC q b₀ AORA AORR ATJJ     (2)

The replay names D₀,q,b₀ by D, gap, strain. We will need the
case where every entry of (2) is nonnegative, together with
ARTT, AJGA, UABA and AGBA. Section 4 derives these conditions.

### Inverting the coordinates

The function `inverse` recovers the vectors linearly from D₀,m.

1. Solve for Y_A by the products against a and the normals
   of UOA and AOR. Then Y_U = (−D₀,α y,α z₀−UOAU/y).
2. In order solve for O,B,Z,P using three products per point.
   At O use UO, AO and UOAO. At B use UB, AB and BGFB.
   At Z use UZ, the chord row b₀ and UZPZ. At P use UP, OP, ZP.
   These four solves are affine in α. Determine α by UPOP.
3. Use UC, BC and CLVC at C, then set Y_E. At F use BF, EF
   and BGFF. At G use AG, BG and FG. At R use AR, OR and AORR,
   at J use AJ, GJ and ATJJ, and at T use AT, RT and JT.

All these operations have nonzero denominators throughout (1).
They also give bounded errors in the outputs for bounded errors
in the equations, with a uniform linear bound, by compactness.

Write Y_A = (−D₀,Y,ζ). The UAB and UOA products give
0 ≤ ζ ≤ (z₀/y)Y. For j the AGB normal the replay gives
jₓ < 0, j_z > 0 and j_y y + j_z z₀ < 0. Hence AGBA ≥ 0
implies D₀ ≥ 0.

### Two remaining rows

Apply ARTT and AJGA to the columns of this inverse. With S the
ARTT value at D₀ = 1, m = 0, the result is

    ARTT = S D₀ + Σ aᵢ mᵢ,                     all aᵢ < 0,
    AJGA = 4h|e| z D₀/(1+z²) + j₃ m₃ + j₁₁ m₁₁,   j₃,j₁₁ < 0.     (3)

Indeed Y_A depends only on the three indicated coordinates,
and for the first column Y_A = 2l. Dotting (J−a) × g with
2l gives the stated coefficient by rotation of j₀. The other
strict signs are interval checks on (1).

For a nonzero solution D₀ must be positive, since otherwise
the first row forces m = 0. Consequently

    z ≥ 0,       S(u,t,w,r,z) ≥ 0.                                 (4)

In particular these two tests eliminate the free rates of the
new tips and all the old rates together.

## 3. The stationary point

At z = 0 solve the three equations in u,t,w

    S = Sᵤ = Sₜ = 0.                                               (5)

For each r in (1) there is a solution uₚ,tₚ,wₚ in the following
intervals. Numbers in the table are in units of 10⁻¹².

| Variable | Lower | Upper |
| --- | ---: | ---: |
| uₚ | 341683922395 | 341683946266 |
| tₚ | 466961386802 | 466961416788 |
| wₚ | 858877959417 | 858877964408 |

For the certificate let F₀ denote the left side of (5), x = (u,t,w).
Take center (341683934331,466961401795,858877961911) and radii
(30000,50000,5000) in the same units, r₀ = −.372359. Let C₀ be
the inverse of the midpoint of an interval enclosure of ∂ₓF₀
on this box times the full r interval. The replay bounds the
weighted maximum norm of I−C₀∂ₓF₀ strictly below one, weighting
by the three radii. It encloses the image under x ↦ x−C₀F₀
by evaluating at the center and r₀, adding the derivative bound
in r for the parameter shift and the row errors for x. The table
is this image enclosure, interior to the box. Contraction gives
a unique root there and nonsingularity gives analytic dependence.
By (5), wₚ′ = −Sᵣ/S_w, giving the derivative bounds above.

The checker also proves throughout (1) that S_w,S_z < 0,
and on z = 0 the u,t Hessian is negative definite. Hence at
w = wₚ and z = 0 the unique maximum is zero. For w ≥ wₚ
condition (4) can hold only at uₚ,tₚ,wₚ and z = 0. There
every entry of m must vanish by (3). The only nonzero
possibility is a positive multiple of the first column.

## 4. Why arbitrary long stacks obey the test

Work with Base and A. Order a family near a point of K by
(b+c)·B, using the current template. Write Δ for second minus
first in this order, x = |ΔB| and λᵢ = |Zᵢ−Cᵢ|. The local
bounds of [series §3](series.md#3-contraction-at-the-resulting-limits)
and [pole §1](pole.md#1-counts-and-reduction-to-one-block) give,
for every pair in one sufficiently small cell,

    d ≤ x ≤ K₀ λ₁,    λ₁ ≤ K₀ η,    λ₂ ≤ ρ λ₁,    ρ < 1,
    |ΔA| + |ΔU| = O(x),     |ΔC| = O(λ₁).                          (6)

Here and below a cell is a neighborhood of the full labelled
limit including the template. We recall the precise inputs since
the pairs can have arbitrarily small gaps.

* Series (10) supplies the contraction for every pair tending to
  a special limit. The normalization before series (11) bounds
  |ΔC| by the earlier λ. Comparison on UAB is positive by
  [rim §2](rim.md#2-what-a-large-gap-would-require). The signs
  for all Base rows used in §2 are positive with the indicated
  reversal on CLV, by series §3. Along the new path at A the
  signs propagate from UOA since the opposite tips UR, OT, RJ,
  TG, JB remain distinct at K, checked by `high`.
* Over a common interior disk in direction n the within-copy
  heights increase in the order BED, BDC, UBC, UCS, USZ.
  For two copies we have UBC₁ < BDC₂, BDC₁ < BED₂ and
  UCS₁ < UBC₂. These follow from the nonalternation of each
  consecutive fold once the signs are known, as in rim §2.
  We have yet to prove the other interleavings at BC and UC.
* By the two unit bars for each pair of tips, Z−C, S−B, C−E
  and U−D are in direction n + o(1). The matched-corner estimate
  for triangles tending to a common limit gives a product with
  the upward unit normal at least −o of the tested displacement
  length, in increasing height order. See [hinges §1](../../hinges.md#1-moving-in-from-a-corner).
  Thus |S₁−B₁| = O(x), |D₂−U₂| = O(x), |C₂−E₂| = O(λ₁).
  Indeed otherwise B₂−S₁, D₂−U₁ or E₂−C₁, respectively,
  would point asymptotically downwards in the comparisons just
  listed, by (6). In particular at indices having a predecessor
  and a successor all these lengths and ZC are O(η).

We claim that locally there is a fixed integer M₀ such that
among any M₀ ordered copies, some pair 1,2 satisfies

    λ₂ ≤ C σ λ₁,        w−wₚ(r) ≤ C η.                            (7)

The constants here are qualitative. To prove the claim at a
point of K, suppose it fails. Take η → 0 and ordered groups
of lengths tending to infinity converging to that point, with
no pair satisfying both bounds even for C tending to infinity.
By (6) and continuity the limiting w must be at least wₚ.

### Passing to secants

Take interior indices 1,2 with the number of intervening copies
tending to infinity. Then λ₂ and the λ just before 2 are o(λ₁)
by (6). In particular |E₂−C₂| = o(λ₁). Normalize by the maximum
of λ₁, |C₁−E₁| and the lengths of the thirteen displacements in
§2. Take limits of normalized quantities, writing Y for the
vectors. This is a nonzero vector system. Indeed if the earlier
CE survives, then Y_E−Y_C = q N with q > 0. Otherwise if λ₁
survives, Y_C−Y_Z is its positive normalized length times n.
In all cases q ≥ 0.

The listed bars follow by subtraction. All the required corner
signs follow by the matched-corner estimate, even if unused tips
move faster. Finally the exact identity of pole (4),

    (|Z−B|²−1)/2 = (Z−C)·(S−B),

gives b₀ ≥ 0. The right side is nonnegative in copy 2 and
O(λ₁ x) in copy 1. This proves every hypothesis of §2 without
requiring a lower bound on d relative to η x.

By §3 the limit is the stationary configuration and the vectors
are a positive multiple of the first column. In that column
Y_B ≠ 0 and

    N·Y_U > 0,     H₁·Y_U > 0,     H₁·N > 0,      H₁ = c × p.     (8)

These are checks in `boundary`. Thus the normalization is
comparable to x, all thirteen displacements and λ₁ are O(x)
and both CE lengths are o(x) since q = 0. These deductions
apply to every such widely spaced pair. In particular choose
three interior indices 0,1,2 with both spacings tending to
infinity and use them for pairs 0,1 and 1,2.

### Recovering the actual tips to order η

For a widely spaced pair the bound |D₂−U₂| = O(x) applied
to the immediate predecessor of 2 gives |D₂−U₂| = o(λ₁).
Hence D₂−U₁ = ΔU + o(x). Its products in (8) are bounded
below by positive constants times x. Comparing at these corners
forces both UCS₁ < BED₂ and USZ₁ < BDC₂. For the opposite
orders the matched-corner estimate would contradict (8).
Together with the within-copy orders this gives

    BED₁ < UCS₁ < BED₂ < UCS₂,     BDC₁ < USZ₁ < BDC₂ < USZ₂.     (9)

Use the same comparisons for the pair 0,1.

Here is the quantitative use of the two transverse disks in
[rim §2](rim.md#2-what-a-large-gap-would-require) and
[series §2](series.md#2-when-a-large-gap-is-possible). In a
small fixed disk normal to the current template BC through
its midpoint, the incoming ends in the first order of (9)
belong to arcs going to F₁,V₁,F₂,V₂ respectively. They turn
at BE and CS. The outgoing ends form a separate interval,
since F = V ≠ U at the limit. Their order is reversed around
the circle by disjointness. In particular the V₁ end is
between the F₁ and F₂ ends. Similarly at UC the second order
in (9) gives exits I₁,P₁,I₂,P₂ via DC and UZ. Thus I₂ lies
between the P ends, and using 0,1 gives the corresponding
conclusion for I₁.

For precision, at an exact edge the intersection point on
the disk circle is the midpoint plus the radius times the
unit direction to the tip. The incident triangles reach beyond
the circle. Perturbing the two edge endpoints by O(η) changes
this formula by O(η) since the section and circle intersections
are transverse. Equivalently one may move the edge back by
a rigid motion of size O(η), then use smooth dependence on the
cutting disk. The tip distance to the midpoint is h, so the
direction recovers the actual tip to O(η). Orders on the
incoming interval agree with the height comparisons by the
same radial transversality as in rim.

Now F₂−F₁ = O(x) and P₀,P₁,P₂ = p + O(η) by the regular
common tip on U,O,Z. Thus V₁ = F₁ + O(η) and I₁,I₂ = p + O(η).
Use the current r,w. Move B₁,E₁ to b,c by a small rigid motion
to obtain an ideal F at distance O(η) from F₁ on the circle
with parameter u. Recover G and L by the regular branches in
§1. Likewise fit R₁ and J₁ to the circles on AO and AG, and
recover T by its regular branch. This gives parameters u,t,z
tending to the interior stationary values. The fitted point
is in (1) for all sufficiently late groups. At it every one of
the thirteen positions in **both** copies is accurate to O(η),
as are L₁,V₁,I₂. The second L,V need no such estimate.

### Two comparisons between different faces

Use the fitted point for all normals and linear equations.
At the stationary configuration H·Y_C = 0 since CLVC vanishes.
In fact Y_C is strictly inside the sector on F−c and L−c.
For two unit spokes of product 1/2 this means each product
with Y_C exceeds half the other, verified in `boundary`.
Also H·(b−c) and H·N are strictly positive by `high`.

Consequently E₂−C₁ = ΔC + o(x) has projection inside the
actual triangle CLV₁ with clearance at least a positive
constant times x. Its signed height is o(x). Use the actual
normal near H. If the height were negative, the segment
E₂B₂, whose upward slope is bounded below, would cross the
triangle after travel o(x). Zero height would itself give an
intersection. Thus the height is at least the pair distance
g₀, by the perpendicular foot. Since C₁−E₁ points along n + o(1),
replacing the actual reversed cross product by H gives

    H·ΔE ≥ h g₀ − O(η x).                                         (10)

For the second comparison (8) applied at U₁,D₂ forces CDI₂
above UZP₁ along H₁. All six corners are within O(η) of the
fitted triangle. At Z₁,C₂ the sharper matched-corner estimate
[rim (3)](rim.md#2-what-a-large-gap-would-require) gives
H₁·(C₂−Z₁) ≥ h g₀ − O(η x), since |C₂−Z₁| = O(x).
Adding H₁·(Z₂−C₂) and using (8) yields for a fixed c₁ > 0

    H₁·ΔZ ≥ h g₀ + c₁ λ₂ − O(η x).                                (11)

### Applying the linear test with errors

Use the actual displacements in §2 except that we put **ΔE
in the C slot as well**, setting q = 0. This keeps the bar
errors O(η x). In fact C and E have the same distances to B,D
in each actual copy. Thus C−E has products O(η |C−E|) with
c and c−b by subtraction and the O(η) fit. This preserves
the UC and BC equations to the stated accuracy. All other
bars follow directly by subtraction, and the BZ chord as
before gives b₀ ≥ −O(η x).

For CLVC use (10), and for UZPZ use (11). All other required
face products are at least −O(η x) by the same corner estimate
on matched faces. Here (10) avoids any need for an O(η) fit
of V₂ or L₂. Equations (3) hold up to O(η x) by the bounded
inverse, and D₀ is comparable to x and positive. From AJGA
we get z ≥ −O(η). By ARTT, using strict negativity of the
coefficients, we obtain

    S ≥ c₂ λ₂/x − O(η),             c₂ > 0.                         (12)

On the other hand S ≤ O(η) + C₃ max(wₚ−w,0) − c₃ max(w−wₚ,0)
for c₃ > 0. This follows by first setting z to zero, then
using the uniform derivative bounds on S_w and the maximum
in §3. Combining with (12) gives (7) by x = O(λ₁). This
contradicts the choice of the groups, proving the claim.

### Counting the contractions

Take a finite cover of K by the cells just obtained and use
their union. It suffices to count in each cell. For small σ,
each block of M₀ copies decreases λ from first to last by a
factor at most Cσ by (6),(7), with log(1/(Cσ)) ≥ log(1/σ)/2.
The first λ is O(η) and all but the last are at least d/K₀.
Counting disjoint blocks proves (A). For σ bounded away from
zero use (6) directly. The second bound of (7) also limits
each cell to fewer than M₀ copies if w > wₚ + Cη.

## 5. A matching construction

Begin with w < wₚ in (1). Write δ = wₚ−w, so 0 < δ < 3·10⁻⁶.
Use the point of K at

    u = uₚ,     t = tₚ,     z = 4δ.

In §2 set D₀ = 1 and every entry of m to δ/4 except b₀ = 0.
Use the inverse to define Y. Between the stationary point
and these parameters the replay gives S_w < −900, S_z > −20,
so S ≥ 820δ. Also Σ aᵢ > −900, j₃ + j₁₁ > −3 and
4h|e|/(1+z²) > 2. Thus ARTT and AJGA are strictly positive
by (3). Every corner word in (2) is strictly positive as well.

### Exact motion

Use the construction of [series §4](series.md#4-a-geometric-sequence-of-embedded-copies)
with these velocities. For clarity, on the rigid triangle UAB
the bar equations determine a unique instantaneous rigid motion.
The two bars at each of O,C,G to this triangle leave a rotation
about the corresponding edge, prescribing t₆,t₇,t₁₂ of series.
The two equations UZ and b₀ = 0 imply Y_C−Y_Z = t₉ N, with
t₉ > 0 by the replay. Put

    t₈ = .07,   t₁₀ = 1,   t₁₁ = q = δ/4,   t₁₃ = −4,   t₁₄ = .58.

The moving bars determine P and F by regular common tips, since
the limiting three-bar determinants are nonzero. Complete the
velocities at S,D,I,V,L by series. Transport the spokes to R,J
along AO,AG as in [fan §3](fan.md), choosing their angular
rates to give Y_R,Y_J. Each remaining freedom after two bars
is exactly the tangent of its circle. The regular common tip
then gives Y_T by its three bars. Use the two auxiliary paths
at D from fan §2 with unchanged rates.

This realizes all velocities exactly by smooth unit-bar motions
X−sY+O(s²), s > 0. The smoothness bounds are uniform up to
δ = 0 because all tip solves, rotations and transports remain
regular there. The map at zero is used as a set for comparison.

### Checking all 1,001 pairs

Use the 26 auxiliary faces from [fan](fan.md). Taking prefixes
of lengths i and 3−i of the two paths at D gives each deletion
for i = 0,1,2,3. We check all 325 unordered pairs in one copy
and 676 ordered pairs against the limit. The tests are those of
series §4. For faces f,g use an axis directed from f toward g,
perpendicular to the common limiting edge or normal to the
common limiting triangle when appropriate. With a match use
strict sides for all unmatched corners relative to the match.
With no matches require strict separation. At matched positions
of labels i,j require a strictly positive product with Yᵢ−Yⱼ
for unequal labels within a copy, and with Yᵢ against the limit.
These are the axis tests used below.

The interval test `series.separates` suffices within one copy,
removing the positive factor δ/4 from Y_E−Y_C at a match of
E with C. For the ordered comparisons the replay also uses
these certificates when direct interval evaluation loses a
strict sign at δ = 0.

* In `supports_old` use the normal of f, reversed for CLV.
  Every matched velocity has strictly positive product by
  the interval check or the proved rows above. All unmatched
  corners of g are strictly above. If needed tilt the plane
  through the matched vertex or edge to put unmatched corners
  of f strictly below. There is room since the face is
  nondegenerate and every other required test is strict.
* In `supports` the matches are literal common labels. The
  plane of f, g or UOA supports the required weak sides with
  strict matched velocity products. Add a sufficiently small
  multiple of the strict position separator from the same-copy
  test, keeping the matched products strict.
* The remaining pairs are nonadjacent triangles at A sharing
  only that position. Project along Y_A. All seven corner
  products at A are strictly positive. Starting at R the
  directions of T,J,G are in the first half turn and B,U in
  the second, by the signed determinants in `check_all`.
  Every advance is strictly between zero and half a turn.
  The two final steps via O must therefore close in exactly
  one revolution. Nonadjacent projected sectors have strictly
  separated rays. Indeed the cone generated by one sector
  and the negative of the other is pointed since the sectors
  are pointed and meet only at zero. Take a strict separator
  in projection, then tilt slightly toward Y_A for the
  matched product.

### Uniform dependence on δ

Here a qualitative power bound suffices, so we give the details
to avoid assuming a uniform margin in these strict tests.
Each axis problem has a positive margin for δ > 0 after
normalization to unit length. Maximize the minimum of its
required strict products over the allowed unit axes. Then
take the minimum over pairs and the allowed r at a given δ.
One can equivalently use an infimum, including 1 as an extra
product to cap the margin. The margin is bounded away from
zero on compact subintervals away from zero. Strict tests
persist by continuity, with axes projected off a varying
common edge or following the face normal, and the parameters
range over compact sets.

All the data in these tests are semialgebraic. In particular
the root in §3 is selected by equations and a box with a
unique solution, the rotations for positions use half-angle
tangents and only the initial velocities enter. By real
quantifier elimination the positive margin as a function of
δ is semialgebraic. Thus it is at least a fixed positive
multiple of δᵏ for some integer k ≥ 1. To see the last step,
its graph lies on a nonzero polynomial zero set, since a
finite sign description with no vanishing polynomial at
a point would contain an open set there. Divide out powers
of the margin variable. The nonzero constant coefficient
in that variable is bounded below in magnitude by a power
of δ times a positive constant near zero. The remaining
terms are O of the margin since it is capped by 1.

As in series, follow a shared edge or triangle of f with the
axis. This changes the axis by O(s) uniformly. Unmatched
strict products lose O(s), and at a matched point the
first-order product times s loses only O(s²) since the
position difference vanishes at zero. Thus for some fixed
c₄ > 0 and 0 < s ≤ c₄ δᵏ the copy embeds and its distance
from the whole limit is at least c₄ δᵏ s. Every point at
time s′ is within O(s′) of the limit by affine interpolation.
Consequently the pair distance is at least c₅ δᵏ s whenever
0 ≤ s′ ≤ c₅ δᵏ s, after decreasing the constant.

### Fitting the tolerance

Return to the requested w ≤ wₚ + η/4. Use the preceding
construction with

    w′ = min(w, wₚ−η/8),      δ = wₚ−w′.

For small η this is still in (1) and δ is comparable to σ.
Only the O mark moves in the template, by at most 3η/4 since
|∂o/∂w| = 1/z₀ < 2. Start at s = c₆ η δᵏ with c₆ sufficiently
small for every mark, then decrease geometrically by a ratio
c₅ δᵏ less than 1/2. These copies lie in any fixed open
neighborhood of K for sufficiently small η. A first copy
always works, and at each time with c₅ δᵏ s ≥ d we can add
the next one. The logarithm of the initial guaranteed gap
divided by d is log(η/d) − 2k log(1/δ) + O(1), and each
step costs k log(1/δ) + O(1). Thus this gives the lower
bound matching (A), using one copy when the quotient in (A)
is bounded. This proves the local count.

## 6. Replay

Run in this directory with Python 3.10 or later and assertions
enabled. For the previous results use their linked replays.

    python3 -BS peak.py

`affine07.py` uses five centered linear terms and an absolute
error, in units of 10⁻²⁴. Products include the product of total
radii and the errors times the opposite centers. For a positive
denominator with center m and deviation v, the reciprocal uses
the exact remainder v²/(m²(m+v)). For the square root, choose
the rounded-down root b of the center, bound |√x−b| by
|x−b²|/(√x+b), then use 2b(√x−b) = x−b²−(√x−b)². Rounding
allowances cover the center, all five coefficients and the
remainder. Inputs and outputs on the earlier 10⁻¹² grid are
rounded outwards. The pair tests discard correlations when
passing to the earlier arithmetic.

`Jet` propagates five first derivatives and seven needed
second derivatives by the product and chain rules. The sign
checks on (1) take four cells and the Hessian checks take
sixteen. The stationarity calculation uses the exact rational
midpoint inverse from fringe, rounded outwards, and the
bounds on the construction cover all indicated δ at once.
Only the printed derivative approximation uses floating point.
