# Why the nine-step motion needs at least twenty further sites

28 December 2026 · Computer-assisted proof draft for independent review

[Follow-up · the twenty-site placement fails, at least four fifths off the spine](fifth.md) ·
[Replay](nine.py) · [Previous sixteen-site test](placement.md) ·
[Local motion rules](ends.md) ·
[Interactive count](https://proofs.mino.mobi/seven/explore/returns#spread)

## Result

The sixteen-site placement fails in three dimensions. In the
[zero-exponent binary law](scales.md#3-zero-d) on a lone flat
zigzag, prescribe just these bits, with the usual spine indices.

    V = 111111111
    E = 110111101
    W = 110110110

Per nine spine positions at least **twenty** further active sites
are needed in rings two through eight. With the thirteen active
tips this is **33 off the spine per nine on it**, a share of
at least **11/14**. The general binary bound remains
[two thirds](ends.md).

The new count has only one placement at equality in a tested
block. In [the earlier numbering](placement.md#3-numbering-and-charges)
it consists of three runs on ring two.

    13–20      28–35      45–48

Indices 45–48 are 0–3 of the next cycle. Local equality puts
no additional sites in rings three through eight in that block.
This specifies a candidate for a motion. Existence of that motion,
the positive-exponent case and the infinite embedding question
are open.

## 1. Same star, different motion

Use the [quotient theorem](quotient.md) with
[uniqueness of the line](one_line.md). The entire limiting map
repeats under the shift by three spine steps. On a single parity
path, shifting by six spine steps advances three E,W pairs and
hence fifteen ring-two positions. Its further children and link
orders correspond as well. We identify **positions** under this
shift. No speeds, activity bits or displacement directions are
identified by the theorem.

At an active ordinary star use the unit direction with nonnegative
products against the oriented face normals. At adjacent stars use
coherent orders. On an edge to an inactive vertex the product with
the edge is zero. On the same oriented edge the two endpoint
products cannot have strictly opposite signs, even with very
different speed scales. These are the
[mean-edge rules](ends.md#1-motion-and-orientation).

Suppose a shared site i on ring two is active, all three of its
children inactive and also its lateral neighbor on side s inactive
(s = −1 for the preceding site, +1 for the following one). Call
this condition a **pin** (i,s). Those four consecutive rays turn
three times by 60° in one plane around its signed direction.
The first and last are opposite. The placement of those rays
now holds at every repeat, including ones where some of their
activity bits change.

### Combining two comparisons

Consider another active occurrence of the center at which just
two consecutive rays of that arc of four go to inactive sites.
Their cross product fixes the same signed direction, choosing
the same cyclic order at the two occurrences. Neither of the
two rays immediately outside the arc can go to an inactive site
there.

To prove this, suppose such a fifth ray does go to an inactive
site. All five consecutive rays are perpendicular to the common
direction. All four turns are positive by the face inequalities.
Each end of this arc goes to an inactive site in **at least one**
of the occurrences. Apply [the five-ray calculation](ends.md#2-five-consecutive-inactive-neighbors)
with the same labels Z,C,P,J at the two occurrences of the
center L. Its shape calculation needs precisely the four turns
from J to Z. Neither the speeds nor the comparison signs from
unrelated stars have to be synchronized.

* For z > 1/4, use the occurrence with J inactive. The product
  on LP forces P active. The proof at P needs just its
  perpendicularity to J−P and the two indicated face signs.
* For z ≤ 1/4, use the occurrence with Z inactive. The product
  on LC forces C active. The proof at C uses perpendicularity
  to Z−C and the two indicated face signs.

Both cases contradict the edge rule within their own occurrence.
This proves the claim. It is essential that the two consecutive
rays fix a direction and that the proof uses the two ends in
separate cases.

**Quick rejection of sixteen.** At the [former minimum](placement.md#3-numbering-and-charges)
site 15 ends a run, with its three children and 16 inactive.
Site 45 starts one, with its three children and 44 inactive.
They have the same limiting star. The three child rays are
common to both inactive arcs and the fifth ray at 45 is
inactive. This is impossible. Sites 33 and 48 give the other
conflict.

## 2. Two corners along a flat fan

The next obstruction applies even when an attempted repair
activates the three children. Suppose four successive rays from
O to A,B,C,R turn by 60° each in one plane in the same direction.
The two middle sites B,C are active. Suppose their links include

    at B     Y, A, O, C, X, …, back to Y
    at C     X, B, O, R, U, …, back to X

in coherent orders, with all four sites from X through Y around
the outside of B inactive, and all four from U through X around
the outside of C inactive. These requirements are impossible.

Place O at zero. With h = √3/2 take

    B = (1,0,0),        A = (1/2,−h,0),
    C = (1/2,h,0),      R = (−1/2,h,0).

Write S = X−B. The three equatorial turns give Y−B = −S.
Hence S·(C−B) = 1/2 and S·(A−B) = −1/2. Unit length gives

    S = (0,1/√3,w),     w² = 2/3.

Let (a,b,c) be the signed unit direction at B. It is perpendicular
to S, so b = −√3 w c. The face from A to O gives c ≤ 0.
The two end faces have normals (A−B)×S and (C−B)×S, since
(Y−B)×(A−B) = (A−B)×S. Their products give

    ± h w a − (√3/2)c ≥ 0.

Thus |a| ≤ −c/|w| and c is strictly negative. On the outgoing
edge toward C the product is

    −a/2 − (3w/2)c.

It has the strict sign of w because 3w² > 1. Reflect in the
vertical bisector plane exchanging B with C and A with R.
This fixes X, which is equidistant from B,C. The reflected
link at C is reversed relative to the displayed order at B,
so the reflection and the reversal cancel for normal products.
The reflected signed direction satisfies the identical test.
Consequently the outgoing product at C toward B also has
the strict sign of w. The mean edge forbids this.

### Two uses of the flat fan

* A pin at a shared site gives such a flat arc on its repeats.
  In the order from the far child to the inactive lateral site,
  B is the middle child and C is the extreme child beside that
  lateral site. If B is active, at least one child of B or C,
  or the next lateral site past C, must be active. Otherwise B
  has four inactive children, which forces C active by the
  five-neighbor rule. The outer four at C are its three children
  and the next lateral site. Section 2 gives the contradiction.
* A first-rim W with an inactive lateral neighbor and no active
  children would likewise give a flat arc. If the indicated
  two middle corners at a repeat have the activity in §2, that
  W must therefore have an active child.

## 3. Four intervals on a parity path

Use the [collar and projection](placement.md#3-numbering-and-charges)
from rings two through eight to ring two. Choose the first
parent at each step. Translate these intervals by every multiple
of 45. They partition the tested rims.

| Interval | Ring-two indices | Required ring-two windows |
| --- | --- | --- |
| A | 7–17 | E₄ in 10–13 |
| B | 18–30 | E₈ in 20–23 and E₁ in 25–28 |
| C | 31–40 | E₅ in 35–38 |
| D | 41–51 | W₇ E₀ W₀ in 43–50 |

Each E window follows from [the moving end](ends.md#3-two-applications).
The last window uses [the W E W test](forced.md#3-when-a-run-of-active-tips-needs-a-child).
Let a,b,c,d count all active sites projecting into the four
intervals within the tested rims. Use the following pins.

    α = (13,−1)    β = (15,+1)    γ = (33,−1)    δ = (35,+1)

Their repeats in D have centers 43,45,48,50 respectively.
The [finite replay](nine.py) gives these implications.

* b ≥ 6. Equality requires exactly 18–20 and 28–30.
* a ≥ 3. If a ≤ 5, α holds. Unless β also holds, the entire
  set must be 13–17.
* c ≥ 3. If c ≤ 5, δ holds. Unless γ also holds, the entire
  set must be 31–35.

For example to deny α, require that whenever site 13 is active
it has an active child or an active preceding neighbor. Searching
A through budget five gives no solution. Denying β instead
leaves only 13–17 at that budget.

**If a ≤ 5 then W₇ has an active child in 43–45.** Indeed α
forces site 14 active, since otherwise 13 has five consecutive
inactive neighbors. Site 14 cannot have an active child. Such
a child would force three sites on rings three through five
within two edges, by the [three-site argument](ends.md#7-counting-separated-groups)
starting on ring three. They project into A since the child's
projection is 13 or 14. Site 15 is active by β or the exceptional
list. There would thus be at least six sites in A. Now 14 has
four inactive children, while 13 has three inactive children
and 12 inactive. If W₇ had no active child, its inactive E₇
and three children would give a flat fan. At the repeat W₄
this fan would read 15,14,13,E₄. The two middle corners violate
§2, proving the claim.

**If c ≤ 5 then W₀ has an active child in 48–50.** Use δ
and site 34, whose children project to 33 or 34. The inactive
E₂ would give the flat fan 33,34,35,E₅ at W₃ if W₀ had no
active child.

## 4. The bill in D

For each available pin impose both tests of §§1–2 in D.
The first test says that at an active repeat, each consecutive
pair of the four rays, together with either adjacent ray
outside the arc, must contain an active neighbor. The second
test uses the middle child as its premise as described above.

| Assumptions used | Required children in D | Result |
| --- | --- | --- |
| None | 43–50 | d ≥ 3 |
| α or δ, tested separately | 43–45 or 48–50 respectively | d ≥ 4 |
| α and β, or δ and γ | 43–45 or 48–50 respectively | d ≥ 7 |
| All four pins | Both 43–45 and 48–50 | d ≥ 9 |
| α and δ | 43–50 | If d ≤ 4, exactly 45–48 |

If a and c are both at most four, their sum is at least six
and d ≥ 9. If only one is at most four, their sum is at least
eight and d ≥ 7. If both are at least six, use d ≥ 3.
Otherwise both are at least five with one equal to five, and
d ≥ 4. Hence a+c+d ≥ 14, with equality possible only at
5+5+4. Adding b ≥ 6 proves the count. At equality neither β
nor γ can hold, since either would give d ≥ 7. This gives
the three runs stated at the start.

Each parity path covers a full cycle in eighteen spine steps.
Count the two paths together and divide by two. These are
local inequalities on translated blocks, with only a bounded
end effect for finite samples. The calculation needs no
periodicity of the motion. Equality of a limiting density
alone would allow sparse exceptional blocks.

## 5. Replay

    python3 -B placement.py
    python3 -B nine.py

Use assertions and the standard library. The second replay
checks fourteen searches, 56,234 distinct selected subsets
summed over those searches. It uses the same branching proof
as [placement §4](placement.md#4-finite-exhaustion). Every
requirement at a selected site is a list of alternatives,
at least one of which must be active. First-rim bits stay
fixed. Treating every other exterior site as active relaxes
these requirements. Any failed list requires adding at least
one member, so branch over all available choices. Every
passing subset in a search with an asserted placement already
exhausts its budget. The final loop checks the clipped counts
and the only possible equality costs.

### Optional whole-block cross-check

With python-sat installed, run `python3 -B nine_sat.py`.
This [separate implementation](nine_sat.py) builds the collars
afresh and uses a single budget over positions 7–51 through
ring eight. It applies the two geometric rules to all matching
repeats within the indicated ranges, without the regional costs
or the case split in §4. The starting requirements are the same
five windows in §3. The 23,229 variables and 68,522 local clauses
accept the listed support. Forbidding that set of twenty while
imposing a total budget of twenty gives an unsatisfiable formula.
This checks the discrete implications, leaving actual 3D motion
unresolved.
