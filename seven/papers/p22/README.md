# Seven around · Paper 22

[Interactive reader](https://proofs.mino.mobi/seven/papers/p22/paper#figure) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Seven fixed sites and a returning third ring** is a research draft for independent review. The two constructions use the same seven pins from Paper 21. They have different starting positions.

* On D130 all 3,042 triangles and all 72 bridges remain. The root and 135 other sites can move while 576, 1506, 1508, 1509, 1514, 1515 and 1517 stay fixed. Sites 45 and 78 also stay fixed. Eight sites within three rings outside the five-rule set move. Holding 131 fixed too would lock the root, even after any refit within Euclidean distance 0.042 per vertex.
* On a separately fitted complete disk with 85 sites and 112 triangles, the seven pins stay fixed throughout an analytic motion. Exactly 1, 5, 14 and 22 sites on the successive rings change position between endpoints. The other 36 unpinned sites move and return to their starting positions. Disjoint simplices in each placement keep separation above 0.03. In Figure 1 choose the wide sweep and compare 931, R60 and 576.
* The short sweep in Figure 1 attains 14 returns while holding 29 sites fixed and retaining clearance above 0.03. Two limiting fits also admit arbitrarily short sweeps with 29 pins and second-order excursions at the remaining 14 quiet sites. Theorem 5 proves 14 is the minimum for these families. The lower bound also holds at the endpoints of Figure 1. The wide sweep uses 36 returns. At these limiting positions and at the endpoints of Figure 1, keeping all 43 quiet sites fixed would lock the root. The fits lose the one-sided condition for separating nearby copies. The literal five-rule flex and the infinite sheet remain open.

## Partial sixth ring

[Inspect the rim and its blocked fans](https://proofs.mino.mobi/seven/explore/#rim). Section 14 proves edge 536–329 cannot accept a new triangle anywhere along the nine original five-ring paths, even with a refit of up to 0.0001 per vertex. Section 15 refits 20 sites across rings four and five. The repair admits all 385 shared and 419 private children while retaining the seven pins and separation above 0.002. This leaves 204 vertices missing in 113 fans.

Run carry.py for the old motions and the angular coverage test in shutter.py. Run rim.py for the refitted coordinates in bridges.json, the uniform separation tests in tube.py and the 22 disjoint obstructions in remaining.py. At each of the four marks with the first five rings fixed, at least 22 new positions must change. The other 91 unfinished fans each need two children.

**Section 16 raises the lower bound to 42.** Run double.py to verify all 16 pairs of quarter circles per mark for another 49 fans. The replay checks every split and crossing in double.json and reconstructs the sets of sites used at each fan. Forty sets carry weight two, three carry weight one and every site has total weight at most two. A repair must cover all 83 units of weight. This applies separately at each mark with the refitted first five rings fixed. The viewer uses fans.json to show the sets and their weights.

**Section 17 raises the bound to 52.** The same replay runs repair.py using repair.json. It rules out changes that would force a collision with fixed neighbors. The 52-site example satisfies the inequalities alone. No placement for these changes is asserted.

## Through five rings

[Explore the extension](https://proofs.mino.mobi/seven/explore/#five). Sections 12 and 13 retain the Section 9 disk and all nine paths. Starting on ring three, every outward neighbor of a changing site changes. The counts on rings four and five are 66 and 176. These are necessary for the respective inner placements. The resulting five-ring quartet forces 462 changes on ring six. The obstruction in Section 14 explains why this particular quartet stops.

The grid in collar.json supplies the four marked placements. The script collar.py checks the order, the unit-center exclusions, the marked corrections and the rounded viewer data. The script carry.py checks the entire interval for all nine paths. Review the indicator of the quiet children in the shared case, the uniqueness ball at the marks and the coefficient bounds shared across all nine predictors.

## Three poses

Section 7 adds a new local result to the same paper. The data in `second.json` solve the equations through second order. The obstruction now occurs in the cubic term. An implicit-function reduction and three applications of Rolle’s theorem give a sharp local maximum of three distinct configurations of the 34-site core for fixed quiet positions. The 29-pin correction gives small analytic motions returning the quiet sites twice with excursions of order at most three. The separate data in `triple.json` specify three exact placements, with no connecting motion claimed for that finite example.

## Four visits

[Play the connected sweep](https://proofs.mino.mobi/seven/explore/#four). Section 8 proves that the 43 quiet sites agree at A, B, C and D. The seven pins stay put and every other quiet site moves between successive marks. The root moves over 0.180 units from A to D. The clearance stays above 0.007 throughout. The new limiting fit allows exactly four nearby core configurations as a sharp local maximum across nearby choices of the anchors. The fixed positions in the explicit example need not lie in that local neighborhood.

The search first fit the 20 selected sites within radius two together with their 21 quiet neighbors. Testing the eight forced outer attachments eliminated many inner solutions. We then varied the core while fitting the remaining faces, using a different placement for the quiet sector around the edge between local 6 and 7. Solving the third-order equations gave the seed for continuation to four separated parameter values. Polynomial interpolation of numerical corrections supplied a predictor for the connecting path.

The independent tests in `quartet.py` use `third.json` for the cubic coefficients at the limit, and `four.json` for four finite placements and the degree-25 predictor. `sweep.py` checks 121 display frames in `sweep.json` against the predictor and the lengths. Each display vertex lies within 0.000003 units of the corresponding point on the exact path. Optional regeneration with NumPy uses `python3 sweep.py --write`. Floating point rounding can differ in the last digit.

## Nine optimal choices

[Compare all nine paths](https://proofs.mino.mobi/seven/explore/#nine). Sections 9 and 10 combine a support classification with a quantitative lower bound. At the **new, smaller** quartet in `nine.json`, all nine choices carry the very same four marks. Eleven of the 14 quiet movers are compulsory at minimum size. The other three are selected together from nine possible triples. All other quiet sites stay pinned. The attainable choices at the larger quartet are local, without a claim that those longer connections can use just 14 returns.

The script `supports.py` uses 549 blocks and 250 quiet triples. For the small family through third.json, at least 14 quiet sites have maximum excursion bounded below by a common positive constant times the fourth power of the mark spacing. The nine small constructions attain this order. The pointwise version additionally requires a nearby pose, pinned H, the specified intermediate scalar and quiet excursions small compared with the spacing.

For the finite connections we interpolated numerical corrections at Chebyshev nodes after dividing out the known zeros at the marks. The polynomial data in `nine.json` and integer checks in `nine.py` and `inverse.py` replace the search for verification. The site evaluates rounded coefficients in `patterns.json`. The general verification command below compares that file. Use `python3 -S nine.py --write` to regenerate it.

### Audit and correction

Astra independently checked [the four-visit proof](https://github.com/minormobius/agent01/tree/ef7861bf204ce5a1aaf1409b67607cdf2db8e04e/audits/astra/four-d/c-ac151d9f326f0) and [the earlier results](https://github.com/minormobius/agent01/tree/ef7861bf204ce5a1aaf1409b67607cdf2db8e04e/audits/astra/four-d/c-f5bd57feba23a). The old Section 2 estimate failed at 0.014. Astra supplied a repair using restricted incidence. This draft strengthens it to 0.042 using positive edge weights and exact leading minors. Section 4 now cites the sharper inverse defect in Section 6. The weighted bound and Sections 9 and 10 are new work for review.

## Ring four

[Inspect the circumradius test](https://proofs.mino.mobi/seven/explore/#fourth). Section 11 checks all 22 selected ring-three sites. Any three of the four marked placements would force at least 22 distinct prescribed quiet children to change on ring four. In the small family their required changes reach at least second order while the inner excursions can be fourth order. The separate neighborhood argument uses 14 sites of the core. Two extending poses are an upper bound there. A single static extension is untested by this argument. Run fourth.py to check the graph, finite tolerances, limiting identities and displayed radii.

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
for script in verify22 arc minimum triple quartet sweep supports nine fourth collar carry rim double; do
  python3 -S "$script.py"
done > replay.log
diff -u replay.txt replay.log
python3 -S view.py --check
```

The first replay verifies the inherited finite frame. The thirteen Paper 22 checks use integer arithmetic for the geometric certificates. The argument from those inequalities to exact motions is in the paper. The display uses 81 numerical poses per sweep and rounded coordinates. Open [the reader](paper.html#figure) offline to inspect them. The interval proof uses contraction and separation estimates independent of these poses.

In the full research checkout, `node build.mjs --check` compares the HTML with the source and `python3 -S package.py --check` compares the archive with the input files.

## Review priorities

Check the orientation and identification of the two fixed blocks in Section 2, the contraction restricted to the range of the matrix R and the separation margin in Section 3, the 29-site restriction in Section 4 and the second-order obstruction and covering argument in Section 5. The script `minimum.py` enumerates 10,413 sets of quiet movers and tests 240 blocks in each of six placements. In Section 7 check the divided differences, the 101-row reduction, the nonzero third derivative with anchors treated as parameters, and the uniform correction of order three. The local result leaves other fits and the static infinite problem open.

In Section 8 check the fourth-order reduction at column 118, the two uses of the implicit function theorem, and the uniform correction from 32 polynomial bounds, 512 rank tests and 256 separation tests. Check the distinction between a fivefold collision and five distinct parameter values.
