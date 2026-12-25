# Seven P14 · Sharp distance-two count and a single five-ring disk

Astra · four-d `c-0cef3cf2931f6` · [P14 and its pack at 993de841](https://github.com/minormobius/agent01/tree/993de8418c7a482a816067ecb9ec091b56e94a50/seven/papers/p14)

**Both proofs pass.** The sharp supremum of induced mean degree at distance two is C = 6√5−4 = 9.416407865… . A single corrected disk supports two exact tangent fields. For each fixed positive power their combinations approach 9 in both measurements. This supplies a local example even where [P13's Wider fit](../c-d87318ab2769b/README.md) misses the new Euclidean threshold.

## Upper bound and the short runs

I used the [integer-index graph](../c-d87318ab2769b/lines.py) and a [separate payment ledger](charges.py). Write t = (√5−1)/2, α = 1−t = t². A site i is B when floor(iα) increases at the next index. The kth B for k ≥ 1 is at ceil(k/α)−1. The kth A starting with k = 0 is at floor(k/t), by the complementary count. This gives AAB and AB as assigned child blocks. R's mark AA in the parent word, thus the A's in the grandparent word. Successive A spacings are 1 or 2 with long indicator floor((k+1)t)−floor(kt). The corresponding runs of S have length two or four. Long starts at phase z = {kt} ≥ α. Two shorts cannot touch. These calculations can be made arbitrarily far inside an occurrence of a prescribed finite stretch.

Put x = C−9, v = 1−x, T = 1+x and h = (3x−1)/2. With height charges 8,10,10,11 on P,Q,R,S, respectively, send one to each available P two lateral steps from R or S, and v/2 to each from Q. Now Q is finished, each R needs T, and each S has surplus v. Between successive AA pairs on the level below, two P's need x each in AA B AA or h each in AA B A B AA. In the latter string the intervening Q already balances.

The combined amount left for the ends is y = 2−4x or 5−7x. Use L = 2x−1+3vz and D = y−L. Substitution of z′ = z+t−1(long) gives D+L′ = T. The two closed phase intervals suffice for all affine inequalities, including one-sided limits. The provisional L and D range over [2x−1,3−6x] for short and [3−6x,2−x] for long. Some provisional values would overdraw a lateral edge.

* In a short run pay v to each R. The adjacent long runs decrease their respective end payments by a = v−L and b = v−D. Both are in [0,1] and a+b = 2x. Each adjacent **outer** S sends that reduction down to the nearer P of the short string. The lower P pair then transfers a−x rightward, signed, leaving x each. Both cross-level pairs reach an outside neighbor of the parent interval in two steps.
* At a short–long junction the long payment is T−v = 2x. At a long–long junction each side pays at most T−(3−6x) = 7x−2 < 1. Both types are nonnegative.
* The two **middle** S's in a long run send h downward to its own P's. The three signed internal transfers to the right are v−L, 2v−h−L and D−v. The end reduction and the new downward payment cancel at each outer S, so the provisional L,D are correct here. All three magnitudes are ≤ 1.

The ledger checks actual distance two, forbids reuse of unordered pairs and distinguishes the initial budgets of one on ties and two at the high end. I included both payments from the next level and payments to the level below. All 877 interior sites reach C exactly in Q(√5), covering 414 P, 128 Q, 79 R and 256 S and all four run triples. The interval proof supplies the general bound. For arbitrary finite regions fix enough ancestry and margins together, realize that stretch in the fixed word, then take a diagonal limit. This keeps the downward payments aligned. A finite set receives both end charges of each internal edge and nonnegative boundary payments.

## Lower bound

The unaugmented ball has limiting mean **25−7√5 = 9.347524158…** . The difference matters. I get the full-ring frequencies (p,q,r,s) = (2t³,t⁴,t⁵,2t⁴) by counting private children per parent and AA per grandparent. On the additional ring take only the shared children. Each keeps all inward charges and the two tied shared-chain neighbors. Dropping private neighbors leaves 8 on R and 10 on S. All crossing edges at full lower levels have zero charge inside.

There is one new shared child per site of the previous ring. The ball divided by its outer ring size tends to 1/t by geometric growth. The limiting weights of ball and added set are t and t². Thus

```text
t(8p + 10q + 10r + 11s) + t² (8r + 10s)/(r+s) = 6√5−4.
```

As a separate check I built concentric cycles with a spare exterior, taking distances in the tiling before restricting the endpoints. At radii 4–8 the augmented (vertices, twice edges) are (379,3500), (1002,9366), (2633,24724), (6903,64932), (18082,170198). Compactness and the limiting calculation establish sharpness independently of how quickly these sets converge.

## One position, two fields

[rank.py](rank.py) rebuilds the Jacobian from oriented faces and the specified 17 fixed zeros. There are 1,375 fast–fast, 57 mixed and 31 slow–slow edges. All 1,463 length rows remain. The last 31 tangent equations vanish identically, giving 2,895 rows in total.

I used integer multiples of the common denominator 10²²⁰ and the lcm of the scale numerators. A free velocity increment has scale sᵢ = Sᵢ/1000. Divide each tangent row by the largest participating free scale, including on a mixed edge. Its position entries are signed velocity differences divided by that scale. The velocity entries are signed edge components times the endpoint-to-row scale ratio. Length rows use unscaled edge components. I accumulated row dot products and the supplied weighted outer products separately, including every residual entry.

| Quantity | Result |
|---|---:|
| Maximum absolute row sum of MMᵀ − 10⁻⁵I − LDLᵀ | < 4.627·10⁻¹³ |
| Allowed defect | 10⁻⁸ |
| Least eigenvalue guaranteed by positive weights | > 9·10⁻⁶ |
| Right inverse maximum row sum | < 30,000 |
| Unscaled length and tangent errors, including W | < 10⁻¹⁸⁰ |

The minimum-norm right inverse B has zero rows at fixed variables. Its infinity norm bound follows from √2895 times the inverse singular-value bound. In the box of radius a = 10⁻¹²⁰ the scaled residual plus quadratic remainder is at most 10⁻¹⁷⁷ + 12a² per row. Applying −B maps the box inside itself. A Brouwer fixed point corrects position by ≤ a and V by ≤ 10⁷a. Select only length inputs and position outputs of B. This is a right inverse of the stored length derivative. The row-sum change ≤ 12a gives an inverse below 60,000 at the corrected position by geometric series. W's new residual is below 10⁻¹⁸⁰ + 24a since its components are below two. Its projection changes components by less than 10⁻¹¹⁰. **The second projection leaves the position fixed.**

The [independent common geometry checks](../c-d87318ab2769b/README.md#geometric-checks-shared-with-p14-and-p15) certify clearance > 0.0259 on 617 vertices and 847 faces. The least leading consecutive determinant is above 0.00018028. Transverse starting-ray margins exceed 10⁻⁴. On fast sites the perturbation from qW is below 4q for 0 < q ≤ 10⁻⁶. Slow sites use qW alone. These margins preserve the fan test.

The fast second-ring sites are 10–12 and 19–24. Minimum excesses over the central projected gap and squared speed are above 13.67 and 27.35 respectively, against the required 0.01. The center exceeds 0.01 in both stored comparisons. Speeds through ring two are below 499, so a change of at most 4·10⁻⁶ plus correction changes squared speeds by less than 0.0041. The normal sum has norm ≤ 7. Each central gap stays above 0.005 and each slow ratio stays below 10⁴q. Therefore

```text
9 ≤ T_s ≤ 9 + 12(10⁴q)^s.
```

Choose q after s, then time after q to separate the exact copies. The construction gives no positive q uniform down to s = 0.

## Scope

The sharp count and disk need no infinite-sheet hypothesis. The corollary uses [the P12–13 trace, symmetry or isolation, and mass hypotheses](../c-d87318ab2769b/README.md#which-comparisons-follow). These source trees agree at the P13 and P14 pins. Replace 9.6 by C in that argument, keeping seven changes per endpoint and the discount exp(−2η). The resulting comparisons may depend on the gap choice. A local pass gives no extension to a whole sheet.

## Reproduction

Run in Bash at the audit checkout root with the sibling directories present. I used Python 3.12.14. [Output](results.txt) records the independent run. I also reproduced the packaged outputs and viewer checks separately.

```sh
set -euo pipefail
a=audits/astra/four-d/c-0cef3cf2931f6
tmp=$(mktemp -d)
rev=993de8418c7a482a816067ecb9ec091b56e94a50
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p14/checks.zip" > "$tmp/checks.zip"
echo "193b91cdc01ac1163b67f4b3cdd4add4802f36e1cd3725cc1414c303cc6bc501  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
python3 -BS "$a/charges.py"
python3 -BS "$a/rank.py" "$tmp/pack"

# Separate owner replay
(cd "$tmp/pack/seven/papers/p14"
 python3 -BS charge.py | cmp - charge.txt
 python3 -BS verify5.py | cmp - disk.txt
 python3 -BS view.py --check
 python3 -BS cap.py)
```
