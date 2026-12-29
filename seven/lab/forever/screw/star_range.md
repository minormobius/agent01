# An obtuse fold and two height tests

29 December 2026 · [Ordinary rule](star.md#1-exact-rule-and-domain) ·
[Height patterns](star_patterns.md) · [Replay](star_range.py)

Consider a possible ordinary star with B ≤ .0010079. Orient a
maximum absolute height positively, write M for it and call a
height steep if it reaches 3/4. We use the [bound](star_roof.md)
7/8 < M < .9999. The following results use the signed tests on
the original grid, independently of the floating-point discards.

## A forced obtuse fold

If there are at least two steep rays, **each ray attaining M has
a steep ray two steps away** by the [spacing table](star_patterns.md).
Write x=M and z≥3/4 for their heights, u and v for their unit
directions, and b for the intervening ray. Then the signed fold θ
at b satisfies

    θ > π/2,        cos θ < (√105−13)/24 < −4/35.

Indeed u·b=v·b=1/2. The two unit directions transverse to b
are (u−b/2)/h and (v−b/2)/h with h=√3/2. Their angle is π−θ,
since the inclinations towards u and v are both positive.
Equivalently, resolve each in the plane perpendicular to b
along the projected central velocity and its perpendicular.
The first components are the sines of the inclinations and
the second have opposite signs, with magnitudes their cosines.
This works at zero face area too. Thus u·v=(1−3 cos θ)/4.
Projecting instead along the central velocity gives

    u·v ≥ xz − √((1−x²)(1−z²)) > (21−√105)/32.

The last strict inequality follows by monotonicity in both
positive heights. This proves the bound including the shut fold
θ=π. In the notation of the [velocity chain](star_chain.md#2-one-velocity-coordinate-per-face),
**both projections at b are at least 4p/35**, where p is its
transverse speed. Indeed their angles to the velocity are each
at most π−θ. If the other steep height also exceeds 7/8, then
u·v > 17/32 and cos θ < −3/8.

## Just above 7/8

Use the fixed 26 multiple-steep words in the spacing table.
For L=29 or 30 consider

    (L−1)/32 ≤ M ≤ L/32.

Clip all seven coordinates at the upper endpoint. Take the
first position with height reaching the lower endpoint, retaining
equality in the earlier positions too. Each digit 7 yields one
product, so there are 64 per band. A word is counted in a band
only when all its products pass. For a cumulative lower bound
use the intersection with every earlier band, starting with
the [proof through 7/8](star_roof.md#closing-the-band-up-to-78).

For M ≤ 29/32, **three or four steep rays are impossible**. With two,
put the steep positions at 0 and 2. The only remaining words
are drawn from 7674334, 7674434 and 7674444. In particular

    1/2 < t₁ < 3/4,        0 < t₃,t₆ < 1/4,
    |t₄|,|t₅| < 1/4.

The strict lower bound on the shared neighbour follows by
choosing digit 5 at 1/2. Either outside neighbour could take
digit 5 at 1/4, which is also excluded. Reversal preserves
the shared neighbour and exchanges the outside pair. The
strict bounds on the other two positions follow from the
spacing proof.

**Both steep heights must then exceed 7/8.** Otherwise the
taller one is in [7/8,29/32] and the shorter in [3/4,7/8].
For each of the three words check the product with the taller
at position 2. For equal digits at 4 and 5, reflecting about
position 1 covers the other order. For 7674434 check the other
order explicitly, keeping the remote signs fixed. These four
tests in `pairs` take 4,209, 4,677, 5,033 and 5,332 visits
respectively. They are additional to the plan below. Methods 4
and 5 at level 29 use 15,000 visits on the three and 85,000
on the reversed order. Both use 64 cells, 16 passes and mode 14
with switch 500. The shared fold thus has cosine below −3/8.

### Two steep rays up to 15/16

For **M ≤ 15/16**, two steep rays at 0 and 2 still require
0 < t₃,t₆ < 1/4. Indeed both outside neighbours have digit 4
in all the remaining double patterns. Each could take digit 5
at 1/4. Moreover if the common neighbour has height at most
1/2 then **all seven heights are strictly positive**. Choose
digit 5 there and digit 3 at any zero. Every double pattern
still on the list with digit 5 at the common neighbour has
minimum digit at least 4.

## At the high end

Suppose M ≥ .999. Mark **any** ray of height at least .999
and rotate it to zero. The two neighbours
lie in [.46,.54] since, with δ=.001, their distances from 1/2
are at most (δ+√(6δ))/2 < .04. Keep the [twenty possible
words](star_patterns.md#twenty-products-near-a-pole) for positions
2 through 5, up to reversal. Enclose the marked height in
[.999,.9999] and cap all other coordinates at .9999 using the
[independent pole proof](star_apex.md).

**The mark has another steep ray two steps away with a
shared neighbour strictly below 1/2.** Indeed, take digit 6
at either incident half-height. In each unassigned word the
verifier considers both orders of the free digits and all marked
positions. In the order with free digits lexicographically least
the last free digit is 7 and the incident pair at positions 1
and 6 is either (5,5) or (6,5). This proves the assertion,
including ties between a word and its reflection.

For this pair the scalar product bound strengthens to

    u·v ≥ (2997−√(7·1999))/4000 > 23/32.

Thus cos θ < −5/8 and the two projections at the shared
neighbour are each at least **5p/8**.

With two steep rays, only **4357** remains to be considered.
The second steep ray fixes the orientation, here at position 5.
In particular

    0 < t₂ < 1/4,      −1/4 < t₃ < 0,      1/4 < t₄ < 1/2.

For instance choosing digit 3 at t₂=0 or digit 6 at t₄=1/2
gives a word absent from the remaining list, and similarly
at the other endpoints. Thus the two-steep case here needs
**exactly one negative height**, three positions from the
marked ray and two from the other steep ray. A nonnegative star
reaching .999 would need three steep rays.

### At most one ray reaches .999

The pole proof caps every coordinate independently. Thus a
ray can be marked without assuming it is the tallest one.
**The second largest absolute height is strictly below .999.**
Indeed negative heights have magnitude below 1/2 in this
orientation. On reaching .999 the only remaining free words
are drawn from 4357, 7557 and 7567. With three steep
rays both positions 2 and 5 are steep. The mark is therefore
at the unique meeting point of the two short gaps. With two
steep rays, marking the other would require the negative height
at 2 instead of 3. Equivalently, choose the quarter word just
once, before marking. The verifier counts at most one unproved
mark per word.

### A small upper bound for the fold at the maximum

With three steep rays and M ≥ .999, both neighbours of the
marked maximum are **strictly below 1/2**. All remaining
three-steep marks have both incident digits 5. As before choose
6 at equality. The free words 7557 and 7567 also force **all
seven heights above 1/4** by choosing digit 4 at equality.

At either incident edge

    sin T(M,y) = (2y−M)/√(3(1−M²))
               < √((1−M)/(3(1+M))) ≤ 1/√5997.

Since sin(.013) ≥ .013 − .013³/6 > 1/√5997, this gives
**θ₀ < .026 radians**. This is a one-sided bound. It permits
negative folds of large magnitude.

## Signed tests

<!-- figures -->
Using the plan alone, the proof covers **23 of 26** words
through 29/32 and **17 of 26** through 15/16. At .999
it covers **17 of 20** marked products. The fixed list may
include words since excluded in full. These partial bounds
must not be added to the count of full starting products.

| Level | Code | Tests | Visits | Maximum depth |
|---:|---:|---:|---:|---:|
| 29 | 1 | 41 | 3,273 | 22 |
| 29 | 2 | 17 | 60,436 | 24 |
| 30 | 1 | 37 | 5,138 | 22 |
| 30 | 2 | 2 | 7,564 | 29 |
| 999 | 1 | 3 | 2,892 | 25 |
| 999 | 2 | 14 | 198,001 | 55 |

The plan takes 114 tests and 277,304 visits. Including the 4
additional tests gives 118 tests and 296,555 visits.
<!-- end figures -->

The [plan](star_range.plan) gives the level, the index in
the starting grid and one code per digit 7 in increasing
position order. At level 999 it gives the four-digit word
instead of a grid index and just one code. Codes 1, 2 and 3
use the following visit limits.

| Level | Code 1 | Code 2 | Code 3 |
|---:|---:|---:|---:|
| 29 | 1,000 | 15,000 | 80,000 |
| 30 | 1,500 | 20,000 | 90,000 |
| 999 | 2,400 | 40,000 | 180,000 |

Use mode 14 and switch 500. Code 1 uses 48 cells and 14
passes, the others 64 cells and 16 passes. The first command
checks the assignments only. The second runs the signed tests.
The last two commands check the underlying spacing and cube
results as in the [enumeration](star_patterns.md#reproduction).

    python3 -BS star_range.py --inventory
    python3 -BS star_range.py
    python3 -BS star_patterns.py --replay
    python3 -BS star_lift.py --all
