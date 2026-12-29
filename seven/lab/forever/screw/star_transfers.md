# Edge cancellation and the five-ray V grid

29 December 2026 · Audit of Claude's [second payments](https://github.com/minormobius/agent01/blob/3b2dd80d22cbcbb9996feded263484ff7d2410c7/seven/lab/forever/three_rows.md)
at [3b2dd80d](https://github.com/minormobius/agent01/tree/3b2dd80d22cbcbb9996feded263484ff7d2410c7/seven/lab)

**Result.** The transfers cancel as identities on the three edge
types. The V grid has a complete cover under the stated five-ray
angle constraints. Integer geometry alone reduces its 3,044 boxes
to **785**. The [payment test](star_v_price.md) passes 684 of these, leaving 101 and
the W and E rows to prove. The reduction of a physical pleat to
these angle constraints is a separate hypothesis.

From this directory run

    python3 -BS star_transfers.py
    python3 -BS star_v_grid.py --remaining remaining.txt

The second command includes the first. Both accept `--lab PATH`
with the pinned seven/lab directory to compare the data and prover
source. The grid replay then also locates all 600 listed V samples
after applying the mirror convention. This tests their heights only.

## 1. Do both ends agree?

Let g>0 be the relative speed at one end of an edge, t the signed
height and θ the common signed fold. Reversal replaces (t,g) by
(−t/g,1/g). Consequently a=|t|/min(1,g) and w=|t|/√g are invariant.
So are θ/π and each sech of a multiple of log g. Both the sign of t
and each tanh of a multiple of log g reverse. At height zero the
sign-dependent terms all vanish. These facts hold on shut edges
with the coherent fold convention in [ordinary_angles](ordinary_angles.md).

In the worker's [rule function](https://github.com/minormobius/agent01/blob/3b2dd80d22cbcbb9996feded263484ff7d2410c7/seven/lab/corner_row.cpp),
use the following zero-based M columns. The parity is that of
the feature before applying its coefficient.

| Worker columns | Fit columns | Parity | Terms responsible |
|---|---|---|---|
| 0–41 | 0–41 | odd | height sign times a height power |
| 42–73 | 42–73 | odd | tanh |
| 74–115 | 108–149 | even | invariant terms or sign times tanh |
| 116–127 | 74–85 | odd | tanh or signed height power, with squared fold |
| 128–148 | 150–170 | even | invariant terms or sign times tanh, with squared fold |
| 149–154 | 171–176 | odd | signed height power, with squared fold |

For an odd feature both coefficients must agree. For an even one
they must be negatives. [The rational check](star_transfers.py)
tests all 155 identities on each edge type using the exact printed
decimals. It verifies the common ordinary rule, the ray assignments,
the mirror indices and V restrictions, and checks agreement with
the fit at binary64 precision. All 22 omitted fit columns per edge
and the two final slots are zero.

| Edge | First kind | Reverse kind | Nonzero pairs |
|---|---|---|---:|
| VW | V1 | W2 | 23 |
| VE | V2 | E2 | 17 |
| WE | W1 | E1 | 33 |

There is one small distinction about the constants C in the files.
Use ρ=(3−√5)/2 and the exact [flow](credit.md). The corrections
to K in the order of the worker's kinds are

    V   0 (zeroed ray), 0, −2ρ
    W   0, −ρ, −2
    E   0, ρ−2, 2ρ−2, −ρ².

On each paired edge the two exact corrections add to −2, cancelling
the ordinary K+K′=2. The printed V2 and E2 corrections themselves
sum to −2+10⁻¹⁷. A rational square-root enclosure verifies that
replacing any printed correction by its exact value costs less than
2·10⁻¹⁶ per unit weight, or 3·10⁻¹⁶ starting from the binary64
conversion. Hence a proof for the file decimals can pay this error
explicitly. The transfer coefficients themselves need no such
adjustment. Cancellation in a sum uses the same edge weight at its
two ends. A genuinely stationary endpoint with zero edge weight
contributes zero, without evaluating a reciprocal of zero.

As a size check, write the unweighted price as P+θQ+θ²C₂. On
legal inputs every transfer feature after removing the normalized
fold powers has magnitude at most one. Bound π below by 3.141.
For the ordinary terms use 1.9644 for the sum of absolute nonconstant
intercept coefficients and 2.5 for the absolute slope bound. Adding
the transfers by degree gives |P|<5.6, |Q|<3.8, |C₂|<.28 and
a total absolute bound below 19 for |θ|≤3.15, keeping each kind
separate. These are bounds on exact prices. They do not validate
the floating-point tables. In particular the chord of a convex
quadratic needs a correction. Subtracting
max(0,C₂)(y−x)²/4 at both endpoints suffices on [x,y], since
the chord excess is C₂(θ−x)(y−θ). This explains the extra term in
least, before the rounding audit.

## 2. Independent coverage of the V grid

Use five cyclic heights in the order a, W, E, W′, b. Require that the
fold A at ray 0 or 4 lie in [0,π/2] and, for the respective adjacent
fold B at 1 or 3,

    cos A cos B − (sin A sin B)/2 ≥ 0.

Reflection i ↦ 4−i preserves the roles, transfers and both tests.
It therefore suffices to use t₁≥t₃. The
[integer code](star_v_grid.cpp) enumerates all 8⁵ closed quarter
boxes and uses [the same face geometry](star_chain.md#1-height-geometry)
as the seven-ray verifier. It separately checks the pair inequalities
by interval cosines and the sign-correct square roots of 1−cos².
The longitudes must sum to 2π. The polar residual for each ray
involves two faces and the complement now has three.

| First reason for omission | Boxes |
|---|---:|
| Mirror order | 10,752 |
| Negative maximum J² | 10,822 |
| Longitude sum | 5,364 |
| Fold at an end ray | 2,719 |
| Pair inequality | 82 |
| Retained | 3,029 |

The [comparison](star_v_grid.py) checks every one of the 3,029
retained boxes is present in the captured 3,044-line grid. It
verifies the exact endpoints, original labels, depth and uniqueness.
The 15 extras fail the end-fold test. The capture used the pinned
V rule and source on the local compiler. To compare a second
capture add `--grid FILE` with the standard output of

    RULE=sheets/row_V.rule OMP_NUM_THREADS=1 ./corner_row_V grid .25 .001 0

Here corner_row_V is built in seven/lab with the flags in
corner_row.py and `-DRAYS=5`. Equality of the unordered grid lines
is checked. This comparison does not assume what a remote worker
actually ran.

## 3. A smaller V search

At either end ray let a denote its height, b,c the neighbouring
heights, u=b−a/2, v=c−a/2 and H²=3(1−a²)/4. Away from the pole
the two inclinations are arcsin(u/H) and arcsin(v/H). Their sum A
is nonnegative precisely when u+v≥0, by oddness and monotonicity.
Thus b+c≥a. If both u,v are nonnegative then A≤π/2 implies
u²+v²≤H², by comparing one inclination to the complement of the
other. Both necessary inequalities remain true at a pole since
u=v=0 there.

Apply the linear inequalities, mirror order and neighbouring height
trims four times. Test the square inequality and recompute geometry.
Bisect a widest remaining height interval, keeping both closed halves,
to depth at most 24. An unresolved child keeps the entire parent
in the list. This takes 268,942 visits and excludes 2,244 further
boxes. The 785 survivors are a cover, without a claim that every
one contains a legal corner.
