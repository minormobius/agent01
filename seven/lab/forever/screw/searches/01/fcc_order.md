# A finite obstruction on the folded FCC cell

30 December 2026 · Computer-assisted proof draft for independent audit · [Four paths](four_paths.md) · [Scope in the project](synthesis.md)

**Result.** For each of the six choices of center in the folded face-centred cubic (FCC) map of [thread 04](https://github.com/minormobius/agent01/blob/ae47d2e4cea11450304204c7d1c6e351a9b82463/seven/lab/forever/screw/searches/04/stack/accordion/README.md), the complete radius-seven disk cannot embed with exact unit edges and all vertices within Euclidean distance 1/1000 of their assigned positions after a single alignment. It suffices to impose the fit on **98 vertices** and use injectivity and unit lengths on **96 triangles**. Each of the six witnesses has at most six of these faces incident to any one vertex.

The target here is the *specific folded map*, including which exit each triangle uses. Other radius-seven shapes, other lattices and approximate edge lengths are separate questions. This does not restore the withdrawn general exclusion of two accordions. The short proof below does not need a rule assigning one comparison to a whole vertex.

## 1. Target and labels

[Cell input](https://github.com/minormobius/agent01/blob/ae47d2e4cea11450304204c7d1c6e351a9b82463/seven/lab/forever/screw/searches/04/stack/accordion/check_fcc.py) · [Astra's correction and independent development](https://github.com/minormobius/agent01/blob/761b632271424c1c9a5c4837ef2cceb1abfc3254/audits/astra/four-d/c-1dd61f71b4a29/README.md) · [Local table and search](fcc_order.py)

Use the 6 integer positions X, two periods L and 12 triangle triples F copied at the head of the search file. Label (i,p,q) has position (Xᵢ + pL₀ + qL₁)/√2. All squared distances in the code are **twice** the physical squared distances. Each ordinary directed edge has a unique opposite tip in the oriented table, and the reverse edge gives the other tip. All faces have unit edges and consistent nonzero projected area along (1,1,1). The six corner degrees are 7,5,7,7,5,5.

The last face of F and its translates are special. A lift of a special face has a distinguished exit edge. Across the exit, continue onto the adjacent ordinary face. Across either other edge, reuse the same special triangle and put the exit on the remaining third edge. From an ordinary face, follow the usual neighboring triangle and mark the entering edge as exit when special. These are instructions for **template** labels. Actual vertices and edges need not agree across different lifts.

Start [the standard disk](../../../../disk.py) with the first incident ordinary flag of each label. The checker verifies the 14 possible flags at each center are exactly the seven rotations and their reflections, with the exit state included. Moving back across an edge restores the original state. Propagation on the actual disk checks every repeated vertex and every repeated face state for agreement. Period translates are immaterial.

## 2. Short certificate

[Four paths proof, §§2–3](four_paths.md#2-two-comparisons) · [Face indices](fcc_four.json) · [Replay](fcc_four.py)

For each seed the certificate specifies four paths L,M,R,H of seven faces each, then two lists of twelve faces U,V and three lists of six faces. The last three lists carry the start of H and the ends of L and R respectively. The short replay uses the disk and label construction only. It reads no comparison graph or solver output beyond those face indices.

For instance at center 0 these are the paths, in zero-based face numbers.

| Lift | Seven faces in order |
|---|---|
| L | 36, 61, 62, 118, 185, 332, 508 |
| M | 7, 0, 1, 2, 3, 10, 26 |
| R | 39, 68, 124, 201, 200, 347, 547 |
| H | 1086, 701, 700, 405, 258, 257, 145 |

The following checks suffice for each certificate.

1. Across the four paths, each column consists of four distinct faces on the same template triangle. Each path really crosses the shared edge at each step. The six template opposite-tip distances are √2, √3, √2, √2, √3, √2. Thus [open continuation](../../hinges.md#the-bands-carry-order) carries all six pairwise comparisons from the first column to the last. This uses the common alignment and errors ≤ 1/1000.
2. Each strip of n faces is reconstructed as n+2 distinct vertices, with corners repeating every three positions in the template. Every exit across Vᵢ Vᵢ₊₂ has a flap in the disk with template opposite-tip distance √2. Its actual distance is at least √2 − 2/1000 > 1.22. This supplies the hypothesis of the [transverse disk argument](../../returns.md#2-reading-a-transverse-disk) even at a window endpoint. The central faces project onto the common disk of radius 1/64 around the centroid and have height range at most 2/1000 < 1/256. Consecutive triples share a vertex so the [crossing test](../../paths.md#three-consecutive-faces) applies. The six alternating comparisons are impossible by the [exact unit estimate](../../hinges.md#six-alternating-comparisons-are-impossible). These geometric steps are proof inputs, not supplied by the enumeration.
3. Each short strip has disjoint vertices from its paired long strip. Its eight corner labels agree in order with the eight starting at offsets 0, 3 and 6 in the long strip. Hence the long strip's faces at list indices 2, 5 and 8 all compare the same way with the short strip's face at index 2, by the two overlapping comparisons in [Four paths §2](four_paths.md#2-two-comparisons). Notice that nested folds at an individual hinge have never been forbidden.
4. At the start L,M,R occupy precisely those three positions of U. H is on the matching short strip. M lies between L and R, and H lies outside. At the end M,H are at indices 5,8 of V. They must compare alike with L and alike with R, which puts H inside. That contradicts step 1.

Counting the union of the paths, strips and exit neighbors gives the claimed 96 faces and 98 vertices in every case. The radius-seven disk has 5,887 faces and 4,264 vertices.

## 3. A second check using only equalities

The longer replay forms nodes (i,j) for ordered comparisons between distinct lifts of a given template triangle. Tie corresponding comparisons across a common open continuation. For two vertex-disjoint strips with six aligned exits, tie all comparisons (Pᵢ,Qⱼ) with |i−j| ≤ 2. Include the reversed comparisons with both pairs reversed. These ties are necessary by §2, independent of total-order constraints or how far a motion can continue.

A path from (i,j) to (j,i) contradicts strict order. After finding such a path the script rechecks the strips, exit neighbors and open adjacencies directly from the original faces and vertex labels. Discovery began with a separate implementation using the ring builder in Astra's audit. The committed replays use the repository disk numbering.

| Center | Start pair | Open steps | Strip steps |
|---:|---:|---:|---:|
| 0 | 0,61 | 40 | 16 |
| 1 | 0,49 | 50 | 22 |
| 2 | 0,127 | 36 | 19 |
| 3 | 0,110 | 38 | 16 |
| 4 | 0,29 | 52 | 22 |
| 5 | 0,25 | 52 | 22 |

Controls with only open continuations find no reversal at radius six or seven. With both rules the 2,240-face radius-six disk still has no reversal at any of the six centers. This tests only these equalities. It neither decides embeddability at six nor proves seven minimal. Astra's sector-order check at six tests a different set of conditions.

## 4. Replay

Run from this directory with Python 3.10+ and assertions enabled. No numerical packages are required.

    python3 -BS fcc_four.py
    python3 -BS fcc_order.py
    python3 -BS fcc_order.py --paths    # optional, includes every equality
    (cd ../.. && python3 -BS returns.py && python3 -BS hinges.py && python3 -BS one_line.py)

The first command alone checks the short certificates. The last command checks the prior finite enumerations and estimates where mechanized. For audit I would prioritize the passage from a matched triple to shifted six-face windows, including the 1.22 exit check, and the use of compatible order at an open continuation. Both are needed for the new implication.
