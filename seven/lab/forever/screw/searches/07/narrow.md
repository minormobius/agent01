# Seven 07 · A narrower interval for the shut hinge

30 December 2026 · Draft for independent review ·
[Integer replay](narrow.py) · [Earlier construction](fan.md) ·
[Earlier obstruction](pole.md)

At the fourchain value of r, with the exterior hinge fully shut,
**the logarithmic term persists through w = .858875 and is absent
from w = .860445 onwards**. The interval left between the two
proofs has width .001570. The earlier width was about .00909.
We do not assume that the change is monotone.

There is a separate, much closer comparison for the test at A.
At w = .860444 there is a packing of the old faces whose limiting
link at A can be completed in a gap wider than 120°. At .860445
the upper proof forces a gap below 45° in any putative large
packing. The first example is **only** a completion of the link
for purposes of this test. Each single copy can take the four
extra triangles, but three other corners prevent a pair from
doing so near that link. This last obstruction allows arbitrary
changes of the new tips.

## 1. Which disks and what is counted

Use the frame of [series §1](series.md#1-patch-and-frame) with

    h = √3/2,    a = (1,0,0),    b = (1/2,h,0),    k = (0,0,1),
    o = (1/2,y,z₀),       y = (w−1/4)/h,
    c = (r,(1−r)/(2h),f),     |o| = |c| = 1,     z₀,f > 0.

The six vertices U,D,O,A,B,C are within η of 0,0,o,a,b,c in
a common frame. In particular H = 0. The original annulus
supplies r only, with the following enclosure checked in
[release](release.md). Throughout this note

    −.37235901 ≤ r ≤ −.37235899,       .83 ≤ w ≤ .87.

Take the embedded unit equilateral disks of [fan §1](fan.md#1-counts)
with the indicated orientations. Only equal labels are identified.
The chord OB may change.

    Base   UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED CDI CIL CLV CVS
    A      AOR ART ATJ AJG
    D      DEX DXY DYW DWI

Take Base, all of A and **any proper subset of D**. For the
maximum number of copies at pairwise set distance at least d,
the following bounds hold with uniform qualitative constants
for all d > 0 and sufficiently small η > 0.

| w | Maximum count |
| --- | --- |
| .83 through .858875 | Θ(1 + η²/d + log(1 + η/d)) |
| .860445 through .87 | Θ(1 + η²/d) |

At d = η² this distinguishes unbounded counts from bounded ones.
With D complete the answer is quadratic throughout by [order](order.md).
If A also has a deletion the logarithm survives throughout by
[pole §5](pole.md#5-every-deletion-at-a-even-with-three-more-faces-at-d).
These are local results for the listed faces.

## 2. Lower bound with A complete

The logarithmic upper bound follows by restriction to Base from
[series](series.md). The quadratic lower bound works by restriction
from all five stars. For the logarithmic construction fan already
covers w through .854 since .845 + (r + .4)/3 > .854 here.

On [.854,.858875] use [series §4](series.md#4-a-geometric-sequence-of-embedded-copies)
and [fan §§2–3](fan.md#2-two-paths-that-stop-short-of-closing)
with these changes.

* Set u = .34167 with the signs −,+ for G,L. At zero the limits are
  D = U, B = S, C = Z = E, I = P, F = V.
* Interpolate the two rows of `ENDS` in [narrow.py](narrow.py)
  linearly in w between the indicated endpoints and divide by 10⁹.
  Use entries 0 to 14 for the motion of Base.
* The link construction at A uses the two half-angle tangents
  .466 and −4.09, and the minus common tip. Use entries 15,16
  for the two transport rates in fan §3. The two three-step
  auxiliary paths at D are unchanged.

Thus each actual copy has exact unit bars. Write its positions
as X−tY+O(t²) with t > 0. The replay verifies the strict
separations of fan §4 simultaneously on all 26 auxiliary faces.
There are 325 pairs in a single copy and 676 ordered pairs against
the limit. As in fan, the two paths at D supply all four choices
of a missing triangle by restriction. Every smaller subset is
contained in one of those choices.

In particular there is a uniform lower bound a₁ t on distance
to the whole limit, and all positions change by O(t). Times
decreasing by a sufficiently small fixed ratio therefore give
pair distances at least a₂ times the larger time. Starting at a
small constant times η and stopping at d/a₂ gives the logarithm
when η/d is large. This and the quadratic construction give the
first row of the table.

## 3. A bound on the direction at A

Assume w ≥ .860445. We prove the quadratic upper bound already
on Base and A. Suppose the ratio of the count to 1 + η²/d is
unbounded along a sequence with η tending to zero. Use the
block reduction of [pole §1](pole.md#1-counts-and-reduction-to-one-block).
We recall the inputs to make explicit which estimates need
rechecking for the larger w range.

* By compactness and a partition of the labelled positions one
  may keep copies tending to one common map with that ratio
  still diverging. In the order of (b+c)·B there are consecutive
  blocks of length tending to infinity with gap/(η |ΔB|) tending
  uniformly to infinity over all pairs, as in pole (3). This uses the full-rectangle order and
  comparison of [rim](rim.md).
* By [series §§2–3](series.md#2-when-a-large-gap-is-possible)
  the limit is special. In particular F = V = (b+c+2uN)/(1+u²)
  with N = b × c and 0 < u ≤ 1. The old labels coincide as
  in §2. The sign i chooses G and j chooses L. The single-copy
  contact check of pole uses only r,u and gives i = −, u > .327.
  It covers a larger r interval than ours.
* Use the first and last copies of the block. As in pole, ZC
  contracts geometrically, and the one-sided BZ chord follows
  from (|Z−B|²−1)/2 = (Z−C)·(S−B). These deductions and the
  normalization arguments of pole §§1–2 use the full-rectangle
  results, the signs of the eliminating coefficients and the
  independence of the tip equations. We check the latter
  algebraic conditions again below.

Use the six variables (D₀,Y,ζ,α,β,γ) of
[pole §2](pole.md#2-directions-permitted-by-the-old-faces).
The limiting velocity at A is (−D₀,Y,ζ) and γ is the k component
at B. The forms in the following table use exactly the keys of
pole, including Q,T from eliminating the turns at O and Z.
In particular γ ≥ 0 and 0 ≤ ζ ≤ (z₀/y)Y. These are limits of
normalized differences between copies. There is no smoothness
assumption.

The code `old_rows` recomputes the signs for Q,T, including the
negative coefficient of the one-sided strain before dropping it.
As in pole, if the six variables vanish, the strain and both
turns vanish and so does the velocity of P. This would contradict
the first normalization there. For .327 ≤ u ≤ .342 we now use
the **extra row e over that entire interval**. For j = − the
negative product of the CLV comparison normal with N bounds
the C velocity and lets us eliminate its turn against the CDI
row. For j = + use the second normalization in pole §2. The turn
at E is at least the turn at C by the long block, since the final
CE length is negligible compared with the initial ZC length.
The BGF products at F,G eliminate the turn at G. The resulting
coefficient on the E turn is negative, so substitution of the C
turn preserves a necessary inequality. Eliminate it against the
CLV product. The strict signs and invertible tip systems needed
also to exclude a vanishing six-vector in this normalization
are checked in `exit_row`. This proves the availability of the
same rows on a nonzero six-vector.

Write P(t) = t D₀ − Y and put

    W = 2(y + .055 z₀) D₀ − Y − .055 ζ.

For each parameter cell the replay proves that the listed target
is a positive combination of six independent nonnegative rows.
Where several bases are listed it suffices to certify one.

| u | j | Target | Candidate bases |
| --- | --- | --- | --- |
| .327–.342 | − | −γ | auhzke |
| .327–.342 | + | W | Qaujke |
| .342–.348 | either | P(1.40) | Qauhkm Qaujkm Qauhjk |
| .348–.400 | either | P(1.32) | Qauhkm Qaujkm Qauhjk QTaujk QTauhk |
| .400–.420 | either | P(1.22) | QTaujk QTaurk QTaujr QTauhk |
| .420–.500 | either | P(1.00) | QTaujk QTaurk QTaujr QTauhk |
| .500–.690 | either | −γ | Tauhzk |
| .690–1 | either | −γ | Tauzjm Tauhzk Tauzjk Taurzm |

Each target is strictly positive. This excludes the −γ rows
and forces D₀ > 0 elsewhere. Divide the direction by D₀ and reuse
Y,ζ for the resulting coordinates. Set v = (−1,Y,ζ). The W row
bounds a combination of **both** transverse coordinates, even
when Y alone could exceed 2y. In particular v cannot be 2(o−a).

## 4. The projected gap is less than 45°

Write l = o−a, g = G−a, b′ = b−a, h′ = −a. The old link about
A is g → b′ → h′ → l. Its first normal is J₀ = g × b′. We
enclose v in the closed triangle with the following vertices.

    v₀ = −a,     v₁ = (−1,p,0),
    v₂ = (−1,p,p z₀/y)        for target P(p),
    v₂ = 2l                    for target W, with p = 2(y+.055 z₀).

In the W case v₂ itself is excluded by strictness. In both cases
p < √3. Write Z(v) = (l × g)·v. The verifier checks

    .5 < l·g < .86,    J₀·l > 0,    (J₀)ₓ < 0,
    J₀·v > 0,          (b′ × l)·v < 0,
    Z(v₀) < 0 < Z(v₁),           Z(v₂) ≤ 0.

The linear tests use just vertices. In the W case both
(b′ × l)·v₂ and Z(v₂) are exactly zero. The strict signs
on feasible directions follow since v₂ is excluded.

Consequently the old path advances strictly in the two actual
copies for late blocks, by [pole §3](pole.md#3-the-azimuth-interval-left-at-a).
In particular the small-error comparison at A still applies on
the last two edges since their vertices are marked and the block
satisfies pole (3). The old advance from b′ to l exceeds 180°
in the limit. An old advance above 360° would put l strictly
inside the projected g to b′ interval. By the two-cone argument
of pole §3 this puts l on that arc, contradicting J₀·l > 0.
Thus Z(v) ≥ 0, and the remaining interval from l to g has
length φ in [0°,180°).

### Checking a continuum of axes by pairs of vertices

Intersect the triangle with Z ≥ 0. This gives another triangle,
with v₁ and the intersections on its two incident sides. On
this triangle set

    D = v·v,       L = l·v,       G₀ = g·v,       C = .865,
    T = (l·g)D − L G₀.

The three bounds verified by `check_gap` are

    C D > L G₀,
    L² + G₀² − 2C L G₀ > (1−C²)D,
    T > Z(v) |v|.                                                  (1)

For the first two, polarize each quadratic and test positivity
on all unordered pairs of vertices including the diagonal.
For the last, express v as a convex combination of vertices
and bound |v| by the same combination of their norms. Since
Z ≥ 0 this leaves a quadratic in the coefficients. On a pair
of vertices x,y the test after doubling is

    2(l·g)(x·y) − (l·x)(g·y) − (l·y)(g·x)
        > Z(x)|y| + Z(y)|x|.

The only skipped pair is (2l,2l) in the W case, which gives
equality by identity. At any permitted point another diagonal
has positive weight. If necessary the checker bisects the
side from v₁ to the intersection on v₁v₂ and tests both
subtriangles. This avoids dividing by a vanishing projection at
the excluded pole.

The last bound gives φ < 45°. The first two by squaring give
L G₀ + √((D−L²)(D−G₀²)) < C D. Hence the absolute polar
difference of l,g is greater than 30°, and less than 60° by
l·g > .5. Also Y > 0 and ζ < (z₀/y)Y since Z is negative on
the permitted part of the v₀v₂ side. When ζ = 0, the positive
pole lies strictly between b′ and h′ since Y < √3.

### Four steps cannot close

These are the hypotheses used for the path reduction in
[pole §§3–4](pole.md#4-closing-the-link). To recall the geometric
points, the comparison rule erases retraced pairs leaving two
or four steps. A visit to an interior azimuth of the old path
must lie on the old path by comparing rays of both actual copies.
Traversing either strict end arc would consume too many steps,
and the middle arc is inaccessible. In the case ζ = 0, an
excursion through the pole on the middle meridians cannot take
even its first 60° step, since the pole is interior to that old
step. Thus all nonpolar directions in the reduced path lie in
the gap, with nonnegative azimuth advances away from poles.

The old estimate for polar changes needs a refinement for the
wider allowed gap. On a 60° step let θ,ψ be the two polar angles
and δ the azimuth advance. With q = cos(θ−ψ),

    q = 1/2 + sin θ sin ψ (1−cos δ),
    sin θ sin ψ ≤ (1+q)/2,       q ≤ (2−cos δ)/(1+cos δ).

Thus for δ ≤ 45° the absolute polar change is greater than
40°, and for δ ≤ 22.5° it is greater than 50°. For instance
the two upper bounds on q are below .76 and .6 respectively,
while .76 < cos 40° < .8 by the triple angle formula. A step
incident to a pole changes polar angle by exactly 60°.

Unequal numbers of rises and falls now give a net change above
60°, since even three rises and one fall give more than
3·40°−60°. With one of each the net change is below 20°.
With two of each and no pole, the advances sum to less than 45°.
At least one of the two rises and at least one of the two falls
therefore use at most 22.5° each. Each sign contributes more
than 90° and at most 120° in magnitude. With a pole, one rise
and one fall already have magnitude 60° each, yielding the
same bounds without summing azimuths through the pole. All
possibilities contradict the polar difference of l,g. This
completes the upper proof.

## 5. A link that fits but cannot separate

Consider the entire middle strip

    .858875 ≤ w ≤ .860444.                                          (2)

Here is an example of why a large projected gap by itself is
insufficient. There is a geometric packing of Base, even with
any proper subset of D, and a choice of limiting R,T,J such that

1. At A all seven projected link steps advance strictly and close
   in one turn about the limiting displacement. The four new steps
   use an interval wider than 120°.
2. Each sufficiently late single copy embeds with the extra four
   faces and new tips close to these limits.
3. For all sufficiently small positive times, **no two different
   times admit disjoint extensions with these new tips in a
   sufficiently small neighborhood of the stated limits**.

The third claim concerns this particular motion and link. At the
lower end of (2) a different choice already works by §2.

### The motion and its single-copy completion

Take u = .33946 in the motion of Base with signs −,+ and use
`START` and `END` in the checker. Interpolate linearly between
the endpoints of (2) and divide by 10¹⁰. Write the resulting
map as X−tY+O(t²). The verifier checks the 715 pair tests for
the old motion with the two auxiliary paths at D. Thus the same
geometric construction as in §2 works before completing A.

At A use the link parameters .45, −4.7, minus, as in fan §3.
Write v = Y_A. The verifier checks positive products against v
of the oriented normals of all seven triangles at A. Relative
to the starting spoke l, the projected directions of R,T,J,G
lie strictly in the first half turn, those of B,U strictly in
the second half. Each consecutive advance is in (0°,180°), so
the link winds exactly once. In the notation of §4 the replay
gives

    Z(v) > 0,      T < 0,      Z(v)|v| < 1.7 (−T).

As 1.7 < √3, the azimuth of g relative to l is above 120°.

For a single copy use the same two rotations of the current
spokes and the same common tip branch. The defining radicands
are strict. For each of the four new faces versus each of
the 22 old auxiliary faces and for the six new pairs, the
only matched corners at zero are literal common labels.
The verifier finds strict separating planes for unmatched
corners, through the common vertex or edge when present. These
persist for small times by moving the plane with that vertex
or edge. The old faces already embed for each positive small
time. This proves the single-copy claim.

### Three inequalities at R,T,J

Suppose disjoint extensions exist for pairs t₁ > t₂ > 0 tending
to zero with the three new tips tending to the stated positions
in both copies. For the old vertices the displacement from
copy 1 to copy 2 is

    (t₁−t₂)(Y + o(1)),

even for very close times by smoothness. At A the strict products
just checked force positive comparison on each new face by the
[matched-corner estimate](../../hinges.md#1-moving-in-from-a-corner)
with the A displacement as scale. Other tips may move faster.

Divide all displacements by the maximum of t₁−t₂ and the three
new tip displacements in norm. Pass to a limit, writing λ ≥ 0
for the normalized time difference. The old velocities are λY.
All the linearized unit bars hold by subtraction. There are
exactly two free rates for the new velocities, say x and y′.
Indeed the two bars to A,O leave one velocity component at R
along the circle tangent. The two to A,G do the same at J.
The three to A,R,J then determine T by the nonsingular common
tip system. Thus the transport formula `fourstars.speeds` with
input λY and the two angular rates gives all possibilities.

Take the normal product of the velocity at the last letter
of each of AOR, ART, ATJ. Each product must be nonnegative
by the same corner estimate. In this order they are

    p₀ λ + m₀ x,
    p₁ λ + m₁ x + n₁ y′,
    p₂ λ        + n₂ y′.

The last spoke J is independent of x, and R is independent
of y′. The verifier evaluates these linear forms on three
inputs and checks

    m₀ > 0,     m₁ < 0,     n₁ > 0,     n₂ < 0,
    p₁ − p₀ m₁/m₀ − p₂ n₁/n₂ < 0.

Adding positive multiples of the outside rows to the middle
one forces λ = 0. The same rows then force x = y′ = 0. This
contradicts the normalization. Compactness gives the uniform
neighborhood and time bound on (2). This rules out even
sequences with no prescribed rates at the three tips.

## 6. Replay and remaining interval

Use Python 3.10 or later with assertions enabled, in this directory.

    python3 -BS series.py
    python3 -BS fan.py
    python3 -BS pole.py
    python3 -BS release.py
    python3 -BS narrow.py

The first four replays and their inputs cover the earlier results
used here. The new verifier uses centered integer enclosures as
in [series §5](series.md#5-replay-and-arithmetic). It uses the
full r interval in each test. The linear balances and triangle
tests split u,w and use the third linear slot for r. Each
accepted basis has nonzero interval pivots and strictly positive
solution by `pole.positive`. Counts of terminal cells are 1,242
for the balances and 78 for the angle tests. The construction
in §2 uses 164 cells. The old packing in §5 uses 121 cells,
and its link and three-corner tests use four. No optimizer or
trajectory sampling enters the replay.

The gap between the two packing bounds is still

    .858875 < w < .860445.

By §5, up through .860444 in this gap even a base motion giving
an actual logarithmic packing can pass the projected link test.
A next step is to vary the two link turns and the old motion
together in the three inequalities at R,T,J. Any general exclusion
using them would also need to treat singular common tips and the
possible reversals in pole §4.
