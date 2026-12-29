# An obtuse fold and two height tests

29 December 2026 · [Ordinary rule](star.md#1-exact-rule-and-domain) ·
[Height patterns](star_patterns.md) · [Replay](star_range.py)

Consider a possible ordinary star with B ≤ .0010079. Orient a
maximum absolute height positively, write M for it and call a
height steep if it reaches 3/4. We use the [bound](star_roof.md)
7/8 < M and the [independent pole proof](star_apex.md#moving-off-a-pole)
M < .9999. The following stronger bounds use the signed tests on
the original grid, independently of the floating-point discards.

* **15/16 < M < .999**. The [last three words](#closing-the-band-through-1516)
  in the lower test pass in one common product.
* Each maximum has a second steep ray two positions away.
  The intervening fold has cosine below −.29 already by projection.
  The [short chord estimate](star_short.md) gives a stronger bound.

## An obtuse fold at every maximum

**Each ray attaining M has a ray strictly above 3/4 two steps away.**
Write x=M and z>3/4 for their heights, u and v for their unit
directions, and b for the intervening ray. Then the signed fold θ
at b satisfies

    θ > π/2,        cos θ < (√1281−55)/96 < −1/5.

Indeed u·b=v·b=1/2. The two unit directions transverse to b
are (u−b/2)/h and (v−b/2)/h with h=√3/2. Their angle is π−θ,
since the inclinations towards u and v are both positive.
Equivalently, resolve each in the plane perpendicular to b
along the projected central velocity and its perpendicular.
The first components are the sines of the inclinations and
the second have opposite signs, with magnitudes their cosines.
This works at zero face area too. Thus u·v=(1−3 cos θ)/4.
Projecting instead along the central velocity gives

    u·v ≥ xz − √((1−x²)(1−z²)) > (87−√1281)/128.

For the strict inequality use x > 29/32 and z ≥ 3/4. The lower
bound increases in both positive heights. This proves the bound including the shut fold
θ=π. In the notation of the [velocity chain](star_chain.md#2-one-velocity-coordinate-per-face),
**both projections at b are at least p/5**, where p is its
transverse speed. Indeed their angles to the velocity are each
at most π−θ. If the other steep height also exceeds 7/8, then
u·v > 17/32 and cos θ < −3/8.

The [short chord proof](star_short.md) improves this conclusion
to cos θ < −1/3 for a steep partner two steps from a maximum.
The [four-product proof](star_short.md#squared-chord-below-78)
further gives cos θ < −5/12. The [strongest test](star_short.md#fold-beyond-120-degrees)
gives cos θ < −1/2.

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

## Closing every multiple-steep case through 29/32

**If at least two rays reach 3/4, M > 29/32.** The previous
steps leave just one common product. Take both steep coordinates
in [7/8,29/32]. Keep the three other bounds in the display
above, including their endpoints. Enlarge the two remote
coordinates to the full square [−1/4,1/4]², so all three
sign patterns and their reflections are covered.

The fifth additional test passes in **72,590 visits**, depth
37. It uses the same settings as method 5. Together with
the plan this covers all 26 multiple-steep words. There is no
assumption on the one-steep case in this argument.

## Three steep rays force M above 15/16

All eight words with three steep rays pass on [29/32,15/16]
as well. Thus **M > 15/16** in that case. Using this instead of
29/32 in the projection argument gives

    u·v > (45−√217)/64,     cos θ < (√217−29)/48 < −.29.

Both quadruples pass as well, using [reflection](star_strip.md#16-multiple-steep-rays-by-height-bands).
At this stage, for M ≤ 15/16 the only possibilities among
multiple-steep words are a subset of the same three double
words as in the first band. In particular a
double at 0 and 2 again needs **1/2 < t₁ < 3/4** and both
outside neighbours strictly below 1/4. To see strictness
choose digit 5 at either boundary 1/2 or 1/4. These digit
choices do not change which heights reach 3/4.

## Closing the band through 15/16

**Every ordinary counterexample has M > 15/16.** After the
previous tests, the only words to check are 7674334, 7674434
and 7674444. They have two steep rays at 0 and 2. With
A=29/32 and C=15/16 take the single closed product

    A ≤ t₀ ≤ C,     1/2 ≤ t₁ ≤ 3/4,   3/4 ≤ t₂ ≤ C,
    0 ≤ t₃,t₆ ≤ 1/4,                  |t₄|, |t₅| ≤ 1/4.

If the other steep ray reaches A, reflection j ↦ 2−j mod 7
interchanges t₀,t₂ and preserves the other restrictions. In
particular the two remote intervals are identical even for the
mixed sign word. The verifier checks every inclusion before
deduplicating the common product. Mode 14 proves it in **134,431
visits** at maximum depth 39. This is level 30 code 5, with
budget 420,000 visits, 64 cells, 16 passes and switch 500.

This finishes the last three words of all 26 multiple-steep
words through C. Use the [single-steep exclusions](star_patterns.md#no-isolated-steep-ray)
to finish the assertion. The projection argument in the
preceding section therefore applies at every maximum. The
lower-band arguments in the [chord proof](star_short.md) are
now optional independent checks.

## A quadratic height bound

Together these exclusions imply **Σ tᵢ² > 401/256**. With
three or more steep rays the sum is at least 27/16. In the
double case t₁ > 1/4 by the [spacing table](star_patterns.md).
If t₁ exceeds 1/2 then the two steep heights and t₁ alone give
more than (29/32)² + (3/4)² + (1/2)² = 1673/1024.
Otherwise M > 15/16 by the preceding band and
[one outside neighbour](star_patterns.md#a-second-restriction-on-doubles)
exceeds 1/4. Thus the four terms give more than

    (15/16)² + (3/4)² + 2(1/4)² = 401/256.

## At the high end

Suppose M ≥ .999. Mark **any** ray of height at least .999
and rotate it to zero. The two neighbours
lie in [.46,.54] since, with δ=.001, their distances from 1/2
are at most (δ+√(6δ))/2 < .04. Keep the [twenty possible
words](star_patterns.md#twenty-products-near-a-pole) for positions
2 through 5, up to reversal. Enclose the marked height in
[.999,.9999] and cap all other coordinates at .9999 using the
[independent pole proof](star_apex.md).

**All 20 products pass**, covering all 31 marked positions
in the fixed list. Hence M < .999. The first 19 successes use
only the two enlarged incident intervals. For the last one,
with free digits **4357**, keep the two incident quarters in
the enumeration. In the chosen order the only possibilities
are

    marked word    grid index    marked position before rotation
    7543575          15563                    2
    7643575          19052                    0

Thus t₆ is in [.46,.5] for both, and t₁ remains in [.46,.54].
The upper endpoint .5 is retained. The verifier checks both
orders directly against the enumerated words. This smaller
enclosure needs 36,866 visits at depth 54. With the other tests
the band [.999,.9999] takes **276,915 visits**.

The upper endpoint uses the 50-word classification alone before
these 20 tests. The lower endpoint uses the [7/8 result](star_roof.md#closing-the-band-up-to-78)
and the same classification. Neither argument invokes the
other new bound or any of the unfinished direct grid proofs.

A [further check](star_surf.md) on [.99,.999] restricts
the heights of the triples.

## Signed tests

<!-- figures -->
Using the plan alone, the proof covers **23 of 26** words
through 29/32 and **23 of 26** through 15/16. At .999
it covers **20 of 20** marked products. The fixed list may
include words since excluded in full. These partial bounds
must not be added to the count of full starting products.

| Level | Code | Tests | Visits | Maximum depth |
|---:|---:|---:|---:|---:|
| 29 | 1 | 41 | 3,273 | 22 |
| 29 | 2 | 17 | 60,436 | 24 |
| 30 | 1 | 40 | 7,529 | 22 |
| 30 | 2 | 10 | 58,585 | 29 |
| 30 | 4 | 4 | 52,106 | 26 |
| 30 | 5 | 1 | 134,431 | 39 |
| 999 | 1 | 3 | 2,892 | 25 |
| 999 | 2 | 16 | 237,157 | 55 |
| 999 | 4 | 1 | 36,866 | 54 |

The plan takes 133 tests and 593,275 visits. Including the 5
additional tests gives 138 tests and 685,116 visits.
<!-- end figures -->

The five additional tests are essential in the first band.
Including them gives **26 of 26 through 15/16**.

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

At level 30, code 4 uses 180,000 visits. Code 5 is the common
product above. Code 0 reuses an
earlier successful product of the same word after testing all
seven coordinate inclusions, allowing rotations and reversals.

At level 999 only, code 4 uses 95,000 visits after intersecting
the incident intervals with the common quarter constraints
checked by `sides`. Both possible orders are included, even for
a palindromic free word. The cut uses only the prior enumeration
of the 50 words, independently of the tests at level 999.

Use mode 14 and switch 500. Code 1 uses 48 cells and 14
passes, the others 64 cells and 16 passes. The first command
checks the assignments only. The second runs the signed tests.
The last three commands replay the [enumeration](star_patterns.md#reproduction),
the central cube and the outer pole bound.

    python3 -BS star_range.py --inventory
    python3 -BS star_range.py
    python3 -BS star_patterns.py --replay
    python3 -BS star_lift.py --all
    python3 -BS star_apex.py --collar
