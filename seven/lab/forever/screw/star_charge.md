# A weighted fold bound for every ordinary star

29 December 2026 · [Chain](star_chain.md) · [Integer implementation](star_charge.h) ·
[Tests](star_charge.py) · [Coverage](star_start.md)

The [polar estimate](star_balance.md) suggested choosing a weight
for each fold. There is a choice that cancels first derivatives on
**every** face at once, for any height signs. The resulting estimate
also works with rounded weights and at the poles. Mode 4 uses it
throughout the chain.

## 1. A differential identity

On one face of heights x,y put

    J² = 3/4 − x² − y² + xy,
    φ = atan2(J, 1/2 − xy),
    T = atan2(y − x/2, J),    U = atan2(x − y/2, J).

Here J is nonnegative. On J>0 differentiation gives

    Tₓ = (xy−1/2)/((1−x²)J),     Uₓ = 1/J,
    φₓ = (y−x/2)/((1−x²)J).

Swap x and y and interchange T and U for the other partials.
In particular

    dφ = x dT + y dU.

This gives a useful rule for a whole star. At a specified interior
height vector t, taking its entries as **fixed** coefficients makes
the differential of Σφᵢ − Σ tᵢθᵢ vanish there. Each ray has the same
coefficient from its two incident faces. This is the reason to use
the height at the center of an interval to price its fold.

## 2. Face theorem

Let m>0 and let a,b be arbitrary real constants. Consider

    L = mφ − aT − bU

on any closed height rectangle in [−1,1]² intersected with the legal
ellipse J²≥0, with the [assigned polar conventions](star_chain.md#1-height-geometry).
The range is enclosed by taking the hull of the following values.

* Take the legal corners.
* On each side x fixed, take the interior legal roots in y of

      2a y² − (m+2bx)y + 2mx+b−2a = 0.

  For the other sides swap x,y and a,b.
* Take the intersections of each side with J²=0. At a pole take
  the two extreme jump values below.

To see why this suffices, the Jacobian A of (T,U) has determinant

    det A = ((xy−1/2)² − (1−x²)(1−y²)) / ((1−x²)(1−y²)J²)
          = −1 / ((1−x²)(1−y²)).

Thus ∇L = Aᵀ(mx−a, my−b) vanishes only at (a/m,b/m).
There the Hessian is m Aᵀ and has negative determinant. This
stationary point is a saddle. No interior extremum occurs. The
displayed quadratic is 2(1−y²)J times the side derivative. An
identically zero polynomial gives a constant on the legal open
segment, covered by its endpoint limits. This argument also treats
a rectangle of zero width or height by considering that segment.

On an arc J=0 away from a pole, φ is either 0 or π and T,U are
each ±π/2. None can switch without reaching a pole. Each component
therefore has its value at an edge intersection or in the limiting
values at a pole. An arc entirely enclosing the ellipse would include
all four poles, which lie on the boundary of the ambient square.

At x=s=±1 legality forces y=s/2. The assigned longitude φ can be
any value from 0 to π. The polar identity gives T=s(φ−π/2),
U=sπ/2, so the entire range follows from the two endpoints of

    L = (m−sa)φ + s(a−b)π/2.

The formula includes every limit along legal sequences. For example
at a positive pole the [error in the polar identity](star_chain.md#1-height-geometry)
tends to zero. The other pole follows by simultaneous negation.
Swap the endpoints for a pole at y. This covers all possible
boundary limits and any independently assigned jump.

## 3. Outward implementation

The signed integer routine takes 1≤m≤16 and |a|,|b|≤m. Put
Q=10¹² and X=Qx. On a vertical side write

    n=mQ+2bX,    h=2mX+(b−2a)Q,    Δ=n²−8ahQ.

For a≠0 and Δ≥0 the roots in trillionths are (n±√Δ)/(4a).
For a=0 and n≠0 test hQ/n only when |h|≤|n|. The other linear
cases have no isolated root. Here |n|≤48Q, |h|≤80Q, and
|Δ|≤12544Q². The discriminant and the linear numerator use
signed 128-bit arithmetic. Check the integer square root by two
squares and round both divisions outward, including negative a.

For the ellipse intersections use x/2 ± √(3(1−x²)/4). The
routine permits extra candidates, including illegal corners, which
can only enlarge the final interval. For legal points evaluate
the angles by the chain's interval routines. At a positive steep
endpoint the identity φ=π/2+T+e permits evaluating the first two
terms together as m(π/2+e)+(m−a)T, preserving cancellation even
when T has a wide interval. Use the original formula if the error
routine declines the input. At a negative steep endpoint negate
both heights and both coefficients first. Actual poles are also
inserted explicitly with their entire jump range.

## 4. From faces to payments

Use m=16. Choose aᵢ by rounding m times the midpoint of the height
interval. At a possible pole use ±m with the pole's sign. Use zero
whenever the height interval strictly straddles zero, taking this
last rule first. These are choices of coefficients, with no
assumption that the midpoint is feasible.

Compute an interval G for the sum of the seven face expressions
with the matching endpoint coefficients, less 2πm. Then

    −Σ aᵢ θᵢ = Σ |aᵢ| Dᵢ ∈ G.

The first equality uses Dᵢ=−sign(tᵢ)θᵢ with the sign chosen from
the interval at a zero endpoint. At height zero this choice leaves
the actual price unchanged, as in [the polar price proof](star_tilt.md#2-moving-a-common-charge-out-of-the-walk).
Intersect G with the negative sum of the current fold intervals
times their coefficients. Recover each term from G and the other
six as in that proof, dividing outward by its signed coefficient
when nonzero. Interleave two passes with the original simultaneous
relation. An empty intersection rules out the subbox.

Use the [corrected prices](star_tilt.md#3-interpolation-with-the-new-prices)
Fᵢ − |aᵢ| Dᵢ/16, restoring floor(inf G/(16·10⁶)) millionths
when G is expressed in trillionths. This charge is independent of
speed and stays outside the weight. Its absolute value per knot
is at most 3.142 plus a rounding unit. The old knot bound 13 and
the interpolation reserves still give magnitude below 17 per
term. Mode 4 allows a tree depth of 128. Reaching a search limit
always returns OPEN.

## 5. Tests and size of the gain

Run from this directory

    python3 -BS star_charge.py
    python3 -BS star_edges.py

The [first test](star_charge.cpp) checks the formula on all pairs
of quarter intervals. For m in {1,7,14,16} it tries coefficients
−m,0,m and the signed midpoint index 2j+1 of each interval
[j/4,(j+1)/4], omitting coefficients outside [−m,m]. It compares
with direct angle enclosures at legal points of a 1/64 mesh.
All **736,708** comparisons overlap, including 456 polar tests and
456 other flat tests. At the poles it also checks both ends of
the jump range to within 10⁻⁹ in the unscaled expression. These
are regression tests. The analytic argument above covers the
continuum. The first five chain modes retain the 56 motion controls.

For the second comparison, take all 25,629 representatives from
[the original grid](star_start.md#quotient-of-the-initial-grid).
Apply the usual trimming and mode 2 geometry once. For the
baseline use the intersection of −Σ aᵢθᵢ with

    −mR − Σ (aᵢ−msᵢ)θᵢ,

where Σ sᵢθᵢ ∈ R is the simultaneous relation of that geometry.
Then intersect with G from the face theorem. Of the starting
representatives, 1,948 fail the geometry step. The new intersection
is empty on **26** more. All **23,655** nonempty intersections
are less than half the width of the baseline. On those rows the
sum of widths drops from 1,570,556,906,933,550,688 to
164,334,999,630,880,907 in integer units.

These width counts add no separate credit to the [coverage table](star_start.md).
Only a successful replay of an entire starting box enters that table.
