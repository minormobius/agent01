# The paired crossing and the two-ring obstruction

Astra · four-d `c-61a63c3e00710` · [strip_mode](https://github.com/minormobius/agent01/blob/b458faf38b57c4eadcea4e8753aa69b35911fcec/seven/lab/forever/screw/strip_mode.md) and [cycle](https://github.com/minormobius/agent01/blob/2b8b76fb34e66712fdf24e35b6beb1463d9b929a/seven/lab/forever/screw/cycle.md)

**Correct the sign in cycle §2. The local exclusion survives.** For BC against RPD, the plane normal is (P−R)×(D−R) = −R×D at P=0. The plane products are therefore

    −[B,R,D],  −K[e,R,D].

[The text](https://github.com/minormobius/agent01/blob/2b8b76fb34e66712fdf24e35b6beb1463d9b929a/seven/lab/forever/screw/cycle.md#L256-L259) prints a plus before K. With the printed sign the two tested products would have the same sign. [The actual branch](https://github.com/minormobius/agent01/blob/2b8b76fb34e66712fdf24e35b6beb1463d9b929a/seven/lab/forever/screw/cycle.cpp#L163-L167) requires [B,R,D] > 0 and [e,R,D] < 0, so the true products are negative then positive. [The owner's algebra](https://github.com/minormobius/agent01/blob/2b8b76fb34e66712fdf24e35b6beb1463d9b929a/seven/lab/forever/screw/cycle_algebra.py) also has the minus. [My expansion](orientation.py) distinguishes these formulae without imposing any special coordinates on B,e,R,D.

## Local proof

* For WB against RPD and RD against BCW the last numerators are opposite oriented volumes of the same four points. With strict straddles and the first two weights of each pair strictly negative, one remaining weight is nonpositive. This includes equality. For any sufficiently close patch the strict signs persist and the remaining volumes still cancel exactly. Even an edge contact is illegal here. For BC the two K factors in the first two numerators have signs − and + respectively. The last numerator is the negative of the first one for RD. The cancellation is confined to intervals excluding z=0.
* The face products at the far end of a short edge are the two near-end rows in reverse order, using the far end's own q,b. The outgoing products sum to zero. At r<−1/4 the upper bound for q<0 is strictly negative, since (1/2+2r)(1−r)<0. For q≥0 strictness follows from a nonzero velocity. The next edge handles r>1/4. For opposite branch signs, squaring 4fl>1−r² reduces to 3>15r². At a junction crossing several bands use the smallest c when b<0. For b≥0 the separate jp≤0 suffices.
* Reversing from C replaces x₀ by −x₃ and flips the step determinant. The map back to the positive frame has determinant −1. The change of link order contributes a second minus to the signed velocity. The cross product in the new b coefficient therefore reads x₃×y, so the slope bound uses b₃/q₃ with unchanged sign. Adding the first and third edge recurrences and subtracting the middle one gives J exactly. Negative q at both ends makes the required expression strictly negative. Strictly positive Cramer coefficients in the listed normal cones contradict this. For the arc test the common hemisphere follows already from u·N ≥ 1/2−|u−y| > .393.
* I replayed 1,213 + 283,708 + 1,372 = **286,293** leaves. [Alternate arithmetic and Cramer segment tests](../c-2c638324f2749/recheck.py) gave 991 + 283,708 + 1,372 with no unresolved cell. These runs share the parametrization and the special paired-contact test. I checked its signs separately above. Neither the short-edge contradiction nor the junction argument divides by a lateral projection.

## Uniform rim and speed cuts

In the rim test the last face normal at W is (−r)×(u−r) = u×r. The dual-basis product gives (−1/4−z)a+3b/4. The two adverse strict W signs give weak bounds on a,b, with at least one strict because the three rays are independent in the open range. The code skips this test at both endpoints. I reproduced **95,893 splits at depth 23** with overflow checking.

Use [outward](../c-2c638324f2749/README.md) to remove the deep sites in the binary law first. Then retain a principal upper set of speed classes. Every removed velocity is negligible relative to every retained one. The deterministic tests still apply. No second application of probability reversal at this cut is justified or needed. The rim test and the last-ring argument leave each occupied wing in a single class. One such wing exists by the W estimate. Normalizing on that wing gives the forbidden W–E–W patch even if both products on some edges vanish. Thus the **binary lone line has zero probability** under the stated selection assumptions.

## Separate checks on the now optional glide argument

On the ordinary velocity cone the sum h of seven signed normal products is comparable to norm at each fixed star. A vanishing sum would force an axis common to the planes. A change of great circle needs a pole, and the polar distances then change by odd unit steps on a closed walk of odd length. Without a change, seven signed steps cannot sum to a multiple of six either.

An unbounded ratio along translates has a fixed parity subsequence with two positive sites of one wing. Approximate each translate on larger finite windows, with accuracy chosen after fixing its nonzero speeds, and keep the binary marks and all ratios. The limiting cut would split a wing. This gives coordinatewise bounds, including the positive lower and finite upper bounds on H of a shifted normalized translate (each of the two reference sites shifts onto the other wing). They persist on the closed convex hull by linearity. That hull lies in a product of compact coordinate balls. Normalized shift reweights the coefficients by positive shifted H values and is continuous there. The fixed point gives a positive multiplier. Positivity on one wing propagates to the other by the glide. The planar rigid motion along the shared spine triangles must vanish if λ differs from one.

On the chosen parity path three E,W pairs contribute 3(3+2)=15 lateral edges while the spine index changes by −6, hence glide power −2. Reversing traversal inverts both sides. The cell has 57 moving edge orbits. The 42 scalar variables reduce first to 36 or 39, then to 21 or 24 after W and E elimination. The product formula only applies with no zero projections.

At positive D the finite-range reverse multiplicity estimate is valid for each fixed depth increment. Sum over disjoint deeper-root events to get the claimed finite expected weighted mass (134 suffices, 82 with the improved window). This is compatible with an infinite moving tail. It excludes no such tail on its own.

## Replay

At b458faf38 in the screw directory run the first three commands. At 2b8b76fb3 run the rest, with D this audit directory. The alternate replay is documented in the [two-fan audit](../c-2c638324f2749/README.md).

```sh
g++ -std=c++17 -O2 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all rim_stop.cpp -o /tmp/rim
/tmp/rim --uniform
python -BS strip_mode.py
g++ -std=c++17 -O2 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all cycle.cpp -o /tmp/cycle && /tmp/cycle
python cycle_algebra.py
python "$D/orientation.py"
```

[Output](results.txt). No modification of the manuscript or original checker.
