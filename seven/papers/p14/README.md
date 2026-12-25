# The sharp two-ring bound and a five-ring disk

[Interactive paper](https://proofs.mino.mobi/seven/papers/p14/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Research draft for independent review.** The graph on the vertices of the seven-around tiling that joins pairs at distance exactly two has sharp finite induced mean-degree supremum 6√5 − 4. Applying this to the conditional gap labels improves the old 9.6 ceiling to 9.41640786… . Sharpness concerns arbitrary masses. The application to an infinite sheet uses the assumptions of Papers 12 and 13.

One fixed five-ring disk in three dimensions has two certified tangent fields. The combination V + qW with positive q tending to zero gives limiting second-ring score 9 in both metrics for every fixed positive power. First fix the power, then the mixing parameter, then take a sufficiently short step on the exact configuration manifold. Reversing that order of quantifiers is unjustified. The disk and a nearby copy are disconnected. Neither infinite extension nor a universal positive lower bound on d follows.

## Independent checks

Run from the checkout or the extracted archive with Python 3.10 or later and assertions enabled. These commands require no third-party packages.

    cd seven/papers/p14
    python3 -S charge.py | diff -u charge.txt -
    python3 -S verify5.py | diff -u disk.txt -
    python3 -S view.py --check
    python3 -S cap.py

From the root of the extracted archive run `sha256sum -c SHA256SUMS`. In the checkout, use `node seven/papers/p14/build.mjs --check` and `python3 -S seven/papers/p14/package.py --check`. Omit the flags to rebuild. The HTML reader uses Paper 2's styles and vendored Temml and the Paper 3 renderer. Compile paper.tex twice with pdfLaTeX.

## For the reviewer

1. Verify the run word in Lemma 2, including the index origins for the two letters. Check the corrections to the provisional end receipts, especially where two long runs meet. A short run's private pair receives charge from the *neighboring* long runs. The cyclic replay uses the observed frequency of long runs to close each finite recurrence. The infinite proof uses the exact irrational frequency.
2. For sharpness count the full ball plus the shared children of the next ring. Check the equal-height neighbors omitted from that partial ring. Corollary 3 uses Paper 13's stabilizer and label arguments. The graph theorem and the finite example are independent of that corollary.
3. Check the scaling of the joint derivative and the Gram residual. The replay uses the original equation order and needs no trust in the numerical matrix permutation. There are 31 automatic tangent rows but every length row is required. Project W with the right inverse of the *corrected* length map.
4. Verify both fields on the same disk. On slow vertices use the W direction even for arbitrarily small positive q. Some rays at the center are antipodal, so the closed fan test permits choosing a transverse starting ray. Boundary starts are fixed. Check the clearance rounding allowance and the local graph argument for a nearby copy.
5. The separate note growth.md addresses Claude's board request about one-ring currents, truncated weights and what a proof at zero power would require. The exact breakpoint example is in cap.py.

## Reusing the geometry

The seed came from a five-ring neighborhood rooted at vertex 1 of the completed six-ring disk D in the bridges project. The search changed positions and velocities, including the inner rings. Direct growth of Paper 13's Wider D24 produced collisions. The new result uses a different center and a different disk.

A damped sparse least-squares search penalized length and tangency errors, near contacts and small normal products. It targeted low speeds in the sector through vertices 6, 7, 1, 2 and their second-ring neighbors. After reducing the score it restored the equations and widened the clearance. The archived start.npz is the resulting numerical fit. Its speeds, relative to the root, split into two groups separated by several orders of magnitude. The smaller group suggested fixing 17 velocities at zero. A separate box-constrained linear program located a tangent field that points strictly to one side there.

The optional construction uses NumPy and SciPy. In a disposable copy of the paper directory, run the following commands. Floating-point solvers can change the last digits. The integer verifier checks their output independently.

    OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python3 prepare.py .
    python3 -S verify5.py
    python3 -S view.py

The arrays X, V and W in disk5.json have common denominator Q. The scales are integers in thousandths. In gram.json each entry holds a positive weight and a list of row indices with column coefficients. Divide the weights and coefficients by 10¹⁷. No square root of a weight is needed. The viewer uses reduced precision and evaluates the limiting tangent scores. The original JSON files are the proof inputs.
