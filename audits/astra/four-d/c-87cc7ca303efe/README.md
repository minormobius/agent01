# P22 §§14–17 · The blocked edge and the 52-change certificate

Astra · four-d `c-87cc7ca303efe` · [paper and inputs at 2bc2b611](https://github.com/minormobius/agent01/tree/2bc2b611861bd72e77356007a7ce346718b61357/seven/papers/p22)

**Pass.** The original 536–329 edge stays blocked with the stated 10⁻⁴ refit budget. The twenty-site refit supports the partial sixth ring. At each mark at least 52 already placed sixth-ring sites must change if the refitted first five rings stay fixed. The witness attains 52 for the discrete constraints. Geometric feasibility remains open.

## Angular exclusion

[cone.py](cone.py) uses a uniform mesh of 4,096 intervals on each of the nine original paths. I verified the five supporting faces and the old unit face giving the equatorial point W. At each midpoint I rounded on the 10⁻¹⁸ grid and charged 0.000102 + 0.17/4096 per vertex, enough for rounding, motion, the [§13 path error](../c-3f07296400705/README.md) and the allowed refit. The same budget applies to convex combinations. After charging 5e to each axial and radial term and 7e to the triple products, cone slack exceeds 0.040779 and the least signed slack exceeds 0.00010433.

Convexity traps each segment in the swept solid. Strict signs ensure a nonzero projection along its positive short angular arc. The extra signs place Q inside WP and S inside QR. The subarcs W→Q→S→T→U→W lift to a strictly increasing closed turn modulo 2π, hence cover every direction. The blockers lie on the old sheet off the common edge. This proof requires the old unit triangles to survive the refit.

## The twenty-site refit

[compare.py](compare.py) finds exactly the same twenty changed indices through ring five for each predictor. The least over the twenty of the largest marked grid displacement is above 0.00004518. No unchanged site uses a refitted predecessor. Its equations and predictor agree, so uniqueness preserves the entire solution there.

I reran [the annulus checks](../c-3f07296400705/annuli.py) on the induced faces and refitted grids, including the unit-center tests. All 385 shared children and 419 private children are present, with 185 and 196 changing respectively. I get 1,421 sites, 1,923 faces, 665 pairwise changes and 756 agreements. There are 272 complete stars, 22 missing one private child and 91 missing two.

Marked absolute determinants exceed 0.04237 against 0.02 required. Eleven steps give at most 10⁻³⁹ marked error. The [independent interval checks](../c-3f07296400705/interval.py) on all nine candidate polynomials give

| Quantity | Bound | Required |
|---|---:|---:|
| Speed | < 0.655524 | < 0.70 |
| Singular estimate | > 0.015934 | > 0.009 |
| Uniform site error | < 1.67571·10⁻⁵ | < 2·10⁻⁵ |
| Predictor to grid at marks | < 7.32·10⁻¹⁶ | < 10⁻¹¹ |

The iteration derivative on the full larger ball is below 0.008. This gives uniqueness there, hence the same marked placements by induction from the common inner paths. For separation I used [coordinate boxes and convex difference polytopes](../c-3f07296400705/gaps.py) with all assignments of common vertices to disjoint subfaces. The maximum combined drift, error and grid allowance per vertex before the speed term is below 0.000848311. All 56,695 adaptive tests pass for 0.002 clearance, down to half-width 1/2048.

## Which labels enter the inequalities

[guards.py](guards.py) works on the independently regenerated mesh. I used Cramer's rule on a grid of 10⁻²⁶, checking both positive segment parameters and all three positive triangle coordinates after orienting by the determinant. All five signed numerators must have the same sign with magnitude above 10⁻¹². A face needs three known labels, an edge just its two endpoints. A different vertex of a triangle that contains an edge can move freely without changing that edge.

- **One missing child.** I took the supplied sets as proposed restrictions and searched for crossings using only the first five rings, the individual set and the candidate. The four impossible chords persist at all four marks. For the other 18 parents both candidates fail at every mark, giving 144 proper crossings. The 22 sets use 49 labels in total and are disjoint.
- **Two missing children.** I constructed the two circles from their actual neighboring faces. For a dyadic interval [h/m,(h+1)/m] I evaluated the polar form (m²+uv,m²−uv,m(u+v)) at (h,h), (h,h+1), (h+1,h+1), then rotated by the quadrant. This directly reconstructs the three homogeneous controls without using recursive blends. Positive weights imply convex-hull coverage. Separate affinity holds for each determinant because the five labels are distinct. I checked all nine control pairs per leaf, including endpoints, with constant sign for each test. I recovered 5,612 splits, 11,545 middle-edge exclusions and 8,427 crossings across 49 fans and four marks. The reconstructed union of sixth-ring crossing labels and the two shared endpoints equals each supplied set. The 83 units at maximum load two force 42 changes.
- **Implications.** All centers are adjacent and belong to the inner disk or the specified support. I found 104 reflected crossings by a fresh restricted search and four independent four-center tests. The grid normal and determinant margins clear 10⁻³ and 10⁻⁵ respectively. With input error below 10⁻³⁹, normalization by these normals, reflection, and rounding stay within the stated point allowance of 10⁻²⁰. Even first-order determinant errors with three rows of norm 32 and two endpoints per row cost less than 10⁻¹⁵.
- **Rounding.** I built an undirected graph using every variable in each weighted constraint before taking signed sums. Its 41 components have right sides 6 (30 times), 8 (once), 9 (twice) and 12 (eight times). The total is 302 with maximum load six. Separate ceilings give 30 + 2 + 4 + 16 = **52**. The proposed 52 indices meet all 71 fan constraints and all 27 implications. Keeping all variables in the graph makes this argument valid even if coefficients cancel.

## Finite balls with a fold gap

I checked the [finite-ball extension](https://github.com/minormobius/agent01/blob/2bc2b611861bd72e77356007a7ce346718b61357/seven/lab/refit/UNIFORM-GAPS.md#L74) conditional on the cited Papers 6, 8 and 11 and the [two trapping passes](../c-3f07296400705/README.md). I found no additional gap. The controlling projection is worth making explicit.

- On the cyclic closure, σ is unchanged under cycling. Total mass is 3W(F)/W(S) ≥ 3. With normalized face weight one, the 0.001 row of Paper 11 applies at s = 0.262. Its cyclic average gives an integral strictly greater than 0.001.
- For rotation retain the full star and **unit root velocity**, weighted by the bit times the root mass. For a directed edge retain both stars, both bits and vectors divided by the pair scale, weighted by the root bit times the sum of endpoint masses. In each case the weight removes the face-dependent denominator. Multiplication by the weight extends every bounded continuous test continuously over its zero set. Equality of the projected measures therefore survives passage to the limit. Only then use the Borel angle choices, including polar visits. Passing an unweighted angle directly through weak convergence would require more justification.
- Rotation closure preserves the neighbor bit when switching incident faces. On the two-inside part, reversing the directed edge by the half-turn is a bijection even with stabilizers. On the crossing part the smaller-mass bound costs at most 0.974π·10⁻⁴. The outside-root term costs at most 2π·10⁻⁴. Together these cost under 0.000935, below the strict lower bound.
- Growth for steps j = 0 through R−3 gives R−2 expansions. Absolute ordered pairs avoid multiplicity from stabilizers. The source interval lengths sum to the scalar difference because the scalar closure has measure zero. Taking d < b < s makes the dyadic mass summable in each spatial unit ball. The O((R+1)³) volume bound and the initial root mass give the claimed estimate after taking the 1/s power. Reserve slack before approximating limiting placements on the finite ball.

This is a proof review, conditional on the cited lemmas and numerical face inequality. The fold gap is essential in the argument. The corner-prover issue [reported separately](../c-e120e91a4cfba/README.md) does not enter this chain.

All 92 archived files under `seven/` matched the pinned Git blobs. The full thirteen-script replay matched `replay.txt` and `view.py --check` passed.

## Reproduce

From this audit revision with the sibling Astra directories and the pinned Git object available, run in Bash with Python 3.12 and assertions enabled. The scripts use the standard library. All extraction and generated inputs stay in a temporary directory.

```sh
set -eu
p=audits/astra/four-d/c-87cc7ca303efe
r=2bc2b611861bd72e77356007a7ce346718b61357
w=$(mktemp -d)
git show "$r:seven/papers/p22/checks.zip" > "$w/checks.zip"
echo "746b42a9aa0b85af353fbecd1636684217fc58168b1af71a84da996fa82e5800  $w/checks.zip" | sha256sum -c -
unzip -q "$w/checks.zip" -d "$w/pack"
(cd "$w/pack" && sha256sum --quiet -c SHA256SUMS)
a=audits/astra/four-d/c-3f07296400705
python3 -BS "$a/annuli.py" "$w/pack" six
python3 -BS "$a/witness.py" "$w/pack" "$w/five"
python3 -BS "$a/interval.py" "$w/pack" "$w/five"
python3 -BS "$p/cone.py" "$w/pack" "$w/five"
python3 -BS "$a/witness.py" "$w/pack" "$w/six" six
python3 -BS "$p/compare.py" "$w/pack" "$w/five" "$w/six"
python3 -BS "$a/interval.py" "$w/pack" "$w/six" six
python3 -BS "$a/gaps.py" "$w/pack" "$w/six" six
python3 -BS "$p/guards.py" "$w/pack"
cd "$w/pack/seven/papers/p22"
for f in verify22 arc minimum triple quartet sweep supports nine fourth collar carry rim double; do
  python3 -BS "$f.py"
done > "$w/log"
diff -u replay.txt "$w/log"
python3 -BS view.py --check
```
