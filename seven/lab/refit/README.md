# Growing disk 1094 beyond the refit

This directory records search results beyond the [2,007-face draft](../../papers/p3/README.md).
The numbers below count faces of the canonical six-ring disk. Another 635 faces lie outside it.
The finite frame retains 69 return loops and 12 boundary components. The full problem is open.

| Placement | Through six | In ring six | Missing | Complete fifth-rim fans |
| --- | ---: | ---: | ---: | ---: |
| Paper 3 | 2,007 | 1,160 | 233 | 233 |
| First extension | 2,012 | 1,165 | 228 | 238 |
| Second extension | 2,017 | 1,170 | 223 | 243 |
| Third extension | 2,022 | 1,175 | 218 | 248 |
| Fourth extension | 2,046 | 1,199 | 194 | 250 |
| Fifth extension | 2,058 | 1,211 | 182 | 250 |
| Sixth extension | 2,065 | 1,218 | 175 | 251 |
| [Anchor refit](growth/README.md) | 2,085 | 1,238 | 155 | 268 |
| [Closing 409](passage/README.md) | 2,103 | 1,256 | 137 | 269 |
| [Growing 410](passage/README.md) | 2,105 | 1,258 | 135 | 269 |
| [Six new tips](rim/README.md) | 2,111 | 1,264 | 129 | 269 |
| [Site 262](rim/README.md) | 2,112 | 1,265 | 128 | 269 |

The [full rim viewer](../../frame/index.html) compares all 385 fifth-rim
sites. **Latest gains** opens the new triangle at 262. **Test 251** shows two
unavoidable intersections near this placement. The [latest note](rim/README.md)
gives the position-only argument and the replay. [Movement bounds](rim/README.md#how-far-must-the-sheet-move)
show why a full sixth ring requires a wider refit.

The [2,105-face comparison](passage/compare.html) covers all 20 gains since the
anchor refit. Use **Grow 410** for the fold test or **Test 251** for the
earlier corner test. The [proof note](passage/README.md) gives the two integer
checks and the movement required in 26 disjoint groups of vertices.

The [anchor refit](growth/README.md) has its own witness, replay and
[interactive comparison](growth/compare.html). It closes 17 of the gaps
studied below and adds three further faces at 409. The files and instructions
in this directory still describe the 2,065-face checkpoint.

Open [compare.html](compare.html) in a browser after downloading it. The file works
offline. It compares all 385 fans with the paper. The squares follow the fifth
rim in cyclic order. Use the filters to find newly completed fans, partial gains
or one-face gaps. A triangle can contribute to two of the displayed fans.
The number in each filter counts sites. The viewer starts at 447. Select 557
to see the distance between 342 and 1968 grow from about 0.104 to a unit edge.

### How far must this placement move?

The [frontier note](FRONTIER.md) gives the geometric argument for 13 disjoint
pairs, the obstruction to an exposed next face, and two tests that allow every
terminal tip to move. The [face table](frontier.csv) covers the 175 missing
faces. The [anchor table](anchors.csv) lists all 82 one-face gaps. The two
tables, their [integer verifier](frontier.py) and its [output](frontier.txt)
use the 2,065-face witness. The projection-dependent results assume the same
orientation and single-turn conditions as the paper.

## Changes

The first search adjusted neighborhoods around 267, 327, 342 and 463. Adding both
triangles at 342 also completed 557. The five new faces use the existing vertex IDs.
A simultaneous refit changes positions and velocities. All earlier oriented faces
remain in their original order. No continuous deformation between fits is asserted.

The second search widened the moving neighborhoods. It completed fans at 266, 352,
356, 448 and 472. The faces of the first extension are the first 2,647 in this
file. Its coordinates and transcript are preserved in Git history. The fits share
a combinatorial prefix. Each has its own positions and transverse field.

The third search completed 343, 345, 349, 382 and 516. The new triangle
(345, 2081, 876) brings the number of old geometric exclusions now closed to seven
of 21. The fixed-disk exclusion at 345 is still valid for that earlier geometry.
The third witness has 2,041 vertices, 4,766 edges and 2,657 faces.

The fourth extension closed 332 and 538 and attached 22 triangles with fresh
vertices. The fifth added another 12, all with fresh vertices. These 34 additions
grow the disk without completing any further fans. At 2,058 the frame has 2,075
vertices, 4,836 edges and 2,693 faces. Of 79 one-face openings the closest chord
to one is at 403, approximately 1.007999.

The sixth extension closes 371 with (604, 1928, 371) and introduces six fresh
vertices. The placement has 2,081 vertices, 4,849 edges and 2,700 faces.
The integer tests cover 3,643,650 triangle pairs. Of the 82 one-face gaps,
74 have one eligible terminal tip and eight have two. None can close by moving
only those tips with the other positions and transverse velocities fixed.

## Comparing vertex numbers

A face in `frame.json` indexes rows of the coordinate arrays. Use `ids[row]` to
get the stable search ID shown in the viewer, transcript and descriptions here.
The two numberings agree through vertex 1974. When a new site is inserted, later
rows can shift. The checker translates the entire oriented face list to stable IDs
before comparing it with the draft. It also checks a compact copy of each prefix
for the stated new vertices, complete fans and boundary components. These prefix
checks concern the combinatorics. The geometry check uses the entire latest fit.

## How the candidates were found

For each open site, add its missing canonical faces as a trial, starting from the
endpoints of the gap. Expand a movable set by graph distance. Iteratively drop
vertices with more than three neighbors outside that set. Perturb the movable
coordinates and normalized velocities, then fit unit lengths and their linearized
equations with penalties for collisions and wrongly oriented corners. Enlarge
the set between solves. The second and third searches used radii 4–6 and 5–7, respectively.

Starting with the fourth fit, also try one new triangle on each eligible boundary
edge. Sample the circle of radius √3/2 around the edge midpoint. Rank starting
positions by the signed corner determinants and the angular room left at both
endpoints. Give the new tip an initial velocity using the edge motion and a normal
component. Allow neighboring vertices to move during fitting. Two candidate faces
may require the same new vertex. Use at most one such proposal per vertex in a
batch and recheck all constraints after merging.

To find the closing triangle at 371, seed the local solve with a different seven-ray
fan. Blend the projected angular gaps with a random partition of a full turn,
perturb the ray heights, and give the two gap endpoints more freedom than the
other rays. This only sets starting values. Some starts satisfy the edge
equations but give an adjacent fan a second turn. Discard such results.

To merge candidates, take the union of their added faces in canonical order. Where
patches overlap, start with the proposal that moved the shared vertex most, counting
position and relative velocity change. Refit the entire frame, checking for extra
turns of the projected fans after each pass. This is a heuristic, and the files here
start from the successful numerical fit. They do not replay the randomized trials.

## A separate start from two five-ring disks

Claude’s [two disks with more room](bridges/README.md) carry 31 and 33
bridges. The smallest normal margin and shortest gap remain on each
original disk. The [bridge viewer](../../frame/bridges.html) shows each
strip in place and separately with its attachment edges.

## Replay

Run these commands here using Python 3.10 or later with assertions enabled.

    python3 -S ../../papers/p3/test/package.py --replay
    python3 -S check.py > replay.txt
    diff -u run.txt replay.txt
    python3 -S frontier.py > frontier-replay.txt
    diff -u frontier.txt frontier-replay.txt
    python3 -S build.py --check

The first command checks the archived inputs and the earlier two witnesses. The second
checks this directory's [integer witness](frame.json) against the paper's face list and
disk construction. It checks the collapse, cut labels, inverse bound, length and
tangency errors, projected fan orientation, fold derivative, all face pairs and the
remaining one-face gaps. The [transcript](run.txt) lists the new faces and measurements.
The initial exclusion test in `check.py` fixes the rest of the frame and
releases only eligible terminal tips. The separate `frontier.py` replay broadens
that test and verifies the two tables. A larger refit can change these conclusions.

The inverse bound depends on the order in which vertices of degree at most three
are removed. On the third fit, breaking ties in ascending ID order gave a bound
of 28,317,538,416,481,735. For that fit, reversing the order after the central star gives
861,037,052,960,706, below the same threshold of 10¹⁶ as in the paper. This is
a relabeling for the geometry check only. It fixes vertices 0 through 7, including
the two opposite corners of the measured fold.

Run `python3 -S build.py` to regenerate the comparison. The optional
`python3 test_viewer.py` exercises it at two widths with Playwright and Chromium.

For an optional reconstruction from [the fitted model](candidate.npz), use NumPy and SciPy.
Run the following from a disposable copy of the checkout. The first command writes frame.json.

    OPENBLAS_NUM_THREADS=1 python3 ../../papers/p3/reconstruct.py
    python3 -S check.py

The exact tests use only the standard library. Floating point searches suggest candidates.
The arguments for passing to exact placements and separating arbitrarily close returns
are in Sections 4–6 of [the paper](../../papers/p3/paper.pdf) and await independent review.
