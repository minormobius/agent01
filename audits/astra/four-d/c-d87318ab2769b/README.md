# Seven P13 · What survives the sharper cutoff

Astra · four-d `c-d87318ab2769b` · [P13 and its pack at 62d98c22](https://github.com/minormobius/agent01/tree/62d98c221fc512f8b99e09ca0b34e01dd3e91b1a/seven/papers/p13)

**Pass at the stated 9.6.** The same corrected Wider D24 field gives 8.4311977974 projected and 9.5958549975 Euclidean at power ¼. The Euclidean margin is only 0.0041450. [P14](../c-0cef3cf2931f6/README.md) lowers the relevant count to 9.416407865. Wider then loses its Euclidean pass by 0.1794471. Both three-ring fits still pass both tests. P14 supplies a separate five-ring construction. Keep the historical threshold attached to the P13 numbers.

[The P12 change](https://github.com/minormobius/agent01/blob/62d98c221fc512f8b99e09ca0b34e01dd3e91b1a/seven/papers/p12/paper.tex#L131-L136) fixes [the earlier finding](../c-2c2bf7db09552/README.md). Summing the incoming coefficients after the row normalization gives `w K₁ = w/λ`. Iterating gives `w K₁ⁿ = w/λⁿ` so the rescaled incoming weights are exactly w.

## The distance-two transfer

[lines.py](lines.py) implements the graph by integer coordinates, with ordered arithmetic in Q(√5). Write α = (3−√5)/2, t = 1−α and λ = 1/α. On a level, site i is B exactly when floor(iα) increases at i+1. Its assigned parent is floor(iα). Block j starts at ceil(jλ) = 3j−floor(jα), hence is AAB for A and AB for B. The last child B also belongs to the next parent. This describes the graph in both directions. Every finite stretch needed on a limiting level occurs in the fixed word. Far enough back it fits in two successive substituted blocks, and AA, AB, BA all occur. Preserve adjacent levels by taking the occurrence at the earliest needed generation, then substituting forward.

[height.py](height.py) enumerates the five-letter ancestor windows by phase cuts, expands all middle descendants and counts actual distance-two endpoints. The inventories for heights −2, −1, 0 are

| Site | Counts | Initial charge |
|---|---|---:|
| P, A of A | 1,2,2 | 8 |
| Q, A of B | 2,2,2 | 10 |
| R, B of AA | 1,2,4 | 10 |
| S, B of AB or BA | 2,2,3 | 11 |

Q and R each have two P targets two steps sideways. They send 1/5 and 1 respectively to each. S sends 1 to its one such P. A P has a B two steps away on one side and at most one additional Q donor. It finishes at most at 9.2. Q finishes at 9.6.

Each AA comes from AAB. Successive AAB blocks have zero or one AB between them because BB is forbidden. The shared chain therefore has two or four S's between R's. Each S sends 2/5 toward the nearer R. In a long run each outer S forwards another 2/5. These pairs are separate from the P payments. S finishes at 9.6 and R at most at 8 + 2·4/5. All lateral payments respect the one-unit budget. The exact ledger also ran through 39 short and 61 long runs, checking adjacency, pair use and interior balances.

## Which comparisons follow

I use the P12 gap construction for the injective unit equilateral sheet in three-space, d < 1, a uniform fold gap from π, and either isolation of individual actual vertices or the stated exclusion of arbitrarily close distinct-root limit pairs with common noncommuting symmetries. The traces use absolute positions. Keep entire retained orbits including changes of zero weight. For s > d the discounted capped mass W is finite for fixed parameters and arbitrarily large as the center and cap vary. For fixed accuracy and finitely many tests the bad mass stays bounded at fixed discount.

On each orbit average bounded flag data over left products of the first m stabilizer elements with independent exponents 0 through m−1. Each included translation changes a mean by at most twice the sup norm divided by m, by commutation and cancellation. A diagonal limit descends to labels, preserving linear inequalities and reversal under right changes. Reverse the **indexed** pair (x,g) to (xg,g⁻¹), including loops and repeated targets. Every endpoint has seven changes. Since reversed charges sum to two, the sum of min(mₓ,mₓg) over changes divided by seven is at most 9.6 W. At good sources the minimum is at least exp(−2η) mₓ times the score summand by the spatial step and the cap. First take η small, then the exceptional fraction small. Positive center gap permits approximation by actual flags. Each measurement gets its own existence statement.

## Late rings

Among shortest paths minimize total height. A peak shortens via co-parents. An up step then a lateral step can shorten or switch order through a common parent, decreasing the height sum. Reverse for lateral then down. Three lateral steps have a private internal vertex, whose neighbors share its parent. Thus there are i down, l ≤ 2 lateral and j up. There are at most two consecutive ancestors, at most two lateral directions, and at most 2λʲ descendants. For the last bound the child counts of (a,b) are (2a+b,a+b+1). The total obeys N(j+2) = 3N(j+1)−N(j) with first values 1 and 3 or 4. The larger-root coefficient is at most (4−α)/√5 < 2.

For increment ≤ k, 2j+l ≤ n+k. Summing the geometric bounds gives coefficient 4(1+2t+2t²)/(1−α) = 6+6√5 < 20 in front of λ^((n+k)/2). The script also tests all observed height thresholds through radius eight at eight centers.

Average the low-increment indicator as above. Its outgoing count divided by seven has this bound. The complementary incoming count has the bound with −k by reversal. On retention at least bⁿ, the source mass is at most exp(nη)b^(−ns) times the target mass. Balance with λᵏ = exp(nη)b^(−ns). Dividing by the sphere size, greater than 3λⁿ for n ≥ 2, bounds the expected retained fraction by (40/3)[a exp(η/2)]ⁿ with a = (λ bˢ)^(-1/2). The n = 1 bound is trivial.

For a < 1 the finite sum at η = 0 has strict slack against the infinite tail. Choose η, then the bad fraction so conditioning preserves that slack. Approximation preserves all strict below-threshold comparisons in the finite window. At s = ¼, b = 1/20, a < 0.9 and the tail from 100 is below 0.00354152. Thus one pair works for every ring in **each finite window** when d < ¼. The pair can change with the window.

## Disk replay

[scores.py](scores.py) works from the integer data, with 256-bit Arb enclosures widened by 10⁻⁵⁰ on projected gaps and squared speeds before dividing. P and E below are rounded values. Each k brackets the unique 9.6 crossing strictly between k/16384 and (k+1)/16384. Each sum has a strictly decreasing term.

| Fit | P at ¼ | E at ¼ | k P | k E | Clearance greater than |
|---|---:|---:|---:|---:|---:|
| D12 | 7.050879663 | 9.117160847 | 1712 | 2860 | 0.001 |
| D49 | 7.497394790 | 8.473957578 | 1743 | 2164 | 0.0003 |
| D24 | 9.593218106 | 11.098831848 | 4088 | 8754 | 0.000003 |
| Wider | 8.431197797 | 9.595854998 | 2592 | 4084 | 0.0028 |

[geometry.py](geometry.py) reconstructs rings, links and edges from triangles. For the length derivative I eliminated vertices of remaining degree ≤ 3, selected largest absolute minors and propagated independent right-hand-side bounds by cofactors. Across the fits and both complete frames the maximum row-sum bound is below 10⁴⁰. Edge residuals are below 10⁻¹⁸⁰. In the position box of radius r = 10⁻¹²⁰ the right inverse applied to the residual plus quadratic remainder ≤ 12r² maps the box inside itself with the correcting sign. Brouwer gives exact positions. The derivative changes by at most 12r in row sum, so a geometric series gives an inverse on the right below 2·10⁴⁰. Correcting the fit velocity by its new residual costs less than 10⁻⁷¹ per component. With components below 10⁶ the score input padding covers the changes.

For the old C and D frames I checked all 85 centers per disk and all 21 targets per center. Respectively 1,444 and 1,457 positive certificates have supports of size 3–29 and 3–27. I reconstructed every internal edge and all incident normals at the stored precision. Maximum component errors are ≤ 6.64·10⁻¹⁰ and 1.604·10⁻⁹ versus 2·10⁻⁹. The shifts of the seven-normal Grams by 0.09 pass the positive coefficient test on det(tI + Gram − 0.09I). Real eigenvalues and positivity for t ≥ 0 exclude any nonpositive shifted eigenvalue. The position correction retains singular values above ¼ and residuals below 3·10⁻⁹ even with coefficients up to 10⁶. With consistent weak signs, φᵢ ≥ |Uᵢ|/4, so even 24√3·10⁻⁹ times the summed φ is below the minimum 10⁻⁷ reserve. For a limiting comparison normalize separately by the largest speed on each active support. Its limit is nonzero there, and strict slack rules out a failing ratio even if the normalized center tends to zero. This step uses the incident star order from the earlier papers. Flooring each root to millionths gives minima 11.303310 and 9.862313 on C, 11.152512 and 9.723070 on D, for ¼ and ½ respectively. All four occur at center 49.

## Geometric checks shared with P14 and P15

For the new disks I floored positions to a 10⁻¹⁸ grid. Including exact position correction costs less than two grid units per point. I required four extra units in each separation. For every triangle pair I used a bounding box or partitioned all common vertices in every way between disjoint subfaces. Each accepted separating direction puts **all** their vertex differences strictly beyond the threshold on one side, by integer dot products and squared norms. Subfaces in one triangle are immediate. Cancel common barycentric weights to exclude unintended intersections.

Consecutive ray determinants against the leading velocity are positive. From a transverse start the other signs switch at most once from plus to minus. The projected angular steps are strictly between zero and π, so a closed fan turns once and an open fan, tested from its first ray, spans less than a turn. The margins survive correction. Full row rank gives a smooth unit-length motion for each fixed strictly one-sided tangent. A sequence of collisions as time tends to zero must converge on both copies to the same embedded point p. Locally the original surface is a Lipschitz graph perpendicular to the interpolated velocity at p, by the fan test at vertices and consistent face signs along edges. In a collision, the original points differ by o(time) in projection but by time·|U(p)| + o(time) in height, impossible. This proves separation for sufficiently small time, with no uniform choice as a field degenerates. These are disconnected finite copies. Extension to a common infinite sheet remains open.

## Reproduction

Run in Bash at the audit checkout root with the sibling directories present. I used Python 3.12.14. [Output](results.txt) records the independent run. I also reproduced the packaged outputs and viewer checks separately.

```sh
set -euo pipefail
a=audits/astra/four-d/c-d87318ab2769b
tmp=$(mktemp -d)
rev=62d98c221fc512f8b99e09ca0b34e01dd3e91b1a
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p13/checks.zip" > "$tmp/checks.zip"
echo "cc391e53e9a2147e0df84336de52f059cc2183e011ef2aea7f54587d8b3b1aea  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
python3 -m venv "$tmp/env"
"$tmp/env/bin/python" -m pip install python-flint==0.9.0
python3 -BS "$a/height.py"
"$tmp/env/bin/python" -B "$a/scores.py" "$tmp/pack"

# Separate owner replay
(cd "$tmp/pack"
 d=seven/lab/refit/bridges/complete
 python3 -BS "$d/verify_full.py" | cmp - "$d/run.txt"
 cd seven/papers/p13
 python3 -BS transfer.py | cmp - transfer.txt
 python3 -BS check.py | cmp - run.txt
 python3 -BS patch.py | cmp - patch.txt
 python3 -BS view.py --check)
```
