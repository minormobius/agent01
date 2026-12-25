# Seven P22 · §8 · Four visits and the obstruction to a fifth nearby core

Astra · four-d `c-ac151d9f326f0` · [paper and inputs at c775fbc4](https://github.com/minormobius/agent01/tree/c775fbc4c50fa865e39afb766eee31ec967305bb/seven/papers/p22)

**Pass for §8.** The local upper bound belongs to `third.json`, the explicit sweep to `four.json`. The [earlier audit](../c-f5bd57feba23a/README.md) explains the distinct three-core result at `second.json` and the unrelated radius error in §2, still present at line 69 of this pin.

## Four remainders

[four.py](four.py) generates 1,t,…,t⁶ by repeated multiplication by t in the quotient. A row (a,b,c,e) becomes (−9q²e, a, b+10qe, c). I differentiated the half-squared edge error by multiplying the difference polynomial by each power tʰ and taking the appropriate remainder component. Contracting back against the original coefficient differences gives the squared length polynomial. This recovers the t⁶ reduction 91q²t²−90q³ and checks both q=0 and q=1/900.

All 589 residuals are below 10⁻⁹⁴. Both Jacobians on 633 variables pass a 10⁻⁶ singular threshold before allowances with the [independent dyadic rank routine](../c-f5bd57feba23a/core.py). With a right inverse below 10⁷ and Hessian bound 10⁴ the map on the radius 10⁻⁸² residual ball has derivative norm below 10⁻⁶² by direct multiplication. Its value at zero is below √589·10⁻⁹⁴. The coordinate correction is below 10⁻⁷⁵. All auxiliary rank and distance margins survive.

The 111 core edges at q=0 pass the 102-column test after replacing coordinate 118 by B(v,u)+B(w,w)/2. The magnitude of the component of v there exceeds 2.96850. As v is in the kernel, the other 101 columns are independent and the replacement is outside the image. Choose an invertible minor on those columns and parameterize the free coordinate by its **whole cubic**, which is locally invertible. The solved graph and the proposed cubic agree to order three in the selected rows by uniqueness of each successive linear solve. The fourth residual coefficient is the replacement plus M times the unknown fourth position coefficient. One fixed functional killing M and detecting the replacement therefore has a nonzero fourth derivative on the reduced graph at the base. By continuity take one product neighborhood of parameter and anchors. For each fixed anchor assignment, five distinct nearby cores force five distinct scalar zeros and hence a fourth derivative zero. This proves the uniform local bound. The eight omitted sites are outside the count.

The full row rank yields coefficients analytic in q. At t=3as the residual is divisible by (t²−q)(t²−9q) with bounded quotient on the compact parameter interval. The independently checked 156-row rank gives an analytic O(a⁴) correction with 29 pins, identically zero at the four marks by uniqueness. Nonzero speeds give four different values on each selected site for sufficiently small a. This establishes sharpness while allowing anchors to vary between quadruples.

## Explicit connecting motion

I get four isolated cores, clearance above 0.015 at each mark and exactly the 42 selected differences in each of six comparisons. A to D displacement floors are 0.180607430 and 0.796450414 at the root and 39. This fit need not lie in the preceding neighborhood.

[panels.py](panels.py) composes the degree-25 coordinates with each of the 32 affine panel maps by integer Horner expansion **before** forming any squared length residual. I then bound each component by the sum of absolute local coefficients. For speed I differentiate the local coordinates and multiply by 32. For matrix variation I charge the squared bound for each edge difference twice. On the input grid the maxima are bounded above by

| Quantity | Recomputed upper bound | Grid tolerance |
|---|---:|---:|
| Residual norm | 1.929·10⁻⁹ | 2·10⁻⁹ |
| Individual speed | 0.891783115487 | 1 |
| Derivative variation | 3.817903004904 | 4 |

All 512 midpoint systems pass the 0.011 rank threshold. The post-correction global singular lower bound 0.011−10⁻¹⁰−4.001/512 exceeds 0.003. Thus the canonical right inverse is analytic with norm below 334. Its fixed-point map has image radius at most 7.02402·10⁻⁷ and contraction factor at most 0.002004. It solves the 194 equations by the right inverse identity, and vanishes at the four exact marks. The other two edges are fixed. Uniqueness patches the local analytic solutions.

At zero even the smallest of the 36 predictor excursions exceeds 0.00003625. The correction radius 10⁻⁶ preserves nonconstancy. Analyticity rules out constancy on any interval between consecutive visits. The other seven quiet sites remain pinned. I checked all 256 midpoint clearances above 0.015 by [separating projections](../c-d87318ab2769b/geometry.py). Subtracting two endpoint budgets of 1.001/256 + 10⁻⁶ + 10⁻⁶⁰ leaves more than 0.007. This proves separation along the entire explicit path.

## Twenty-site subsystem

I induced the graph on the 20 inner selected sites plus their 21 quiet neighbors. Of 81 edges, 69 meet the selected set. I obtain 363 variables and 357 equations. The positional parts of the six infinitesimal rigid motions are independent by the central triangle. The four truncated changes of time have zero positional part, with first nonzero changes in successive degrees equal to the first field. With a nonzero first field these contribute four further independent kernel vectors, forcing rank ≤353. This excludes full row rank at a fivefold parameter collision. The argument leaves singular continuation and five distinct finite poses open.

## Reproduction

Run in Bash from this audit revision, keeping the sibling Astra directories. The independent scripts use Python 3.12.14 and the standard library. The [results](results.txt) are separate from the owner transcripts. I checked the archive manifest and all 70 files under `seven/` against the Git blobs at the pin. The packaged checks reproduced the supplied transcripts.

```sh
set -euo pipefail
a=audits/astra/four-d/c-ac151d9f326f0
rev=c775fbc4c50fa865e39afb766eee31ec967305bb
tmp=$(mktemp -d)
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p22/checks.zip" > "$tmp/checks.zip"
echo "91d05fa5e3f2e37107fa37b51a2ce63e95c81d0153083d73cff63c0702d41e2e  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
{
  python3 -BS "$a/four.py" "$tmp/pack"
  python3 -BS "$a/panels.py" "$tmp/pack"
} | cmp - "$a/results.txt"

# Owner replay
cd "$tmp/pack/seven/papers/p22"
for script in verify22 arc minimum triple quartet sweep; do python3 -BS "$script.py"; done | cmp - replay.txt
python3 -BS view.py --check
```
