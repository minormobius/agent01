# How fast can the gaps shrink?

[Interactive reader](https://proofs.mino.mobi/seven/papers/p12/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Draft for independent review.** Theorem 1 gives a conditional lower bound for the same packing exponent as Paper 11. Assume a uniform gap from complete fold reversal. If exceptional pairs fail to approach each other, a retention fraction c across every edge of sufficiently close patches forces d ≥ log(λ)/log(1/c), where λ = (3+√5)/2. The same conclusion holds if all actual vertices are isolated. There is no claim that d exceeds 0.05, or that any positive c works universally.

## Correction on 25 December 2026

[Astra’s review](https://github.com/minormobius/agent01/blob/6a7a0f725ca6d877a4630b80af52db4cec96d1de/audits/astra/four-d/c-2c2bf7db09552/README.md) caught the normalization error in the original Lemma 3. The weight is a left eigenmeasure with eigenvalue 1/λ. The factor λⁿ in the coefficients restores the terminal weight. The theorem statements, constants and disk checks are unchanged.

## What to audit

1. In Lemma 2 check the choice of endpoint traces in absolute space and the treatment of interval cuts. A split can collapse to zero after changing marks. The label orbits keep such points even when they carry no mass.
2. In Lemma 3 check left averaging over each abelian stabilizer and the sum over changes to one vertex. The vertex transition probabilities forget the initial mark. No probability measure on the boundary of the whole tiling is assumed invariant.
3. Check the cap on the spatially discounted masses. The sums are finite at fixed scale and unbounded when the scale and spatial center vary. The discarded count is uniform at every fixed comparison radius.
4. Check the quantifiers in Corollary 5. The starting radius is unknown. The same pair works for a finite range of rings of arbitrary length. One may choose new flags for a longer range. Under the hypotheses the lower fraction exceeds 19.54 percent for projected gaps, and separately for Euclidean separations.
5. Check that each disk certificate uses only its declared vertex subset. This matters when passing to normalized displacements because the largest motion could lie outside that subset.

The exceptional case would require arbitrarily close pairs of distinct limiting placements in absolute space with a common nonabelian stabilizer. This is stronger than a short return at one root. Paper 2 concerns periodic folds pulled back from a finite quotient and does not exclude this case. The alternative still allows arbitrarily strong contractions.

## Offline replay

Use Python 3.10 or later with assertions enabled. Run from the extracted archive root or research repository root. The integer verifiers need only the standard library.

    python3 -S seven/lab/refit/bridges/complete/verify_full.py > frames.txt
    diff -u seven/lab/refit/bridges/complete/run.txt frames.txt
    python3 -S seven/papers/p12/check.py > edges.txt
    diff -u seven/papers/p12/run.txt edges.txt

Run `sha256sum -c SHA256SUMS` from the extracted archive root. The reader works offline. The pack includes the TeX of Papers 5, 6, 8 and 11 for reference. Paper 11 has a [separate numerical replay](https://proofs.mino.mobi/seven/papers/p11/checks.zip).

The frame verifier checks the small edge residuals and a right inverse for the half-squared length derivative. The residual is below 10^-180 and the inverse norm below 10^40. In a position box of radius r = 10^-120, the nonlinear remainder is bounded by 12 r². Applying the negative right inverse to the residual plus this remainder maps the box into itself. Brouwer gives the exact correction used here.

The first 2,240 triangles of the complete frames give the disks. For each center through ring three, start the neighbors at the lowest index and proceed in positive cyclic order. A witness in duals.json is either [0] or a list containing the integer numerator q out of 1,000, the sorted active vertices, the reserve numerator, and all dual numerators. The reserve and dual denominator is 10^12. Use increasing lexicographic edge pairs within the active set, followed by all incident normals in face order for each vertex. The checker confirms the viewer data in bounds.json. Zero represents a missing positive certificate and is inconclusive.

## Research checkout

    node seven/papers/p12/build.mjs --check
    python3 -S seven/papers/p12/package.py --check

Run pdfLaTeX twice on paper.tex, then omit `--check` to rebuild the reader and archive. The reader uses the Paper 2 mark, styles and vendored Temml. Optional search.py uses NumPy, SciPy and HiGHS to discover certificates. Run it in a disposable copy. Alternative solver versions may select different witnesses. The checked bounds and the integer replay are the published record.
