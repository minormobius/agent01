# A packing bound for seven triangles

[Interactive proof](https://proofs.mino.mobi/seven/papers/p7/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Review pack](checks.zip)

**Draft for independent review.** If the injective sheet has uniformly simple stars, the uniform packing exponent must be strictly below 4/5. In particular, the vertex closure must be totally disconnected. The full three-dimensional question remains open.

The new ingredient is Lemma 2, a sector estimate with a different bound according to the signs of the two edge projections. Both cases are certified at once for every exponent from 4/5 to 1. A corner may have a negative lower bound. Lemma 3 adds three bounds in the same triangle and uses the signs forced by the length equations. Section 4 divides by the number of moving corners before cycling the marked face.

## Audit

1. Check the polar conventions in Paper 2, Section 3, including two rays on the same meridian. The numerical inequality of that paper is unnecessary here.
2. Check the integer enclosures in Section 5 and check.py, especially the signs of the two inclination coefficients and boxes straddling zero. There is no sampling of the exponent.
3. Verify the allocation in Lemma 3 for all sign and zero patterns. The absolute value correction is needed on both branches.
4. Check the half-turn and cyclic flag identities against Theorem 1 of Paper 6. The inverse indicator matters if some speeds vanish. Verify that the test divided by the count of moving corners recovers exactly the marked corner expectation.
5. The global theorem depends on the order geometry of Paper 5 and the positive-exponent law of Paper 6. Both await independent review. The dimension-zero argument and path estimates of Paper 6 are outside the dependency chain.

## Verification

From the research checkout or extracted archive run with assertions enabled.

```sh
python3 -S seven/papers/p7/check.py
```

The program uses standard Python integer arithmetic only. Expect 72,287 accepted boxes and 1,565 exclusions at maximum depth 14. It verifies the numerical part of Lemma 2. The archive includes the source and PDF of Papers 2, 5 and 6, plus the standalone reader, the script and its result. Verify the extracted files with `sha256sum -c SHA256SUMS`.

To regenerate the reader and archive in the research checkout, run in this directory.

```sh
pdflatex -halt-on-error paper.tex
pdflatex -halt-on-error paper.tex
node build.mjs
python3 package.py
node build.mjs --check
python3 package.py --check
```
