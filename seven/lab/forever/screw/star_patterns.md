# Fifty height patterns for an ordinary counterexample

29 December 2026 · [Rule](star.md#1-exact-rule-and-domain) ·
[Full grid](star_start.md) · [Enumeration](star_patterns.py)

For an ordinary star with B ≤ .0010079 orient a maximum absolute
height M positively. Call a ray steep here if its height reaches
3/4, including equality. The [new exclusions](#no-isolated-steep-ray)
and [height tests](star_range.md) give **15/16 < M < .999**.
[Every height exceeds −1/4](star_signs.md) and both neighbours
of every steep ray are strictly positive. The table below is a
fixed intermediate list used to prove these statements.

**The number of steep rays determines their cyclic spacing.**
Take gaps in edges around the cycle, up to rotation and reversal.

| Steep rays | Gaps | Number of quarter words | Strictly positive heights, at least |
|---:|---|---:|---:|
| 1 | 7 | 24 | 3 |
| 2 | 2, 5 | 16 | 5 |
| 3 | 2, 2, 3 | 8 | 7 |
| 4 | 1, 2, 2, 2 | 2 | 7 |

The numbers count symmetry representatives at the
[25,579 checkpoint](https://github.com/minormobius/agent01/tree/f529692529919adea32a3a7af905624306e9138b/seven/lab/forever/screw).
[Eight more](#one-steep-ray-forces-a-negative-fold) now pass,
leaving 16 in the first row and 42 overall. The corresponding
number of starting boxes fell from 158 to 142. The [quarter-height
test](star_signs.md#both-signs-at-one-quarter) then excludes the
eight words 752abc4 as well. The other eight single-steep words
and two symmetric doubles pass below. For current counts see the [full grid](star_start.md). The fixed list is
a necessary condition. No feasibility is asserted.

## Closing two more words

Start with the 54 words of the [111/128 proof](star_arch.plan).
The proofs outside this list apply to whole products. In the
[7/8 checkpoint](https://github.com/minormobius/agent01/tree/d330408dd00903ef7dae39fab40747be714910f9/seven/lab/forever/screw)
full proofs also cover indices 15612 and 22890. The first uses
mode 10 in 3,753 visits. The second uses inside method 2 and
three outside method 1 tests.

Two further words are 7533335 and 7534435, indices 12716 and
12844. Use [the cut](star_strip.md#13-shortening-the-outer-quarters)
at H=111/128. For both the inside table leaves a height product
which fails initial geometry in mode 10. Above H the following
single product contains both outside pieces.

    H ≤ t₀ ≤ 1,       1/4 ≤ t₁,t₆ ≤ 1/2,
    −1/4 ≤ t₂,t₅ ≤ 0,    |t₃|, |t₄| ≤ 1/4.

Mode 14 proves it in **67,241 visits**, maximum depth 36, including
the pole. The budget is 250,000 visits, 64 cells, 16 passes and
switch 500. Both branches have outside method 4. Their inside
proofs and this test cover each product in full.

## Reading the remaining words

Choose digit 7 at height 3/4. Digit d represents the closed
interval [(d−4)/4,(d−3)/4]. The choices at all other quarter
cuts are free. The [enumeration](star_grid.py) accepts either
incident quarter at equality. Negation cannot win in the
canonical word since no height is at or below −3/4. The verifier
forms the differences of consecutive positions with digit 7,
including the wraparound gap. It checks the table and counts
the union of the steep positions and their neighbours.

* **One steep ray.** After reversal if necessary the only
  forms are 752abc4, 762abc4 and 753abc4 for a,b,c in {3,4}.
  In this orientation 1/4 < t₁ < 3/4, t₂ < 0,
  |t₃|, |t₄|, |t₅| < 1/4 and .01823 < t₆ < 1/4.
  Indeed choosing the other interval at t₆=1/4 could give
  both neighbours digit at least 5, which never occurs.
  Similarly t₁=1/4 could give both digit 4. The larger
  neighbour then fixes the orientation. Choose digit 4
  at a putative zero t₂ and the outer choice at any other
  disputed quarter endpoint to obtain a missing word.
* **Two steep rays.** Put them at 0 and 2. Their common
  neighbour has 1/4 < t₁ < 3/4. The two positions outside
  the union of the steep rays and their neighbours satisfy
  |t₄|, |t₅| < 1/4. The short gap is unique. Even reversal
  preserves its middle and the pair of distant positions.
  Again choosing the other interval proves strictness.
* **Three or four.** Every position is steep or touches a steep
  ray. With four the only words are 7747474 and 7747574.

Two further restrictions hold for every steep ray. At least one
of its neighbours is **strictly below 1/2**. Otherwise, taking
digit 6 at 1/2, there would be a 7 between two digits at least
6. The enumeration excludes this. If there are at least two
steep rays, each steep ray has another exactly two steps away,
by the gap table.

## Twenty products near a pole

Mark a positive ray at height x ≥ P=(1+√45)/8. The determinant
bound for each neighbouring height y yields

    1/4 ≤ (x−√(3−3x²))/2 ≤ y ≤ (x+√(3−3x²))/2 ≤ (√45−1)/8 < 3/4.

At x=P one has √(3−3P²)=P−1/2. This also proves x < P
in the one-steep-ray case. Choose digit 5 or 6 for each neighbour,
taking digit 5 at 1/4. The algorithm considers all marked positions
with the required digits. There are 31 pairs of word and position.
Rotate the mark to zero. Enlarge the neighbours to their determinant
ranges and read positions 2 through 5 up to reversal. This leaves
20 possible four-digit words. In every one the last digit is
7. No payment bound on this new range
is assumed in this reduction. The [next tests](star_range.md) use
these 20 words on a shorter interval at the pole.

## One steep ray forces a negative fold

The **eight words 762abc4** now pass on their full products.
Inside H=111/128 use the existing eight inside method 2 proofs.
For H ≤ t₀ ≤ 7/8 use the second shared product of the
[7/8 proof](star_roof.md#closing-the-band-up-to-78), with
t₁ ∈ [1/4,3/4]. Above 7/8 use

    7/8 ≤ t₀ ≤ 1,     1/2 ≤ t₁ ≤ 3/4,    −1/2 ≤ t₂ ≤ −1/4,
    |t₃|, |t₄|, |t₅| ≤ 1/4,    0 ≤ t₆ ≤ 1/4.

The last test passes in **76,561 visits**, maximum depth 42.
Outside method 5 combines the two shared tests in mode 14
with 250,000 visits each, 64 cells, 16 passes and switch 500.
The first test had already passed in 16,938 visits with the
smaller limit of 95,000.

Consequently a sole steep ray has two neighbours strictly below
1/2. Indeed t₁=1/2 could take digit 6 and t₆<1/4 is already
known. All six other absolute heights are strictly below 1/2.
At the steep ray write x=t₀ and

    T(x,y) = arcsin((y−x/2) / √(3(1−x²)/4)).

On the legal interval T increases with y. At y=1/2 and 1/4 it
decreases with x, by [the sign of xy−1/2](star_charge.md#1-a-differential-identity).
These comparisons stay legal since x < (1+√45)/8 and x>7/8.
At x=7/8 the denominator is √45/16. Thus

    θ₀ = T(x,t₁) + T(x,t₆) < arcsin(1/√45) − arcsin(3/√45) < 0.

## No isolated steep ray

**For every ray attaining the maximum M there is a ray strictly
above 3/4 two steps away.** The [last eight words 753abc4](star_strip.md#15-a-single-steep-ray)
pass in full. With the sixteen earlier proofs this exhausts
the one-steep row. To get strictness choose digit **6** for
every height equal to 3/4. The maximum is already above 7/8,
so at least one digit 7 remains. The enumeration is valid for
this choice too. There must be at least two digits 7, and by
the gap table every such digit has another at cyclic distance
two. Both heights are strictly above 3/4. In particular at
least five heights are positive and the [obtuse fold](star_range.md#an-obtuse-fold-at-every-maximum)
is now mandatory.

## A second restriction on doubles

Take exactly two steep rays, at 0 and 2. If t₁ ≤ 1/2 then
**max(t₃,t₆) > 1/4**. Otherwise choose the lower incident
quarter at 1/2 for t₁ and at 1/4 for t₃ and t₆. Both outside
heights are positive. By the double row this requires the word
7574ab4 with a,b in {3,4}. Only 7574334 and 7574444 occur,
and [the band proofs](star_strip.md#16-multiple-steep-rays-by-height-bands)
cover both in full. The check in `multiple` rotates every
remaining double word to the stated order. Reversal exchanges
the two outside neighbours and preserves the condition.

## No adjacent steep rays

[The reflection tests](star_strip.md#16-multiple-steep-rays-by-height-bands)
now exclude **both** 7747474 and 7747574 on their whole products.
The other remaining words have two or three steep positions, with
no gap of one. Choose digit 7 at every equality to 3/4 to exclude
even weak adjacency. Together with the earlier test using digit 6
at equality, this proves

    2 ≤ #{i : tᵢ > 3/4} ≤ #{i : tᵢ ≥ 3/4} ≤ 3.

For a maximum and a steep partner two positions away, their tips
are [closer than one edge length](star_short.md). This is a further
constraint on the ordinary star.

## Reproduction

The first command checks the lists, proof assignments and
combinatorics. The second replays the four extra proofs that
reduce 54 to 50, then the 24 singles, two doubles, one triple
(index 22196) and the two quadruples. The last command includes
the full proofs on the complement of the 54.

    python3 -BS star_patterns.py
    python3 -BS star_patterns.py --replay
    python3 -BS star_lift.py --all

[The next height tests](star_range.md) give a forced obtuse
fold at every maximum and further restrictions
at both ends of the remaining range of maximum heights.
