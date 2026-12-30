# Four paths between folded strips

30 December 2026 · Proof draft for audit · [Disk calculation](fcc_order.md) · [Project synthesis](synthesis.md)

**Claim.** A particular way to fold the whole {3,7} plane onto a triangle surface with two marked triangles cannot be a facewise limit of embedded exact unit disks. One approximating disk at a time suffices. The key hypothesis is that a path leaving either collapsed strip can be lifted again from every third face, using the same open continuations. Below are precise conditions and a finite version.

[Thread 04](https://github.com/minormobius/agent01/blob/ae47d2e4cea11450304204c7d1c6e351a9b82463/seven/lab/forever/screw/searches/04/stack/accordion/README.md) gives a repeating example of such a folded map. [Astra](https://github.com/minormobius/agent01/blob/761b632271424c1c9a5c4837ef2cceb1abfc3254/audits/astra/four-d/c-1dd61f71b4a29/README.md) showed why two isolated folds may nest. We keep nesting and use a longer comparison from [Returns §3](../../returns.md#3-two-chains-move-in-blocks-of-three). The idea of using the opposite sides of a strip is from [One line §§2–5](../../one_line.md). That theorem starts with arbitrarily many disjoint approximants and derives a quotient, even allowing ordinary shut edges. Here the quotient rules are **assumptions**. We only compare faces along actual open paths. No conclusion about unrestricted tight strips follows.

## 1. Model

Use the regular {3,7} triangulation S of the plane. A fixed template is given by a facewise simplicial map from S onto a connected surface K of unit triangles, followed by a fixed facewise isometry into three-space. The spatial map need not be injective. Use the following rules.

* K has at least two distinct marked faces. Their preimages are made entirely of doubly infinite strips of consecutive triangles
  Fᵢ = Vᵢ Vᵢ₊₁ Vᵢ₊₂. Each strip goes to one marked face with its three corner labels repeated in order. Its spine through the Vᵢ is a proper simple line. The strips have disjoint vertex sets. No unmarked face of K has a strip over it.
* In a strip the two edges to the preceding and following faces turn back onto the marked triangle. The exit Vᵢ Vᵢ₊₂ leads to the prescribed other face of K across that edge. Every edge at an unmarked face continues across the corresponding edge of K. All such continuations are open, meaning the two opposite tips in space are distinct. It suffices that this hold along the path used below and at the exits. We use an ordinary simplicial surface K, so endpoint and edge labels are unambiguous.
* An approximant embeds a growing disk in S, is affine with exact unit edges, and converges on each fixed finite subset to the template in one coordinate system. There is no assumption of periodicity of the approximants, comparable gaps or a differentiable motion.

Here is the obstruction. Pick a shortest dual path between two different marked faces. Write A and B for the two ends in K. Its internal faces are unmarked. The path lifts from every exit over the specified first edge at A, and reversibly from every matching exit at B. At the far end it must arrive at the specified exit, since it entered from a different face. This is the only path in K we need.

## 2. Two comparisons

**Open continuation.** For two lifts of this path compare the heights at each face's template centroid using a unit normal to that face. Use compatible orientations along the path, extending a choice at the first face. All comparisons are strict for sufficiently good approximants. Distinct lifts stay distinct because lifting backwards is unique.

The order is preserved across each step. [Hinges §5](../../hinges.md#the-bands-carry-order) proves this with opposite-tip distance above 3/4 and errors at most 1/1000. For arbitrary fixed distance d > 0 the proof works by continuity. Project along the normalized sum of the two compatible normals. The dot product with each is d/√3. The two template triangles project to a convex rhombus with diagonals 1 and d. For sufficiently small errors the two actual quadrilaterals are still convex graphs covering the segment between projected template centroids in their interiors. They cannot meet there, since that would require a common face or a common internal edge. A common internal edge identifies the two incident faces. At each end rotate the viewing direction back to the face normal. Throughout the compact arc the template centroid projects strictly inside, uniformly, so neither actual interior is lost and the signs cannot switch. Only finitely many such comparisons are used.

**Two strips over one mark.** Use the same normal on all their central faces. A strip is strictly monotone in height at the template centroid on every fixed finite interval for good enough approximants, by the [three-face crossing test](../../paths.md#three-consecutive-faces). Match two strips P and Q so their corner labels agree, reversing the indices of Q if needed. This can place any two exits over the same edge at index zero. In detail, the middle corner of each face is the one opposite its exit. Reversal interchanges the other two corners.

On any six aligned positions, comparisons Pᵢ versus Qⱼ with |i−j| ≤ 2 have one common sign. Here and below a comparison means physical order in one approximating disk. Indeed the [exterior test](../../returns.md#1-the-third-triangle-must-open-outward) makes the exits of internal faces open by at least 1.22 in opposite-tip distance for sufficiently close fits. The [transverse disk and triple tests](../../returns.md#2-reading-a-transverse-disk) leave four separated orders and two nested orders of a pair of triples, after fixing the reading direction. The nested orders reverse the middle comparison. Overlap forces six corresponding signs to be constant or alternate. Alternation contradicts the [six-face unit estimate](../../hinges.md#six-alternating-comparisons-are-impossible). Thus every triple separates in two blocks. The tested arcs stay disjoint even if flap tips coincide in the source. Each flap uses two vertices of its own strip and the arcs avoid the tips.

The precise consequence we need is that **P₋₃, P₀ and P₃ all compare the same way with Q₀**. Use Q indices −2 through 3 throughout. Apply the six-position test with P indices translated by −3, 0 and 3. These are aligned because the labels have period three. The first two tests share P₋₁ versus Q₀, the last two P₁ versus Q₀. This argument uses at most twelve successive P faces and six Q faces, plus exits and neighbors for the exterior test.

## 3. Four lifts are enough

Start with one lift M, going from strip U over A to strip V over B. Number its endpoints U₀ and V₀. Take lifts L and R starting at U₋₃ and U₃. Finally lift backwards from V₃ to get a fourth path H, read in the same direction from A to B.

| Lift | At A | At B |
|---|---|---|
| L | U₋₃ | on a strip other than V |
| M | U₀ | V₀ |
| R | U₃ | on a strip other than V |
| H | on a strip other than U | V₃ |

To check the two “other” assertions, draw each lifted path through face interiors and edge midpoints, from one spine to the other. Consecutive exits along U are on alternating sides. For example the triangle on consecutive spine edges Vᵢ Vᵢ₊₁ and Vᵢ₊₁ Vᵢ₊₂ has the next triangle across the latter edge. Hence shifting by three changes sides while preserving the exit label. The interiors of the paths avoid the spines, since only their first and last triangles belong to strips. The proper line U separates the plane. The connected spine V is disjoint from U and lies entirely on the side reached by M. Neither L nor R can reach V. Interchanging U and V gives the assertion for H. L and R are allowed to end on the same strip as each other.

At A, M is strictly between L and R by monotonicity. H is outside that interval by the two-strip comparison on U. Carry these strict orders to B along the four lifts. At B, apply the two-strip comparison on V first against the endpoint of L and then against the endpoint of R. H and M compare identically with each endpoint. Thus H is strictly **inside** the interval from L to R. Contradiction.

Only a finite neighborhood of the four lifts is used. In particular the argument applies to a finite patch if these four paths are supplied with the indicated distinct strips, the aligned windows and their exits. In that version one can check the table directly, dispense with infinite lines, and use vertex errors ≤ 1/1000 if through steps have opposite tips more than 3/4 apart in the template and actual exit tips are at least 1.22 apart across their edge. Any extra neighbors for the exterior test are unnecessary when those exit distances are given.

## 4. Scope

This rules out separating a fixed open folded base of the stated kind all the way to arbitrary depth at vanishing error, however slowly different layers move. It uses no comparison shared by all sectors of a corner. A missing continuation, a singleton over a marked face, a shut step on the carrying path or a changing base without a fixed limit could break the hypotheses. In particular it does not prove that every pair of accordions in a tight sheet fits this model. The [finite cell exclusion](fcc_order.md) below uses shorter pieces of several paths and obtains an explicit radius independently of the four-lift argument.
