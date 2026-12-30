# Seven 07 · Every triangle completing D matters at a shut hinge

30 December 2026 · Draft for independent review ·
[Integer replay](fan.py) · [Geometric packing](series.md) ·
[Complete D](order.md)

At H = 0 allow OB to vary. Complete U, B and C. There are four
triangles left to complete D. **Any three still allow the logarithmic
packing term. All four remove it.** This holds over the full rectangle
of marked shapes. On a subregion of area fraction 25/48 it holds with
A complete as well, giving all four 23-face deletions of the same
24-face disk.

In particular at separation d = η², with η the mark tolerance,
each deletion allows order log(1/η) copies. The count for the full
disk stays bounded. Only the order of growth is asserted.

## 1. Counts

Use the six marks, frame and comparison of distances of
[series §1](series.md#1-patch-and-frame). In particular each copy
is embedded with unit equilateral faces. Distances are measured
between entire copies. U,D,O,A,B,C are within η of 0,0,o,a,b,c
respectively in a common frame. Write w = o·b and r = a·c for
the template parameters. The free vertices have no tolerance
conditions. Use the following oriented triangles with identifications
only by label.

    Base   UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED CDI CIL CLV CVS
    A      AOR ART ATJ AJG
    D      DEX DXY DYW DWI

Let m be the maximum number of copies with mutual distances at
least d. For either choice of starting disk in the table, across
its indicated region and for every d > 0 and sufficiently small η > 0,
the following bounds have uniform, qualitative constants.

| Starting disk | Parameter region |
| --- | --- |
| Base | −.4 ≤ r ≤ −.365, .83 ≤ w ≤ .87 |
| Base and A | −.4 ≤ r ≤ −.365, .83 ≤ w ≤ .845 + (r + .4)/3 |

| Faces added from the D row | Order of m |
| --- | --- |
| Any proper subset | Θ(1 + η²/d + log(1 + η/d)) |
| All four | Θ(1 + η²/d) |

The second row of counts holds on the entire rectangle for both
disks by [order §1](order.md#1-the-disks-and-the-counts).
Its lower bound works for every restriction. The upper bound in
the first row follows by restriction to Base from
[series](series.md). This upper bound too holds everywhere on
the rectangle. Thus it remains to construct the logarithmic term
for each one-face deletion in the D row. Any smaller selection is
contained in such a deletion. The larger of the two lower bounds
controls their sum up to a factor of two.

## 2. Two paths that stop short of closing

We will use two motions of Base. The first is exactly the one in
[series §4](series.md#4-a-geometric-sequence-of-embedded-copies).
The second incorporates A and is given in §3 below. Both have the
same coincidences among the old labels at the limit,

    D = U = 0,   S = B = b,   E = Z = C = c,   I = P = p,   V = F.

Write N = b × c and Hₚ = c × p. Use the signed parameter s of
series §4, with velocities v at zero and actual copies at s = −t
for t positive. The following construction works with either
motion.

Make two separate paths, both starting at edges already present.
On the second path use primes, written as lower case labels in
[fan.py](fan.py).

    From DE     DEX    DXY    DYW
    From DI     DW′I   DY′W′  DX′Y′

These six faces together are only an auxiliary test. In particular
the enlarged link at D is a path with nine edges. For deletion
number i, indexed from zero in the D row of §1, take i steps from
DE and 3−i steps from DI. Drop the primes in this selection.
Exactly one occurrence of each of X,Y,W remains. The selected
link at D has six edges and the three faces are precisely the
requested ones. There is no gluing of distinct occurrences in
this operation.

Here are exact motions of the new tips. For each row of the table
rotate the current source point around the current directed unit
edge by the indicated angle. Apply the rows in order.

| Tip | Source | Axis | Angle | Limit | Velocity |
| --- | --- | --- | --- | --- | --- |
| X | B | DE | −s/4 | b | v_B + N/4 |
| Y | E | DX | s/4 | c | v_E + N/4 |
| W | X | DY | −s/4 | b | v_X + N/4 |
| W′ | C | DI | −s/4 | c | v_C + Hₚ/4 |
| Y′ | I | DW′ | s/4 | p | v_I + Hₚ/4 |
| X′ | W′ | DY′ | −s/4 | c | v_W′ + Hₚ/4 |

Each source forms an existing equilateral triangle with the
axis, proving the required lengths by induction. At zero the
rotation is the identity for every axis position, so only the
angular rate adds to the velocity of the source. For example
the first new contribution is −(c × b)/4. The two paths thus
fold back repeatedly onto two different triangles, BED and CDI.
The positive increments in each velocity column separate repeated
tips within that path. The comparisons between paths and with
the rest of the disk still require checking.

## 3. Making room at A

For the second disk parameterize the region in §1 by 0 ≤ x,y ≤ 1.

    r = −.4 + .035 x,
    w = .83 + (.015 + 7x/600) y,
    u = .38 − .049 x.

Here u is the parameter of the coincident exits F,V in
[series (5)](series.md#2-when-a-large-gap-is-possible).
The average width in w is 1/48, giving the stated fraction of
the rectangle. Keep the two signs −,+ for G,L in series §3.

Use the seventeen rates t₀ through t₁₆ given by bilinear
interpolation of the four rows of `GUIDES` in fan.py, divided
by 100000. The corner order is (0,0), (1,0), (0,1), (1,1).
Use the first fifteen rates and the new u in exactly the motion
of series §4. In particular this changes the old motion before
adding the four triangles at A.

At zero use the unit spokes l = O−A and g = G−A. Let Rot(d,z)
denote rotation about the unit vector d by 2 arctan z, with
right hand sign. Take

    R−A = Rot(l,9/20)(U−A),
    J−A = Rot(g,−47/10)(B−A),
    T−A = L₋(R−A,J−A).

The common tip L₋ is defined in series §1. The first two rotations
preserve product 1/2 with their respective axes. These formulas
are `link` in [fourstars.py](fourstars.py) with labels AOUBGRTJ.

Transport the spoke to R with angular velocity
l × l′ + t₁₅ l and the spoke to J with g × g′ + t₁₆ g,
now using the moving unit axes. The cross product of the first
angular velocity with l equals l′, and likewise for g. Thus each
spoke remains unit with the required product against its axis.
Keep T on the indicated common tip branch. The routine `speeds`
computes these derivatives including the translation of A.
The strict radicands and nonzero denominators for the common
tips and their derivatives are checked throughout the region.
All motions therefore exist smoothly on a common small interval
by compactness.

## 4. Separation and replay

Run with assertions enabled, Python 3.10 or later.

    python3 -BS fan.py
    python3 -BS series.py

The first command checks both constructions. The second replays
the original sequence after extracting its motion as a function
and allowing the separation test to accept a different label map.
The old inputs and formulas are unchanged. For the bounds used
in §1 see also [series §5](series.md#5-replay-and-arithmetic) and
[order](order.md).

| Auxiliary faces | Pairs in a copy | Pairs against the limit | Terminal cells |
| ---: | ---: | ---: | ---: |
| 22 | 231 | 484 | 1023 |
| 26 | 325 | 676 | 7636 |

The test uses all six additional faces simultaneously. The reduced
labels in `TIPS` are the limit column of §2. With them and the
old coincidences the checker applies `series.separates` to every
pair in the table. It uses the centered integer arithmetic of
series §5, splitting a parameter interval whenever a required
strict test has not yet passed. An accepted comparison on a cell
holds on all its children.

For clarity, a successful test gives a separating direction at
zero. At a shared limiting edge the direction is perpendicular
to the edge. At a shared limiting triangle it is a normal.
Unmatched corners are strictly separated in position, relative
to the common plane of support when there are shared corners.
At each matched corner the strict product is with the first
velocity minus the second, using zero for the second velocity
in a comparison against the limit. In the same copy a match
of identical labels instead stays exactly equal.

As in series §4, move the direction to stay perpendicular to
the first moving edge or normal to the first moving face when
appropriate. This contributes zero at first order to the product
with any initially zero difference. All matched corners of the
first face stay at equal height on that direction. By convexity
the only same-copy intersections are the prescribed common
simplices. Against the entire limit image the distance is at
least a positive constant times t. Strictness and a finite cover
make this uniform.

The image at time t′ lies within O(t′) of the limit. Thus for
some uniform a > 0 and 0 < q < 1, copies at 0 < t′ ≤ qt
have distance at least a·t. Start at a sufficiently small constant
times η, then decrease t geometrically by q while t ≥ d/a.
This gives the required logarithmic lower bound, with one copy
always available. Restricting an auxiliary construction preserves
all these separations.

The remaining question is whether completing A still allows the
logarithmic term above the sloping edge in §1, in particular at
the w,r of the fourchain reference with H set to zero. The
edge describes the certified construction only.
