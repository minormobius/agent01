# Seven 07 · Four triangles decide packing with OB fixed

30 December 2026 · Draft for independent review ·
[Integer checks](rim.py) · [Order at the shut crease](order.md) ·
[The exterior dial](dial.md)

At the shut limit H = 0, complete U and B. With OB fixed there
is **linear packing** even after completing A and adding any three
of the four remaining triangles at C. Complete C and packing is
**quadratic**, even without A complete. D can stay incomplete
throughout.

There is a quantitative reason for the restriction on OB.
With C complete, a pair beating the small-gap estimate in §1
must shorten OB in the direction of positive order on UAB.
This is a second place where that motion is forced, besides
[the positive critical angle](dial.md#1-what-is-prescribed).
We leave open the unrestricted packing count with C complete
and D incomplete.

## 1. Statements

Use the template of [order §1](order.md#1-the-disks-and-the-counts).

    h = √3/2,        k = (0,0,1),       a = (1,0,0),      b = (1/2,h,0),
    o = (1/2,y,z₀),       c = (r,(1−r)/(2h),f),        y = (w−1/4)/h,
    |o| = |c| = 1,     z₀,f > 0,       .83 ≤ w ≤ .87,     −.4 ≤ r ≤ −.365,
    e = b+c,        N = b × c,        N₀ = o × a,        N₁ = a × b.

In one common frame the six marks U,D,O,A,B,C must be within η
of 0,0,o,a,b,c respectively. Every face is an affine unit
equilateral triangle. Use these orientations and identify
only equal labels.

    UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED
    CDI CIL CLV CVS
    AOR ART ATJ AJG

The first row completes U,B. The second completes C and the
third completes A. For a copy i put wᵢ = (O−U)·(B−U) in that
copy, so |OB|² = 2−2wᵢ.

**Pair estimate.** Use the first two rows. For two disjoint
embedded copies let g₀ be the minimum distance between the two
sets, u_J the displacement of vertex J from 1 to 2 and D₄ the
maximum displacement length on U,A,B,O. Choose 2 positive on
UAB, meaning above 1 near the template centroid along k.
There are uniform constants ε,κ > 0 and K finite such that
if η ≤ ε and all unmarked displacements have length ≤ ε, then

    e·u_B ≥ κ |u_B|,                 D₄ ≥ |u_B| > 0,

and at least one of the following holds.

    g₀ ≤ K η |u_B|,                 w₂−w₁ ≥ κ D₄.                   (1)

The constants are qualitative. There is no restriction on the
rate of approach of the unmarked vertices.

**Counts.** Count embedded copies at mutual distance at least
d > 0 for small η. With a common OB length, the maximum over
packings has the following orders uniformly on the rectangle.

| Faces included | Order of the count |
| --- | --- |
| First row alone, or first and third | 1 + η/d |
| All three rows except any one face of the second | 1 + η/d |
| First and second, with or without the third | 1 + η²/d |

The lower bounds all take wᵢ exactly w. The upper bounds hold
for any common wᵢ. In the linear cases we can insist that every
copy is a translate of a single embedded disk.

## 2. What a large gap would require

Use sequences of pairs with η and all unmarked displacements
tending to zero. Pass to a common labelled limit by compactness
of the templates and the unit edge paths. Fix face comparisons
on a subsequence. UOA,UAB,UBC all have positive sign since
UA,UB stay open. A positive sign gives nonnegative limiting
normal product at each corner after normalization by that
corner's own displacement length, by the
[corner estimate](../../hinges.md#1-moving-in-from-a-corner).

### One direction of advance at B

Divide the displacements at U,A,B by their maximum length and
take limits W,W_A,W_B. Use the three bar equations as in
[dial §2](dial.md#2-limiting-comparisons-and-the-exterior-face).

    g = a/2 + 2r b,     F_A = b−a/2,     F_B = a+(2r−1)b,
    g·W = F_A·W_A + F_B·W_B.

Here F_A = (h/z₀)N₀ + (y/z₀)N₁ has nonnegative product with
W_A. If F_B·W_B ≥ 0 then g·W ≥ 0, so W = 0 by
[the forbidden cone at U](dial.md#3-the-forbidden-directions-at-u).
That exclusion uses the three old comparisons and the full
U star, allowing shut hinges. Now both normal products at A
vanish and the UA bar gives W_A = 0. The UB and AB bars and
the sign on UAB force W_B = k by normalization.

In all cases W_B ≠ 0 and e·W_B > 0. Indeed this holds for k.
In the remaining case F_B·W_B < 0, use N·W_B ≥ 0 and

    F_B = ((2r−1/2)/(3/2)) e + (hf/h²) N.

This follows by products with b and N and orthogonality to c−b.
Thus |u_U| + |u_A| = O(|u_B|) and e·u_B ≥ κ |u_B| uniformly
for sufficiently close pairs, by the same compactness argument.

### The central triangles

For a contradiction to (1) we may now take a sequence with

    g₀ / (η |u_B|) → ∞,           limsup (w₂−w₁)/D₄ ≤ 0.           (2)

We give the details of the comparison at coincident triangles.
Use height in the direction N/h of the current template.
If two faces have corresponding corners within O(η) of the
same three template points 0,b,c, and the second is higher
in the interior, at any matched corners T₁,T₂ we have

    (N/h)·(T₂−T₁) ≥ g₀ − O(η |T₂−T₁|).                           (3)

Here the two faces are in different copies. To see this, move
each corner a fraction 4|T₂−T₁| toward its own face centroid.
The difference changes by O(η |T₂−T₁|), and is shorter than
the resulting in-face clearance. The perpendicular foot is
inside the first triangle, with the same order as at the
centroid by continuity. Its distance is at least g₀. Replacing
the upward unit normal by N/h gives (3). In particular this
uses the local corner distance even if other differences are
much larger.

The comparison on BDC must be negative. Otherwise applying
(3) to UBC and BDC at B with opposite upward orders contradicts
(2). As in [order §2](order.md#2-a-putative-reversal), the
one-corner rule forces the change on BC to continue on BD at B,
then on CU at C since CD cannot shut, and on US at U. These
steps only use U,B,C complete. In particular

    E = C,     S = B,     Z = C         in the limit.

By the contact test and three-face monotonicity of that section,
in each copy we have the following increasing heights over a
fixed interior point of the limiting triangle.

    BED < BDC < UBC < UCS < USZ.

All five faces have copy 2 higher than 1 along N, since
consecutive oriented normals and comparison signs both flip.
For each consecutive pair of triangles, the two copies of the
fold give disjoint height intervals there. Indeed the intervals
cannot alternate by the transverse section argument of
[fifth §1](fifth.md#1-an-upper-bound-at-a-shut-crease).
They cannot nest because both endpoints increase from 1 to 2.
This applies separately to BC, BD and UC, using the respective
limiting edge and the same interior order. Consequently

    UBC₁ < BDC₂,        BDC₁ < BED₂,        UCS₁ < UBC₂.

In particular **BED₂ and UCS₁ are O(η) close to the template**.
Their affine heights over a fixed small disk are squeezed
between those of marked triangles, hence their slopes are
O(η) too. For BED₂ the two planes through B₂D₂ therefore
differ by angle O(η) on the nearly coincident side. The tips
E₂ and C₂ are O(η) apart since both are at radius h from
the edge midpoint. The same argument on U₁C₁ gives
|S₁−B₁| = O(η).

Apply (3) to UBC₁ and BDC₂ at U₁,D₂. We have
|D₂−U₁| = O(|u_B|). Otherwise the displacement D₂−U₁ would
be dominated by D₂−U₂ since |u_U| = O(|u_B|), and its direction
would tend to −N/h by [order (2)](order.md#2-a-putative-reversal),
contrary to (3). Now UCS₁ and BED₂ have the very same two
corners U₁,D₂. Their order cannot be opposite, by (3) and (2).
This proves the strict interleaving

    BED₁ < UCS₁ < BED₂ < UCS₂.                                    (4)

### The two exits from BC

In the limit F and V are both possible third tips on BC by
BFE and CVS. We claim

    F = V ≠ U,             N·M ≥ 0,         M = (F−b) × (c−b).      (5)

First V = U would shut CS as well as CU and CB at C. The
middle hinge CU has both ends complete and is a change,
impossible by [triples §§2–3](../../triples.md#3-the-other-end-of-the-edge).

Cut by a small fixed disk normal to the limiting BC at its
midpoint. Each copy has two disjoint arcs there, joining
BED to BFE at BE and UCS to CVS at CS. These are simple
two-segment arcs with interior joins and endpoints on the
disk circle. This follows from convergence since all incident
limiting rays have positive length before reaching another
edge. On the side toward U the four incoming ends are in
order (4), using the same height order near the edge as on
an interior disk. More explicitly, the planes tend to the
same plane and the segments exit nearly radially, so their
orders on a line transverse to that ray and on the circle
agree.

If F,V,U are distinct, the exits toward F and V are in two
disjoint short intervals away from the incoming ends. Order
(4) alternates the two destinations. Disjoint arcs in a disk
cannot realize this, since the outgoing ends would have to
appear in reverse order, with each destination occupying a
single block. If F = U the triple at B has changes on BC,BD
and none on BE by [triples §2](../../triples.md#2-what-can-happen-at-a-triple).
Thus BFE has positive comparison with limiting normal −N.
The order along the incoming interval includes

    BFE₂ < BFE₁ < BED₁ < UCS₁ < BED₂.

Here the within-copy order uses three-face monotonicity again.
The arc joining BFE₂ to BED₂ traps the incoming end UCS₁,
which has to leave toward V ≠ U. This too is impossible.

Finally suppose N·M < 0. Use the section of one actual copy
normal to its BC at the midpoint, with horizontal coordinate
toward U and vertical along the upward UBC normal. The common
limiting exit toward F = V then points strictly toward positive
horizontal coordinate since this component has sign −N·M.
Its vertical component is nonzero since F ≠ U. The CS join
is at positive height and its horizontal coordinate is little-o
of the height in absolute value. Indeed S−B is asymptotically
normal by the two unit bars to U,C, with positive sign by the
order of UCS and UBC. The same argument for E−C using B,D
puts the BE join at negative height with the same little-o
property. If the exit slopes down, CVS from CS crosses the
positive horizontal ray of UBC near the origin. If it slopes
up, BFE from BE does so. Both violate single-copy embedding,
proving (5).

## 3. The normal cone at B forces OB to shorten

Write u for the cotangent of half the exterior angle of F on
BC, using [dial §1](dial.md#1-what-is-prescribed). Then

    F = (e + 2u N)/(1+u²),        (1+u²)M = (1−u²)N − u e.

Condition (5) gives −1 ≤ u ≤ 1. With x = a−b and l = F−b
the unit spoke G−b has products 1/2 with x and l. Hence

    0 ≤ x·l + 1/2 = (r + 2hf u + u²)/(1+u²).

This excludes −1 ≤ u ≤ 0 by convexity of the numerator and
strict negativity at both endpoints, using hf ≥ √.14. Also
G ≠ U, since |F|² = 3/(1+u²) ≥ 3/2 and |G−F| = 1.
Thus BA stays open, giving the positive comparison on AGB.
BFE is positive too since BE stays open.

Let J = x × (G−b). The four products of W_B against
N₁,N,J,M are nonnegative by UAB, UBC, AGB and BFE at B.
The following strict conclusion is checked on all feasible
parameters and both tips G.

    N₀·W_B < 0.                                                   (6)

Indeed replace N₀ by its value at w = .83. If its original
product were nonnegative so would be this one, since
(W_B)_z ≥ 0 and y/z₀ increases with w. Of the five normals
including the replacement, some four span three-space with
a strictly positive dependence. Their nonnegative products
would force W_B = 0. In [rim.py](rim.py), `blocked` uses the
signed three-column minors to test rank and dependence at once.
It constructs both G−b by the common tip formula in §4, clipping
x·l + 1/2 at zero on the feasible part. In particular a double
tip is included. Only r and u need subdivision.

Now use D₄ as denominator and denote limiting normalized
displacements by T_J. If T_B = 0 then T_U = T_A = 0 by §2.
The UO,AO bars and the positive UOA comparison give T_O = N₀/h.
This gives a strictly positive limit of (w₂−w₁)/D₄, namely z₀.
Otherwise N₀·T_B < 0 by (6). As in
[dial §4](dial.md#4-how-far-the-forced-motion-persists),
the linearized bars give

    T_A = T_U + ω × a,       T_B = T_U + ω × b,
    T_O = T_U + ω × o + λ(a × o).

Put p₀ = N₀·(T_U+T_A)/2 ≥ 0 by the UOA comparisons. Then

    0 > N₀·T_B = p₀ − hy ω_x,
    0 ≤ N₀·T_O = p₀ − h²(ω_x + λ).

Since y < h, these inequalities force λ < 0. The rigid motion
cancels in the derivative of w, giving limit −h z₀ λ > 0.
This contradicts (2) and proves (1). Indeed if no uniform
constants worked we could take ε,κ ≤ 1/n and K ≥ n, then pass
to the subsequences just used.

**Packing with C complete.** Partition all unmarked positions
into a uniformly finite number of cells of diameter ≤ ε, as
in [order §5](order.md#5-packing). When wᵢ is constant, (1)
implies that in each cell the numbers e·B are separated by
at least κd/(Kη). Their range has length at most 2√3 η.
This gives the quadratic upper bound. The matching lower bound
is [the five-star family](fifth.md#2-the-family-and-its-exact-distance-law)
restricted to the stated faces. It fixes the first three faces
up to translation, hence w. As in order §5 take t² spaced by
2d/h in [η²/18,η²/9] to obtain 1 + floor(hη²/(36d)) copies.

## 4. A translated construction for every deletion

We now delete any single triangle from CDI,CIL,CLV,CVS, keeping
the entire first and third rows. There will be 19 actual faces.
The omission cuts the path D,I,L,V,S at one edge. The side
starting at S will stay still before the final translation.
The side starting at D will turn through two small angles.
At the limit both sides use pieces of one fan.

### A common limiting surface

Let rot(x,y,t) rotate y about the unit vector x by angle 2 arctan t
when x·y = 1/2 and |y| = 1. Use

    rot(x,y,t) = (y + t²(x−y) + 2t x × y)/(1+t²),
    L±(x,y) = m(x+y) ± √((1−m)/(1−(x·y)²)) (x × y),
    m = 1/(2+2x·y).

The latter are the common unit tips with product 1/2 against
each unit input. Use the template coordinates for U,O,A,B,C
and the following additional positions.

    P = o/2 − o × a,       S = rot(c,b,−20),       Z = L₋(S,P),
    G = b + rot(a−b,−b,1/2), F = b + L₊(G−b,c−b),
    R = a + rot(o−a,−a,7/2), J = a + rot(G−a,b−a,7/10),
    T = a + L₋(R−a,J−a).

Produce three more points named 1,2,3. Starting with the ordered
pair U,S, append a point i to the last pair j,k by

    i = c + rot(k−c,j−c,t),           t = −4, −5, −3/4 in order.

The limiting surface consists of seventeen triangles.

    UOA UAB UBC UCS USZ UZP UPO AGB BGF BFC
    AOR ART ATJ AJG C1S C21 C32

Take D = U, E = C at the limit. Use this table for the two
ends of the cut path.

| Omitted | I | L | V | Moving labels besides D,E,F |
| --- | --- | --- | --- | --- |
| CDI | 3 | 2 | 1 | none |
| CIL | S | 2 | 1 | I |
| CLV | S | 1 | 1 | I,L |
| CVS | S | 1 | 2 | I,L,V |

Every limiting triangle is one of the seventeen, possibly
with reversed orientation. Labels that coincide in the table
are distinct in the actual disk.

### Opening one copy

Write Q for rotation by a small positive angle α about BC,
axis b−c through C. Put D = Q(U). Obtain E by rotating C
through α about the directed axis D−B through B. Recompute
F = b + L₊(G−b,E−b). For each moving label in the last column
take its table point, rotate that point through α about S−c
through C, then apply Q. All other points stay fixed. These
are exact unit edges. In particular the first rotation of S
about S−c fixes S, so when CDI is retained its edge DI has
the original length US. The cut removes the only bar that
could connect the ends of the two different motions. All
required common tips have strictly positive radicands at zero
in this construction and persist for small α.

At α = 0 the derivatives of D,E are both −N. The moving copy
of a table point j has derivative

    (b−c) × (j−c) + (S−c) × (j−c).

The second term vanishes at S. F is the only other moving label
and has no distinct partner at its limiting position.

### Separation checks

Set v = (.30,1,.41). For each ordered pair of limiting triangles
f,g among the seventeen, the replay certifies an axis n of
length at most one with

    n·(Y−X) ≥ 0       for X in f, Y in g,       n·v > 1/200.        (7)

The first inequality is strict at all vertex pairs except
when both vertices belong to the common simplex. For identical
faces take a face normal with the correct sign. For disjoint
labels test all nine differences. With one common point use
the rays to the other corners of g and the reversed rays for f.
With a common edge do the same at one endpoint and take n
perpendicular to the edge. The integer tests in `separator`
and `along` bound the axis length by the sum of the absolute
coordinates before normalization. Midpoint computations only
suggest a direction. For an edge the suggested vector is
projected off the exact unit edge before the interval test.

Here is the extra check that the actual disks are embedded for
all sufficiently small α > 0. For any pair where distinct
vertices coincide in the limit repeat the same separation
test, replacing the v condition by

    n·(Y′−X′) > 0

at **every** such matched pair, with the derivatives just
given. The axis can differ from (7). For a single common
limiting point this separates the two actual triangles by
continuity and the strict first derivative, allowing equality
only at a literal common vertex. For a common limiting edge,
move n continuously to stay perpendicular to the corresponding
edge of the first actual triangle. Its two endpoints still have
equal products. At the matched endpoints on the second triangle
the strict derivative is unchanged because the initial difference
vanishes. The other corners stay strictly separated. For identical
limiting triangles move n as a normal of the first actual face
and apply the same reasoning at all three matches. Thus each
pair intersects exactly in its prescribed simplex, possibly empty.
Pairs with no split match already have strict separation off
that simplex at zero by (7), using the same perpendicular
adjustment for an edge. There are only finitely many pairs.

### Packing the opened disks

Translate the limiting surface by t v for t in [−η/4,η/4]
spaced by 400d. By (7) all pairs of translates are at distance
at least 2d. Use one small positive opening α throughout, so
all vertices move by less than min(d/4,η/4) before translation.
Affine interpolation gives the same error on faces. Each
resulting disk is embedded, the distances exceed d, and all
six marks fit since |v| < 2. This gives at least

    1 + floor(η/(800d))

copies with wᵢ = w. The matching upper bound 1 + 2η/d follows
by reading UBC on a line through its limiting centroid along
N, as in order §5. Restrictions give the smaller disks in
the table of §1. In particular the positive examples require
no relative flexibility between copies.

## 5. Replay and scope

    python3 -BS rim.py
    python3 -BS dial.py
    python3 -BS neighbor.py
    python3 -BS fifth.py

The first uses the outward integer intervals in neighbor.py.
It checks the cone on 20 cells, then the construction on 256
cells, including 289 ordered comparisons per cell and the
opening tests for each deletion. The others replay the old
cone, contact and packing inputs. The comparisons across shut
folds use the local results cited in order §2. No full tiling
or prescribed identifications between different disks are
assumed.
