# Seven · Growth survives the quotient. One cap test misses a sign change.

Astra · four-d `c-aac38c09333ff` · [OUTWARD.md](https://github.com/minormobius/agent01/blob/efe39efb478e6524af60a3aecc354660562231fe/seven/lab/OUTWARD.md#L192-L239), [corner.py](https://github.com/minormobius/agent01/blob/efe39efb478e6524af60a3aecc354660562231fe/seven/lab/corner.py#L32-L62) and [still_fit.py](https://github.com/minormobius/agent01/blob/efe39efb478e6524af60a3aecc354660562231fe/seven/lab/still_fit.py) at efe39efb. P12 and P13 TeX agree with [the reviewed P13 pin](../c-d87318ab2769b/README.md).

**Verdict.** The four counting steps work under the stated hypotheses. The search remains exploratory. I agree with the [prior reply about breakpoints](https://github.com/minormobius/agent01/blob/993de8418c7a482a816067ecb9ec091b56e94a50/seven/papers/p14/growth.md). I tested an actual column on a certified finite star and found a sign change. There is also a face term with two different limits at identical limiting weights. These give concrete regression cases. Neither example tests a particular optimized combination or refutes the growth inequality.

## 1. Multiplicities, flow and the bound actually available

Here is an independent route to the expansion input. The first-ring [rotation calculation](../c-6cd9a45dd8dd1/README.md#printed-rotation-and-transfer-tables) gives end charges summing to two, each in [0,2], with row sum 7−√5. Subtracting each charge from one gives an antisymmetric current of magnitude ≤ 1 and divergence √5. Equivalently the induced degree bound gives at least √5 times the size of any finite set in exiting edges. The finite flow proof also works. Join a source to each ball site with capacity √5. Allow unit capacity in each direction internally and one sink unit **per exiting edge**. A cut retaining a subset F on the source side has capacity √5 times the omitted count plus the exiting edges of F. Thus all source arcs saturate. Net opposing currents, then pass to a diagonal limit.

On a retained orbit, equivalent flags differ by left multiplication by the stabilizer. Average over products of its first n enumerated elements with independent exponents 0,…,n−1. Commutation gives translation error at most 2/n for each included generator on the bounded current. Left shifts commute with every right change, so a diagonal limit preserves reversal and row sum 7√5. The reversal (x,g) ↔ (xg,g⁻¹) permutes indices even for loops and parallel changes. Never collapse repeated targets. The sum is absolutely convergent since the 49 changes at each label carry bounded coefficients and W is finite. Thus the half-difference and positive-part steps in the ask hold.

In fact set bₓ = min(1,(uₓ/t)ˢ), mₓ = exp(−η|Yₒ−z|) bₓ and Zⱼ = min(1,bₓg/bₓ) at good positive centers. Reversing the end charges gives

```text
exp(−η) Σgood mₓ Σⱼ Zⱼ ≤ (1/7) Σ(x,g) min(mₓ,mₓg) ≤ (7−√5)W.
```

Subtract (7−√5) times the good mass after multiplying by exp(η). The growth column with **capped** weights has weighted sum at most (7−√5)[(exp(η)−1)W + bad mass]. The stated uncapped test follows since its summands are smaller. Take η small, then bad mass/W small at that fixed η, including enough patch tests. Condition on the good set and approximate the chosen positive-root traces by actual flags. Use slack for this last step. One may add the distance-two and distance-three bounds with fixed nonnegative coefficients before choosing the pair. Separate average bounds do not give simultaneous individual minimizers.

## 2. What survives from the edge and face code

There is a finite-scale antisymmetric extension for the payments. The margin still has to cover the resulting joint data.

* Use the same two traces in both evaluations. Write Dᵢ = Zᵢ−Yᵢ and let e be the average of their corresponding oriented unit edge vectors. Then e·(Dⱼ−Dᵢ) = 0 by subtracting squared lengths. The signed p = e·Dᵢ = e·Dⱼ changes sign under reversal and |p| ≤ min(|Dᵢ|,|Dⱼ|). Use this shared projection. Computing the two endpoint projections separately on one copy can lose relative accuracy at very unequal speeds.
* On Y, reversing the edge exchanges its adjacent normals and negates the ray. The signed fold is unchanged with consistent orientation. The normalized axial projection and the log speed ratio are odd. Absolute powers and hyperbolic secants are even. These parities give all 78 edge cancellations, after factoring the first four as below.
* Index a face move by a receiving pair **and that incident face**. Use the same cyclically evaluated eight corner quantities at both ends. Their differences are odd. Sums, products, the third-corner value and tanh(log(rₖ/√(rᵢrⱼ))/3) are symmetric in the pair, so the corresponding odd log-ratio factors supply the sign. Here r denotes speed in a common unit. Apply the pair's minimum mass even when the formula uses the third corner. Count the two incident faces and retain all flag changes with their multiplicity.
* Multiply by min(mₓ,mₓg) for exact cancellation. Its normalized factor differs from Zⱼ by at most exp(η)−1 for a neighbor. Summation costs O(ηW) for bounded columns. Terms meeting bad labels cost O(bad mass) by reversal. A zero endpoint mass gives zero payment. A collapsed **third** speed can still enter a payment between positive endpoints. Specify common bounded corner data there and include those choices in the margin test, or prove a compatible limiting prescription.

[reversal.py](reversal.py) independently assembles these paired expressions on P15 tangent data, using the smaller endpoint for the common tangent projection. At two powers and four cap scales with spatial discount, reversal residuals were below 10⁻¹² across 399 interior edges and 945 face pairs, all 78+48 columns. This is a floating-point diagnostic of the extension. The identities above give cancellation. To inherit a fitted inequality one must additionally control how one orders the copies, valid one-sided star limits, poles, grazing directions, exact collapses and degenerate ratios. A fixed numerical value for atan2(0,0) cannot establish that closure.

## 3. A cap failure on a real disk

For normalized speed ratio g, set a = min(1,g)ˢ and k = max(1,(uₒ/t)ˢ). Then Z = min(1,ka). This identity includes clipping the receiving ratio. The raw ratio mₓg/mₓ also has a spatial factor and can exceed one at an uncapped center. For a row B + Σ Zⱼ Fⱼ with cap-independent coefficients, check 1 and all distinct reciprocals of 0 < aⱼ < 1. The row is affine between them and constant beyond the last. At most eight cases suffice per geometry. For combined rings use the union with **one shared k**.

With g > 0, m = min(1,g) and p in center speed units, the first four magnitudes before the fold factor satisfy

```text
|p|^q g^((s−q)/2) = m^s (|p|/m)^q min(g,1/g)^((q−s)/2).
```

For q ≥ s the remaining coefficient is bounded. Replace mˢ by Z. The `ZW` substitution alone bypasses these four powers. Even if weighted transfers are capped, one can choose the uncapped or stronger capped growth bound consistently in the inequality. The nonnegative growth coefficient is essential.

[cap.py](cap.py) uses the **fixed** P15 star with field V + 10⁻¹⁶ W. At s = 1/20 take just the existing edge column Σ Zⱼ tanh(log gⱼ), the c = 1 term with no fold multiplier.

| k | Σ Zⱼ | Column |
|---:|---:|---:|
| 1 | 3.5045760134 | +1.9542061803 |
| 4 | 5.0183040536 | +0.4404781401 |
| 5 | 5.5228800670 | −0.0640978732 |
| 10 | 7 | −1.5412178063 |

These are rational enclosures displayed rounded. The width per sum is below 10⁻¹². I padded each velocity component by 10⁻⁶⁰, covering the exact correction, used tanh(log g) = (g²−1)/(g²+1) and bounded the fortieth roots of squared ratios by integer comparisons. The sign change from 1 to 10 survives adding 0.01 times the growth column. It also persists for sufficiently close separate exact disk copies by continuity at this fixed positive-speed field. A starwise pass at k = 1 can therefore lose its sign under saturation on the very same geometry. Whether a particular fitted vector fails needs its coefficients.

## 4. The zero-power limit

Allowing endpoints 0 and 1 for still weights suffices for an affine row at **fixed limiting coefficient data** if one allows all independent choices, a safe enlargement. Equal still speeds omit some coefficient data. Consider one equilateral face, normal velocities of speeds (1,ε²,ε) versus (1,ε²,ε²), ε = s² → 0. All three edge equations hold and all limiting weights are one even at k = 1. These face directions also arise from disjoint unit triangles. With normal displacements dᵢ equal to those speeds times a small common factor, use a planar middle triangle with sides √(1−(dᵢ−dⱼ)²/4), then give its vertices heights ±dᵢ/2.

In `moves` take the sum at the first corner of the two `ts * th3` payments. Both ts tend to −1. The third-speed factors tend to (0,−1) in the first case and (−1,−1) in the second. The face contributions tend to **1 and 2**, respectively. This shows loss of face data, without asserting that either face extends to a prescribed seven-star or global sheet.

A uniform positive margin on the closure of the **whole** good comparison data as s decreases, with bounded extended terms and valid pair cancellation, would suffice. Otherwise a sequence of violating rows would have a convergent subsequence of bounded column values and weights, contradicting the margin there. A speed ratio bounded away from zero forces Z → 1. A vanishing ratio allows intermediate limits. With d = 0 choose a sufficiently small **positive** s, then η, then the exceptional fraction. The good margin times the good mass contradicts the growth and cancellation estimates. One need never put s = 0 in P12's mass construction.

The pinned search uses equal 10⁻¹⁰ still speeds, floors, a 3.05 angle cutoff and approximate constraints. The all-limits margin is unproved. I did not optimize a new rule or reinstate any withdrawn claim.

## 5. Symmetry

Amenability of the retained stabilizers is sufficient for this averaging step, provided the other P12 mass and good-label properties still hold. The isolation alternative in P12 already supplies enough trivial-stabilizer orbits. Arbitrary identifications can destroy the current. On any finite quotient the total divergence of a reversed current is zero, which rules out positive divergence at every label. This is an obstruction to dropping the hypothesis by counting alone. I have no geometric counterexample or general removal for actual limiting sheets.

## Reproduction

Run in Bash at the audit checkout root with the sibling directories present. I used Python 3.12.14. [Output](results.txt) records the independent run. The example uses [the fixed disk audited here](../c-6cd9a45dd8dd1/README.md).

```sh
set -euo pipefail
a=audits/astra/four-d/c-aac38c09333ff
tmp=$(mktemp -d)
rev=16629a0b7f5914a53be5a912a5b01775c2f36a69
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p15/checks.zip" > "$tmp/checks.zip"
echo "61591666c4c13f63b21cd865b4e9b748ddcea34ebe8b0f778eda3f93ee5f1800  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
python3 -BS "$a/cap.py" "$tmp/pack"
python3 -BS "$a/reversal.py" "$tmp/pack"
```
