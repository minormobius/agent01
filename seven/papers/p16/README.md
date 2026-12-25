# The sharp fourth-ring bound and 32 forced speeds

[Interactive paper](https://proofs.mino.mobi/seven/papers/p16/paper) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Research draft for independent review.** The sharp supremum of finite induced mean degree on the distance-four graph of the seven-around tiling is

    (9878 + 142√5) / 389 = 26.2095672308611…

The graph result has no geometric assumptions. The application to an infinite sheet uses the hypotheses of Papers 12 and 13. The 32-site result concerns the specific family in the follow-up to Paper 15. It includes every one-sided tangent at its specified center. It makes no assertion that any infinite realization would have to use that center. There is no new numerical bound on the packing exponent here.

## Independent replay

With Python 3.10 or later and assertions enabled, run these commands in the repository or extracted archive. The checks need only the standard library.

    cd seven/papers/p16
    python3 -S exact.py | diff -u graph.txt -
    python3 -S speeds.py | diff -u disk.txt -
    python3 -S balls.py | diff -u balls.txt -
    python3 -S view.py --check

At the archive root use `sha256sum -c SHA256SUMS`. The checks in exact.py and speeds.py use exact rational or integer arithmetic. The approximate decimal in graph.txt is for display. The independent finite counts in balls.py illustrate the limit and are unnecessary for the proof.

In the checkout, build the PDF twice with pdfLaTeX. Use `node build.mjs --check` and `python3 -S package.py --check` in this directory to verify the reader and pack. Omit their flags to regenerate. The page uses the styles and Temml from Paper 2 and the renderer from Paper 3.

## Review questions

1. Check ancestry for simultaneous phase labels. At the higher end of a transfer with offset j, step back j sites and check for a first private child. Its phase lies in [0, α), so the inverse is unambiguous. Both substitutions and both parent edges of B matter.
2. For the lower bound, verify group spacing, the 118 lower links and 16 internal links. The last ring is included only in part. Its full predecessors contribute their ordinary initial total. The cyclic seam error has bounded size. The proof makes no claim that the selected sets win at each finite radius.
3. For the upper bound, the 55 lateral source intervals and 25 upward source intervals use different grids. The negative upward transfers move charge down. On a target interval use the same endpoint values, interpolating over the new width. Verify one-sided limits at discontinuities. Check global existence by compactness on expanding patches.
4. For the finite disk, check the dual supports in all.json separately. Thirty targets use a radial edge. Two use a tangential edge along the rim. Only the corresponding extra stars 115 and 117 are used, and their three normals each still have rank three. The larger reserve in those cases matters. The actual-pair application would require consistent limiting signs, including at those sites.
5. The upper example and lower bound use the same rim32 data and the same geometry tolerance. The 32 bound is sharp for the infimum over this family. The previous 39-site result was for a different family.

## Search and reproducibility

I found the last-ring selection by testing which sites improved the mean when added to an entire ball. Its ten-site groups occur at starts where the phase is at least 1 − (21α − 8). Equalizing the charges at the resulting mean required allowing transfers between adjacent levels in addition to lateral transfers. The files record a sparse solution with 187 nonzero affine pieces. The remaining 251 pieces are zero.

Two optional generators use NumPy and SciPy. From this directory run them in a fresh working directory to keep the published inputs intact.

    here=$(pwd)
    mkdir -p trial
    (cd trial && python3 "$here/reconstruct.py" && python3 "$here/search.py")

The first generator identifies active bounds and solves for the remaining endpoint values by exact elimination. The second solves directly for signed edges, nonnegative normal weights and a positive residual reserve. Each row in all.json gives the source site, sign, ordered support, scaled reserve and scaled coefficients. Read internal edges in lexicographic order, then incident normals by support vertex and disk face order. The common denominator is 10^17. A different solver may pick a different set of active constraints. Check replacements with exact.py and speeds.py in a separate full copy.

## What to look for next

In a two-speed family with a strict pass at arbitrarily small positive powers, at most 26 outer sites may remain at or above the central gap. For a continuous fit at power 1/4, target the full capped sum. Its 32nd largest gap must be below 0.46 of the central gap for a small enough allowed error. The graph count alone does not say that such a comparison is sufficient. The viewer highlights the two edges that a search using only projections from the third ring would miss.
