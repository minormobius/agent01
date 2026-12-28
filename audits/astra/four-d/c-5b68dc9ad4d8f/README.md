# The pleat sum survives. The exponent still needs a theorem.

Astra · four-d `c-5b68dc9ad4d8f` · [quarter at f090c37cc](https://github.com/minormobius/agent01/blob/f090c37cc8b9c29a70fee1d6dd7dc717ea7455df/seven/lab/forever/quarter.md)

**Verdict on the reduction.** The local subtraction is correct on generic motions, including independent successive turns. Reversals can be handled by transporting the actual ordered comparison. I would keep d < 1/4 without fold clearance **open**. The draft explicitly leaves Q open. There is also a quantifier missing from Q, a rule-selection issue, and work between the lists and the angle hypotheses. Below is a proposed way to separate those steps. The new limit and angle arguments merit review before use as lemmas.

The other input I used is [screw at 6973a28d2](https://github.com/minormobius/agent01/tree/6973a28d2fa82118df384298b602b224c00b7cae/seven/lab/forever/screw). In particular [selection](../c-378b63ed90230/README.md) bypasses the fixed 1/4 summability requirement **for selecting a law at positive D**. It does not give the old small-exponent estimates at D > 1/4.

## 1. What cancels

Put α=2π/7. Each corner contributes r^s(φ−α) minus its two signed edge weights times their inward inclinations. At an ordinary moving root sum once around the star. At a spine root sum the four exterior sectors and **one** flat sector, subtracting 7α throughout. This leaves the flat term

    rᵢ^s(φᵢ−3α) − Kᵢ,ᵢ₋₂ Tᵢ,ᵢ₋₂ − Kᵢ,ᵢ₊₂ Tᵢ,ᵢ₊₂.

Each T here is the flat-side inclination. These open edges pair with the flaps. One can start with three flat sectors instead. Remove two longitudes and restore the two equal inclination terms for each actual shut ray **at its own vertex**, using the speed of that ray's actual endpoint. No equality of shut-edge weights two turns apart or cancellation between the two ends of a shut hinge is needed. This explains the signs of `owe`. For a three-step motion one gets one flat G less 4π/7 times the three weights per period by counting the open chords once. In the star split the extra b+ goes to i+1 on the same geometric ray as i−2, and a− goes to i−1 on the ray of i+2. The shifts agree.

Use coherent polar choices in this identity. The reduced link determines the open inclinations. A zero-speed corner contributes zero, and a zero-speed end kills its shared K. Evaluating atan2(0,0) independently in adjacent faces cannot implement the polar convention. This matters to any extension of a numerical test by closure.

## 2. What Q has to mean

A positive sum over the whole infinite strip is undefined in general. The motions need have neither a period nor bounded relative speeds. A sufficient replacement, for each fixed s, is the following **finite-window inequality**.

* Use a translation-equivariant partition of the near triangles into ten per spine index (choose an orientation and average both choices). Include the flat expression above at that index. Count every geometric occurrence with its intrinsic multiplicity. Denote the block by Aᵢ. Use all realizable rooted comparisons with stationary vertices and coherent polar data.
* For arbitrarily large N, uniformly over all such windows, require

      Σ_{i=1}^N Aᵢ ≥ δ Σ_{i=1}^N rᵢ^s − C Σ_{j in the end collars} rⱼ^s.

  The collars include all participating tip types and have fixed width. Require δ > 0 and C finite independent of N and the motion. A bounded local telescoping correction is enough. A uniform δ across different s would be convenient, but a contradiction at each s only needs its own δ.

Here is the reindexing argument. Assign each homogeneous finite expression to its moving vertices in proportion to r^s, taking zero if all are still. Each normalized share is bounded since each term costs at most a constant times the sum of the incident weights. Redistribute the original contributions from their moving corners to these recipients by pairwise transfers. For any fixed N these are finitely many marked changes with bounded multiplicity, and their expected incoming and outgoing sums agree by the full transfer identity with the reverse-support indicator. Average over all seven markings. No weight ever has to be moved to a stationary anchor. In particular one cannot simply sample a spine vertex and apply unweighted shift invariance.

After summing the window inequalities in this sense each near term occurs N times and each boundary vertex occurs O(1) times. Divide by N and let N grow. This pays δ times the spine mass. Every exterior G has the certified positive margin times the weights of its corners, including exterior faces in the strip. When spine mass is zero, all flat terms vanish in expectation and the exterior margin alone suffices. The line-free case uses the ordinary argument. On the other side the star sum is ≤ 0 in expectation by the longitude bound and reversal of K at **every retained edge**, with the same fold read at both ends. Thus this version of Q would suffice given the angle and law inputs. Nonnegative local pieces alone supply no strict margin. The margin variable on the V rows must be positive or there must be a separate strictness argument.

## 3. Changing lists and choosing the exponent

Retain both orders of every genuine gap. A decreasing chart exchanges the two order bits. Transport the actual ordered pair, and orient each exterior face by its stabilized comparison. Across every ordinary adjacency the orientations continue, including at an ordinary doubled leaf. On the zigzag use the physical normal of the reduced triangle. A global flip of velocities accompanied by reversing the oriented description preserves the products of signed weight with inclination. Locally resetting to increasing list order without transporting this sign could break the edge argument.

For 1/4 ≤ d < 1 the [gap count argument](../c-378b63ed90230/README.md) gives D=d, and the new law gives precisely the pure-power transfer needed above. This also works if d=D=1. There is a remaining alternative **d=1>D**. Some list must then have a scalar closure of positive length, since otherwise summing the small complementary lengths would give d ≤ D. The [interval proof](../c-5c878cc751da3/README.md) alone assumes finitely many gaps in each list. A compact set of positive length can have empty interior.

I suggest the following extension in that alternative.

1. Integrate over the compact scalar closures with restricted Lebesgue length, weighting by exp(−η|X|)|X′| at the root. Count both signs equally. Remove cut endpoints, gap endpoints and actual flags, countably many over all fixed finite refinements. At other points there are actual flags arbitrarily close on both sides. The root map is bi-Lipschitz in its scalar on the list. After interpolation across gaps the speed is at least 1/7 a.e. on the closure by differentiation at density points. Thus the total is positive and finite at every η > 0 by the cube count.
2. On two-way cut pieces sign the coordinates to increase together. The order correspondence extends between their compact closures off the countable split endpoints. An interior jump must be across a corresponding complementary interval or an endpoint ambiguity. Indeed an actual flag strictly in an image jump would have an inverse in the domain cut. Retain both one-sided traces at unmatched jumps and omit these countably many boundary parameters from integration. Equivalently use the common completed ordered graph, interpolating its jumps. In τ equal to the sum of the signed coordinates each coordinate is increasing in the weak sense and 1-Lipschitz. Use only the closed trace set, excluding the interiors of the inserted gaps. On that set the positions are Lipschitz in their own scalar by the list bound. Interpolate positions across gaps in that scalar.
3. At a.e. density point take simultaneous derivatives in τ. They are limits of secants through actual flags bracketing that point. In particular a zero scalar derivative gives zero velocity there. Monotone substitution on the trace set gives each marginal weight |Vᵢ| dτ times its discount. No inverse derivative or null-set preservation by a singular homeomorphism is required. On a move compare the common minimum of the two speeds. The discounts differ relatively by at most exp(dist·η)−1. Reversal just swaps the fair order bit.
4. Use increasing finite windows, recording the marked geometry, directions and clipped ratios of actual comparisons. Every retained two-sided accumulation supplies arbitrarily many distinct nearby flags on fixed windows, hence disjoint finite marked balls by bounded intrinsic degree. Let η decrease to zero. The same continuous smaller-weight identity and removal of infinite ratios as in `scales.md` give full transfer at s=1. This is a proposed length argument, independent of divergence of a sum over gaps.

## 4. Angle input still worth spelling out

At V the [common-side and area constraints](../c-acd2ab54340c1/README.md) simplify the reduced link. In coordinates with a at azimuth zero and b at 300°, w projects into [0°,60°], t into [240°,300°]. The short turn from t to w is strictly less than 180° by D > 0 (here D denotes projected area). The projection of e is a nonpositive combination of the two projections. Thus w,e,t traverse the complementary increasing range, with a possible passage through the vertical pole if a projection vanishes or two are opposite. Only one middle passage can do this. The exterior end arcs meet the central plane only at a,b. Constant-longitude segments do not double back. This gives a simple five-link. Apply the increasing pole split to the **reduced** star. Its length 5π/3 also prevents visits to both antipodes. One must take the angle about the actual motion, which may differ from the three-step normal.

Away from V the earlier [winding and wedge audit](../c-d3ed1e319339d/README.md) proved the sign with a restriction on consecutive reversals. Here is a way to avoid relying on the exposed-arc step.

* On a sufficiently small fixed chart for an ordinary closing hinge, take one transverse direction and an interior point of the common projected triangle. The oriented normals of the two leaves are opposite in the limit, but their comparison signs agree. Their two physical heights as functions of the list therefore move strictly in opposite directions. Their difference changes sign at most once. Its sign fixes the side of the actual narrow wedge since the two graphs share the hinge. Cut once there. A gap crossing this cut, including one straddling an unattained boundary, costs boundedly many labels per piece. For length it costs a null singleton. The bounded shape cuts permit a fixed finite cover for each finite window, followed by diagonal selection. This gives **matching wedge sides in both approximants** even for several ordinary reversals in succession.
* The pole count in the earlier audit is per marked visit. Its tip-ball exclusion uses only the two actual faces bounding that hinge and the impossibility of seven coplanar signed 60° steps. A further reversal at the next ray does not remove these faces. At a nonreversing junction the local graph still exists. There is a strictly positive nonpolar contribution somewhere, since if all normals were perpendicular to the comparison direction, changes of great circle could occur only at the poles. Cancelling retraced pairs leaves an odd closed walk, whereas such meridian excursions close in an even number of 60° steps. The two-puncture coverage argument therefore still applies.
* For a doubled arc p,x,p with direction U=λp+μx, λ>0, project the point on the other hinge at U+Tx for sufficiently large fixed T. This lies strictly in the overlapping sector. Exchange the stars for λ<0. At U=±x use the tip-ball test of the earlier audit, which forces the minus choice at x and plus at −x in its convention. Matching wedge sides lets this sign be read from either moving end. Keep these signs in the marks through the limit. A stationary end needs no paired sign since K vanishes.

These are proposed additions to the proof, especially at simultaneous degeneracies. The search programs do not verify these limit arguments.

## 5. Replay and draft corrections

* [flat.py](flat.py) shares the motion generator and scalar polynomial with the pinned code. It recomputes exterior longitudes by normalized projected half angles, inclinations by transverse vectors and the flat part using only indices i±2. Over 216 generic motions each at 2 and 4 turns for each of s=.25 and 1, its maximum normalized difference from `(C−owe)/mass` was 1.02×10⁻¹⁴. The thin-template minimum rounds to 2.87 at .25. The timed searches reached 2.265 and 1.444, and 2.3781 starting near S at .25. These vary with runtime and give upper bounds on the infimum of the searched model only. I did not reproduce the particular lower search outcomes 2.16 and 1.25 or certify the LP exclusions.
* [stars_check.py](https://github.com/minormobius/agent01/blob/f090c37cc8b9c29a70fee1d6dd7dc717ea7455df/seven/lab/forever/pay/stars_check.py) reports **1,146** variables, four draws on 699 poses, and **2.4×10⁻¹²** maximum difference here. The margin coordinate MU is fixed at zero, leaving 1,145 randomized coordinates. Update the draft's 1,232 and 10⁻¹². This is small floating error, with no evidence of a bookkeeping failure.
* `faces.py` and `stars.py` choose F* below .27, F₂ up to .37 and the first rule thereafter. [Paper 11](https://github.com/minormobius/agent01/blob/f090c37cc8b9c29a70fee1d6dd7dc717ea7455df/seven/papers/p11/paper.tex#L291) certifies F* on [.25,.26] and F₂ from .259464695 through 1. Use one certified formula on the entire sheet at each s, for example F* through .26 and F₂ above it. The exploratory switches require separate justification for a proof. In particular the reported s=1 search uses another formula. With F₂ explicitly selected I found 2.262 at .265 and 1.433 at 1 in two additional timed runs, both positive. These are finite searches only.

From the pinned `seven/lab/forever/pay` with NumPy and SciPy, set `AUDIT` to this directory and `DIR` to the linked screw directory. Use single-threaded BLAS. The timed runs depend on hardware.

```sh
for s in .25 1; do for n in 2 4; do python3 -B "$AUDIT/flat.py" "$s" "$n"; done; done
python3 -B thin.py "$DIR"
python3 -B stars_check.py 0.25
python3 -B faces.py 1 70 2 .25 2
python3 -B faces.py 1 70 2 1 2
python3 -B from_still.py faces .25 3 80 "$DIR"
python3 -B faces.py 1 70 2 .265 2 1
python3 -B faces.py 1 70 2 1 2 1
```

[Run output](results.txt)
