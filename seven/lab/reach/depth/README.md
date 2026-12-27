# Two new three-ring disks in the same million-face sheet

27 December 2026 · Finite construction · External review pending

The [original growth run](../README.md) added over a million triangles
without adding a center with three complete rings. We now have a **simultaneous
repair at 638182 and 642432**. Keep every face, change 11 old positions,
add seven vertices and 11 unit triangles. No other old position needs to
change. This is an extension of the abstract complex with a local change
to its embedding. It does not give a continuous collision-free motion.

| Quantity | Original | Repaired |
| --- | ---: | ---: |
| Faces | 1,048,304 | 1,048,315 |
| Vertices | 808,242 | 808,249 |
| Complete stars | 240,064 | 240,068 |
| Centers with at least two rings | 5,371 | 5,376 |
| At least three rings | 244 | 246 |
| At least four rings | 85 | 85 |
| At least five, six, seven, eight rings | 29, 8, 1, 0 | 29, 8, 1, 0 |

The largest complete disk still has radius seven. The two new centers are
both on ring 40 of the old complex. The construction supplies a way of
repairing some gaps behind a growing boundary. Whether such repairs can be
repeated indefinitely is open.

## Replay from this directory

Use a current Node (22 or later) and the original Python and GNU C++ checker.
The first command supplies the premise of the local proof.

```sh
(cd .. && python3 -S check.py)
node check.mjs
node check.mjs --census
node propose.mjs > candidate.json
```

The full local check recomputes the old rational centers from the seed and
the lossless record. Allow a few minutes. The census flag skips geometry.
The last command is an optional numerical search. It prints a proposal and
does not change [the witness](two.json). The exact check always reads the
committed witness. Search results can depend on floating point arithmetic.

## Search

[propose.mjs](propose.mjs) starts from the two missing stars at each center.
A tip over an edge can turn on a circle. When we move one, we follow all
edges from earlier to later IDs, recomputing the affected vertices in order.
With two earlier neighbors we project onto the new circle. With three we try
a sphere intersection, favoring the branch closest to the old position.
Between the tips a two-face gap requires just one sphere intersection.
For three faces we sample the first turn and solve for the last one.
The numerical collision screen is local. Only the certificate below accepts
the joint result.

| Center | Stars filled | Initial pivot | Old vertices in refit | New faces |
| ---: | --- | ---: | ---: | ---: |
| 638182 | 717459 and 726566 | 759095 | 2 | 5 |
| 642432 | 692528 and 726956 | 719957 | 9 | 6 |

## Relative certificate

**Topology.** [sheet.mjs](sheet.mjs) repeats the original canonical ordering
from the seed and the ordered star IDs in the full record. For each addition
[check.mjs](check.mjs) checks that the vertex has two same-ring neighbors
and that its oriented link ends at the existing apices over both adjacent
edges. It inserts precisely the missing chain with fresh private vertices.
These are four of the original ring construction's omitted fans. Each
attachment along consecutive boundary edges preserves the disk. Peeling
incomplete stars, then removing all neighbors of each successive boundary,
gives the table above. The test checks the two named centers individually.

**Exact unit edges, relative to fixed anchors.** Choose any exact solution
in the radius 10⁻⁵⁰ cube of the original certificate. Freeze all old vertices
outside the 11 listed in the witness. Equations on frozen edges are already
satisfied. The remaining 44 equations touch the 18 local variables (point
triples). Within this set use increasing IDs, placing every frozen neighbor
first regardless of ID. Each variable has one to three earlier neighbors.
Use the same eight rounded Newton updates at scale Q = 10¹⁰⁰ as in the
original proof. For an anchor the updates reproduce its old center, since
they use just the same predecessors. The seed uses exact decimal input
and all other starting points use exact binary64 ratios.

For half the squared edge errors, the derivative in the variable coordinates
has a right inverse of sup norm at most **165**, by the original forward
substitution bound with zero variable displacement at the frozen neighbors.
The maximum full squared error E at these centers is below 2.42 × 10⁻¹⁰⁰.
Each nominal edge has 1-norm below two. The unknown frozen anchor offsets
have sup norm at most δ = 10⁻⁵⁰, so their linear contribution to an equation
is bounded by 2δ. On a variable cube of radius ρ = 10⁻²⁸, the quadratic
remainder is at most 6ρ² including anchor offsets. The checker verifies

    B (E + 4δ + 12ρ²) < 2ρ

by integer multiplication. For each allowed fixed placement, applying the
negative right inverse to the residual, fixed linear contribution and
quadratic remainder maps this cube into itself. A Brouwer fixed point
solves all local equations. Thus the patch works for every certified
choice of the old solution, without requiring uniqueness.

**Separation.** All unchanged face pairs inherit the original proof.
Fifteen old faces touch moved vertices. Together with the 11 additions
there are 26 faces to test. The checker compares each against the 1,048,289
unchanged faces and each other once. This covers **27,255,839 pairs**.
It floors each center onto the grid of 10¹⁴ units per edge. Two grid
units cover the flooring error and either correction cube. Box bounds
including padding are safe integer Numbers. Exact BigInt dot products
must give a gap strictly larger than four times the normal's 1-norm.
As in the original proof, assigning each shared label to one side or
the other covers every possible residual intersection after canceling
common barycentric weights. The 144, 110 and 34 overlapping boxes with
zero, one and two shared labels respectively require 500 such tests.
All pass. No pair with two unchanged faces needs to be searched again.

## What another ring requires

For a center at depth r, count incomplete stars at graph distance r.
Completing them all is necessary and sufficient for the next ring.
The new centers still need 43 and 44 stars respectively. Older centers
111, 137 and 176 need just two each to gain a fourth ring.

A possible route to an infinite embedding is to alternate extension with
local repair and freeze larger and larger complete balls around **one**
center. If every finite radius is eventually covered and all its positions
are permanently frozen after some finite stage, the resulting map is unit
and injective on every pair of triangles. For a topological embedding one
must also exclude accumulation from far away onto an old patch, for
example by preserving a positive exclusion distance around each frozen
ball from all triangles outside a larger ball. None of these eventual
conditions follows from the finite counts alone.
