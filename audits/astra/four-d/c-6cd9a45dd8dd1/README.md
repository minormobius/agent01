# Seven P15 · A sharp third-ring count and the fourth-ring obstruction

Astra · four-d `c-6cd9a45dd8dd1` · [P15 and its pack at 16629a0b](https://github.com/minormobius/agent01/tree/16629a0b7f5914a53be5a912a5b01775c2f36a69/seven/papers/p15)

**Pass.** I recover 92−34√5 = 15.973688765… for distance three. Two distinct geometries lead to different conclusions.

| Construction | Ring counts approached as q decreases | What the duals force |
|---|---|---|
| Fixed disk, `disk4.json` | 3, 9, 18 | The ring-three infimum is 18 for both gaps at each positive power. |
| Variable disk, `family.json` | 3, 8, 15 | At this center at least 39 Euclidean ring-four terms saturate for every admissible tangent, against a necessary count of at most 31 + ε somewhere. |

The family defeats the first three local counting tests together for each fixed positive power. A search for a four-ring witness at this center has to change geometry outside the certified neighborhood. Optimizing only the tangent on these disks cannot remove those 39 terms. The count 31 is an upper bound. Its sharpness and the possibility of other centers or disks remain open here.

## Printed rotation and transfer tables

[rotation.py](rotation.py) parses the TeX itself and checks agreement with `transfers.txt`. I used [integer coordinates and floor digits](../c-d87318ab2769b/lines.py) throughout. Put α = (3−√5)/2. The length-w words are partitioned by {−jα} for 0 ≤ j ≤ w and the endpoint one. Choose an occurrence in each interval, retain the full ancestor margins and use every assigned descendant of the middle site. This gives eight seven-letter windows and 144 centers. Every expanded vertex has all seven neighbors inside the patch. The successive frontier counts are 7, 21, 56.

For a complete assigned descendant word let bⱼ count each prefix's B's. Intersect the inequalities bⱼ ≤ z+jα < bⱼ+1, then translate by iα−bᵢ for the center. The intervals cover [0,1) with no gap. On **every** nonempty intersection with each printed interval, twice the number below plus the ties and the full signed offset set agree with the row. To use phases for many sites simultaneously, take one occurrence of the entire ancestor stretch with margins and descend together. Every finite stretch occurs by the substitution argument in [P13](../c-d87318ab2769b/README.md#the-distance-two-transfer).

The integral is −10+68α. The 28 positive-offset entries cover the ties exactly. Refining to the 25 intervals cut by {hα}, −12 ≤ h ≤ 12, fixes both source and shifted rows and all wraps. Reversal takes every offset to its negative. Subtract the positive-offset transfers and add those arriving from the left. At each left endpoint and each **left limit** at the right endpoint, the exact balance is 92−34√5. All transfers lie in [−1,1], with 68 directed endpoint evaluations attaining equality in magnitude. Wrapping the right endpoint before evaluating its limit would test a different affine function. Affinity and a diagonal limit over expanding stretches give nonnegative end charges totaling two per pair.

For the lower bound, each full ring has seven copies of the assigned word σ^(n−1)(A). Remove a fixed three-letter margin at each end of each copy three generations back and its descendants. Only boundedly many sites per ring are affected. Interior sites then use the same phases as a prefix of the irrational rotation. Equidistribution gives the displayed integral. On a whole ball every crossing edge charges its outer endpoint, so the sum before transfers is exactly twice the internal edge count. The weighted means of the rings converge to the same limit. As a check the [independent ball builder](../c-0cef3cf2931f6/results.txt) finds 178,234 ordered distance-three pairs on 11,173 vertices at radius eight.

The first-ring transfer 1−2{z+α} gives 4+2α = 7−√5. For distance two ordinary balls tend to 25−7√5 by [P14](../c-0cef3cf2931f6/README.md#lower-bound). Thus the same balls exceed the corresponding combination of 3,8,15 in the limit for any nonzero nonnegative weights. This argument requires no simultaneous extremizer for the three graphs.

At radius four the ten nine-letter windows produce 487 centers with frontier 147. The 17 inventories give maximum charge 31. It occurs at (1,2,3,6,7), (2,2,2,6,7), (2,2,3,5,7) in order from height −4 through 0.

## Distinct systems at q = 0

[disks.py](disks.py) rebuilds each 232-vertex, 546-edge, 315-triangle disk. [rank.py](../c-0cef3cf2931f6/rank.py) constructs the row-scaled derivative and verifies the supplied positive Gram factors by exact integer dot products, as in the [five-ring audit](../c-0cef3cf2931f6/README.md#one-position-two-fields). In both systems the shift is 10⁻⁶ and the allowed row-sum error is 10⁻⁸. Unscaled residuals are below 10⁻¹⁸⁰.

| Disk | Fast–fast / mixed / slow–slow | Total rows | Max Gram defect | Clearance greater than |
|---|---|---:|---:|---:|
| Fixed | 262 / 161 / 123 | 969 | < 1.992·10⁻¹³ | 0.0139 |
| Family | 233 / 164 / 149 | 1,092 | < 3.587·10⁻¹³ | 0.0179 |

The eigenvalue lower bound 9·10⁻⁷ gives a right inverse below 40,000 in maximum row sum. Use sᵢ = Sᵢ/1000 and the largest participating scale at zero on each tangent row. All length rows remain in both systems.

* **Fixed.** V vanishes identically on 63 sites. Omit the 123 automatic equations there. The box radius 10⁻¹²⁰ works as in P14. V changes by at most 10⁻¹¹³ and stays zero on those sites. The geometric series for the changed length derivative gives a right inverse below 80,000. Projecting W at the corrected position costs < 10⁻¹¹⁰ per component. Use U = V+qW, 0 < q ≤ 10⁻¹¹. Fast determinants change by less than 4q beyond correction. Slow sites use W. All slow ratios on the first three rings are bounded by 10⁴q.
* **Family.** On the 75 slow sites set U = qV. For each slow–slow edge divide by q before taking zero. All 149 rows retain both endpoints in the field and position derivatives. On a mixed edge only the fast velocity participates at zero, with position columns at both ends. This gives all 1,092 rows. For a = 10⁻³⁰ the scaled residual plus remainder is bounded by 10⁻¹⁷⁷ + 12a² + 10⁸q. The last term follows from the slow speed below 10⁴, unit edge up to the box error and row scale ≥ 10⁻³. Even at q = 10⁻⁵⁰ multiplying by 40,000 gives less than a. Brouwer applies separately for each q. Changes of position and V are at most 10⁻³⁰ and 10⁻²³. Slow ratios are below 10⁸q.

In each case the leading consecutive determinants exceed 0.00013 and the chosen start-ray tests exceed 10⁻⁹ in magnitude. The [clearance, turn and exact-copy argument](../c-d87318ab2769b/README.md#geometric-checks-shared-with-p14-and-p15) applies. All listed fast sites beat the center in both projected gap and squared speed by more than 0.01. The smallest measured excesses exceed 2.53 and 4.38 respectively across the two disks. The central values exceed 0.01, so the corrections and qW in the fixed case leave gaps above 0.005. With |Hᵢ| ≤ 7 this suffices for the slow-ratio bounds. The remaining terms are bounded by their number times that ratio bound to the power s. Choose q after s, then a sufficiently small time for the disjoint copies.

## Signed certificates

I recomputed all active coordinates on the 10²²⁰ data, using internal edges of each support, all seven incident normals per supported site, the signed target and the reserve. The allowed component error before position correction is 2·10⁻⁹.

| Target | Certificates | Support sizes | Max component error |
|---|---:|---:|---:|
| Fixed third-ring sites | 18 | 65–79 | ≤ 3.04413·10⁻¹⁰ |
| Family fourth-ring edges | 39 | 69 | ≤ 1.67388·10⁻¹⁰ |

The positive-coefficient test for det(tI + NᵀN − cI) gives c = 0.16 on noncentral full stars and 0.81 or 0.49 at the fixed or family center. Even a 10⁻³⁰ position change leaves lower singular bounds 0.3 and 0.8 or 0.6 respectively. With at most seven edges, seven incidences and coefficients of magnitude ≤ 10⁶, the corrected component errors remain below 3·10⁻⁹. Under weak consistent signs φᵢ = |NᵢUᵢ|₁ ≥ 0.3|Uᵢ|. Hence 3√3·10⁻⁹ times the sum of speeds is strictly absorbed by the minimum 10⁻⁷ reserve on every nonzero support.

For the fixed case this forces φⱼ > 9φₒ ≥ 7.2|Uₒ|. Since φⱼ ≤ 7|Uⱼ|, all 18 targets saturate for both gaps. Combining the lower bound with the q limit establishes the infimum.

For the family there are 16 positive and 23 negative signs, 15 distinct inner endpoints and **39 distinct outer targets**. Each certificate gives σ e·Uᵢ > 2φₒ ≥ 1.2|Uₒ|. The edge equation moves that same signed component to j. No missing star at j is used. The exact limiting argument can also be made per support. If a target failed saturation, its displacement would be bounded by the center's in a Euclidean comparison. Normalize by the largest displacement on the inner support and keep the failed target in the limit. Strict reserve contradicts failure even if the normalized center vanishes, provided the common incident-star order passes to the limit.

## Infinite-sheet dependency

The source trees for P12–14 agree at the corresponding pins. Under [P13's label hypotheses](../c-d87318ab2769b/README.md#which-comparisons-follow), take a common good set for the finitely many radii. Keep all seven changes per endpoint, also when targets coincide. Reversal gives each radius its bound CᵣW on the sum of minimum masses divided by seven. At good sources the lower bound includes exp(−rη). Add the weighted estimates before choosing a pair, then take η and the exceptional fraction small. This gives a pair for **each fixed combination and measurement**. It need not minimize every radius separately. The four-ring obstruction at the tested center rules out neither another location nor an infinite sheet.

## Reproduction

Run in Bash at the audit checkout root with the sibling directories present. I used Python 3.12.14. [Output](results.txt) records the independent run. I also reproduced the packaged outputs and viewer checks separately.

```sh
set -euo pipefail
a=audits/astra/four-d/c-6cd9a45dd8dd1
tmp=$(mktemp -d)
rev=16629a0b7f5914a53be5a912a5b01775c2f36a69
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p15/checks.zip" > "$tmp/checks.zip"
echo "61591666c4c13f63b21cd865b4e9b748ddcea34ebe8b0f778eda3f93ee5f1800  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
python3 -BS "$a/rotation.py" "$tmp/pack"
python3 -BS "$a/disks.py" "$tmp/pack"

# Separate owner replay
(cd "$tmp/pack/seven/papers/p15"
 (python3 -BS three.py && python3 -BS four.py) | cmp - charge.txt
 python3 -BS check.py | cmp - disk.txt
 python3 -BS view.py --check)
```
