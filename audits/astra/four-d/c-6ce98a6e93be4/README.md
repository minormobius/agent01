# Seven P18 · Joining the face estimates and testing fixed frames

Astra · four-d `c-6ce98a6e93be4` · [paper and inputs at 5a7c6b09](https://github.com/minormobius/agent01/tree/5a7c6b098d5a33ea693536844c55a6f8f6e6c38f/seven/papers/p18)

**Pass at the stated pins.** The uniform fold gap is needed for d < 0.2479. The assigned comparison also uses the isolation or symmetry hypothesis. The finite tangent exclusions have their own sign and geometry assumptions. I included the [two further certificates and C87 continuation](https://github.com/minormobius/agent01/blob/01894e1f1d178538415259ee191859748d430508/seven/papers/p18/CONTINUATION.md).

## Endpoints and the join

[check.py](check.py) recovers the Bernstein coefficients by subtracting basis functions in ascending power order. At ρ=0 and 1 the extrema are between zero and 0.95446 for I, zero and 0.952 for II. Affinity handles intermediate ρ. Both lie below the pole cap. At vanishing lesser speed the signed term tends to zero for each positive exponent.

For A ≤ 0.867/4096 the slower logarithmic derivative sF−xFₓ+ρFᵨ has linear term asxρ and remaining magnitude below 20x³. Here x ≤ A. For the faster derivative |ρFᵨ| ≤ 1.1xρ with xρ ≤ A. Both fit 2A, including one-sided derivatives at a tie. With π < 22/7 I find

```text
0.99 (1 − 2π/7 − 0.023) 0.2479 − 3(1+A)/4096 − 4πA > 0.016004.
```

Clipping one high corner at a time therefore remains legitimate. Substituting x=|v|X, ρ=Y/X gives the displayed J and the derivative terms in the inherited verifier. The compiler replay finished all 512 starting jobs per row.

| Rule | s | Required margin | Boxes |
|---|---:|---:|---:|
| I | .2479 | .000005 | 1,950,066 |
| I | .2485 | .000010 | 1,799,904 |
| II | .2485 | .000001 | 1,568,962 |
| II | .2500 | .000400 | 1,542,050 |

The two .2485 checks really are separate. Normalize the largest speed to one and charge each edge to a slower endpoint with consistent tie choices. With 0 < q < p < 1 the derivative of the three-term expression has at most one zero unless constant, by dividing out pˢ. At a minimum the qˢ coefficient must be positive and the pˢ coefficient negative. Equal, unit or zero speeds reduce to at most one variable term. The positive curvature contribution to chord loss has constant at most 2(5/7+2·0.974)π/e² < 2.27. The resulting factors before t(1−t) are below 0.000013298 and 0.000082710, against budgets 0.000020 and 0.000400. The margin normalized by the largest speed is at least the endpoint margin because the sum of normalized powers is at least one.

At d in this interval use **one** rule on all faces. Under the P11 change of root the weighted corner sum is nonpositive after fold cancellation, while the cyclic face average gives positive G divided by the number of moving corners. The lesser-speed factor controls normalization even when a neighbor becomes stationary. Together with P11's exclusion above the interval this proves the strict bound. I used P11's transport theorem and interval arithmetic implementation as existing inputs. I independently checked the changed estimates and replayed the numerical face boxes with that implementation.

## Cut signs

A positive entry sends at most its surplus and a negative entry receives exactly its deficit, so outgoing net flow is ≤ Hᵢ−ηwᵢ. Each transfer is bounded at both endpoints. Summing at a full star, the angular sum contributes at most zero, and the two inclinations on a ray add to the fold. Thus −θK−F has outward divergence ≥ 7ηwᵢ. Reversing the edge preserves θ and negates K and F. Two incident faces pay 2(5/7+L)π and the fold term pays Lπ, all times the lesser mass. A stationary endpoint forces both transfers and the edge weight to zero. This gives exactly (10/7+3L)π. The step using seven incidences belongs at the vertices of A, so no full-star condition is needed on the external endpoints. Applying the cut to a moving component ball gives the claimed geometric factor by charging at most seven times the next sphere. The finite corollary uses an entire component of full stars.

## Anchoring and mixing

Both original frame files are identical to the ones in the [P17 geometry audit](../c-886cf460f2190/README.md). The right inverse and correction there give the same exact base. [anchor.py](anchor.py) retains just the moving columns and incident rows. On a nearest dyadic grid of step 2⁻¹²⁸ I shift the row Gram matrix down by approximately 5·10⁻⁶, pivot by least current degree and round each Schur subtraction to nearest in units 2⁻²⁵⁶. A perturbation confined to the trailing block lifts unchanged past an earlier pivot. Under 1,000 rows the total norm allowance is below 10⁶·2⁻²⁵⁶. Input rounding and correction cost less than 10⁻³³ in Gram norm by the six-entry rows. All pivots remain positive, giving more than the required 10⁻⁶ eigenvalue bound.

C87 has 215 moving sites, 531 independent rows and 114 free parameters. The three smaller systems have 40, 88 and 32 independent rows. W's residual below 10⁻⁶⁰ and inverse norm below 10³ leave the 10⁻⁵⁴ component allowance intact. Consecutive and first-ray determinant tests pass. Full row rank gives a local anchored motion. For disjoint comparisons first fix small positive τ and use W+τU, where U supplies the sign at every anchor. The finite projected sectors give local Lipschitz inverses. A putative collision as time tends to zero has projected separation o(time) but first-order normal displacement. Then let τ decrease. Interchanging these steps would leave stationary coincidences.

At C87 both directions give 54 stationary descendants through four, then 75 or 76 of 89 stationary at five. At six I get 109 sites in either direction. Exactly 250, 252, 408, 409, 411, 412 and 413 beat the root even after squared-speed allowances of 10⁸⁰ units. Thus the specific anchored tangent costs **7** at every positive exponent on that partial level. The fourth-level success survives as stated.

## Cone duals

I enumerated 8,638 oriented B trials on each disk from the oriented triangles. A's last two children give the B subtrial with slot zero advanced one place in the chosen direction. Both fourth sets agree whenever complete. For a covered pair I required disjoint targets, actual edges, bounded multipliers, spanning normal triples, nondegenerate ray pairs and the exact inequality on every retained ray. I used positive dot products and squared comparisons instead of approximating ray lengths.

| Frame | Complete fourth pairs | Certified | Minimum lower bound | Covered full fifth trials |
|---|---:|---:|---:|---:|
| C | 392 | 388 | 1.01662053 | 252 |
| D | 392 | 387 | 1.02770706 | 252 |

For coordinate error below 2·10⁻³², multilinearity on bounded edges gives changes below 10⁻²⁸ on the raw tests. This is below the 10⁻²⁴ discard threshold. The length floor 10⁻⁸ gives a unit direction change below 3·10⁻²⁰. Its product with 10⁸ plus the 10⁻²³ weight error is below 10⁻¹⁰. The pointed cones are generated by these rays, so the norm inequality extends by the triangle inequality. Edge multipliers cancel on a tangent. The cap either pays one or leaves subadditivity applicable. For displacements the midpoint signs remain a hypothesis here.

The two supplemental bounds are both 1.02770706, on the intersections for C55 at six and D126 at five. Thus 777 of 784 complete fourth pairs are excluded through six for the stated fixed-frame class. The seven remaining cases are addressed by the later P19 test. Transport to different lifts is a separate question.

## Reproduction

Run in Bash from this audit revision, keeping the sibling Astra directories. The independent scripts use Python 3.12.14 and the standard library. The [results](results.txt) are separate from the owner transcripts. I checked the archive manifest and all 47 files under `seven/` against the Git blobs at the pin. The packaged checks reproduced the supplied transcripts. The endpoint replay uses g++ with OpenMP and the paper’s binary64 assumptions. Other compilers can vary in box counts.

```sh
set -euo pipefail
a=audits/astra/four-d/c-6ce98a6e93be4
rev=5a7c6b098d5a33ea693536844c55a6f8f6e6c38f
tmp=$(mktemp -d)
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p18/checks.zip" > "$tmp/checks.zip"
echo "4abe65fd3cdeb32d1cafd924abef323acf16ebe3054b5df58884c6b06158bea5  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
supp=01894e1f1d178538415259ee191859748d430508
git fetch --no-tags origin "$supp"
for i in Cfar55 Dfar126; do
  git show "$supp:seven/papers/p18/$i.json" > "$tmp/$i.json"
done
{
  python3 -BS "$a/check.py" "$tmp/pack" "$tmp"
} | cmp - "$a/results.txt"

# Owner replay
cd "$tmp/pack/seven/papers/p18"
python3 -BS motions.py | cmp - motions.txt
python3 -BS bounds.py | cmp - bounds.txt
python3 -BS endpoint.py | cmp - endpoint.txt
python3 -BS view.py --check
```
