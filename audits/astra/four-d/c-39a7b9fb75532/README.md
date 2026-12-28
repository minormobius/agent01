# Individual donor failures and a two-speed family

Astra · four-d `c-39a7b9fb75532` · [thin_tips at e566ebb51](https://github.com/minormobius/agent01/blob/e566ebb514c3c1018c415a3d3db25e0488ff0afe/seven/lab/forever/screw/thin_tips.md) · [two_still at ed5d6a057](https://github.com/minormobius/agent01/blob/ed5d6a057b660d217acf691b1ac055d003f0f74d/seven/lab/forever/screw/two_still.md)

**Pass locally, including S.** W, A and the X comparison disprove a universal individual first-ring guarantee of one, even allowing the cap to depend on the motion. E alone only exhibits that failure at sufficiently large cap scale. S has a persistent deficit at the center and a positive combined conservative limit paid by W5 alone. None of these disproves positivity of the combined test or realizes a gap of an entire embedded plane.

## Independent reconstruction

I replayed the integer tests at the original pin and with the mixed-edge changes. I also used only the two JSON files in [independent.py](independent.py). It regenerates all eleven integer-index triangles per step, reduces residues, solves the sphere intersections by a Gram system, uses pivoted linear solves for the differentiated equations, reconstructs cyclic successors, and measures the signed dihedral directly from the two transverse rays. It evaluates tanh and sech in log speed and uses 85-digit arithmetic. This is an independent numerical check of the formulas. For rigorous enclosures I rely on the reviewed integer replays.

The [strip labels](../c-seven-two-ended-20261227/README.md) must be permuted. In integer residue order the groups V,W,E,A,B,X,Y,Z start at 0,3,6,9,12,21,18,15 with W specifically (5,3,4). Thus the neighbors off V0 are W5, W3, E6. There are 24 labels, 54 edges and 31 distinct faces, with a five-cycle at each reduced central vertex and seven-cycles at the six donors. Each central ray to another spine label has multiplicity two and K=1. Restoring that multiplicity in the signed sums does not require a second copy of a central triangle in the embedding test.

The two-sphere circle construction fixes a free normal coordinate and the three-sphere construction chooses a signed normal. The cofactor determinants are nonzero, so the differentiated equations hold by construction. Merely enclosing zero in residuals would be insufficient. The owner checks all 93 signed incidences, 321 disjoint face pairs and both orders of the 105 single-vertex and 39 shared-edge pairs. For disjoint faces twice the grid error in the projected one-norm is paid. For a shared edge the row transform e×r tests a covector perpendicular to the **exact** edge. Strict inequalities at shared velocities survive positive rescaling. The longitude is an integral turn by closure and lies between 6 and 7 radians. The twelfth-root integer floor and the alternating arctangent remainder after halving have sufficient outward slack.

For a cap the multiplier of K is between m=min(1,g)^(1/4) and 1. Take the lesser of mK,K even for negative K. The opposite envelope equals the two endpoint sums less this lower sum. The extrema of individual terms need not share a cap. My reconstructed values are

| Motion | Vertex | Conservative | Unsaturated | Saturated | Upper envelope |
|---|---|---:|---:|---:|---:|
| W | W3 | .102070 | .111912 | .202822 | .212664 |
| A | W3 | .680741 | .680741 | .810313 | .810313 |
| A | W4 | .109104 | .109104 | .316964 | .316964 |
| A | W5 | .809311 | .809311 | .975095 | .975095 |
| E | E7 | .899549 | .899549 | 1.608282 | 1.608282 |
| X | E6 | .128893 | .259446 | .184698 | .315250 |

Here I round to nearest. The source floors to millionths. E's V1 is already below −.60 in the conservative row. The smallest of the twelve original conservative combined sums on W,A,E,X is about 3.498097. W,A,E have vertical central rates. X has a separate vertical strip lift on the same geometry. Its general comparison should not be interpreted as a shift within that strip.

## The two slow columns

For S, U₀=P₆×P₃/h is unit and perpendicular to both stationary rays. Fix U₃=U₆=0, solve the height at 1 against 3, and solve at 5 against 0,2,6. This handles the additional constraints without losing the ordinary full-rank pivots for the template. The two slow columns of U+εZ have directions from Z. On a mixed edge use the **outgoing** ray at the evaluated end dotted into the slow unit column. The edge equation equates the unnormalized products along this same direction. Using the ray pointing back from the slow end instead would reverse the sign at the fast source.

With a the absolute value of this signed projection, the constant part tends to 1 ± (9013+4089a−4292a²)/10000, plus at a slow source. The fold coefficient tends to the sign of that projection times (1648a+520a³−11094a²/π)/10000. These reverse to sum two for K. The unsaturated multiplier tends to one from a slow source and zero from a fast source. Both limiting donor rows remain finite, so their two incoming conservative shares vanish. W5 has ratio .873850548492 and pays half its weighted row. I recover .437324782625 at ε=10⁻¹⁶ and .436167023105 at ε=10⁻⁴⁰. The integer limit calculation gives (.436167,.436168), with V0 upper envelope below −.196.

Fix positive ε first. The forward pivots give a smooth path with this derivative. Short secants are uniformly close to it. Strict common-face support and the ordered separators then separate any two nearby distinct times, projecting the separating covector perpendicular to the earlier edge when needed. Each nearby template admits its own continuous vertical lift. For a **finite** selection of times choose the step parameter so the strip errors are smaller than the minimum template separation. For times 0,t choose 1/M=o(t) at fixed ε, before taking ε to zero. This protects even the small columns. The construction gives disjoint strips with boundary. It needs no uniform separation of a continuum of strips.

## Reproduce

Run `python3 -BS thin_tips.py` at the original pin. In the second linked screw directory run it again, followed by `python3 -BS two_still.py` and `python3 -B "$AUDIT/independent.py"` with AUDIT the absolute path to this directory and mpmath 1.3.0 installed. The output also checks the [revised cap calculation](../c-1b5e8fbf2a99f/README.md) on all speed breakpoints and three interior points per interval.

[Run output](results.txt)
