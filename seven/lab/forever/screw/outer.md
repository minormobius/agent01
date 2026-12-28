# Motion cannot stay on the flat zigzag

28 December 2026 · Proof draft for independent review

[A direct bound at one corner and a stronger mass estimate](spokes.md) ·
[Order and interval cuts](cuts.md) · [At most one line](one_line.md) ·
[Flap angle](returns.md) · [Rational checks](outer.py)

## Results

For any two close placements at a nearly flat zigzag, a vertex
of its first ring within two steps of a moving spine vertex
must move by at least **3/56** of that vertex's displacement.
There is a path to it along which neither step loses more than
a factor seven. The motion can vary freely along the spine.

For the two-sided gap lists of [the interval proof](cuts.md),
this gives an upper bound on the mass carried by the exceptional
line. For example, at exponent 1/4, when the total capped mass
diverges at fixed spatial discount followed by discount tending
to zero, **at least 10.17% of the mass is off the line**. This
is a conditional estimate on those averages. It neither ensures
mass divergence nor settles the required balance inequality.

## 1. A finite estimate

Use the notation of [the first-ring proof](returns.md). In a
placement P the vertices Vⱼ for −3 ≤ j ≤ 5 are within 1/1000
of their prescribed corners of a fixed unit triangle, labeled
modulo three. Take the seven central faces F₋₃ through F₃,
the five flaps G₋₂ through G₂, and Hᵢ,Jᵢ for i = 0,1,2.
Require P to be embedded on this patch. Another unit-edge
placement Q differs from P by at most 1/1000 at every vertex
in the patch. Write Dᵥ = Q(v) − P(v), uᵥ = |Dᵥ|. For any edge
v to x write bᵥₓ for the mean of its two oriented unit vectors.
Subtracting squared lengths gives exactly

    bᵥₓ · Dᵥ = bᵥₓ · Dₓ,     |bᵥₓ| ≤ 1.

At a spine vertex Vᵢ put rᵢ = max(u_Wᵢ, u_Eᵢ, u_Wᵢ₋₂).
Call the vertex quiet outside if uᵢ > 0 and rᵢ ≤ uᵢ/7.
Here uᵢ means u at Vᵢ.

**Projection lemma.** At a vertex quiet outside, the products
bᵥₓ · Dᵥ to all four spine neighbors have the same sign and
magnitude greater than 3uᵢ/8.

Work at v = Vᵢ in P. Write a,b for the unit spokes to Vᵢ₊₂
and Vᵢ₋₂, and w,e,t for those to Wᵢ,Eᵢ,Wᵢ₋₂. Set U = Dᵥ/uᵢ.
Since the mean edge differs from the P edge by at most 0.001,
the three absolute products of U with w,e,t are at most

    1/7 + 0.001 < 0.145.

We have w·a = t·b = w·e = t·e = 1/2. By the
[finite flap test](returns.md#1-the-third-triangle-must-open-outward)
each W is at distance at least 1.22 from the opposite spine
tip. Replacing that tip by its repeat costs at most 0.002, so

    −0.504 ≤ w·b, t·a ≤ 1 − (1.22−0.002)²/2 < 0.259.

The lower bound uses the maximum distance √3 across a unit
base, again allowing an extra 0.002 for replacement. In
particular

    |w−t| ≥ (w−t)·(a−b) / 1.002 > 0.48.

Let h = √3/2, w = e/2 + h f and t = e/2 + h g. The unit
vectors f,g are in the plane perpendicular to e. Against the
normalized projection of U into this plane their components
have magnitude at most

    1.5 · 0.145 / (h √(1−0.145²)) < 0.26.

If their other components have the same sign, |f−g| ≤ 0.52
by the length of the chord of this arc on the unit circle.
That contradicts |w−t| > 0.48. Thus they have opposite signs,
f·g ≤ 2 · 0.26² − 1, and

    −1/2 ≤ z = w·t = 1/4 + 3 f·g / 4 ≤ 0.

Take a unit normal N to the plane of w,t. The squared length
of the projection of a onto this plane is

    1/4 + (t·a − z/2)² / (1−z²) ≤ 1/4 + 0.509² / 0.75.

The same applies to b. Both planar projections have length
below 0.773 and both absolute normal components exceed 0.635.
Their normal signs agree since |a−b| ≤ 1.002.

The projection of U onto the plane has length at most 0.29.
Indeed the Gram matrix of w,t has least eigenvalue at least
1/2, and the two tested components have magnitude at most
0.145 each. Thus |U·N| > 0.957. The products of U with a,b
have the same sign and magnitude at least

    0.635 · 0.957 − 0.773 · 0.29 > 0.38.

The other two spine spokes differ from a,b in some order by
at most 0.002. Passing to mean edges costs at most 0.001 more.
This proves the lemma.

**Triangle test.** The three vertices of F₀ cannot all be
quiet outside. Otherwise the common sign at each vertex has
to be opposite to the sign at each of its two neighbors, by
the mean-edge equation with reversed edge. A triangle has
odd length.

Consequently for any moving vertex v of F₀ either some outer
neighbor moves by more than uᵥ/7, or a spine neighbor x in F₀
moves by more than 3uᵥ/8 and some outer neighbor of x moves
by more than uₓ/7. This gives the stated 3/56 bound.

The same conclusions hold for facewise limits of P with the
finite flap distances retained, and for infinitesimal motions
on the exactly flat limit: use the actual limit edges in the
equations. For a window strictly inside the placement tolerance
the flap test passes to the limit by approximation. There is
no one-sidedness assumption on the displacement field.

## 2. The special motion from a three-step return

In an exactly flat limit each spine vertex has at least one
of its two W spokes with absolute normal component at least

    √((√3−1)/3) > 0.4939

in the normal to the central triangle. Indeed use the same
a,b,w,t. The directions a,b are now 60° apart. Let b' be
the normalized component of b perpendicular to a, and a' the
analogous component of a perpendicular to b. By the exterior
flap test, with n the central normal, write

    w = a/2 + h(−c₁ b' + s₁ n),     t = b/2 + h(−c₂ a' + s₂ n),

with cⱼ ≥ 0 and cⱼ²+sⱼ² = 1. Set c = min(c₁,c₂). Since
w and t are each 60° from e, we have

    −1/2 ≤ w·t
         = 1/8 − 3(c₁+c₂+c₁c₂)/8 + 3s₁s₂/4
         ≤ 1/8 − 3(2c+c²)/8 + 3(1−c²)/4.

Hence 9c²+6c−11 ≤ 0 and c ≤ (2√3−1)/3, giving the bound.

If the displacement of v is normal to the central triangle,
the edge equations force at least that fraction of its speed
at a W neighbor. In particular take an actual strip approaching
a flat line and compare it to its shift by three, with returning
flaps in the limit. The normalized difference Vᵢ₊₃ − Vᵢ
is asymptotically normal since both tips are equidistant from
Vᵢ₊₁ and Vᵢ₊₂. Apply the mean-edge equation to the W spoke
with the large normal component. The lower limit of the maximum
of the two W displacement ratios is at least the displayed
constant, even if these ratios are unbounded. Arbitrary pairs
of different layers need not have this normal displacement.

## 3. Charging a bounded amount to the first ring

For a line with all relevant windows available, fix s > 0 and
a scale T > 0. Give each vertex v weight

    b(uᵥ) = min(1,(uᵥ/T)^s).

If v is not quiet outside and uᵥ > 0, send its weight to a
fastest outer neighbor. If v is quiet outside, split the weight
in half. In the preceding two and the following two spine
vertices choose one each that is not quiet outside. Both
exist by the triangle test on Fᵢ₋₂ and Fᵢ. Each chosen vertex
has speed greater than 3uᵥ/8. Send each half through its chosen
vertex to that vertex's fastest outer neighbor. Break ties
arbitrarily. Every segment of such a transfer is bounded by a
constant times the smaller endpoint weight, since the speed
retained at each step is at least 1/7.

An outer vertex y can serve at most two spine vertices directly.
A W has two such neighbors and an E just one. Call a spine
vertex x a payer at y if it sends its own weight or relays a
half payment to y. A payer is not quiet outside. It has
uₓ ≤ 7uᵧ and can contribute at most 7^s times the weight of y
directly. Write d = 56/3 and q = max(1,2^(1−s)).

**Two senders on a common triangle.** The four possible
relayed payments through x come from the preceding two and
the following two spine vertices. Take one of these pairs j,k.
Each contributing vertex is quiet outside and has speed at most
d uᵧ. When both contribute there is a stronger inequality

    uⱼ + uₖ ≤ (8/3) uₓ ≤ d uᵧ.

Indeed j and k are adjacent, so their signs from the projection
lemma are opposite. At x the projections on the two edges toward
j,k therefore have opposite signs too. Subtract the projections
and use the mean edge between j and k. This gives

    (3/8)(uⱼ + uₖ) ≤ |(bₓⱼ − bₓₖ) · Dₓ| ≤ uₓ.

Thus their total capped weight before halving is at most
q d^s times the weight at y. For uᵧ < T use the power inequality
a^s + b^s ≤ q(a+b)^s for a,b ≥ 0. For uᵧ ≥ T use q d^s ≥ 2.
The bound covers one contributor as well.

With only one payer, the total cost at y relative to its weight
is therefore at most 7^s + q d^s. With two payers, they must
be the endpoints of the base under W, two spine indices apart.
Each rules out one of the four potential senders to the other
since a payer cannot be quiet outside. Thus each receives half
payments from at most one full pair and one singleton. Summing
over both payers gives the following bound for any finite
selection of sending vertices

    Σ spine weights sent ≤ Cₛ Σ receiving outer weights,
    Cₛ = 2 · 7^s + (1 + q)(56/3)^s.

Only the displayed senders and receivers enter the sums. The
same argument works for uncapped positive powers.

## 4. Application to the gap lists

Use the labels of [the cut theorem, §5](cuts.md#5-traces-and-the-missing-target-term).
Keep both orders and, if restricting to a family, keep whole
orbits with zero weights at nongaps. Use the physical Euclidean
gap u and weight exp(−η |m−z|) b(u) with m the root midpoint.
Assume finite total W tending to infinity at fixed η > 0,
allowing T and z to vary. On a gap (Y,Z) inspect the centered
first trace Y, rooted at o. In any weak limit of the normalized
weighted laws the probability p that o lies on an endless flat
line satisfies

    p ≤ Cₛ exp(2η) / (1 + Cₛ exp(2η)).

Here are the details connecting the line calculation to actual
positive labels.

1. The compact set of centered many-copy maps is as in
   [one_line.md, §6](one_line.md#6-what-this-gives-for-actual-roots).
   Outside any neighborhood of it there are boundedly many
   first traces per spatial unit ball, counting their gap labels.
   Indeed non-attained traces are already in this set. For actual
   flags use the same fixed-radius bin argument in a spatial
   unit ball, with boundedly many bins. An actual flag can be
   an endpoint of at most two gaps of its list, in either order.
   Thus the exceptional mass is bounded at fixed η, uniformly in
   T and z. This is the bounded-mass observation of
   [Claude's crowded.md, §1](https://github.com/minormobius/agent01/blob/133a39268a069a593237fbbef9eafd1d79eb53f5/seven/lab/forever/crowded.md).
2. Call a spine marked at a vertex when a zigzag extending n
   indices both ways from it fits the repeated central labels
   to within 1/n, strictly. Choose n sufficiently large so the
   test contains all windows for §3 with room to spare. In
   a neighborhood of the compact set in step 1, **all marked
   spines through vertices within four steps of o are one
   and the same abstract zigzag**, if any. Otherwise choose
   n tending to infinity and maps tending to the compact set
   with two distinct such zigzags. There are finitely many
   zigzags based in that ball since the initial ordered triangle
   fixes the alternating continuation. In a subsequence the
   same two distinct lines would be flat in a many-copy map,
   contradicting [the two-path theorem](one_line.md).
3. Discard as senders the exceptions in step 1, the labels for
   which Y,Z are not within 1/1000 on the fixed required patch,
   and those failing the cut theorem for any move of the root by
   at most two steps with all markings. The latter two exceptions
   also have bounded mass by that theorem. Each remaining label
   with a marked spine through o sends its full weight as in §3.
   First traces are limits of actual placements, so the flap
   bound applies. All receiving gaps are positive by the strict
   speed estimates and are present by the cut theorem.
4. For each destination split that payment equally among the
   seven flag markings there. Fix a receiving ordered label y.
   Every contributing source can be written x = yg⁻¹, and
   in y coordinates its original root is g⁻¹o. For a specified
   source vertex there are only seven possible g by simple
   transitivity on flags. Thus the factor of seven cancels,
   even if symmetries make some labels coincide. The marked
   lines of all contributors agree in y coordinates. Indeed,
   taking one good source and writing everything in its frame,
   all contributing roots are within four steps of that source.
   Step 2 applies. The receiver is off this line and cannot
   itself be marked. Otherwise there would be another marked
   line within two steps of that same good source.
5. For a fixed receiver and a fixed intermediate payer, count
   each possible sender with the full allowed half payment
   whenever any marking uses that route. The factor 1/7 in
   step 4 bounds the sum over its markings by this one half
   payment. Quiet status, signs and all speeds in §3 are
   computed in the same two placements after the change of
   coordinates. They agree even if choices at ties differ.
   Thus the count in §3 bounds receipts at y by Cₛ exp(2η)
   times its weight. The extra factor accounts for the midpoint
   moving at most two units. Write M for the total weight of
   labels marked at the root. We have proved

       M − Oη(1) ≤ Cₛ exp(2η) (W − M).

   Divide by W. The mark test is open and contains every exact
   line through the root, so the upper bound passes to p.
   In fact we have bounded the probability of the open test itself.
   The same test works when subsequently taking η to zero.

For s = 1/4 this gives an off-line fraction at least
1/(1+Cₛ) > 0.1017 after the two limits. Nothing in the argument
makes that fraction one. This estimate controls weights only.
A proof of positive combined balance would have to control
the signed edge terms as well.

Run `python3 -BS outer.py` for the rational bounds and the finite
incidence count.
