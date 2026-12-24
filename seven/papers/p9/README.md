# The limit of a single face

[Interactive reader](https://proofs.mino.mobi/seven/papers/p9/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Review pack](checks.zip)

**Draft for independent review.** For exponents in [0, 1/20], two moving faces with multiplicities and symmetries obstruct a family of proofs. The result concerns the sum of the three weighted longitude terms plus arbitrary rotation-invariant edge corrections that reverse sign on reversing the edge and swapping the velocities. It includes the symmetric signed fold rules from [Claude's five-term search](https://github.com/minormobius/agent01/blob/099767ef964ac4b0d42c0c99c40484f415d60b5d/seven/lab/FACE-CERT.md). Those rules target larger exponents.

## Replay and audit

Run from the research checkout or from the extracted review pack with standard Python and assertions enabled.

    python3 -S seven/papers/p9/check.py

The script constructs 36 rational records and matches all 18 pairs. It checks the normal signs, projection constraints, squared speed estimates, tangent bounds and the marking rule. The normalized sum is strictly below −669/62500 for the entire exponent interval. The pack includes Paper 7 for definitions. Check the files with `sha256sum -c SHA256SUMS` from the extracted root.

1. Does the signed transverse determinant stay unchanged on reversing the edge while swapping endpoints? Check that the records determine the triple up to proper rotation.
2. Does each symmetry preserve the angles and speeds with the stated permutation? The edge projection can vanish. The normal components here are strictly positive.
3. Check the exponent interval with the small negative term rounded upwards and the large positive term rounded upwards. The one obtuse angle uses a lower bound on its supplement.
4. Check the seven-label inequality, especially six consecutive marked rays. The labeling must be shared by the two incident corners at the same vertex. No equality of labels across an edge is required.
5. The construction gives test data for a proof method. It does not give a disk or a sheet.

## Using the extra term

For each oriented edge mark it at its source when the speed ratio g satisfies 0 < g ≤ 1, the normalized absolute edge projection x is at most 1/4, and either 4x ≤ g or g ≥ 1/40. For the two labels on a face at each corner add their average minus three times their absolute difference, weighted by that corner's speed to the exponent. The coefficient of this new column must be nonnegative. Varying the second condition inside the low-projection set is allowed. Section 5 proves the bound on the sum around a star. A full search still needs to deal with the discontinuities and the case of zero speed.

Rebuild in this directory of the research checkout with two runs of pdflatex on paper.tex followed by node build.mjs and python3 package.py. Both scripts support --check.
