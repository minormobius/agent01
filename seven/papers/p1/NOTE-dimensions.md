# Seven around in d dimensions: the argument, written out

Draft of 2026-12-19, for the auditor. This is the plan's P2 and P3 as statements with proofs. It has been checked
by its author only, and by a random-growth probe (`probe/greedy.py`) that agrees with it. **Not audited.**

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

A chain of m steps of 60° on a sphere joins two directions exactly when they are at most 60°·m apart. So a corner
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
off at most three points of its sphere: the one that would make an angle of 180° at a corner with p = 1, and the
two that would be opposite a rim neighbour as just described (opposite v_(i−1) seen from v_i, opposite v_(i+2)
seen from v_(i+1)). Each c_i with i < N has at most one 120° condition with a child already placed; c_N has at
most two. Two caps of radius less than 90° on a sphere of dimension at least 1 leave a non-empty open set: any ω
with ω·q₁ ≤ 0 and ω·q₂ ≤ 0 is outside both, and such ω exist. So every shared child has a non-empty open set of
positions.

Then the own children. If p(v) = 1, the first own child is any point at 60° from c_L whose angle to c_R is less
than 120°; as it runs over its sphere that angle takes every value between |θ − 60°| and min(θ + 60°, 300° − θ),
θ = ∠_v(c_L, c_R) < 180°, so the set is non-empty and open. The last own child is at distance 1 from f(v) and
from its two chain neighbours, which are less than 120° apart: a round sphere of dimension d − 3 and positive
radius (two points when d = 3). ∎

## Lemma 2: crossings can be avoided (d ≥ 7)

*Let d ≥ 7 and let a realisation of D_n be one-to-one. In the continuation of Lemma 1 each new corner can be
chosen so that the realisation stays one-to-one.*

Proof. A new corner c completes one or two triangles τ = (a, b, c) whose other corners a, b are placed and joined
by an edge. Let σ be a triangle already present. Suppose τ and σ meet in more than their common face.

- If σ does not contain both a and b: some point x of σ lies in τ, x = αa + βb + γc with weights adding to 1.
  γ = 0 would put x on the edge ab outside the common face, which the one-to-one hypothesis forbids. So
  c = (x − αa − βb)/γ, an affine combination of x, a and b, and **c lies in the affine hull H of σ ∪ {a, b}**,
  which has dimension at most 4.
- If σ contains a and b: two unit triangles on one edge overlap only if they coincide, so c is the third corner
  of σ: one point.

(If c completes two triangles at once, they share the edge from their common old corner to c and are different,
so they meet only in that edge.)

The sphere c is chosen from spans an affine subspace of dimension d − 1 (shared child, first own child) or d − 2
(last own child). For d ≥ 7 that is at least 5, so the sphere is not inside H; it meets H in a smaller sphere, a
point or nothing, which is nowhere dense in it. Finitely many such sets cannot cover the non-empty open set of
Lemma 1. ∎

## Theorem

*For every d ≥ 7 the seven-around complex has a one-to-one realisation in R^d by flat unit triangles.*

Proof. Seven unit triangles round a point exist in R^3 without crossing. Apply Lemmas 1 and 2 layer by layer.
Any two points of X lie in some D_n. ∎

## What this does not say

- **d = 5 and 6.** Two triangles in general position are disjoint from d = 5 up, and the probe finds no crossing
  there through eight layers (15,435 triangles). The proof above fails only because a sphere of dimension d − 3
  could lie inside one of the subspaces H for a special earlier configuration. Choosing every corner generic over
  the earlier ones should exclude that; it is bookkeeping not yet done.
- **d = 4 and 3.** Random continuation crosses itself (14 to 224 crossings at three and four layers in d = 4).
  Lemma 1 holds; Lemma 2 does not, since a crossing of two triangles is stable there. Open.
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
