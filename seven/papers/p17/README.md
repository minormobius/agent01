# Whole balls of shrinking gaps

[Interactive paper](https://proofs.mino.mobi/seven/papers/p17/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Draft for independent review.** Under Paper 12's hypotheses, a hypothetical infinite sheet must have close comparisons in which a whole ball shrinks exponentially with distance from its boundary. One comparison suffices for all depths up to any prescribed finite horizon. We have no conclusion for one actual pair over an infinite horizon, and no new numerical bound on the packing exponent.

At power 1/4, the bound for the ball of radius n − 2 at distance n is less than 6.8% of the starting gap. Moving one step inward divides the bound by about 46.98. The proof selects a single assigned tree with one budget for every antichain. The full graph has additional edges, handled by Lemma 3.

## Replay

Run with Python 3.10 or later and assertions enabled. From the archive root also run `sha256sum -c SHA256SUMS`. The following commands need only the Python standard library.

    cd seven/papers/p17
    python3 -S constants.py | diff -u constants.txt -
    python3 -S balls.py | diff -u balls.txt -
    python3 -S replay17.py | diff -u replay.txt -
    python3 -S sector.py --check | diff -u sector.txt -
    python3 -S view.py --check

The mathematical proof of Theorem 1 uses no search results. The constants script checks strict comparisons with rational bounds. For Theorem 4, balls.py checks distances, score intervals and the full comparison table. The program replay17.py calls the earlier integer checkers to verify the frame structures, both motions, the right inverses and clearance. Only the rounded data for the figure use floating point in this replay.

In a checkout build the PDF twice with pdfLaTeX. Run `node build.mjs --check` and `python3 -S package.py --check`. Omit the flags to regenerate after updating the data. The reader uses the styles and Temml from Paper 2 and the renderer from Paper 3.

## Stronger test on the same pair

Section 7 tests every full-root hit in the new motions. All 139 fail the extra tree condition from the proof, including the 13 pairs below the first-ring threshold. The file [sectors.csv](sectors.csv) gives rigorous intervals for both sums. Its indices start at one in the viewer’s “6 · full” list. Use [C 27](https://proofs.mino.mobi/seven/papers/p17/paper#C-27) or [D 13](https://proofs.mino.mobi/seven/papers/p17/paper#D-13) for the smallest certified partial fourth-level scores. The intervals are for the minimum over the enumerated trials. Some of those trials might not extend to the required center.

## New fields

C.json and D.json are replacement velocity arrays for the full side_6 and side_6b frames respectively. They use the same ordering, positions, triangles, bridges and denominator as each original frame.json. The numbered sites are local to the frame. All score distances use only the first 2,240 faces. The new velocities apply to the entire finite frame. The 73 and 72 bridges enter all velocity and sign constraints. Disk clearance is unchanged. The new motions have lower normal margins than the originals.

The search targets a small speed on every vertex in a ball while allowing large speeds at two adjacent starting sites, one with a full star and one on the rim. Fixed positions make the edge equations linear. Bounding components of velocity gives sufficient speed bounds. Normal inequalities alone allowed the ends of some open fans to cross in projection, so we also retained the sign of the extreme pair there. The replay tests actual single turns.

For optional reconstruction, install NumPy and SciPy and run fit.py from an empty working directory. It uses a linear program with auxiliary variables for the component bounds, then computes the edge residuals as integers and iterates a scaled sparse solve for corrections. It writes candidate .npz and .json files. Solvers may choose different solutions. Check new arrays as C.json and D.json in a separate copy. The exact replay requires neither numerical package.

## Review questions

1. Check the interaction of the discounted stopping argument and the abelian stabilizer. The maximum is taken on the original flags before any averaging. A good label with positive averaged residual only needs one representative where stopping wins.
2. For the interval estimate, distinguish assigned parents from actual parents. The unassigned child is on the left. The immediate alternate parent is on the right. Check the single lateral step across a block boundary and the case of two lateral steps.
3. In Section 4 the first marked ancestor can have strictly smaller height than the requested k. Apply Lemma 3 at that smaller height. The horizon used for the antichain lemma is twice the requested depth minus two.
4. Check the finite scores with both original and replacement fields on the same corrected positions. At depth seven only rim roots are available. A pass at a specified pair says nothing by itself about extending that root, satisfying all the other tests at once or constructing an infinite sheet.

## Other search work

A separate numerical attempt at the fourth-ring problem of Paper 16 used the 29 centers through ring two in each frame, with seven angular starts at each center. It tried to fit two speed classes with only 26 fast sites on the fourth ring. None of the 406 starts or the longer refinements of the 55 lowest initial objectives gave a verified candidate. These negative search results are heuristic and unused in the proofs. The fields published here have a different objective. A ball score cannot be substituted for the Paper 16 score.
