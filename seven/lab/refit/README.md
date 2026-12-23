# Growing disk 1094 beyond the refit

This directory records search results beyond the [2,007-face draft](../../papers/p3/README.md).
The numbers below count faces of the canonical six-ring disk. Another 635 faces lie outside it.
The finite frame retains 69 return loops and 12 boundary components. The full problem is open.

| Placement | Through six | In ring six | Missing | Complete fifth-rim fans |
| --- | ---: | ---: | ---: | ---: |
| Paper 3 | 2,007 | 1,160 | 233 | 233 |
| First extension | 2,012 | 1,165 | 228 | 238 |
| Second extension | 2,017 | 1,170 | 223 | 243 |

## Changes

The first search adjusted neighborhoods around 267, 327, 342 and 463. Adding both
triangles at 342 also completed 557. The five new faces use the existing vertex IDs.
A simultaneous refit changes positions and velocities. All earlier oriented faces
remain in their original order. No continuous deformation between fits is asserted.

The second search widened the moving neighborhoods. It completed fans at 266, 352,
356, 448 and 472. The faces of the first extension are the first 2,647 in this
file. Its coordinates and transcript are preserved in Git history. The fits share
a combinatorial prefix. Each has its own positions and transverse field.

## Replay

Run these commands here using Python 3.10 or later with assertions enabled.

    python3 -S ../../papers/p3/test/package.py --replay
    python3 -S check.py > replay.txt
    diff -u run.txt replay.txt

The first command checks the archived inputs and the earlier two witnesses. The second
checks this directory's [integer witness](frame.json) against the paper's face list and
disk construction. It checks the collapse, cut labels, inverse bound, length and
tangency errors, projected fan orientation, fold derivative, all face pairs and the
remaining one-face gaps. The [transcript](run.txt) lists the new faces and measurements.
The exclusion test fixes the rest of the frame and releases only eligible terminal tips.
It says nothing about the success of a larger refit.

For an optional reconstruction from [the fitted model](candidate.npz), use NumPy and SciPy.
Run the following from a disposable copy of the checkout. The first command writes frame.json.

    OPENBLAS_NUM_THREADS=1 python3 ../../papers/p3/reconstruct.py
    python3 -S check.py

The exact tests use only the standard library. Floating point searches suggest candidates.
The arguments for passing to exact placements and separating arbitrarily close returns
are in Sections 4–6 of [the paper](../../papers/p3/paper.pdf) and await independent review.
