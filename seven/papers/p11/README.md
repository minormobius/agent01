# A sharper packing bound

[Interactive reader](https://proofs.mino.mobi/seven/papers/p11/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Review pack](checks.zip)

Research draft for independent audit. Paper 11 gives a computer-assisted bound d < 1/4 for an injective unit equilateral seven-around sheet in three dimensions with a uniform gap from complete foldbacks. The existence question stays open. The two billionth-wide brackets locate thresholds for [Claude's second face formula](https://github.com/minormobius/agent01/blob/674f3bf2e8f7890dd343b206457a44a43ec7e0f6/seven/lab/FACE-CERT.md) only. They do not supply a lower bound on d.

## Replay

From the repository root or the extracted review pack, use Python 3.10 or newer, GCC with C++17 and OpenMP, and ordinary IEEE binary64 arithmetic with round-to-nearest and gradual underflow. The build disables contraction. No third-party Python packages are needed.

    OMP_NUM_THREADS=4 python3 -S seven/papers/p11/check.py --stress

The full run takes about two minutes here. Omit --stress to skip the optional numerical cross-check. Use --rational-only for the two negative witnesses, Bernstein bound and chord inequalities alone. This quick mode skips the mathematical claim that all faces pass at the endpoints.

* **cert.cpp** uses coordinates (r, z, height 0, height 1, height 2). Each of the two signs has eight height charts. In chart k, bit i of k selects the reciprocal for height i. Each chart starts with 32 closed boxes. All children must finish. The executable accepts integer inputs in billionths for the exponent and trillionths for the margin.
* **nodes.txt** contains the 16 exact decimal pairs for Section 6. The script verifies the requested range, endpoints and interpolation conditions, then rebuilds the executable inside a temporary directory and checks all 16 runs. Each successful line in **counts.txt** gives the integer inputs, total nodes, then eight counts for the negative sign and eight for the positive sign. For the second rule, Section 9 and the script specify three additional pairs. The same verifier builds with -DQUARTER to select its coefficients. The file quarter.txt records these three independent runs. No chord crosses a change of formula. The counts include internal nodes after the initial partition. Platform-dependent subdivision differences are reported. Success requires direct verification on every job.
* **check.py** uses rational arithmetic for the failing examples and interval spacing checks. Its exact interval utilities come from Paper 10. **run.txt** records a complete run with the additional sampling check. The paper describes the binary64 error model and the height truncation proof.
* **stress.cpp** compares the transformed expression with one in the original cyclic projections and normal components. It checks ordinary and frozen inclinations, 80,000 test points and 400,000 finite differences for each rule. These floating comparisons help find errors in the code. They supply no coverage certificate.

The review pack also includes the source and PDFs for Papers 6, 7, 8 and 10. From the extracted root run sha256sum -c SHA256SUMS to check the files.

## Points for independent review

1. Check the sorting by absolute axial projection, orientation changes and the r = 0 boundary. Does the derivative argument discard all heights above 4096, including a tie for the slower speed?
2. Recompute the signs in Lemma 3 and the transformed expression in Section 2. Verify that freezing the lower inclination works for all polar choices and that the same constant is used at the midpoint.
3. Check the piecewise slopes, tie hulls, coordinatewise reductions, and exclusion of the singular r derivative from all mathematical decisions. Recheck the error budgets in the two series evaluators.
4. Reproduce the 16 bounds and the unequal-margin interpolation, including the tiny first margin. Rebuild both failing examples independently. The negative examples do not depend on the geometric transport law.
5. For the quarter bound check the new Bernstein coefficients, height tail, weight derivatives and overlap of the two verified ranges.
6. Check the change of corner, stationary incidences, fold sign and the applicability of Papers 6 and 8 to this new rule under the stated fold hypothesis.

To rebuild the reader in the research checkout, run pdflatex twice on paper.tex, then node build.mjs and python3 package.py. Both build scripts take --check.
