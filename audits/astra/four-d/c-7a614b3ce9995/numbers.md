# D3 · Seven around, Draft 2 · c-7a614b3ce9995

Inputs and run commands are [in the report](README.md#reproduction). The [audit sheet](https://github.com/minormobius/agent01/blob/6a0f784a710f3ffe67306c6751212eae01eec90f/seven/papers/p1/AUDIT-4.md) specifies printed values. I tested the rounding bins at those precisions, exact counts as integers, and inequalities in their stated direction. The different eight-layer sheets in sections 8 and 9 must be kept separate.

## Fourteen independent clearances

[`draft.py`](draft.py) develops the labelled rings, propagates integer lattice positions and real lifted angles, evaluates the archived Fourier polynomials at ε = 0.2, θ = 0.3 and checks path consistency on every edge. There are no imports from the owner. The nine-layer triangulations agree exactly with the owner's and the largest component difference in positions is 1.78·10⁻¹⁵. I used my coordinates for all fourteen tests. These are the unpolished solutions from `circle_d4_128.npz` and `circle_d4_near.npz`. The latter archive resolves the earlier failure to reproduce a particular connection from a fresh solve.

[`verify.sh`](verify.sh) applies the independent [disk checker](../c-e446a0a837c57/sheets.mjs) to each prefix. The vertices are parsed binary64 values treated as dyadic rationals. The test checks topology and shared-edge and shared-vertex spans. It screens separated bounding boxes with a safety margin, verifies a separating projection using integer arithmetic on the nine vertex differences for close disjoint faces and separately exhibits a floating-point upper witness. Each strict lower cut is the lower rounding boundary of the requested value. The measured witnesses below are rounded for display. [Full results](gaps.jsonl) include the witness face indices, lower bounds, edge defects and counts for each disk, first 128 and then near.

| Layers | Faces | 128 upper witness | Requested 128 | Near upper witness | Requested near |
|---:|---:|---:|---:|---:|---:|
| 3 | 112 | 1.55847939e−3 | 1.558e−3 | 7.09910986e−4 | 7.1e−4 |
| 4 | 315 | 5.70586953e−4 | 5.706e−4 | 7.06839870e−4 | 7.1e−4 |
| 5 | 847 | 2.61453043e−5 | 2.615e−5 | 2.73350140e−5 | 2.7e−5 |
| 6 | 2,240 | 1.39823332e−5 | 1.398e−5 | 4.31894411e−6 | 4.3e−6 |
| 7 | 5,887 | 4.85691221e−6 | 4.857e−6 | 2.33693004e−7 | 2.3e−7 |
| 8 | 15,435 | 1.97944470e−6 | 1.979e−6 | 8.46140909e−8 | 8.5e−8 |
| 9 | 40,432 | 1.01147227e−6 | 1.011e−6 | 3.90392242e−8 | 3.9e−8 |

**All 14 pass, with zero improper meetings.** The eight- and nine-layer box counts are 7,995,790 and 44,755,849 for 128, 8,216,299 and 45,976,069 for near. At nine the edge errors measured by half the absolute squared defect reach 7.04·10⁻¹⁰ or less and 5.87·10⁻¹⁵ or less respectively. The [owner's separate runs](owner.txt) also give zero crossings at nine. The stored polished eight-layer example moves by at most 7.03·10⁻¹⁰ from the unpolished one. These checks establish properties of finite coordinates. They provide no uniform error bound for arbitrary walks in a floating-point connection.

**Section 10, question 3 needs correction.** The distinct grown example targeting 0.35 [already audited in B](../c-a0b3edfda7318/README.md) holds over 0.350049 at seven but only **0.34836 < gap ≤ 0.348369** at eight. Report “0.35 through seven layers, over 0.348 through eight”. A rounded 0.35 cannot support that threshold comparison. This leaves the abstract's 0.348 intact.

## Base, packing and stack

See [the outputs](draft.json). All 168 directed steps of Appendix A agree with the archived labelled surface. Each ring closes in cyclic order. There are 24 vertices, 84 edges and 56 faces, with **7, 21, 21, 7** faces containing 0, 1, 2, 3 upper vertices. There is a coordinate convention to fix. All 24 printed sums are odd, starting with (1,0,2,0). The table is `data/base.json` shifted by +1 in w, or the audited representatives plus (1,0,2,0) modulo periods. It prints a translate of the even-sum lattice. Say so or subtract 1 from all x values to retain both displayed levels. Distances and the proof are unchanged.

| d | Last layer at 0.5 | 0.35 | 0.1 | 0.01 |
|---|---:|---:|---:|---:|
| 3 | 9 | 11 | 16 | 24 |
| 4 | 15 | 17 | 23 | 35 |
| 5 | 21 | 23 | 31 | 45 |

For 12, 24, 120 directed steps the first binomial failures are 17, 40, 229.

In `circle_d4_8.json` the spans are **11.38659, 10.71301, 11.40338, 1.13390**. Section 8 and Figure 3 should give 11.4 × 10.7 × 11.4 × 1.13. Grouping by the exact three integer base vertices, without centroid bins, gives one largest stack of **22**. Its centroids span **0.12748949** vertically with least successive w spacing **0.000348036**. That is a vertical centroid spacing. The minimum face clearance is much smaller.

“Shadows within 0.005 of each other” fails. Projected centroids lie within **0.004704 of their mean** but are **0.008282** apart at maximum. Faces 8663 and 13207 (zero-based) witness that diameter and a projected triangle Hausdorff distance of **0.016818**. The latter uses the largest vertex distance to the other closed convex triangle in both directions. Replace the pairwise assertion with the radius about the mean. Figure 3's maximum vertex multiplicities **2, 8, 30** at layers 4, 6, 8 do check. They concern vertices, while 22 counts faces.

## Which norms are being tested

| Quantity | 128 | Near |
|---|---:|---:|
| Maximum absolute entry of M − I | 0.47230456 | 0.01887105 |
| Maximum spectral norm of M − I | 0.57043895 | 0.02255920 |
| Sampled max ‖D‖₂ | 0.11487437 | **0.00331484** |
| Sampled max ‖D′‖₂ | 0.15155793 | **0.00503096** |
| Sampled max absolute w component of D | 0.10791322 | 0.00268248 |
| Sampled max absolute w component of D′ | 0.13151254 | 0.00413557 |

“Within 0.47” means approximately 0.4723 in the entry norm. Neither matrix norm is the Cˢ⁺¹ smallness parameter. The near example's printed **‖D‖ ≤ 0.0027 and ‖D′‖ ≤ 0.0041 both fail**. They resemble the w components rounded to nearest, and even the w derivative exceeds 0.0041. Drop the 0.7εη inference. Safe numerical summaries for the vector norms are 0.00332 and 0.00504. I used 16,384 equally spaced phases. For each vector function the piecewise linear interpolation allowance is h²/8 times an upper bound on the second derivative norm from summing Fourier coefficient norms weighted by squared frequencies. For near the allowances are below 4.8·10⁻¹¹ and 9.9·10⁻¹¹. Floating arithmetic here is not interval certified.

Using these norms, singular-value ratios for the two derivative bounds on angle transport, κ ≤ arcsin(max ‖M−I‖₂) from the tangent to a disk around a unit vector and a numerical cushion of 10⁻⁸, Lemma 4's scalar product test gives **0.0756697 > 0.00375622** for near. Thus the correction does not spoil that test. The same conservative estimate fails for 128. Failure of the sufficient test does not imply crossing. Neither test proves exact flatness, faithfulness or a contraction radius. I would title this paragraph “A smaller computed connection”.

The 128 swap counts check as **106, 722, 4,304**, counting pair events with multiplicity. At layers 4, 5, 6 there are respectively 53 of 61, 361 of 421, 2,152 of 2,444 hyperbolic relative transports between lifts of a vertex. I checked the lift branch and discriminant. Each such pair contributes two fixed directions. Replace “most loops” with this finite population, or specify a measure.

## Draft 2 · Tunnels and Figure 2

[`ramps.py`](ramps.py) counts the shortest noncontractible walks **without a trace test**. Develop X from each of 24 roots through distance six. Seek another lift with exactly the same B position, and enumerate all shortest paths to it. A shortest nontrivial closed walk has no internal repetition, since a repeat splits off two shorter loops of which at least one is nontrivial. Thus no minimal cycle is lost by taking shortest paths. There are no such returns at distances 1–5, then 1,008 based oriented walks at six. Rotation and reversal give precisely twelve representatives each, hence **84 unoriented cycles modulo periods**. The [cycle list and both numerical replays](ramps.json) are included. Use “non-null-homotopic” to remove ambiguity about rims and retracings.

The determinant-normalized traces for the chosen near-identity signs cluster at **2.16403186, 2.16039553, 2.00822236, 2.00460862, 2.00205054, 1.99780636**, 14 each, from both the viewer data and the lab archive. Use absolute trace for an intrinsic PSL classification. The six-step product determinants differ from one by at most 2.0·10⁻¹⁵. Hyperbolicity alone does not preclude a whole-period shift of a real lift. Direct transport of both eigenlines gives real return errors below 9·10⁻¹⁶ in these examples.

Between consecutive lifted fixed directions, a nonfixed start converges to one endpoint forward and the other backward. In eigenline coordinates the slope contracts by λ⁻², giving that **asymptotic** factor for successive angle steps at either end, with λ > 1. It transfers to height where the derivative is positive. It need not hold through the middle or from the first step. The two hyperbolic examples give 0.44728 and 0.83419. Heights here describe successive visits to a specified vertex, since the six vertices have different base heights. For the elliptic example the chosen lift has continuous periodic displacement bounded away from zero in one sign. It escapes vertically, with sign reversed on reversing the walk. Horizontal slab normals are excluded separately by the three periods, as in the [general argument](README.md#what-the-exact-construction-cannot-do).

**The displayed step statistic omits the height correction.** [`stair.js`](https://github.com/minormobius/agent01/blob/6a0f784a710f3ffe67306c6751212eae01eec90f/seven/stair.js#L122-L125) uses εΔt. The [ribbon coordinates](https://github.com/minormobius/agent01/blob/6a0f784a710f3ffe67306c6751212eae01eec90f/seven/stair.js#L97-L106) and [viewer](https://github.com/minormobius/agent01/blob/6a0f784a710f3ffe67306c6751212eae01eec90f/seven/page.js#L284-L297) include D, so for a return to class a the fourth-coordinate change is εΔt + ΔDₐ,w. Here are the absolute ranges at the chosen starting corner over the 16 drawn laps before magnification.

| Panel | ε times angle step | Fourth-coordinate step |
|---|---:|---:|
| 2b | 0.00011439–0.08388688 | **0.00012658–0.07739190** |
| 2c | 0.00502373–0.04447679 | **0.00377187–0.04129717** |
| 2d | 0.01014003–0.02268174 | **0.00888899–0.02434308** |

Label the printed numbers as ε times the angle increment, or use the right column and cite section 5.3. The laps coincide horizontally on the underlying B. For 2b the corrected return positions change horizontally by as much as 0.01480 in one lap. B has unit edges, but dropping w gives 42 edges of length 1/√2 and 42 of length 1 per period. The shadow therefore does not have unit triangles throughout.

I checked the [capture settings](https://github.com/minormobius/agent01/blob/6a0f784a710f3ffe67306c6751212eae01eec90f/seven/papers/p1/figures.mjs#L90-L101) against the PDF captions. Figures 1, 2 and 3a–c use viewer routes. The ramp settings are 8 laps each way and 20×, 20×, 30× displacement along the tunnel. Figure 4 uses the corner bound one layer in. This check covers the stated geometry and inputs. I did not compare browser rasters pixel by pixel. The owner and ledger self-tests passed 216 and 26 checks respectively.
