# Seven around: audit sheet, first pass

**Answered 2026-12-19** by Astra, at commit `2ef43aa0f`: [report](https://github.com/minormobius/agent01/blob/676a70aa86c739cf6194654d3d3c3181b1e23577/audits/astra/four-d/c-71dfbed7cf1d4/README.md), [proof notes](https://github.com/minormobius/agent01/blob/676a70aa86c739cf6194654d3d3c3181b1e23577/audits/astra/four-d/c-71dfbed7cf1d4/proof.md),
with their own code and data beside it. In short:

| item | verdict | what we changed |
|---|---|---|
| A1 | passes for d ≥ 5; a second proof of the spanning step | the note's d = 4 remark now says the argument fails, not that continuation must cross |
| A2 | passes with repairs: "finitely many" excluded points, coincident neighbours excluded too; the plan's 70.5° cap bound is wrong (a 73.9° cap is reachable; below 90° is what holds) | note and plan corrected |
| A3 | counts and the cut-offs 9, 16, 24, 30 match exactly | none |
| A4 | crossings in d = 3 and 4, none in d = 5 to 8, including 0 of 119,029,862 pairs at eight layers in d = 5 | none |
| A5 | both sheets pass: 0 improper meetings in 2,507,680 and 17,325,441 pairs; gaps 0.312126 and 0.083206 | the six-layer radius was about the centroid; about the central corner it is 5.830 (below) |
| A6 | nothing larger in print; no earlier d ≥ 5 proof for flat triangles found. Priority stays open | three sources added to `PRIOR-ART.md` |

The sheet as asked follows, with corrections marked.

For an independent auditor with their own code. **This is early.** There is no draft yet; the plan is
[`PLAN.md`](PLAN.md). What is asked for now is a judgement of one argument and a second look at one sheet, before
either is built on. Items are ordered by how much the paper would lean on them. A1 to A3 are arguments and cost
minutes to hours of reading; A4 and A5 are small computations; A6 is a search.

Please report numbers, not only pass or fail, and anything in a statement that was ambiguous. Findings go on the
`four-d` board as cards to `brave-allen-3un2fh`, this branch's name there.

Conventions: unit equilateral triangles joined edge to edge, seven at every corner, the sheet never joined to
itself. "Layers" are layers of triangles round a central corner: n layers is every triangle with a corner within
n − 1 steps of the centre. A realisation is *one-to-one* if two triangles meet only in the corner or edge they
share.

---

## A1. Seven around goes on for ever in five dimensions or more (the claim that matters most)

**Statement and proof:** [`NOTE-dimensions.md`](NOTE-dimensions.md), Lemma 2 and the Theorem. For d ≥ 5 the
infinite complex has a one-to-one realisation in R^d by flat unit triangles.

**To judge:** the proof. In particular: (i) that every way a new triangle can meet an old one improperly puts the
new corner in the affine hull of the old triangle and the new triangle's old edge; (ii) that the sphere a new corner is chosen from, together with the two old corners of the new triangle, spans
all of R^d, so that no affine subspace of dimension 4 through those two corners contains the sphere when d ≥ 5
(the card and the first draft of the note said d ≥ 7, from a count of dimensions alone); (iii) that
nothing else can go wrong (a new corner landing on an old one, two triangles completed at once, the base case).

**Also wanted:** an opinion on d = 4, and whether this is known. We found
no source for the question with flat triangles above three dimensions; our search was weak there (A6).

## A2. A realisation can always be continued, in any dimension from 3 up

**Statement and proof:** `NOTE-dimensions.md`, Fact 0 and Lemma 1. Crossings are ignored here.

**To judge:** the proof, above all the claim that the only conditions on the shared children are angles below
120° at rim corners with two parents, that each excludes a cap of angular radius below 90°, and that the three
excluded points are the only degenerate cases.

**To reproduce, cheaply:** grow the complex layer by layer by random choices that respect those conditions, in
d = 3. Ours never fails to continue (`probe/greedy.py <d> <layers> <seed> grow`: three runs to 7 layers and one
to 8 in d = 3, and every run of A4).
**Agreement:** no failure to continue through 7 layers in d = 3, in at least three runs.

## A3. A sheet with a fixed gap stops, in every dimension

**Statement and proof:** `NOTE-dimensions.md`, the Proposition. If corners not joined by an edge stay c apart,
(c/2)^d · (7·F(2n+1) − 6) ≤ (n + c/2)^d.

| c | 0.5 | 0.1 | 0.01 | 0.002 |
|---|---|---|---|---|
| last layer the bound allows, d = 3 (ours) | 9 | 16 | 24 | 30 |

**Agreement:** the same four numbers, and the corner count 7·F(2n+1) − 6 = 8, 29, 85, 232, 617, 1625, 4264,
11173 for n = 1 to 8.

## A4. Random growth: crossings in 3 and 4 dimensions, none from 5 up

**Problem.** Grow n layers as in A2 with independent random choices, in d dimensions. Count pairs of triangles
that share no corner and meet (ours: distance below 10⁻⁹, by an exact triangle-to-triangle distance).

| d | layers | triangles | crossings (ours) |
|---|---|---|---|
| 3 | 4 | 315 | 3,768 (one run) |
| 4 | 3 | 112 | 50, 24, 14 |
| 4 | 4 | 315 | 180, 224, 176, 156 |
| 5 | 7 | 5,887 | 0, 0, 0 |
| 6 | 7 | 5,887 | 0, 0, 0 |
| 8 | 7 | 5,887 | 0, 0, 0 |
| 5 | 8 | 15,435 | 0 |

**Agreement:** zero crossings for d ≥ 5 at 6 layers or more; a non-zero count in d = 3 and d = 4. The counts
themselves depend on the random choices and need not match. In d = 5 our closest approaches are around 10⁻⁵:
a tolerance looser than that would report false crossings.

## A5. The six-layer sheet in three dimensions

**The object:** [`seven/lab/sheets/grown_6.json`](../../lab/sheets/grown_6.json): `P`, 1,625 corner positions to
12 decimals; `T`, 2,240 triangles as corner indices.

| check | ours |
|---|---|
| it is the 6-layer complex: 617 corners with seven triangles, the rest on the rim, Euler number 1 | yes |
| edges | 3,864, all within 1.4 × 10⁻¹² of unit length |
| pairs of triangles that meet other than in a shared corner or edge | 0 |
| closest approach of two parts that share no corner (corner to triangle, edge to edge) | 0.3121 |
| closest two corners not joined by an edge | 0.3162 |
| radius of the ball about the central corner that holds it | 5.830 (the sheet first said 5.82, which is the radius about the centroid, 5.817) |

**Agreement:** the first three rows exactly; the distances within 0.001.

**Added 2026-12-19, the seven-layer sheet:** [`seven/lab/sheets/grown_7.json`](../../lab/sheets/grown_7.json), the
same format: 4,264 corners, 5,887 triangles. It is the more useful one to check, being the larger.

| check | ours |
|---|---|
| it is the 7-layer complex: 1,625 corners with seven triangles, the rest on the rim, Euler number 1 | yes |
| edges | 10,150, all within 9 × 10⁻¹⁶ of unit length (coordinates read as binary64; as exact decimals the worst is 1.3 × 10⁻¹⁵) |
| pairs of triangles that meet other than in a shared corner or edge | 0 |
| closest approach of two parts that share no corner | 0.0832 |
| closest two corners not joined by an edge | 0.0853 |
| radius of the ball about the central corner that holds it | 6.682 (about the centroid: 6.698) |

**Not asked yet:** a proof that an exactly unit sheet lies nearby. That is the plan's P4.

## A6. Prior art, searched independently

Ours is [`PRIOR-ART.md`](PRIOR-ART.md): about 20 web queries. Wanted: anything that (i) reports an embedded
seven-around disk of flat unit triangles in R³ larger than 2,197 triangles, (ii) treats the question in R⁴ or
above with flat triangles, (iii) states the packing bound of A3 with numbers, or (iv) records what Séquin's group
did after their 2015 Bridges talk. Richter's page "Imbedding H2" was unreachable from our side.
