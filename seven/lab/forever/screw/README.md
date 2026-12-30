# Four complete rings along an infinite screw strip

27 December 2026 · Computer-assisted proof draft · Independent review requested

**Claim.** The four-ring neighborhood of a doubly infinite zigzag in the
simply connected {3,7} tiling has a proper piecewise linear embedding in
three-space with all faces unit equilateral triangles. The embedding is
invariant under a screw motion with rise 7/500. A separate construction
gives three rings at rise 1/5. Each spine vertex has a full disk of the
stated radius. The boundary on either side is unfinished. The full-plane
question remains open.

[Ten parallel searches · individual prompts and checkpoints](ten_threads.md) ·
[Why two nearby copies cannot have equal edge lengths](order_lock.md) ·
[Why arbitrarily large continuous corrections fail at a tunnel](order_belt.md) ·
[Flat triangles arbitrarily close to unit lengths permit exponential loops](order_flat.md) ·
[What layer order rules out on unit edges](order_loops.md) ·
[Zero and infinite slopes on a single analytic branch](order_power.md) ·
[How many irregular changes of layer are necessary](order_count.md) ·
[An ordered surface with exponential loop growth](order_model.md) ·
[Seven proof sprint · results, audit batches and remaining question](sprint_result.md) ·
[The complete ordinary seven-star bound and audit instructions](star_frontier.md) ·
[Why the full packing exponent equals the gap exponent, below 1/4](diffuse.md) ·
[Paths from every gap to sparse exceptions](gap_flow.md) ·
[Why positive packing exponent needs exponentially many local cycles](rank_growth.md) ·
[Extending the edge rule to infinite speed ratios](rank_limits.md) ·
[Why a bounded number of generators cannot suffice](rank_escape.md) ·
[The loss of expansion inside spatial cubes](rank_windows.md) ·
[All 2,213 ordinary seven-star boxes after round five](star_r05.md) ·
[A continuous region covering the ordinary seven-star remainder](star.md) ·
[A line-free law below 1/4 is necessary](recenter.md) ·
[A moving tail forces a test arbitrarily far off the spine](tail.md) ·
[Signed folds and longitude for ordinary gap comparisons](ordinary_angles.md) ·
[The nine-step pattern forces three children · 5/8 off the spine](five.md) ·
[At least 14/23 off the spine · forced motion into ring two](forced.md) ·
[Speed jumps move all three tips · height and binary selection](records.md) ·
[A slow tip can pay at full weight · pair its six remaining edges](saturation.md) ·
[Picking the exponent from actual gaps · pure powers or binary weights](scales.md) ·
[All caps from a finite list · five two-ring templates](credit_caps.md) ·
[Two still tips · signed margins through exponent one](credit.md) ·
[Edges between tips · 41.01% and 28.14% off the line](adjacent.md) ·
[Two tips can stop beside a debtor](two_still.md) ·
[Counterexamples to a first-ring balance of one](thin_tips.md) ·
[A signed balance search with capped donor weights](capped_corner.md) ·
[Arbitrarily many genuine gaps and growth at exponent one](intervals.md) ·
[Quiet corners are isolated · 28.43% off the line](isolated.md) ·
[A single spine vertex must move a flap](spokes.md) ·
[How much motion reaches the first ring](outer.md) ·
[Bounded interval cuts and the missing-target loss](cuts.md) ·
[At most one endless flat zigzag in a many-copy limit](one_line.md) ·
[The surface of fives and sevens under the zigzags](quotient.md) ·
[Three copies force a period-three first ring](returns.md) ·
[A strict first-order escape, yet at most three copies](strict_gap.md) ·
[Four independently mixed angles through 180°](mixed_flaps.md) ·
[Four free flaps and a 30-vertex exclusion](free_flaps.md) ·
[Only one copy fits this completed contact](hinges.md) ·
[Two endless pleats can touch](contact.md) ·
[Three shut folds cannot change the order](triples.md) ·
[Upper bounds on connected stacks](paths.md) ·
[Arbitrarily many layers in one proper strip](packed.md) ·
[Sixteen two-triangle gaps and a lower bound on refitting](gates.md) ·
[Minimum shadow and a width-seven reversal count](shadow.md) ·
[Traveling reversal with 18 fifth-band stars](pulse.md) ·
[Width bounds and a necessary reversal for proper infinite growth](obstruction.md) ·
[Rotate the strips](https://proofs.mino.mobi/seven/explore/screw.html) ·
[Previous bounded two-ring pleat](../two-ended/README.md)

| Complete rings | Rise per step | Rotation in degrees, approx. | Vertex orbits | Face orbits | Complete stars per step |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 1/5 | 124.228866 | 21 | 29 | 8 |
| 4 | 7/500 | 120.019457 | 55 | 76 | 21 |
| 4 + partial fifth | 1/500 | 120.000397 | 101 | 137 | 36 |

The earlier two-ring construction makes the steps summable. Here each
step has the same strictly positive rise, so both ends escape every
bounded set. This is symmetry along one axis. No two-dimensional lattice
of translation symmetries is assumed. The widths use different embeddings.

## Reproduction

From this directory run `python3 -S check.py` with Python 3.10 or later,
assertions enabled. Only the standard library, [strip.py](strip.py) and
the records [width3.json](width3.json), [width4.json](width4.json) and
[partial.json](partial.json)
are needed. No numerical optimizer is part of the proof.

| Rings | Last offset tested | Pair representatives | Overlapping boxes by number of common vertices (0 / 1 / 2) |
| ---: | ---: | ---: | --- |
| 3 | 7 | 6,293 | 172 / 117 / 37 |
| 4 | 191 | 1,106,066 | 16,651 / 307 / 97 |
| 4 + partial fifth | 1,284 | 24,108,712 | 252,493 / 539 / 173 |

## 1. Abstract strip

Write (t,i) for the vertex of type t at integer index i. The spine is
type zero. Its triangles have indices i, i+1, i+2 for all integers i.
They form a strip whose two boundary lines are the edges from i to i+2,
one line for each parity. The index shift interchanges the lines.

Add one layer as follows. On each boundary edge add a fresh triangle
with a new apex. At each old boundary vertex with d incident faces before
this operation, link its left and right apices by a chain of 5−d edges
with 4−d new internal vertices. Cone the chain to the vertex. This
completes its star to seven. All private vertices are fresh and only the
two adjacent fans use a common edge apex. Each of the two boundary lines
gets a triangulated band. This preserves simple connectivity. The first
two layers have the V,W,E,A,B,X,Y,Z labels of the earlier pleat.
The remaining layers are generated by the same rule on orbit representatives.

The checker verifies distinct face orbits, every link at index zero, the
complete set of edge orbits, and graph distances from the spine using one
descending neighbor per vertex and the Lipschitz condition on each edge.
Index translation gives these facts everywhere. There are 1, 2, 5, 13, 34
types at successive distances zero through four. All links before the last
level are seven-cycles. Boundary links are paths of two or three edges.
To reach a boundary from the spine takes at least the stated number of
steps, hence the complete balls.

For clarity, the abstract strip embeds in the regular hyperbolic tiling.
Give its triangles the regular hyperbolic metric with angles 2π/7.
Develop by reflection. Simple connectivity and full interior turns make
development single-valued. The intrinsic metric is proper since the
integer index interpolates to a uniformly Lipschitz function on the
triangles, with finitely many faces in each bounded index range. For
example, interpolate using a fixed symmetric Lipschitz parametrization
of the regular triangle. A shortest path exists between any two points.
It develops to a local geodesic, even through the boundary since the
boundary angles are at most 6π/7. A hyperbolic local geodesic is globally
minimizing, giving injectivity. The hyperbolic metric only identifies
the combinatorics.

## 2. Exact realization from the records

For each rational rise h let S be a rotation around the z-axis followed
by translation by h along that axis. Choose

    cos θ = −(1 + 2h²) / (2(1 − h²)),     sin θ = +√(1 − cos² θ).
    p₀ = (1 − h²) (−1/2, −√3/6, 0).

Set (t,i) at Sⁱ pₜ. The squared displacement of p₀ after j steps is
2(1−h²)²(1−cos(jθ))/3 + j²h². For j = 1 and 2 it is exactly one.
These two orbits supply all edges between spine vertices.

For each later type the program lists its earlier neighbors with their
index shifts. Assume their exact positions are already constructed.
A list of three integers in the record denotes a guide point, divided
by the indicated grid scale. A single integer denotes a choice of sign.

* For two neighbors a,b let m be their midpoint. Project the guide
  displacement from m perpendicular to b−a and normalize. Go from m in
  that direction by √(1−|b−a|²/4). This gives both lengths exactly.
* For three neighbors a,b,c put u = b−a, v = c−a, n = u × v. Define

      m = ( |u|²(v × n) + |v|²(n × u) ) / (2 |n|²).
      p = a + m ± n √((1−|m|²)/|n|²).

  The two dot products of m with u,v are |u|²/2, |v|²/2, respectively.
  These are the two unit-sphere intersections, with the sign read from
  the record.

[check.py](check.py) encloses each expression by integer intervals at
scale 10¹²⁰. Products use the extreme endpoint products with outward
rounding. Reciprocals and square roots require strictly positive lower
bounds and use floor and ceiling division or integer square root.
Consequently every indicated choice is well-defined. Exactness comes
from the formulas, with the interval test of the squared distances as
an additional consistency check. The approximate guide points do not
have to solve any equation.

## 3. Every triangle pair

Place one block at index zero, including vertices at nonzero relative
indices. Its certified z interval is [L,H]. Any two triangles can be
shifted together by a power of S and exchanged to put one in this block
and the other in block d ≥ 0. All offsets beyond the last one in the
table have L + dh > H. With f face orbits the remaining count is
f(f−1)/2 plus f² times the last offset.

For each required copy apply S by interval arithmetic. Round each point
to a grid of 10¹⁵ units per edge, verifying that the entire interval fits
within one grid unit of the chosen integer in each coordinate. Disjoint
padded boxes suffice. Otherwise a separating integer normal n must give a
strict gap greater than 2‖n‖₁ in grid units. The trial directions include
face normals, edge cross products and projected vertex differences.
Failure to find a direction stops verification.

For shared vertices cancel the smaller barycentric weight at each shared
label in any alleged intersection. If the point is outside the shared
simplex, equal positive masses remain on each side. Renormalization gives
an intersection of hulls with disjoint labels. Assigning each common
vertex to one side or the other covers all such cases. All assignments
pass, including for adjacent faces in different blocks.

Thus the triangles meet exactly along prescribed simplices. Only finitely
many blocks meet any compact set because the z interval escapes in both
directions. The continuous injective map is therefore proper and a
topological embedding.

## 4. Fifteen complete stars into a fifth band

For the third record develop the abstract five-ring strip as in §1.
Keep the entire four-ring strip, and all faces incident to the following
fourth-ring types at **every** index.

    23 26 27 28 30 32 40 41 42 43 45 46 47 48 52

The checker constructs the subcomplex using the induced faces on these
fans and the old vertices. It verifies the resulting links separately.
In particular, the fifteen links are seven-cycles and the remaining
nineteen fourth-ring links are paths. There are 46 fifth-ring types.
Some boundary angles of this subcomplex exceed π. Its identification
in the tiling follows by restriction of the abstract five-ring
development. The 3D construction uses only the retained subcomplex.

This is a new fit of the whole strip, with smaller positive rise.
It adds 61 face orbits to the 76 of the four-ring template. It leaves
nineteen stars per step to finish before the fifth ring is complete.

## 5. How the examples were found

The search first imposed threefold symmetry on a finite disk with five
triangles at each central corner. Positive oriented projected areas and
a boundary winding once gave a promising shape. We then released the
inner positions and fitted the actual screw equations. At each corner
of an oriented outer face we rewarded a positive dot product between the
face normal and

    (−ω y, ω x, 1),        ω = (θ − 2π/3)/h,

where x,y here are its horizontal coordinates. This is the velocity of
the slow twist left after removing the 120° permutation. It helps neighboring
layers pass in order. Guides and branch signs were extracted from optimized
representatives. The proof uses direct separation of the actual triangles.

The rim order test for the first fourteen stars used the angle of
the horizontal projection minus ωz. This measures position in a frame
moving with the slow twist. To reach type 43 we replaced it by

    arg(x + iy) − ωz − β log r,       r = √(x² + y²),       β = −0.14.

The level lines at fixed height are logarithmic spirals. The optimizer
encourages this angle to increase along every oriented rim segment by
testing the derivative at both ends, and checks winding after tripling
the angle. This permits more movement in the radial direction. Only the
direct triangle checks certify the result.

**A false positive with all 34 stars.** Dropping the rim order test let
the optimizer meet the length equations and normal inequalities even
at full width five. It also folded the interior through itself. Run
`python3 -S crossing.py` to check the [rejected record](crossing.json)
separately. With all indices zero the edge 32–20 pierces face 14,41,42.
The signed volumes at the two endpoints have opposite strict signs.
The three oriented volumes of the line with successive face edges are
strictly of one sign, so the point of intersection has three positive
barycentric coordinates. This rules out that fit only.

The rise in each record is a construction parameter. The [width bounds](obstruction.md) apply under additional
projection hypotheses. We have no optimal pitch bound. Successively wider strips at different rises alone would not
give an infinite-width limit. For example, if h tends to zero, spine
vertices three indices apart coalesce. An infinite construction needs
control of separation on every previously built finite patch.

### Continuing the search

With NumPy and CasADi (including IPOPT) installed, try

    OPENBLAS_NUM_THREADS=1 python3 grow.py trial.json --seed 71 --passes 2

The default start is the partial fifth band. Use `--beta 0` to try radial ordering,
`--rise 1/1000` to
try a new rise or `--only 21 22` to restrict the proposed stars. The
fit can move the old vertices. If the search accepts a change, it
rebuilds the exact choices and checks all pairs before writing a new
file. A failed search is inconclusive. Replay a saved result with
`python3 -S check.py trial.json`. The optional [viewer exporter](view.py)
uses rounded positions solely for display.

## Local reversals are possible

Run `python3 -S reverse.py` for three more exact embeddings obtained by
replacing one guide in each record. The [necessary reversal](obstruction.md)
concerns the orientation of the projection U. This sign can actually
change on these strips. Each replacement moves two vertex types at every
step, leaving the rise, topology and all completed stars unchanged.

| Fit | Types moved | Face number (from zero) | Fraction of that face where J < 0 |
| --- | --- | ---: | ---: |
| Three rings | 19, 20 | 28 | 100% |
| Four rings | 53, 54 | 75 | 0.0912417% to 0.0912418% |
| Four and partial fifth | 87, 88 | 118 | 0.0033481% to 0.0033482% |

The [checker](reverse.py) replays the entire embedding test on each
replacement. It also encloses the three Jacobian signs on every noncentral
face, using the oriented cross product in place of the unit normal.
The common positive scaling cancels in area ratios. All other noncentral
faces have strictly positive sign throughout. With one negative corner
of value −b and two positive corners of values a,c, the negative region
is a triangle with area fraction b²/((a+b)(c+b)) by affine interpolation.
The fractions refer to area on the unit triangle before projection.

These three pairs are separate poses. The [18-star refit](pulse.md)
has a certified continuous motion along the strip. Repeating reversals
in successively deeper bands remains open.
