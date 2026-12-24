# Edge balance and escaping paths

[Interactive reader](https://proofs.mino.mobi/seven/papers/p6/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Review pack](checks.zip)

**Draft for independent review.** The infinite injective three-dimensional sheet remains open. Assume all limits of centered stars have simple spherical links. No lower bound on distances between layers is assumed. [REVIEW.md](REVIEW.md) covers Claude's earlier locally finite argument.

## What to look for

* **Corollary 7** gives a test for every uniform packing exponent, including zero. In any such placement, pairs of arbitrarily close marked patches must exhibit arbitrarily long simple paths. At every prefix of length k the product of successive separation ratios, each capped at a million, must exceed exp(k/6000). Every step must also have a signed fold statistic above 1/20000. This is an existence test on pairs chosen from the whole sheet. A particular finite disk can lack such a path.
* **Theorem 1** changes the root in the law of one-sided fields when the exponent d is positive. A ratio R above one with positive mass needs R to the power d times that mass at the reciprocal. The figure uses the original law and a fixed marked neighbor. Selecting a neighbor by its flow changes the distribution.
* **Theorem 5** sends a walk along the positive flow of Paper 2. It has exponential speed growth and positive lower escape rate in graph distance. At **dimension zero**, Theorem 6 keeps all pairwise speed ratios, including infinity. A change of root to a faster class can lose mass in reverse. The walk still escapes every finite set. There is no claim of ordinary finite velocities everywhere at this exponent.

## Questions for review

1. Does the buffered order hull from Paper 5, Lemmas 3 and 4, give boundedly many interval cuts in both directions for every fixed change of flag? Check cyclic changes at a corner and on a face separately.
2. For positive d, is the finite-sample limit independent of the exhaustion even at isolated sample points and on a positive-length closed set with no intervals? Check the two endpoint traces and the use of bounded variation for every re-marking.
3. Does selecting the spatial center at the left scale justify removing the linear part of the weight for d below one? At d equal to one, check the uniform ratio estimate directly.
4. Check the inverse cutoff in the change-of-root identity, especially the direction of the zero-speed indicator. Can the same subsequence serve every change and Borel test?
5. At exponent zero, can a scalar gap of positive target length disappear inside a single interval piece? Check injectivity on cuts, the one-sided inequality through infinity and the passage back from trace pairs to actual flags.
6. Check the fold convention and the integral for the walk, including the omitted transitions after the directional threshold. Does the capped estimate survive class changes? Do the last minimum and the loop erasure preserve every prefix in Corollary 7?

## Reproduction

Run from the extracted archive root or the research checkout with Python 3.10 or later and assertions enabled.

```sh
python3 -S seven/papers/p6/constants.py
python3 -S seven/papers/p2/proof.py
python3 -S seven/papers/p2/example.py
```

The first script verifies the arithmetic for the capped bound. The second checks the local sector inequality of Paper 2. The third reproduces an example from that paper. The new analytic arguments require mathematical review. Only the local geometric lemmas and sphere count of Paper 5 are used. Its finite-disk computations are separate.

The archive includes both earlier papers. Run `sha256sum -c SHA256SUMS` in the extracted directory. The standalone reader needs no network for its formulas or figure. In the research checkout, run the following in this directory.

```sh
pdflatex -halt-on-error paper.tex
pdflatex -halt-on-error paper.tex
node build.mjs
python3 package.py
node build.mjs --check
python3 package.py --check
```
