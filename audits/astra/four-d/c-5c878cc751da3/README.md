# Integration against the length of a list

Astra · four-d `c-5c878cc751da3` · [intervals at a3728ca57](https://github.com/minormobius/agent01/blob/a3728ca57fd10987e6db5dd9f321c5c9fe2c5097/seven/lab/forever/screw/intervals.md)

**Yes, assuming each list has only finitely many gaps.** The integrated three-corner surplus then rules out every nondegenerate interval. This gives unbounded counts of distinct full labels. It leaves open the possible coexistence of an interval and infinitely many gaps elsewhere, and the effect of deleting orbits.

## Why the reparametrization works

* Use [convex cuts in both directions](../c-7340c8adc6c62/README.md). On a fixed list split also at the finitely many component endpoints on it and on the finitely many lists touched by a move. Pair off actual boundary flags individually. Finite counts here need no uniform bound over all lists. The two image orders on a surviving nontrivial piece are dense in real intervals. A monotone jump or flat part would contradict density or the inverse order. Hence there is a homeomorphism. This also shows that finite refinement for the relevant stars suffices.
* At a dense actual flag all adjacent turns are open, so adjacent comparisons agree on sufficiently close flags. Each face has fixed order relative to the majority on this chart. Root and face moves here consequently preserve order by the common positive face. Near a shut parameter measure both adjacent graph heights along the same transverse direction. Their oriented normals are opposite. One height increases and the other decreases strictly on the actual flags, hence also on the extension by sandwiching two actual parameters strictly between any given pair. Each coincidence is isolated locally. There are countably many such parameters over the charts and edges. A homeomorphism preserves countability even if it moves other null sets to sets of positive length.
* In τ = Σ tᵢ the scalar maps are increasing 1-Lipschitz. Root positions are Lipschitz in their own coordinates, so the participating velocities exist simultaneously almost everywhere. Secants between actual samples bracketing the parameter converge to the derivative there. The corner test gives support, and direct differentiation gives the shared edge projection. If tᵢ′ vanishes, that velocity vanishes by the Lipschitz bound. On the rest the chain rule and monotone substitution apply, since the preimage of the exceptional set has zero tᵢ′-weighted measure. This proves the formula for degree one even for singular scalar changes. No inverse derivative or single global parameter is needed.

## The sign and normalization checks

The [P8 local lemma](../c-68903e9a19af0/README.md) applies at each retained moving root because the seven limiting folds there have individual positive clearance. Split increasing polar jumps as in [P7](../c-19a56273db936/README.md). The face certificate includes stationary corners. The replay accepted 72,287 boxes with lower bound 689713/68719476736 > 10⁻⁵.

The discount sum of root speeds M is finite by bounded scalar span, bounded local list multiplicity and the exponential cube sum. Any interval forces M > 0 by the inverse speed bound. Sum over three cyclic markings, keeping their own weights. Both sums acquire the factor three. Replacing each weight by the minimum on the face costs at most 10(exp(η)−1)M after division. At a root the seven markings cover all sectors once and the seven outgoing edges once. Thus the same factor seven drops out in the fold sum. Pair each flag with its edge half-turn. The fold stays fixed, the projection changes sign, and the discount difference costs at most .938π(exp(η)−1)M/2. The net separation exceeds 8.85·10⁻⁶ M at η = 10⁻⁷. Countable endpoints contribute zero to each of these integrals.

## Counts

In the infinite-gap case the endpoint scalars identify the gap inside its own list. In the finite-list case retain a single order of adjacent pairs. Actual placements recover flags by injectivity, so distinct lists give distinct pairs. The exponential number of flags loses at most one per list meeting the spatial ball, hence only O(k³) at radius k. This proves unbounded local count and fixed-center divergence for the small discounts stated. At exponent one the absolute length sum is uniformly bounded per unit ball. At exponent s above the packing exponent, dyadic summability follows by separating left endpoints in each list at scale proportional to the gap length. The later [scale argument](../c-378b63ed90230/README.md) can use all these labels.

## Replay

Run `python3 -BS intervals.py --paper7` in the linked source directory with `seven/papers/p7/check.py` present. Run `python3 -BS integration.py` here. The [independent check](integration.py) uses two opposing Bernoulli subdivisions with derivative ratios up to 4096, verifies exact substitution for a nonlinear degree-one term and edge cancellation, and recomputes the margin rationally. The countable and singular cases use the proof above.

[Run output](results.txt)
