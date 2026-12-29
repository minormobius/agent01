# A lower bound on the largest absolute height of an ordinary counterexample

29 December 2026 · [Rule](star.md#1-exact-rule-and-domain) ·
[Full grid](star_start.md) · [Driver](star_roof.py) ·
[Assignments](star_roof.plan)

**Claim.** If all seven absolute heights are at most 7/8, then
B > .0010079. With the independent [upper cut](star_apex.md#moving-off-a-pole)
this forces

    .875 < maxᵢ |tᵢ| < .9999

for an ordinary star with B ≤ .0010079. This is a computer-assisted
bound for the ordinary rule. It uses no historical worker discards.

[The final band](#closing-the-band-up-to-78) starts at 111/128.
[The extension to 111/128](#the-extension-to-111128) uses eight
individual inside proofs from the smaller cube below. The rest
of the smaller-cube calculation remains independently replayable.

## Restricting a symmetry representative at 27/32

The [initial enumeration](star.md#5-how-far-back-does-the-check-go)
and [quotient](star_start.md#quotient-of-the-initial-grid) leave
25,629 closed quarter products. Every symmetry used there preserves
maxᵢ |tᵢ|. Intersecting with its sublevel set commutes with choosing
a representative. In particular every coordinate in [3/4,1] can
be shortened to [3/4,27/32], and every coordinate in [−1,−3/4]
can be shortened by reflection. **Apply this at all positions**,
including products with several large heights.

Take the 531 representatives outside the three-quarter grid that
lacked a full proof at [the round-two checkpoint](https://github.com/minormobius/agent01/tree/7e999f294cb906641b3c9b478fafe50ecc1f3984/seven/lab/forever/screw).
For the other 25,098, use the existing proofs on the full products,
including the [last 15](star_middle.md) inside the three-quarter
grid. The verifier recovers the products from their indices and
requires both lists together to exhaust all 25,629 exactly once.
A proof here does not by itself settle the full product.

## The 531 restricted products

Use the [weighted table](star_strip.md#7-a-third-table-using-both-ends-of-each-face).
Keep the 16 projection intervals, six multipliers and at most
twelve passes. The only change is to subdivide [3/4,27/32] into
eight equal closed intervals of width 3/256 and reflect them for
negative heights. All other height cuts are unchanged. The price,
geometry and weighted face entries are computed from the new
endpoints. The [code](star_strip.cpp) uses SEVEN_SECTOR,
SEVEN_CHARGE and SEVEN_ROOF together. The verifier compares
every endpoint with an independent integer calculation.

A witness with ΣF ≤ 4.764940 supplies a surviving closed walk
in the table. At each position take the hull of all height slices
present in any surviving state at that position. This can enlarge
the set. Check the product of those seven hulls with the
[sharp speed bounds](star_cone.md) of mode 10, switch 500.
All thresholds are strict on the proof side. Adding √5−7 to
4.764940 suffices since 2.2360679² < 5.

| Proof | Products | Visit budget | Cells | Passes per node | Total visits | Max depth |
|---|---:|---:|---:|---:|---:|---:|
| Table alone | 296 | | | | | |
| Table and chain, code 1 | 212 | 500 | 40 | 14 | 21,177 | 21 |
| Table and chain, code 2 | 23 | 9,000 | 56 | 15 | 17,975 | 17 |

## A control inside the new slices

Take one height ±√(2/3) and the other six zero. The two
longitudes incident to the nonzero height are π/6 and the
remaining five are π/3. These sum to 2π. Placing unit rays with
these advances around U gives all seven adjacent dot products
1/2 and positive normal components along U. Translate the entire
star at velocity U. At each zero height F=1. At the other ray
F=1+DR with |D|≤π. In the [rule](star.md#1-exact-rule-and-domain)
the sum of the positive terms of R is at most
1.0686+(1.4783+1.1094+.4933)/π < 2.1. The magnitudes of its
negative terms sum to at most .1436+.1648+.052. Hence ΣF < 14.

Try all seven positions, both signs and both incident quarters
at each of the six zeros. All 896 tests at threshold 14 retain
the actual heights in their surviving slices, checked by squaring
the integer endpoints before taking any hull.

## Replay

Run from this directory with assertions enabled. The first command
checks the grid and assignments. The second repeats the 896 controls
and all 531 restricted proofs. The third also reruns the 25,098
full proofs, which can take substantially longer.

    python3 -BS star_roof.py --inventory
    python3 -BS star_roof.py
    python3 -BS star_roof.py --all

## The second largest absolute height

**At least two distinct rays have |tᵢ| > 1/4 in any counterexample.**
By the cube result the largest absolute height exceeds 27/32.
Rotate that ray to position 0 and choose the global sign so it
is positive. If every other absolute height is at most 1/4, the
following single closed product contains the star.

    27/32 ≤ t₀ ≤ 1,   −1/4 ≤ tᵢ ≤ 1/4  for 1 ≤ i ≤ 6.

The signed chain in mode 10 proves ΣF > 4.764940 throughout this
product in 14,825 visits, maximum depth 19. It uses 56 cells,
15 passes, switch 500 and a budget of 50,000. The product includes
zero heights, both signs, and the exact pole. This additional test
can be repeated independently of the lower cube calculation.

    python3 -BS star_roof.py --second

## The extension to 111/128

Fix H=111/128. At the 25,575 checkpoint, 54 representatives from
the full grid still needed a proof after restricting all seven
absolute heights to H. The [assignment](star_arch.plan) fixes this
list for reproduction. The [driver](star_arch.py) checks the
disjoint union with the full proofs on the other 25,575.

For 46 products replace the old cap by H. Each positive outer
slice has width 15/1024. Check the endpoints and the same 896
controls, then use the table and chain described above.

| Inside proof at H | Products | Chain visits | Maximum depth |
|---|---:|---:|---:|
| Table alone | 11 | | |
| Table, then mode 10 with 500 visits | 14 | 1,780 | 22 |
| Table, then mode 10 with 9,000 visits | 21 | 23,109 | 33 |

The last eight are precisely the words 753abc4 with a,b,c in
{3,4}, in the [digit convention](star_signs.md). Only t₀ can
exceed 27/32 in magnitude. Use the eight code 1 tests on the
restricted list at 27/32, without invoking any complementary
full-grid proof. This makes the dependency acyclic. The rest
of the eight products lies in a single closed band.

    27/32 ≤ t₀ ≤ H,   1/4 ≤ t₁ ≤ 1/2,   −1/4 ≤ t₂ ≤ 0,
    |t₃|, |t₄|, |t₅| ≤ 1/4,   0 ≤ t₆ ≤ 1/4.

The [second speed scale](star_cone.md#5-a-second-scale-for-the-same-cone)
proves the band in **6,675 visits**, maximum depth 41. These are
mode 14, budget 125,000, 64 cells, 16 passes and switch 500.
This completes the proof up to H. The following commands check
assignments only, the shared band, all 54 restricted products
and the entire claim, respectively.

    python3 -BS star_arch.py --inventory
    python3 -BS star_arch.py --band
    python3 -BS star_arch.py
    python3 -BS star_arch.py --all

### Consequences of crossing √3/2

Since 4H²>3, an ordinary counterexample has a height beyond √3/2
in magnitude. For any ray x=|tᵢ|≥H and either neighbour
y=sign(tᵢ) tⱼ, j=i±1, the nonnegative face determinant requires

    (x − √(3−3x²))/2 ≤ y ≤ (x + √(3−3x²))/2.

The lower endpoint is increasing and the upper is decreasing on
[H,1]. At H this gives

    .00232 < (111−√12189)/256 ≤ y ≤ (111+√12189)/256 < .865.

The decimal inequalities follow by squaring. In particular no
two rays reaching H in absolute height can be consecutive, even
at equality. A seven-cycle therefore has between one and three such rays.

### The negative quarter fixes the position of the large ray

Orient the maximum absolute height positively. For the following
classification use the 54 words **before** cutting the heights
at H. Any possible counterexample is in that list by the proofs
on the complement. Choose the far quarter at 3/4 and the negative
outer choice at −1/4. The weak order tests in the enumeration
admit either incident quarter at a cut. The sign choice survives
canonicalization because every height is above −1/2.

If only one height reaches 3/4, exactly 26 words on the list
allow that pattern. They are 752abc4, 762abc4, 753abc4 with
a,b,c in {3,4}, and 7533335, 7534435. Choose digit 4 at a zero. Thus the star must have a
strictly negative height. If every height is nonnegative at
least two reach 3/4. The verifier checks this enumeration in
`classify`.

If any height is ≤−1/4, the **only** possible words are the
first 16. There is a unique ray reaching 3/4 and a unique ray
at or below −1/4, two steps away. Label these 0 and 2 in that
order. Including the [last band](#closing-the-band-up-to-78) gives

    7/8 < t₀ < (1+√45)/8,    1/4 < t₁ ≤ (√45−1)/8,
    −1/2 < t₂ ≤ −1/4,            .01823 < t₆ < 1/4,
    |t₃|, |t₄|, |t₅| < 1/4.

For strictness, any additional height at a quarter cut may
take its other incident interval while keeping digit 2 at the
negative ray. The unique 7 and 2 fix the orientation. Taking
digit 4 for t₁=1/4, digit 5 for t₆=1/4, or a digit outside
{3,4} for one of t₃,t₄,t₅ is impossible in the list. The upper
bounds on t₀ and t₁ now follow by maximizing
(y+√(3−3y²))/2 on the allowed ranges of t₆ and t₂ respectively.
This function is strictly increasing below 1/2.

## Closing the band up to 7/8

**Every ordinary star with max |tᵢ| ≤ 7/8 has B > .0010079.**
Keep the same 54 assignments as at H=111/128. All other
representatives already have full-product proofs. On these 54
it suffices to check stars with H ≤ max |tᵢ| ≤ 7/8.

For 30 words, choose the first index j with |tⱼ|≥H and multiply
out the seven intervals exactly as in the [first cut](star_signs.md#a-cut-in-the-outer-quarter).
Every word here has only positive far quarters. Cut **all**
remaining upper endpoints down to 7/8. This gives 72 products.
The driver uses the label 7i+j for a branch of representative i.
Both inside and outside intervals retain the cut point.

The remaining 24 words have only one far quarter, at position
zero. In each of the following two groups take a single product
containing all the relevant parts. In both, t₀ is in [H,7/8],
|t₃|, |t₄|, |t₅| ≤ 1/4, and 0 ≤ t₆ ≤ 1/4.

| Words with a,b,c in {3,4} | t₁ | t₂ |
|---|---|---|
| 753abc4 | [1/4,1/2] | [−1/4,0] |
| 752abc4 and 762abc4 | [1/4,3/4] | [−1/2,−1/4] |

The [driver](star_lift.py) checks each coordinate inclusion.
All tests use mode 14 and switch 500.

| Test | Products checked | Budget | Cells | Passes | Visits | Maximum depth |
|---|---:|---:|---:|---:|---:|---:|
| First cut, small | 65 | 1,000 | 48 | 14 | 7,999 | 22 |
| First cut, larger | 7 | 15,000 | 64 | 16 | 9,047 | 29 |
| Shared by eight | 1 | 95,000 | 64 | 16 | 61,028 | 56 |
| Shared by sixteen | 1 | 95,000 | 64 | 16 | 16,938 | 41 |

These 74 tests cost **95,012 visits**. This band is independent
of the historical discards and does not assume the special
[continuous region](star.md). To check the assignments, rerun
the band, or run the band and all underlying tests, use

    python3 -BS star_lift.py --inventory
    python3 -BS star_lift.py
    python3 -BS star_lift.py --all

The neighbour bound at 7/8 improves to

    .01823 < (7−√45)/16 ≤ y ≤ (7+√45)/16 < .85677.

This follows from the same determinant calculation. In particular
both neighbours at a maximum have positive height after the sign
choice.
