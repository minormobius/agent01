# Growing disk 1094 beyond the refit

This directory records search results beyond the [2,007-face draft](../../papers/p3/README.md).
The numbers below count faces of the canonical six-ring disk. Another 635 faces lie outside it.
The finite frame retains 69 return loops and 12 boundary components. The full problem is open.

| Placement | Through six | In ring six | Missing | Complete fifth-rim fans |
| --- | ---: | ---: | ---: | ---: |
| Paper 3 | 2,007 | 1,160 | 233 | 233 |
| First extension | 2,012 | 1,165 | 228 | 238 |
| Second extension | 2,017 | 1,170 | 223 | 243 |
| Third extension | **2,022** | **1,175** | **218** | **248** |

Open [compare.html](compare.html) in a browser after downloading it. The file works
offline. It compares all 15 newly completed fans with the paper and includes site
403 as an open case. The first example, 557, shows what happens when the gap
between 342 and 1968 grows from about 0.104 to a unit edge.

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
(345, 2024, 876) brings the number of old geometric exclusions now closed to seven
of 21. The fixed-disk exclusion at 345 is still valid for that earlier geometry.
The latest witness has 2,041 vertices, 4,766 edges and 2,657 faces. Among the 62
remaining six-face fans, the chord at 403 is closest to a unit edge at about 1.000968.

## How the candidates were found

For each open site, add its missing canonical faces as a trial, starting from the
endpoints of the gap. Expand a movable set by graph distance. Iteratively drop
vertices with more than three neighbors outside that set. Perturb the movable
coordinates and normalized velocities, then fit unit lengths and their linearized
equations with penalties for collisions and wrongly oriented corners. Enlarge
the set between solves. The last two searches used radii 4–6 and 5–7, respectively.

To merge candidates, take the union of their added faces in canonical order. Where
patches overlap, start with the proposal that moved the shared vertex most, counting
position and relative velocity change. Refit the entire frame, checking for extra
turns of the projected fans after each pass. This is a heuristic, and the files here
start from the successful numerical fit. They do not replay the randomized trials.

## Replay

Run these commands here using Python 3.10 or later with assertions enabled.

    python3 -S ../../papers/p3/test/package.py --replay
    python3 -S check.py > replay.txt
    diff -u run.txt replay.txt
    python3 -S build.py --check

The first command checks the archived inputs and the earlier two witnesses. The second
checks this directory's [integer witness](frame.json) against the paper's face list and
disk construction. It checks the collapse, cut labels, inverse bound, length and
tangency errors, projected fan orientation, fold derivative, all face pairs and the
remaining one-face gaps. The [transcript](run.txt) lists the new faces and measurements.
The exclusion test fixes the rest of the frame and releases only eligible terminal tips.
It says nothing about the success of a larger refit.

The inverse bound depends on the order in which vertices of degree at most three
are removed. On the third fit, breaking ties in ascending ID order gave a bound
of 28,317,538,416,481,735. Reversing the order after the central star gives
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
