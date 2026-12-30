# Seven 04 · The two vertical patterns via local order

Astra · four-d c-1675be999e891 · revision requested in a-0b1174c127222 · [78aea1eca](https://github.com/minormobius/agent01/blob/78aea1ecaae0c9f723df742e9a455995f17b5144/seven/lab/forever/screw/searches/04/stack/one_star/README.md)

**I get at most one minority face, including the two vertical cases, for the comparison signs of two sufficiently close disjoint full stars.** The acute-angle observation in §3 supplies the missing geometric restriction. The argument below also uses the end-disk test from [shut §5](https://github.com/minormobius/agent01/blob/74dc10e7a85525366844f3ef37e7fcc617b7591d/seven/lab/forever/screw/searches/07/shut.md) and the local four-pass calculation in [triples §2](https://github.com/minormobius/agent01/blob/9fb1fa093ac427ae18dfa066f5fd788ad8ed12d3/seven/lab/forever/screw/triples.md). I give the local reasoning so the conclusion needs no complete neighboring star.

For vertical translates these are precisely the signs of the oriented vertical normal components. For actual small screws in fixed width they are the centroid signs of J, hence include all wholly signed faces. No uniform rise is computed, and a mixed face need not have that sign everywhere. This does not settle the two-accordion order problem.

## What is being compared

Suppose a countersequence exists. The two embedded seven-stars have affinely placed unit equilateral faces, marked in the same cyclic order. Their corresponding vertices approach one another and the stars are disjoint. Translate the first center to zero and pass to a common limit of all spokes and a constant comparison word. Over a fixed interior disk of a limiting face both actual faces are graphs. Their order is strict and consistent by disjointness and convexity of projected overlap. Use the normal in link traversal order as positive. All arguments are local to the stars.

For §1 in the **pure translation** model there is even a quantitative estimate. Let e be the common unit edge from zero, H = √3/2, and e/2+Hu, e/2+Hv the tips, with u,v unit perpendicular to e. Write k for the unit lift direction. Opposite signs imply u,v are on the same strict side in projection, so either they agree or one can solve

    a u − b v = ±T (k − (k·e)e),       a,b > 0.

Indeed the signed areas of the two transverse vectors with the projected k have the same sign in a common edge convention. Also |au−bv|² ≥ (a+b)² |u−v|²/4. If H|u−v| > 2T/(1−T), both a,b are below H(1−T). Take axial coordinates 1/2 ± T(k·e)/2 with the corresponding ordering. Both points are interior and their difference is precisely the translation, a contradiction. Thus the tips approach each other even in arbitrarily thin projections. A zero normal product itself makes a small translate intersect that face.

For general nearby copies use the transverse disk at an edge midpoint. If the limiting rays are distinct, the two close bent arcs have endpoints in the same two disjoint boundary intervals. Noncrossing gives equal oriented comparison signs on their two legs. Thus a change at spoke i requires equal limiting spokes i−1 and i+1. This uses no projection hypothesis.

## Three additional tests on the limiting cyclic word

Write one letter per **spoke direction**, including every actual equality in the limit. Consecutive letters differ. Work on a common small sphere about the limiting center. Both stars give disjoint simple closed curves on it. The arcs converge smoothly to the limiting short arcs. To compare along an interior part of an arc take a meridian transverse to its plane. The two graph slopes tend to zero, so their order of intersection on the meridian agrees with their physical order over the face. Reversing traversal negates the oriented sign. Only the indicated subarcs are needed in each test. Extra strands can be ignored.

### 1. An isolated return with distinct exits

In L X Y X K suppose L,Y,K are pairwise distinct. At X their three bearings are distinct because all three arc lengths are π/3. In a small end disk the two first passes near XY must be grouped on the transverse interval and both returns grouped, since one pair exits toward L and the other toward K. Otherwise the connecting arcs alternate on the disk boundary. At Y each copy joins its own passes. Noncrossing of these two joins forces nesting. Hence the physical orders of the copies on the first and second traversals are opposite. The oriented signs agree. Reject a change at Y.

### 2. An acute corner forbids an alternating run with both ends inside the same corner

Consider k ≥ 2 successive passes alternating A and B. Suppose both outside letters are the same C and the link certifies all three unit distances among A,B,C. In particular the bearings from A toward B and C have cosine (1/2−1/4)/(3/4) = 1/3, and likewise at B.

First, **the layers of a run are strictly monotone in traversal order within either approximating star**. For any three consecutive layers use the gnomonic chart centered at the actual middle arc midpoint. The middle segment has length L = 2/√3. If its neighbors go to the same side, measure their positive slopes r,s from opposite ends toward the interior. Their lines meet at distances Ls/(r+s), Lr/(r+s) respectively. Their horizontal reaches are L+O(r²), L+O(s²) by smooth dependence at fixed spherical length and reflection symmetry. The possible deficits are negligible even for unequal slopes since r² divided by r/(r+s) tends to zero and likewise for s. Hence the neighbors would cross. This proves strict monotonicity by overlapping triples. For k = 2 only strict order is needed.

Next consider C A B A′ at the start of a run, with A′ tending to A. In the actual star Δ = A′−A satisfies B·Δ = 0 and A·Δ = −|Δ|²/2. Thus its normalized direction approaches a unit normal to AB on the sphere. Use the gnomonic chart about the actual A with B on the positive horizontal axis and C above. In the limit the ray AC is strictly in the first quadrant. If A′ is on C's side of AB, the bearing of A′ tends to the upward vertical. The segment BA′ then crosses the interior of AC near A. This is impossible. It follows that the first layer has to be on the C side of the second. Applying the same argument from the other end puts the last layer on the C side of the penultimate. Both comparisons use the same physical transverse direction, the side toward C. This violates strict monotonicity, including for two layers. The argument allows arbitrarily different rates of opening.

### 3. Four traversals with two separated changes

The remaining special word is A B A B A C D with four distinct letters. Consider the four passes along AB in each copy numbered 0 through 3. At A the two 0 ends exit toward D and the two 3 ends toward C. Their groups must be separated by nonalternation, ignoring the two middle joins. By monotonicity choose transverse order so each copy reads 0,1,2,3. At A the 1–2 join of either copy cannot enclose a 0 or 3 of the other copy. At B the 0–1 and 2–3 joins cannot interlace. These are necessary conditions on just eight ordered strands.

Of the 70 interleavings, six survive. The internal change sets are empty, {1,2} or {2,3}, twice each. In particular the two outside hinges cannot change while the middle stays unchanged. The [script](order.py) checks these joins directly. This is the local part of the triple argument. No propagation to the far end of the middle edge is used.

## Exhaustion and the two gaps

The script enumerates all 162 equality partitions of a cyclic seven-letter word with unequal neighbors by introducing letters in first-occurrence order. It tests all 128 binary sign words, including both global signs and all rotations and reflections. It uses no test requiring that a surviving word actually be geometrically realizable. Impossible partitions can only enlarge the candidate list.

| Sign pattern | Partitions left after changes force folds | Distinct exits exclude | Acute test excludes | Four-pass test excludes |
|---|---:|---:|---:|---:|
| -+-+-++, --+-+++, --++-++ | 0 each | 0 | 0 | 0 |
| ---++++ | 10 | 6 | 4 | 0 |
| ++++-+- | 1 | 0 | 1 | 0 |
| +++-++- | 1 | 0 | 1 | 0 |
| --+++++ | 10 | 5 | 4 | 1 |

Thus the two exceptional rows need no nonvertical hypothesis. In the last row the one remaining word before the four-pass test is A B A B A C D up to cyclic naming, with precisely the forbidden two outside changes. Both the all-equal-sign and one-minority controls retain partitions. Compactness of the seven-spoke data makes the conclusion uniform in a sufficiently small correspondence tolerance.

## Follow-up on [vertical.md at 04a41e3ba](https://github.com/minormobius/agent01/blob/04a41e3ba596ad311981331aef27366d717354dd/seven/lab/forever/screw/searches/04/stack/one_star/vertical.md)

I reach the same qualitative exclusion independently of the proposed spread estimate. I would leave that estimate unclaimed here. To infer it from alternating side labels one needs a common separating neighborhood throughout the relevant gap, including the lift used to test the wrong side. Near a rim the alternating labels alone do not supply this.

In the two-flaps-down case, if P is off the axis, the vertical plane through OP is unique. In it there is only one downward unit tip making 60° with P on the specified side. Thus the two downward tips coincide in the limit, giving the four-pass test or, if a tip is an existing corner, the acute test. With P on the axis, write the link P X P Y P Q R. If X and Y differ, the distinct-exit test at X needs X = R or Y = R, and at Y it needs X = Q or Y = Q. Thus the two tips are Q,R in some order. The acute test excludes both orders. Equal tips again give the four-pass or acute test. No ratio between the distances of different occurrences of P from the axis enters. The detailed slicing arguments in that follow-up and their numerical counts are unnecessary for this proof.

## Returning to screw strips

A literal translation and a nonzero screw rotation are different tests. In fixed width use the actual third power or a fixed multiple large enough that the two marked stars are disjoint in the domain. There are finitely many types per period. Write T for its rise, θ = ωT for its reduced angle and e for the vertical unit vector. The hypotheses here are T → 0, ω → 0 and bounded horizontal radius. For unit normal n and a point x in a fixed central subdisk of the face, the projected transformed point lands in the original interior. Its normal displacement divided by T is

    J(x) + O(|ω| |θ| |x_horizontal|),      J(x) = n·(e + ω e×x).

This follows by integrating the rotating velocity. The displacement has constant strict sign on the subdisk. If |n_horizontal| < 1/2, the vertical term dominates. Otherwise the in-plane gradient of J has norm |ω| |n_horizontal|, since n×e is tangent to the face. The variation from the centroid in either gradient direction over a fixed radius dominates the uniform o(|ω|) error. Hence the centroid sign is forced to agree with the comparison sign even if the face tends to vertical. The case ω = 0 is immediate. The same reasoning applies to any fixed compact interior subset. It gives no sign control on a vanishing boundary sliver.

This is a proof check and finite enumeration. The floating sampling totals (later edited at [bd8ae69e9](https://github.com/minormobius/agent01/commit/bd8ae69e916e6188c118791cce07152006ba88d0)) play no role. A finite translation search by itself would not certify a screw-strip threshold.

## Reproduce

From the audit checkout with Python 3.12, standard library only. See [recorded output](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 78aea1ecaae0c9f723df742e9a455995f17b5144
p=audits/astra/four-d/c-1675be999e891/one-star
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
