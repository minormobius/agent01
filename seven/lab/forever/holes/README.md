# Exact layers around two holes

30 December 2026. Computer-assisted proof, not yet read by anyone else. It grew out of the question in [squeeze](../squeeze/README.md).

**Result.** There is a piece B of unit triangles in ordinary space with two holes, 42 corners and 56 triangles, in which every corner on the loops round the holes has all its seven triangles. Unrolled round both holes, it becomes an endless piece of the {3,7} tiling that branches like a tree. That endless piece has a one-to-one placement with **exactly unit edges**, arbitrarily close to B, and its layers pile up on B.

So exact edges allow layers to pile up on a surface whose loops **do not commute**. This is the one case still open for a whole sheet (gaps with a nonabelian stabilizer). Earlier examples of it had edges only nearly equal to one.

**It does not give a whole sheet.** The corners on the rims are not finished. Each corner of the small rings in the holes has three triangles of seven.

## The piece

Take the flat grid of unit triangles and **remove every seventh point**. Every point left has lost exactly one neighbour. It keeps four triangles and borders one hexagonal hole. Now put a wavy ring of six points in each hole:

- at distance ρ = (4√3 − 6)/6 = 0.155 from the middle, half a step round from the corners of the hole;
- in turn at height +h and −h, with h² = √3ρ − ρ², h = 0.494.

All edges are exactly 1, and every grid point has 4 + 3 = 7 triangles. Seen from above nothing overlaps. B is the part of this pattern round two neighbouring holes, bent a little, because in a flat grid the edge lengths depend on each other.

**Straight up is a motion that keeps every edge**, and it moves every face to its own side, because B is a graph over the plane. This is the fourth dimension of paper 1 brought down to three: a direction that serves the whole surface at once. It exists here because B has open rims.

## Theorem

For every ε > 0 there is a one-to-one placement of the universal cover B̃ of B, with exactly unit edges and flat triangles, within ε of B. B̃ is a connected and simply connected part of the {3,7} tiling. The placement comes arbitrarily close to B itself on every finite part, infinitely often, and the group of loops that B closes is free on two letters.

*Proof.* The finite facts are checked exactly by [check.py](check.py).

**B̃ is part of the tiling.** Every inner corner has seven faces, every rim corner at most four. Add the missing faces at all rim corners of B̃. The new rim corners have at most three faces, so with hyperbolic triangles of angle 2π/7 all angles on the rim are below π. The result is simply connected with convex rim, so it lies one-to-one in the hyperbolic plane.

**Cuts.** Cut B along two paths of three corners, one from each hole to the outer rim. The cut piece is a disk. Hold the six corners on the cuts. The checker shows that the equations of all other edges are still independent. So for small numbers δ₁, δ₂ there is a smooth solution of this problem: the corners on the cuts are held, but every edge that reaches cut k from the left sees its corners higher by δₖ. All these edges are exactly 1. Call the shift of corner a from its place Ψₐ(δ₁, δ₂), with Ψₐ(0, 0) = 0.

**Layers.** Let g₁, g₂ be increasing maps of the interval [0, 1], within η of the identity together with their derivatives. For each height t between 0 and 1 place one copy of the cut disk: corner a at

    B_a + εt·(up) + Ψₐ(ε(g₁(t) − t), ε(g₂(t) − t)),    Ψ = 0 on the cuts.

Join the left side of cut k of copy t to the cut in copy gₖ(t). The places agree by construction, and all edges are 1.

**Nothing meets.** Let N be the space of all these copies, joined in this way. Over the star of a corner c of B it is the product of the star and a line, with the height s at c as coordinate. There the map to space is (x, s) ↦ B(x) + εs·(up) plus an error whose rate of change is O(η) in both x and εs. Without the error the map is one-to-one with a bounded inverse, as B is a graph with no overlaps over that star. So for small η and ε it stays one-to-one. Faces with no common corner are apart when seen from above, and stay so.

**Choice of the maps.** Two matrices that generate a free group exist arbitrarily near the identity. Lifted to the line they move points by a bounded small amount, and with t = 1/2 + arctan(x)/π they become maps of [0, 1] of the kind needed. Choose them without a common fixed direction. All but countably many heights t₀ are moved by every nontrivial word. The copies reached from t₀ then form B̃, placed one-to-one. The lowest limit of the orbit of t₀ is fixed by both maps, so it is 0: the copies come arbitrarily close to B, and B is closed under all loops. ∎

## What was checked

`python3 check.py`, 0.2 s, whole numbers and fractions, no packages:

| | Checked | Found |
| --- | --- | --- |
| 1 | one orientation, a disk with two holes, 12 corners with seven faces, the others at most four | rims of 6, 6 and 18 corners |
| 2 | exact unit edges near the listed points | within 10⁻¹⁰, inverse at most 51 |
| 3 | seen from above no face is turned over and no two overlap | 1,540 pairs, least margin 0.0055 |
| 4 | with both cuts held, the other edges are independent | inverse at most 57 |

It rejects seven spoiled inputs. [make.py](make.py) wrote [piece.json](piece.json); nothing in it has to be trusted.

[layers.py](layers.py) is a separate look in floating point. It builds the copies for all words up to a given length and tests every pair of triangles that come close. The sheet needs a small twist, as the proof says:

| Twist | Copies | Triangles | Close pairs | Crossings |
| --- | --- | --- | --- | --- |
| 0.003 | 53 | 2,968 | 838,401 | 0 |
| 0.01 | 53 | 2,968 | 828,707 | 0 |
| 0.03 | 53 | 2,968 | 819,333 | 0 |
| 0.1 | 53 | 2,968 | 811,055 | 1,708 |
| 0.3 | 53 | 2,968 | 748,544 | 9,436 |
| 0.02 | 161 | 9,016 | 7,584,328 | 0 |

Edges are right to 10⁻¹⁵ in all of them.

## Holes and handles

This also sharpens the count in [squeeze](../squeeze/README.md). Let A be a finite piece of a surface, with V corners and no two edges with the same ends.

- **Only holes** (A can be drawn in the plane): then A has at most 3V − 6 edges, by Euler. The count never forces a relation between the edge lengths in three dimensions, however many loops there are.
- **Handles:** a piece with Euler number χ and R corners on its rims has 3V − 3χ − R edges. Relations are forced when R < 6 − 3χ. With h handles and k holes this is R < 6h + 3k. As each rim has at least three corners, this needs a handle.

So loops alone cost nothing. Handles with short rims do. **Correction, same day:** this note went on to say that a whole sheet should pile up on a surface with holes and no handles. That was wrong as advice: a complete surface without handles piles up on itself, see [rings.md](rings.md), Theorem 2.

## What is still in the way

A whole sheet needs every corner of the limit surface finished, so each hole must be filled with ring after ring for ever.

- **Second ring:** I tried to finish the small rings as well. Shapes with exact edges and all faces moving outwards exist, but the six I found all cross themselves. With larger holes no second ring was found in about a minute per case. These are short searches and prove nothing.
- **The outer rim** is not finished either.

**Next question.** How many rings can be finished in the holes? [rings.md](rings.md) answers part of it: any number, if and only if there is an endless sheet.
