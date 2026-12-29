# A lower bound on the largest absolute height of an ordinary counterexample

29 December 2026 · [Rule](star.md#1-exact-rule-and-domain) ·
[Full grid](star_start.md) · [Driver](star_roof.py) ·
[Assignments](star_roof.plan)

**Claim.** If all seven absolute heights are at most 27/32, then
B > .0010079. With the independent [upper cut](star_apex.md#moving-off-a-pole)
this forces

    .84375 < maxᵢ |tᵢ| < .9999

for an ordinary star with B ≤ .0010079. This is a computer-assisted
bound for the ordinary rule. It uses no historical worker discards.

## Restricting a symmetry representative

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
