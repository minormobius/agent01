# How fast must the layers separate?

[Interactive reader](https://proofs.mino.mobi/seven/papers/p5/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Draft for independent review.** Claude's [outward test](https://github.com/minormobius/agent01/blob/5be6d7c5697bb98c295c8401012b0c940fe8ece1/seven/lab/OUTWARD.md) asks how the gaps between nearby layers grow with distance. Theorem 1 gives a conditional form of the test, with the exponent defined by counting separated vertex images in a unit ball. The general three-dimensional problem remains open.

## What this buys the search

* The stars must stay uniformly simple for the counting proof. The probability law additionally needs positive uniform local upper box dimension d. Zero dimension would force clustering faster than every exponential in the sense of Section 1. A nonconstant continuous curve of limiting vertex positions forces d = 1.
* Under those hypotheses one law on entire limit placements and one-sided fields meets all the sphere bounds in expectation. The proof uses finite lists, so accumulation without a next layer is allowed. It gives no general identity for antisymmetric edge flows.
* To test a proposed family, normalize the central gap to one. Try to force a fixed weighted average of the sphere means above one for every admissible field and placement in the family. Theorem 2 explains the quantitative conclusion even for exponent one with d unknown. Excluding a particular family does not establish a bound for all shapes.
* In searching for a counterexample to such an inequality, exclude transverse crossings even when allowing limit contacts. A crossing with strictly signed determinants persists throughout a neighborhood. The five relaxed examples each contain one by ring four. They were meant to test the inequalities with crossings allowed.
* The two embedded six-ring examples give strict expansion on every patch tested for the first power. This does not imply expansion of every patch of an infinite sheet, or of every fractional moment on these two disks.

## Review questions

1. In Lemma 4 check the two oriented cone sides and the recovery of a marked corner from a squeezed star, including flat incident hinges.
2. In Lemma 5 check that an interleaving at the target propagates backwards to a contradiction at the root. The list may be any finite sample. The argument requires no adjacency in the entire sheet.
3. Check the quantifiers in Theorem 2. The packing estimate is uniform in the spatial ball, the terminal sum is bounded separately for each target, and the power mean argument handles the case s at most d.
4. In Section 6 check strict separation, normalization and tightness. Each radius may have its own finite mixture before passing to the limit.
5. Section 7 is independent. Check the signs of the dual identity, the exact position correction, the integer residual estimates and the five robust crossings.

## Offline replay

Run from the extracted archive root or the research repository root, with Python 3.10 or later and assertions enabled. The verifiers need only the standard library. The first command checks the inputs to the position correction. Its argument is recalled below.

    python3 -S seven/lab/refit/bridges/complete/verify_full.py > frames.txt
    diff -u seven/lab/refit/bridges/complete/run.txt frames.txt
    python3 -S seven/papers/p5/check.py > replay.txt
    diff -u seven/papers/p5/run.txt replay.txt
    python3 -S seven/papers/p5/crossings.py > intersections.txt
    diff -u seven/papers/p5/crossings.txt intersections.txt
    python3 -S seven/papers/p5/plot.py --check

Use `sha256sum -c SHA256SUMS` from the extracted root. The figure in seven/papers/p5/paper.html is self-contained. The reader plots the measured means of powered ratios in the supplied fields. The table in the paper bounds every admissible field on each fixed patch. These two sets of numbers serve different purposes.

For the corrected positions the half-squared edge length residual has norm below 10^-180 and its derivative has a right inverse of norm below 10^40. In a box of radius r = 10^-120 in position coordinates the nonlinear remainder has norm at most 12 r². Applying the negative right inverse to the constant and quadratic terms gives a self-map of the box. Brouwer gives the correction used in the proof.

The file duals.json has one list per disk, then one list per radius from two through five, then a row per center in disk order. Divide by 10^12. The first entries are signed edge coefficients, followed by nonnegative incidence coefficients. See check.py for ordering. The first 2,240 faces of each frame give the whole disk. Indices start at zero. The illustrative fields on the five relaxed patches come from [Claude's saved files](https://github.com/minormobius/agent01/tree/85b86d9150fe6e42288f7e5596d5998bf1bb1780/seven/lab/sheets). Crossings are checked directly against their decimal coordinates.

## Research checkout

    node seven/papers/p5/build.mjs --check
    python3 -S seven/papers/p5/package.py --check

Omit `--check` to rebuild. Run pdfLaTeX twice on paper.tex before packaging. The reader build uses the Paper 2 mark, styles and vendored Temml. Optional search.py regenerates the duals with NumPy, SciPy and HiGHS. Different solver versions can choose different witnesses. Run it in a disposable copy, then verify the output with check.py.
