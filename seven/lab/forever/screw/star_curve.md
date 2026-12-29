# Smaller speed tables by bounding curvature from above

29 December 2026 · [Rule](star.md#1-exact-rule-and-domain) ·
[Price interpolation](star_chain.md#3-a-price-table-with-a-proof-of-its-interpolation-errors) ·
[Integer bounds](star_curve.h)

We can use 512 speed intervals on each branch in place of 1,024.
The key is that only an **upper** bound on the second derivative
is needed to get a lower price. For f″≤C on [u,v], the function
f(x)−Cx²/2 is concave. Thus f lies above its chord minus
C(x−u)(v−x)/2, in particular above the chord minus C(v−u)²/8.

Let d=r^(1/4), and fix |D|≤3.142. Apply the bound independently to
each smooth candidate **before** taking the minimum over prices.
As in [the corrected prices](star_tilt.md#3-interpolation-with-the-new-prices),
subtracting a multiple of D outside the weight has zero derivative.
We obtain the following upper bounds on the entire domain.

| Quantity | Branch | Fixed variable | Certified upper endpoint |
|---|---|---|---:|
| K″ | both | a | 77.138725902228 |
| (dK)″ | slow | a | 36.150667644463 |
| d² K″ | slow | u=\|t\| | 186.882646539961 |
| d² (dK)″ | slow | u=\|t\| | 136.652357641762 |

Here K″ means the second derivative with respect to d. The
last two rows apply for d>0 and a=u/d⁴≤1. The weighted dK
is only used on the slow branch. Its P has the plus sign.

## At fixed a

For L(dⁿ) put v=dⁿ. Its derivatives are

    2n d^(n−1)/(1+v)²,
    2n d^(n−2) ((n−1)−(n+1)v)/(1+v)³.

For S(dⁿ) put v=d^(2n). The derivatives are

    2n d^(n−1) (1−v)/(1+v)²,
    2n d^(n−2) ((n−1)−6nv+(n+1)v²)/(1+v)³.

At n=1 the last expression is 2d(2v−6)/(1+v)³, valid at
zero too. To take two derivatives of d times either function
multiply its second derivative by d and add twice the first.
For powers aʲdⁿ multiplied by dᵇ, b in {0,1}, the multiplier
is h(h−1) with h=n+b and the new exponent is h−2. Return
zero directly if h=0 or 1. The nonintegral power has n=19/6,
so the smallest nonzero exponent after differentiation is
7/6, still positive.

## At fixed height magnitude u

Here a=u/d⁴. Set A=d∂/∂d, so d²f″=(A²−A)f. In a term
aʲdᵇ times a function of d, put z=b−4j. After factoring out
aʲdᵇ the operator acting on the function is

    z(z−1) + (2z−1)A + A².

For l=L(dⁿ), Al=n(1−l²)/2 and A²l=−nl Al. For s=S(dⁿ),
write l=L(d^(2n)). Then As=−nls and A²s=n²(2l²−1)s.
A pure power aʲdⁿ⁺ᵇ takes the factor h(h−1) with h=n+b−4j,
keeping its original powers. In particular the fractional power
has h=b−19/6.

## Certificate and application

[The checker](star_curve.h) evaluates these formulas on the
16,384 **closed rectangles** of a uniform 64 by 256 partition
in (a,d). It uses the rule's decimal coefficients exactly and
the same directed arithmetic, π interval and checked integer
roots as the [price proof](star.cpp). No finite differences or
sampling are used. Taking the full square for the scaled
derivative also covers every allowed fixed-u curve.

Run the four bounds separately from this directory with

    g++ -std=c++17 -O3 -fsanitize=signed-integer-overflow -fno-sanitize-recover=all star_curve.cpp -o /tmp/seven-curve
    /tmp/seven-curve

The output is in trillionths. Mode 5 checks the limits 80 and
192 itself before it starts. It uses the [weighted face test](star_charge.md)
of mode 4 and the following price reserves.

* A speed interval of width 1/512 at fixed a costs less than
  40 millionths by 80/(8·512²). Add the previous 120 millionths
  for interpolation in a. The rectangle reserve is 160.
* At fixed u on d≥k/512, k≥256, the chord error is at most
  192/(8k²) = 24/k². The starting point on a=1, if inside
  the cell, uses the fixed-a speed bound only. Other endpoints
  use the 120 units for a. Thus the reserve in millionths can be
  121 + floor(24000000/k²). As before, this sharper path is used
  only for u bounded below by 1/12 rounded down. The preceding
  cells end no higher than 1/16 plus one trillionth.

The implementation retains the original search indices. At old
even index i=2k use endpoints i and i+2 and store the same lower
bound in both cells. This accounts for the numerator 96000000
in the code. The two halves together cover the whole interval,
including any overlap from rounding at the shared knot. Skipping
a pair on the slow branch requires its upper speed to be less
than the lower height magnitude. The first included pair may
therefore be used even if its first half is impossible.
