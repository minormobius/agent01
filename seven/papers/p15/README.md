# Three sharp ring bounds and a disk that passes all three

[Interactive paper](https://proofs.mino.mobi/seven/papers/p15/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Research draft for independent review.** Join vertices at distance exactly three on the seven-around tiling. The sharp supremum of the finite induced mean degree is 92 − 34√5. We give an exact transfer table and a matching sequence of balls. The same method gives an upper bound of 31 at distance four, without a claim of sharpness there.

The application to an infinite sheet is conditional on the hypotheses of Papers 12 and 13. It gives a low score somewhere. A single center need not satisfy every test.

* On one fixed four-ring disk the infimum of the third score is 18 in either measurement at every positive power. Every one-sided tangent has 18 forced sites.
* A different family of four-ring disks has scores approaching 3, 8, 15 at the same center, in both measurements. First choose a positive power, then a small enough positive scale, then a short enough exact motion. The geometry may depend on the scale. The scores at these finite positive parameters are strictly above their limits.
* At the family center, 39 fourth-ring speeds must exceed the central speed for every one-sided tangent. This exceeds the Euclidean ceiling of 31. We use no projected measurement at the incomplete stars. This eliminates the center as a witness for that test. Other centers remain possible.

The examples give nearby disjoint finite sheets. Infinite extension and the interval for the packing exponent remain open.

## Independent replay

From the repository or extracted archive, run with Python 3.10 or later and assertions enabled. No third-party package is required.

    cd seven/papers/p15
    (python3 -S three.py && python3 -S four.py) | diff -u charge.txt -
    python3 -S check.py | diff -u disk.txt -
    python3 -S view.py --check

From the archive root verify the manifest with `sha256sum -c SHA256SUMS`. In the checkout, compile paper.tex twice with pdfLaTeX. Run `node build.mjs --check` and `python3 -S package.py --check` in this directory, omitting the flags to rebuild. The HTML uses the styles and Temml of Paper 2 and the renderer of Paper 3.

## For the reviewer

1. Check the nine and seven letter window enumerations. The shared child belongs to the left block in the spelling but joins both parents in the graph. The third-ring table must match actual ancestor stretches, including the negative offsets. At the right end of each refined interval evaluate the left limit. Check the seam error in the ball lower bound.
2. Keep the sharp graph statements separate from the conditional averaging. The latter uses the common good labels and seven oriented changes per endpoint. For the joint claim, ball means already exceed the combination of 3, 8, 15 without optimizing the three radii at once.
3. In the passing family keep the tangent equations on slow-slow edges after dividing out the common small factor. At zero only mixed edges lose an endpoint. Check both the row divisor and the scale of each field column. The Gram replay checks the original row order using integer products. No solver permutation or singular-value estimate is trusted.
4. On the fixed disk, keep V exactly zero on the slow set. Correct W using the length derivative on the corrected shape. Check the signed turns for open and closed fans and the disjoint subface separation test. The two example constructions use different treatments of the slow set.
5. For each dual certificate check the edges internal to its own support, all incident normals and the residual slack. On ring four the target is a signed component along a single edge at its inner endpoint. No lower singular value on a boundary star is used. For actual comparisons normalize on each support separately and retain the outer endpoint by the assumed failure of the speed inequality.

## How to reuse the search

The starting point for this search was the geometry underlying Paper 14. A sparse least-squares search adjusted both the vertices and tangent directions, penalizing edge errors, small normal products and close contacts. It varied the set of slow sites and reduced the fast count from 18 to 15 on ring three. The limiting equations used for the passing family are useful for fitting too. Solving for unscaled velocities at tiny positive parameters can lose the slow-slow equations to rounding.

The archive contains the two fitted numerical seeds. To reconstruct the certificate inputs in a separate directory with NumPy and SciPy, run the following from seven/papers/p15.

    python3 prepare.py trial
    python3 fit.py trial
    python3 search.py trial

The first command reads start.npz and proposes disk4.json and gram.json. The second reads seed.npz and proposes family.json and family-gram.json. The third reads the two published disk files and proposes duals.json and rays.json. The linear programs remove vertices supporting motions invisible to the target, then reserve positive slack on the retained stars. Different solvers may return different witnesses. Verify any replacements in a copy of the full tree using check.py.

For numerical corner tests on family.json, divide X and V by Q. Multiply V at the slow indices by a positive q at most 10^-50. These arrays describe the stored approximation. On disk4.json use (V + q W) / Q with q at most 10^-11 instead. The exact statements concern the small corrections in the paper. In the viewer the family shape is rounded, and the fast markers carry the same leading field at each scale.
