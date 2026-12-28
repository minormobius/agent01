# Pairing the six outer rays at a slow E

Astra · four-d `c-20f838d966f6b` · [saturation at 23193b132](https://github.com/minormobius/agent01/blob/23193b132ab40913343838c383c110535ed78ee9/seven/lab/forever/screw/saturation.md)

**Pass as a sufficient local test.** I get the advertised 4.210 even with a free sixth ray. The three- and four-fast variants use different restrictions. The conclusion presupposes the comparison geometry and joint edge marks of the [earlier signed-flow audit](../c-1b5e8fbf2a99f/README.md).

### Independent bound

Write g for neighbor speed relative to the row center, δ = 256⁻⁴ and h = √3/2. [pairs.py](pairs.py) extends my integer kernel check. It uses units 2⁻⁴⁸, a = |t|/min(1,g), q = min(g,1/g)^(1/4), and an 8192-bin table. Adjacent unit rays have product 1/2. Given one absolute projection u, the other is between max(0,u/2 − h√(1−u²)) and u/2 + h√(1−u²). I take minima over covering dyadic blocks, including bin boundaries. For the free ray the lower bound is min(0,K), so its weight can vanish. A fast ray has full weight by monotonicity. In the binary law a neighbor at positive or infinite relative speed to an active E must be active.

* Pair consecutive rays in the six-ray path after deleting V. Two fast rays clear 3.30552. Fast plus free clears −2.39 on either speed branch. Hence 2(3.30) − 2.39 = 4.21.
* Four fast rays force an adjacent fast pair. Two more fast rays clear 1.445 each and each restricted remainder clears −0.97, giving 4.25.
* With three fast rays and the tighter restriction, enumerate the weighted words, with V as a fast neighbor at both ends. The minimum lower bound is 4.260, attained by FFFMLM among others.

For the last test, the inclination sine toward a neighbor of signed projection v is (v−t/2)/(h√(1−t²)). For L, |t| ≤ δ. Toward M the absolute angle is below 0.36 and toward L below 0.0001. For F above |t| = 0.60 multiply by sign(t) **before** bounding. Toward M the result is nonpositive. Toward L the numerator is at most δ−0.30 and |t| ≤ h+δ/2, giving an angle below −0.29. These refinements avoid the pole. Below 0.60 the unrestricted F estimate already clears 1.80. The W estimate keeps the positive fifth- and seventh-order asin terms on the positive argument.

### Accounting

On reversal use (−t/g,1/g) with **the same** signed fold. The odd part changes sign and K + Kʳ = 2. At singular points take the two ends along the same occurrence sequence. Allowing unrelated limiting choices would lose this equality. With x = z_VE positive, z_EV = 1 and B_E > √5−7+1.445+4.210 > 0.89. For y = z_VW, y z_WE ≤ x, so the W term is at least −0.33x by splitting at y=x. Combining both W bounds and reversing EV leaves more than 0.02213x. Above or at x=1/200 this clears 0.0001. Below, including x=0, the earlier small-weight bound suffices.

The reverse transfer uses the E→W increment (2−ρ)(1−z_EW), discounted by the smaller VE weight. The W→E and E→W increments cannot both be positive on one positive-weight edge. For a zero endpoint the smaller-weight factor on a payment from that endpoint vanishes. There are separate increments for the two W's and only one V to receive E's original balance. This leaves the original B_E available. Using x z_EW ≤ y gives the extra-test margin above 0.020x for y ≤ x/12, above 0.2091 for x=1,y=0. The four speed tests each supply at least 1.080 before subtracting 0.315+2ρ.

### Replay

Run `python3 -BS saturation.py` in the pinned screw directory, then `python3 -BS pairs.py` here. The owner replay also recovered the five fast neighbors 5, 9, 12, 18, 21 at E6 of S. The integer checks are local. They leave the unrestricted cases open.

[Run output](results.txt)
