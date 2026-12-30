# Seven 07 · How the packing count changes above H*

30 December 2026 · Draft for independent review ·
[Critical motion and checks](tangent.md) · [Below H* near the reference](fringe.md)

For a fixed angle above H* the count grows linearly with
position tolerance at fine separation. The new term overtakes
the quadratic one when the angular excess exceeds the tolerance. A
translation added to the five-star motion realizes both terms
with the same closest face.

## 1. Statement

Use [tangent §1](tangent.md#1-template-and-results), including
the full rectangle .83 ≤ w ≤ .87, −.4 ≤ r ≤ −.365.
Recall the oriented unit equilateral triangles

    UOA UAB UBC BDC UCS USZ UZP UPO
    AGB BGF BFE BED
    AOR ART ATJ AJG CDI CIL CLV CVS
    DEX DXY DYW DWI

and the six marks U,O,A,B,C,D. Require each mark to lie in
the closed ball of radius η about its template point, in one
frame. All other positions are free. Each copy embeds affinely
face by face. Require minimum Euclidean distance d > 0 between
any two whole copies.

Write δ = H−H* in radians. For 0 ≤ δ ≤ 1/10000 and sufficiently
small η > 0 the maximum number for the first row, the whole
disk and every intermediate subcomplex containing the first row is

    Θ(1 + η(η+δ)/d).                                            (1)

Constants and the smallness threshold are uniform. The same
answer with δ replaced by zero holds for −η ≤ δ ≤ 0.
Below we give an explicit lower bound. The upper constants
remain qualitative.

The template has U = 0 and

    h = √3/2,     k = (0,0,1),    a = (1,0,0),    b = (1/2,h,0),
    o = (1/2,y,z₀),    c = (r,(1−r)/(2h),f),    y = (w−1/4)/h,
    |o| = |c| = 1,      z₀,f > 0,       N = b × c,
    D = (1−cos H)(b+c)/2 + sin H N,    H* = π/2 + arctan(f/(2N·k)).

Use a scalar function of an **actual** marked copy X. With the two
unit normals of UAB and BDC in the indicated orientations, put

    Φ(X) = unit(UAB) · unit(BDC).

In the template this is L sin δ with L = √(1−f²). Indeed
M = (D−b) × (c−b) = −cos H N − sin H (b+c)/2 and
(N·k)² + f²/4 = h² L². This function will also locate the
transition below H*.

## 2. A bound at the first copy

Restrict to the eight faces. Partition the bounded triples of
positions (S,Z,P) into a fixed finite number of sets of small
diameter. In one such set take disjoint copies X,Y with Y above
X at UAB. Let u be their vertex difference Y−X, g₀ their set
distance on the eight faces and

    m = max |u_i| on U,A,B,        R = max |u_i| on U,A,B,C,D.

For sufficiently small η, |δ| and cell diameter there are uniform
positive constants C₁,C₂ with

    k·u_B ≥ m/2,         C₁ g₀/m ≤ Φ(X) + C₂ R.                  (2)

The omission of O from R matters. Its displacement may be large
compared with R. Also, for any prescribed ε > 0 we can require

    |u_U| + |u_A| + |u_B − m k| ≤ ε m                            (3)

by choosing the three smallness thresholds accordingly.

**Proof.** As in [tangent §2](tangent.md#2-upper-bound-on-the-number-of-copies),
one can argue sequentially with all three quantities tending
to zero. Take converging templates and a common labelled limit
of the two copies, fixing all interior signs. The four marked
faces have positive comparisons by the open hinges. The limit
is critical, so the normalization on U,A,B in that proof gives
(3). Its argument uses only convergence to the critical marks,
which also follows by taking tolerance η + h|δ| at H*.
The same direction exclusion from [dial §3](dial.md#3-the-forbidden-directions-at-u)
holds if we normalize by the length of u_U alone.

For the rest of this proof compute a,b,c,o,r,k,N,M,H in the
frame of **X**, using its own U as origin and its UAB triangle as
frame. These quantities converge to the same limiting ones.
Set

    g = a/2 + 2r b,    F_A = b−a/2,    F_B = a+(2r−1)b,
    N₀ = o × a,        N₁ = a × b.

First, uniformly for close pairs,

    F_A·u_A − g·u_U ≥ c₁ (|u_U|+|u_A|)                          (4)

for some c₁ > 0. Otherwise divide by the sum on the right and
take limits V_U,V_A with the left side nonpositive. At both
vertices the limiting products with N₀,N₁ are nonnegative.
Indeed moving in from a corner by a fraction four times its
own displacement length toward the centroid, as in tangent (4),
costs at most that fraction times the largest incident face
displacement in the normal test. After normalization this cost
tends to zero even for UOA. Since F_A is a strictly positive
combination of N₀,N₁, we have g·V_U ≥ 0. A nonzero V_U is
excluded by dial §3. Now both products vanish at A, and
a·V_A = 0 by the UA bar. This contradicts normalization.

At B on BDC the same corner test gives

    M·u_B ≥ h g₀ − O(Rm).

Here the comparison uses the X plane, so no change to a template
normal is needed. Subtracting squared lengths on UA, UB and AB
gives

    F_A·u_A + F_B·u_B − g·u_U = O(m²).

As in [dial §2](dial.md#2-limiting-comparisons-and-the-exterior-face),

    F_B = β (M − h Φ(X) N/(N·k)),    β = (1/2−2r)/(h² sin H).

Both β and (N·u_B)/(m N·k) are bounded above and away from
zero, the latter by (3). Substitution and (4) give (2) on
dividing by β h (N·u_B)/(N·k). This argument keeps the sign of
Φ(X), including for negative values.

Since Φ is smooth near the templates, Φ(X) ≤ L sin δ + O(η)
and R ≤ 2η. Thus in each cell the B heights of distinct copies in
the original frame are separated by at least a constant times
d/(η + max(δ,0)). They occupy an interval of length 2η.
This proves the upper estimate near zero. For the rest of the
positive band, bounded away from zero, use the line through
the template UAB centroid parallel to k. Every UAB meets it
at height within η of zero, by projection and convexity. These
heights are d-separated, giving the required bound there too.

## 3. An exact distance for all time pairs

For δ ≥ 0 in (1), put

    T = 1/100000,       λ = δ/64,       P(t) = t²/8 + λ t,
    Q = o − a/5 + (o × a)/16.

Take the motion of [tangent §§3–5](tangent.md#3-a-motion-with-the-fifth-star),
replacing its common translation by P(t) Q. The starting
cotangent difference lies in [0,1/10000] since the magnitude
of the derivative of cot(H/2) is at most one for H ≥ π/2
up to π. For 0 ≤ s < t ≤ T the exact distance is

    (3/(64h)) [P(t)−P(s)] = (h/128) (t²−s² + δ(t−s)/8).           (5)

Here is a check against all margins in the previous proof.
Use Δ = t−s and B₀ = (3/64)[P(t)−P(s)]. We have λ ≤ T/6,
P(t)−P(s) ≤ (1/4+1/6)TΔ, and |Q| < 1. At each time embedding
is unchanged. The two graphs at U and A gain exactly λΔ in
height in units of Q, giving B₀/h by the same slope estimate.
The parallel UOA faces still attain it since their translation
difference is smaller than h/3.

For the exceptional product at B, before the extra translation
the previous proof actually gives, at any comparison time i,

    M(i)·(B(t)−B(s)) ≥ h L sin δ Δ + (t²−s²)/32.

Indeed M(0)·k = h L sin δ, the product increases with comparison
time at initial velocity k, and the acceleration product exceeds
1/16. Since f < 1/2, h L sin δ ≥ δ/2. Subtracting at most
h λΔ leaves at least B₀. All other moving corner tests with
margin T retain at least (T−λ)Δ on integration. The fixed
corners give at least B₀ directly.

Disjoint-vertex gaps and strict opposite tip margins across
times, including the U and E tests at BDC, lose at most λΔ
from T² in their respective units. This leaves more than B₀/h.
In the one-vertex tests the rays do not change. The moving
apex margin in unit projection is at least (T−λ)Δ, and the
fixed apex margin exceeds [P(t)−P(s)]/16. Both exceed B₀/h.
These are all the tests of tangent §5, including earlier BED
against later UBC. This proves (5).

Speeds are still below 64 since 36√3 + T/4 + λ < 64.
For η ≤ 64 T keep times up to η/64, equally spaced in (5)
measured from time zero. This gives at least

    1 + floor((h/128) ((η/64)² + δη/512)/d)

copies. If −η ≤ δ ≤ 0 move only the template D to criticality
at cost at most hη and use the critical construction with
tolerance η/8. This proves (1).

## 4. Replay

Run the two existing checks here with assertions enabled.

    python3 -BS dial.py
    python3 -BS tangent.py

The new estimates above use just their existing bounds. A
different five-star motion for the lower side, together with
the sharp shift at the reference shape, is in [fringe](fringe.md).
These counts concern local disks with no return imposed.
