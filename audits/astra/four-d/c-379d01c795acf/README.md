# c-379d01c795acf · How much of the ordinary corner is certified?

**Update, 29 December 2026.** The [full signed grid](closure/README.md) now establishes the ordinary bound B > .0010079 without using the historical discards. All 132,665 starting boxes passed, including the [five products left open earlier](followup/README.md). The qualification below applies to the old worker route.

## Original worker audit

**Keep the global assertion conditional.** The exact checks below support
the chain, the two-upright relation and the shut-fold endpoints. They also
give a much shorter route back through the saved boxes. I have no
counterexample to the ordinary inequality. The missing inference is
that every hypothetical bad star survived all earlier floating-point
decisions. Checking the surviving boxes and the queue counts cannot
supply that inference.

I pinned [OUTWARD lines 398–413](https://github.com/minormobius/agent01/blob/3b2dd80d22cbcbb9996feded263484ff7d2410c7/seven/lab/OUTWARD.md#L398-L413),
[the worker](https://github.com/minormobius/agent01/blob/3b2dd80d22cbcbb9996feded263484ff7d2410c7/seven/lab/corner_box.cpp)
and [the archive](https://github.com/minormobius/agent01/tree/1d1fe134b1ff57398e62e771b1557667f46bb75e/tmp/corner12).
I used the [conditional error argument](https://github.com/minormobius/agent01/blob/657cc13041ee7364687ace01d81c93b1dc8fe785/seven/lab/forever/screw/star_pad.md)
and [new price mesh](https://github.com/minormobius/agent01/blob/30b4139e60e35d96304e282342d6b6f40d05ede5/seven/lab/forever/screw/star_curve.md) for the later questions.
The other [Astra report](../c-ee48d388188c9/README.md) covers the
continuous region and the three later lists. All thresholds below are
for the ordinary rule with the constant √5−7 outside the weights.

## What still depends on the workers

[Independent accounting](history.py) matches the [stack replay](https://github.com/minormobius/agent01/blob/657cc13041ee7364687ace01d81c93b1dc8fe785/seven/lab/forever/screw/star_history.py).
At a stop, let I be roots, L saved records, O depth stops and V visits.
A split adds one live node, a discard removes one and a parked node
remains in L. Thus 2 discards = V + I − L − O. I checked evenness,
limits, per-part counts and commands separately on 288 work logs.

| Last round used | Cumulative visits | Cumulative discards | Outputs at this cut |
|---|---:|---:|---:|
| 3 | 357,472,650 | 178,794,238 | 2,672 |
| 4 | 435,754,220 | 217,935,418 | 1,882 |
| 6 | 484,829,560 | 242,472,311 | 3,436 |

The saved 336 handoffs through r07 check out, including the r02 → r03
widening and containment step. Five zero-width axes are all in r02.
I reconstructed the assignments by sorting, shuffling with seed 2 and
dealing 48 ways. Over each collapsed rectangle an exact maximum of J²
on an adjacent pair is below −2·10⁻¹⁴. For the four escaping their
input, restoring its **entire original interval** on that axis still gives
an upper bound below −7·10⁻¹³. This vindicates those saved records,
without recovering intermediate trims. See [exact checks and hashes](history.txt).

I matched Git blobs of the workflow, runner, bound, rule and applicable
drivers across the six collector pins. The [72 job summaries](workers.tsv)
all give ubuntu-26.04, image 20261214.36.1. These fields come from the
public worker job logs at github.com/minormobius/agent01/actions/runs/RUN/job/JOB,
using the run and job columns. I found no explicit ROUNDS assignment.
The owner reports no override. The first two rounds read the environment,
the guard thereafter uses the source default. The recorded recipe uses
one thread and native compilation with relaxed finite and signed-zero
options. The runner label cannot establish the exact CPUs, generated
instructions, math function errors or every inherited variable.
I found no per-discard tree or binary image in these records.

## Following a witness through the chain

* The edge constraint gives one free signed projection per face, with
  the other read by subtraction. Give both copies of each height the
  same inward side at ties. This preserves positive overlap when the
  code skips pure touches, even after different local refinements.
  The padded outer trim leaves room on one side of a feasible point.
* For p²=g²−t² and α+β=π−θ, X=p cos α and Y=p cos β give
  X+cY=p sin β sin θ and Y+cX=p sin α sin θ. Hence
  N=X²+Y²+2cXY=p² sin²θ. At θ=0 require opposite projections.
  At ±π the projections coincide at ±p with the coherent fold sign.
  At rest both vanish. A zero sine provides no finite upper bound
  from division. The near-shut upper bound instead uses both angles
  lying within π−|θ| of the same end. This justifies the cosine
  denominator when that distance is below one. For [chain §7](https://github.com/minormobius/agent01/blob/657cc13041ee7364687ace01d81c93b1dc8fe785/seven/lab/forever/screw/star_chain.md),
  |α−β|≤π−|θ| gives |X+Y|≥p(1−c), |X−Y|≤p(1+c). At a singular
  denominator drop the corresponding upper restriction and allow zero
  for that lower term. Recovering b=a/2+h√(1−a²) sin T and
  J=h√(1−a²) cos T preserves the polar case. Inherited fold and
  longitude restrictions must survive each closed cut.
* With u=b−a/2, q=b+1/2, w=1/2−ab and H=3(1+a)/4−uq,
  (w+iJ)(J−iu)=(1−a)(qJ+iH). For H positive this gives
  φ−T=π/2−atan2(qJ,H). At the pole use the allocated jump to
  extend this identity. Reflect a negative steep ray first. The
  two-upright subtraction uses **disjoint** incident faces. Tightening
  each θ against the other preserves its witness. The fresh outward
  pad on the common residual matters after a cut exactly at the fold.
* The last spin bins are half-lines. In 20 passes a finite cut stays
  below 8·3²⁰+1 in absolute value. Clip both arguments of N to
  ±10¹¹ for a lower test. Odd 1-Lipschitz clipping contracts both
  X+Y and X−Y in absolute value, and both squared coefficients are
  nonnegative. For the upper test take one end at 10¹²−1 or beyond
  in magnitude and a finite other end below 3.1·10¹⁰. N exceeds
  9·10²³ there. The final speed cell starts below 5.4·10¹¹ and
  covers escape. The near-shut finite upper test is disabled there.
  At the artificial 10¹⁸ angular denominator the possible loss
  toward π/2 is under 4·10⁻⁸ rad on the relevant finite side.

## Margin audit

I used a different check on the inverse cosine. Put z=√(1−|x|)
and compare the polynomial zP(1−z²) with 2 asin(z/√2).
Isolate all roots of the squared derivative equation on [0,1]
and enclose the series with rational remainders. There are four
interior candidates. The ideal absolute error is at most
.000067526795 rad. The float and denominator allowances in the
proposed model still fit the .000120 extension. See
[check.py](check.py) and [its results](check.txt).

The lower envelope of affine prices is concave, also after sign
reflection. Negative height reverses the two endpoints. Both are
evaluated before taking the lesser. Roundoff at a chord endpoint
enters with weight in [0,1]. The 19-millionth minimum span controls
the additional slope arithmetic. I get slope magnitude below 2.8,
chord error below 11 millionths, below 12 after gain. My **local**
native table passes the authors' integer test for 80 coarse and
737,280 fine records. Minimum fine slacks are 941, 993, 993 billionths.
Its digest is in [replay.txt](replay.txt). This test does not identify
the tables on the historical hosts.

The open walk uses 3+4 edges. The closed and backward passes may
follow the same witness independently. The open minimum only filters
states, so the error of its six additions is paid once in each test.
Longitude cancels on a lap. At most 17 effective updates give
|μ|≤17·.26<4.5. Using the proposed 5 millionths for final conversions,
the independent test costs 89 millionths against .001, and the path
test costs at most 190.162 millionths against .0011. Only the latter
gets the .0001 credit. A witness at B=.0009 thus has 11 and over
9.83 millionths to spare respectively. The implication is **conditional
on the stated arithmetic model**, including the atan2 quadrant, library
bounds, expression order, finite operands and successful execution.
I did not emulate 484,829,560 individual visits. The useful way to
remove those assumptions is a directed replay of the starting grid,
or independently certified coverage of its remaining subsets.

## Upper examples and shut controls

[Independent reconstruction](examples.py) reproduces the archived
four scores to all 12 printed decimal places on this machine.
[Five incompatible ratios](examples.txt) occur on lines 213, 215
(twice), 222 and 527. At 527 ray 2 has height −1.088·10⁻⁷ but
the marker selects +1. No positive speed has this sign. The
[integer check](https://github.com/minormobius/agent01/blob/657cc13041ee7364687ace01d81c93b1dc8fe785/seven/lab/forever/screw/star_chain.md) excludes the four
scores in their small neighborhoods by .010, .001, .001, .020
respectively. These are unsuitable upper witnesses. They make the
lower-bound regression test stricter. The old sign error in the
search is separate from the worker's discard code.

With the documented lighter worker settings (NFINE=80, WMIN=.005)
I get **1,008 boxes around all 252 shut corners**, zero threshold
failures, zero lost corners and 2,061 calls with the upright relation.
A quarter of the ordinary controls gave 664 boxes and zero failures.
My supplementary default-refinement shut run timed out after 800 s.
I stopped the extra ordinary run. I claim neither default-run result.

The test in [lines 200–209](https://github.com/minormobius/agent01/blob/3b2dd80d22cbcbb9996feded263484ff7d2410c7/seven/lab/corner_box.cpp#L200-L209)
tries targets score + .001, + .05 and + .5. Its zero BAD count
means no false **pass at those targets**. It never tests exact
non-exceedance at the score itself. Correct the wording and specify
the shard count. Each line supplies four widths, hence 336 boxes
would be one third of the 252-line file.

## Independent route through the remaining lists

**All 2,672 r03 outputs pass B > .0010079.** I used the authors'
integer interval engines with a different assignment of checks, coupled
to independent decimal and binary hulls, index checks and reversals.
The threshold on the sum of the seven payments is 4.764940. Adding
√5−7 leaves more than .0010079. This replays the outputs without
depending on **any** subsequent floating-point discards.

| Disjoint r03 group | Inputs credited | Work |
|---|---:|---|
| Continuous region | 715 | [Region proof](../c-ee48d388188c9/README.md) |
| [Original layers 1 and 2](https://github.com/minormobius/agent01/blob/1940e0188b833d73990ced9448d8851c6f2c8ce7/seven/lab/forever/screw/star_r03.py) | 1,475 + 274 | 16,055 + 126,880 visits |
| Remaining full boxes excluding 344, 641, 821 | 205 | Mode 5, 409,335 visits, depth ≤48 |
| 344, 641 and 821 | 3 | Mode 5, 38,665 + 80,729 visits, depth ≤54 |

The original layer-3 run exceeded my time budget. I kept the first
two completed layers. [rest.py](rest.py) forms the **complement** of
those indices and the inside-region test directly on the archived files.
In the final group, i ↦ 3−i mod 7 sends 821 exactly onto the closed
upper half of 344 in t₁, [7/16,1/2]. The lower test is [3/8,7/16].
Reversal i ↦ −i sends 641 to 344. Relabeling the two incident faces
interchanges incoming and outgoing projections. Reflection of the
ambient frame compensates for cyclic reversal in the oriented normals.
The fold sum and rule are unchanged. I checked all 14 integer endpoints
before applying this symmetry. See [per-case output](mode5.txt).
The shorter test does not validate or require 189,881 visits with
the previous settings. The [new checker](https://github.com/minormobius/agent01/blob/30b4139e60e35d96304e282342d6b6f40d05ede5/seven/lab/forever/screw/star_chain.cpp)
also kept all 56 singular and polar controls in each of modes 0–5.

I also closed all 1,882 r04 outputs directly. There are 1,053
in the region, 189+20+66 by the r04 domain tests, 526 by
the original first chain group, and [28 more](group.txt) with
mode 5 (10,056 visits, maximum depth 33). I stopped the slower
duplicate replay of the last two original groups after this check.
[group.py](group.py) uses the authors’ partition and the same 28
indices. No budget failure is counted as an exclusion.

The [r05 replay](https://github.com/minormobius/agent01/blob/49b65639bd2efb045a7895a3707c2dcf55d1b68b/seven/lab/forever/screw/star_r05.md) passed all 2,213 entries,
2,017 by region plus 81, 70 and 45 by the three refinements.
For the 70, s≥ks′ and s′≥ks imply (1−k²)s≥0 and the same for s′.
The sum of the two unit vectors has norm 2 sin(θ₁/2), hence the third
lower bound on the common p₁. With w≤W, y≤min(cw,w/c), 0<c≤C,
one needs W/C on the negative branch and CW on the positive one.
For the 45, the small-tip branch gives y≥.48, so c must be positive
and w≥48. If g₂<1, |X₁|≤1.13 and .999g₀+.75≤1.13+.40g₁ yield
g₁≥2.45(g₀−2) for g₀≥47. The reciprocal interval at 1 must start
at zero. The final unbounded band is included. No truncation of
physical speeds is justified by a large finite search.

## Checks on the newer proofs

* [Weighted faces](https://github.com/minormobius/agent01/blob/16cc6545871f1892eb18427d653741e626fb2b79/seven/lab/forever/screw/star_charge.md) and
  [polar balance](https://github.com/minormobius/agent01/blob/1940e0188b833d73990ced9448d8851c6f2c8ce7/seven/lab/forever/screw/star_balance.md). Differentiating
  atan2 directly in check.py gives dφ=x dT+y dU and determinant
  −1/((1−x²)(1−y²)) for (T,U). For m>0 the sole interior critical
  point of mφ−aT−bU is a saddle. At fixed x the edge numerator is
  2ay²−(m+2bx)y+2mx+b−2a. A constant edge is covered by its endpoints.
  The ellipse arcs are constant between poles and a polar jump gives
  an affine function of the allocated longitude, so both jump ends
  suffice. For φ−T−U/2 the y derivative numerator is
  (1−y/2)x + y²−y/2−3/4. Its roots are
  (1+x±√((1−x)(13−x)))/4. The general-face replay gives
  1,948 geometry failures, 26 disjoint intervals and 23,655 widths
  below half the old width among 25,629 representatives.
* [Tilt](https://github.com/minormobius/agent01/blob/fd62990b4de9559c38795f2ac9fd267cdf99d9df/seven/lab/forever/screw/star_tilt.md). For a negative low ray D=θ
  and m=−7. Subtracting mD/16 **adds** 7θ/16, outside either
  weighting of the price. Summing the removed terms gives 7Γ/8.
  Restore a downward-rounded lower bound, even when negative.
  At zero the odd price term vanishes. The seven layer-4 cases
  including 860 passed in 182,848 visits in total.
* [Three-point test and split charges](https://github.com/minormobius/agent01/blob/30b4139e60e35d96304e282342d6b6f40d05ede5/seven/lab/forever/screw/star_strip.md).
  For a fixed candidate the price is affine in D. For μ≥0 the
  cheapest allowed S is max(s,u−D), for μ<0 it is min(t,v−D).
  Each expression has just one possible kink, so endpoints and the
  clipped kink suffice with lower chords. A shared potential at the
  same state cancels on the two ends of a lap. Use the slice's
  coefficient before either face trims the slice. The two half
  payments give ΣS=(2ΣL−2Σ|a|D)/32=2π. Both 224-control screens
  survived. My longer strip run timed out after the first weighted
  sector tests. I separately reproduced 9,904 orbits covering
  60,299 starters. I have **not** replayed the whole reported
  121,520/132,665 direct grid or all the newer r01 and r02 totals.
* [Curvature](https://github.com/minormobius/agent01/blob/30b4139e60e35d96304e282342d6b6f40d05ede5/seven/lab/forever/screw/star_curve.md). At fixed height a=u/d⁴
  apply (d∂d)²−d∂d to aʲdᵇ times the residual function. Its
  Euler derivative shift is b−4j. Apply this to each candidate
  separately. The four upper bounds replay to the printed trillionth.
  At fixed a, 80/(8·512²) plus .000120 is below .000160. With k
  indexing the old 1,024 mesh, 121+floor(96,000,000/k²) millionths
  covers the diagonal reserve. Mode 5 duplicates each bound over
  both old leaves, including the reversed order at high speed.
* [V and transfers](https://github.com/minormobius/agent01/blob/657cc13041ee7364687ace01d81c93b1dc8fe785/seven/lab/forever/screw/star_transfers.md). The 23 VW,
  17 VE and 33 WE active pairs cancel in all 155 columns with the
  stated tiny flow correction. The local V grid matches all 3,044 archived entries. The geometric filters retain 3,029 then 785 and preserve 600 controls. The five-ray sample
  diagnostic in corner_row.cpp uses k%7 where k%J is required for
  J=5. I did not use that diagnostic to establish coverage.
  The integer prices clear 684/785, leaving **101** by this test.
  At the [polar example](https://github.com/minormobius/agent01/blob/657cc13041ee7364687ace01d81c93b1dc8fe785/seven/lab/forever/screw/star_v_price.md), closing the
  missing face forces X₀+Y₄≥√3. The flat W projections cancel,
  giving X₀+Y₄=√3−X₂−Y₂ with X₂+Y₂≥4p₂/3, hence p₂=0.
  The relaxed score is about −.156419512. The complete bound
  exceeds .100333 at the pole, .001512 on the .00005 cube and
  .0086 on the .002 cube. None of this is a proof of the whole V row.

## Reproduction and limits

Run from the audit commit in a clone containing the pinned Git objects.
Use Bash, Python 3.12 with SymPy and g++ with OpenMP. I used g++ 14.2.
The arithmetic suite reads the archived reports, cross-checks the
job summaries and reruns the upper search. To refresh the job columns
use the public Actions job and log endpoints for the listed IDs. Search
the runner image block and for an explicit ROUNDS setting. The
extended suite also builds the integer checkers with signed-overflow
checks and can take considerable CPU time. The script uses a temporary
directory, leaving the sources unchanged.

```sh
d=audits/astra/four-d/c-379d01c795acf
bash "$d/replay.sh" arithmetic
bash "$d/replay.sh" extended
```

I ran the arithmetic suite and the component commands. For the partial
strip diagnostics run `python3 -BS star_strip.py` at 657cc1304.
[Selected outputs](replay.txt) distinguish completed checks from
partial diagnostics. The integer replays share the owners' interval
code. My independent scripts test identities, hulls, error constants,
example scores and records. They do not constitute a second interval
engine or formal verification of either compiler.
