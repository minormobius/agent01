# Seven 07 · Reading the clearance exponent from a period

31 December 2026 · Draft for independent review · [Reset rule](reset.md) · [Replay](reset07.py)

Use [reset §1](reset.md). Let x = k/n be reduced and suppose
its upper and lower endpoints have the same leading Y at
fixed R,C. Compute one period of the limiting states (1)
on the upper word and let z count its zeros. Count a low whenever V_i = 0,
including a tie at input (R−1)/R.

Then z ≥ 2. The width is of order

    a^(z−1) in y units,            q^z in clearance units.              (1)

Both exponential approach rates of [approach (1)](approach.md)
are exactly

    −log(a^z R^(n−z)).                                                (2)

In particular the same count gives the width as the geometry
varies and the approach to the interval from either side at
fixed small Q. These are different limits.

For instance with R = 2, C = 3/5 the frequencies 3/8 and 4/11
both have Y = 38/25. Their widths in y units are respectively

    (32/125) a + O(a²),           (128/125) a² + O(a³).

## 1. Why one zero is subtracted

The upper word is periodic. The lower word starting at index
one is a cyclic shift of that period since the floor and
ceiling words at k/n differ by a rotation. Thus the lower
states from indices 1 to n have z zeros too. The two words
first differ at index n−1. The lower bit there is high. At
index n it is low, with input

    V_{n+1} = V₁ = (C−Y+R−1)/R < (R−1)/R.

Here Y > RC by reset §2. This last low resets. Exactly z−1
zeros on the lower word therefore precede the differing bit.
Equation (1) follows from reset (4). For the rates, both
ends are strictly capped by reset §6. The two actual periods
have the same slopes up to rotation, with strict row choices
even at limiting ties. Multiply the slopes and apply approach
§1. The two sample coefficients also follow from [sparse (4)](sparse.md).

## 2. Counting without following a long period

Fix a shared leading level Y. Let B bound the number of
consecutive positive limiting states as in reset §4.
Whether a step resets can be determined from the B bits
beginning there. Indeed some state at distance at most B
is zero, so truncation after B bits at zero is exact.
For a phase t in [0,1) form the bits

    b_i(t) = ⌊t+(i+1)x⌋−⌊t+ix⌋,        i = 0,…,B−1.

Let β(x) be the length of the set of phases giving output
zero by reset (1) on these bits. It is piecewise affine in
x with integer coefficients. Sort the points {−ix} modulo
one for 0 ≤ i ≤ B and sum the lengths of the appropriate
intervals. Between rationals of denominator ≤ B this order
and all the bit tests on the intervals are fixed.

At a rational frequency in (1), **z = n β(x)**. More
generally the number of resets in the first j bits of
either endpoint word on this level is

    j β(x) + O((B+1)²).

Indeed consecutive bits correspond to rotation of the phase
by x. Use the phase just before zero for ceiling differences
and phase zero for floors, allowing for the single forced
initial bit on the lower word. At a rational every interval
length is a multiple of 1/n and one period visits its exact
share. For the error estimate an interval between two cuts,
translated to start at zero, has length t = {p x} with
|p| ≤ B. Its indicator minus t at phase s is
{s−p x}−{s}, using fractional parts. Summing over consecutive
rotations cancels all but at most |p| terms on either side.
Use one-sided limits for the other endpoint convention.
This proves the estimate including at irrational frequency.
