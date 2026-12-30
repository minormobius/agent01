# Completing the longest possible rim interval, and varying a strip forever

30 December 2026 · [Period-three coordinates and signs](long_phase.json) · [Lifted strip check](long_phase.py) · [Compatibility check](long_words.py) · [One-step improvement](long_rim66.json)

**Exactly 43 consecutive centers can be completed at one screw index on the five inner rings of [rim65](long_rim65.json).** The run starts at 66, reaches 84 after 41 centers, then closes 99 and 65. It recurs every third step. No other length-43 start is possible on this geometry, even for a single occurrence.

The same strip completes **71 of 89** centers at those steps. The other two steps complete 54 and 50. Every rim edge gets its outside unit triangle at every step. There is a separate construction completing **66 at every step**. The upper bound for a single step is [73](long_wall.md).

Each statement fixes the same 144 inner vertex orbits and permits the sixth band to move. A completed center has all seven incident triangles. The constructions are proper injective facewise affine unit placements on strips of finite width. The remaining gaps in the sixth band prevent these from yielding a placement of the entire tiling. Fourteen centers are individually blocked by the fixed inner strip.

## Integer replay

Use Python 3.10 or later with assertions enabled. The first command includes all previous checks needed for the run counts. Omitting `--full` replays the new placement and trusts the previous certificates when counting. The second command checks both uniform strips, the three-step strip and every entry of the compatibility table. The third checks the new one-step strip with a perturbation bound. The fourth establishes the necessary change at 158 described below.

    python3 -BS long_phase.py --full
    python3 -BS long_words.py
    python3 -BS long_66.py
    python3 -BS long_turn158.py

### One shared inner strip

Call the three configurations in the new record A, B and C. Each appends its own sixth-band guides and signs to the same 143 choices following the spine point. R is the original 65-center configuration and E is [the new 66-center one](long_66.py). This naming is local to these five configurations. For E the additional completed center is 121. For A the six additions to R are 68, 92, 99, 103, 121 and 126. A includes all 65 centers completed in R. The outer positions can differ even when the center lists overlap.

| Repeating word | Sixth-band centers per step | Full stars per period | Vertices per period | Faces per period | Last relative period | Face pairs tested |
|---|---|---:|---:|---:|---:|---:|
| R | 65 | 120 | 337 | 457 | 10 | 2,192,686 |
| E | 66 | 121 | 339 | 460 | 10 | 2,221,570 |
| ABC | 71, 54, 50 | 340 | 980 | 1,320 | 3 | 6,097,740 |

The full-star column includes the 55 inner stars per step. The one-step placement E retains injectivity under arbitrary vertex displacements of Euclidean norm at most 4 × 10⁻⁹. This is a sufficient bound on perturbations for the intersection test. Unit lengths are enforced separately in the unperturbed recursive construction.

Use the [inner construction](long_five.md) and the [outside triangles](long_rim.md). Each additional point is constructed either on the unit circle of two anchors or at the signed intersection of three unit spheres. All occurrences of an outer type in one configuration have index zero except for 144. Its edge has endpoints (55,0) and (136,−2), and the fan at 136 uses (144,2). Assign the outside triangle to the 136 end by shifting the triangle two indices. The replay checks every outer label against this convention. Thus **each added point belongs to just one choice of configuration**. The inner points are common. Center 55 remains open in all five configurations.

For period k, translate the faces for residue r by r. Use the lifted label ((t, j mod k), floor(j/k)) for a vertex (t,j), taking the representative at its actual residue and the new screw step to be the kth power. This handles negative indices and the crossing at 144. The replay counts incident faces at each residue. It checks all pairs of lifted faces with the [integer separation test](../../check.py), including shared vertices and edges. The positive screw rise excludes larger offsets.

### All consecutive runs

For length n, count the 89 possible starts on the directed rim. Each start can use its own placement. A negative result excludes even one occurrence in an arbitrary extension of the fixed inner strip.

| Length n | Feasible starts |
|---|---:|
| 1 through 5 | 75, 66, 58, 52, 46 |
| 6 through 10 | 44, 41, 39, 37, 35 |
| 11 through 43 | 44 − n |
| 44 and longer | 0 |

For the upper bound discard starts containing any of the [fourteen blocked centers](long_capacity65.md), both of 71 and 58, or both of 112 and 94. These two pair exclusions are proved [here](long_foldpair.md) and [here](long_wall.md). The only change of index on the directed rim follows 55, already blocked. For the lower bound enumerate the runs actually present in A, B, C and the earlier certified placements. The two sets of starts agree at each length through 44. Longer runs would contain a run of length 44. The question of reaching 43 at **every** index remains open.

## The exact rule for mixing the five configurations

Choose one configuration at each integer along the spine. The table lists all forbidden **positive differences of indices** for an ordered pair. A dash means every positive difference is allowed.

| Earlier ↓ / later → | A | B | C | R | E |
|---|---|---|---|---|---|
| A | 2, 5, 7 | 2, 5 | 7 | 2, 5, 7 | 2, 5, 7 |
| B | 7 | 2, 5, 7 | — | 2, 5, 7 | 2, 5, 7 |
| C | 2, 5 | — | — | 5 | 2, 5 |
| R | 2, 5, 7 | 2, 5 | — | — | 2, 5 |
| E | 2, 5, 7 | 2, 5 | — | 2 | — |

**A bi-infinite sequence works exactly when it avoids the listed differences.** Within a configuration and against all copies of the inner strip, the checks for ABC, R and E suffice. Each pair of outer faces at distinct indices depends only on the ordered pair of configurations and their difference. The screw rise and a common height enclosure bound the differences requiring checks by 10. For the 160 cases, the verifier proves 40 strict segment piercings by the five Cramer signs and separation in all remaining cases, including 7,364 overlapping bounding boxes. A failed separation by itself would leave a case undecided. Shared abstract faces are handled by the same cancellation of common vertex weights as in the periodic check. The finite set of configurations and positive rise give local finiteness in space, including for nonperiodic choices.

Two consequences are useful for extension searches.

1. **Any bi-infinite concatenation of ABC and CBC works.** At indices 0 modulo 3 choose A or C independently. Use B at 1 and C at 2. Checking differences 2, 5 and 7 gives no forbidden pair. This yields uncountably many choices, including nonperiodic ones. The choice varies the partial outer band along the spine. The width remains bounded.
2. **A cannot occur more frequently than one third in this library.** An A at i forces B at i−2 and C at i+2. These two translates of the set of A positions and the set itself are pairwise disjoint. ABC attains the bound. Even including E, each such triple gives 175 completions against 198 for three copies of E. Over N consecutive steps containing m copies of A, the count is at most 66N − 23m + O(1), with the end error accounting for the at most four A positions within two places of the ends. The best asymptotic mean in this library is exactly 66. The bound uses these specific placements and permits improvement by a new placement.

As controls, repeating A, AB or ACB fails the periodic check. BCA and CBC pass. During discovery a numerical screen using two different loaded mesh libraries also missed collisions. All such proposals were discarded. Final acceptance uses only the integer replay.

## Discovery and the next two centers

The one-step search for 99 kept running into triangles two steps away. For the three-step search, keep all old faces at every index and initially keep new faces only at multiples of three, using the convention for 144 above. Start from the 41-center run and transplant the [eight-center witness](long_foldpair.md) from 132 through 65. Fit all new points jointly. This gave 43 and allowed the rest of the original 65-center list to return. Add 126 from the four-center group starting at 124. Transfer the 102, 103, 68 end of the long group starting at 113. This gives 69.

Separate refits for 121 and 92 changed the local folds around 104 and 61, and around 97 and 63 respectively. Combining the larger of the two displacements at each point and relaxing one remaining contact gave 71. Fill the next two steps from R after dropping conflicting fans. Fourteen individual rim tips needed new angles. Local fits restored six more centers in the intervening steps. The stored integer guides reconstruct the final result without the optimizer.

For E transplant from the final A only the outer points of 61, 95, 104, 105, 120, 121. Refit the sixth band against every translate, recover the original inner choices and restore the thirteen unused edge tips from R. The optional commands below use NumPy, SciPy and a C++ compiler for discovery. The second regenerates E and compares the guides before independently checking the result. The third regenerates the three exclusion trees from the next section.

    g++ -std=c++17 -O3 -fPIC -shared long_contact.cpp -o /tmp/long66.so
    OPENBLAS_NUM_THREADS=1 python3 -B long_66.py --refit /tmp/long66.so
    OPENBLAS_NUM_THREADS=1 python3 -B long_turn158_search.py

The individually possible centers absent from A are 58, 71, 96 and 112. Retaining the completed list in A rules out 112 by the conflict with 94. For 73 at one step, even when changing the list, 96, 69 and exactly one of 58 and 71 are necessary. Reaching 72 by adding 96 alone would avoid the forced change below. Reaching 73 still leaves the fourteen individual exclusions and two additional missing centers.

## A forced change at tip 158

[Verifier](long_turn158.py) · [Three trees](long_turn158.json) · [Search](long_turn158_search.py)

Suppose 69 is completed together with either 71 or 58. Then **tip 158 must move farther than 0.169 from its position in A** in the same marked frame, even if all other outer points may move. It is the tip on the edge 69 to 90. Thus an attempt to reach 73 must change a triangle well inside the 43-center run, even though 71 and 58 are far along the rim.

Use the [signed rational semicircle parameter](long_28.md). The first tree at 69 covers both angle circles except for the following alternatives.

* Tip 158 is on the positive arc [12,256]/256 with old apex 22.
* Tip 194 on the edge 105 to 69 is on the negative arc [157,180]/256 with old apex 35.

The first tree has 62 terminal products. In the second alternative the outside triangle (105,194,69) is obligatory. Use the already proved [arc restrictions](long_foldpair.md) for 160 at 71 and 181 at 58. The next two trees have 115 and 28 terminal products, respectively. Of these, 26 and 2 use a strict piercing against that obligatory triangle, checking all its rational controls and all controls of the moving fan face. The other cuts use the ordinary unit, cone and inner-face tests. This rules out the second alternative.

Let m be the midpoint of 69 and 90, a be the position of tip 158 in A and u be any candidate on the required positive arc. Both radial vectors have length √3/2. Therefore

    |a−u|² = 3/2 − 2 (a−m)·(u−m).

The right side is affine in u. It exceeds (169/1000)² at each of the three positive-weight rational controls. Consequently it exceeds that bound on the arc. The present tip is strictly on the other side of the plane through 69, 90 and 22.

The next construction test is to change the shared tip 158 together with both neighboring fans, then refit 105, 69, 90 and 56 against the added center. The next obstruction test is whether this positive arc survives simultaneous completion along that entire chain. The open whole-plane problem also requires new inner geometry or an obstruction uniform over changing inner geometries.
