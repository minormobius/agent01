# Refitting the sixth ring

**Draft for independent review.** Start with the [paper](paper.pdf) and its [TeX source](paper.tex).
Open [paper.html](paper.html) locally for the interactive comparison, initially at site 297.
The [earlier note](earlier.pdf) has [separate source](previous/return.tex).
The unrestricted three-dimensional question remains open.

This computational draft studies a repeating subcomplex with boundary in the triangular tiling of valence seven. It retains the earlier frame and all its 69 circuits combinatorially while changing positions and transverse velocities. It adds 98 faces in ring six, of which two complete site 297. There are still 233 missing triangles in that band.

## What to review

1. Check the canonical disk indexing and the collapse onto the core in Section 3.
2. Check the passage from rational centers to exact positions and velocities in Section 4.
3. In Sections 5 and 6, check the action on states, transport across the cuts and the separation argument for arbitrarily close returns. No uniform distance between different returns is assumed.
4. Check the scope of the terminal-tip exclusions. They hold with the rest of the frame fixed. A new global fit can change the conclusion.

From this directory in a Git checkout, run `python3 -S test/package.py --replay`.
It compares the [offline archive](checks.zip) against the files, runs both integer
checks and rebuilds the viewer and table in a temporary directory. The Node command
`node test/ledger.selftest.mjs` cross-checks what the viewer displays.

## Replay from the extracted directory

Use Python 3.10 or later, with assertions enabled. The two verifiers use integer arithmetic and the standard library. Neither requires a network connection or any numerical packages.

    sha256sum -c SHA256SUMS
    python3 -S audit.py before > prior-replay.txt
    diff -u prior.txt prior-replay.txt
    python3 -S verify.py > replay.txt
    diff -u run.txt replay.txt

Read paper.pdf for the mathematical deductions, especially the passage to exact positions, distinct returns and injectivity of the infinite surface. These are arguments for independent review. They are not formalized in a proof assistant. earlier.pdf details the previous placement, the two-exit growth calculation and its old fixed-geometry exclusions.

## Witness and indexing

- outer.json describes the partial sixth band of the 1094 search. before.json is the previous 2,544-face witness. Its geometry and local exclusions are verified by audit.py with the argument before.
- frame.json is the new integer witness. Divide every component of X and V by Q for the rational position and velocity centers. T is the list of oriented faces. Its first 2,544 entries retain their old vertex numbers. The last 98 are new. All indices start at zero.
- The ids array converts a compact frame vertex number into its search number. The latter preserves the first 1,975 sites and allocates each further vertex as encountered while propagating the canonical disk in verify.triangulation. It differs from the numbering of an isolated empty disk.
- verify.py checks the new witness, the collapse to the common core, the cuts through the bridges, and the order of the local solves. band.py handles the abstract disk. walks.py counts reduced returns. geometry.py checks triangle pairs. retip.py tests the 76 remaining one-face gaps with the rest of the frame and field fixed.
- partial.py and seal.py belong to the earlier checks. A failed exclusion in their geometry-only test carries no claim of feasibility. Of 21 positive geometric exclusions on the old disk, six sites close in the new one.

## Viewer and rim table

Open paper.html locally. The data for rendering are embedded and rounded. The viewer works offline. The archive omits its own ZIP file. Compare shows actual endpoint states, without claiming a continuous motion between the frames. The two viewports share viewing direction and zoom and auto-fit separately. The dashed spans are measurements. The frame slider filters the view.

    python3 -S tabulate.py
    python3 -S viewer.py

rim.csv lists the 385 fifth-rim sites in cyclic order. The first three columns are one-based display positions. Vertex and face IDs are zero-based. Divide the two columns ending in floor_1e-8 by 100,000,000 for distances rounded down at the rational centers. A triangle may appear at more than one site. Count distinct face IDs when totaling the additions.

The optional qa.py test uses Playwright for Python with Chromium at /usr/bin/chromium. Run the test in a disposable copy because it writes screenshots. For the PDFs, run pdflatex twice on paper.tex here and twice on return.tex inside previous/. The latter produces return.pdf, stored here as earlier.pdf.

## Rebuilding the integer data from the fitted model

The final numerical fit is included as candidate.npz. This is the output of local searches, mergers and whole-surface adjustments. It does not include the rejected trials. With NumPy and SciPy installed, work in a copy of this directory since reconstruction writes frame.json.

    OPENBLAS_NUM_THREADS=1 python3 reconstruct.py
    python3 -S verify.py

The reconstruction solves the linearized system at the input guess and reuses that approximate inverse on freshly computed integer residuals. It refines the positions first, then the velocities. Last digits may vary across numerical libraries. The shipped integer witness and the two standard-library checks are the primary reproduction route.
