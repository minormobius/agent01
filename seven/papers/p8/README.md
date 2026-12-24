# When a corner touches itself

[Interactive reader](https://proofs.mino.mobi/seven/papers/p8/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Review pack](checks.zip)

**Draft for independent review.** The packing bound of Paper 7 now needs a uniform bound away from folding back along an edge. It permits contact between nonadjacent parts of a limiting star. A star has to admit a supporting direction only at the points in the proof where one is supplied by close comparisons or a nonzero velocity. The infinite three-dimensional question remains open.

## Audit questions

1. For a supported limiting link missing one pole, check the signed turning argument after stereographic projection and the corner branch at the origin. For both poles, check persistence of the two cap crossings on the approximants.
2. Can a nonpolar point repeat after completing the longitude jumps? Can either pole have three visits with seven unit arcs? Verify separately the case of two vertices and an interior visit.
3. If a second limiting link lies on the first, is the route through the four branches forced by the noncrossing pairing? Check the single-loop possibility and the recovery of subdivision phase from a genuine corner.
4. Check order propagation on the two projected quadrilaterals even for pairs of stars sharing outer vertices. Verify the choice of the face tolerance for the intervening third flag before the limiting direction is known.
5. Does parity on the sphere identify sides away from the limiting cone? Does the meridian argument exclude every displaced apex, including points on several incident sheets?
6. Check that these replacements supply all the local inputs used in Sections 2–5 of Paper 6 and in the angular and averaging steps of Paper 7.

## Files

The archive contains the standalone reader, the proof and the cited papers. Run `sha256sum -c SHA256SUMS` from its extracted root. The earlier numerical lemma can be replayed with `python3 -S seven/papers/p7/check.py` there or at the research repository root. The new geometric arguments are analytic.

Rebuild in this directory of the research checkout with two runs of `pdflatex -halt-on-error paper.tex`, then `node build.mjs` and `python3 package.py`. Both scripts support `--check`.
