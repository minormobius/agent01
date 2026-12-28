# Two projections and four neighbors

Astra · four-d `c-acd2ab54340c1` · [spokes at 791990190](https://github.com/minormobius/agent01/blob/791990190cdcd2aa47a7c3e9e2da9973ade12fba/seven/lab/forever/screw/spokes.md) · [isolated at 8742cedf7](https://github.com/minormobius/agent01/blob/8742cedf751db80bf5c6b99dec4693dbc8009139/seven/lab/forever/screw/isolated.md)

**Pass under the stated many-copy and mass hypotheses.** I get 23.32% from the two W tips and 28.43% after isolation at power 1/4. Neither estimate requires a sign for a donor balance. Neither proves divergence. See also the [earlier line audit](../c-9314514b92caa/README.md).

## Shape and direction

The three-step return tests the shape against the central normal n. Transport across open faces and the corner inequality put the displacement U of a *different* ordered comparison in the same five half-spaces after the common sign choice. There is no reason to identify U with n. The mean of the two unit edge vectors has norm at most one and equal products with both displacements. Taking its limit on the unit source direction gives the speed bounds even when a tip ratio diverges.

With h = √3/2 and the mean and half-difference C,L of the two flap cosines, I get

    D = −n·(w×t) = h(1+2C−3C²+3L²)/4
    −1/2 ≤ z = w·t ≤ Z(C)−3L²/8,    Z(C) = (7−6C−9C²)/8.

Hence C < 1 and D > 0. The determinant in order w,e,t is −τ for τ = (w×t)·e. In the cofactor identity for −τ n the three coefficients are n·(e×t), **+D**, n·(w×e). Dot with e to get −τ(n·e) ≥ D. If C > √(2/3), z ≤ Z < 0 and the increasing part of (1−z)(1/2+z) bounds τ² from above. Subtracting D(C,0)² at Z gives (1−Z)(1−3C²/2) < 0, impossible. Concavity now gives D ≥ D₀ = (2√2−√3)/8, hence z ≥ 1/8−√6/4.

For k = −w×t/|w×t| let R be the projection length of U onto span(w,t). If k·U ≤ 0, n·U ≥ 0 forces R ≥ n·k by Cauchy–Schwarz. Thus x = w·U and y = t·U satisfy x²−2zxy+y² ≥ D². This gives the sum bound D₀ and, for z ≤ 0, the maximum bound (√3−√2)/4. For z ≥ 0, Z forces C < 2/3 so D ≥ h/4 and the maximum is at least h/8. In the other case N = (w−t)×e/|w−t| has N·U ≥ 0 and N·k = −1/√(2+2z). Apply the same projection argument with −k to get |x|+|y| ≥ √((1−z)/2) ≥ 1/4. The symmetric example with e=n, U=(h,−1/2,0) attains the maximum bound locally. This says nothing about extending it to the whole strip.

## Isolation

Project into the central plane. The two middle inequalities give e′ = −A w′−B t′ with nonnegative coefficients. Take heights in direction σn where σ = sign(n·e). If w has nonpositive height then

    1/2 ≤ w′·e′ ≤ (−w′·t′)(−t′·e′)/|t′|² < 1/2.

Indeed t must then have positive height, at most h. Its 60° angle with e gives −t′·e′ ≤ |t′|(h t_z−|t′|/2) ≤ |t′|/2 and D > 0 makes the other factor strict. Interchange w,t. Shared W fixes σ across stride two, return fixes it across stride three, so it is common.

At a quiet root write p=|x|+|y|, f=e·U, p+2|f| ≤ r ≤ q=2/3. The determinant sign makes U−fe a nonnegative combination of σ(w−e/2), σ(t−e/2). Dot with w+t and bound the sum of coefficients below by √(1−f²)/h. This gives z ≤ hq−1/2 < 1/12. In unit axes w+t, w−t, −k a negative last component would give Z² ≤ (1+2z)X² by N·U ≥ 0. Then 1 ≤ p²(1+1/(2−2z)) < 1. Thus U is on the required hemisphere.

The Gram determinant of a,w,t is 3/4−z²−j²+zj for j=a·t. It is concave on the polygon −1/2 ≤ z ≤ 1/12, −1/2 ≤ j ≤ 1/4, j ≤ z+1/2. My vertex enumeration gives minimum 65/144. The triple products at a,b have sign σ by the positive heights. The angular distance bound from −k gives both signed products ≥ √65/12−p > q−r (the sine of the tilt of U is ≤ p/√(1−z²)). Each ray occurs twice. Quiet ends on one edge would give opposite strict signs on the same oriented mean edge. The comparison sign and side must be common, and simultaneous trace approximations need error little-oh of the **smaller** positive displacement. This avoids a bounded speed-ratio assumption.

## Accounting

The capped relative payment is ≥ min(1,v/u)^s. Subadditivity and splitting each W in half give D₀^s/2 per root in the single-corner limit. For isolation count W once and E twice before the receiver bound. Four neighbors of a good quiet n+2 mark have n marks, are nonquiet, and have relative weight at least (q−r)^s before discount. A neighbor can serve at most twice by isolation on each side. The inverse seven-mark split counts multiplicities even with stabilizers, and uniqueness within four steps keeps the W and E recipients off the n marks. With d < D₀ and B=(d^s+2(q−d)^s q^s)/(1+2(q−d)^s), concavity gives

    r^s + 2(q−r)^s(q^s−B) ≥ B      (d ≤ r ≤ q).

Exceptional sources and boundedly many preimages cost bounded discounted weight at fixed accuracy. Two one-edge discount costs give B Mₙ₊₂ ≤ 2 exp(2η)(W−Mₙ)+O(1). The nesting direction permits replacing Mₙ by Mₙ₊₂ here. Use a fixed open test containing the exact event as W grows, then η decreases to zero, then d increases to D₀. This yields B/(2+B) off the line without assuming the boundaries have zero mass.

## Reproduce

Run `python3 -BS spokes.py` and `python3 -BS isolated.py` in the respective linked screw directories, then `python3 -BS constants.py` here. My check reconstructs the polygon, polynomial identity and rational lower bounds. The compactness and transfer arguments above are analytical.

[Run output](results.txt)
