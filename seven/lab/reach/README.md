# A million unit triangles in ordinary space

27 December 2026 · Finite construction · Independent audit pending

[Rotate the sheet and replay growth](https://proofs.mino.mobi/seven/explore/reach.html)

**Claim.** A finite disk subcomplex of the simply connected {3,7} triangulation
admits an embedding in three dimensions with straight unit equilateral faces
and the following counts.

| Vertices | Edges | Triangles | Vertices with all seven triangles |
| ---: | ---: | ---: | ---: |
| 808,242 | 1,856,545 | 1,048,304 | 240,064 |

The disk is topological. Its largest complete combinatorial ball has radius
**seven**, even when the center may be chosen anywhere. Some branches reach
ring 43. This leaves the infinite exact unit question open.

## What grew and where it stopped

Start at the [13,266-face hinged patch](../sheets/hinged_8.json)
from [the earlier construction](https://github.com/minormobius/agent01/blob/71a4cb031b8d9f099bd405084427fe0b88be7163/seven/lab/CONTINUATION.md).
During the search, freeze the old points. Walk the newest ring in a shuffled
order, attempt whole stars and skip failures. Stop on a pass with no successes
or after crossing a face or layer limit.

The main run stopped on its first pass above a million triangles. Pass 43
closed 16,411 of 34,877 eligible stars. The newest ring is split into 9,257
paths of at most 26 edges each. Another 36,857 sites qualify for an attempt.
Eligibility says nothing about feasibility. The sum of the original pass
timings was about 106 seconds, excluding serialization, pauses and proof.

For a measure of **depth**, count vertices at least r graph edges from any
vertex with an incomplete star. These are exactly the centers with r complete
rings. Inductively, to grow a complete ball one needs all stars through
distance r−1. Every edge out of a complete star is present, so a shorter
route through missing faces would already encounter an incomplete star.
Equivalently, start with all vertices, retain only complete stars, then
repeatedly remove vertices with a neighbor outside the surviving set.

| Minimum distance r | Seed | After pass 43 |
| ---: | ---: | ---: |
| 0 | 9,830 | 808,242 |
| 1 | 3,438 | 240,064 |
| 2 | 878 | 5,371 |
| 3 | 244 | 244 |
| 4 | 85 | 85 |
| 5 | 29 | 29 |
| 6 | 8 | 8 |
| 7 | 1 | 1 |
| 8 | 0 | 0 |

Completion is monotone under these attachments. **No new center obtained
three full rings** in the entire run. The original center is still the only
one with seven. Of all vertices, 802,871 are on the boundary or next to it.
The checker peels the graph. A separate breadth-first search in
[summary.py](summary.py) gives the same counts.

The seed leaves 826 gaps on ring eight. For the 309 gaps needing two
triangles, [fixed_fans.py](../fixed_fans.py) excludes every closure with the
old points fixed. In 72 cases the tip chord exceeds √3. In the other 237,
both possible completions intersect old faces. The checker encloses the
formula below using outward-rounded intervals and requires a strict
segment-through-triangle crossing by orientation signs. The seed's Newton
centers are unchanged in the larger proof, whose correction cube is smaller.
The same exclusions therefore apply here. This argument does not classify
the 517 gaps needing three triangles or forbid moving the seed.

### Targets for a third ring

For a center with two complete rings, enumerate every distinct unfinished
vertex at distance two. Completing precisely those stars is necessary and
sufficient to give the center a third ring. The same 45 centers lack just
one star before and after growth. Among vertices added after the seed, nine
centers lack two. These are zero-based vertex IDs in the witness.

| Center | Unfinished vertices | Faces needed at each | Exclusions with old vertices fixed |
| ---: | --- | --- | --- |
| 59334 | 64445, 81157 | 2, 3 | 64445 fails by angle |
| 112645 | 106693, 115888 | 3, 4 | open |
| 214977 | 255525, 266732 | 3, 3 | open |
| 218847 | 230282, 270198 | 2, 3 | both choices at 230282 cross |
| 362321 | 405359, 419079 | 3, 4 | open |
| 385844 | 454767, 461658 | 3, 3 | open |
| 417405 | 417404, 443953 | 2, 2 | both choices at each vertex cross |
| 638182 | 717459, 726566 | 2, 3 | one choice at 717459 crosses |
| 642432 | 692528, 726956 | 3, 3 | open |

Run `node targets.mjs` to enumerate the targets from the viewer's integer
triangle indices. Only full stars are traversed, so reading the next neighbor
in each oriented incident face enumerates all seven neighbors. After the
full proof run `python3 -S blockers.py` to test the two-face gaps using the
proof witness. For each endpoint and blocker, its full set of earlier
dependencies reproduces the same Newton center as the complete computation.
The script uses the interval tests of the seed check. Face IDs 525237 and
566870 cut the two choices at 417404. Faces 640578 and 540956 cut the two
at 443953. Thus even the smallest repair, around 417405, requires moving
old vertices. The open entries carry no claim of feasibility.

**Next experiment.** Start at 638182. One of its two-step choices survives
the listed exclusions. Test the other gap jointly with it and refit their
neighborhood as needed. Measure depth gains and retained stars before
rewarding added faces.

## How the grower works

[advance.py](advance.py) schedules a local search in [front.cpp](front.cpp).
At an eligible rim vertex v, the incident triangles form a fan of size two
or three. Its two exposed rim edges each need one new equilateral triangle.
An unused edge admits a circle of possible tips. An edge already used by an
adjacent successful job inherits its tip. Try a randomly phased set of angles
on each free circle, screen for collisions and sample pairs of tips.

Between the tips we need three or two unit steps on the unit sphere at v.
For three steps, sample the first direction after the left tip. For the
remaining two steps write P and R for the current and target unit directions,
h = P · R. A middle direction must have dot product 1/2 with each. For
nonparallel directions the two candidates are

    m = (P + R) / (2(1 + h))
    u = m ± sqrt(1 − |m|²) (P × R) / |P × R|.

Test both signs when possible. Keep the first passing fan. The numerical
screen skips degeneracies, may miss placements and never serves as proof.

The [24 comparison trials](budgets.csv) used seeds 1 through 8 at each
setting, stopping at pass 24 or earlier on extinction. Success at 24 means
at least one new star on that pass. The three budget entries are angles per
free tip, pairs sampled and turns tried for the longer fan.

| Budget | Successes at 24 | Stars added at 24 | Total faces at stop |
| --- | ---: | ---: | ---: |
| 1 / 1 / 1 | 0 of 8 | 0 | 14,097–14,250 |
| 2 / 1 / 1 | 5 of 8 | 0–10 | 16,531–17,251 |
| 4 / 2 / 2 | 8 of 8 | 2,454–2,622 | 103,356–108,430 |

The smallest budget died on passes 14–19. These are numerical controls.
They locate a change in this algorithm's behavior, with several parameters
varying together. Only the main run (seed 71, budget 12 / 7 / 3) is the
subject of the million-face certificate.

## Computer-assisted proof

### Abstract disk

[check.py](check.py) starts by matching the seed to [disk.py](../disk.py).
It contains the first seven rings, a triangle on each of the 2,639 rim edges
and all the remaining triangles at 1,813 selected rim vertices. It uses the
canonical order with unused IDs removed.

Thereafter only interior vertices of the newest ring paths are eligible.
They have both ring neighbors and the full inward fan of the abstract
tiling. The checker derives the possible jobs and checks a sorted subset
of distinct eligible IDs. For each touched edge, attach a triangle with a
fresh apex once. Then at each selected vertex attach a fan along the two
consecutive exposed edges to those apices, with fresh internal link vertices.
Each attachment replaces a boundary arc of a disk by another simple arc.
Adjacent jobs use the same apex on their common edge. These are precisely
the corresponding operations of the complete ring construction restricted
to the chosen sites. Thus the new ring paths remain subpaths of the universal
ring, with no other identifications. Every new edge has a new endpoint.
The checker orders shared apices before private vertices, counts earlier
neighbors, checks star counts and verifies V − E + F = 1.

### Simultaneous exact lengths

The seed decimals and [binary64 search output](reach.bin) select starting
points. [patch_exact.py](../patch_exact.py) computes rational centers p with
denominator Q = 10¹⁰⁰ by eight rounded Newton updates per new vertex in
order. All subsequent bounds use integers. Write

    Fᵢⱼ(p) = (|pᵢ − pⱼ|² − 1) / 2,    A = DF(p).

Use the sup norm on equations and coordinates. A right inverse L of A is
obtained by setting the first displacement to zero and solving in order

    (pᵢ − pⱼ) · hᵢ = rᵢⱼ + (pᵢ − pⱼ) · hⱼ

for the one to three earlier neighbors j of i. The denominators of the
local right inverses are checked nonzero. The formulas use a scaled edge
for one row, its two dual vectors in the row plane for two rows, and
cofactors for three. For unit-bounded r the checker propagates absolute
coordinate bounds by summing absolute products and rounding up.

The resulting bound B on ‖L‖∞ is below 7.58 × 10⁴³. The maximum absolute
squared-length error E is below 3.38 × 10⁻¹⁰⁰. In the closed coordinate
cube of radius ρ = 10⁻⁵⁰ the nonlinear remainder Nᵢⱼ(h) = |hᵢ − hⱼ|² / 2
is bounded by 6ρ². The checker verifies B(E + 12ρ²) < 2ρ. Consequently
h ↦ −L(F(p) + N(h)) maps this cube continuously into itself. Brouwer gives
a fixed point. Applying A gives F(p + h) = 0. This yields a single exact
placement whose restrictions realize every prefix. The input coordinates
themselves need not be exact.

### Intersection of every pair

[pairs.cpp](pairs.cpp) uses the centers floored to a grid of 10¹⁶ units per
edge. Two grid units of padding in every coordinate cover rounding and the
entire correction cube. Each padded closed face box is inserted into every
unit cell spanned by its endpoint floors. Intersecting boxes share a cell,
including at grid boundaries. A stamp avoids duplicate tests. Disjoint boxes
already separate their triangles.

If two triangles meet beyond their common simplex, cancel the smaller of
the two barycentric weights at each shared label. Equal positive mass
remains on both sides. Renormalization witnesses intersection of two hulls
with disjoint labels. The checker therefore tries every assignment of shared
labels to one side or the other and separates the resulting hulls.

Floating point only proposes a direction. A successful test requires an
integer normal u with strict projection gap greater than 4‖u‖₁ before
padding. Each projection can shift by at most 2‖u‖₁. The input checks bound
each position coordinate by 10¹⁸ and each normal coordinate by 2 × 10¹⁶.
Dot products and differences including padding stay below 1.3 × 10³⁵ in
absolute value, within signed 128-bit arithmetic. A missing direction
fails the check.

Of 549,470,114,056 unordered pairs, the overlapping boxes have counts
7,628,093 / 3,765,630 / 1,288,367 for zero / one / two common vertices.
All assignments passed. Thus the exact faces meet only as prescribed.
The projection diagnostic is specific to overlapping boxes and the tested
subfaces. It gives no uniform clearance for a growing family.

## Replay

From this directory run the following with Python 3.10+ and GNU C++17 with
signed 128-bit integers. No solver or Python packages are needed for proof.
Allow several minutes, a few GB of memory and a writable executable temporary
directory. Keep Python assertions enabled.

```sh
python3 -S check.py --depth 8
python3 -S ../fixed_fans.py
python3 -S check.py
```

The last command should end in `PASS 549470114056 pairs`. For a short
alternative check of the first new pass use
`python3 -S check.py --depth 9 --python-pairs`. The proof record has SHA-256
`fc26c1315dccaba18ff4bb93794f3d079460fcf84afeb004fb9fa3862fcd3502`.
[record.py](record.py) documents the little-endian encoding. The smaller
file in the web viewer rounds positions to 1/700 of an edge for display.

To repeat the search use a fresh directory, NumPy and the same seed. SciPy
is only needed for the last command. The original environment used Python
3.12, NumPy 2.3.5 and GCC 14.2. Floating search paths may vary by platform.

```sh
d=$(mktemp -d)
g++ -O3 -std=c++17 -shared -fPIC front.cpp -o "$d/front.so"
OPENBLAS_NUM_THREADS=1 python3 advance.py "$d/front.so" "$d/run" --budget 12 7 3 --seed 71 --depth 43
python3 -S record.py "$d/run" "$d/trial.bin"
cmp reach.bin "$d/trial.bin"
python3 -S check.py "$d/trial.bin"
python3 summary.py reach.bin "$d/view.bin" "$d/view.json"
```

For the control trials set `--depth 24` and the corresponding budget and
seed from the table, with a fresh run directory for each invocation.
