# The two signs cannot both reach three quarters

29 December 2026 · [Ordinary payment](star.md#1-exact-rule-and-domain) ·
[Grid](star_start.md) · [Verifier](star_signs.py) ·
[Height cuts](star_roof.py)

**Claim.** An ordinary seven-star with max tᵢ ≥ 3/4 and min tᵢ ≤ −3/4
satisfies B > .0010079. The two large heights may have any cyclic
separation. This computer-assisted result is independent of the
historical floating-point exclusions.

Consequently, in any counterexample we may choose the sign for which
the largest absolute height is positive. Using the [lower cut](star_roof.md)
and the [upper cut](star_apex.md#moving-off-a-pole) gives

    .84375 < t₀ < .9999,     −.75 < tᵢ ≤ t₀   at every position.

In particular every ray of absolute height at least 3/4 is on the
same side of the plane perpendicular to U.

## Which boxes must pass?

Use the [initial enumeration](star.md#5-how-far-back-does-the-check-go).
Here digit d means [(d−4)/4,(d−3)/4]. Choose the quarter toward
the pole at each of the two indicated heights if there is a tie.
This is possible also after rotating to the largest absolute height,
choosing its sign and ordering its two neighbours. All grid tests
retain endpoint ties. Shifts and reversal preserve the presence of
both digits 0 and 7. Simultaneous sign reversal interchanges them.
The canonical word therefore still contains both digits.

There are 9,448 retained grid words of this kind and **1,918**
distinct representatives. Of the latter, 532 have whole-product
chain proofs. A further 1,378 have the earlier shared-table proofs.
The eight left at [the preceding checkpoint](https://github.com/minormobius/agent01/tree/f5d37bc6da1220da2dcfc282345033d1533385e1/seven/lab/forever/screw)
are dealt with below. All proofs include every legal boundary
point of their product. No orientation constraints are imposed
inside a product.

## A cut in the outer quarter

Let H=111/128. In each of the eight products, first impose
|tᵢ|≤H at all positions. Use the [restricted weighted table](star_roof.md)
with H in place of 27/32. The eight outer cells on the positive
side now have width 15/1024. Reflect them for negative heights.
The [driver](star_roof.py) checks all endpoints and the same
896 translating stars. The surviving state count is zero on
all eight inside products at ΣF≤4.764940.

To recover the rest of a full product, choose in index order the
first position j at which |tⱼ|≥H. This is possible only for a
digit 0 or 7. Intersect its interval with the outer portion of
that quarter, cut every earlier absolute height down to H and
leave the later heights unchanged. Keep equality in both tests.
This gives one closed product per eligible j. Together with
the inside product they cover the original box.

In the eight cases below there are two eligible positions. For
each outside product the [chain](star_chain.md) uses mode 10,
1,600 visits, 48 cells, 14 passes and switch 500. This includes
all exact poles. The entries are visits, with the selected ray
in parentheses.

| Index | First outside product | Second outside product |
|---:|---:|---:|
| 12670 | 426 (0) | 41 (4) |
| 13280 | 190 (0) | 82 (4) |
| 13281 | 1,063 (0) | 95 (4) |
| 13284 | 218 (0) | 43 (4) |
| 13392 | 444 (0) | 45 (4) |
| 14006 | 393 (0) | 58 (4) |
| 17459 | 761 (0) | 123 (3) |
| 17462 | 783 (0) | 107 (3) |

All 16 outside products pass in **4,872 visits**, maximum depth
18. Since 2.2360679² < 5, adding √5−7 to the strict lower
bound 4.764940 on the sum proves the claim.

## Signs of the two neighbours

**If |tᵢ|≥3/4 in an ordinary counterexample, both neighbouring
heights have the same strict sign as tᵢ.** Choose the outer quarter
for that ray. If a neighbour has the opposite weak sign, choose
a quarter on that side for the neighbour, including when it is
zero. The resulting property of a word survives all the grid
symmetries. It selects 36,998 starting boxes in 8,842 orbits.
All pass.

At the [25,268 checkpoint](https://github.com/minormobius/agent01/tree/800728bd7b6f6d20b6c2cc28c15028d94f1a95cf/seven/lab/forever/screw)
there were 24 missing products. Each had just one far quarter,
at position 0, with t₆≤0. Hence t₀²≤3/4 by the face determinant.
Below 27/32 use only the individually assigned inside proofs of
[the smaller cube](star_roof.md). The 24 assignments comprise
one code 1 and 23 code 2. Above 27/32 one product suffices.

    27/32 ≤ t₀ ≤ 111/128,    0 ≤ t₁ ≤ 3/4,
    |t₂|, |t₃|, |t₄|, |t₅| ≤ 1/4,    −1/4 ≤ t₆ ≤ 0.

The [common test](star_strip.md#14-one-band-for-24-words) passes
in 6,011 visits. This proves the neighbour claim on the closed
intervals, including an offending neighbour at height zero.

    python3 -BS star_signs.py --adjacent
    python3 -BS star_signs.py --adjacent --replay

## Replay and stronger tests

    python3 -BS star_signs.py
    python3 -BS star_signs.py --replay

The first command checks geometry and assignments and reports
the gaps at the smaller thresholds. The second also repeats
the payment tests for the three-quarter claim. To check just
the new method on its full grid assignments, use

    python3 -BS star_strip.py --shortened

At the half-height threshold choose the quarters in the same way.
The representatives must have some digit ≤1 and some digit ≥6.
This gives 12,375 representatives for 67,751 starting boxes.
Index 23931 now passes using the inside table followed by three
outside products at positions 0, 1 and 3. They take 4,348,
11,059 and 4,361 visits respectively in outside method 2.

**Only index 19816 remains** at the 25,304 checkpoint. This
narrows any remaining counterexample reaching both signs at
half height to the word 7651575, up to the grid symmetries.
In the corresponding coordinates it must satisfy

    3/4 < t₀,t₅ < 1,        1/2 < t₁ < 3/4,
    1/4 < t₂,t₄,t₆ < 1/2,   −3/4 < t₃ ≤ −1/2.

Indeed either far ray at 1 is excluded by the pole proof and
t₃=−3/4 by the two-sign result. If one of the other six
coordinates lies on an interior grid cut, choose the other
incident quarter for that coordinate alone. The new word still
has a digit 7 and a digit 1. It cannot have the same canonical
word. Its multiset of digits has changed, and sign reversal
would introduce a digit 0. Thus all six strict intervals above
are necessary. No claim of feasibility is made.

The flag `--half` requires complete coverage of this stronger
class. It fails while even one required payment proof is missing.
