# Exact transverse speed extrema for a box of projections and fold cosines

29 December 2026 · [Velocity chain](star_chain.md#2-one-velocity-coordinate-per-face) ·
[Sector lemma](star_sector.md) · [Integer implementation](star_cone.h) ·
[Tests](star_cone.cpp)

The two projections at one ray are constrained by the signs of
the normal components. In a single sector this gives exact extrema
for the transverse speed with just two evaluations of the support
function and one division for the limiting direction. This result
is for the local box of projections and cosines. Adjacent rays may
prevent a local extremum from occurring in a complete star.

## 1. Coordinates and feasibility

Fix a sign of the fold. Multiply both projections by that sign and
call the results x,y. Either sign works at zero. Let c be the cosine
of the fold, and p the transverse speed. Work first with finite
closed intervals

    x ∈ [l,L],    y ∈ [m,M],    c ∈ [h,k] ⊆ [−1,1].

Set A=max(x,y), B=min(x,y) and

    u=max(0,l,m),    v=max(L,M),    w=min(L,M).

For −1≤c<1, admissible projection pairs satisfy exactly

    A≥0,    B≥−cA.

Indeed these are equivalent to x+cy≥0, y+cx≥0 and x+y≥0.
For −1<c<1 the norm identity gives

    p² = x² + (y+cx)²/(1−c²).

Conversely take the first projection x and the second orthogonal
coordinate (y+cx)/√(1−c²) in the transverse plane. The other
projection is y, and the two normal coordinates have signs given
by y+cx and x+cy. At c=−1 one needs x=y=p. At c=1 one needs
x=−y and may take any p≥|x|. These are the coherent endpoint
conditions of the [chain](star_chain.md).

Only nonempty boxes are needed in the formulas below. Some useful
necessary tests follow from u≤A≤v and −kA≤B≤w.

* v≥0.
* If w<0, then k>0, v>0 and kv≥−w.
* If k<0, then w≥−ku.
* If h=1, then l+m≤0.

## 2. Sharp bounds

Use the [support function](star_sector.md#1-the-sector-of-allowed-velocities)

    H(x,y,c) = sup max(0, ax+by) / √(a²+b²−2cab)

over nonnegative a,b with positive denominator. It is symmetric
in x,y and increasing in the weak sense in each input. At a feasible
point it equals p for c<1 and is a lower bound at c=1. Its finite
evaluation, including infeasible corners, is given in
[the sector lemma](star_sector.md#2-evaluation-even-at-infeasible-corners).

**Theorem.** In a nonempty box the minimum p is

    H(l,m,h)                         if w≥0,
    max(H(l,m,h), −w/k)              if w<0.

The supremum p is

    H(v,w,k)                         if 0≤k<1,
    min(H(v,w,k), w/(−k))            if k<0,
    +∞                               if k=1.

**Lower bound.** Monotonicity gives the first term. If w<0 then
p≥A≥−w/k. To see sharpness let a equal the displayed minimum
with H(l,m,h) replaced by u. For w<0 the coordinate with upper
end w is strictly negative, and the other can take a since a≤v.

If u=0 and w≥0 both coordinates can be zero. Otherwise arrange
that the first coordinate can take a and the second has the
other lower endpoint. For u>0 choose the coordinate realizing
the larger lower endpoint u. If w<0 this is necessarily the
coordinate opposite w. When u=0 and w<0 take the positive side
first. Write b for the second lower endpoint and d for its upper.

If a>u then w<0 and a=−w/k. Take (a,w) at c=k, giving p=a.
This also bounds H(l,m,h) by a. In the remaining cases a=u.
If b≥−ha then the lower endpoints themselves work at c=h,
giving p=H(l,m,h). When h=1 feasibility requires the sum
to be zero and we choose the least allowed speed.

If b<−ha, take x=a and put c=max(h,−d/a), y=−ca.
Here a>0. This c is at most k since d≥−ka. For k≥0 this
follows from the choice of a if d<0 and holds directly otherwise.
For k<0 use a=u and d≥w≥−ku. Hence y lies in [b,d].
The norm is a, including the singular cases. Monotonicity already
bounds H(l,m,h) by this norm. This proves attainment.

**Upper bound.** For k<1 monotonicity gives p≤H(v,w,k).
When k<0 one also has A≤w/(−k). At (w/(−k),w,k) the support
is exactly w/(−k), proving the additional bound by monotonicity.
If w≥−kv, take both upper endpoints and c=k. Otherwise feasibility
forces k<0, and the coordinate ending at v can be reduced to
w/(−k) since its lower endpoint is at most u≤w/(−k). This attains
the stated minimum of the two upper bounds.

For k=1, if the rectangle meets x+y=0 the flat case permits
arbitrarily large p. Otherwise feasibility requires v+w>0 and
h<1. The upper endpoints are feasible as c approaches 1 from
below and the norm tends to infinity.

## 3. Integer bounds and unbounded cells

[Mode 10](star_chain.cpp) splits every fold crossing zero before
using this argument. Each signed piece has its own closed cosine
interval. At a zero fold both treatments give valid bounds.
The two end projection cells are half-lines. For bounds it suffices
to take larger and larger finite truncations containing any proposed
finite witness. A negative infinite lower projection contributes
no positive support in its direction. A positive infinite upper
projection suppresses the corresponding upper estimate. In the
test with w<0 an unbounded v suppresses the comparison kv≥−w.

Projection and cosine units are millionths. Square the bounds
outward in trillionths as in the sector lemma. In the support
calculation with x≥y, first return zero for x≤0 and saturate at
1000 for x≥1000. If y≤−x the other coordinate cannot improve
the support. Otherwise both magnitudes are below 1000, so
|10⁶y+cx|≤2·10¹⁵ in the integer formula. Its square fits a
signed 128-bit integer. For w<0 form −10⁶w in 128 bits. Divide
only if the result is below the saturation limit. The extra
upper estimate for k<0 can improve the limit only when w<1000.
Use floor on the lower division and floor plus one on the upper.
Any saturated upper endpoint is discarded. Add the squared height
and use the checked integer square root and speed bins of
[the chain](star_chain.md#3-a-price-table-with-a-proof-of-its-interpolation-errors).
Only the bounds and necessary tests are needed to reject a walk.

## 4. Checks

    python3 -BS star_cone.py
    python3 -BS star_edges.py

The [rational test](star_cone.py) first considers intervals with
endpoints on the half-integer grid from −2 to 2 for each projection,
and on the quarter grid from −1 to 1 for the cosine. Of 91,125
triples of intervals, 62,353 pass the necessary tests. The code
constructs feasible minimizers and checks finite maximizers or
the unbounded branch on every one.

For the separate compiled test use x=i/11 and y=j/11 scaled by 1, 1,000 or 100,000,000, with
−17≤i,j≤17. Let c=k/19 with −19≤k≤19. On feasible triples
check the exact rational squared speed with four choices of
padding and every choice of unbounded endpoints. At c=1 use
p²=x² plus the square of the scale. All **2,194,368** enclosures
passed, including 6,720 flat, 3,456 shut and 2,057,220 with
an unbounded endpoint. Mode 10 also retained all 56 motion controls.

## 5. A second scale for the same cone

A ray near a right angle can force two adjacent speeds into the
thousands. If their common projection cell represents, for example,
values between 1,500 and 3,000, replacing the top speed by infinity
at one end and the bottom speed by 1,000 at the other loses part of
that constraint. **Mode 14** keeps the cell and applies the theorem
in §2 a second time. Mode 10 and its previous replays are unchanged.

Write x,y for the two signed transverse projections in §1 and p
for the transverse speed. For any s>0 the feasibility equations are
preserved by

    (x,y,p,c) ↦ (x/s,y/s,p/s,c).

This holds at both singular cosines too. Intervals for x/s and y/s
are rounded out to millionths, with either infinite endpoint kept.
Thus a second application of the cone test can only exclude the
original witness when that witness was impossible. Use s=100,000.
If the original lower bound for p² is L and the rescaled bounds are
l,u, then the full speed satisfies

    max(√L, s√l) ≤ g ≤ s√u + 1.

The upper bound uses |t|≤1. Omit it if u saturates. The second
test runs only when the first upper estimate saturated and L>100.
Use integer square roots, flooring below and adding one unit above
before multiplying by s. Finite endpoints in millionths are at most
100,000·(10⁹+1)+10⁶. The existing reciprocal lookup in
[the chain](star_chain.cpp) accepts these directly, including zero
as the lower reciprocal when the upper speed is unbounded. If the
rounded lower speed fails the lookup's strict test g>10, fall back
to the original estimate.

The [compiled controls](star_cone.cpp) in §4 exercise this path
1,042,774 times. In 792,536 the lower endpoint increases and in
160,521 the upper endpoint becomes finite. Every interval retains
the exact transverse speed and, at the upper end, also the full
speed with squared height one. These counts overlap. Reproduce
with `python3 -BS star_cone.py`.
