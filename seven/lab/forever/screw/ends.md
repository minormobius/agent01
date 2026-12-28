# At least two thirds of the binary weight lies off the spine

28 December 2026 · Computer-assisted proof draft for independent review

[Follow-up · unique minimum placements and 29/38 for nine steps](placement.md) ·
[Previous 5/8 bound](five.md) · [Geometry replay](rim_stop.cpp) ·
[Counting replay](ends.py) · [Explorer](https://proofs.mino.mobi/seven/explore/returns#binary)

## Result

In the [binary comparison law at D = 0](scales.md#3-zero-d),
conditional on a lone flat zigzag, we obtain

    Pr(root off the spine) ≥ 2/3.

The same bound applies after [upper selection](records.md#3-selecting-the-active-classes)
and unconditionally if line-free states count off the spine.
The general bound uses only the first **three** rings. The
two specific patterns below use one more ring.
The signed balance test, positive exponents and the infinite
embedding question remain open.

On each parity path write the first rim in order

    … Eᵢ Wᵢ Eᵢ₊₂ Wᵢ₊₂ …

An E touches one spine vertex, a W two. Their children on the
next rim number four and three respectively. Consecutive rim
sites share one child. A run is a maximal string of active
rim sites. The following rules apply in either direction.

* **Five consecutive inactive neighbors are impossible** at an
  active ordinary seven-star when the two remaining neighbors
  are ordinary. They need not be active.
* **An active E next to an inactive W has an active child.**
  This uses just the three stars at E, the other W and the
  spine parent of E. There is no condition on their activity
  except at E and the inactive W.
* **A four-tip run W E W E needs two further active sites.**
  Either two children are active, or an active child has an
  active child of its own.

Here is what changes in the two [former equality words](five.md).
The columns below count per period in the spine index. The
motions and choices of children need no period.

| Spine | E bits | W bits | Active tips | Further active sites | Off-spine share |
| ---: | --- | --- | ---: | ---: | ---: |
| 3 | 011 | 101 | 4 | ≥ 3 | ≥ 7/10 |
| 9 | 110111101 | 110110110 | 13 | ≥ 12 | ≥ 25/34 |

All spine bits are one. For odd periods take two periods to give
both parity paths a complete cycle, then divide by two. In the
nine-step word the runs E₄ … E₈ and E₁ … E₅ each have two
distinct E ends. Each of these four E's forces its own child.
The remaining W₇ E₀ W₀ needs a fifth child by
[the three-tip test](forced.md#3-when-a-run-of-active-tips-needs-a-child).
Those five are all on ring two. [Section 7](#7-counting-separated-groups)
shows how they force at least twelve sites in rings two through
four together. The earlier speed estimate above 1/40 applies
once per run. We make no such estimate for the additional sites.

## 1. Motion and orientation

Every inactive site has speed ratio zero to every active site.
Pass to limiting **unit** displacement directions at active
sites separately. Choose one comparison sign so their products
with coherently oriented face normals are nonnegative, as in
[five §1](five.md#1-two-tests-with-just-one-inactive-end).
At a spine vertex use the reduced link of [spokes §1](spokes.md#1-the-two-normals-to-compare).
The outer faces of this link and their continuations across
ordinary edges have the same comparison sign. Reversing all
link orders and the displacement sign together is harmless.

The mean edge of the two compared images has equal products
with the endpoint displacements. Thus on a **fixed orientation**
of a limit edge the unit directions at two active ends cannot
have strictly opposite products, even at different speed scales.
On an edge to an inactive site the product at an active end
vanishes. Consecutive such rays in the link turn by positive
60° around its signed displacement, by
[the equatorial argument](forced.md#equatorial-rays).

## 2. Five consecutive inactive neighbors

Let L be an active ordinary star. Suppose its cyclic link reads

    Z, C, P, J, three more neighbors, back to Z,

with all five from J through Z inactive. At C and P require
the ordinary comparison signs on just the incident faces used
below, whenever the site in question is active. They are
automatic at ordinary stars, and hold at a spine site if
these faces are in its outer fan. Put the origin
at L and write f,p,v,u for the unit rays to C,P,J,Z. Then

    f·p = v·p = f·u = 1/2,    u·v = −1/2,    z = f·v.

Indeed the path from J to Z through the inactive rays gives four turns.
So the signed displacement of L points along n = u×v. Its
product with u×f gives z ≥ −1/4. Also z ≤ 1/2 since
u·(f−v) = 1. Set

    V = v−p,   E = −p,   F = f−p,   H = V·(E×F),   t = n·f.

At P these are the consecutive rays to J,L,C, with V·F = z
and the other two products 1/2. Their Gram determinant gives
H² = (1−z)(1/2+z) > 0. **We may take H positive.** If needed
reflect the entire local configuration by an orthogonal map Q
of determinant −1 and send each signed displacement U to −QU.
The cross products of rays also transform by −Q. All face tests
are preserved, and both edge products change sign together.
This requires no information about which side of a plane
contains the rest of the sheet.

The Gram determinants and projections
on span(f,v) give

    H² = (1−z)(1/2+z),           t² = (1+z)(1/2−z),
    p = (f+v)/(2(1+z)) − H (f×v)/(1−z²),
    u = (f−v)/(2(1−z)) − t (f×v)/(1−z²).

In particular, writing d = u·p,

    d = t H/(1−z²),              d² = (1/4−z²)/(1−z²),
    n·E = H/(2(1−z)) − t/(2(1+z)),
    u·(f×p) = −H/(2(1−z)) − t/(2(1+z)).

**If z > 1/4**, then n·E > 0. Indeed the difference of
the squared terms before dividing by four is
(1/2+z)/(1−z) − (1/2−z)/(1+z) > 0. Hence P must be active.
Its signed unit displacement q satisfies q·V = 0 since J is
inactive. Put x = q·E and y = q·F. Expanding H q in the dual
basis gives x(F×V) + y(V×E). Taking products with the two face
normals V×E and E×F yields

    0 ≤ −(1−z)x/2 + 3y/4,
    0 ≤ −(1−z)x/2 + (1/4−z)y.

These force x < 0, since x ≥ 0 would give x = y = 0 and q = 0.
This contradicts the sign along PL.

**If −1/4 ≤ z ≤ 1/4**, then |d| > 1/4. The face from P to J
at L gives n·(p×v) = d + 1/4 ≥ 0. Hence d > 1/4 and t > 0.
Now C must be active. Its signed unit displacement m has
s = m·f ≥ 0 by the sign along LC, and m·(u−f) = 0 since Z
is inactive. The face from L to Z at C gives m·(u×f) ≥ 0.
Consequently

    m = (2s/3)(f+u) + λ(u×f),     λ ≥ 0.

The face from P to L at C has normal f×p. Its product with m is

    (2s/3) u·(f×p) + λ(1/4−d) < 0,

since both coefficients of s and λ are negative and m is
nonzero. This proves the five-neighbor exclusion. It covers
zero edge products and arbitrarily different speed scales.

## 3. Two applications

**End of a run.** Take C,L,J to be consecutive W,E,W with L
active and J inactive. P is the spine parent of L and Z is the
child shared with C. If all four children of L are inactive,
the five inactive rays of §2 are present. The faces at P from
J through L to C are in its outer fan, so §2 applies. Thus at
least one of the four children of L is active.

**A child on ring two.** Assume that neither lateral neighbor
is active and all its children on ring three are inactive.
The one or two parents are consecutive in its link. Every
other ray goes to an inactive site. All sites used here are
off the spine. By §2 this child cannot be active. Equivalently,
every active ring-two site has another active site **laterally
or farther out**, even with both parents active. The same
argument works on all further rims.

## 4. The eleven children of a four-tip run

Use the labels of [the earlier four-tip test](forced.md#equatorial-rays).
K,J are inactive and A,B,C,L active. Children are numbered
along the next rim, starting at zero.

    tip      K     A       B       C       L      J
    type     E     W       E       W       E      W
    shape    T₀    R₂      T₂      R₁      T₁     R₀
    children       0–2     2–5     5–7     7–10

Suppose just one of the eleven is active. By §3 it belongs
to L, hence is 7,8,9 or 10. For any of 7,8,9 both lateral
neighbors are in the list and inactive, so a child on ring
three is forced. Only child 10 could have a lateral neighbor
**outside** the eleven. Mode −9 excludes that case outright.
Mode −8 is an independent geometric check of the shared
position 7 if none of its children is active. The proof after
§3 needs only mode −9.

Write X,Y,G,Z,T for children 2,5,6,7,8 respectively.
In both cases A and B have only inactive children, so K to X
at A and X to Y at B each give three equatorial steps. Thus

    X = 2A−K,   Y = 2B−X,
    b = B−A,    v = A−K,   x = b−v,   r = C−B,
    a = Y−C = x−r,   l = L−C,   f = −l,   d = J−L.

These are all unit differences, so v·b = x·r = 1/2.
Write H = Z−C, u = Z−L, g = G−C. Here H and d are local
to this calculation. The cyclic order at C is

    Y, B, P₂, P₁, L, Z, G.

We use the following two-valued function for unit b,v with
j = b·v, −1 < j ≤ 1/2, as in [five §1](five.md#the-five-tip-test).

    R(b,v) = [(b−v)/2 ± (b×v) √((1/2−j)/(1+j))] / (1−j).

It gives all unit rays with products 1/2 and −1/2 against
b and v respectively. Retain both signs at a double root.

### Only child 7 active, no active child of 7 (mode −8)

At L the three children 8,9,10 followed by J are inactive.
Thus T−L = −d. The triangle LZT gives u·d = −1/2. Hence

    z = f·d,    u ∈ R(f,d),    H = u−f,    t = T−Z = −d−u.

Here z is the shape product at P₁ and is at least −0.488
by [spokes §2](spokes.md#2-the-projected-area-cannot-collapse).
The five inactive neighbors from T to G around Z turn four
times, so t·(g−H) = −1/2. Since t·H = z, we need

    g ∈ R(H,−a),    t·g = z−1/2.

Indeed g has product 1/2 with both H and a. This implies
H·a ≥ −1/2. At C the consecutive inactive rays g,a orient the
motion along g×a. Its product with H×g gives H·a ≤ 1/4.
Test the nonnegative products of g×a with every consecutive
face normal from Y through G in the displayed order.

### Only child 10 active (mode −9)

At C all three children are inactive. The two steps Z,G,Y
give H·a = −1/2. The motion there points along H×a, so
the L,Z face gives a·l ≤ −1/4. Take H in R(l,a) and test
the products of H×a with consecutive face normals from Y
through Z. Boxes reaching a·l ≤ −0.9 are left for further
subdivision before evaluating R. The other tests exclude that
range in the completed cover.

At L both Z and J are inactive. Hence for u = H−l the
displacement is perpendicular to u and d. Require at least
one of ±(u×d) to have nonnegative product with all three
face normals in the sequence of rays u,f,P₁−L,d. If u×d
vanishes the test always passes. These conditions use no
motion or position of the child beyond 10.

### Coverage

Both tests use all three half-angle variables of
[the original shape cover](forced.md#checking-all-three-flap-angles).
Only the positions repeat. [rim_stop.cpp](rim_stop.cpp) uses
outward intervals on the same integer grid, checking every
square root by integer squares. It discards a box only if
all choices fail. The tests close after **100,081** and
**122,729** bisections at depth at most 27 and 28 respectively.
This completes the second rule.

## 5. One site for each end of a run containing W E W

For every run containing W E W, assign one further active
site to each **finite end**. A further site is on ring two
or three. Use the [collar construction](credit.md#2-a-flow-on-the-whole-tiling).
Here is a bounded assignment.

* Two E ends each have a child by §3. Their child sets are
  disjoint since the E tips are nonconsecutive.
* For mixed ends of length four use §4. For length at least
  six, use the E end and the first four tips from the W end.
  They are separated by at least one tip. The W window has
  an active child by the [one-ended test](five.md#the-four-tip-test-no-longer-needs-a-phase).
* Two W ends at length three have a child by the
  [three-tip test](forced.md#3-when-a-run-of-active-tips-needs-a-child).
  At lengths five and seven use the same one-ended test as
  above. If the run has only one active child, §3 forces
  another active site laterally or on ring three. A lateral
  site outside the run's children can only be a private child
  of an inactive E just beyond a W end. Assign it as the
  second site. At length at least nine use the first four
  tips from each W end, with a separating tip.
* For a single finite end of an infinite run, use just its
  E or the first four from its W. A doubly infinite run needs
  no assignment.

Here and below, a short run with two witnesses may assign them
to the ends in rim order, breaking ties by ring number. Direct
children of different runs are disjoint because the runs have
an intervening inactive tip. There is at least one private
child of that tip between the two sets, so their children
on ring three are also disjoint. Extra lateral sites are
used only beyond a W end. The intervening inactive E has
**two** private children, so even if both neighboring runs
need an extra lateral site they select different ones. Thus
all assignments are distinct. For length three, five or
seven the proof need inspect only the run, its children and
their immediate neighbors. All other windows are bounded too.

## 6. The two orientations of the count

Use the fourteen types and 58 transitions of
[five §2](five.md#2-counting-with-fourteen-site-types).
In a chosen direction let x,y be successive types, at i−2
and i respectively. A type records (Vᵢ,Eᵢ,Wᵢ₋₂,Wᵢ).
Mark a transition when all three tip bits at x are one and
those at y are not all one. This is precisely the last W E W
of a run with a finite end in that direction, followed by at
most one more active tip.

Set h equal to −1 at 1001, 1010, 1101, 1111 and zero elsewhere.
[ends.py](ends.py) checks directly on every allowed transition

    Eᵢ + Wᵢ + 2 mark − 2 Vᵢ ≥ h(y) − h(x).

**Average the two directions before assigning marks.** The
factor two becomes one at each finite end, even for a run
extending forever the other way. The E and W counts give
each active tip unit weight in total. Each directed potential
is supported on active spine sites and cancels there.

To spell out the averaging, allocate each inequality with a
nonzero term to a nearby active site in its window. Move each
term to its receiving vertex, including the marks sent to the
distinct sites of §5. These bounded transfers preserve
expectations by [binary reversal](scales.md#4-marking-reversibility-and-full-payments).
The two orientations can be chosen with equal probability,
consistently along the spine. As in [the earlier allocation](forced.md#averaging-despite-inactive-indices),
this requires no uniform sampling of spine indices. Hence

    2 Pr(spine) ≤ Pr(rings one through three),

giving the claimed bound. The all-active first rim already
attains equality in these counting rules with no marks.
This does not assert a motion realizing the count.

## 7. Counting separated groups

**Near each active site on ring two there are at least three
active sites including itself.** Measure distance in the graph
on rings two and beyond, deleting the inner vertices. The
three sites are within two edges of the chosen site O.

Indeed §3 gives O an active neighbor Q laterally or farther
out. If Q is farther out, apply §3 there for a third site.
If Q is lateral, at least one of O,Q is a private child,
since two shared children are never consecutive. That private
child has only one parent. In its link the parent and the
other member of the pair are consecutive. If it had no
additional active lateral neighbor or child, five consecutive
neighbors would be inactive, contrary to §2.

Project each successive rim to the previous one, choosing
the first parent in rim order. Each edge maps to a vertex
or an edge, since consecutive sites on a rim share a parent
or have consecutive chosen parents. The two parents of a
shared child are themselves adjacent. Composing down to
ring two gives a distance-nonincreasing retraction of the
outer graph to the path. Thus centers at least five steps
apart on ring two have disjoint radius-two neighborhoods,
including their possible witnesses on rings three and four.

Number the second rim starting at the child on the edge
preceding E₀. Reading each E advances three steps and each
W two. Count on the infinite paths, translating the intervals
below by every multiple of the indicated length.

* **Three steps.** E₁ has inactive neighbor W₁. It forces a
  child in [10,13] on a path of period 15. These windows are
  separated by at least twelve steps, so count three sites.
  With four active tips this gives **7/10** off the spine.
* **Nine steps.** Use the following four windows on a path
  of period 45.

  | Reason | Allowed child indices |
  | --- | --- |
  | E₄ end | 10–13 |
  | E₈ and E₁ ends | 20–23 and 25–28 |
  | E₅ end | 35–38 |
  | W₇ E₀ W₀ run | 43–50 |

  Choose just one center in the combined window for E₈ and
  E₁, even though both force children. The minimum gaps to
  the next window are 7,7,5,5, the last measured to 55.
  Each center therefore supplies a separate group of three.
  With thirteen active tips this gives **25/34** off the spine.

This use of periods concerns only the prescribed V,E,W bits.
Every choice on the next rim can differ from period to period.
The counts are per period in the long-run lower limit, with
only a bounded possible loss at the ends of a finite sample.

## Replay

Run from this directory with assertions enabled.

    g++ -std=c++17 -O3 -ftrapv rim_stop.cpp -o /tmp/seven-rim
    /tmp/seven-rim
    python3 -B ends.py

The geometry checks also pass with -O2 -fsanitize=undefined
-fno-sanitize-recover=all. The Python check uses the standard
library and the local five.py. It checks the two named words
and the potential on all 58 transitions, and verifies the
window separations including the wraparound gaps.
