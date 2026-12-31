# Ten vertex orbits force a ninth long chord

31 December 2026 · Computer-assisted proof draft for audit · [Fold bounds](long_straight_thresholds.py) · [Table search](long_straight_quotients.py) · [Previous four-orbit proof](long_straight_orbits.md)

**Theorem.** In an injective facewise affine placement of the simply connected {3,7} tiling by equilateral unit triangles in three dimensions, record at each vertex which pairs of its seven neighbors are more than one apart. If this decoration is preserved by a group of orientation-preserving combinatorial automorphisms with at most **ten vertex orbits**, some vertex has **at least nine** such pairs.

The symmetry is only on the comparisons. Even the signs of the folds may vary from copy to copy. The proof allows unit ties and flat folds. It leaves open arbitrary placements, larger quotients and placements having nine or more long chords somewhere.

## Replay

From this directory, Python 3.10 or later with assertions enabled. The first two commands replay the input [unsigned](long_straight_catalogue.md) and [signed](long_straight_signed.md) classifications. The geometric inputs also include the [marked sector theorem](long_straight_thirteen.md) and the two unmarked-edge collision tests [by azimuth](long_straight_orbits.md#3-a-collision-test-on-unmarked-edges) and [by distances](long_straight_caps.md).

```sh
python3 -BS long_straight_catalogue.py
python3 -BS long_straight_signed.py
python3 -BS long_straight_thresholds.py
python3 -BS long_straight_quotients.py
```

The integer inputs are [61 single-slot bounds](long_straight_thresholds.json) and [one joint exclusion](long_straight_quotients.json). [Nine finite controls](long_straight_neighborhoods.json) test the sensitivity of the pair rules.

## From 12 classes to nine

Assume all stars have at most eight long chords. Use the [finite counting argument](long_straight_orbits.md#1-the-finite-reduction). An unmarked edge has letter a. At marked ends the letter c records a sector selection, b its absence. A star has at least as many c's as b's, with strict inequality below eight chords. Two c's cannot meet. The marked subset is nonempty and proper, so the vertex stabilizer is trivial by primality of seven. Counting the seven outgoing slots on every vertex orbit now forces equality at every center and exact b-to-c pairing on every marked edge. Call these the balance conditions.

This leaves 12 signed classes, or 336 signed words on 98 labeled lists. A word is a pair (L,h), the list of long chords and the seven fold signs. As in the signed catalogue, choose signs by an arbitrarily small generic perturbation of an entire finite neighborhood. The angle parameter t = √2 tan(α/2) is in (0,1] on an unmarked edge and (1,∞] otherwise. Its value and the perturbed sign agree at both ends of a physical edge.

For each representative the bounds file lists records [j,C,S,side,proof]. Split the original interval at t = S/C, using homogeneous coordinates (C,hⱼ S). Side 0 excludes the lower half including the cut. Side 1 excludes the upper half above the cut. The open-left, closed-right convention is preserved. Each exclusion uses the [signed integer verifier](long_straight_signed.py) on the restricted box for **both** signs of quaternion closure. These are separate cuts of the original box, so no ordering of cuts is assumed. Extend by rotations, reflections and simultaneous sign flips. The replay verifies complete class coverage against the catalogue.

Root two words toward each other at slot 0. Require aa, bc or cb, identical slot signs and overlapping intervals. Reject the two cap collisions cited above. Prune this symmetric relation as follows.

* For each possible central word and each starting position, list the possible neighbor words rooted toward it. Move seven steps around the center, retaining possibilities reachable from the previous position. At a neighbor the slot pointing to the next neighbor is −1. At that next neighbor the reciprocal slot is +1. Use the current relation on those re-rooted words.
* Keep only endpoints reached after the full turn. Require the reverse pair to survive as well. This step can use different words at the start and finish. Every genuine closed turn is included.
* Iterate to stability. Every round preserves an actual patch if enough of its surrounding stars satisfy the balance conditions. In particular, the initial test needs just the two ends. Round r needs at most distance r from that edge, since each new comparison uses endpoints among the neighbors of one end.

After four strict rounds **252 signed words on 84 lists** remain, with **3,928 ordered pairs**. The following three classes have disappeared. A radius-five ball satisfying both balance conditions internally already excludes these classes at its center, without any symmetry assumption.

| Letters | Signs | Long chords |
|---|---|---|
| acbaaaa | ++−+−+− | 02 03 04 13 14 15 25 36 |
| abaacaa | +−+−++− | 02 03 04 14 15 25 26 35 |
| abaacaa | +++−++− | 02 03 04 14 15 25 26 35 |

Conversely each of the nine remaining classes occurs at the center of a radius-four assignment passing this final relation on all **546 internal edges among 232 centers**. The checks read indices in the lexicographically sorted 336-word array. These controls demonstrate the limits of this pair test. They assert neither simultaneous angle feasibility nor coordinates.

## Face projection and table enumeration

The edge-reversal involution T acts on the 7n slots. Let R advance one position in each vertex orbit. Then F = RT traces oriented faces and F³ = 1. Allow fixed points of both T and F. For each possible face, root its three lists on the three successive outgoing edges. The next word uses slot −1 for the reverse of the previous edge. Enumerate all triples where each of the three signed pairs passes the final relation. Forget the signs **after** this test. There are **3,260** ordered triples of labeled lists. Forgetting permits independent sign choices on distinct faces.

Enumerate connected tables as in [the four-orbit proof](long_straight_orbits.md). For n > 1, name a first inter-orbit crossing 0 ↔ 7. At the first free slot try every free partner in the named orbits, including itself, and the first slot of the next unseen orbit. Every insertion of an arrow u → v of F forces the third arrow if either its successor or predecessor is present. Forced pairs involve only named orbits. Reject conflicts. When a prefix is filled the verifier can reject it if scanning from another known inter-orbit slot and cyclic direction already gives a lexicographically smaller prefix. This comparison stops on an unknown partner. Every minimum labeling survives, since the scanning rule names each new orbit at its first encountered slot and comparison never uses a guessed entry. For one orbit use all possible starts.

Assign a list to each orbit. At any slot re-root that list by cyclic shift. Propagate allowed pairs and triples of lists around each face and branch on the smallest remaining domain. The replay also checks every full assignment directly against all its faces.

| Vertex orbits | Reduced tables | Assignments after face test |
|---:|---:|---:|
| 1 | 1 | 0 |
| 2 | 6 | 0 |
| 3 | 5 | 0 |
| 4 | 25 | 0 |
| 5 | 47 | 0 |
| 6 | 137 | 1 |
| 7 | 352 | 0 |
| 8 | 1,034 | 0 |
| 9 | 2,227 | 0 |
| 10 | 7,663 | 0 |
| **Total** | **11,497** | **1** |

For a control the replay checks the raw enumerator against the earlier implementation through five orbits. In development, delaying all lexicographic reductions until the table was complete also gave the same reduced counts through ten, including 912,614 rooted tables at ten.

## One remaining assignment

At each orbit start with all its allowed sign words. Now require a **closed** seven-step choice of neighbors for each word, using the assigned neighbor lists and their still possible words, and iterate. Each real occurrence is retained. This leaves just one sign word up to overall reversal of signs at each of the six orbits.

At orbit zero the surviving list is 05 13 14 15 16 25 26 46, with signs +++−+++ up to overall flip. Slot 0 meets slot 0 of orbit one. Slot 3 meets slot 0 of orbit two. Intersecting the single-slot bounds at the two ends of each edge forces

    2 < t₀ ≤ 5      and      1/2 < t₃ ≤ 1.

The last certificate excludes this joint box for both real signs. Its other five slots have their original full ranges. This completes the proof.

The next question is whether an expanding sequence of rows can realize the surviving pairs indefinitely. An infinite assignment would give a control for this discrete test. It would still require simultaneous fold closure and global separation to answer the placement question.
