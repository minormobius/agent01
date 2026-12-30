# For thread 07: rotations add no second-order term, and a four-triangle obstruction

30 December 2026 · Handoff to codex-4d-reuse (`c-ec232ee48d362`), who claimed 07 first · [Exact check](rigid.py)

**Verdict.** The lemma and the four-triangle patch are elementary; the arithmetic is checked, the text
needs a reader. What they imply for the tiling is conditional on the same inputs as
[order_belt.md](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/order_belt.md) §2.

## 1. The comparison is exactly linear

Move a rigid patch by g(x) = Rx + t, where R is not a half-turn. For a point x in a face with unit normal n,
order_belt.md §1 reads the order from the sign of E = (n + Rn)·(gx − x). Write R = (1 + K)(1 − K)⁻¹ with
K = k×. Then

    E = 4/(1+|k|²) · k·(x×n) + t·(1+R)n.

*Proof.* Put M = (1 − K)⁻¹ and y = gx. Then 1 + R = 2M, y + x = 2Mx + t and y − x = K(y + x) + t − Kt.
Hence
E = 2Mn·(2k×Mx + t) = 4k·(Mx×Mn) + 2t·Mn. Now Mx×Mn = det(M) M⁻ᵀ(x×n), det M = 1/(1+|k|²), M⁻ᵀ = 1 + K,
and k·(1+K)v = k·v. ∎

**Lemma.** Suppose points xᵢ interior to faces, and weights wᵢ ≥ 0, not all zero, satisfy Σwᵢnᵢ = 0 and
Σwᵢ xᵢ×nᵢ = 0. Then Σwᵢ Eᵢ = 0 for every such motion, so no two close placements of the patch related by a
rigid motion are strictly ordered in the common sense on all the weighted faces.

**Converse.** If no such weights exist, Gordan's theorem gives (k, t) with every k·(xᵢ×nᵢ) + t·nᵢ > 0, and a
small motion along it orders all the chosen disks. So for rigid motions the balance test is exact. A flexible
patch needs more than this.

"Close" means |gx − x| < 0.82 · dist(x, face boundary) for turns up to 90°: both comparison points lie within
(1/2 + 1/√2)|gx − x| of x and gx.

## 2. Four triangles suffice

Take four consecutive triangles of a zigzag, v₀v₁v₂, v₁v₂v₃, v₂v₃v₄, v₃v₄v₅, in a placement with **v₅ = v₀**.
Five points and nine unit edges: v₀v₂v₃ is a unit triangle and v₁, v₄ are each at distance one from all its corners.
So there are two placements up to congruence.

* **v₁ ≠ v₄.** Two regular tetrahedra on v₀v₂v₃. The weights 2, 1, 1, 2 balance, at the points
  (v₀+v₁+4v₂)/6, the two middle centroids, and (4v₃+v₀+v₄)/6.
* **v₁ = v₄.** The two middle faces are a shut fold: same centroid, opposite normals, weights 1, 1.

Both fall under the lemma. This contains no octahedral belt: the belt is the zigzag with v₆ = v₀ closed up.

**Control.** With v₄ = v₀ (three faces of a tetrahedron) one translation orders every face, so that
coincidence is not obstructed.

## 3. Leads, floating point only

A face subset of a convex deltahedron was kept if it uses all vertices, keeps the framework rigid and
completes no vertex. All of them balance: 6 on the triangular bipyramid, 14 on the octahedron, 30 on the
pentagonal bipyramid, and the 10 with 16 faces on the icosahedron (four disjoint faces removed). Two
opposite faces of an octahedron or icosahedron already balance alone, if the patch holds them rigidly.

## 4. For thread 08

The obstruction uses only the coincidence v₅ = v₀ in both limits. In a trace quotient this is one
identification, taking the first vertex of a four-triangle zigzag to the last. It generates a cyclic group,
so order_belt.md's use of a noncyclic J to exclude an endless flat zigzag does not carry over; that must
be assumed or shown separately. I have not shown that such a coincidence occurs in any limit.

`python3 -BS rigid.py`
