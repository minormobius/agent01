# Seven 07 · Two edges suffice for the remaining 334 case

30 December 2026 · Strengthening of [motion §§4–5](motion.md#4-the-334-case-on-one-trace)

**Claim.** Outside the earlier marks and their one-step neighborhood,
334 is impossible even on one trace. This replaces the count in
motion §5. Its two-edge argument uses neither the order charts for
families nor closure of the triangle in a moving copy.

There is also a finite version for **both 244 and 334**. Fix the
lifted stars described below. For every positive clearance from
shut hinges, sufficiently accurate approximate returns exclude
two disjoint embedded copies close to each other. No extension
of these copies to larger disks is needed.

## 1. Compare along a path

Use the notation and comparison rules of [motion.md](motion.md).
Follow the circuit once on the covering surface, writing A,B,C,A′
for the four centers and including all their incident faces.
Require the prescribed positions on the rim and its two sides to
match their triangle labels in the limit. In particular A′ has
the same limiting marked star as A. The two positions in an
approximating patch may differ.

We can obtain the equations of rule 2 on the **lifted path B,C,A′**
from a single trace. Indeed take two disjoint approximants
to the same trace. Pass to a subsequence with coherent positive
order on these stars, swapping copies if needed. This is possible
by the [local transverse arc argument](../../triples.md#1-three-local-facts)
since no spoke hinge is shut. Normalize displacements by the maximum
of the norms at the three centers B,C,A′. The corner estimates
and differences of squared lengths, exactly as in motion §1, give

    max(|v_B|, |v_C|, |v_A′|) = 1,
    (v_B−v_C)·(B−C) = (v_A′−v_C)·(A−C) = 0.

Each vector belongs to the weak cone of its center. A in the last
dot product is the limiting position of A′. No equation is imposed
on the missing edge between B and A′. In particular **no equality
between displacements at A and A′ was used**.

## 2. The open range

Use [motion §4](motion.md#4-the-334-case-on-one-trace), which
uses only individual edges and stars. Recall its conclusions

    0 < t ≤ √2,    s = 2/t ≥ √2,    u,v < 0,    uv = 2.

Here t is the front parameter on AB, s on AC and BC, with u,v the
back parameters on CA,CB. Write r_ij for the product of a direction
at i with the spoke toward j.

Suppose s > √2. By (3) of motion.md the product toward C is strictly
negative at both B and A′ for every nonzero weak direction there.
The two path equations force v_C to be nonzero, since otherwise
both neighbors vanish. They also force r_CB and r_CA to be
nonnegative at v_C. But at C the back three-sector fan has negative
parameter when read in front order. Apply (4) with the negated
velocity to account for this reversal. It gives r_CB+r_CA < 0,
a contradiction.

## 3. The boundary s = t = √2

Now every product at A or B along either rim spoke is nonpositive
by (3). The one-edge rule on AB requires a nonzero weak direction
with product zero toward the other end at one or both endpoints.
Call this endpoint A, interchanging names and reversing conventions
as in motion §4 if necessary. This edge test is independent of
the choice of lift used next.

For an edge e write Y_e for the in-plane component perpendicular
to e toward the opposite rim vertex, at whichever endpoint is
being tested. Let z be the vertical component toward k. Write
K(w) = (1−w²)/(2w), the cotangent used in motion §4. For a front
tip at parameter s and a back tip at parameter w < 0 the two
inequalities give **two upper bounds**

    Y_e ≤ K(s) z,    Y_e ≤ K(w) z.

Indeed C(s) z − S(s) Y_e ≥ 0 and C(w) z − S(w) Y_e ≤ 0, with
S(s) > 0 and S(w) < 0. At s = √2 we have

    C(s) = −1/3,    S(s) = 2√2/3,    K(s) = −1/(2√2).

**At A.** Use the nonzero weak direction with r_AB = 0. In the
front fan starting at AB, (3) forces g₂ = g₃ = 0 and z < 0.
In particular the front comparison at AC is equality, so

    K(s) z = Y_AC ≤ K(u) z.

Thus K(u) ≤ −1/(2√2). Since K decreases on the negative half-line,

    −1/√2 ≤ u < 0,    v = 2/u ≤ −2√2,    K(v) ≥ 7/(4√2).

**At B.** Every nonzero weak direction has r_BC < 0. If it were
zero, (3) applied to the front fan starting at BC would give
g₂ = g₃ = 0 and g₁ = −z > 0. The front comparison at BC now gives

    Y_BC = (1+C(s)) z / S(s) = z/√2.

This violates Y_BC ≤ K(v) z since z < 0 and K(v) > 1/√2.

**At C.** Every nonzero weak direction has r_CB < 0 as well. Indeed

    h r_CB = Y_CA + Y_CB/2.

For z ≥ 0 the two front upper bounds give the assertion, since
at z = 0 equality requires both components to vanish. For z < 0
use the front bound at CA and the back bound at CB to obtain

    h r_CB ≤ (−1/(2√2) + 7/(8√2)) z = 3z/(8√2) < 0.

The two strict signs contradict the one-edge rule on BC. This
settles the boundary even for unbounded ratios of displacements.

## 4. A finite exclusion for approximate returns

Fix either pattern. On the four lifted stars above, mark the
correspondences obtained by reading the stars of the same rim
triangle. Include the two copies of the A star, and both sides
of each edge, identifying the corresponding tips by position.
For example each sector across AB as seen from A′ has the same
three labels as the corresponding one seen from B. Require only
the incidences used in the indicated 244 or 334 pattern. No
identification is made in the domain.

Fix ρ > 0. There exists ε > 0 such that the following conditions
cannot all hold for two disjoint embedded copies P,Q with unit faces.

* At each of the four centers in P the two opposite tips across
  each incident edge are at distance at least ρ from each other.
* In P any occurrences of the same prescribed label are within ε.
* At every marked vertex, including all incident spokes' endpoints,
  the positions in P and Q are within ε of each other.

Otherwise let ε tend to zero. Translate the first center to zero,
fix the finite incidence pattern on a subsequence, and take a
common limit by compactness. It has all required equalities
and open spoke hinges. Its spherical links are limits of simple
links. The transverse arc test gives coherent order on the tested
stars after passage to a subsequence. Each one-edge or two-edge
comparison can now be taken directly on this sequence. For 244
apply [motion §3](motion.md#3-the-244-case-fails-at-the-edge-opposite-the-two).
For 334 apply motion §4 and §§1–3 here. Both give contradictions.

In particular a trace supplied by disjoint approximants cannot
have either pattern without a shut hinge on the tested stars.
No uniform ε as ρ goes to zero has been shown. For **exact**
returns in the common stabilizer quotient every nonfacial triangle
is now within one step of the old marks of [short_returns §3](short_returns.md#3-triangle-turns).
One can therefore use those marks directly, enlarging the buffer
by one, without counting any additional families of traces.

## 5. A power law and a count in the actual sheet

There are a rational c > 0 and an integer N ≥ 1 for which one can
take ε = c ρᴺ simultaneously for 0 < ρ ≤ 1. The constants here are
effective in principle. No numerical exponent is claimed.

Indeed the existence of the two copies in §4 is a semialgebraic
condition on ρ and ε by real quantifier elimination. Use squared
distances for every constraint and barycentric coordinates to test
intersection. For embeddedness within one copy require that equal
images of points on any two closed faces have equal coefficients
on all domain vertices, padding by zeros. For the two copies
forbid any such coincidence of images. There are only finitely
many marked incidence patterns.

For completeness, consider the finite list of nonzero polynomials
in the resulting Boolean combination of sign conditions. Factor
out each lowest power of ε. For all sufficiently small positive ρ
the remaining constant coefficient in ε is bounded away from zero
in absolute value by a positive constant times ρᴺ, taking N at
least the largest order of vanishing at zero among these nonzero
coefficient polynomials. All higher terms together are bounded
in absolute value by a constant times ε for ρ,ε ≤ 1. Thus for
each such ρ all signs stay fixed on 0 < ε ≤ c ρᴺ with small
enough c. By §4 the existence condition is false throughout.
On the remaining interval of ρ up to one use §4 at its lower
endpoint and monotonicity, decreasing c if necessary. Rational
choices can also be found by enumeration and quantifier elimination.

**Packing consequence.** In any one actual embedded sheet count
flags rooted in a spatial unit ball whose indicated path has the
clearance and label agreement required of P at ε = c ρᴺ. There
are at most O(ρ^(−60N)) such flags, uniformly in the ball. Indeed
there are at most 8+3·4 = 20 vertices on these four stars, since
successive stars share both endpoints of their edge and both tips
across it. All positions lie within distance five of the ball
center. Use boxes of diameter at most ε per vertex in the 60
real coordinates,
separately for each marking. Two flags in one box with intrinsically
disjoint patches would give the forbidden P,Q. Thus all flags in
that box meet the first patch in the domain, putting their roots
within eight intrinsic steps of its root. Bounded degree and the
finite number of markings finish the count. This bounds actual
approximate returns under the specified clearance, without an
assumption that these flags survive as positive gap labels.

The algebra replay is `python3 -BS searches/07/motion.py` from
`seven/lab/forever/screw`. The proof also needs the local comparisons,
the spherical winding argument for 244, and the signs in motion §4.
The next quantitative question is whether a small explicit N works.
