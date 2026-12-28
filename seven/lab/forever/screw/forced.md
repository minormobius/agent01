# At least 14/23 of the binary mass is off the flat zigzag

28 December 2026 · Computer-assisted proof draft for independent review

[Follow-up · both five-tip runs force children, 5/8 off the spine](five.md) ·
[Direction certificate](forced.cpp) · [Second ring](rim_stop.cpp) ·
[Counting certificate](forced.py) · [Tip heights and selection](records.md) ·
[Gap law](scales.md) · [Two slow tips in a finite example](two_still.md)

## Result

In the **D = 0** comparison law of [scales §3](scales.md#3-zero-d),
conditional on the presence of the lone flat zigzag, we have

    Pr(root off the spine) ≥ 14/23 = 60.8695…%.

This improves the earlier **one half**. The same estimate holds
after the [upward selection](records.md#3-selecting-the-active-classes).
It also holds unconditionally if states with no line count off
the spine. A binary weight is one at an active site and zero
otherwise. Every inactive site has speed ratio zero to **each**
active site. Active sites may move on different scales.

There are two gains. The first ring alone gives **4/7**. Certain
sequences of active tips then force motion into the second ring.
The shape has period three along the spine. Nothing here requires
periodicity of the motions or of the active sites.

These are bounds on where the mass is. They do not prove positivity
of the signed local scores or exclude the infinite sheet. The
positive-exponent law has different weights.

## 1. A single slow tip forces two signed projections

Use the [five rays](spokes.md#1-the-two-normals-to-compare)
a,w,e,t,b at Vᵢ. The W tips Wᵢ,Wᵢ₋₂ on w,t sit over the two
edges to Vᵢ₊₂,Vᵢ₋₂ respectively. The tip Eᵢ on e has only one
spine parent. Normalize the motion to a unit U with the common
comparison sign. Put σ = sign(n·e) as in [isolated §1](isolated.md#1-which-side-contains-the-tips).
We obtain

    |e·U| + max(0, σ a·U) > 1/10,
    |t·U| + max(0, σ a·U) > 1/10,                             (1)

and the reflected inequalities with b in place of a and w in
place of t. Thus whenever E has relative speed at most 0.10,
**all four** outgoing spine products have the strict sign.
This holds at any exponent, regardless of the two W speeds.
When a W has relative speed at most 0.10 it forces the two
projections on the **other** spine ray.

For example E of zero relative speed gives all four neighbors
speed above 0.10, as well as the stronger bound for one pair
in [records §2](records.md#2-propagation-and-a-converse).
Two sites with E at or below the 0.10 cutoff cannot share a
spine edge. Indeed use the mean of the two oriented edge vectors,
which has equal products with both actual displacements. Its
outgoing versions give opposite products. The order and σ are
common throughout the line by [isolated §3](isolated.md#3-isolation-including-unequal-scales).
This works even across different speed scales.

### Certificate for (1)

Use σ = +1 by reflecting the shape in the central plane if
necessary, and reversing the reflected U in that case. For the
other end exchange a,b and w,t by reversing the link and reflecting
the planar coordinates. Use the two shape variables, intervals
for z = w·t and formula for e in [the height proof](records.md#heights-of-the-two-shared-tips).
Set n = b×a/(√3/2). For v = e or t, use seven vectors

    v, a, −3n, −3(a×w), −3(w×e), −3(e×t), −3(t×b).

Take the absolute product with the first and add positive parts
of products with the other six. By one-sidedness the last five
vanish at U. The checker proves the sum exceeds 1/10 for every
unit direction before imposing one-sidedness.

Here and in §3, enclose real numbers between integer multiples
of 10⁻⁸. Multiplication rounds out by a grid step in both
directions. Inverses use positive denominators. The only use of
floating point is a square-root guess whose bracketing squares
are checked as integers. As in [adjacent §2](adjacent.md#removing-the-direction-variable)
choose grid representatives at scale 10⁻⁵, adding the sum of
the vector errors in 1-norm to the target. The planes of zero
product cut space into pointed cones since the checker verifies
three independent grid vectors. The function is linear on each
cone. Test both rays of every nonzero pairwise cross product
against the increased target times the norm, using integer squares.
This covers every extreme ray. Addition and the triangle inequality
give the result on the cone. Bisect unresolved shape boxes.

## 2. The count before inspecting any children

Write V, E, W for the probabilities that the active root lies on
the spine, at an unshared tip or at a shared tip respectively.
Use [binary reversal](scales.md#4-marking-reversibility-and-full-payments)
for bounded transfers between active vertices. As usual this
follows by summing over fixed flag changes to bounded distance,
with all seven markings at the target and dividing by seven.
The sum identifies expected amounts sent and received.

* At an active spine site with inactive E, all four spine neighbors
  are active by (1). None has inactive E. Each of these neighbors
  can see at most two senders since indices at separation one or
  two cannot both send. Hence at most V/3 of the probability is at
  such senders, giving E ≥ 2V/3.
* At least one W is active by [spokes](spokes.md). Let T be the
  mass of spine sites with just one active W. Each sends to its
  active W. Two such senders cannot share this W, since (1) forces
  both outgoing projections along the shared base to have the
  strict sign. Thus W ≥ T. Counting all incidences to active W
  gives 2W ≥ T + 2(V−T), whence W ≥ 2V/3.

Already 1−V ≥ E+W ≥ 4V/3. We next count some second-ring
sites as well.

## 3. When a run of active tips needs a child

On each parity the first rim has the order

    … Eᵢ Wᵢ Eᵢ₊₂ Wᵢ₊₂ Eᵢ₊₄ Wᵢ₊₄ …

A child is a neighbor on the next rim. Each W has three children,
each E four. At each end of the child list one child is shared with
the adjoining rim neighbor, as in [the collar construction](credit.md#2-a-flow-on-the-whole-tiling).
A run means consecutive active tips, with any stated inactive
boundary tips included only as delimiters.

Here are the three geometric tests. They apply in either direction.

1. A run **W E W** bounded by two inactive E tips has an active
   child among the children of the three tips.
2. A run of **four** bounded by two inactive tips has an active
   child among the children of the four tips.
3. Start at an inactive E and proceed through **W E W E**, all
   active. If all children of these four are inactive, there is
   only **one possible directed start** in the entire state,
   specified by the starting E index modulo three and the direction
   of travel. Multiple occurrences with this same start are allowed.
   No condition on the tip following these four is needed.

### Equatorial rays

At an active tip every ray to an inactive neighbor is perpendicular
to its unit displacement by the mean-edge equation. The seven-star
is ordinary by [uniqueness](one_line.md). Its cyclic face normals
have nonnegative products with one choice of the displacement
sign, by [local order](cuts.md#1-local-order) and the
[corner estimate](hinges.md#1-moving-in-from-a-corner).
Thus consecutive perpendicular rays turn by **60° in one common
direction** around that displacement. Indeed their products are
1/2 and their cross products are parallel to the displacement
with norm √3/2. In particular three steps give opposite rays.
This argument at each active tip uses its own speed normalization.

Write consecutive positions along one rim as

    K   A   B   C   L   J
    E   W   E   W   E   W

where K is inactive. Suppose A,B,C are active, with all their
children inactive. Let X,Y,Z be the shared children on AB, BC,
CL. At A, the ray to K and the three rays to the children give
three steps from K to X. At B the four children give three steps
from X to Y. Hence

    X = 2A−K,    Y = 2B−X.
    v = A−K,    b = B−A,    r = C−B,    l = L−C,    d = J−L,
    x = Y−B = b−v,          a = Y−C = x−r.

The letters a,b in this section are local to the rim calculation.
All seven differences v,b,r,l,d,x,a are unit. In particular
v·b = x·r = 1/2. If L is inactive, the ray at C to L is opposite
the ray to Y, giving **a = −l**. The three-variable check below
excludes this, proving test 1.

For tests 2 and 3 assume L active and all its children inactive.
Write z = Z−C. At C the three children span 120°, so a·z = −1/2.
Also l·z = 1/2. Orient the link from L to Z then through the
children to Y. The normal for the two equatorial steps is along
z×a. The face from L to Z gives

    0 ≤ (z×a)·(l×z) = −1/4 − a·l.                            (2)

If J is inactive, the four children at L followed by J give four
steps from Z to J with angle 240°. Put y = l·d. Thus

    d·(z−l) = −1/2,      j = d·z = y−1/2.

In the order Z,C,spine parent,J,remaining children back to Z,
the normal for the four equatorial steps is along −d×(z−l).
Taking the product with (z−l)×(−l) gives 1/4−y ≥ 0.
Also y ≥ −1/2 since j ≥ −1. The three vectors a,l,d projected
perpendicular to z have Gram matrix

    [ 3/4    u      p   ]      u = a·l + 1/4
    [  u    3/4     q   ]      p = a·d + j/2
    [  p     q    1−j²  ]      q = y/2 + 1/4.

Its determinant vanishes and its entries are in [−1,1]. The
check excludes these constraints, proving test 2. A run starting
on E is read backwards in this argument.

### Checking all three flap angles

By the [first-ring return](returns.md#5-the-entire-first-ring-repeats)
the three spine labels can be placed at

    P₀ = (0,0,0),   P₁ = (1,0,0),   P₂ = (1/2,√3/2,0).

Label them so the chosen rim direction traverses labels 0,2,1.
Write Rᵢ for the W over PᵢPᵢ₊₁ and Tᵢ for E at Pᵢ, subscripts
modulo three. Thus K,A,B,C,L,J are T₀,R₂,T₂,R₁,T₁,R₀. Reflect
the heights to be positive if necessary. With M the midpoint of
PᵢPᵢ₊₁,

    Rᵢ = M + (M−Pᵢ₊₂) cos αᵢ + (0,0,√3/2) sin αᵢ,

where 0 ≤ αᵢ ≤ π/2 by the flap and common-side results. At Pᵢ
use w = Rᵢ₋₁−Pᵢ and t = Rᵢ−Pᵢ to recover Tᵢ−Pᵢ as in
[records §1](records.md#1-height-of-e). Intersect its height
with [0.816,1]. All possible positions are covered by the three
half-angle tangents in [0,1].

For test 3 require the first two unit conditions v·b = x·r = 1/2
and (2) at the specified start. For a second start require only
the first two unit conditions with the new letters. The other
five directed starts have label and label step

    (1,−1), (2,−1), (0,+1), (1,+1), (2,+1).

The same shape box must support both. All five checks exclude
this. The shape repeats between the two parity paths too, since
the shift by three interchanges them. Only the positions are
identified here. The activity bits at distinct occurrences are
kept separate.

## 4. Counting with the second ring

Choose increasing indices so that any start in test 3 with no
active child points forward and starts at E of index 0 modulo
three. If there is no such start, any orientation and phase will
do. To avoid distinguishing a root, use the uniform choice on
the finite set of valid orientation and phase assignments.
This commutes with flag changes and preserves reversal.

Process indices in increasing order, appending Eᵢ then Wᵢ on
their parity. At position i put a mark for either of these events.

* Eᵢ is inactive and the preceding active run on its rim has
  length at least three. It ends on W. At length three use
  test 1. At greater lengths read the last four tips backwards
  from Eᵢ. Test 3 forces a child since this is the reverse
  direction. The argument includes an infinite preceding run.
* Wᵢ is inactive and the preceding active run has length four,
  or length six with i nonzero modulo three. At four use test 2.
  At six the run starts at Wᵢ₋₆ after an inactive Eᵢ₋₆. Its
  first four must have an active child by the phase in test 3.

Every mark can be assigned to one active second-ring child
within bounded distance, for example the first in rim order among
the witnesses in the indicated test. No two marks use the same
run. Distinct runs are separated by an inactive site and a child
touches at most two consecutive rim sites, so the assignments
are injective.

### Finite count

In this paragraph use lower-case letters for bits at index i,

    v = active Vᵢ,   e = active Eᵢ,   l = active Wᵢ₋₂,   w = active Wᵢ.

If v is one, l or w must be one. Add flags A,B as follows.

    A = v and (not e or not l),      B = v and (not e or not w).

By (1) flag A forces active targets at i−1,i+2 with flag B
absent at each. Flag B forces active targets at i−2,i+1 with
flag A absent. Both checks are made on every edge. Consecutive
indices have the earlier B opposite the later A. Indices two
apart have the earlier A opposite the later B. These constraints
use no converse.

Record also the length of the active suffix through Wᵢ on the
current parity, clipped at seven. A state before index i consists
of the last two augmented letters and i modulo three. A transition
appends the new letter, with l matching w two steps back. Update
the suffix from that same parity, first through e then w. This
gives exactly the marks above. Let cᵢ = e+w plus the mark, and
vᵢ = v. Over all 6,828 states and 27,261 transitions the integer
checker finds a potential h in [−22,0] satisfying

    9cᵢ − 14vᵢ ≥ hᵢ₊₁ − hᵢ.                                 (3)

It starts all entries at zero, repeatedly lowers an upper bound
on the successor, then independently verifies (3) on every edge.
Unreachable states cause no problem.

### Averaging despite inactive indices

There is no assumption of uniform sampling along the spine.
Subtract the constant potential of the all-zero letters, which
is the same in all three phases by the zero-cost cycle. Now hᵢ
vanishes unless an active spine or first-rim site occurs within
a fixed distance of i. The suffix lengths are clipped, so only
a bounded window is needed to witness a nonzero letter.

Allocate each inequality (3) to a nearby active site, say the
first active site in a fixed ordered window large enough to
support all four terms, omitting all-zero windows. Each active
site gets only boundedly many inequalities. Move each occurrence
of hᵢ to the same nearby active representative chosen for that
potential in both inequalities. The terms cancel there. Move
each bit and each mark to its actual active site or assigned
child. These are bounded signed transfers between active sites,
so all preserve expectations by binary reversal. Consequently

    14 Pr(on spine) ≤ 9 Pr(off spine),

which proves the result. In fact only the first two rings were
used to receive the right side.

## A nine-step obstruction to improving this count alone

The finite counting problem attains equality on the following
word, repeated with period nine. Column zero has phase zero.

    i     0 1 2 3 4 5 6 7 8
    V     1 1 1 1 1 1 1 1 1
    E     1 1 0 1 1 1 1 0 1
    W     1 1 0 1 1 0 1 1 0

There are seven E and six W. The remaining unit comes from the
run W₇ E₀ W₀ between inactive E₇ and E₂, writing indices modulo
nine. Each parity path also has two runs of the form E W E W E
per cycle, starting at indices 4 and 1 modulo nine. Neither
five-tip run gets a mark. The replay verifies the entire cycle,
including the suffix states. Summing a proposed stronger
potential bound along it would give a contradiction.

This gives a concrete target for a further geometric test.
The word satisfies the counting rules. We have no realization
of it by a compatible motion, and it need not be the only
cycle attaining equality.

## Replay

In this directory with assertions enabled run

    g++ -std=c++17 -O3 -ftrapv forced.cpp -o /tmp/seven-forced
    /tmp/seven-forced
    g++ -std=c++17 -O3 -ftrapv rim_stop.cpp -o /tmp/seven-rim
    /tmp/seven-rim
    python3 -BS forced.py

The first checker uses signed 128-bit integers for the final
squared tests. It gives 327,227 and 144,678 splits for E and W.
The second uses cyclic bisection of the three variables. In order
of tests 1, 2 and the five starts of test 3 it gives 518, 44,881,
11,744, 6,780, 9,096, 6,667 and 82,799 splits. Both programs also
pass with undefined-behavior sanitization. The last check takes
20 passes with Python 3.10 or later and no packages.
