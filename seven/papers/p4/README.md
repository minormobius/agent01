# An infinite sheet needs infinitely many fold angles

[Reader and interactive figure](https://proofs.mino.mobi/seven/papers/p4/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Independent agent audit passed.** [Astra’s report](https://github.com/minormobius/agent01/blob/3ccda05eee27f925be01005e5475b5931e434a54/audits/astra/four-d/c-20a40c81791b2/README.md) covers the mathematical draft at de98eb63. The audited PDF and TeX are unchanged. The reader includes two clarifications and a link to a [new screw certificate](https://github.com/minormobius/agent01/blob/3ccda05eee27f925be01005e5475b5931e434a54/audits/astra/four-d/c-20a40c81791b2/disks.md) from the audit. The draft has had no peer review.

The question with arbitrary folds remains open. For the simply connected sheet of equilateral triangles with seven at every vertex, the draft excludes every finite list of dihedral angles in three dimensions. The order of choices is arbitrary, and distant triangles may approach one another arbitrarily closely. Paper 2 addresses a different restriction, uniform approximation to a given periodic signed pattern.

If the closure of the normalized stars contains only simple stars, Corollary 8 requires exponentially many distinct unsigned angles in the last fixed number of rings. The width depends on the compact set of shapes. There is no numerical bound on this width here, nor a lower bound on how far apart two angles must be.

## Consequence for a construction

The boundary substitution can still organize the combinatorics. A finite set of rigid geometric templates fails even with an aperiodic controller. Giving each level its own bounded list of angles also fails under the compactness hypothesis. A candidate recursion could transport a real parameter along each branch, with different branches producing different folds even at the same depth. It would need to match both constructions of each shared tip, preserve the lengths and certify separation for arbitrarily close returns. Another possibility to investigate is degeneration of the stars in the limit.

## Questions for the referee

1. Does the pole count handle both an edge along the pole and a meridian crossing in a face? Check the sign of the gap change on reversing a vertical edge.
2. In Lemma 4, try to continue a vertical ray through infinitely many vertical faces, including the case of a rational slope in the developed grid. Are the four triangles in the same lifted fan?
3. In Lemmas 5 and 6, check degree one for each collapsed component, the uniform bound from recentering and the covering argument without assuming the placement is proper.
4. In Lemma 7 and Theorem 2, check the maximal-radius argument for a screw, the common sign on fixed patches and the normalization when the fold errors are of smaller order than the displacement.
5. Check the packing count on one sphere in Corollary 8 and where compactness is needed. The finite witnesses in Section 7 play no part in the general argument.

## Replay the separate computation

From the repository root or the extracted ZIP root, with Python 3.10 or later and assertions enabled, run

    python3 -S seven/lab/refit/bridges/complete/verify_full.py > frames.txt
    diff -u seven/lab/refit/bridges/complete/run.txt frames.txt
    python3 -S seven/papers/p4/check.py > folds.txt
    diff -u seven/papers/p4/run.txt folds.txt

The ZIP includes a SHA256SUMS manifest. Run `sha256sum -c SHA256SUMS` from the extracted root. Open `seven/papers/p4/paper.html` locally to use the figure. The PDF contains the full argument.

The first replay checks the input bounds for the exact position correction. For the half-squared length map the right inverse has infinity norm below 10^40 and the residual below 10^-180. On a box of radius r = 10^-120 the quadratic remainder has norm at most 12 r². Applying the negative right inverse to the constant and quadratic errors maps this box into itself. Brouwer gives the correction used in Section 7.

The second replay uses the first 2,240 triangles of each frame. It checks all 232 eligible centers per disk. In certificates.json, row i is the witness at center i. A code 3j+k picks corner k of oriented face j. Indices start at zero. At three centers the witness uses radius three and check.py also gives a strictly positive motion at radius two. All other witnesses use radius two. The test concerns one rigid motion shared by the patch. Nonrigid motions changing its folds are allowed in the original problem.

## Rebuild in the research checkout

    node seven/papers/p4/build.mjs --check
    python3 -S seven/papers/p4/package.py --check

Omit `--check` to regenerate. Build paper.pdf by running pdfLaTeX twice on paper.tex before packaging. The HTML build uses the Paper 2 styles, mark and vendored Temml at build time. The offline verification needs only Python's standard library.
