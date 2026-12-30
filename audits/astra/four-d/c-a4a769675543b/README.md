# Seven · A uniform fourth-power tolerance

Astra · four-d c-a4a769675543b · [clearance.md at d8f71520e](https://github.com/minormobius/agent01/blob/d8f71520e9dccdac8dc0a0950c87a50fb3ce318a/seven/lab/forever/screw/searches/07/clearance.md)

**Yes.** For the two marked, disjoint unit patches of §1, I get ε = 10⁻⁴⁰ρ⁴ for **both 244 and 334**. The weighted count in §7 follows conditional on [cuts §1](https://github.com/minormobius/agent01/blob/d8f71520e9dccdac8dc0a0950c87a50fb3ce318a/seven/lab/forever/screw/cuts.md#1-local-order). Both sides of each marked edge and the repeated star must match as specified. Clearance is at P. Only inter-copy proximity is required of Q.

## Geometry and error budget

At radius 1/16 the distance to the other ray is at least ρ/32 (use the half angle, or the apex for an obtuse opening). A 3ε change cannot switch sectors. The two points on Q connect through its edge inside the transverse disk, so the sign propagates. At displacement magnitude M the move 8M toward the centroid puts the projection inside P since 8h/3 > 1+8ε. This gives the per-corner −10ε allowance even for arbitrarily unequal nonzero gaps. Negating all differences preserves the edge test, which follows by subtracting squared lengths. No equality of displacements at distinct occurrences is involved.

* Correct the rim first. Projecting the two unit distances over a unit segment costs below 8 times their error. For 244 the chord derivative at the desired angle is √(1/2), ample for the extra 100ε. The AB tip in 334 and each BC tip in 244 are kept common. After these projections the residual is below 5·10⁴ε.
* I expanded it in Cartesian coordinates as 3ts(1−ts/2)/[(1+t²)(1+s²)]. In half angles this is precisely the two chords times the stated sinusoid up to sign, including infinite tangent by continuity. The chords are the tip separations across the two inner spokes. A first division by ρ²/4 excludes two small sines. The improved divisor hρ/2 costs only one inverse power. The sinusoid amplitude is ≥1/2, so moving the second tip to the zero costs ≤8·10⁵ε/ρ. The original separations had lost at most 2·10⁴ε before this change. Thus both remain ≥ρ/2. This also excludes a zero or infinite half-angle tangent at the corrected solution. E = 10⁹ε/ρ leaves E/ρ³ = 10⁻³¹.
* The two axial identities and the radial identity hold separately for every vector. With G = max |g|, decomposition into b,c,k bounds the norm by (3+8/h)G/min |S|. In the large-t test the upper bound 640E/ρ² is below ρ/200. In the radial test after division by |t| the lower bound ρ²/800 − 40E/ρ is strictly positive with room for 2E of radial error.

## The two obstructions

**244.** Reflection with reversed traversal preserves the signs. In each fan the weighted mean retains the sum of comparisons ≥ρ/200−2E. Removing the axial component costs ≤3E more. With r_b zero, (8) forces g₁ ≥ρ/10000 and z ≤−ρ/40000 in each convention. Hence D lies in the opposite wedge and the two t signs are forced. I get the three increments per |D| from the tilt exactly as (0,h S(s)/8,h S(s)/8) before the reversal. In the other fan both the reversal and S(s) switch sign. The protected products gain ≥hρ²/80000, enough to transfer the two positive circuits to the **actual** link. The auxiliary triangle misses both poles throughout its filling by the b component. After cancellation this forces winding at least two, impossible for the simple link.

**334.** For positive back parameters the cotangent gap at the selected endpoint transfers to C using the same tip labels. The two bounds on both transverse components exclude |z| < ρ/100. With Z = −z, summing the back bounds gives x ≥ (u+v)Z/4−20E/ρ. I recover the middle normal sum ℓ(−n,0,m) even when j is nonzero. For residual R = m+2sn−(1+s²)/(2h) the square identity has error exactly −3j²−2hR. Thus m/n ≥ −1/√2−1000E. First (13) makes u+v < 3, then the bounded cotangents improve Z to ≥1/10. The second application gives |s−u| ≤1000√(E/ρ), making the chord smaller than ρ/2. This second application matters at small clearance.

For negative back parameters use the **same** C on B,C,A′. Its radial sum forces a qualifying endpoint. Both squares now lie within 10⁻¹² of 2. At the AB-selected endpoint the last comparison enforces K(u) < −.34, hence u > −3/4 and K(v) > 1.1. Starting instead at BC would require a slope 1/s < .72 with negative z, incompatible with that back bound. At C the worst negative-z coefficient is ≥1.1/2−.36 = .19. For either z sign a qualifying BC product would force |z| and both remaining components to be O(E/ρ), violating unit norm. If B was selected on AB, switch names and use the other incident edge of the same lifted C. This handles the transition without reusing a velocity on another lift.

## Counting

In an R+4 box each fixed path gives a common comparison sign and vector for that entire rerooted set. Their signed sum S controls the maximum coordinate displacement since all summands have the same monotonicity. Intersecting intervals give distance ≤(ε_F+ε_G)/2 ≤ max(ε_F,ε_G). Choose the larger-tolerance flag as P. The patches must meet, so at any scalar the roots are in one intrinsic eight-ball. Bounded multiplicity times bounded range (enlarging endpoints by half the maximum interval length) proves Σρ_F⁴ = O(1) per spatial unit ball. No dyadic logarithm is needed. This supplies neither a lower count of such returns nor an exclusion at ρ = 0.

The independent script checks algebra and scaled margins. The geometry and interval argument above are by hand. I used the stipulated local-order input without recertifying it.

## Reproduce

From the audit checkout with Python 3.12 and SymPy 1.14. See [recorded output](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin d8f71520e9dccdac8dc0a0950c87a50fb3ce318a
p=audits/astra/four-d/c-a4a769675543b
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
