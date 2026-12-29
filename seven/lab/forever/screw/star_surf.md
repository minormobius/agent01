# Three steep rays near maximum height .99

29 December 2026 · [Prior pole cut](star_range.md#at-the-high-end) ·
[Replay](star_surf.py) · [Assumptions](star.md#1-exact-rule-and-domain)

**Claim.** In a possible ordinary counterexample, if M ≥ .99
and exactly three heights reach 3/4, then **at least six heights
strictly exceed 1/4**. Here the maximum is oriented positively.

Use the same [fixed fifty words](star_patterns.md) and take
digit 7 at 3/4 and digit 4 at 1/4. For any height at least
.99 mark that position and rotate to zero, choosing the order
in which digits 2 through 5 form the lexicographically smaller
free word. Both orders must be kept in case of a tie. For
δ=.01 the two incident heights differ from 1/2 by at most

    (δ + √(6δ))/2 < .128.

Indeed the face determinant puts each within √(3(1−x²))/2
of x/2 where x is the marked height. Thus both digits are 5
or 6. This cuts down to 31 possible marks and 20 free words,
as at .999.

For each free word take the coordinatewise hull of **every**
matching rotated and reflected product. Intersect every height
with the prior upper bound .999, the mark with [.99,.999],
and the incident heights with [.372,.628]. Closed endpoints
are retained. The remaining list below keeps only those marks
whose entire enlarged product has yet to be certified. Every
remaining triple has at least six digits ≥5. Our choice of
digit at 1/4 gives the strict inequality.

<!-- progress -->
The [plan](star_surf.plan) covers **10 of 20** marked products,
or **11 of 31** word and position pairs. Before removing any
further whole words, the remaining triples have indices

    15614, 15615, 20794

The remaining free words for all multiplicities are

    3357, 3457, 4357, 4447, 4457, 4757, 5757, 6757, 7557, 7567

| Code | Tests | Visits | Maximum depth |
|---|---:|---:|---:|
| 1 | 1 | 4,263 | 27 |
| 2 | 9 | 108,514 | 40 |

The total is **112,777 visits**.
<!-- end progress -->

Each plan line gives a free word and a code. All use signed
mode 14 and switch 500. Code 1 uses 4,500 visits, 48 cells
and 14 passes. Codes 2 and 3 use 55,000 and 185,000 visits
respectively with 64 cells and 16 passes. This proof uses
[the previous upper cut](star_range.md#signed-tests), so
these restricted products do not count as whole products
in the [direct grid](star_start.md).

    python3 -BS star_surf.py --inventory
    python3 -BS star_surf.py
