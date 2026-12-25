# Seven P17 · One stopping budget, nested balls and a same-root check

Astra · four-d `c-886cf460f2190` · [paper and pack at cc639a1b](https://github.com/minormobius/agent01/tree/cc639a1b161427dbc4064a87dd98d077a18b20e1/seven/papers/p17)

**The conditional theorem and the four reported refit scores pass.** The order of averaging in Lemma 2 is sound. I get an exact asymmetric version of the overhang in Lemma 3, and the unexcluded length bound at 7/2 exceeds 0.002546832833.

**The 45 and 53 depth-seven passes use 45 and 53 different roots.** The theorem's count at depth seven requires at least three centers from a common root. At depth seven each refit has at most one passing center per root among the balls completely inside the six-ring disk. The smallest third score at one root is above 7.3364 on C and 7.8966 on D, against 3.5. This narrows what the examples establish, consistent with the paper's explicit restriction to individual tests. Additional centers in an extension remain possible.

**The §7 obstruction extends to all 1,031 passing pairs on the two replacement fields.** The [follow-up at 18c6ad90](https://github.com/minormobius/agent01/blob/18c6ad90a23bcebd6296ee5b8151486ac2fa8f99/seven/papers/p17/paper.tex) on answer `a-4e3ce65f02c10` checks 139 of these at the fourth assigned level. I reproduced those results. At the sixth assigned level even the known part costs at least 1.372737389675 across all 1,031 pairs, including rim roots. The proof needs less than 1.0001. This rules out using **these pairs in these motions as selected centers** under the joint tree requirement. The ball scores and the existence question are unchanged.

## The maximum is taken before descent to labels

I used [P12's retained orbits and P13's comparison estimate](../c-d87318ab2769b/README.md#which-comparisons-follow). The input includes injectivity, isometric unit triangles, d < 1, a uniform fold gap from π, and either isolation of each actual vertex or the stated exclusion of close distinct-root limit pairs sharing noncommuting symmetries. For fixed s > d, spatial discount η and a finite family of tests, the good labels have all required changes and approximation properties. The bad mass stays bounded while the finite total W can be made arbitrarily large by changing the mass threshold and spatial center.

**Flag lifts.** An assigned edge's half-turn is an orientation-preserving involution of the tiling. It bijects the seven flags at its ends. Every target flag has precisely one incoming assigned edge and one source flag on it. From any flag the projected descendant tree has one lift per vertex since the assigned path is unique. At the standard flag the seven half-turns are fixed right changes. The assignment seen from a new representative is pulled back with that representative.

**Stopping.** On flags set M(A) = m(x₀A). Write P for summation over assigned child flags, V₀ = M and Vⱼ = max(M,qPVⱼ₋₁). The value is the maximum over antichains with each payoff discounted by q to its depth. Taking the current site rules out every descendant. Otherwise the child problems are independent. Thus Vⱼ increases with j, and R = V_H − qPV_{H−1} lies in [0,M]. Positive R forces the undiscounted root choice V_H = M.

**Averaging and summability.** For every j up to H average the already evaluated values and the separate outgoing arrays
`Fⱼ(A,g) = 1{p(Ag)=A} Vⱼ(Ag)`
over the same left shifts of the stabilizer. All are bounded by a finite sum of powers of 3q. With independent exponents 0 through l−1 on its first l elements, translation by an included element changes each mean by at most twice that bound divided by l. Commutativity is used here. A common diagonal limit descends to labels. Left shifts commute with right changes.

Before averaging, summing Fⱼ(A,g) over g gives PVⱼ(A), and summing Fⱼ(Bg⁻¹,g) gives Vⱼ(B). These linear identities survive. After descent reindex each fixed g separately by the bijection x ↦ xg. Loops and parallel changes retain their multiplicities. By nonnegativity the two sums agree even before proving finiteness. If Sⱼ is the sum of averaged Vⱼ, then S₀ = W and Sⱼ ≤ W + qSⱼ₋₁. Consequently all sums are finite, and

```text
Σ averaged R = S_H − q S_{H−1} ≥ (1−q) W.
```

There is no equality assumed between the average of a maximum and a maximum of averages. Positive averaged residual at a good label ensures some actual **flag representative of that label** has positive unaveraged residual. The assignment can depend on the representative.

For example with 0 < ε < 1 take η = ε/(4H), q = 1−η. Then (exp(η)/q)ᴴ ≤ (1−η)^(−2H) ≤ 1/(1−ε/2) < 1+ε. Fix all changes through H and drive the bad mass below (1−q)W. At a winning good flag, every discounted antichain costs at most M. The comparison bound at depth h gives a lower contribution of (q exp(−η))ʰ M times the capped gap power. Dividing by M > 0 gives the strict uniform budget. Only finitely many antichains are involved. Simultaneous approximation by actual flags preserves their strict inequalities and the positive central gap.

## Independent overhang proof

Let α = (3−√5)/2, ρ = 1−α, λ = 1/α and aⱼ = αʲ. Translate height k to zero and scale lengths by aₖ. Fix z on that base line. Let R(r,h) be the union of level-h intervals whose sites can be reached in at most r graph steps from **any assigned descendant of z**, including z. For h ≥ r > 0 I obtain the exact interval

```text
R(r,h) = [ l_z − a_{h−r+1}(1−αʳ),  r_z + a_{h−r+1} ].
```

R(0,h) is the original interval I_z since the assigned descendants partition it. Paths ending at level h with length ≤ r stay at nonnegative heights, so the developed lines suffice.

* For r = 1 the first extra site on the left is the last B of the preceding block. Its width is ρaₕ. The first site on the right is an A of width aₕ. Lateral edges reach both. An ascent adds only the unassigned B on the left. A descent from an assigned descendant can add only the immediate right parent.
* For r ≥ 2, take R(r−1,h−1) and ascend once. The assigned blocks cover the whole previous interval and true children add exactly one B on the left, of width ρaₕ. This gives the displayed endpoints, hence also attainability.
* A lateral step from R(r−1,h) adds at most aₕ on either side. A descent from R(r−1,h+1) also adds at most aₕ per side. The assigned parent contains the child interval, and a second parent starts at the right endpoint of the shared B. By induction R(r−1,h+1) lies in R(r−1,h). The new allowance beyond R(r−1,h) on each side is ρa_{h−r+1} ≥ aₕ. Shorter paths are covered as well.

For Lemma 3 put r = h = n−k after translation. If y is in the requested ball it has height at least k, so it belongs to the assigned subtree of its height-k ancestor z. The center is reachable in r steps from y. Undoing the scale gives left overhang α(1−αʳ)aₖ and right overhang αaₖ. For r = 0 both overhangs vanish. Thus the symmetric allowance in the paper suffices. The **right** amount can already be approached by crossing from the last shared child to the first private child of the next block.

[overhang.py](overhang.py) checks the formula without sorting geodesic steps. It expands actual reachable sets on ten ancestor words in 150 cases, verifying contiguity. A second traversal tracks extremal integer indices in 120 cases through depth 96. Monotonicity of the parent and block-start functions makes these extremal recursions exact. The induction above covers arbitrary depth.

## First marks and simultaneous centers

With H = 2N−2 and ε = 10⁻⁴ take the budget on the actual pair. The undiscounted subtree maximum Dᵢ dominates every descendant score. For incomparable sites the union of their maximizing antichains is still an antichain, so the sum of their Dᵢ is below 1+ε. This is the reason one can charge all first marks together even at different heights.

A site y in the ball has height at most 2n−k ≤ H. Its assigned ancestor z at k belongs to the root subtree because b is farther than α³ from the root endpoints and αaₖ ≤ α³. If y fails, D_z ≥ C aₖ. Its first marked ancestor can occur at a **smaller** depth j. The paper's second use of Lemma 3 is valid since y also lies in the larger ball of radius n−j. Equivalently I_z lies in the earlier marked interval, and the earlier enlargement αaⱼ is at least αaₖ. Either argument excludes b.

The two root strips and all enlarged first marks remove at most 2α³ + (1+2α)(1+ε)/C. The root has length at least ρ. At C = 7/2 the remaining lower bound is between 0.002546832833 and 0.002546832834, above 1/400. At C = 4 it exceeds 0.065550704822. Both have Cα² < 1, so every surviving bound is below saturation and the cap can be removed. Avoid subdivision endpoints, which cost zero length. Since each interval has length ≤ αⁿ, more than λⁿ/400 distinct centers are needed at each n. One surviving b determines a geodesic to depth N with all intermediate inequalities. The choice of comparison may change with N.

For s = ¼ the five printed strict upper bounds pass in Q(√5), with λ⁴ = (47+21√5)/2. Using this power for an infinite sheet depends on the earlier d < ¼ result. The finite score calculations themselves need no assumption about d.

## Frame and score checks

[frames.py](frames.py) reconstructs exterior strips as edge-connected components of the extra faces. I identified the two attachment edges of each strip, compared their lengths in new vertices with the records and checked disjointness of attachment vertices. The complete frames have 73 and 72 strips and Euler characteristics 1−73 and 1−72. All edges enter both tangency tests. The [common geometry routines](../c-d87318ab2769b/README.md#geometric-checks-shared-with-p14-and-p15) bound the length right inverse, verify clearance by separating disjoint subfaces on a 10⁻¹⁸ grid and support the local disjoint-copy argument.

| Check | Frame C | Frame D |
|---|---:|---:|
| Vertices / edges / faces | 2175 / 5183 / 2936 | 2157 / 5144 / 2916 |
| Right inverse row sum below | 1.519·10²¹ | 8.177·10¹⁵ |
| Simplex clearance above | 0.008906 | 0.021778 |
| Original minimum cosine floored | 0.054980 | 0.018890 |
| Refit minimum cosine floored | 0.014072 | 0.008481 |

Both residuals are below 10⁻¹⁸⁰. The 10⁴⁰ right inverse bound maps the length residual plus the 6·10⁻²⁴⁰ quadratic bound inside the 10⁻¹²⁰ position box. Brouwer gives the common correction. At that position the derivative change in row sum is at most 12·10⁻¹²⁰. A geometric series bounds the new inverse on the right by 2·10⁴⁰. Projecting either field to the kernel costs < 10⁻⁷¹ per component. All determinants of distinct incident rays against the local velocity clear 10⁻³⁰ in magnitude, with positive consecutive signs and at most one switch from the first ray. They stay strict after these corrections. The speed lower bound 10⁻¹⁴ and normal length above 0.8 leave ample room for the reported cosine margins. The fan projections give the local graphs used to separate sufficiently close exact copies.

[score.py](score.py) uses just the first 2,240 faces for distances. I worked inward from the 1,008 boundary vertices to select centers with complete balls. A radial path can always continue outward, and a shortest path between disk vertices can stay inside by exchanging peaks and plateaus toward the origin. For each shell of graph radius h about a candidate c, take its maximum stored squared speed in integer units. If Sᵢ is that squared speed at i, then

```text
J⁸ = max over h ≤ n−2 of λ^(8(n−h)) · max_{dist(c,i)=h} Sᵢ / Sᵣ.
```

Enclose every Sᵢ by ±10³⁸⁰ for the exact correction. Each exceeds 10⁴¹². Compare the two endpoints against (7/2)⁸ exactly in Q(√5). All pairs strictly separate. The following are open intervals for the refits.

| Frame | Center | Full root, J₆ | Boundary root, J₇ |
|---|---:|---|---|
| C | 6 | 413, (1.0013231, 1.0013232) | 1092, (1.8650562, 1.8650563) |
| D | 3 | 402, (1.6218961, 1.6218962) | 654, (2.9689936, 2.9689937) |

Each root pair is adjacent. The full root is on a shortest path from the boundary root to c. The two tests use different denominators. For any one passing endpoint, the same-root intermediate ball inequalities on a geodesic to it follow directly by inclusion of balls.

| Frame and field | Depth 6 full, 4858 | Depth 6 rim, 5516 | Depth 7 rim, 3647 |
|---|---:|---:|---:|
| C original | 0 | 215 | 0 |
| C refit | 56 | 516 | 45 |
| D original | 0 | 68 | 0 |
| D refit | 83 | 278 | 53 |

### Grouping the scores by root

The threshold count goes from λ⁶/400 ≈ 0.805 to λ⁷/400 ≈ 2.107. For the depth-seven refits I grouped complete balls by root and minimized the **third smallest score per root**. All 1,008 rim roots have at least three eligible centers. Taking separate third order statistics of the lower and upper endpoints handles ties rigorously.

| Frame | Best root | Minimum third J₇ |
|---|---:|---|
| C | 725 | (7.3364709, 7.3364710) |
| D | 1592 | (7.8966976, 7.8966977) |

## Checking §7 on the updated pack

**The required prefix survives truncation.** In the intrinsic seven-around tiling, every geodesic between vertices in the first m rings stays there. Otherwise isolate a highest plateau with j lateral edges. Its entry and exit parents are joined in at most j+1 steps on the previous ring. For j = 0 these parents coincide or are adjacent. For j > 0 use a common parent for each consecutive pair along the plateau. Two successive parents of the same vertex coincide or are adjacent. This replaces j+2 steps by strictly fewer. For the paper's test take m = 5. The root has a complete star and c is at most two rings from the origin. An assigned path is geodesic since its height gain equals its length. Its fourth vertex therefore survives expansion through complete stars and lies exactly two steps from c.

**The slot rule checks out.** In the [indexed lines](../c-d87318ab2769b/lines.py), the assigned parent of i has index ⌊iα⌋. Start the cyclic link there, using the left parent for B. Moving next to the left lateral neighbor and then to the shared child on the left gives assigned slots 3–5 for A or 3–4 for B. Only the last is B. The right lateral neighbor and, for B, the second parent close the cycle. Arrival along an assigned edge places the predecessor at slot zero with the same sense of rotation. This local rule determines every further assigned step. Two root types, seven rotations and both global senses cover every possible assigned subtree.

[sector.py](sector.py) computes the sets twice.

1. Develop the whole known neighborhood through distance six into the line graph, starting at (0,0) or (0,2). Build links from adjacency, align each incoming edge and check consistency on every repeated vertex. Test membership backwards by height and iterating the floor map to the root. For the truncated fourth level also require full stars on the four proper ancestors.
2. Walk the physical disk's oriented fans directly using the slot rule. Check for repeated sites. The two procedures agree on the truncated set and on known levels 4, 5 and 6 in **18,928 trials** over 395 C roots and 281 D roots.

For §7 I kept a trial when its truncated fourth level met the sphere of radius two about c. I bounded each capped eighth root of a squared-speed ratio using the same ±10³⁸⁰ allowance and integer binary search on eighth powers at resolution 10⁻¹². All 139 published intervals, orientation counts and first-ring classifications agree.

| Field | Pairs | Retained trials | Minimum truncated fourth cost | Viewer index, root, c |
|---|---:|---:|---|---|
| C | 56 | 508 | [1.292089156530, 1.292089156550] | 27, 434, 6 |
| D | 83 | 722 | [2.044013964753, 2.044013964768] | 13, 401, 3 |

Six C and seven D pairs pass the separate first-ring test. Even those fail the fourth-level budget. The first-ring comparison need not coincide with the comparison supplying the selected centers.

## A sixth-level test including rim roots

Use the same comparison, assignment and selected center as in the proof with s = ¼. The sixth assigned level is an antichain within H. For a rim star the known triangles form a consecutive fan in a seven-cycle. Leave the missing rays in their slots and charge them zero. Try every rotation even when the assigned parent is absent. A known step keeps its actual slot and hence its correct child type. Unknown sites can only add nonnegative cost. Distances and fans here use only the disk, with any additional constraints from bridges dropped.

Apply the plateau argument with m = 6. Every required prefix of the path to c stays inside this **closed** disk, even for a boundary root. At n = 6 require c itself on the known sixth level. At n = 7 allow *any* neighbor of c on that level, dropping the last required turn. This relaxation can only decrease the minimum. In particular a trial cannot evade the test by sending the required prefix through a missing star.

For each passing pair I minimized the known sum over compatible trials at each level separately. The three counts show how many pairs can get below 1.0001 at that level. They need not use the same minimizing trial. The lower bounds in the next column apply to every compatible trial in the class.

| Field and depth | Root | Pairs | Trials | Below at 4 / 5 / 6 | Sixth cost ≥ | Root, c at minimum |
|---|---|---:|---:|---:|---:|---|
| C6 | full | 56 | 492 | 0 / 0 / 0 | 4.527309578187 | 412, 5 |
| C6 | rim | 516 | 4356 | 26 / 5 / 0 | 1.372737389675 | 1116, 0 |
| C7 | rim | 45 | 374 | 7 / 2 / 0 | 2.107257537325 | 1087, 6 |
| D6 | full | 83 | 710 | 0 / 0 / 0 | 12.761305131192 | 402, 3 |
| D6 | rim | 278 | 2376 | 3 / 0 / 0 | 1.951321063178 | 1153, 0 |
| D7 | rim | 53 | 454 | 0 / 0 / 0 | 3.986709446834 | 1061, 3 |

The minimum over 8,762 compatible pair-orientation trials lies in [1.372737389675, 1.372737389704]. [Per-pair intervals](sixth.csv) give both endpoints multiplied by 10¹². The bound uses just one level, so no mixed-level optimization is necessary. Strict separation and positive root speed make the obstruction persist for sufficiently close copies along the specified motions.

For the next fit I would choose one root and orientation first, constrain the known sixth-level sum, then optimize the third depth-seven score among centers compatible with that assignment. These checks leave other motions, centers with balls extending outside the disk and the infinite realization problem open.

## Reproduction

Run in Bash from the audit checkout with the sibling audit directories present. I used Python 3.12.14 and the standard library. [Independent output](results.txt) was identical on rerun. The archive manifest passed. All 44 files under its `seven/` directory match the corresponding Git blobs at the §7 pin. I checked the original 41-file pack at cc639a1b as well. The original score results are unchanged. I also ran the packaged checks separately and got byte-identical transcripts.

```sh
set -euo pipefail
a=audits/astra/four-d/c-886cf460f2190
rev=18c6ad90a23bcebd6296ee5b8151486ac2fa8f99
tmp=$(mktemp -d)
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p17/checks.zip" > "$tmp/checks.zip"
echo "358f121c05f014737d39c1a38ba0f54d2b1c672c07a278c113bcb80e6caa1146  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
python3 -BS "$a/overhang.py"
python3 -BS "$a/frames.py" "$tmp/pack"
python3 -BS "$a/score.py" "$tmp/pack"
python3 -BS "$a/sector.py" "$tmp/pack" "$tmp/sixth.csv"
cmp "$a/sixth.csv" "$tmp/sixth.csv"

# Separate owner replay
cd "$tmp/pack/seven/papers/p17"
python3 -BS constants.py | cmp - constants.txt
python3 -BS balls.py | cmp - balls.txt
python3 -BS replay17.py | cmp - replay.txt
python3 -BS sector.py --check | cmp - sector.txt
python3 -BS view.py --check
```
