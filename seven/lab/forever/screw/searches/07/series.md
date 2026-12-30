# Seven 07 · A logarithmic term at a shut hinge

30 December 2026 · Draft for independent review ·
[Upper certificate](shrink.py) · [Geometric sequence](series.py) ·
[Fixed OB](rim.md)

Complete the three seven-stars at U, B and C. **Allowing OB to
move changes the packing law.** At the fully shut template the
maximum number of copies at separation d and position tolerance η is

    Θ(1 + η²/d + log(1 + η/d)).                                    (1)

For example, at d = η² the number with OB fixed is bounded. With
OB free it grows as log(1/η). The new family uses one geometric
sequence of times. There is no assertion of disjointness at every
intermediate time.

The upper bound uses two possibilities for a common limiting shape.
For one kind the usual quadratic estimate works. For the other,
the length ZC must contract by a uniform factor from one layer
to the next. A balance of five bar equations and one inequality
at P proves the contraction. It applies even to pairs whose own
gap is arbitrarily small.

## 1. Patch and frame

Use the first two rows of [rim §1](rim.md#1-statements), with
the same orientations and no identifications except by label.

    UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED
    CDI CIL CLV CVS

All sixteen triangles are affine and unit equilateral. A copy
is embedded. Distance is minimum Euclidean distance between the
two entire copies. Each of U,D,O,A,B,C is within η of its
respective position 0,0,o,a,b,c in one common frame, with

    h = √3/2,    k = (0,0,1),    a = (1,0,0),    b = (1/2,h,0),
    o = (1/2,y,z₀),     c = (r,(1−r)/(2h),f),     y = (w−1/4)/h,
    |o| = |c| = 1,     z₀,f > 0,     .83 ≤ w ≤ .87,    −.4 ≤ r ≤ −.365,
    e = b+c,        N = b × c,        n = N/h,        N₀ = o × a.

There are no restrictions on the other vertices beyond the
embedding and edge conditions. The constants in (1) are uniform
for all these templates, d > 0 and sufficiently small η > 0.
Their existence is qualitative.

We will use the two unit common tips of unit vectors x,y,
each having product 1/2 against both inputs.

    L±(x,y) = m(x+y) ± √((1−m)/(1−(x·y)²)) (x × y),
    m = 1/(2+2x·y).

Letters in vector expressions for limiting shapes below denote
positions. In particular F is a position measured from zero,
not a spoke based at B.

## 2. When a large gap is possible

Consider disjoint pairs converging to a common labelled limit as
η tends to zero, with templates converging in the given rectangle.
Order the pair 1,2 positively on UAB and write u_J for the change
of vertex J from 1 to 2. Put x = |u_B| and let g₀ be the distance
between the two copies. By [rim §2](rim.md#2-what-a-large-gap-would-require),

    e·u_B ≥ κ x,            |u_A| + |u_U| = O(x)                    (2)

for some κ > 0. Here e is computed in the current template.
In this section suppose that

    g₀/(η x) → ∞.                                                  (3)

We determine necessary conditions on the common limit. We only
use the first condition of rim (2). Its second condition, on OB,
is first needed there for the contradiction at the end of rim §3.

**The exits at BC.** Pass to fixed comparison signs along a
subsequence. Rim §2 gives the changes on BD, BC, UC and US.
In particular D = U, E = C, S = B and Z = C. In increasing
height along n over a fixed interior point the order in each copy is

    BED < BDC < UBC < UCS < USZ.                                  (4)

The two alternating exits across the limiting edge BC force

    V = F = (e + 2u N)/(1+u²),     0 < u ≤ 1,
    M = (F−b) × (c−b) = ((1−u²)N − u e)/(1+u²).                   (5)

Here u is a scalar, the half-angle cotangent in rim §3.
Feasibility of G gives r + 2hf u + u² ≥ 0.

**The exits at UC.** We need the second identification I = P.
The folds on US reverse order and both copies have the same
within-copy order in (4). The nonalternation argument of rim §2
therefore gives

    USZ₁ < UCS₂.

Let λᵢ = |Zᵢ−Cᵢ|. Since both tips have unit bars to U and S,
and USZ is above UCS, we have

    Zᵢ−Cᵢ = λᵢ(n + o(1)).                                         (6)

For the sign one can read the side of the plane UCS at Z.
The height difference has that same sign over a common projected
interior disk, since both tips are on the same projected side of US.
At the corners Z₁,C₂ the comparison gives

    n·(C₂−Z₁) ≥ −o(|C₂−Z₁|).                                     (7)

This uses only common limiting triangles. Move from each corner
a fraction four times their distance toward its face centroid.
The change of the difference is little-o of that distance. The
perpendicular foot is inside the other triangle with order fixed
by the interior comparison, as in rim (3). Equations (6),(7)
give λ₁ = O(η) since |u_C| ≤ 2η.

We already have S₁ within O(η) of b and |D₂−U₁| = O(x) by
rim §2. Thus USZ₁ has all three positions within O(η) of
the limiting triangle in the current template. The sharper
comparison of rim (3) applies to these faces. At U₁,D₂ the
order UBC₁ < BDC₂ gives

    n·(D₂−U₁) ≥ g₀ − O(η x).

If USZ₁ were above BDC₂ the reverse difference would have
the same lower bound, contrary to (3). We have proved

    BDC₁ < USZ₁ < BDC₂ < USZ₂.                                     (8)

In a small transverse disk at the limiting midpoint of UC
the two arcs per copy are BDC joined to CDI at DC and USZ
joined to UZP at UZ. The incoming order toward B is (8).
Neither exit returns toward B. Indeed I = b would shut CD
and give BDC three shut sides. P = b would require w = 1/2.
The exits toward I and P must coincide by the disk argument
of rim §2. Otherwise their ends occupy two separate intervals
while their incoming ends alternate, forcing a crossing.
These exits point to equal-radius tips on the same edge,
so I = P.

There are two candidates for P from the bars to U,C,O.
Only

    p = P = I = L₋(c,o)                                           (9)

works. The other tip p′ has N·p′ < 0 and N·(c × p′) < 0,
as checked in shrink.py. The second inequality means that
in the section perpendicular to UC the ray toward p′ points
strictly toward the B side in horizontal coordinate. Indeed
(c × b)·(c × p′) > 0. Take the section through the actual
midpoint of U₁C₁, horizontal toward B₁ and vertical along
the upward U₁B₁C₁ normal. The U₁Z₁ join is at positive height
with horizontal coordinate little-o of its height by (6).
The ray of UZP toward p′ slopes strictly down and toward positive
horizontal coordinate. It would cross UBC near the midpoint,
contradicting embedding.

## 3. Contraction at the resulting limits

Call a limit of the form (5),(9) with D = U, E = Z = C,
S = B a special limit. The remaining tips satisfy

    G = b + Lᵢ(a−b,F−b),     L = c + Lⱼ(p−c,F−c),      i,j ∈ {−,+}.

The statement here concerns **all** disjoint pairs tending to a
common special limit. We no longer assume (3). We prove, locally
uniformly at each such limit, that for some K finite and ρ < 1,

    λ₂ ≤ ρ λ₁,        g₀ ≤ x ≤ K λ₁,         λ₁ ≤ K η.             (10)

### Signs for arbitrary pairs at a special limit

Keep the direction of comparison on UAB. UOA and UBC have
positive sign as in rim. The route UAB, AGB, BGF, BFE is open
in the limit. Its opposite tips are U,G then A,F then G,C.
Here G ≠ U as |F|² ≥ 3/2, F ≠ A as AC is longer than one,
and G ≠ C for the same reason. Hence M·u_B ≥ −o(x).
If BDC had positive sign, the two comparisons UBC,BDC at B
would give N·u_B = o(x). Then (5) and (2) contradict the M
inequality since u > 0. Thus the change across BC and the same
propagation as in rim §2 are compulsory. We recover (4),(6),(7)
and λ₁ = O(η) without using the large-gap hypothesis.

Orient normals now by the side on which copy 2 lies. This
reverses the normals of BDC, UCS, CDI, CIL, CLV and CVS.
Indeed along BDC, CDI, CIL, CLV, CVS, UCS the intermediate
hinges stay open. In addition to I ≠ b, V ≠ U, this uses
L ≠ 0,b and p ≠ F. The former inequalities are checked in
shrink.py, and the latter follows by length. At U, USZ,
UZP and UPO have positive sign by the two changes and the
open hinges. Write

    H = c × p,     R = p × o,      J = (a−b) × (G−b),
    K₁ = (G−b) × (F−b),           L₁ = (L−c) × (p−c),
    L₂ = (F−c) × (L−c).

The lists of normals needed below, up to positive factors, are

    U     N₀, k, N, H, R
    A     N₀, k, J
    B     k, N, J, K₁, M
    C     N, H, M, L₁, L₂
    P     H, R.

For example H at C comes from the reversed CDI and M at C
from the reversed CVS. At each listed vertex the limiting
displacement, after any common normalization keeping it bounded,
has nonnegative products against the entire corresponding list.

### Five bars and an inequality

Normalize by the maximum of x, |u_A|, |u_U|, |u_C|, |u_P|,
λ₁ and λ₂. Write W_J and lᵢ for the limits of normalized
displacements and lengths on a subsequence. By (6),(7),

    W_Z = W_C + (l₂−l₁)n,       l₁ ≤ n·W_C.                       (11)

Suppose l₂ ≥ l₁. The bars UP,ZP give

    p·W_P = p·W_U,        (p−c)·W_Z = (p−c)·W_P.

By the two normal products at P,

    c·W_P ≥ p·W_P/2.

Indeed c−p/2 is a strictly positive combination of H,R,
checked by Cramer's rule in shrink.py. Explicitly the two
coefficients have common denominator det(H,R,p) and numerators
det(c,R,p), det(H,c,p), all strictly positive. Since p·N > 0,
the assumed sign in (11) now yields

    Q = p·W_U/2 − (p−c)·W_C ≥ 0.                                  (12)

This is the only step where we need to compare the two
different occurrences Z and C in the bar calculation.

For a bar XY define B_XY = (Y−X)·(W_Y−W_X) at the limit.
Use the following integer coefficients.

| i | j | α | β | γ | δ | σ | τ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| − | − | −323 | 445 | −1000 | −995 | −1000 | 820 |
| + | − | −925 | 725 | −1000 | −1000 | −1000 | 10 |
| − | + | −154 | 73 | −447 | −513 | −516 | 1000 |
| + | + | −1 | −259 | −305 | −172 | −535 | 1000 |

The combination

    α B_UA + β B_UB + γ B_UC + δ B_AB + σ B_BC − τ Q

is nonpositive by (12) and the five linearized unit bars.
On collecting by vertex it has the following coefficient
vectors against W_U,W_A,W_B,W_C.

    U    −αa − βb − γc − τp/2
    A     αa − δ(b−a)
    B     βb + δ(b−a) + σ(b−c)
    C     γc + σ(c−b) + τ(p−c).

Each vector is a **strictly positive combination of three
independent members** of its normal list. This is the main
interval check in [shrink.py](shrink.py). The triples may
vary by cell. Therefore the sum is strictly positive unless
all four displacements vanish.

With all four zero, (11) gives l₁ = 0. The P equations give
0 ≤ (p−c)·W_Z = −c·W_P ≤ 0, so l₂ = 0 as well.
Both products at P vanish by the strict combination for
c−p/2. Independence of H,R,p and p·W_P = 0 give W_P = 0.
This contradicts normalization. Thus l₂ < l₁ in every such
limit. In particular l₁ is bounded away from zero and l₂/l₁
away from one by the sequential argument. This proves (10).

### Counting

At each special limit, order a nearby family by increasing e·B.
Equation (2) makes this exactly the positive comparison order.
The first λ is at most Kη for a family of at least two.
Every λ except possibly the last is at least d/K. The geometric
decay in (10) gives O(1 + log(1 + η/d)) copies.

At every other limit, in a sufficiently small neighborhood
there is a constant K with g₀ ≤ Kη x for every pair. Otherwise
(3) would hold along a sequence converging to that limit,
forcing it to be special by §2. By (2) the e·B coordinates
are then separated by at least κd/(Kη) and have range at most
2√3 η. This gives O(1 + η²/d) copies.

For clarity, these local bounds are on neighborhoods in the
space of templates and all labelled positions. If any required
estimate failed on every sufficiently small neighborhood with
η sufficiently small, we could take counterexample pairs with
both tolerances tending to zero and extract exactly the limits
used above. The set of possible limiting data is compact by
the finite unit edge paths and the closed template rectangle.
Use a finite subcover. It covers all admissible copies for
sufficiently small η, again by compactness. Summing the bounds
proves the uniform upper half of (1).

## 4. A geometric sequence of embedded copies

Here is a family realizing the logarithmic term throughout
the rectangle. The first-order data in [series.py](series.py)
are rational guides for exact motions. The construction keeps
**all** sixteen faces. Z separates from C at first order.

### Positions and velocities

Start at the special limit from §§2–3 with

    u = −17r/10 − 1/4,     i = −,     j = +.

Use D = U, S = B, Z = E = C, I = P and V = F as in the map `LABEL` in series.py. In particular
Z,C,E form one class of three. This is a limit map only.

Use a signed parameter s near zero. Take the fifteen numbers
t₀,…,t₁₄ given by bilinear interpolation on the w,r rectangle
of the four rows `GUIDES` in series.py, divided by 100000.
The first three are the translational velocity and the next
three the angular velocity of the rigid frame UAB. Denote by
X and Y all initial positions and their derivatives in s.
Below all axes are **unit** and follow their defining points.
Angles are signed radians.

* In the rigid frame rotate O about UA with axis a through
  s t₆ and C about UB with axis b through s t₇. Rotate G
  about BA with axis a−b through s t₁₂. Each starts at its
  own limiting position.
* Obtain S by rotating B about UC with axis C−U through s t₈.
  Obtain Z by rotating C about US with axis S−U through −s t₉.
  Obtain D by rotating U about BC with axis C−B through s t₁₀,
  and E by rotating C about DB with axis B−D through s t₁₁.
  In each case the starting point of the rotation is the
  **current** point. Differentiating gives

      Y_S = Y_B − t₈ N,       Y_Z = Y_C − t₉ N,
      Y_D = Y_U + t₁₀ N,      Y_E = Y_C + t₁₁ N.

* Take P as the common unit tip on O,Z relative to U, and F
  on G,E relative to B, using the branches through the chosen
  initial positions. For I and V use spokes from C. Transport
  the initial spoke to I with the unit axis d = D−C and
  angular velocity d × d′ + t₁₃ d. Use d = S−C and t₁₄ for V.
  This rotates each axis with its spoke since the cross product
  of the angular velocity with d is d′. Thus the dot product
  1/2 is preserved. Finally take L as the common unit tip on
  I,V relative to C through the initial L.

These operations give all the required unit bars. The tips are
smooth since the three spokes at each tip construction have
nonzero determinant, checked at zero. For example F−b solves
the common tip equations on G−b,c−b at zero by the definition
of G. The routine `tip_speed` solves the three differentiated
dot equations, including the unit equation. The two transports
are smooth linear rotation equations. All these motions exist
on a common small interval by compactness.

Use **negative** s, writing the resulting map at s = −t as

    X(t) = X − tY + O(t²),             t > 0.

The next step proves that for sufficiently small t these are
embedded and that for uniform constants a₀ > 0 and 0 < q₀ < 1,

    dist(X(t), X(t′)) ≥ a₀ t          for 0 ≤ t′ ≤ q₀ t.          (13)

At zero only the image set is used. Taking t′ near t is outside
this estimate.

### Checking every pair

The sixteen faces use ten distinct limiting triangles. Compare
a face f at time t with a face g in either of two tests.

* **Within one copy**, take g at t. Test each of the 120
  unordered pairs of distinct faces.
* **Against the limit**, take g at zero. Test all 256 ordered
  pairs, including each face against itself.

Reduce the labels by the limit map. For each pair the checker
certifies a nonzero axis with the following strict positive
products, taking g on the positive side.

1. With no common reduced label use every vertex difference
   from f to g. Otherwise choose one common point as origin.
   Use the rays to the noncommon corners of g and the reversed
   rays to the noncommon corners of f. For a common limiting
   edge require the axis perpendicular to it. For identical
   limiting triangles use one of their two normals.
2. At a common reduced label let i in f and j in g be its two
   occurrences. Within a copy require positive product with
   Yᵢ−Yⱼ if i ≠ j. Against the limit require positive product
   with Yᵢ even when i = j.

In particular the velocities at distinct occurrences with the
same position need not agree. The second test compares actual
copies with the whole limit image, including the other sheets
at repeated positions.

To see why the tests suffice, in the edge case continuously
project the axis off the edge of f at time t, and for identical
limiting triangles take the normal of f at t with the chosen
sign. With one or no common point keep the axis fixed. Normalize
to unit length. Noncommon strict products persist. At a matched
pair the initial position difference vanishes, so the motion of
the axis contributes zero to the first-order product. Within
one copy this gives strict separation at split matches and exact
equality only along the prescribed common simplex. In the test
against the limit all matched gaps are bounded below by a positive
constant times t. Indeed all matched corners of f have equal
height on this axis. Taking convex combinations proves the same
lower bound for the distance between the triangles. The unit
faces themselves stay nondegenerate. These strict tests are open
in the template, so the bounds can be made uniform by a finite
cover. This proves embedding and the t′ = 0 estimate. Every point
of X(t′) is within O(t′) of the limit by affine interpolation,
giving (13) on decreasing q₀.

Take t starting at a sufficiently small constant times η and
decrease geometrically by q₀ while t ≥ d/a₀. The marks fit and
all distances are at least d by (13). Together with a single
copy for larger d this gives Ω(1 + log(1 + η/d)). In particular
one can also take infinitely many disjoint copies accumulating
at the special limit without imposing a fixed d. Independently
the [five-star family](fifth.md#2-the-family-and-its-exact-distance-law)
restricted to these faces gives Ω(1 + η²/d) as in rim §3.
The larger of the two lower bounds is at least half their sum.
This completes (1).

## 5. Replay and arithmetic

Run with Python 3.10 or later, assertions enabled.

    python3 -BS shrink.py
    python3 -BS series.py
    python3 -BS rim.py
    python3 -BS order.py
    python3 -BS dial.py
    python3 -BS neighbor.py
    python3 -BS fifth.py

The first two are new. The others check inputs to the earlier
comparison and construction arguments. The upper certificate
tests all four rows independently for each of U,A,B,C. It
requires strict same signs of the denominator and all three
Cramer numerators. The G formula allows the two tips to merge,
using the feasible part of (a−b)·(F−b) + 1/2 as in rim §3. The tests
at C include the strict radicands for both L tips. The lower
certificate checks 376 pairs on an adaptive subdivision with
1023 terminal cells. A test certified on a parent interval
is inherited by all its descendants. Cross products at centers
only suggest axes. Products with the actual interval vectors
must be strictly positive, including after projecting an axis
off the exact unit edge.

Both replays use integer arithmetic. Besides the outward
intervals of neighbor.py they use a centered linear expression
in up to three independent variables ranging over [−1,1],
with a symmetric remainder. This preserves cancellations in
the C test and in the opening velocities. All coefficients and
errors in `Form` are integers in units 10⁻¹². The width W is
the sum of absolute linear coefficients and the error radius.

* Products keep the constant and linear terms. For each factor
  multiply its error by the absolute center of the other, sum
  and add the product of widths.
* For a positive argument X of center m and lower bound b,
  the reciprocal linearization has extra error at most
  W²/(m²b). For a negative interval change sign first.
* For the square root take M the grid floor of √m. Use

      √X = M + (X−M²)/(2M) − (√X−M)²/(2M).

  Bound |√X−M| by (W + m−M²)/(√b + M), rounding the denominator
  down. Put the center discrepancy m−M² into the error too.
* Four rounded coefficients and a rounded error are covered by
  five grid units, or four when the center is already on the
  grid in the square root rule.

No numerical optimizer or external data is required for replay.
Completing A as well retains the upper bound by restriction.
Whether that larger disk still realizes the logarithmic term
is a separate question. Completing D instead already removes
it by [order](order.md).
