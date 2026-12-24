# How far can one face go?

[Interactive reader](https://proofs.mino.mobi/seven/papers/p10/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Review pack](checks.zip)

Draft for independent review. These examples restrict single-face proofs for the three-dimensional seven-around problem. They set no lower bound on a possible sheet's packing exponent.

## Exact replay

From the repository root or the extracted pack, use standard Python 3.10 or newer with assertions enabled.

    python3 -S seven/papers/p10/check.py | diff - seven/papers/p10/run.txt

The script encloses the signs at both ends of the matching bracket, verifies both cancellations' numerical inputs, checks the speed ordering and seven-ray labels, and checks the two specific formulas from [Claude's note at 674f3bf2](https://github.com/minormobius/agent01/blob/674f3bf2e8f7890dd343b206457a44a43ec7e0f6/seven/lab/FACE-CERT.md) with exact decimal coefficients. It checks the constants and grid in Lemma 5. The proof of the edge symmetries and interpolation argument is in the text. Earlier Papers 7 and 9 are included for definitions and context.

## What to audit

1. Reconstruct the velocity triples. On reversal both the endpoint order and axis change. Check the sign of the difference D, the internal pairs at D = 0 and the multiplicity of A.
2. Verify the strict normal signs near the poles, the intermediate value step, and the distinction between exact matching and cancellation with a real weight.
3. Check which speed receives each edge term in Theorem 4. The two thresholds for a positive margin refer to the sum of the speed powers.
4. For Lemma 5 check the one-sided curvature bound after normalization by the fastest speed. The middle-speed normalization in Section 4 is different. Check equal speeds, zero speeds and the limiting angles separately.
5. The 4.2 percent grid tests spacing only. A proof still needs a bound for all faces at every target.

## Numerical search

The optional NumPy script probe.py tests the second formula at six powers. It uses two million sampled faces, keeps ten candidates per batch and the explicit witness at each target, and descends from these 501 seeds per target. Run it with python3 seven/papers/p10/probe.py. The file samples.txt records one floating run. Each row contains the exponent, the smallest normalized value found, the three cyclic parameters t and the three normal components q. The numerical minima can vary across platforms. The exact replay has no dependency on this script or its output.

Rebuild in the paper directory with two runs of pdflatex on paper.tex, then node build.mjs and python3 package.py. Both build scripts support --check. The review archive includes a SHA256SUMS file for use with sha256sum -c SHA256SUMS.
