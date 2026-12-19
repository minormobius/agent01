# Seven around in d dimensions: the argument, written out

Draft of 2026-12-19, for the auditor. This is the plan's P2 and P3 as statements with proofs.

**Audited once.** Astra read it at commit `2ef43aa0f` and reported the same day ([report](https://github.com/minormobius/agent01/blob/676a70aa86c739cf6194654d3d3c3181b1e23577/audits/astra/four-d/c-71dfbed7cf1d4/README.md),
[their proof of the key step](https://github.com/minormobius/agent01/blob/676a70aa86c739cf6194654d3d3c3181b1e23577/audits/astra/four-d/c-71dfbed7cf1d4/proof.md)): Lemma 2 and the Theorem pass for d ≥ 5; Lemma 1 passes with two
small repairs, both made below (the excluded points are "finitely many", not "at most three", and coincident
neighbours are excluded as well); the Proposition's table matches. One wording was wrong and is fixed: in
d = 4 it is the avoidance argument that fails, which is not a proof that every continuation crosses. One
audit by one reader is not a refereed proof.

Changed later the same day: Lemma 2 and the Theorem are now stated for d ≥ 5, where the first draft had d ≥ 7.
The first draft compared dimensions only. The last paragraph of Lemma 2's proof now uses the fact that the two
old corners of the new triangle are centres of the sphere the new corner is chosen from.

## Setting

X is the seven-around complex: a simply connected surface made of triangles, seven at every corner. Fix a corner
v₀. S_n is the set of corners n steps from v₀, B_n those within n steps, and D_n ("n layers") is the union of the
triangles that have a corner in B_(n−1). The corners of D_n are B_n, and its rim is S_n.

A **realisation** of D_n in R^d is a position f(v) for every corner with |f(u) − f(w)| = 1 on every edge. Each
triangle is then a flat unit equilateral triangle. It is **one-to-one** if two triangles meet exactly in the corner
or edge they share, and not at all if they share none. A realisation of X is one of every D_n at once; it is
one-to-one if every D_n is.

**Fact 0 (the layers; standard, and checked by machine to n = 9).** For n ≥ 1:
S_n is a cycle. Each v in S_n has two neighbours in S_n, p(v) = 1 or 2 neighbours in S_(n−1) (its parents), and
5 − p(v) in S_(n+1). Two neighbours u, w in S_n have exactly one common neighbour in S_(n+1), their **shared
child**. The other children of v, its **own children**, number 3 − p(v) and have v as their only parent. Round v,
in order: left rim neighbour, parents, right rim neighbour, right shared child, own children, left shared child.
|B_n| = 7·F(2n+1) − 6, with F the Fibonacci numbers.

## Lemma 1: a realisation can always be continued (d ≥ 3)

*Every realisation of D_n in R^d, n ≥ 1, extends to one of D_(n+1). The new corners can be placed one at a time,
each chosen from a non-empty open subset of a round sphere: of dimension d − 2 for a shared child and for the
first own child of a corner with two, of dimension d − 3 for the last own child of each corner.*

Proof. Write ∠_v(a, b) for the angle at f(v) between the directions to a and b. Round a rim corner v the
directions to consecutive neighbours are 60° apart, so the new corners round v must form a chain of 60° steps on
the unit sphere about f(v), from the left shared child c_L to the right shared child c_R, through the own
children: three steps if p(v) = 1, two if p(v) = 2.

A chain of m ≥ 2 steps of 60° on a sphere joins two directions exactly when they are at most 60°·m apart (one
step needs exactly 60°; two reach every angle up to 120° as the middle direction swings; a third reaches the
rest). So a corner
with p = 1 asks nothing of its shared children beyond ∠_v(c_L, c_R) < 180° (to keep the chain from being
straight), and a corner with p = 2 asks **∠_v(c_L, c_R) < 120°**.

A shared child c of rim neighbours u and w lies on Γ = {x : |x − f(u)| = |x − f(w)| = 1}, a round sphere of
dimension d − 2. Fix a direction e at f(u). For c on Γ the direction from f(u) to c is g = ½h + (√3/2)ω, where
h is the direction from f(u) to f(w) and ω, a unit vector across h, is the direction from the centre of Γ to c.
Write −e = αh + q with q across h. Then ∠_u(e, c) ≥ 120° means (−e)·g ≥ ½, that is

  q·ω ≥ (1 − α)/√3.

If q ≠ 0 the right side is positive, so the directions ω that violate ∠_u(e, c) < 120° lie in a cap about
q/|q| of angular radius less than 90° (or nowhere). If q = 0 and e = h nothing violates it. If q = 0 and
e = −h the angle is exactly 120° for every c, which must be avoided beforehand: **the direction e must not be
opposite to h.**

Place the shared children in order round the rim, c_1, …, c_N, with c_i between v_i and v_(i+1). Each is kept
off finitely many points of its sphere: those that would make an angle of 180° at a corner with p = 1 (one for
each neighbouring shared child already placed, so up to two for c_N), the two that would be opposite a rim
neighbour as just described (opposite v_(i−1) seen from v_i, opposite v_(i+2) seen from v_(i+1)), and the
positions of the neighbouring shared children already placed, so that the two ends of every chain are distinct.
Finitely many points do no harm on a sphere of dimension at least 1. Each c_i with i < N has at most one 120° condition with a child already placed; c_N has at
most two. Two caps of radius less than 90° on a sphere of dimension at least 1 leave a non-empty open set: any ω
with ω·q₁ ≤ 0 and ω·q₂ ≤ 0 is outside both, and such ω exist. So every shared child has a non-empty open set of
positions.

Then the own children. If p(v) = 1, the first own child is any point at 60° from c_L whose angle to c_R is more
than 0° and less than 120°; as it runs over its sphere that angle takes every value between |θ − 60°| and
min(θ + 60°, 300° − θ), θ = ∠_v(c_L, c_R) < 180°, so the set is non-empty and open (the lower limit matters only
at θ = 60°, where it removes the one point c_R). The last own child is at distance 1 from f(v) and from its two
chain neighbours, which are distinct and less than 120° apart: a round sphere of dimension d − 3 and positive
radius (two points when d = 3). ∎

## Lemma 2: crossings can be avoided (d ≥ 5)

*Let d ≥ 5 and let a realisation of D_n be one-to-one. In the continuation of Lemma 1 each new corner can be
chosen so that the realisation stays one-to-one.*

Proof. A new corner c completes one or two triangles τ = (a, b, c) whose other corners a, b are placed and joined
by an edge. Let σ be a triangle already present, in D_n or placed earlier in this layer; the hypothesis, carried
along one corner at a time, is that all of those are one-to-one. Suppose τ and σ meet in more than their common
face.

- If σ does not contain both a and b: some point x of σ lies in τ, x = αa + βb + γc with weights adding to 1.
  γ = 0 would put x on the edge ab outside the common face, which the one-to-one hypothesis forbids. So
  c = (x − αa − βb)/γ, an affine combination of x, a and b, and **c lies in the affine hull H of σ ∪ {a, b}**,
  which has dimension at most 4.
- If σ contains a and b: two unit triangles on one edge overlap only if they coincide, so c is the third corner
  of σ: one point.

(If c completes two triangles at once, they share the edge from their common old corner to c and are different,
so they meet only in that edge.)

Let Γ be the sphere c is chosen from. **In every case a and b are among the points Γ is defined by**, and Γ
together with a and b spans all of R^d:

- *Shared child, or first own child.* Γ = {x : |x − a| = |x − b| = 1}, and τ = (a, b, c) is the only new
  triangle. Γ is a sphere of radius √3/2 and dimension d − 2 ≥ 1 in the hyperplane of points equidistant from a
  and b, so it spans that hyperplane, and a is not in it.
- *Last own child.* Γ = {x : |x − v| = |x − y| = |x − z| = 1}, with v the rim corner and y, z the chain
  neighbours, and the new triangles are (v, y, c) and (v, c, z). The angle at v between y and z is more than 0
  (they are different points, the realisation so far being one-to-one) and less than 120°, so v, y, z span a
  plane P and Γ is a sphere of positive radius and dimension d − 3 about the point o of P equidistant from the
  three, in the flat through o across P. It spans that flat, of dimension d − 2. The point o is not on the line
  vy: it would be the midpoint, so z would see vy at a right angle, and |v − z| = |v − y| = 1 forbids that. So
  v − o and y − o span the directions of P, and Γ with v and y spans R^d. The same for v and z.

So an affine subspace that contains a, b and Γ is all of R^d. H contains a and b and has dimension at most 4,
which is less than d. Hence Γ is not inside H: it meets H in a smaller sphere, a point or nothing, and since Γ
has dimension at least d − 3 ≥ 2 that is nowhere dense in Γ. So is the single point of the second case. Finitely
many nowhere dense closed sets cannot cover the non-empty open set of Lemma 1. ∎

(The count behind it: σ, a and b are five points, so H has dimension at most 4, and that is where 5 comes from.
In d = 4 the five points can span the whole space and the argument says nothing.)

## Theorem

*For every d ≥ 5 the seven-around complex has a one-to-one realisation in R^d by flat unit triangles.*

Proof. Seven unit triangles round a point exist in R^3 without crossing. Apply Lemmas 1 and 2 layer by layer.
Any two points of X lie in some D_n. ∎

## What this does not say

- **d = 4 and 3.** Random continuation crosses itself (14 to 224 crossings at three and four layers in d = 4).
  Lemma 1 holds. The proof of Lemma 2 does not go through: the subspace to avoid can be all of R^4, and a
  crossing of two triangles is stable there. That is the argument failing, not a proof that every continuation
  crosses; a carefully chosen one might not. Showing it must would take a finite sheet with no crossing-free
  continuation. Open.
  (The probe agrees with the boundary: no crossing in d = 5 through eight layers, 15,435 triangles.)
- **Proper.** The realisation is one-to-one. It need not be proper: nothing stops the sheet accumulating in a
  ball.
- **Thick.** It cannot be thick, in any dimension (next section).

## Proposition: a thick sheet stops, in every dimension

*If a realisation of D_n in R^d keeps every two corners that are not joined by an edge at least c apart
(0 < c ≤ 1), then (c/2)^d · (7·F(2n+1) − 6) ≤ (n + c/2)^d.*

Proof. Every corner of D_n is within n steps of v₀, so within distance n of f(v₀). All corners are pairwise at
least c apart, so the balls of radius c/2 about them are disjoint and lie in the ball of radius n + c/2. ∎

In d = 3 this allows at most 9 layers at c = 0.5, 16 at c = 0.1, 24 at c = 0.01 and 30 at c = 0.002. The left
side grows like 2.618^n and the right like n^d, so for every c and every d there is a last layer.
