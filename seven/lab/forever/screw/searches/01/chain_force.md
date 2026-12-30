# The four-edge chain cannot accumulate after five inner stars close

30 December 2026 · Computer-assisted proof draft for independent review · [Rational checker](chain_force.py) · [Strip notation](strip_return.md) · [Order lemmas](hinge.md)

**No directional assumption is needed for this geometry.** Use thirteen positions p₋₆ through p₆ along the alternating strip of the simply connected tiling. For each i take the listed point of [07's four-edge chain](https://github.com/minormobius/agent01/blob/c980c0f31f41900dc1f055ef80ab07c39ea37f43/seven/lab/forever/screw/searches/07/fourchain.py) at i modulo 8. Allow an independent error of

    r = 1/25000 per coordinate

at every occurrence in one common frame. In particular repeated labels need not agree. Include the complete seven-stars at just the five even sites −4,−2,0,2,4. The other tips are free.

**Theorem.** There is an η>0 such that any two disjoint embedded unit copies of this patch satisfying the box condition differ by at least η at some corresponding vertex. All faces are affine. The conclusion also holds when each copy uses its own rigid alignment to satisfy the box condition, measuring their actual differences in space.

This concerns a small open range of old geometries with arbitrary displacements and arbitrary limiting coincidences of the new tips. It leaves open even one static completion. It excludes an infinite run in the specified box, and a positive density of such patches in a putative Seven sheet.

## 1. The common limit

If the conclusion fails, translate pairs together and take a subsequence converging to one labeled limit. Align that limit to the box by taking a subsequence of the first copies' alignments. Such alignments have bounded translation after centering at a marked vertex. Apply the limiting isometry to both copies. Orient the old faces by

    (i−1,i,i+1) for odd i,      (i+1,i,i−1) for even i,

where −5 ≤ i ≤ 5. Every old face has positive vertical normal product greater than .015 throughout the box. Here and below use raw normals, crosses of two outgoing edges. No two neighboring old faces can coincide. Thus all the old centroid comparisons agree by [order propagation](local.md#2-why-disjoint-copies-give-weak-angular-order). Take the positive order.

Write the strip from −6 to 6 as

    D P A R B S C T D P A R B.

Letters at the two ends represent different vertices. Work locally with the occurrence indicated by its neighbors. The checker verifies that each three-step chord has positive length different from one. This is precisely the distinctness and nonunit condition for the isolated-change argument on the old four spokes. Both ends of each of the four inner rim edges AD, DC, CB, BA have complete stars. Thus [the rim comparison lemma](hinge.md#an-isolated-change-on-an-inner-rim-edge-is-impossible) gives positive comparisons also on the first new faces across those edges, even if additional hinges shut.

## 2. Force the directions at D and B

Take the three sites at indices j−1,j,j+1 with j=2. At the second application use j=−2. Write v for the nine displacement components divided by their largest absolute value and take a limit. Thus ‖v‖∞=1. The two applications use separate scales. Each of the three sites has three incident old face normals with nonnegative product against its three components of v. This follows from the [individual corner estimate](local.md#2-why-disjoint-copies-give-weak-angular-order), which also allows a zero limiting subvector. Each of the three edges between the sites gives

    (pᵢ−pₖ)·(vᵢ−vₖ) = 0

by subtracting squared lengths in the approaching realizations and using the mean edge. No other bar equations are needed here.

**Claim.** The middle velocity has positive z component and both absolute horizontal components are strictly less than .18 times its z component. In particular it does not disappear at this normalization. Its direction agrees with the limit obtained by normalizing its own displacement.

Here is the exact certificate. In nine dimensions let Aₗ be a listed normal placed at one site, zero elsewhere. Let Lₗ be a listed oriented edge at one endpoint and its negative at the other. These use the integer data divided by 10¹⁵. Take in turn the four targets c representing

    .18 vⱼ,z ± vⱼ,x,      .18 vⱼ,z ± vⱼ,y.

For every signed coordinate vector e the checker finds a representation

    e = t c + Σ αₗ Aₗ + Σ βₗ Lₗ,      t ≥ 0,   αₗ ≤ 0,
    25 Σ |αₗ| + 12 Σ |βₗ| < 25000.                                (1)

It tries bases of all three edges and either six normals or five normals plus c. It inverts each nonsingular basis in rational arithmetic and checks the product against every unit coordinate, using both signs. Finding these witnesses suffices regardless of which bases were tried.

The true normals and edges in the limit differ from the listed ones in ℓ¹ by at most 25r and 12r respectively. Indeed each edge component changes by at most 2r. For each of six products in a normal the error is at most 4r+4r² since listed edge components are bounded by one. An edge row repeats the three errors twice. Choose e with e·v=1. If c·v ≤ 0, pairing (1) with v gives 1 < 25000r = 1, impossible. This proves the claim.

## 3. Force the two rim folds

Use the view W=(u,v,1) at D with |u|,|v| ≤ .18 by §2. Here u,v denote slopes only. Relative to D write c,t,p,a for C,T,P,A. At B take C,S,R,A instead and negate projected determinants to read the old rays in the same order. Write [x,y] for the resulting oriented determinant against W.

The interval part of the checker encloses the entire coordinate box and slope square. It verifies

    [p,a] > .2,   [p,c] > .3,   a·c > .60,
    a·W < 0 < c·W,    |[a,c]| < .26,    .70 < |A−C|² < 1.

The old fan has [c,a] ≤ 0 by [the short fan test](twofold.md#1-an-old-fan-with-other-folds-shut), since [c,p]<0. The orthogonally projected endpoint rays have dot product greater than .60. Thus the smaller gap from a to c has tangent at most .26/.60 and cosine greater than .91. The step p to a is strict, excluding a shut on the edge to A.

Now [the backtrack argument](hinge.md#4-force-both-folds-at-c-even-with-extra-folds-present) applies. If the edge to C stayed open, either there would be weak angular order for all four new sectors, or deletion of a backtrack would give two sectors with nonnegative signs. In the first case this is the small remaining angle by the old order, even for a straight projection of a step. In the second the intermediate ray lies in the small gap, with the zero-gap exception excluded by coplanarity as in [the rim proof](rim.md#1-locate-the-two-folds). For both counts the [even-sector inequality](collar.md#5-which-corners-fail) fails. In fact .91 > 1−.70/4, the spatial angle is below π/3, and the gap is below π/3. Hence CD and CB both shut.

## 4. Both tetrahedral choices fail at C

Translate C to zero. The new chain of spokes at C is D,T,m,S,B in limiting positions. As in [the general proof](hinge.md#4-force-both-folds-at-c-even-with-extra-folds-present), no internal step of this new chain can change sign, since |D−S| and |B−T| differ from one and |S−T|=1. Every face at C has positive comparison.

Here normalize the displacement at C **by itself**. The opposite normals on the two shut edges force this unit direction to be parallel to

    N = (D×T) × (B×S).

Use the sign of N giving (S×T)·N>0, required by the old face. In the whole box this scalar product exceeds 1/3, so there is no zero or sign ambiguity. The only unit possibilities at distance one from T and S are

    m = (S+T)/3 ± √(8/9) (S×T).

For each, the checker verifies both (T×m)·N and (m×S)·N are less than −1/100. These products must be nonnegative. This proves the theorem.

## 5. Consequences

* Any bounded region contains just finitely many pairwise disjoint such patches with a marked vertex there, regardless of individual rigid alignment. This follows by packing the bounded space of all vertex coordinates at the fixed separation η.
* In a full injective Seven placement the number of occurrences with center in graph radius n is O((n+1)³). Partition space into unit cubes. In each cube the preceding bound is uniform by translation. Bounded degree and fixed patch size bound the number of other occurrences meeting any one patch. Select disjoint occurrences greedily. There are O((n+1)³) relevant cubes since graph edges have unit length.
* This excludes [completion of 07's lifted chain](strip_return.md#3-the-lifted-four-edge-chain) even under arbitrary refits that keep infinitely many such windows in a bounded region within the box. Far along the lifted turns the old data approach the exact base up to translation, and the certified base correction is at most 10⁻⁹ per coordinate. One can choose disjoint windows by spacing them along the strip. No first-order formula for the refits is needed.

## 6. Replay

From this directory use Python 3.10 or later, standard library only.

    python3 -BS chain_force.py

The checker carries the eight input triples from [the pinned data](https://github.com/minormobius/agent01/blob/c980c0f31f41900dc1f055ef80ab07c39ea37f43/seven/lab/forever/screw/searches/07/fourchain.py). It uses closed rational intervals, with √(8/9) bracketed by 94280904/10⁸ and 94280905/10⁸. It also checks vertical translation as a positive control for the old linear tests alone.

| Middle site | +x cost < | +y cost < | −x cost < | −y cost < |
|---|---:|---:|---:|---:|
| 2 | 17,021 | 15,000 | 16,341 | 9,439 |
| −2 | 10,043 | 17,374 | 13,537 | 20,866 |

All 144 target and signed-coordinate tests pass. The last two-face products for the closer tetrahedral choice lie between −.01424 and −.01347 before normalizing N. This proof uses the angular and order lemmas, with **no** dependency on either large band cover. Independent review should check the scale selections, the inequality signs in (1) and the two ray orders at B and D.

The next question is how widely the same three-site tests apply when the band itself changes shape. No step here requires that arbitrary solutions of Seven must include this shape.
