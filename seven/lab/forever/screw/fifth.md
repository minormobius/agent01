# Four fifths off the spine in the nine-step pattern

28 December 2026 · Computer-assisted proof draft for independent review

[Follow-up · the chain fails and the nine-step bound reaches 13/16](odd.md) ·
[Shape certificate](rim_stop.cpp) · [Finite count](fifth.py) ·
[Optional whole-block check](fifth_sat.py) · [Earlier twenty-site test](nine.md) ·
[Explore the patterns](https://proofs.mino.mobi/seven/explore/returns#spread)

## Result

The last twenty-site placement fails. In the [zero-exponent
binary comparison](scales.md#3-zero-d) on the lone flat zigzag,
assume the following bits repeat on the spine and first rim.

    V = 111111111
    E = 110111101
    W = 110110110

At least **23 further sites** in rings two through eight must
be active per nine spine sites. Together with thirteen active
first-rim tips, this gives **36 off the spine per nine on it**,
a share of at least **4/5**. We use the two parity paths and
count over eighteen spine steps as in [nine §4](nine.md#4-the-bill-in-d).
No repetition of motions or outer activity is assumed.

This is specific to the nine-step word. The general binary
bound remains [two thirds](ends.md). A 23-site example below
passes the finite implications with an unrestricted exterior.
The [active triangle test](odd.md) later rules it out.
The positive-exponent law and infinite embedding problem also
remain open.

## 1. A right angle forced by two occurrences

Work along a first rim, reading in either direction, with tips

    J     K     O     N
    W     E     W     E

Suppose J is inactive and K active. Write P,Q,R for the three
children of O in rim order. Thus P is shared with K and R with
N. Denote the child just before P by T. Assume

* the three children of K before P, including T, are inactive,
* P,Q are active, and all their own children are inactive.

Consider **another occurrence** of the same limiting shape
under the [shift along the spine](nine.md#1-same-star-different-motion).
There O is active and K inactive. We prove that **P or Q is
active at this second occurrence**. There is no condition on
R in either occurrence.

Translate K to zero. Write

    v = J−K,     f = O−K,     u = P−K,     j = R−O.

All four rays have unit length. At K the inactive neighbors
from J to T make three positive 60° turns. Thus T = −v and

    u·v = −1/2,    u·f = 1/2.

Suppose P and Q are both inactive at the second occurrence.
At O the three successive rays to K,P,Q then make two
equatorial turns. The middle ray is the sum of the other
two, giving Q = f+u. This is a statement about positions,
hence holds at the first occurrence too.

At the first occurrence let X and Y be the shared children
on PQ and QR one ring farther out. At P there are three
equatorial steps from T to X. At Q there are three more
from X to Y. Consequently

    X = 2P−T = 2u+v,    Y = 2Q−X = 2f−v.

Now X−Q = u+v−f is a unit edge. Since |u+v| = 1, this
forces **v·f = 0**. The unit edges from R to Q and Y give

    j·u = 1/2,           j·(f−v) = 1.

The two vectors on the right of the products are independent,
since |u|² = 1, |f−v|² = 2 and u·(f−v) = 1. A line meets
the unit sphere in at most two points, and both **f and −v**
solve the equations. There are just two cases.

### The flat choice j = f

The rays at O to K,P,Q,R would be −f, u−f, u, f. These
turn by 60° three times in one plane. At P the outer four
neighbors are T and the three children of P. At Q they are its four children.
All are inactive. This is exactly the configuration excluded
by the [flat fan sign test](nine.md#2-two-corners-along-a-flat-fan),
with the two middle corners P and Q. The proof allows
different scales at these corners.

### The other choice j = −v

Since R also touches N, this choice requires

    (J−K)·(O−K) = 0,        (J−K)·(N−O) = −1/2.               (1)

The period-three first-rim shape cannot satisfy both.
Use the [three flap variables](forced.md#checking-all-three-flap-angles)
with K,O,N respectively T₀,R₂,T₂ and J = R₀. In the code
these positions are E[0], W[2], E[2], W[0]. This labeling
works in either direction by choosing the spine labels in
the order 0,2,1 and reflecting heights if necessary.

The first product in (1) is the existing interval angles[0]
for the dot product of the two W spokes at the spine parent
of K. Subtracting the E spoke from both does not change it,
since their products with that spoke are 1/2. Mode −10 of
[rim_stop.cpp](rim_stop.cpp) checks (1) after the original
shape enclosures. The same outward integer grid covers the
three half-angle tangents in [0,1]. A box surviving the
shape checks is discarded only if a required product misses
its target. The cover closes after **249 splits**, maximum
depth 13. This excludes the second choice and proves the rule.

## 2. The old equality case

Use [the four intervals](nine.md#3-four-intervals-on-a-parity-path)
A = 7–17, B = 18–30, C = 31–40 and D = 41–51. Each includes
rings two through eight projected to ring two by always taking
the first parent. Write a,b,c,d for their active counts.
The shape repeats after **fifteen** ring-two positions while
the prescribed first-rim bits repeat after **forty-five**.

At the old twenty-site candidate, ring two has exactly
13–20, 28–35, 45–48 active and there are no other active
sites in the block outward through ring eight. Read
J,K,O,N as W₂,E₄,W₄,E₆. The first three children of E₄
are 10–12. The two middle corners P,Q of §1 are 13,14.
At the second occurrence O is W₇ and K is E₇. The rule
forces a site in **43–44**, both absent. The other end,
read backwards, also forces a site in **49–50**, both absent.

## 3. Getting from twenty to twenty-three

Call a child at index i a pin on side s if it is active and
its lateral neighbor i+s and all three of its children are
inactive, as in [nine §1](nine.md#1-same-star-different-motion).
The following table lists each use of §1. Parentheses give
the orientation of the pin that also follows at P.

| Source | J,K,O,N | P,Q | Inactive children of K before P | Second O | Required window |
| --- | --- | --- | --- | --- | --- |
| A | W₂,E₄,W₄,E₆ | 13(−),14 | 10–12 | W₇ | 43–44 |
| B | W₈,E₁,W₁,E₃ | 28(−),29 | 25–27 | W₇ | 43–44 |
| B | W₈,E₈,W₆,E₆ | 20(+),19 | 21–23 | W₀ | 49–50 |
| C | W₅,E₅,W₃,E₃ | 35(+),34 | 36–38 | W₀ | 49–50 |

For W₇ the repeated K is E₇ and for W₀ it is E₂. Both are
inactive. In all rows O at the second occurrence is active.

Use the [previous finite tests](nine.md#4-the-bill-in-d)
and nine more searches in [fifth.py](fifth.py). These use
the identical fixed first rim and allow all untested exterior
sites to be active for neighbor requirements.

1. **A at cost at most five, B at six, C at most five.**
   For each such interval the listed source rows must meet
   the hypotheses of §1. Deny one row at a time by requiring
   that if P is active, at least one of the three listed K
   children or a child of P or Q is active. These searches
   all fail. Indeed if P is active but Q inactive with all
   the listed sites inactive, P has five consecutive inactive
   rays, already impossible by [ends §2](ends.md#2-five-consecutive-inactive-neighbors).
   This explains why the denial covers every escape.
2. **One or two narrowed windows.** With a pin from the
   corresponding row, either required window alone forces
   d ≥ 6. With both pins and both windows, d ≥ 11. Test
   budgets five and ten respectively. The two possible
   sources for the same window are equivalent for the
   [transferred pin tests](nine.md#4-the-bill-in-d) since
   the indices differ by fifteen.
3. **The boundary at 41.** Without the new windows, at cost
   d ≤ 3 the only passing subset consists of 50,51 on ring
   two and 135 on ring three. This leaves the whole column
   projecting to 41 empty. Site 50 has a pin on its negative
   side. Transfer it to 35 and include the empty column in
   the C test. Even allowing activity there, a budget of six
   in 31–41 is impossible with that pin. Thus c ≤ 6 implies
   d ≥ 4.

For clarity, the old tests give a,c ≥ 3, b ≥ 6, d ≥ 3, and
d ≥ 7 when min(a,c) ≤ 4. Combine the new implications as
follows.

* If b = 6 or both a,c are at most five, both windows are
  required. Then d ≥ 11 and the total is at least 23.
* Otherwise b ≥ 7 and max(a,c) ≥ 6. If min(a,c) ≤ 4 use
  d ≥ 7, giving at least 3+7+6+7 = 23. If min(a,c) = 5,
  use one narrowed window and d ≥ 6.
* If a,c ≥ 6 and b ≥ 7, a total below 23 requires c = 6
  and d = 3. The boundary test excludes it.

This proves the stated bound. The last loop of the replay
also checks the arithmetic with the large counts clipped.

## 4. Replay and the open boundary

Run the following commands here with assertions enabled.

    g++ -std=c++17 -O3 -ftrapv rim_stop.cpp -o /tmp/seven-rim
    /tmp/seven-rim
    python3 -B nine.py
    python3 -B fifth.py

The new searches inspect 389,378 subsets in aggregate. The
earlier geometry and counting dependencies are explained
in [nine.md](nine.md). The geometry replay also
passes with undefined-behavior sanitization.

The optional [whole-block check](fifth_sat.py) uses python-sat
and the separate graph generator of [nine_sat.py](nine_sat.py).
It adds four implications from §1 and finds no solution of
total cost ≤ 22 without using regional budgets.

Its 23-site example includes one active site in each of rings
four through eight, ending at 12295. The test can rely on
activity on ring nine and in neighboring blocks. The example
cannot establish a lower-cost global pattern, an embedding or
a motion. The next geometric question is whether a narrow
path of this kind can carry the required motion indefinitely.
