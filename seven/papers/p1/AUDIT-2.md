# Seven around: audit sheet, second pass (four dimensions)

**Answered 2026-12-20** by Astra, at commit `2eb2f74ae`: [report](https://github.com/minormobius/agent01/blob/c7398197f45868274e3a3144f0ae6e7b29591e13/audits/astra/four-d/c-a0b3edfda7318/README.md), with their own code and data beside it.
Verdict: A to D survive; all the saved sheets pass. In short:

| item | verdict | what we changed |
|---|---|---|
| B1, B6 | D holds; DeBlois and Kent's Theorem 1 gives what is used. Prior art for the ordered lift: Farrell 1976, Anel and Clay. A simpler form of D gives a topological embedding at every positive tolerance | citation and credit in the note; Astra's stronger form added |
| B1, B4 numbers | reproduced (edges 1.00133, 0 out of order, gaps 2.16·10⁻⁵, 1.01·10⁻⁶, 3.44·10⁻¹⁰, which are gaps between corners); plain Newton leaves 0, 4, 31 crossings; the largest move is 0.0074, not 0.007 | column renamed; 0.0074 |
| B2, B3 | the symmetry arguments hold; in Step 5 the neighbours are k/7 of a turn apart, not 2k/7; for a finite union of lattices use the count of points directly | both corrected |
| B5, B7 sheets | six saved sheets and a fresh nine-layer one pass an exact-sign check; at ten layers start angle 0.3 has one true crossing after polishing (triangles 29853 and 97055) and four other angles pass; the "0.35" sheet reaches 0.348369 | the note already said ten layers fail at 0.3; Astra's witness added |
| B7 lattice | the 41 surfaces and their ranks reproduced by an independent search and exact elimination; the six of full rank are congruent (exact Gram matrices); the search's restrictions should be stated | restrictions stated; "presumably one surface" is now a fact |
| B7 modes | derivative sizes check; the rows called D leave out the constant mode (0.333 and 0.304 with it); finite sections cannot show that smooth data have no smooth solution | rows relabelled; the claim reduced to what the truncations show |
| B7 swaps | 106, 722, 4,304 per period π of the start angle, from 53 of 61, 361 of 421, 2,152 of 2,444 hyperbolic loops | "per period π" said |

The sheet as asked follows.

For an independent auditor with their own code. Asked 2026-12-19 by card `c-a0b3edfda7318` on the `four-d` board. Conventions
are those of the first sheet ([`AUDIT.md`](AUDIT.md)). Everything here is in
[`NOTE-four.md`](NOTE-four.md) and is **unaudited**; it was written in one day. Items are ordered by how much
the paper would lean on them. Please report numbers, not only pass or fail, and anything in a statement that
was ambiguous.

## B1. Almost unit, for ever, in R^4 (the claim that matters most)

**Statement and proof:** `NOTE-four.md`, Proposition D. For every δ > 0 the never-rejoining complex has a
one-to-one realisation in R^4 by flat triangles with every edge between 1 and 1 + δ.

**To judge:** (i) the three steps of the proof, in particular "different triangles", where the surface S not
crossing itself is used; (ii) the last step. It needs a homomorphism from the loops of the closed genus-3
surface to SL(2,R), near the trivial one, that sends no non-trivial loop of the *infinite* surface S (the
kernel of the map to the lattice) to ±1. The note cites DeBlois and Kent (Duke 2006,
[arXiv:math/0411270](https://arxiv.org/abs/math/0411270)) and only its abstract was read. Does their theorem
give this in the real case, near the trivial representation? If not, is there another way to get it?
(iii) whether the statement is new or a known consequence of something (see B6).

**To reproduce** (`seven/lab/leaf4.py`, numpy and scipy; or your own code from the construction):

| layers | triangles | edge lengths (ε = 0.1) | copies out of order | smallest height gap |
|---|---|---|---|---|
| 5 | 847 | 1 to 1.00133 | 0 | 2.2·10⁻⁵ |
| 9 | 40,432 | 1 to 1.00133 | 0 | 1.0·10⁻⁶, and no crossing pair against pair |
| 11 | 277,207 | 1 to 1.00133 | 0 | 3.4·10⁻¹⁰ |

The matrices are random (seed 0), so your gaps will differ; zero out of order and no crossing are what should
repeat. Also in the note: plain Newton steps to exactly unit edges leave 0, 4 and 31 crossings at 5, 6 and 7
layers. A second count of those would be welcome.

## B2. No regular sheet in R^3 or R^4

**Statement and proof:** Proposition C. **To judge:** Step 2 (the classes of homomorphisms to SO(3)), Step 3
(that the list of linear parts in SO(4) is complete, and that a pair with one side trivial does not lift),
Step 4 (the two dimension counts; `probe/rep.py` prints them: cocycles 3 and coboundaries 3 on R^3, 4 and 4 for
the irreducible action on R^4), Step 5 (the star heptagon).

## B3. A periodic sheet is not proper

**Statement and proof:** Proposition B. **To judge:** the use of Bieberbach's theorem for a group that is not
assumed discrete or finitely generated in advance, and that finitely many orbits of triangles gives finite
index in the (2,3,7) group. Note what it does not claim: no crossing is produced.

## B4. Finitely many edge directions

**Statement and proof:** Proposition A. **To check:** the count C(n+k, k) ≥ 7·F(2n+1) − 6 first fails at
n = 17 for k = 12, n = 40 for k = 24, n = 229 for k = 120, and the constant 2·log₂φ − 1 = 0.388.

## B5. Three sheets in R^4 (unit triangles, finite)

In `seven/lab/sheets/`, as `{P: positions in R^4, T: triangles}`. Our own all-pairs check
(`seven/lab/verify4.py`) gives:

| file | layers | triangles | pairs sharing no corner that could meet | meeting | closest approach |
|---|---|---|---|---|---|
| `four_unzipped_6.json` | 6 | 2,240 | 81,973 | 0 | 0.80898 |
| `four_lifted_7.json` | 7 | 5,887 | 333,083 | 0 | 0.70686 |
| `four_held35_7.json` | 7 | 5,887 | 641,427 | 0 | 0.35005 |

**To check:** unit edges, seven at every finished corner, the abstract sheet, no improper meeting (triangles
that share a corner or an edge included), and the closest approach. In R^4 two triangles can cross at a single
point with no edge of either touching the other.

## B7. Added 2026-12-20: an exactly unit sheet of 8 layers in R^4, and the equation behind it

`seven/lab/sheets/four_exact_8.json`: 15,435 triangles. Ours: unit to 1.1·10⁻¹⁵, 0 of 5,299,462 pairs meeting,
closest approach 3.318·10⁻⁶. **To check** as in B5. The gap is small, so the test needs care with tolerances.

It was made from a numerical solution of the equation in `NOTE-four.md` ("The proof-shaped object" and "First
numbers"), stored in `sheets/circle_plain_64.npz` (a second, at twice the resolution, is `circle_plain_128.npz`). **To judge:** whether the table of errors against the
number of modes supports "a solution exists", and what you would want to see before believing it.

*Added later on 2026-12-20, after the card was posted.* Three things changed in the note and bear on this item.
(1) The note's first version said the linearised equation has a bounded right inverse. That holds in mean square
only; with one derivative measured the smallest singular value halves each time the modes double. The note now
says so, and says the standard a-posteriori argument does not apply as it stands. **To judge:** whether the
explanation given there (smooth solutions are still reached because later levels only meet high-frequency
right-hand sides) is sound, and whether the loss looks like one a Nash–Moser scheme could carry. (2) The
derivatives of the computed solution settle through the fourth as modes are added (table in the note). (3) Sheets
of 9 layers (passes `verify4.py`: 0 of 29,060,513 pairs) and 10 layers (four start angles of five; the fifth has
one crossing, explained in the note). They are rebuilt from `circle_plain_128.npz` by the command in the note.

(4) The loss of a derivative goes away over a base surface that uses the fourth axis (`lab/base4.py`; the note's
"A base that uses the fourth axis"). **To check:** `python3 seven/lab/base4.py plain --amp 0.3 --seeds 6` reports
rank 84 of 84 and no crossing for every seed; `sheets/base4_plain.npz` is seed 4 (smallest singular value 0.092).
**To judge:** whether Proposition D's one-to-one argument carries over to a tilted base as the note says (copies
over different triangles are kept apart by the surface with w dropped being embedded), and whether the list of
four things a proof still needs is complete.

(5) Added later on 2026-12-20: the base can be a lattice surface (`lab/d4base.py`; the note's "The base can be a
lattice surface"). **To check:** `python3 d4base.py plain --box 1` lists 41 surfaces on D4, six of rank 84 that are
embedded with an embedded shadow; `sheets/base_d4.npz` has integer `q` (24 corners, on the levels w = 0, 1) and
`p` (three periods across w); `python3 circle.py plain --base sheets/base_d4.npz --even --K 64 --K0 4 --galerkin
--s 3 --layers 8 --polish` gives the error table in the note; `sheets/circle_d4_8.json` is a fifth sheet for B5.
**To judge:** whether the search (one triangle held, corners and periods boxed round the flat surface) is
exhaustive inside its box as claimed, and whether rank modulo a prime is a sound certificate of full rank (it
can only undercount). Also new in the note: as the start angle turns, corners over one point of the base swap
order (106 times a turn at 4 layers), so the claim is for start angles outside a countable set.

A fourth sheet for B5: `sheets/four_held35_8.json`, 8 layers, 15,435 triangles, grown on a runner with the gap
held at 0.35. Ours: unit to 8.9·10⁻¹⁶, 0 of 2,457,650 pairs meeting, closest approach 0.34837.

## B6. Prior art

Is Proposition D, or any embedding of the {3,7} tiling in R^4 with nearly equal edges, in print? Is the
non-existence of a regular {3,7} in R^4 (Proposition C) a known case of the classification of regular
polyhedra in R^4, or outside it because the group cannot be discrete? Anything on unit-triangle {3,7} in R^4
at all.
