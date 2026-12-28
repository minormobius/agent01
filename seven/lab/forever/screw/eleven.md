# Two pinned fans cannot meet across three quiet rays

28 December 2026 · Computer-assisted proof draft for independent review

[Interval certificate](eleven.cpp) · [The 52 occurrences](splitarc.md#4-one-local-motion-test-for-all-22-remaining-sets) ·
[Consequence for every ring](outward.md) · [Mobile viewer](https://proofs.mino.mobi/seven/explore/returns#spread)

## Result

The runs of eleven in **all 18 J sets and all four L sets are
impossible**. Only the seven middle sites are needed. The two
groups of four overlap at one site. The proof uses the common
limiting geometry of embedded disks and the binary comparison
rules. It allows different speed scales even on the two groups
themselves.

Here is the local statement. Use ordinary stars, the [mean-edge
and coherent face signs](ends.md#1-motion-and-orientation) and
the active versus quiet separation of [the binary law](scales.md#3-zero-d).
Take an oriented face with vertices P and two parents L,R.
On either side take a fan about the corresponding parent M
with four consecutive neighbors P,A,B,C, reading away from P.
Require A and B active with all four of their neighbors outside
the closed star of M quiet. Such a corner is called a pin.
Assume the neighbors of the pins are ordinary. Subscripts mark
the side. The cyclic order at P is

    X, Y, Z, A_R, R, L, A_L.

Require X,Y,Z quiet. Here X and Z lie across the edges PA_L
and PA_R from their respective parents. All positions are
limits of the indicated unit triangular patches in embeddings.

**These hypotheses are inconsistent.** In particular this
conclusion uses no shape period, no specified spine and no
constraints on the inward neighbors of the parents.

## 1. How one fan can meet P

Use the [two-pin theorem](twopins.md) with U₀ = P, U₁ = A,
U₂ = B, U₃ = C. Each pin needs three active neighbors by
[odd §1](odd.md). In particular P, M and C are active.
For the present calculation center at M, put uⱼ = Uⱼ − M
and let x₀ point from P to the quiet vertex across PA.
Write eⱼ = uⱼ₊₁ − uⱼ. The four consecutive quiet rays at
either pin have opposite extremes. Thus xⱼ₊₁ = eⱼ − xⱼ,
with −x₃ pointing from C to the quiet vertex across BC.
By [four §§1–2](four.md) and [twopins §1](twopins.md),
in suitable coordinates

    x₀ = (1,0,0),       u₀ = (z,H,0),      H = √(1−z²),
    −0.190 ≤ z ≤ 0.251,       tⱼ = (−1)ʲ z,
    eⱼ = ((xⱼ−uⱼ)/2 + (xⱼ×uⱼ) √((1/2−tⱼ)/(1+tⱼ))) / (1−tⱼ).

We use closed bounds to enlarge the test. All three branch
signs agree. A reflection lets us take the plus signs in this
formula. Under an orthogonal change T with the link order held
fixed, signed velocities transform by det(T) T. Reversing link
order also reverses the signed velocities. These conventions
will matter when the two fans are placed together.

Normalize the five velocities in this fan by their largest
magnitude and take a subsequential limit g at M and Dⱼ at Uⱼ.
Quiet velocities vanish on this scale. The [edge equations](four.md#2-two-tests-for-the-motion)
give, with wⱼ = xⱼ × uⱼ,

    H²Dⱼ = (g·uⱼ)(uⱼ−tⱼxⱼ) + bⱼ wⱼ,
    bⱼ₊₁ = (1+tⱼ)(uⱼ+uⱼ₊₁)·g / (2 eⱼ·wⱼ) − bⱼ.

Write q = g·u₀. Then D₀ = (0,q,b₀)/H. The first part of the
certificate proves **q < 0** and the following strict bounds
on t = b₀/q.

| z from | z to | Lower | Upper |
| ---: | ---: | ---: | ---: |
| −.190 | −.100 | .10 | .91 |
| −.100 | −.050 | .03 | 1.15 |
| −.050 | .010 | −.04 | 1.56 |
| .010 | .040 | −.08 | 1.90 |
| .040 | .090 | −.12 | 2.22 |
| .090 | .130 | 0 | 2.25 |
| .130 | .180 | .36 | 2.30 |
| .180 | .220 | .84 | 2.35 |
| .220 | .251 | 1.14 | 2.41 |

For each interval use the fifteen nonnegative rows on (g,b₀)
of [twopins §1](twopins.md). They are the three face signs at M
followed by the two, four, four and two signs at P,A,B,C on
the indicated fan faces. With lower and upper bounds l,r,
separately append b₀ − lq and rq − b₀ as row 15, indexing
from zero. For each appended row the checker exhibits five
rows whose cyclic four-row determinants have the same strict
sign. This is a positive dependence of rank four, forcing all
four variables to vanish if the appended row is nonnegative.
That contradicts the normalization. Consequently

    rq < b₀ < lq.

This proves both claims, **including nonvanishing of D₀ on
each normalization**. The signed unit direction at P in
these coordinates is (0,−c,−s), where c = 1/√(1+t²), s = tc.

## 2. Putting the two fans together

Now center at P and choose its common signed unit direction
h = (0,0,1). The equatorial turns at the quiet rays give

    X = (1,0,0),   Z = (−1/2,√3/2,0).

Write Q for X on the left and Z on the right. Put η = −1 on
the left and +1 on the right. The local link order beginning
with the quiet ray followed by A and M agrees with the displayed
order at P exactly on the right. Set J = η(h×Q).

For either ε = ±1 map any local vector (a,b,f) by

    T(a,b,f) = a Q + (cf−sb) J − ε(sf+cb) h.

Indeed T sends the first axis to Q, has determinant ηε and
sends (0,−c,−s) to εh. The signed direction therefore maps
to ηh before the link reversal. Conversely these two prescribed
orthogonal directions and the determinant determine the map.
This accounts for both handedness choices. Simultaneously
changing both ε reflects the whole picture in the quiet plane,
so the left ε may be fixed at +1.

The five positions needed for each fan are particularly simple.
Let W be the quiet vertex across BC, d = √((1/4−z²)/(1−z²))
and e = B−A. In the common coordinates they are

    M = T(−z, −H, 0)
    A = T(1/2, −(1+z)/(2H), √((1/2−z)/(1−z)))
    e = T(−1/2−d, (d−1/2+z(d+1/2))/H, z √((1/2+z)/(1+z))/(1−z))
    B = A+e
    C = 3z² e / ((1−z²)(1+2d))
    W = Q+2e.

For the first edge substitute j = 0 in §1. For the second
use x₁ = e₀−x₀ and u₁ = u₀+e₀ in the same formula at j = 1.
The first coordinate also follows from e₀·e₁ = −d and
x₁·e₁ = 1/2. By [flanks §2](flanks.md) the three edge
vectors turn by a common angle of cosine −d in their plane.
Hence e₀ + e₂ = −2d e₁ and C = (1−2d)e. Rationalizing
gives the displayed coefficient, valid even at z = 0.
Finally W = B + T x₂ with x₂ = e₁−e₀+x₀.

## 3. An edge pierces a face

Take all 81 ordered pairs of bands in §1 and both remaining
choices of ε. For each four-dimensional box (z,t) on the left
and (z,t) on the right, reject either of

    L·R ≠ 1/2,       h·(R×L) < 0.

The triangle at P requires equality and a nonnegative sign.
For every remaining box the checker finds an edge of one fan
passing strictly through the interior of a triangle of the
other. It uses just the following faces and their edges on
each side, with M the corresponding parent.

    MPA, MAB, MBC, BCW.

For a segment DE and a triangle abc put n = (b−a)×(c−a).
Require opposite strict signs for n·(D−a), n·(E−a).
Require the three numbers

    (E−D)·((a−D)×(b−D))    and its two cyclic permutations

to have one strict sign. The first test puts the intersection
inside the segment. The three determinants are proportional
to its barycentric coordinates with common nonzero denominator,
so the second puts it inside the face. These strict inequalities
persist under perturbation. Even a limiting folded patch with
coincidences cannot have this crossing if approximated by embedded
patches. This proves the local result.

## 4. Application and replay

The [runs of eleven](splitarc.md#4-one-local-motion-test-for-all-22-remaining-sets)
have shared children at offsets 0,2,5,8,10. Set P at offset 5.
Read leftward to 4,3,2 and rightward to 6,7,8. The private
children at 4,3 and 6,7 are pins. P has three quiet children.
Thus all 52 recorded occurrences fail. This last application
can be checked from the listed supports without trusting their
minimality or the SAT enumeration. Run `python3 -BS eleven.py`
for that check.

From this directory run the earlier [two-pin replay](twopins.md)
for the sign and z restriction, then

    g++ -std=c++17 -O3 -Wall -Wextra -Werror -ftrapv eleven.cpp -o /tmp/seven-eleven
    /tmp/seven-eleven

The program uses [fixed-point intervals](wheel_interval.h)
with outward rounding. Sine as a function of t is increasing,
so its range uses the two endpoints. Every split covers both
closed halves. The first test uses 1,776 intervals, maximum
depth 10. The second rejects 151,276 boxes by the parent edge,
924 by the face sign and 285,116 by strict crossing, maximum
depth 28. There are no unresolved boxes. The final test uses
437,316 boxes in total.


For an optional [symbolic verification](eleven_algebra.py) of §2
run `python3 -B eleven_algebra.py` with SymPy. This substitutes
the explicit edge vectors in the original recurrence and reduces
the numerators by the three radical identities. The interval
checker itself requires only a C++17 compiler supporting signed
128-bit integers.
