# Ordinary seven-stars with polar rays

29 December 2026 · [Ordinary rule](star.md#1-exact-rule-and-domain) ·
[Verifier](star_apex.py) · [Chain](star_chain.md) · [Grid progress](star_start.md)

**Proposition.** If any ray of an ordinary star is parallel or
antiparallel to the central unit velocity, the score satisfies
**B > .0010079**. If at least two rays are polar, **B > .02**.
This includes coinciding directions. If the cyclic distance between two
poles is three, **B > .4**. For a pair of the same sign at distance three,
**B > .8**. [Two rays with absolute heights at least .999999](#two-rays-near-the-poles)
force **B > .01**. These are lower bounds, with no assertion of sharpness.

These proofs use neither archived worker decisions nor the
quarter-height grid of the full seven-variable problem. They allow
assigned angular jumps, including at a shut hinge. For the stronger
bounds with at least two poles run

    python3 -BS star_apex.py

## Classify the poles

Write tᵢ=U·bᵢ. A pole has tᵢ=s=±1, hence bᵢ=sU and its two neighbours
have height s/2. Moreover |tᵢ−tᵢ₊₁|≤1 because |bᵢ−bᵢ₊₁|=1.
No two poles are adjacent. The [symmetries of the ordinary rule](star_start.md#quotient-of-the-initial-grid)
allow a cyclic shift, reversal and simultaneous negation of the heights.
Choose a positive pole at 0, and a second pole at either 2 or 3.

**Distance two.** The shared neighbour forces both signs positive.
The vector is

    (1, 1/2, 1, 1/2, x, y, 1/2),     −1/2≤x,y≤1.

There are six quarter intervals for each variable. Reversal about
index 1 interchanges x and y, giving 21 products. Three products
cover the square |x|,|y|≤1/4 up to exchange. The remaining 18
cover max(|x|,|y|)≥1/4, including equality by choosing the outer
closed interval there. On this latter region the stronger estimate
**B > .1** holds.

**Distance three, equal signs.** The vector is

    (1, 1/2, 1/2, 1, 1/2, x, 1/2),   −1/2≤x≤1.

This gives six intervals. **Opposite signs** give

    (1, 1/2, −1/2, −1, −1/2, x, 1/2),   −1/2≤x≤1/2.

The permutation i↦3−i modulo 7 followed by sign change sends x to
−x and preserves this form. Two intervals suffice.

Thus 29 products cover all cases. A further control tests the
three-pole configuration directly. With three poles, cyclic spacings
are 2,2,3 because each gap is at least 2. The two short gaps force a
common sign. The only height word up to the symmetries is

    (1, 1/2, 1, 1/2, 1, 1/2, 1/2).

## Check the payments

Use [mode 9](star_chain.md#78-a-closed-bound-on-the-nonpolar-part-of-a-box)
with switch 500. The exact pole branches retain the assigned jumps
and the longitude equation. No equality of the neighbour velocities
or choice of the jump at a pole has been imposed. For each listed
bound b, the checker proves ΣF > 4.763933+b. Since 2.236067²<5
this implies B=√5−7+ΣF>b.

| Pole pattern | Products | b | Budget, cells, passes | Visits | Max depth |
|---|---:|---:|---:|---:|---:|
| Distance two, central square | 3 | .02 | 2,200 / 80 / 16 | 1,496 | 27 |
| Distance two, outer region | 18 | .1 | 3,600 / 96 / 18 | 1,970 | 24 |
| Distance three, opposite signs | 2 | .4 | 1,500 / 80 / 16 | 45 | 9 |
| Distance three, equal signs | 6 | .8 | 1,500 / 80 / 16 | 353 | 15 |
| Three-pole control | 1 | .8 | 1,500 / 80 / 16 | 119 | 16 |

## A single specified pole

For t₀=1 the neighbours have heights t₁=t₆=1/2.
The remaining four entries in order lie in

    [−1/2,1] × [−1,1] × [−1,1] × [−1/2,1].

The quarter grid gives 6·8·8·6=2,304 products. Reversal fixes
6·8=48 and pairs all the others. This leaves 1,176 representatives.
They include the cases with other polar rays. Run

    python3 -BS star_apex.py --single

This check uses the threshold ΣF > 4.764940 and proves B > .0010079
on each assigned product. The [plan](star_apex.plan) lists zero-based
indices after keeping the lexicographically smaller of a word and
its reverse. The verifier forbids omissions here. Codes 2 and 3
select larger budgets. All unlisted indices use layer 1. The three
settings in mode 9 are 350 / 40 / 14, 3,600 / 56 / 15 and
45,000 / 64 / 16 for visits, cells and passes, all with switch 500.

<!-- apex -->
| Layer | Products | Visits | Maximum depth |
|---|---:|---:|---:|
| 1 | 1,141 | 23,946 | 24 |
| 2 | 33 | 26,848 | 38 |
| 3 | 2 | 9,456 | 34 |

**All 1,176 products pass** in 60,250 visits.
<!-- end apex -->

All 35 products that survived layer 1 have at least one other
quarter interval reaching a pole. Thus the first layer alone
covers every star with a pole at 0 and all remaining heights of
magnitude at most 3/4. At equality choose the interval toward zero.
A surviving box touching a second pole also includes heights
strictly below the pole. Layers 2 and 3 check those whole products
directly, independently of the pair argument. Sign reversal and
rotation now cover every star with at least one pole. In particular
any counterexample to the ordinary bound has seven nonpolar rays.

## Moving off a pole

**If any |tᵢ| ≥ .999999, then B > .0010079.**

Suppose t₀=x≥1−δ, with δ=1/10,000. Each neighbour y satisfies

    |y−1/2| ≤ (1−x)/2 + √(3(1−x²)/4)
            ≤ δ/2 + √(3δ/2) ≤ e = 1/80,

where the first inequality is the [adjacent height bound](star_chain.md#1-height-geometry)
and the last uses (2e−δ)²≥6δ. Thus t₂,t₅≥−1/2−e. Enlarge
the products of the preceding section by replacing t₀ and its
neighbours by these intervals. At positions 2 and 5 extend the
lowest interval to start at −1/2−e. Reversal still leaves 1,176
products. Repeat the test at B > .0010079 using

    python3 -BS star_apex.py --collar

The [plan](star_collar.plan) uses the same numbering and default
as the exact-pole test. Code 0 lists products omitted at this larger radius.
The first layer uses mode 8 with 350 / 40 / 14, the second mode 9
with 3,600 / 56 / 15 and the third mode 9 with 45,000 / 80 / 18.
All use switch 500.

<!-- collar -->
| Layer | Products | Visits | Maximum depth |
|---|---:|---:|---:|
| 1 | 1,125 | 27,412 | 58 |
| 2 | 39 | 40,578 | 43 |
| 3 | 4 | 33,351 | 56 |

**1,168 of 1,176** products pass, with **8** remaining.
<!-- end collar -->

Every one of the 51 exceptions to the first layer has an interval
reaching +1 among t₂,…,t₅ and none reaching −1. This is checked
directly from the plan. So the first layer proves the bound when
all other heights are ≤3/4, or when any height is ≤−3/4.
At equality choose an interval toward zero in the first case
and toward −1 in the second. In the second case such a height
can occur only at 3 or 4. Negating all heights gives the opposite
sign version.

**The eight remaining products.** Suppose that B ≤ .0010079
and t₀ ≥ .9999. At least six heights must then be strictly
positive. More precisely, after reversal if necessary,

    t₁, t₆ ∈ [.4875,.5125],    t₂ > 0,    t₃ > −.25,
    .25 < t₄ ≤ .75,             t₅ > .75.

There is a second high ray two steps away. There are only three
possibilities for the two other free coordinates.

* If t₃ ≤ .25, then t₂ ≤ .25.
* If .25 < t₃ ≤ .75, then t₂ > .75 and t₃ ≤ .5.
* Otherwise t₃ > .75.

To check the strict endpoints, assign a height at any interior
cut to the interval on its left, including zero in [−.25,0].
Then choose the representative under reversal. The verifier
checks the four lower endpoints in each remaining product.
The first is nonnegative, the second is at least −.25, the
third is .25 or .5 and the last is .75. When the second is
−.25 or 0, the first is 0. When the second lies strictly
between 0 and .75 it is .25 and the first is .75. Thus the
three alternatives follow. Negating all heights gives the
corresponding result near −1.

For a uniform result take δ=10⁻⁸ and e=1/8,000. The same
integer inequality (2e−δ)²≥6δ holds. Each of these 1,176
products is contained in the corresponding one at δ=10⁻⁴.
The verifier checks the containment on every coordinate. It
reuses every proof above and runs mode 9 with 22,000 visits,
64 cells, 16 passes and switch 500 on the smaller versions of
**all** code-0 products. This completes the cover at δ=10⁻⁸.
At that radius there are no omissions. Sign reversal and rotation
put any ray with |tᵢ|≥1−δ in the required position.

Now take δ=10⁻⁶ and e=1/800, again with (2e−δ)²≥6δ.
Intersect **all seven** height intervals with [−.99999999,.99999999].
If a star falls outside this cube, the preceding result already
applies at one of its rays. Inside the cube the verifier again
checks containment in the corresponding wide products and uses
their proofs where available. On the 8 remaining intersections,
mode 8 with 36,000 visits, 64 cells, 16 passes and switch 500
succeeds in 24,817 visits altogether at maximum depth 51.
This proves the full result at .999999, including equality.

## Two rays near the poles

**If two absolute heights are at least .999999, then B > .01.**
The same estimate holds at .9999 if the two rays have cyclic
distance three. At distance two it holds at .9999 whenever the
two free heights x,y in the distance-two pattern above satisfy
max(|x|,|y|)≥1/4. In particular the estimate holds whenever
three absolute heights are at least .9999.

To see this, set δ=1/10,000 and e=1/80 as above. A ray of
absolute height at least 1−δ can only have neighbours in
[1/2−e,1/2+e] times its sign. Thus two such rays cannot be
adjacent. If they are two positions apart the shared neighbour
forces equal signs. With three such rays there must be a pair at
distance three, by the same spacing count as for the exact poles.

In each of the 29 products and the triple control replace the
prescribed ±1 by ±[1−δ,1] and each prescribed ±1/2 by
±[1/2−e,1/2+e]. Extend any free interval starting at −1/2
downward by e. The adjacent height difference is still at most
one. For opposite signs the free height is between −1/2−e
and 1/2+e, so the reflected representatives through zero
still suffice. For distance two the reflection exchanges the
prescribed rays and swaps the two free coordinates.

Run

    python3 -BS star_apex.py --pair-collar

On 27 products, including the control, the enlarged boxes pass
at ΣF > 4.773933. The three products covering the distance-two
central square remained open in that test. There use
δ=1/1,000,000 and e=1/800 instead. The same neighbour estimate
holds, since (2e−δ)²≥6δ. The verifier checks coordinatewise
containment in the wider boxes, so the other 27 need no second
check at the smaller radius.

| Products | δ | Mode | Budget, cells, passes | Visits | Max depth |
|---|---:|---:|---:|---:|---:|
| Outside the central square, plus control | .0001 | 9 | 6,000 / 64 / 16 | 9,372 | 39 |
| Three central products | .000001 | 8 | 3,600 / 64 / 16 | 1,862 | 45 |

Both tests use switch 500. The products include endpoints.
In particular this proof gives no exception at an exact pole.
These sections overlap the original grid in height space and
do not add any boxes to its published count.
