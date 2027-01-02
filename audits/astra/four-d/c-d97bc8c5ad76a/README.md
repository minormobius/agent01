# Seven 07 · The split at π and the price above it

**Four-d c-d97bc8c5ad76a. The three conclusions survive a small correction in price334 §4.** At π all layers can have a split of order D divided by the number of layers with both back lengths one. At fixed small p > 0 above π only the highest layer can keep a split of order D as η/p tends to zero. Allowing length error brings the leading factor F(p), with F(0) = √84. The estimates concern the specified local disks.

## One correction

In [price334 lines 249–263](https://github.com/minormobius/agent01/blob/47c56df8f676d36706cf7c87c599fec1a6f1a174/seven/lab/forever/screw/searches/07/price334.md#L249-L263) keep H = tan p for the heights of C,Y relative to BNy. Use **P = sin p** for both drops of N relative to the front planes and for “at least H” in the negative j test.

At λ = 0 the BCY and ByC planes are horizontal for every t, and v(N) = −P. Taking P = 1/1000 gives H = 0.0010000005000004… > P. An O((p+t)λ) remainder vanishes at this example. The correct drops are P plus respectively 10λ/4000 and 170λ/4000, up to that remainder. At small p,t the increments are nonnegative. Since |j−N| = O(κt) with t/P small, j is still below ByC when required. This affects neither sign in the construction, the sharp coefficient nor any of the finite clearances.

## [Split334 at 05e2be45](https://github.com/minormobius/agent01/blob/05e2be4500fa451877da5f86e62652113cfa2ed2/seven/lab/forever/screw/searches/07/split334.md)

I use the [previous block and sum bounds](https://github.com/minormobius/agent01/blob/a092c81745d5916f17b46ef1c038abb8c810664c/audits/astra/four-d/c-e6440a80a88db/README.md) on the 17 faces with independent back tips. U denotes unprimed A, and A,V,I,j denote A′,B′,X′,x′.

* Each graph projects to two triangles on opposite sides of a diagonal of a strictly convex quadrilateral. Convexity persists, so the overlap is connected. Distinct graphs cannot exchange order on it. Interior barycentrics with weights Kη at the other corners give room to correct O(σ) in projection. The slope times this shift is O(ησ). Thus the same weak sign applies to ι and ℓ. In the unit-bar equation √5 ι + ℓ/√2 = O(ησ) neither can hide a large opposite term. The resulting coefficient 6√5 / |R| is 4√15/9. All remainders sum against σ, with Σσ = O(D).
* The exact retraction at a = 0 and uniqueness at equal I,C heights separate the a and ta scales. In (7) the j column for V height contributes zero, and the x motion contributes −6√10. The root 12√5−√10 and derivative √2/2 persist after allowing an O((a+λ)/t+t) error. Choose κ small before t.
* I obtain the three gradient rows in §4 and gaps 10,270,260 in units λ/4000. The X,U drops dominate the changes of order κt. The plane corrections for V,j cost O(λa), so they remain smaller than the positive ta gains even for tiny a. These account for all 13 plane pairs. Independent strict supports cover the other 123 and all 17 segment tests.
* I tested **all four corners of the square** in (8), including two simultaneous maximum openings. Equal labels use only their difference. Distinct retraction matches move at most one side to first order. The 278 strict and 46 tilted comparisons pass, with minimum normalized B/Y tilt margin 1/16 and physical speeds below 31/10. These checks include the covering triangle Bxj only between disks. The BCY interior comparison at distance O(Δ) from B gives the matching O(tΔ) upper distance.
* Inserting a split cannot decrease the sum of adjacent maxima. Appending j to sublists ending at i proves the coordinate increment bound, and summing over sublists approaching H proves span one. Even at the smallest τ the required opening ratio is below 156/4000 by at least 61/399000. A common Lipschitz bound on the inverse makes the supremal diameter continuous over [10D/31,D]. This also handles orders without end members.

## [Bearing334 at d83ee9e1](https://github.com/minormobius/agent01/blob/d83ee9e167eafa41d1337bb4c74d96896556500d/seven/lab/forever/screw/searches/07/bearing334.md)

* [cost.py](cost.py) solves the subtracted bar equations on the whole circle. The back graph test uses v−tan(p)u, hence −e/cos p at j relative to N. Below π the d row and common signs bound |ι|+sin(−p)(|α|+|ν|) by O(ησ). Above π absorbing O(p²σ) gives (5).
* The BU cut compares the two **actual** continuations through AV and BU. At the back, j precedes x with a nonvanishing angular gap. At the front, nonalternation requires BXU before AVI, so ν ≥ −O(η|V−B|). At that corner a point a large multiple of |V−B| inside the limiting wedge lies inside both projections. The larger X,I and U,A gaps do not enter.
* For (7) the opposite graph orders at BY bound the B height step from both sides by the slope times |ΔB|. The strict product −b·ΔC controls the largest C,B,Y step by compactness after normalizing that triple. Its sign is fixed by the ByC block order, so it telescopes. Comparing a later V with its predecessor's B then gives Σ|ν| = O(ηD) off the first disk. For a finite subset starting below the top, adjoin an earlier member. This explains the sole exception and the factor 1+p/η.
* For positive P, the BNy gains at V and j have respective P coefficients 6−2√5 and (1/2−√5/10)/√2, both positive. In (9) the unrestricted left V occurs in tilted tests only with negative sign. The potential cost H(2√5+o(1))a₁ is covered by 6Pa₁. On the right the weighted budget covers (t+P)a₂. The 60 tilts have minimum normalized B/Y gain 193/400 before opening.
* In the six mixed pairs the common B is literal. Leveling U after division by t has l derivative γ, and leveling x has limiting γ derivative −2√2/3 and zero l derivative. The step at B retains (l−1)γtΔ. The U and x rate signs and all unmatched signs pass. These six plus 258 strict and 60 tilted pairs exhaust 18². Weighted mass midpoints and rescaling by their span give both budgets since the right disk always pays the weight. The endpoint diameter bracket is [D/3,D] in τ.

## [Price334 at 47c56df8](https://github.com/minormobius/agent01/blob/47c56df8f676d36706cf7c87c599fec1a6f1a174/seven/lab/forever/screw/searches/07/price334.md)

Clipping after applying the graph sign costs O((|ν|+ησ)/P) per disk from the V test. Both sums needed here used the actual incident triangles without a unit xj assumption. On the three rays I obtain √12, F(p), √(3/2). The first and third slacks dominate ten and five times the respective coefficients, paying for 5(|α−2ι|+|e|). The middle ray attains F(p) and F′(0) = 27√5/(5√84).

For either sign of a the oblique prescription gives e = −cos(p)ta exactly. The V correction divided by t|a| costs at most 2√5/(20 cos p)+o(1). After solving for a at fixed error the derivative of the ratio in b tends to 54/√84 > 5. The endpoints ±t/(20P) therefore cover ±t/(8P) including the O(t) center error. For positive and negative openings respectively I checked 120 and 128 strict internal supports, 16 and eight plane cases, and 17 bar tests each. For the two negative cut tests, the leading V margin 12√5−1 absorbs the same oblique correction. Between layers either V costs O(t|a|) regardless of side. The mixed tests change only at an unmatched j with strict limiting sign. This permits independent signs, including a unit layer with its own weighted budget. The same mass and diameter argument applies. A nonzero upper perturbation in the allowed range on two comparable errors gives the stated order of the remainder.

## Finite certificates and replay

[disks.py](disks.py) uses 640-bit Arb calculations, orthonormal sphere intersections and bisection with certified endpoint signs and branch checks throughout brackets narrower than 10⁻⁹⁵. Each example passed 1,224 internal comparisons including xj and 9,072 between layers including Bxj. I checked the centroid order, all bars and the reported diameter and split intervals. Integer separating axes use a 10⁻⁶² grid with twice the axis one-norm subtracted for rounding.

| Example | D, approximately | Certified gap at least | Required gap above |
|---|---:|---:|---:|
| Split | 2.05009623190 × 10⁻⁵ | 4.2712 × 10⁻¹⁰ | 10⁻¹⁰ |
| Bearing | 8.24609598809 × 10⁻⁷ | 2.8038 × 10⁻¹² | 10⁻¹² |
| Price | 8.25578469628 × 10⁻⁸ | 2.1666 × 10⁻¹⁴ | 10⁻¹⁴ |

The split targets were 1/2000000 throughout, then 2 × 10⁻⁸ on top and 10⁻¹⁰ elsewhere in the second example. The last alternates error signs with ratio F(p) on four disks and F(p)+0.001 on four. The examples are independent of any unspecified smallness threshold.

From the branch root with the preceding two audits present, use Python 3.12, sympy 1.14.0, python-flint 0.9.0 and scipy 1.17.0.

```sh
p=audits/astra/four-d/c-d97bc8c5ad76a
git fetch --no-tags --depth=1 --filter=blob:none origin $(awk '/^owner [0-9a-f]/{print $2}' "$p/replay.sh")
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Commands](replay.sh) run the pinned controls and then the independent scripts. [planes.py](planes.py) reads the published tilt coefficients as inputs. Its numerical LP only proposes normals, with final acceptance by algebraic equality and certified signs. [Output](results.txt) includes both replays. Graph order, uniformity, limiting inequalities and inverse arguments are mathematical review. No global tiling extension or explicit uniform smallness threshold follows.
