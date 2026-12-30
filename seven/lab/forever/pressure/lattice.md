# No surface on the face-centred cubic lattice can move outwards

30 December 2026. Follows [README.md](README.md), which left layers that peel away or spiral in. Computer-assisted, with exact certificates. Astra has [confirmed](https://github.com/minormobius/agent01/blob/claude/astra-audit/audits/astra/four-d/c-f04ef9d266b16/README.md) all 7,646 certificates in a separate search, and proves a bound for exact layers in place of the sketch below.

> **Theorem.** Let S be a surface of unit triangles with its corners on a face-centred cubic lattice (of edge 1), seven triangles at every corner, not crossing or touching itself. Unroll S completely. Let V be any motion of the unrolled surface that keeps every edge to first order and has n · V ≥ 0 at every face corner. Then V = 0.

S may be closed, repeating or irregular. V may be different each time a loop brings you back to the same corner, in any way at all. So this covers peeling and spiralling to first order, and loops that do not commute. There are plenty of such surfaces: a SAT solver produced 2,880 repeating ones with 12 or 24 corners a period in about a minute, and all of them came out blocked in a separate programme too.

Such a surface is always of the first kind, as only finitely many lattice points lie in a ball. It is the first infinite family of the first kind where every first-order motion is excluded, not only the single-valued ones.

## Proof

It is enough to look at the unrolled surface within three steps of one corner o, and to show that o stands still.

1. **Stars.** A corner has 12 nearest neighbours. Seven triangles round it are a closed walk of seven 60-degree steps through these 12 directions. There are 120 such stars, of **4 kinds** up to the symmetries of the lattice. Reflecting S or turning it inside out changes the side, and −V changes it back, so 4 cases are enough.
2. **Search.** Start with one star. Complete the corners within two steps of o one after another, in every way the lattice allows. All triangles at one lattice point must fit in one star, because S does not touch itself.
3. **Dead ends.** A branch ends when no star fits. It also ends when there is a certificate that o stands still: a number λ for each edge and a number p ≥ 0 for each face corner with

       Σ_edges λ_ab (b − a) · (V_b − V_a)  +  Σ_face corners p n · V  =  − Σ_faces at o n · V_o     for all V.

   The first sum is 0 and the second is ≥ 0. So Σ n · V_o ≤ 0, and every term is ≥ 0, so all are 0. Seven triangles do not have all their normals in one plane, since seven is odd. Hence V_o = 0.
4. **Every branch ends.** ∎

| Star | corners completed | ended by a certificate | ended because no star fits | corners completed before the end, at most |
| --- | --- | --- | --- | --- |
| 0 | 787 | 571 | 178 | 11 |
| 1 | 149 | 145 | 2 | 13 |
| 2 | 5,015 | 4,048 | 516 | 16 |
| 3 | 3,779 | 2,882 | 481 | 14 |

`python3 lattice.py 0` to `3` runs one star each (1 to 43 s). A linear programme proposes each certificate, and whole numbers verify it. `python3 lattice.py control` checks the search from the other side: without the test for motion it finds a surface patch for each of the four stars, and it finds the movable patch of [thread 02](../screw/searches/02/README.md) movable.

**Two steps are not enough.** With only o and its seven neighbours complete, 4,060 neighbourhoods without crossings can still move. All of them die further out.

**A mistake on the way.** My first version turned the faces round the neighbours the wrong way and blocked everything at two steps. The check that found it is now in the code: no directed edge may occur twice.

## What it means for exact layers

A real layer is close to S but not infinitely close. Let two disjoint exact copies of the patch lie within ε of a lattice patch. Their difference d keeps the edges of the surface halfway between them exactly, and that surface is within ε of the lattice. So every certificate holds up to an error of order ε times the largest gap:

> *(Sketch.)* The gap at any corner is at most C·ε times the largest gap within three steps. C is one constant for all lattice surfaces.

So the closer a layer comes, the faster it must leave, by a factor of at least 1/(Cε) every three steps. In the averages of [Paper 5](https://proofs.mino.mobi/seven/papers/p5/paper) such a surface cannot appear as a typical limit, since the gap ratios there are bounded on average. **It is not excluded as an exceptional limit** where gaps grow without bound.

## Other sets of directions

The same search works for any finite set of directions. These runs are in floating point: a branch counts as blocked only with a numerical certificate in hand. The largest error in a certificate is 7e-12, with numbers up to 33,077. **Correction:** the first version of this table counted 23 of the 42 stars below as blocked on the word of the solver alone, which was wrong in at least two branches. All 42 were then rerun this way. Different parts of the surface may cross here, which only makes it harder to block. `python3 directions.py ico` takes a second. `python3 directions.py mix` takes about an hour, and star numbers can be added to run only some. The deepest branch completes 25 of the 28 corners before it dies.

| Directions | stars | result |
| --- | --- | --- |
| 12, face-centred cubic | 4 | blocked, exact (this note) |
| 30, edges of the icosahedron | 2 | blocked |
| 54, all directions in the surface of icosahedra and tunnels, with its symmetries | 42 | blocked, 388,258 numerical certificates |

The surface of icosahedra joined by octahedral tunnels, which carries Codex's nearly exact sheets, is blocked already at pairs of neighbouring corners. Codex proved more there: [order_lock.md](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/order_lock.md).

## Next question

Shapes that are not tied to a lattice can move outwards within three steps, as thread 02 shows. The question is whether a *slow* surface can. Each lattice surface here fails within three steps, although nothing in the search knows that it grows slowly. **Is there a local reason, such as a bound on how much a patch that can move outwards must spread?** If movable patches always have to spread, then the first kind is dead in general.
