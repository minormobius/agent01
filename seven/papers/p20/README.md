# Five complete levels on the D130 cover

[Interactive reader](https://proofs.mino.mobi/seven/papers/p20/paper#figure) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

Paper 20, draft for independent review. A refit of frame D keeps the 2,240 marked disk faces and 72 bridges, relocating one end of bridge 49. It closes five fourth-level stars and reaches 89 of 89 fifth-level sites and 202 of 233 sixth-level sites in both orders. A smooth flex moving 130 fixes all 143 descendants through five. On the universal cover the active copy misses every reached descendant at every depth. The injective return argument uses Paper 19, Section 8, which still needs independent review.

The counts are assigned levels from 130 with slot zero at 573. They do not count distance rings from the disk center. The finite clearance exceeds 0.021778. There is no uniform clearance on the infinite surface with boundary. This is a construction on a proper subcomplex. The full problem and the packing interval remain open.

## Reproduce the result

From the extracted pack root run `sha256sum -c SHA256SUMS`. Then, in either the extracted pack or the research checkout, use Python 3.10 or newer with assertions enabled.

    cd seven/papers/p20
    python3 -S verify20.py > replay.log
    diff -u replay.txt replay.log
    python3 -S limits.py > limits.log
    diff -u limits.txt limits.log
    python3 -S view.py --check

The replay uses the standard library without the floating-point search or any network access. The reader works offline by opening paper.html. The pack includes the TeX of the earlier arguments and the exact input and imported modules needed here.

* frame.json stores triangles T, positions X and the strictly positive tangent V on denominator Q for X and V. W.json stores the anchored field on denominator 10^65. Missing entries are zero. The programs check rational centers. The paper gives the existence proof for exact nearby positions and fields.
* verify20.py regenerates the disk and strips, checks the two collapses, rebuilds one whole annulus, verifies geometry and the anchored flex, then enumerates the tree and checks all transitions on the cover. Lines from the inherited motion checker about 1,551 descendants, quiet levels or stationary balls refer only to the old disk stopping rule. Use the two “Direction” records for the full new tree. Each missing entry gives the site, incoming neighbor and list of missing assigned slots.
* limits.py finds the long chords among unfinished parents and certifies two signed-weight bounds. The center for each upper witness fits a relaxed spherical shell. Moving all four points radially can break the original edges. Only the lower bounds apply unconditionally to completions retaining those fans.
* view.py builds the rounded comparison. The tabs show the five repaired stars, the missing slots in both orders and the two shared tips. The dashed radii are drawn to the upper witness. The infinite cover is represented by words in the proof, not drawn as separate copies.

## Audit questions

1. Check that the intermediate cap is a disk, that the cuts still freely mark the 72 bridges, and that the annulus over each run of two fives preserves the topology. Check that the final extension introduces no new route across a cut.
2. Check the global right inverse and the restricted 188-row derivative after the refit, including the correction allowances for clearance, fan signs, the speed bounds and the normalized first-ring sum.
3. Regenerate the two lists of missing slots without retyping siblings. Verify that 1965 and 1966 occur on the empty word at level six while their moving lifts have word −49. Check every transition including those back to a visited state.
4. Audit the use of Paper 19, Section 8, especially the separation argument with vanishing barycentric coefficients and mixed stationary and moving faces. The finite-state check does not prove the analytic step. The conclusion concerns one sequence at every fixed finite depth.
5. Check why the two stars must share a tip and why the sign of a weight determines which squared endpoint to use. Verify the two intervals from integer data independently.

In the full research checkout run pdflatex twice on paper.tex, then `python3 -S view.py`, `node build.mjs` and `python3 -S package.py`. Each of the last three accepts `--check`.
