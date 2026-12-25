# A two-ring test for shrinking gaps

[Reader and rotating disks](https://proofs.mino.mobi/seven/papers/p13/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Research draft for independent review.** Under the hypotheses of Paper 12, for every power s above the uniform packing exponent d, some arbitrarily close comparisons need a capped score on the second ring at most 9.6 plus arbitrarily small error. This is an existence requirement on comparisons somewhere in a hypothetical infinite placement. A patch scoring above 9.6 can still occur elsewhere in that placement.

All 170 tested neighborhoods from the two old six-ring disks have projected scores above the cutoff even if the local field varies. Four finite refits clear the projected test at ¼. D12, D49 and the wider four-ring fit also clear the Euclidean test at that power with the same field. The critical powers in the table apply only to those fields. The paper leaves a universal positive lower bound on d open.

## Review questions

1. Check the passage of the reversal identities to the absolute gap labels. A collapsed split has zero weight. Stabilizer averaging only uses abelian orbits and requires the counting alternative in Paper 12.
2. In Lemma 2 inspect the rows at distance two and the redistribution along runs of two or four S vertices. The transfer replay checks four complete layers of a larger disk. The proof for all layers is the word argument in the paper.
3. In Theorem 4 check the two height classes and the conditioning on good sources. For each finite terminal radius the same pair works on all indicated rings. The pair can depend on that terminal radius.
4. For Lemma 5 verify each support separately. Scaling by the largest motion of the whole disk could discard a certificate with a smaller support. Zero entries are trivial lower bounds. The LP solver is outside the proof.
5. For Theorem 6 check the right inverse, normal signs, single turns, disjoint subfaces, score intervals and the local graph argument. Two nearby copies can be disjoint for small positive times. Connecting those copies through an infinite sheet remains open.

## Exact replay

Run from the repository root or extracted ZIP with Python 3.10 or later and assertions enabled. The verification uses only the standard library. The ZIP includes the earlier paper sources for comparison. The numerical proof of the quarter upper bound has its [own replay](https://proofs.mino.mobi/seven/papers/p11/checks.zip).

    python3 -S seven/lab/refit/bridges/complete/verify_full.py > frames.txt
    diff -u seven/lab/refit/bridges/complete/run.txt frames.txt
    cd seven/papers/p13
    python3 -S transfer.py | diff -u transfer.txt -
    python3 -S check.py | diff -u run.txt -
    python3 -S patch.py | diff -u patch.txt -
    python3 -S view.py --check

From the extracted root run `sha256sum -c SHA256SUMS`. In the research checkout use `node seven/papers/p13/build.mjs --check` and `python3 -S seven/papers/p13/package.py --check`. Omit the flags to rebuild. Build the PDF by running pdfLaTeX twice. The HTML reader uses the Paper 2 styles, mark and vendored Temml, and the Paper 3 software renderer.

Each old-disk row in duals.json is ordered by increasing vertex ID on the second ring. A witness is either [0] or the lower numerator out of one million, the active vertices, a reserve numerator and a list of coefficients. The last two use denominator 10^12. Signed edge coefficients in lexicographic order precede incidence coefficients in vertex and face order. bounds.json records their numerators. search.py is an optional SciPy regeneration tool. Use a disposable checkout since the solver may find different witnesses. Three unsuccessful first-pass solver calls in this run are counted as zeros and the certificates do not rely on their status.

## Continuing a fit

The exact positions and tangents are within the correction boxes of the integer arrays in d12.json, d49.json, d24.json and wide.json, with common denominator Q. The first 29 vertices cover the center and the first two rings. The viewer uses a rounded copy. Keep the integer files for replay.

The optional final step uses NumPy, SciPy and Clarabel 0.11.1. From seven/papers/p13 the following commands reproduce the wider fit from its saved input. Solver versions and floating point libraries can change the last digits. The replay checks the resulting file independently. The last two arguments are the number of rings and requested clearance in millionths of an edge.

    export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
    python3 conic.py /tmp/seven-speed.npz
    python3 refine.py /tmp/seven-speed.npz /tmp/seven-speed.json
    python3 -S patch.py /tmp/seven-speed.json 4 2800

To search shapes as well, fit.py uses the [side and outward solvers](https://github.com/minormobius/agent01/tree/98190b9a945923a3e4f939db05b81c777103f989/seven/lab) from Claude's branch. Set LAB to that checkout's seven/lab folder. A continuation starting from wide.json can be run as follows.

    python3 fit.py wide.json /tmp/next.npz --lab "$LAB" --euclidean --widen --power .22 --margin .000003 --minimum .002 --steps 50

A new search can instead start at vertex 24 of the original disk D. The uncapped objective helps before enough vertices have ratios below one.

    python3 fit.py ../../lab/refit/bridges/complete/side_6b/frame.json /tmp/start.npz --lab "$LAB" --center 24 --rings 4 --uncapped --power .22 --gap .012 --margin .004 --steps 200

The optimizer saves accepted moves only. Try a capped continuation, then conic.py with `--start` pointing to its NPZ. Refinement and integer checks are essential. Some apparently successful numerical candidates failed the exact normal sign test.
