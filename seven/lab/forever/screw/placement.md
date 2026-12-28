# Where the minimum can sit on ring two

28 December 2026 · Computer-assisted proof draft for independent review

[Follow-up · the sixteen-site placement fails in 3D, at least 11/14 off the spine](nine.md) ·
[Finite replay](placement.py) · [The two-thirds theorem](ends.md) ·
[Interactive count](https://proofs.mino.mobi/seven/explore/returns#spread)

## Result

For the [binary comparison at D = 0](scales.md#3-zero-d) on a
lone flat zigzag, impose either of the two patterns below on
the spine and first rim. All V bits are one. No motion or
choice of further active sites is assumed periodic.

| Period | E | W | First rim | Further sites | Share off the spine |
| ---: | --- | --- | ---: | ---: | ---: |
| 3 | 011 | 101 | 4 | ≥ 3 | ≥ 7/10 |
| 9 | 110111101 | 110110110 | 13 | ≥ 16 | ≥ 29/38 |

The nine-step bound rises from [25/34](ends.md#7-counting-separated-groups)
to **29/38**. The count uses rings two through six. In each
case there is just **one placement at the minimum** under the
local tests. Every further site counted at the minimum lies
on ring two. This is a necessary condition for a 3D comparison.
The tests allow arbitrary activity outside the tested region,
and certify no geometric realization. The universal bound
remains two thirds.

## 1. An edge with two inactive opposite vertices

At ordinary stars use the [common sign and edge rule](ends.md#1-motion-and-orientation).
Suppose the endpoints O,B of an ordinary edge are active
and the third vertices P,X of its two faces are inactive.
Use coordinates with O at the origin and unit rays b,p,x.
Then

    p·x ∈ {−1/2, 1}.

Indeed b·p = b·x = 1/2. If p = x the result holds. Otherwise
p and x are independent since p = −x is impossible. With
cyclic order P,B,X at O, the signed displacement points
along p×x. It is perpendicular to p and x, and

    (p×x)·(p×b) = (1−p·x)/2 > 0.

At B the order is X,O,P, so the same argument gives the
direction (x−b)×(p−b). Their products along the **same**
edge vector b are opposite before normalization. Both must
vanish. Hence the Gram determinant

    (1−p·x)(1/2+p·x)

is zero. No comparability of speeds or distinction of
nonadjacent limit positions is needed.

## 2. A private child of an inactive parent

Call a site private if it has just one parent on the preceding
rim. An active private site on ring two or farther with
inactive parent **must have an active child of its own**.

Otherwise its four children are inactive. Both lateral
neighbors must be active, since a fifth consecutive inactive
neighbor is [impossible](ends.md#2-five-consecutive-inactive-neighbors).
Write p for its parent ray and x for the ray toward its first
child. Its last child ray is −x by the three equatorial turns.
Across each lateral edge the two opposite vertices are the
parent and the corresponding extreme child, both inactive.
Section 1 would put both p·x and −p·x in {−1/2,1}, impossible.

This also gives another way to handle the possible sharing
in the [two-thirds count](ends.md#5-one-site-for-each-end-of-a-run-containing-w-e-w).
A mixed four-tip run already has an active child from its E
end. If there is only one active child among the eleven, use
an active child of that child, or an active lateral neighbor,
by [ends §3](ends.md#3-two-applications). In the latter case
the lateral neighbor is private to the inactive tip beyond
the run. The only potential double use is across an inactive
W with just one private child. If both runs request that site,
assign it to one and an active child of it to the other by
the rule just proved. A child of the contested site can
touch only that site and possibly one of the two requesting
sites on the same rim. It cannot be used by a third run.
Use this rule for mixed four-tip runs in place of the interval
test in ends §4. Both new interval tests then serve as
independent checks for the specific positions they cover.

## 3. Numbering and charges

On each parity path start at an occurrence of E₀. Give index
zero on ring two to the child on the preceding rim edge.
Advance by three steps for each E, two for each W. A full
cycle advances by 15 or 45. Use ordinary integer indices,
so index 45 in the nine-step pattern is the start of the
next cycle. These labels describe **one parity path**.
Count across both by taking two spine periods.

Project each further rim to the preceding one by choosing
the first parent in increasing path order. Compose to ring
two. Each interval below includes all positions in rings
two through six projecting into it. Translate the intervals
by every multiple of the cycle length. They partition the
five rims without overlaps, including across the joins.

An E end next to inactive W forces a child in its four
positions by [ends §3](ends.md#3-two-applications).
The W₇ E₀ W₀ run forces a child by the [three-tip test](forced.md#3-when-a-run-of-active-tips-needs-a-child).
These are the only starting requirements. In the middle row
with two E ends **both** windows must receive a child.

| Word | Projected interval | Required window(s) | Minimum | Only positions at that minimum |
| --- | --- | --- | ---: | --- |
| Three | 5–19 | E₁ in 10–13 | 3 | 8, 9, 10 |
| Nine | 8–17 | E₄ in 10–13 | 3 | 13, 14, 15 |
| Nine | 18–30 | E₈ in 20–23 and E₁ in 25–28 | 6 | 18, 19, 20 and 28, 29, 30 |
| Nine | 31–40 | E₅ in 35–38 | 3 | 33, 34, 35 |
| Nine | 41–52 | W₇ E₀ W₀ in 43–50 | 4 | 45, 46, 47, 48 |

For example in the three-step case the only surviving triple
is the full fan of W₂, from its shared child with E₂ to its
shared child with E₁. In the nine-step case the first four
triples are the child fans of W₄,W₆,W₁,W₃. The remaining four
positions are the full fan of E₀. A different placement in
any row costs at least one more active site **in that interval**.

These are local statements. Equality of a limiting density
does not imply equality in every interval. An exceptional
set of intervals can have zero density.

## 4. Finite exhaustion

Run from this directory with assertions enabled.

    python3 -B placement.py

The [replay](placement.py) builds the abstract rims by the
[collar rule](credit.md#2-a-flow-on-the-whole-tiling).
At an interior site read the link as the parents in increasing
order, the next lateral neighbor, the children in decreasing
order and the previous lateral neighbor. There are seven
distinct labels. On the first rim retain the given activity
bits. Allow **all** sites beyond the interval or deeper than
ring six to be active. This relaxes the tests, which only
ask for active neighbors of sites already selected.

Start with every choice of one child in each required window.
At a selected vertex with five consecutive neighbors missing,
branch over adding any one of these neighbors in the interval.
For a selected private vertex missing its parent and all
children, branch on adding its parent or a child in the interval.
A fixed inactive site on the first rim is never available.
Each violation must be repaired in one of these ways in every
extension. Discard a failed branch at the stated budget.
Identical selected subsets have identical continuations.

Stop a branch as soon as all tests pass. The replay checks
that every passing subset is the single listed set at full
budget, so stopping cannot hide an extension within budget.
The five searches inspect 113, 113, 9,852, 113 and 1,028
distinct subsets respectively. Summing the minima proves
the table. No constraint across different intervals is needed.
