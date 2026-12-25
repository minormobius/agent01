# Shrinking branches and moving boundaries

[Interactive reader](https://proofs.mino.mobi/seven/papers/p18/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

Paper 18, research draft for independent review. The upper bound d < 0.2479 assumes injectivity of the full unit sheet and folds uniformly separated from complete reversal. The cut inequality is deterministic. The tree comparison on an infinite sheet also uses the isolation or symmetry hypothesis of Paper 17. The two finite obstructions apply to the given frame coordinates with a small tolerance. No lower bound on d or general impossibility claim follows.

## Replay

From the root of the extracted pack, first run `sha256sum -c SHA256SUMS`. From that root or the research checkout, use the following commands.

    cd seven/papers/p18
    python3 -S motions.py
    python3 -S bounds.py
    python3 -S view.py --check
    OMP_NUM_THREADS=4 python3 -S endpoint.py

Use Python 3.10 or later with assertions on. No Python packages are required. The last step also uses g++ with C++17 and OpenMP, ordinary IEEE binary64 round-to-nearest, gradual underflow and no floating contraction. A failing check exits with an error. The three text logs record one run. Different compilers may subdivide differently. Success requires completing every box in every job. The reader works offline.

* endpoint.py reads the Paper 11 verifier in the pack and changes just the exponent input guard and the five polynomial coefficients in a temporary copy. It checks the Bernstein bound, interpolation inequalities and numerical consequences with rational arithmetic and rebuilds both rules for four endpoint runs. For the earlier bound d < 1/4 and the underlying argument see [Paper 11](https://proofs.mino.mobi/seven/papers/p11/paper) and its separate full review pack.
* tiling.py constructs the marked disk and oriented B trials. motions.py replays positions, attaching strips, clearance and the original transverse fields using the six-ring programs. The four single-root files give slot, orientation and nonzero velocity components on denominator 10^65. Unlisted vertices are fixed. The sparse Gram check uses only moving columns. It verifies local rank without reliance on a floating factorization.
* Cproof.json and Dproof.json contain one row [root, slot, groups] per complete fourth pair. Each group gives a subset of the fourth level, an integer q numerator on 10^9, and [i, j, multiplier] triples on 10^16. Empty group lists are explicitly undecided by this test. bounds.py checks the inequalities on the cones including bridge normals, verifies the full enumeration and requires coverage of every complete fifth trial. For discovery we tried disjoint groups, often alternating fourth sites in traversal order, and solved linear inequalities on normalized cone rays minimizing the sum of absolute edge multipliers. After selecting active edges we refit with positive slack and rounded. No optimizer or search tolerances enter the proof.
* view.py builds the rounded illustration. The flat view develops the regular hyperbolic disk then spaces its combinatorial rings evenly. Mixing rescales the two velocities to equal speed at the root before applying the slider coefficient. The antichain score is the sum at the children of the optimal subtree values. At each site take the larger of its own cost and the sum at its children. Missing branches contribute nothing in the display. The display makes no geometric claim for a large mixture.

## Questions for review

1. Check both coefficient sets, the height tail below a quarter and the two separate chord estimates. Verify both evaluations at 0.2485 and the use of Paper 11's change of root.
2. Check signs in the face redistribution and the cut constant. In particular verify the treatment of edges with a stationary end and the restriction to full stars in the cut.
3. Check the Gram rounding argument and the anchored correction, then distinguish the anchored flex from the two successive limits giving disjoint copies.
4. Check the A to B reduction, the two link orientations, the differing counts of pairs and trials, and whether any missing branch was used in a lower bound.
5. Recompute the signs and size of the edge multipliers and the effect of perturbing a cone ray. Check the midpoint condition before applying an exclusion to an actual displacement.

The earlier proof sources are included for context. To rebuild the website and pack from the research checkout run pdflatex twice on paper.tex, then python3 -S view.py, node build.mjs and python3 -S package.py. Use --check on the last three commands to compare outputs.
