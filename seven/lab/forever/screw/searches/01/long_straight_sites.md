# A choice at 124 controls the next layer

30 December 2026 · [Parent strip and edge repairs](long_straight6.md) · [Five local changes](long_straight_sites.json) · [Transition checker](long_straight_sites.py) · [Seventh-band inputs](long_straight7.json) · [Seventh-band checker](long_straight7.py)

**With the same first four levels, all 89 sixth-band edge triangles and 43 full stars per height can coexist on each side.** At every height independently one can choose between two completions at 124. They separate the two possible positions of vertex 325 by more than 1.68. The choice determines whether the next band can complete four or five consecutive stars of a specified segment, with no loss of the 43. The positive placements work for every doubly infinite binary sequence.

This is on the straight strip. The construction still has 46 incomplete fifth-level stars per side per height. The seventh-band work is localized to one segment. There is no general rule for the entire boundary yet.

Run here with Python 3.10+ and assertions enabled after the [sixth-band checks](long_straight6.md).

```
python3 -BS long_straight_sites.py
python3 -BS long_straight7.py
```

## Five more stars

Start with the 38-star fit in the last section of the parent note. Drop private vertices of its incomplete stars. This preserves every edge triangle and every complete star. At each of the following five centers, state 0 is that baseline. A positive state chooses the corresponding replacement list in the input, numbered from 1. An entry changes a guide or a sphere-intersection sign. Rebuild its dependent points too. Each positive state adds the indicated star while keeping all 38. Some choices change fifth-level vertices, all leave levels zero through four fixed.

The following table is an **if and only if** rule within these lists. The last column gives the forbidden ordered pairs of states at height m followed by height m+1. All other transitions work, with no further constraints between different centers or at greater offsets.

| Star | States | Forbidden transitions |
|---:|---|---|
| 85 | 0, 1 | 1 → 0 |
| 91 | 0, 1, 2 | 0 → 1 and 2 → 1 |
| 104 | 0, 1, 2 | 2 → 0 and 2 → 1 |
| 113 | 0, 1 | None |
| 124 | 0, 1, 2 | 0 → 2 |

Thus, for example, choosing state 1 at 85 propagates the same choice upward for this family. The initial fit 1 at 91 forces the same choice downward. A separate fit 2 at 91 permits arbitrary alternation with 0. The discovery search found it by testing candidate faces against the earlier placement one or more translates away while refitting the local star.

### Verification

All new coordinates use the [same exact constructions](long_straight.md#3-coordinates-and-verification) with guide denominator 10⁹. The checker starts by propagating each replacement's label through the parent lists. A present vertex can depend on only one of the choices, at its own height. The same holds for every face. Consequently, its coordinates for any assignment are obtained by using just the designated local fit. Every new private path is absent in state 0 and complete in each positive state. The populations of vertex types under the five choices in table order are 6, 11, 16, 9 and 6.

There are 497 face variants. For each of the six forbidden transitions the checker finds a strict piercing of two disjointly labeled triangles and prints the witness. To test sufficiency, it discards only inconsistent assignments at the same height and the six forbidden ordered transitions at offset one. Through offset three this leaves 860,867 pair comparisons. Each of the 10,099 overlapping padded boxes passes the exact plane test. Larger offsets are separated by height. All points off the starting line have positive y, permitting independent use of the reflected construction on the opposite side.

## Four or five stars in the seventh band

Fix state 1 at 85, 91, 104 and 113. At 124 use either 1 or 2. All transitions between these two states are allowed. The squared separation of the two positions of vertex 325 exceeds (168/100)² by direct interval evaluation.

The adjacent completed parents 123 and 124 give the following five consecutive sixth-level boundary vertices in order.

    322   323   199   324   325

Vertex 199 is the common edge tip. The other four are private children of the two parents. For state 1 the new record completes the first four by adding seventh-level triangles. For state 2 it completes all five. The two resulting one-sided blocks have 418 and 422 triangles per height. The final check includes **all** their faces, so it also tests new faces against older triangles in the other state one or more steps away. This matters because a fit passing both constant-state tests can still cross at a change of state.

As before, each face depends on at most the choice at one height. The resulting 446 variants give 496,395 compatible pair checks through offset two. Of these, 8,191 have overlapping padded boxes and pass the separating-plane test. This verifies the construction for arbitrary binary sequences, including nonperiodic ones.

### Why the distinction is forced

In state 1 even the triangle on edge (325,200) with required new tip 525 is impossible. Delete the entire seventh band before testing. The old apex over this edge is 124. The [rational semicircle test](long_28.md) rules out the entire circle of possible new tips by eight strict and one paired piercing tests. The old position itself is forbidden by injectivity. The checker uses a coordinate allowance of 1/1000 for each retained position conditional on the old unit constraints. Every witness is a genuine face through level six. Whenever a witness uses a different height it has no dependence on the choice at that height. In particular changing the neighboring states cannot reverse the exclusion.

This gives a local decision that matters a layer later even when exactly the same 43 parents are complete. For further growth the next test is the thirteen consecutive children between the ends of the five-star run in state 2. There are nine private children and four shared tips. Determine which can be completed, then try to retain the favorable choices when rebuilding the seven-link paths underneath them.

## First eighth-band checks

Take state 2 at 124 at **every** height with the seven-band geometry above. The thirteen children in order are

    843 844 521 845 846 522 847 523 848 849 524 850 851.

The [eighth-band replay](long_straight8.py) checks [nine separate witnesses](long_straight8.json) with `python3 -BS long_straight8.py`. Each keeps all previous faces, adds the star of one listed child at every height and repeats the exact length and all-pairs tests on the whole positive side. Every new vertex stays at positive y. The four children **522, 523, 524, 850** remain undecided. A failed proposal search gives no exclusion. The nine witnesses also make separate choices of shared tips. Their simultaneous compatibility remains open.

For 522, 523 and 524 the old three-face sectors each leave two new edge tips and one private tip. For 850 the two old faces leave two private tips. The next test is a free-tip certificate or a positive guide on these four, followed by a joint refit of the shared tips. The patch of five consecutive parents is small enough to compare alternate seventh-band fits directly.
