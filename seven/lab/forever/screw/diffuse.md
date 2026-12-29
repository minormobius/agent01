# The gap exponent controls all vertex positions

29 December 2026 · Proof draft for audit ·
[List construction](cuts.md) · [Gap exponent](scales.md) ·
[Checks](diffuse.py)

Let K be the closure of the actual scalar coordinates in any one
of the ordered flag lists. Assuming the preceding geometric and
computational results, an embedded unit {3,7} plane would have

* **Lebesgue measure zero for every K**, including lists with
  infinitely many gaps,
* **d = D < 1/4**, where d is the uniform local upper packing
  exponent of all vertex positions and D counts genuine gaps.

This closes the possible exception d = 1 in
[scales §1](scales.md#1-counts). The null-set assertion alone
uses no bound on the number or lengths of gaps. The idea is
that any length surviving in K would supply a comparison law
at exponent **one**. A monotone change of marking can have
jumps and a singular part. We use the length measure of a
joint coordinate on its **closed image**.

## 1. Velocities on a scalar closure

Take one list with actual scalar set E and K = cl E. All
sets E are countable. Write Xᵥ(t) for the absolute position
of vertex v under the flag at t in E. The root Xₒ is
bi-Lipschitz onto its image, with

    |t−s|/7 ≤ |Xₒ(t)−Xₒ(s)| ≤ |t−s|/a.

For every other fixed v the position has bounded variation
on E by [cuts §5](cuts.md#5-traces-and-the-missing-target-term).
Extend each coordinate by one-sided limits and by linear
interpolation over holes, retaining the prescribed actual values.
At an unassigned point with two traces choose either one. These
extensions have bounded variation, as is seen by approximating
finite partitions by actual samples, removing intermediate points
on interpolated segments. In particular there are only countably
many discontinuities and the functions are differentiable with
finite derivatives almost everywhere. For the root use the
Lipschitz extension by linear interpolation.

At Lebesgue almost every t in K all these derivatives exist, t
is a density point of K, and there are actual points on both
sides arbitrarily close. Discard the countable actual set itself.
Write Vᵥ for the derivatives and Rᵥ = |Vᵥ|. Then Rₒ ≥ 1/7.
All positions and derivatives used here can be read along actual
samples. In particular the edge equations hold and differentiate
to the common projection equations. For a simultaneous secant
through actual samples on opposite sides, divide by the distance
of their scalars. Differentiability at t gives the same Vᵥ since
the two distances to t sum to that denominator.

Discard also all endpoints and cut positions for the countably
many finite comparisons in [cuts §§1–4](cuts.md) and
[ordinary angles §1](ordinary_angles.md#1-one-extra-cut).
Discarding a cut here removes at most two points of K. This
includes further refinements to arbitrarily small fixed patch
diameter. Each fixed order sign is now constant locally on
actual samples, and each sample point admits arbitrarily many
disjoint actual approximations on any finite window. Indeed one
can avoid the finitely many flags conflicting with previously
chosen windows. No point of positive scalar length was lost.

## 2. Change of flag on a closed set

Fix a flag move g and use the pieces of cuts §4. Each piece
is a monotone bijection of actual flags **onto a convex piece**
of a target list. Closures on either side separately partition
the respective K's up to countably many endpoints. Let s be
target scalar, σ its order sign relative to source scalar t.
On corresponding actual pairs put

    τ = t + σs,      J = closure of the actual τ values.

Both t and σs extend as nondecreasing 1-Lipschitz functions
of τ by closure and linear interpolation. Their sum is still
τ. Write K₁,K₂ for the two piece closures. Then t(J) = K₁
and s(J) = K₂ by compactness and density. Consequently for
any nonnegative Borel f,

    ∫_J f(t(τ)) t'(τ) dτ = ∫_{K₁} f(t) dt,                     (1)
    ∫_J f(s(τ)) |s'(τ)| dτ = ∫_{K₂} f(s) ds.

This is the one-dimensional area formula on J. A monotone
function on an interval has at most countably many values
with multiple preimages. The same formulas follow by ordinary
substitution on the full interval and subtraction of all
open holes of J. Filling the holes without subtracting them
would count spurious length.

Set i = go. In joint parameter the source and target root
positions are Lipschitz. Let A and B be the norms of their
derivatives, respectively. Almost everywhere on J,

    A = Rₒ(t) t',        B = R'ₒ(s) |s'|,

where the prime on R'ₒ denotes the target list. On a side of
zero scalar derivative its Lipschitz root has zero derivative
as well. Bad points on the other parts cost zero by (1).

Where A and B are both positive, both scalar representatives
are good almost everywhere. All coordinates and comparisons
match after reindexing. For derivatives this follows by the
chain rule along actual τ samples, giving

    Vᵥ(t) t' = V'_(g⁻¹v)(s) s'.

In particular the source ratio Rᵢ/Rₒ is B/A. This ratio
identity still holds almost everywhere where A > 0 and B = 0:
use the source derivative of Xᵢ and the target's Lipschitz
**root** with zero scalar derivative. The inverse statement
holds as well. This treatment allows a whole positive measure
set on one side to have zero speed on the other.

## 3. The exponent-one law

Suppose some K has positive length. For η > 0 put mass

    exp(−η |Xₒ(t)|) Rₒ(t) dt

on each K. Sum over lists and normalize by the total. It
is positive and finite, by the scalar and speed bounds and
boundedly many lists per unit spatial ball. Sample either
orientation of the comparison with probability one half.
Record positions relative to the root, comparison signs
and velocities relative to root speed, with the signs and
velocities reversed together for the other orientation.
Include absolute speed ratios Gᵥ = Rᵥ/Rₒ. Write T_g for
reindexing and normalizing at i when Gᵢ > 0.

For k = g⁻¹o and zᵥ = min(1,Gᵥ), the expectations

    Eη [zᵢ F(T_g X)]    and    Eη [zₖ F(X)]

differ by at most (exp(η dist(o,i))−1) sup|F|. Terms with
zero multiplier are zero. Indeed before discount both integrals
on each corresponding piece use **min(A,B) dτ** by (1).
Order reversal swaps the two equally weighted orientations.
The reindexed velocities and signs therefore agree as marked
data. The two spatial discounts differ by at most the stated
relative error. Similarly Eη Gᵢ ≤ exp(η dist(o,i)), by
integrating B on the part A > 0. No assumption that the scalar
correspondence preserves Lebesgue null sets was used.

Take η down to zero along a weakly convergent subsequence.
Relative positions lie in compact balls and the last moment
bound gives tightness of each velocity, hence joint tightness
on the countable product. All speeds are finite almost surely.
For bounded continuous F the displayed weighted reindexing
is continuous even as Gᵢ tends to zero, by its vanishing
factor there. Passing to the limit gives equality, then
equality for bounded Borel F by equality of measures.
Unweight on the positive part by truncation exactly as in
[scales §4](scales.md#4-marking-reversibility-and-full-payments).
This yields

    E [Gᵢ F(T_g X) 1{Gᵢ>0}] = E [F(X) 1{Gₖ>0}]                  (2)

for nonnegative F. Thus the exponent here is one, whatever
the separate exponent of the gaps.

## 4. Why this law is impossible

The geometry required by the earlier proofs holds on the
support of this limit. For each fixed window approximate a
state by good sample points from §1. At each such point take
two actual flags on opposite sides as close as necessary for
all the finitely many positive velocities, positions and signs.
Choose disjoint patches and arbitrarily many additional close
copies in the same order charts. This supplies both the
[many-copy hypothesis](one_line.md) and the common ordered
pair required in [ordinary angles §§1–4](ordinary_angles.md).
The extra cuts in §1 put both approximants on the same side
of each relevant wedge transition. The argument applies on
successively larger windows. The common projections, unit
root speed and one-sided face products pass to the limit.

Now there is at most one line. On the line-free event
[ordinary angles §5](ordinary_angles.md#5-the-line-free-alternative)
contradicts (2) at exponent one. On the one-line event use
[tail §1](tail.md#1-sum-over-every-depth-at-once) with (2)
to obtain summability. The [cycle exclusion](cycle.md)
requires an infinite moving tail. Hence [tail §§2–5](tail.md)
forces the infimum of the ordinary score B at depth at least
two to be nonpositive, contradicting the
[full signed grid](star_frontier.md). These steps use only
the positive-power exchange, geometry and field. They need
neither an adjacent pair of actual gaps nor any cut bound
on a stabilizer quotient. Both events are impossible, so
every K is null.

## 5. Consequences for packing and displacements

Use the separate selection on **all genuine gaps**. Its counts
are unbounded by [intervals §5](intervals.md#5-from-counts-to-mass).
If D ≥ 1/4, the same alternatives in §4 with exponent D
give a contradiction. Thus D < 1/4. Since every K is null,
the dyadic covering argument of [scales §1](scales.md#1-counts)
now gives d = D without any prior assumption on d. Explicitly,
for D < b < 1 the number of gaps longer than h in a list
is O(h⁻ᵇ), uniformly. All shorter gaps have total length
O(h^(1−b)). Removing the longer ones leaves O(h⁻ᵇ) closed
pieces of that total length, hence at most O(h⁻ᵇ) points
separated by h. Apply the root scalar comparison to spatial
samples. In the reverse direction approximate separated left
endpoints by actual flags as in scales §1.

Moreover for s,t in K, s < t, we have the absolutely convergent
identity in physical coordinates

    Xₒ(t) − Xₒ(s) = Σ_{(l,r) gap in (s,t)} [Xₒ(r) − Xₒ(l)].

Indeed integrate the derivative of the Lipschitz root extension.
All length belongs to the gaps. For any fixed rank bound,
[rank escape](rank_escape.md) makes the number of summands
from stabilizers of at most that rank uniformly bounded per
list. Cutting at those finitely many gaps leaves intervals
where **all** displacement is accounted for by higher ranks.
The bound may depend on the rank. This is a restriction on
the outstanding case, not a solution of the 3D problem.

## Checks

Run `python3 -BS diffuse.py`. The finite checks exercise
change of parameter on closed pieces with holes, including
reversal, flat projections, and reindexing at unequal speeds.
They also check the displacement identity on finite dusts.
The measure and geometric arguments require independent review.
