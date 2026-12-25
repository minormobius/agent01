# Seven around · Paper 22

[Interactive reader](https://proofs.mino.mobi/seven/papers/p22/paper#figure) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Seven fixed sites and a returning third ring** is a research draft for independent review. The two constructions use the same seven pins from Paper 21. They have different starting positions.

* On D130 all 3,042 triangles and all 72 bridges remain. The root and 135 other sites can move while 576, 1506, 1508, 1509, 1514, 1515 and 1517 stay fixed. Sites 45 and 78 also stay fixed. Eight sites within three rings outside the five-rule set move. Holding 131 fixed too would lock the root, even after any refit within distance 0.014 per vertex.
* On a separately fitted complete disk with 85 sites and 112 triangles, the seven pins stay fixed throughout an analytic motion. Exactly 1, 5, 14 and 22 sites on the successive rings change position between endpoints. The other 36 unpinned sites move and return to their starting positions. Disjoint simplices in each placement keep separation above 0.03. In Figure 1 choose the wide sweep and compare 931, R60 and 576.
* The short sweep in Figure 1 attains 14 returns while holding 29 sites fixed and retaining clearance above 0.03. Two limiting fits also admit arbitrarily short sweeps with 29 pins and second-order excursions at the remaining 14 quiet sites. Theorem 5 proves 14 is the minimum for these families. The lower bound also holds at the endpoints of Figure 1. The wide sweep uses 36 returns. At these limiting positions and at the endpoints of Figure 1, keeping all 43 quiet sites fixed would lock the root. The fits lose the one-sided condition for separating nearby copies. The literal five-rule flex and the infinite sheet remain open.

## Three poses

Section 7 adds a new local result to the same paper. The data in `second.json` solve the equations through second order. The obstruction now occurs in the cubic term. An implicit-function reduction and three applications of Rolle’s theorem give a sharp local maximum of three distinct configurations of the 34-site core for fixed quiet positions. The 29-pin correction gives small analytic motions returning the quiet sites twice with excursions of order at most three. The separate data in `triple.json` specify three exact placements, with no connecting motion claimed for that finite example.

## Construction

For the original frame we varied the moving set and searched its edge derivative for a root motion, then removed sites as long as the rank and nonzero velocities survived. The result is in `refit.json`. All frame labels use Paper 21 numbering.

For the complete disk we allowed all 85 positions to change, solving simultaneously for midpoint coordinates and a scaled endpoint difference supported on the 42 selected sites. The data in `disk4.json` and the finite sweep use D130 as a seed. The other fit in `disk2.json` starts around label 0. The common labels specify roles in the disk. The 21 new sites have no constraints against remote parts of the original frame. The files `ends4.json` and `ends2.json` give larger endpoint pairs with no claim of a connecting path. For the two paths in Figure 1, each of `arc.json` and `short.json` supplies both endpoint data and a matrix used to correct a quadratic predictor.

## Reproduce the checks

Use Python 3.11 or newer with assertions enabled. Only the standard library is needed. From the unpacked archive root run `sha256sum -c SHA256SUMS`. Then from the archive or repository root run

```sh
set -e
cd seven/papers/p21
python3 -S verify21.py > replay.log
diff -u replay.txt replay.log
cd ../p22
(python3 -S verify22.py && python3 -S arc.py && python3 -S minimum.py && python3 -S triple.py) > replay.log
diff -u replay.txt replay.log
python3 -S view.py --check
```

The first replay verifies the inherited finite frame. The four Paper 22 checks use integer arithmetic for the geometric certificates. The argument from those inequalities to exact motions is in the paper. The display uses 81 numerical poses per sweep and rounded coordinates. Open [the reader](paper.html#figure) offline to inspect them. The interval proof uses contraction and separation estimates independent of these poses.

In the full research checkout, `node build.mjs --check` compares the HTML with the source and `python3 -S package.py --check` compares the archive with the input files.

## Review priorities

Check the orientation and identification of the two fixed blocks in Section 2, the contraction restricted to the range of the matrix R and the separation margin in Section 3, the 29-site restriction in Section 4 and the second-order obstruction and covering argument in Section 5. The script `minimum.py` enumerates 10,413 sets of quiet movers and tests 240 blocks in each of six placements. In Section 7 check the divided differences, the 101-row reduction, the nonzero third derivative with anchors treated as parameters, and the uniform correction of order three. The local result leaves other fits and the static infinite problem open.
